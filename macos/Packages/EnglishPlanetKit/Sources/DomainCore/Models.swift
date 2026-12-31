import Foundation

public enum NavSection: String, CaseIterable, Identifiable, Sendable {
    case home
    case alphabet
    case phonics
    case vocab
    case phrases
    case grammar
    case speaking
    case fluencyLab
    case naturalSpeech
    case speeches
    case slang
    case games
    case review
    case search
    case progress

    public var id: String { rawValue }

    public var title: String {
        switch self {
        case .home: return "今日概览"
        case .alphabet: return "26 个字母入门"
        case .phonics: return "15 组自然拼读"
        case .vocab: return "高频单词库"
        case .phrases: return "日常实用口语"
        case .grammar: return "图解语法"
        case .speaking: return "情景对话实战"
        case .fluencyLab: return "流利度与外教"
        case .naturalSpeech: return "自然口语解码"
        case .speeches: return "名人演讲精读"
        case .slang: return "俚语与避坑"
        case .games: return "趣味游戏闯关"
        case .review: return "科学复习"
        case .search: return "全库检索"
        case .progress: return "学习数据与备份"
        }
    }

    public var systemImage: String {
        switch self {
        case .home: return "house.fill"
        case .alphabet: return "character.book.closed"
        case .phonics: return "waveform.and.magnifyingglass"
        case .vocab: return "books.vertical.fill"
        case .phrases: return "bubble.left.and.bubble.right.fill"
        case .grammar: return "rectangle.3.group.fill"
        case .speaking: return "mic.fill"
        case .fluencyLab: return "timer.circle.fill"
        case .naturalSpeech: return "ear.and.waveform"
        case .speeches: return "quote.opening"
        case .slang: return "exclamationmark.bubble.fill"
        case .games: return "gamecontroller.fill"
        case .review: return "arrow.clockwise.heart.fill"
        case .search: return "magnifyingglass"
        case .progress: return "chart.bar.xaxis"
        }
    }
}

public enum VoiceAccent: String, Codable, CaseIterable, Sendable {
    case us = "en-US"
    case gb = "en-GB"

    public var label: String {
        switch self {
        case .us: return "美式英语 (en-US)"
        case .gb: return "英式英语 (en-GB)"
        }
    }
}

public enum SRSStatus: String, Codable, Sendable {
    case new
    case learning
    case familiar
    case mastered
    case relearn

    public var label: String {
        switch self {
        case .new: return "新学"
        case .learning: return "学习中"
        case .familiar: return "较熟"
        case .mastered: return "已掌握"
        case .relearn: return "需重学"
        }
    }
}

public struct SRSRecordDTO: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var type: String // "vocab" | "phrase" | "natural_speech"
    public var mastery: Int
    public var intervalIndex: Int
    public var status: SRSStatus?
    public var lastReviewed: Int64
    public var nextReview: Int64
    public var correctCount: Int
    public var wrongCount: Int

    public init(
        id: String,
        type: String,
        mastery: Int,
        intervalIndex: Int,
        status: SRSStatus?,
        lastReviewed: Int64,
        nextReview: Int64,
        correctCount: Int,
        wrongCount: Int
    ) {
        self.id = id
        self.type = type
        self.mastery = mastery
        self.intervalIndex = intervalIndex
        self.status = status
        self.lastReviewed = lastReviewed
        self.nextReview = nextReview
        self.correctCount = correctCount
        self.wrongCount = wrongCount
    }
}

