import AppKit
import DomainCore
import SwiftUI
import UniformTypeIdentifiers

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
    @State private var showAnswer: Bool = false

    public var body: some View {
        let queue = vm.dueReviewItems
        ScrollView {
            VStack(spacing: 24) {
                if queue.isEmpty {
                    ContentUnavailableView(
                        "今日复习已清零",
                        systemImage: "checkmark.seal.fill",
                        description: Text("所有记忆曲线词条均处于巩固期内。")
                    )
                    .padding(.top, 48)
                } else if vm.currentReviewIndex >= queue.count {
                    VStack(spacing: 16) {
                        Image(systemName: "checkmark.seal.fill")
                            .font(.system(size: 48))
                            .foregroundStyle(.green)
                        Text("本轮复习已完成！")
                            .font(.title.bold())
                        Text("你已完成本轮 \(queue.count) 个记忆曲线词条的巩固。")
                            .font(.body)
                            .foregroundStyle(.secondary)
                        Button("刷新下一轮复习队列") {
                            showAnswer = false
                            vm.refreshDueReviewItems(resetIndex: true)
                        }
                        .buttonStyle(.borderedProminent)
                    }
                    .padding(36)
                    .frame(maxWidth: 520)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))
                    .padding(.top, 36)
                } else {
                    let current = queue[vm.currentReviewIndex]
                    HStack {
                        Text("科学复习进度：\(vm.currentReviewIndex + 1) / \(queue.count)")
                            .font(.callout.monospacedDigit())
                            .foregroundStyle(.secondary)
                        Spacer()
                        Button("刷新队列") {
                            showAnswer = false
                            vm.refreshDueReviewItems(resetIndex: true)
                        }
                        .buttonStyle(.bordered)
                        .controlSize(.small)
                    }
                    .frame(maxWidth: 560)

                    ProgressView(value: Double(vm.currentReviewIndex), total: Double(max(1, queue.count)))
                        .frame(maxWidth: 560)

                    VStack(spacing: 16) {
                        Text(current.type == "phrase" ? "短语表达" : "核心单词")
                            .font(.caption.bold())
                            .foregroundStyle(.secondary)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 3)
                            .background(.quaternary, in: Capsule())

                        Text(current.title)
                            .font(.largeTitle.bold())
                            .multilineTextAlignment(.center)

                        if !current.ipa.isEmpty {
                            Text(current.ipa)
                                .font(.callout)
                                .foregroundStyle(.secondary)
                        }

                        Button {
                            vm.speak(current.title)
                        } label: {
                            Label("朗读发音 (Space)", systemImage: "speaker.wave.2.fill")
                        }
                        .keyboardShortcut(.space, modifiers: [])

                        Divider()
                            .padding(.horizontal, 12)

                        VStack(spacing: 8) {
                            if showAnswer {
                                Text(current.subtitle)
                                    .font(.title2.weight(.semibold))
                                    .foregroundStyle(.blue)
                                    .multilineTextAlignment(.center)
                                if !current.contextHint.isEmpty {
                                    Text(current.contextHint)
                                        .font(.callout)
                                        .foregroundStyle(.secondary)
                                        .multilineTextAlignment(.center)
                                }
                            } else {
                                Button("显示中文释义与提示") {
                                    showAnswer = true
                                }
                                .buttonStyle(.borderedProminent)
                            }
                        }
                        .frame(minHeight: 74, alignment: .center)
                    }
                    .padding(32)
                    .frame(maxWidth: 560)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                    HStack(spacing: 16) {
                        Button("1 · 需要重学") {
                            let target = current
                            showAnswer = false
                            vm.currentReviewIndex += 1
                            Task {
                                await vm.rateItem(id: target.id, type: target.type, isCorrect: false)
                            }
                        }
                        .keyboardShortcut("1", modifiers: [])
                        .buttonStyle(.bordered)
                        .controlSize(.large)

                        Button("2 · 记得牢 (巩固)") {
                            let target = current
                            showAnswer = false
                            vm.currentReviewIndex += 1
                            Task {
                                await vm.rateItem(id: target.id, type: target.type, isCorrect: true)
                            }
                        }
                        .keyboardShortcut("2", modifiers: [])
                        .buttonStyle(.borderedProminent)
                        .controlSize(.large)
                    }
                }
            }
            .padding(32)
            .frame(maxWidth: .infinity)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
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
    @Environment(\.openWindow) private var openWindow
    @State private var importMode: BackupImportMode = .merge
    @State private var backupMessage: String?

    public var body: some View {
        Form {
            Section("学习概览") {
                LabeledContent("学习者昵称", value: vm.profile.nickname)
                LabeledContent("累计 XP", value: "\(vm.profile.xp)")
                LabeledContent("词库总词汇", value: "\(vm.allVocabWords.count)（自定义 \(vm.profile.customVocabWords.count)）")
                LabeledContent("口语总表达", value: "\(vm.allPhrases.count)（自定义 \(vm.profile.customPhrases.count)）")
                LabeledContent("已记录 SRS 记忆曲线", value: "\(vm.profile.srsRecords.count) 条")
            }

            Section("主线关卡进度（Phase 2）") {
                LabeledContent("26 个字母描红掌握", value: "\(vm.profile.masteredAlphabets.count) / \(vm.bundle?.alphabet.count ?? 26)")
                LabeledContent("自然拼读规则掌握", value: "\(vm.profile.masteredPhonics.count) / \(vm.bundle?.phonics.count ?? 15)")
                LabeledContent("图解语法模块掌握", value: "\(vm.profile.masteredGrammar.count) / \(vm.bundle?.grammar.count ?? 36)")
                LabeledContent("词汇主题包通关", value: "\(vm.profile.completedPacks.count) / 12")
            }

            Section("听说实战与趣味闯关（Phase 3）") {
                LabeledContent("情景对话通关", value: "\(vm.profile.completedScenarios.count) / \(vm.bundle?.scenarios.count ?? 34)")
                LabeledContent("自然口语解码掌握", value: "\(vm.profile.masteredNaturalSpeech.count) / \(vm.bundle?.naturalSpeech.count ?? 48)")
                LabeledContent("俚语与避坑掌握", value: "\(vm.profile.masteredSlang.count) / \(vm.bundle?.slang.count ?? 56)")
                LabeledContent("已挑战小游戏", value: "\(vm.profile.gameBestScores.count) / 11")
            }

            Section("网页版 ↔ macOS 双向 JSON 备份（Phase 4）") {
                Picker("导入策略", selection: $importMode) {
                    ForEach(BackupImportMode.allCases, id: \.self) { m in
                        Text(m.label).tag(m)
                    }
                }
                HStack(spacing: 12) {
                    Button("导出网页版兼容备份 (.json)") {
                        exportBackup()
                    }
                    .buttonStyle(.borderedProminent)
                    .accessibilityHint("将本地全部进度、复习记录、自定义词条与游戏高分导出为兼容网页版的 JSON 备份文件")

                    Button("导入备份文件 (.json)") {
                        importBackup()
                    }
                    .buttonStyle(.bordered)
                    .accessibilityHint("导入网页版或 macOS 版导出的 JSON 备份文件")
                }
                if let msg = backupMessage {
                    Text(msg)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                }
            }

            Section("快捷工具与词条管理") {
                HStack(spacing: 12) {
                    Button("打开迷你置顶背词卡 (⌘⇧M)") {
                        openWindow(id: "mini-flashcard")
                    }
                    .buttonStyle(.bordered)

                    Button("打开词条导入中心（CSV / TSV / JSON）") {
                        vm.showImportSheet = true
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
        .formStyle(.grouped)
        .padding()
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func exportBackup() {
        do {
            let data = try vm.exportBackupJSON()
            let panel = NSSavePanel()
            panel.allowedContentTypes = [.json]
            let formatter = DateFormatter()
            formatter.dateFormat = "yyyyMMdd-HHmm"
            panel.nameFieldStringValue = "english-planet-backup-\(formatter.string(from: .now)).json"
            panel.prompt = "导出备份"
            if panel.runModal() == .OK, let url = panel.url {
                try data.write(to: url, options: .atomic)
                backupMessage = "已成功导出到：\(url.lastPathComponent)"
            }
        } catch {
            backupMessage = "导出失败：\(error.localizedDescription)"
        }
    }

    private func importBackup() {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.allowsMultipleSelection = false
        panel.canChooseDirectories = false
        panel.prompt = "选择备份"
        if panel.runModal() == .OK, let url = panel.url {
            let accessing = url.startAccessingSecurityScopedResource()
            defer {
                if accessing { url.stopAccessingSecurityScopedResource() }
            }
            do {
                let data = try Data(contentsOf: url)
                Task {
                    await vm.importBackupJSON(data: data, mode: importMode)
                    backupMessage = "已完成备份导入（\(url.lastPathComponent)）"
                }
            } catch {
                backupMessage = "读取备份文件失败：\(error.localizedDescription)"
            }
        }
    }
}

public struct DetailInspectorView: View {
    @Bindable var vm: AppViewModel

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                if vm.selectedSection == .review {
                    reviewInspectorContent
                } else if let word = vm.selectedVocab, vm.selectedSection == .vocab || vm.selectedSection == .search {
                    HStack {
                        Text("\(word.emoji) \(word.word)")
                            .font(.title2.bold())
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
                                Text(word.example)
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
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    @ViewBuilder
    private var reviewInspectorContent: some View {
        let queue = vm.dueReviewItems
        if !queue.isEmpty && vm.currentReviewIndex < queue.count {
            let entry = queue[vm.currentReviewIndex]
            let record = vm.profile.srsRecords[entry.id]
            let status = SRSEngine.status(for: record)
            let acc = SRSEngine.accuracyPercent(for: record)
            let nextRight = SRSEngine.previewNextInterval(record: record, isCorrect: true)
            let nextWrong = SRSEngine.previewNextInterval(record: record, isCorrect: false)

            VStack(alignment: .leading, spacing: 12) {
                Text("当前复习卡片")
                    .font(.caption.bold())
                    .foregroundStyle(.secondary)
                Text(entry.title)
                    .font(.title2.bold())
                if !entry.ipa.isEmpty {
                    Text(entry.ipa)
                        .font(.callout)
                        .foregroundStyle(.secondary)
                }

                GroupBox("艾宾浩斯记忆状态") {
                    VStack(alignment: .leading, spacing: 8) {
                        LabeledContent("当前阶段", value: status.label)
                        LabeledContent("掌握度", value: "\(record?.mastery ?? 0) / 5")
                        ProgressView(value: Double(record?.mastery ?? 0), total: 5.0)
                        LabeledContent("正确率", value: "\(acc)%")
                        LabeledContent("答对 / 答错", value: "\(record?.correctCount ?? 0) / \(record?.wrongCount ?? 0)")
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }

                GroupBox("下次复习间隔预览") {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("按 1（重学）：\(nextWrong.label)")
                            .font(.callout)
                            .foregroundStyle(.orange)
                        Text("按 2（记得牢）：\(nextRight.label)")
                            .font(.callout)
                            .foregroundStyle(.green)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }

                if !entry.contextHint.isEmpty {
                    GroupBox("语境提示") {
                        Text(entry.contextHint)
                            .font(.callout)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
            }
        } else {
            ContentUnavailableView(
                "复习队列已就绪",
                systemImage: "arrow.clockwise.heart.fill",
                description: Text("在左侧开始复习后，这里将实时显示艾宾浩斯记忆状态与下次复习间隔预测。")
            )
        }
    }
}

public struct CurriculumPreviewPlaceholderView: View {
    @Bindable var vm: AppViewModel
    let section: NavSection

    public var body: some View {
        let countSummary: String = switch section {
        case .speaking: "34 组情景对话已上线。"
        case .naturalSpeech: "48 组自然口语解码已上线。"
        case .slang: "56 组俚语与避坑已上线。"
        case .games: "11 款趣味游戏已上线。"
        default: "对应数据集已完整打包离线就绪。"
        }
        ContentUnavailableView(
            section.title,
            systemImage: section.systemImage,
            description: Text(countSummary)
        )
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
