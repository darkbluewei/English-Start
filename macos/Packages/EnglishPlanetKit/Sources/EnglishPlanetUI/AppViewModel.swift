import AudioSpeechKit
import DomainCore
import Foundation
import NetworkKit
import Observation
import PersistenceKit

public enum InspectorFocus: Sendable {
    case vocab
    case phrase
    case review
}

public enum ReviewScope: String, CaseIterable, Sendable {
    case due = "待复习"
    case imported = "仅已导入"
    case bookmarked = "仅收藏"
}

public struct AutoPlayEntry: Identifiable, Sendable {
    public let id: String
    public let en: String
    public let zh: String

    public init(id: String, en: String, zh: String) {
        self.id = id
        self.en = en
        self.zh = zh
    }
}

@MainActor
@Observable
public final class AppViewModel {
    public private(set) var bundle: CurriculumBundle?
    public private(set) var profile: UserProfileSnapshot = UserProfileSnapshot()
    public private(set) var loadError: String?
    public private(set) var statusBanner: String?

    public var selectedSection: NavSection = .home
    public var searchQuery: String = ""
    public var selectedVocab: VocabItem?
    public var selectedPhrase: PhraseItem?
    public var inspectorFocus: InspectorFocus = .vocab
    public var showInspector: Bool = true
    public var showImportSheet: Bool = false
    public var showVoiceSettingsSheet: Bool = false
    public var pendingDroppedImportText: String = ""

    public var cachedFullSpeeches: [String: [SpeechPassageDTO]] = [:]
    public var dailyQuote: DailyQuoteDTO?
    public var isFetchingAPI: Bool = false

    public let speech = SpeechCoordinator()
    public let recognizer = SpeechRecognitionCoordinator()
    public let sfx = SoundEffectsEngine()
    private let repository = CurriculumRepository()
    private let store: PersistenceStore
    private let apiClient: ExpressAPIClient

    public init(
        store: PersistenceStore,
        apiBaseURL: URL = URL(string: "http://127.0.0.1:3000")!
    ) {
        self.store = store
        self.apiClient = ExpressAPIClient(baseURL: apiBaseURL)
        MacSoundFeedback.active = self.sfx
    }

    public var customOnlyGames: Bool = false
    public var reviewScope: ReviewScope = .due
    public private(set) var dueReviewItems: [ReviewQueueEntry] = []
    public var currentReviewIndex: Int = 0

    // Lightweight daily activity heatmap (persisted in UserDefaults so existing SwiftData stores stay 100% migration-safe)
    public private(set) var dailyActivityCounts: [String: Int] = AppViewModel.loadActivityCounts()
    private static let activityDefaultsKey = "ep_daily_activity_counts"

    // Continuous auto-play ear-training player
    public private(set) var isAutoPlaying: Bool = false
    public private(set) var autoPlayItemID: String?
    private var autoPlayTask: Task<Void, Never>?

    public var allVocabWords: [VocabItem] {
        (bundle?.vocab ?? []) + profile.customVocabWords
    }

    public var allPhrases: [PhraseItem] {
        (bundle?.phrases ?? []) + profile.customPhrases
    }

    public var gameVocabPool: [VocabItem] {
        if customOnlyGames && !profile.customVocabWords.isEmpty {
            return profile.customVocabWords
        }
        return allVocabWords
    }

    public var gamePhrasePool: [PhraseItem] {
        if customOnlyGames && !profile.customPhrases.isEmpty {
            return profile.customPhrases
        }
        return allPhrases
    }

    public var totalBookmarkedCount: Int {
        profile.bookmarkedVocab.count + profile.bookmarkedPhrases.count
    }

    public var totalCustomCount: Int {
        profile.customVocabWords.count + profile.customPhrases.count
    }

    public static func dayKey(for date: Date = .now) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = Calendar.current
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    public var todayActivityCount: Int {
        dailyActivityCounts[Self.dayKey()] ?? 0
    }