public struct VocabItem: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var word: String
    public var ipa: String
    public var pos: String
    public var meaning: String
    public var theme: String
    public var themes: [String]?
    public var cefr: String?
    public var emoji: String
    public var example: String
    public var exampleZh: String
    public var example2: String?
    public var example2Zh: String?
    public var collocation: String
    public var synonyms: [String]?
    public var antonyms: [String]?
    public var confusableTip: String
    public var freqTier: String?
    public var isCustomImported: Bool?

    public init(
        id: String,
        word: String,
        ipa: String,
        pos: String,
        meaning: String,
        theme: String,
        themes: [String]? = nil,
        cefr: String? = "A1",
        emoji: String = "📝",
        example: String = "",
        exampleZh: String = "",
        example2: String? = nil,
        example2Zh: String? = nil,
        collocation: String = "",
        synonyms: [String]? = nil,
        antonyms: [String]? = nil,
        confusableTip: String = "",
        freqTier: String? = "Core",
        isCustomImported: Bool? = nil
    ) {
        self.id = id
        self.word = word
        self.ipa = ipa
        self.pos = pos
        self.meaning = meaning
        self.theme = theme
        self.themes = themes
        self.cefr = cefr
        self.emoji = emoji
        self.example = example
        self.exampleZh = exampleZh
        self.example2 = example2
        self.example2Zh = example2Zh
        self.collocation = collocation
        self.synonyms = synonyms
        self.antonyms = antonyms
        self.confusableTip = confusableTip
        self.freqTier = freqTier
        self.isCustomImported = isCustomImported
    }
}

public struct PhraseDialogue: Codable, Sendable, Hashable {
    public var speakerA: String
    public var speakerAZh: String
    public var speakerB: String
    public var speakerBZh: String

    public init(speakerA: String, speakerAZh: String, speakerB: String, speakerBZh: String) {
        self.speakerA = speakerA
        self.speakerAZh = speakerAZh
        self.speakerB = speakerB
        self.speakerBZh = speakerBZh
    }
}

public struct DialogueRound: Codable, Sendable, Hashable {
    public var speaker: String
    public var name: String
    public var en: String
    public var zh: String
}

public struct PhraseItem: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var en: String
    public var ipa: String
    public var zh: String
    public var category: String
    public var theme: String?
    public var scene: String
    public var register: String
    public var audioSample: String?
    public var clozeBlankIndex: Int?
    public var clozeDistractors: [String]?
    public var toneReply: String?
    public var formalVersion: String?
    public var neutralVersion: String?
    public var casualVersion: String?
    public var chinglishError: String?
    public var correctExpression: String?
    public var dialogueRounds: [DialogueRound]?
    public var whenNotToUse: String?
    public var alternatives: [String]
    public var dialogue: PhraseDialogue
    public var mistakeTip: String
    public var isCustomImported: Bool?

    public init(
        id: String,
        en: String,
        ipa: String,
        zh: String,
        category: String,
        theme: String? = nil,
        scene: String,
        register: String = "通用",
        alternatives: [String] = [],
        dialogue: PhraseDialogue,
        mistakeTip: String = "",
        isCustomImported: Bool? = nil
    ) {
        self.id = id
        self.en = en
        self.ipa = ipa
        self.zh = zh
        self.category = category
        self.theme = theme
        self.scene = scene
        self.register = register
        self.alternatives = alternatives
        self.dialogue = dialogue
        self.mistakeTip = mistakeTip
        self.isCustomImported = isCustomImported
    }
}

public struct AlphabetItem: Codable, Sendable, Identifiable, Hashable {
    public var id: String { letter }
    public var letter: String
    public var lower: String
    public var nameIpa: String
    public var phonicSound: String
    public var phonicTip: String
    public var word: String
    public var wordIpa: String
    public var wordMeaning: String
    public var emoji: String
    public var sentence: String
    public var sentenceZh: String
    public var svgPath: String
}

public struct PhonicsContrastPair: Codable, Sendable, Hashable {
    public var wordA: String
    public var ipaA: String
    public var meaningA: String
    public var wordB: String
    public var ipaB: String
    public var meaningB: String
    public var noteZh: String
}

public struct PhonicsRule: Codable, Sendable, Identifiable, Hashable {
    public struct PhonicsWord: Codable, Sendable, Hashable, Identifiable {
        public var id: String { word }
        public var word: String
        public var ipa: String
        public var meaning: String
        public var emoji: String
        public var segments: [String]
    }

