import {
  CachedFullSpeech,
  GameHistoryEntry,
  LearningGoal,
  MistakeItem,
  PhraseItem,
  SRSRecord,
  SRSStatus,
  UserProfile,
  VocabWord,
} from '../types';
import { enrichVocabWord } from '../data/vocabEnrichment';
import { enrichPhrase } from '../data/phraseEnrichment';
import {
  clearIndexedDBProfile,
  isIndexedDBSupported,
  loadProfileFromIndexedDB,
  saveProfileToIndexedDB,
} from './localDb';
import { VOCAB_ID_ALIAS } from '../data/vocabDeduplication';

export const STORAGE_KEY = 'english_start_planet_v1';
export const SPEECH_FULL_CACHE_KEY = 'english_planet_full_speeches_v1';

export const NATURAL_SPEECH_ID_ALIAS: Record<string, string> = {
  ns_c1_be_contractions: 'ns_con_im',
  ns_c2_negatives: 'ns_con_dont',
  ns_c3_will_would: 'ns_con_id',
  ns_c4_wh_thats: 'ns_con_whats',
  ns_a1_consonant_vowel: 'ns_link_pick_it_up',
  ns_a2_same_consonant: 'ns_link2_adjacent_cons',
  ns_a3_vowel_glide: 'ns_link2_vowel_glide',
  ns_b1_prepositions_weak: 'ns_weak_to',
  ns_b2_articles_conjunctions: 'ns_weak_a',
  ns_b3_can_cant: 'ns_weak_can',
  ns_e1_content_stress: 'ns_stress_tea_contrast',
  ns_e2_chunk_pauses: 'ns_stress_chunks',
  ns_e3_intonation_rise_fall: 'ns_stress_greeting_request',
  ns_d1_wanna: 'ns_inf_wanna',
  ns_d2_gonna: 'ns_inf_gonna',
  ns_d3_gotta_kinda: 'ns_inf_gotta',
};

// Spaced repetition intervals in days: same day (0), 1d, 3d, 7d, 14d, 30d
export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];

export const SRS_STATUS_META: Record<
  SRSStatus,
  { label: string; badgeClass: string; desc: string }
> = {
  new: {
    label: '新学',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    desc: '尚未开始巩固的新内容',
  },
  learning: {
    label: '学习中',
    badgeClass: 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300',
    desc: '正在建立初步记忆痕迹',
  },
  familiar: {
    label: '较熟',
    badgeClass: 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300',
    desc: '已通过多次回忆，稳步加固中',
  },
  mastered: {
    label: '已掌握',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300',
    desc: '进入长效记忆（14–30天巩固）',
  },
  relearn: {
    label: '需重学',
    badgeClass: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
    desc: '近期遗忘过，安排优先快速复现',
  },
};