    public func last14DaysActivity() -> [(dateKey: String, label: String, count: Int)] {
        let calendar = Calendar.current
        let labelFmt = DateFormatter()
        labelFmt.locale = Locale(identifier: "en_US_POSIX")
        labelFmt.dateFormat = "M/d"
        return (0..<14).reversed().compactMap { offset in
            guard let d = calendar.date(byAdding: .day, value: -offset, to: .now) else { return nil }
            let key = Self.dayKey(for: d)
            return (dateKey: key, label: offset == 0 ? "今天" : labelFmt.string(from: d), count: dailyActivityCounts[key] ?? 0)
        }
    }

    public func recordActivity(points: Int = 1) {
        let key = Self.dayKey()
        dailyActivityCounts[key, default: 0] += max(1, points)
        UserDefaults.standard.set(dailyActivityCounts, forKey: Self.activityDefaultsKey)
    }

    private static func loadActivityCounts() -> [String: Int] {
        guard let raw = UserDefaults.standard.dictionary(forKey: activityDefaultsKey) else { return [:] }
        var out: [String: Int] = [:]
        for (k, v) in raw {
            if let num = v as? Int {
                out[k] = num
            }
        }
        return out
    }

    public func refreshDueReviewItems(resetIndex: Bool = false) {
        let nowMs = Int64(Date.now.timeIntervalSince1970 * 1000)
        var customResults: [ReviewQueueEntry] = []
        var standardResults: [ReviewQueueEntry] = []

        switch reviewScope {
        case .due:
            for word in allVocabWords {
                if let rec = profile.srsRecords[word.id], rec.nextReview <= nowMs {
                    let entry = ReviewQueueEntry(
                        id: word.id,
                        type: "vocab",
                        title: word.word,
                        subtitle: word.meaning,
                        ipa: word.ipa,
                        contextHint: word.example.isEmpty ? word.theme : word.example
                    )
                    if word.isCustomImported == true {
                        customResults.append(entry)
                    } else {
                        standardResults.append(entry)
                    }
                }
            }
            for phrase in allPhrases {
                if let rec = profile.srsRecords[phrase.id], rec.nextReview <= nowMs {
                    let entry = ReviewQueueEntry(
                        id: phrase.id,
                        type: "phrase",
                        title: phrase.en,
                        subtitle: phrase.zh,
                        ipa: phrase.ipa,
                        contextHint: phrase.scene
                    )
                    if phrase.isCustomImported == true {
                        customResults.append(entry)
                    } else {
                        standardResults.append(entry)
                    }
                }
            }
            if customResults.isEmpty && standardResults.isEmpty {
                for word in allVocabWords.prefix(8) {
                    standardResults.append(
                        ReviewQueueEntry(
                            id: word.id,
                            type: "vocab",
                            title: word.word,
                            subtitle: word.meaning,
                            ipa: word.ipa,
                            contextHint: word.example.isEmpty ? word.theme : word.example
                        )
                    )
                }
            }
        case .imported:
            for word in profile.customVocabWords {
                customResults.append(
                    ReviewQueueEntry(
                        id: word.id,
                        type: "vocab",
                        title: word.word,
                        subtitle: word.meaning,
                        ipa: word.ipa,
                        contextHint: word.example.isEmpty ? word.theme : word.example
                    )
                )
            }
            for phrase in profile.customPhrases {
                customResults.append(
                    ReviewQueueEntry(
                        id: phrase.id,
                        type: "phrase",
                        title: phrase.en,
                        subtitle: phrase.zh,
                        ipa: phrase.ipa,
                        contextHint: phrase.scene
                    )
                )
            }
        case .bookmarked:
            let bv = Set(profile.bookmarkedVocab)
            let bp = Set(profile.bookmarkedPhrases)
            for word in allVocabWords where bv.contains(word.id) {
                standardResults.append(
                    ReviewQueueEntry(
                        id: word.id,
                        type: "vocab",
                        title: word.word,
                        subtitle: word.meaning,
                        ipa: word.ipa,
                        contextHint: word.example.isEmpty ? word.theme : word.example
                    )
                )
            }
            for phrase in allPhrases where bp.contains(phrase.id) {
                standardResults.append(
                    ReviewQueueEntry(
                        id: phrase.id,
                        type: "phrase",
                        title: phrase.en,
                        subtitle: phrase.zh,
                        ipa: phrase.ipa,
                        contextHint: phrase.scene
                    )
                )
            }
        }

        let combined = customResults + standardResults
        dueReviewItems = Array(combined.prefix(40))
        if resetIndex || currentReviewIndex >= dueReviewItems.count {
            currentReviewIndex = 0
        }
    }