    public var id: String
    public var pattern: String
    public var ipa: String
    public var titleZh: String
    public var tipZh: String
    public var words: [PhonicsWord]
    public var contrastPair: PhonicsContrastPair?
}

public struct GrammarTopicItem: Codable, Sendable, Identifiable, Hashable {
    public struct Block: Codable, Sendable, Hashable {
        public var label: String
        public var text: String
        public var role: String
    }

    public struct Example: Codable, Sendable, Hashable {
        public var en: String
        public var zh: String
    }

    public struct MistakeGuide: Codable, Sendable, Hashable {
        public var wrong: String
        public var right: String
        public var reasonZh: String
    }

    public struct SlotOption: Codable, Sendable, Hashable {
        public var text: String
        public var zh: String
    }

    public struct DemoSlot: Codable, Sendable, Hashable {
        public var label: String
        public var options: [SlotOption]
    }

    public struct Exercise: Codable, Sendable, Hashable {
        public var type: String // "choice" | "build" | "fix"
        public var promptZh: String
        public var sentenceWithBlank: String?
        public var wrongSentence: String?
        public var options: [String]?
        public var wordBank: [String]?
        public var answer: String
        public var acceptedAnswers: [String]?
        public var explanationZh: String
    }

    public var id: String
    public var title: String
    public var subtitle: String
    public var oneLineZh: String
    public var formula: String
    public var blocks: [Block]
    public var interactiveDemoPromptZh: String?
    public var interactiveDemoSlots: [DemoSlot]?
    public var examples: [Example]
    public var mistake: MistakeGuide
    public var exercises: [Exercise]?
}

public struct ReviewQueueEntry: Sendable, Identifiable, Hashable {
    public let id: String
    public let type: String // "vocab" | "phrase"
    public let title: String
    public let subtitle: String
    public let ipa: String
    public let contextHint: String

    public init(id: String, type: String, title: String, subtitle: String, ipa: String = "", contextHint: String = "") {
        self.id = id
        self.type = type
        self.title = title
        self.subtitle = subtitle
        self.ipa = ipa
        self.contextHint = contextHint
    }
}

public struct VocabPackMeta: Sendable, Identifiable, Hashable {
    public var id: String { title }
    public let title: String
    public let emoji: String
    public let summary: String
    public let matchThemes: [String]

    public static let twelvePacks: [VocabPackMeta] = [
        .init(title: "自我介绍", emoji: "👋", summary: "姓名、国籍、身份与功能词", matchThemes: ["自我介绍", "功能词"]),
        .init(title: "打招呼与告别", emoji: "🤝", summary: "见面问候、道别与礼貌祝福", matchThemes: ["打招呼与告别"]),
        .init(title: "数字与时间", emoji: "🔢", summary: "计数、日期、星期与钟表表达", matchThemes: ["数字、时间、日期", "数字", "时间"]),
        .init(title: "家庭与朋友", emoji: "👨‍👩‍👧‍👦", summary: "家人称呼、朋友社交与动物", matchThemes: ["家庭与朋友", "家庭", "动物"]),
        .init(title: "食物与点餐", emoji: "🍜", summary: "三餐、餐厅点餐、忌口与买单", matchThemes: ["食物与点餐", "食物"]),
        .init(title: "购物与价格", emoji: "🛍️", summary: "询价、试穿、颜色与付款", matchThemes: ["购物与价格", "购物", "颜色"]),
        .init(title: "交通与问路", emoji: "🚇", summary: "问路、公交、地铁与城市地点", matchThemes: ["交通与问路", "交通", "地点"]),
        .init(title: "旅行与酒店", emoji: "✈️", summary: "机场、酒店入住、行李与求助", matchThemes: ["旅行与酒店"]),
        .init(title: "天气与季节", emoji: "☀️", summary: "晴雨冷暖、季节与形容词", matchThemes: ["天气与季节", "天气", "形容词"]),
        .init(title: "情绪与感受", emoji: "😄", summary: "心情表达、动作与态度回应", matchThemes: ["情绪与感受", "情绪", "动词"]),
        .init(title: "工作与学习", emoji: "💼", summary: "办公会议、设备培训与校园", matchThemes: ["工作与学习", "工作", "学校"]),
        .init(title: "看病与应急", emoji: "🏥", summary: "身体部位、症状与紧急求助", matchThemes: ["看病与紧急情况", "身体"]),
    ]
}

