import SwiftUI

/// PRO02 (user registration form) and PRO03 (vendor organization form).
struct SignUpView: View {
    let type: AccountType

    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var router: Router

    // Shared fields
    @State private var fullName = ""
    @State private var username = ""
    @State private var dateOfBirth = Calendar.current.date(byAdding: .year, value: -20, to: .now) ?? .now
    @State private var contactMethod: ContactMethod = .phone
    @State private var phone = ""
    @State private var email = ""
    @State private var password = ""
    @State private var confirmPassword = ""

    // Vendor-only fields (A01)
    @State private var orgName = ""
    @State private var address = ""
    @State private var category = Organization.categories[0]
    @State private var website = ""

    @State private var errors: [Field: String] = [:]
    @State private var bannerError: AuthError?

    enum Field: Hashable {
        case fullName, username, dateOfBirth, phone, email, password, confirm, orgName, address, website
    }

    init(type: AccountType) {
        self.type = type
    }

    private var isVendor: Bool { type == .vendor }

    var body: some View {
        ZStack {
            SageBackground()
            ScrollView {
                VStack(spacing: 20) {
                    ScreenHeader(title: isVendor ? "Vendor sign up" : "Create your account",
                                 subtitle: isVendor ? "Tell us about your organization."
                                                    : "Find Richmond events that fit you.")

                    if let bannerError {
                        ErrorBanner(message: bannerError.localizedDescription,
                                    actionTitle: bannerError.isDuplicateAccount ? "Sign in instead" : nil) {
                            router.path = [.signIn]
                        }
                    }

                    if isVendor { organizationCard }
                    aboutYouCard
                    passwordCard

                    Button(isVendor ? "Continue" : "Send verification code", action: submit)
                        .buttonStyle(PrimaryButtonStyle())

                    Button("Already have an account? Sign in") { router.path = [.signIn] }
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(Theme.sageDark)
                }
                .padding(24)
            }
            .scrollDismissesKeyboard(.interactively)
        }
        .navigationBarTitleDisplayMode(.inline)
    }

    // MARK: Sections

