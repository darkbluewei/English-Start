import AVFoundation
import Foundation

public enum SoundEffect: Sendable {
    case hover
    case tap
    case correct
    case wrong
    case fanfare
}

/// Synthesizes crisp learning SFX using AVAudioEngine without external audio asset files.
/// Uses a dedicated hover node with gentle cooldown so rapid pointer sweeps stay silky and never clip clicks.
@MainActor
public final class SoundEffectsEngine {
    private var engine: AVAudioEngine?
    private var hoverNode: AVAudioPlayerNode?
    private var sfxNode: AVAudioPlayerNode?
    private var format: AVAudioFormat?
    private var lastHoverTime: TimeInterval = 0
    public var isEnabled: Bool = true
    public var isHoverEnabled: Bool = true

    public init() {}

    public func play(_ effect: SoundEffect) {
        guard isEnabled else { return }
        if effect == .hover {
            guard isHoverEnabled else { return }
            let now = ProcessInfo.processInfo.systemUptime
            // Prevent audio chatter when gliding quickly across many items
            if now - lastHoverTime < 0.075 { return }
            lastHoverTime = now
        }

        guard ensureStarted(), let format else { return }

        if effect == .hover, let hoverNode {
            // Whisper-light crystalline tick (high airy pitch, very short & soft)
            if let buffer = makeHoverBuffer(format: format) {
                hoverNode.stop()
                hoverNode.scheduleBuffer(buffer, at: nil, options: [], completionHandler: nil)
                if !hoverNode.isPlaying {
                    hoverNode.play()
                }
            }
            return
        }

        guard let sfxNode else { return }
        let notes: [(freq: Double, duration: Double, gain: Float)] = switch effect {
        case .hover:
            []
        case .tap:
            // Distinct warm woody/rounded click-pop (noticeably lower & firmer than hover tick)
            [(392.0, 0.026, 0.115), (523.25, 0.042, 0.095)]
        case .correct:
            [(523.25, 0.09, 0.14), (659.25, 0.11, 0.15), (783.99, 0.16, 0.16)]
        case .wrong:
            [(220.0, 0.12, 0.13), (185.0, 0.18, 0.12)]
        case .fanfare:
            [(523.25, 0.09, 0.14), (659.25, 0.09, 0.14), (783.99, 0.09, 0.15), (1046.5, 0.28, 0.18)]
        }

        if let buffer = makeBuffer(notes: notes, format: format) {
            sfxNode.stop()
            sfxNode.scheduleBuffer(buffer, at: nil, options: [], completionHandler: nil)
            if !sfxNode.isPlaying {
                sfxNode.play()
            }
        }
    }

    private func ensureStarted() -> Bool {
        if let engine, engine.isRunning, hoverNode != nil, sfxNode != nil, format != nil {
            return true
        }
        let eng = AVAudioEngine()
        let hNode = AVAudioPlayerNode()
        let sNode = AVAudioPlayerNode()
        let outFormat = AVAudioFormat(standardFormatWithSampleRate: 44_100, channels: 1)
        guard let outFormat else { return false }

        eng.attach(hNode)
        eng.attach(sNode)
        eng.connect(hNode, to: eng.mainMixerNode, format: outFormat)
        eng.connect(sNode, to: eng.mainMixerNode, format: outFormat)
        do {
            try eng.start()
            self.engine = eng
            self.hoverNode = hNode
            self.sfxNode = sNode
            self.format = outFormat
            return true
        } catch {
            return false
        }
    }

    private func makeHoverBuffer(format: AVAudioFormat) -> AVAudioPCMBuffer? {
        let sampleRate = format.sampleRate
        let duration = 0.024
        let count = Int(sampleRate * duration)
        guard count > 0,
              let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(count)),
              let channel = buffer.floatChannelData?[0] else {
            return nil
        }

        buffer.frameLength = AVAudioFrameCount(count)
        for i in 0..<count {
            let t = Double(i) / sampleRate
            // Smooth exponential decay with gentle attack for a silky glass tick
            let attack = min(1.0, Double(i) / (sampleRate * 0.002))
            let decay = exp(-t * 145.0)
            let tone = sin(2.0 * Double.pi * 1320.0 * t) * 0.72 + sin(2.0 * Double.pi * 1980.0 * t) * 0.28
            channel[i] = Float(tone * attack * decay) * 0.036
        }
        return buffer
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
                let fundamental = sin(2.0 * Double.pi * note.freq * t)
                let warmHarmonic = sin(2.0 * Double.pi * note.freq * 2.0 * t) * 0.16
                channel[offset + i] = Float((fundamental + warmHarmonic) * env) * note.gain
            }
            offset += count
        }
        return buffer
    }
}
