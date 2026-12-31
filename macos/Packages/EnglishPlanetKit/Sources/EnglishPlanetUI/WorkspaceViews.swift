import AppKit
import DomainCore
import SwiftUI
import UniformTypeIdentifiers

public struct HomeOverviewView: View {
    @Bindable var vm: AppViewModel
    @State private var tipOffset: Int = 0
    @State private var useFull30MinPlan: Bool = true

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
            VStack(alignment: .leading, spacing: 24) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("你好，\(vm.profile.nickname)")
                            .font(.system(size: 36, weight: .bold, design: .rounded))
                        Text("每天开口 10 分钟，比死背两小时管用得多 · 本地离线题库已就绪")
                            .font(.system(size: 16.5, weight: .medium))
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button {
                        vm.showImportSheet = true
                    } label: {
                        Label("导入单词 / 短语", systemImage: "plus.circle.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                }

                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        Label(
                            useFull30MinPlan ? "今日 30 分钟研究版闭环（二语习得黄金配比）" : "今日 10 分钟轻享版（按顺序点完即可收工）",
                            systemImage: "sparkles"
                        )
                        .font(.system(size: 18, weight: .bold, design: .rounded))
                        Spacer()
                        HStack(spacing: 6) {
                            Button("10 分钟轻享") {
                                withAnimation(.spring(response: 0.25, dampingFraction: 0.8)) {
                                    useFull30MinPlan = false
                                }
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: !useFull30MinPlan ? .blue : Color.secondary, prominent: !useFull30MinPlan))
                            Button("30 分钟研究版") {
                                withAnimation(.spring(response: 0.25, dampingFraction: 0.8)) {
                                    useFull30MinPlan = true
                                }
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: useFull30MinPlan ? .teal : Color.secondary, prominent: useFull30MinPlan))
                        }
                    }

                    if useFull30MinPlan {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 230), spacing: 16)], spacing: 16) {
                            DailyPlanStepCard(
                                step: "第 1 步 · 10 分钟",
                                title: "可理解输入 + 影子跟读",
                                subtitle: "听连读/演讲材料并延迟半拍跟读（已掌 \(vm.profile.masteredNaturalSpeech.count)/\(vm.bundle?.naturalSpeech.count ?? 48)）",
                                systemImage: "ear.and.waveform",
                                tint: .indigo
                            ) {
                                vm.selectedSection = .naturalSpeech
                            }
                            DailyPlanStepCard(
                                step: "第 2 步 · 10 分钟",
                                title: "互动输出 + 自纠对话",
                                subtitle: "选 1 个场景跟读演练，或复制 AI 外教提示词实战（已通 \(vm.profile.completedScenarios.count)/\(vm.bundle?.scenarios.count ?? 34)）",
                                systemImage: "mic.fill",
                                tint: .orange
                            ) {
                                vm.selectedSection = .speaking
                            }
                            DailyPlanStepCard(
                                step: "第 3 步 · 5 分钟",
                                title: "4/3/2 流利度独白",
                                subtitle: "同话题压缩时间连讲 3 遍，提速减少卡壳",
                                systemImage: "timer.circle.fill",
                                tint: .teal
                            ) {
                                vm.selectedSection = .fluencyLab
                            }
                            DailyPlanStepCard(
                                step: "第 4 步 · 5 分钟",
                                title: "看中说英 · 开口回忆",
                                subtitle: vm.dueReviewItems.isEmpty ? "今日无积压，用「看中说英」大声输出 8 条语块" : "把 \(vm.dueReviewItems.count) 条到期语块大声说出来再翻卡！",
                                systemImage: "arrow.clockwise.heart.fill",
                                tint: .green
                            ) {
                                vm.selectedSection = .review
                            }
                        }
                    } else {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 230), spacing: 16)], spacing: 16) {
                            DailyPlanStepCard(
                                step: "第 1 步 · 3 分钟",
                                title: "科学复习清零",
                                subtitle: vm.dueReviewItems.isEmpty ? "今日无积压卡片，热身 8 词即可" : "先消化 \(vm.dueReviewItems.count) 条到期卡片，支持 3D 翻卡与盲听",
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
                    }
                }

                if let tip = activePitfall {
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Label("外教提醒：中国人最爱说错的 1 句话", systemImage: "lightbulb.max.fill")
                                .font(.system(size: 18, weight: .bold, design: .rounded))
                                .foregroundStyle(Color.orange)
                            Spacer()
                            Button {
                                withAnimation(.spring(response: 0.3, dampingFraction: 0.8)) {
                                    tipOffset += 1
                                }
                            } label: {
                                Label("换一条", systemImage: "arrow.triangle.2.circlepath")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .orange))
                        }

                        if let chErr = tip.chinglishError, !chErr.isEmpty {
                            Text("× 常见误区：\(chErr)")
                                .font(.system(size: 16.5, weight: .medium))
                                .foregroundStyle(Color.red)
                        }
                        let nativeLine = (tip.correctExpression ?? "").isEmpty ? tip.en : (tip.correctExpression ?? tip.en)
                        HStack(spacing: 12) {
                            Text("✓ 地道表达：\(nativeLine)")
                                .font(.system(size: 22, weight: .bold, design: .rounded))
                                .foregroundStyle(Color.green)
                                .speakable(nativeLine, vm: vm)
                            Spacer()
                            Button {
                                vm.speakShadowing(nativeLine)
                            } label: {
                                Label("影子跟读", systemImage: "waveform")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .purple))
                        }
                        Text("中文意思：\(tip.zh) · 场景：\(tip.scene)")
                            .font(.system(size: 16))
                            .foregroundStyle(.secondary)
                        if !tip.mistakeTip.isEmpty {
                            Text("外教拆解：\(tip.mistakeTip)")
                                .font(.system(size: 15.5))
                                .foregroundStyle(.secondary)
                        }
                    }
                    .padding(22)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 22, style: .continuous)
                            .strokeBorder(Color.orange.opacity(0.26), lineWidth: 1.2)
                            .allowsHitTesting(false)
                    )
                    .shadow(color: Color.orange.opacity(0.08), radius: 14, x: 0, y: 6)
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 205), spacing: 16)], spacing: 16) {
                    StatCardView(title: "高频词汇库", value: "\(vm.allVocabWords.count)", subtitle: "点击进入 · 含自定义 \(vm.profile.customVocabWords.count) 词", systemImage: "books.vertical.fill", tint: .blue) {
                        vm.selectedSection = .vocab
                    }
                    StatCardView(title: "日常口语库", value: "\(vm.allPhrases.count)", subtitle: "点击进入 · 含自定义 \(vm.profile.customPhrases.count) 句", systemImage: "bubble.left.and.bubble.right.fill", tint: .orange) {
                        vm.selectedSection = .phrases
                    }
                    StatCardView(title: "待复习队列", value: "\(vm.dueReviewItems.count)", subtitle: "点击开练 · 3D 翻卡三档复习", systemImage: "arrow.clockwise.heart.fill", tint: .green) {
                        vm.reviewScope = .due
                        vm.refreshDueReviewItems(resetIndex: true)
                        vm.selectedSection = .review
                    }
                    StatCardView(title: "生词本 & 收藏", value: "\(vm.totalBookmarkedCount)", subtitle: "已导入 \(vm.totalCustomCount) 条 · 点击专练", systemImage: "star.fill", tint: .yellow) {
                        vm.reviewScope = vm.totalBookmarkedCount > 0 ? .bookmarked : .imported
                        vm.refreshDueReviewItems(resetIndex: true)
                        vm.selectedSection = .review
                    }
                }

                ActivityHeatmapCard(vm: vm)

                VStack(alignment: .leading, spacing: 12) {
                    Label("每日励志金句（支持联网 AI 生成与本地降级）", systemImage: "quote.opening")
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundStyle(.secondary)
                    if let quote = vm.dailyQuote {
                        Text(quote.quoteEn)
                            .font(.system(size: 23, weight: .bold, design: .rounded))
                            .speakable(quote.quoteEn, vm: vm)
                        Text(quote.quoteZh)
                            .font(.system(size: 17))
                            .foregroundStyle(.secondary)
                        HStack {
                            Text("— \(quote.author)")
                                .font(.system(size: 15))
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button {
                                vm.speak(quote.quoteEn)
                            } label: {
                                Label("朗读金句", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                        }
                    } else {
                        Text("Small steps every day build real speaking confidence.")
                            .font(.system(size: 23, weight: .bold, design: .rounded))
                            .speakable("Small steps every day build real speaking confidence.", vm: vm)
                        Text("每天迈出一小步，就能逐渐建立真正的开口自信。")
                            .font(.system(size: 17))
                            .foregroundStyle(.secondary)
                    }
                    HStack {
                        Button {
                            Task { await vm.refreshDailyQuote() }
                        } label: {
                            Label(vm.isFetchingAPI ? "生成中..." : "联网获取今日 AI 金句", systemImage: "sparkles")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .indigo))
                        .disabled(vm.isFetchingAPI || !vm.profile.aiDailyQuoteEnabled)
                    }
                }
                .padding(22)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 22, style: .continuous)
                        .strokeBorder(Color.primary.opacity(0.08), lineWidth: 1)
                        .allowsHitTesting(false)
                )
                .shadow(color: Color.black.opacity(0.05), radius: 12, x: 0, y: 5)
            }
            .padding(28)
        }
        .background(StudioBackdrop(tint: .blue))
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
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: systemImage)
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(tint)
                    Text(step)
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(tint)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(.secondary)
                }
                Text(title)
                    .font(.system(size: 19, weight: .bold, design: .rounded))
                    .foregroundStyle(.primary)
                Text(subtitle)
                    .font(.system(size: 15.5))
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
                    .multilineTextAlignment(.leading)
            }
            .frame(maxWidth: .infinity, minHeight: 108, alignment: .leading)
            .padding(18)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .hoverCard(cornerRadius: 18, tint: tint, lift: 4, scale: 1.018)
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
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Image(systemName: systemImage)
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(tint)
                    Text(title)
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundStyle(.primary)
                    Spacer()
                    Image(systemName: "arrow.up.right")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(.secondary)
                }
                Text(value)
                    .font(.system(size: 32, weight: .bold, design: .rounded).monospacedDigit())
                    .foregroundStyle(.primary)
                Text(subtitle)
                    .font(.system(size: 15))
                    .foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .hoverCard(cornerRadius: 18, tint: tint, lift: 3, scale: 1.016)
        }
        .buttonStyle(.plain)
    }
}

