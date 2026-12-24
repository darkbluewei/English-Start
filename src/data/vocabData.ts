import { VocabTheme, VocabWord } from '../types';
import { VOCAB_PART_1 } from './vocabPart1';
import { VOCAB_PART_2 } from './vocabPart2';
import { VOCAB_PART_3 } from './vocabPart3';
import { enrichVocabWord } from './vocabEnrichment';
import { VOCAB_ID_ALIAS, CANONICAL_MULTI_THEMES } from './vocabDeduplication';
import { VOCAB_SPLITS_OVERRIDES, VOCAB_NEW_CORE_WORDS } from './vocabSplitsAndCore';
import { VOCAB_EXPANSION_WORDS } from './vocabExpansion';
import { VOCAB_EXPANSION_WORDS_2 } from './vocabExpansion2';
import { VOCAB_EXPANSION_WORDS_3A } from './vocabExpansion3a';
import { VOCAB_EXPANSION_WORDS_3B } from './vocabExpansion3b';
import { VOCAB_EXPANSION_WORDS_4A } from './vocabExpansion4a';
import { VOCAB_EXPANSION_WORDS_4B } from './vocabExpansion4b';

const BASE_UNIQUE_WORDS: VocabWord[] = [...VOCAB_PART_1, ...VOCAB_PART_2, ...VOCAB_PART_3]
  .filter((w) => !VOCAB_ID_ALIAS[w.id])
  .map((w) => {
    const splitOverride = VOCAB_SPLITS_OVERRIDES[w.id];
    const multiThemes = CANONICAL_MULTI_THEMES[w.id];
    return {
      ...w,
      ...(splitOverride || {}),
      ...(multiThemes ? { themes: multiThemes } : {}),
    };
  });

export const VOCAB_WORDS: VocabWord[] = [
  ...BASE_UNIQUE_WORDS,
  ...VOCAB_NEW_CORE_WORDS,
  ...VOCAB_EXPANSION_WORDS,
  ...VOCAB_EXPANSION_WORDS_2,
  ...VOCAB_EXPANSION_WORDS_3A,
  ...VOCAB_EXPANSION_WORDS_3B,
  ...VOCAB_EXPANSION_WORDS_4A,
  ...VOCAB_EXPANSION_WORDS_4B,
].map(enrichVocabWord);

export const VOCAB_THEMES: { theme: VocabTheme; emoji: string; description: string }[] = [
  { theme: '自我介绍', emoji: '👋', description: '姓名、国籍、身份与自我介绍' },
  { theme: '功能词', emoji: '🔗', description: '代词、介词、连词与高频疑问词' },
  { theme: '打招呼与告别', emoji: '🤝', description: '初次见面、问候、道别与祝福' },
  { theme: '数字、时间、日期', emoji: '🔢', description: '数字计数、钟表时间与日历日期' },
  { theme: '家庭与朋友', emoji: '👨‍👩‍👧‍👦', description: '家人称呼、朋友聚会与关系' },
  { theme: '食物与点餐', emoji: '🍜', description: '三餐、餐厅点餐、忌口与买单' },
  { theme: '购物与价格', emoji: '🛍️', description: '询价、试穿、打折与付款' },
  { theme: '交通与问路', emoji: '🚇', description: '问路、公交、地铁与打车出行' },
  { theme: '旅行与酒店', emoji: '✈️', description: '机场、酒店入住、行李与求助' },
  { theme: '天气与季节', emoji: '☀️', description: '晴雨冷暖、季节与气候讨论' },
  { theme: '情绪与感受', emoji: '😄', description: '表达开心、疲惫、紧张与关切' },
  { theme: '工作与学习', emoji: '💼', description: '办公、会议、邮件与校园课堂' },
  { theme: '看病与紧急情况', emoji: '🏥', description: '身体不适、药店买药与紧急求助' },
  { theme: '家庭', emoji: '🏡', description: '家人称呼与生活' },
  { theme: '数字', emoji: '🔢', description: '日常计数与价格' },
  { theme: '时间', emoji: '⏰', description: '早晚与频率词' },
  { theme: '颜色', emoji: '🎨', description: '生活中常见的色彩' },
  { theme: '食物', emoji: '🥗', description: '健康与日常饮食' },
  { theme: '动物', emoji: '🐼', description: '宠物与常见动物' },
  { theme: '天气', emoji: '🌤️', description: '自然现象与气象' },
  { theme: '身体', emoji: '💪', description: '身体部位与健康' },
  { theme: '情绪', emoji: '😊', description: '心情与感受表达' },
  { theme: '学校', emoji: '📚', description: '学习用品与课堂' },
  { theme: '工作', emoji: '📈', description: '职业与职场沟通' },
  { theme: '交通', emoji: '🚕', description: '出行与方向指南' },
  { theme: '购物', emoji: '💳', description: '付款与尺码挑选' },
  { theme: '地点', emoji: '🏙️', description: '城市场所与居家' },
  { theme: '动词', emoji: '🚀', description: '高频日常动作' },
  { theme: '形容词', emoji: '✨', description: '描述人与物' },
];
