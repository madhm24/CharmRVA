import SwiftUI
import UIKit

@main
struct CharmRVAApp: App {
    @StateObject private var auth = AuthService()
    @StateObject private var router = Router()

    init() {
        // Sage styling for segmented pickers (Phone / Email toggle)
        UISegmentedControl.appearance().selectedSegmentTintColor = UIColor(Theme.sageDark)
        UISegmentedControl.appearance().setTitleTextAttributes([.foregroundColor: UIColor.white], for: .selected)
        UISegmentedControl.appearance().setTitleTextAttributes([.foregroundColor: UIColor(Theme.sageDeep)], for: .normal)
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(auth)
                .environmentObject(router)
                .tint(Theme.sageDark)
                .preferredColorScheme(.light)
        }
    }
}

/// Every screen the signed-out flow can navigate to.
enum Route: Hashable {
    case chooseType      // PRO01 account-type selector
    case userSignup      // PRO02 user registration form
    case vendorSignup    // PRO03 vendor organization form
    case verify          // PRO02 6-digit code entry
    case signIn
}

@MainActor
final class Router: ObservableObject {
    @Published var path: [Route] = []

    func push(_ route: Route) { path.append(route) }
    func popToRoot() { path.removeAll() }
}

/// Shows the sign-up / sign-in flow when signed out, and the welcome page when signed in.
struct RootView: View {
    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var router: Router

    var body: some View {
        Group {
            if let account = auth.currentAccount {
                HomeWelcomeView(account: account)
                    .transition(.opacity)
            } else {
                NavigationStack(path: $router.path) {
                    LandingView()
                        .navigationDestination(for: Route.self) { route in
                            switch route {
                            case .chooseType: AccountTypeView()
                            case .userSignup: SignUpView(type: .user)
                            case .vendorSignup: SignUpView(type: .vendor)
                            case .verify: VerifyCodeView()
                            case .signIn: SignInView()
                            }
                        }
                }
                .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.3), value: auth.currentAccount?.id)
        .onChange(of: auth.currentAccount?.id) { _, _ in
            router.popToRoot()
        }
    }
}
