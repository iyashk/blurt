import SwiftUI
import AppKit

/// Monochrome + Emerald design system. Emerald is the ONLY accent colour.
enum Theme {
    static let obsidian = Color(hex: 0x07080A)
    static let card = Color(hex: 0x0E1015)
    static let border = Color.white.opacity(0.08)
    static let textPrimary = Color(hex: 0xF8FAFC)
    static let textSecondary = Color(hex: 0x94A3B8)
    static let emerald = Color(hex: 0x10B981)
    /// Dark ink used on top of emerald fills.
    static let onEmerald = Color(hex: 0x03130C)

    static let accent = emerald

    /// Fluid, ambient motion used by the pill (~0.32 s settle, no harsh bounce).
    static let spring = Animation.spring(response: 0.36, dampingFraction: 0.86)

    static func display(_ size: CGFloat) -> Font { .system(size: size, weight: .bold, design: .rounded) }
    static func mono(_ size: CGFloat, weight: Font.Weight = .medium) -> Font { .system(size: size, weight: weight, design: .monospaced) }
}

extension Color {
    init(hex: UInt32, opacity: Double = 1) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: opacity)
    }
}

struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(14)
            .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(Theme.card))
            .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).strokeBorder(Theme.border, lineWidth: 1))
    }
}

extension View {
    func card() -> some View { modifier(CardStyle()) }

    /// Small uppercase caption used for section labels.
    func eyebrow() -> some View {
        self.font(.system(size: 10, weight: .semibold)).tracking(1.2).foregroundStyle(Theme.textSecondary)
    }
}

struct GradientButtonStyle: ButtonStyle {   // name kept; it is now a solid emerald / ghost button
    var prominent = true
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 13, weight: .semibold))
            .foregroundStyle(prominent ? Theme.onEmerald : Theme.textPrimary)
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .background(
                Capsule()
                    .fill(prominent ? Theme.emerald : Color.white.opacity(0.06))
                    .overlay(Capsule().strokeBorder(prominent ? Color.white.opacity(0.18) : Theme.border, lineWidth: 1))
            )
            .shadow(color: prominent ? Theme.emerald.opacity(0.28) : .clear, radius: 8, y: 2)
            .opacity(isEnabled ? (configuration.isPressed ? 0.82 : 1) : 0.35)
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .contentShape(Capsule())
    }
}

/// Barely-there emerald haze behind hero areas.
struct AmbientGlow: View {
    var body: some View {
        RadialGradient(colors: [Theme.emerald.opacity(0.10), .clear], center: .top, startRadius: 0, endRadius: 360)
            .mask(LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom))
            .allowsHitTesting(false)
    }
}

struct DarkField: ViewModifier {
    var mono = false
    func body(content: Content) -> some View {
        content
            .textFieldStyle(.plain)
            .font(mono ? Theme.mono(13) : .system(size: 13))
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .background(RoundedRectangle(cornerRadius: 8).fill(Color.white.opacity(0.04)))
            .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(Theme.border, lineWidth: 1))
            .foregroundStyle(Theme.textPrimary)
    }
}

extension View {
    func darkField(mono: Bool = false) -> some View { modifier(DarkField(mono: mono)) }
}

/// Physical-looking key preview, lights up emerald while the hotkey is held.
struct Keycap: View {
    let text: String
    var pressed = false

    var body: some View {
        Text(text)
            .font(Theme.mono(15, weight: .semibold))
            .foregroundStyle(pressed ? Theme.onEmerald : Theme.textPrimary)
            .padding(.horizontal, 16)
            .frame(minWidth: 64, minHeight: 44)
            .background(
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                    .fill(pressed ? Theme.emerald : Color(hex: 0x161A22))
            )
            .overlay(RoundedRectangle(cornerRadius: 9, style: .continuous).strokeBorder(Theme.border, lineWidth: 1))
            .shadow(color: .black.opacity(0.6), radius: 0, y: pressed ? 1 : 3)
            .shadow(color: pressed ? Theme.emerald.opacity(0.45) : .clear, radius: 12)
            .offset(y: pressed ? 2 : 0)
            .animation(.easeOut(duration: 0.1), value: pressed)
    }
}
