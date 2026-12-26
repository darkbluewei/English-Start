import SwiftUI

private struct SpeakableTapModifier: ViewModifier {
    let text: String
    let vm: AppViewModel
    let slow: Bool
    @State private var isHovered: Bool = false

    func body(content: Content) -> some View {
        content
            .opacity(isHovered ? 0.72 : 1.0)
            .contentShape(Rectangle())
            .help("点击直接朗读")
            .onHover { hovering in
                isHovered = hovering
            }
            .onTapGesture {
                let clean = text.trimmingCharacters(in: .whitespacesAndNewlines)
                guard !clean.isEmpty else { return }
                vm.speak(clean, slowOverride: slow ? true : nil)
            }
            .accessibilityAddTraits(.isButton)
            .accessibilityHint("点击朗读英文")
    }
}

public extension View {
    /// Makes any English word or sentence directly clickable to speak aloud via the active macOS TTS voice.
    func speakable(_ text: String, vm: AppViewModel, slow: Bool = false) -> some View {
        modifier(SpeakableTapModifier(text: text, vm: vm, slow: slow))
    }
}
