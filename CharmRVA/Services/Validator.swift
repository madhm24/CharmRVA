import Foundation

/// Input rules from UC01's Business Rules and Data Description.
/// Each function returns nil when the input is valid, or an error message to show.
enum Validator {
    /// BR04: the team hasn't picked the target age range yet. 13 keeps us clear of COPPA (NFR04).
    static let minimumAge = 13

    static func fullName(_ s: String) -> String? {
        let t = s.trimmingCharacters(in: .whitespaces)
        guard (2...50).contains(t.count) else { return "Name must be 2–50 characters." }
        guard t.range(of: #"^[A-Za-z][A-Za-z \-]*$"#, options: .regularExpression) != nil else {
            return "Use letters, spaces, and hyphens only."
        }
        return nil
    }

    static func username(_ s: String) -> String? {
        guard (3...20).contains(s.count) else { return "Username must be 3–20 characters." }
        guard s.range(of: #"^[A-Za-z0-9_.]+$"#, options: .regularExpression) != nil else {
            return "Use letters, numbers, periods, or underscores."
        }
        return nil
    }

    static func phone(_ s: String) -> String? {
        digits(s).count == 10 ? nil : "Enter a 10-digit phone number."
    }

    static func email(_ s: String) -> String? {
        let t = s.trimmingCharacters(in: .whitespaces)
        guard (8...64).contains(t.count),
              t.range(of: #"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$"#, options: .regularExpression) != nil
        else { return "Invalid email address" }
        return nil
    }

    /// BR03: at least 8 characters with a letter, a number, and a special character.
    static func password(_ s: String) -> String? {
        var missing: [String] = []
        if !(8...64).contains(s.count) { missing.append("8–64 characters") }
        if s.range(of: "[A-Za-z]", options: .regularExpression) == nil { missing.append("a letter") }
        if s.range(of: "[0-9]", options: .regularExpression) == nil { missing.append("a number") }
        if s.range(of: "[^A-Za-z0-9]", options: .regularExpression) == nil { missing.append("a special character") }
        return missing.isEmpty ? nil : "Password needs " + missing.joined(separator: ", ") + "."
    }

    static func confirmPassword(_ password: String, _ confirm: String) -> String? {
        password == confirm ? nil : "Passwords don't match."
    }

    static func dateOfBirth(_ date: Date, now: Date = .now) -> String? {
        if date > now { return "Birthday can't be in the future." }
        let age = Calendar.current.dateComponents([.year], from: date, to: now).year ?? 0
        return age >= minimumAge ? nil : "You must be at least \(minimumAge) to use Charm RVA."
    }

    static func length(_ s: String, field: String, _ range: ClosedRange<Int>) -> String? {
        let n = s.trimmingCharacters(in: .whitespaces).count
        return range.contains(n) ? nil : "\(field) must be \(range.lowerBound)–\(range.upperBound) characters."
    }

    /// Optional field. If filled in, it must be a full https:// link.
    static func website(_ s: String) -> String? {
        let t = s.trimmingCharacters(in: .whitespaces)
        if t.isEmpty { return nil }
        guard t.count <= 200, let url = URL(string: t), url.scheme == "https", url.host() != nil else {
            return "Enter a full link starting with https://"
        }
        return nil
    }

    // MARK: Helpers

    static func digits(_ s: String) -> String {
        s.filter { $0.isASCII && $0.isNumber }
    }

    /// "8041234567" -> "804-123-4567" (also works while the user is still typing).
    static func formatPhone(_ s: String) -> String {
        let d = digits(s).prefix(10)
        var out = ""
        for (i, ch) in d.enumerated() {
            if i == 3 || i == 6 { out.append("-") }
            out.append(ch)
        }
        return out
    }
}
