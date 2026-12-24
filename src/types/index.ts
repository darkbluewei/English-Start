export type LearningGoal = '旅行' | '日常交流' | '职场' | '考试' | '兴趣';

export type NavTab =
  | 'home'
  | 'alphabet'
  | 'phonics'
  | 'vocab'
  | 'phrases'
  | 'grammar'
  | 'speaking'
  | 'games'
  | 'review'
  | 'progress'
  | 'memory'
  | 'search'
  | 'ladder'
  | 'slang'
  | 'speeches'
  | 'natural_speech'
  | 'materials'
  | 'notebook';

export type SRSStatus = 'new' | 'learning' | 'familiar' | 'mastered' | 'relearn';

export interface SRSRecord {
  id: string;
  type: 'vocab' | 'phrase' | 'natural_speech';
  mastery: number; // 0 to 5
  intervalIndex: number; // maps to [0, 1, 3, 7, 14, 30] days
  status?: SRSStatus;
  lastReviewed: number; // timestamp ms
  nextReview: number; // timestamp ms
  correctCount: number;
  wrongCount: number;
}

export interface GameHistoryEntry {
  id: string;
  gameId: string;
  gameTitle: string;
  score: number;
  accuracy: number;
  durationSec: number;
  stars: number;
  playedAt: number;
}

export interface MistakeItem {
  id: string;
  itemType: 'vocab' | 'phrase' | 'grammar' | 'phonics' | 'alphabet' | 'natural_speech' | 'custom';
  prompt: string;
  expected: string;
  meaning: string;
  tip: string;
  count: number;
  lastWrongAt: number;
}

export interface CustomExpressionItem {
  id: string;
  en: string;
  zh: string;
  sceneTag: '日常' | '旅行' | '职场' | '点餐' | '应急' | '其他';
  note?: string;
  createdAt: number;
  practicedCount?: number;
}

export interface DailyPlanState {
  date: string; // YYYY-MM-DD
  reviewDone: boolean;
  newWordsDone: boolean;
  speakingDone: boolean;
  gameDone: boolean;
}

export interface LevelProgress {
  unlocked: boolean;
  stars: number; // 0 to 3
  progress: number; // 0 to 100
}

export type VoiceAccent = 'en-US' | 'en-GB';
export type VoiceEngine = 'auto' | 'local' | 'online_google';

export type FoundationLevel = 'absolute_beginner' | 'some_foundation' | 'intermediate';
export type DailyTimeMinutes = 5 | 10 | 20 | 30;

export interface DiagnosticAnswers {
  knowsLetters: 'yes' | 'somewhat' | 'no';
  knowsGreetings: 'yes' | 'somewhat' | 'no';
  knowsWords: 'yes' | 'somewhat' | 'no';
  knowsSentences: 'yes' | 'somewhat' | 'no';
  dailyTime: DailyTimeMinutes;
}

export interface AbilityLadderRecord {
  readingRecognition: number; // 0 to 3
  listeningRecognition: number; // 0 to 3
  promptRecall: number; // 0 to 3
  contextExpression: number; // 0 to 3
  lastUpdated?: number;
}

export type ScenarioLadderStageKey = 'demo' | 'replace' | 'recall' | 'dialogue' | 'summary';
export type ScenarioLadderStageStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export interface ScenarioLadderProgress {
  currentStep: 1 | 2 | 3 | 4 | 5;
  stages: Record<ScenarioLadderStageKey, ScenarioLadderStageStatus>;
  selectedPatternIndices?: number[];
  playedDialogueIndices?: number[];
  lastInputRecall?: string;
  lastTaskResponse?: string;
  updatedAt: number;
}

