import AppKit
import DomainCore
import QuartzCore
import SwiftUI

/// Native AppKit CAShapeLayer tracing canvas for the 26 alphabet SVG stroke guides (0...100 top-left coordinate box).
final class LetterTracingNSView: NSView {
    private let guideLayer = CAShapeLayer()
    private let replayLayer = CAShapeLayer()
    private let userLayer = CAShapeLayer()
    private var userPath = CGMutablePath()

    private var guideSVG: String = ""
    private var guideSamples: [NormalizedPoint] = []
    private var userSamples: [NormalizedPoint] = []
    private var isDrawing = false
    private var lastReplayToken: Int = 0
    private var lastClearToken: Int = 0

    var onCoverageChanged: ((Int) -> Void)?

    override var isFlipped: Bool { true }

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.backgroundColor = NSColor.controlBackgroundColor.cgColor
        layer?.cornerRadius = 16
        layer?.borderWidth = 1
        layer?.borderColor = NSColor.separatorColor.cgColor

        guideLayer.fillColor = nil
        guideLayer.strokeColor = NSColor.tertiaryLabelColor.cgColor
        guideLayer.lineWidth = 14
        guideLayer.lineCap = .round
        guideLayer.lineJoin = .round
        guideLayer.lineDashPattern = [12, 10]

        replayLayer.fillColor = nil
        replayLayer.strokeColor = NSColor.systemOrange.cgColor
        replayLayer.lineWidth = 8
        replayLayer.lineCap = .round
        replayLayer.lineJoin = .round
        replayLayer.strokeEnd = 0

        userLayer.fillColor = nil
        userLayer.strokeColor = NSColor.systemBlue.cgColor
        userLayer.lineWidth = 12
        userLayer.lineCap = .round
        userLayer.lineJoin = .round

        layer?.addSublayer(guideLayer)
        layer?.addSublayer(replayLayer)
        layer?.addSublayer(userLayer)
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    override func viewDidChangeEffectiveAppearance() {
        super.viewDidChangeEffectiveAppearance()
        layer?.backgroundColor = NSColor.controlBackgroundColor.cgColor
        layer?.borderColor = NSColor.separatorColor.cgColor
        guideLayer.strokeColor = NSColor.tertiaryLabelColor.cgColor
    }

    override func layout() {
        super.layout()
        rebuildGuidePath()
        rebuildUserPathDisplay()
    }

    func configure(svgPath: String, clearToken: Int, replayToken: Int) {
        let svgChanged = svgPath != guideSVG
        if svgChanged {
            guideSVG = svgPath
            guideSamples = SVGPathParser.samplePoints(svgPath, stepsPerSegment: 12)
            clearDrawing(notify: false)
            rebuildGuidePath()
        }
        if clearToken != lastClearToken {
            lastClearToken = clearToken
            if !svgChanged {
                clearDrawing(notify: false)
            }
        }
        if replayToken != lastReplayToken {
            lastReplayToken = replayToken
            triggerGuideReplayAnimation()
        }
    }

    private func canvasTransform() -> (scale: CGFloat, offsetX: CGFloat, offsetY: CGFloat) {
        let side = max(40, min(bounds.width, bounds.height) * 0.86)
        let scale = side / 100.0
        let offsetX = (bounds.width - side) / 2.0
        let offsetY = (bounds.height - side) / 2.0
        return (scale, offsetX, offsetY)
    }

    private func toViewPoint(_ pt: NormalizedPoint) -> CGPoint {
        let t = canvasTransform()
        return CGPoint(x: t.offsetX + CGFloat(pt.x) * t.scale, y: t.offsetY + CGFloat(pt.y) * t.scale)
    }

    private func toNormalizedPoint(_ viewPt: CGPoint) -> NormalizedPoint {
        let t = canvasTransform()
        return NormalizedPoint(
            x: Double((viewPt.x - t.offsetX) / t.scale),
            y: Double((viewPt.y - t.offsetY) / t.scale)
        )
    }

    private func rebuildGuidePath() {
        let cgPath = CGMutablePath()
        for cmd in SVGPathParser.parse(guideSVG) {
            switch cmd {
            case let .moveTo(pt):
                cgPath.move(to: toViewPoint(pt))
            case let .lineTo(pt):
                cgPath.addLine(to: toViewPoint(pt))
            case let .cubicTo(c1, c2, end):
                cgPath.addCurve(to: toViewPoint(end), control1: toViewPoint(c1), control2: toViewPoint(c2))
            }
        }
        guideLayer.path = cgPath
        replayLayer.path = cgPath
    }

