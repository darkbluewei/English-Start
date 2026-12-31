import DomainCore
import SwiftUI

// MARK: - 1. Speaking Scenario Flow & Direction Mini-Map

struct SpeakingFlowDiagramCard: View {
    @Bindable var vm: AppViewModel
    let scenario: ScenarioItem

    private var isDirectionScene: Bool {
        let low = scenario.id.lowercased()
        return low.contains("direction")
            || low.contains("subway")
            || scenario.title.contains("问路")
            || scenario.coreWords.contains { $0.word.lowercased() == "straight" }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 8) {
                Label("对话推进路线图", systemImage: "point.topleft.down.to.point.bottomright.curvepath.fill")
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.orange)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background(Color.orange.opacity(0.14), in: Capsule())
                Text("先看对话节奏，点节点直接听发音")
                    .font(.system(size: 14))
                    .foregroundStyle(Color.secondary)
                Spacer()
            }

            if !scenario.dialogue.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(Array(scenario.dialogue.prefix(6).enumerated()), id: \.offset) { idx, line in
                            if idx > 0 {
                                Image(systemName: "arrow.right")
                                    .font(.system(size: 12, weight: .bold))
                                    .foregroundStyle(Color.orange.opacity(0.75))
                            }
                            let tint: Color = line.speaker == "A" ? .blue : .orange
                            Button {
                                MacSoundFeedback.click()
                                vm.speak(line.en)
                            } label: {
                                VStack(alignment: .leading, spacing: 3) {
                                    HStack(spacing: 5) {
                                        Text(line.avatar).font(.system(size: 15))
                                        Text("第 \(idx + 1) 拍 · \(line.name)")
                                            .font(.system(size: 11.5, weight: .bold, design: .rounded))
                                            .foregroundStyle(tint)
                                    }
                                    Text(line.zh)
                                        .font(.system(size: 13.5, weight: .semibold))
                                        .foregroundStyle(Color.primary)
                                        .lineLimit(1)
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 8)
                                .background(tint.opacity(0.10), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                .overlay(
                                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                                        .strokeBorder(tint.opacity(0.24), lineWidth: 1)
                                )
                            }
                            .buttonStyle(.plain)
                            .hoverCard(cornerRadius: 12, tint: tint, lift: 2, scale: 1.02)
                        }
                    }
                    .padding(.vertical, 2)
                }
            }

            if isDirectionScene {
                directionMiniMap
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .strokeBorder(Color.orange.opacity(0.22), lineWidth: 1.1)
                .allowsHitTesting(false)
        )
    }

    private var directionMiniMap: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("街区方向速记图（点动作直接听）")
                .font(.system(size: 14, weight: .bold, design: .rounded))
                .foregroundStyle(Color.teal)

            HStack(spacing: 16) {
                Canvas { ctx, size in
                    let w = size.width
                    let h = size.height

                    // Road grid
                    ctx.fill(Path(roundedRect: CGRect(x: 0, y: 0, width: w, height: h), cornerRadius: 12), with: .color(Color.teal.opacity(0.08)))

                    var roadV = Path()
                    roadV.move(to: CGPoint(x: w * 0.50, y: h * 0.90))
                    roadV.addLine(to: CGPoint(x: w * 0.50, y: h * 0.28))
                    ctx.stroke(roadV, with: .color(Color.secondary.opacity(0.28)), style: StrokeStyle(lineWidth: 20, lineCap: .round))

                    var roadH = Path()
                    roadH.move(to: CGPoint(x: w * 0.12, y: h * 0.30))
                    roadH.addLine(to: CGPoint(x: w * 0.88, y: h * 0.30))
                    ctx.stroke(roadH, with: .color(Color.secondary.opacity(0.28)), style: StrokeStyle(lineWidth: 20, lineCap: .round))

                    // Animated-look dashed route to left station
                    var route = Path()
                    route.move(to: CGPoint(x: w * 0.50, y: h * 0.86))
                    route.addLine(to: CGPoint(x: w * 0.50, y: h * 0.30))
                    route.addLine(to: CGPoint(x: w * 0.20, y: h * 0.30))
                    ctx.stroke(route, with: .color(.orange), style: StrokeStyle(lineWidth: 4, lineCap: .round, lineJoin: .round, dash: [7, 5]))

                    // Start dot (You)
                    ctx.fill(Path(ellipseIn: CGRect(x: w * 0.50 - 7, y: h * 0.82 - 7, width: 14, height: 14)), with: .color(.blue))
                    ctx.draw(Text("YOU").font(.system(size: 9.5, weight: .bold)).foregroundStyle(.blue), at: CGPoint(x: w * 0.50 + 26, y: h * 0.82))

                    // Subway pin (left)
                    ctx.fill(Path(ellipseIn: CGRect(x: w * 0.18 - 8, y: h * 0.30 - 8, width: 16, height: 16)), with: .color(.green))
                    ctx.draw(Text("🚇 Station").font(.system(size: 11, weight: .bold)).foregroundStyle(.green), at: CGPoint(x: w * 0.20, y: h * 0.12))

                    // Labels
                    ctx.draw(Text("↑ straight").font(.system(size: 10.5, weight: .bold)).foregroundStyle(.orange), at: CGPoint(x: w * 0.68, y: h * 0.58))
                    ctx.draw(Text("↰ left").font(.system(size: 10.5, weight: .bold)).foregroundStyle(.orange), at: CGPoint(x: w * 0.34, y: h * 0.48))
                    ctx.draw(Text("right ↱").font(.system(size: 10.5, weight: .bold)).foregroundStyle(.secondary), at: CGPoint(x: w * 0.74, y: h * 0.14))
                }
                .frame(width: 240, height: 126)

                VStack(alignment: .leading, spacing: 8) {
                    directionActionPill("Go straight", "直往前走", "arrow.up", .orange)
                    directionActionPill("Turn left", "向左转", "arrow.turn.up.left", .teal)
                    directionActionPill("Turn right", "向右转", "arrow.turn.up.right", .blue)
                }
                Spacer()
            }
        }
        .padding(12)
        .background(Color.teal.opacity(0.05), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func directionActionPill(_ en: String, _ zh: String, _ icon: String, _ tint: Color) -> some View {
        Button {
            MacSoundFeedback.click()
            vm.speak(en)
        } label: {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(tint)
                Text(en)
                    .font(.system(size: 15, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)
                Text(zh)
                    .font(.system(size: 13.5))
                    .foregroundStyle(Color.secondary)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 6)
            .frame(maxWidth: 210, alignment: .leading)
        }
        .buttonStyle(FrostedChipButtonStyle(tint: tint, cornerRadius: 10))
    }
}

