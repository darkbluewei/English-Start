import AVFoundation
import AVKit
import DomainCore
import Foundation
import Observation
import SwiftUI

public struct NativeVoiceOption: Identifiable, Hashable, Sendable {
    public let id: String
    public let name: String
    public let language: String
    public let isEnhancedOrPremium: Bool
}

private final class SynthesizerDelegateProxy: NSObject, AVSpeechSynthesizerDelegate, @unchecked Sendable {
    var onRange: (@Sendable (NSRange) -> Void)?
    var onFinish: (@Sendable () -> Void)?

    func speechSynthesizer(
        _ synthesizer: AVSpeechSynthesizer,
        willSpeakRangeOfSpeechString characterRange: NSRange,
        utterance: AVSpeechUtterance
    ) {
        onRange?(characterRange)
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        onFinish?()
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        onFinish?()
    }
}

@MainActor
@Observable
public final class SpeechCoordinator {
    private let synthesizer = AVSpeechSynthesizer()
    private let delegateProxy = SynthesizerDelegateProxy()

    public private(set) var isSpeaking: Bool = false
    public private(set) var activeText: String = ""
    public private(set) var highlightedRange: NSRange?
    public private(set) var availableEnglishVoices: [NativeVoiceOption] = []

    public init() {
        delegateProxy.onRange = { [weak self] range in
            Task { @MainActor [weak self] in
                self?.highlightedRange = range
            }
        }
        delegateProxy.onFinish = { [weak self] in
            Task { @MainActor [weak self] in
                self?.isSpeaking = false
                self?.highlightedRange = nil
            }
        }
        synthesizer.delegate = delegateProxy
        refreshVoices()
    }

    public func refreshVoices() {
        availableEnglishVoices = AVSpeechSynthesisVoice.speechVoices()
            .filter { $0.language.lowercased().hasPrefix("en") }
            .sorted { lhs, rhs in
                if lhs.quality != rhs.quality {
                    return lhs.quality.rawValue > rhs.quality.rawValue
                }
                return lhs.name < rhs.name
            }
            .map {
                NativeVoiceOption(
                    id: $0.identifier,
                    name: $0.name,
                    language: $0.language,
                    isEnhancedOrPremium: $0.quality != .default
                )
            }
    }

    public func speak(
        _ text: String,
        accent: VoiceAccent = .us,
        slow: Bool = false,
        voiceIdentifier: String = ""
    ) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        stop()

        let utterance = AVSpeechUtterance(string: trimmed)
        if !voiceIdentifier.isEmpty, let exact = AVSpeechSynthesisVoice(identifier: voiceIdentifier) {
            utterance.voice = exact
        } else if let best = AVSpeechSynthesisVoice.speechVoices()
            .filter({ $0.language.lowercased().hasPrefix(accent.rawValue.lowercased()) })
            .sorted(by: { $0.quality.rawValue > $1.quality.rawValue })
            .first {
            utterance.voice = best
        } else {
            utterance.voice = AVSpeechSynthesisVoice(language: accent.rawValue)
        }

        utterance.rate = slow
            ? AVSpeechUtteranceMinimumSpeechRate + 0.14
            : AVSpeechUtteranceDefaultSpeechRate * 0.94
        utterance.pitchMultiplier = 1.02

        activeText = trimmed
        highlightedRange = nil
        isSpeaking = true
        synthesizer.speak(utterance)
    }

    /// Plays a coaching shadowing sequence: natural pace -> breathing pause to repeat aloud -> slow breakdown.
    public func speakShadowing(
        _ text: String,
        accent: VoiceAccent = .us,
        voiceIdentifier: String = ""
    ) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        stop()

        let resolvedVoice: AVSpeechSynthesisVoice?
        if !voiceIdentifier.isEmpty, let exact = AVSpeechSynthesisVoice(identifier: voiceIdentifier) {
            resolvedVoice = exact
        } else if let best = AVSpeechSynthesisVoice.speechVoices()
            .filter({ $0.language.lowercased().hasPrefix(accent.rawValue.lowercased()) })
            .sorted(by: { $0.quality.rawValue > $1.quality.rawValue })
            .first {
            resolvedVoice = best
        } else {
            resolvedVoice = AVSpeechSynthesisVoice(language: accent.rawValue)
        }

        let natural = AVSpeechUtterance(string: trimmed)
        natural.voice = resolvedVoice
        natural.rate = AVSpeechUtteranceDefaultSpeechRate * 0.96
        natural.pitchMultiplier = 1.02
        natural.postUtteranceDelay = 1.35

        let slowRepeat = AVSpeechUtterance(string: trimmed)
        slowRepeat.voice = resolvedVoice
        slowRepeat.rate = AVSpeechUtteranceMinimumSpeechRate + 0.15
        slowRepeat.pitchMultiplier = 1.01

        activeText = trimmed
        highlightedRange = nil
        isSpeaking = true
        synthesizer.speak(natural)
        synthesizer.speak(slowRepeat)
    }

    public func stop() {
        if synthesizer.isSpeaking {
            synthesizer.stopSpeaking(at: .immediate)
        }
        isSpeaking = false
        highlightedRange = nil
    }
}

/// AppKit NSViewRepresentable wrapper for AVKit.AVPlayerView with macOS native playback speed, PiP & AirPlay controls
public struct NativeAVPlayerView: NSViewRepresentable {
    public let player: AVPlayer

    public init(player: AVPlayer) {
        self.player = player
    }

    public func makeNSView(context: Context) -> AVPlayerView {
        let view = AVPlayerView()
        view.controlsStyle = .inline
        view.showsFullScreenToggleButton = true
        view.allowsPictureInPicturePlayback = true
        view.player = player
        return view
    }

    public func updateNSView(_ nsView: AVPlayerView, context: Context) {
        if nsView.player !== player {
            nsView.player = player
        }
    }
}