public struct SpeechPassageDTO: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var sectionLabel: String
    public var en: String
    public var pauseAnnotatedEn: String?
    public var zh: String
    public var deliveryTip: String?
}

public struct FamousSpeechDTO: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var editionType: String
    public var copyrightNoticeZh: String
    public var speaker: String
    public var speakerZh: String
    public var titleEn: String
    public var titleZh: String
    public var yearAndPlace: String
    public var difficulty: String
    public var estimatedMinutes: Int
    public var coreTheme: String
    public var contextBackground: String
    public var rhetoricHighlights: [String]
    public var passages: [SpeechPassageDTO]
}

public struct CurriculumManifest: Codable, Sendable {
    public var schemaVersion: Int
    public var exportedAt: String
    public var counts: [String: Int]
}

public struct ScenarioItem: Codable, Sendable, Identifiable, Hashable {
    public struct CoreWord: Codable, Sendable, Hashable, Identifiable {
        public var id: String { word }
        public var word: String
        public var ipa: String
        public var meaning: String
    }

    public struct CorePhrase: Codable, Sendable, Hashable, Identifiable {
        public var id: String { en }
        public var en: String
        public var ipa: String
        public var zh: String
    }

    public struct DialogueLine: Codable, Sendable, Hashable, Identifiable {
        public var id: String { "\(speaker)_\(en)" }
        public var speaker: String
        public var name: String
        public var avatar: String
        public var en: String
        public var ipa: String
        public var zh: String
    }

    public struct TurnOption: Codable, Sendable, Hashable, Identifiable {
        public var id: String { en }
        public var en: String
        public var zh: String
        public var isBest: Bool
        public var feedbackZh: String
    }

    public struct InteractiveTurn: Codable, Sendable, Hashable, Identifiable {
        public var id: String { npcLine }
        public var npcLine: String
        public var npcIpa: String
        public var npcZh: String
        public var options: [TurnOption]
    }

    public struct ReplacerOption: Codable, Sendable, Hashable, Identifiable {
        public var id: String { en }
        public var en: String
        public var zh: String
    }

    public struct PatternReplacer: Codable, Sendable, Hashable {
        public var templateBefore: String
        public var templateAfter: String
        public var zhBefore: String
        public var options: [ReplacerOption]
    }

    public var id: String
    public var title: String
    public var emoji: String
    public var description: String
    public var roleA: String
    public var roleB: String
    public var coreWords: [CoreWord]
    public var corePhrases: [CorePhrase]
    public var dialogue: [DialogueLine]
    public var interactiveTurns: [InteractiveTurn]
    public var patternReplacer: PatternReplacer?
}

public struct NaturalSpeechItem: Codable, Sendable, Identifiable, Hashable {
    public struct Token: Codable, Sendable, Hashable {
        public var text: String
        public var role: String
        public var note: String?
    }

    public struct Chunk: Codable, Sendable, Hashable {
        public var en: String
        public var zh: String
    }

    public struct UsageLimits: Codable, Sendable, Hashable {
        public var commonCase: String
        public var contextConstraint: String
        public var accentDifference: String
    }

    public struct IPAComparison: Codable, Sendable, Hashable {
        public var careful: String
        public var natural: String
        public var verificationStatus: String?
    }

