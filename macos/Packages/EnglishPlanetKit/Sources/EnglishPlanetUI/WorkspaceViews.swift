import DomainCore
import SwiftUI

public struct HomeOverviewView: View {
    @Bindable var vm: AppViewModel

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("你好，\(vm.profile.nickname)")
                            .font(.largeTitle.bold())
                        Text("零基础英语口语星球 macOS 原生客户端 · 本地离线题库已就绪")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button {
                        vm.showImportSheet = true
                    } label: {
                        Label("导入单词 / 短语", systemImage: "plus.circle.fill")
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: 14)], spacing: 14) {
                    StatCardView(title: "高频词汇库", value: "\(vm.allVocabWords.count)", subtitle: "含自定义 \(vm.profile.customVocabWords.count) 词", systemImage: "books.vertical.fill", tint: .blue)
                    StatCardView(title: "日常口语库", value: "\(vm.allPhrases.count)", subtitle: "含自定义 \(vm.profile.customPhrases.count) 句", systemImage: "bubble.left.and.bubble.right.fill", tint: .orange)
                    StatCardView(title: "待复习队列", value: "\(vm.dueReviewItems.count)", subtitle: "艾宾浩斯智能调度", systemImage: "arrow.clockwise.heart.fill", tint: .green)
                    StatCardView(title: "累计经验值", value: "\(vm.profile.xp) XP", subtitle: "连续学习 \(vm.profile.streakDays) 天", systemImage: "flame.fill", tint: .purple)
                }

                GroupBox("每日励志金句（支持联网 AI 生成与本地降级）") {
                    VStack(alignment: .leading, spacing: 10) {
                        if let quote = vm.dailyQuote {
                            Text(quote.quoteEn)
                                .font(.title3.weight(.semibold))
                                .accessibilityIdentifier("en-US")
                            Text(quote.quoteZh)
                                .font(.body)
                                .foregroundStyle(.secondary)
                            HStack {
                                Text("— \(quote.author)")
                                    .font(.caption)
                                    .foregroundStyle(.tertiary)
                                Spacer()
                                Button {
                                    vm.speak(quote.quoteEn)
                                } label: {
                                    Label("朗读金句", systemImage: "speaker.wave.2.fill")
                                }
                            }
                        } else {
                            Text("Small steps every day build real speaking confidence.")
                                .font(.title3.weight(.semibold))
                                .accessibilityIdentifier("en-US")
                            Text("每天迈出一小步，就能逐渐建立真正的开口自信。")
                                .font(.body)
                                .foregroundStyle(.secondary)
                        }
                        HStack {
                            Button {
                                Task { await vm.refreshDailyQuote() }
                            } label: {
                                Label(vm.isFetchingAPI ? "生成中..." : "联网获取今日 AI 金句", systemImage: "sparkles")
                            }
                            .disabled(vm.isFetchingAPI || !vm.profile.aiDailyQuoteEnabled)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }
            .padding(24)
        }
    }
}

private struct StatCardView: View {
    let title: String
    let value: String
    let subtitle: String
    let systemImage: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: systemImage)
                    .foregroundStyle(tint)
                Text(title)
                    .font(.headline)
            }
            Text(value)
                .font(.title.bold().monospacedDigit())
            Text(subtitle)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(.background.secondary, in: RoundedRectangle(cornerRadius: 14))
    }
}

