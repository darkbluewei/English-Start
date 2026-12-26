import Foundation
import Testing
@testable import DomainCore
@testable import PersistenceKit

@Suite("DomainCore Migration Tests")
struct DomainCoreTests {
    @Test("Curriculum repository loads all bundled datasets cleanly")
    func loadsBundledCurriculum() async throws {
        let repo = CurriculumRepository()
        let bundle = try await repo.loadBundle()
        #expect(bundle.alphabet.count == 26)
        #expect(bundle.phonics.count == 15)
        #expect(bundle.vocab.count >= 1000)
        #expect(bundle.phrases.count >= 521)
        #expect(bundle.grammar.count >= 36)
        #expect(bundle.speeches.count >= 10)
    }

    @Test("Custom entry parser handles BOM CSV, mixed delimiters, JSON, and deduplication")
    func parsesCustomEntriesAndSkipsDuplicates() async throws {
        let repo = CurriculumRepository()
        let bundle = try await repo.loadBundle()

        let sampleResult = CustomEntryParser.parse(
            rawInput: CustomEntryParser.csvTemplateContent(),
            mode: .auto,
            existingBuiltInVocab: bundle.vocab,
            existingBuiltInPhrases: bundle.phrases,
            existingCustomVocab: [],
            existingCustomPhrases: []
        )

        let readyVocab = sampleResult.candidates.filter { !$0.duplicate && $0.kind == .vocab }
        let readyPhrases = sampleResult.candidates.filter { !$0.duplicate && $0.kind == .phrase }
        #expect(readyVocab.count == 2)
        #expect(readyPhrases.count == 2)
        #expect(sampleResult.skippedRows.isEmpty)

        let mixedInput = """
        coffee | 咖啡
        solenoid\t电磁阀
        "Please adjust the conveyor speed", "请调整传送带速度", 工作
        """
        let mixedResult = CustomEntryParser.parse(
            rawInput: mixedInput,
            mode: .auto,
            existingBuiltInVocab: bundle.vocab,
            existingBuiltInPhrases: bundle.phrases,
            existingCustomVocab: [],
            existingCustomPhrases: []
        )
        #expect(mixedResult.candidates.filter { $0.duplicate && $0.english == "coffee" }.count == 1)
        #expect(mixedResult.candidates.filter { !$0.duplicate }.count == 2)
    }

    @Test("SRS engine schedules intervals [0, 1, 3, 7, 14, 30] and relearn correctly")
    func srsSchedulingParity() {
        let wrong = SRSEngine.updatedRecord(existing: nil, itemId: "v1", type: "vocab", isCorrect: false)
        #expect(wrong.status == .relearn)
        #expect(wrong.intervalIndex == 0)

        let firstRight = SRSEngine.updatedRecord(existing: nil, itemId: "v2", type: "vocab", isCorrect: true)
        #expect(firstRight.intervalIndex == 1)
        #expect(firstRight.correctCount == 1)
    }

    @Test("SwiftData in-memory PersistenceStore imports and deletes custom entries")
    func swiftDataPersistenceRoundTrip() async throws {
        let container = try PersistenceContainerFactory.makeContainer(inMemory: true)
        let store = PersistenceStore(modelContainer: container)

        let word = VocabItem(
            id: "cv_test_solenoid",
            word: "solenoid",
            ipa: "/ˈsoʊlənɔɪd/",
            pos: "n.",
            meaning: "电磁阀",
            theme: "工作与学习",
            isCustomImported: true
        )
        let snap1 = try await store.importCustomEntries(vocab: [word], phrases: [])
        #expect(snap1.customVocabWords.count == 1)
        #expect(snap1.xp > 0)

        let snap2 = try await store.deleteCustomVocab(id: "cv_test_solenoid")
        #expect(snap2.customVocabWords.isEmpty)
    }

    @Test("SVGPathParser parses all 26 alphabet tracing guides and scores coverage accurately")
    func parsesAllAlphabetSVGPaths() async throws {
        let repo = CurriculumRepository()
        let bundle = try await repo.loadBundle()
        #expect(bundle.alphabet.count == 26)

        for item in bundle.alphabet {
            let cmds = SVGPathParser.parse(item.svgPath)
            #expect(!cmds.isEmpty)
            let samples = SVGPathParser.samplePoints(item.svgPath, stepsPerSegment: 8)
            #expect(!samples.isEmpty)
            #expect(SVGPathParser.coveragePercent(guideSamples: samples, userPoints: samples) == 100)
            #expect(SVGPathParser.coveragePercent(guideSamples: samples, userPoints: []) == 0)
        }
    }