    public struct ListeningRestoreQuiz: Codable, Sendable, Hashable {
        public var promptZh: String
        public var options: [String]
        public var answerIndex: Int
        public var explanationZh: String
        public var usesScoredTts: Bool?
    }

    public struct ExtraExample: Codable, Sendable, Hashable {
        public var en: String
        public var zh: String
        public var note: String
    }

    public struct DisambiguationNote: Codable, Sendable, Hashable {
        public var titleZh: String
        public var detailZh: String
        public var extraExamples: [ExtraExample]?
    }

    public struct StrongVsWeakDetail: Codable, Sendable, Hashable {
        public var word: String
        public var strongIpa: String
        public var weakIpa: String
        public var ipaStatus: String?
        public var whenWeakZh: String
        public var whenStrongZh: String
    }

    public var id: String
    public var submoduleId: String
    public var contentType: String
    public var stage: String
    public var orderInPath: Int
    public var titleZh: String
    public var phenomenonTag: String
    public var standardWrittenSentence: String
    public var zhMeaning: String
    public var targetPhenomenon: String
    public var phenomenonBoundary: String
    public var fullForm: String?
    public var contractedOrReducedForm: String?
    public var spokenUsageStatus: String
    public var standardWrittenAlt: String?
    public var registerTag: String
    public var accentTag: String
    public var beginnerExplanation: String
    public var whyHardZh: String
    public var usageLimits: UsageLimits?
    public var ipaComparison: IPAComparison?
    public var tokens: [Token]?
    public var chunks: [Chunk]?
    public var expressionTipZh: String?
    public var listeningRestoreQuiz: ListeningRestoreQuiz?
    public var disambiguationNote: DisambiguationNote?
    public var linkedVisualSentence: String?
    public var linkGapIndices: [Int]?
    public var strongVsWeakDetail: StrongVsWeakDetail?

    public var submoduleLabel: String {
        switch submoduleId {
        case "contractions": return "缩约形式"
        case "linking": return "自然连读"
        case "weak_forms": return "弱读"
        case "stress_intonation": return "重音与语调"
        case "informal_reductions": return "口语减音"
        default: return submoduleId
        }
    }
}

public struct SlangItem: Codable, Sendable, Identifiable, Hashable {
    public struct SlangDialogue: Codable, Sendable, Hashable {
        public var speakerA: String
        public var speakerAZh: String
        public var speakerB: String
        public var speakerBZh: String
    }

    public struct SlangQuiz: Codable, Sendable, Hashable {
        public var promptZh: String
        public var options: [String]
        public var answerIndex: Int
        public var explanationZh: String
    }

    public var id: String
    public var expression: String
    public var ipa: String
    public var category: String
    public var registerLevel: String
    public var literalZh: String
    public var meaningZh: String
    public var politeAlternative: String
    public var politeAlternativeZh: String
    public var whenToUse: String
    public var warningNote: String
    public var dialogue: SlangDialogue
    public var quiz: SlangQuiz?
}

public enum GameID: String, CaseIterable, Identifiable, Sendable {
    case memoryFlip
    case listeningMaze
    case sentenceFactory
    case situationQuest
    case dailyChallenge
    case wordMatch
    case audioCatch
    case soundDetective
    case grammarRocket
    case wordFishing
    case speakingRelay

    public var id: String { rawValue }
}

public struct GameMeta: Sendable, Identifiable, Hashable {
    public var id: GameID
    public let title: String
    public let desc: String
    public let emoji: String
    public let durationSec: Int
    public let systemImage: String

