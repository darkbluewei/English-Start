import SwiftUI

private struct SpeakableTapModifier: ViewModifier {
    let text: String
    let vm: AppViewModel
    let slow: Bool
    @State private var isHovered: Bool = false
    @State private var isPressed: Bool = false

    func body(content: Content) -> some View {
        content
            .padding(.horizontal, 6)
            .padding(.vertical, 3)
            .padding(.trailing, isHovered ? 20 : 0)
            .background(
                RoundedRectangle(cornerRadius: 8, style: .continuous)
                    .fill(isHovered ? Color.accentColor.opacity(0.11) : Color.clear)
            )
            .overlay(alignment: .trailing) {
                Image(systemName: "speaker.wave.2.fill")
                    .font(.system(size: 12.5, weight: .semibold))
                    .foregroundStyle(Color.accentColor)
                    .padding(.trailing, 5)
                    .opacity(isHovered ? 0.94 : 0.0)
                    .scaleEffect(isHovered ? 1.0 : 0.65)
                    .allowsHitTesting(false)
            }
            .scaleEffect(isPressed ? 0.97 : 1.0)
            .contentShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
            .animation(.spring(response: 0.2, dampingFraction: 0.76), value: isHovered)
            .animation(.spring(response: 0.14, dampingFraction: 0.7), value: isPressed)
            .help("点击直接朗读英文")
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .handCursor()
            .onTapGesture {
                let clean = text.trimmingCharacters(in: .whitespacesAndNewlines)
                guard !clean.isEmpty else { return }
                isPressed = true
                MacSoundFeedback.click()
                vm.speak(clean, slowOverride: slow ? true : nil)
                Task { @MainActor in
                    try? await Task.sleep(for: .milliseconds(120))
                    isPressed = false
                }
            }
            .accessibilityAddTraits(.isButton)
            .accessibilityHint("点击朗读英文")
    }
}

public extension View {
    /// Makes any English word or sentence directly clickable to speak aloud via the active macOS TTS voice,
    /// with native pointing-hand cursor, soft highlight pill, and speaker cue on hover.
    func speakable(_ text: String, vm: AppViewModel, slow: Bool = false) -> some View {
        modifier(SpeakableTapModifier(text: text, vm: vm, slow: slow))
    }
}
