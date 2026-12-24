import Foundation
import SwiftData
import DomainCore

@Model
public final class UserProfileEntity {
    @Attribute(.unique) public var id: String
    public var nickname: String
    public var goalRaw: String
    public var xp: Int
    public var streakDays: Int
    public var lastActiveDate: String
    public var voiceAccentRaw: String
    public var voiceIdentifier: String
    public var speechRateSlow: Bool
    public var aiDailyQuoteEnabled: Bool
    public var blindListeningMode: Bool
    public var reducedMotion: Bool
    public var bookmarkedVocabIDs: [String]
    public var bookmarkedPhraseIDs: [String]
    public var masteredAlphabets: [String] = []
    public var masteredPhonics: [String] = []
    public var masteredGrammar: [String] = []
    public var completedPacks: [String] = []
    public var completedScenarios: [String] = []
    public var masteredNaturalSpeech: [String] = []
    public var masteredSlang: [String] = []
    public var gameBestScoresJSON: Data = Data()

    public init(
        id: String = "active_profile",
        nickname: String = "英语探索者",
        goalRaw: String = "日常交流",
        xp: Int = 0,
        streakDays: Int = 1,
        lastActiveDate: String = "",
        voiceAccentRaw: String = VoiceAccent.us.rawValue,
        voiceIdentifier: String = "",
        speechRateSlow: Bool = false,
        aiDailyQuoteEnabled: Bool = true,
        blindListeningMode: Bool = false,
        reducedMotion: Bool = false,
        bookmarkedVocabIDs: [String] = [],
        bookmarkedPhraseIDs: [String] = [],
        masteredAlphabets: [String] = [],
        masteredPhonics: [String] = [],
        masteredGrammar: [String] = [],
        completedPacks: [String] = [],
        completedScenarios: [String] = [],
        masteredNaturalSpeech: [String] = [],
        masteredSlang: [String] = [],
        gameBestScoresJSON: Data = Data()
    ) {
        self.id = id
        self.nickname = nickname
        self.goalRaw = goalRaw
        self.xp = xp
        self.streakDays = streakDays
        self.lastActiveDate = lastActiveDate
        self.voiceAccentRaw = voiceAccentRaw
        self.voiceIdentifier = voiceIdentifier
        self.speechRateSlow = speechRateSlow
        self.aiDailyQuoteEnabled = aiDailyQuoteEnabled
        self.blindListeningMode = blindListeningMode
        self.reducedMotion = reducedMotion
        self.bookmarkedVocabIDs = bookmarkedVocabIDs
        self.bookmarkedPhraseIDs = bookmarkedPhraseIDs
        self.masteredAlphabets = masteredAlphabets
        self.masteredPhonics = masteredPhonics
        self.masteredGrammar = masteredGrammar
        self.completedPacks = completedPacks
        self.completedScenarios = completedScenarios
        self.masteredNaturalSpeech = masteredNaturalSpeech
        self.masteredSlang = masteredSlang
        self.gameBestScoresJSON = gameBestScoresJSON
    }
}

@Model
public final class SRSRecordEntity {
    @Attribute(.unique) public var itemKey: String
    public var itemId: String
    public var itemTypeRaw: String
    public var mastery: Int
    public var intervalIndex: Int
    public var statusRaw: String
    public var lastReviewedMs: Int64
    public var nextReviewMs: Int64
    public var correctCount: Int
    public var wrongCount: Int

    public init(dto: SRSRecordDTO) {
        self.itemKey = "\(dto.type):\(dto.id)"
        self.itemId = dto.id
        self.itemTypeRaw = dto.type
        self.mastery = dto.mastery
        self.intervalIndex = dto.intervalIndex
        self.statusRaw = (dto.status ?? .new).rawValue
        self.lastReviewedMs = dto.lastReviewed
        self.nextReviewMs = dto.nextReview
        self.correctCount = dto.correctCount
        self.wrongCount = dto.wrongCount
    }

