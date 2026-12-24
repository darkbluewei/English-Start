import AVFoundation
import Foundation

public enum SoundEffect: Sendable {
    case tap
    case correct
    case wrong
    case fanfare
}

/// Synthesizes crisp learning SFX using AVAudioEngine without external audio asset files.
@MainActor
public final class SoundEffectsEngine {
    private var engine: AVAudioEngine?
    private var playerNode: AVAudioPlayerNode?
    private var format: AVAudioFormat?
    public var isEnabled: Bool = true

    public init() {}

    public func play(_ effect: SoundEffect) {
        guard isEnabled else { return }
        guard ensureStarted(), let playerNode, let format else { return }

        let notes: [(freq: Double, duration: Double, gain: Float)] = switch effect {
        case .tap:
            [(660, 0.055, 0.08)]
        case .correct:
            [(523.25, 0.09, 0.14), (659.25, 0.11, 0.15), (783.99, 0.16, 0.16)]
        case .wrong:
            [(220.0, 0.12, 0.13), (185.0, 0.18, 0.12)]
        case .fanfare:
            [(523.25, 0.09, 0.14), (659.25, 0.09, 0.14), (783.99, 0.09, 0.15), (1046.5, 0.28, 0.18)]
        }

        if let buffer = makeBuffer(notes: notes, format: format) {
            playerNode.stop()
            playerNode.scheduleBuffer(buffer, at: nil, options: [], completionHandler: nil)
            if !playerNode.isPlaying {
                playerNode.play()
            }
        }
    }

    private func ensureStarted() -> Bool {
        if let engine, engine.isRunning, playerNode != nil, format != nil {
            return true
        }
        let eng = AVAudioEngine()
        let node = AVAudioPlayerNode()
        let outFormat = AVAudioFormat(standardFormatWithSampleRate: 44_100, channels: 1)
        guard let outFormat else { return false }

        eng.attach(node)
        eng.connect(node, to: eng.mainMixerNode, format: outFormat)
        do {
            try eng.start()
            self.engine = eng
            self.playerNode = node
            self.format = outFormat
            return true
        } catch {
            return false
        }
    }

    private func makeBuffer(notes: [(freq: Double, duration: Double, gain: Float)], format: AVAudioFormat) -> AVAudioPCMBuffer? {
        let sampleRate = format.sampleRate
        let totalFrames = notes.reduce(0) { $0 + AVAudioFrameCount(sampleRate * $1.duration) }
        guard totalFrames > 0,
              let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: totalFrames),
              let channel = buffer.floatChannelData?[0] else {
            return nil
        }

        buffer.frameLength = totalFrames
        var offset = 0
        for note in notes {
            let count = Int(sampleRate * note.duration)
            for i in 0..<count {
                let t = Double(i) / sampleRate
                let env = sin(Double(i) / Double(max(1, count)) * Double.pi)
                let sample = sin(2.0 * Double.pi * note.freq * t) * env
                channel[offset + i] = Float(sample) * note.gain
            }
            offset += count
        }
        return buffer
    }
}
