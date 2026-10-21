import SwiftUI

/// PRO01: Welcome screen with Sign Up and Sign In.
struct LandingView: View {
    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var router: Router
    @State private var showResetConfirm = false

    var body: some View {
        ZStack {
            SageBackground()

            VStack(spacing: 28) {
                Spacer()

                CloverLogo(size: 132)

                VStack(spacing: 8) {
                    Text("Charm RVA")
                        .font(.system(size: 40, weight: .bold, design: .rounded))
                        .foregroundStyle(Theme.sageDeep)
                    Text("Your lucky find for Richmond events.")
                        .font(.title3)
                        .foregroundStyle(Theme.sageDeep.opacity(0.75))
                        .multilineTextAlignment(.center)
                }

                Spacer()

                VStack(spacing: 12) {
                    Button("Sign Up") { router.push(.chooseType) }
                        .buttonStyle(PrimaryButtonStyle())
                    Button("Sign In") { router.push(.signIn) }
                        .buttonStyle(SecondaryButtonStyle())
                }

                #if DEBUG
                Button("Reset demo data") { showResetConfirm = true }
                    .font(.footnote)
                    .foregroundStyle(Theme.sageDeep.opacity(0.6))
                #endif
            }
            .padding(24)
        }
        .toolbar(.hidden, for: .navigationBar)
        .confirmationDialog("Delete all accounts saved on this device?",
                            isPresented: $showResetConfirm,
                            titleVisibility: .visible) {
            Button("Reset", role: .destructive) { auth.resetDemoData() }
        }
    }
}

#Preview {
    NavigationStack { LandingView() }
        .environmentObject(AuthService())
        .environmentObject(Router())
}
