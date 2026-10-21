import Foundation
import CryptoKit

/// Numbers from UC01 (business rules + exception paths).
enum AuthRules {
    static let codeLength = 6                          // PRO02: 6-digit code
    static let codeLifetime: TimeInterval = 10 * 60    // BR02: codes expire after 10 minutes
    static let maxAttempts = 5                         // E03: 5 wrong tries...
    static let lockDuration: TimeInterval = 15 * 60    // E03: ...locks for 15 minutes
}

struct PendingVerification {
    var draft: SignupDraft
    var code: String
    var sentAt: Date
    var destination: String
    var failedAttempts = 0
    var lockedUntil: Date?

    var expiresAt: Date { sentAt.addingTimeInterval(AuthRules.codeLifetime) }
}

enum AuthError: LocalizedError, Equatable {
    case usernameTaken
    case phoneTaken
    case emailTaken
    case wrongCode(remaining: Int)
    case codeExpired
    case locked(until: Date)
    case noPendingSignup
    case invalidCredentials

    var errorDescription: String? {
        switch self {
        case .usernameTaken:
            return "That username is already taken. Please choose another."
        case .phoneTaken:
            return "An account already uses this phone number."
        case .emailTaken:
            return "An account already uses this email."
        case .wrongCode(let remaining):
            return "That code doesn't match. \(remaining) \(remaining == 1 ? "try" : "tries") left."
        case .codeExpired:
            return "That code has expired. Tap Resend code to get a new one."
        case .locked(let until):
            return "Too many wrong codes. Try again at \(until.formatted(date: .omitted, time: .shortened))."
        case .noPendingSignup:
            return "Your sign-up session ended. Please start again."
        case .invalidCredentials:
            return "We couldn't sign you in. Check your username, email, or phone and password."
        }
    }

    /// E02: account already exists → offer Sign In.
    var isDuplicateAccount: Bool { self == .phoneTaken || self == .emailTaken }
}

/// Local, on-device auth so the team can demo the flow before there's a backend.
/// Accounts are saved in UserDefaults; passwords are salted + hashed (SHA-256).
/// Swap this class for a real backend (Firebase, Supabase, etc.) later — the views only
/// call beginSignup / resendCode / verify / signIn / signOut.
@MainActor
final class AuthService: ObservableObject {
    @Published private(set) var currentAccount: Account?
    @Published private(set) var pending: PendingVerification?

    private var accounts: [Account] = [] {
        didSet { save() }
    }

