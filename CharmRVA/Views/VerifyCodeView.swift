import SwiftUI

/// PRO02: 6-digit code entry (UC01 steps 8–9, A02 resend, E03 wrong/expired code).
struct VerifyCodeView: View {
    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var router: Router

    @State private var code = ""
    @State private var errorMessage: String?
    @State private var infoMessage: String?
    @FocusState private var codeFocused: Bool

    var body: some View {
        ZStack {
            SageBackground()
            ScrollView {
                VStack(spacing: 20) {
                    if let pending = auth.pending {
                        ScreenHeader(title: "Verify it's you",
                                     subtitle: "Enter the \(AuthRules.codeLength)-digit code we sent to \(pending.destination).")

                        DemoCodeNote(code: pending.code)

                        FormCard {
                            codeBoxes
                                .frame(maxWidth: .infinity)

                            TimelineView(.periodic(from: .now, by: 1)) { context in
                                let remaining = max(0, Int(pending.expiresAt.timeIntervalSince(context.date)))
                                Text(remaining > 0
                                     ? "Code expires in \(remaining / 60):\(String(format: "%02d", remaining % 60))"
                                     : "Code expired. Tap Resend code.")
                                    .font(.footnote)
                                    .foregroundStyle(remaining > 0 ? Theme.sageDeep.opacity(0.7) : Theme.error)
                                    .frame(maxWidth: .infinity)
                            }

                            FieldError(message: errorMessage)
                            if let infoMessage {
                                Label(infoMessage, systemImage: "checkmark.circle")
                                    .font(.footnote)
                                    .foregroundStyle(Theme.sageDark)
                            }
                        }

                        Button("Verify", action: verify)
                            .buttonStyle(PrimaryButtonStyle())

                        Button("Resend code") {
                            auth.resendCode()
                            code = ""
                            errorMessage = nil
                            infoMessage = "New code sent. The old one won't work anymore."
                        }
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(Theme.sageDark)
                    } else {
                        ScreenHeader(title: "Session ended", subtitle: "Please start sign-up again.")
                        Button("Back to start") { router.popToRoot() }
                            .buttonStyle(PrimaryButtonStyle())
                    }
                }
                .padding(24)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { codeFocused = true }
    }

    /// Six boxes on top of one hidden text field (so autofill from Messages still works).
    private var codeBoxes: some View {
        ZStack {
            TextField("", text: $code)
                .keyboardType(.numberPad)
                .textContentType(.oneTimeCode)
                .focused($codeFocused)
                .frame(width: 1, height: 1)
                .opacity(0.01)
                .accessibilityLabel("Verification code")

            HStack(spacing: 8) {
                ForEach(0..<AuthRules.codeLength, id: \.self) { i in
                    let chars = Array(code)
                    let isCurrent = codeFocused && i == min(chars.count, AuthRules.codeLength - 1)
                    Text(i < chars.count ? String(chars[i]) : "")
                        .font(.title2.monospacedDigit().weight(.semibold))
                        .foregroundStyle(Theme.sageDeep)
                        .frame(width: 40, height: 52)
                        .background(Color.white, in: RoundedRectangle(cornerRadius: 12))
                        .overlay(
                            RoundedRectangle(cornerRadius: 12)
                                .stroke(isCurrent ? Theme.sageDark : Theme.sage.opacity(0.7),
                                        lineWidth: isCurrent ? 2 : 1)
                        )
                }
            }
            .contentShape(Rectangle())
            .onTapGesture { codeFocused = true }
            .accessibilityHidden(true)
        }
        .onChange(of: code) { _, newValue in
            let digits = String(Validator.digits(newValue).prefix(AuthRules.codeLength))
            if digits != newValue { code = digits }
            if digits.count == AuthRules.codeLength { verify() }
        }
    }

    private func verify() {
        infoMessage = nil
        guard code.count == AuthRules.codeLength else {
            errorMessage = "Enter all \(AuthRules.codeLength) digits."
            return
        }
        do {
            try auth.verify(code: code)
            errorMessage = nil
        } catch let err {
            errorMessage = err.localizedDescription
            code = ""
        }
    }
}

/// Stand-in until a real SMS / email service is connected.
private struct DemoCodeNote: View {
    let code: String

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "info.circle.fill")
                .foregroundStyle(Theme.sageDark)
            (Text("Demo mode: no text or email is sent yet. Your code is ")
             + Text(code).bold().monospacedDigit())
                .font(.footnote)
                .foregroundStyle(Theme.sageDeep)
            Spacer(minLength: 0)
        }
        .padding(12)
        .background(Theme.sageLight, in: RoundedRectangle(cornerRadius: Theme.cornerRadius))
        .overlay(
            RoundedRectangle(cornerRadius: Theme.cornerRadius)
                .stroke(Theme.sage, style: StrokeStyle(lineWidth: 1, dash: [5, 4]))
        )
    }
}
