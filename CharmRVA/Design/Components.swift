import SwiftUI
import UIKit

// MARK: - Buttons

struct PrimaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 15)
            .background(Theme.sageDark.opacity(configuration.isPressed ? 0.8 : 1), in: Capsule())
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
    }
}

struct SecondaryButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(Theme.sageDeep)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 15)
            .background(Color.white.opacity(configuration.isPressed ? 0.4 : 0.7), in: Capsule())
            .overlay(Capsule().stroke(Theme.sageDark, lineWidth: 1.5))
    }
}

// MARK: - Layout pieces

struct ScreenHeader: View {
    let title: String
    var subtitle: String? = nil

    var body: some View {
        VStack(spacing: 10) {
            CloverLogo(size: 56)
            Text(title)
                .font(.system(.title, design: .rounded).weight(.bold))
                .foregroundStyle(Theme.sageDeep)
                .multilineTextAlignment(.center)
            if let subtitle {
                Text(subtitle)
                    .font(.callout)
                    .foregroundStyle(Theme.sageDeep.opacity(0.75))
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 8)
    }
}

struct FormCard<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            content
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.cream.opacity(0.92), in: RoundedRectangle(cornerRadius: 22))
        .shadow(color: Theme.sageDeep.opacity(0.08), radius: 12, y: 4)
    }
}

struct FieldLabel: View {
    let text: String
    init(_ text: String) { self.text = text }

    var body: some View {
        Text(text)
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(Theme.sageDeep)
    }
}

struct FieldError: View {
    let message: String?

    var body: some View {
        if let message {
            Label(message, systemImage: "exclamationmark.circle")
                .font(.footnote)
                .foregroundStyle(Theme.error)
        }
    }
}

/// Labeled text input with inline error message. Set isSecure for passwords (adds a show/hide eye).
struct LabeledField: View {
    let label: String
    @Binding var text: String
    let placeholder: String
    let error: String?
    let isSecure: Bool
    let keyboard: UIKeyboardType
    let contentType: UITextContentType?
    let autocapitalization: TextInputAutocapitalization

    @State private var revealed = false

    init(_ label: String,
         text: Binding<String>,
         placeholder: String = "",
         error: String? = nil,
         isSecure: Bool = false,
         keyboard: UIKeyboardType = .default,
         contentType: UITextContentType? = nil,
         autocapitalization: TextInputAutocapitalization = .never) {
        self.label = label
        self._text = text
        self.placeholder = placeholder
        self.error = error
        self.isSecure = isSecure
        self.keyboard = keyboard
        self.contentType = contentType
        self.autocapitalization = autocapitalization
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            FieldLabel(label)
            HStack {
                Group {
                    if isSecure && !revealed {
                        SecureField(placeholder, text: $text)
                    } else {
                        TextField(placeholder, text: $text)
                    }
                }
                .keyboardType(keyboard)
                .textContentType(contentType)
                .textInputAutocapitalization(autocapitalization)
                .autocorrectionDisabled()
                .foregroundStyle(Theme.sageDeep)

                if isSecure {
                    Button {
                        revealed.toggle()
                    } label: {
                        Image(systemName: revealed ? "eye.slash" : "eye")
                            .foregroundStyle(Theme.sageDark)
                    }
                    .accessibilityLabel(revealed ? "Hide password" : "Show password")
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .background(Color.white, in: RoundedRectangle(cornerRadius: Theme.cornerRadius))
            .overlay(
                RoundedRectangle(cornerRadius: Theme.cornerRadius)
                    .stroke(error == nil ? Theme.sage.opacity(0.7) : Theme.error,
                            lineWidth: error == nil ? 1 : 1.5)
            )
            FieldError(message: error)
        }
    }
}

struct ErrorBanner: View {
    let message: String
    var actionTitle: String? = nil
    var action: () -> Void = {}

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: "exclamationmark.triangle.fill")
                .foregroundStyle(Theme.error)
            VStack(alignment: .leading, spacing: 6) {
                Text(message)
                    .font(.subheadline)
                    .foregroundStyle(Theme.sageDeep)
                if let actionTitle {
                    Button(actionTitle, action: action)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(Theme.sageDark)
                }
            }
            Spacer(minLength: 0)
        }
        .padding(14)
        .background(Theme.error.opacity(0.08), in: RoundedRectangle(cornerRadius: Theme.cornerRadius))
        .overlay(RoundedRectangle(cornerRadius: Theme.cornerRadius).stroke(Theme.error.opacity(0.4)))
    }
}

struct SectionTitle: View {
    let text: String
    init(_ text: String) { self.text = text }

    var body: some View {
        Text(text)
            .font(.headline)
            .foregroundStyle(Theme.sageDeep)
    }
}
