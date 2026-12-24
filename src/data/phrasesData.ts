import { PhraseCategory, PhraseItem } from '../types';
import { PHRASES_PART_1 } from './phrasesPart1';
import { PHRASES_PART_2 } from './phrasesPart2';
import { PHRASES_PART_3 } from './phrasesPart3';
import { PHRASES_REPAIR } from './phrasesRepair';
import { PHRASES_EXPANSION } from './phrasesExpansion';
import { PHRASES_EXPANSION_2 } from './phrasesExpansion2';
import { PHRASES_EXPANSION_3 } from './phrasesExpansion3';
import { PHRASES_EXPANSION_4 } from './phrasesExpansion4';
import { enrichPhrase } from './phraseEnrichment';

export const PHRASES_DATA: PhraseItem[] = [
  ...PHRASES_PART_1,
  ...PHRASES_PART_2,
  ...PHRASES_PART_3,
  ...PHRASES_REPAIR,
  ...PHRASES_EXPANSION,
  ...PHRASES_EXPANSION_2,
  ...PHRASES_EXPANSION_3,
  ...PHRASES_EXPANSION_4,
].map(enrichPhrase);

export const PHRASE_CATEGORIES: { category: PhraseCategory; emoji: string; desc: string }[] = [
  { category: '日常交流', emoji: '👋', desc: '寒暄、介绍、作息与沟通' },
  { category: '旅行', emoji: '✈️', desc: '机场、酒店、游玩与求助' },
  { category: '餐饮', emoji: '🍜', desc: '点餐、口味、忌口与买单' },
  { category: '购物', emoji: '🛍️', desc: '询价、试穿、打折与支付' },
  { category: '交通', emoji: '🚕', desc: '问路、公交、地铁与打车' },
  { category: '工作', emoji: '💼', desc: '会议、邮件、请假与协作' },
  { category: '学习', emoji: '📚', desc: '提问、拼读、笔记与鼓励' },
  { category: '情感表达', emoji: '💖', desc: '感谢、赞美、安慰与心情' },
];