    private func rebuildUserPathDisplay() {
        let display = CGMutablePath()
        var isStart = true
        for p in userSamples {
            let vp = toViewPoint(p)
            if p.x < -900 {
                isStart = true
                continue
            }
            if isStart {
                display.move(to: vp)
                isStart = false
            } else {
                display.addLine(to: vp)
            }
        }
        userLayer.path = display
    }

    private func clearDrawing(notify: Bool = true) {
        userSamples.removeAll(keepingCapacity: true)
        userPath = CGMutablePath()
        userLayer.path = nil
        replayLayer.removeAllAnimations()
        replayLayer.strokeEnd = 0
        if notify {
            onCoverageChanged?(0)
        }
    }

    private func triggerGuideReplayAnimation() {
        replayLayer.removeAllAnimations()
        replayLayer.strokeEnd = 0
        let anim = CABasicAnimation(keyPath: "strokeEnd")
        anim.fromValue = 0
        anim.toValue = 1
        anim.duration = 1.6
        anim.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
        anim.fillMode = .forwards
        anim.isRemovedOnCompletion = false
        replayLayer.add(anim, forKey: "strokeReplay")
    }

    override func mouseDown(with event: NSEvent) {
        let pt = convert(event.locationInWindow, from: nil)
        guard bounds.contains(pt) else { return }
        isDrawing = true
        let norm = toNormalizedPoint(pt)
        userSamples.append(NormalizedPoint(x: -1000, y: -1000)) // stroke break sentinel
        userSamples.append(norm)
        userPath.move(to: pt)
        rebuildUserPathDisplay()
        reportCoverage()
    }

    override func mouseDragged(with event: NSEvent) {
        guard isDrawing else { return }
        let pt = convert(event.locationInWindow, from: nil)
        let norm = toNormalizedPoint(pt)
        userSamples.append(norm)
        userPath.addLine(to: pt)
        rebuildUserPathDisplay()
        reportCoverage()
    }

    override func mouseUp(with event: NSEvent) {
        isDrawing = false
        reportCoverage()
    }

    private func reportCoverage() {
        let valid = userSamples.filter { $0.x > -900 }
        let pct = SVGPathParser.coveragePercent(guideSamples: guideSamples, userPoints: valid)
        onCoverageChanged?(pct)
    }
}

private struct LetterTracingCanvasRepresentable: NSViewRepresentable {
    let svgPath: String
    let clearToken: Int
    let replayToken: Int
    let onCoverageChanged: (Int) -> Void

    func makeNSView(context: Context) -> LetterTracingNSView {
        let view = LetterTracingNSView()
        view.onCoverageChanged = onCoverageChanged
        view.configure(svgPath: svgPath, clearToken: clearToken, replayToken: replayToken)
        return view
    }

    func updateNSView(_ nsView: LetterTracingNSView, context: Context) {
        nsView.onCoverageChanged = onCoverageChanged
        nsView.configure(svgPath: svgPath, clearToken: clearToken, replayToken: replayToken)
    }
}

private enum AlphabetMode: String, CaseIterable {
    case explore = "描红与探索"
    case listenQuiz = "听音选字母"
    case matchGame = "大小写配对"
}