    public static let catalog: [GameMeta] = [
        .init(id: .memoryFlip, title: "单词记忆翻牌", desc: "限时翻开卡片，配对英文单词和中文释义", emoji: "🃏", durationSec: 65, systemImage: "square.grid.3x3.fill"),
        .init(id: .listeningMaze, title: "听力迷宫", desc: "听英语方向和物体指令，选对路径走出迷宫", emoji: "🧭", durationSec: 60, systemImage: "safari.fill"),
        .init(id: .sentenceFactory, title: "造句工厂", desc: "点选单词积木按语序拼出地道英文句子", emoji: "🏭", durationSec: 75, systemImage: "hammer.fill"),
        .init(id: .situationQuest, title: "情景对话闯关", desc: "生活场景连环对话，选对最得体回应通关", emoji: "💬", durationSec: 80, systemImage: "bubble.left.and.exclamationmark.bubble.right.fill"),
        .init(id: .dailyChallenge, title: "每日挑战（10题）", desc: "按当天日期随机生成词汇、语法、俚语与听力综合赛", emoji: "🏆", durationSec: 120, systemImage: "trophy.fill"),
        .init(id: .wordMatch, title: "单词消消乐", desc: "左右快速配对消除英文单词和中文释义", emoji: "✨", durationSec: 45, systemImage: "sparkles"),
        .init(id: .audioCatch, title: "听音抓词", desc: "听英文朗读，快速抓住正确单词卡累计连击", emoji: "🎧", durationSec: 45, systemImage: "headphones"),
        .init(id: .soundDetective, title: "发音小侦探", desc: "听两个英文词，判断读音相同还是易混词", emoji: "🔎", durationSec: 50, systemImage: "magnifyingglass.circle.fill"),
        .init(id: .grammarRocket, title: "语法飞船", desc: "选对语法填空，助推飞船穿越星球", emoji: "🚀", durationSec: 50, systemImage: "paperplane.fill"),
        .init(id: .wordFishing, title: "单词钓鱼", desc: "在海洋里钓起匹配中文意思的英文鱼", emoji: "🐟", durationSec: 45, systemImage: "drop.fill"),
        .init(id: .speakingRelay, title: "口语接力", desc: "听示范后开口跟读（离线语音识别评分），完成 4 棒接力", emoji: "🎙️", durationSec: 90, systemImage: "mic.circle.fill"),
    ]
}

public struct CurriculumBundle: Sendable {
    public let manifest: CurriculumManifest
    public let alphabet: [AlphabetItem]
    public let phonics: [PhonicsRule]
    public let vocab: [VocabItem]
    public let phrases: [PhraseItem]
    public let grammar: [GrammarTopicItem]
    public let speeches: [FamousSpeechDTO]
    public let scenarios: [ScenarioItem]
    public let naturalSpeech: [NaturalSpeechItem]
    public let slang: [SlangItem]

    public init(
        manifest: CurriculumManifest,
        alphabet: [AlphabetItem],
        phonics: [PhonicsRule],
        vocab: [VocabItem],
        phrases: [PhraseItem],
        grammar: [GrammarTopicItem],
        speeches: [FamousSpeechDTO],
        scenarios: [ScenarioItem] = [],
        naturalSpeech: [NaturalSpeechItem] = [],
        slang: [SlangItem] = []
    ) {
        self.manifest = manifest
        self.alphabet = alphabet
        self.phonics = phonics
        self.vocab = vocab
        self.phrases = phrases
        self.grammar = grammar
        self.speeches = speeches
        self.scenarios = scenarios
        self.naturalSpeech = naturalSpeech
        self.slang = slang
    }
}

public struct DailyQuoteDTO: Codable, Sendable, Hashable {
    public struct BreakdownItem: Codable, Sendable, Hashable {
        public var phrase: String
        public var ipaOrNote: String
        public var meaningZh: String
    }

    public struct GrammarHighlight: Codable, Sendable, Hashable {
        public var pattern: String
        public var explanationZh: String
    }

    public var quoteEn: String
    public var quoteZh: String
    public var author: String
    public var themeTag: String
    public var breakdown: [BreakdownItem]
    public var grammarHighlight: GrammarHighlight
    public var dailyChallengePrompt: String
    public var date: String
    public var theme: String
    public var generatedAt: Int64
}