export interface UserProfile {
  nickname: string;
  goal: LearningGoal;
  foundationLevel?: FoundationLevel;
  dailyTimeMinutes?: DailyTimeMinutes;
  diagnosticAnswers?: DiagnosticAnswers;
  reviewIntensity?: 'gentle' | 'standard' | 'intensive';
  onboardingCompleted: boolean;
  recommendedStart: 1 | 3 | 6;
  soundEnabled: boolean;
  darkMode: boolean;
  speechRateMode: 'normal' | 'slow';
  voiceAccent?: VoiceAccent;
  voiceEngine?: VoiceEngine;
  voiceURI?: string;
  aiDailyQuoteEnabled?: boolean;
  blindListeningMode?: boolean;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  comebackPromptDate?: string; // YYYY-MM-DD when comeback gap was detected
  comebackGapDays?: number;
  comebackCompletedDate?: string; // YYYY-MM-DD when comeback mini-session finished/dismissed
  totalSpeakingCount: number;
  totalCorrectAnswers: number;
  totalAttempts: number;
  xp: number;
  lastCelebratedLevel?: number;
  currentCombo?: number;
  bestCombo?: number;
  totalCardsReviewed?: number;
  completedDialoguesCount?: number;
  completedPacks?: string[];
  completedDailyPlansCount?: number;
  dailyPlanCompletedDates?: string[];
  lingoHintsDate?: string;
  lingoHintsUsedToday?: number;
  masteredAlphabets: string[];
  masteredPhonics: string[];
  masteredGrammar: string[];
  grammarSolvedMap?: Record<string, number[]>;
  completedScenarios: string[];
  spokenItems?: string[];
  packSubProgress?: Record<
    string,
    {
      wordsDone?: boolean;
      phrasesDone?: boolean;
      dialoguesDone?: boolean;
      speakingDone?: boolean;
      reviewDone?: boolean;
      gameDone?: boolean;
    }
  >;
  gameHighScores: Record<string, { score: number; stars: number; bestAccuracy?: number; bestTimeSec?: number }>;
  gameHistory?: GameHistoryEntry[];
  dailyChallengeDoneDate?: string;
  dailyReviewCounts?: Record<string, number>;
  srsRecords: Record<string, SRSRecord>;
  abilityLadder?: Record<string, AbilityLadderRecord>;
  scenarioLadderProgress?: Record<string, ScenarioLadderProgress>;
  dailyQuotesCache?: Record<string, DailyQuoteItem>;
  savedQuotes?: DailyQuoteItem[];
  customExpressions?: CustomExpressionItem[];
  customVocabWords?: VocabWord[];
  customPhrases?: PhraseItem[];
  masteredSlangIds?: string[];
  slangQuizSolved?: string[];
  completedSpeeches?: string[];
  speechSolvedMap?: Record<string, number[]>;
  completedNaturalSpeechIds?: string[];
  naturalSpeechQuizSolved?: string[];
  bookmarkedNaturalSpeech?: string[];
  naturalListeningAttempts?: number;
  naturalListeningCorrect?: number;
  naturalExpressionPracticeCount?: number;
  reducedMotion?: boolean;
  mistakes: MistakeItem[];
  dailyPlan: DailyPlanState;
  levels: Record<number, LevelProgress>;
  bookmarkedVocab: string[];
  bookmarkedPhrases: string[];
}

export interface AlphabetItem {
  letter: string;
  lower: string;
  nameIpa: string;
  phonicSound: string;
  phonicTip: string;
  word: string;
  wordIpa: string;
  wordMeaning: string;
  emoji: string;
  sentence: string;
  sentenceZh: string;
  svgPath: string;
}

export interface PhonicsWord {
  word: string;
  ipa: string;
  meaning: string;
  emoji: string;
  segments: string[];
}

export interface PhonicsRule {
  id: string;
  pattern: string;
  ipa: string;
  titleZh: string;
  tipZh: string;
  words: PhonicsWord[];
  contrastPair?: {
    wordA: string;
    ipaA: string;
    meaningA: string;
    wordB: string;
    ipaB: string;
    meaningB: string;
    noteZh: string;
  };
}

