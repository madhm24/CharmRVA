import Foundation

enum AccountType: String, Codable {
    case user, vendor
}

/// Vendor verification status (UC03 will move this beyond "unverified").
enum VendorStatus: String, Codable {
    case unverified, pending, verified, rejected

    var label: String {
        switch self {
        case .unverified: return "Unverified"
        case .pending: return "Pending review"
        case .verified: return "Verified"
        case .rejected: return "Rejected"
        }
    }
}

struct Organization: Codable, Equatable {
    var name: String
    var contactPerson: String
    var address: String
    var category: String
    var website: String?

    static let categories = ["Music", "Food & Drink", "Arts & Culture", "Sports & Fitness",
                             "Nightlife", "Community", "Education", "Other"]
}

struct Account: Codable, Identifiable, Equatable {
    var id = UUID()
    var type: AccountType
    var fullName: String           // contact person for vendors
    var username: String
    var dateOfBirth: Date?         // users only
    var phone: String?             // 10 digits, no dashes
    var email: String?             // lowercased
    var passwordSalt: String
    var passwordHash: String
    var organization: Organization?
    var vendorStatus: VendorStatus?
    var createdAt = Date()

    var firstName: String {
        fullName.split(separator: " ").first.map(String.init) ?? fullName
    }

    var contactDisplay: String {
        if let phone { return Validator.formatPhone(phone) }
        return email ?? ""
    }
}

enum ContactMethod: String, CaseIterable, Identifiable {
    case phone = "Phone"
    case email = "Email"
    var id: String { rawValue }
}

/// Everything collected on the sign-up form, before verification.
struct SignupDraft {
    var type: AccountType
    var fullName: String
    var username: String
    var dateOfBirth: Date?
    var contactMethod: ContactMethod
    var phone: String
    var email: String
    var password: String
    var organization: Organization?
}
