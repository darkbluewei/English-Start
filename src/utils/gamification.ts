import { UserProfile } from '../types';

export interface LevelDefinition {
  level: number;
  enTitle: string;
  zhTitle: string;
  minXp: number;
  maxXp: number;
  emoji: string;
  abilityTitle: string;
  abilityDesc: string;
}

export const LEVEL_DEFINITIONS: LevelDefinition[] = [
  {
    level: 1,
    enTitle: 'Seedling',
    zhTitle: '萌芽初学者',
    minXp: 0,
    maxXp: 99,
    emoji: '🌱',
    abilityTitle: '点亮字母与基础语音',
    abilityDesc: '已开启零基础字母听读与 2 分钟微习惯探索！',
  },
  {
    level: 2,
    enTitle: 'Explorer',
    zhTitle: '词汇探索者',
    minXp: 100,
    maxXp: 249,
    emoji: '🧭',
    abilityTitle: '高频词汇与词根联想',
    abilityDesc: '开始积累真实生活词汇，能听懂简单问候与常用物品词！',
  },
  {
    level: 3,
    enTitle: 'Speaker',
    zhTitle: '勇敢开口者',
    minXp: 250,
    maxXp: 499,
    emoji: '🎙️',
    abilityTitle: '地道短语与影子跟读',
    abilityDesc: '敢于用完整短句开口回应，能够顺利应对点餐与问路！',
  },
  {
    level: 4,
    enTitle: 'Conversationalist',
    zhTitle: '日常对话家',
    minXp: 500,
    maxXp: 899,
    emoji: '💬',
    abilityTitle: '多轮角色扮演交流',
    abilityDesc: '能根据正式/随意场景切换表达，完成生活多轮对话！',
  },
  {
    level: 5,
    enTitle: 'Storyteller',
    zhTitle: '场景表达家',
    minXp: 900,
    maxXp: 1499,
    emoji: '✨',
    abilityTitle: '自由组合与连贯表达',
    abilityDesc: '能围绕主题自由造句与串联经历，主动回忆记忆力显著提升！',
  },
  {
    level: 6,
    enTitle: 'Navigator',
    zhTitle: '双语领航员',
    minXp: 1500,
    maxXp: 999999,
    emoji: '🪐',
    abilityTitle: '全场景自信沟通',
    abilityDesc: '已稳步打通词汇、句型与长效间隔复习闭环，随时从容开口！',
  },
];

export interface LevelStatus {
  current: LevelDefinition;
  next: LevelDefinition | null;
  xpInLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
}

export function getLevelStatus(xp: number): LevelStatus {
  const safeXp = Math.max(0, xp || 0);
  let idx = 0;
  for (let i = 0; i < LEVEL_DEFINITIONS.length; i++) {
    if (safeXp >= LEVEL_DEFINITIONS[i].minXp) {
      idx = i;
    }
  }
  const current = LEVEL_DEFINITIONS[idx];
  const next = idx + 1 < LEVEL_DEFINITIONS.length ? LEVEL_DEFINITIONS[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      xpInLevel: safeXp - current.minXp,
      xpNeededForNext: 0,
      progressPercent: 100,
    };
  }
  const span = next.minXp - current.minXp;
  const xpInLevel = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpInLevel / span) * 100)));
  return {
    current,
    next,
    xpInLevel,
    xpNeededForNext: next.minXp - safeXp,
    progressPercent,
  };
}

export interface BadgeItem {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  unlocked: boolean;
  progressText: string;
  progressPercent: number;
}