    public func startAutoPlay(items: [AutoPlayEntry]) {
        stopAutoPlay()
        guard !items.isEmpty else { return }
        isAutoPlaying = true
        autoPlayTask = Task { @MainActor [weak self] in
            guard let self else { return }
            for entry in items {
                guard !Task.isCancelled && self.isAutoPlaying else { break }
                self.autoPlayItemID = entry.id
                self.speak(entry.en, slowOverride: false)
                let wordsCount = max(1, entry.en.split(separator: " ").count)
                let speakWait = min(6.5, max(1.8, Double(wordsCount) * 0.42 + 1.1))
                try? await Task.sleep(for: .milliseconds(Int(speakWait * 1000)))
                guard !Task.isCancelled && self.isAutoPlaying else { break }
                self.speak(entry.en, slowOverride: true)
                let slowWait = min(8.0, max(2.2, Double(wordsCount) * 0.62 + 1.2))
                try? await Task.sleep(for: .milliseconds(Int(slowWait * 1000)))
            }
            if !Task.isCancelled {
                self.isAutoPlaying = false
                self.autoPlayItemID = nil
                self.recordActivity(points: 2)
                self.showBanner("本组磨耳朵连播完成，继续加油！")
            }
        }
    }

    public func stopAutoPlay() {
        autoPlayTask?.cancel()
        autoPlayTask = nil
        isAutoPlaying = false
        autoPlayItemID = nil
        speech.stop()
    }

    public func bootstrap() async {
        do {
            async let loadedBundle = repository.loadBundle()
            async let loadedProfile = store.loadSnapshot()
            let (b, p) = try await (loadedBundle, loadedProfile)
            self.bundle = b
            self.profile = p
            self.selectedVocab = b.vocab.first
            self.selectedPhrase = b.phrases.first
            refreshDueReviewItems(resetIndex: true)
        } catch {
            self.loadError = error.localizedDescription
        }
    }

    public func selectVocab(_ item: VocabItem, openInspector: Bool = true) {
        selectedVocab = item
        inspectorFocus = .vocab
        if openInspector {
            showInspector = true
        }
    }

    public func selectPhrase(_ item: PhraseItem, openInspector: Bool = true) {
        selectedPhrase = item
        inspectorFocus = .phrase
        if openInspector {
            showInspector = true
        }
    }

    public func speak(_ text: String, slowOverride: Bool? = nil) {
        speech.speak(
            text,
            accent: profile.voiceAccent,
            slow: slowOverride ?? profile.speechRateSlow,
            voiceIdentifier: profile.voiceIdentifier
        )
    }

    public func speakShadowing(_ text: String) {
        recordActivity(points: 1)
        speech.speakShadowing(
            text,
            accent: profile.voiceAccent,
            voiceIdentifier: profile.voiceIdentifier
        )
    }

    public func rateItem(id: String, type: String, isCorrect: Bool) async {
        await rateItem(id: id, type: type, rating: isCorrect ? .good : .again)
    }

    public func rateItem(id: String, type: String, rating: SRSRating) async {
        do {
            profile = try await store.recordSRSRating(itemId: id, type: type, rating: rating)
            recordActivity(points: 1)
            if selectedSection != .review {
                refreshDueReviewItems(resetIndex: false)
            }
        } catch {
            showBanner("保存复习记录失败：\(error.localizedDescription)")
        }
    }