    @Test("Phase 2 curriculum metadata: phonics contrast pairs, grammar exercises, and 12 vocab packs")
    func phase2CurriculumMetadata() async throws {
        let repo = CurriculumRepository()
        let bundle = try await repo.loadBundle()

        let contrastCount = bundle.phonics.filter { $0.contrastPair != nil }.count
        #expect(contrastCount >= 8)

        let withExercises = bundle.grammar.filter { !($0.exercises ?? []).isEmpty }.count
        #expect(withExercises >= 30)

        let withSlots = bundle.grammar.filter { !($0.interactiveDemoSlots ?? []).isEmpty }.count
        #expect(withSlots >= 30)

        #expect(VocabPackMeta.twelvePacks.count == 12)
        for pack in VocabPackMeta.twelvePacks {
            let matchSet = Set(pack.matchThemes)
            let count = bundle.vocab.filter { w in
                matchSet.contains(w.theme) || (w.themes ?? []).contains(where: { matchSet.contains($0) })
            }.count
            #expect(count > 0)
        }
    }

    @Test("SwiftData PersistenceStore tracks Phase 2 mastery progress idempotently")
    func swiftDataPhase2Mastery() async throws {
        let container = try PersistenceContainerFactory.makeContainer(inMemory: true)
        let store = PersistenceStore(modelContainer: container)

        _ = try await store.markAlphabetMastered("A")
        let s1 = try await store.markAlphabetMastered("A")
        #expect(s1.masteredAlphabets == ["A"])
        #expect(s1.xp == 5)

        let s2 = try await store.markPhonicsMastered(s1.masteredPhonics.first ?? "ph_short_a")
        #expect(s2.masteredPhonics.count == 1)

        let s3 = try await store.markGrammarMastered("be_verb")
        #expect(s3.masteredGrammar == ["be_verb"])

        let s4 = try await store.markPackCompleted("自我介绍")
        #expect(s4.completedPacks == ["自我介绍"])
        #expect(s4.xp == 46)
    }

    @Test("Phase 3 curriculum datasets load completely: scenarios, natural speech, slang, and 11 games")
    func phase3CurriculumAndGames() async throws {
        let repo = CurriculumRepository()
        let bundle = try await repo.loadBundle()

        #expect(bundle.scenarios.count == 34)
        #expect(bundle.naturalSpeech.count == 48)
        #expect(bundle.slang.count == 56)
        #expect(GameMeta.catalog.count == 11)
        #expect(bundle.scenarios.allSatisfy { !$0.dialogue.isEmpty })
        #expect(bundle.naturalSpeech.allSatisfy { $0.listeningRestoreQuiz != nil })
        #expect(bundle.slang.allSatisfy { $0.quiz != nil })
    }

    @Test("SpeechScorer evaluates exact, contracted, fuzzy, and empty spoken transcripts accurately")
    func speechScorerAccuracy() {
        let exact = SpeechScorer.evaluate(expected: "I'm ready now.", spoken: "I am ready now")
        #expect(exact.scorePercent == 100)
        #expect(exact.missedWords.isEmpty)

        let partial = SpeechScorer.evaluate(expected: "Nice to meet you!", spoken: "nice meet")
        #expect(partial.scorePercent >= 50 && partial.scorePercent < 100)
        #expect(partial.missedWords.contains("you"))

        let empty = SpeechScorer.evaluate(expected: "Hello world", spoken: "")
        #expect(empty.scorePercent == 0)
        #expect(empty.missedWords.count == 2)

        let reduction = SpeechScorer.evaluate(expected: "I am going to want to do it", spoken: "I'm gonna wanna do it")
        #expect(reduction.scorePercent >= 95)

        let negAndWill = SpeechScorer.evaluate(expected: "I did not know we will go and let us start", spoken: "I didn't know we'll go and let's start")
        #expect(negAndWill.scorePercent == 100)
    }

    @Test("SpeechScorer generates targeted pronunciation tips for Mandarin speakers")
    func speechScorerPronunciationTips() {
        let tips = SpeechScorer.generatePronunciationTips(for: ["three", "very", "world", "friends"])
        #expect(tips.count == 3)
        #expect(tips.contains(where: { $0.contains("th") }))
        #expect(tips.contains(where: { $0.contains("v") }))
        #expect(tips.contains(where: { $0.contains("r") }))

        let endTips = SpeechScorer.generatePronunciationTips(for: ["asked", "friends"])
        #expect(endTips.contains(where: { $0.contains("词尾辅音") }))
    }

    @Test("SRS 3-tier rating skips introductory period for easy words")
    func srsEasyRatingSkipsIntro() {
        let easyNew = SRSEngine.updatedRecord(existing: nil, itemId: "v_easy", type: "vocab", rating: .easy)
        #expect(easyNew.intervalIndex >= 3)
        #expect(easyNew.mastery >= 3)
        let preview = SRSEngine.previewNextInterval(record: nil, rating: .easy)
        #expect(preview.days >= 7)

        let again = SRSEngine.updatedRecord(existing: easyNew, itemId: "v_easy", type: "vocab", rating: .again)
        #expect(again.status == .relearn)
        #expect(again.intervalIndex == 0)
    }

