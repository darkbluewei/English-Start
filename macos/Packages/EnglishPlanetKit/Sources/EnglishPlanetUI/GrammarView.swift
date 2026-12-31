import DomainCore
import SwiftUI

public struct GrammarWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedCategory: GrammarCategory = .all
    @State private var selectedTopicID: String = ""
    @State private var slotChoices: [Int: Int] = [:]
    @State private var exerciseIndex: Int = 0
    @State private var pickedOption: String?
    @State private var builtTokens: [String] = []
    @State private var solvedCount: Int = 0
    @State private var revealAnswer: Bool = false

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var allTopics: [GrammarTopicItem] { vm.bundle?.grammar ?? [] }

    private var filteredTopics: [GrammarTopicItem] {
        guard selectedCategory != .all else { return allTopics }
        return allTopics.filter { GrammarVisualCatalog.category(for: $0.id) == selectedCategory }
    }

    private var activeTopic: GrammarTopicItem? {
        filteredTopics.first { $0.id == selectedTopicID } ?? filteredTopics.first
    }

    private var masteredTotal: Int {
        allTopics.filter { vm.profile.masteredGrammar.contains($0.id) }.count
    }

    private func resetLessonState() {
        slotChoices = [:]
        exerciseIndex = 0
        pickedOption = nil
        builtTokens = []
        solvedCount = 0
        revealAnswer = false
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
            sidebarColumn
                .frame(width: 306)

            Divider()

            ScrollView {
                if let topic = activeTopic {
                    detailContent(for: topic)
                        .padding(26)
                } else {
                    ContentUnavailableView("请选择一个语法主题", systemImage: "rectangle.3.group.fill")
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(StudioBackdrop(tint: activeTopic.map { GrammarVisualCatalog.category(for: $0.id).tint } ?? .teal))
        }
    }

    private var sidebarColumn: some View {
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Label("图解语法", systemImage: "point.3.connected.trianglepath.dotted")
                        .font(.system(size: 16.5, weight: .bold, design: .rounded))
                    Spacer()
                    Text("已掌握 \(masteredTotal)/\(allTopics.count)")
                        .font(.system(size: 12.5, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.teal)
                        .padding(.horizontal, 9)
                        .padding(.vertical, 3)
                        .background(Color.teal.opacity(0.13), in: Capsule())
                }

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(GrammarCategory.allCases) { cat in
                            let active = selectedCategory == cat
                            Button {
                                withAnimation(.spring(response: 0.25, dampingFraction: 0.78)) {
                                    selectedCategory = cat
                                    resetLessonState()
                                    if let first = filteredTopics.first {
                                        selectedTopicID = first.id
                                    }
                                }
                            } label: {
                                Text(cat.rawValue)
                                    .font(.system(size: 13, weight: active ? .bold : .medium, design: .rounded))
                                    .foregroundStyle(active ? Color.white : Color.primary)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 5)
                                    .background(
                                        Capsule().fill(active ? cat.tint : Color.primary.opacity(0.06))
                                    )
                            }
                            .buttonStyle(.plain)
                            .handCursor()
                        }
                    }
                }
            }
            .padding(.horizontal, 12)
            .padding(.top, 12)

            ScrollView {
                LazyVStack(spacing: 7) {
                    ForEach(filteredTopics) { topic in
                        let isSelected = activeTopic?.id == topic.id
                        let cat = GrammarVisualCatalog.category(for: topic.id)
                        let badge = GrammarVisualCatalog.diagramBadge(for: topic.id)

                        Button {
                            MacSoundFeedback.click()
                            selectedTopicID = topic.id
                            resetLessonState()
                        } label: {
                            HStack(alignment: .center, spacing: 8) {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(topic.title)
                                        .font(.system(size: 16, weight: .semibold, design: .rounded))
                                        .foregroundStyle(isSelected ? Color.white : Color.primary)
                                        .lineLimit(1)
                                    Text(topic.subtitle)
                                        .font(.system(size: 13.5))
                                        .foregroundStyle(isSelected ? Color.white.opacity(0.88) : Color.secondary)
                                        .lineLimit(1)
                                    Text(badge)
                                        .font(.system(size: 11.5, weight: .bold, design: .rounded))
                                        .foregroundStyle(isSelected ? Color.white : cat.tint)
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 2)
                                        .background(
                                            Capsule().fill(isSelected ? Color.white.opacity(0.22) : cat.tint.opacity(0.14))
                                        )
                                }
                                Spacer(minLength: 4)
                                if vm.profile.masteredGrammar.contains(topic.id) {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundStyle(isSelected ? Color.white : Color.green)
                                }
                            }
                            .interactiveListRow(isSelected: isSelected, tint: cat.tint)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 6)
            }
        }
        .background(Color.teal.opacity(0.03))
    }

    @ViewBuilder
    private func detailContent(for topic: GrammarTopicItem) -> some View {
        let cat = GrammarVisualCatalog.category(for: topic.id)

        VStack(alignment: .leading, spacing: 20) {
            // Header
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 6) {
                    HStack(spacing: 8) {
                        Text(cat.rawValue)
                            .font(.system(size: 12.5, weight: .bold, design: .rounded))
                            .foregroundStyle(cat.tint)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 3)
                            .background(cat.tint.opacity(0.13), in: Capsule())
                        Text(topic.subtitle)
                            .font(.system(size: 14.5, weight: .medium))
                            .foregroundStyle(Color.secondary)
                    }
                    Text(topic.title)
                        .font(.system(size: 30, weight: .bold, design: .rounded))
                    Text(topic.oneLineZh)
                        .font(.system(size: 17.5))
                        .foregroundStyle(Color.secondary)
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
                    .buttonStyle(TactilePillButtonStyle(tint: cat.tint, prominent: true))
                }
            }

            // 1. Bespoke Interactive Visual Diagram Card
            GrammarVisualDiagramCard(vm: vm, topic: topic)

            // 2. Veteran Professor Spoken-English Coaching Note
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "graduationcap.fill")
                    .font(.system(size: 20))
                    .foregroundStyle(Color.orange)
                    .padding(10)
                    .background(Color.orange.opacity(0.14), in: Circle())
                VStack(alignment: .leading, spacing: 5) {
                    Text("教授口语心法")
                        .font(.system(size: 15, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.orange)
                    Text(GrammarVisualCatalog.professorNote(for: topic.id))
                        .font(.system(size: 16, weight: .medium))
                        .foregroundStyle(Color.primary)
                        .lineSpacing(4)
                }
                Spacer(minLength: 0)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .strokeBorder(Color.orange.opacity(0.28), lineWidth: 1.2)
                    .allowsHitTesting(false)
            )

            // 3. Upgraded Formula Blocks with arrows & click-to-speak
            GroupBox("核心句型公式：\(topic.formula)") {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(Array(topic.blocks.enumerated()), id: \.offset) { idx, block in
                            if idx > 0 {
                                Image(systemName: idx == topic.blocks.count - 1 ? "arrow.right" : "plus")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(Color.secondary)
                            }
                            Button {
                                vm.speak(block.text)
                            } label: {
                                VStack(spacing: 4) {
                                    Text(block.label)
                                        .font(.system(size: 13.5, weight: .bold))
                                        .foregroundStyle(Color.white.opacity(0.92))
                                    Text(block.text)
                                        .font(.system(size: 17.5, weight: .bold, design: .rounded))
                                        .foregroundStyle(Color.white)
                                }
                                .padding(.horizontal, 16)
                                .padding(.vertical, 11)
                                .background(roleColor(block.role), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                .shadow(color: roleColor(block.role).opacity(0.24), radius: 6, y: 3)
                            }
                            .buttonStyle(.plain)
                            .handCursor()
                        }
                    }
                    .padding(6)
                }
            }

            // 4. Interactive slot builder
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
                                Text(slot.label)
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundStyle(Color.secondary)
                                    .frame(width: 82, alignment: .leading)
                                ForEach(Array(slot.options.enumerated()), id: \.offset) { oIdx, opt in
                                    let active = (slotChoices[sIdx] ?? 0) == oIdx
                                    Button("\(opt.text) (\(opt.zh))") {
                                        slotChoices[sIdx] = oIdx
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: active ? .blue : Color.secondary, prominent: active))
                                }
                            }
                        }
                        Divider()
                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(previewEn)
                                    .font(.system(size: 21, weight: .bold, design: .rounded))
                                    .speakable(previewEn, vm: vm)
                                Text(previewZh)
                                    .font(.system(size: 16))
                                    .foregroundStyle(Color.secondary)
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

            // 5. Examples
            GroupBox("高频口语例句（点击句子可直接朗读）") {
                VStack(alignment: .leading, spacing: 10) {
                    ForEach(Array(topic.examples.enumerated()), id: \.offset) { _, ex in
                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(ex.en)
                                    .font(.system(size: 18.5, weight: .semibold))
                                    .speakable(ex.en, vm: vm)
                                Text(ex.zh)
                                    .font(.system(size: 16))
                                    .foregroundStyle(Color.secondary)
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

            // 6. Side-by-side Red/Green Mistake Contrast Cards
            VStack(alignment: .leading, spacing: 12) {
                Label("避坑红绿灯对照", systemImage: "exclamationmark.triangle.fill")
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)

                HStack(alignment: .top, spacing: 14) {
                    VStack(alignment: .leading, spacing: 6) {
                        Label("中式直译（容易说错）", systemImage: "xmark.circle.fill")
                            .font(.system(size: 14.5, weight: .bold))
                            .foregroundStyle(Color.red)
                        Text(topic.mistake.wrong)
                            .font(.system(size: 18, weight: .semibold, design: .rounded))
                            .foregroundStyle(Color.red)
                            .strikethrough()
                    }
                    .padding(14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.red.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .strokeBorder(Color.red.opacity(0.24), lineWidth: 1)
                    )

                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Label("母语者地道说法", systemImage: "checkmark.circle.fill")
                                .font(.system(size: 14.5, weight: .bold))
                                .foregroundStyle(Color.green)
                            Spacer()
                            Button {
                                vm.speak(topic.mistake.right)
                            } label: {
                                Image(systemName: "speaker.wave.2.fill")
                                    .foregroundStyle(Color.green)
                            }
                            .buttonStyle(.borderless)
                            .handCursor()
                        }
                        Text(topic.mistake.right)
                            .font(.system(size: 18.5, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.green)
                            .speakable(topic.mistake.right, vm: vm)
                    }
                    .padding(14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.green.opacity(0.09), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .strokeBorder(Color.green.opacity(0.26), lineWidth: 1)
                    )
                }

                Text("教授点评：\(topic.mistake.reasonZh)")
                    .font(.system(size: 15.5))
                    .foregroundStyle(Color.secondary)
            }
            .padding(16)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))

            // 7. Interactive exercises
            if let exercises = topic.exercises, !exercises.isEmpty {
                let ex = exercises[exerciseIndex % exercises.count]
                GroupBox("巩固练习（\(exerciseIndex + 1) / \(exercises.count)）") {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(ex.promptZh).font(.system(size: 18, weight: .semibold))
                        if let blank = ex.sentenceWithBlank {
                            Text(blank).font(.system(size: 20, weight: .semibold))
                        }
                        if let wrong = ex.wrongSentence {
                            Text(wrong).font(.system(size: 19)).foregroundStyle(Color.red)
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
                                Button("清空") {
                                    builtTokens = []
                                    pickedOption = nil
                                    revealAnswer = false
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: Color.secondary))
                                Button("提交") {
                                    let guess = builtTokens.joined(separator: " ").trimmingCharacters(in: .whitespaces)
                                    pickedOption = guess
                                    if isMatch(guess: guess, exercise: ex) {
                                        revealAnswer = true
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
                                            revealAnswer = true
                                            solvedCount += 1
                                            if solvedCount >= exercises.count {
                                                Task { await vm.markGrammarMastered(topic.id) }
                                            }
                                        }
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: pickedOption == nil ? Color.secondary : ((isRight && revealAnswer) ? .green : (isPicked ? (isRight ? .green : .orange) : Color.secondary)), prominent: pickedOption != nil && ((isRight && revealAnswer) || isPicked)))
                                }
                            }
                        }

                        if let guess = pickedOption {
                            let ok = isMatch(guess: guess, exercise: ex)
                            if ok {
                                Text("✓ 自己做对了！记忆最牢固 · \(ex.explanationZh)")
                                    .font(.system(size: 16, weight: .semibold))
                                    .foregroundStyle(Color.green)
                                Button("下一题") {
                                    pickedOption = nil
                                    builtTokens = []
                                    revealAnswer = false
                                    exerciseIndex = (exerciseIndex + 1) % exercises.count
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            } else if !revealAnswer {
                                Text("先别急着看答案！回看本课「\(topic.title)」的图解与心法，自己试着改正一次。")
                                    .font(.system(size: 15.5, weight: .semibold))
                                    .foregroundStyle(Color.orange)
                                HStack(spacing: 10) {
                                    Button("我再改一次") {
                                        pickedOption = nil
                                        builtTokens = []
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .orange, prominent: true))
                                    Button("揭晓参考答案") {
                                        revealAnswer = true
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: Color.secondary))
                                }
                            } else {
                                Text("参考答案：\(ex.answer) · \(ex.explanationZh)")
                                    .font(.system(size: 16, weight: .semibold))
                                    .foregroundStyle(Color.orange)
                                Button("下一题") {
                                    pickedOption = nil
                                    builtTokens = []
                                    revealAnswer = false
                                    exerciseIndex = (exerciseIndex + 1) % exercises.count
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }
        }
    }

    private func isMatch(guess: String, exercise: GrammarTopicItem.Exercise) -> Bool {
        let norm: (String) -> String = { $0.lowercased().trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: ".", with: "") }
        let g = norm(guess)
        if g == norm(exercise.answer) { return true }
        return (exercise.acceptedAnswers ?? []).contains { norm($0) == g }
    }
}