public struct AlphabetWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var mode: AlphabetMode = .explore
    @State private var selectedLetter: String = "A"
    @State private var coveragePercent: Int = 0
    @State private var clearToken: Int = 0
    @State private var replayToken: Int = 0

    // Listen Quiz state
    @State private var quizIndex: Int = 0
    @State private var quizPicked: String?
    @State private var quizScore: Int = 0

    // Match Game state
    @State private var matchRound: Int = 0
    @State private var pickedUpper: String?
    @State private var matchedLetters: Set<String> = []
    @State private var matchFeedback: String?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var letters: [AlphabetItem] { vm.bundle?.alphabet ?? [] }
    private var current: AlphabetItem? {
        letters.first { $0.letter == selectedLetter } ?? letters.first
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                HStack(alignment: .center) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("关卡 01 · 26 个字母入门（AppKit 原生描红）")
                            .font(.system(size: 14, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.blue)
                        Text("已掌握 \(vm.profile.masteredAlphabets.count) / \(max(26, letters.count)) 个字母")
                            .font(.system(size: 28, weight: .bold, design: .rounded))
                    }
                    Spacer()
                    MacSegmentedTabBar(selection: $mode)
                }

                switch mode {
                case .explore:
                    exploreSection
                case .listenQuiz:
                    listenQuizSection
                case .matchGame:
                    matchGameSection
                }
            }
            .padding(26)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(StudioBackdrop(tint: .blue))
    }

    private var exploreSection: some View {
        VStack(alignment: .leading, spacing: 18) {
            AlphabetSoundMapCard(vm: vm, selectedLetter: current?.letter ?? "A") { letter in
                selectedLetter = letter
                coveragePercent = 0
            }

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 48), spacing: 8)], spacing: 8) {
                ForEach(letters) { item in
                    let isSelected = item.letter == (current?.letter ?? "")
                    let isMastered = vm.profile.masteredAlphabets.contains(item.letter)
                    Button {
                        selectedLetter = item.letter
                        coveragePercent = 0
                        vm.speak(item.letter)
                    } label: {
                        ZStack(alignment: .topTrailing) {
                            Text(item.letter)
                                .font(.headline.bold())
                                .frame(maxWidth: .infinity, minHeight: 38)
                            if isMastered {
                                Image(systemName: "checkmark.circle.fill")
                                    .font(.system(size: 13))
                                    .foregroundStyle(.green)
                                    .padding(3)
                            }
                        }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(isSelected ? Color.blue : (isMastered ? Color.green.opacity(0.65) : Color.secondary.opacity(0.35)))
                    .handCursor()
                }
            }

            if let item = current {
                HStack(alignment: .top, spacing: 20) {
                    VStack(spacing: 12) {
                        LetterTracingCanvasRepresentable(
                            svgPath: item.svgPath,
                            clearToken: clearToken,
                            replayToken: replayToken,
                            onCoverageChanged: { pct in
                                coveragePercent = pct
                                if pct >= 78 && !vm.profile.masteredAlphabets.contains(item.letter) {
                                    Task { await vm.markAlphabetMastered(item.letter) }
                                }
                            }
                        )
                        .frame(width: 280, height: 280)

                        HStack(spacing: 10) {
                            Text("描红覆盖率：\(coveragePercent)%")
                                .font(.callout.monospacedDigit().weight(.semibold))
                                .foregroundStyle(coveragePercent >= 78 ? .green : .secondary)
                            Spacer()
                            Button("演示笔顺") { replayToken += 1 }
                                .buttonStyle(TactilePillButtonStyle(tint: .orange))
                            Button("清空") {
                                coveragePercent = 0
                                clearToken += 1
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        }
                        .frame(width: 280)
                    }

                    VStack(alignment: .leading, spacing: 14) {
                        HStack(alignment: .firstTextBaseline, spacing: 12) {
                            Text("\(item.letter) \(item.lower)")
                                .font(.system(size: 54, weight: .heavy, design: .rounded))
                            VStack(alignment: .leading, spacing: 4) {
                                Text("字母音：\(item.nameIpa)")
                                    .font(.headline)
                                    .foregroundStyle(.secondary)
                                Text("拼读音：\(item.phonicSound)")
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundStyle(.blue)
                            }
                            Spacer()
                            if vm.profile.masteredAlphabets.contains(item.letter) {
                                Label("已掌握", systemImage: "checkmark.seal.fill")
                                    .font(.callout.weight(.semibold))
                                    .foregroundStyle(.green)
                            } else {
                                Button("标记已掌握") {
                                    Task { await vm.markAlphabetMastered(item.letter) }
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            }
                        }

                        GroupBox("发音口型提示") {
                            Text(item.phonicTip)
                                .font(.system(size: 17))
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                        }

                        GroupBox("代表单词与例句") {
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Text("\(item.emoji) \(item.word)")
                                        .font(.system(size: 23, weight: .bold, design: .rounded))
                                    Text("\(item.wordIpa) · \(item.wordMeaning)")
                                        .font(.system(size: 16.5))
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                    Button("读单词") { vm.speak(item.word) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                }
                                Divider()
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(item.sentence).font(.system(size: 17.5, weight: .medium))
                                            .speakable(item.sentence, vm: vm)
                                        Text(item.sentenceZh).font(.system(size: 16)).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Button("慢速读句") { vm.speak(item.sentence, slowOverride: true) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }

                        HStack(spacing: 10) {
                            Button {
                                vm.speak(item.letter)
                            } label: {
                                Label("读字母名", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            Button {
                                vm.speak(item.word, slowOverride: true)
                            } label: {
                                Label("慢速示范", systemImage: "tortoise.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }

    @ViewBuilder
    private var listenQuizSection: some View {
        let count = letters.count
        if count >= 4 {
                let target = letters[quizIndex % count]
                let distractors = letters.filter { $0.letter != target.letter }
                    .sorted { lhs, rhs in
                        let lv = (Int(lhs.letter.unicodeScalars.first?.value ?? 65) + quizIndex * 7) % 19
                        let rv = (Int(rhs.letter.unicodeScalars.first?.value ?? 65) + quizIndex * 7) % 19
                        return lv < rv
                    }
                    .prefix(3)
                let options = ([target] + distractors).sorted { $0.letter < $1.letter }

                VStack(spacing: 20) {
                    Text("听音辨字母 · 第 \(quizIndex + 1) 题 · 得分 \(quizScore)")
                        .font(.callout.monospacedDigit())
                        .foregroundStyle(.secondary)

                    Button {
                        vm.speak(target.letter)
                    } label: {
                        Label("点击播放目标字母音", systemImage: "speaker.wave.3.fill")
                            .font(.title3.weight(.semibold))
                            .padding(.horizontal, 24)
                            .padding(.vertical, 12)
                    }
                    .buttonStyle(.borderedProminent)
                    .handCursor()

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 14) {
                        ForEach(options) { opt in
                            let isPicked = quizPicked == opt.letter
                            let isRight = opt.letter == target.letter
                            Button {
                                guard quizPicked == nil else { return }
                                quizPicked = opt.letter
                                if isRight {
                                    quizScore += 10
                                    Task { await vm.markAlphabetMastered(target.letter) }
                                }
                            } label: {
                                Text("\(opt.letter)  \(opt.lower)")
                                    .font(.system(size: 32, weight: .bold, design: .rounded))
                                    .frame(maxWidth: .infinity, minHeight: 82)
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(quizPicked == nil ? Color.secondary.opacity(0.35) : (isRight ? Color.green : (isPicked ? Color.red : Color.secondary.opacity(0.25))))
                            .handCursor()
                        }
                    }
                    .frame(maxWidth: 460)

                    if let picked = quizPicked {
                        Text(picked == target.letter ? "答对了！\(target.letter) 读作 \(target.nameIpa)" : "正确答案是 \(target.letter)（\(target.nameIpa)）")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(picked == target.letter ? Color.green : Color.orange)
                        Button("下一题") {
                            quizPicked = nil
                            quizIndex += 1
                            let nextTarget = letters[quizIndex % count]
                            vm.speak(nextTarget.letter)
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
        }
    }

    private var matchGameSection: some View {
        let sliceCount = min(6, letters.count)
        let start = letters.isEmpty ? 0 : (matchRound * 6) % letters.count
        let batch: [AlphabetItem] = (0..<sliceCount).map { letters[(start + $0) % letters.count] }
        let shuffledLowers = batch.sorted { lhs, rhs in
            let lv = (Int(lhs.lower.unicodeScalars.first?.value ?? 97) * 13 + matchRound * 5) % 23
            let rv = (Int(rhs.lower.unicodeScalars.first?.value ?? 97) * 13 + matchRound * 5) % 23
            return lv < rv
        }

        return VStack(spacing: 18) {
            HStack {
                Text("先点左侧大写字母，再点右侧对应小写字母（\(matchedLetters.count) / \(batch.count)）")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Spacer()
                Button("换一组字母") {
                    matchRound += 1
                    matchedLetters.removeAll()
                    pickedUpper = nil
                    matchFeedback = nil
                }
                .buttonStyle(TactilePillButtonStyle(tint: .blue))
            }

            HStack(alignment: .top, spacing: 28) {
                VStack(spacing: 10) {
                    Text("大写").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.secondary)
                    ForEach(batch) { item in
                        let done = matchedLetters.contains(item.letter)
                        Button {
                            guard !done else { return }
                            pickedUpper = item.letter
                            vm.speak(item.letter)
                        } label: {
                            Text(item.letter)
                                .font(.title2.bold())
                                .frame(maxWidth: .infinity, minHeight: 46)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(done ? Color.green : (pickedUpper == item.letter ? Color.blue : Color.secondary.opacity(0.35)))
                        .disabled(done)
                        .handCursor()
                    }
                }
                .frame(maxWidth: 200)

                VStack(spacing: 10) {
                    Text("小写").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.secondary)
                    ForEach(shuffledLowers) { item in
                        let done = matchedLetters.contains(item.letter)
                        Button {
                            guard !done, let upper = pickedUpper else { return }
                            if upper == item.letter {
                                matchedLetters.insert(item.letter)
                                matchFeedback = "配对成功：\(item.letter) — \(item.lower)"
                                pickedUpper = nil
                                Task { await vm.markAlphabetMastered(item.letter) }
                            } else {
                                matchFeedback = "\(upper) 和 \(item.lower) 不是一对，再试一次"
                            }
                        } label: {
                            Text(item.lower)
                                .font(.title2.bold())
                                .frame(maxWidth: .infinity, minHeight: 46)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(done ? Color.green : Color.orange.opacity(0.65))
                        .disabled(done)
                        .handCursor()
                    }
                }
                .frame(maxWidth: 200)
            }

            if let fb = matchFeedback {
                Text(fb).font(.headline).foregroundStyle(.blue)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(24)
        .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
    }
}
