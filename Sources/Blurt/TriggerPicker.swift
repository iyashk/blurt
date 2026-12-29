import SwiftUI
import BlurtCore

/// Themed two-way segmented control for the trigger mode.
struct TriggerPicker: View {
    @Binding var selection: TriggerMode

    var body: some View {
        HStack(spacing: 4) {
            ForEach(TriggerMode.allCases) { mode in
                let on = mode == selection
                Button { withAnimation(.easeOut(duration: 0.15)) { selection = mode } } label: {
                    Text(mode.shortTitle)
                        .font(.system(size: 12, weight: on ? .semibold : .regular))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 7)
                        .foregroundStyle(on ? Color.black.opacity(0.85) : Theme.textPrimary)
                        .background(Capsule().fill(on ? AnyShapeStyle(Theme.accent) : AnyShapeStyle(Color.clear)))
                        .contentShape(Capsule())
                }
                .buttonStyle(.plain)
                .focusEffectDisabled()
            }
        }
        .padding(3)
        .background(Capsule().fill(Color.white.opacity(0.06)))
        .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
    }
}
