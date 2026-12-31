import AppKit
import AVFoundation
import DomainCore
import Observation
import SwiftUI

private enum FluencyTab: String, CaseIterable {
    case fourThreeTwo = "4/3/2 流利度训练"
    case monthlyLog = "月度 2 分钟档案"
    case aiCoach = "AI 外教自纠工坊"
}

private struct FluencyTopic: Identifiable, Hashable {
    let id: String
    let emoji: String
    let titleZh: String
    let promptEn: String
    let starters: [String]
}

private struct MonologueRecord: Identifiable, Codable, Sendable {
    let id: String
    let topicID: String
    let topicTitle: String
    let mode: String // "4/3/2" or "2m"
    let createdAt: TimeInterval
    let durationSec: Int
    let approxWords: Int
    let wpm: Int
    let confidenceStars: Int
    let note: String
    let audioFileName: String?
}

@MainActor
@Observable
private final class MonologueRecorder {
    private(set) var isRecording: Bool = false
    private(set) var isPlaying: Bool = false
    private(set) var currentLevel: Float = 0.08
    private(set) var activeAudioFileName: String?
    private(set) var statusText: String?

    private var recorder: AVAudioRecorder?
    private var player: AVAudioPlayer?
    private var meterTask: Task<Void, Never>?
    private var playbackToken: Int = 0

    static var recordingsDir: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        let dir = base.appendingPathComponent("EnglishPlanetMac/Monologues", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    func startRecording(filePrefix: String) -> String? {
        stopPlayback()
        stopRecording()
        let fileName = "\(filePrefix)_\(Int(Date.now.timeIntervalSince1970)).m4a"
        let url = Self.recordingsDir.appendingPathComponent(fileName)
        let settings: [String: Any] = [
            AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
            AVSampleRateKey: 44_100,
            AVNumberOfChannelsKey: 1,
            AVEncoderAudioQualityKey: AVAudioQuality.medium.rawValue
        ]
        do {
            let rec = try AVAudioRecorder(url: url, settings: settings)
            rec.isMeteringEnabled = true
            guard rec.record() else {
                statusText = "无法启动麦克风录音，请检查系统设置 → 隐私与安全性 → 麦克风。"
                return nil
            }
            recorder = rec
            isRecording = true
            activeAudioFileName = fileName
            statusText = "正在录音…不用追求零错误，先把想法连贯说完！"
            startMetering()
            return fileName
        } catch {
            statusText = "录音初始化失败：\(error.localizedDescription)"
            return nil
        }
    }

    func stopRecording() {
        meterTask?.cancel()
        meterTask = nil
        if let rec = recorder {
            rec.stop()
        }
        recorder = nil
        isRecording = false
        currentLevel = 0.08
    }

    func play(fileName: String) {
        let url = Self.recordingsDir.appendingPathComponent(fileName)
        guard FileManager.default.fileExists(atPath: url.path) else {
            statusText = "未找到对应录音文件。"
            return
        }
        stopRecording()
        stopPlayback()
        do {
            let p = try AVAudioPlayer(contentsOf: url)
            p.prepareToPlay()
            player = p
            isPlaying = true
            activeAudioFileName = fileName
            playbackToken += 1
            let token = playbackToken
            let dur = max(0.3, p.duration)
            p.play()
            Task { @MainActor [weak self] in
                try? await Task.sleep(for: .milliseconds(Int((dur + 0.15) * 1000)))
                guard let self, self.playbackToken == token else { return }
                self.stopPlayback()
            }
        } catch {
            isPlaying = false
            statusText = "播放录音失败：\(error.localizedDescription)"
        }
    }

    func stopPlayback() {
        playbackToken += 1
        player?.stop()
        player = nil
        isPlaying = false
    }

    private func startMetering() {
        meterTask?.cancel()
        meterTask = Task { @MainActor [weak self] in
            while let self, self.isRecording, !Task.isCancelled {
                self.recorder?.updateMeters()
                let power = self.recorder?.averagePower(forChannel: 0) ?? -60
                let normalized = max(0.08, min(1.0, (power + 52.0) / 48.0))
                self.currentLevel = normalized
                try? await Task.sleep(for: .milliseconds(90))
            }
        }
    }
}

public struct FluencyLabWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var tab: FluencyTab = .fourThreeTwo
    @State private var selectedTopicID: String = "work"
    @State private var roundIndex: Int = 0 // 0=4m, 1=3m, 2=2m
    @State private var remainingSec: Int = 240
    @State private var elapsedSec: Int = 0
    @State private var isTimerRunning: Bool = false
    @State private var timerTask: Task<Void, Never>?
    @State private var recorder = MonologueRecorder()

