import SwiftUI

/// Four heart-shaped leaves arranged around the center (drawn in code, no image needed).
struct CloverLeavesShape: Shape {
    func path(in rect: CGRect) -> Path {
        let s = min(rect.width, rect.height)
        let center = CGPoint(x: rect.midX, y: rect.midY)
        let w = s * 0.46   // leaf width
        let h = s * 0.46   // leaf height

        // One heart with its tip at (0, 0) and its lobes pointing "up" (negative y).
        var leaf = Path()
        leaf.move(to: .zero)
        leaf.addCurve(to: CGPoint(x: -w / 2, y: -h * 0.60),
                      control1: CGPoint(x: -w * 0.10, y: -h * 0.20),
                      control2: CGPoint(x: -w / 2, y: -h * 0.35))
        leaf.addCurve(to: CGPoint(x: 0, y: -h * 0.78),
                      control1: CGPoint(x: -w / 2, y: -h * 1.05),
                      control2: CGPoint(x: -w * 0.05, y: -h * 1.00))
        leaf.addCurve(to: CGPoint(x: w / 2, y: -h * 0.60),
                      control1: CGPoint(x: w * 0.05, y: -h * 1.00),
                      control2: CGPoint(x: w / 2, y: -h * 1.05))
        leaf.addCurve(to: .zero,
                      control1: CGPoint(x: w / 2, y: -h * 0.35),
                      control2: CGPoint(x: w * 0.10, y: -h * 0.20))
        leaf.closeSubpath()

        // Nudge each leaf slightly out from the center so they read as four separate leaves.
        let gap = CGAffineTransform(translationX: 0, y: -s * 0.025)
        var clover = Path()
        for i in 0..<4 {
            let angle = CGFloat(i) * .pi / 2
            let transform = gap
                .concatenating(CGAffineTransform(rotationAngle: angle))
                .concatenating(CGAffineTransform(translationX: center.x, y: center.y))
            clover.addPath(leaf.applying(transform))
        }
        return clover
    }
}

/// Curved stem coming out between the bottom and right leaves.
struct CloverStemShape: Shape {
    func path(in rect: CGRect) -> Path {
        let s = min(rect.width, rect.height)
        let c = CGPoint(x: rect.midX, y: rect.midY)
        var p = Path()
        p.move(to: c)
        p.addQuadCurve(to: CGPoint(x: c.x + s * 0.34, y: c.y + s * 0.46),
                       control: CGPoint(x: c.x + s * 0.10, y: c.y + s * 0.40))
        return p
    }
}

struct CloverLogo: View {
    var size: CGFloat = 96
    var color: Color = Theme.sageDark

    var body: some View {
        ZStack {
            CloverStemShape()
                .stroke(color, style: StrokeStyle(lineWidth: size * 0.055, lineCap: .round))
            CloverLeavesShape()
                .fill(color)
        }
        .frame(width: size, height: size)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Charm RVA four-leaf clover")
    }
}

#Preview {
    VStack(spacing: 24) {
        CloverLogo(size: 160)
        CloverLogo(size: 56, color: Theme.sage)
    }
    .padding()
    .background(Theme.cream)
}
