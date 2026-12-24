import { VocabWord } from '../types';

export const VOCAB_LEXICAL_META: Record<
  string,
  {
    cefr?: 'A1' | 'A2';
    freqTier?: 'Core' | 'High' | 'Medium';
    synonyms?: string[];
    antonyms?: string[];
    example2?: string;
    example2Zh?: string;
    collocation?: string;
  }
> = {
  hello: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['hi', 'hey'],
    antonyms: ['goodbye', 'bye'],
    example2: 'Say hello to your new classmate, please.',
    example2Zh: '请向你的新同学打个招呼吧。',
    collocation: 'say hello to 向……问好',
  },
  hi: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['hello', 'hey'],
    antonyms: ['bye'],
    example2: 'Hi there, are you ready to order?',
    example2Zh: '嗨，你好，你准备好点餐了吗？',
    collocation: 'hi there 嗨，你好呀',
  },
  name: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['title'],
    example2: 'Could you write your name here, please?',
    example2Zh: '能请您在这里签上名字吗？',
    collocation: 'first name 名字 / full name 全名',
  },
  friend: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['buddy', 'pal'],
    example2: 'A true friend is always there for you.',
    example2Zh: '真正的朋友总会在你身边支持你。',
    collocation: 'make friends with 和……交朋友',
  },
  live: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['stay', 'reside'],
    example2: 'They live in a quiet neighborhood near the park.',
    example2Zh: '他们住在公园附近一个安静的小区。',
    collocation: 'live a happy life 过幸福的生活',
  },
  meet: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['see', 'encounter'],
    example2: "Let's meet at the coffee shop at three.",
    example2Zh: '我们三点在咖啡馆碰头吧。',
    collocation: 'meet up with 与……碰头',
  },
  welcome: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['greet'],
    example2: 'You are always welcome in our home.',
    example2Zh: '随时欢迎你来我们家做客。',
    collocation: 'warm welcome 热烈欢迎',
  },
  mother: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['mom', 'mum'],
    antonyms: ['father'],
    example2: 'My mother teaches me how to bake bread.',
    example2Zh: '我妈妈教我怎么烤面包。',
    collocation: 'mother tongue 母语',
  },
  father: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['dad'],
    antonyms: ['mother'],
    example2: 'My father likes reading books in the garden.',
    example2Zh: '我爸爸喜欢在花园里读书。',
    collocation: 'proud father 自豪的父亲',
  },
  brother: {
    cefr: 'A1',
    freqTier: 'Core',
    antonyms: ['sister'],
    example2: 'My younger brother plays basketball very well.',
    example2Zh: '我弟弟篮球打得非常棒。',
    collocation: 'older brother 哥哥 / younger brother 弟弟',
  },
  sister: {
    cefr: 'A1',
    freqTier: 'Core',
    antonyms: ['brother'],
    example2: 'Her sister is studying at university.',
    example2Zh: '她姐姐正在大学里读书。',
    collocation: 'twin sister 双胞胎姐妹',
  },
  water: {
    cefr: 'A1',
    freqTier: 'Core',
    example2: 'Please drink plenty of warm water today.',
    example2Zh: '今天请多喝点温水。',
    collocation: 'a glass of water 一杯水 / tap water 自来水',
  },
  tea: {
    cefr: 'A1',
    freqTier: 'Core',
    example2: 'Would you prefer green tea or black tea?',
    example2Zh: '你想要绿茶还是红茶？',
    collocation: 'a cup of tea 一杯茶 / afternoon tea 下午茶',
  },
  coffee: {
    cefr: 'A1',
    freqTier: 'Core',
    example2: 'I usually have a cup of black coffee in the morning.',
    example2Zh: '我早晨通常会喝一杯美式黑咖啡。',
    collocation: 'iced coffee 冰咖啡 / coffee break 咖啡小憩',
  },
  time: {
    cefr: 'A1',
    freqTier: 'Core',
    example2: 'Do you have time for a quick chat right now?',
    example2Zh: '你现在有时间简单聊两句吗？',
    collocation: 'on time 准时 / take your time 慢慢来不急',
  },
  money: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['cash'],
    example2: 'Save a little money every month.',
    example2Zh: '每个月存一点钱。',
    collocation: 'spend money 花钱 / make money 赚钱',
  },
  work: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['job'],
    example2: 'I have to finish this work before five.',
    example2Zh: '我必须在五点前完成这项工作。',
    collocation: 'hard work 努力工作 / go to work 去上班',
  },
  learn: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['study'],
    example2: 'It is never too late to learn something new.',
    example2Zh: '学习新事物永远都不会太晚。',
    collocation: 'learn from 从……中学习 / learn by heart 用心记牢',
  },
  help: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['assist'],
    example2: 'Thank you so much for your kind help!',
    example2Zh: '非常感谢你的热心帮助！',
    collocation: 'ask for help 寻求帮助 / help with 帮助做某事',
  },
  good: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['great', 'nice', 'fine'],
    antonyms: ['bad'],
    example2: 'Reading every morning is a very good habit.',
    example2Zh: '每天早晨阅读是一个非常好的习惯。',
    collocation: 'good idea 好主意 / good at 擅长于',
  },
  happy: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['glad', 'joyful', 'cheerful'],
    antonyms: ['sad', 'unhappy'],
    example2: 'We are so happy to see you here today!',
    example2Zh: '今天在这里见到你我们太开心了！',
    collocation: 'happy with 对……感到满意 / happy birthday 生日快乐',
  },
  tired: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['exhausted', 'sleepy'],
    antonyms: ['energetic'],
    example2: 'After walking all day, my legs feel very tired.',
    example2Zh: '走了一整天后，我的双腿感觉很累。',
    collocation: 'tired of 厌倦了 / feel tired 感到疲倦',
  },
  doctor: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['physician'],
    example2: 'The doctor advised me to rest for two days.',
    example2Zh: '医生建议我卧床休息两天。',
    collocation: 'see a doctor 看医生 / call a doctor 叫医生',
  },
  hospital: {
    cefr: 'A1',
    freqTier: 'Core',
    example2: 'The city hospital is right around the corner.',
    example2Zh: '市医院就在拐角处不远。',
    collocation: 'in the hospital 住院 / go to the hospital 去医院',
  },
  subway: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['metro', 'underground'],
    example2: 'Taking the subway is faster than taking a taxi.',
    example2Zh: '坐地铁比坐出租车更快。',
    collocation: 'subway station 地铁站 / take the subway 坐地铁',
  },
  hotel: {
    cefr: 'A1',
    freqTier: 'Core',
    synonyms: ['inn'],
    example2: 'Our hotel provides free breakfast every morning.',
    example2Zh: '我们的酒店每天早晨提供免费早餐。',
    collocation: 'hotel room 酒店房间 / check into a hotel 入住酒店',
  },
};

import { VOCAB_CURATED_EX2 } from './vocabCuratedEx2';

export function enrichVocabWord(w: VocabWord): VocabWord {
  const meta = VOCAB_LEXICAL_META[w.word.toLowerCase()];
  const curated = VOCAB_CURATED_EX2[w.id];

  return {
    ...w,
    cefr: w.cefr || curated?.cefr || meta?.cefr || 'A1',
    freqTier: w.freqTier || curated?.freqTier || meta?.freqTier || 'High',
    synonyms: w.synonyms || meta?.synonyms,
    antonyms: w.antonyms || meta?.antonyms,
    example2: w.example2 || curated?.example2 || meta?.example2 || w.example,
    example2Zh: w.example2Zh || curated?.example2Zh || meta?.example2Zh || w.exampleZh,
    collocation: w.collocation || curated?.collocation || meta?.collocation || w.word,
    ipaVerification: w.ipaVerification || '待核验',
    levelVerification: w.levelVerification || '待核验',
  };
}
