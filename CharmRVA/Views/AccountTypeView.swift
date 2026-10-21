import SwiftUI

/// PRO01 / UC01 step 2: choose User or Vendor.
struct AccountTypeView: View {
    @EnvironmentObject private var router: Router

    var body: some View {
        ZStack {
            SageBackground()
            ScrollView {
                VStack(spacing: 20) {
                    ScreenHeader(title: "Join Charm RVA", subtitle: "How will you use the app?")

                    TypeCard(icon: "person.2.fill",
                             title: "I'm looking for events",
                             detail: "Find concerts, food pop-ups, and meetups around Richmond.") {
                        router.push(.userSignup)
                    }

                    TypeCard(icon: "storefront.fill",
                             title: "I host events",
                             detail: "Sign up as a vendor. You can post events once your organization is verified.") {
                        router.push(.vendorSignup)
                    }
                }
                .padding(24)
            }
        }
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct TypeCard: View {
    let icon: String
    let title: String
    let detail: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .font(.title2)
                    .foregroundStyle(.white)
                    .frame(width: 52, height: 52)
                    .background(Theme.sageDark, in: Circle())
                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.headline)
                        .foregroundStyle(Theme.sageDeep)
                    Text(detail)
                        .font(.subheadline)
                        .foregroundStyle(Theme.sageDeep.opacity(0.75))
                        .multilineTextAlignment(.leading)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right")
                    .foregroundStyle(Theme.sageDark)
            }
            .padding(18)
            .background(Theme.cream.opacity(0.92), in: RoundedRectangle(cornerRadius: 22))
            .overlay(RoundedRectangle(cornerRadius: 22).stroke(Theme.sage.opacity(0.6)))
            .shadow(color: Theme.sageDeep.opacity(0.08), radius: 10, y: 4)
        }
        .buttonStyle(.plain)
    }
}