    // Records & saving
    @State private var records: [MonologueRecord] = FluencyLabWorkspaceView.loadRecords()
    @State private var lastAudioFile: String?
    @State private var draftWordsText: String = ""
    @State private var draftStars: Int = 3
    @State private var draftNote: String = ""
    @State private var saveToast: String?

    // Monthly 2-min state
    @State private var monthlyRunning: Bool = false
    @State private var monthlyRemaining: Int = 120
    @State private var monthlyTask: Task<Void, Never>?

    // AI Self-Repair Coach state
    @State private var coachLevel: String = "B1（能日常交流但不流利）"
    @State private var coachScenarioIndex: Int = 0
    @State private var coachErrorFocus: String = "只纠影响理解的 1–2 个高频错误（Lyster & Saito 引导自纠）"
    @State private var copiedFeedback: Bool = false

    // Quick stalled-phrase capture straight into SRS
    @State private var quickZh: String = ""
    @State private var quickEn: String = ""

    private static let recordsKey = "ep_fluency_monologue_records_v1"

    private let topics: [FluencyTopic] = [
        FluencyTopic(id: "work", emoji: "💼", titleZh: "介绍你的工作或日常", promptEn: "Describe what you do every day and one thing you enjoy or find challenging.", starters: ["I currently work as…", "What takes most of my time is…", "To be honest, the hardest part is…"]),
        FluencyTopic(id: "weekend", emoji: "☕", titleZh: "你理想的周末", promptEn: "Talk about how you usually spend your weekend and your ideal relaxing day.", starters: ["Usually on weekends, I tend to…", "If I had a free day, I would…", "That helps me recharge."]),
        FluencyTopic(id: "travel", emoji: "✈️", titleZh: "一次难忘的旅行", promptEn: "Share a memorable trip: where you went, what happened, and why it stood out.", starters: ["One trip I'll never forget is…", "The highlight of the trip was…", "Looking back, I'm glad I…"]),
        FluencyTopic(id: "food", emoji: "🍜", titleZh: "推荐一道你爱的美食", promptEn: "Recommend a dish from your hometown as if talking to a foreign friend.", starters: ["You really have to try…", "It tastes a bit like…", "What makes it special is…"]),
        FluencyTopic(id: "learning", emoji: "📚", titleZh: "为什么想把英语说流利", promptEn: "Explain why you are learning spoken English and what you want to do with it.", starters: ["My main goal is to…", "I used to be afraid of…", "Now I'm getting used to…"]),
        FluencyTopic(id: "tech", emoji: "📱", titleZh: "一个离不开的工具/App", promptEn: "Talk about one app or tool that saves you time every week.", starters: ["I rely on it mostly for…", "It makes a huge difference when…", "Without it, I would probably…"]),
        FluencyTopic(id: "habit", emoji: "🏃", titleZh: "想养成的好习惯", promptEn: "Describe a healthy habit you're building and how you keep it going.", starters: ["I've been trying to…", "At first, it was tough to…", "Little by little, it feels…"]),
        FluencyTopic(id: "movie", emoji: "🎬", titleZh: "最近看过的电影/书", promptEn: "Summarize a movie, show, or book without spoilers and say who would like it.", starters: ["It's basically about…", "What caught my attention was…", "I'd recommend it if you enjoy…"]),
    ]

    private let roundDurations = [240, 180, 120]
    private let roundLabels = ["第 1 轮 · 4 分钟（打草稿）", "第 2 轮 · 3 分钟（压缩提速）", "第 3 轮 · 2 分钟（丝滑脱口）"]

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var activeTopic: FluencyTopic {
        topics.first { $0.id == selectedTopicID } ?? topics[0]
    }

    private var activeRoundTotal: Int {
        roundDurations[min(roundIndex, roundDurations.count - 1)]
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 6) {
                        Label("基于二语习得研究 · 输出与流利度专项", systemImage: "brain.head.profile")
                            .font(.system(size: 13.5, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.teal)
                            .padding(.horizontal, 11)
                            .padding(.vertical, 4)
                            .background(Color.teal.opacity(0.14), in: Capsule())
                        Text("流利度与 AI 外教工坊")
                            .font(.system(size: 30, weight: .bold, design: .rounded))
                        Text("先求说完，再求说对；可理解度高于无口音 · 零压力开口训练")
                            .font(.system(size: 16.5))
                            .foregroundStyle(Color.secondary)
                    }
                    Spacer()
                }