    public func markAlphabetMastered(_ letter: String) async {
        guard !profile.masteredAlphabets.contains(letter) else { return }
        do {
            profile = try await store.markAlphabetMastered(letter)
            recordActivity(points: 1)
        } catch {
            showBanner("保存字母进度失败：\(error.localizedDescription)")
        }
    }

    public func markPhonicsMastered(_ ruleId: String) async {
        guard !profile.masteredPhonics.contains(ruleId) else { return }
        do {
            profile = try await store.markPhonicsMastered(ruleId)
            recordActivity(points: 1)
        } catch {
            showBanner("保存拼读进度失败：\(error.localizedDescription)")
        }
    }

    public func markGrammarMastered(_ topicId: String) async {
        guard !profile.masteredGrammar.contains(topicId) else { return }
        do {
            profile = try await store.markGrammarMastered(topicId)
            recordActivity(points: 2)
        } catch {
            showBanner("保存语法进度失败：\(error.localizedDescription)")
        }
    }

    public func markPackCompleted(_ packTitle: String) async {
        guard !profile.completedPacks.contains(packTitle) else { return }
        do {
            profile = try await store.markPackCompleted(packTitle)
            recordActivity(points: 3)
        } catch {
            showBanner("保存主题包进度失败：\(error.localizedDescription)")
        }
    }

    public func markScenarioCompleted(_ scenarioId: String) async {
        guard !profile.completedScenarios.contains(scenarioId) else { return }
        do {
            profile = try await store.markScenarioCompleted(scenarioId)
            recordActivity(points: 2)
        } catch {
            showBanner("保存情景对话进度失败：\(error.localizedDescription)")
        }
    }

    public func markNaturalSpeechMastered(_ itemId: String) async {
        guard !profile.masteredNaturalSpeech.contains(itemId) else { return }
        do {
            profile = try await store.markNaturalSpeechMastered(itemId)
            recordActivity(points: 1)
        } catch {
            showBanner("保存自然口语进度失败：\(error.localizedDescription)")
        }
    }

    public func markSlangMastered(_ itemId: String) async {
        guard !profile.masteredSlang.contains(itemId) else { return }
        do {
            profile = try await store.markSlangMastered(itemId)
            recordActivity(points: 1)
        } catch {
            showBanner("保存俚语进度失败：\(error.localizedDescription)")
        }
    }

    public func recordGameScore(gameId: String, score: Int, xpBonus: Int = 12) async {
        do {
            profile = try await store.recordGameScore(gameId: gameId, score: score, xpBonus: xpBonus)
            recordActivity(points: 2)
        } catch {
            showBanner("保存游戏记录失败：\(error.localizedDescription)")
        }
    }

    public func toggleBookmarkVocab(_ id: String) async {
        do {
            profile = try await store.toggleBookmarkVocab(id)
            if reviewScope == .bookmarked {
                refreshDueReviewItems(resetIndex: false)
            }
        } catch {
            showBanner("收藏更新失败：\(error.localizedDescription)")
        }
    }

    public func toggleBookmarkPhrase(_ id: String) async {
        do {
            profile = try await store.toggleBookmarkPhrase(id)
            if reviewScope == .bookmarked {
                refreshDueReviewItems(resetIndex: false)
            }
        } catch {
            showBanner("收藏更新失败：\(error.localizedDescription)")
        }
    }

    public func importCustomEntries(vocab: [VocabItem], phrases: [PhraseItem]) async {
        do {
            profile = try await store.importCustomEntries(vocab: vocab, phrases: phrases)
            recordActivity(points: max(1, min(5, vocab.count + phrases.count)))
            refreshDueReviewItems(resetIndex: false)
            showBanner("已导入 \(vocab.count) 个单词、\(phrases.count) 条短语，已自动加入今日复习队列")
        } catch {
            showBanner("导入失败：\(error.localizedDescription)")
        }
    }

    public func deleteCustomVocab(id: String) async {
        do {
            profile = try await store.deleteCustomVocab(id: id)
            if selectedVocab?.id == id {
                selectedVocab = allVocabWords.first
            }
            refreshDueReviewItems(resetIndex: false)
            showBanner("已删除该自定义单词")
        } catch {
            showBanner("删除失败：\(error.localizedDescription)")
        }
    }