private struct ActivityHeatmapCard: View {
    @Bindable var vm: AppViewModel

    private func tileColor(for count: Int) -> Color {
        if count == 0 { return Color.primary.opacity(0.06) }
        if count <= 2 { return Color.green.opacity(0.32) }
        if count <= 5 { return Color.green.opacity(0.58) }
        if count <= 10 { return Color.green.opacity(0.80) }
        return Color.green
    }

    var body: some View {
        let days = vm.last14DaysActivity()
        let activeDaysCount = days.filter { $0.count > 0 }.count

        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                Label("近 14 天学习打卡与开口热力图", systemImage: "flame.fill")
                    .font(.system(size: 17, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)
                Spacer()
                HStack(spacing: 16) {
                    Text("连续 \(vm.profile.streakDays) 天")
                        .font(.system(size: 15, weight: .bold, design: .rounded).monospacedDigit())
                        .foregroundStyle(Color.orange)
                    Text("今日 \(vm.todayActivityCount) 次练习")
                        .font(.system(size: 15, weight: .semibold, design: .rounded).monospacedDigit())
                        .foregroundStyle(Color.green)
                    Text("XP \(vm.profile.xp)")
                        .font(.system(size: 15, weight: .semibold, design: .rounded).monospacedDigit())
                        .foregroundStyle(Color.indigo)
                }
            }

            HStack(spacing: 8) {
                ForEach(days, id: \.dateKey) { day in
                    VStack(spacing: 6) {
                        RoundedRectangle(cornerRadius: 8, style: .continuous)
                            .fill(tileColor(for: day.count))
                            .frame(height: 36)
                            .overlay(
                                Text(day.count > 0 ? "\(day.count)" : "")
                                    .font(.system(size: 13, weight: .bold, design: .rounded).monospacedDigit())
                                    .foregroundStyle(day.count >= 6 ? Color.white : Color.primary)
                            )
                        Text(day.label)
                            .font(.system(size: 12.5, weight: day.label == "今天" ? .bold : .regular))
                            .foregroundStyle(day.label == "今天" ? Color.primary : Color.secondary)
                            .lineLimit(1)
                    }
                    .frame(maxWidth: .infinity)
                    .help("\(day.dateKey)：\(day.count) 次学习活动")
                }
            }

            HStack {
                Text("近两周累计活跃 \(activeDaysCount) / 14 天 · 完成复习、跟读、游戏或连播自动计入打卡")
                    .font(.system(size: 14.5))
                    .foregroundStyle(.secondary)
                Spacer()
                Button("查看总进度与备份") {
                    vm.selectedSection = .progress
                }
                .buttonStyle(TactilePillButtonStyle(tint: .green))
            }
        }
        .padding(22)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .strokeBorder(Color.green.opacity(0.22), lineWidth: 1)
                .allowsHitTesting(false)
        )
        .shadow(color: Color.green.opacity(0.06), radius: 12, x: 0, y: 5)
    }
}

