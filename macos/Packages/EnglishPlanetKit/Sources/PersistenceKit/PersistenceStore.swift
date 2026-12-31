import Foundation
import SwiftData
import DomainCore

@ModelActor
public actor PersistenceStore {
    public func loadSnapshot() throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        let srsRows = try modelContext.fetch(FetchDescriptor<SRSRecordEntity>())
        let customVocabRows = try modelContext.fetch(FetchDescriptor<CustomVocabEntity>(sortBy: [SortDescriptor(\.createdAt, order: .reverse)]))
        let customPhraseRows = try modelContext.fetch(FetchDescriptor<CustomPhraseEntity>(sortBy: [SortDescriptor(\.createdAt, order: .reverse)]))

        var srsMap: [String: SRSRecordDTO] = [:]
        for row in srsRows {
            srsMap[row.itemId] = row.toDTO()
        }

        return UserProfileSnapshot(
            nickname: profile.nickname,
            goal: profile.goalRaw,
            xp: profile.xp,
            streakDays: profile.streakDays,
            lastActiveDate: profile.lastActiveDate,
            voiceAccent: VoiceAccent(rawValue: profile.voiceAccentRaw) ?? .us,
            voiceIdentifier: profile.voiceIdentifier,
            speechRateSlow: profile.speechRateSlow,
            aiDailyQuoteEnabled: profile.aiDailyQuoteEnabled,
            blindListeningMode: profile.blindListeningMode,
            reducedMotion: profile.reducedMotion,
            srsRecords: srsMap,
            mistakes: [],
            customVocabWords: customVocabRows.map { $0.toDTO() },
            customPhrases: customPhraseRows.map { $0.toDTO() },
            bookmarkedVocab: profile.bookmarkedVocabIDs,
            bookmarkedPhrases: profile.bookmarkedPhraseIDs,
            masteredAlphabets: profile.masteredAlphabets,
            masteredPhonics: profile.masteredPhonics,
            masteredGrammar: profile.masteredGrammar,
            completedPacks: profile.completedPacks,
            completedScenarios: profile.completedScenarios,
            masteredNaturalSpeech: profile.masteredNaturalSpeech,
            masteredSlang: profile.masteredSlang,
            gameBestScores: (try? JSONDecoder().decode([String: Int].self, from: profile.gameBestScoresJSON)) ?? [:]
        )
    }

    public func updatePreferences(
        nickname: String? = nil,
        goal: String? = nil,
        voiceAccent: VoiceAccent? = nil,
        voiceIdentifier: String? = nil,
        speechRateSlow: Bool? = nil,
        aiDailyQuoteEnabled: Bool? = nil,
        blindListeningMode: Bool? = nil,
        reducedMotion: Bool? = nil
    ) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if let nickname { profile.nickname = nickname }
        if let goal { profile.goalRaw = goal }
        if let voiceAccent { profile.voiceAccentRaw = voiceAccent.rawValue }
        if let voiceIdentifier { profile.voiceIdentifier = voiceIdentifier }
        if let speechRateSlow { profile.speechRateSlow = speechRateSlow }
        if let aiDailyQuoteEnabled { profile.aiDailyQuoteEnabled = aiDailyQuoteEnabled }
        if let blindListeningMode { profile.blindListeningMode = blindListeningMode }
        if let reducedMotion { profile.reducedMotion = reducedMotion }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func recordSRSRating(itemId: String, type: String, isCorrect: Bool) throws -> UserProfileSnapshot {
        try recordSRSRating(itemId: itemId, type: type, rating: isCorrect ? .good : .again)
    }

    public func recordSRSRating(itemId: String, type: String, rating: SRSRating) throws -> UserProfileSnapshot {
        let key = "\(type):\(itemId)"
        let predicate = #Predicate<SRSRecordEntity> { $0.itemKey == key }
        let existingEntity = try modelContext.fetch(FetchDescriptor(predicate: predicate)).first
        let nextDTO = SRSEngine.updatedRecord(
            existing: existingEntity?.toDTO(),
            itemId: itemId,
            type: type,
            rating: rating
        )

        if let existingEntity {
            existingEntity.mastery = nextDTO.mastery
            existingEntity.intervalIndex = nextDTO.intervalIndex
            existingEntity.statusRaw = (nextDTO.status ?? .new).rawValue
            existingEntity.lastReviewedMs = nextDTO.lastReviewed
            existingEntity.nextReviewMs = nextDTO.nextReview
            existingEntity.correctCount = nextDTO.correctCount
            existingEntity.wrongCount = nextDTO.wrongCount
        } else {
            modelContext.insert(SRSRecordEntity(dto: nextDTO))
        }

        let profile = try ensureProfileEntity()
        switch rating {
        case .again: profile.xp += 2
        case .good: profile.xp += 6
        case .easy: profile.xp += 8
        }
        touchStreak(on: profile)
        try modelContext.save()
        return try loadSnapshot()
    }

    public func toggleBookmarkVocab(_ id: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if let idx = profile.bookmarkedVocabIDs.firstIndex(of: id) {
            profile.bookmarkedVocabIDs.remove(at: idx)
        } else {
            profile.bookmarkedVocabIDs.append(id)
        }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func markAlphabetMastered(_ letter: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.masteredAlphabets.contains(letter) {
            profile.masteredAlphabets.append(letter)
            profile.xp += 5
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markPhonicsMastered(_ ruleId: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.masteredPhonics.contains(ruleId) {
            profile.masteredPhonics.append(ruleId)
            profile.xp += 6
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markGrammarMastered(_ topicId: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.masteredGrammar.contains(topicId) {
            profile.masteredGrammar.append(topicId)
            profile.xp += 10
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markPackCompleted(_ packTitle: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.completedPacks.contains(packTitle) {
            profile.completedPacks.append(packTitle)
            profile.xp += 25
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markScenarioCompleted(_ scenarioId: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.completedScenarios.contains(scenarioId) {
            profile.completedScenarios.append(scenarioId)
            profile.xp += 15
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markNaturalSpeechMastered(_ itemId: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.masteredNaturalSpeech.contains(itemId) {
            profile.masteredNaturalSpeech.append(itemId)
            profile.xp += 8
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func markSlangMastered(_ itemId: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if !profile.masteredSlang.contains(itemId) {
            profile.masteredSlang.append(itemId)
            profile.xp += 8
            touchStreak(on: profile)
            try modelContext.save()
        }
        return try loadSnapshot()
    }

    public func recordGameScore(gameId: String, score: Int, xpBonus: Int = 12) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        var scores = (try? JSONDecoder().decode([String: Int].self, from: profile.gameBestScoresJSON)) ?? [:]
        if score > (scores[gameId] ?? 0) {
            scores[gameId] = score
            profile.gameBestScoresJSON = (try? JSONEncoder().encode(scores)) ?? Data()
        }
        profile.xp += max(0, xpBonus)
        touchStreak(on: profile)
        try modelContext.save()
        return try loadSnapshot()
    }

    public func toggleBookmarkPhrase(_ id: String) throws -> UserProfileSnapshot {
        let profile = try ensureProfileEntity()
        if let idx = profile.bookmarkedPhraseIDs.firstIndex(of: id) {
            profile.bookmarkedPhraseIDs.remove(at: idx)
        } else {
            profile.bookmarkedPhraseIDs.append(id)
        }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func importCustomEntries(vocab: [VocabItem], phrases: [PhraseItem]) throws -> UserProfileSnapshot {
        let nowMs = Int64(Date.now.timeIntervalSince1970 * 1000)
        var addedCount = 0
        for item in vocab {
            let id = item.id
            let pred = #Predicate<CustomVocabEntity> { $0.id == id }
            if try modelContext.fetch(FetchDescriptor(predicate: pred)).isEmpty {
                modelContext.insert(CustomVocabEntity(item: item))
                let srsKey = "vocab:\(id)"
                let srsPred = #Predicate<SRSRecordEntity> { $0.itemKey == srsKey }
                if try modelContext.fetch(FetchDescriptor(predicate: srsPred)).isEmpty {
                    modelContext.insert(
                        SRSRecordEntity(
                            dto: SRSRecordDTO(
                                id: id,
                                type: "vocab",
                                mastery: 0,
                                intervalIndex: 0,
                                status: .new,
                                lastReviewed: 0,
                                nextReview: nowMs,
                                correctCount: 0,
                                wrongCount: 0
                            )
                        )
                    )
                }
                addedCount += 1
            }
        }
        for item in phrases {
            let id = item.id
            let pred = #Predicate<CustomPhraseEntity> { $0.id == id }
            if try modelContext.fetch(FetchDescriptor(predicate: pred)).isEmpty {
                modelContext.insert(CustomPhraseEntity(item: item))
                let srsKey = "phrase:\(id)"
                let srsPred = #Predicate<SRSRecordEntity> { $0.itemKey == srsKey }
                if try modelContext.fetch(FetchDescriptor(predicate: srsPred)).isEmpty {
                    modelContext.insert(
                        SRSRecordEntity(
                            dto: SRSRecordDTO(
                                id: id,
                                type: "phrase",
                                mastery: 0,
                                intervalIndex: 0,
                                status: .new,
                                lastReviewed: 0,
                                nextReview: nowMs,
                                correctCount: 0,
                                wrongCount: 0
                            )
                        )
                    )
                }
                addedCount += 1
            }
        }
        if addedCount > 0 {
            let profile = try ensureProfileEntity()
            profile.xp += min(30, addedCount * 2)
            touchStreak(on: profile)
        }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func deleteCustomVocab(id: String) throws -> UserProfileSnapshot {
        let pred = #Predicate<CustomVocabEntity> { $0.id == id }
        for row in try modelContext.fetch(FetchDescriptor(predicate: pred)) {
            modelContext.delete(row)
        }
        let srsKey = "vocab:\(id)"
        let srsPred = #Predicate<SRSRecordEntity> { $0.itemKey == srsKey }
        for rec in try modelContext.fetch(FetchDescriptor(predicate: srsPred)) {
            modelContext.delete(rec)
        }
        let profile = try ensureProfileEntity()
        profile.bookmarkedVocabIDs.removeAll { $0 == id }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func deleteCustomPhrase(id: String) throws -> UserProfileSnapshot {
        let pred = #Predicate<CustomPhraseEntity> { $0.id == id }
        for row in try modelContext.fetch(FetchDescriptor(predicate: pred)) {
            modelContext.delete(row)
        }
        let srsKey = "phrase:\(id)"
        let srsPred = #Predicate<SRSRecordEntity> { $0.itemKey == srsKey }
        for rec in try modelContext.fetch(FetchDescriptor(predicate: srsPred)) {
            modelContext.delete(rec)
        }
        let profile = try ensureProfileEntity()
        profile.bookmarkedPhraseIDs.removeAll { $0 == id }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func importProfileSnapshot(_ incoming: UserProfileSnapshot, mode: BackupImportMode) throws -> UserProfileSnapshot {
        let current = try loadSnapshot()
        let finalSnap = mode == .merge ? ProfileBackupCodec.merge(existing: current, incoming: incoming) : incoming

        let profile = try ensureProfileEntity()
        profile.nickname = finalSnap.nickname
        profile.goalRaw = finalSnap.goal
        profile.xp = finalSnap.xp
        profile.streakDays = finalSnap.streakDays
        profile.lastActiveDate = finalSnap.lastActiveDate
        profile.voiceAccentRaw = finalSnap.voiceAccent.rawValue
        profile.voiceIdentifier = finalSnap.voiceIdentifier
        profile.speechRateSlow = finalSnap.speechRateSlow
        profile.aiDailyQuoteEnabled = finalSnap.aiDailyQuoteEnabled
        profile.blindListeningMode = finalSnap.blindListeningMode
        profile.reducedMotion = finalSnap.reducedMotion
        profile.bookmarkedVocabIDs = finalSnap.bookmarkedVocab
        profile.bookmarkedPhraseIDs = finalSnap.bookmarkedPhrases
        profile.masteredAlphabets = finalSnap.masteredAlphabets
        profile.masteredPhonics = finalSnap.masteredPhonics
        profile.masteredGrammar = finalSnap.masteredGrammar
        profile.completedPacks = finalSnap.completedPacks
        profile.completedScenarios = finalSnap.completedScenarios
        profile.masteredNaturalSpeech = finalSnap.masteredNaturalSpeech
        profile.masteredSlang = finalSnap.masteredSlang
        profile.gameBestScoresJSON = (try? JSONEncoder().encode(finalSnap.gameBestScores)) ?? Data()

        for old in try modelContext.fetch(FetchDescriptor<SRSRecordEntity>()) {
            modelContext.delete(old)
        }
        for rec in finalSnap.srsRecords.values {
            modelContext.insert(SRSRecordEntity(dto: rec))
        }

        for old in try modelContext.fetch(FetchDescriptor<CustomVocabEntity>()) {
            modelContext.delete(old)
        }
        for item in finalSnap.customVocabWords {
            modelContext.insert(CustomVocabEntity(item: item))
        }

        for old in try modelContext.fetch(FetchDescriptor<CustomPhraseEntity>()) {
            modelContext.delete(old)
        }
        for item in finalSnap.customPhrases {
            modelContext.insert(CustomPhraseEntity(item: item))
        }

        try modelContext.save()
        return try loadSnapshot()
    }

    public func clearAllCustomEntries() throws -> UserProfileSnapshot {
        for row in try modelContext.fetch(FetchDescriptor<CustomVocabEntity>()) {
            modelContext.delete(row)
        }
        for row in try modelContext.fetch(FetchDescriptor<CustomPhraseEntity>()) {
            modelContext.delete(row)
        }
        try modelContext.save()
        return try loadSnapshot()
    }

    public func loadCachedSpeech(speechId: String) throws -> [SpeechPassageDTO]? {
        let pred = #Predicate<CachedSpeechEntity> { $0.speechId == speechId }
        guard let entity = try modelContext.fetch(FetchDescriptor(predicate: pred)).first else {
            return nil
        }
        return try JSONDecoder().decode([SpeechPassageDTO].self, from: entity.paragraphsJSON)
    }

    public func saveCachedSpeech(
        speechId: String,
        titleEn: String,
        fullNoticeZh: String,
        paragraphs: [SpeechPassageDTO],
        generatedAtMs: Int64
    ) throws {
        let data = try JSONEncoder().encode(paragraphs)
        let pred = #Predicate<CachedSpeechEntity> { $0.speechId == speechId }
        if let existing = try modelContext.fetch(FetchDescriptor(predicate: pred)).first {
            existing.titleEn = titleEn
            existing.fullNoticeZh = fullNoticeZh
            existing.paragraphsJSON = data
            existing.generatedAtMs = generatedAtMs
        } else {
            modelContext.insert(
                CachedSpeechEntity(
                    speechId: speechId,
                    titleEn: titleEn,
                    fullNoticeZh: fullNoticeZh,
                    paragraphsJSON: data,
                    generatedAtMs: generatedAtMs
                )
            )
        }
        try modelContext.save()
    }

    private func touchStreak(on profile: UserProfileEntity) {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = Calendar.current
        formatter.dateFormat = "yyyy-MM-dd"
        let today = formatter.string(from: .now)
        if profile.lastActiveDate == today {
            if profile.streakDays < 1 {
                profile.streakDays = 1
            }
            return
        }
        if let yesterdayDate = Calendar.current.date(byAdding: .day, value: -1, to: .now),
           profile.lastActiveDate == formatter.string(from: yesterdayDate) {
            profile.streakDays = max(1, profile.streakDays + 1)
        } else {
            profile.streakDays = 1
        }
        profile.lastActiveDate = today
    }

    private func ensureProfileEntity() throws -> UserProfileEntity {
        let existing = try modelContext.fetch(FetchDescriptor<UserProfileEntity>()).first
        if let existing { return existing }
        let created = UserProfileEntity()
        modelContext.insert(created)
        try modelContext.save()
        return created
    }
}
