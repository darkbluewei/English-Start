import AudioSpeechKit
import DomainCore
import SwiftUI

private enum SpeakingTab: String, CaseIterable {
    case dialogue = "脚本精读与跟读"
    case roleplay = "互动角色扮演"
    case replacer = "句型替换造句"
}

public struct SpeakingWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedScenarioID: String = ""
    @State private var tab: SpeakingTab = .dialogue
    @State private var turnIndex: Int = 0
    @State private var pickedTurnOptionID: String?
    @State private var selectedReplacerID: String = ""

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var scenarios: [ScenarioItem] { vm.bundle?.scenarios ?? [] }
    private var active: ScenarioItem? {
        scenarios.first { $0.id == selectedScenarioID } ?? scenarios.first
    }

    public var body: some View {
        HStack(spacing: 0) {
            List(scenarios, selection: Binding<String?>(
                get: { active?.id },
                set: { next in
                    if let next {
                        selectedScenarioID = next
                        turnIndex = 0
                        pickedTurnOptionID = nil
                        selectedReplacerID = ""
                        vm.recognizer.resetResult()
                    }
                }
            )) { item in
                HStack(spacing: 8) {
                    Text(item.emoji).font(.title3)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.title).font(.headline)
                        Text(item.description)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                    }
                    Spacer()
                    if vm.profile.completedScenarios.contains(item.id) {
                        Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                    }
                }
                .tag(Optional(item.id))
                .padding(.vertical, 3)
            }
            .frame(width: 265)

            Divider()

            ScrollView {
                if let scenario = active {
                    VStack(alignment: .leading, spacing: 18) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("\(scenario.emoji) \(scenario.title)")
                                    .font(.system(size: 30, weight: .bold, design: .rounded))
                                Text(scenario.description)
                                    .font(.system(size: 16))
                                    .foregroundStyle(.secondary)
                                Text("角色：\(scenario.roleA) ↔ \(scenario.roleB)")
                                    .font(.system(size: 13.5, weight: .medium))
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            if vm.profile.completedScenarios.contains(scenario.id) {
                                Label("已通关", systemImage: "checkmark.seal.fill")
                                    .font(.system(size: 14, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.green)
                            } else {
                                Button("标记通关") {
                                    Task {
                                        await vm.markScenarioCompleted(scenario.id)
                                        vm.sfx.play(.fanfare)
                                    }
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            }
                        }

                        MacSegmentedTabBar(selection: $tab)

                        if let status = vm.recognizer.statusMessage {
                            GroupBox {
                                VStack(alignment: .leading, spacing: 8) {
                                    HStack {
                                        Text(status).font(.system(size: 15, weight: .semibold))
                                        Spacer()
                                        if vm.recognizer.hasLastRecording && !vm.recognizer.isRecording {
                                            Button {
                                                if vm.recognizer.isPlayingRecording {
                                                    vm.recognizer.stopPlayback()
                                                } else {
                                                    vm.recognizer.playLastRecording()
                                                }
                                            } label: {
                                                Label(
                                                    vm.recognizer.isPlayingRecording ? "停止回放" : "回放我的发音",
                                                    systemImage: vm.recognizer.isPlayingRecording ? "stop.circle.fill" : "play.circle.fill"
                                                )
                                            }
                                            .buttonStyle(TactilePillButtonStyle(tint: vm.recognizer.isPlayingRecording ? .red : .teal, prominent: true))
                                        }
                                    }
                                    if !vm.recognizer.transcript.isEmpty {
                                        Text("识别结果：\(vm.recognizer.transcript)")
                                            .font(.callout)
                                            .foregroundStyle(.blue)
                                    }
                                    if let score = vm.recognizer.lastScore {
                                        HStack(spacing: 12) {
                                            Text("匹配得分：\(score.scorePercent) 分")
                                                .font(.headline.monospacedDigit())
                                                .foregroundStyle(score.scorePercent >= 70 ? Color.green : Color.orange)
                                            Text(score.ratingLabel)
                                                .font(.callout)
                                                .foregroundStyle(.secondary)
                                        }
                                        if !score.missedWords.isEmpty {
                                            Text("待加强词：\(score.missedWords.joined(separator: ", "))")
                                                .font(.caption)
                                                .foregroundStyle(.secondary)
                                        }
                                        if !score.chinlishPronunciationTips.isEmpty {
                                            VStack(alignment: .leading, spacing: 4) {
                                                Label("外教口型纠音提示", systemImage: "mouth.fill")
                                                    .font(.caption.bold())
                                                    .foregroundStyle(Color.orange)
                                                ForEach(score.chinlishPronunciationTips, id: \.self) { tip in
                                                    Text("• \(tip)")
                                                        .font(.caption)
                                                        .foregroundStyle(.primary)
                                                }
                                            }
                                            .padding(8)
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                            .background(Color.orange.opacity(0.08), in: RoundedRectangle(cornerRadius: 8))
                                        }
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                            }
                        }

                        switch tab {
                        case .dialogue:
                            dialogueSection(scenario)
                        case .roleplay:
                            roleplaySection(scenario)
                        case .replacer:
                            replacerSection(scenario)
                        }
                    }
                    .padding(24)
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    ContentUnavailableView("请选择一个生活场景", systemImage: "mic.fill")
                        .padding(40)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(StudioBackdrop(tint: .orange))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .onDisappear {
            vm.recognizer.stop()
            vm.recognizer.stopPlayback()
        }
    }

    private func dialogueSection(_ scenario: ScenarioItem) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            GroupBox("核心词汇与短语（点击朗读）") {
                VStack(alignment: .leading, spacing: 8) {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 8)], spacing: 8) {
                        ForEach(scenario.coreWords) { w in
                            Button {
                                vm.speak(w.word)
                            } label: {
                                HStack {
                                    VStack(alignment: .leading, spacing: 1) {
                                        Text(w.word).font(.callout.bold())
                                        Text("\(w.ipa) · \(w.meaning)").font(.caption2).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Image(systemName: "speaker.wave.1")
                                        .font(.caption)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                            }
                            .buttonStyle(.bordered)
                        }
                    }
                    if !scenario.corePhrases.isEmpty {
                        Divider()
                        ForEach(scenario.corePhrases) { p in
                            HStack {
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(p.en).font(.callout.weight(.semibold))
                                        .speakable(p.en, vm: vm)
                                    Text("\(p.ipa) · \(p.zh)").font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Button { vm.speak(p.en) } label: { Image(systemName: "play.fill") }
                                    .buttonStyle(.borderless)
                            }
                        }
                    }
                }
                .padding(4)
            }

            ForEach(scenario.dialogue) { line in
                let isRec = vm.recognizer.isRecording && vm.recognizer.activeTargetID == line.id
                GroupBox {
                    HStack(alignment: .top, spacing: 12) {
                        Text(line.avatar).font(.title2)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(line.name).font(.caption.bold()).foregroundStyle(line.speaker == "A" ? .blue : .orange)
                            Text(line.en).font(.headline)
                                .speakable(line.en, vm: vm)
                            Text(line.ipa).font(.caption).foregroundStyle(.tertiary)
                            Text(line.zh).font(.callout).foregroundStyle(.secondary)
                            HStack(spacing: 8) {
                                Button("常速") { vm.speak(line.en, slowOverride: false) }
                                    .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                Button("慢速") { vm.speak(line.en, slowOverride: true) }
                                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                                Button {
                                    vm.speakShadowing(line.en)
                                } label: {
                                    Label("影子跟读", systemImage: "waveform")
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .purple))
                                Button {
                                    vm.recognizer.toggleRecording(
                                        targetID: line.id,
                                        expectedText: line.en,
                                        accent: vm.profile.voiceAccent
                                    )
                                } label: {
                                    Label(isRec ? "停止并评分" : "跟读评分", systemImage: isRec ? "stop.circle.fill" : "mic.fill")
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: isRec ? .red : .accentColor, prominent: true))
                                if vm.recognizer.hasLastRecording && vm.recognizer.activeTargetID == line.id && !isRec {
                                    Button {
                                        if vm.recognizer.isPlayingRecording {
                                            vm.recognizer.stopPlayback()
                                        } else {
                                            vm.recognizer.playLastRecording()
                                        }
                                    } label: {
                                        Label(
                                            vm.recognizer.isPlayingRecording ? "停止" : "对比回放",
                                            systemImage: vm.recognizer.isPlayingRecording ? "stop.fill" : "headphones"
                                        )
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .teal))
                                }
                            }
                            .padding(.top, 4)
                        }
                        Spacer()
                    }
                    .padding(4)
                }
            }
        }
    }

    @ViewBuilder
    private func roleplaySection(_ scenario: ScenarioItem) -> some View {
        let turns = scenario.interactiveTurns
        if turns.isEmpty {
            ContentUnavailableView("当前场景暂无分支对话", systemImage: "bubble.left.and.bubble.right")
            } else {
                let current = turns[min(turnIndex, turns.count - 1)]
                VStack(alignment: .leading, spacing: 14) {
                    Text("互动回合：\(min(turnIndex + 1, turns.count)) / \(turns.count)")
                        .font(.callout.monospacedDigit())
                        .foregroundStyle(.secondary)

                    GroupBox("\(scenario.roleA) 说：") {
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(current.npcLine).font(.title3.bold())
                                    .speakable(current.npcLine, vm: vm)
                                Text(current.npcIpa).font(.caption).foregroundStyle(.tertiary)
                                Text(current.npcZh).font(.callout).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Button { vm.speak(current.npcLine) } label: {
                                Label("听对方说", systemImage: "speaker.wave.2.fill")
                            }
                        }
                        .padding(6)
                    }

                    Text("选择你最得体的英文回应：").font(.headline)
                    ForEach(current.options) { opt in
                        let picked = pickedTurnOptionID == opt.id
                        Button {
                            guard pickedTurnOptionID == nil else { return }
                            pickedTurnOptionID = opt.id
                            vm.speak(opt.en)
                            vm.sfx.play(opt.isBest ? .correct : .wrong)
                        } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(opt.en).font(.headline)
                                    Text(opt.zh).font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                if pickedTurnOptionID != nil && opt.isBest {
                                    Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(pickedTurnOptionID == nil ? .secondary.opacity(0.32) : (opt.isBest ? .green : (picked ? .orange : .secondary.opacity(0.2))))
                    }

                    if let pickedID = pickedTurnOptionID, let chosen = current.options.first(where: { $0.id == pickedID }) {
                        Text(chosen.feedbackZh)
                            .font(.callout.weight(.semibold))
                            .foregroundStyle(chosen.isBest ? .green : .orange)
                        HStack {
                            if turnIndex + 1 < turns.count {
                                Button("下一回合") {
                                    turnIndex += 1
                                    pickedTurnOptionID = nil
                                }
                                .buttonStyle(.borderedProminent)
                            } else {
                                Button("完成本场景并领取 XP") {
                                    turnIndex = 0
                                    pickedTurnOptionID = nil
                                    Task {
                                        await vm.markScenarioCompleted(scenario.id)
                                        vm.sfx.play(.fanfare)
                                    }
                                }
                                .buttonStyle(.borderedProminent)
                            }
                        }
                    }
                }
            }
    }

    @ViewBuilder
    private func replacerSection(_ scenario: ScenarioItem) -> some View {
        if let rep = scenario.patternReplacer, !rep.options.isEmpty {
                let chosen = rep.options.first { $0.id == selectedReplacerID } ?? rep.options[0]
                let fullEn = rep.templateBefore + chosen.en + rep.templateAfter
                let fullZh = rep.zhBefore + chosen.zh
                GroupBox("套用万能句型举一反三") {
                    VStack(alignment: .leading, spacing: 14) {
                        HStack(spacing: 8) {
                            ForEach(rep.options) { opt in
                                Button("\(opt.en) (\(opt.zh))") {
                                    selectedReplacerID = opt.id
                                    vm.speak(rep.templateBefore + opt.en + rep.templateAfter)
                                }
                                .buttonStyle(.borderedProminent)
                                .tint(chosen.id == opt.id ? .blue : .secondary.opacity(0.32))
                            }
                        }
                        Divider()
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(fullEn).font(.title2.bold())
                                    .speakable(fullEn, vm: vm)
                                Text(fullZh).font(.callout).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Button { vm.speak(fullEn) } label: {
                                Label("朗读造句", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(.bordered)
                        }
                    }
                    .padding(6)
                }
        } else {
            ContentUnavailableView("当前场景暂无替换模板", systemImage: "square.and.pencil")
        }
    }
}