// MARK: - 2. Natural Speech Linking Arcs / Rhythm Beats / Intonation Wave

struct NaturalSpeechVisualCard: View {
    @Bindable var vm: AppViewModel
    let item: NaturalSpeechItem

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Label(badgeTitle, systemImage: badgeIcon)
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.indigo)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background(Color.indigo.opacity(0.14), in: Capsule())
                Text(captionText)
                    .font(.system(size: 14))
                    .foregroundStyle(Color.secondary)
                Spacer()
            }

            switch item.submoduleId {
            case "stress_intonation":
                intonationWaveView
            case "weak_forms":
                rhythmBeatsView
            default:
                linkingArcView
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .strokeBorder(Color.indigo.opacity(0.22), lineWidth: 1.1)
                .allowsHitTesting(false)
        )
    }

    private var badgeTitle: String {
        switch item.submoduleId {
        case "stress_intonation": return "语调波浪曲线图"
        case "weak_forms": return "强弱节奏重音图"
        default: return "连读弧线桥接图"
        }
    }

    private var badgeIcon: String {
        switch item.submoduleId {
        case "stress_intonation": return "waveform.path.ecg"
        case "weak_forms": return "circle.grid.2x1.fill"
        default: return "link"
        }
    }

    private var captionText: String {
        switch item.submoduleId {
        case "stress_intonation": return "跟着曲线抬高或压低声音"
        case "weak_forms": return "大圆重读清晰，小点轻快滑过"
        default: return "相邻词像滑滑梯一样连成一个音块"
        }
    }

    private var linkingWords: [String] {
        if let tokens = item.tokens, !tokens.isEmpty {
            return tokens.map(\.text)
        }
        return item.standardWrittenSentence
            .components(separatedBy: .whitespaces)
            .filter { !$0.isEmpty }
    }

    private var linkingArcView: some View {
        VStack(alignment: .leading, spacing: 8) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 0) {
                    ForEach(Array(linkingWords.prefix(8).enumerated()), id: \.offset) { idx, word in
                        if idx > 0 {
                            Canvas { ctx, size in
                                var arc = Path()
                                arc.move(to: CGPoint(x: 2, y: 18))
                                arc.addQuadCurve(to: CGPoint(x: size.width - 2, y: 18), control: CGPoint(x: size.width / 2, y: 34))
                                ctx.stroke(arc, with: .color(.indigo), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))
                            }
                            .frame(width: 22, height: 34)
                            .offset(y: 12)
                        }

                        Button {
                            MacSoundFeedback.click()
                            vm.speak(word, slowOverride: true)
                        } label: {
                            Text(word)
                                .font(.system(size: 18, weight: .bold, design: .rounded))
                                .foregroundStyle(Color.indigo)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 8)
                        }
                        .buttonStyle(FrostedChipButtonStyle(tint: .indigo, cornerRadius: 11))
                    }
                }
                .padding(.bottom, 10)
            }
            Text("练习窍门：先点「慢速拆听」感受每个音，再用常速顺着底部弧线一口气滑过去！")
                .font(.system(size: 14))
                .foregroundStyle(Color.secondary)
        }
    }

    private var rhythmBeatsView: some View {
        let words = linkingWords.prefix(8)
        return VStack(alignment: .leading, spacing: 10) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(alignment: .bottom, spacing: 14) {
                    ForEach(Array(words.enumerated()), id: \.offset) { _, word in
                        let isWeak = ["a", "an", "the", "to", "of", "for", "and", "at", "in", "on", "is", "are", "was", "were", "can", "do", "you", "your"].contains(word.lowercased().trimmingCharacters(in: .punctuationCharacters))
                        let size: CGFloat = isWeak ? 18 : 34
                        VStack(spacing: 6) {
                            Circle()
                                .fill(isWeak ? Color.secondary.opacity(0.32) : Color.indigo)
                                .frame(width: size, height: size)
                                .shadow(color: isWeak ? Color.clear : Color.indigo.opacity(0.35), radius: 6, y: 2)
                            Text(word)
                                .font(.system(size: isWeak ? 14 : 17.5, weight: isWeak ? .medium : .bold, design: .rounded))
                                .foregroundStyle(isWeak ? Color.secondary : Color.primary)
                            Text(isWeak ? "弱" : "重")
                                .font(.system(size: 11.5, weight: .bold))
                                .foregroundStyle(isWeak ? Color.secondary : Color.indigo)
                        }
                        .padding(.horizontal, 4)
                    }
                }
                .padding(.vertical, 6)
            }
            Text("中文每个字一样重，英语是“重—轻—轻—重”的节拍！轻读的虚词往往缩成 /ə/。")
                .font(.system(size: 14))
                .foregroundStyle(Color.secondary)
        }
    }

    private var intonationWaveView: some View {
        let isQuestion = item.standardWrittenSentence.contains("?")
        let isYesNo = isQuestion && !item.standardWrittenSentence.lowercased().hasPrefix("what")
            && !item.standardWrittenSentence.lowercased().hasPrefix("where")
            && !item.standardWrittenSentence.lowercased().hasPrefix("when")
            && !item.standardWrittenSentence.lowercased().hasPrefix("why")
            && !item.standardWrittenSentence.lowercased().hasPrefix("how")
            && !item.standardWrittenSentence.lowercased().hasPrefix("who")

        return VStack(alignment: .leading, spacing: 10) {
            Canvas { ctx, size in
                let w = size.width
                let h = size.height
                var wave = Path()
                let midY = h * 0.56
                wave.move(to: CGPoint(x: 20, y: midY))
                if isYesNo {
                    wave.addCurve(
                        to: CGPoint(x: w - 28, y: h * 0.20),
                        control1: CGPoint(x: w * 0.35, y: h * 0.66),
                        control2: CGPoint(x: w * 0.72, y: h * 0.74)
                    )
                    ctx.draw(Text("↗ 句尾上扬").font(.system(size: 12, weight: .bold)).foregroundStyle(.indigo), at: CGPoint(x: w - 68, y: h * 0.14))
                } else {
                    wave.addCurve(
                        to: CGPoint(x: w - 28, y: h * 0.80),
                        control1: CGPoint(x: w * 0.32, y: h * 0.22),
                        control2: CGPoint(x: w * 0.68, y: h * 0.30)
                    )
                    ctx.draw(Text("↘ 句尾自然落下").font(.system(size: 12, weight: .bold)).foregroundStyle(.orange), at: CGPoint(x: w - 76, y: h * 0.84))
                }
                ctx.stroke(wave, with: .color(isYesNo ? .indigo : .orange), style: StrokeStyle(lineWidth: 4, lineCap: .round))

                // Start dot
                ctx.fill(Path(ellipseIn: CGRect(x: 15, y: midY - 5, width: 10, height: 10)), with: .color(.blue))
                // End arrow marker
                let endY = isYesNo ? h * 0.20 : h * 0.80
                ctx.fill(Path(ellipseIn: CGRect(x: w - 33, y: endY - 5, width: 10, height: 10)), with: .color(isYesNo ? .indigo : .orange))
            }
            .frame(height: 82)
            .background(Color.indigo.opacity(0.05), in: RoundedRectangle(cornerRadius: 12, style: .continuous))

            Text(isYesNo ? "一般疑问句：句尾像抛小球一样轻轻往上挑 ↗" : "陈述句 / 特殊疑问句：重点词先抬高，句尾稳稳落下来 ↘")
                .font(.system(size: 14.5))
                .foregroundStyle(Color.secondary)
        }
    }
}

