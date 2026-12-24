import { FamousSpeechItem } from '../types';
import { PUBLIC_DOMAIN_FULL_SPEECHES } from './publicDomainSpeeches';

const COPYRIGHT_EXCERPT_NOTICE =
  '版权声明：该现代演讲仍受版权保护，未经授权本站不能完整收录全文逐字稿，故仅提供关键代表性金句节选与语法精讲，不冒充全文。若需完整阅读请查阅官方发布机构或正版授权出版物。';

const MODERN_EXCERPT_SPEECHES: FamousSpeechItem[] = [
  {
    id: 'speech_jobs_stanford',
    editionType: 'copyrighted_excerpt',
    copyrightNoticeZh: COPYRIGHT_EXCERPT_NOTICE,
    speaker: 'Steve Jobs',
    speakerZh: '史蒂夫·乔布斯',
    titleEn: 'Stay Hungry. Stay Foolish. (精选节选)',
    titleZh: '2005 斯坦福大学毕业典礼演讲（核心金句节选）',
    yearAndPlace: '2005年 · 美国斯坦福大学',
    difficulty: 'A2-B1 入门进阶',
    estimatedMinutes: 8,
    coreTheme: '人生串连（Connecting the Dots）、跟随内心与保持好奇心',
    contextBackground:
      '2005 年 6 月，乔布斯在经历被自己创办的苹果公司解雇、重返并重塑苹果、以及与胰腺癌抗争之后，受邀在斯坦福大学毕业典礼致辞。他没有讲空洞的大道理，而是用“三个故事”把自身退学、被炒和面对死亡的经历坦诚地讲给即将踏入社会的年轻人听，语言平实却极有感染力。',
    rhetoricHighlights: [
      '三段式叙事结构（Three Stories）：把抽象人生哲理落到具体生活细节',
      '首尾呼应警句：引用《全球概览》封底名言 “Stay Hungry. Stay Foolish.”',
      '极简短句与祈使句节奏：大量使用日常动词与直接对比（can / can’t, forward / backwards）',
    ],
    passages: [
      {
        id: 'jobs_p1',
        sectionLabel: '片段 01 · 连接人生的点滴',
        en: "You can't connect the dots looking forward; you can only connect them looking backwards. So you have to trust that the dots will somehow connect in your future.",
        pauseAnnotatedEn:
          "You can't connect the dots / looking forward; // you can only connect them / looking backwards. // So you have to trust / that the dots will somehow connect / in your future.",
        zh: '你无法在向前看的时候把人生的点点滴滴串联起来；你只能在回头看时把它们连成一线。所以你必须相信，这些点总会在你的未来以某种方式连接起来。',
        deliveryTip:
          '朗读时重读对比词 "forward"（向前）与 "backwards"（向后），在分号处略作停顿，让两句话形成清晰对称的节奏。',
        detailedExplanation:
          '这里用 "dots"（一个个孤立的点）比喻人生中当下看似毫无关联的经历——比如乔布斯大学退学后随兴趣旁听的书法课，当时毫无用处，十年后却成就了 Mac 电脑优雅的字体设计。句子结构对称、用词全是日常词汇，却把“延迟回报”的信念说得极其透彻。',
        keyVocabulary: [
          {
            term: 'connect the dots',
            ipa: '/kəˈnekt ðə dɑːts/',
            pos: '动词短语',
            meaningZh: '把零散的线索/经历联系起来',
            usageNote: '原指儿童连线画画游戏，比喻事后看清因果脉络。',
          },
          {
            term: 'looking forward / backwards',
            ipa: '/ˈlʊkɪŋ ˈfɔːrwərd/',
            pos: '分词短语',
            meaningZh: '向前看（预判未来）/ 向后看（回顾过去）',
            usageNote: '注意美式常见 backwards，英式常见 backward。',
          },
          {
            term: 'somehow',
            ipa: '/ˈsʌmhaʊ/',
            pos: 'adv.',
            meaningZh: '以某种方式；不知怎么地',
            usageNote: '放在动词前表达“虽然现在不知道具体路径，但最终会实现”。',
          },
        ],
      },
      {
        id: 'jobs_p2',
        sectionLabel: '片段 02 · 热爱你所做的事',
        en: "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle.",
        pauseAnnotatedEn:
          "The only way to do great work / is to love what you do. // If you haven't found it yet, / keep looking. // Don't settle.",
        zh: '做出伟大工作的唯一方法，就是热爱你所做的事。如果你还没有找到它，请继续寻找。不要妥协将就。',
        deliveryTip:
          '最后一句 "Don’t settle." 只有两个词，朗读时语速放慢、语气坚定有力，停顿一拍以留下余韵。',
        detailedExplanation:
          '"settle" 在日常英语里除了“定居、解决”，还有一个非常高频的用法：settle (for less)，即“勉强接受、凑合将就”。乔布斯用极短的祈使句鼓励毕业生：哪怕还没遇到真正热爱的事业，也不要因为害怕或急躁而随便凑合。',
        keyVocabulary: [
          {
            term: 'The only way to...',
            ipa: '/ði ˈoʊnli weɪ tuː/',
            pos: '固定句型',
            meaningZh: '做……的唯一途径',
            usageNote: '后接动词原形，表达必要条件。',
          },
          {
            term: 'keep looking',
            ipa: '/kiːp ˈlʊkɪŋ/',
            pos: '动词搭配',
            meaningZh: '继续寻找',
            usageNote: 'keep + doing 表示“持续不断地做某事”。',
          },
          {
            term: 'settle',
            ipa: '/ˈsetl/',
            pos: 'v.',
            meaningZh: '妥协、凑合将就（常指降低标准）',
            usageNote: '日常例句：Never settle for second best.（绝不屈居次等）。',
          },
        ],
      },
      {
        id: 'jobs_p3',
        sectionLabel: '片段 03 · 临别赠言',
        en: "Your time is limited, so don't waste it living someone else's life. Stay Hungry. Stay Foolish.",
        pauseAnnotatedEn:
          "Your time is limited, / so don't waste it / living someone else's life. // Stay Hungry. // Stay Foolish.",
        zh: '你的时间是有限的，所以不要把它浪费在过别人的生活上。求知若渴，虚心若愚。',
        deliveryTip:
          '结尾两句 "Stay Hungry. Stay Foolish." 之间留出约 1 秒停顿，每个词都吐字清晰饱满。',
        detailedExplanation:
          '这里的 "hungry" 不是肚子饿，而是对知识和新事物永远保持“饥渴感”；"foolish" 也不是愚蠢，而是敢于像新手一样提问、不怕犯错的“赤子之心”。语法上 "waste time (in) doing sth." 是日常高频必备搭配。',
        keyVocabulary: [
          {
            term: 'limited',
            ipa: '/ˈlɪmɪtɪd/',
            pos: 'adj.',
            meaningZh: '有限的',
            usageNote: '反义词是 unlimited（无限的）。',
          },
          {
            term: 'waste time doing',
            ipa: '/weɪst taɪm/',
            pos: '动词搭配',
            meaningZh: '浪费时间做某事',
            usageNote: 'waste 后接时间/金钱，再直接接动词 -ing 形式。',
          },
          {
            term: 'Stay + adj.',
            ipa: '/steɪ/',
            pos: '系表结构',
            meaningZh: '保持某种状态',
            usageNote: '如 stay calm（保持冷静）、stay healthy（保持健康）。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. 现在分词作方式状语（You can only ... doing ...）',
        originalQuote: "You can only connect them looking backwards.",
        structureFormula: '主语 + 谓语动词 (+ 宾语) + V-ing 短语（说明通过什么方式/角度去做）',
        explanationZh:
          '当你想补充说明主语“以什么姿态、在什么情况下”完成前面那个动作时，可以直接在句尾加上动词 -ing 短语，省去繁琐的从句。',
        everydayTransfers: [
          {
            en: 'You can improve your speaking practicing 10 minutes a day.',
            zh: '通过每天练习 10 分钟，你就能提升口语。',
          },
          {
            en: 'We walked along the river talking about our plans.',
            zh: '我们一边沿着河边散步，一边聊着各自的计划。',
          },
        ],
      },
      {
        patternTitle: '2. Keep + V-ing（持续坚持做某事）',
        originalQuote: "If you haven't found it yet, keep looking.",
        structureFormula: 'Keep + 动词-ing（表示不中断、继续做下去）',
        explanationZh:
          '这是一个极度实用的口语结构。注意 keep 后面接动作时必须用动名词（-ing），不能接 to do！',
        everydayTransfers: [
          {
            en: 'Keep trying, and you will remember this phrase soon.',
            zh: '继续多试几次，你很快就会记住这个短语。',
          },
          {
            en: 'Please keep practicing even when you feel tired.',
            zh: '哪怕觉得累了，也请坚持练习下去。',
          },
        ],
      },
      {
        patternTitle: '3. Waste time/money (in) doing sth.（浪费时间做某事）',
        originalQuote: "Don't waste it living someone else's life.",
        structureFormula: 'waste + 时间/金钱 + V-ing（介词 in 常省略）',
        explanationZh:
          '表达“把时间/精力花在或浪费在某件事上”，spend 和 waste 用法一致，后面直接跟动词 -ing 形式，不要加 to。',
        everydayTransfers: [
          {
            en: "Don't waste time worrying about small mistakes.",
            zh: '别把时间浪费在担心小错误上。',
          },
          {
            en: 'I wasted two hours scrolling on my phone last night.',
            zh: '我昨晚刷手机白白浪费了两个小时。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'jobs_ex1',
        type: 'choice',
        promptZh: '在乔布斯演讲中，“Don’t settle.” 最准确的语境含义是？',
        options: [
          '不要因为妥协而将就自己不喜欢的生活或工作',
          '毕业后先不要在城市里定居下来',
          '不要把事情提前解决完',
        ],
        answer: '不要因为妥协而将就自己不喜欢的生活或工作',
        explanationZh: 'settle 在此引申为 settle for less（退而求其次、勉强将就）。',
      },
      {
        id: 'jobs_ex2',
        type: 'grammar_fill',
        promptZh: '用所学语法完成鼓励句：“如果你还没成功，请继续练习。”（填入正确动词形式）',
        contextHint: "If you haven't succeeded yet, keep ______ (practice).",
        options: ['practicing', 'to practice', 'practiced'],
        answer: 'practicing',
        explanationZh: '表示“继续做某事”固定使用 keep + V-ing，因此填 practicing。',
      },
      {
        id: 'jobs_ex3',
        type: 'sentence_transfer',
        promptZh: '仿照 “Don’t waste time living someone else’s life.” 写出：“不要浪费时间担心小错误。”',
        contextHint: '提示词：waste time / worrying about / small mistakes',
        answer: "Don't waste time worrying about small mistakes.",
        acceptedAnswers: [
          "Don't waste time worrying about small mistakes",
          'Do not waste time worrying about small mistakes.',
          'Do not waste time worrying about small mistakes',
        ],
        explanationZh: '使用否定祈使句 Don’t waste time + V-ing（worrying about...）即可。',
      },
    ],
  },
  {
    id: 'speech_mlk_dream',
    editionType: 'copyrighted_excerpt',
    copyrightNoticeZh: COPYRIGHT_EXCERPT_NOTICE,
    speaker: 'Martin Luther King Jr.',
    speakerZh: '马丁·路德·金',
    titleEn: 'I Have a Dream (精选节选)',
    titleZh: '《我有一个梦想》林肯纪念堂演讲（核心金句节选）',
    yearAndPlace: '1963年 · 美国华盛顿林肯纪念堂',
    difficulty: 'B1 经典精读',
    estimatedMinutes: 9,
    coreTheme: '平等、希望、非暴力信念与排比修辞的力量',
    contextBackground:
      '1963 年 8 月 28 日，马丁·路德·金博士在华盛顿林肯纪念堂前面对约 25 万名争取民权的民众发表了这篇改变历史的演讲。现场高潮部分源于他放下原本准备的讲稿，即兴呼应台下民权歌手的提醒：“Tell them about the dream, Martin!”，从而诞生了世界演讲史上最震撼人心的排比乐章。',
    rhetoricHighlights: [
      '首语重复排比（Anaphora）：连续八次用 “I have a dream” 推进情绪高潮',
      '反差意象比喻：用“炎热的正义酷暑”对比“自由清凉的绿洲”，用“交响乐”比喻团结',
      '坚定且克制的祈使呼告：“Let freedom ring!”（让自由之声响彻！）',
    ],
    passages: [
      {
        id: 'mlk_p1',
        sectionLabel: '片段 01 · 以品格而非肤色评判人',
        en: 'I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.',
        pauseAnnotatedEn:
          'I have a dream / that my four little children / will one day live in a nation // where they will not be judged / by the color of their skin // but by the content of their character.',
        zh: '我梦想有一天，我的四个孩子将在这样一个国度里生活，在那里，人们评判他们的标准不是肤色，而是他们的品格内涵。',
        deliveryTip:
          '关键对比重音放在 "color of their skin" 和 "content of their character" 上，在 "not... but..." 前后做明确顿挫。',
        detailedExplanation:
          '这句被公认为整篇演讲的核心思想句。金博士用了非常精妙的头韵（alliteration）：color 与 content、character 均以 /k/ 音开头，读起来铿锵有力，同时把家庭父爱（my four little children）和国家理想结合起来。',
        keyVocabulary: [
          {
            term: 'judge by',
            ipa: '/dʒʌdʒ baɪ/',
            pos: '动词搭配',
            meaningZh: '根据……来评判/判断',
            usageNote: "常用否定句 Don't judge a book by its cover.（勿以貌取人）。",
          },
          {
            term: 'content',
            ipa: '/ˈkɑːntent/',
            pos: 'n.',
            meaningZh: '内容；实质内涵',
            usageNote: '作名词重音在第一音节 /ˈkɑːn-/；作形容词表“满足的”重音在第二音节。',
          },
          {
            term: 'character',
            ipa: '/ˈkærəktər/',
            pos: 'n.',
            meaningZh: '品格、性格（此处指道德品质）',
            usageNote: '也可指小说/电影中的“角色”或“汉字”。',
          },
        ],
      },
      {
        id: 'mlk_p2',
        sectionLabel: '片段 02 · 把绝望的山峦凿出希望之石',
        en: 'With this faith, we will be able to hew out of the mountain of despair a stone of hope. With this faith, we will be able to work together, to pray together, to struggle together.',
        pauseAnnotatedEn:
          'With this faith, / we will be able to hew out of the mountain of despair / a stone of hope. // With this faith, / we will be able to work together, / to pray together, / to struggle together.',
        zh: '怀着这种信念，我们将能从绝望的大山中劈出一块希望之石。怀着这种信念，我们将能一起工作、一起祈祷、一起奋斗。',
        deliveryTip:
          '后面的三个 "to ... together" 逐层抬高音调和音量，体现携手共进的坚定感。',
        detailedExplanation:
          '"mountain of despair"（绝望之山）象征看似无法撼动的巨大困境，而 "stone of hope"（希望之石）虽小却坚硬可筑未来。"will be able to" 表达了在克服困难后“终将能够做到”的笃定。',
        keyVocabulary: [
          {
            term: 'faith',
            ipa: '/feɪθ/',
            pos: 'n.',
            meaningZh: '信念；信任；信心',
            usageNote: '常用搭配 have faith in（对……有信心）。',
          },
          {
            term: 'despair',
            ipa: '/dɪˈsper/',
            pos: 'n.',
            meaningZh: '绝望',
            usageNote: '反义词是 hope（希望）。',
          },
          {
            term: 'be able to',
            ipa: '/bi ˈeɪbl tuː/',
            pos: '短语情态结构',
            meaningZh: '能够、有能力做到',
            usageNote: '与 will 连用表示未来将具备能力（英文不能说 will can）。',
          },
        ],
      },
      {
        id: 'mlk_p3',
        sectionLabel: '片段 03 · 让自由之声回响',
        en: 'And if America is to be a great nation, this must become true. So let freedom ring from the prodigious hilltops of New Hampshire.',
        pauseAnnotatedEn:
          'And if America is to be a great nation, / this must become true. // So let freedom ring / from the prodigious hilltops of New Hampshire.',
        zh: '如果美国要成为一个伟大的国家，这一切就必须成为现实。因此，让自由之声从新罕布什尔州的巍峨山巅回响吧。',
        deliveryTip:
          '把 "ring" 拖长半拍，仿佛钟声在山谷中回荡。',
        detailedExplanation:
          '"if ... is to be ..." 是一个非常地道的条件句型，意思是“如果想要达成……目标”。"let + 名词 + 动词原形" 构成充满号召力的使役祈使句。',
        keyVocabulary: [
          {
            term: 'become true / come true',
            ipa: '/bɪˈkʌm truː/',
            pos: '动词短语',
            meaningZh: '成为现实、实现',
            usageNote: '梦想实现常用 come true 或 become true。',
          },
          {
            term: 'ring',
            ipa: '/rɪŋ/',
            pos: 'v.',
            meaningZh: '鸣响、回荡',
            usageNote: '电话响、铃声响、钟声回荡都可用 ring。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. Not by A, but by B（不是靠 A，而是靠 B）',
        originalQuote: 'They will not be judged by the color of their skin but by the content of their character.',
        structureFormula: 'not + 介词短语 A + but + 介词短语 B（结构必须前后对称）',
        explanationZh:
          '在做对比论证时，not... but... 要求前后成分保持形式对称（这里两边都用了 by + 名词短语），非常清晰有力。',
        everydayTransfers: [
          {
            en: 'Success is measured not by speed, but by steady progress.',
            zh: '成功不是靠速度来衡量，而是靠稳步的积累。',
          },
          {
            en: 'I chose this course not for an easy grade, but for real speaking skills.',
            zh: '我选这门课不是为了混学分，而是为了真正练好口语。',
          },
        ],
      },
      {
        patternTitle: '2. Where 引导的定语从句（……的地方/国度）',
        originalQuote: 'Live in a nation where they will not be judged...',
        structureFormula: '地点/抽象场合名词 + where + 完整句子',
        explanationZh:
          '当你想描述“在一个……样的环境/城市/团队里”时，先说出地点名词（a city, a team, a home），再接 where + 完整描述句。',
        everydayTransfers: [
          {
            en: 'I want to work in a team where everyone respects each other.',
            zh: '我想在一个人人都互相尊重的团队里工作。',
          },
          {
            en: 'We need an app where beginners can practice without fear.',
            zh: '我们需要一个让零基础者能毫无顾虑练习的应用。',
          },
        ],
      },
      {
        patternTitle: '3. will be able to + 动词原形（将来能够）',
        originalQuote: 'With this faith, we will be able to work together.',
        structureFormula: 'will be able to + V（不可说 will can）',
        explanationZh:
          '英语里情态动词 can 没有将来时，表达“将来某天就能做某事”，必须使用 will be able to。',
        everydayTransfers: [
          {
            en: 'Soon you will be able to order food in English easily.',
            zh: '很快你就能轻松用英语点餐了。',
          },
          {
            en: 'Next month I will be able to hold a short conversation.',
            zh: '下个月我就能进行一段简短的英文对话了。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'mlk_ex1',
        type: 'choice',
        promptZh: '马丁·路德·金认为评判一个人的真正标准应当是？',
        options: ['The content of their character（品格内涵）', 'The color of their skin（肤色）', 'Their family wealth（家庭财富）'],
        answer: 'The content of their character（品格内涵）',
        explanationZh: '原文明确指出 "...not be judged by the color of their skin but by the content of their character"。',
      },
      {
        id: 'mlk_ex2',
        type: 'grammar_fill',
        promptZh: '选择正确结构表达“明年我就能用英语旅行了”：',
        contextHint: 'Next year, I ______ travel comfortably using English.',
        options: ['will be able to', 'will can', 'am able can'],
        answer: 'will be able to',
        explanationZh: 'will 不能直接与 can 连用，将来“能够”用 will be able to。',
      },
      {
        id: 'mlk_ex3',
        type: 'sentence_transfer',
        promptZh: '使用 where 定语从句补全或写出：“我想住在一个人人友善的城市。”',
        contextHint: 'I want to live in a city ______ everyone is kind.',
        answer: 'I want to live in a city where everyone is kind.',
        acceptedAnswers: ['where', 'I want to live in a city where everyone is kind'],
        explanationZh: 'city 为地点先行词且后接完整句子 everyone is kind，用关系副词 where 连接。',
      },
    ],
  },
  {
    id: 'speech_emma_heforshe',
    editionType: 'copyrighted_excerpt',
    copyrightNoticeZh: COPYRIGHT_EXCERPT_NOTICE,
    speaker: 'Emma Watson',
    speakerZh: '艾玛·沃特森',
    titleEn: 'HeForShe UN Address (精选节选)',
    titleZh: '2014 联合国《HeForShe》主题演讲（核心金句节选）',
    yearAndPlace: '2014年 · 纽约联合国总部',
    difficulty: 'A2-B1 入门进阶',
    estimatedMinutes: 8,
    coreTheme: '平等沟通、用共情代替对立、以及温柔坚定的发问技巧',
    contextBackground:
      '2014 年 9 月，作为联合国妇女署亲善大使的艾玛·沃特森在联合国总部发起 “HeForShe” 倡议。她用十分克制、真诚又富有逻辑的现代口语，邀请所有人把性别平等看作共同议题，并用极具代表性的反问句收尾，是学习现代英文演讲逻辑衔接与语气的绝佳范本。',
    rhetoricHighlights: [
      '共情式开场：先坦白自己的紧张与真实困惑，迅速拉近与听众距离',
      '经典二连反问收尾：“If not me, who? If not now, when?”（舍我其谁？此时不待，更待何时？）',
      '清晰定义概念：先消除听众误解，再给出简洁直白的定义',
    ],
    passages: [
      {
        id: 'emma_p1',
        sectionLabel: '片段 01 · 平等是每个人的自由',
        en: 'Both men and women should feel free to be sensitive. Both men and women should feel free to be strong. It is time that we all perceive gender on a spectrum not as two opposing sets of ideals.',
        pauseAnnotatedEn:
          'Both men and women / should feel free to be sensitive. // Both men and women / should feel free to be strong. // It is time that we all perceive gender / on a spectrum / not as two opposing sets of ideals.',
        zh: '无论男性还是女性，都应当可以自由地展现细腻敏感；无论男性还是女性，也都应当可以自由地展现坚强。是时候把性别视为连续的光谱，而不是互相对立的两套刻板标准。',
        deliveryTip:
          '在两个 "Both men and women" 后轻轻换气，强调形容词 "sensitive" 和 "strong" 的平行美感。',
        detailedExplanation:
          '"feel free to..." 在日常英语里非常常用，意思是“请随意、无需顾虑地去做……”。艾玛将它用来表达心理上的自由——每个人都不必被单一性格标签束缚。',
        keyVocabulary: [
          {
            term: 'feel free to',
            ipa: '/fiːl friː tuː/',
            pos: '日常礼貌句型',
            meaningZh: '感到自在去……；请随时……',
            usageNote: '职场高频：Feel free to ask me any questions.（有疑问随时问我）。',
          },
          {
            term: 'sensitive',
            ipa: '/ˈsensətɪv/',
            pos: 'adj.',
            meaningZh: '敏感细腻的；善解人意的',
            usageNote: '此处是褒义，指拥有感知他人情绪的温柔能力。',
          },
          {
            term: 'opposing',
            ipa: '/əˈpoʊzɪŋ/',
            pos: 'adj.',
            meaningZh: '互相对立的；相反的',
            usageNote: '源自动词 oppose（反对）。',
          },
        ],
      },
      {
        id: 'emma_p2',
        sectionLabel: '片段 02 · 邀请所有人共同参与',
        en: "I am inviting you to step forward, to be seen to speak up, to be the 'he' for 'she'. And to ask yourself: if not me, who? If not now, when?",
        pauseAnnotatedEn:
          "I am inviting you to step forward, / to be seen, / to speak up... // And to ask yourself: / if not me, / who? // If not now, / when?",
        zh: '我邀请你向前一步，勇敢站出来发声。并试着问自己一句：如果不是我，那会是谁？如果不是现在，那要等到什么时候？',
        deliveryTip:
          '读最后两个反问句时，"me" 和 "who"、"now" 和 "when" 之间要做清晰停顿，用略微上扬的询问语气收尾。',
        detailedExplanation:
          '最后这两句简短到只有几个单词的省略反问句（完整形式是 If it is not me, who will it be?），因为极度凝练而流传极广。口语里省略重复主谓，往往比完整长句更有力量。',
        keyVocabulary: [
          {
            term: 'step forward',
            ipa: '/step ˈfɔːrwərd/',
            pos: '动词短语',
            meaningZh: '向前迈出一步；主动站出来承担',
            usageNote: '比喻主动承担责任或发声。',
          },
          {
            term: 'speak up',
            ipa: '/spiːk ʌp/',
            pos: '动词短语',
            meaningZh: '1) 大声一点说；2) 勇敢发声表达意见',
            usageNote: '日常电话听不清时也可说 Could you speak up a bit?（请大声一点）。',
          },
        ],
      },
      {
        id: 'emma_p3',
        sectionLabel: '片段 03 · 行动胜于恐惧',
        en: "If you still hate the word, it is not the word that is important, it's the idea and the ambition behind it.",
        pauseAnnotatedEn:
          "If you still hate the word, / it is not the word that is important, // it's the idea / and the ambition behind it.",
        zh: '如果你依然不喜欢某个标签词本身，其实重要的从来不是那个词，而是它背后的理念与愿景。',
        deliveryTip:
          '注意 "it is not the word..." 是强调句，读 "not" 时略微加重语气以示澄清。',
        detailedExplanation:
          '艾玛用非常高的沟通情商化解了听众对特定词汇的抵触情绪：把注意力从“词面争议”拉回到“共同价值理念”上。这在日常跨文化辩论或沟通误解时极为有效。',
        keyVocabulary: [
          {
            term: 'ambition',
            ipa: '/æmˈbɪʃn/',
            pos: 'n.',
            meaningZh: '抱负；愿景；志向',
            usageNote: '形容词为 ambitious（有抱负的）。',
          },
          {
            term: 'behind it',
            ipa: '/bɪˈhaɪnd ɪt/',
            pos: '介词短语',
            meaningZh: '在它背后的（深层原因/初衷）',
            usageNote: '常用语境：the story behind it（背后的故事）。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. Both A and B（两者都……，搭配复数或并列概念）',
        originalQuote: 'Both men and women should feel free to be strong.',
        structureFormula: 'Both + A + and + B + 谓语动词',
        explanationZh:
          '想同时涵盖两个人群、时间或选项时，用 Both A and B 最清楚；注意其与复数谓语动词连用。',
        everydayTransfers: [
          {
            en: 'Both listening and speaking are important for beginners.',
            zh: '对初学者来说，听力和口语同样重要。',
          },
          {
            en: 'Feel free to bring both your friends and family.',
            zh: '欢迎随时带你的朋友和家人一起来。',
          },
        ],
      },
      {
        patternTitle: '2. Feel free to + 动词原形（随时/随意……）',
        originalQuote: 'Both men and women should feel free to be sensitive.',
        structureFormula: 'Feel free to + V（礼貌邀请或表达心理宽松）',
        explanationZh:
          '这是工作邮件、客服沟通和日常交友中最受用的礼貌缓冲句，让对方毫无心理压力地向你提问或行动。',
        everydayTransfers: [
          {
            en: 'Feel free to message me anytime if you need help.',
            zh: '如果你需要帮忙，随时发消息给我。',
          },
          {
            en: 'Feel free to take a short break whenever you feel tired.',
            zh: '觉得累的时候请随时休息一会儿。',
          },
        ],
      },
      {
        patternTitle: '3. If not..., ...? 极简反问句',
        originalQuote: 'If not me, who? If not now, when?',
        structureFormula: 'If not + 主语/时间, + 疑问词?',
        explanationZh:
          '在表达紧迫感与行动力时，省略主谓动词的反问短句格外干脆利落。',
        everydayTransfers: [
          {
            en: 'If not today, when will we start practicing?',
            zh: '如果今天不开始，我们什么时候才开始练？',
          },
          {
            en: 'If you have an idea, speak up!',
            zh: '如果你有想法，就大胆说出来！',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'emma_ex1',
        type: 'choice',
        promptZh: '在演讲语境中，“If not me, who? If not now, when?” 旨在唤起听众的哪种意识？',
        options: ['个人主动承担与立刻行动的责任感', '等待别人先做再跟进', '对过去感到遗憾'],
        answer: '个人主动承担与立刻行动的责任感',
        explanationZh: '这两个连续反问句将责任与时机聚焦到“我”和“现在”。',
      },
      {
        id: 'emma_ex2',
        type: 'grammar_fill',
        promptZh: '职场礼貌表达“有需要请随时给我打电话”：',
        contextHint: 'Please ______ call me anytime if you have questions.',
        options: ['feel free to', 'free feel to', 'feel freely'],
        answer: 'feel free to',
        explanationZh: '固定礼貌搭配为 feel free to + 动词原形。',
      },
      {
        id: 'emma_ex3',
        type: 'sentence_transfer',
        promptZh: '用 “Both ... and ...” 写出：“口语和阅读都很重要。”',
        contextHint: 'Both ______ and ______ are important.',
        answer: 'Both speaking and reading are important.',
        acceptedAnswers: [
          'Both speaking and reading are important',
          'Both reading and speaking are important.',
          'Both reading and speaking are important',
        ],
        explanationZh: '用 Both A and B 连接两个动名词主语，谓语用复数 are。',
      },
    ],
  },
  {
    id: 'speech_obama_yeswecan',
    editionType: 'copyrighted_excerpt',
    copyrightNoticeZh: COPYRIGHT_EXCERPT_NOTICE,
    speaker: 'Barack Obama',
    speakerZh: '巴拉克·奥巴马',
    titleEn: 'Yes We Can (精选节选)',
    titleZh: '2008 芝加哥胜选演讲《是的，我们可以》（核心金句节选）',
    yearAndPlace: '2008年 · 美国芝加哥格兰特公园',
    difficulty: 'B1 经典精读',
    estimatedMinutes: 8,
    coreTheme: '回应质疑、变革的信心、与强有力的对比从句节奏',
    contextBackground:
      '2008 年 11 月 4 日深夜，巴拉克·奥巴马在芝加哥格兰特公园面对超过二十万现场支持者发表了历史性胜选演说。他的演讲以独特的律动感和“从怀疑到回答”的递进结构闻名——先用长长一串排比列举人们曾经的疑虑，再用短促有力的四个词 “tonight is your answer” 一锤定音。',
    rhetoricHighlights: [
      '先抑后扬的积蓄结构：连续用 “If there is anyone out there who...” 铺垫悬念，再用短句回答',
      '简短有力的三词口号：“Yes, we can.” 贯穿各时代进步时刻，朗朗上口',
      '理性与温情兼具：从个人草根故事延展到国家共同愿景',
    ],
    passages: [
      {
        id: 'obama_p1',
        sectionLabel: '片段 01 · 回应所有质疑的答案',
        en: 'If there is anyone out there who still doubts that America is a place where all things are possible, who still wonders if the dream of our founders is alive in our time, tonight is your answer.',
        pauseAnnotatedEn:
          'If there is anyone out there / who still doubts / that America is a place where all things are possible, // who still wonders / if the dream of our founders is alive in our time, // tonight is your answer.',
        zh: '如果此时此地仍有人怀疑这片土地上是否一切皆有可能，仍有人怀疑先贤的梦想在我们的时代是否依然鲜活——今晚，就是给你的回答。',
        deliveryTip:
          '前半部分用稳定渐进的节奏推进两个 "who still..." 从句，到最后的 "tonight is your answer" 放慢速度、语气沉稳落下。',
        detailedExplanation:
          '这是一段教科书级别的英文长难句拆分练习：核心主干其实非常简单——"If there is anyone..., tonight is your answer." 中间只是连续挂了两个修饰 anyone 的 who 定语从句（still doubts... / still wonders...）。看懂骨架后，长句一下子就清晰了！',
        keyVocabulary: [
          {
            term: 'doubt',
            ipa: '/daʊt/',
            pos: 'v. / n.',
            meaningZh: '怀疑、不确定（注意字母 b 不发音）',
            usageNote: '常用句：I doubt it.（我对此表示怀疑）；no doubt（毫无疑问）。',
          },
          {
            term: 'possible',
            ipa: '/ˈpɑːsəbl/',
            pos: 'adj.',
            meaningZh: '可能的',
            usageNote: '反义词 impossible；常见口语 as soon as possible (ASAP)。',
          },
          {
            term: 'wonder if',
            ipa: '/ˈwʌndər ɪf/',
            pos: '动词搭配',
            meaningZh: '想知道是否……；对……感到好奇或怀疑',
            usageNote: '口语委婉询问神器：I was wondering if you could help me.',
          },
        ],
      },
      {
        id: 'obama_p2',
        sectionLabel: '片段 02 · 变革已经到来',
        en: 'It has been a long time coming, but tonight, because of what we did on this day, in this election, at this defining moment, change has come to America.',
        pauseAnnotatedEn:
          'It has been a long time coming, // but tonight, / because of what we did / on this day, / in this election, / at this defining moment, // change has come to America.',
        zh: '这一天已经等待了太久。但就在今晚，因为我们今天在这场大选、在这个决定性的时刻所做的一切，变革已经来到。',
        deliveryTip:
          '连续三个时间与场合短语（on this day / in this election / at this defining moment）读出阶梯般的推进感。',
        detailedExplanation:
          '"a long time coming" 是十分地道的英文习惯用语，用来形容“经过漫长等待终于发生的好事”。三个介词依次使用 on（具体某天）、in（某事件/场合）、at（某个时刻点），堪称英语介词精准搭配典范！',
        keyVocabulary: [
          {
            term: 'a long time coming',
            ipa: '/ə lɔːŋ taɪm ˈkʌmɪŋ/',
            pos: '习语短语',
            meaningZh: '酝酿已久；盼望了很长时间才终于到来',
            usageNote: '如：This victory was a long time coming.',
          },
          {
            term: 'defining moment',
            ipa: '/dɪˈfaɪnɪŋ ˈmoʊmənt/',
            pos: '名词词组',
            meaningZh: '决定性时刻；具有转折意义的瞬间',
            usageNote: '可用于形容人生毕业、换工作、突破自我等重要节点。',
          },
        ],
      },
      {
        id: 'obama_p3',
        sectionLabel: '片段 03 · 共同的信念口号',
        en: 'For when we have faced down impossible odds, when we have been told that we are not ready, or that we should not try, or that we cannot, generations have responded with a simple creed: Yes, we can.',
        pauseAnnotatedEn:
          'When we have faced down impossible odds, / when we have been told that we are not ready, / or that we should not try, // generations have responded / with a simple creed: // Yes, we can.',
        zh: '每当我们直面看似不可能的艰难险阻，每当有人告诉我们还没准备好、不该去尝试、或者我们做不到时，一代代人总是用一句朴素的信条作答：是的，我们可以。',
        deliveryTip:
          '前面的否定层层铺开，到了最后三个字 "Yes, we can." 用坚毅而平实的语调吐出，不必嘶吼。',
        detailedExplanation:
          '"face down" 意思是“毫不退缩地直面、顶住压力”；"impossible odds" 指胜算极小的困境。句中连续使用被动语态 "we have been told..."（别人一直对我们说……），为最后的自主反击做了极佳铺垫。',
        keyVocabulary: [
          {
            term: 'face down',
            ipa: '/feɪs daʊn/',
            pos: '动词短语',
            meaningZh: '勇敢直面并顶住（困难或对手）',
            usageNote: '日常面对恐惧：face your fears。',
          },
          {
            term: 'respond with',
            ipa: '/rɪˈspɑːnd wɪð/',
            pos: '动词搭配',
            meaningZh: '用……作出回应',
            usageNote: '如：respond with a smile（报以微笑）。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. 介词精确分工：on (天) / in (活动或大时间) / at (具体时刻)',
        originalQuote: 'on this day, in this election, at this defining moment',
        structureFormula: 'on + 具体某天 | in + 活动/月份/年份 | at + 具体时间点或瞬间',
        explanationZh:
          '很多学习者容易把时间介词全混用成 in 或 on。记住：具体到“某一天”用 on，在“某个过程/事件里”用 in，精准锁定“某个瞬间时刻”用 at。',
        everydayTransfers: [
          {
            en: 'We met on Monday, worked in this project, and succeeded at that moment.',
            zh: '我们周一碰头，在这个项目里并肩作战，并在那一刻取得成功。',
          },
          {
            en: 'See you on Friday morning at 9 o’clock!',
            zh: '周五早上九点见！',
          },
        ],
      },
      {
        patternTitle: '2. I wonder if...（委婉提出疑问或试探）',
        originalQuote: '...who still wonders if the dream is alive...',
        structureFormula: '主语 + wonder(s) + if + 陈述语序从句',
        explanationZh:
          '注意 wonder if 后面的从句要保持“正常陈述语序”（主语+动词），不要像一般疑问句那样把 is/do 提前！',
        everydayTransfers: [
          {
            en: 'I wonder if this seat is taken.',
            zh: '请问这个座位有人吗？（比直接问 Is it taken 更柔和）',
          },
          {
            en: 'I was wondering if you could speak a little slower.',
            zh: '我想问一下您能不能说慢一点？',
          },
        ],
      },
      {
        patternTitle: '3. Because of + 名词/名词性从句（因为……）',
        originalQuote: 'because of what we did on this day',
        structureFormula: 'because of + 名词 / V-ing / what 从句（注意不同于 because + 完整句子）',
        explanationZh:
          'because 后面接完整句子，而 because of 后面只能接名词短语或 what 引导的名词性短语。这是英语写作和口语中最常考也最易错的区别之一！',
        everydayTransfers: [
          {
            en: 'Because of your help, I passed the interview.',
            zh: '因为有你的帮助，我通过了面试。',
          },
          {
            en: 'I feel confident today because of what I practiced yesterday.',
            zh: '因为昨天练过的内容，我今天很有信心。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'obama_ex1',
        type: 'choice',
        promptZh: '“It has been a long time coming.” 表达的真正含义是？',
        options: [
          '经过漫长的等待，这件事终于迎来了实现',
          '来这里路上堵车花了很久',
          '还要再等很长时间才会发生',
        ],
        answer: '经过漫长的等待，这件事终于迎来了实现',
        explanationZh: 'be a long time coming 形容人们期盼、努力了许久的事终于成真。',
      },
      {
        id: 'obama_ex2',
        type: 'grammar_fill',
        promptZh: '选择正确介词：“多亏了每天的坚持，我的英语进步了。”',
        contextHint: '______ my daily practice, my English has improved.',
        options: ['Because of', 'Because', 'Although'],
        answer: 'Because of',
        explanationZh: 'my daily practice 是名词短语而非完整句子，因此前面要用 because of。',
      },
      {
        id: 'obama_ex3',
        type: 'sentence_transfer',
        promptZh: '用 “I wonder if...” 礼貌询问：“请问这个座位有人吗？”',
        contextHint: 'I wonder if ______.',
        answer: 'I wonder if this seat is taken.',
        acceptedAnswers: [
          'I wonder if this seat is taken',
          'I wonder if anyone is sitting here.',
          'I wonder if someone is sitting here.',
        ],
        explanationZh: 'remember：wonder if 后使用陈述语序（this seat is taken），不倒装。',
      },
    ],
  },
  {
    id: 'speech_malala_un',
    editionType: 'copyrighted_excerpt',
    copyrightNoticeZh: COPYRIGHT_EXCERPT_NOTICE,
    speaker: 'Malala Yousafzai',
    speakerZh: '马拉拉·优素福扎伊',
    titleEn: 'UN Youth Assembly Speech (精选节选)',
    titleZh: '2013 联合国青年大会演讲《一本书与一支笔》（核心金句节选）',
    yearAndPlace: '2013年 · 纽约联合国总部',
    difficulty: 'A2-B1 入门进阶',
    estimatedMinutes: 7,
    coreTheme: '教育的力量、和平勇气与清晰简洁的英语表达',
    contextBackground:
      '2013 年 7 月 12 日，刚满 16 岁的马拉拉在联合国青年大会发表演讲。因为并非以英语为唯一母语，她的英文措辞极其洗练、清晰、句子短小却充满道义力量，非常适合英语初学者模仿学习如何用“最简单的词”讲出“最有力量的观点”。',
    rhetoricHighlights: [
      '极简短词排比：“One child, one teacher, one book, and one pen” 全是小学基础词，却掷地有声',
      '坚定重申：“Nothing changed in my life except this: weakness, fear and hopelessness died.”',
      '理性主张：用书本和教育对抗无知，而非以暴制暴',
    ],
    passages: [
      {
        id: 'malala_p1',
        sectionLabel: '片段 01 · 拿起我们的书与笔',
        en: 'Let us pick up our books and our pens. They are our most powerful weapons. One child, one teacher, one book, and one pen can change the world.',
        pauseAnnotatedEn:
          'Let us pick up our books / and our pens. // They are our most powerful weapons. // One child, / one teacher, / one book, / and one pen / can change the world.',
        zh: '让我们拿起书本和笔吧，它们是我们最强大的武器。一个孩子、一位老师、一本书和一支笔，就足以改变世界。',
        deliveryTip:
          '四个 "One..." 之间保持均匀短停顿，逐一清晰数出，在 "can change the world" 处坚定合拢。',
        detailedExplanation:
          '这是全篇最著名的一句。所有名词都是 A1 级基础词（child, teacher, book, pen, world），没有任何生僻学术词，却成为联合国教育倡导史上被引用最多的名言之一——证明学好基础词照样能写出震动人心的英文！',
        keyVocabulary: [
          {
            term: 'pick up',
            ipa: '/pɪk ʌp/',
            pos: '动词短语',
            meaningZh: '拿起、捡起（也可指顺路接人或顺便学会技能）',
            usageNote: '例：pick up some English phrases（顺手学几句英语短语）。',
          },
          {
            term: 'powerful',
            ipa: '/ˈpaʊərfl/',
            pos: 'adj.',
            meaningZh: '强大的、有力量的',
            usageNote: '名词 power + 后缀 -ful。',
          },
          {
            term: 'weapon',
            ipa: '/ˈwepən/',
            pos: 'n.',
            meaningZh: '武器（此处比喻知识与笔的力量）',
            usageNote: '注意字母 ea 发短音 /e/，不读 /iː/。',
          },
        ],
      },
      {
        id: 'malala_p2',
        sectionLabel: '片段 02 · 恐惧已逝，力量新生',
        en: 'Weakness, fear and hopelessness died. Strength, power and courage was born. I am the same Malala. My ambitions are the same. My hopes are the same.',
        pauseAnnotatedEn:
          'Weakness, fear, and hopelessness died. // Strength, power, and courage was born. // I am the same Malala. // My ambitions are the same. // My hopes are the same.',
        zh: '软弱、恐惧与绝望消逝了；坚强、力量与勇气诞生了。我依然是那个马拉拉，我的志向没有变，我的希望没有变。',
        deliveryTip:
          '对比两组抽象名词时，第一组语气低沉果断收尾，第二组转为昂扬明亮。',
        detailedExplanation:
          '这组句型展示了一组非常实用的反义抽象名词积累：weakness（软弱）vs. strength（坚强）；fear（恐惧）vs. courage（勇气）；hopelessness（绝望）vs. hope（希望）。注意在口语演讲中她把三合一信念看作一个整体，故用了 "was born"。',
        keyVocabulary: [
          {
            term: 'strength',
            ipa: '/streŋθ/',
            pos: 'n.',
            meaningZh: '力量、优势、坚强',
            usageNote: '形容词是 strong（强壮的）。',
          },
          {
            term: 'courage',
            ipa: '/ˈkɜːrɪdʒ/',
            pos: 'n.',
            meaningZh: '勇气、胆量',
            usageNote: '动词 encourage（鼓励）就是由它加前缀 en- 构成。',
          },
          {
            term: 'the same',
            ipa: '/ðə seɪm/',
            pos: '固定表达',
            meaningZh: '同样的、一如既往的',
            usageNote: '常用句：Same here.（我也是）。',
          },
        ],
      },
      {
        id: 'malala_p3',
        sectionLabel: '片段 03 · 教育是唯一的出路',
        en: 'Education is the only solution. Education first.',
        pauseAnnotatedEn: 'Education is the only solution. // Education first.',
        zh: '教育是唯一的解决方案。教育优先。',
        deliveryTip:
          '短句收束全篇核心主张，清晰干脆。',
        detailedExplanation:
          '"solution" 指解决问题的方法（常搭配 the solution to + 问题）。在演讲结束前用极简名词短语 "Education first." 总结立场，让人记忆深刻。',
        keyVocabulary: [
          {
            term: 'solution',
            ipa: '/səˈluːʃn/',
            pos: 'n.',
            meaningZh: '解决办法、方案',
            usageNote: '注意搭配介词 to：a solution to this problem。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. Let us / Let’s + 动词原形（共同倡议）',
        originalQuote: 'Let us pick up our books and our pens.',
        structureFormula: 'Let us / Let’s + 动词原形（表示“让我们一起做某事”）',
        explanationZh:
          'Let us 比 Let’s 更正式庄重，适合演讲和倡议；日常和朋友对话则用缩略形式 Let’s，后面永远直接跟动词原形。',
        everydayTransfers: [
          {
            en: "Let's review ten words before we go to sleep.",
            zh: '睡前让我们一起复习十个单词吧。',
          },
          {
            en: 'Let us help each other improve step by step.',
            zh: '让我们一步一个脚印地互相帮助进步。',
          },
        ],
      },
      {
        patternTitle: '2. 形容词最高级：the most + 多音节形容词',
        originalQuote: 'They are our most powerful weapons.',
        structureFormula: 'the / 形容词性物主代词(our/my) + most + 多音节形容词 + 名词',
        explanationZh:
          '注意当形容词最高级前面已经有了 our / my / this 等限定词时，就不必再加定冠词 the 了！如原文直接说 our most powerful weapons（不是 our the most...）。',
        everydayTransfers: [
          {
            en: 'Confidence is my most important tool when speaking English.',
            zh: '自信是我说英语时最重要的工具。',
          },
          {
            en: 'This is the most useful phrase in our travel pack.',
            zh: '这是我们旅行包里最实用的一句短语。',
          },
        ],
      },
      {
        patternTitle: '3. The solution to + 名词（解决……的方法）',
        originalQuote: 'Education is the only solution.',
        structureFormula: 'the solution to + 名词/问题（注意介词用 to 而不是 of）',
        explanationZh:
          '中文常说“问题的解决办法”，英文习惯用 to（类似于 the key to, the answer to），不要写成 solution of。',
        everydayTransfers: [
          {
            en: 'Daily speaking practice is the best solution to shyness.',
            zh: '每天开口练习是克服害羞开口的最好办法。',
          },
          {
            en: 'We found a simple solution to the schedule problem.',
            zh: '我们找到了解决日程冲突的简单办法。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'malala_ex1',
        type: 'choice',
        promptZh: '马拉拉所说的 “our most powerful weapons”（最强大的武器）指的是什么？',
        options: ['书籍和笔（知识与教育）', '高科技军事装备', '社交媒体粉丝数'],
        answer: '书籍和笔（知识与教育）',
        explanationZh: '前一句紧接着提到 "Let us pick up our books and our pens. They are our most powerful weapons."。',
      },
      {
        id: 'malala_ex2',
        type: 'grammar_fill',
        promptZh: '选出正确搭配：“每天练习是解决遗忘的好办法。”',
        contextHint: 'Daily review is a great solution ______ forgetting.',
        options: ['to', 'of', 'at'],
        answer: 'to',
        explanationZh: 'solution / key / answer 搭配“某问题的解决/答案”时固定用介词 to。',
      },
      {
        id: 'malala_ex3',
        type: 'sentence_transfer',
        promptZh: '用 “Let’s + 动词原形” 写出：“让我们拿起书一起学习吧。”',
        contextHint: "Let's ______ our books and study together.",
        answer: "Let's pick up our books and study together.",
        acceptedAnswers: [
          "Let's pick up our books and study together",
          'Let us pick up our books and study together.',
          'pick up',
        ],
        explanationZh: 'Let’s 后接动词原形短语 pick up（拿起）。',
      },
    ],
  },
];

export const FAMOUS_SPEECHES_DATA: FamousSpeechItem[] = [
  ...PUBLIC_DOMAIN_FULL_SPEECHES,
  ...MODERN_EXCERPT_SPEECHES,
];