    public func deleteCustomPhrase(id: String) async {
        do {
            profile = try await store.deleteCustomPhrase(id: id)
            if selectedPhrase?.id == id {
                selectedPhrase = allPhrases.first
            }
            refreshDueReviewItems(resetIndex: false)
            showBanner("已删除该自定义短语")
        } catch {
            showBanner("删除失败：\(error.localizedDescription)")
        }
    }

    public func updatePreferences(
        nickname: String? = nil,
        voiceAccent: VoiceAccent? = nil,
        voiceIdentifier: String? = nil,
        speechRateSlow: Bool? = nil,
        aiDailyQuoteEnabled: Bool? = nil,
        blindListeningMode: Bool? = nil,
        reducedMotion: Bool? = nil
    ) async {
        do {
            profile = try await store.updatePreferences(
                nickname: nickname,
                voiceAccent: voiceAccent,
                voiceIdentifier: voiceIdentifier,
                speechRateSlow: speechRateSlow,
                aiDailyQuoteEnabled: aiDailyQuoteEnabled,
                blindListeningMode: blindListeningMode,
                reducedMotion: reducedMotion
            )
        } catch {
            showBanner("偏好保存失败：\(error.localizedDescription)")
        }
    }

    public func exportBackupJSON() throws -> Data {
        try ProfileBackupCodec.exportWebCompatibleJSON(from: profile)
    }

    public func importBackupJSON(data: Data, mode: BackupImportMode) async {
        do {
            let incoming = try ProfileBackupCodec.decodeSnapshot(from: data)
            profile = try await store.importProfileSnapshot(incoming, mode: mode)
            refreshDueReviewItems(resetIndex: true)
            showBanner(mode == .merge ? "已与网页/本地备份智能合并（保留最高分与最新复习记录）" : "已按备份文件完整恢复学习数据")
        } catch {
            showBanner("备份导入失败：\(error.localizedDescription)")
        }
    }

    public func loadFullSpeech(speechId: String) async {
        if let local = try? await store.loadCachedSpeech(speechId: speechId) {
            cachedFullSpeeches[speechId] = local
            return
        }
        isFetchingAPI = true
        defer { isFetchingAPI = false }
        do {
            let payload = try await apiClient.fetchFullSpeech(speechId: speechId)
            cachedFullSpeeches[speechId] = payload.paragraphs
            try? await store.saveCachedSpeech(
                speechId: speechId,
                titleEn: payload.titleEn,
                fullNoticeZh: payload.fullNoticeZh,
                paragraphs: payload.paragraphs,
                generatedAtMs: payload.generatedAt
            )
            showBanner("已获取并离线缓存完整演讲全文（\(payload.paragraphs.count) 段）")
        } catch {
            showBanner("获取全文失败（离线模式下可继续阅读内置节选）：\(error.localizedDescription)")
        }
    }

    public func refreshDailyQuote() async {
        guard profile.aiDailyQuoteEnabled else { return }
        isFetchingAPI = true
        defer { isFetchingAPI = false }
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        let today = formatter.string(from: .now)
        do {
            dailyQuote = try await apiClient.fetchDailyQuote(
                date: today,
                theme: "勇敢开口不怕犯错",
                goal: profile.goal,
                previousQuote: dailyQuote?.quoteEn
            )
        } catch {
            showBanner("每日金句联网更新失败：\(error.localizedDescription)")
        }
    }

    public func handleDroppedFileURL(_ url: URL) {
        let accessing = url.startAccessingSecurityScopedResource()
        defer {
            if accessing { url.stopAccessingSecurityScopedResource() }
        }
        if let text = try? String(contentsOf: url, encoding: .utf8) {
            pendingDroppedImportText = text
            showImportSheet = true
        }
    }

    private func showBanner(_ text: String) {
        statusBanner = text
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(4))
            if statusBanner == text {
                statusBanner = nil
            }
        }
    }
}