// MARK: - 3. Slang Register Spectrum Thermometer

struct SlangRegisterSpectrumCard: View {
    @Bindable var vm: AppViewModel
    let item: SlangItem

    private var positionRatio: CGFloat {
        if item.category == "粗俗避坑" { return 0.90 }
        let lvl = item.registerLevel.lowercased()
        if lvl.contains("正式") || lvl.contains("礼貌") { return 0.16 }
        if lvl.contains("极") || lvl.contains("粗") || lvl.contains("冒犯") || lvl.contains("街") { return 0.84 }
        if item.category == "潮流俚语" || item.category == "市井口语" { return 0.68 }
        return 0.45
    }

    var body: some View {
        let tint: Color = item.category == "粗俗避坑" ? .red : (item.category == "潮流俚语" ? .purple : .blue)
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("语域温度计（场合分寸图）", systemImage: "thermometer.medium")
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(tint)
                Spacer()
                Text(item.registerLevel)
                    .font(.system(size: 13.5, weight: .bold))
                    .foregroundStyle(tint)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 3)
                    .background(tint.opacity(0.14), in: Capsule())
            }

            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: [.blue.opacity(0.55), .green.opacity(0.60), .orange.opacity(0.75), .red.opacity(0.85)],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                        .frame(height: 14)

                    Circle()
                        .fill(Color.white)
                        .frame(width: 24, height: 24)
                        .overlay(Circle().strokeBorder(tint, lineWidth: 4))
                        .shadow(color: tint.opacity(0.45), radius: 6, y: 2)
                        .offset(x: max(0, min(geo.size.width - 24, (geo.size.width - 24) * positionRatio)))
                }
            }
            .frame(height: 24)

            HStack {
                Text("职场 / 见长辈").font(.system(size: 12.5, weight: .semibold)).foregroundStyle(Color.blue)
                Spacer()
                Text("朋友日常闲聊").font(.system(size: 12.5, weight: .semibold)).foregroundStyle(Color.green)
                Spacer()
                Text("铁哥们 / 街头").font(.system(size: 12.5, weight: .semibold)).foregroundStyle(Color.orange)
                Spacer()
                Text("慎用 / 避坑").font(.system(size: 12.5, weight: .semibold)).foregroundStyle(Color.red)
            }

            HStack(spacing: 10) {
                Button {
                    MacSoundFeedback.click()
                    vm.speak(item.politeAlternative)
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("安全礼貌版").font(.system(size: 12, weight: .bold)).foregroundStyle(Color.green)
                        Text(item.politeAlternative).font(.system(size: 14.5, weight: .semibold)).foregroundStyle(Color.primary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(FrostedChipButtonStyle(tint: .green, cornerRadius: 11))

                Button {
                    MacSoundFeedback.click()
                    vm.speak(item.expression)
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("本课原话").font(.system(size: 12, weight: .bold)).foregroundStyle(tint)
                        Text(item.expression).font(.system(size: 14.5, weight: .semibold)).foregroundStyle(Color.primary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(FrostedChipButtonStyle(tint: tint, cornerRadius: 11))
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .strokeBorder(tint.opacity(0.24), lineWidth: 1.1)
                .allowsHitTesting(false)
        )
    }
}

// MARK: - 4. Phonics Blend Bridge Diagram

struct PhonicsBlendBridgeCard: View {
    @Bindable var vm: AppViewModel
    let rule: PhonicsRule

    var body: some View {
        if let sample = rule.words.first {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Label("自然拼读滑音桥", systemImage: "wave.3.forward")
                        .font(.system(size: 14.5, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.purple)
                    Spacer()
                    Button {
                        MacSoundFeedback.click()
                        vm.speak(sample.word, slowOverride: true)
                    } label: {
                        Label("慢速听拆音", systemImage: "tortoise.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .purple))
                }

                HStack(spacing: 0) {
                    ForEach(Array(sample.segments.enumerated()), id: \.offset) { idx, seg in
                        if idx > 0 {
                            Canvas { ctx, size in
                                var arc = Path()
                                arc.move(to: CGPoint(x: 2, y: 10))
                                arc.addQuadCurve(to: CGPoint(x: size.width - 2, y: 10), control: CGPoint(x: size.width / 2, y: 28))
                                ctx.stroke(arc, with: .color(.purple), style: StrokeStyle(lineWidth: 2.8, lineCap: .round))
                            }
                            .frame(width: 28, height: 30)
                        }
                        let isTarget = seg == rule.pattern
                        Button {
                            MacSoundFeedback.click()
                            vm.speak(sample.word, slowOverride: true)
                        } label: {
                            VStack(spacing: 2) {
                                Text(isTarget ? "核心音" : "辅音/搭档")
                                    .font(.system(size: 10.5, weight: .bold))
                                    .foregroundStyle(isTarget ? Color.white.opacity(0.9) : Color.secondary)
                                Text(seg)
                                    .font(.system(size: 24, weight: .heavy, design: .rounded))
                                    .foregroundStyle(isTarget ? Color.white : Color.primary)
                            }
                            .padding(.horizontal, 18)
                            .padding(.vertical, 10)
                            .background(
                                isTarget ? Color.purple : Color.purple.opacity(0.11),
                                in: RoundedRectangle(cornerRadius: 13, style: .continuous)
                            )
                        }
                        .buttonStyle(.plain)
                        .hoverCard(cornerRadius: 13, tint: .purple, lift: 2, scale: 1.03)
                    }

                    Image(systemName: "arrow.right.circle.fill")
                        .font(.system(size: 22))
                        .foregroundStyle(Color.purple)
                        .padding(.horizontal, 12)

                    Button {
                        MacSoundFeedback.click()
                        vm.speak(sample.word)
                    } label: {
                        HStack(spacing: 6) {
                            Text(sample.emoji).font(.system(size: 22))
                            VStack(alignment: .leading, spacing: 1) {
                                Text(sample.word)
                                    .font(.system(size: 20, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.primary)
                                Text("\(sample.ipa) · \(sample.meaning)")
                                    .font(.system(size: 13))
                                    .foregroundStyle(Color.secondary)
                            }
                        }
                    }
                    .buttonStyle(FrostedChipButtonStyle(tint: .purple, cornerRadius: 13))
                    Spacer()
                }
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(Color.purple.opacity(0.22), lineWidth: 1.1)
                    .allowsHitTesting(false)
            )
        }
    }
}

// MARK: - 5. Alphabet Vowel Islands & Tricky Pair Map

struct AlphabetSoundMapCard: View {
    @Bindable var vm: AppViewModel
    let selectedLetter: String
    let onSelect: (String) -> Void

    private let vowels = ["A", "E", "I", "O", "U"]
    private let trickyPairs: [(String, String, String)] = [
        ("B", "D", "肚朝右 vs 肚朝左"),
        ("G", "J", "/dʒiː/ vs /dʒeɪ/"),
        ("L", "R", "舌尖抵齿 vs 卷舌"),
        ("V", "W", "咬下唇 vs 嘟圆唇"),
        ("M", "N", "闭嘴鼻音 vs 张嘴鼻音"),
    ]

    var body: some View {
        HStack(alignment: .top, spacing: 14) {
            VStack(alignment: .leading, spacing: 8) {
                Label("5 个发光元音岛（拼读核心）", systemImage: "sun.max.fill")
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.orange)
                HStack(spacing: 8) {
                    ForEach(vowels, id: \.self) { v in
                        let active = selectedLetter == v
                        Button {
                            MacSoundFeedback.click()
                            onSelect(v)
                            vm.speak(v)
                        } label: {
                            Text(v)
                                .font(.system(size: 19, weight: .heavy, design: .rounded))
                                .foregroundStyle(active ? Color.white : Color.orange)
                                .frame(width: 42, height: 38)
                                .background(
                                    active ? Color.orange : Color.orange.opacity(0.14),
                                    in: RoundedRectangle(cornerRadius: 10, style: .continuous)
                                )
                        }
                        .buttonStyle(.plain)
                        .hoverCard(cornerRadius: 10, tint: .orange, lift: 2, scale: 1.05)
                    }
                }
            }
            .padding(14)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .strokeBorder(Color.orange.opacity(0.24), lineWidth: 1)
                    .allowsHitTesting(false)
            )

            VStack(alignment: .leading, spacing: 8) {
                Label("中国人易混字母对（点字母对比听）", systemImage: "ear.trianglebadge.exclamationmark")
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.blue)
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(Array(trickyPairs.enumerated()), id: \.offset) { _, pair in
                            HStack(spacing: 4) {
                                miniLetterBtn(pair.0)
                                Text("/").font(.system(size: 12)).foregroundStyle(Color.secondary)
                                miniLetterBtn(pair.1)
                                Text(pair.2).font(.system(size: 11.5)).foregroundStyle(Color.secondary)
                            }
                            .padding(.horizontal, 8)
                            .padding(.vertical, 5)
                            .background(Color.blue.opacity(0.08), in: Capsule())
                        }
                    }
                }
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .strokeBorder(Color.blue.opacity(0.22), lineWidth: 1)
                    .allowsHitTesting(false)
            )
        }
    }

    private func miniLetterBtn(_ letter: String) -> some View {
        Button {
            MacSoundFeedback.click()
            onSelect(letter)
            vm.speak(letter)
        } label: {
            Text(letter)
                .font(.system(size: 14, weight: .bold, design: .rounded))
                .foregroundStyle(selectedLetter == letter ? Color.white : Color.blue)
                .frame(width: 24, height: 24)
                .background(selectedLetter == letter ? Color.blue : Color.blue.opacity(0.14), in: Circle())
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}