    public func toDTO() -> SRSRecordDTO {
        SRSRecordDTO(
            id: itemId,
            type: itemTypeRaw,
            mastery: mastery,
            intervalIndex: intervalIndex,
            status: SRSStatus(rawValue: statusRaw) ?? .new,
            lastReviewed: lastReviewedMs,
            nextReview: nextReviewMs,
            correctCount: correctCount,
            wrongCount: wrongCount
        )
    }
}

@Model
public final class CustomVocabEntity {
    @Attribute(.unique) public var id: String
    public var word: String
    public var ipa: String
    public var pos: String
    public var meaning: String
    public var theme: String
    public var emoji: String
    public var example: String
    public var exampleZh: String
    public var collocation: String
    public var confusableTip: String
    public var createdAt: Date

    public init(item: VocabItem, createdAt: Date = .now) {
        self.id = item.id
        self.word = item.word
        self.ipa = item.ipa
        self.pos = item.pos
        self.meaning = item.meaning
        self.theme = item.theme
        self.emoji = item.emoji
        self.example = item.example
        self.exampleZh = item.exampleZh
        self.collocation = item.collocation
        self.confusableTip = item.confusableTip
        self.createdAt = createdAt
    }

    public func toDTO() -> VocabItem {
        VocabItem(
            id: id,
            word: word,
            ipa: ipa,
            pos: pos,
            meaning: meaning,
            theme: theme,
            themes: [theme],
            cefr: "A2",
            emoji: emoji,
            example: example,
            exampleZh: exampleZh,
            collocation: collocation,
            confusableTip: confusableTip,
            isCustomImported: true
        )
    }
}

@Model
public final class CustomPhraseEntity {
    @Attribute(.unique) public var id: String
    public var en: String
    public var ipa: String
    public var zh: String
    public var category: String
    public var scene: String
    public var register: String
    public var speakerB: String
    public var speakerBZh: String
    public var mistakeTip: String
    public var createdAt: Date

    public init(item: PhraseItem, createdAt: Date = .now) {
        self.id = item.id
        self.en = item.en
        self.ipa = item.ipa
        self.zh = item.zh
        self.category = item.category
        self.scene = item.scene
        self.register = item.register
        self.speakerB = item.dialogue.speakerB
        self.speakerBZh = item.dialogue.speakerBZh
        self.mistakeTip = item.mistakeTip
        self.createdAt = createdAt
    }

    public func toDTO() -> PhraseItem {
        PhraseItem(
            id: id,
            en: en,
            ipa: ipa,
            zh: zh,
            category: category,
            scene: scene,
            register: register,
            alternatives: [en],
            dialogue: PhraseDialogue(
                speakerA: en,
                speakerAZh: zh,
                speakerB: speakerB,
                speakerBZh: speakerBZh
            ),
            mistakeTip: mistakeTip,
            isCustomImported: true
        )
    }
}

@Model
public final class CachedSpeechEntity {
    @Attribute(.unique) public var speechId: String
    public var titleEn: String
    public var fullNoticeZh: String
    public var paragraphsJSON: Data
    public var generatedAtMs: Int64

    public init(speechId: String, titleEn: String, fullNoticeZh: String, paragraphsJSON: Data, generatedAtMs: Int64) {
        self.speechId = speechId
        self.titleEn = titleEn
        self.fullNoticeZh = fullNoticeZh
        self.paragraphsJSON = paragraphsJSON
        self.generatedAtMs = generatedAtMs
    }
}

public enum PersistenceContainerFactory {
    public static func makeContainer(inMemory: Bool = false) throws -> ModelContainer {
        let schema = Schema([
            UserProfileEntity.self,
            SRSRecordEntity.self,
            CustomVocabEntity.self,
            CustomPhraseEntity.self,
            CachedSpeechEntity.self,
        ])
        let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: inMemory)
        return try ModelContainer(for: schema, configurations: [config])
    }
}
