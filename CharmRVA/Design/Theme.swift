import SwiftUI

extension Color {
    init(hex: UInt32) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: 1)
    }
}

/// Charm RVA sage green palette. Change colors here and the whole app follows.
enum Theme {
    static let sage      = Color(hex: 0x9CAF88)  // main sage green
    static let sageDark  = Color(hex: 0x5E7754)  // buttons, clover (passes contrast with white text)
    static let sageDeep  = Color(hex: 0x34452F)  // headings and body text
    static let sageLight = Color(hex: 0xDDE6D5)  // soft fills
    static let cream     = Color(hex: 0xF6F4EC)  // background
    static let error     = Color(hex: 0xB4473D)

    static let cornerRadius: CGFloat = 14
}

/// Cream-to-sage background with a faint clover in the corner.
struct SageBackground: View {
    var body: some View {
        ZStack(alignment: .topTrailing) {
            LinearGradient(colors: [Theme.cream, Theme.sageLight],
                           startPoint: .top, endPoint: .bottom)
            CloverLogo(size: 260, color: Theme.sage.opacity(0.14))
                .rotationEffect(.degrees(18))
                .offset(x: 90, y: -50)
                .accessibilityHidden(true)
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
    }
}