export type VocabTheme =
  | '自我介绍'
  | '打招呼与告别'
  | '数字、时间、日期'
  | '家庭与朋友'
  | '食物与点餐'
  | '购物与价格'
  | '交通与问路'
  | '旅行与酒店'
  | '天气与季节'
  | '情绪与感受'
  | '工作与学习'
  | '看病与紧急情况'
  | '功能词'
  | '家庭'
  | '数字'
  | '时间'
  | '颜色'
  | '食物'
  | '动物'
  | '天气'
  | '身体'
  | '情绪'
  | '学校'
  | '工作'
  | '交通'
  | '购物'
  | '地点'
  | '动词'
  | '形容词';

export interface VocabWord {
  id: string;
  word: string;
  ipa: string;
  pos: string;
  meaning: string;
  theme: VocabTheme;
  themes?: VocabTheme[];
  cefr?: 'A1' | 'A2';
  emoji: string;
  example: string;
  exampleZh: string;
  example2?: string;
  example2Zh?: string;
  collocation: string;
  synonyms?: string[];
  antonyms?: string[];
  confusableTip: string;
  freqTier?: 'High' | 'Medium' | 'Core';
  ipaVerification?: '待核验' | '已核验';
  levelVerification?: '待核验' | '已核验';
}

export type PhraseCategory =
  | '日常交流'
  | '旅行'
  | '餐饮'
  | '购物'
  | '交通'
  | '工作'
  | '学习'
  | '情感表达'
  | '问候寒暄'
  | '自我介绍'
  | '请求帮助'
  | '购物点餐'
  | '问路交通'
  | '沟通澄清'
  | '情绪态度'
  | '日常作息';

export interface PhraseItem {
  id: string;
  en: string;
  ipa: string;
  zh: string;
  category: PhraseCategory;
  theme?: VocabTheme;
  scene: string;
  register: '正式' | '中性' | '随意' | '通用';
  audioSample?: string;
  clozeBlankIndex?: number;
  clozeDistractors?: string[];
  toneReply?: string;
  formalVersion?: string;
  neutralVersion?: string;
  casualVersion?: string;
  chinglishError?: string;
  correctExpression?: string;
  dialogueRounds?: {
    speaker: string;
    name: string;
    en: string;
    zh: string;
  }[];
  whenNotToUse?: string;
  alternatives: string[];
  dialogue: {
    speakerA: string;
    speakerAZh: string;
    speakerB: string;
    speakerBZh: string;
  };
  mistakeTip: string;
  ipaVerification?: '待核验' | '已核验';
}

export interface ThemeDialogue {
  id: string;
  theme: VocabTheme;
  title: string;
  sceneZh: string;
  lines: {
    speaker: 'A' | 'B';
    name: string;
    avatar: string;
    en: string;
    ipa: string;
    zh: string;
  }[];
}

export interface GrammarBlock {
  label: string;
  text: string;
  role: 'subject' | 'verb' | 'object' | 'prep' | 'modifier';
}

export interface GrammarExercise {
  type: 'choice' | 'build' | 'fix';
  promptZh: string;
  sentenceWithBlank?: string;
  wrongSentence?: string;
  options?: string[];
  wordBank?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanationZh: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  subtitle: string;
  oneLineZh: string;
  formula: string;
  blocks: GrammarBlock[];
  interactiveDemo: {
    promptZh: string;
    slots: { label: string; options: { text: string; zh: string }[] }[];
    buildSentence: (chosen: string[]) => { en: string; zh: string };
  };
  examples: { en: string; zh: string }[];
  mistake: {
    wrong: string;
    right: string;
    reasonZh: string;
  };
  exercises: GrammarExercise[];
}

export interface ScenarioDialogueLine {
  speaker: 'A' | 'B';
  name: string;
  avatar: string;
  en: string;
  ipa: string;
  zh: string;
}

export interface ScenarioInteractiveTurn {
  npcLine: string;
  npcIpa: string;
  npcZh: string;
  options: {
    en: string;
    zh: string;
    isBest: boolean;
    isAcceptable?: boolean;
    feedbackZh: string;
  }[];
}