export function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDateOffsetStr(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayStr(): string {
  return getDateOffsetStr(1);
}

export function diffLocalCalendarDays(fromDateStr: string, toDateStr: string): number {
  const parseLocal = (str: string): Date | null => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const d1 = parseLocal(fromDateStr);
  const d2 = parseLocal(toDateStr);
  if (!d1 || !d2) return 0;
  return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}

const storageNoticeListeners = new Set<(msg: string) => void>();
export function subscribeStorageNotice(listener: (msg: string) => void): () => void {
  storageNoticeListeners.add(listener);
  return () => {
    storageNoticeListeners.delete(listener);
  };
}
function emitStorageNotice(msg: string): void {
  storageNoticeListeners.forEach((cb) => cb(msg));
}

export function getSRSStatus(record?: SRSRecord): SRSStatus {
  if (!record) return 'new';
  if (record.status === 'relearn') return 'relearn';
  const total = record.correctCount + record.wrongCount;
  if (total === 0) return 'new';
  if (record.mastery >= 4 && record.intervalIndex >= 4) return 'mastered';
  if (record.mastery >= 2 && record.intervalIndex >= 2) return 'familiar';
  if (record.wrongCount > record.correctCount && record.mastery <= 1) return 'relearn';
  return 'learning';
}

export function getItemAccuracy(record?: SRSRecord): number {
  if (!record) return 100;
  const total = record.correctCount + record.wrongCount;
  if (total === 0) return 100;
  return Math.round((record.correctCount / total) * 100);
}

export function previewNextIntervalDays(
  record: SRSRecord | undefined,
  isCorrect: boolean
): { days: number; label: string } {
  if (!isCorrect) {
    return { days: 0, label: '2分钟后优先重学' };
  }
  const existingIdx = record?.intervalIndex ?? 0;
  const existingMastery = record?.mastery ?? 0;
  const total = (record?.correctCount ?? 0) + (record?.wrongCount ?? 0) + 1;
  const acc = ((record?.correctCount ?? 0) + 1) / total;

  let nextIdx = Math.min(SRS_INTERVAL_DAYS.length - 1, existingIdx + 1);
  // High accuracy bonus jump on early-mid stages; low accuracy holds steady
  if (acc >= 0.9 && existingMastery >= 2 && nextIdx < SRS_INTERVAL_DAYS.length - 1 && existingIdx >= 1) {
    nextIdx = Math.min(SRS_INTERVAL_DAYS.length - 1, nextIdx + 1);
  } else if (acc < 0.6 && existingIdx >= 2) {
    nextIdx = Math.max(1, existingIdx);
  }

  const days = SRS_INTERVAL_DAYS[nextIdx];
  return {
    days,
    label: days === 0 ? '4小时后当天巩固' : `${days} 天后复习`,
  };
}

export function createDefaultProfile(): UserProfile {
  const today = getTodayStr();
  return {
    nickname: '英语探索者',
    goal: '日常交流',
    onboardingCompleted: false,
    recommendedStart: 1,
    soundEnabled: true,
    darkMode: false,
    speechRateMode: 'normal',
    voiceAccent: 'en-US',
    voiceEngine: 'auto',
    voiceURI: '',
    aiDailyQuoteEnabled: true,
    blindListeningMode: false,
    streakDays: 1,
    lastActiveDate: today,
    comebackPromptDate: undefined,
    comebackGapDays: 0,
    comebackCompletedDate: undefined,
    totalSpeakingCount: 0,
    totalCorrectAnswers: 0,
    totalAttempts: 0,
    xp: 0,
    lastCelebratedLevel: 1,
    currentCombo: 0,
    bestCombo: 0,
    totalCardsReviewed: 0,
    completedDialoguesCount: 0,
    completedPacks: [],
    completedDailyPlansCount: 0,
    dailyPlanCompletedDates: [],
    lingoHintsDate: today,
    lingoHintsUsedToday: 0,
    masteredAlphabets: [],
    masteredPhonics: [],
    masteredGrammar: [],
    completedScenarios: [],
    gameHighScores: {},
    gameHistory: [],
    dailyReviewCounts: {},
    srsRecords: {},
    mistakes: [],
    dailyPlan: {
      date: today,
      reviewDone: false,
      newWordsDone: false,
      speakingDone: false,
      gameDone: false,
    },
    levels: {
      1: { unlocked: true, stars: 0, progress: 0 },
      2: { unlocked: true, stars: 0, progress: 0 },
      3: { unlocked: true, stars: 0, progress: 0 },
      4: { unlocked: true, stars: 0, progress: 0 },
      5: { unlocked: true, stars: 0, progress: 0 },
      6: { unlocked: true, stars: 0, progress: 0 },
      7: { unlocked: true, stars: 0, progress: 0 },
      8: { unlocked: true, stars: 0, progress: 0 },
    },
    bookmarkedVocab: [],
    bookmarkedPhrases: [],
    abilityLadder: {},
    scenarioLadderProgress: {},
    dailyQuotesCache: {},
    savedQuotes: [],
    customExpressions: [],
    customVocabWords: [],
    customPhrases: [],
    masteredSlangIds: [],
    slangQuizSolved: [],
    completedSpeeches: [],
    speechSolvedMap: {},
    completedNaturalSpeechIds: [],
    naturalSpeechQuizSolved: [],
    bookmarkedNaturalSpeech: [],
    naturalListeningAttempts: 0,
    naturalListeningCorrect: 0,
    naturalExpressionPracticeCount: 0,
    reducedMotion: false,
  };
}

const VALID_GOALS = new Set<LearningGoal>(['旅行', '日常交流', '职场', '考试', '兴趣']);
const VALID_SCENE_TAGS = new Set(['日常', '旅行', '职场', '点餐', '应急', '其他']);

export function normalizeLoadedProfile(
  parsed: Partial<UserProfile>,
  preserveImportedPlan = false
): UserProfile {
  const defaults = createDefaultProfile();
  const today = getTodayStr();

  let streakDays =
    typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays) && parsed.streakDays >= 1
      ? Math.floor(parsed.streakDays)
      : 1;
  const lastActive =
    typeof parsed.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate)
      ? parsed.lastActiveDate
      : today;
  const gapDays = diffLocalCalendarDays(lastActive, today);

  if (!preserveImportedPlan && lastActive !== today) {
    if (lastActive === getYesterdayStr()) {
      streakDays += 1;
    } else {
      streakDays = 1;
    }
  }

  let comebackPromptDate =
    typeof parsed.comebackPromptDate === 'string' ? parsed.comebackPromptDate : undefined;
  let comebackGapDays =
    typeof parsed.comebackGapDays === 'number' && Number.isFinite(parsed.comebackGapDays)
      ? parsed.comebackGapDays
      : 0;
  let comebackCompletedDate =
    typeof parsed.comebackCompletedDate === 'string' ? parsed.comebackCompletedDate : undefined;

  if (gapDays >= 3) {
    comebackPromptDate = today;
    comebackGapDays = gapDays;
    if (comebackCompletedDate !== today) {
      comebackCompletedDate = undefined;
    }
  }

  // Only preserve dailyPlan checkboxes if the plan is actually for today
  const dailyPlan =
    parsed.dailyPlan && typeof parsed.dailyPlan === 'object' && parsed.dailyPlan.date === today
      ? {
          date: today,
          reviewDone: Boolean(parsed.dailyPlan.reviewDone),
          newWordsDone: Boolean(parsed.dailyPlan.newWordsDone),
          speakingDone: Boolean(parsed.dailyPlan.speakingDone),
          gameDone: Boolean(parsed.dailyPlan.gameDone),
        }
      : {
          date: today,
          reviewDone: false,
          newWordsDone: false,
          speakingDone: false,
          gameDone: false,
        };

  const lingoHintsUsedToday =
    parsed.lingoHintsDate === today && typeof parsed.lingoHintsUsedToday === 'number'
      ? parsed.lingoHintsUsedToday
      : 0;

  // Losslessly migrate duplicate vocabulary & legacy natural speech IDs to canonical IDs
  const rawSrs = parsed.srsRecords || {};
  const migratedSrs: Record<string, SRSRecord> = {};
  for (const [key, rec] of Object.entries(rawSrs)) {
    if (!rec) continue;
    const canonicalId = VOCAB_ID_ALIAS[key] || NATURAL_SPEECH_ID_ALIAS[key] || key;
    const existing = migratedSrs[canonicalId];
    if (!existing) {
      migratedSrs[canonicalId] = { ...rec, id: canonicalId };
    } else {
      const mergedMastery = Math.max(existing.mastery || 0, rec.mastery || 0);
      const mergedInterval = Math.max(existing.intervalIndex || 0, rec.intervalIndex || 0);
      const mergedCorrect = (existing.correctCount || 0) + (rec.correctCount || 0);
      const mergedWrong = (existing.wrongCount || 0) + (rec.wrongCount || 0);
      const latestReviewed = Math.max(existing.lastReviewed || 0, rec.lastReviewed || 0);
      const nextReview = Math.max(existing.nextReview || 0, rec.nextReview || 0);
      const mergedStatus: SRSStatus =
        mergedMastery >= 4 && mergedInterval >= 4
          ? 'mastered'
          : mergedMastery >= 2 && mergedInterval >= 2
          ? 'familiar'
          : existing.status === 'relearn' || rec.status === 'relearn'
          ? 'relearn'
          : 'learning';
      migratedSrs[canonicalId] = {
        ...existing,
        id: canonicalId,
        mastery: mergedMastery,
        intervalIndex: mergedInterval,
        correctCount: mergedCorrect,
        wrongCount: mergedWrong,
        lastReviewed: latestReviewed,
        nextReview,
        status: mergedStatus,
      };
    }
  }

  const rawBookmarks = Array.isArray(parsed.bookmarkedVocab) ? parsed.bookmarkedVocab : [];
  const migratedBookmarks = Array.from(
    new Set(rawBookmarks.map((id) => VOCAB_ID_ALIAS[id] || id))
  );

  const rawNaturalBookmarks = Array.isArray(parsed.bookmarkedNaturalSpeech)
    ? parsed.bookmarkedNaturalSpeech
    : [];
  const migratedNaturalBookmarks = Array.from(
    new Set(rawNaturalBookmarks.map((id) => NATURAL_SPEECH_ID_ALIAS[id] || id))
  );

  const rawMistakes = Array.isArray(parsed.mistakes) ? parsed.mistakes : [];
  const mistakeMap = new Map<string, MistakeItem>();
  for (const m of rawMistakes) {
    if (!m) continue;
    const mappedId =
      m.itemType === 'vocab'
        ? VOCAB_ID_ALIAS[m.id] || m.id
        : m.itemType === 'natural_speech'
        ? NATURAL_SPEECH_ID_ALIAS[m.id] || m.id
        : m.id;
    const prevM = mistakeMap.get(mappedId);
    if (!prevM) {
      mistakeMap.set(mappedId, { ...m, id: mappedId });
    } else {
      mistakeMap.set(mappedId, {
        ...prevM,
        count: (prevM.count || 1) + (m.count || 1),
        lastWrongAt: Math.max(prevM.lastWrongAt || 0, m.lastWrongAt || 0),
      });
    }
  }

  // Complete alias migration for spokenItems & abilityLadder
  const rawSpoken = Array.isArray(parsed.spokenItems) ? parsed.spokenItems : [];
  const migratedSpoken = Array.from(
    new Set(
      rawSpoken
        .filter((id): id is string => typeof id === 'string')
        .map((id) => VOCAB_ID_ALIAS[id] || NATURAL_SPEECH_ID_ALIAS[id] || id)
    )
  );

  const rawLadder =
    parsed.abilityLadder && typeof parsed.abilityLadder === 'object' ? parsed.abilityLadder : {};
  const migratedLadder: UserProfile['abilityLadder'] = {};
  for (const [key, rec] of Object.entries(rawLadder)) {
    if (!rec || typeof rec !== 'object') continue;
    const canonicalId = VOCAB_ID_ALIAS[key] || NATURAL_SPEECH_ID_ALIAS[key] || key;
    const prevRec = migratedLadder[canonicalId];
    if (!prevRec) {
      migratedLadder[canonicalId] = { ...rec };
    } else {
      migratedLadder[canonicalId] = {
        readingRecognition: Math.max(prevRec.readingRecognition || 0, rec.readingRecognition || 0),
        listeningRecognition: Math.max(prevRec.listeningRecognition || 0, rec.listeningRecognition || 0),
        promptRecall: Math.max(prevRec.promptRecall || 0, rec.promptRecall || 0),
        contextExpression: Math.max(prevRec.contextExpression || 0, rec.contextExpression || 0),
        lastUpdated: Math.max(prevRec.lastUpdated || 0, rec.lastUpdated || 0),
      };
    }
  }

  // Prune dailyQuotesCache to the most recent 14 days to prevent storage bloat
  const rawQuotesCache =
    parsed.dailyQuotesCache && typeof parsed.dailyQuotesCache === 'object'
      ? parsed.dailyQuotesCache
      : {};
  const minCacheDate = getDateOffsetStr(14);
  const prunedQuotesCache: UserProfile['dailyQuotesCache'] = {};
  for (const [key, item] of Object.entries(rawQuotesCache)) {
    if (!item || typeof item !== 'object') continue;
    const datePrefix = key.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePrefix) || datePrefix >= minCacheDate) {
      prunedQuotesCache[key] = item;
    }
  }

  // Sanitize customExpressions
  const rawCustomExpr = Array.isArray(parsed.customExpressions) ? parsed.customExpressions : [];
  const sanitizedCustomExpr = rawCustomExpr
    .filter(
      (item): item is NonNullable<UserProfile['customExpressions']>[number] =>
        Boolean(item && typeof item === 'object' && typeof item.en === 'string' && item.en.trim())
    )
    .slice(0, 200)
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `ce_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      en: item.en.trim().slice(0, 200),
      zh: typeof item.zh === 'string' ? item.zh.trim().slice(0, 200) : '',
      sceneTag: VALID_SCENE_TAGS.has(item.sceneTag) ? item.sceneTag : ('日常' as const),
      note: typeof item.note === 'string' ? item.note.trim().slice(0, 240) : '',
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      practicedCount: typeof item.practicedCount === 'number' ? item.practicedCount : 0,
    }));

  const safeGoal = parsed.goal && VALID_GOALS.has(parsed.goal) ? parsed.goal : defaults.goal;
  const safeAccent = parsed.voiceAccent === 'en-GB' ? 'en-GB' : 'en-US';
  const safeEngine =
    parsed.voiceEngine === 'local' || parsed.voiceEngine === 'online_google'
      ? parsed.voiceEngine
      : 'auto';

  return {
    ...defaults,
    ...parsed,
    nickname:
      typeof parsed.nickname === 'string' && parsed.nickname.trim()
        ? parsed.nickname.trim().slice(0, 24)
        : defaults.nickname,
    goal: safeGoal,
    xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) && parsed.xp >= 0 ? parsed.xp : 0,
    totalSpeakingCount:
      typeof parsed.totalSpeakingCount === 'number' && Number.isFinite(parsed.totalSpeakingCount)
        ? Math.max(0, parsed.totalSpeakingCount)
        : 0,
    totalCorrectAnswers:
      typeof parsed.totalCorrectAnswers === 'number' && Number.isFinite(parsed.totalCorrectAnswers)
        ? Math.max(0, parsed.totalCorrectAnswers)
        : 0,
    totalAttempts:
      typeof parsed.totalAttempts === 'number' && Number.isFinite(parsed.totalAttempts)
        ? Math.max(0, parsed.totalAttempts)
        : 0,
    streakDays,
    lastActiveDate: today,
    comebackPromptDate,
    comebackGapDays,
    comebackCompletedDate,
    dailyPlan,
    voiceAccent: safeAccent,
    voiceEngine: safeEngine,
    aiDailyQuoteEnabled: parsed.aiDailyQuoteEnabled !== false,
    blindListeningMode: Boolean(parsed.blindListeningMode),
    lingoHintsDate: today,
    lingoHintsUsedToday,
    masteredAlphabets: Array.isArray(parsed.masteredAlphabets) ? parsed.masteredAlphabets : [],
    masteredPhonics: Array.isArray(parsed.masteredPhonics) ? parsed.masteredPhonics : [],
    masteredGrammar: Array.isArray(parsed.masteredGrammar) ? parsed.masteredGrammar : [],
    grammarSolvedMap: parsed.grammarSolvedMap || {},
    completedScenarios: Array.isArray(parsed.completedScenarios) ? parsed.completedScenarios : [],
    spokenItems: migratedSpoken,
    packSubProgress: parsed.packSubProgress || {},
    completedPacks: Array.isArray(parsed.completedPacks) ? parsed.completedPacks : [],
    dailyPlanCompletedDates: Array.isArray(parsed.dailyPlanCompletedDates)
      ? parsed.dailyPlanCompletedDates
      : [],
    gameHistory: Array.isArray(parsed.gameHistory) ? parsed.gameHistory : [],
    gameHighScores: parsed.gameHighScores || {},
    dailyReviewCounts: parsed.dailyReviewCounts || {},
    srsRecords: migratedSrs,
    abilityLadder: migratedLadder,
    scenarioLadderProgress: parsed.scenarioLadderProgress || {},
    dailyQuotesCache: prunedQuotesCache,
    savedQuotes: Array.isArray(parsed.savedQuotes) ? parsed.savedQuotes.slice(0, 50) : [],
    customExpressions: sanitizedCustomExpr,
    customVocabWords: Array.isArray(parsed.customVocabWords)
      ? parsed.customVocabWords
          .filter(
            (w): w is VocabWord =>
              Boolean(w && typeof w === 'object' && typeof w.id === 'string' && typeof w.word === 'string' && w.word.trim() && typeof w.meaning === 'string' && w.meaning.trim())
          )
          .slice(0, 2000)
          .map((w) => enrichVocabWord(w))
      : [],
    customPhrases: Array.isArray(parsed.customPhrases)
      ? parsed.customPhrases
          .filter(
            (p): p is PhraseItem =>
              Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.en === 'string' && p.en.trim() && typeof p.zh === 'string' && p.zh.trim())
          )
          .slice(0, 2000)
          .map((p) => enrichPhrase(p))
      : [],
    masteredSlangIds: Array.isArray(parsed.masteredSlangIds) ? parsed.masteredSlangIds : [],
    slangQuizSolved: Array.isArray(parsed.slangQuizSolved) ? parsed.slangQuizSolved : [],
    completedSpeeches: Array.isArray(parsed.completedSpeeches) ? parsed.completedSpeeches : [],
    speechSolvedMap: parsed.speechSolvedMap || {},
    completedNaturalSpeechIds: Array.isArray(parsed.completedNaturalSpeechIds)
      ? Array.from(
          new Set(parsed.completedNaturalSpeechIds.map((id) => NATURAL_SPEECH_ID_ALIAS[id] || id))
        )
      : [],
    naturalSpeechQuizSolved: Array.isArray(parsed.naturalSpeechQuizSolved)
      ? Array.from(
          new Set(parsed.naturalSpeechQuizSolved.map((id) => NATURAL_SPEECH_ID_ALIAS[id] || id))
        )
      : [],
    bookmarkedNaturalSpeech: migratedNaturalBookmarks,
    naturalListeningAttempts: parsed.naturalListeningAttempts ?? 0,
    naturalListeningCorrect: parsed.naturalListeningCorrect ?? 0,
    naturalExpressionPracticeCount: parsed.naturalExpressionPracticeCount ?? 0,
    reducedMotion: Boolean(parsed.reducedMotion),
    mistakes: Array.from(mistakeMap.values()),
    bookmarkedVocab: migratedBookmarks,
    bookmarkedPhrases: Array.isArray(parsed.bookmarkedPhrases) ? parsed.bookmarkedPhrases : [],
    levels: {
      ...defaults.levels,
      ...(parsed.levels || {}),
    },
  };
}

export function loadProfile(): UserProfile {
  if (typeof window === 'undefined') return createDefaultProfile();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return normalizeLoadedProfile(parsed, false);
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Attempt cleanup of non-essential cache before surfacing quota notice
    try {
      const trimmed: UserProfile = {
        ...profile,
        dailyQuotesCache: {},
        gameHistory: (profile.gameHistory || []).slice(0, 10),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      emitStorageNotice('本地存储空间接近上限，已自动清理旧 AI 金句缓存以保障核心学习进度保存。');
    } catch {
      emitStorageNotice('浏览器本地存储空间已满，请前往「我的 → 数据与隐私」导出 JSON 备份并清理缓存。');
    }
  }
  void saveProfileToIndexedDB(profile);
}

export async function hydrateProfileFromIndexedDB(): Promise<UserProfile | null> {
  if (typeof window === 'undefined') return null;
  try {
    const existingRaw = window.localStorage.getItem(STORAGE_KEY);
    if (existingRaw) return null;
    const idbProfile = await loadProfileFromIndexedDB();
    if (!idbProfile) return null;
    const normalized = normalizeLoadedProfile(idbProfile, false);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return null;
  }
}

export async function clearAllLearningData(): Promise<UserProfile> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(SPEECH_FULL_CACHE_KEY);
    } catch {
      // ignore
    }
  }
  await clearIndexedDBProfile();
  return createDefaultProfile();
}

export function resetProfile(): UserProfile {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(SPEECH_FULL_CACHE_KEY);
    } catch {
      // ignore
    }
  }
  void clearIndexedDBProfile();
  return createDefaultProfile();
}

export function getLocalStorageStats(profile: UserProfile): {
  bytesUsed: number;
  kbLabel: string;
  indexedDbReady: boolean;
  srsCount: number;
  mistakesCount: number;
  bookmarksCount: number;
} {
  let bytesUsed = 0;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || JSON.stringify(profile);
      bytesUsed = new Blob([raw]).size;
    } catch {
      bytesUsed = JSON.stringify(profile).length;
    }
  }
  return {
    bytesUsed,
    kbLabel: bytesUsed < 1024 ? `${bytesUsed} B` : `${(bytesUsed / 1024).toFixed(1)} KB`,
    indexedDbReady: isIndexedDBSupported(),
    srsCount: Object.keys(profile.srsRecords || {}).length,
    mistakesCount: (profile.mistakes || []).length,
    bookmarksCount:
      (profile.bookmarkedVocab || []).length +
      (profile.bookmarkedPhrases || []).length +
      (profile.bookmarkedNaturalSpeech || []).length,
  };
}

export function updateSRSItem(
  records: Record<string, SRSRecord>,
  id: string,
  type: 'vocab' | 'phrase' | 'natural_speech',
  isCorrect: boolean,
  quality: 'forgot' | 'fuzzy' | 'good' = isCorrect ? 'good' : 'forgot'
): Record<string, SRSRecord> {
  const now = Date.now();
  const existing = records[id] || {
    id,
    type,
    mastery: 0,
    intervalIndex: 0,
    status: 'new' as SRSStatus,
    lastReviewed: now,
    nextReview: now,
    correctCount: 0,
    wrongCount: 0,
  };

  const nextCorrect = existing.correctCount + (isCorrect ? 1 : 0);
  const nextWrong = existing.wrongCount + (isCorrect ? 0 : 1);
  const total = nextCorrect + nextWrong;
  const accuracy = total > 0 ? nextCorrect / total : 1;

  let nextIntervalIndex = existing.intervalIndex;
  let nextMastery = existing.mastery;
  let nextStatus: SRSStatus = existing.status || 'learning';

  if (isCorrect) {
    if (quality === 'fuzzy') {
      nextMastery = Math.min(5, existing.mastery + 1);
      nextIntervalIndex = Math.max(1, Math.min(SRS_INTERVAL_DAYS.length - 1, existing.intervalIndex));
    } else {
      nextMastery = Math.min(5, existing.mastery + 1);
      nextIntervalIndex = Math.min(SRS_INTERVAL_DAYS.length - 1, existing.intervalIndex + 1);
      if (accuracy >= 0.9 && existing.mastery >= 2 && existing.intervalIndex >= 1) {
        nextIntervalIndex = Math.min(SRS_INTERVAL_DAYS.length - 1, nextIntervalIndex + 1);
      } else if (accuracy < 0.6 && existing.intervalIndex >= 2) {
        nextIntervalIndex = Math.max(1, existing.intervalIndex);
      }
    }

    if (nextMastery >= 4 && nextIntervalIndex >= 4) {
      nextStatus = 'mastered';
    } else if (nextMastery >= 2 && nextIntervalIndex >= 2) {
      nextStatus = 'familiar';
    } else {
      nextStatus = 'learning';
    }
  } else {
    nextIntervalIndex = 0; // Reset to same-day quick re-appearance
    nextMastery = Math.max(0, existing.mastery - 2);
    nextStatus = 'relearn';
  }

  const days = SRS_INTERVAL_DAYS[nextIntervalIndex];
  // Dynamic interval scaling by accuracy (0.8x if accuracy < 65%, 1.15x if >= 90%)
  const accuracyFactor = !isCorrect ? 1 : accuracy < 0.65 ? 0.8 : accuracy >= 0.9 ? 1.15 : 1;
  const delayMs = isCorrect
    ? days === 0
      ? Math.round(4 * 60 * 60 * 1000 * accuracyFactor)
      : Math.round(days * 24 * 60 * 60 * 1000 * accuracyFactor)
    : 2 * 60 * 1000; // 2 minutes for quick relearn

  return {
    ...records,
    [id]: {
      ...existing,
      mastery: nextMastery,
      intervalIndex: nextIntervalIndex,
      status: nextStatus,
      lastReviewed: now,
      nextReview: now + delayMs,
      correctCount: nextCorrect,
      wrongCount: nextWrong,
    },
  };
}

export function incrementDailyReviewCount(
  counts: Record<string, number> | undefined
): Record<string, number> {
  const today = getTodayStr();
  const base = { ...(counts || {}) };
  base[today] = (base[today] || 0) + 1;
  return base;
}

export function recordGameHistory(
  history: GameHistoryEntry[] | undefined,
  entry: Omit<GameHistoryEntry, 'id' | 'playedAt'>
): GameHistoryEntry[] {
  const next: GameHistoryEntry = {
    ...entry,
    id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    playedAt: Date.now(),
  };
  return [next, ...(history || [])].slice(0, 40);
}

export function recordMistakeItem(
  mistakes: MistakeItem[],
  item: Omit<MistakeItem, 'count' | 'lastWrongAt'>
): MistakeItem[] {
  const now = Date.now();
  const existingIdx = mistakes.findIndex((m) => m.id === item.id);
  if (existingIdx >= 0) {
    const updated = [...mistakes];
    updated[existingIdx] = {
      ...updated[existingIdx],
      count: updated[existingIdx].count + 1,
      lastWrongAt: now,
    };
    return updated;
  }
  return [
    {
      ...item,
      count: 1,
      lastWrongAt: now,
    },
    ...mistakes,
  ].slice(0, 120);
}

export function exportProfileBackup(profile: UserProfile): string {
  return JSON.stringify(
    {
      app: 'English Start Planet',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
    },
    null,
    2
  );
}

export function importProfileBackup(
  rawJson: string
): { ok: true; profile: UserProfile } | { ok: false; error: string } {
  try {
    if (!rawJson || rawJson.length > 2 * 1024 * 1024) {
      return {
        ok: false,
        error: '备份文件过大或为空，请确认导入的是有效的学习数据备份文件。',
      };
    }
    const parsed = JSON.parse(rawJson) as { profile?: Partial<UserProfile> } & Partial<UserProfile>;
    const candidate =
      parsed && typeof parsed === 'object' && parsed.profile && typeof parsed.profile === 'object' && !Array.isArray(parsed.profile)
        ? parsed.profile
        : parsed;

    if (
      !candidate ||
      typeof candidate !== 'object' ||
      Array.isArray(candidate) ||
      typeof candidate.srsRecords !== 'object' ||
      candidate.srsRecords === null ||
      Array.isArray(candidate.srsRecords)
    ) {
      return {
        ok: false,
        error: '备份文件格式不正确：未找到有效的复习数据（srsRecords）。',
      };
    }

    const merged = normalizeLoadedProfile(candidate, true);
    saveProfile(merged);
    return { ok: true, profile: merged };
  } catch {
    return {
      ok: false,
      error: '无法解析 JSON 文件，请确认选择的是从本站导出的 .json 备份文件。',
    };
  }
}

export function getGoalLabel(goal: LearningGoal): string {
  const map: Record<LearningGoal, string> = {
    旅行: '出国旅行沟通',
    日常交流: '日常轻松对话',
    职场: '职场基础表达',
    考试: '夯实听说基础',
    兴趣: '兴趣拓展提升',
  };
  return map[goal];
}

export function loadCachedFullSpeeches(): Record<string, CachedFullSpeech> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SPEECH_FULL_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const valid: Record<string, CachedFullSpeech> = {};
    for (const [id, entry] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as CachedFullSpeech).speechId === 'string' &&
        Array.isArray((entry as CachedFullSpeech).paragraphs) &&
        (entry as CachedFullSpeech).paragraphs.length > 0
      ) {
        valid[id] = entry as CachedFullSpeech;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function saveCachedFullSpeech(speech: CachedFullSpeech): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadCachedFullSpeeches();
    const next: Record<string, CachedFullSpeech> = {
      ...existing,
      [speech.speechId]: speech,
    };
    window.localStorage.setItem(SPEECH_FULL_CACHE_KEY, JSON.stringify(next));
  } catch {
    // Best-effort cache; ignore quota issues so learning flow continues
  }
}
