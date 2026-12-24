export interface FreeExpressionResult {
  id: string;
  en: string;
  zh: string;
  patternHint: string;
  usedKeywords: string[];
}

export interface FreeExpressionPrompt {
  id: string;
  title: string;
  emoji: string;
  zhPrompt: string;
  suggestedKeywords: string[];
}

export const FREE_EXPRESSION_PROMPTS: FreeExpressionPrompt[] = [
  {
    id: 'cafe_morning',
    title: '清晨点一杯咖啡',
    emoji: '☕',
    zhPrompt: '想象你周末早上去咖啡店，想点一杯冰咖啡、少冰、带走。',
    suggestedKeywords: ['coffee', 'ice', 'please', 'morning', 'to go'],
  },
  {
    id: 'asking_way',
    title: '街头礼貌问路',
    emoji: '🗺️',
    zhPrompt: '你在陌生城市想找地铁站或洗手间，需要礼貌拦下路人询问。',
    suggestedKeywords: ['excuse me', 'subway', 'where', 'thank you', 'near'],
  },
  {
    id: 'meet_friend',
    title: '跟新朋友自我介绍',
    emoji: '👋',
    zhPrompt: '你在聚会上遇到新朋友，介绍自己来自中国、喜欢音乐和旅行。',
    suggestedKeywords: ['hello', 'name', 'China', 'like', 'travel'],
  },
  {
    id: 'shopping_shirt',
    title: '买衣服问尺码价格',
    emoji: '👕',
    zhPrompt: '你在服装店看到一件好看的蓝色衬衫，想试穿中号并问多少钱。',
    suggestedKeywords: ['shirt', 'blue', 'medium', 'try on', 'how much'],
  },
  {
    id: 'feeling_tired',
    title: '表达今天心情与状态',
    emoji: '🌈',
    zhPrompt: '下班后跟朋友聊今天很忙有点累，但天气很棒、想喝点水休息一下。',
    suggestedKeywords: ['today', 'tired', 'busy', 'water', 'happy'],
  },
];

