import SwiftUI

struct SignInView: View {
    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var router: Router

    @State private var identifier = ""
    @State private var password = ""
    @State private var errorMessage: String?
    @State private var showResetInfo = false

    var body: some View {
        ZStack {
            SageBackground()
            ScrollView {
                VStack(spacing: 20) {
                    ScreenHeader(title: "Welcome back", subtitle: "Sign in to see what's happening in RVA.")

                    if let errorMessage {
                        ErrorBanner(message: errorMessage)
                    }

                    FormCard {
                        LabeledField("Username, email, or phone", text: $identifier,
                                     placeholder: "jordan.rva",
                                     contentType: .username)
                        LabeledField("Password", text: $password,
                                     placeholder: "Your password",
                                     isSecure: true,
                                     contentType: .password)
                        Button("Forgot password?") { showResetInfo = true }
                            .font(.footnote.weight(.semibold))
                            .foregroundStyle(Theme.sageDark)
                    }

                    Button("Sign In", action: signIn)
                        .buttonStyle(PrimaryButtonStyle())

                    Button("New here? Create an account") { router.path = [.chooseType] }
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(Theme.sageDark)
                }
                .padding(24)
            }
            .scrollDismissesKeyboard(.interactively)
        }
        .navigationBarTitleDisplayMode(.inline)
        .alert("Password reset is coming soon", isPresented: $showResetInfo) {
            Button("OK", role: .cancel) {}
        } message: {
            Text("For now, use Reset demo data on the first screen to start fresh.")
        }
    }

    private func signIn() {
        guard !identifier.isEmpty, !password.isEmpty else {
            errorMessage = "Enter your username, email, or phone and your password."
            return
        }
        do {
            try auth.signIn(identifier: identifier, password: password)
            errorMessage = nil
        } catch let err {
            errorMessage = err.localizedDescription
        }
    }
}

#Preview {
    NavigationStack { SignInView() }
        .environmentObject(AuthService())
        .environmentObject(Router())
}