    @Test("SwiftData PersistenceStore tracks Phase 3 mastery and keeps highest game scores")
    func swiftDataPhase3Persistence() async throws {
        let container = try PersistenceContainerFactory.makeContainer(inMemory: true)
        let store = PersistenceStore(modelContainer: container)

        let s1 = try await store.markScenarioCompleted("intro")
        #expect(s1.completedScenarios == ["intro"])
        #expect(s1.xp == 15)

        let s2 = try await store.markNaturalSpeechMastered("ns_con_im")
        #expect(s2.masteredNaturalSpeech == ["ns_con_im"])

        let s3 = try await store.markSlangMastered("sl_id_01")
        #expect(s3.masteredSlang == ["sl_id_01"])

        _ = try await store.recordGameScore(gameId: GameID.memoryFlip.rawValue, score: 120, xpBonus: 20)
        let s4 = try await store.recordGameScore(gameId: GameID.memoryFlip.rawValue, score: 80, xpBonus: 10)
        #expect(s4.gameBestScores[GameID.memoryFlip.rawValue] == 120)
    }

    @Test("ProfileBackupCodec round-trips Web UserProfile JSON and merges cleanly")
    func webBackupCodecRoundTripAndMerge() throws {
        let local = UserProfileSnapshot(
            nickname: "本地学习者",
            xp: 120,
            streakDays: 5,
            speechRateSlow: true,
            srsRecords: [
                "v1": SRSRecordDTO(id: "v1", type: "vocab", mastery: 3, intervalIndex: 2, status: .familiar, lastReviewed: 1000, nextReview: 5000, correctCount: 3, wrongCount: 0)
            ],
            masteredAlphabets: ["A", "B"],
            masteredSlang: ["sl_id_01"],
            gameBestScores: ["memoryFlip": 90]
        )

        let data = try ProfileBackupCodec.exportWebCompatibleJSON(from: local)
        let decoded = try ProfileBackupCodec.decodeSnapshot(from: data)
        #expect(decoded.nickname == "本地学习者")
        #expect(decoded.speechRateSlow == true)
        #expect(decoded.gameBestScores["memoryFlip"] == 90)
        #expect(decoded.masteredSlang == ["sl_id_01"])

        let webIncoming = """
        {
          "nickname": "网页同步",
          "xp": 250,
          "streakDays": 8,
          "speechRateMode": "normal",
          "masteredAlphabets": ["B", "C"],
          "completedNaturalSpeechIds": ["ns_con_im"],
          "masteredSlangIds": ["sl_id_02"],
          "gameHighScores": {
            "memoryFlip": { "score": 140, "stars": 3 },
            "wordMatch": { "score": 80, "stars": 2 }
          },
          "srsRecords": {
            "v1": { "id": "v1", "type": "vocab", "mastery": 4, "intervalIndex": 4, "status": "mastered", "lastReviewed": 2000, "nextReview": 9000, "correctCount": 5, "wrongCount": 0 }
          }
        }
        """.data(using: .utf8)!

        let parsedWeb = try ProfileBackupCodec.decodeSnapshot(from: webIncoming)
        let merged = ProfileBackupCodec.merge(existing: local, incoming: parsedWeb)
        #expect(merged.xp == 250)
        #expect(merged.streakDays == 8)
        #expect(merged.masteredAlphabets == ["A", "B", "C"])
        #expect(merged.masteredNaturalSpeech == ["ns_con_im"])
        #expect(merged.masteredSlang == ["sl_id_01", "sl_id_02"])
        #expect(merged.gameBestScores["memoryFlip"] == 140)
        #expect(merged.gameBestScores["wordMatch"] == 80)
        #expect(merged.srsRecords["v1"]?.mastery == 4)
    }

    @Test("SwiftData PersistenceStore imports profile snapshots in merge and replace modes")
    func swiftDataBackupImportModes() async throws {
        let container = try PersistenceContainerFactory.makeContainer(inMemory: true)
        let store = PersistenceStore(modelContainer: container)

        _ = try await store.markAlphabetMastered("A")
        let incoming = UserProfileSnapshot(
            nickname: "恢复用户",
            xp: 500,
            masteredAlphabets: ["B"],
            gameBestScores: ["audioCatch": 110]
        )

        let merged = try await store.importProfileSnapshot(incoming, mode: .merge)
        #expect(merged.masteredAlphabets == ["A", "B"])
        #expect(merged.gameBestScores["audioCatch"] == 110)

        let replaced = try await store.importProfileSnapshot(incoming, mode: .replace)
        #expect(replaced.masteredAlphabets == ["B"])
        #expect(replaced.nickname == "恢复用户")
    }
}