    private let defaults: UserDefaults
    private let accountsKey = "charmrva.accounts"
    private let sessionKey = "charmrva.session"

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        load()
    }

    // MARK: - Sign up (UC01)

    func isUsernameTaken(_ username: String) -> Bool {
        let u = username.lowercased()
        return accounts.contains { $0.username.lowercased() == u }
    }

    /// Steps 6–7: check for duplicates (BR01), then "send" a code.
    func beginSignup(_ draft: SignupDraft) throws {
        if isUsernameTaken(draft.username) { throw AuthError.usernameTaken }

        let destination: String
        switch draft.contactMethod {
        case .phone:
            let phone = Validator.digits(draft.phone)
            if accounts.contains(where: { $0.phone == phone }) { throw AuthError.phoneTaken }
            destination = Validator.formatPhone(phone)
        case .email:
            let email = Self.normalizeEmail(draft.email)
            if accounts.contains(where: { $0.email == email }) { throw AuthError.emailTaken }
            destination = email
        }

        pending = PendingVerification(draft: draft, code: Self.makeCode(),
                                      sentAt: .now, destination: destination)
        // No SMS/email service yet, so the code is shown on screen and logged for testing.
        print("[CharmRVA] Verification code for \(destination): \(pending?.code ?? "")")
    }

    /// A02: send a new code and invalidate the old one.
    func resendCode() {
        guard var p = pending else { return }
        p.code = Self.makeCode()
        p.sentAt = .now
        pending = p
        print("[CharmRVA] New verification code for \(p.destination): \(p.code)")
    }

    /// Steps 8–9: check the code, create the account, sign the person in.
    func verify(code: String) throws {
        guard var p = pending else { throw AuthError.noPendingSignup }
        if let until = p.lockedUntil, until > .now { throw AuthError.locked(until: until) }
        if Date.now > p.expiresAt { throw AuthError.codeExpired }

        guard code == p.code else {
            p.failedAttempts += 1
            if p.failedAttempts >= AuthRules.maxAttempts {
                let until = Date.now.addingTimeInterval(AuthRules.lockDuration)
                p.failedAttempts = 0
                p.lockedUntil = until
                pending = p
                throw AuthError.locked(until: until)
            }
            pending = p
            throw AuthError.wrongCode(remaining: AuthRules.maxAttempts - p.failedAttempts)
        }

        let account = makeAccount(from: p.draft)
        accounts.append(account)
        pending = nil
        startSession(account)
    }

    func cancelSignup() {
        pending = nil
    }

    // MARK: - Sign in / out

    /// Sign in with username, email, or phone number plus password.
    func signIn(identifier: String, password: String) throws {
        let id = identifier.trimmingCharacters(in: .whitespaces)
        let lowered = id.lowercased()
        let digits = Validator.digits(id)

        guard let account = accounts.first(where: {
                  $0.username.lowercased() == lowered
                  || ($0.email != nil && $0.email == lowered)
                  || (digits.count == 10 && $0.phone == digits)
              }),
              Self.hash(password, salt: account.passwordSalt) == account.passwordHash
        else { throw AuthError.invalidCredentials }

        startSession(account)
    }

    func signOut() {
        currentAccount = nil
        defaults.removeObject(forKey: sessionKey)
    }

    // MARK: - Demo helpers

    /// Wipes every account on this device and re-adds the demo account.
    func resetDemoData() {
        signOut()
        pending = nil
        accounts = []
        seedDemoAccount()
    }

    // MARK: - Private

    private func startSession(_ account: Account) {
        currentAccount = account
        defaults.set(account.id.uuidString, forKey: sessionKey)
    }

    private func makeAccount(from d: SignupDraft) -> Account {
        let salt = UUID().uuidString
        return Account(type: d.type,
                       fullName: d.fullName.trimmingCharacters(in: .whitespaces),
                       username: d.username,
                       dateOfBirth: d.dateOfBirth,
                       phone: d.contactMethod == .phone ? Validator.digits(d.phone) : nil,
                       email: d.contactMethod == .email ? Self.normalizeEmail(d.email) : nil,
                       passwordSalt: salt,
                       passwordHash: Self.hash(d.password, salt: salt),
                       organization: d.organization,
                       vendorStatus: d.type == .vendor ? .unverified : nil)  // A01 step 3d
    }

    /// Pre-made account so test case TC-04 ("rvagirl123" already exists) works out of the box.
    private func seedDemoAccount() {
        let salt = UUID().uuidString
        let dob = Calendar.current.date(from: DateComponents(year: 2004, month: 5, day: 1))
        accounts.append(Account(type: .user,
                                fullName: "Demo User",
                                username: "rvagirl123",
                                dateOfBirth: dob,
                                phone: "8045550100",
                                email: nil,
                                passwordSalt: salt,
                                passwordHash: Self.hash("Charm123!", salt: salt),
                                organization: nil,
                                vendorStatus: nil))
    }

    private func save() {
        if let data = try? JSONEncoder().encode(accounts) {
            defaults.set(data, forKey: accountsKey)
        }
    }

    private func load() {
        if let data = defaults.data(forKey: accountsKey),
           let saved = try? JSONDecoder().decode([Account].self, from: data) {
            accounts = saved
        }
        if accounts.isEmpty { seedDemoAccount() }

        if let idString = defaults.string(forKey: sessionKey),
           let id = UUID(uuidString: idString) {
            currentAccount = accounts.first { $0.id == id }
        }
    }

    private static func makeCode() -> String {
        String(format: "%06d", Int.random(in: 0...999_999))
    }

    private static func normalizeEmail(_ s: String) -> String {
        s.trimmingCharacters(in: .whitespaces).lowercased()
    }

    private static func hash(_ password: String, salt: String) -> String {
        SHA256.hash(data: Data((salt + password).utf8))
            .map { String(format: "%02x", $0) }
            .joined()
    }
}
