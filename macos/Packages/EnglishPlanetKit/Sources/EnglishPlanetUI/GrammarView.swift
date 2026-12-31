import DomainCore
import SwiftUI

public struct GrammarWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedTopicID: String = ""
    @State private var slotChoices: [Int: Int] = [:]
    @State private var exerciseIndex: Int = 0
    @State private var pickedOption: String?
    @State private var builtTokens: [String] = []
    @State private var solvedCount: Int = 0

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var topics: [GrammarTopicItem] { vm.bundle?.grammar ?? [] }
    private var activeTopic: GrammarTopicItem? {
        topics.first { $0.id == selectedTopicID } ?? topics.first
    }

    private func roleColor(_ role: String) -> Color {
        switch role {
        case "subject": return .blue
        case "verb": return .orange
        case "object": return .green
        case "prep": return .purple
        default: return .teal
        }
    }

    public var body: some View {
        HStack(spacing: 0) {
            List(topics, selection: Binding<String?>(
                get: { activeTopic?.id },
                set: { newID in
                    if let id = newID {
                        selectedTopicID = id
                        slotChoices = [:]
                        exerciseIndex = 0
                        pickedOption = nil
                        builtTokens = []
                        solvedCount = 0
                    }
                }
            )) { topic in
                let isSelected = activeTopic?.id == topic.id
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(topic.title)
                            .font(.system(size: 16.5, weight: .semibold, design: .rounded))
                            .foregroundStyle(isSelected ? Color.white : Color.primary)
                        Text(topic.subtitle)
                            .font(.system(size: 14))
                            .foregroundStyle(isSelected ? Color.white.opacity(0.88) : Color.secondary)
                            .lineLimit(1)
                    }
                    Spacer()
                    if vm.profile.masteredGrammar.contains(topic.id) {
                        Image(systemName: "checkmark.circle.fill")
                            .foregroundStyle(isSelected ? Color.white : Color.green)
                    }
                }
                .interactiveListRow(isSelected: isSelected, tint: .teal)
                .tag(Optional(topic.id))
                .listRowBackground(Color.clear)
                .listRowSeparator(.hidden)
            }
            .listStyle(.plain)
            .frame(width: 280)

            Divider()

            ScrollView {
                if let topic = activeTopic {
                    VStack(alignment: .leading, spacing: 18) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 6) {
                                Text(topic.title)
                                    .font(.system(size: 30, weight: .bold, design: .rounded))
                                Text(topic.oneLineZh)
                                    .font(.system(size: 17.5))
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            if vm.profile.masteredGrammar.contains(topic.id) {
                                Label("已掌握", systemImage: "checkmark.seal.fill")
                                    .font(.system(size: 15.5, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.green)
                            } else {
                                Button("标记已掌握") {
                                    Task { await vm.markGrammarMastered(topic.id) }
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            }
                        }

                        // Color-coded sentence formula blocks
                        GroupBox("图解句型公式：\(topic.formula)") {
                            HStack(spacing: 10) {
                                ForEach(Array(topic.blocks.enumerated()), id: \.offset) { _, block in
                                    VStack(spacing: 4) {
                                        Text(block.label)
                                            .font(.system(size: 13.5, weight: .bold))
                                            .foregroundStyle(.white.opacity(0.92))
                                        Text(block.text)
                                            .font(.system(size: 17, weight: .bold))
                                            .foregroundStyle(.white)
                                    }
                                    .padding(.horizontal, 16)
                                    .padding(.vertical, 11)
                                    .background(roleColor(block.role), in: RoundedRectangle(cornerRadius: 10))
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }

                        // Interactive slot builder
                        if let slots = topic.interactiveDemoSlots, !slots.isEmpty {
                            let assembled = slots.enumerated().map { idx, slot in
                                let pickedIdx = slotChoices[idx] ?? 0
                                return slot.options[min(pickedIdx, max(0, slot.options.count - 1))]
                            }
                            let previewEn = assembled.map(\.text).joined(separator: " ")
                            let previewZh = assembled.map(\.zh).joined(separator: " · ")

                            GroupBox(topic.interactiveDemoPromptZh ?? "互动积木造句") {
                                VStack(alignment: .leading, spacing: 12) {
                                    ForEach(Array(slots.enumerated()), id: \.offset) { sIdx, slot in
                                        HStack(spacing: 8) {
                                            Text(slot.label).font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary).frame(width: 82, alignment: .leading)
                                            ForEach(Array(slot.options.enumerated()), id: \.offset) { oIdx, opt in
                                                let active = (slotChoices[sIdx] ?? 0) == oIdx
                                                Button("\(opt.text) (\(opt.zh))") {
                                                    slotChoices[sIdx] = oIdx
                                                }
                                                .buttonStyle(TactilePillButtonStyle(tint: active ? .blue : .secondary, prominent: active))
                                            }
                                        }
                                    }
                                    Divider()
                                    HStack {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text(previewEn).font(.system(size: 21, weight: .bold, design: .rounded))
                                                .speakable(previewEn, vm: vm)
                                            Text(previewZh).font(.system(size: 16)).foregroundStyle(.secondary)
                                        }
                                        Spacer()
                                        Button {
                                            vm.speak(previewEn)
                                        } label: {
                                            Label("朗读组合句", systemImage: "speaker.wave.2.fill")
                                        }
                                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }

                        // Examples
                        GroupBox("高频例句") {
                            VStack(alignment: .leading, spacing: 10) {
                                ForEach(Array(topic.examples.enumerated()), id: \.offset) { _, ex in
                                    HStack {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text(ex.en).font(.system(size: 18.5, weight: .semibold))
                                                .speakable(ex.en, vm: vm)
                                            Text(ex.zh).font(.system(size: 16)).foregroundStyle(.secondary)
                                        }
                                        Spacer()
                                        Button {
                                            vm.speak(ex.en)
                                        } label: {
                                            Image(systemName: "play.fill")
                                        }
                                        .buttonStyle(.borderless)
                                        .handCursor()
                                    }
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }

                        // Mistake contrast
                        GroupBox("易错避坑") {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("× \(topic.mistake.wrong)").font(.system(size: 17)).foregroundStyle(.red).strikethrough()
                                Text("✓ \(topic.mistake.right)").font(.system(size: 18, weight: .bold)).foregroundStyle(.green)
                                    .speakable(topic.mistake.right, vm: vm)
                                Text(topic.mistake.reasonZh).font(.system(size: 16)).foregroundStyle(.secondary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }

                        // Interactive exercises
                        if let exercises = topic.exercises, !exercises.isEmpty {
                            let ex = exercises[exerciseIndex % exercises.count]
                            GroupBox("巩固练习（\(exerciseIndex + 1) / \(exercises.count)）") {
                                VStack(alignment: .leading, spacing: 12) {
                                    Text(ex.promptZh).font(.system(size: 18, weight: .semibold))
                                    if let blank = ex.sentenceWithBlank {
                                        Text(blank).font(.system(size: 20, weight: .semibold))
                                    }
                                    if let wrong = ex.wrongSentence {
                                        Text(wrong).font(.system(size: 19)).foregroundStyle(.red)
                                    }

                                    if ex.type == "build", let bank = ex.wordBank {
                                        HStack(spacing: 8) {
                                            Text(builtTokens.isEmpty ? "点击下方词块拼句…" : builtTokens.joined(separator: " "))
                                                .font(.system(size: 20, weight: .bold))
                                                .foregroundStyle(builtTokens.isEmpty ? Color.secondary : Color.primary)
                                        }
                                        HStack(spacing: 8) {
                                            ForEach(Array(bank.enumerated()), id: \.offset) { _, word in
                                                Button(word) {
                                                    builtTokens.append(word)
                                                }
                                                .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                            }
                                            Button("清空") { builtTokens = []; pickedOption = nil }
                                                .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                                            Button("提交") {
                                                let guess = builtTokens.joined(separator: " ").trimmingCharacters(in: .whitespaces)
                                                pickedOption = guess
                                                if isMatch(guess: guess, exercise: ex) {
                                                    solvedCount += 1
                                                    if solvedCount >= exercises.count {
                                                        Task { await vm.markGrammarMastered(topic.id) }
                                                    }
                                                }
                                            }
                                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                                        }
                                    } else if let options = ex.options {
                                        HStack(spacing: 10) {
                                            ForEach(options, id: \.self) { opt in
                                                let isPicked = pickedOption == opt
                                                let isRight = isMatch(guess: opt, exercise: ex)
                                                Button(opt) {
                                                    guard pickedOption == nil else { return }
                                                    pickedOption = opt
                                                    if isRight {
                                                        solvedCount += 1
                                                        if solvedCount >= exercises.count {
                                                            Task { await vm.markGrammarMastered(topic.id) }
                                                        }
                                                    }
                                                }
                                                .buttonStyle(TactilePillButtonStyle(tint: pickedOption == nil ? .secondary : (isRight ? .green : (isPicked ? .red : .secondary)), prominent: pickedOption != nil && (isRight || isPicked)))
                                            }
                                        }
                                    }

                                    if let guess = pickedOption {
                                        let ok = isMatch(guess: guess, exercise: ex)
                                        Text(ok ? "✓ 回答正确！\(ex.explanationZh)" : "参考答案：\(ex.answer) · \(ex.explanationZh)")
                                            .font(.system(size: 16, weight: .semibold))
                                            .foregroundStyle(ok ? Color.green : Color.orange)
                                        Button("下一题") {
                                            pickedOption = nil
                                            builtTokens = []
                                            exerciseIndex = (exerciseIndex + 1) % exercises.count
                                        }
                                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }
                    }
                    .padding(26)
                } else {
                    ContentUnavailableView("请选择一个语法主题", systemImage: "rectangle.3.group.fill")
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(StudioBackdrop(tint: .teal))
        }
    }

    private func isMatch(guess: String, exercise: GrammarTopicItem.Exercise) -> Bool {
        let norm: (String) -> String = { $0.lowercased().trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: ".", with: "") }
        let g = norm(guess)
        if g == norm(exercise.answer) { return true }
        return (exercise.acceptedAnswers ?? []).contains { norm($0) == g }
    }
}
