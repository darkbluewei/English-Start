import AVFoundation
import DomainCore
import Foundation
import Observation
import Speech

/// Bridges AVAudioEngine realtime audio thread taps into SFSpeechAudioBufferRecognitionRequest under Swift 6 strict concurrency.
private final class AudioTapBridge: @unchecked Sendable {
    private let lock = NSLock()
    private var request: SFSpeechAudioBufferRecognitionRequest?

    func attach(_ request: SFSpeechAudioBufferRecognitionRequest?) {
        lock.lock()
        self.request = request
        lock.unlock()
    }

    func append(_ buffer: AVAudioPCMBuffer) {
        lock.lock()
        let active = request
        lock.unlock()
        active?.append(buffer)
    }
}

@MainActor
@Observable
public final class SpeechRecognitionCoordinator {
    public private(set) var isRecording: Bool = false
    public private(set) var transcript: String = ""
    public private(set) var statusMessage: String?
    public private(set) var lastScore: SpeechScoreResult?
    public private(set) var activeTargetID: String = ""

    private var audioEngine: AVAudioEngine?
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    private var recognizer: SFSpeechRecognizer?
    private let tapBridge = AudioTapBridge()

    public init() {}

    public func toggleRecording(targetID: String, expectedText: String, accent: VoiceAccent = .us) {
        if isRecording && activeTargetID == targetID {
            stopAndScore(expectedText: expectedText)
        } else {
            stop()
            activeTargetID = targetID
            lastScore = nil
            transcript = ""
            statusMessage = "正在请求麦克风与语音识别权限…"
            Task { @MainActor [weak self] in
                await self?.beginRecording(expectedText: expectedText, accent: accent)
            }
        }
    }

    public func stopAndScore(expectedText: String) {
        let captured = transcript
        stop()
        if !captured.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            let result = SpeechScorer.evaluate(expected: expectedText, spoken: captured)
            lastScore = result
            statusMessage = "评分完成：\(result.scorePercent) 分 · \(result.ratingLabel)"
        } else {
            statusMessage = "未检测到清晰语音，请靠近麦克风重试"
        }
    }

    public func stop() {
        recognitionRequest?.endAudio()
        tapBridge.attach(nil)

        if let engine = audioEngine {
            if engine.isRunning {
                engine.stop()
            }
            engine.inputNode.removeTap(onBus: 0)
        }
        audioEngine = nil

        recognitionTask?.cancel()
        recognitionTask = nil
        recognitionRequest = nil
        isRecording = false
    }

    public func resetResult() {
        stop()
        transcript = ""
        lastScore = nil
        statusMessage = nil
        activeTargetID = ""
    }

    private func beginRecording(expectedText: String, accent: VoiceAccent) async {
        let speechStatus = await requestSpeechAuthorization()
        guard speechStatus == .authorized else {
            statusMessage = "请在系统设置 → 隐私与安全性 → 语音识别中授权 EnglishPlanetMac"
            return
        }

        let locale = Locale(identifier: accent == .gb ? "en-GB" : "en-US")
        let rec = SFSpeechRecognizer(locale: locale) ?? SFSpeechRecognizer(locale: Locale(identifier: "en-US"))
        guard let rec, rec.isAvailable else {
            statusMessage = "当前系统英语语音识别暂不可用，请稍后重试"
            return
        }
        self.recognizer = rec

        let engine = AVAudioEngine()
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        if rec.supportsOnDeviceRecognition {
            request.requiresOnDeviceRecognition = true
        }

        let inputNode = engine.inputNode
        let format = inputNode.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else {
            statusMessage = "未检测到可用麦克风输入设备"
            return
        }

        self.audioEngine = engine
        self.recognitionRequest = request
        tapBridge.attach(request)

        let bridge = tapBridge
        inputNode.removeTap(onBus: 0)
        inputNode.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in
            bridge.append(buffer)
        }

        do {
            engine.prepare()
            try engine.start()
        } catch {
            stop()
            statusMessage = "麦克风启动失败：\(error.localizedDescription)"
            return
        }

        isRecording = true
        statusMessage = rec.supportsOnDeviceRecognition
            ? "正在离线听写…读完后点击「停止并评分」"
            : "正在听写…读完后点击「停止并评分」"

        recognitionTask = rec.recognitionTask(with: request) { [weak self] result, error in
            let partial = result?.bestTranscription.formattedString
            let isFinal = result?.isFinal ?? false
            let hasError = error != nil
            Task { @MainActor [weak self] in
                guard let self else { return }
                if let partial {
                    self.transcript = partial
                }
                if isFinal || hasError {
                    if self.isRecording {
                        self.stopAndScore(expectedText: expectedText)
                    }
                }
            }
        }
    }

    private func requestSpeechAuthorization() async -> SFSpeechRecognizerAuthorizationStatus {
        await withCheckedContinuation { continuation in
            SFSpeechRecognizer.requestAuthorization { status in
                continuation.resume(returning: status)
            }
        }
    }
}