    private var organizationCard: some View {
        FormCard {
            SectionTitle("Organization")
            LabeledField("Organization name", text: $orgName,
                         placeholder: "Scott's Addition Makers Market",
                         error: errors[.orgName],
                         contentType: .organizationName,
                         autocapitalization: .words)
            LabeledField("Address", text: $address,
                         placeholder: "123 W Broad St, Richmond, VA 23220",
                         error: errors[.address],
                         contentType: .fullStreetAddress,
                         autocapitalization: .words)
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel("Category")
                Picker("Category", selection: $category) {
                    ForEach(Organization.categories, id: \.self) { Text($0) }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 4)
                .padding(.vertical, 4)
                .background(Color.white, in: RoundedRectangle(cornerRadius: Theme.cornerRadius))
                .overlay(RoundedRectangle(cornerRadius: Theme.cornerRadius).stroke(Theme.sage.opacity(0.7)))
            }
            LabeledField("Website or social link (optional)", text: $website,
                         placeholder: "https://instagram.com/yourorg",
                         error: errors[.website],
                         keyboard: .URL,
                         contentType: .URL)
        }
    }

    private var aboutYouCard: some View {
        FormCard {
            SectionTitle(isVendor ? "Contact" : "About you")

            LabeledField(isVendor ? "Contact person" : "Full name", text: $fullName,
                         placeholder: "Jordan Lee",
                         error: errors[.fullName],
                         contentType: .name,
                         autocapitalization: .words)

            LabeledField("Username", text: $username,
                         placeholder: "jordan.rva",
                         error: errors[.username],
                         contentType: .username)

            if !isVendor {
                VStack(alignment: .leading, spacing: 6) {
                    DatePicker(selection: $dateOfBirth, in: ...Date.now, displayedComponents: .date) {
                        FieldLabel("Birthday")
                    }
                    .datePickerStyle(.compact)
                    FieldError(message: errors[.dateOfBirth])
                }
            }

            VStack(alignment: .leading, spacing: 8) {
                FieldLabel("Sign up with")
                Picker("Sign up with", selection: $contactMethod) {
                    ForEach(ContactMethod.allCases) { Text($0.rawValue).tag($0) }
                }
                .pickerStyle(.segmented)
            }

            if contactMethod == .phone {
                LabeledField("Phone number", text: $phone,
                             placeholder: "804-123-4567",
                             error: errors[.phone],
                             keyboard: .phonePad,
                             contentType: .telephoneNumber)
                    .onChange(of: phone) { _, newValue in
                        let formatted = Validator.formatPhone(newValue)
                        if formatted != newValue { phone = formatted }
                    }
            } else {
                LabeledField("Email", text: $email,
                             placeholder: "you@example.com",
                             error: errors[.email],
                             keyboard: .emailAddress,
                             contentType: .emailAddress)
            }
        }
    }

    private var passwordCard: some View {
        FormCard {
            LabeledField("Password", text: $password,
                         placeholder: "At least 8 characters",
                         error: errors[.password],
                         isSecure: true,
                         contentType: .newPassword)
            LabeledField("Confirm password", text: $confirmPassword,
                         placeholder: "Type it again",
                         error: errors[.confirm],
                         isSecure: true,
                         contentType: .newPassword)
            Text("Use 8+ characters with a letter, a number, and a special character (like ! or #).")
                .font(.footnote)
                .foregroundStyle(Theme.sageDeep.opacity(0.7))
        }
    }

    // MARK: Submit (UC01 step 6)

    private func submit() {
        var e: [Field: String] = [:]

        e[.fullName] = Validator.fullName(fullName)
        e[.username] = Validator.username(username)
            ?? (auth.isUsernameTaken(username) ? AuthError.usernameTaken.errorDescription : nil)
        if !isVendor { e[.dateOfBirth] = Validator.dateOfBirth(dateOfBirth) }

        switch contactMethod {
        case .phone: e[.phone] = Validator.phone(phone)
        case .email: e[.email] = Validator.email(email)
        }

        e[.password] = Validator.password(password)
        e[.confirm] = Validator.confirmPassword(password, confirmPassword)

        if isVendor {
            e[.orgName] = Validator.length(orgName, field: "Organization name", 2...100)
            e[.address] = Validator.length(address, field: "Address", 5...150)
            e[.website] = Validator.website(website)
        }

        errors = e
        bannerError = nil
        guard e.isEmpty else { return }   // E01: invalid fields are highlighted

        let trimmedSite = website.trimmingCharacters(in: .whitespaces)
        let organization = isVendor
            ? Organization(name: orgName.trimmingCharacters(in: .whitespaces),
                           contactPerson: fullName.trimmingCharacters(in: .whitespaces),
                           address: address.trimmingCharacters(in: .whitespaces),
                           category: category,
                           website: trimmedSite.isEmpty ? nil : trimmedSite)
            : nil

        let draft = SignupDraft(type: type,
                                fullName: fullName,
                                username: username,
                                dateOfBirth: isVendor ? nil : dateOfBirth,
                                contactMethod: contactMethod,
                                phone: phone,
                                email: email,
                                password: password,
                                organization: organization)
        do {
            try auth.beginSignup(draft)
            router.push(.verify)
        } catch let error as AuthError {
            if error == .usernameTaken {
                errors[.username] = error.errorDescription
            } else {
                bannerError = error   // E02: account already exists
            }
        } catch {
            bannerError = nil
        }
    }
}

#Preview("User") {
    NavigationStack { SignUpView(type: .user) }
        .environmentObject(AuthService())
        .environmentObject(Router())
}

#Preview("Vendor") {
    NavigationStack { SignUpView(type: .vendor) }
        .environmentObject(AuthService())
        .environmentObject(Router())
}
