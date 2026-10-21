import SwiftUI

/// The page people land on after signing up or signing in.
struct HomeWelcomeView: View {
    let account: Account

    @EnvironmentObject private var auth: AuthService
    @State private var showComingSoon = false

    init(account: Account) {
        self.account = account
    }

    var body: some View {
        ZStack {
            SageBackground()
            ScrollView {
                VStack(spacing: 24) {
                    CloverLogo(size: 110)
                        .padding(.top, 32)

                    VStack(spacing: 8) {
                        Text("Welcome to Charm RVA,")
                            .font(.title3)
                            .foregroundStyle(Theme.sageDeep.opacity(0.8))
                        Text("\(account.firstName)!")
                            .font(.system(size: 38, weight: .bold, design: .rounded))
                            .foregroundStyle(Theme.sageDeep)
                            .multilineTextAlignment(.center)
                    }

                    if account.type == .vendor {
                        vendorStatusCard
                    } else {
                        nextStepCard
                    }

                    FormCard {
                        SectionTitle("Your account")
                        InfoRow(label: "Username", value: "@\(account.username)")
                        InfoRow(label: account.phone != nil ? "Phone" : "Email", value: account.contactDisplay)
                        InfoRow(label: "Account type", value: account.type == .vendor ? "Vendor" : "User")
                        if let org = account.organization {
                            InfoRow(label: "Organization", value: org.name)
                        }
                    }

                    Button("Sign Out") { auth.signOut() }
                        .buttonStyle(SecondaryButtonStyle())
                }
                .padding(24)
            }
        }
        .alert("Coming soon", isPresented: $showComingSoon) {
            Button("OK", role: .cancel) {}
        } message: {
            Text("This part of Charm RVA is still being built.")
        }
    }

    /// SRS: after sign-up the user takes the interest survey (next sprint).
    private var nextStepCard: some View {
        FormCard {
            Label("You're all set", systemImage: "checkmark.seal.fill")
                .font(.headline)
                .foregroundStyle(Theme.sageDark)
            Text("Next, tell us what you're into so we can show you events you'll love.")
                .font(.subheadline)
                .foregroundStyle(Theme.sageDeep)
            Button("Take the interest survey") { showComingSoon = true }
                .buttonStyle(PrimaryButtonStyle())
        }
    }

    /// BR05: vendors can't post events until verified (UC03).
    private var vendorStatusCard: some View {
        FormCard {
            Label("Status: \((account.vendorStatus ?? .unverified).label)", systemImage: "clock.badge.exclamationmark")
                .font(.headline)
                .foregroundStyle(Theme.sageDark)
            Text("You'll be able to post events after the Charm RVA team verifies your organization.")
                .font(.subheadline)
                .foregroundStyle(Theme.sageDeep)
            Button("Apply for Verification") { showComingSoon = true }
                .buttonStyle(PrimaryButtonStyle())
        }
    }
}

private struct InfoRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .foregroundStyle(Theme.sageDeep.opacity(0.7))
            Spacer()
            Text(value)
                .fontWeight(.medium)
                .foregroundStyle(Theme.sageDeep)
                .multilineTextAlignment(.trailing)
        }
        .font(.subheadline)
    }
}