// Deterministic local keyword-to-A1/A2-sentence builder (no external LLM calls)
export function generateFreeExpressionSentences(
  keywordsRaw: string[],
  scenarioId?: string
): FreeExpressionResult[] {
  const cleanKws = keywordsRaw
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 5);

  const kw = (idx: number, fallback: string) => cleanKws[idx] || fallback;
  const k1 = kw(0, 'coffee');
  const k2 = kw(1, 'please');
  const k3 = kw(2, 'today');
  const k4 = kw(3, 'good');

  const lowerAll = cleanKws.join(' ').toLowerCase();

  // Context-aware templates based on keywords & scenario
  const hasFoodDrink =
    scenarioId === 'cafe_morning' ||
    /coffee|tea|water|cake|food|ice|apple|milk|bread|cup/.test(lowerAll);
  const hasPlaceWay =
    scenarioId === 'asking_way' ||
    /subway|station|hotel|airport|restroom|toilet|park|where|near|bus/.test(lowerAll);
  const hasShopping =
    scenarioId === 'shopping_shirt' ||
    /shirt|shoes|bag|size|medium|small|large|price|much|buy|blue|red/.test(lowerAll);
  const hasGreeting =
    scenarioId === 'meet_friend' ||
    /hello|hi|name|china|friend|meet|music|travel/.test(lowerAll);

  if (hasFoodDrink) {
    const noun = cleanKws.find((x) => !/please|today|good|morning|hot|cold|ice/i.test(x)) || k1;
    const adj = cleanKws.find((x) => /hot|cold|iced|ice|sweet|fresh|big|small/i.test(x));
    const itemPhrase = adj && adj.toLowerCase() !== noun.toLowerCase() ? `${adj} ${noun}` : noun;
    return [
      {
        id: 'fe_1',
        en: `Hello, I would like ${itemPhrase.startsWith('a ') ? itemPhrase : `some ${itemPhrase}`}, please.`,
        zh: `你好，我想要来点「${itemPhrase}」，谢谢。（超礼貌万用句）`,
        patternHint: '基础点单句型：I would like ..., please.',
        usedKeywords: [noun, 'please'],
      },
      {
        id: 'fe_2',
        en: `Can I get ${itemPhrase} to go ${k3 !== noun ? k3 : 'today'}?`,
        zh: `请问可以帮我把「${itemPhrase}」打包带走吗？`,
        patternHint: '实用请求句型：Can I get ... to go?',
        usedKeywords: [noun],
      },
      {
        id: 'fe_3',
        en: `Excuse me, the ${noun} is very good! Thank you.`,
        zh: `不好意思，这个「${noun}」味道真不错！谢谢。`,
        patternHint: '简单夸奖句：The ... is very good!',
        usedKeywords: [noun],
      },
    ];
  }

  if (hasPlaceWay) {
    const place =
      cleanKws.find((x) => !/excuse|please|where|thank|near|left|right/i.test(x)) || 'subway station';
    return [
      {
        id: 'fe_1',
        en: `Excuse me, where is the ${place}, please?`,
        zh: `打扰一下，请问「${place}」在哪里？`,
        patternHint: '问路黄金公式：Excuse me, where is the ..., please?',
        usedKeywords: [place],
      },
      {
        id: 'fe_2',
        en: `Is the ${place} near here? Thank you so much!`,
        zh: `请问「${place}」离这里近吗？非常感谢！`,
        patternHint: '确认距离：Is the ... near here?',
        usedKeywords: [place],
      },
      {
        id: 'fe_3',
        en: `I want to go to the ${place} ${k3 !== place ? k3 : 'now'}.`,
        zh: `我现在想去「${place}」。`,
        patternHint: '表达目的地：I want to go to the ...',
        usedKeywords: [place],
      },
    ];
  }

  if (hasShopping) {
    const product =
      cleanKws.find((x) => !/how much|try on|medium|small|large|blue|red|please/i.test(x)) || 'shirt';
    const colorOrSize =
      cleanKws.find((x) => /blue|red|black|white|medium|small|large/i.test(x)) || 'medium';
    return [
      {
        id: 'fe_1',
        en: `Excuse me, how much is this ${product}?`,
        zh: `请问这件「${product}」多少钱？`,
        patternHint: '询价公式：How much is this ...?',
        usedKeywords: [product],
      },
      {
        id: 'fe_2',
        en: `Can I try on this ${product} in ${colorOrSize}?`,
        zh: `我可以试一下这件「${colorOrSize}」的「${product}」吗？`,
        patternHint: '试穿句型：Can I try on ...?',
        usedKeywords: [product, colorOrSize],
      },
      {
        id: 'fe_3',
        en: `I really like this ${product}. I will take it, please!`,
        zh: `我很喜欢这件「${product}」，我买下了，谢谢！`,
        patternHint: '决定购买：I will take it!',
        usedKeywords: [product],
      },
    ];
  }

  if (hasGreeting) {
    const topic = cleanKws.find((x) => !/hello|hi|name|china/i.test(x)) || 'music';
    return [
      {
        id: 'fe_1',
        en: `Hello! Nice to meet you! I am from China.`,
        zh: `你好！很高兴认识你！我来自中国。`,
        patternHint: '初次见面句：Nice to meet you! I am from ...',
        usedKeywords: cleanKws.slice(0, 2),
      },
      {
        id: 'fe_2',
        en: `I really like ${topic}. How about you?`,
        zh: `我非常喜欢「${topic}」，你呢？`,
        patternHint: '开启话题：I really like ... How about you?',
        usedKeywords: [topic],
      },
      {
        id: 'fe_3',
        en: `Let's talk about ${topic} together ${k4 !== topic ? 'today' : ''}!`.trim(),
        zh: `我们一起聊聊「${topic}」吧！`,
        patternHint: '友好邀请：Let\'s talk about ...',
        usedKeywords: [topic],
      },
    ];
  }

  // Universal zero-basis sentence generator combining any user-entered keywords
  return [
    {
      id: 'fe_1',
      en: `Today I want to talk about ${k1} and ${k2}.`,
      zh: `今天我想聊聊「${k1}」和「${k2}」。（主语 + want to + 话题）`,
      patternHint: '万能开启句：Today I want to talk about ...',
      usedKeywords: [k1, k2],
    },
    {
      id: 'fe_2',
      en: `I like ${k1} very much because it is ${k4 === k1 ? 'great' : k4}!`,
      zh: `我非常喜欢「${k1}」，因为它很棒！`,
      patternHint: '表达喜好：I like ... because it is ...',
      usedKeywords: [k1],
    },
    {
      id: 'fe_3',
      en: `Excuse me, can you help me with ${k1} ${k3 !== k1 ? 'today' : 'please'}?`,
      zh: `不好意思，请问能帮我处理一下「${k1}」吗？`,
      patternHint: '礼貌求助：Can you help me with ...?',
      usedKeywords: [k1],
    },
  ];
}