                MacSegmentedTabBar(selection: $tab)

                if let saveToast {
                    Label(saveToast, systemImage: "checkmark.circle.fill")
                        .font(.system(size: 15, weight: .semibold, design: .rounded))
                        .foregroundStyle(Color.green)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(Color.green.opacity(0.12), in: Capsule())
                }

                switch tab {
                case .fourThreeTwo:
                    fourThreeTwoSection
                case .monthlyLog:
                    monthlyLogSection
                case .aiCoach:
                    aiCoachSection
                }
            }
            .padding(26)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(StudioBackdrop(tint: .teal))
        .onDisappear {
            stopAllTimers()
        }
    }

    // MARK: - Tab 1: Nation's 4/3/2 Fluency Drill

    private var fourThreeTwoSection: some View {
        VStack(alignment: .leading, spacing: 18) {
            // Topic Picker Cards
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(topics) { topic in
                        let active = topic.id == selectedTopicID
                        Button {
                            MacSoundFeedback.click()
                            stopAllTimers()
                            selectedTopicID = topic.id
                            roundIndex = 0
                            remainingSec = roundDurations[0]
                            elapsedSec = 0
                        } label: {
                            HStack(spacing: 7) {
                                Text(topic.emoji).font(.system(size: 18))
                                Text(topic.titleZh)
                                    .font(.system(size: 14.5, weight: active ? .bold : .medium, design: .rounded))
                                    .foregroundStyle(active ? Color.white : Color.primary)
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(
                                active ? Color.teal : Color.teal.opacity(0.08),
                                in: Capsule()
                            )
                            .overlay(
                                Capsule().strokeBorder(Color.teal.opacity(active ? 0.45 : 0.18), lineWidth: 1)
                            )
                        }
                        .buttonStyle(.plain)
                        .handCursor()
                    }
                }
            }

            // Round Selector
            HStack(spacing: 10) {
                ForEach(0..<3, id: \.self) { idx in
                    let active = roundIndex == idx
                    Button(roundLabels[idx]) {
                        stopAllTimers()
                        roundIndex = idx
                        remainingSec = roundDurations[idx]
                        elapsedSec = 0
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: active ? .teal : Color.secondary, prominent: active))
                }
                Spacer()
            }

            // Main frosted timer + starters card
            HStack(alignment: .center, spacing: 28) {
                // Circular countdown gauge
                ZStack {
                    let progress = max(0, min(1, Double(remainingSec) / Double(max(1, activeRoundTotal))))
                    Circle()
                        .stroke(Color.teal.opacity(0.16), lineWidth: 14)
                    Circle()
                        .trim(from: 0, to: progress)
                        .stroke(
                            isTimerRunning ? Color.orange : Color.teal,
                            style: StrokeStyle(lineWidth: 14, lineCap: .round)
                        )
                        .rotationEffect(.degrees(-90))
                        .animation(.easeInOut(duration: 0.35), value: progress)

                    VStack(spacing: 4) {
                        Text(formatTime(remainingSec))
                            .font(.system(size: 42, weight: .heavy, design: .rounded).monospacedDigit())
                            .foregroundStyle(Color.primary)
                        Text(isTimerRunning ? "正在开口…" : "准备开始")
                            .font(.system(size: 13.5, weight: .bold))
                            .foregroundStyle(isTimerRunning ? Color.orange : Color.teal)
                    }
                }
                .frame(width: 190, height: 190)

                VStack(alignment: .leading, spacing: 12) {
                    Text("\(activeTopic.emoji) \(activeTopic.titleZh)")
                        .font(.system(size: 24, weight: .bold, design: .rounded))
                    Text(activeTopic.promptEn)
                        .font(.system(size: 17, weight: .medium))
                        .foregroundStyle(Color.secondary)
                        .speakable(activeTopic.promptEn, vm: vm)

                    // Starter Chunks
                    VStack(alignment: .leading, spacing: 6) {
                        Text("启动语块（点一下听发音，卡壳时直接套用）：")
                            .font(.system(size: 13.5, weight: .bold))
                            .foregroundStyle(Color.teal)
                        HStack(spacing: 8) {
                            ForEach(activeTopic.starters, id: \.self) { chunk in
                                Button(chunk) {
                                    MacSoundFeedback.click()
                                    vm.speak(chunk)
                                }
                                .font(.system(size: 14, weight: .semibold, design: .rounded))
                                .foregroundStyle(Color.primary)
                                .buttonStyle(FrostedChipButtonStyle(tint: .teal, cornerRadius: 10))
                            }
                        }
                    }

                    // Live audio level bar
                    if recorder.isRecording {
                        HStack(spacing: 4) {
                            ForEach(0..<16, id: \.self) { idx in
                                let wave = max(0.18, Double(recorder.currentLevel) * (0.55 + 0.45 * sin(Double(idx) * 0.9 + Double(elapsedSec))))
                                RoundedRectangle(cornerRadius: 3)
                                    .fill(Color.orange)
                                    .frame(width: 6, height: CGFloat(24 * wave))
                            }
                            Text("录音中 · \(elapsedSec)s")
                                .font(.system(size: 13.5, weight: .bold).monospacedDigit())
                                .foregroundStyle(Color.orange)
                                .padding(.leading, 8)
                        }
                        .frame(height: 28)
                    }

                    HStack(spacing: 10) {
                        Button {
                            if isTimerRunning {
                                finish432Round()
                            } else {
                                start432Round()
                            }
                        } label: {
                            Label(
                                isTimerRunning ? "结束本轮并停止录音" : "开始本轮并录音",
                                systemImage: isTimerRunning ? "stop.circle.fill" : "mic.circle.fill"
                            )
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: isTimerRunning ? .red : .teal, prominent: true, large: true))

                        if let file = lastAudioFile {
                            Button {
                                if recorder.isPlaying {
                                    recorder.stopPlayback()
                                } else {
                                    recorder.play(fileName: file)
                                }
                            } label: {
                                Label(recorder.isPlaying ? "停止回放" : "回放刚才录音", systemImage: recorder.isPlaying ? "stop.fill" : "play.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                        }

                        if roundIndex < 2 && !isTimerRunning {
                            Button("进入下一轮 (\(roundIndex == 0 ? "3" : "2") 分钟) →") {
                                roundIndex += 1
                                remainingSec = roundDurations[roundIndex]
                                elapsedSec = 0
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .orange))
                        }
                    }

                    if let status = recorder.statusText {
                        Text(status)
                            .font(.system(size: 14))
                            .foregroundStyle(Color.secondary)
                    }
                }
                Spacer(minLength: 0)
            }
            .padding(22)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(Color.teal.opacity(0.24), lineWidth: 1.2)
                    .allowsHitTesting(false)
            )

            // Self-reflection & quick SRS capture card
            HStack(alignment: .top, spacing: 16) {
                VStack(alignment: .leading, spacing: 10) {
                    Label("本轮快速复盘与存档", systemImage: "square.and.pencil")
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                    HStack(spacing: 12) {
                        Text("估测词数:").font(.system(size: 14.5)).foregroundStyle(Color.secondary)
                        TextField("如 160", text: $draftWordsText)
                            .textFieldStyle(.roundedBorder)
                            .frame(width: 90)
                        Text("流畅度:").font(.system(size: 14.5)).foregroundStyle(Color.secondary)
                        HStack(spacing: 3) {
                            ForEach(1...5, id: \.self) { star in
                                Button {
                                    draftStars = star
                                } label: {
                                    Image(systemName: star <= draftStars ? "star.fill" : "star")
                                        .foregroundStyle(Color.orange)
                                }
                                .buttonStyle(.plain)
                                .handCursor()
                            }
                        }
                    }
                    TextField("记下刚才卡壳的地方或下轮想用到的表达…", text: $draftNote)
                        .textFieldStyle(.roundedBorder)
                    Button("保存到进步档案") {
                        saveRecord(mode: "4/3/2 (\(activeRoundTotal / 60)m)")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .teal, prominent: true))
                }
                .padding(16)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))

                VStack(alignment: .leading, spacing: 10) {
                    Label("卡壳表达 → 秒存进复习队列", systemImage: "plus.bubble.fill")
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.orange)
                    Text("研究证明：把对话里说不出的表达做成「中文情境 → 英文」卡片，记忆最牢固。")
                        .font(.system(size: 13.5))
                        .foregroundStyle(Color.secondary)
                    TextField("中文情境（如：老实说，最难的是…）", text: $quickZh)
                        .textFieldStyle(.roundedBorder)
                    TextField("地道英文（如：To be honest, the hardest part is…）", text: $quickEn)
                        .textFieldStyle(.roundedBorder)
                    Button("加入 SRS 复习与游戏池") {
                        let zh = quickZh.trimmingCharacters(in: .whitespacesAndNewlines)
                        let en = quickEn.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !zh.isEmpty, !en.isEmpty else { return }
                        let phrase = PhraseItem(
                            id: "custom-fluency-\(Int(Date.now.timeIntervalSince1970))",
                            en: en,
                            ipa: "",
                            zh: zh,
                            category: "口语卡壳积累",
                            scene: activeTopic.titleZh,
                            register: "日常自然",
                            dialogue: PhraseDialogue(
                                speakerA: en,
                                speakerAZh: zh,
                                speakerB: "Got it, thanks for sharing!",
                                speakerBZh: "明白了，谢谢分享！"
                            ),
                            isCustomImported: true
                        )
                        Task {
                            await vm.importCustomEntries(vocab: [], phrases: [phrase])
                            quickZh = ""
                            quickEn = ""
                            showToast("已加入 SRS 科学复习与游戏题库！")
                        }
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .orange, prominent: true))
                }
                .padding(16)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            }
        }
    }

    // MARK: - Tab 2: Monthly Same-Topic 2-Min Progress Log

    private var monthlyLogSection: some View {
        let topicRecords = records.filter { $0.topicID == selectedTopicID }
        let maxWPM = max(120, topicRecords.map(\.wpm).max() ?? 120)

        return VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 16) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("每月录一段同话题 2 分钟独白")
                        .font(.system(size: 22, weight: .bold, design: .rounded))
                    Text("别只看 App 打卡天数——把同话题前后几个月的语速、停顿和流畅度放在一起比，进步肉眼可见！")
                        .font(.system(size: 15.5))
                        .foregroundStyle(Color.secondary)
                }
                Spacer()
                Button {
                    if monthlyRunning {
                        stopMonthlyRecording()
                    } else {
                        startMonthlyRecording()
                    }
                } label: {
                    Label(
                        monthlyRunning ? "结束录制 (\(formatTime(monthlyRemaining)))" : "开始 2 分钟月度独白",
                        systemImage: monthlyRunning ? "stop.circle.fill" : "record.circle.fill"
                    )
                }
                .buttonStyle(TactilePillButtonStyle(tint: monthlyRunning ? .red : .indigo, prominent: true, large: true))
            }
            .padding(20)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))

            // Topic filter pills
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(topics) { t in
                        let active = t.id == selectedTopicID
                        Button("\(t.emoji) \(t.titleZh)") {
                            selectedTopicID = t.id
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: active ? .indigo : Color.secondary, prominent: active))
                    }
                }
            }

            // Progress bar chart
            VStack(alignment: .leading, spacing: 12) {
                Label("「\(activeTopic.titleZh)」历史语速与自信度趋势", systemImage: "chart.bar.fill")
                    .font(.system(size: 16.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.indigo)

                if topicRecords.isEmpty {
                    Text("还没有该话题的独白记录。先录下你的第一段 2 分钟基准音频吧，下个月再录一段就能对比进步！")
                        .font(.system(size: 15.5))
                        .foregroundStyle(Color.secondary)
                        .padding(.vertical, 16)
                } else {
                    HStack(alignment: .bottom, spacing: 14) {
                        ForEach(topicRecords.suffix(8)) { rec in
                            let ratio = CGFloat(max(0.12, Double(rec.wpm) / Double(maxWPM)))
                            VStack(spacing: 5) {
                                Text(rec.wpm > 0 ? "\(rec.wpm) wpm" : "\(rec.durationSec)s")
                                    .font(.system(size: 12, weight: .bold).monospacedDigit())
                                    .foregroundStyle(Color.indigo)
                                RoundedRectangle(cornerRadius: 8, style: .continuous)
                                    .fill(Color.indigo.gradient)
                                    .frame(width: 44, height: 110 * ratio)
                                Text(shortDate(rec.createdAt))
                                    .font(.system(size: 11.5))
                                    .foregroundStyle(Color.secondary)
                                if let f = rec.audioFileName {
                                    Button {
                                        recorder.play(fileName: f)
                                    } label: {
                                        Image(systemName: "play.circle.fill")
                                            .font(.system(size: 16))
                                            .foregroundStyle(Color.teal)
                                    }
                                    .buttonStyle(.plain)
                                    .handCursor()
                                }
                            }
                        }
                        Spacer()
                    }
                    .padding(.vertical, 8)
                }
            }
            .padding(18)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        }
    }

    // MARK: - Tab 3: Research-Backed AI Self-Repair Coach Workshop

    private var aiCoachSection: some View {
        let scenarios = vm.bundle?.scenarios ?? []
        let chosenScenario = scenarios.isEmpty ? nil : scenarios[min(coachScenarioIndex, scenarios.count - 1)]
        let sceneTitle = chosenScenario?.title ?? activeTopic.titleZh
        let promptText = """
        你是我的英语口语教练。我的水平大约是：\(coachLevel)。

        规则：
        1. 我们用英语进行角色扮演，场景是：\(sceneTitle)。
        2. 你每次只说 1～3 句话，留出更多时间让我说。
        3. 每当我说完一轮话，先正常回应对话内容，然后单独列出最多 2 个最重要的错误（聚焦：\(coachErrorFocus)）。
           对每个错误先给提示（例如“注意时态”），让我自己改正。我改完后，你再给出更地道的说法。
        4. 不要纠正不影响理解的小问题（可理解度优先于无口音）。
        5. 对话结束后，总结 5 个我应该学会的实用表达，格式为：中文情境 → 英文说法。
           我会把它们一键导入我的 SRS 间隔复习队列。
        """

        return VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 12) {
                Label("定制你的 AI 外教陪练提示词（基于 Lyster & Saito 引导自纠法）", systemImage: "wand.and.stars")
                    .font(.system(size: 17, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.purple)

                HStack(spacing: 16) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("你的当前水平").font(.system(size: 13.5, weight: .bold)).foregroundStyle(Color.secondary)
                        Picker("", selection: $coachLevel) {
                            Text("A1–A2（零基础/刚起步）").tag("A1–A2（零基础/刚起步）")
                            Text("B1（能日常交流但不流利）").tag("B1（能日常交流但不流利）")
                            Text("B2（想提升地道度与语速）").tag("B2（想提升地道度与语速）")
                        }
                        .labelsHidden()
                        .frame(width: 240)
                    }

                    VStack(alignment: .leading, spacing: 4) {
                        Text("实战场景").font(.system(size: 13.5, weight: .bold)).foregroundStyle(Color.secondary)
                        Picker("", selection: $coachScenarioIndex) {
                            ForEach(Array(scenarios.enumerated()), id: \.offset) { idx, sc in
                                Text("\(sc.emoji) \(sc.title)").tag(idx)
                            }
                        }
                        .labelsHidden()
                        .frame(width: 240)
                    }
                }

                VStack(alignment: .leading, spacing: 4) {
                    Text("纠错聚焦").font(.system(size: 13.5, weight: .bold)).foregroundStyle(Color.secondary)
                    Picker("", selection: $coachErrorFocus) {
                        Text("只纠影响理解的高频错误").tag("只纠影响理解的 1–2 个高频错误（Lyster & Saito 引导自纠）")
                        Text("时态与动词变形").tag("时态与动词变形（先提示我自己改）")
                        Text("冠词与介词搭配").tag("冠词与介词搭配（先提示我自己改）")
                        Text("中式直译改地道语块").tag("中式直译与地道语块替换")
                    }
                    .labelsHidden()
                    .frame(width: 340)
                }

                Text(promptText)
                    .font(.system(size: 15, design: .monospaced))
                    .textSelection(.enabled)
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.purple.opacity(0.07), in: RoundedRectangle(cornerRadius: 14, style: .continuous))

                HStack(spacing: 12) {
                    Button {
                        NSPasteboard.general.clearContents()
                        NSPasteboard.general.setString(promptText, forType: .string)
                        copiedFeedback = true
                        vm.sfx.play(.correct)
                        showToast("已复制提示词！直接粘贴到 ChatGPT / Gemini 语音对话即可开练")
                    } label: {
                        Label(copiedFeedback ? "已复制提示词" : "一键复制提示词", systemImage: copiedFeedback ? "checkmark.circle.fill" : "doc.on.doc.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .purple, prominent: true, large: true))

                    Button {
                        vm.showImportSheet = true
                    } label: {
                        Label("聊完导入 AI 总结的表达", systemImage: "square.and.arrow.down")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .orange, large: true))
                }
            }
            .padding(20)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        }
    }

    // MARK: - Timer & Persistence Helpers

    private func start432Round() {
        stopAllTimers()
        if remainingSec <= 0 { remainingSec = activeRoundTotal }
        elapsedSec = 0
        lastAudioFile = recorder.startRecording(filePrefix: "432_\(selectedTopicID)")
        isTimerRunning = true
        timerTask = Task { @MainActor in
            while isTimerRunning && remainingSec > 0 && !Task.isCancelled {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled, isTimerRunning else { break }
                remainingSec -= 1
                elapsedSec += 1
            }
            if isTimerRunning && remainingSec <= 0 {
                finish432Round()
                vm.sfx.play(.fanfare)
            }
        }
    }

    private func finish432Round() {
        timerTask?.cancel()
        timerTask = nil
        isTimerRunning = false
        recorder.stopRecording()
        vm.recordActivity(points: 2)
    }

    private func startMonthlyRecording() {
        stopAllTimers()
        monthlyRemaining = 120
        elapsedSec = 0
        lastAudioFile = recorder.startRecording(filePrefix: "monthly_\(selectedTopicID)")
        monthlyRunning = true
        monthlyTask = Task { @MainActor in
            while monthlyRunning && monthlyRemaining > 0 && !Task.isCancelled {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled, monthlyRunning else { break }
                monthlyRemaining -= 1
                elapsedSec += 1
            }
            if monthlyRunning && monthlyRemaining <= 0 {
                stopMonthlyRecording()
                vm.sfx.play(.fanfare)
            }
        }
    }

    private func stopMonthlyRecording() {
        monthlyTask?.cancel()
        monthlyTask = nil
        monthlyRunning = false
        recorder.stopRecording()
        saveRecord(mode: "2m 月度独白")
    }

    private func stopAllTimers() {
        timerTask?.cancel()
        timerTask = nil
        monthlyTask?.cancel()
        monthlyTask = nil
        isTimerRunning = false
        monthlyRunning = false
        recorder.stopRecording()
        recorder.stopPlayback()
    }

    private func saveRecord(mode: String) {
        let dur = max(1, elapsedSec)
        let words = Int(draftWordsText.trimmingCharacters(in: .whitespaces)) ?? 0
        let wpm = words > 0 ? Int(Double(words) / (Double(dur) / 60.0)) : 0
        let entry = MonologueRecord(
            id: UUID().uuidString,
            topicID: selectedTopicID,
            topicTitle: activeTopic.titleZh,
            mode: mode,
            createdAt: Date.now.timeIntervalSince1970,
            durationSec: dur,
            approxWords: words,
            wpm: wpm,
            confidenceStars: draftStars,
            note: draftNote.trimmingCharacters(in: .whitespacesAndNewlines),
            audioFileName: lastAudioFile
        )
        records.append(entry)
        Self.persistRecords(records)
        draftWordsText = ""
        draftNote = ""
        vm.recordActivity(points: 3)
        showToast("已存档到「\(activeTopic.titleZh)」进步档案！")
    }

    private func showToast(_ text: String) {
        saveToast = text
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(3))
            if saveToast == text { saveToast = nil }
        }
    }

    private func formatTime(_ sec: Int) -> String {
        let m = sec / 60
        let s = sec % 60
        return String(format: "%d:%02d", m, s)
    }

    private func shortDate(_ ts: TimeInterval) -> String {
        let fmt = DateFormatter()
        fmt.locale = Locale(identifier: "en_US_POSIX")
        fmt.dateFormat = "M/d"
        return fmt.string(from: Date(timeIntervalSince1970: ts))
    }

    private static func loadRecords() -> [MonologueRecord] {
        guard let data = UserDefaults.standard.data(forKey: recordsKey),
              let decoded = try? JSONDecoder().decode([MonologueRecord].self, from: data) else {
            return []
        }
        return decoded
    }

    private static func persistRecords(_ items: [MonologueRecord]) {
        if let data = try? JSONEncoder().encode(items) {
            UserDefaults.standard.set(data, forKey: recordsKey)
        }
    }
}