export interface SpeakingScenario {
  id: string;
  title: string;
  emoji: string;
  description: string;
  roleA: string;
  roleB: string;
  roleTagA?: string;
  roleTagB?: string;
  coreWords: { word: string; ipa: string; meaning: string }[];
  corePhrases: { en: string; ipa: string; zh: string }[];
  dialogue: ScenarioDialogueLine[];
  interactiveTurns: ScenarioInteractiveTurn[];
  patternReplacer: {
    templateBefore: string;
    templateAfter: string;
    zhBefore: string;
    options: { en: string; zh: string }[];
  };
}

export interface DailyQuoteItem {
  date: string;
  theme: string;
  quoteEn: string;
  quoteZh: string;
  author: string;
  themeTag: string;
  breakdown: {
    phrase: string;
    ipaOrNote: string;
    meaningZh: string;
  }[];
  grammarHighlight: {
    pattern: string;
    explanationZh: string;
  };
  dailyChallengePrompt: string;
  generatedAt: number;
}

export type SlangCategory = '地道习语' | '潮流俚语' | '市井口语' | '粗俗避坑';
export type SlangRegisterLevel =
  | '日常友好'
  | '熟人随意'
  | '粗鲁冒犯(慎用)'
  | '强烈粗俗(勿对人说)';

export interface SlangIdiomItem {
  id: string;
  expression: string;
  ipa: string;
  category: SlangCategory;
  registerLevel: SlangRegisterLevel;
  literalZh: string;
  meaningZh: string;
  politeAlternative: string;
  politeAlternativeZh: string;
  whenToUse: string;
  warningNote: string;
  dialogue: {
    speakerA: string;
    speakerAZh: string;
    speakerB: string;
    speakerBZh: string;
  };
  quiz: {
    promptZh: string;
    options: string[];
    answerIndex: number;
    explanationZh: string;
  };
}

export interface SpeechVocabularyItem {
  term: string;
  ipa: string;
  pos: string;
  meaningZh: string;
  usageNote: string;
}

export interface SpeechPassage {
  id: string;
  sectionLabel: string;
  en: string;
  pauseAnnotatedEn: string;
  zh: string;
  deliveryTip: string;
  detailedExplanation: string;
  keyVocabulary: SpeechVocabularyItem[];
}

export interface SpeechGrammarApp {
  patternTitle: string;
  originalQuote: string;
  structureFormula: string;
  explanationZh: string;
  everydayTransfers: {
    en: string;
    zh: string;
  }[];
}

export interface SpeechExercise {
  id: string;
  type: 'choice' | 'grammar_fill' | 'sentence_transfer';
  promptZh: string;
  contextHint?: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanationZh: string;
}

export type SpeechEditionType = 'full_public_domain' | 'copyrighted_excerpt';

export interface FamousSpeechItem {
  id: string;
  editionType: SpeechEditionType;
  copyrightNoticeZh: string;
  fullTranscriptNoteZh?: string;
  speaker: string;
  speakerZh: string;
  titleEn: string;
  titleZh: string;
  yearAndPlace: string;
  difficulty: 'A2-B1 入门进阶' | 'B1 经典精读';
  estimatedMinutes: number;
  coreTheme: string;
  contextBackground: string;
  rhetoricHighlights: string[];
  passages: SpeechPassage[];
  grammarApplications: SpeechGrammarApp[];
  exercises: SpeechExercise[];
}

export interface CachedFullSpeechParagraph {
  id: string;
  sectionLabel: string;
  en: string;
  zh: string;
}

export interface CachedFullSpeech {
  speechId: string;
  titleEn: string;
  fullNoticeZh: string;
  paragraphs: CachedFullSpeechParagraph[];
  generatedAt: number;
}

export type NaturalSpeechSubmoduleId =
  | 'contractions'
  | 'linking'
  | 'weak_forms'
  | 'stress_intonation'
  | 'informal_reductions';

export type NaturalSpeechContentType =
  | 'contraction'
  | 'linking_stage1'
  | 'linking_stage2'
  | 'weak_form'
  | 'stress_intonation'
  | 'informal_reduction';

export type AudioVerificationStatus = 'pending_verification' | 'verified';
export type ContentReviewStatus = 'pending_verification' | 'reviewed';

