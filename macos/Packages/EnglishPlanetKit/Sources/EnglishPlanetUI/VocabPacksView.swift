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
        .onChange(of: mode) { _, nextMode in
            isFlipped = false
            pickedOption = nil
            spellResult = nil
            spellInput = ""
            if nextMode == .flashcard {
                syncInspectorToCurrentCard()
            }
        }
        .onChange(of: selectedTheme) { _, _ in
            cardIndex = 0
            isFlipped = false
            pickedOption = nil
            spellResult = nil
            spellInput = ""
            syncInspectorToCurrentCard()
        }
        .onChange(of: cardIndex) { _, _ in
            if mode == .flashcard {
                syncInspectorToCurrentCard()
            }
        }
        .onChange(of: vm.selectedVocab) { _, newWord in
            if let newWord {
                vm.inspectorFocus = .vocab
                if mode == .flashcard,
                   let idx = filteredWords.firstIndex(where: { $0.id == newWord.id }),
                   idx != cardIndex {
                    cardIndex = idx
                }
            }
        }
    }

    private func syncInspectorToCurrentCard() {
        let list = filteredWords
        guard !list.isEmpty else { return }
        let safeIndex = ((cardIndex % list.count) + list.count) % list.count
        let word = list[safeIndex]
        if vm.selectedVocab?.id != word.id {
            vm.selectVocab(word, openInspector: false)
        }
    }

    private var wordListView: some View {
        let list = filteredWords
        let activeWord = list.first(where: { $0.id == vm.selectedVocab?.id }) ?? list.first

        return HStack(spacing: 0) {
            List(list, id: \.id, selection: Binding<String?>(
                get: { activeWord?.id },
                set: { nextID in
                    if let nextID, let idx = list.firstIndex(where: { $0.id == nextID }) {
                        cardIndex = idx
                        vm.selectVocab(list[idx], openInspector: false)
                    }
                }
            )) { word in
                let isSelected = activeWord?.id == word.id
                HStack(spacing: 10) {
                    Text(word.emoji).font(.title3)
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 6) {
                            Text(word.word)
                                .font(.headline)
                                .foregroundStyle(isSelected ? Color.white : Color.primary)
                            Text(word.ipa)
                                .font(.caption)
                                .foregroundStyle(isSelected ? Color.white.opacity(0.85) : Color.secondary)
                                .lineLimit(1)
                            Spacer(minLength: 4)
                            if let cefr = word.cefr, !cefr.isEmpty {
                                Text(cefr)
                                    .font(.caption2.bold())
                                    .padding(.horizontal, 5)
                                    .padding(.vertical, 1)
                                    .background(
                                        isSelected ? Color.white.opacity(0.24) : Color.indigo.opacity(0.14),
                                        in: Capsule()
                                    )
                                    .foregroundStyle(isSelected ? Color.white : Color.indigo)
                            }
                        }
                        Text("\(word.pos) \(word.meaning)")
                            .font(.caption)
                            .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                            .lineLimit(1)
                    }
                }
                .padding(.vertical, 4)
                .listRowBackground(
                    RoundedRectangle(cornerRadius: 8)
                        .fill(isSelected ? Color.accentColor : Color.clear)
                        .padding(.horizontal, 4)
                        .padding(.vertical, 1)
                )
            }
            .listStyle(.plain)
            .frame(width: 300)

            Divider()

            if let word = activeWord {
                ScrollView {
                    VocabDetailCardView(
                        vm: vm,
                        word: word,
                        onOpenFlashcard: {
                            if let idx = list.firstIndex(where: { $0.id == word.id }) {
                                cardIndex = idx
                            }
                            isFlipped = false
                            mode = .flashcard
                        }
                    )
                    .padding(24)
                    .frame(maxWidth: 780, alignment: .leading)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                ContentUnavailableView("当前分类暂无单词", systemImage: "books.vertical")
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
    }

    private var twelvePacksView: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 240), spacing: 14)], spacing: 14) {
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
                                if let first = words.first {
                                    vm.selectVocab(first, openInspector: true)
                                }
                                mode = .flashcard
                            }
                            .buttonStyle(.borderedProminent)
                            .controlSize(.small)
                            Button("词表") {
                                selectedTheme = pack.title
                                if let first = words.first {
                                    vm.selectVocab(first, openInspector: true)
                                }
                                mode = .list
                            }
                            .buttonStyle(.bordered)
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
                let safeIdx = ((cardIndex % list.count) + list.count) % list.count
                let word = list[safeIdx]
                let record = vm.profile.srsRecords[word.id]
                let status = SRSEngine.status(for: record)
                let acc = SRSEngine.accuracyPercent(for: record)
                let activePack = VocabPackMeta.twelvePacks.first(where: { $0.title == selectedTheme })

                VStack(spacing: 18) {
                    // Pack context bar
                    HStack(spacing: 12) {
                        if let pack = activePack {
                            Button {
                                mode = .packs
                            } label: {
                                Label("返回主题包", systemImage: "chevron.left")
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.small)
                            Text("\(pack.emoji) \(pack.title)")
                                .font(.headline)
                        } else {
                            Text("主题：\(selectedTheme)")
                                .font(.headline)
                        }
                        Spacer()
                        Text("翻卡进度：\(safeIdx + 1) / \(list.count)")
                            .font(.callout.monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: 660)

                    ProgressView(value: Double(safeIdx + 1), total: Double(max(1, list.count)))
                        .frame(maxWidth: 660)

                    VStack(spacing: 16) {
                        // Top metadata & bookmark bar
                        HStack(spacing: 8) {
                            if let cefr = word.cefr, !cefr.isEmpty {
                                Text(cefr)
                                    .font(.caption.bold())
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(Color.indigo.opacity(0.14), in: Capsule())
                                    .foregroundStyle(Color.indigo)
                            }
                            if let tier = word.freqTier, !tier.isEmpty {
                                Text(tier)
                                    .font(.caption.weight(.medium))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(Color.secondary.opacity(0.14), in: Capsule())
                            }
                            Text(word.theme)
                                .font(.caption)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Color.blue.opacity(0.1), in: Capsule())
                                .foregroundStyle(Color.blue)
                            Text(status.label)
                                .font(.caption)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Color.green.opacity(0.12), in: Capsule())
                                .foregroundStyle(Color.green)
                            Spacer()
                            Button {
                                Task { await vm.toggleBookmarkVocab(word.id) }
                            } label: {
                                Label(
                                    vm.profile.bookmarkedVocab.contains(word.id) ? "已收藏" : "收藏",
                                    systemImage: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star"
                                )
                                .font(.caption)
                                .foregroundStyle(.orange)
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.small)
                        }

                        Text(word.emoji).font(.system(size: 56))
                        Text(word.word).font(.system(size: 38, weight: .bold))
                            .speakable(word.word, vm: vm)
                        Text("\(word.ipa) · \(word.pos)")
                            .font(.title3)
                            .foregroundStyle(.secondary)

                        HStack(spacing: 10) {
                            Button { vm.speak(word.word, slowOverride: false) } label: {
                                Label("标准朗读", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(.bordered)
                            Button { vm.speak(word.word, slowOverride: true) } label: {
                                Label("慢速 0.65x", systemImage: "tortoise.fill")
                            }
                            .buttonStyle(.bordered)
                        }

                        Divider()

                        if isFlipped {
                            VStack(alignment: .leading, spacing: 14) {
                                Text(word.meaning)
                                    .font(.title2.bold())
                                    .foregroundStyle(.blue)
                                    .frame(maxWidth: .infinity, alignment: .center)

                                if !word.example.isEmpty {
                                    GroupBox("核心例句 1") {
                                        HStack(alignment: .top, spacing: 10) {
                                            VStack(alignment: .leading, spacing: 4) {
                                                Text(word.example).font(.body.weight(.medium))
                                                    .speakable(word.example, vm: vm)
                                                Text(word.exampleZh).font(.callout).foregroundStyle(.secondary)
                                            }
                                            Spacer()
                                            Button { vm.speak(word.example, slowOverride: false) } label: {
                                                Image(systemName: "speaker.wave.2.fill")
                                            }
                                            .buttonStyle(.borderless)
                                            Button { vm.speak(word.example, slowOverride: true) } label: {
                                                Image(systemName: "tortoise.fill")
                                            }
                                            .buttonStyle(.borderless)
                                        }
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(4)
                                    }
                                }

                                if let ex2 = word.example2, !ex2.isEmpty {
                                    GroupBox("拓展例句 2") {
                                        HStack(alignment: .top, spacing: 10) {
                                            VStack(alignment: .leading, spacing: 4) {
                                                Text(ex2).font(.body.weight(.medium))
                                                    .speakable(ex2, vm: vm)
                                                if let ex2Zh = word.example2Zh, !ex2Zh.isEmpty {
                                                    Text(ex2Zh).font(.callout).foregroundStyle(.secondary)
                                                }
                                            }
                                            Spacer()
                                            Button { vm.speak(ex2, slowOverride: false) } label: {
                                                Image(systemName: "speaker.wave.2.fill")
                                            }
                                            .buttonStyle(.borderless)
                                            Button { vm.speak(ex2, slowOverride: true) } label: {
                                                Image(systemName: "tortoise.fill")
                                            }
                                            .buttonStyle(.borderless)
                                        }
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(4)
                                    }
                                }

                                if !word.collocation.isEmpty {
                                    GroupBox("高频常见搭配") {
                                        HStack {
                                            Text(word.collocation)
                                                .font(.callout.weight(.semibold))
                                                .foregroundStyle(.blue)
                                                .speakable(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "), vm: vm)
                                            Spacer()
                                            Button {
                                                vm.speak(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "))
                                            } label: {
                                                Label("朗读", systemImage: "speaker.wave.2")
                                                    .font(.caption)
                                            }
                                            .buttonStyle(.bordered)
                                            .controlSize(.mini)
                                        }
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(4)
                                    }
                                }

                                let syns = word.synonyms ?? []
                                let ants = word.antonyms ?? []
                                if !syns.isEmpty || !ants.isEmpty {
                                    GroupBox("近义词与反义词") {
                                        VStack(alignment: .leading, spacing: 8) {
                                            if !syns.isEmpty {
                                                HStack(spacing: 6) {
                                                    Text("近义：").font(.caption.bold()).foregroundStyle(.secondary)
                                                    ForEach(syns, id: \.self) { s in
                                                        Button(s) { vm.speak(s) }
                                                            .buttonStyle(.bordered)
                                                            .controlSize(.mini)
                                                    }
                                                }
                                            }
                                            if !ants.isEmpty {
                                                HStack(spacing: 6) {
                                                    Text("反义：").font(.caption.bold()).foregroundStyle(.secondary)
                                                    ForEach(ants, id: \.self) { a in
                                                        Button(a) { vm.speak(a) }
                                                            .buttonStyle(.bordered)
                                                            .controlSize(.mini)
                                                    }
                                                }
                                            }
                                        }
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(4)
                                    }
                                }

                                if !word.confusableTip.isEmpty {
                                    GroupBox("易混辨析与记忆提示") {
                                        Text(word.confusableTip)
                                            .font(.callout)
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                            .padding(4)
                                    }
                                }

                                if let extraThemes = word.themes, !extraThemes.isEmpty {
                                    Text("关联主题：\(extraThemes.joined(separator: " · "))")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }

                                HStack {
                                    Text("SRS 掌握度：\(record?.mastery ?? 0)/5 · 正确率 \(acc)% · 对 \(record?.correctCount ?? 0) / 错 \(record?.wrongCount ?? 0)")
                                        .font(.caption.monospacedDigit())
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                    Button("收起释义") { isFlipped = false }
                                        .buttonStyle(.borderless)
                                        .font(.caption)
                                }
                            }
                        } else {
                            Button("显示中文释义、双例句、搭配与用法") {
                                isFlipped = true
                            }
                            .buttonStyle(.borderedProminent)
                            .controlSize(.large)
                        }
                    }
                    .padding(28)
                    .frame(maxWidth: 660)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                    HStack(spacing: 12) {
                        Button {
                            isFlipped = false
                            cardIndex = (safeIdx - 1 + list.count) % list.count
                        } label: {
                            Label("上一张", systemImage: "chevron.left")
                        }
                        .buttonStyle(.bordered)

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

                        Button {
                            isFlipped = false
                            cardIndex = (safeIdx + 1) % list.count
                        } label: {
                            Label("下一张", systemImage: "chevron.right")
                        }
                        .buttonStyle(.bordered)
                    }
                }
                .padding(24)
                .frame(maxWidth: .infinity)
            }
        }
        .onAppear {
            syncInspectorToCurrentCard()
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
