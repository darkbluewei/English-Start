import DomainCore
import SwiftUI

private enum VocabStudyMode: String, CaseIterable {
    case list = "词库浏览"
    case packs = "12大主题包"
    case flashcard = "翻卡记忆"
    case emojiQuiz = "看图选词"
    case listenQuiz = "听音选词"
    case spell = "拼写练习"
}

public struct VocabWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var mode: VocabStudyMode = .list
    @State private var selectedTheme: String = "全部"
    @State private var cardIndex: Int = 0
    @State private var isFlipped: Bool = false
    @State private var pickedOption: String?
    @State private var spellInput: String = ""
    @State private var spellResult: Bool?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var themeOptions: [String] {
        let base = Array(Set(vm.allVocabWords.map(\.theme))).sorted()
        return ["全部", "已导入"] + VocabPackMeta.twelvePacks.map(\.title) + base.filter { t in
            !VocabPackMeta.twelvePacks.contains(where: { $0.title == t })
        }
    }

    private var filteredWords: [VocabItem] {
        let all = vm.allVocabWords
        if selectedTheme == "全部" { return all }
        if selectedTheme == "已导入" { return all.filter { $0.isCustomImported == true } }
        if let pack = VocabPackMeta.twelvePacks.first(where: { $0.title == selectedTheme }) {
            let matchSet = Set(pack.matchThemes)
            return all.filter { item in
                matchSet.contains(item.theme) || (item.themes ?? []).contains(where: { matchSet.contains($0) })
            }
        }
        return all.filter { $0.theme == selectedTheme }
    }

    public var body: some View {
        VStack(spacing: 0) {
            // Stable top toolbar strip
            HStack(spacing: 12) {
                Picker("学习模式", selection: $mode) {
                    ForEach(VocabStudyMode.allCases, id: \.self) { m in
                        Text(m.rawValue).tag(m)
                    }
                }
                .pickerStyle(.segmented)
                .frame(maxWidth: 520)

                Spacer()

                if mode != .packs {
                    Picker("主题", selection: $selectedTheme) {
                        ForEach(themeOptions, id: \.self) { t in
                            Text(t).tag(t)
                        }
                    }
                    .frame(maxWidth: 165)
                }

                Text("\(filteredWords.count) 词")
                    .font(.callout.monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(.bar)

            Divider()

            Group {
                switch mode {
                case .list:
                    wordListView
                case .packs:
                    twelvePacksView
                case .flashcard:
                    flashcardView
                case .emojiQuiz:
                    multipleChoiceQuizView(isListening: false)
                case .listenQuiz:
                    multipleChoiceQuizView(isListening: true)
                case .spell:
                    spellingView
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .onChange(of: mode) { _, _ in
            isFlipped = false
            pickedOption = nil
            spellResult = nil
            spellInput = ""
        }
        .onChange(of: selectedTheme) { _, _ in
            cardIndex = 0
            isFlipped = false
            pickedOption = nil
            spellResult = nil
            spellInput = ""
        }
    }

    private var wordListView: some View {
        List(filteredWords, selection: $vm.selectedVocab) { word in
            HStack(spacing: 12) {
                Text(word.emoji).font(.title2)
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 8) {
                        Text(word.word).font(.headline)
                        Text(word.ipa).font(.caption).foregroundStyle(.secondary)
                        if word.isCustomImported == true {
                            Text("已导入")
                                .font(.caption2.bold())
                                .padding(.horizontal, 6)
                                .padding(.vertical, 1)
                                .background(.green.opacity(0.16), in: Capsule())
                        }
                        if let rec = vm.profile.srsRecords[word.id] {
                            Text(SRSEngine.status(for: rec).label)
                                .font(.caption2)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 1)
                                .background(.blue.opacity(0.12), in: Capsule())
                        }
                    }
                    Text("\(word.pos) \(word.meaning)")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button {
                    vm.speak(word.word)
                } label: {
                    Image(systemName: "speaker.wave.2")
                }
                .buttonStyle(.borderless)
            }
            .tag(Optional(word))
            .padding(.vertical, 4)
        }
    }

    private var twelvePacksView: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: 14)], spacing: 14) {
                ForEach(VocabPackMeta.twelvePacks) { pack in
                    let matchSet = Set(pack.matchThemes)
                    let words = vm.allVocabWords.filter { w in
                        matchSet.contains(w.theme) || (w.themes ?? []).contains(where: { matchSet.contains($0) })
                    }
                    let learned = words.filter { vm.profile.srsRecords[$0.id] != nil }.count
                    let pct = words.isEmpty ? 0 : Int((Double(learned) / Double(words.count) * 100).rounded())

                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text(pack.emoji).font(.title)
                            Spacer()
                            if vm.profile.completedPacks.contains(pack.title) || pct >= 80 {
                                Label("已通关", systemImage: "checkmark.seal.fill")
                                    .font(.caption.bold())
                                    .foregroundStyle(.green)
                            }
                        }
                        Text(pack.title).font(.headline)
                        Text(pack.summary).font(.caption).foregroundStyle(.secondary).lineLimit(2)
                        ProgressView(value: Double(learned), total: Double(max(1, words.count)))
                        Text("已学 \(learned) / \(words.count) 词 (\(pct)%)")
                            .font(.caption2.monospacedDigit())
                            .foregroundStyle(.secondary)
                        HStack(spacing: 8) {
                            Button("翻卡") {
                                selectedTheme = pack.title
                                cardIndex = 0
                                isFlipped = false
                                mode = .flashcard
                            }
                            .buttonStyle(.borderedProminent)
                            .controlSize(.small)
                            Button("测验") {
                                selectedTheme = pack.title
                                cardIndex = 0
                                pickedOption = nil
                                mode = .emojiQuiz
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.small)
                        }
                    }
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 16))
                }
            }
            .padding(20)
        }
    }

    private var flashcardView: some View {
        ScrollView {
            let list = filteredWords
            if list.isEmpty {
                ContentUnavailableView("当前分类暂无单词", systemImage: "books.vertical")
                    .padding(40)
            } else {
                let word = list[cardIndex % list.count]
                VStack(spacing: 20) {
                    Text("翻卡进度：\(cardIndex % list.count + 1) / \(list.count)")
                        .font(.callout.monospacedDigit())
                        .foregroundStyle(.secondary)

                    VStack(spacing: 14) {
                        Text(word.emoji).font(.system(size: 52))
                        Text(word.word).font(.largeTitle.bold())
                        Text("\(word.ipa) · \(word.pos)").foregroundStyle(.secondary)
                        Button { vm.speak(word.word) } label: {
                            Label("朗读发音", systemImage: "speaker.wave.2.fill")
                        }
                        Divider()
                        if isFlipped {
                            Text(word.meaning).font(.title2.bold()).foregroundStyle(.blue)
                            if !word.example.isEmpty {
                                Text(word.example).font(.body).multilineTextAlignment(.center)
                                Text(word.exampleZh).font(.callout).foregroundStyle(.secondary)
                            }
                        } else {
                            Button("显示中文释义与例句") {
                                isFlipped = true
                            }
                            .buttonStyle(.borderedProminent)
                        }
                    }
                    .padding(30)
                    .frame(maxWidth: 520)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                    HStack(spacing: 14) {
                        Button("不熟 · 稍后重学") {
                            Task {
                                await vm.rateItem(id: word.id, type: "vocab", isCorrect: false)
                                advanceCard(in: list.count)
                            }
                        }
                        .buttonStyle(.bordered)
                        Button("认识 · 加入巩固") {
                            Task {
                                await vm.rateItem(id: word.id, type: "vocab", isCorrect: true)
                                advanceCard(in: list.count)
                            }
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
                .padding(28)
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func multipleChoiceQuizView(isListening: Bool) -> some View {
        ScrollView {
            let list = filteredWords
            if list.count < 4 {
                ContentUnavailableView("当前分类单词不足 4 个", systemImage: "questionmark.circle")
                    .padding(40)
            } else {
                let target = list[cardIndex % list.count]
                let distractors = list.filter { $0.id != target.id }
                    .sorted { lhs, rhs in
                        let lv = (lhs.id.hashValue &+ cardIndex * 17) & 0xFFFF
                        let rv = (rhs.id.hashValue &+ cardIndex * 17) & 0xFFFF
                        return lv < rv
                    }
                    .prefix(3)
                let options = ([target] + distractors).sorted { $0.id < $1.id }

                VStack(spacing: 20) {
                    Text("\(isListening ? "听音选词" : "看图选词") · 第 \(cardIndex % list.count + 1) 题")
                        .font(.callout.monospacedDigit())
                        .foregroundStyle(.secondary)

                    VStack(spacing: 12) {
                        if isListening {
                            Button { vm.speak(target.word) } label: {
                                Label("播放英文发音", systemImage: "speaker.wave.3.fill")
                                    .font(.title3.weight(.semibold))
                                    .padding(.horizontal, 20)
                                    .padding(.vertical, 10)
                            }
                            .buttonStyle(.borderedProminent)
                        } else {
                            Text(target.emoji).font(.system(size: 56))
                            Text(target.meaning).font(.title2.bold())
                            Text(target.pos).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                    .padding(26)
                    .frame(maxWidth: 500)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                        ForEach(options) { opt in
                            let isPicked = pickedOption == opt.id
                            let isRight = opt.id == target.id
                            Button {
                                guard pickedOption == nil else { return }
                                pickedOption = opt.id
                                Task { await vm.rateItem(id: target.id, type: "vocab", isCorrect: isRight) }
                            } label: {
                                Text(isListening ? "\(opt.emoji) \(opt.meaning)" : "\(opt.word)")
                                    .font(.headline)
                                    .frame(maxWidth: .infinity, minHeight: 54)
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(pickedOption == nil ? .secondary.opacity(0.35) : (isRight ? .green : (isPicked ? .red : .secondary.opacity(0.25))))
                        }
                    }
                    .frame(maxWidth: 500)

                    if let picked = pickedOption {
                        Text(picked == target.id ? "✓ 答对了！\(target.word) — \(target.meaning)" : "正确答案：\(target.word) — \(target.meaning)")
                            .font(.headline)
                            .foregroundStyle(picked == target.id ? .green : .orange)
                        Button("下一题") {
                            pickedOption = nil
                            cardIndex += 1
                            if isListening {
                                vm.speak(list[cardIndex % list.count].word)
                            }
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
                .padding(28)
                .frame(maxWidth: .infinity)
            }
        }
    }

    private var spellingView: some View {
        ScrollView {
            let list = filteredWords
            if list.isEmpty {
                ContentUnavailableView("当前分类暂无单词", systemImage: "keyboard")
                    .padding(40)
            } else {
                let target = list[cardIndex % list.count]
                VStack(spacing: 18) {
                    Text("\(target.emoji) \(target.meaning)").font(.largeTitle.bold())
                    Text("提示：首字母 \(target.word.prefix(1)) · 共 \(target.word.count) 个字母 · \(target.ipa)")
                        .font(.callout)
                        .foregroundStyle(.secondary)
                    Button { vm.speak(target.word, slowOverride: true) } label: {
                        Label("听读提示", systemImage: "speaker.wave.2.fill")
                    }

                    TextField("输入英文单词…", text: $spellInput)
                        .textFieldStyle(.roundedBorder)
                        .font(.title3)
                        .frame(maxWidth: 320)
                        .onSubmit { checkSpell(target) }

                    HStack(spacing: 12) {
                        Button("检查拼写") { checkSpell(target) }
                            .buttonStyle(.borderedProminent)
                        Button("跳过 / 下一词") {
                            spellInput = ""
                            spellResult = nil
                            cardIndex += 1
                        }
                    }

                    if let ok = spellResult {
                        Text(ok ? "✓ 拼写完全正确：\(target.word)" : "正确拼写是：\(target.word)")
                            .font(.headline)
                            .foregroundStyle(ok ? .green : .orange)
                    }
                }
                .padding(32)
                .frame(maxWidth: 520)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))
                .padding(24)
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func checkSpell(_ target: VocabItem) {
        let ok = spellInput.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == target.word.lowercased()
        spellResult = ok
        Task { await vm.rateItem(id: target.id, type: "vocab", isCorrect: ok) }
    }

    private func advanceCard(in total: Int) {
        isFlipped = false
        cardIndex = (cardIndex + 1) % max(1, total)
    }
}