export function getUserBadges(profile: UserProfile): BadgeItem[] {
  const learnedVocabCount = Object.values(profile.srsRecords || {}).filter(
    (r) => r.type === 'vocab' && (r.mastery >= 2 || r.correctCount >= 2)
  ).length;

  const dialoguesCompleted = Math.max(
    profile.completedDialoguesCount || 0,
    (profile.completedScenarios || []).length
  );

  const dailyReviewSum = Object.values(profile.dailyReviewCounts || {}).reduce(
    (s, n) => s + (n || 0),
    0
  );
  const srsReviewSum = Object.values(profile.srsRecords || {}).reduce(
    (s, r) => s + r.correctCount + r.wrongCount,
    0
  );
  const cardsReviewed = Math.max(profile.totalCardsReviewed || 0, dailyReviewSum, srsReviewSum);

  const packsDone = (profile.completedPacks || []).length;
  const bestCombo = profile.bestCombo || 0;
  const completedDailyPlans = Math.max(
    profile.completedDailyPlansCount || 0,
    (profile.dailyPlanCompletedDates || []).length
  );

  return [
    {
      id: 'first_speak',
      title: '首次开口',
      desc: '勇敢迈出第一步，完成 1 次口语跟读或录音对比',
      emoji: '🎙️',
      unlocked: profile.totalSpeakingCount >= 1,
      progressText: `${Math.min(1, profile.totalSpeakingCount)} / 1 次`,
      progressPercent: Math.min(100, profile.totalSpeakingCount >= 1 ? 100 : 0),
    },
    {
      id: 'streak_3',
      title: '连续学习 3 天',
      desc: '用每天几分钟微习惯点亮连续 3 天学习记录',
      emoji: '🔥',
      unlocked: profile.streakDays >= 3,
      progressText: `${Math.min(3, profile.streakDays)} / 3 天`,
      progressPercent: Math.min(100, Math.round((profile.streakDays / 3) * 100)),
    },
    {
      id: 'vocab_50',
      title: '掌握 50 个单词',
      desc: '在词汇练习或间隔复习中稳固 50 个高频词',
      emoji: '🌱',
      unlocked: learnedVocabCount >= 50,
      progressText: `${Math.min(50, learnedVocabCount)} / 50 词`,
      progressPercent: Math.min(100, Math.round((learnedVocabCount / 50) * 100)),
    },
    {
      id: 'dialogues_10',
      title: '完成 10 段对话',
      desc: '累计完成 10 次生活情景或角色扮演对话练习',
      emoji: '💬',
      unlocked: dialoguesCompleted >= 10,
      progressText: `${Math.min(10, dialoguesCompleted)} / 10 段`,
      progressPercent: Math.min(100, Math.round((dialoguesCompleted / 10) * 100)),
    },
    {
      id: 'review_100',
      title: '复习 100 张卡片',
      desc: '通过主动回忆与间隔复习累计巩固 100 张卡片',
      emoji: '🧠',
      unlocked: cardsReviewed >= 100,
      progressText: `${Math.min(100, cardsReviewed)} / 100 张`,
      progressPercent: Math.min(100, Math.round((cardsReviewed / 100) * 100)),
    },
    {
      id: 'pack_1',
      title: '完成 1 个主题包',
      desc: '打通任意 1 个主题通关包的复习或游戏环节',
      emoji: '📦',
      unlocked: packsDone >= 1,
      progressText: `${Math.min(1, packsDone)} / 1 个`,
      progressPercent: Math.min(100, packsDone >= 1 ? 100 : 0),
    },
    {
      id: 'combo_10',
      title: '连续答对 10 题',
      desc: '保持专注节奏，单轮达成 10 连击答对里程碑',
      emoji: '⚡',
      unlocked: bestCombo >= 10,
      progressText: `${Math.min(10, bestCombo)} / 10 连击`,
      progressPercent: Math.min(100, Math.round((bestCombo / 10) * 100)),
    },
    {
      id: 'plan_7',
      title: '完成 7 天学习计划',
      desc: '累计完成 7 天完整今日学习计划打卡',
      emoji: '🏆',
      unlocked: completedDailyPlans >= 7,
      progressText: `${Math.min(7, completedDailyPlans)} / 7 天`,
      progressPercent: Math.min(100, Math.round((completedDailyPlans / 7) * 100)),
    },
  ];
}

export function getComboMilestoneBonus(combo: number): { bonusXp: number; label: string } | null {
  if (combo === 5) return { bonusXp: 10, label: '5 连击达成！节奏超稳，额外奖励 +10 XP' };
  if (combo === 10) return { bonusXp: 25, label: '10 连击达成！专注力满分，解锁徽章 +25 XP' };
  if (combo === 20) return { bonusXp: 50, label: '20 连击达成！记忆状态极佳，额外奖励 +50 XP' };
  return null;
}

export const MAX_DAILY_LINGO_HINTS = 5;

export const LINGO_DAILY_TIPS: { zh: string; en: string }[] = [
  {
    zh: '遇到长句子别慌！先找主语（谁）和动词（做什么），再听懂地点或时间。',
    en: 'I want some water, please.',
  },
  {
    zh: '开口说英语时，语速慢一点完全没关系，把元音拉饱满对方反而听得更清楚！',
    en: 'Could you speak slowly, please?',
  },
  {
    zh: '记不住单词时，大声念出它的例句 2 遍，结合场景画面比死背字母有效得多。',
    en: 'Practice makes progress!',
  },
  {
    zh: '中文里没有 th 的咬舌音，试着把舌尖轻轻放在上下牙齿之间再吹气试试！',
    en: 'Thank you very much.',
  },
  {
    zh: '英文一般疑问句（如 Excuse me? / Ready?）句尾语调轻轻上扬 ↗ 会显得特别礼貌。',
    en: 'Excuse me, is this seat free?',
  },
  {
    zh: '忘记怎么说的时候，用 "How do you say this in English?" 就能自然向对方求助！',
    en: 'How do you say this in English?',
  },
];