public struct VocabBrowserView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedTheme: String = "全部"

    private var themes: [String] {
        let base = Array(Set(vm.allVocabWords.map(\.theme))).sorted()
        return ["全部", "已收藏", "已导入"] + base
    }

    private var filtered: [VocabItem] {
        vm.allVocabWords.filter { item in
            if selectedTheme == "已收藏" { return vm.profile.bookmarkedVocab.contains(item.id) }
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
                .handCursor()

                Spacer()
                Text("共 \(filtered.count) 词")
                    .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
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
                        Text(word.emoji).font(.system(size: 25))
                        VStack(alignment: .leading, spacing: 3) {
                            HStack(spacing: 6) {
                                Text(word.word)
                                    .font(.system(size: 18, weight: .semibold, design: .rounded))
                                    .foregroundStyle(isSelected ? Color.white : Color.primary)
                                Text(word.ipa)
                                    .font(.system(size: 14.5))
                                    .foregroundStyle(isSelected ? Color.white.opacity(0.85) : Color.secondary)
                                    .lineLimit(1)
                            }
                            Text("\(word.pos) \(word.meaning)")
                                .font(.system(size: 15.5))
                                .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                                .lineLimit(1)
                        }
                    }
                    .interactiveListRow(isSelected: isSelected, tint: .accentColor)
                    .listRowBackground(Color.clear)
                    .listRowSeparator(.hidden)
                    .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
                }
                .listStyle(.plain)
                .frame(width: 325)

                Divider()

                if let active = filtered.first(where: { $0.id == vm.selectedVocab?.id }) ?? filtered.first {
                    ScrollView {
                        VocabDetailCardView(vm: vm, word: active)
                            .padding(24)
                            .frame(maxWidth: 760, alignment: .leading)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(StudioBackdrop(tint: .blue))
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
        return ["全部", "已收藏", "已导入"] + base
    }

    private var filtered: [PhraseItem] {
        vm.allPhrases.filter { item in
            if selectedCategory == "已收藏" { return vm.profile.bookmarkedPhrases.contains(item.id) }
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
                MacSegmentedTabBar(selection: $mode)

                Picker("场景分类", selection: $selectedCategory) {
                    ForEach(categories, id: \.self) { c in
                        Text(c).tag(c)
                    }
                }
                .pickerStyle(.menu)
                .frame(maxWidth: 190)
                .handCursor()

                Spacer()

                if mode == .list && !filtered.isEmpty {
                    Button {
                        if vm.isAutoPlaying {
                            vm.stopAutoPlay()
                        } else {
                            let entries = filtered.prefix(40).map {
                                AutoPlayEntry(id: $0.id, en: $0.en, zh: $0.zh)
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

                Text("共 \(filtered.count) 句")
                    .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
                    .foregroundStyle(.secondary)
            }
            .padding(.horizontal, 18)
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
        .onDisappear {
            if vm.isAutoPlaying {
                vm.stopAutoPlay()
            }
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
                let isPlaying = vm.isAutoPlaying && vm.autoPlayItemID == item.id
                let isStarred = vm.profile.bookmarkedPhrases.contains(item.id)
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 6) {
                        Text(item.en)
                            .font(.system(size: 17, weight: .semibold, design: .rounded))
                            .foregroundStyle(isSelected ? Color.white : Color.primary)
                            .lineLimit(1)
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
                        Spacer(minLength: 4)
                        Text(item.register)
                            .font(.system(size: 12.5, weight: .bold))
                            .padding(.horizontal, 7)
                            .padding(.vertical, 2)
                            .background(
                                isSelected ? Color.white.opacity(0.24) : Color.orange.opacity(0.14),
                                in: Capsule()
                            )
                            .foregroundStyle(isSelected ? Color.white : Color.orange)
                    }
                    Text(item.zh)
                        .font(.system(size: 15))
                        .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                        .lineLimit(1)
                    Text("\(item.category) · \(item.scene)")
                        .font(.system(size: 13.5))
                        .foregroundStyle(isSelected ? Color.white.opacity(0.80) : Color.secondary)
                        .lineLimit(1)
                }
                .interactiveListRow(isSelected: isSelected, tint: isPlaying ? .teal : .accentColor)
                .listRowBackground(Color.clear)
                .listRowSeparator(.hidden)
                .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
            }
            .listStyle(.plain)
            .frame(width: 345)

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
                .background(StudioBackdrop(tint: .orange))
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
                            .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
                            .foregroundStyle(.secondary)
                        Spacer()
                        Button {
                            mode = .list
                        } label: {
                            Label("返回列表", systemImage: "list.bullet")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                    }
                    .frame(maxWidth: 740)

                    VStack(alignment: .leading, spacing: 16) {
                        HStack(spacing: 8) {
                            Text(item.category)
                                .font(.system(size: 13.5, weight: .bold))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3.5)
                                .background(Color.blue.opacity(0.12), in: Capsule())
                                .foregroundStyle(Color.blue)
                            Text("语体：\(item.register)")
                                .font(.system(size: 13.5, weight: .bold))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3.5)
                                .background(Color.orange.opacity(0.14), in: Capsule())
                                .foregroundStyle(Color.orange)
                            Text(status.label)
                                .font(.system(size: 13.5, weight: .semibold))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3.5)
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
                                .foregroundStyle(.orange)
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .orange))
                        }

                        Text(item.en).font(.system(size: 32, weight: .bold, design: .rounded))
                            .speakable(item.en, vm: vm)
                        if !item.ipa.isEmpty {
                            Text(item.ipa).font(.system(size: 17.5)).foregroundStyle(.secondary)
                        }
                        Text(item.zh).font(.system(size: 24, weight: .bold, design: .rounded)).foregroundStyle(Color.accentColor)
                        Text("场景：\(item.scene)").font(.system(size: 16)).foregroundStyle(.secondary)

                        HStack(spacing: 10) {
                            Button { vm.speak(item.en, slowOverride: false) } label: {
                                Label("标准朗读", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                            Button { vm.speak(item.en, slowOverride: true) } label: {
                                Label("慢速 0.65x", systemImage: "tortoise.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .blue))
                        }

                        if item.formalVersion != nil || item.neutralVersion != nil || item.casualVersion != nil {
                            GroupBox("三档正式度对比（正式 / 中性 / 随意）") {
                                VStack(alignment: .leading, spacing: 10) {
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
                                .padding(6)
                            }
                        }

                        if let reply = item.toneReply, !reply.isEmpty {
                            GroupBox("怎么自然回应") {
                                Text(reply).font(.system(size: 16.5))
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(6)
                            }
                        }

                        if !item.alternatives.isEmpty {
                            GroupBox("地道替代表达") {
                                VStack(alignment: .leading, spacing: 8) {
                                    ForEach(item.alternatives, id: \.self) { alt in
                                        HStack {
                                            Text("• \(alt)").font(.system(size: 16.5))
                                                .speakable(alt, vm: vm)
                                            Spacer()
                                            Button { vm.speak(alt) } label: {
                                                Image(systemName: "speaker.wave.2")
                                                    .font(.system(size: 15))
                                            }
                                            .buttonStyle(.borderless)
                                            .handCursor()
                                        }
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }

                        if let chErr = item.chinglishError, !chErr.isEmpty {
                            GroupBox("中式英语避坑") {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text("⚠ \(chErr)").font(.system(size: 16.5)).foregroundStyle(Color.orange)
                                    if let corr = item.correctExpression, !corr.isEmpty {
                                        Text("✓ 地道说法：\(corr)").font(.system(size: 16.5, weight: .semibold)).foregroundStyle(Color.green)
                                            .speakable(corr, vm: vm)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }

                        if let wnt = item.whenNotToUse, !wnt.isEmpty {
                            GroupBox("何时不要使用") {
                                Text(wnt).font(.system(size: 16)).foregroundStyle(.secondary)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(6)
                            }
                        }

                        if let rounds = item.dialogueRounds, !rounds.isEmpty {
                            GroupBox("多角色实战对话（\(rounds.count) 轮）") {
                                VStack(alignment: .leading, spacing: 10) {
                                    ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                                        HStack(alignment: .top, spacing: 10) {
                                            Text(round.name)
                                                .font(.system(size: 14.5, weight: .bold))
                                                .foregroundStyle(round.speaker == "A" ? Color.blue : Color.orange)
                                                .frame(width: 48, alignment: .leading)
                                            VStack(alignment: .leading, spacing: 3) {
                                                Text(round.en).font(.system(size: 16.5, weight: .medium))
                                                    .speakable(round.en, vm: vm)
                                                Text(round.zh).font(.system(size: 15)).foregroundStyle(.secondary)
                                            }
                                            Spacer()
                                            Button { vm.speak(round.en) } label: {
                                                Image(systemName: "speaker.wave.2")
                                                    .font(.system(size: 15))
                                            }
                                            .buttonStyle(.borderless)
                                            .handCursor()
                                        }
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        } else {
                            GroupBox("情景小对话") {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text("A: \(item.dialogue.speakerA)")
                                        .font(.system(size: 16.5, weight: .medium))
                                        .speakable(item.dialogue.speakerA, vm: vm)
                                    Text(item.dialogue.speakerAZh).font(.system(size: 15)).foregroundStyle(.secondary)
                                    Divider()
                                    Text("B: \(item.dialogue.speakerB)")
                                        .font(.system(size: 16.5, weight: .medium))
                                        .speakable(item.dialogue.speakerB, vm: vm)
                                    Text(item.dialogue.speakerBZh).font(.system(size: 15)).foregroundStyle(.secondary)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(6)
                            }
                        }

                        if !item.mistakeTip.isEmpty {
                            GroupBox("易错与记忆提示") {
                                Text(item.mistakeTip).font(.system(size: 16))
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(6)
                            }
                        }
                    }
                    .padding(28)
                    .frame(maxWidth: 740, alignment: .leading)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 22, style: .continuous))

                    HStack(spacing: 12) {
                        Button {
                            cardIndex = (safeIdx - 1 + list.count) % list.count
                        } label: {
                            Label("上一句", systemImage: "chevron.left")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))

                        Button("不熟 · 稍后重学") {
                            Task {
                                await vm.rateItem(id: item.id, type: "phrase", isCorrect: false)
                                cardIndex = (safeIdx + 1) % list.count
                            }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .orange, large: true))

                        Button("认识 · 加入巩固") {
                            Task {
                                await vm.rateItem(id: item.id, type: "phrase", isCorrect: true)
                                cardIndex = (safeIdx + 1) % list.count
                            }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))

                        Button {
                            cardIndex = (safeIdx + 1) % list.count
                        } label: {
                            Label("下一句", systemImage: "chevron.right")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                    }
                }
                .padding(24)
                .frame(maxWidth: .infinity)
            }
        }
        .background(StudioBackdrop(tint: .orange))
        .onAppear { syncInspectorToCurrentCard() }
    }

    private func registerRow(label: String, text: String, tint: Color) -> some View {
        HStack(alignment: .center, spacing: 10) {
            Text(label)
                .font(.system(size: 13.5, weight: .bold))
                .padding(.horizontal, 8)
                .padding(.vertical, 2.5)
                .background(tint.opacity(0.14), in: Capsule())
                .foregroundStyle(tint)
                .frame(width: 48)
            Text(text).font(.system(size: 16.5))
                .speakable(text, vm: vm)
            Spacer()
            Button { vm.speak(text) } label: {
                Image(systemName: "speaker.wave.2")
                    .font(.system(size: 15))
            }
            .buttonStyle(.borderless)
            .handCursor()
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
    @State private var isBackExpanded: Bool = false
    @State private var reviewMode: ReviewMode = .enToZh
    @State private var sessionStreak: Int = 0
    @State private var toastText: String?
    @State private var toastTint: Color = .green
    @State private var toastTriggerID: Int = 0

    private func showToast(_ text: String, tint: Color) {
        toastText = text
        toastTint = tint
        toastTriggerID += 1
        let captured = toastTriggerID
        Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(1300))
            if toastTriggerID == captured {
                withAnimation(.easeOut(duration: 0.25)) {
                    toastText = nil
                }
            }
        }
    }

    public var body: some View {
        let queue = vm.dueReviewItems
        ZStack {
            StudioBackdrop(tint: showAnswer ? .indigo : .green)

            ScrollView {
                VStack(spacing: 22) {
                    HStack(spacing: 12) {
                        MacSegmentedTabBar(selection: $vm.reviewScope)
                        Spacer()
                        Text("本轮 \(queue.count) 条")
                            .font(.system(size: 15.5, weight: .semibold, design: .rounded).monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: 720)

                    if queue.isEmpty {
                        ContentUnavailableView(
                            vm.reviewScope == .imported
                                ? "暂无已导入词条"
                                : (vm.reviewScope == .bookmarked ? "生词本还是空的" : "今日复习已清零"),
                            systemImage: vm.reviewScope == .bookmarked ? "star" : "checkmark.seal.fill",
                            description: Text(
                                vm.reviewScope == .imported
                                    ? "导入单词或短语后，会自动出现在这里供你优先复习。"
                                    : (vm.reviewScope == .bookmarked ? "在单词或短语右上角点星星即可加入生词本。" : "所有记忆曲线词条均处于巩固期内。")
                            )
                        )
                        .padding(.top, 48)
                    } else if vm.currentReviewIndex >= queue.count {
                        VStack(spacing: 18) {
                            Image(systemName: "checkmark.seal.fill")
                                .font(.system(size: 62))
                                .foregroundStyle(Color.green)
                            Text("本轮复习大通关！")
                                .font(.system(size: 32, weight: .bold, design: .rounded))
                            Text("你已完成本轮 \(queue.count) 个记忆曲线词条的巩固，太棒了！")
                                .font(.system(size: 17))
                                .foregroundStyle(.secondary)
                            Button("刷新下一轮复习队列") {
                                showAnswer = false
                                isBackExpanded = false
                                sessionStreak = 0
                                vm.refreshDueReviewItems(resetIndex: true)
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                        }
                        .padding(44)
                        .frame(maxWidth: 640)
                        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
                        .shadow(color: Color.green.opacity(0.14), radius: 22, y: 10)
                        .padding(.top, 44)
                    } else {
                        let current = queue[vm.currentReviewIndex]
                        HStack(spacing: 12) {
                            Text("复习进度：\(vm.currentReviewIndex + 1) / \(queue.count)")
                                .font(.system(size: 16, weight: .semibold, design: .rounded).monospacedDigit())
                                .foregroundStyle(.secondary)
                            Spacer()
                            MacSegmentedTabBar(selection: $reviewMode)
                            if sessionStreak >= 2 {
                                Label("连胜 \(sessionStreak)", systemImage: "flame.fill")
                                    .font(.system(size: 15, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.orange)
                                    .padding(.horizontal, 11)
                                    .padding(.vertical, 5)
                                    .background(Color.orange.opacity(0.14), in: Capsule())
                            }
                            Button("刷新") {
                                showAnswer = false
                                isBackExpanded = false
                                vm.refreshDueReviewItems(resetIndex: true)
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        }
                        .frame(maxWidth: 720)

                        ProgressView(value: Double(vm.currentReviewIndex), total: Double(max(1, queue.count)))
                            .tint(Color.green)
                            .frame(maxWidth: 720)

                        // Real 3D FlipCard across all 3 review modes — expands smoothly on back to scroll full details!
                        FlipCard3D(
                            isFlipped: $showAnswer,
                            height: (showAnswer && isBackExpanded) ? 600 : 395,
                            maxWidth: 720,
                            cornerRadius: 28,
                            frontTint: .blue,
                            backTint: .indigo,
                            onFlip: { flipped in
                                vm.sfx.play(.tap)
                                if flipped {
                                    vm.speak(current.title)
                                } else {
                                    isBackExpanded = false
                                }
                            },
                            front: {
                                reviewFront(current: current)
                            },
                            back: {
                                reviewBack(current: current)
                            }
                        )
                        .id("\(current.id)-\(reviewMode.rawValue)")
                        .transition(.asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .move(edge: .leading).combined(with: .opacity)))

                        HStack(spacing: 14) {
                            Button {
                                rateReview(current: current, rating: .again)
                            } label: {
                                Label("1 · 忘了重学", systemImage: "arrow.counterclockwise")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .orange, large: true))
                            .keyboardShortcut("1", modifiers: [])

                            Button {
                                rateReview(current: current, rating: .good)
                            } label: {
                                Label("2 · 记得巩固", systemImage: "checkmark.circle.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                            .keyboardShortcut("2", modifiers: [])

                            Button {
                                rateReview(current: current, rating: .easy)
                            } label: {
                                Label("3 · 太熟了 (7天+)", systemImage: "bolt.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .green, large: true))
                            .keyboardShortcut("3", modifiers: [])
                        }

                        // Hidden F & Space shortcuts for smooth keyboard flipping & audio
                        HStack {
                            Button("") {
                                withAnimation(.spring(response: 0.54, dampingFraction: 0.76)) {
                                    showAnswer.toggle()
                                    if !showAnswer { isBackExpanded = false }
                                }
                                vm.sfx.play(.tap)
                            }
                            .keyboardShortcut("f", modifiers: [])
                            Button("") {
                                vm.speak(current.title, slowOverride: false)
                            }
                            .keyboardShortcut(.space, modifiers: [])
                        }
                        .opacity(0)
                        .frame(width: 0, height: 0)
                        .allowsHitTesting(false)

                        let rec = vm.profile.srsRecords[current.id]
                        let status = SRSEngine.status(for: rec)
                        let acc = SRSEngine.accuracyPercent(for: rec)
                        let nextAgain = SRSEngine.previewNextInterval(record: rec, rating: .again)
                        let nextGood = SRSEngine.previewNextInterval(record: rec, rating: .good)
                        let nextEasy = SRSEngine.previewNextInterval(record: rec, rating: .easy)
                        HStack(spacing: 22) {
                            VStack(alignment: .leading, spacing: 5) {
                                Text("阶段：\(status.label)")
                                    .font(.system(size: 16, weight: .bold, design: .rounded))
                                Text("掌握度 \(rec?.mastery ?? 0)/5 · 正确率 \(acc)%")
                                    .font(.system(size: 15).monospacedDigit())
                                    .foregroundStyle(.secondary)
                            }
                            Divider().frame(height: 44)
                            VStack(alignment: .leading, spacing: 4) {
                                Text("按 1：\(nextAgain.label)").font(.system(size: 15, weight: .medium)).foregroundStyle(Color.orange)
                                Text("按 2：\(nextGood.label)").font(.system(size: 15, weight: .medium)).foregroundStyle(Color.blue)
                                Text("按 3：\(nextEasy.label)").font(.system(size: 15, weight: .medium)).foregroundStyle(Color.green)
                            }
                            Spacer()
                        }
                        .padding(18)
                        .frame(maxWidth: 720)
                        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    }
                }
                .padding(28)
                .frame(maxWidth: .infinity)
            }
            .overlay(alignment: .top) {
                if let toastText {
                    CelebrationToast(message: toastText, tint: toastTint, triggerID: toastTriggerID)
                        .padding(.top, 82)
                        .transition(.scale(scale: 0.7).combined(with: .opacity))
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .onChange(of: reviewMode) { _, _ in
            showAnswer = false
            isBackExpanded = false
        }
        .onChange(of: vm.reviewScope) { _, _ in
            showAnswer = false
            isBackExpanded = false
            vm.refreshDueReviewItems(resetIndex: true)
        }
        .onChange(of: vm.currentReviewIndex) { _, _ in
            isBackExpanded = false
        }
    }

    private func reviewFront(current: ReviewQueueEntry) -> some View {
        VStack(spacing: 14) {
            HStack(spacing: 8) {
                Text(current.type == "phrase" ? "短语表达" : "核心单词")
                    .font(.system(size: 14, weight: .bold, design: .rounded))
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(Color.primary.opacity(0.07), in: Capsule())
                Text(reviewMode.rawValue)
                    .font(.system(size: 14, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.blue)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(Color.blue.opacity(0.12), in: Capsule())
            }
            .padding(.top, 26)

            Spacer()

            if reviewMode == .enToZh {
                Text(current.title)
                    .font(.system(size: 46, weight: .bold, design: .rounded))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.7)
                    .padding(.horizontal, 28)
                    .speakable(current.title, vm: vm)
                if !current.ipa.isEmpty {
                    Text(current.ipa)
                        .font(.system(size: 20, weight: .medium))
                        .foregroundStyle(.secondary)
                }
                Button {
                    vm.speak(current.title)
                } label: {
                    Label("朗读发音 (Space)", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
            } else if reviewMode == .zhToEn {
                Text(current.subtitle)
                    .font(.system(size: 40, weight: .bold, design: .rounded))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 28)
                if !current.contextHint.isEmpty {
                    Text("语境提示：\(current.contextHint)")
                        .font(.system(size: 17))
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 36)
                }
                Text("先大声试着说出英文（不要只在脑子里过），再点卡片翻面核对！")
                    .font(.system(size: 15.5, weight: .semibold))
                    .foregroundStyle(Color.orange)

                let isRec = vm.recognizer.isRecording && vm.recognizer.activeTargetID == "rev-\(current.id)"
                Button {
                    vm.recognizer.toggleRecording(
                        targetID: "rev-\(current.id)",
                        expectedText: current.title,
                        accent: vm.profile.voiceAccent
                    )
                } label: {
                    Label(isRec ? "停止并核对发音" : "开口试说（离线识别）", systemImage: isRec ? "stop.circle.fill" : "mic.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: isRec ? .red : .orange, prominent: true))

                if vm.recognizer.activeTargetID == "rev-\(current.id)", let score = vm.recognizer.lastScore {
                    Text("识别得分：\(score.scorePercent) 分 · \(score.ratingLabel)")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(score.scorePercent >= 70 ? Color.green : Color.orange)
                }
            } else {
                Button {
                    vm.speak(current.title, slowOverride: false)
                } label: {
                    Label("播放原声盲听 (Space)", systemImage: "ear.and.waveform")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))

                Button {
                    vm.speak(current.title, slowOverride: true)
                } label: {
                    Label("慢速听一遍 (0.65x)", systemImage: "tortoise.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .blue))

                Text("只用耳朵听意思，不看文字！")
                    .font(.system(size: 16, weight: .medium))
                    .foregroundStyle(.secondary)
                    .padding(.top, 4)
            }

            Spacer()

            Text("点击卡片任意位置翻转查看完整词条详解（或按 F）")
                .font(.system(size: 14.5, weight: .medium, design: .rounded))
                .foregroundStyle(Color.accentColor.opacity(0.88))
                .padding(.horizontal, 16)
                .padding(.vertical, 7)
                .background(Color.accentColor.opacity(0.09), in: Capsule())
                .padding(.bottom, 22)
        }
    }

    private func reviewBack(current: ReviewQueueEntry) -> some View {
        let matchedVocab = current.type == "vocab" ? vm.allVocabWords.first { $0.id == current.id } : nil
        let matchedPhrase = current.type == "phrase" ? vm.allPhrases.first { $0.id == current.id } : nil

        return VStack(spacing: 0) {
            HStack(alignment: .center, spacing: 10) {
                if let w = matchedVocab {
                    Text(w.emoji).font(.system(size: 32))
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(current.title)
                        .font(.system(size: 22, weight: .bold, design: .rounded))
                        .lineLimit(1)
                        .speakable(current.title, vm: vm)
                    if !current.ipa.isEmpty {
                        Text(current.ipa)
                            .font(.system(size: 15))
                            .foregroundStyle(.secondary)
                    }
                }
                Spacer()
                Button {
                    vm.speak(current.title)
                } label: {
                    Image(systemName: "speaker.wave.2.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                .help("朗读发音")
                Button {
                    vm.speakShadowing(current.title)
                } label: {
                    Label("跟读", systemImage: "waveform")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .purple))
                Button {
                    withAnimation(.spring(response: 0.54, dampingFraction: 0.76)) {
                        isBackExpanded = false
                        showAnswer = false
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
                VStack(alignment: .leading, spacing: 14) {
                    Text(current.subtitle)
                        .font(.system(size: 28, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.indigo)
                        .frame(maxWidth: .infinity, alignment: .center)
                        .padding(.top, 4)

                    if let word = matchedVocab {
                        reviewVocabDetails(word)
                    } else if let phrase = matchedPhrase {
                        reviewPhraseDetails(phrase)
                    } else if !current.contextHint.isEmpty {
                        Text(current.contextHint)
                            .font(.system(size: 16.5))
                            .foregroundStyle(.secondary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    reviewSRSStatusCard(id: current.id)
                }
                .padding(.horizontal, 26)
                .padding(.vertical, 14)
            }
        }
    }

    @ViewBuilder
    private func reviewVocabDetails(_ word: VocabItem) -> some View {
        let syns = word.synonyms ?? []
        let ants = word.antonyms ?? []

        if !word.example.isEmpty {
            reviewExampleBox(title: "核心例句 1", en: word.example, zh: word.exampleZh)
        }
        if let ex2 = word.example2, !ex2.isEmpty {
            reviewExampleBox(title: "拓展例句 2", en: ex2, zh: word.example2Zh ?? "")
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
                    .font(.system(size: 16.5, weight: .semibold))
                    .speakable(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "), vm: vm)
                Spacer()
                Button {
                    vm.speak(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "))
                } label: {
                    Image(systemName: "speaker.wave.2")
                }
                .buttonStyle(.borderless)
                .handCursor()
            }
            .padding(12)
            .background(Color.blue.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        if !syns.isEmpty || !ants.isEmpty {
            VStack(alignment: .leading, spacing: 8) {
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
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: "lightbulb.fill").foregroundStyle(Color.orange).padding(.top, 2)
                Text(word.confusableTip).font(.system(size: 16))
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.orange.opacity(0.09), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        if let extraThemes = word.themes, !extraThemes.isEmpty {
            Text("关联主题：\(extraThemes.joined(separator: " · "))")
                .font(.system(size: 15))
                .foregroundStyle(.secondary)
        }
    }

    @ViewBuilder
    private func reviewPhraseDetails(_ item: PhraseItem) -> some View {
        Text("使用场景：\(item.scene) · 语体：\(item.register)")
            .font(.system(size: 15.5))
            .foregroundStyle(.secondary)

        if item.formalVersion != nil || item.neutralVersion != nil || item.casualVersion != nil {
            VStack(alignment: .leading, spacing: 8) {
                Text("三档正式度对比").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.indigo)
                if let v = item.formalVersion, !v.isEmpty {
                    reviewRegisterRow(label: "正式", text: v, tint: .indigo)
                }
                if let v = item.neutralVersion, !v.isEmpty {
                    reviewRegisterRow(label: "中性", text: v, tint: .blue)
                }
                if let v = item.casualVersion, !v.isEmpty {
                    reviewRegisterRow(label: "随意", text: v, tint: .orange)
                }
            }
            .padding(12)
            .background(Color.primary.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if let reply = item.toneReply, !reply.isEmpty {
            VStack(alignment: .leading, spacing: 4) {
                Text("怎么自然回应").font(.system(size: 14, weight: .bold)).foregroundStyle(.blue)
                Text(reply).font(.system(size: 16))
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.blue.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if !item.alternatives.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                Text("地道替代表达").font(.system(size: 14, weight: .bold)).foregroundStyle(.secondary)
                ForEach(item.alternatives, id: \.self) { alt in
                    HStack {
                        Text("• \(alt)").font(.system(size: 16)).speakable(alt, vm: vm)
                        Spacer()
                        Button { vm.speak(alt) } label: { Image(systemName: "speaker.wave.2") }
                            .buttonStyle(.borderless)
                            .handCursor()
                    }
                }
            }
            .padding(12)
            .background(Color.primary.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if let chErr = item.chinglishError, !chErr.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                Text("中式英语避坑").font(.system(size: 14, weight: .bold)).foregroundStyle(.orange)
                Text("⚠ \(chErr)").font(.system(size: 15.5)).foregroundStyle(.orange)
                if let corr = item.correctExpression, !corr.isEmpty {
                    Text("✓ 地道说法：\(corr)").font(.system(size: 16, weight: .semibold)).foregroundStyle(.green)
                        .speakable(corr, vm: vm)
                }
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.orange.opacity(0.09), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if let wnt = item.whenNotToUse, !wnt.isEmpty {
            VStack(alignment: .leading, spacing: 4) {
                Text("何时不要使用").font(.system(size: 14, weight: .bold)).foregroundStyle(.secondary)
                Text(wnt).font(.system(size: 15.5)).foregroundStyle(.secondary)
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.primary.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if let rounds = item.dialogueRounds, !rounds.isEmpty {
            VStack(alignment: .leading, spacing: 8) {
                Text("多角色实战对话（\(rounds.count) 轮）").font(.system(size: 14, weight: .bold)).foregroundStyle(.secondary)
                ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                    HStack(alignment: .top, spacing: 8) {
                        Text(round.name)
                            .font(.system(size: 14, weight: .bold))
                            .foregroundStyle(round.speaker == "A" ? Color.blue : Color.orange)
                            .frame(width: 46, alignment: .leading)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(round.en).font(.system(size: 16, weight: .medium)).speakable(round.en, vm: vm)
                            Text(round.zh).font(.system(size: 14.5)).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Button { vm.speak(round.en) } label: { Image(systemName: "speaker.wave.2") }
                            .buttonStyle(.borderless)
                            .handCursor()
                    }
                }
            }
            .padding(12)
            .background(Color.primary.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        } else {
            VStack(alignment: .leading, spacing: 6) {
                Text("情景小对话").font(.system(size: 14, weight: .bold)).foregroundStyle(.secondary)
                Text("A: \(item.dialogue.speakerA)").font(.system(size: 16, weight: .medium)).speakable(item.dialogue.speakerA, vm: vm)
                Text(item.dialogue.speakerAZh).font(.system(size: 14.5)).foregroundStyle(.secondary)
                Divider()
                Text("B: \(item.dialogue.speakerB)").font(.system(size: 16, weight: .medium)).speakable(item.dialogue.speakerB, vm: vm)
                Text(item.dialogue.speakerBZh).font(.system(size: 14.5)).foregroundStyle(.secondary)
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.primary.opacity(0.04), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }

        if !item.mistakeTip.isEmpty {
            VStack(alignment: .leading, spacing: 4) {
                Text("易错与记忆提示").font(.system(size: 14, weight: .bold)).foregroundStyle(.orange)
                Text(item.mistakeTip).font(.system(size: 15.5))
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.orange.opacity(0.08), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
    }

    private func reviewExampleBox(title: String, en: String, zh: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            VStack(alignment: .leading, spacing: 4) {
                Text(title).font(.system(size: 13.5, weight: .bold)).foregroundStyle(.secondary)
                Text(en).font(.system(size: 17.5, weight: .semibold)).speakable(en, vm: vm)
                if !zh.isEmpty {
                    Text(zh).font(.system(size: 15.5)).foregroundStyle(.secondary)
                }
            }
            Spacer()
            HStack(spacing: 8) {
                Button { vm.speak(en, slowOverride: false) } label: {
                    Image(systemName: "speaker.wave.2.fill").font(.system(size: 15.5)).foregroundStyle(Color.accentColor)
                }
                .buttonStyle(.plain)
                .handCursor()
                Button { vm.speak(en, slowOverride: true) } label: {
                    Image(systemName: "tortoise.fill").font(.system(size: 15.5)).foregroundStyle(Color.secondary)
                }
                .buttonStyle(.plain)
                .handCursor()
            }
            .padding(.top, 16)
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.primary.opacity(0.045), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func reviewRegisterRow(label: String, text: String, tint: Color) -> some View {
        HStack(spacing: 8) {
            Text(label)
                .font(.system(size: 13, weight: .bold))
                .padding(.horizontal, 8)
                .padding(.vertical, 2)
                .background(tint.opacity(0.14), in: Capsule())
                .foregroundStyle(tint)
                .frame(width: 46)
            Text(text).font(.system(size: 16)).speakable(text, vm: vm)
            Spacer()
            Button { vm.speak(text) } label: { Image(systemName: "speaker.wave.2") }
                .buttonStyle(.borderless)
                .handCursor()
        }
    }

    private func reviewSRSStatusCard(id: String) -> some View {
        let record = vm.profile.srsRecords[id]
        let status = SRSEngine.status(for: record)
        let acc = SRSEngine.accuracyPercent(for: record)
        let nextRight = SRSEngine.previewNextInterval(record: record, isCorrect: true)
        return VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("艾宾浩斯记忆状态").font(.system(size: 14.5, weight: .bold)).foregroundStyle(.indigo)
                Spacer()
                Text("下次巩固：\(nextRight.label)").font(.system(size: 14.5, weight: .semibold)).foregroundStyle(.green)
            }
            ProgressView(value: Double(record?.mastery ?? 0), total: 5.0).tint(.indigo)
            HStack {
                Text("阶段：\(status.label) · 掌握度 \(record?.mastery ?? 0)/5 · 正确率 \(acc)%")
                    .font(.system(size: 14.5).monospacedDigit())
                    .foregroundStyle(.secondary)
                Spacer()
                Text("答对 \(record?.correctCount ?? 0) / 答错 \(record?.wrongCount ?? 0)")
                    .font(.system(size: 14.5).monospacedDigit())
                    .foregroundStyle(.secondary)
            }
        }
        .padding(12)
        .background(Color.indigo.opacity(0.07), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func rateReview(current: ReviewQueueEntry, rating: SRSRating) {
        switch rating {
        case .again:
            sessionStreak = 0
            vm.sfx.play(.tap)
            showToast("没关系，2 分钟后再帮你复习", tint: .orange)
        case .good:
            sessionStreak += 1
            vm.sfx.play(.correct)
            showToast(sessionStreak >= 3 ? "连胜 \(sessionStreak) 条！太强了 +6 XP" : "巩固成功 +6 XP", tint: .blue)
        case .easy:
            sessionStreak += 1
            vm.sfx.play(.fanfare)
            showToast("秒杀！7 天后再见 +8 XP", tint: .green)
        }
        withAnimation(.spring(response: 0.34, dampingFraction: 0.8)) {
            showAnswer = false
            isBackExpanded = false
            vm.currentReviewIndex += 1
        }
        Task {
            await vm.rateItem(id: current.id, type: current.type, rating: rating)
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
                let isSelected = active?.id == item.id
                VStack(alignment: .leading, spacing: 3) {
                    Text(item.titleZh)
                        .font(.system(size: 17, weight: .semibold, design: .rounded))
                        .foregroundStyle(isSelected ? Color.white : Color.primary)
                    Text("\(item.speaker) · \(item.yearAndPlace)")
                        .font(.system(size: 14))
                        .foregroundStyle(isSelected ? Color.white.opacity(0.86) : Color.secondary)
                        .lineLimit(1)
                }
                .interactiveListRow(isSelected: isSelected, tint: .indigo)
                .listRowBackground(Color.clear)
                .listRowSeparator(.hidden)
                .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
                .tag(item.id)
            }
            .listStyle(.plain)
            .frame(width: 280)

            Divider()

            if let speech = active {
                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        HStack {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(speech.titleEn)
                                    .font(.title2.bold())
                                    .speakable(speech.titleEn, vm: vm)
                                Text("\(speech.speakerZh) · \(speech.yearAndPlace)")
                                    .font(.system(size: 16))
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
                            .buttonStyle(TactilePillButtonStyle(tint: .indigo, prominent: true))
                            .disabled(vm.isFetchingAPI)
                        }

                        let paragraphs = vm.cachedFullSpeeches[speech.id] ?? speech.passages
                        ForEach(paragraphs) { p in
                            GroupBox(p.sectionLabel) {
                                VStack(alignment: .leading, spacing: 10) {
                                    Text(p.en)
                                        .font(.system(size: 17.5, weight: .medium))
                                        .speakable(p.en, vm: vm)
                                    Text(p.zh)
                                        .font(.system(size: 15.5))
                                        .foregroundStyle(.secondary)
                                    Button {
                                        vm.speak(p.en)
                                    } label: {
                                        Label("朗读本段", systemImage: "play.fill")
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .indigo))
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(8)
                            }
                        }
                    }
                    .padding(24)
                }
                .background(StudioBackdrop(tint: .indigo))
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
                            HStack(spacing: 10) {
                                Text(w.emoji).font(.system(size: 22))
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(w.word)
                                        .font(.system(size: 17, weight: .semibold, design: .rounded))
                                        .foregroundStyle(isSelected ? Color.white : Color.primary)
                                    Text(w.meaning)
                                        .font(.system(size: 14.5))
                                        .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                                        .lineLimit(1)
                                }
                                Spacer()
                                Text(w.theme)
                                    .font(.system(size: 13))
                                    .foregroundStyle(isSelected ? Color.white.opacity(0.82) : Color.secondary)
                            }
                            .interactiveListRow(isSelected: isSelected, tint: .accentColor)
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                            .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
                            .tag(key)
                        }
                    }
                }

                if !phraseSlice.isEmpty {
                    Section("短语匹配 (\(matchedPhrases.count))") {
                        ForEach(phraseSlice) { p in
                            let key = "p:\(p.id)"
                            let isSelected = activeKey == key
                            VStack(alignment: .leading, spacing: 3) {
                                Text(p.en)
                                    .font(.system(size: 17, weight: .semibold, design: .rounded))
                                    .foregroundStyle(isSelected ? Color.white : Color.primary)
                                    .lineLimit(1)
                                Text(p.zh)
                                    .font(.system(size: 14.5))
                                    .foregroundStyle(isSelected ? Color.white.opacity(0.92) : Color.secondary)
                                    .lineLimit(1)
                            }
                            .interactiveListRow(isSelected: isSelected, tint: .accentColor)
                            .listRowBackground(Color.clear)
                            .listRowSeparator(.hidden)
                            .listRowInsets(EdgeInsets(top: 2, leading: 6, bottom: 2, trailing: 6))
                            .tag(key)
                        }
                    }
                }
            }
            .listStyle(.plain)
            .frame(width: 355)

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
            .background(StudioBackdrop(tint: .blue))
        }
    }
}

public struct VocabDetailCardView: View {
    @Bindable var vm: AppViewModel
    let word: VocabItem
    var onOpenFlashcard: (() -> Void)? = nil
    @State private var confirmDelete: Bool = false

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

        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .top, spacing: 16) {
                Text(word.emoji).font(.system(size: 56))
                VStack(alignment: .leading, spacing: 6) {
                    HStack(spacing: 10) {
                        Text(word.word)
                            .font(.system(size: 40, weight: .bold, design: .rounded))
                            .speakable(word.word, vm: vm)
                        Text(word.ipa)
                            .font(.system(size: 20))
                            .foregroundStyle(.secondary)
                        Text(word.pos)
                            .font(.system(size: 16, weight: .medium))
                            .foregroundStyle(.secondary)
                    }
                    HStack(spacing: 8) {
                        if let cefr = word.cefr, !cefr.isEmpty {
                            Text(cefr)
                                .font(.system(size: 13, weight: .bold, design: .rounded))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3)
                                .background(Color.indigo.opacity(0.14), in: Capsule())
                                .foregroundStyle(Color.indigo)
                        }
                        if let tier = word.freqTier, !tier.isEmpty {
                            Text(tier)
                                .font(.system(size: 13, weight: .medium))
                                .padding(.horizontal, 9)
                                .padding(.vertical, 3)
                                .background(Color.secondary.opacity(0.14), in: Capsule())
                        }
                        Text(word.theme)
                            .font(.system(size: 13, weight: .medium))
                            .padding(.horizontal, 9)
                            .padding(.vertical, 3)
                            .background(Color.blue.opacity(0.12), in: Capsule())
                            .foregroundStyle(Color.blue)
                        Text(status.label)
                            .font(.system(size: 13, weight: .semibold))
                            .padding(.horizontal, 9)
                            .padding(.vertical, 3)
                            .background(Color.green.opacity(0.12), in: Capsule())
                            .foregroundStyle(Color.green)
                    }
                }
                Spacer()
                if word.isCustomImported == true {
                    if confirmDelete {
                        HStack(spacing: 6) {
                            Button("确认删除") {
                                confirmDelete = false
                                Task { await vm.deleteCustomVocab(id: word.id) }
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .red, prominent: true))
                            Button("取消") {
                                confirmDelete = false
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        }
                    } else {
                        Button {
                            confirmDelete = true
                        } label: {
                            Image(systemName: "trash")
                                .font(.system(size: 16))
                                .foregroundStyle(Color.red)
                        }
                        .buttonStyle(.plain)
                        .handCursor()
                        .help("删除此自定义单词")
                    }
                }
                Button {
                    Task { await vm.toggleBookmarkVocab(word.id) }
                } label: {
                    Image(systemName: vm.profile.bookmarkedVocab.contains(word.id) ? "star.fill" : "star")
                        .font(.system(size: 24))
                        .foregroundStyle(Color.orange)
                }
                .buttonStyle(.plain)
                .handCursor()
                .help("收藏或取消收藏")
            }

            Text(word.meaning)
                .font(.system(size: 26, weight: .bold, design: .rounded))
                .foregroundStyle(Color.accentColor)

            HStack(spacing: 12) {
                Button { vm.speak(word.word, slowOverride: false) } label: {
                    Label("标准朗读", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))

                Button { vm.speak(word.word, slowOverride: true) } label: {
                    Label("慢速 0.65x", systemImage: "tortoise.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .blue))

                if let onOpenFlashcard {
                    Button {
                        onOpenFlashcard()
                    } label: {
                        Label("3D 翻卡记忆", systemImage: "rectangle.portrait.on.rectangle.portrait")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .indigo))
                }

                Spacer()

                Button("不熟重学") {
                    vm.sfx.play(.tap)
                    Task { await vm.rateItem(id: word.id, type: "vocab", rating: .again) }
                }
                .buttonStyle(TactilePillButtonStyle(tint: .orange))

                Button("认识巩固") {
                    vm.sfx.play(.correct)
                    Task { await vm.rateItem(id: word.id, type: "vocab", rating: .good) }
                }
                .buttonStyle(TactilePillButtonStyle(tint: .green, prominent: true))
            }

            if !word.example.isEmpty {
                GroupBox("核心例句 1") {
                    HStack(alignment: .top, spacing: 10) {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(word.example).font(.system(size: 18, weight: .medium))
                                .speakable(word.example, vm: vm)
                            Text(word.exampleZh).font(.system(size: 16)).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Button { vm.speak(word.example, slowOverride: false) } label: {
                            Image(systemName: "speaker.wave.2.fill").font(.system(size: 16))
                        }
                        .buttonStyle(.borderless)
                        .handCursor()
                        Button { vm.speak(word.example, slowOverride: true) } label: {
                            Image(systemName: "tortoise.fill").font(.system(size: 16))
                        }
                        .buttonStyle(.borderless)
                        .handCursor()
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if let ex2 = word.example2, !ex2.isEmpty {
                GroupBox("拓展例句 2") {
                    HStack(alignment: .top, spacing: 10) {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(ex2).font(.system(size: 18, weight: .medium))
                                .speakable(ex2, vm: vm)
                            if let ex2Zh = word.example2Zh, !ex2Zh.isEmpty {
                                Text(ex2Zh).font(.system(size: 16)).foregroundStyle(.secondary)
                            }
                        }
                        Spacer()
                        Button { vm.speak(ex2, slowOverride: false) } label: {
                            Image(systemName: "speaker.wave.2.fill").font(.system(size: 16))
                        }
                        .buttonStyle(.borderless)
                        .handCursor()
                        Button { vm.speak(ex2, slowOverride: true) } label: {
                            Image(systemName: "tortoise.fill").font(.system(size: 16))
                        }
                        .buttonStyle(.borderless)
                        .handCursor()
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if !word.collocation.isEmpty {
                GroupBox("高频常见搭配") {
                    HStack {
                        Text(word.collocation)
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundStyle(.blue)
                            .speakable(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "), vm: vm)
                        Spacer()
                        Button {
                            vm.speak(word.collocation.components(separatedBy: " ").prefix(3).joined(separator: " "))
                        } label: {
                            Label("朗读", systemImage: "speaker.wave.2")
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .blue))
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if !syns.isEmpty || !ants.isEmpty {
                GroupBox("近义词与反义词") {
                    VStack(alignment: .leading, spacing: 10) {
                        if !syns.isEmpty {
                            HStack(spacing: 8) {
                                Text("近义：").font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary)
                                ForEach(syns, id: \.self) { s in
                                    Button(s) { vm.speak(s) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .green))
                                }
                            }
                        }
                        if !ants.isEmpty {
                            HStack(spacing: 8) {
                                Text("反义：").font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary)
                                ForEach(ants, id: \.self) { a in
                                    Button(a) { vm.speak(a) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .orange))
                                }
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if !word.confusableTip.isEmpty {
                GroupBox("易混辨析与记忆提示") {
                    Text(word.confusableTip)
                        .font(.system(size: 16.5))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                }
            }

            if let extraThemes = word.themes, !extraThemes.isEmpty {
                Text("关联主题：\(extraThemes.joined(separator: " · "))")
                    .font(.system(size: 15))
                    .foregroundStyle(.secondary)
            }

            GroupBox("艾宾浩斯记忆状态") {
                HStack(spacing: 24) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("状态：\(status.label)").font(.system(size: 16.5, weight: .semibold))
                        Text("掌握度：\(record?.mastery ?? 0) / 5 · 正确率 \(acc)%")
                            .font(.system(size: 15).monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text("下次巩固：\(nextRight.label)")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(.green)
                }
                .padding(6)
            }
        }
    }
}

public struct PhraseDetailCardView: View {
    @Bindable var vm: AppViewModel
    let item: PhraseItem
    var onOpenFullCard: (() -> Void)? = nil
    @State private var confirmDelete: Bool = false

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
                    .font(.system(size: 13.5, weight: .bold))
                    .padding(.horizontal, 9)
                    .padding(.vertical, 3.5)
                    .background(Color.blue.opacity(0.12), in: Capsule())
                    .foregroundStyle(Color.blue)
                Text("语体：\(item.register)")
                    .font(.system(size: 13.5, weight: .bold))
                    .padding(.horizontal, 9)
                    .padding(.vertical, 3.5)
                    .background(Color.orange.opacity(0.14), in: Capsule())
                    .foregroundStyle(Color.orange)
                Text(status.label)
                    .font(.system(size: 13.5, weight: .semibold))
                    .padding(.horizontal, 9)
                    .padding(.vertical, 3.5)
                    .background(Color.green.opacity(0.12), in: Capsule())
                    .foregroundStyle(Color.green)
                Spacer()
                if item.isCustomImported == true {
                    if confirmDelete {
                        HStack(spacing: 6) {
                            Button("确认删除") {
                                confirmDelete = false
                                Task { await vm.deleteCustomPhrase(id: item.id) }
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .red, prominent: true))
                            Button("取消") {
                                confirmDelete = false
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                        }
                    } else {
                        Button {
                            confirmDelete = true
                        } label: {
                            Image(systemName: "trash")
                                .font(.system(size: 16))
                                .foregroundStyle(Color.red)
                        }
                        .buttonStyle(.plain)
                        .handCursor()
                        .help("删除此自定义短语")
                    }
                }
                Button {
                    Task { await vm.toggleBookmarkPhrase(item.id) }
                } label: {
                    Image(systemName: vm.profile.bookmarkedPhrases.contains(item.id) ? "star.fill" : "star")
                        .font(.system(size: 22))
                        .foregroundStyle(Color.orange)
                }
                .buttonStyle(.plain)
                .handCursor()
            }

            Text(item.en)
                .font(.system(size: 32, weight: .bold, design: .rounded))
                .speakable(item.en, vm: vm)
            if !item.ipa.isEmpty {
                Text(item.ipa)
                    .font(.system(size: 16.5))
                    .foregroundStyle(.secondary)
            }
            Text(item.zh)
                .font(.system(size: 23, weight: .bold, design: .rounded))
                .foregroundStyle(Color.accentColor)
            Text("使用场景：\(item.scene)")
                .font(.system(size: 15))
                .foregroundStyle(.secondary)

            HStack(spacing: 10) {
                Button { vm.speak(item.en, slowOverride: false) } label: {
                    Label("标准朗读", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                Button { vm.speak(item.en, slowOverride: true) } label: {
                    Label("慢速 0.65x", systemImage: "tortoise.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .blue))
                if let onOpenFullCard {
                    Button {
                        onOpenFullCard()
                    } label: {
                        Label("专注卡片模式", systemImage: "rectangle.portrait.on.rectangle.portrait")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .indigo))
                }
                Spacer()
                Button("不熟重学") {
                    vm.sfx.play(.tap)
                    Task { await vm.rateItem(id: item.id, type: "phrase", rating: .again) }
                }
                .buttonStyle(TactilePillButtonStyle(tint: .orange))
                Button("认识巩固") {
                    vm.sfx.play(.correct)
                    Task { await vm.rateItem(id: item.id, type: "phrase", rating: .good) }
                }
                .buttonStyle(TactilePillButtonStyle(tint: .green, prominent: true))
            }

            if item.formalVersion != nil || item.neutralVersion != nil || item.casualVersion != nil {
                GroupBox("三档正式度对比（正式 / 中性 / 随意）") {
                    VStack(alignment: .leading, spacing: 10) {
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
                    .padding(6)
                }
            }

            if let reply = item.toneReply, !reply.isEmpty {
                GroupBox("怎么自然回应") {
                    Text(reply).font(.system(size: 16.5))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                }
            }

            if !item.alternatives.isEmpty {
                GroupBox("地道替代表达") {
                    VStack(alignment: .leading, spacing: 8) {
                        ForEach(item.alternatives, id: \.self) { alt in
                            HStack {
                                Text("• \(alt)").font(.system(size: 16.5))
                                    .speakable(alt, vm: vm)
                                Spacer()
                                Button { vm.speak(alt) } label: {
                                    Image(systemName: "speaker.wave.2").font(.system(size: 15))
                                }
                                .buttonStyle(.borderless)
                                .handCursor()
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if let chErr = item.chinglishError, !chErr.isEmpty {
                GroupBox("中式英语避坑") {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("⚠ \(chErr)").font(.system(size: 16.5)).foregroundStyle(.orange)
                        if let corr = item.correctExpression, !corr.isEmpty {
                            Text("✓ 地道说法：\(corr)").font(.system(size: 16.5, weight: .semibold)).foregroundStyle(.green)
                                .speakable(corr, vm: vm)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if let wnt = item.whenNotToUse, !wnt.isEmpty {
                GroupBox("何时不要使用") {
                    Text(wnt).font(.system(size: 16)).foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                }
            }

            if let rounds = item.dialogueRounds, !rounds.isEmpty {
                GroupBox("多角色实战对话（\(rounds.count) 轮）") {
                    VStack(alignment: .leading, spacing: 10) {
                        ForEach(Array(rounds.enumerated()), id: \.offset) { _, round in
                            HStack(alignment: .top, spacing: 10) {
                                Text(round.name)
                                    .font(.system(size: 14.5, weight: .bold))
                                    .foregroundStyle(round.speaker == "A" ? Color.blue : Color.orange)
                                    .frame(width: 48, alignment: .leading)
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(round.en).font(.system(size: 16.5, weight: .medium))
                                        .speakable(round.en, vm: vm)
                                    Text(round.zh).font(.system(size: 15)).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Button { vm.speak(round.en) } label: {
                                    Image(systemName: "speaker.wave.2").font(.system(size: 15))
                                }
                                .buttonStyle(.borderless)
                                .handCursor()
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            } else {
                GroupBox("情景小对话") {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("A: \(item.dialogue.speakerA)")
                            .font(.system(size: 16.5, weight: .medium))
                            .speakable(item.dialogue.speakerA, vm: vm)
                        Text(item.dialogue.speakerAZh).font(.system(size: 15)).foregroundStyle(.secondary)
                        Divider()
                        Text("B: \(item.dialogue.speakerB)")
                            .font(.system(size: 16.5, weight: .medium))
                            .speakable(item.dialogue.speakerB, vm: vm)
                        Text(item.dialogue.speakerBZh).font(.system(size: 15)).foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(6)
                }
            }

            if !item.mistakeTip.isEmpty {
                GroupBox("易错与记忆提示") {
                    Text(item.mistakeTip).font(.system(size: 16))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                }
            }
        }
    }

    private func detailRegisterRow(label: String, text: String, tint: Color) -> some View {
        HStack(alignment: .center, spacing: 10) {
            Text(label)
                .font(.system(size: 13.5, weight: .bold))
                .padding(.horizontal, 8)
                .padding(.vertical, 2.5)
                .background(tint.opacity(0.14), in: Capsule())
                .foregroundStyle(tint)
                .frame(width: 48)
            Text(text).font(.system(size: 16.5))
                .speakable(text, vm: vm)
            Spacer()
            Button { vm.speak(text) } label: {
                Image(systemName: "speaker.wave.2").font(.system(size: 15))
            }
            .buttonStyle(.borderless)
            .handCursor()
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
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))

                    Button {
                        vm.speech.refreshVoices()
                    } label: {
                        Label("刷新音色列表（\(vm.speech.availableEnglishVoices.count)）", systemImage: "arrow.clockwise")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                }

                Text("提示：可在 macOS「系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音」下载更多带 ★ 的增强型或 Siri 英文音色，完成后点击刷新。")
                    .font(.system(size: 14.5))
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

            Section("学习概览与打卡热力图") {
                LabeledContent("学习者昵称", value: vm.profile.nickname)
                LabeledContent("累计 XP", value: "\(vm.profile.xp)")
                LabeledContent("连续学习天数", value: "\(vm.profile.streakDays) 天")
                LabeledContent("今日学习活动", value: "\(vm.todayActivityCount) 次")
                LabeledContent("生词本收藏", value: "\(vm.totalBookmarkedCount) 条")
                LabeledContent("词库总词汇", value: "\(vm.allVocabWords.count)（自定义 \(vm.profile.customVocabWords.count)）")
                LabeledContent("口语总表达", value: "\(vm.allPhrases.count)（自定义 \(vm.profile.customPhrases.count)）")
                LabeledContent("已记录 SRS 记忆曲线", value: "\(vm.profile.srsRecords.count) 条")
                ActivityHeatmapCard(vm: vm)
                    .padding(.vertical, 6)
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
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                    .accessibilityHint("将本地全部进度、复习记录、自定义词条与游戏高分导出为兼容网页版的 JSON 备份文件")

                    Button("导入备份文件 (.json)") {
                        importBackup()
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                    .accessibilityHint("导入网页版或 macOS 版导出的 JSON 备份文件")
                }
                if let msg = backupMessage {
                    Text(msg)
                        .font(.system(size: 15.5))
                        .foregroundStyle(.secondary)
                }
            }

            Section("快捷工具与词条管理") {
                HStack(spacing: 12) {
                    Button("打开迷你置顶背词卡 (⌘⇧M)") {
                        openWindow(id: "mini-flashcard")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))

                    Button("打开词条导入中心（CSV / TSV / JSON）") {
                        vm.showImportSheet = true
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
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
                .buttonStyle(TactilePillButtonStyle(tint: .blue))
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
                .buttonStyle(TactilePillButtonStyle(tint: .blue))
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