export interface NaturalSpeechAudioSpec {
  naturalAudioUrl?: string;
  carefulAudioUrl?: string;
  ttsNaturalText: string;
  ttsCarefulText: string;
  status: AudioVerificationStatus;
  accentLabel: string;
  voiceRecordNote: string;
  distinguishesSpeedFromArticulation: string;
  canScoreExactListening: boolean;
  contentVersion: string;
}

export interface NaturalSpeechToken {
  text: string;
  role: 'focus' | 'weak' | 'stress' | 'linked' | 'normal';
  note?: string;
}

export interface NaturalSpeechChunk {
  en: string;
  zh: string;
}

export interface NaturalSpeechItem {
  id: string;
  submoduleId: NaturalSpeechSubmoduleId;
  contentType: NaturalSpeechContentType;
  stage: 'stage1_core' | 'stage2_optional';
  orderInPath: number;
  titleZh: string;
  phenomenonTag: string;
  standardWrittenSentence: string;
  zhMeaning: string;
  targetPhenomenon: string;
  phenomenonBoundary: string;
  linkedVisualSentence?: string;
  linkGapIndices?: number[]; // word-boundary indices (0 = between word 0 and 1)
  fullForm?: string;
  contractedOrReducedForm?: string;
  spokenUsageStatus?: '优先听懂' | '可以选学模仿' | '常用自然表达';
  standardWrittenAlt?: string;
  registerTag: '通用得体' | '日常口语' | '非正式口语' | '书面与正式场合慎用';
  accentTag: string;
  beginnerExplanation: string;
  whyHardZh: string;
  usageLimits: {
    commonCase: string;
    contextConstraint: string;
    accentDifference: string;
  };
  ipaComparison: {
    careful: string;
    natural: string;
    verificationStatus: '待核验' | '已核验';
  };
  tokens: NaturalSpeechToken[];
  chunks: NaturalSpeechChunk[];
  expressionTipZh: string;
  relatedVocabIds: string[];
  relatedPhraseIds: string[];
  relatedScenarioIds: string[];
  audioSpec: NaturalSpeechAudioSpec;
  contentReviewStatus: ContentReviewStatus;
  contentVersion: string;
  listeningRestoreQuiz: {
    promptZh: string;
    options: string[];
    answerIndex: number;
    explanationZh: string;
    usesScoredTts: boolean;
  };
  strongVsWeakDetail?: {
    word: string;
    strongIpa: string;
    weakIpa: string;
    ipaStatus: '待核验' | '已核验';
    whenWeakZh: string;
    whenStrongZh: string;
  };
  disambiguationNote?: {
    titleZh: string;
    detailZh: string;
    extraExamples: { en: string; zh: string; note: string }[];
  };
}

export interface ContractionConfusablePair {
  id: string;
  pairTitle: string;
  itemA: { form: string; meaningZh: string; exampleEn: string; exampleZh: string };
  itemB: { form: string; meaningZh: string; exampleEn: string; exampleZh: string };
  tipZh: string;
}

export interface RegisterContextChallenge {
  id: string;
  expressionEn: string;
  meaningZh: string;
  scenario: '和朋友聊天' | '正式邮件' | '跟店员交流' | '考试作文';
  suitability: '自然合适' | '不太合适（建议换用标准完整表达）';
  explanationZh: string;
  recommendedAlternativeEn?: string;
}

export interface ReplacementDetectiveCase {
  id: string;
  originalSentenceEn: string;
  proposedChangeEn: string;
  zhMeaning: string;
  canReplace: boolean;
  explanationZh: string;
  validContrastEn: string;
  validContrastZh: string;
}

export interface LifeAbbreviationItem {
  id: string;
  abbr: string;
  fullForm: string;
  zhMeaning: string;
  commonScenes: string;
  usageChannel: '主要用于阅读识别' | '阅读与口语都常用' | '聊天阅读为主，口语多说完整词组';
  pronunciationNote: string;
  exampleEn: string;
  exampleZh: string;
}


