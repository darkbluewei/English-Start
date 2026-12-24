import Foundation

public enum BackupImportMode: String, CaseIterable, Sendable {
    case merge
    case replace

    public var label: String {
        switch self {
        case .merge: return "智能合并（推荐，保留最高分与新记录）"
        case .replace: return "完全覆盖本地数据"
        }
    }
}

public struct WebGameHighScoreDTO: Codable, Sendable, Hashable {
    public var score: Int
    public var stars: Int
    public var bestAccuracy: Int?
    public var bestTimeSec: Int?

    public init(score: Int, stars: Int = 1, bestAccuracy: Int? = nil, bestTimeSec: Int? = nil) {
        self.score = score
        self.stars = stars
        self.bestAccuracy = bestAccuracy
        self.bestTimeSec = bestTimeSec
    }
}

/// Web-compatible UserProfile JSON payload for bidirectional backup between Web and macOS native app.
public struct WebUserProfileBackup: Codable, Sendable {
    public var nickname: String?
    public var goal: String?
    public var xp: Int?
    public var streakDays: Int?
    public var lastActiveDate: String?
    public var voiceAccent: String?
    public var voiceURI: String?
    public var speechRateMode: String?
    public var aiDailyQuoteEnabled: Bool?
    public var blindListeningMode: Bool?
    public var reducedMotion: Bool?
    public var srsRecords: [String: SRSRecordDTO]?
    public var customVocabWords: [VocabItem]?
    public var customPhrases: [PhraseItem]?
    public var bookmarkedVocab: [String]?
    public var bookmarkedPhrases: [String]?
    public var masteredAlphabets: [String]?
    public var masteredPhonics: [String]?
    public var masteredGrammar: [String]?
    public var completedPacks: [String]?
    public var completedScenarios: [String]?
    public var completedNaturalSpeechIds: [String]?
    public var masteredSlangIds: [String]?
    public var gameHighScores: [String: WebGameHighScoreDTO]?

    public init(from snapshot: UserProfileSnapshot) {
        self.nickname = snapshot.nickname
        self.goal = snapshot.goal
        self.xp = snapshot.xp
        self.streakDays = snapshot.streakDays
        self.lastActiveDate = snapshot.lastActiveDate
        self.voiceAccent = snapshot.voiceAccent.rawValue
        self.voiceURI = snapshot.voiceIdentifier
        self.speechRateMode = snapshot.speechRateSlow ? "slow" : "normal"
        self.aiDailyQuoteEnabled = snapshot.aiDailyQuoteEnabled
        self.blindListeningMode = snapshot.blindListeningMode
        self.reducedMotion = snapshot.reducedMotion
        self.srsRecords = snapshot.srsRecords
        self.customVocabWords = snapshot.customVocabWords
        self.customPhrases = snapshot.customPhrases
        self.bookmarkedVocab = snapshot.bookmarkedVocab
        self.bookmarkedPhrases = snapshot.bookmarkedPhrases
        self.masteredAlphabets = snapshot.masteredAlphabets
        self.masteredPhonics = snapshot.masteredPhonics
        self.masteredGrammar = snapshot.masteredGrammar
        self.completedPacks = snapshot.completedPacks
        self.completedScenarios = snapshot.completedScenarios
        self.completedNaturalSpeechIds = snapshot.masteredNaturalSpeech
        self.masteredSlangIds = snapshot.masteredSlang
        var scores: [String: WebGameHighScoreDTO] = [:]
        for (k, v) in snapshot.gameBestScores {
            let stars = v >= 120 ? 3 : (v >= 60 ? 2 : 1)
            scores[k] = WebGameHighScoreDTO(score: v, stars: stars)
        }
        self.gameHighScores = scores
    }

    public func toSnapshot() -> UserProfileSnapshot {
        var bestScores: [String: Int] = [:]
        if let gh = gameHighScores {
            for (k, v) in gh {
                bestScores[k] = v.score
            }
        }
        return UserProfileSnapshot(
            nickname: nickname ?? "英语探索者",
            goal: goal ?? "日常交流",
            xp: max(0, xp ?? 0),
            streakDays: max(1, streakDays ?? 1),
            lastActiveDate: lastActiveDate ?? "",
            voiceAccent: VoiceAccent(rawValue: voiceAccent ?? "") ?? .us,
            voiceIdentifier: voiceURI ?? "",
            speechRateSlow: speechRateMode == "slow",
            aiDailyQuoteEnabled: aiDailyQuoteEnabled ?? true,
            blindListeningMode: blindListeningMode ?? false,
            reducedMotion: reducedMotion ?? false,
            srsRecords: srsRecords ?? [:],
            mistakes: [],
            customVocabWords: customVocabWords ?? [],
            customPhrases: customPhrases ?? [],
            bookmarkedVocab: bookmarkedVocab ?? [],
            bookmarkedPhrases: bookmarkedPhrases ?? [],
            masteredAlphabets: masteredAlphabets ?? [],
            masteredPhonics: masteredPhonics ?? [],
            masteredGrammar: masteredGrammar ?? [],
            completedPacks: completedPacks ?? [],
            completedScenarios: completedScenarios ?? [],
            masteredNaturalSpeech: completedNaturalSpeechIds ?? [],
            masteredSlang: masteredSlangIds ?? [],
            gameBestScores: bestScores
        )
    }
}

