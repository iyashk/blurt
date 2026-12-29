import SwiftUI
import AppKit

extension Color {
    init(hex: UInt32, opacity: Double = 1) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: opacity)
    }
}

enum Theme {
    static let obsidian = Color(hex: 0x0A0B0E)
    static let card = Color(hex: 0x12151C)
    static let border = Color.white.opacity(0.08)
    static let cyan = Color(hex: 0x38BDF8)
    static let violet = Color(hex: 0xA855F7)
    static let emerald = Color(hex: 0x34D399)
    static let textPrimary = Color.white.opacity(0.92)
    static let textSecondary = Color.white.opacity(0.55)

    static func mix(_ a: Color, _ b: Color, _ f: Double) -> Color {
        let ca = NSColor(a).usingColorSpace(.sRGB)!, cb = NSColor(b).usingColorSpace(.sRGB)!
        return Color(.sRGB,
                     red: ca.redComponent + (cb.redComponent - ca.redComponent) * f,
                     green: ca.greenComponent + (cb.greenComponent - ca.greenComponent) * f,
                     blue: ca.blueComponent + (cb.blueComponent - ca.blueComponent) * f)
    }

    static let accent = LinearGradient(colors: [cyan, violet], startPoint: .leading, endPoint: .trailing)
    static let accentDiagonal = LinearGradient(colors: [cyan, violet], startPoint: .topLeading, endPoint: .bottomTrailing)
}

struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(14)
            .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Theme.card))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Theme.border, lineWidth: 1))
    }
}

extension View {
    func card() -> some View { modifier(CardStyle()) }
}

struct GradientButtonStyle: ButtonStyle {
    var prominent = true
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 13, weight: .semibold))
            .foregroundStyle(prominent ? Color.black.opacity(0.85) : Theme.textPrimary)
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .background(
                Capsule()
                    .fill(prominent ? AnyShapeStyle(Theme.accent) : AnyShapeStyle(Color.white.opacity(0.07)))
                    .overlay(Capsule().strokeBorder(prominent ? Color.white.opacity(0.25) : Theme.border, lineWidth: 1))
            )
            .shadow(color: prominent ? Theme.violet.opacity(0.35) : .clear, radius: 8, y: 2)
            .opacity(isEnabled ? (configuration.isPressed ? 0.8 : 1) : 0.35)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .contentShape(Capsule())
    }
}

/// Soft cyan/violet glow used behind hero areas.
struct AmbientGlow: View {
    var body: some View {
        ZStack {
            RadialGradient(colors: [Theme.cyan.opacity(0.18), .clear], center: .topLeading, startRadius: 0, endRadius: 320)
            RadialGradient(colors: [Theme.violet.opacity(0.16), .clear], center: .topTrailing, startRadius: 0, endRadius: 320)
        }
        .mask(LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom))
        .allowsHitTesting(false)
    }
}

struct DarkField: ViewModifier {
    func body(content: Content) -> some View {
        content
            .textFieldStyle(.plain)
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .background(RoundedRectangle(cornerRadius: 8).fill(Color.white.opacity(0.05)))
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(Theme.border, lineWidth: 1))
            .foregroundStyle(Theme.textPrimary)
    }
}

extension View {
    func darkField() -> some View { modifier(DarkField()) }
}
