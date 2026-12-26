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
    }

    public private(set) var dueReviewItems: [ReviewQueueEntry] = []
    public var currentReviewIndex: Int = 0

    public var allVocabWords: [VocabItem] {
        (bundle?.vocab ?? []) + profile.customVocabWords
    }

    public var allPhrases: [PhraseItem] {
        (bundle?.phrases ?? []) + profile.customPhrases
    }

    public func refreshDueReviewItems(resetIndex: Bool = false) {
        let nowMs = Int64(Date.now.timeIntervalSince1970 * 1000)
        var results: [ReviewQueueEntry] = []

        for word in allVocabWords {
            if let rec = profile.srsRecords[word.id], rec.nextReview <= nowMs {
                results.append(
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
        for phrase in allPhrases {
            if let rec = profile.srsRecords[phrase.id], rec.nextReview <= nowMs {
                results.append(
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

        if results.isEmpty {
            // Fallback starter cards if user hasn't reviewed yet
            for word in allVocabWords.prefix(8) {
                results.append(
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

        dueReviewItems = Array(results.prefix(25))
        if resetIndex || currentReviewIndex >= dueReviewItems.count {
            currentReviewIndex = 0
        }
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
        } catch {
            showBanner("保存字母进度失败：\(error.localizedDescription)")
        }
    }

    public func markPhonicsMastered(_ ruleId: String) async {
        guard !profile.masteredPhonics.contains(ruleId) else { return }
        do {
            profile = try await store.markPhonicsMastered(ruleId)
        } catch {
            showBanner("保存拼读进度失败：\(error.localizedDescription)")
        }
    }

    public func markGrammarMastered(_ topicId: String) async {
        guard !profile.masteredGrammar.contains(topicId) else { return }
        do {
            profile = try await store.markGrammarMastered(topicId)
        } catch {
            showBanner("保存语法进度失败：\(error.localizedDescription)")
        }
    }

    public func markPackCompleted(_ packTitle: String) async {
        guard !profile.completedPacks.contains(packTitle) else { return }
        do {
            profile = try await store.markPackCompleted(packTitle)
        } catch {
            showBanner("保存主题包进度失败：\(error.localizedDescription)")
        }
    }

    public func markScenarioCompleted(_ scenarioId: String) async {
        guard !profile.completedScenarios.contains(scenarioId) else { return }
        do {
            profile = try await store.markScenarioCompleted(scenarioId)
        } catch {
            showBanner("保存情景对话进度失败：\(error.localizedDescription)")
        }
    }

    public func markNaturalSpeechMastered(_ itemId: String) async {
        guard !profile.masteredNaturalSpeech.contains(itemId) else { return }
        do {
            profile = try await store.markNaturalSpeechMastered(itemId)
        } catch {
            showBanner("保存自然口语进度失败：\(error.localizedDescription)")
        }
    }

    public func markSlangMastered(_ itemId: String) async {
        guard !profile.masteredSlang.contains(itemId) else { return }
        do {
            profile = try await store.markSlangMastered(itemId)
        } catch {
            showBanner("保存俚语进度失败：\(error.localizedDescription)")
        }
    }

    public func recordGameScore(gameId: String, score: Int, xpBonus: Int = 12) async {
        do {
            profile = try await store.recordGameScore(gameId: gameId, score: score, xpBonus: xpBonus)
        } catch {
            showBanner("保存游戏记录失败：\(error.localizedDescription)")
        }
    }

    public func toggleBookmarkVocab(_ id: String) async {
        do {
            profile = try await store.toggleBookmarkVocab(id)
        } catch {
            showBanner("收藏更新失败：\(error.localizedDescription)")
        }
    }

    public func toggleBookmarkPhrase(_ id: String) async {
        do {
            profile = try await store.toggleBookmarkPhrase(id)
        } catch {
            showBanner("收藏更新失败：\(error.localizedDescription)")
        }
    }

    public func importCustomEntries(vocab: [VocabItem], phrases: [PhraseItem]) async {
        do {
            profile = try await store.importCustomEntries(vocab: vocab, phrases: phrases)
            refreshDueReviewItems(resetIndex: false)
            showBanner("已导入 \(vocab.count) 个单词、\(phrases.count) 条短语，并同步至词库与复习")
        } catch {
            showBanner("导入失败：\(error.localizedDescription)")
        }
    }

    public func deleteCustomVocab(id: String) async {
        do {
            profile = try await store.deleteCustomVocab(id: id)
            refreshDueReviewItems(resetIndex: false)
        } catch {
            showBanner("删除失败：\(error.localizedDescription)")
        }
    }

    public func deleteCustomPhrase(id: String) async {
        do {
            profile = try await store.deleteCustomPhrase(id: id)
            refreshDueReviewItems(resetIndex: false)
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