public struct MistakeDTO: Codable, Sendable, Identifiable, Hashable {
    public var id: String
    public var itemType: String
    public var prompt: String
    public var expected: String
    public var meaning: String
    public var tip: String
    public var count: Int
    public var lastWrongAt: Int64

    public init(
        id: String,
        itemType: String,
        prompt: String,
        expected: String,
        meaning: String,
        tip: String,
        count: Int,
        lastWrongAt: Int64
    ) {
        self.id = id
        self.itemType = itemType
        self.prompt = prompt
        self.expected = expected
        self.meaning = meaning
        self.tip = tip
        self.count = count
        self.lastWrongAt = lastWrongAt
    }
}

public struct UserProfileSnapshot: Codable, Sendable {
    public var nickname: String
    public var goal: String
    public var xp: Int
    public var streakDays: Int
    public var lastActiveDate: String
    public var voiceAccent: VoiceAccent
    public var voiceIdentifier: String
    public var speechRateSlow: Bool
    public var aiDailyQuoteEnabled: Bool
    public var blindListeningMode: Bool
    public var reducedMotion: Bool
    public var srsRecords: [String: SRSRecordDTO]
    public var mistakes: [MistakeDTO]
    public var customVocabWords: [VocabItem]
    public var customPhrases: [PhraseItem]
    public var bookmarkedVocab: [String]
    public var bookmarkedPhrases: [String]
    public var masteredAlphabets: [String]
    public var masteredPhonics: [String]
    public var masteredGrammar: [String]
    public var completedPacks: [String]
    public var completedScenarios: [String]
    public var masteredNaturalSpeech: [String]
    public var masteredSlang: [String]
    public var gameBestScores: [String: Int]

    public init(
        nickname: String = "英语探索者",
        goal: String = "日常交流",
        xp: Int = 0,
        streakDays: Int = 1,
        lastActiveDate: String = "",
        voiceAccent: VoiceAccent = .us,
        voiceIdentifier: String = "",
        speechRateSlow: Bool = false,
        aiDailyQuoteEnabled: Bool = true,
        blindListeningMode: Bool = false,
        reducedMotion: Bool = false,
        srsRecords: [String: SRSRecordDTO] = [:],
        mistakes: [MistakeDTO] = [],
        customVocabWords: [VocabItem] = [],
        customPhrases: [PhraseItem] = [],
        bookmarkedVocab: [String] = [],
        bookmarkedPhrases: [String] = [],
        masteredAlphabets: [String] = [],
        masteredPhonics: [String] = [],
        masteredGrammar: [String] = [],
        completedPacks: [String] = [],
        completedScenarios: [String] = [],
        masteredNaturalSpeech: [String] = [],
        masteredSlang: [String] = [],
        gameBestScores: [String: Int] = [:]
    ) {
        self.nickname = nickname
        self.goal = goal
        self.xp = xp
        self.streakDays = streakDays
        self.lastActiveDate = lastActiveDate
        self.voiceAccent = voiceAccent
        self.voiceIdentifier = voiceIdentifier
        self.speechRateSlow = speechRateSlow
        self.aiDailyQuoteEnabled = aiDailyQuoteEnabled
        self.blindListeningMode = blindListeningMode
        self.reducedMotion = reducedMotion
        self.srsRecords = srsRecords
        self.mistakes = mistakes
        self.customVocabWords = customVocabWords
        self.customPhrases = customPhrases
        self.bookmarkedVocab = bookmarkedVocab
        self.bookmarkedPhrases = bookmarkedPhrases
        self.masteredAlphabets = masteredAlphabets
        self.masteredPhonics = masteredPhonics
        self.masteredGrammar = masteredGrammar
        self.completedPacks = completedPacks
        self.completedScenarios = completedScenarios
        self.masteredNaturalSpeech = masteredNaturalSpeech
        self.masteredSlang = masteredSlang
        self.gameBestScores = gameBestScores
    }
}
