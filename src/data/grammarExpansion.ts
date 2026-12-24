import { GrammarTopic } from '../types';

export const GRAMMAR_EXPANSION_TOPICS: GrammarTopic[] = [
  {
    id: 'there-is-are',
    title: 'There is / There are：某处有……',
    subtitle: '描述房间、城市或桌上有什么东西',
    oneLineZh: '表达“某个地方存在……”用 There is（单数/不可数）或 There are（复数），不要说 have。',
    formula: 'There is / are + 物品 + 地点',
    blocks: [
      { label: '存在句头', text: 'There is / There are', role: 'verb' },
      { label: '物品/人', text: 'a cafe / two parks', role: 'subject' },
      { label: '地点', text: 'near here / on the desk', role: 'prep' },
    ],
    interactiveDemo: {
      promptZh: '选择物品单复数与地点，看看 There is / are 怎么变化：',
      slots: [
        {
          label: '选择物品',
          options: [
            { text: 'a subway station', zh: '一个地铁站（单数）' },
            { text: 'some water', zh: '一些水（不可数）' },
            { text: 'two chairs', zh: '两把椅子（复数）' },
            { text: 'many cafes', zh: '很多咖啡馆（复数）' },
          ],
        },
        {
          label: '选择地点',
          options: [
            { text: 'near here', zh: '在附近' },
            { text: 'in the room', zh: '在房间里' },
            { text: 'on this street', zh: '在这条街上' },
          ],
        },
      ],
      buildSentence: ([item, place]) => {
        const isPlural = item === 'two chairs' || item === 'many cafes';
        const be = isPlural ? 'are' : 'is';
        const itemZh: Record<string, string> = {
          'a subway station': '一个地铁站',
          'some water': '一些水',
          'two chairs': '两把椅子',
          'many cafes': '很多咖啡馆',
        };
        const placeZh: Record<string, string> = {
          'near here': '附近',
          'in the room': '房间里',
          'on this street': '这条街上',
        };
        return {
          en: `There ${be} ${item} ${place}.`,
          zh: `${placeZh[place]}有${itemZh[item]}。`,
        };
      },
    },
    examples: [
      { en: 'There is a pharmacy next to the bank.', zh: '银行旁边有一家药店。' },
      { en: 'There are three books on my desk.', zh: '我桌上有三本书。' },
      { en: 'Is there free Wi-Fi in this hotel?', zh: '这家酒店有免费 Wi-Fi 吗？' },
    ],
    mistake: {
      wrong: 'Here have a good restaurant.',
      right: 'There is a good restaurant near here.',
      reasonZh: '英文不用 have 表示“某个地方存在某物”；某地有……必须用 There is / There are。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确形式表达“包里有两把钥匙”：',
        sentenceWithBlank: 'There ___ two keys in my bag.',
        options: ['is', 'are', 'have'],
        answer: 'are',
        explanationZh: 'two keys 是复数名词，所以搭配 There are。',
      },
      {
        type: 'build',
        promptZh: '把积木拼成“附近有一家咖啡馆”：',
        wordBank: ['a', 'is', 'There', 'here.', 'cafe', 'near'],
        answer: 'There is a cafe near here.',
        explanationZh: '单数地点名词 a cafe 配 There is，地点放句尾。',
      },
      {
        type: 'fix',
        promptZh: '改正中式表达“这里有一个银行”：',
        wrongSentence: 'Here have a bank.',
        options: ['There is a bank here.', 'There have a bank here.', 'Here is have a bank.'],
        answer: 'There is a bank here.',
        explanationZh: '表达存在必须使用 There is + 单数名词。',
      },
    ],
  },
  {
    id: 'possessives',
    title: '所有格与物主代词：my / mine / ’s',
    subtitle: '说清“这是谁的东西”不混用',
    oneLineZh: '名词前面用 my / your / her；后面不接名词时用 mine / yours / hers；人名后加 ’s 表“……的”。',
    formula: 'my + 名词 = mine  |  Lisa’s + 名词',
    blocks: [
      { label: '物主限定词', text: 'my / your / Lisa’s', role: 'modifier' },
      { label: '名词', text: 'phone / keys', role: 'subject' },
      { label: '独立代词', text: 'mine / yours / hers', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换物品归属与名词，看“形容词性 vs 名词性”的区别：',
      slots: [
        {
          label: '物品主人',
          options: [
            { text: 'my', zh: '我的' },
            { text: 'your', zh: '你的' },
            { text: 'her', zh: '她的' },
            { text: 'Lisa’s', zh: 'Lisa 的' },
          ],
        },
        {
          label: '物品',
          options: [
            { text: 'umbrella', zh: '雨伞' },
            { text: 'passport', zh: '护照' },
            { text: 'charger', zh: '充电器' },
          ],
        },
      ],
      buildSentence: ([owner, item]) => {
        const standalone: Record<string, string> = {
          my: 'mine',
          your: 'yours',
          her: 'hers',
          'Lisa’s': 'Lisa’s',
        };
        const ownerZh: Record<string, string> = {
          my: '我的',
          your: '你的',
          her: '她的',
          'Lisa’s': 'Lisa 的',
        };
        const itemZh: Record<string, string> = {
          umbrella: '雨伞',
          passport: '护照',
          charger: '充电器',
        };
        return {
          en: `This is ${owner} ${item}. It is ${standalone[owner]}.`,
          zh: `这是${ownerZh[owner]}${itemZh[item]}。它是${ownerZh[owner]}。`,
        };
      },
    },
    examples: [
      { en: 'Is this seat yours?', zh: '这个座位是你的吗？' },
      { en: 'My bag is black, and hers is blue.', zh: '我的包是黑色的，她的是蓝色的。' },
      { en: 'Tom’s office is on the third floor.', zh: '汤姆的办公室在三楼。' },
    ],
    mistake: {
      wrong: 'This book is my.',
      right: 'This book is mine.',
      reasonZh: 'my 后面必须跟一个名词（my book）；后面没有名词时要用 mine。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确词完成“这把钥匙是我的”：',
        sentenceWithBlank: 'This key is ___.',
        options: ['my', 'mine', 'me'],
        answer: 'mine',
        explanationZh: '句尾没有接名词，需要用名词性物主代词 mine。',
      },
      {
        type: 'build',
        promptZh: '拼出“那是你的手机吗？”：',
        wordBank: ['phone?', 'Is', 'your', 'that'],
        answer: 'Is that your phone?',
        explanationZh: 'phone 前面用形容词性物主代词 your。',
      },
      {
        type: 'fix',
        promptZh: '改正下面句子中的归属错误：',
        wrongSentence: 'Her bag is bigger than my.',
        options: ['Her bag is bigger than mine.', 'Her bag is bigger than me.', 'Hers bag is bigger than mine.'],
        answer: 'Her bag is bigger than mine.',
        explanationZh: '比较的同样是“包”，省略 bag 后用 mine 代表 my bag。',
      },
    ],
  },
  {
    id: 'adverbs-frequency',
    title: '频率副词：always / usually / sometimes / never',
    subtitle: '轻松谈论生活习惯与日常节奏',
    oneLineZh: '频率词一般放在“实义动词前面、be 动词后面”，用来说明一件事多久发生一次。',
    formula: '主语 + 频率词 + 动词  |  主语 + am/is/are + 频率词',
    blocks: [
      { label: '主语', text: 'I / She', role: 'subject' },
      { label: '频率副词', text: 'always / usually / never', role: 'modifier' },
      { label: '动作', text: 'drink tea / walk to work', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '点选频率与日常活动，生成你的习惯句子：',
      slots: [
        {
          label: '频率程度',
          options: [
            { text: 'always', zh: '总是 (100%)' },
            { text: 'usually', zh: '通常 (80%)' },
            { text: 'sometimes', zh: '有时 (40%)' },
            { text: 'never', zh: '从不 (0%)' },
          ],
        },
        {
          label: '日常活动',
          options: [
            { text: 'drink warm water', zh: '喝温水' },
            { text: 'cook at home', zh: '在家做饭' },
            { text: 'take the subway', zh: '坐地铁' },
          ],
        },
      ],
      buildSentence: ([freq, action]) => {
        const freqZh: Record<string, string> = {
          always: '总是',
          usually: '通常',
          sometimes: '有时',
          never: '从不',
        };
        const actionZh: Record<string, string> = {
          'drink warm water': '喝温水',
          'cook at home': '在家做饭',
          'take the subway': '坐地铁',
        };
        return {
          en: `I ${freq} ${action}.`,
          zh: `我${freqZh[freq]}${actionZh[action]}。`,
        };
      },
    },
    examples: [
      { en: 'I usually wake up at seven.', zh: '我通常七点起床。' },
      { en: 'He is never late for work.', zh: '他上班从不迟到。' },
      { en: 'We sometimes watch movies on Friday.', zh: '我们有时周五看电影。' },
    ],
    mistake: {
      wrong: 'I drink usually coffee in the morning.',
      right: 'I usually drink coffee in the morning.',
      reasonZh: '频率副词 usually 应该放在实义动词 drink 之前，而不是后面。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择语序正确的句子：',
        sentenceWithBlank: '哪一句表示“她从不迟到”？',
        options: ['She is never late.', 'She never is late.', 'She late is never.'],
        answer: 'She is never late.',
        explanationZh: '频率副词位于 be 动词（is）之后、形容词（late）之前。',
      },
      {
        type: 'build',
        promptZh: '拼出“我通常走路去上班”：',
        wordBank: ['walk', 'I', 'work.', 'to', 'usually'],
        answer: 'I usually walk to work.',
        explanationZh: 'usually 放在实义动词 walk 前面。',
      },
      {
        type: 'fix',
        promptZh: '改正频率词位置错误：',
        wrongSentence: 'They go always to that park.',
        options: ['They always go to that park.', 'They go to always that park.', 'Always they are go to that park.'],
        answer: 'They always go to that park.',
        explanationZh: 'always 需要位于动词 go 之前。',
      },
    ],
  },
  {
    id: 'past-simple',
    title: '一般过去时：worked / went / did',
    subtitle: '聊昨天、上周、上一次的经历',
    oneLineZh: '讲已经过去的事，动词变过去式（规则加 -ed，不规则单独记）；否定和提问请出 did，动词恢复原形！',
    formula: '主语 + 动词过去式  |  主语 + did not + 动词原形',
    blocks: [
      { label: '主语', text: 'I / We / She', role: 'subject' },
      { label: '过去式动词', text: 'visited / went / ate', role: 'verb' },
      { label: '过去时间', text: 'yesterday / last week', role: 'modifier' },
    ],
    interactiveDemo: {
      promptZh: '组合昨天做的事，感受规则与不规则动词过去式：',
      slots: [
        {
          label: '过去的动作',
          options: [
            { text: 'watched a movie', zh: '看了电影（规则 -ed）' },
            { text: 'went to the beach', zh: '去了海边（go→went）' },
            { text: 'bought fresh fruit', zh: '买了新鲜水果（buy→bought）' },
            { text: 'had a good rest', zh: '好好休息了（have→had）' },
          ],
        },
        {
          label: '过去时间',
          options: [
            { text: 'yesterday', zh: '昨天' },
            { text: 'last weekend', zh: '上周末' },
            { text: 'two days ago', zh: '两天前' },
          ],
        },
      ],
      buildSentence: ([act, time]) => {
        const actZh: Record<string, string> = {
          'watched a movie': '看了一场电影',
          'went to the beach': '去了海边',
          'bought fresh fruit': '买了新鲜水果',
          'had a good rest': '好好休息了一下',
        };
        const timeZh: Record<string, string> = {
          yesterday: '昨天',
          'last weekend': '上周末',
          'two days ago': '两天前',
        };
        return {
          en: `I ${act} ${time}.`,
          zh: `我${timeZh[time]}${actZh[act]}。`,
        };
      },
    },
    examples: [
      { en: 'I walked home yesterday evening.', zh: '我昨天晚上走回家的。' },
      { en: 'We did not catch the early bus.', zh: '我们没有赶上早班公交车。' },
      { en: 'Did you enjoy your trip?', zh: '你的旅行愉快吗？' },
    ],
    mistake: {
      wrong: 'I did not went to work yesterday.',
      right: 'I did not go to work yesterday.',
      reasonZh: 'did 已经承担了“过去时”的信号，后面的动词必须回到原形 go！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '填入正确形式完成“我们昨天去了超市”：',
        sentenceWithBlank: 'We ___ to the supermarket yesterday.',
        options: ['go', 'went', 'going'],
        answer: 'went',
        explanationZh: 'yesterday 提示过去时间，go 的不规则过去式是 went。',
      },
      {
        type: 'build',
        promptZh: '拼出“你昨晚睡得好吗？”：',
        wordBank: ['sleep', 'last', 'Did', 'well', 'night?', 'you'],
        answer: 'Did you sleep well last night?',
        explanationZh: '过去时疑问句用 Did 开头，动词 sleep 保持原形。',
      },
      {
        type: 'fix',
        promptZh: '改正下面否定句的动词形式错误：',
        wrongSentence: 'She did not called me yesterday.',
        options: ['She did not call me yesterday.', 'She not called me yesterday.', 'She does not called me yesterday.'],
        answer: 'She did not call me yesterday.',
        explanationZh: 'did not 后面必须接动词原形 call。',
      },
    ],
  },
  {
    id: 'future-plans',
    title: '一般将来时：be going to / will',
    subtitle: '表达接下来的计划与临时决定',
    oneLineZh: '提前打算好的计划用 be going to；说话当下做的决定或预测用 will，两者后面都接动词原形。',
    formula: '主语 + am/is/are going to / will + 动词原形',
    blocks: [
      { label: '主语', text: 'I / We / It', role: 'subject' },
      { label: '将来助词', text: 'am going to / will', role: 'verb' },
      { label: '原形动作', text: 'visit / call / rain', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换“计划”与“临时决定”，观察两种将来表达：',
      slots: [
        {
          label: '表达方式',
          options: [
            { text: 'am going to', zh: '打算（已计划）' },
            { text: 'will', zh: '将会（临时决定/承诺）' },
          ],
        },
        {
          label: '接下来的事',
          options: [
            { text: 'learn ten new words tomorrow', zh: '明天学十个新词' },
            { text: 'send you the message soon', zh: '很快把消息发给你' },
            { text: 'cook simple noodles tonight', zh: '今晚做简单的面条' },
          ],
        },
      ],
      buildSentence: ([aux, act]) => {
        const auxZh: Record<string, string> = {
          'am going to': '打算',
          will: '会',
        };
        const actZh: Record<string, string> = {
          'learn ten new words tomorrow': '明天学十个新词',
          'send you the message soon': '很快把消息发给你',
          'cook simple noodles tonight': '今晚做简单的面条',
        };
        return {
          en: `I ${aux} ${act}.`,
          zh: `我${auxZh[aux]}${actZh[act]}。`,
        };
      },
    },
    examples: [
      { en: 'We are going to visit Tokyo next month.', zh: '我们打算下个月去东京玩。' },
      { en: 'Hold on, I will check the address for you.', zh: '等一下，我这就帮你查地址。' },
      { en: 'It will probably rain tonight.', zh: '今晚很可能会下雨。' },
    ],
    mistake: {
      wrong: 'I will to call you later.',
      right: 'I will call you later.',
      reasonZh: '情态助动词 will 后面直接加动词原形，中间不要多加 to。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确形式表达“我等下帮你开门”：',
        sentenceWithBlank: 'Wait a second, I ___ open the door for you.',
        options: ['will', 'am going', 'went'],
        answer: 'will',
        explanationZh: '说话当下主动提出帮忙，用 will + 动词原形。',
      },
      {
        type: 'build',
        promptZh: '拼出“她打算今晚学习英语”：',
        wordBank: ['going', 'is', 'tonight.', 'to', 'study', 'She', 'English'],
        answer: 'She is going to study English tonight.',
        explanationZh: 'be going to 后面接动词原形 study。',
      },
      {
        type: 'fix',
        promptZh: '改正下面句子中多余的介词：',
        wrongSentence: 'He will to arrive at five.',
        options: ['He will arrive at five.', 'He is will arrive at five.', 'He will arrives at five.'],
        answer: 'He will arrive at five.',
        explanationZh: 'will 后直接接动词原形 arrive，不需要 to 或加 -s。',
      },
    ],
  },
  {
    id: 'comparatives',
    title: '比较级与最高级：bigger / more useful / the best',
    subtitle: '购物挑选、比价格、选餐厅天天要用',
    oneLineZh: '短词加 -er/-est，长词前加 more/the most；两者对比用 than，三者以上最……记得加 the。',
    formula: 'A + be + 比较级 + than + B  |  the + 最高级',
    blocks: [
      { label: '对象 A', text: 'This bag / Subway', role: 'subject' },
      { label: '比较级', text: 'cheaper / more comfortable', role: 'modifier' },
      { label: '对比对象', text: 'than that one', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '组合事物与形容词，直观感受短词 -er 与长词 more：',
      slots: [
        {
          label: '形容词变化',
          options: [
            { text: 'cheaper', zh: '更便宜（短词 +er）' },
            { text: 'faster', zh: '更快（短词 +er）' },
            { text: 'more convenient', zh: '更方便（长词 +more）' },
            { text: 'more comfortable', zh: '更舒服（长词 +more）' },
          ],
        },
        {
          label: '对比方式',
          options: [
            { text: 'than a taxi', zh: '比打车' },
            { text: 'than the bus', zh: '比公交车' },
            { text: 'than walking', zh: '比走路' },
          ],
        },
      ],
      buildSentence: ([adj, target]) => {
        const adjZh: Record<string, string> = {
          cheaper: '更便宜',
          faster: '更快',
          'more convenient': '更方便',
          'more comfortable': '更舒服',
        };
        const targetZh: Record<string, string> = {
          'than a taxi': '比打车',
          'than the bus': '比公交车',
          'than walking': '比走路',
        };
        return {
          en: `The subway is ${adj} ${target}.`,
          zh: `地铁${targetZh[target]}${adjZh[adj]}。`,
        };
      },
    },
    examples: [
      { en: 'This jacket is warmer than the blue one.', zh: '这件外套比蓝色那件更暖和。' },
      { en: 'Online shopping is more convenient for me.', zh: '对我来说网购更方便。' },
      { en: 'That is the best noodle shop in this area.', zh: '那是这一带最好吃的面馆。' },
    ],
    mistake: {
      wrong: 'This room is more bigger than mine.',
      right: 'This room is bigger than mine.',
      reasonZh: '短形容词已经变了 bigger，不能再叠加 more！二选一即可。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确的比较级形式：',
        sentenceWithBlank: 'Taking the train is ___ than driving in traffic.',
        options: ['fast', 'faster', 'more faster'],
        answer: 'faster',
        explanationZh: '句中有 than 表比较，短形容词 fast 直接加 -er 变成 faster。',
      },
      {
        type: 'build',
        promptZh: '拼出“这个包比那个更贵”：',
        wordBank: ['expensive', 'more', 'is', 'This', 'that', 'than', 'bag', 'one.'],
        answer: 'This bag is more expensive than that one.',
        explanationZh: '多音节长词 expensive 用 more expensive 构成比较级。',
      },
      {
        type: 'fix',
        promptZh: '改正重复比较的错误：',
        wrongSentence: 'My new phone is more better than the old one.',
        options: ['My new phone is better than the old one.', 'My new phone is gooder than the old one.', 'My new phone is more good than the old one.'],
        answer: 'My new phone is better than the old one.',
        explanationZh: 'good 的不规则比较级是 better，前面绝不能加 more。',
      },
    ],
  },
  {
    id: 'modal-should-must',
    title: '建议与必须：should / must / have to',
    subtitle: '区分“温和提建议”和“客观必须做”',
    oneLineZh: 'should 提温和建议（应该）；must/have to 表示强烈要求或客观规定（必须/不得不）。',
    formula: '主语 + should / must / have to + 动词原形',
    blocks: [
      { label: '主语', text: 'You / We', role: 'subject' },
      { label: '语气强弱', text: 'should / have to / must', role: 'verb' },
      { label: '动作原形', text: 'get some rest / wear a seatbelt', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换建议或必须，感受语气轻重的差别：',
      slots: [
        {
          label: '语气词',
          options: [
            { text: 'should', zh: '应该（温和建议）' },
            { text: 'have to', zh: '不得不（客观规则）' },
            { text: 'must', zh: '必须（强烈强调）' },
          ],
        },
        {
          label: '动作内容',
          options: [
            { text: 'drink more warm water', zh: '多喝点温水' },
            { text: 'show your passport', zh: '出示你的护照' },
            { text: 'wear a seatbelt', zh: '系好安全带' },
          ],
        },
      ],
      buildSentence: ([modal, action]) => {
        const modalZh: Record<string, string> = {
          should: '应该',
          'have to': '需要/必须',
          must: '必须',
        };
        const actionZh: Record<string, string> = {
          'drink more warm water': '多喝点温水',
          'show your passport': '出示你的护照',
          'wear a seatbelt': '系好安全带',
        };
        return {
          en: `You ${modal} ${action}.`,
          zh: `你${modalZh[modal]}${actionZh[action]}。`,
        };
      },
    },
    examples: [
      { en: 'You should try this local tea.', zh: '你应该尝尝这种当地的茶。' },
      { en: 'We have to check in two hours early.', zh: '我们需要提前两小时办理登机。' },
      { en: 'You should not skip breakfast.', zh: '你不应该不吃早饭。' },
    ],
    mistake: {
      wrong: 'You must to leave now.',
      right: 'You must leave now.',
      reasonZh: 'should 和 must 后面直接接动词原形，只有 have to 自带 to。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '朋友感冒了，你想温和建议他多休息，选哪一个最合适？',
        sentenceWithBlank: 'You ___ get some rest tonight.',
        options: ['should', 'have', 'must to'],
        answer: 'should',
        explanationZh: '表达关心与温和建议用 should + 动词原形。',
      },
      {
        type: 'build',
        promptZh: '拼出“我们现在必须出发了”：',
        wordBank: ['to', 'leave', 'We', 'now.', 'have'],
        answer: 'We have to leave now.',
        explanationZh: 'have to 表示客观条件要求“不得不”，后接原形 leave。',
      },
      {
        type: 'fix',
        promptZh: '改正情态动词后的多余单词：',
        wrongSentence: 'You should to drink more water.',
        options: ['You should drink more water.', 'You should drinking more water.', 'You should drinks more water.'],
        answer: 'You should drink more water.',
        explanationZh: 'should 后面永远直接接动词原形，不能加 to。',
      },
    ],
  },
  {
    id: 'present-perfect',
    title: '现在完成时入门：have done / have been to',
    subtitle: '聊人生经历与“已经完成了没”',
    oneLineZh: '用 have/has + 过去分词表示“至今已经……”或“曾经去过/做过……”，不绑定具体过去时间点。',
    formula: '主语 + have / has + 动词过去分词',
    blocks: [
      { label: '主语', text: 'I / She / We', role: 'subject' },
      { label: '助动词', text: 'have / has', role: 'verb' },
      { label: '过去分词', text: 'finished / been to / tried', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换主语与经历，观察 have 和 has 的配合：',
      slots: [
        {
          label: '选择主语',
          options: [
            { text: 'I', zh: '我（用 have）' },
            { text: 'We', zh: '我们（用 have）' },
            { text: 'She', zh: '她（用 has）' },
          ],
        },
        {
          label: '经历/结果',
          options: [
            { text: 'already finished the work', zh: '已经完成了工作' },
            { text: 'been to Japan twice', zh: '去过日本两次' },
            { text: 'never tried spicy food', zh: '从未试过辣菜' },
          ],
        },
      ],
      buildSentence: ([subj, exp]) => {
        const aux = subj === 'She' ? 'has' : 'have';
        const subjZh: Record<string, string> = { I: '我', We: '我们', She: '她' };
        const expZh: Record<string, string> = {
          'already finished the work': '已经完成了工作',
          'been to Japan twice': '去过日本两次',
          'never tried spicy food': '从未吃过辣菜',
        };
        return {
          en: `${subj} ${aux} ${exp}.`,
          zh: `${subjZh[subj]}${expZh[exp]}。`,
        };
      },
    },
    examples: [
      { en: 'Have you ever been to London?', zh: '你曾经去过伦敦吗？' },
      { en: 'I have already sent the email.', zh: '我已经把邮件发过去了。' },
      { en: 'She has not arrived yet.', zh: '她还没到。' },
    ],
    mistake: {
      wrong: 'I have seen him yesterday.',
      right: 'I saw him yesterday.',
      reasonZh: '句尾一旦有 yesterday、last week 等明确过去时间，就必须改用一般过去时，不能用 have seen。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '完成“她已经吃过午饭了”：',
        sentenceWithBlank: 'She ___ already finished lunch.',
        options: ['have', 'has', 'did'],
        answer: 'has',
        explanationZh: '第三人称单数主语 She 在现在完成时中搭配 has。',
      },
      {
        type: 'build',
        promptZh: '拼出“你曾经去过北京吗？”：',
        wordBank: ['ever', 'Beijing?', 'Have', 'to', 'been', 'you'],
        answer: 'Have you ever been to Beijing?',
        explanationZh: '询问人生经历用 Have you ever been to...?。',
      },
      {
        type: 'fix',
        promptZh: '改正下面句子中时态与时间的冲突：',
        wrongSentence: 'I have bought this bag last week.',
        options: ['I bought this bag last week.', 'I have buy this bag last week.', 'I buy this bag last week.'],
        answer: 'I bought this bag last week.',
        explanationZh: 'last week 是明确的过去时间点，应使用一般过去时 bought。',
      },
    ],
  },
];