public enum ProfileBackupCodec {
    public static func exportWebCompatibleJSON(from snapshot: UserProfileSnapshot) throws -> Data {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        return try encoder.encode(WebUserProfileBackup(from: snapshot))
    }

    /// Accepts both Web UserProfile JSON backups and native UserProfileSnapshot JSON files.
    public static func decodeSnapshot(from data: Data) throws -> UserProfileSnapshot {
        let decoder = JSONDecoder()
        if let native = try? decoder.decode(UserProfileSnapshot.self, from: data) {
            return native
        }
        let web = try decoder.decode(WebUserProfileBackup.self, from: data)
        return web.toSnapshot()
    }

    public static func merge(existing: UserProfileSnapshot, incoming: UserProfileSnapshot) -> UserProfileSnapshot {
        var mergedSRS = existing.srsRecords
        for (id, rec) in incoming.srsRecords {
            if let old = mergedSRS[id] {
                if rec.lastReviewed >= old.lastReviewed {
                    mergedSRS[id] = rec
                }
            } else {
                mergedSRS[id] = rec
            }
        }

        var mergedVocab = existing.customVocabWords
        var vocabIDs = Set(mergedVocab.map(\.id))
        for w in incoming.customVocabWords where !vocabIDs.contains(w.id) {
            mergedVocab.append(w)
            vocabIDs.insert(w.id)
        }

        var mergedPhrases = existing.customPhrases
        var phraseIDs = Set(mergedPhrases.map(\.id))
        for p in incoming.customPhrases where !phraseIDs.contains(p.id) {
            mergedPhrases.append(p)
            phraseIDs.insert(p.id)
        }

        var mergedScores = existing.gameBestScores
        for (k, v) in incoming.gameBestScores {
            mergedScores[k] = max(mergedScores[k] ?? 0, v)
        }

        func union(_ a: [String], _ b: [String]) -> [String] {
            var seen = Set<String>()
            var out: [String] = []
            for item in a + b where seen.insert(item).inserted {
                out.append(item)
            }
            return out
        }

        return UserProfileSnapshot(
            nickname: incoming.nickname.isEmpty ? existing.nickname : incoming.nickname,
            goal: incoming.goal.isEmpty ? existing.goal : incoming.goal,
            xp: max(existing.xp, incoming.xp),
            streakDays: max(existing.streakDays, incoming.streakDays),
            lastActiveDate: max(existing.lastActiveDate, incoming.lastActiveDate),
            voiceAccent: incoming.voiceAccent,
            voiceIdentifier: incoming.voiceIdentifier.isEmpty ? existing.voiceIdentifier : incoming.voiceIdentifier,
            speechRateSlow: incoming.speechRateSlow,
            aiDailyQuoteEnabled: incoming.aiDailyQuoteEnabled,
            blindListeningMode: incoming.blindListeningMode,
            reducedMotion: incoming.reducedMotion,
            srsRecords: mergedSRS,
            mistakes: existing.mistakes,
            customVocabWords: mergedVocab,
            customPhrases: mergedPhrases,
            bookmarkedVocab: union(existing.bookmarkedVocab, incoming.bookmarkedVocab),
            bookmarkedPhrases: union(existing.bookmarkedPhrases, incoming.bookmarkedPhrases),
            masteredAlphabets: union(existing.masteredAlphabets, incoming.masteredAlphabets),
            masteredPhonics: union(existing.masteredPhonics, incoming.masteredPhonics),
            masteredGrammar: union(existing.masteredGrammar, incoming.masteredGrammar),
            completedPacks: union(existing.completedPacks, incoming.completedPacks),
            completedScenarios: union(existing.completedScenarios, incoming.completedScenarios),
            masteredNaturalSpeech: union(existing.masteredNaturalSpeech, incoming.masteredNaturalSpeech),
            masteredSlang: union(existing.masteredSlang, incoming.masteredSlang),
            gameBestScores: mergedScores
        )
    }
}
