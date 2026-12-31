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
    @State private var isBackExpanded: Bool = false
    @State private var pickedOption: String?
    @State private var spellInput: String = ""
    @State private var spellResult: Bool?
    @State private var sessionMasteredStreak: Int = 0
    @State private var toastText: String?
    @State private var toastTint: Color = .green
    @State private var toastTriggerID: Int = 0
    @State private var cardSlideDirection: CGFloat = 1

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var themeOptions: [String] {
        let base = Array(Set(vm.allVocabWords.map(\.theme))).sorted()
        return ["全部", "已收藏", "已导入"] + VocabPackMeta.twelvePacks.map(\.title) + base.filter { t in
            !VocabPackMeta.twelvePacks.contains(where: { $0.title == t })
        }
    }

    private var filteredWords: [VocabItem] {
        let all = vm.allVocabWords
        if selectedTheme == "全部" { return all }
        if selectedTheme == "已收藏" {
            let ids = Set(vm.profile.bookmarkedVocab)
            return all.filter { ids.contains($0.id) }
        }
        if selectedTheme == "已导入" { return all.filter { $0.isCustomImported == true } }
        if let pack = VocabPackMeta.twelvePacks.first(where: { $0.title == selectedTheme }) {
            let matchSet = Set(pack.matchThemes)
            return all.filter { item in
                matchSet.contains(item.theme) || (item.themes ?? []).contains(where: { matchSet.contains($0) })
            }
        }
        return all.filter { $0.theme == selectedTheme }
    }

    private func showCelebration(_ text: String, tint: Color) {
        toastText = text
        toastTint = tint
        toastTriggerID += 1
        let capturedID = toastTriggerID
        Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(1350))
            if toastTriggerID == capturedID {
                withAnimation(.easeOut(duration: 0.25)) {
                    toastText = nil
                }
            }
        }
    }

    public var body: some View {
        VStack(spacing: 0) {
            // Non-clipping macOS-native top tab bar
            HStack(spacing: 14) {
                MacSegmentedTabBar(selection: $mode)

                Spacer(minLength: 8)

                if mode != .packs {
                    Picker("主题", selection: $selectedTheme) {
                        ForEach(themeOptions, id: \.self) { t in
                            Text(t).tag(t)
                        }
                    }
                    .frame(width: 170)
                    .handCursor()
                }

                if mode == .list && !filteredWords.isEmpty {
                    Button {
                        if vm.isAutoPlaying {
                            vm.stopAutoPlay()
                        } else {
                            let entries = filteredWords.prefix(50).map {
                                AutoPlayEntry(id: $0.id, en: $0.word, zh: $0.meaning)
                            }
                            vm.startAutoPlay(items: Array(entries))
                        }
                    } label: {
                        Label(
                            vm.isAutoPlaying ? "停止连播" : "磨耳朵连播",
                            systemImage: vm.isAutoPlaying ? "stop.fill" : "headphones"
                        )
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: vm.isAutoPlaying ? .red : .teal, prominent: vm.isAutoPlaying))
                }

                Text("\(filteredWords.count) 词")
                    .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
                    .foregroundStyle(.secondary)
                    .fixedSize()
            }
            .padding(.horizontal, 18)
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
            isBackExpanded = false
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
            isBackExpanded = false
            pickedOption = nil
            spellResult = nil
            spellInput = ""
            syncInspectorToCurrentCard()
        }
        .onChange(of: cardIndex) { _, _ in
            isBackExpanded = false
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
        .onDisappear {
            if vm.isAutoPlaying {
                vm.stopAutoPlay()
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
                let isPlaying = vm.isAutoPlaying && vm.autoPlayItemID == word.id
                let isStarred = vm.profile.bookmarkedVocab.contains(word.id)
                HStack(spacing: 12) {
                    Text(word.emoji).font(.system(size: 27))
                    VStack(alignment: .leading, spacing: 3) {
                        HStack(spacing: 6) {
                            Text(word.word)
                                .font(.system(size: 18, weight: .semibold, design: .rounded))
                                .foregroundStyle(isSelected ? Color.white : Color.primary)
                            if isPlaying {
                                Image(systemName: "waveform")
                                    .font(.system(size: 13.5, weight: .bold))
                                    .foregroundStyle(isSelected ? Color.white : Color.teal)
                            }
                            if isStarred {
                                Image(systemName: "star.fill")
                                    .font(.system(size: 12.5))
                                    .foregroundStyle(isSelected ? Color.yellow : Color.orange)
                            }
                            Text(word.ipa)
                                .font(.system(size: 14.5))
                                .foregroundStyle(isSelected ? Color.white.opacity(0.86) : Color.secondary)
                                .lineLimit(1)
                            Spacer(minLength: 4)
                            if let cefr = word.cefr, !cefr.isEmpty {
                                Text(cefr)
                                    .font(.system(size: 12.5, weight: .bold, design: .rounded))
                                    .padding(.horizontal, 7)
                                    .padding(.vertical, 2)
                                    .background(
                                        isSelected ? Color.white.opacity(0.24) : Color.indigo.opacity(0.14),
                                        in: Capsule()
                                    )
                                    .foregroundStyle(isSelected ? Color.white : Color.indigo)
                            }
                        }
                        Text("\(word.pos) \(word.meaning)")
                            .font(.system(size: 15.5))
                            .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                            .lineLimit(1)
                    }
                }
                .interactiveListRow(isSelected: isSelected, tint: isPlaying ? .teal : .accentColor)
                .listRowBackground(Color.clear)
                .listRowSeparator(.hidden)
                .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
            }
            .listStyle(.plain)
            .frame(width: 345)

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
                            isBackExpanded = false
                            mode = .flashcard
                        }
                    )
                    .padding(28)
                    .frame(maxWidth: 820, alignment: .leading)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(StudioBackdrop(tint: .blue))
            } else {
                ContentUnavailableView("当前分类暂无单词", systemImage: "books.vertical")
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
    }

    private var twelvePacksView: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 270), spacing: 18)], spacing: 18) {
                ForEach(VocabPackMeta.twelvePacks) { pack in
                    let matchSet = Set(pack.matchThemes)
                    let words = vm.allVocabWords.filter { w in
                        matchSet.contains(w.theme) || (w.themes ?? []).contains(where: { matchSet.contains($0) })
                    }
                    let learned = words.filter { vm.profile.srsRecords[$0.id] != nil }.count
                    let pct = words.isEmpty ? 0 : Int((Double(learned) / Double(words.count) * 100).rounded())

                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text(pack.emoji).font(.system(size: 38))
                            Spacer()
                            if vm.profile.completedPacks.contains(pack.title) || pct >= 80 {
                                Label("已通关", systemImage: "checkmark.seal.fill")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(Color.green)
                            } else {
                                Text("\(pct)%")
                                    .font(.system(size: 15, weight: .bold, design: .rounded).monospacedDigit())
                                    .foregroundStyle(Color.accentColor)
                            }
                        }
                        Text(pack.title)
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                        Text(pack.summary)
                            .font(.system(size: 15.5))
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                        ProgressView(value: Double(learned), total: Double(max(1, words.count)))
                            .tint(.accentColor)
                        Text("已学 \(learned) / \(words.count) 词")
                            .font(.system(size: 14.5, weight: .medium).monospacedDigit())
                            .foregroundStyle(.secondary)
                        HStack(spacing: 8) {
                            Button("翻卡") {
                                selectedTheme = pack.title
                                cardIndex = 0
                                isFlipped = false
                                isBackExpanded = false
                                if let first = words.first {
                                    vm.selectVocab(first, openInspector: false)
                                }
                                mode = .flashcard
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            Button("词表") {
                                selectedTheme = pack.title
                                if let first = words.first {
                                    vm.selectVocab(first, openInspector: false)
                                }
                                mode = .list
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                            Button("测验") {
                                selectedTheme = pack.title
                                cardIndex = 0
                                pickedOption = nil
                                mode = .emojiQuiz
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .orange))
                        }
                        .padding(.top, 2)
                    }
                    .padding(20)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                    .hoverCard(cornerRadius: 20, tint: .accentColor, lift: 4, scale: 1.015)
                }
            }
            .padding(26)
        }
        .background(StudioBackdrop(tint: .indigo))
    }

    private var flashcardView: some View {
        let list = filteredWords
        return ZStack {
            StudioBackdrop(tint: isFlipped ? .indigo : .blue)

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

                VStack(spacing: 20) {
                    // Header & progress bar
                    VStack(spacing: 10) {
                        HStack(spacing: 12) {
                            if let pack = activePack {
                                Button {
                                    mode = .packs
                                } label: {
                                    Label("返回主题包", systemImage: "chevron.left")
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                Text("\(pack.emoji) \(pack.title)")
                                    .font(.system(size: 19, weight: .bold, design: .rounded))
                            } else {
                                Text("主题：\(selectedTheme)")
                                    .font(.system(size: 19, weight: .bold, design: .rounded))
                            }
                            Spacer()
                            if sessionMasteredStreak >= 2 {
                                Label("连胜 \(sessionMasteredStreak)", systemImage: "flame.fill")
                                    .font(.system(size: 15, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.orange)
                                    .padding(.horizontal, 11)
                                    .padding(.vertical, 5)
                                    .background(Color.orange.opacity(0.14), in: Capsule())
                            }
                            Text("\(safeIdx + 1) / \(list.count)")
                                .font(.system(size: 16, weight: .semibold, design: .rounded).monospacedDigit())
                                .foregroundStyle(.secondary)
                        }

                        ProgressView(value: Double(safeIdx + 1), total: Double(max(1, list.count)))
                            .tint(Color.accentColor)
                    }
                    .frame(maxWidth: 720)

                    // Real 3D Flip Card — compact by default, expands & scrolls smoothly when requested
                    FlipCard3D(
                        isFlipped: $isFlipped,
                        height: (isFlipped && isBackExpanded) ? 620 : 450,
                        maxWidth: 720,
                        cornerRadius: 28,
                        frontTint: .blue,
                        backTint: .indigo,
                        onFlip: { flipped in
                            vm.sfx.play(.tap)
                            if flipped {
                                vm.speak(word.word, slowOverride: false)
                            } else {
                                isBackExpanded = false
                            }
                        },
                        front: {
                            flashcardFront(word: word, status: status)
                        },
                        back: {
                            flashcardBack(word: word, record: record, status: status, acc: acc)
                        }
                    )
                    .id(word.id)
                    .transition(
                        .asymmetric(
                            insertion: .move(edge: cardSlideDirection >= 0 ? .trailing : .leading).combined(with: .opacity),
                            removal: .move(edge: cardSlideDirection >= 0 ? .leading : .trailing).combined(with: .opacity)
                        )
                    )

                    // Tactile action bar
                    HStack(spacing: 12) {
                        Button {
                            goPrevCard(in: list.count)
                        } label: {
                            Label("上一张", systemImage: "chevron.left")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        .keyboardShortcut(.leftArrow, modifiers: [])

                        Button {
                            rateFlashcard(word: word, rating: .again, total: list.count)
                        } label: {
                            Label("1 · 忘了重学", systemImage: "arrow.counterclockwise")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .orange, large: true))
                        .keyboardShortcut("1", modifiers: [])

                        Button {
                            rateFlashcard(word: word, rating: .good, total: list.count)
                        } label: {
                            Label("2 · 认识巩固", systemImage: "checkmark.circle.fill")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                        .keyboardShortcut("2", modifiers: [])

                        Button {
                            rateFlashcard(word: word, rating: .easy, total: list.count)
                        } label: {
                            Label("3 · 秒杀 7天+", systemImage: "bolt.fill")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .green, large: true))
                        .keyboardShortcut("3", modifiers: [])

                        Button {
                            goNextCard(in: list.count)
                        } label: {
                            Label("下一张", systemImage: "chevron.right")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        .keyboardShortcut(.rightArrow, modifiers: [])
                    }

                    // Subtle keyboard helper strip
                    HStack(spacing: 18) {
                        shortcutHint(key: "点击卡片 / F", label: "3D 翻面")
                        shortcutHint(key: "Space", label: "朗读发音")
                        shortcutHint(key: "1 / 2 / 3", label: "评级切卡")
                        shortcutHint(key: "← / →", label: "上下张")
                    }
                    .padding(.top, 2)

                    // Hidden shortcut buttons for keyboard flipping & speaking
                    HStack {
                        Button("") {
                            withAnimation(.spring(response: 0.54, dampingFraction: 0.76)) {
                                isFlipped.toggle()
                                if !isFlipped { isBackExpanded = false }
                            }
                            vm.sfx.play(.tap)
                        }
                        .keyboardShortcut("f", modifiers: [])
                        Button("") {
                            vm.speak(word.word, slowOverride: false)
                        }
                        .keyboardShortcut(.space, modifiers: [])
                    }
                    .opacity(0)
                    .frame(width: 0, height: 0)
                    .allowsHitTesting(false)
                }
                .padding(.horizontal, 28)
                .padding(.vertical, 22)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .overlay(alignment: .top) {
                    if let toastText {
                        CelebrationToast(message: toastText, tint: toastTint, triggerID: toastTriggerID)
                            .padding(.top, 74)
                            .transition(.scale(scale: 0.7).combined(with: .opacity))
                    }
                }
            }
        }
        .onAppear {
            syncInspectorToCurrentCard()
        }
    }

    private func flashcardFront(word: VocabItem, status: SRSStatus) -> some View {
        VStack(spacing: 0) {
            // Top badges & bookmark
            HStack(spacing: 8) {
                if let cefr = word.cefr, !cefr.isEmpty {
                    pillTag(cefr, tint: .indigo)
                }
                if let tier = word.freqTier, !tier.isEmpty {
                    pillTag(tier, tint: .secondary)
                }
                pillTag(word.theme, tint: .blue)
                pillTag(status.label, tint: .green)
                Spacer()
                Button {
                    Task { await vm.toggleBookmarkVocab(word.id) }
                } label: {
                    Label(
                        vm.profile.bookmarkedVocab.contains(word.id) ? "已收藏" : "收藏",
                        systemImage: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star"
                    )
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Color.orange)
                }
                .buttonStyle(TactilePillButtonStyle(tint: .orange))
            }
            .padding(.horizontal, 28)
            .padding(.top, 28)

            Spacer()

            VStack(spacing: 14) {
                Text(word.emoji)
                    .font(.system(size: 82))
                    .shadow(color: Color.black.opacity(0.08), radius: 8, y: 4)

                Text(word.word)
                    .font(.system(size: 56, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)
                    .speakable(word.word, vm: vm)

                Text("\(word.ipa)  ·  \(word.pos)")
                    .font(.system(size: 22, weight: .medium))
                    .foregroundStyle(.secondary)

                HStack(spacing: 12) {
                    Button { vm.speak(word.word, slowOverride: false) } label: {
                        Label("标准朗读", systemImage: "speaker.wave.2.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))

                    Button { vm.speak(word.word, slowOverride: true) } label: {
                        Label("慢速 0.65x", systemImage: "tortoise.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .blue))
                }
                .padding(.top, 6)
            }

            Spacer()

            HStack(spacing: 6) {
                Image(systemName: "arrow.triangle.2.circlepath")
                    .font(.system(size: 14.5, weight: .semibold))
                Text("点击卡片任意位置翻转查看完整词条详解")
                    .font(.system(size: 15, weight: .medium, design: .rounded))
            }
            .foregroundStyle(Color.accentColor.opacity(0.88))
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .background(Color.accentColor.opacity(0.09), in: Capsule())
            .padding(.bottom, 22)
        }
    }

    private func flashcardBack(word: VocabItem, record: SRSRecordDTO?, status: SRSStatus, acc: Int) -> some View {
        let nextRight = SRSEngine.previewNextInterval(record: record, isCorrect: true)
        let syns = word.synonyms ?? []
        let ants = word.antonyms ?? []

        return VStack(spacing: 0) {
            // Back header
            HStack(alignment: .center, spacing: 10) {
                Text(word.emoji).font(.system(size: 34))
                VStack(alignment: .leading, spacing: 2) {
                    Text(word.word)
                        .font(.system(size: 23, weight: .bold, design: .rounded))
                        .speakable(word.word, vm: vm)
                    Text("\(word.ipa) · \(word.pos)")
                        .font(.system(size: 15.5))
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button {
                    Task { await vm.toggleBookmarkVocab(word.id) }
                } label: {
                    Image(systemName: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star")
                        .foregroundStyle(Color.orange)
                }
                .buttonStyle(TactilePillButtonStyle(tint: .orange))
                .help("收藏或取消收藏")
                Button {
                    vm.speak(word.word, slowOverride: false)
                } label: {
                    Image(systemName: "speaker.wave.2.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .indigo))
                .help("朗读单词")
                Button {
                    withAnimation(.spring(response: 0.54, dampingFraction: 0.76)) {
                        isBackExpanded = false
                        isFlipped = false
                    }
                } label: {
                    Label("翻回正面", systemImage: "arrow.uturn.backward")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .secondary))
            }
            .padding(.horizontal, 26)
            .padding(.top, 22)
            .padding(.bottom, 12)

            Divider().padding(.horizontal, 26)

            ExpandableDetailScroll(isExpanded: $isBackExpanded, tint: .indigo) {
                VStack(alignment: .leading, spacing: 15) {
                    Text(word.meaning)
                        .font(.system(size: 30, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.indigo)
                        .frame(maxWidth: .infinity, alignment: .center)
                        .padding(.top, 4)

                    if !word.example.isEmpty {
                        exampleBox(title: "核心例句 1", en: word.example, zh: word.exampleZh)
                    }

                    if let ex2 = word.example2, !ex2.isEmpty {
                        exampleBox(title: "拓展例句 2", en: ex2, zh: word.example2Zh ?? "")
                    }

                    if !word.collocation.isEmpty {
                        HStack(spacing: 10) {
                            Text("搭配")
                                .font(.system(size: 13.5, weight: .bold))
                                .foregroundStyle(Color.blue)
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3)
                                .background(Color.blue.opacity(0.14), in: Capsule())
                            Text(word.collocation)
                                .font(.system(size: 17, weight: .semibold))
                                .foregroundStyle(Color.primary)
                                .speakable(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "), vm: vm)
                            Spacer()
                            Button {
                                vm.speak(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "))
                            } label: {
                                Label("朗读", systemImage: "speaker.wave.2")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                        }
                        .padding(13)
                        .background(Color.blue.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }

                    if !syns.isEmpty || !ants.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            if !syns.isEmpty {
                                HStack(spacing: 8) {
                                    Text("近义").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.secondary)
                                    ForEach(syns.prefix(5), id: \.self) { s in
                                        Button(s) { vm.speak(s) }
                                            .buttonStyle(TactilePillButtonStyle(tint: .green))
                                    }
                                }
                            }
                            if !ants.isEmpty {
                                HStack(spacing: 8) {
                                    Text("反义").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.secondary)
                                    ForEach(ants.prefix(5), id: \.self) { a in
                                        Button(a) { vm.speak(a) }
                                            .buttonStyle(TactilePillButtonStyle(tint: .orange))
                                    }
                                }
                            }
                        }
                    }

                    if !word.confusableTip.isEmpty {
                        HStack(alignment: .top, spacing: 10) {
                            Image(systemName: "lightbulb.fill")
                                .font(.system(size: 16))
                                .foregroundStyle(Color.orange)
                                .padding(.top, 2)
                            VStack(alignment: .leading, spacing: 4) {
                                Text("易混辨析与记忆提示")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(Color.orange)
                                Text(word.confusableTip)
                                    .font(.system(size: 16))
                                    .foregroundStyle(Color.primary)
                            }
                        }
                        .padding(13)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color.orange.opacity(0.09), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }

                    if let extraThemes = word.themes, !extraThemes.isEmpty {
                        Text("关联主题：\(extraThemes.joined(separator: " · "))")
                            .font(.system(size: 15))
                            .foregroundStyle(.secondary)
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text("艾宾浩斯记忆状态")
                                .font(.system(size: 14.5, weight: .bold))
                                .foregroundStyle(Color.indigo)
                            Spacer()
                            Text("下次巩固：\(nextRight.label)")
                                .font(.system(size: 14.5, weight: .semibold))
                                .foregroundStyle(Color.green)
                        }
                        ProgressView(value: Double(record?.mastery ?? 0), total: 5.0)
                            .tint(Color.indigo)
                        HStack {
                            Text("阶段：\(status.label)  ·  掌握度 \(record?.mastery ?? 0)/5  ·  正确率 \(acc)%")
                                .font(.system(size: 14.5).monospacedDigit())
                                .foregroundStyle(.secondary)
                            Spacer()
                            Text("答对 \(record?.correctCount ?? 0) / 答错 \(record?.wrongCount ?? 0)")
                                .font(.system(size: 14.5).monospacedDigit())
                                .foregroundStyle(.secondary)
                        }
                    }
                    .padding(13)
                    .background(Color.indigo.opacity(0.07), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .padding(.horizontal, 26)
                .padding(.vertical, 14)
            }
        }
    }

    private func exampleBox(title: String, en: String, zh: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            VStack(alignment: .leading, spacing: 5) {
                Text(title)
                    .font(.system(size: 13.5, weight: .bold))
                    .foregroundStyle(.secondary)
                Text(en)
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundStyle(.primary)
                    .speakable(en, vm: vm)
                if !zh.isEmpty {
                    Text(zh)
                        .font(.system(size: 16))
                        .foregroundStyle(.secondary)
                }
            }
            Spacer()
            HStack(spacing: 8) {
                Button { vm.speak(en, slowOverride: false) } label: {
                    Image(systemName: "speaker.wave.2.fill")
                        .font(.system(size: 16))
                        .foregroundStyle(Color.accentColor)
                }
                .buttonStyle(.plain)
                .help("朗读例句")
                .handCursor()
                Button { vm.speak(en, slowOverride: true) } label: {
                    Image(systemName: "tortoise.fill")
                        .font(.system(size: 16))
                        .foregroundStyle(Color.secondary)
                }
                .buttonStyle(.plain)
                .help("慢速朗读例句")
                .handCursor()
            }
            .padding(.top, 18)
        }
        .padding(13)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.primary.opacity(0.045), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func pillTag(_ text: String, tint: Color) -> some View {
        Text(text)
            .font(.system(size: 14, weight: .semibold, design: .rounded))
            .padding(.horizontal, 11)
            .padding(.vertical, 4)
            .background(tint.opacity(0.13), in: Capsule())
            .foregroundStyle(tint)
    }

    private func shortcutHint(key: String, label: String) -> some View {
        HStack(spacing: 6) {
            Text(key)
                .font(.system(size: 13.5, weight: .semibold, design: .monospaced))
                .padding(.horizontal, 7)
                .padding(.vertical, 2.5)
                .background(Color.primary.opacity(0.07), in: RoundedRectangle(cornerRadius: 5))
                .foregroundStyle(.secondary)
            Text(label)
                .font(.system(size: 14))
                .foregroundStyle(.secondary)
        }
    }

    private func goPrevCard(in total: Int) {
        guard total > 0 else { return }
        cardSlideDirection = -1
        withAnimation(.spring(response: 0.36, dampingFraction: 0.82)) {
            isFlipped = false
            isBackExpanded = false
            cardIndex = (cardIndex - 1 + total) % total
        }
    }

    private func goNextCard(in total: Int) {
        guard total > 0 else { return }
        cardSlideDirection = 1
        withAnimation(.spring(response: 0.36, dampingFraction: 0.82)) {
            isFlipped = false
            isBackExpanded = false
            cardIndex = (cardIndex + 1) % total
        }
    }

    private func rateFlashcard(word: VocabItem, rating: SRSRating, total: Int) {
        switch rating {
        case .again:
            sessionMasteredStreak = 0
            vm.sfx.play(.tap)
            showCelebration("没关系，2 分钟后再帮你巩固", tint: .orange)
        case .good:
            sessionMasteredStreak += 1
            vm.sfx.play(.correct)
            let msg = sessionMasteredStreak >= 3
                ? "连胜 \(sessionMasteredStreak) 词！太棒了 +6 XP"
                : "记牢啦！继续保持 +6 XP"
            showCelebration(msg, tint: .blue)
        case .easy:
            sessionMasteredStreak += 1
            vm.sfx.play(.fanfare)
            showCelebration("秒杀！已跳过入门期 7 天后再见 +8 XP", tint: .green)
        }
        Task {
            await vm.rateItem(id: word.id, type: "vocab", rating: rating)
            advanceCard(in: total)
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
                        .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
                        .foregroundStyle(.secondary)

                    VStack(spacing: 12) {
                        if isListening {
                            Button { vm.speak(target.word) } label: {
                                Label("播放英文发音", systemImage: "speaker.wave.3.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                        } else {
                            Text(target.emoji).font(.system(size: 62))
                            Text(target.meaning).font(.system(size: 26, weight: .bold, design: .rounded))
                            Text(target.pos).font(.system(size: 15.5)).foregroundStyle(.secondary)
                        }
                    }
                    .padding(28)
                    .frame(maxWidth: 540)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 14) {
                        ForEach(options) { opt in
                            let isPicked = pickedOption == opt.id
                            let isRight = opt.id == target.id
                            let optTint: Color = pickedOption == nil ? .accentColor : (isRight ? .green : (isPicked ? .red : .secondary))
                            Button {
                                guard pickedOption == nil else { return }
                                pickedOption = opt.id
                                Task { await vm.rateItem(id: target.id, type: "vocab", isCorrect: isRight) }
                            } label: {
                                Text(isListening ? "\(opt.emoji) \(opt.meaning)" : "\(opt.word)")
                                    .font(.system(size: 18, weight: .semibold, design: .rounded))
                                    .frame(maxWidth: .infinity, minHeight: 56)
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: optTint, prominent: pickedOption != nil && (isRight || isPicked)))
                        }
                    }
                    .frame(maxWidth: 540)

                    if let picked = pickedOption {
                        Text(picked == target.id ? "✓ 答对了！\(target.word) — \(target.meaning)" : "正确答案：\(target.word) — \(target.meaning)")
                            .font(.system(size: 18, weight: .bold, design: .rounded))
                            .foregroundStyle(picked == target.id ? Color.green : Color.orange)
                        Button("下一题") {
                            pickedOption = nil
                            cardIndex += 1
                            if isListening {
                                vm.speak(list[cardIndex % list.count].word)
                            }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                    }
                }
                .padding(28)
                .frame(maxWidth: .infinity)
            }
        }
        .background(StudioBackdrop(tint: .blue))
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
                        .font(.system(size: 16.5))
                        .foregroundStyle(.secondary)
                    Button { vm.speak(target.word, slowOverride: true) } label: {
                        Label("听读提示", systemImage: "speaker.wave.2.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .blue))

                    TextField("输入英文单词…", text: $spellInput)
                        .textFieldStyle(.roundedBorder)
                        .font(.system(size: 21))
                        .frame(maxWidth: 340)
                        .onSubmit { checkSpell(target) }

                    HStack(spacing: 12) {
                        Button("检查拼写") { checkSpell(target) }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                        Button("跳过 / 下一词") {
                            spellInput = ""
                            spellResult = nil
                            cardIndex += 1
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                    }

                    if let ok = spellResult {
                        Text(ok ? "✓ 拼写完全正确：\(target.word)" : "正确拼写是：\(target.word)")
                            .font(.system(size: 18, weight: .bold, design: .rounded))
                            .foregroundStyle(ok ? Color.green : Color.orange)
                    }
                }
                .padding(32)
                .frame(maxWidth: 540)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                .padding(24)
                .frame(maxWidth: .infinity)
            }
        }
        .background(StudioBackdrop(tint: .indigo))
    }

    private func checkSpell(_ target: VocabItem) {
        let ok = spellInput.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == target.word.lowercased()
        spellResult = ok
        Task { await vm.rateItem(id: target.id, type: "vocab", isCorrect: ok) }
    }

    private func advanceCard(in total: Int) {
        cardSlideDirection = 1
        withAnimation(.spring(response: 0.36, dampingFraction: 0.82)) {
            isFlipped = false
            isBackExpanded = false
            cardIndex = (cardIndex + 1) % max(1, total)
        }
    }
}
