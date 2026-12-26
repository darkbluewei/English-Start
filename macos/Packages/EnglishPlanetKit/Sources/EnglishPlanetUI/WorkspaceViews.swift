import AppKit
import DomainCore
import SwiftUI
import UniformTypeIdentifiers

public struct HomeOverviewView: View {
    @Bindable var vm: AppViewModel
    @State private var tipOffset: Int = 0

    private var pitfallPhrases: [PhraseItem] {
        let candidates = vm.allPhrases.filter {
            let err = ($0.chinglishError ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            let corr = ($0.correctExpression ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            return !err.isEmpty && !corr.isEmpty
        }
        return candidates.isEmpty ? vm.allPhrases : candidates
    }

    private var activePitfall: PhraseItem? {
        let list = pitfallPhrases
        guard !list.isEmpty else { return nil }
        let daySeed = Calendar.current.ordinality(of: .day, in: .year, for: .now) ?? 1
        let idx = (daySeed + tipOffset) % list.count
        return list[idx]
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("你好，\(vm.profile.nickname)")
                            .font(.largeTitle.bold())
                        Text("每天开口 10 分钟，比死背两小时管用得多 · 本地离线题库已就绪")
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

                GroupBox("今日 10 分钟外教通关计划（按顺序点完即可收工）") {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 210), spacing: 12)], spacing: 12) {
                        DailyPlanStepCard(
                            step: "第 1 步 · 3 分钟",
                            title: "科学复习清零",
                            subtitle: vm.dueReviewItems.isEmpty ? "今日无积压卡片，热身 8 词即可" : "先消化 \(vm.dueReviewItems.count) 条到期卡片，支持盲听与看中说英",
                            systemImage: "arrow.clockwise.heart.fill",
                            tint: .green
                        ) {
                            vm.selectedSection = .review
                        }
                        DailyPlanStepCard(
                            step: "第 2 步 · 2 分钟",
                            title: "自然口语解码",
                            subtitle: "练 1 组缩约/连读（已掌握 \(vm.profile.masteredNaturalSpeech.count)/\(vm.bundle?.naturalSpeech.count ?? 48)）",
                            systemImage: "ear.and.waveform",
                            tint: .blue
                        ) {
                            vm.selectedSection = .naturalSpeech
                        }
                        DailyPlanStepCard(
                            step: "第 3 步 · 3 分钟",
                            title: "情景对话实战",
                            subtitle: "选 1 个场景点「影子跟读」开口（已通 \(vm.profile.completedScenarios.count)/\(vm.bundle?.scenarios.count ?? 34)）",
                            systemImage: "mic.fill",
                            tint: .orange
                        ) {
                            vm.selectedSection = .speaking
                        }
                        DailyPlanStepCard(
                            step: "第 4 步 · 2 分钟",
                            title: "俚语与中式避坑",
                            subtitle: "刷 1 条老外真说法，避免生硬直译（已掌握 \(vm.profile.masteredSlang.count)/\(vm.bundle?.slang.count ?? 56)）",
                            systemImage: "exclamationmark.bubble.fill",
                            tint: .purple
                        ) {
                            vm.selectedSection = .slang
                        }
                    }
                    .padding(6)
                }

                if let tip = activePitfall {
                    GroupBox {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Label("外教提醒：中国人最爱说错的 1 句话", systemImage: "lightbulb.max.fill")
                                    .font(.headline)
                                    .foregroundStyle(.orange)
                                Spacer()
                                Button {
                                    tipOffset += 1
                                } label: {
                                    Label("换一条", systemImage: "arrow.triangle.2.circlepath")
                                }
                                .buttonStyle(.bordered)
                                .controlSize(.small)
                            }

                            if let chErr = tip.chinglishError, !chErr.isEmpty {
                                Text("× 常见误区：\(chErr)")
                                    .font(.callout)
                                    .foregroundStyle(.red)
                            }
                            let nativeLine = (tip.correctExpression ?? "").isEmpty ? tip.en : (tip.correctExpression ?? tip.en)
                            HStack(spacing: 10) {
                                Text("✓ 地道表达：\(nativeLine)")
                                    .font(.title3.weight(.semibold))
                                    .foregroundStyle(.green)
                                    .speakable(nativeLine, vm: vm)
                                Spacer()
                                Button {
                                    vm.speakShadowing(nativeLine)
                                } label: {
                                    Label("影子跟读", systemImage: "waveform")
                                }
                                .buttonStyle(.bordered)
                                .controlSize(.small)
                            }
                            Text("中文意思：\(tip.zh) · 场景：\(tip.scene)")
                                .font(.callout)
                                .foregroundStyle(.secondary)
                            if !tip.mistakeTip.isEmpty {
                                Text("外教拆解：\(tip.mistakeTip)")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                    }
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: 14)], spacing: 14) {
                    StatCardView(title: "高频词汇库", value: "\(vm.allVocabWords.count)", subtitle: "点击进入 · 含自定义 \(vm.profile.customVocabWords.count) 词", systemImage: "books.vertical.fill", tint: .blue) {
                        vm.selectedSection = .vocab
                    }
                    StatCardView(title: "日常口语库", value: "\(vm.allPhrases.count)", subtitle: "点击进入 · 含自定义 \(vm.profile.customPhrases.count) 句", systemImage: "bubble.left.and.bubble.right.fill", tint: .orange) {
                        vm.selectedSection = .phrases
                    }
                    StatCardView(title: "待复习队列", value: "\(vm.dueReviewItems.count)", subtitle: "点击开练 · 三档艾宾浩斯", systemImage: "arrow.clockwise.heart.fill", tint: .green) {
                        vm.selectedSection = .review
                    }
                    StatCardView(title: "累计经验值", value: "\(vm.profile.xp) XP", subtitle: "点击查看 · 连续学习 \(vm.profile.streakDays) 天", systemImage: "flame.fill", tint: .purple) {
                        vm.selectedSection = .progress
                    }
                }

                GroupBox("每日励志金句（支持联网 AI 生成与本地降级）") {
                    VStack(alignment: .leading, spacing: 10) {
                        if let quote = vm.dailyQuote {
                            Text(quote.quoteEn)
                                .font(.title3.weight(.semibold))
                                .speakable(quote.quoteEn, vm: vm)
                            Text(quote.quoteZh)
                                .font(.body)
                                .foregroundStyle(.secondary)
                            HStack {
                                Text("— \(quote.author)")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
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
                                .speakable("Small steps every day build real speaking confidence.", vm: vm)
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

private struct DailyPlanStepCard: View {
    let step: String
    let title: String
    let subtitle: String
    let systemImage: String
    let tint: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Image(systemName: systemImage)
                        .foregroundStyle(tint)
                    Text(step)
                        .font(.caption.bold())
                        .foregroundStyle(tint)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Text(title)
                    .font(.headline)
                    .foregroundStyle(.primary)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
                    .multilineTextAlignment(.leading)
            }
            .frame(maxWidth: .infinity, minHeight: 88, alignment: .leading)
            .padding(12)
            .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .strokeBorder(tint.opacity(0.22), lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }
}

private struct StatCardView: View {
    let title: String
    let value: String
    let subtitle: String
    let systemImage: String
    let tint: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: systemImage)
                        .foregroundStyle(tint)
                    Text(title)
                        .font(.headline)
                        .foregroundStyle(.primary)
                    Spacer()
                    Image(systemName: "arrow.up.right")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Text(value)
                    .font(.title.bold().monospacedDigit())
                    .foregroundStyle(.primary)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(16)
            .background(.background.secondary, in: RoundedRectangle(cornerRadius: 14))
        }
        .buttonStyle(.plain)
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

            HStack(spacing: 0) {
                List(filtered, id: \.id, selection: Binding<String?>(
                    get: {
                        if let id = vm.selectedVocab?.id, filtered.contains(where: { $0.id == id }) {
                            return id
                        }
                        return filtered.first?.id
                    },
                    set: { nextID in
                        if let nextID, let found = filtered.first(where: { $0.id == nextID }) {
                            vm.selectVocab(found, openInspector: false)
                        }
                    }
                )) { word in
                    let isSelected = (vm.selectedVocab?.id ?? filtered.first?.id) == word.id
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
                            }
                            Text("\(word.pos) \(word.meaning)")
                                .font(.caption)
                                .foregroundStyle(isSelected ? Color.white.opacity(0.9) : Color.secondary)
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

                if let active = filtered.first(where: { $0.id == vm.selectedVocab?.id }) ?? filtered.first {
                    ScrollView {
                        VocabDetailCardView(vm: vm, word: active)
                            .padding(24)
                            .frame(maxWidth: 760, alignment: .leading)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    ContentUnavailableView("当前筛选暂无单词", systemImage: "books.vertical")
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            }
        }
    }
}

private enum PhraseStudyMode: String, CaseIterable {
    case list = "口语列表"
    case card = "卡片精学"
}

public struct PhrasesBrowserView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedCategory: String = "全部"
    @State private var mode: PhraseStudyMode = .list
    @State private var cardIndex: Int = 0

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

    private func syncInspectorToCurrentCard() {
        let list = filtered
        guard !list.isEmpty else { return }
        let safeIdx = ((cardIndex % list.count) + list.count) % list.count
        let item = list[safeIdx]
        if vm.selectedPhrase?.id != item.id {
            vm.selectPhrase(item, openInspector: false)
        }
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 12) {
                Picker("模式", selection: $mode) {
                    ForEach(PhraseStudyMode.allCases, id: \.self) { m in
                        Text(m.rawValue).tag(m)
                    }
                }
                .pickerStyle(.segmented)
                .frame(maxWidth: 220)

                Picker("场景分类", selection: $selectedCategory) {
                    ForEach(categories, id: \.self) { c in
                        Text(c).tag(c)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: 200)

                Spacer()
                Text("共 \(filtered.count) 句")
                    .font(.callout.monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(.bar)

            Divider()

            if mode == .list {
                phraseListView
            } else {
                phraseCardView
            }
        }
        .onChange(of: selectedCategory) { _, _ in
            cardIndex = 0
            if mode == .card { syncInspectorToCurrentCard() }
        }
        .onChange(of: mode) { _, nextMode in
            if nextMode == .card { syncInspectorToCurrentCard() }
        }
        .onChange(of: cardIndex) { _, _ in
            if mode == .card { syncInspectorToCurrentCard() }
        }
    }

    private var phraseListView: some View {
        let list = filtered
        let activePhrase = list.first(where: { $0.id == vm.selectedPhrase?.id }) ?? list.first

        return HStack(spacing: 0) {
            List(list, id: \.id, selection: Binding<String?>(
                get: { activePhrase?.id },
                set: { nextID in
                    if let nextID, let idx = list.firstIndex(where: { $0.id == nextID }) {
                        cardIndex = idx
                        vm.selectPhrase(list[idx], openInspector: false)
                    }
                }
            )) { item in
                let isSelected = activePhrase?.id == item.id
                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 6) {
                        Text(item.en)
                            .font(.headline)
                            .foregroundStyle(isSelected ? Color.white : Color.primary)
                            .lineLimit(1)
                        Spacer(minLength: 4)
                        Text(item.register)
                            .font(.caption2.bold())
                            .padding(.horizontal, 5)
                            .padding(.vertical, 1)
                            .background(
                                isSelected ? Color.white.opacity(0.24) : Color.orange.opacity(0.14),
                                in: Capsule()
                            )
                            .foregroundStyle(isSelected ? Color.white : Color.orange)
                    }
                    Text(item.zh)
                        .font(.caption)
                        .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                        .lineLimit(1)
                    Text("\(item.category) · \(item.scene)")
                        .font(.caption2)
                        .foregroundStyle(isSelected ? Color.white.opacity(0.78) : Color.secondary)
                        .lineLimit(1)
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
            .frame(width: 320)

            Divider()

            if let phrase = activePhrase {
                ScrollView {
                    PhraseDetailCardView(
                        vm: vm,
                        item: phrase,
                        onOpenFullCard: {
                            if let idx = list.firstIndex(where: { $0.id == phrase.id }) {
                                cardIndex = idx
                            }
                            mode = .card
                        }
                    )
                    .padding(24)
                    .frame(maxWidth: 780, alignment: .leading)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                ContentUnavailableView("当前分类暂无短语", systemImage: "bubble.left.and.bubble.right")
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
    }

    private var phraseCardView: some View {
        ScrollView {
            let list = filtered
            if list.isEmpty {
                ContentUnavailableView("当前分类暂无短语", systemImage: "bubble.left.and.bubble.right")
                    .padding(40)
            } else {
                let safeIdx = ((cardIndex % list.count) + list.count) % list.count
                let item = list[safeIdx]
                let record = vm.profile.srsRecords[item.id]
                let status = SRSEngine.status(for: record)

                VStack(spacing: 18) {
                    HStack {
                        Text("卡片进度：\(safeIdx + 1) / \(list.count)")
                            .font(.callout.monospacedDigit())
                            .foregroundStyle(.secondary)
                        Spacer()
                        Button {
                            mode = .list
                        } label: {
                            Label("返回列表", systemImage: "list.bullet")
                        }
                        .buttonStyle(.bordered)
                        .controlSize(.small)
                    }
                    .frame(maxWidth: 700)

                    VStack(alignment: .leading, spacing: 16) {
                        HStack(spacing: 8) {
                            Text(item.category)
                                .font(.caption.bold())
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Color.blue.opacity(0.12), in: Capsule())
                                .foregroundStyle(Color.blue)
                            Text("语体：\(item.register)")
                                .font(.caption.bold())
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Color.orange.opacity(0.14), in: Capsule())
                                .foregroundStyle(Color.orange)
                            Text(status.label)
                                .font(.caption)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Color.green.opacity(0.12), in: Capsule())
                                .foregroundStyle(Color.green)
                            Spacer()
                            Button {
                                Task { await vm.toggleBookmarkPhrase(item.id) }
                            } label: {
                                Label(
                                    vm.profile.bookmarkedPhrases.contains(item.id) ? "已收藏" : "收藏",
                                    systemImage: vm.profile.bookmarkedPhrases.contains(item.id) ? "star.fill" : "star"
                                )
                                .font(.caption)
                                .foregroundStyle(.orange)
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.small)
                        }

                        Text(item.en).font(.title.bold())
                            .speakable(item.en, vm: vm)
                        if !item.ipa.isEmpty {
                            Text(item.ipa).font(.callout).foregroundStyle(.secondary)
                        }
                        Text(item.zh).font(.title3.weight(.semibold)).foregroundStyle(.blue)
                        Text("场景：\(item.scene)").font(.callout).foregroundStyle(.secondary)

                        HStack(spacing: 10) {
                            Button { vm.speak(item.en, slowOverride: false) } label: {
                                Label("标准朗读", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(.borderedProminent)
                            Button { vm.speak(item.en, slowOverride: true) } label: {
                                Label("慢速 0.65x", systemImage: "tortoise.fill")
                            }
                            .buttonStyle(.bordered)
                        }

                        if item.formalVersion != nil || item.neutralVersion != nil || item.casualVersion != nil {
                            GroupBox("三档正式度对比（正式 / 中性 / 随意）") {
                                VStack(alignment: .leading, spacing: 8) {
                                    if let v = item.formalVersion, !v.isEmpty {
                                        registerRow(label: "正式", text: v, tint: .indigo)
                                    }
                                    if let v = item.neutralVersion, !v.isEmpty {
                                        registerRow(label: "中性", text: v, tint: .blue)
                                    }
                                    if let v = item.casualVersion, !v.isEmpty {
                                        registerRow(label: "随意", text: v, tint: .orange)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(4)
                            }
                        }

                        if let reply = item.toneReply, !reply.isEmpty {
                            GroupBox("怎么自然回应") {
                                Text(reply).font(.callout)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(4)
                            }
                        }

                        if !item.alternatives.isEmpty {
                            GroupBox("地道替代表达") {
                                VStack(alignment: .leading, spacing: 6) {
                                    ForEach(item.alternatives, id: \.self) { alt in
                                        HStack {
                                            Text("• \(alt)").font(.callout)
                                                .speakable(alt, vm: vm)
                                            Spacer()
                                            Button { vm.speak(alt) } label: {
                                                Image(systemName: "speaker.wave.2")
                                            }
                                            .buttonStyle(.borderless)
                                        }
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(4)
                            }
                        }

                        if let chErr = item.chinglishError, !chErr.isEmpty {
                            GroupBox("中式英语避坑") {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("⚠ \(chErr)").font(.callout).foregroundStyle(.orange)
                                    if let corr = item.correctExpression, !corr.isEmpty {
                                        Text("✓ 地道说法：\(corr)").font(.callout.weight(.semibold)).foregroundStyle(.green)
                                            .speakable(corr, vm: vm)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(4)
                            }
                        }

                        if let wnt = item.whenNotToUse, !wnt.isEmpty {
                            GroupBox("何时不要使用") {
                                Text(wnt).font(.callout).foregroundStyle(.secondary)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(4)
                            }
                        }

                        if let rounds = item.dialogueRounds, !rounds.isEmpty {
                            GroupBox("多角色实战对话（\(rounds.count) 轮）") {
                                VStack(alignment: .leading, spacing: 8) {
                                    ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                                        HStack(alignment: .top, spacing: 10) {
                                            Text(round.name)
                                                .font(.caption.bold())
                                                .foregroundStyle(round.speaker == "A" ? Color.blue : Color.orange)
                                                .frame(width: 44, alignment: .leading)
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(round.en).font(.callout.weight(.medium))
                                                    .speakable(round.en, vm: vm)
                                                Text(round.zh).font(.caption).foregroundStyle(.secondary)
                                            }
                                            Spacer()
                                            Button { vm.speak(round.en) } label: {
                                                Image(systemName: "speaker.wave.2")
                                            }
                                            .buttonStyle(.borderless)
                                        }
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(4)
                            }
                        } else {
                            GroupBox("情景小对话") {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("A: \(item.dialogue.speakerA)")
                                        .speakable(item.dialogue.speakerA, vm: vm)
                                    Text(item.dialogue.speakerAZh).font(.caption).foregroundStyle(.secondary)
                                    Divider()
                                    Text("B: \(item.dialogue.speakerB)")
                                        .speakable(item.dialogue.speakerB, vm: vm)
                                    Text(item.dialogue.speakerBZh).font(.caption).foregroundStyle(.secondary)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(4)
                            }
                        }

                        if !item.mistakeTip.isEmpty {
                            GroupBox("易错与记忆提示") {
                                Text(item.mistakeTip).font(.callout)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(4)
                            }
                        }
                    }
                    .padding(28)
                    .frame(maxWidth: 700, alignment: .leading)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                    HStack(spacing: 12) {
                        Button {
                            cardIndex = (safeIdx - 1 + list.count) % list.count
                        } label: {
                            Label("上一句", systemImage: "chevron.left")
                        }
                        .buttonStyle(.bordered)

                        Button("不熟 · 稍后重学") {
                            Task {
                                await vm.rateItem(id: item.id, type: "phrase", isCorrect: false)
                                cardIndex = (safeIdx + 1) % list.count
                            }
                        }
                        .buttonStyle(.bordered)

                        Button("认识 · 加入巩固") {
                            Task {
                                await vm.rateItem(id: item.id, type: "phrase", isCorrect: true)
                                cardIndex = (safeIdx + 1) % list.count
                            }
                        }
                        .buttonStyle(.borderedProminent)

                        Button {
                            cardIndex = (safeIdx + 1) % list.count
                        } label: {
                            Label("下一句", systemImage: "chevron.right")
                        }
                        .buttonStyle(.bordered)
                    }
                }
                .padding(24)
                .frame(maxWidth: .infinity)
            }
        }
        .onAppear { syncInspectorToCurrentCard() }
    }

    private func registerRow(label: String, text: String, tint: Color) -> some View {
        HStack(alignment: .center, spacing: 8) {
            Text(label)
                .font(.caption2.bold())
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(tint.opacity(0.14), in: Capsule())
                .foregroundStyle(tint)
                .frame(width: 40)
            Text(text).font(.callout)
                .speakable(text, vm: vm)
            Spacer()
            Button { vm.speak(text) } label: {
                Image(systemName: "speaker.wave.2")
            }
            .buttonStyle(.borderless)
        }
    }
}

private enum ReviewMode: String, CaseIterable {
    case enToZh = "看英想中"
    case zhToEn = "看中说英"
    case blindListen = "盲听挑战"
}

public struct ReviewSessionView: View {
    @Bindable var vm: AppViewModel
    @State private var showAnswer: Bool = false
    @State private var reviewMode: ReviewMode = .enToZh

    public var body: some View {
        let queue = vm.dueReviewItems
        ScrollView {
            VStack(spacing: 22) {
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
                    .frame(maxWidth: 600)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))
                    .padding(.top, 36)
                } else {
                    let current = queue[vm.currentReviewIndex]
                    HStack(spacing: 12) {
                        Text("复习进度：\(vm.currentReviewIndex + 1) / \(queue.count)")
                            .font(.callout.monospacedDigit())
                            .foregroundStyle(.secondary)
                        Spacer()
                        Picker("回忆模式", selection: $reviewMode) {
                            ForEach(ReviewMode.allCases, id: \.self) { m in
                                Text(m.rawValue).tag(m)
                            }
                        }
                        .pickerStyle(.segmented)
                        .frame(maxWidth: 270)
                        Button("刷新队列") {
                            showAnswer = false
                            vm.refreshDueReviewItems(resetIndex: true)
                        }
                        .buttonStyle(.bordered)
                        .controlSize(.small)
                    }
                    .frame(maxWidth: 600)

                    ProgressView(value: Double(vm.currentReviewIndex), total: Double(max(1, queue.count)))
                        .frame(maxWidth: 600)

                    VStack(spacing: 16) {
                        HStack(spacing: 8) {
                            Text(current.type == "phrase" ? "短语表达" : "核心单词")
                                .font(.caption.bold())
                                .foregroundStyle(.secondary)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 3)
                                .background(.quaternary, in: Capsule())
                            Text(reviewMode.rawValue)
                                .font(.caption.bold())
                                .foregroundStyle(Color.blue)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 3)
                                .background(Color.blue.opacity(0.12), in: Capsule())
                        }

                        if reviewMode == .enToZh {
                            Text(current.title)
                                .font(.largeTitle.bold())
                                .multilineTextAlignment(.center)
                                .speakable(current.title, vm: vm)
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

                            Divider().padding(.horizontal, 12)

                            VStack(spacing: 8) {
                                if showAnswer {
                                    Text(current.subtitle)
                                        .font(.title2.weight(.semibold))
                                        .foregroundStyle(Color.blue)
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
                        } else if reviewMode == .zhToEn {
                            Text(current.subtitle)
                                .font(.largeTitle.bold())
                                .multilineTextAlignment(.center)
                            if !current.contextHint.isEmpty {
                                Text("语境提示：\(current.contextHint)")
                                    .font(.callout)
                                    .foregroundStyle(.secondary)
                                    .multilineTextAlignment(.center)
                            }
                            Text("先尝试大声说出英文，再揭晓核对")
                                .font(.caption)
                                .foregroundStyle(.orange)

                            Divider().padding(.horizontal, 12)

                            VStack(spacing: 8) {
                                if showAnswer {
                                    Text(current.title)
                                        .font(.title.bold())
                                        .foregroundStyle(Color.blue)
                                        .multilineTextAlignment(.center)
                                        .speakable(current.title, vm: vm)
                                    if !current.ipa.isEmpty {
                                        Text(current.ipa)
                                            .font(.callout)
                                            .foregroundStyle(.secondary)
                                    }
                                    HStack(spacing: 10) {
                                        Button {
                                            vm.speak(current.title)
                                        } label: {
                                            Label("朗读核对 (Space)", systemImage: "speaker.wave.2.fill")
                                        }
                                        .keyboardShortcut(.space, modifiers: [])
                                        Button {
                                            vm.speakShadowing(current.title)
                                        } label: {
                                            Label("影子跟读", systemImage: "waveform")
                                        }
                                        .buttonStyle(.bordered)
                                    }
                                } else {
                                    Button("我已开口尝试 · 显示地道英文") {
                                        showAnswer = true
                                        vm.speak(current.title)
                                    }
                                    .buttonStyle(.borderedProminent)
                                    .keyboardShortcut(.space, modifiers: [])
                                }
                            }
                            .frame(minHeight: 86, alignment: .center)
                        } else {
                            Button {
                                vm.speak(current.title, slowOverride: false)
                            } label: {
                                Label("播放原声盲听 (Space)", systemImage: "ear.and.waveform")
                                    .font(.title3.weight(.semibold))
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                            }
                            .buttonStyle(.borderedProminent)
                            .controlSize(.large)
                            .keyboardShortcut(.space, modifiers: [])

                            Button {
                                vm.speak(current.title, slowOverride: true)
                            } label: {
                                Label("慢速听一遍 (0.65x)", systemImage: "tortoise.fill")
                            }
                            .buttonStyle(.bordered)

                            Divider().padding(.horizontal, 12)

                            VStack(spacing: 8) {
                                if showAnswer {
                                    Text(current.title)
                                        .font(.title.bold())
                                        .foregroundStyle(Color.primary)
                                        .multilineTextAlignment(.center)
                                        .speakable(current.title, vm: vm)
                                    if !current.ipa.isEmpty {
                                        Text(current.ipa)
                                            .font(.callout)
                                            .foregroundStyle(.secondary)
                                    }
                                    Text(current.subtitle)
                                        .font(.title3.weight(.semibold))
                                        .foregroundStyle(Color.blue)
                                        .multilineTextAlignment(.center)
                                    if !current.contextHint.isEmpty {
                                        Text(current.contextHint)
                                            .font(.callout)
                                            .foregroundStyle(.secondary)
                                            .multilineTextAlignment(.center)
                                    }
                                } else {
                                    Text("只用耳朵听意思，不看字！")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                    Button("揭晓原文与释义") {
                                        showAnswer = true
                                    }
                                    .buttonStyle(.bordered)
                                }
                            }
                            .frame(minHeight: 90, alignment: .center)
                        }
                    }
                    .padding(32)
                    .frame(maxWidth: 600)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))

                    HStack(spacing: 12) {
                        Button("1 · 忘了重学") {
                            let target = current
                            showAnswer = false
                            vm.currentReviewIndex += 1
                            Task {
                                await vm.rateItem(id: target.id, type: target.type, rating: .again)
                            }
                        }
                        .keyboardShortcut("1", modifiers: [])
                        .buttonStyle(.bordered)
                        .controlSize(.large)

                        Button("2 · 记得巩固") {
                            let target = current
                            showAnswer = false
                            vm.currentReviewIndex += 1
                            Task {
                                await vm.rateItem(id: target.id, type: target.type, rating: .good)
                            }
                        }
                        .keyboardShortcut("2", modifiers: [])
                        .buttonStyle(.borderedProminent)
                        .controlSize(.large)

                        Button("3 · 太熟了 (7天+)") {
                            let target = current
                            showAnswer = false
                            vm.currentReviewIndex += 1
                            Task {
                                await vm.rateItem(id: target.id, type: target.type, rating: .easy)
                            }
                        }
                        .keyboardShortcut("3", modifiers: [])
                        .buttonStyle(.bordered)
                        .tint(.green)
                        .controlSize(.large)
                    }

                    let rec = vm.profile.srsRecords[current.id]
                    let status = SRSEngine.status(for: rec)
                    let acc = SRSEngine.accuracyPercent(for: rec)
                    let nextAgain = SRSEngine.previewNextInterval(record: rec, rating: .again)
                    let nextGood = SRSEngine.previewNextInterval(record: rec, rating: .good)
                    let nextEasy = SRSEngine.previewNextInterval(record: rec, rating: .easy)
                    GroupBox("艾宾浩斯记忆状态与三档下次间隔预览") {
                        HStack(spacing: 20) {
                            VStack(alignment: .leading, spacing: 4) {
                                Text("阶段：\(status.label)").font(.callout.weight(.semibold))
                                Text("掌握度：\(rec?.mastery ?? 0) / 5 · 正确率 \(acc)%")
                                    .font(.caption.monospacedDigit())
                                    .foregroundStyle(.secondary)
                            }
                            Divider().frame(height: 44)
                            VStack(alignment: .leading, spacing: 3) {
                                Text("按 1（重学）：\(nextAgain.label)")
                                    .font(.caption)
                                    .foregroundStyle(Color.orange)
                                Text("按 2（巩固）：\(nextGood.label)")
                                    .font(.caption)
                                    .foregroundStyle(Color.blue)
                                Text("按 3（太熟）：\(nextEasy.label)")
                                    .font(.caption)
                                    .foregroundStyle(Color.green)
                            }
                            Spacer()
                        }
                        .padding(6)
                    }
                    .frame(maxWidth: 600)
                }
            }
            .padding(32)
            .frame(maxWidth: .infinity)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .onChange(of: reviewMode) { _, _ in
            showAnswer = false
        }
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
                                    .speakable(speech.titleEn, vm: vm)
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
                                        .speakable(p.en, vm: vm)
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
    @State private var selectedKey: String?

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

        let vocabSlice = Array(matchedVocab.prefix(80))
        let phraseSlice = Array(matchedPhrases.prefix(80))
        let fallbackKey: String? = vocabSlice.first.map { "v:\($0.id)" } ?? phraseSlice.first.map { "p:\($0.id)" }
        let activeKey = selectedKey ?? fallbackKey

        return HStack(spacing: 0) {
            List(selection: Binding<String?>(
                get: { activeKey },
                set: { nextKey in
                    selectedKey = nextKey
                    guard let nextKey else { return }
                    if nextKey.hasPrefix("v:") {
                        let id = String(nextKey.dropFirst(2))
                        if let w = vocabSlice.first(where: { $0.id == id }) {
                            vm.selectVocab(w, openInspector: false)
                        }
                    } else if nextKey.hasPrefix("p:") {
                        let id = String(nextKey.dropFirst(2))
                        if let p = phraseSlice.first(where: { $0.id == id }) {
                            vm.selectPhrase(p, openInspector: false)
                        }
                    }
                }
            )) {
                if !vocabSlice.isEmpty {
                    Section("单词匹配 (\(matchedVocab.count))") {
                        ForEach(vocabSlice) { w in
                            let key = "v:\(w.id)"
                            let isSelected = activeKey == key
                            HStack(spacing: 8) {
                                Text(w.emoji)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(w.word)
                                        .font(.headline)
                                        .foregroundStyle(isSelected ? Color.white : Color.primary)
                                    Text(w.meaning)
                                        .font(.caption)
                                        .foregroundStyle(isSelected ? Color.white.opacity(0.9) : Color.secondary)
                                        .lineLimit(1)
                                }
                                Spacer()
                                Text(w.theme)
                                    .font(.caption2)
                                    .foregroundStyle(isSelected ? Color.white.opacity(0.8) : Color.secondary)
                            }
                            .padding(.vertical, 3)
                            .tag(key)
                            .listRowBackground(
                                RoundedRectangle(cornerRadius: 8)
                                    .fill(isSelected ? Color.accentColor : Color.clear)
                                    .padding(.horizontal, 4)
                                    .padding(.vertical, 1)
                            )
                        }
                    }
                }

                if !phraseSlice.isEmpty {
                    Section("短语匹配 (\(matchedPhrases.count))") {
                        ForEach(phraseSlice) { p in
                            let key = "p:\(p.id)"
                            let isSelected = activeKey == key
                            VStack(alignment: .leading, spacing: 2) {
                                Text(p.en)
                                    .font(.headline)
                                    .foregroundStyle(isSelected ? Color.white : Color.primary)
                                    .lineLimit(1)
                                Text(p.zh)
                                    .font(.caption)
                                    .foregroundStyle(isSelected ? Color.white.opacity(0.9) : Color.secondary)
                                    .lineLimit(1)
                            }
                            .padding(.vertical, 3)
                            .tag(key)
                            .listRowBackground(
                                RoundedRectangle(cornerRadius: 8)
                                    .fill(isSelected ? Color.accentColor : Color.clear)
                                    .padding(.horizontal, 4)
                                    .padding(.vertical, 1)
                            )
                        }
                    }
                }
            }
            .listStyle(.plain)
            .frame(width: 340)

            Divider()

            ScrollView {
                if let key = activeKey, key.hasPrefix("v:"),
                   let w = vocabSlice.first(where: { $0.id == String(key.dropFirst(2)) }) {
                    VocabDetailCardView(vm: vm, word: w)
                        .padding(24)
                        .frame(maxWidth: 780, alignment: .leading)
                } else if let key = activeKey, key.hasPrefix("p:"),
                          let p = phraseSlice.first(where: { $0.id == String(key.dropFirst(2)) }) {
                    PhraseDetailCardView(vm: vm, item: p)
                        .padding(24)
                        .frame(maxWidth: 780, alignment: .leading)
                } else {
                    ContentUnavailableView("未找到匹配词条", systemImage: "magnifyingglass")
                        .padding(.top, 60)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

public struct VocabDetailCardView: View {
    @Bindable var vm: AppViewModel
    let word: VocabItem
    var onOpenFlashcard: (() -> Void)? = nil

    public init(vm: AppViewModel, word: VocabItem, onOpenFlashcard: (() -> Void)? = nil) {
        self.vm = vm
        self.word = word
        self.onOpenFlashcard = onOpenFlashcard
    }

    public var body: some View {
        let record = vm.profile.srsRecords[word.id]
        let status = SRSEngine.status(for: record)
        let acc = SRSEngine.accuracyPercent(for: record)
        let nextRight = SRSEngine.previewNextInterval(record: record, isCorrect: true)
        let syns = word.synonyms ?? []
        let ants = word.antonyms ?? []

        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .top, spacing: 14) {
                Text(word.emoji).font(.system(size: 46))
                VStack(alignment: .leading, spacing: 5) {
                    HStack(spacing: 8) {
                        Text(word.word).font(.largeTitle.bold())
                            .speakable(word.word, vm: vm)
                        Text(word.ipa).font(.title3).foregroundStyle(.secondary)
                        Text(word.pos).font(.callout).foregroundStyle(.secondary)
                    }
                    HStack(spacing: 6) {
                        if let cefr = word.cefr, !cefr.isEmpty {
                            Text(cefr)
                                .font(.caption.bold())
                                .padding(.horizontal, 7)
                                .padding(.vertical, 2)
                                .background(Color.indigo.opacity(0.14), in: Capsule())
                                .foregroundStyle(Color.indigo)
                        }
                        if let tier = word.freqTier, !tier.isEmpty {
                            Text(tier)
                                .font(.caption.weight(.medium))
                                .padding(.horizontal, 7)
                                .padding(.vertical, 2)
                                .background(Color.secondary.opacity(0.14), in: Capsule())
                        }
                        Text(word.theme)
                            .font(.caption)
                            .padding(.horizontal, 7)
                            .padding(.vertical, 2)
                            .background(Color.blue.opacity(0.12), in: Capsule())
                            .foregroundStyle(Color.blue)
                        Text(status.label)
                            .font(.caption)
                            .padding(.horizontal, 7)
                            .padding(.vertical, 2)
                            .background(Color.green.opacity(0.12), in: Capsule())
                            .foregroundStyle(Color.green)
                    }
                }
                Spacer()
                Button {
                    Task { await vm.toggleBookmarkVocab(word.id) }
                } label: {
                    Image(systemName: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star")
                        .font(.title2)
                        .foregroundStyle(.orange)
                }
                .buttonStyle(.borderless)
                .help("收藏或取消收藏")
            }

            Text(word.meaning)
                .font(.title2.weight(.semibold))
                .foregroundStyle(.blue)

            HStack(spacing: 10) {
                Button { vm.speak(word.word, slowOverride: false) } label: {
                    Label("标准朗读", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(.borderedProminent)

                Button { vm.speak(word.word, slowOverride: true) } label: {
                    Label("慢速 0.65x", systemImage: "tortoise.fill")
                }
                .buttonStyle(.bordered)

                if let onOpenFlashcard {
                    Button {
                        onOpenFlashcard()
                    } label: {
                        Label("全屏翻卡记忆", systemImage: "rectangle.portrait.on.rectangle.portrait")
                    }
                    .buttonStyle(.bordered)
                }

                Spacer()

                Button("不熟重学") {
                    Task { await vm.rateItem(id: word.id, type: "vocab", isCorrect: false) }
                }
                .buttonStyle(.bordered)
                .controlSize(.small)

                Button("认识巩固") {
                    Task { await vm.rateItem(id: word.id, type: "vocab", isCorrect: true) }
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
            }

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

            GroupBox("艾宾浩斯记忆状态") {
                HStack(spacing: 24) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("状态：\(status.label)").font(.callout.weight(.semibold))
                        Text("掌握度：\(record?.mastery ?? 0) / 5 · 正确率 \(acc)%")
                            .font(.caption.monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text("下次巩固：\(nextRight.label)")
                        .font(.caption)
                        .foregroundStyle(.green)
                }
                .padding(4)
            }
        }
    }
}

public struct PhraseDetailCardView: View {
    @Bindable var vm: AppViewModel
    let item: PhraseItem
    var onOpenFullCard: (() -> Void)? = nil

    public init(vm: AppViewModel, item: PhraseItem, onOpenFullCard: (() -> Void)? = nil) {
        self.vm = vm
        self.item = item
        self.onOpenFullCard = onOpenFullCard
    }

    public var body: some View {
        let record = vm.profile.srsRecords[item.id]
        let status = SRSEngine.status(for: record)

        VStack(alignment: .leading, spacing: 16) {
            HStack(spacing: 8) {
                Text(item.category)
                    .font(.caption.bold())
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color.blue.opacity(0.12), in: Capsule())
                    .foregroundStyle(Color.blue)
                Text("语体：\(item.register)")
                    .font(.caption.bold())
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color.orange.opacity(0.14), in: Capsule())
                    .foregroundStyle(Color.orange)
                Text(status.label)
                    .font(.caption)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color.green.opacity(0.12), in: Capsule())
                    .foregroundStyle(Color.green)
                Spacer()
                Button {
                    Task { await vm.toggleBookmarkPhrase(item.id) }
                } label: {
                    Image(systemName: vm.profile.bookmarkedPhrases.contains(item.id) ? "star.fill" : "star")
                        .font(.title3)
                        .foregroundStyle(.orange)
                }
                .buttonStyle(.borderless)
            }

            Text(item.en).font(.title.bold())
                .speakable(item.en, vm: vm)
            if !item.ipa.isEmpty {
                Text(item.ipa).font(.callout).foregroundStyle(.secondary)
            }
            Text(item.zh).font(.title3.weight(.semibold)).foregroundStyle(.blue)
            Text("使用场景：\(item.scene)").font(.callout).foregroundStyle(.secondary)

            HStack(spacing: 10) {
                Button { vm.speak(item.en, slowOverride: false) } label: {
                    Label("标准朗读", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(.borderedProminent)
                Button { vm.speak(item.en, slowOverride: true) } label: {
                    Label("慢速 0.65x", systemImage: "tortoise.fill")
                }
                .buttonStyle(.bordered)
                if let onOpenFullCard {
                    Button {
                        onOpenFullCard()
                    } label: {
                        Label("专注卡片模式", systemImage: "rectangle.portrait.on.rectangle.portrait")
                    }
                    .buttonStyle(.bordered)
                }
                Spacer()
                Button("不熟重学") {
                    Task { await vm.rateItem(id: item.id, type: "phrase", isCorrect: false) }
                }
                .buttonStyle(.bordered)
                .controlSize(.small)
                Button("认识巩固") {
                    Task { await vm.rateItem(id: item.id, type: "phrase", isCorrect: true) }
                }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
            }

            if item.formalVersion != nil || item.neutralVersion != nil || item.casualVersion != nil {
                GroupBox("三档正式度对比（正式 / 中性 / 随意）") {
                    VStack(alignment: .leading, spacing: 8) {
                        if let v = item.formalVersion, !v.isEmpty {
                            detailRegisterRow(label: "正式", text: v, tint: .indigo)
                        }
                        if let v = item.neutralVersion, !v.isEmpty {
                            detailRegisterRow(label: "中性", text: v, tint: .blue)
                        }
                        if let v = item.casualVersion, !v.isEmpty {
                            detailRegisterRow(label: "随意", text: v, tint: .orange)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(4)
                }
            }

            if let reply = item.toneReply, !reply.isEmpty {
                GroupBox("怎么自然回应") {
                    Text(reply).font(.callout)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(4)
                }
            }

            if !item.alternatives.isEmpty {
                GroupBox("地道替代表达") {
                    VStack(alignment: .leading, spacing: 6) {
                        ForEach(item.alternatives, id: \.self) { alt in
                            HStack {
                                Text("• \(alt)").font(.callout)
                                    .speakable(alt, vm: vm)
                                Spacer()
                                Button { vm.speak(alt) } label: {
                                    Image(systemName: "speaker.wave.2")
                                }
                                .buttonStyle(.borderless)
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(4)
                }
            }

            if let chErr = item.chinglishError, !chErr.isEmpty {
                GroupBox("中式英语避坑") {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("⚠ \(chErr)").font(.callout).foregroundStyle(.orange)
                        if let corr = item.correctExpression, !corr.isEmpty {
                            Text("✓ 地道说法：\(corr)").font(.callout.weight(.semibold)).foregroundStyle(.green)
                                .speakable(corr, vm: vm)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(4)
                }
            }

            if let wnt = item.whenNotToUse, !wnt.isEmpty {
                GroupBox("何时不要使用") {
                    Text(wnt).font(.callout).foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(4)
                }
            }

            if let rounds = item.dialogueRounds, !rounds.isEmpty {
                GroupBox("多角色实战对话（\(rounds.count) 轮）") {
                    VStack(alignment: .leading, spacing: 8) {
                        ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                            HStack(alignment: .top, spacing: 10) {
                                Text(round.name)
                                    .font(.caption.bold())
                                    .foregroundStyle(round.speaker == "A" ? Color.blue : Color.orange)
                                    .frame(width: 44, alignment: .leading)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(round.en).font(.callout.weight(.medium))
                                        .speakable(round.en, vm: vm)
                                    Text(round.zh).font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Button { vm.speak(round.en) } label: {
                                    Image(systemName: "speaker.wave.2")
                                }
                                .buttonStyle(.borderless)
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(4)
                }
            } else {
                GroupBox("情景小对话") {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("A: \(item.dialogue.speakerA)")
                            .speakable(item.dialogue.speakerA, vm: vm)
                        Text(item.dialogue.speakerAZh).font(.caption).foregroundStyle(.secondary)
                        Divider()
                        Text("B: \(item.dialogue.speakerB)")
                            .speakable(item.dialogue.speakerB, vm: vm)
                        Text(item.dialogue.speakerBZh).font(.caption).foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(4)
                }
            }

            if !item.mistakeTip.isEmpty {
                GroupBox("易错与记忆提示") {
                    Text(item.mistakeTip).font(.callout)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(4)
                }
            }
        }
    }

    private func detailRegisterRow(label: String, text: String, tint: Color) -> some View {
        HStack(alignment: .center, spacing: 8) {
            Text(label)
                .font(.caption2.bold())
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(tint.opacity(0.14), in: Capsule())
                .foregroundStyle(tint)
                .frame(width: 40)
            Text(text).font(.callout)
                .speakable(text, vm: vm)
            Spacer()
            Button { vm.speak(text) } label: {
                Image(systemName: "speaker.wave.2")
            }
            .buttonStyle(.borderless)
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
            Section("电脑语音、音色与朗读设置") {
                Picker("默认口音", selection: Binding(
                    get: { vm.profile.voiceAccent },
                    set: { accent in Task { await vm.updatePreferences(voiceAccent: accent) } }
                )) {
                    ForEach(VoiceAccent.allCases, id: \.self) { accent in
                        Text(accent.label).tag(accent)
                    }
                }

                Picker("系统英文朗读音色", selection: Binding(
                    get: { vm.profile.voiceIdentifier },
                    set: { id in Task { await vm.updatePreferences(voiceIdentifier: id) } }
                )) {
                    Text("自动选择最佳音色").tag("")
                    ForEach(vm.speech.availableEnglishVoices) { voice in
                        Text("\(voice.name) (\(voice.language))\(voice.isEnhancedOrPremium ? " ★" : "")").tag(voice.id)
                    }
                }

                HStack(spacing: 12) {
                    Button {
                        vm.speak("Hello! Welcome to English Planet. Let's practice speaking naturally together.")
                    } label: {
                        Label("试听当前音色", systemImage: "play.circle.fill")
                    }
                    .buttonStyle(.borderedProminent)

                    Button {
                        vm.speech.refreshVoices()
                    } label: {
                        Label("刷新音色列表（\(vm.speech.availableEnglishVoices.count)）", systemImage: "arrow.clockwise")
                    }
                    .buttonStyle(.bordered)
                }

                Text("提示：可在 macOS「系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音」下载更多带 ★ 的增强型或 Siri 英文音色，完成后点击刷新。")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                Toggle("默认慢速朗读（0.65x）", isOn: Binding(
                    get: { vm.profile.speechRateSlow },
                    set: { slow in Task { await vm.updatePreferences(speechRateSlow: slow) } }
                ))

                Toggle("开启答对/答错提示音效", isOn: Binding(
                    get: { vm.sfx.isEnabled },
                    set: { enabled in vm.sfx.isEnabled = enabled }
                ))
            }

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
                if vm.selectedSection == .review || vm.inspectorFocus == .review {
                    reviewInspectorContent
                } else if vm.inspectorFocus == .vocab, let word = vm.selectedVocab {
                    vocabInspectorContent(word)
                } else if vm.inspectorFocus == .phrase, let phrase = vm.selectedPhrase {
                    phraseInspectorContent(phrase)
                } else if let word = vm.selectedVocab {
                    vocabInspectorContent(word)
                } else if let phrase = vm.selectedPhrase {
                    phraseInspectorContent(phrase)
                } else {
                    ContentUnavailableView("选择一个词条", systemImage: "sidebar.right", description: Text("在列表中选中单词或短语后，此处将展示音标、双例句、搭配、用法与记忆曲线。"))
                }
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    @ViewBuilder
    private func vocabInspectorContent(_ word: VocabItem) -> some View {
        let record = vm.profile.srsRecords[word.id]
        let status = SRSEngine.status(for: record)
        let acc = SRSEngine.accuracyPercent(for: record)
        let nextRight = SRSEngine.previewNextInterval(record: record, isCorrect: true)

        HStack(alignment: .top) {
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
            .help("收藏或取消收藏")
        }

        Text("\(word.ipa) · \(word.pos)")
            .font(.callout)
            .foregroundStyle(.secondary)

        HStack(spacing: 6) {
            if let cefr = word.cefr, !cefr.isEmpty {
                Text(cefr)
                    .font(.caption2.bold())
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(Color.indigo.opacity(0.14), in: Capsule())
                    .foregroundStyle(Color.indigo)
            }
            if let tier = word.freqTier, !tier.isEmpty {
                Text(tier)
                    .font(.caption2)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(Color.secondary.opacity(0.14), in: Capsule())
            }
            Text(word.theme)
                .font(.caption2)
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.blue.opacity(0.12), in: Capsule())
                .foregroundStyle(Color.blue)
        }

        Text(word.meaning)
            .font(.title3.weight(.semibold))

        HStack(spacing: 8) {
            Button("标准朗读") { vm.speak(word.word, slowOverride: false) }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
            Button("慢速 0.65x") { vm.speak(word.word, slowOverride: true) }
                .buttonStyle(.bordered)
                .controlSize(.small)
        }

        if !word.example.isEmpty {
            GroupBox("例句 1") {
                VStack(alignment: .leading, spacing: 5) {
                    Text(word.example).font(.callout.weight(.medium))
                    Text(word.exampleZh).font(.caption).foregroundStyle(.secondary)
                    Button { vm.speak(word.example) } label: {
                        Label("朗读例句", systemImage: "speaker.wave.2")
                            .font(.caption2)
                    }
                    .buttonStyle(.borderless)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let ex2 = word.example2, !ex2.isEmpty {
            GroupBox("例句 2") {
                VStack(alignment: .leading, spacing: 5) {
                    Text(ex2).font(.callout.weight(.medium))
                    if let ex2Zh = word.example2Zh, !ex2Zh.isEmpty {
                        Text(ex2Zh).font(.caption).foregroundStyle(.secondary)
                    }
                    Button { vm.speak(ex2) } label: {
                        Label("朗读例句", systemImage: "speaker.wave.2")
                            .font(.caption2)
                    }
                    .buttonStyle(.borderless)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if !word.collocation.isEmpty {
            GroupBox("常见搭配") {
                HStack {
                    Text(word.collocation)
                        .font(.callout)
                        .foregroundStyle(.blue)
                    Spacer()
                    Button {
                        vm.speak(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "))
                    } label: {
                        Image(systemName: "speaker.wave.2")
                    }
                    .buttonStyle(.borderless)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        let syns = word.synonyms ?? []
        let ants = word.antonyms ?? []
        if !syns.isEmpty || !ants.isEmpty {
            GroupBox("近义 / 反义词") {
                VStack(alignment: .leading, spacing: 6) {
                    if !syns.isEmpty {
                        Text("近义：\(syns.joined(separator: "、"))").font(.caption)
                    }
                    if !ants.isEmpty {
                        Text("反义：\(ants.joined(separator: "、"))").font(.caption)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if !word.confusableTip.isEmpty {
            GroupBox("易混辨析与记忆提示") {
                Text(word.confusableTip)
                    .font(.callout)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let extra = word.themes, !extra.isEmpty {
            GroupBox("关联主题") {
                Text(extra.joined(separator: " · "))
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        GroupBox("艾宾浩斯记忆状态") {
            VStack(alignment: .leading, spacing: 6) {
                LabeledContent("状态", value: status.label)
                LabeledContent("掌握度", value: "\(record?.mastery ?? 0) / 5")
                ProgressView(value: Double(record?.mastery ?? 0), total: 5.0)
                LabeledContent("正确率", value: "\(acc)%")
                LabeledContent("下次巩固", value: nextRight.label)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    @ViewBuilder
    private func phraseInspectorContent(_ phrase: PhraseItem) -> some View {
        let record = vm.profile.srsRecords[phrase.id]
        let status = SRSEngine.status(for: record)

        HStack(alignment: .top) {
            Text(phrase.en)
                .font(.title3.bold())
            Spacer()
            Button {
                Task { await vm.toggleBookmarkPhrase(phrase.id) }
            } label: {
                Image(systemName: vm.profile.bookmarkedPhrases.contains(phrase.id) ? "star.fill" : "star")
                    .foregroundStyle(.orange)
            }
            .buttonStyle(.borderless)
        }

        if !phrase.ipa.isEmpty {
            Text(phrase.ipa).font(.caption).foregroundStyle(.secondary)
        }
        Text(phrase.zh).font(.headline).foregroundStyle(.blue)

        HStack(spacing: 6) {
            Text(phrase.category)
                .font(.caption2.bold())
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.blue.opacity(0.12), in: Capsule())
                .foregroundStyle(Color.blue)
            Text(phrase.register)
                .font(.caption2.bold())
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.orange.opacity(0.14), in: Capsule())
                .foregroundStyle(Color.orange)
            Text(status.label)
                .font(.caption2)
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(Color.green.opacity(0.12), in: Capsule())
                .foregroundStyle(Color.green)
        }

        Text("场景：\(phrase.scene)").font(.caption).foregroundStyle(.secondary)

        HStack(spacing: 8) {
            Button("标准朗读") { vm.speak(phrase.en, slowOverride: false) }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
            Button("慢速 0.65x") { vm.speak(phrase.en, slowOverride: true) }
                .buttonStyle(.bordered)
                .controlSize(.small)
        }

        if phrase.formalVersion != nil || phrase.neutralVersion != nil || phrase.casualVersion != nil {
            GroupBox("正式度对比") {
                VStack(alignment: .leading, spacing: 6) {
                    if let v = phrase.formalVersion, !v.isEmpty {
                        Text("正式：\(v)").font(.caption)
                    }
                    if let v = phrase.neutralVersion, !v.isEmpty {
                        Text("中性：\(v)").font(.caption)
                    }
                    if let v = phrase.casualVersion, !v.isEmpty {
                        Text("随意：\(v)").font(.caption)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let reply = phrase.toneReply, !reply.isEmpty {
            GroupBox("怎么自然回应") {
                Text(reply).font(.caption)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if !phrase.alternatives.isEmpty {
            GroupBox("地道替代表达") {
                VStack(alignment: .leading, spacing: 4) {
                    ForEach(phrase.alternatives, id: \.self) { alt in
                        HStack {
                            Text("• \(alt)").font(.caption)
                            Spacer()
                            Button { vm.speak(alt) } label: {
                                Image(systemName: "speaker.wave.2")
                                    .font(.caption2)
                            }
                            .buttonStyle(.borderless)
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let chErr = phrase.chinglishError, !chErr.isEmpty {
            GroupBox("中式英语避坑") {
                VStack(alignment: .leading, spacing: 4) {
                    Text("⚠ \(chErr)").font(.caption).foregroundStyle(.orange)
                    if let corr = phrase.correctExpression, !corr.isEmpty {
                        Text("✓ \(corr)").font(.caption.weight(.semibold)).foregroundStyle(.green)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let wnt = phrase.whenNotToUse, !wnt.isEmpty {
            GroupBox("何时不要使用") {
                Text(wnt).font(.caption).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }

        if let rounds = phrase.dialogueRounds, !rounds.isEmpty {
            GroupBox("情景对话（\(rounds.count) 轮）") {
                VStack(alignment: .leading, spacing: 6) {
                    ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                        VStack(alignment: .leading, spacing: 2) {
                            HStack {
                                Text("\(round.name): \(round.en)").font(.caption.weight(.medium))
                                Spacer()
                                Button { vm.speak(round.en) } label: {
                                    Image(systemName: "speaker.wave.2").font(.caption2)
                                }
                                .buttonStyle(.borderless)
                            }
                            Text(round.zh).font(.caption2).foregroundStyle(.secondary)
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        } else {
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
        }

        if !phrase.mistakeTip.isEmpty {
            GroupBox("易错提示") {
                Text(phrase.mistakeTip).font(.caption)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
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