public struct VocabBrowserView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedTheme: String = "全部"

    private var themes: [String] {
        let base = Array(Set(vm.allVocabWords.map(\.theme))).sorted()
        return ["全部", "已导入"] + base
    }

    private var filtered: [VocabItem] {
        vm.allVocabWords.filter { item in
            if selectedTheme == "已导入" { return item.isCustomImported == true }
            if selectedTheme != "全部" { return item.theme == selectedTheme }
            return true
        }
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack {
                Picker("主题筛选", selection: $selectedTheme) {
                    ForEach(themes, id: \.self) { t in
                        Text(t).tag(t)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: 240)

                Spacer()
                Text("共 \(filtered.count) 词")
                    .font(.callout.monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(.bar)

            List(filtered, selection: $vm.selectedVocab) { word in
                HStack(spacing: 12) {
                    Text(word.emoji)
                        .font(.title2)
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 8) {
                            Text(word.word)
                                .font(.headline)
                                .accessibilityLanguage("en-US")
                            Text(word.ipa)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            if word.isCustomImported == true {
                                Text("已导入")
                                    .font(.caption2.bold())
                                    .padding(.horizontal, 6)
                                    .padding(.vertical, 1)
                                    .background(.green.opacity(0.16), in: Capsule())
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
    }
}

public struct PhrasesBrowserView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedCategory: String = "全部"

    private var categories: [String] {
        let base = Array(Set(vm.allPhrases.map(\.category))).sorted()
        return ["全部", "已导入"] + base
    }

    private var filtered: [PhraseItem] {
        vm.allPhrases.filter { item in
            if selectedCategory == "已导入" { return item.isCustomImported == true }
            if selectedCategory != "全部" { return item.category == selectedCategory }
            return true
        }
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack {
                Picker("场景分类", selection: $selectedCategory) {
                    ForEach(categories, id: \.self) { c in
                        Text(c).tag(c)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: 240)
                Spacer()
                Text("共 \(filtered.count) 句")
                    .font(.callout.monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(.bar)

            List(filtered, selection: $vm.selectedPhrase) { item in
                HStack(alignment: .top, spacing: 12) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.en)
                            .font(.headline)
                            .accessibilityIdentifier("en-US")
                        Text(item.zh)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Text("\(item.category) · \(item.scene)")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                    }
                    Spacer()
                    Button {
                        vm.speak(item.en)
                    } label: {
                        Image(systemName: "speaker.wave.2")
                    }
                    .buttonStyle(.borderless)
                }
                .tag(Optional(item))
                .padding(.vertical, 4)
            }
        }
    }
}

public struct ReviewSessionView: View {
    @Bindable var vm: AppViewModel
    @State private var index: Int = 0
    @State private var showAnswer: Bool = false

    public var body: some View {
        let queue = vm.dueReviewItems
        VStack(spacing: 24) {
            if queue.isEmpty {
                ContentUnavailableView("今日复习已清零", systemImage: "checkmark.seal.fill", description: Text("所有记忆曲线词条均处于巩固期内。"))
            } else {
                let current = queue[index % queue.count]
                Text("科学复习进度：\(min(index + 1, queue.count)) / \(queue.count)")
                    .font(.callout.monospacedDigit())
                    .foregroundStyle(.secondary)

                VStack(spacing: 16) {
                    Text(current.title)
                        .font(.largeTitle.bold())
                        .multilineTextAlignment(.center)
                        .accessibilityIdentifier("en-US")

                    Button {
                        vm.speak(current.title)
                    } label: {
                        Label("朗读发音 (Space)", systemImage: "speaker.wave.2.fill")
                    }

                    if showAnswer {
                        Text(current.subtitle)
                            .font(.title2)
                            .foregroundStyle(.blue)
                            .transition(.opacity)
                    } else {
                        Button("显示中文释义") {
                            showAnswer = true
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
                .padding(32)
                .frame(maxWidth: 560)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                HStack(spacing: 16) {
                    Button("需要重学") {
                        Task {
                            await vm.rateItem(id: current.id, type: current.type, isCorrect: false)
                            showAnswer = false
                            index += 1
                        }
                    }
                    .keyboardShortcut("1", modifiers: [])
                    .buttonStyle(.bordered)

                    Button("记得牢 (巩固)") {
                        Task {
                            await vm.rateItem(id: current.id, type: current.type, isCorrect: true)
                            showAnswer = false
                            index += 1
                        }
                    }
                    .keyboardShortcut("2", modifiers: [])
                    .buttonStyle(.borderedProminent)
                }
            }
        }
        .padding(32)
    }
}

public struct SpeechesReaderView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedSpeechID: String = ""

    public var body: some View {
        let speeches = vm.bundle?.speeches ?? []
        let active = speeches.first { $0.id == selectedSpeechID } ?? speeches.first

        HStack(spacing: 0) {
            List(speeches, selection: $selectedSpeechID) { item in
                VStack(alignment: .leading, spacing: 2) {
                    Text(item.titleZh).font(.headline)
                    Text("\(item.speaker) · \(item.yearAndPlace)")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                .tag(item.id)
            }
            .frame(width: 260)

            Divider()

            if let speech = active {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(speech.titleEn)
                                    .font(.title2.bold())
                                    .accessibilityLanguage("en-US")
                                Text("\(speech.speakerZh) · \(speech.yearAndPlace)")
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            Button {
                                Task { await vm.loadFullSpeech(speechId: speech.id) }
                            } label: {
                                Label(
                                    vm.cachedFullSpeeches[speech.id] != nil ? "已加载全文" : "获取完整全文 (AI)",
                                    systemImage: "doc.text.magnifyingglass"
                                )
                            }
                            .buttonStyle(.borderedProminent)
                            .disabled(vm.isFetchingAPI)
                        }

                        let paragraphs = vm.cachedFullSpeeches[speech.id] ?? speech.passages
                        ForEach(paragraphs) { p in
                            GroupBox(p.sectionLabel) {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text(p.en)
                                        .font(.body)
                                        .accessibilityLanguage("en-US")
                                    Text(p.zh)
                                        .font(.callout)
                                        .foregroundStyle(.secondary)
                                    Button {
                                        vm.speak(p.en)
                                    } label: {
                                        Label("朗读本段", systemImage: "play.fill")
                                            .font(.caption)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }
                    }
                    .padding(24)
                }
            } else {
                ContentUnavailableView("暂无演讲数据", systemImage: "quote.opening")
            }
        }
    }
}

public struct SearchWorkspaceView: View {
    @Bindable var vm: AppViewModel

    public var body: some View {
        let q = vm.searchQuery.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let matchedVocab = q.isEmpty
            ? Array(vm.allVocabWords.prefix(40))
            : vm.allVocabWords.filter {
                $0.word.lowercased().contains(q) || $0.meaning.contains(q) || $0.theme.contains(q)
            }
        let matchedPhrases = q.isEmpty
            ? Array(vm.allPhrases.prefix(25))
            : vm.allPhrases.filter {
                $0.en.lowercased().contains(q) || $0.zh.contains(q) || $0.category.contains(q)
            }

        List {
            Section("单词匹配 (\(matchedVocab.count))") {
                ForEach(matchedVocab.prefix(80)) { w in
                    Button {
                        vm.selectedVocab = w
                        vm.speak(w.word)
                    } label: {
                        HStack {
                            Text("\(w.emoji) \(w.word)")
                                .font(.headline)
                            Text(w.meaning)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Text(w.theme)
                                .font(.caption)
                                .foregroundStyle(.tertiary)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }

            Section("短语匹配 (\(matchedPhrases.count))") {
                ForEach(matchedPhrases.prefix(80)) { p in
                    Button {
                        vm.selectedPhrase = p
                        vm.speak(p.en)
                    } label: {
                        VStack(alignment: .leading) {
                            Text(p.en).font(.headline)
                            Text(p.zh).font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

public struct ProgressWorkspaceView: View {
    @Bindable var vm: AppViewModel

    public var body: some View {
        Form {
            Section("学习概览") {
                LabeledContent("学习者昵称", value: vm.profile.nickname)
                LabeledContent("累计 XP", value: "\(vm.profile.xp)")
                LabeledContent("词库总词汇", value: "\(vm.allVocabWords.count)（自定义 \(vm.profile.customVocabWords.count)）")
                LabeledContent("口语总表达", value: "\(vm.allPhrases.count)（自定义 \(vm.profile.customPhrases.count)）")
                LabeledContent("已记录 SRS 记忆曲线", value: "\(vm.profile.srsRecords.count) 条")
            }

            Section("词条导入与管理") {
                Button("打开词条导入中心（CSV / TSV / JSON / 粘贴）") {
                    vm.showImportSheet = true
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .formStyle(.grouped)
        .padding()
    }
}

public struct DetailInspectorView: View {
    @Bindable var vm: AppViewModel

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                if let word = vm.selectedVocab, vm.selectedSection == .vocab || vm.selectedSection == .search {
                    HStack {
                        Text("\(word.emoji) \(word.word)")
                            .font(.title2.bold())
                            .accessibilityIdentifier("en-US")
                        Spacer()
                        Button {
                            Task { await vm.toggleBookmarkVocab(word.id) }
                        } label: {
                            Image(systemName: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star")
                                .foregroundStyle(.orange)
                        }
                        .buttonStyle(.borderless)
                    }
                    Text("\(word.ipa) · \(word.pos)")
                        .font(.callout)
                        .foregroundStyle(.secondary)
                    Text(word.meaning)
                        .font(.title3.weight(.medium))

                    HStack {
                        Button("标准朗读") { vm.speak(word.word, slowOverride: false) }
                        Button("慢速朗读") { vm.speak(word.word, slowOverride: true) }
                    }

                    if !word.example.isEmpty {
                        GroupBox("例句与搭配") {
                            VStack(alignment: .leading, spacing: 6) {
                                Text(word.example).accessibilityLanguage("en-US")
                                Text(word.exampleZh).font(.callout).foregroundStyle(.secondary)
                                if !word.collocation.isEmpty {
                                    Text("常见搭配：\(word.collocation)").font(.caption).foregroundStyle(.blue)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                    }

                    if !word.confusableTip.isEmpty {
                        GroupBox("记忆提示") {
                            Text(word.confusableTip).font(.callout)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                    }
                } else if let phrase = vm.selectedPhrase {
                    Text(phrase.en)
                        .font(.title3.bold())
                        .accessibilityLanguage("en-US")
                    Text(phrase.zh)
                        .font(.headline)
                        .foregroundStyle(.secondary)
                    Button("朗读整句") { vm.speak(phrase.en) }
                    GroupBox("情景小对话") {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("A: \(phrase.dialogue.speakerA)")
                            Text(phrase.dialogue.speakerAZh).font(.caption).foregroundStyle(.secondary)
                            Divider()
                            Text("B: \(phrase.dialogue.speakerB)")
                            Text(phrase.dialogue.speakerBZh).font(.caption).foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                } else {
                    ContentUnavailableView("选择一个词条", systemImage: "sidebar.right", description: Text("在列表中选中单词或短语后，此处将固定展示音标、例句与记忆曲线。"))
                }
            }
            .padding(16)
        }
    }
}

public struct CurriculumPreviewPlaceholderView: View {
    @Bindable var vm: AppViewModel
    let section: NavSection

    public var body: some View {
        let countSummary: String = switch section {
        case .alphabet: "已内置 \(vm.bundle?.alphabet.count ?? 26) 个字母与描红路径，将在第 2 阶段上线 AppKit 描红画布。"
        case .phonics: "已内置 \(vm.bundle?.phonics.count ?? 15) 组自然拼读规则，将在第 2 阶段上线交互拼词。"
        case .grammar: "已内置 \(vm.bundle?.grammar.count ?? 36) 个图解语法模块，将在第 2 阶段上线积木造句。"
        default: "对应数据集已完整打包离线就绪，将在后续阶段按模块迁移上线。"
        }
        ContentUnavailableView(
            section.title,
            systemImage: section.systemImage,
            description: Text(countSummary)
        )
    }
}
