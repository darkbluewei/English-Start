import { PhraseItem, ThemeDialogue, VocabTheme, VocabWord } from '../types';
import { VOCAB_WORDS } from './vocabData';
import { PHRASES_DATA } from './phrasesData';
import { THEME_DIALOGUES } from './themeDialogues';

export interface ThematicGrammarPoint {
  title: string;
  rule: string;
  formula: string;
  exampleEn: string;
  exampleZh: string;
  pitfall: string;
}

export interface ThematicSpeakingTask {
  title: string;
  scenario: string;
  targetEn: string;
  targetIpa: string;
  targetZh: string;
  hints: string;
}

export interface ThematicReviewQuestion {
  prompt: string;
  audioText?: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface ThematicGamePair {
  en: string;
  zh: string;
  ipa?: string;
  hint?: string;
}

export interface ThematicPackConfig {
  id: string;
  theme: VocabTheme;
  name: string;
  emoji: string;
  badgeBg: string;
  badgeText: string;
  cardGradient: string;
  summary: string;
  grammarPoint: ThematicGrammarPoint;
  speakingTask: ThematicSpeakingTask;
  reviewQuestions: ThematicReviewQuestion[];
  game: {
    title: string;
    desc: string;
    pairs: ThematicGamePair[];
  };
  wordFilterThemes: VocabTheme[];
  phraseFilterThemes: string[];
}

export const THEMATIC_PACKS: ThematicPackConfig[] = [
  // 1. 自我介绍
  {
    id: 'pack_intro',
    theme: '自我介绍',
    name: '自我介绍',
    emoji: '👋',
    badgeBg: 'bg-blue-100 dark:bg-blue-950/70',
    badgeText: 'text-blue-700 dark:text-blue-300',
    cardGradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    summary: '学会自信说出名字、国籍、职业与爱好，从容打破初次见面的沉默。',
    grammarPoint: {
      title: 'be 动词 (am / is / are) 与自我介绍句型',
      rule: '第一人称 I 用 am；第三人称单数 (he/she/it/单个名词) 用 is；第二人称及复数 (you/we/they) 用 are。',
      formula: 'I am (I\'m) + 姓名 / 身份 / 国籍 / 年龄',
      exampleEn: "I am Lin. I am from China, and I'm very glad to meet you.",
      exampleZh: '我是林。我来自中国，非常高兴认识你。',
      pitfall: '初学者切忌说 I is Lin 或 He are Tom，主语和be动词必须严格对应。',
    },
    speakingTask: {
      title: '开口挑战：初次见面的自信破冰',
      scenario: '在国际交流角或海外聚会中，微笑着大声向外国朋友介绍自己。',
      targetEn: "Hello! My name is Lin. Nice to meet you!",
      targetIpa: '/həˈloʊ maɪ neɪm ɪz lɪn naɪs tuː miːt juː/',
      targetZh: '你好！我的名字叫林。很高兴认识你！',
      hints: '放慢语速，name is 可以在口中轻轻连读为 /neɪmɪz/。',
    },
    reviewQuestions: [
      {
        prompt: '当外国朋友问你 "What\'s your name?" 时，最自然地道的回答是？',
        audioText: "What's your name?",
        options: ['My name is Lin.', 'You are Lin.', 'I have Lin.'],
        answer: 'My name is Lin.',
        explanation: '回答名字用 My name is... 或直接 I am (I\'m)... 最地道。',
      },
      {
        prompt: '想表达“我来自中国”，应该使用哪一个介词？',
        options: ['I am from China.', 'I am to China.', 'I am in China.'],
        answer: 'I am from China.',
        explanation: '表示“来自某地”使用固定短语 be from + 地名。',
      },
      {
        prompt: '听到对方说 "Nice to meet you"，最得体的礼貌回应是？',
        audioText: 'Nice to meet you.',
        options: ['Nice to meet you too!', 'You are welcome.', 'I am fine.'],
        answer: 'Nice to meet you too!',
        explanation: '初次见面对方说很高兴认识你，加一个 too 表示“我也很高兴认识你”。',
      },
    ],
    game: {
      title: '自我介绍 · 闪电配对消除',
      desc: '轻触左侧英文与右侧中文释义，完成一对即点亮一颗星！',
      pairs: [
        { en: 'My name is...', zh: '我的名字是……' },
        { en: 'Nice to meet you.', zh: '很高兴认识你。' },
        { en: 'Where are you from?', zh: '你来自哪里？' },
        { en: "I'm from China.", zh: '我来自中国。' },
        { en: 'What do you do?', zh: '你是做什么工作的？' },
      ],
    },
    wordFilterThemes: ['自我介绍', '动词', '功能词'],
    phraseFilterThemes: ['自我介绍', '日常交流'],
  },

  // 2. 打招呼与告别
  {
    id: 'pack_greetings',
    theme: '打招呼与告别',
    name: '打招呼与告别',
    emoji: '🤝',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/70',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    cardGradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    summary: '掌握全天候问候语与体面告别表达，给外国友人留下礼貌亲切的第一印象。',
    grammarPoint: {
      title: 'Good + 时间段的日常问候与告别区分',
      rule: '早晨问好用 Good morning，下午用 Good afternoon，晚上见面用 Good evening；但睡前或深夜告别必须用 Good night！',
      formula: 'Good + morning (早) / afternoon (午) / evening (晚)；告别用 See you + later / tomorrow',
      exampleEn: 'Good morning! See you tomorrow afternoon.',
      exampleZh: '早上好！明天下午见。',
      pitfall: '千万别把 Good night 当成晚上见面的问好，它仅用于睡前或夜晚告别！',
    },
    speakingTask: {
      title: '开口挑战：早安问候与下班告别',
      scenario: '清晨微笑着跟同事或邻居道早安，下班时挥手告别。',
      targetEn: 'Good morning! Have a great day ahead.',
      targetIpa: '/ɡʊd ˈmɔːrnɪŋ hæv ə ɡreɪt deɪ əˈhed/',
      targetZh: '早上好！祝你今天过得愉快。',
      hints: 'Good 中的 d 遇到 morning 的 m 时可以做轻微弱读闭气。',
    },
    reviewQuestions: [
      {
        prompt: '晚上 7 点在餐厅刚遇到外国客户，见面问候应该说？',
        options: ['Good evening!', 'Good night!', 'Good sleep!'],
        answer: 'Good evening!',
        explanation: '晚上见面问候只能用 Good evening，Good night 是告别/晚安。',
      },
      {
        prompt: '别人对你说 "Have a nice day!"（祝你今天过得愉快），最得体的回答是？',
        audioText: 'Have a nice day!',
        options: ['You too! Thanks!', 'No problem.', 'I am sorry.'],
        answer: 'You too! Thanks!',
        explanation: '最地道简单的回应是 You too!（你也是！）加一声 Thanks!。',
      },
      {
        prompt: '想要轻松表达“稍后见 / 回头见”，哪句最地道？',
        options: ['See you later.', 'See you yesterday.', 'Look you now.'],
        answer: 'See you later.',
        explanation: 'See you later 是日常口语里最高频的“稍后见”。',
      },
    ],
    game: {
      title: '问候与告别 · 场景分类对对碰',
      desc: '将日常英文短语与对应中文进行快速配对！',
      pairs: [
        { en: 'Good morning!', zh: '早上好！' },
        { en: 'How are you?', zh: '你最近好吗？' },
        { en: "I'm doing well.", zh: '我挺好的。' },
        { en: 'See you later!', zh: '回头见！' },
        { en: 'Take care!', zh: '多保重！' },
      ],
    },
    wordFilterThemes: ['自我介绍', '时间', '形容词'],
    phraseFilterThemes: ['日常交流', '时间', '自我介绍'],
  },

  // 3. 数字、时间、日期
  {
    id: 'pack_numbers_time',
    theme: '数字、时间、日期',
    name: '数字、时间、日期',
    emoji: '🔢',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/70',
    badgeText: 'text-amber-700 dark:text-amber-300',
    cardGradient: 'from-amber-500/10 via-yellow-500/5 to-transparent',
    summary: '精准掌握基数词、钟表点钟与星期日期表达，看懂时刻表与预约时间不迷路。',
    grammarPoint: {
      title: '时间介词三剑客：at (具体点钟), on (具体日期/星期), in (月份/年份/早晚)',
      rule: '点钟前用 at（at 8 o\'clock）；某一天/星期前用 on（on Monday, on May 1st）；年/月/较长时段前用 in（in May, in 2026, in the morning）。',
      formula: 'at + 具体时刻 | on + 具体某天 | in + 年/月/长段',
      exampleEn: 'The meeting starts at nine on Monday in July.',
      exampleZh: '会议在七月的某个星期一上午九点开始。',
      pitfall: '不说 in Monday 或 on nine o\'clock，介词必须准确搭配。',
    },
    speakingTask: {
      title: '开口挑战：询问现在几点钟',
      scenario: '在车站没有看表，礼貌询问身旁外国乘客当前时间。',
      targetEn: 'Excuse me, what time is it now?',
      targetIpa: '/ɪkˈskjuːz miː wʌt taɪm ɪz ɪt naʊ/',
      targetZh: '打扰一下，请问现在几点了？',
      hints: '千万不要说成 What time is now?，必须加上形式代词 it！',
    },
    reviewQuestions: [
      {
        prompt: '在英文中询问现在的时间，唯一标准正确的表达是？',
        options: ['What time is it?', 'What time is now?', 'How many clock?'],
        answer: 'What time is it?',
        explanation: '英语问时间必须用 What time is it? 或 Do you have the time?。',
      },
      {
        prompt: '“我们星期五见”翻译成英文，介词应该用哪个？',
        options: ['See you on Friday.', 'See you at Friday.', 'See you in Friday.'],
        answer: 'See you on Friday.',
        explanation: '星期几和具体某一天前面必须使用介词 on。',
      },
      {
        prompt: '单词 "thirty" (30) 和 "thirteen" (13) 的重音区别在于？',
        options: ['thirty 重音在前面，thirteen 重音在后面', '两者发音完全相同', 'thirteen 是 30'],
        answer: 'thirty 重音在前面，thirteen 重音在后面',
        explanation: '以 -ty 结尾的几十重音在第一音节 /ˈθɜːrti/；以 -teen 结尾的十几重音在后 /θɜːrˈtiːn/。',
      },
    ],
    game: {
      title: '数字与时间 · 极速连连看',
      desc: '迅速把时间数字短语与中文配对，锻炼听数辨数能力！',
      pairs: [
        { en: 'What time is it?', zh: '现在几点了？' },
        { en: "It's ten o'clock.", zh: '现在十点整。' },
        { en: 'Half an hour', zh: '半个小时' },
        { en: 'Just a minute, please.', zh: '请稍等一分钟。' },
        { en: 'See you on Sunday.', zh: '周日见。' },
      ],
    },
    wordFilterThemes: ['数字', '时间'],
    phraseFilterThemes: ['时间', '日常交流', '数字'],
  },

  // 4. 家庭与朋友
  {
    id: 'pack_family',
    theme: '家庭与朋友',
    name: '家庭与朋友',
    emoji: '👨‍👩‍👧‍👦',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/70',
    badgeText: 'text-rose-700 dark:text-rose-300',
    cardGradient: 'from-rose-500/10 via-pink-500/5 to-transparent',
    summary: '学会介绍亲人称呼、描述家庭温馨日常，以及与外国朋友聊聊宠物与关系。',
    grammarPoint: {
      title: '物主代词 (my / your / his / her) 与名词单复数',
      rule: 'my (我的), your (你的), his (他的), her (她的), our (我们的), their (他们的)。注意 child 的复数是不规则变化 children。',
      formula: '物主代词 + 名词 (my mother, his brother, our children)',
      exampleEn: 'This is my older brother, and these are our pets.',
      exampleZh: '这是我哥哥，这些是我们的宠物。',
      pitfall: 'child 的复数不是 childs，必须用 children；brother 既指兄也指弟。',
    },
    speakingTask: {
      title: '开口挑战：温暖介绍你的好朋友',
      scenario: '带好朋友参加聚会，向大家热情介绍他/她。',
      targetEn: 'This is my best friend. We have known each other for years.',
      targetIpa: '/ðɪs ɪz maɪ best frend wiː hæv noʊn iːtʃ ˈʌðər fɔːr jɪrz/',
      targetZh: '这是我最好的朋友，我们认识很多年了。',
      hints: 'friend 读 /frend/，不要把中间的 e 拉得过长。',
    },
    reviewQuestions: [
      {
        prompt: '介绍“这是我妹妹”，最自然的英文表达是？',
        options: ['This is my little sister.', 'This is my child.', 'This is his sister.'],
        answer: 'This is my little sister.',
        explanation: '用 little sister 或 younger sister 准确指妹妹。',
      },
      {
        prompt: '在朋友家做客，主人说 "Make yourself at home!" 是什么意思？',
        audioText: 'Make yourself at home!',
        options: ['请随便点，当自己家一样！', '请你马上回家！', '我帮你做家务吧。'],
        answer: '请随便点，当自己家一样！',
        explanation: 'Make yourself at home 是极为热情的地道待客用语：“别拘束，当自己家一样”。',
      },
      {
        prompt: '单词 "son"（儿子）和下列哪个单词发音完全相同？',
        options: ['sun（太阳）', 'song（歌曲）', 'soon（很快）'],
        answer: 'sun（太阳）',
        explanation: 'son 和 sun 均为同音词，音标完全都是 /sʌn/。',
      },
    ],
    game: {
      title: '家人与朋友 · 亲情配对消消乐',
      desc: '轻点英文家庭表达与对应中文释义！',
      pairs: [
        { en: 'This is my father.', zh: '这是我的父亲。' },
        { en: 'I love my family.', zh: '我爱我的家人。' },
        { en: 'Make yourself at home.', zh: '别客气，当自己家一样。' },
        { en: 'She is my best friend.', zh: '她是我最好的朋友。' },
        { en: "I'm proud of you!", zh: '我为你感到骄傲！' },
      ],
    },
    wordFilterThemes: ['家庭', '动物', '自我介绍'],
    phraseFilterThemes: ['家庭', '日常交流', '情感表达'],
  },

  // 5. 食物与点餐
  {
    id: 'pack_food',
    theme: '食物与点餐',
    name: '食物与点餐',
    emoji: '🍜',
    badgeBg: 'bg-orange-100 dark:bg-orange-950/70',
    badgeText: 'text-orange-700 dark:text-orange-300',
    cardGradient: 'from-orange-500/10 via-amber-500/5 to-transparent',
    summary: '看懂菜单、从容点餐、表达忌口喜好与买单结账，海外自由行吃得放心满足。',
    grammarPoint: {
      title: '礼貌点餐金句：Could I have...? 与 I would like (I\'d like)...',
      rule: '点餐时切忌直接生硬地说 I want...，在英文中用 Could I have...? 或 I\'d like... 会显得非常有教养和礼貌。',
      formula: 'Could I have + 物品 + please? | I\'d like + 物品/动词原形',
      exampleEn: "Could I have a glass of water, please? I'd like some noodles.",
      exampleZh: '能给我一杯水吗？我想来一份面条。',
      pitfall: '买单说 The check, please 或 Bill, please，不说 Give me money paper。',
    },
    speakingTask: {
      title: '开口挑战：在餐厅点一杯热咖啡',
      scenario: '在海外咖啡馆柜台点一杯燕麦奶热拿铁，礼貌友好。',
      targetEn: "Could I have a cup of hot coffee, please?",
      targetIpa: '/kʊd aɪ hæv ə kʌp əv hɑːt ˈkɔːfi pliːz/',
      targetZh: '请给我来一杯热咖啡，谢谢。',
      hints: '结尾加上 please，语调自然微升，礼貌满分。',
    },
    reviewQuestions: [
      {
        prompt: '在餐厅向服务员点餐，最地道礼貌的句型是？',
        options: ['I would like a bowl of soup, please.', 'I want soup now!', 'Give me soup quickly.'],
        answer: 'I would like a bowl of soup, please.',
        explanation: 'I would like... (I\'d like...) 是国际通用的优雅点餐句式。',
      },
      {
        prompt: '用餐完毕想要结账买单，应该对服务生怎么说？',
        options: ['Could we have the bill, please?', 'How much money for table?', 'Finished eating.'],
        answer: 'Could we have the bill, please?',
        explanation: 'Check please（美式）或 Bill please（英式）是买单标准表达。',
      },
      {
        prompt: '如果某道菜太辣吃不了，该如何向服务员表达？',
        options: ['It is a bit too spicy for me.', 'It has too many hot.', 'I do not eat food.'],
        answer: 'It is a bit too spicy for me.',
        explanation: 'spicy 是辣的意思，too spicy for me 表达“对我来说太辣了”。',
      },
    ],
    game: {
      title: '美味点餐 · 餐厅对话连线',
      desc: '配对餐厅点餐高频短语与对应中文翻译！',
      pairs: [
        { en: 'Could I have the menu?', zh: '能给我看下菜单吗？' },
        { en: "I'd like some water, please.", zh: '请给我来点水。' },
        { en: 'Is this spicy?', zh: '这个很辣吗？' },
        { en: 'The check, please.', zh: '请结账买单。' },
        { en: 'Table for two, please.', zh: '请问有两位的位置吗？' },
      ],
    },
    wordFilterThemes: ['食物', '动词'],
    phraseFilterThemes: ['餐饮', '食物'],
  },

  // 6. 购物与价格
  {
    id: 'pack_shopping',
    theme: '购物与价格',
    name: '购物与价格',
    emoji: '🛍️',
    badgeBg: 'bg-purple-100 dark:bg-purple-950/70',
    badgeText: 'text-purple-700 dark:text-purple-300',
    cardGradient: 'from-purple-500/10 via-violet-500/5 to-transparent',
    summary: '问价还价、试穿尺码、确认颜色与刷卡支付，海外逛街购物无压力。',
    grammarPoint: {
      title: 'How much is / are...? 询问价格与指示代词 this / that / these',
      rule: '单个物品用 How much is this...? 复数物品（如鞋子/裤子）用 How much are these...?',
      formula: 'How much is + 单数名词? | How much are + 复数名词?',
      exampleEn: 'How much is this black coat? Can I try it on?',
      exampleZh: '这件黑外套多少钱？我可以试穿一下吗？',
      pitfall: '试穿短语 try it on 中，代词 it 必须放在中间，不说 try on it！',
    },
    speakingTask: {
      title: '开口挑战：商场询价与试穿',
      scenario: '看到一件喜欢的衣服，礼貌询问价格并请求试穿。',
      targetEn: 'Excuse me, how much is this? Can I try it on?',
      targetIpa: '/ɪkˈskjuːz miː haʊ mʌtʃ ɪz ðɪs kæn aɪ traɪ ɪt ɑːn/',
      targetZh: '请问一下，这件多少钱？我能试穿一下吗？',
      hints: 'try it on 连读为 /traɪ ɪ tɑːn/。',
    },
    reviewQuestions: [
      {
        prompt: '在服装店店员走过来询问 "May I help you?"，如果你只想自己随便看看，最自然的回答是？',
        audioText: 'May I help you?',
        options: ['Just looking, thank you!', 'Go away please.', 'I don\'t know you.'],
        answer: 'Just looking, thank you!',
        explanation: 'Just looking, thanks 是全球最通用有礼貌的“我先随便看看，谢谢”。',
      },
      {
        prompt: '结账时想用信用卡支付，应该怎么问？',
        options: ['Can I pay by card?', 'Can I give money card?', 'Do you want cards?'],
        answer: 'Can I pay by card?',
        explanation: '用某种支付方式固定用 pay by card / pay in cash。',
      },
      {
        prompt: '这双鞋子有点偏大，想换一双小一码的，该怎么说？',
        options: ['Do you have a smaller size?', 'Give me small shoe.', 'This is big.'],
        answer: 'Do you have a smaller size?',
        explanation: 'smaller size 是更小码数的标准说法。',
      },
    ],
    game: {
      title: '快乐购物 · 询价试穿消消乐',
      desc: '快速匹配购物常用英语表达与中文！',
      pairs: [
        { en: 'How much is this?', zh: '这个多少钱？' },
        { en: 'Can I try it on?', zh: '我能试穿一下吗？' },
        { en: "I'll take it.", zh: '我就要这件了。' },
        { en: 'Can I pay by card?', zh: '可以刷卡支付吗？' },
        { en: 'Keep the change.', zh: '不用找零钱了。' },
      ],
    },
    wordFilterThemes: ['购物', '颜色', '数字'],
    phraseFilterThemes: ['购物', '数字'],
  },

  // 7. 交通与问路
  {
    id: 'pack_transport',
    theme: '交通与问路',
    name: '交通与问路',
    emoji: '🚇',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/70',
    badgeText: 'text-sky-700 dark:text-sky-300',
    cardGradient: 'from-sky-500/10 via-cyan-500/5 to-transparent',
    summary: '问路方向、乘坐公交地铁、打出租车与看懂路标，出行方向感拉满。',
    grammarPoint: {
      title: '方向祈使句与 Where is...? 经典问路句型',
      rule: '问地点：Where is the + 地点? 指方向祈使句直接用动词原形：Turn left (左转), Turn right (右转), Go straight (直走)。',
      formula: 'Where is the + 地点? | Turn left/right at + 地标 | Go straight ahead',
      exampleEn: 'Where is the subway station? Turn left at the next corner.',
      exampleZh: '地铁站在哪里？在下一个路口左转。',
      pitfall: '坐地铁乘公交说 take the subway / take the bus，或者用 by subway（介词短语不加 the）。',
    },
    speakingTask: {
      title: '开口挑战：在街头询问最近的地铁站',
      scenario: '走在陌生的外国街头，礼貌向当地人询问地铁站方向。',
      targetEn: 'Excuse me, where is the nearest subway station?',
      targetIpa: '/ɪkˈskjuːz miː wer ɪz ðə ˈnɪrɪst ˈsʌbweɪ ˈsteɪʃn/',
      targetZh: '打扰一下，请问最近的地铁站在哪里？',
      hints: 'nearest 表示“最近的”，发音为 /ˈnɪrɪst/。',
    },
    reviewQuestions: [
      {
        prompt: '路人告诉你 "Go straight and turn right at the corner"，意思是？',
        options: ['直走，然后在路口右转。', '马上掉头往回走。', '在左边坐公交车。'],
        answer: '直走，然后在路口右转。',
        explanation: 'Go straight 直走，turn right 右转，corner 拐角路口。',
      },
      {
        prompt: '坐出租车到达目的地时，告诉司机“请在这里停一下”，应该说？',
        options: ['Please stop here, thank you.', 'Here no drive.', 'Drop me now.'],
        answer: 'Please stop here, thank you.',
        explanation: 'Please stop here 或 You can drop me off here 极为地道。',
      },
      {
        prompt: '询问去某个地点需要花费多长时间，该用哪个疑问词？',
        options: ['How long does it take?', 'How much does it take?', 'How far is clock?'],
        answer: 'How long does it take?',
        explanation: 'How long 用来询问时间长度，“需要多久时间”。',
      },
    ],
    game: {
      title: '交通问路 · 出行指南对对碰',
      desc: '消除交通出行与问路常用句型！',
      pairs: [
        { en: 'Where is the station?', zh: '车站在哪里？' },
        { en: 'Turn left at the corner.', zh: '在拐角处左转。' },
        { en: 'Go straight ahead.', zh: '一直往前走。' },
        { en: 'One ticket to downtown.', zh: '一张去市中心的票。' },
        { en: 'Please stop here.', zh: '请在这里停一下。' },
      ],
    },
    wordFilterThemes: ['交通', '地点'],
    phraseFilterThemes: ['交通', '地点'],
  },

  // 8. 旅行与酒店
  {
    id: 'pack_travel',
    theme: '旅行与酒店',
    name: '旅行与酒店',
    emoji: '✈️',
    badgeBg: 'bg-teal-100 dark:bg-teal-950/70',
    badgeText: 'text-teal-700 dark:text-teal-300',
    cardGradient: 'from-teal-500/10 via-emerald-500/5 to-transparent',
    summary: '机场登机、行李寄存、酒店入住退房与游玩咨询，畅游全球胸有成竹。',
    grammarPoint: {
      title: '情态动词 Can I / May I 表达请求与礼貌询问',
      rule: '向酒店前台或机场工作人员提出请求时，Can I have / May I leave 极显客气；确认服务用 Is ... included?',
      formula: 'Can I / May I + 动词原形? | Is + 名词 + included (包含在内)?',
      exampleEn: 'I have a reservation. Can I check in now?',
      exampleZh: '我有预订。现在可以办理入住吗？',
      pitfall: '预订说 reservation（可数），不能简单说 I buy room。',
    },
    speakingTask: {
      title: '开口挑战：酒店前台办理入住',
      scenario: '拖着行李箱来到海外酒店前台，自信递出护照并告知预订。',
      targetEn: 'Hello, I have a reservation under the name Lin.',
      targetIpa: '/həˈloʊ aɪ hæv ə ˌrezərˈveɪʃn ˈʌndər ðə neɪm lɪn/',
      targetZh: '你好，我有预订，名字是林。',
      hints: 'reservation 读 /ˌrezərˈveɪʃn/，重音在 -va- 上。',
    },
    reviewQuestions: [
      {
        prompt: '到达酒店想要询问几点必须退房，应该怎么问？',
        options: ['What time is check-out?', 'When I leave room?', 'What time is hotel close?'],
        answer: 'What time is check-out?',
        explanation: '退房在英文中固定称为 check-out，入住称为 check-in。',
      },
      {
        prompt: '退房后还想出去玩，问前台“可以把行李寄存在这里吗？”，最得体的说法是？',
        options: ['Can I leave my luggage here?', 'You hold my bag.', 'Put luggage on floor.'],
        answer: 'Can I leave my luggage here?',
        explanation: 'leave my luggage / bags here 是行李寄存标准说法。',
      },
      {
        prompt: '在机场到达厅寻找取行李的地方，路标通常写着什么？',
        options: ['Baggage Claim', 'Luggage Go', 'Bag Room'],
        answer: 'Baggage Claim',
        explanation: 'Baggage Claim 是全球机场通用的“行李提取处”标识。',
      },
    ],
    game: {
      title: '旅行入住 · 游侠闪电配对',
      desc: '消除旅行酒店出入境最核心短语！',
      pairs: [
        { en: 'I have a reservation.', zh: '我有一个预订。' },
        { en: 'Where is baggage claim?', zh: '行李提取处在哪里？' },
        { en: 'Is breakfast included?', zh: '请问包含早餐吗？' },
        { en: 'What time is check-out?', zh: '退房时间是几点？' },
        { en: 'Have a safe flight!', zh: '祝你飞行平安！' },
      ],
    },
    wordFilterThemes: ['地点', '交通', '天气'],
    phraseFilterThemes: ['旅行', '地点'],
  },

  // 9. 天气与季节
  {
    id: 'pack_weather',
    theme: '天气与季节',
    name: '天气与季节',
    emoji: '☀️',
    badgeBg: 'bg-yellow-100 dark:bg-yellow-950/70',
    badgeText: 'text-yellow-700 dark:text-yellow-300',
    cardGradient: 'from-yellow-500/10 via-amber-500/5 to-transparent',
    summary: '天气是西方文化最安全的破冰话题，掌握晴雨冷暖讨论，随时随地开启闲聊。',
    grammarPoint: {
      title: '天气专属虚义主语 It 的用法',
      rule: '英语中描述天气绝不能用 Today 做主语！必须用代词 It 做主语，后接形容词或现在进行时动词。',
      formula: 'It is (It\'s) + sunny / rainy / cold / windy | It is raining / snowing',
      exampleEn: "What's the weather like today? It is sunny and warm.",
      exampleZh: '今天天气怎么样？阳光明媚而且很暖和。',
      pitfall: '千万不能说 Today is raining! 正确必须是 It is raining today!。',
    },
    speakingTask: {
      title: '开口挑战：温馨提醒朋友带雨伞',
      scenario: '看到窗外开始飘雨，贴心提醒出门的朋友带伞防雨。',
      targetEn: "It looks like rain outside. Take an umbrella with you!",
      targetIpa: '/ɪt lʊks laɪk reɪn ˌaʊtˈsaɪd teɪk ən ʌmˈbrelə wɪð juː/',
      targetZh: '外面看起来要下雨了，带把伞吧！',
      hints: 'umbrella 是元音开头，单数前面要用 an umbrella！',
    },
    reviewQuestions: [
      {
        prompt: '“今天下雨了”翻译成英文，哪句完全正确？',
        options: ['It is raining today.', 'Today is raining.', 'The sky is rain today.'],
        answer: 'It is raining today.',
        explanation: '天气现象的主语必须使用代词 It，不说 Today is raining。',
      },
      {
        prompt: '询问今天的天气如何，除了 "How is the weather?" 外，还可以说？',
        options: ["What's the weather like today?", 'How is the sky looking?', 'What weather you have?'],
        answer: "What's the weather like today?",
        explanation: 'What\'s the weather like? 与 How\'s the weather? 是两大经典句式。',
      },
      {
        prompt: '单词 "cloudy" 的意思是？',
        options: ['多云的 / 阴天的', '晴朗的', '刮大风的'],
        answer: '多云的 / 阴天的',
        explanation: 'cloud（云）加 y 变成形容词 cloudy（多云的）。',
      },
    ],
    game: {
      title: '四季气象 · 天气风云消消乐',
      desc: '配对天气英文描述与对应中文！',
      pairs: [
        { en: "What's the weather like?", zh: '天气怎么样？' },
        { en: "It's sunny and warm.", zh: '今天晴朗温暖。' },
        { en: "It's pouring outside!", zh: '外面下大暴雨了！' },
        { en: 'Take an umbrella.', zh: '带把伞吧。' },
        { en: 'Lovely weather, isn\'t it?', zh: '天气真好，不是吗？' },
      ],
    },
    wordFilterThemes: ['天气', '形容词'],
    phraseFilterThemes: ['日常交流', '天气'],
  },

  // 10. 情绪与感受
  {
    id: 'pack_emotions',
    theme: '情绪与感受',
    name: '情绪与感受',
    emoji: '😄',
    badgeBg: 'bg-pink-100 dark:bg-pink-950/70',
    badgeText: 'text-pink-700 dark:text-pink-300',
    cardGradient: 'from-pink-500/10 via-rose-500/5 to-transparent',
    summary: '精准表达开心、疲倦、惊喜或安慰关切，让你的英语充满人情味与温度。',
    grammarPoint: {
      title: '感官系动词 (feel / look / sound) + 形容词',
      rule: '表达感觉时用 feel / look / sound + 形容词，表示“感觉起来 / 看起来 / 听起来……”。',
      formula: '主语 + feel / look / sound + 形容词 (happy / tired / great)',
      exampleEn: 'You look very happy today! That sounds amazing.',
      exampleZh: '你今天看起来很开心！那听起来太棒了。',
      pitfall: '形容词前不乱加副词 very much；feel tired 不要说 feel tiring。',
    },
    speakingTask: {
      title: '开口挑战：真诚安慰感到疲倦的朋友',
      scenario: '朋友刚忙完一个繁琐任务，温柔安慰并给他打气。',
      targetEn: "You worked so hard today. Take a good rest!",
      targetIpa: '/juː wɜːrkt soʊ hɑːrd təˈdeɪ teɪk ə ɡʊd rest/',
      targetZh: '你今天辛苦了，好好休息一下吧！',
      hints: 'Take a rest 是固定搭配，表示“休息一下”。',
    },
    reviewQuestions: [
      {
        prompt: '当朋友感到有点沮丧失落时，你可以鼓励他说？',
        options: ['Cheer up! Things will get better.', 'Cry more.', 'You look bad.'],
        answer: 'Cheer up! Things will get better.',
        explanation: 'Cheer up! 是最地道的“振作起来 / 打起精神来！”。',
      },
      {
        prompt: '想表达“我为你感到非常骄傲”，正确的介词搭配是？',
        options: ["I'm so proud of you!", "I'm so proud for you!", "I'm proud to you!"],
        answer: "I'm so proud of you!",
        explanation: '固定搭配是 be proud of（以……为骄傲）。',
      },
      {
        prompt: '听到对方分享了一个好消息，最地道的赞叹是？',
        audioText: "That's wonderful news!",
        options: ["That's wonderful news!", 'I have no news.', 'Why you say that?'],
        answer: "That's wonderful news!",
        explanation: 'That\'s wonderful news! 是极其温暖真挚的夸赞表达。',
      },
    ],
    game: {
      title: '心情共鸣 · 情绪表达连连看',
      desc: '轻触英文情绪短语与对应中文释义！',
      pairs: [
        { en: 'How are you feeling?', zh: '你感觉怎么样？' },
        { en: "I'm so excited!", zh: '我太兴奋了！' },
        { en: 'Cheer up!', zh: '振作起来！' },
        { en: 'Take it easy.', zh: '放轻松，慢慢来。' },
        { en: "I'm proud of you!", zh: '我为你骄傲！' },
      ],
    },
    wordFilterThemes: ['情绪', '形容词', '身体'],
    phraseFilterThemes: ['情感表达', '情绪'],
  },

  // 11. 工作与学习
  {
    id: 'pack_work_study',
    theme: '工作与学习',
    name: '工作与学习',
    emoji: '💼',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/70',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    cardGradient: 'from-indigo-500/10 via-blue-500/5 to-transparent',
    summary: '开会沟通、发送邮件、提出问题与团队协作，建立基础职业与学术交流语感。',
    grammarPoint: {
      title: '提出建议与行动承诺：Let\'s + 动词原形 与 I will (I\'ll)...',
      rule: '号召大家一起行动用 Let\'s + 动词原形（Let\'s start）；承诺自己接下来的动作或发邮件用 I\'ll + 动词原形。',
      formula: 'Let\'s + 动词原形 | I will (I\'ll) + send / check / call',
      exampleEn: "Let's start the meeting. I'll send you the report by email.",
      exampleZh: '我们开始开会吧。我会通过邮件把报告发给你。',
      pitfall: 'Let\'s 后面直接跟动词原形，不说 Let\'s to start。',
    },
    speakingTask: {
      title: '开口挑战：在讨论中积极赞成并提出发邮件',
      scenario: '在小组讨论或工作例会上赞赏同事的想法并主动跟进。',
      targetEn: "That is a great idea! I will send you an email later.",
      targetIpa: '/ðæt ɪz ə ɡreɪt aɪˈdiːə aɪ wɪl send juː ən ˈiːmeɪl ˈleɪtər/',
      targetZh: '这个想法太棒了！我稍后给你发一封邮件。',
      hints: 'email 前面用 an email，连读为 /send juː ən ˈiːmeɪl/。',
    },
    reviewQuestions: [
      {
        prompt: '开会时想要请教一个问题，礼貌插话应该说？',
        options: ['Excuse me, I have a quick question.', 'Listen to me now.', 'Stop talking everyone.'],
        answer: 'Excuse me, I have a quick question.',
        explanation: 'I have a quick question（我有个简短问题）是极有礼貌的职场沟通范式。',
      },
      {
        prompt: '想要表达“熟能生巧”，对应的经典英文谚语是？',
        options: ['Practice makes perfect.', 'Study makes good.', 'Do more is best.'],
        answer: 'Practice makes perfect.',
        explanation: 'Practice makes perfect 是英语中最著名的鼓励谚语。',
      },
      {
        prompt: '告诉对方“我正在路上，可能稍微晚到几分钟”，怎么表达最得体？',
        options: ["I'm on my way, running slightly late.", 'I am late now.', 'Wait for me at door.'],
        answer: "I'm on my way, running slightly late.",
        explanation: 'running slightly late 表达“稍微晚一点点”，客观得体。',
      },
    ],
    game: {
      title: '职场与课堂 · 高效协作消除战',
      desc: '消除工作与学习高频沟通句式！',
      pairs: [
        { en: "Let's start the meeting.", zh: '我们开始开会吧。' },
        { en: "I'll send you an email.", zh: '我会发邮件给你。' },
        { en: 'I have a question.', zh: '我有一个问题。' },
        { en: 'Practice makes perfect.', zh: '熟能生巧。' },
        { en: 'Good job on the project!', zh: '项目做得漂亮！' },
      ],
    },
    wordFilterThemes: ['工作', '学校', '动词'],
    phraseFilterThemes: ['工作', '学习', '日常交流'],
  },

  // 12. 看病与紧急情况
  {
    id: 'pack_health',
    theme: '看病与紧急情况',
    name: '看病与紧急情况',
    emoji: '🏥',
    badgeBg: 'bg-red-100 dark:bg-red-950/70',
    badgeText: 'text-red-700 dark:text-red-300',
    cardGradient: 'from-red-500/10 via-rose-500/5 to-transparent',
    summary: '描述身体不适与疼痛、药房买药、呼叫急救与紧急求助，安全保障必备。',
    grammarPoint: {
      title: '身体症状描述句型：I have a + 症状 / My + 部位 + hurts',
      rule: '表达头痛/发烧/感冒：I have a headache / fever / cold；表达某处疼痛：My stomach / leg hurts。',
      formula: 'I have a + 症状名词 | My + 身体部位 + hurts (第三人称单数加 s)',
      exampleEn: 'I have a terrible headache. My throat hurts.',
      exampleZh: '我头痛得厉害，我的喉咙也很痛。',
      pitfall: '单数部位作主语时 hurt 必须加 s（My leg hurts）；求救大声喊 Help!。',
    },
    speakingTask: {
      title: '开口挑战：在海外药房向药剂师描述感冒头痛',
      scenario: '旅行途中身体不舒服，到药房求助药剂师并买感冒止痛药。',
      targetEn: "I don't feel well. I have a headache and a fever.",
      targetIpa: '/aɪ doʊnt fiːl wel aɪ hæv ə ˈhedeɪk ænd ə ˈfiːvər/',
      targetZh: '我感觉不太舒服，我头痛并且发烧了。',
      hints: 'headache 读 /ˈhedeɪk/，ache 读 /eɪk/。',
    },
    reviewQuestions: [
      {
        prompt: '在海外发生突发意外需要叫救护车，应该对路人或前台怎么说？',
        options: ['Please call an ambulance immediately!', 'Bring doctor car.', 'I need driving hospital.'],
        answer: 'Please call an ambulance immediately!',
        explanation: 'ambulance 是救护车，call an ambulance 呼叫救护车。',
      },
      {
        prompt: '药盒上标注 "Take two pills after meals"，它的含义是？',
        options: ['饭后服用两粒药片。', '空腹吃两片。', '睡前喝两次。'],
        answer: '饭后服用两粒药片。',
        explanation: 'pill 是药片，after meals 指“在三餐饭后”。',
      },
      {
        prompt: '探望生病的朋友，祝愿他“早日康复”，最地道的暖心话是？',
        options: ['Get well soon! / Feel better soon!', 'You are very sick.', 'Do not cough.'],
        answer: 'Get well soon! / Feel better soon!',
        explanation: 'Get well soon! 或 Feel better soon! 是祝福早日康复的固定金句。',
      },
    ],
    game: {
      title: '健康与平安 · 应急词汇速配',
      desc: '掌握急救、看病与身体不适的核心英文短语！',
      pairs: [
        { en: "I don't feel well.", zh: '我感觉不太舒服。' },
        { en: 'I have a headache.', zh: '我头痛。' },
        { en: 'Where is the hospital?', zh: '医院在哪里？' },
        { en: 'Please call an ambulance!', zh: '请叫救护车！' },
        { en: 'Get well soon!', zh: '祝你早日康复！' },
      ],
    },
    wordFilterThemes: ['身体', '地点', '情绪'],
    phraseFilterThemes: ['情感表达', '身体', '日常交流'],
  },
];

export function getThematicPackWords(theme: VocabTheme): VocabWord[] {
  const pack = THEMATIC_PACKS.find((p) => p.theme === theme) || THEMATIC_PACKS[0];
  const primary = VOCAB_WORDS.filter(
    (w) =>
      pack.wordFilterThemes.includes(w.theme) ||
      (w.themes && w.themes.some((t) => pack.wordFilterThemes.includes(t)))
  );
  if (primary.length >= 20) return primary;
  const extra = VOCAB_WORDS.filter((w) => !primary.some((pw) => pw.id === w.id)).slice(0, 20 - primary.length);
  return [...primary, ...extra];
}

export function getThematicPackPhrases(theme: VocabTheme): PhraseItem[] {
  const pack = THEMATIC_PACKS.find((p) => p.theme === theme) || THEMATIC_PACKS[0];
  const primary = PHRASES_DATA.filter((p) =>
    pack.phraseFilterThemes.some(
      (t) => (p.theme && p.theme.includes(t)) || (p.category && p.category.includes(t))
    )
  );
  if (primary.length >= 12) return primary;
  const extra = PHRASES_DATA.filter((p) => !primary.some((pp) => pp.id === p.id)).slice(0, 12 - primary.length);
  return [...primary, ...extra];
}

export function getThematicPackDialogues(theme: VocabTheme): ThemeDialogue[] {
  const pack = THEMATIC_PACKS.find((p) => p.theme === theme) || THEMATIC_PACKS[0];
  const matched = THEME_DIALOGUES.filter((d) => pack.wordFilterThemes.includes(d.theme));
  if (matched.length >= 2) return matched.slice(0, 2);
  return THEME_DIALOGUES.slice(0, 2);
}
