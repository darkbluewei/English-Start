import { GrammarTopic } from '../types';
import { GRAMMAR_EXPANSION_TOPICS } from './grammarExpansion';
import { GRAMMAR_EXPANSION_TOPICS_2 } from './grammarExpansion2';
import { GRAMMAR_EXPANSION_TOPICS_3 } from './grammarExpansion3';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'be-verb',
    title: 'be 动词：am / is / are',
    subtitle: '英语最核心的“是”与状态连接词',
    oneLineZh: '根据主语是谁来选搭档：我用 am，你/复数用 are，单个他她它用 is。',
    formula: '主语 + am / is / are + 名词或形容词',
    blocks: [
      { label: '主语', text: 'I / She / They', role: 'subject' },
      { label: 'be动词', text: 'am / is / are', role: 'verb' },
      { label: '表语', text: 'happy / a student', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点击积木组合主语和心情，观察 be 动词如何自动匹配：',
      slots: [
        {
          label: '选择主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'You', zh: '你/你们' },
            { text: 'She', zh: '她' },
            { text: 'We', zh: '我们' },
          ],
        },
        {
          label: '选择状态',
          options: [
            { text: 'happy', zh: '开心' },
            { text: 'ready', zh: '准备好了' },
            { text: 'from China', zh: '来自中国' },
            { text: 'hungry', zh: '饿了' },
          ],
        },
      ],
      buildSentence: ([subj, state]) => {
        const be = subj === 'I' ? 'am' : subj === 'She' ? 'is' : 'are';
        const subjZhMap: Record<string, string> = { I: '我', You: '你', She: '她', We: '我们' };
        const stateZhMap: Record<string, string> = {
          happy: '很开心',
          ready: '准备好了',
          'from China': '来自中国',
          hungry: '饿了',
        };
        return {
          en: `${subj} ${be} ${state}.`,
          zh: `${subjZhMap[subj]}${stateZhMap[state]}。`,
        };
      },
    },
    examples: [
      { en: 'I am a beginner.', zh: '我是零基础初学者。' },
      { en: 'She is very kind.', zh: '她非常友善。' },
      { en: 'They are my friends.', zh: '他们是我的朋友。' },
    ],
    mistake: {
      wrong: 'I happy today. / You is nice.',
      right: 'I am happy today. / You are nice.',
      reasonZh: '中文可以说“我开心”，但英语形容词前必须加 be 动词；you 永远配 are。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确的 be 动词：',
        sentenceWithBlank: 'My sister ___ a teacher.',
        options: ['am', 'is', 'are'],
        answer: 'is',
        explanationZh: 'My sister 是单个的“她”，所以用 is。',
      },
      {
        type: 'build',
        promptZh: '把积木拼成“我们很开心”：',
        wordBank: ['are', 'happy.', 'We'],
        answer: 'We are happy.',
        explanationZh: '主语 We 配 are，再接形容词 happy。',
      },
      {
        type: 'fix',
        promptZh: '找出并选择正确改法：',
        wrongSentence: 'I is from Shanghai.',
        options: ['I am from Shanghai.', 'I are from Shanghai.', 'Me is from Shanghai.'],
        answer: 'I am from Shanghai.',
        explanationZh: '第一人称 I 只能搭配 am。',
      },
    ],
  },
  {
    id: 'a-an',
    title: '不定冠词：a / an',
    subtitle: '表示“一个”的小帽子',
    oneLineZh: '可数名词单数前面常要戴帽子：辅音音素开头用 a，元音音素 (a/e/i/o/u 读音) 开头用 an。',
    formula: 'a / an + 单数可数名词',
    blocks: [
      { label: '冠词', text: 'a / an', role: 'modifier' },
      { label: '单数名词', text: 'book / apple', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点选名词，看看它需要戴 a 还是 an 的小帽子：',
      slots: [
        {
          label: '选择前缀动词',
          options: [
            { text: 'I have', zh: '我有' },
            { text: 'I want', zh: '我想要' },
            { text: 'This is', zh: '这是' },
          ],
        },
        {
          label: '选择物品',
          options: [
            { text: 'apple', zh: '苹果' },
            { text: 'cup', zh: '杯子' },
            { text: 'egg', zh: '鸡蛋' },
            { text: 'umbrella', zh: '雨伞' },
            { text: 'pen', zh: '钢笔' },
          ],
        },
      ],
      buildSentence: ([prefix, noun]) => {
        const startsVowel = ['apple', 'egg', 'umbrella'].includes(noun);
        const article = startsVowel ? 'an' : 'a';
        const prefixZh: Record<string, string> = { 'I have': '我有', 'I want': '我想要', 'This is': '这是' };
        const nounZh: Record<string, string> = {
          apple: '一个苹果',
          cup: '一个杯子',
          egg: '一个鸡蛋',
          umbrella: '一把雨伞',
          pen: '一支钢笔',
        };
        return {
          en: `${prefix} ${article} ${noun}.`,
          zh: `${prefixZh[prefix]}${nounZh[noun]}。`,
        };
      },
    },
    examples: [
      { en: 'I want a coffee, please.', zh: '请给我一杯咖啡。' },
      { en: 'She eats an orange.', zh: '她吃了一个橙子。' },
      { en: 'He is an English teacher.', zh: '他是一名英语老师。' },
    ],
    mistake: {
      wrong: 'I have a apple.',
      right: 'I have an apple.',
      reasonZh: 'apple 以元音音素 /æ/ 开头，用 an 读起来更连贯顺口。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确的冠词：',
        sentenceWithBlank: 'Take ___ umbrella with you.',
        options: ['a', 'an'],
        answer: 'an',
        explanationZh: 'umbrella 发音 /ʌmˈbrelə/，元音开头用 an。',
      },
      {
        type: 'build',
        promptZh: '拼出“我需要一个苹果”：',
        wordBank: ['an', 'need', 'apple.', 'I'],
        answer: 'I need an apple.',
        explanationZh: '主语 I + 动词 need + 冠词 an + apple。',
      },
      {
        type: 'fix',
        promptZh: '找出并选择正确改法：',
        wrongSentence: 'She is eating a orange.',
        options: ['She is eating an orange.', 'She is eating orange.', 'She are eating an orange.'],
        answer: 'She is eating an orange.',
        explanationZh: 'orange 以元音音素 /ɔː/ 开头，前面要用 an。',
      },
    ],
  },
  {
    id: 'plural-nouns',
    title: '名词单复数',
    subtitle: '一个以上记得加 -s 或 -es',
    oneLineZh: '表示两个或更多时，大多数名词词尾加 -s，以 s/x/ch/sh 结尾加 -es。',
    formula: 'two / many + 名词 + s / es',
    blocks: [
      { label: '数量词', text: 'two / three / many', role: 'modifier' },
      { label: '复数名词', text: 'apples / boxes', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换数量，看看名词尾巴怎么变：',
      slots: [
        {
          label: '数量',
          options: [
            { text: 'one', zh: '1 个' },
            { text: 'two', zh: '2 个' },
            { text: 'three', zh: '3 个' },
          ],
        },
        {
          label: '事物',
          options: [
            { text: 'book', zh: '书' },
            { text: 'apple', zh: '苹果' },
            { text: 'box', zh: '盒子' },
            { text: 'bus', zh: '公交车' },
          ],
        },
      ],
      buildSentence: ([num, item]) => {
        const esWords = ['box', 'bus'];
        const form = num === 'one' ? item : esWords.includes(item) ? `${item}es` : `${item}s`;
        const numZh: Record<string, string> = { one: '一', two: '两', three: '三' };
        const itemZh: Record<string, string> = { book: '本书', apple: '个苹果', box: '个盒子', bus: '辆公交车' };
        return {
          en: `I see ${num} ${form}.`,
          zh: `我看见${numZh[num]}${itemZh[item]}。`,
        };
      },
    },
    examples: [
      { en: 'I have two brothers.', zh: '我有两个兄弟。' },
      { en: 'There are three boxes here.', zh: '这里有三个盒子。' },
      { en: 'I like red apples.', zh: '我喜欢红苹果。' },
    ],
    mistake: {
      wrong: 'I have two friend.',
      right: 'I have two friends.',
      reasonZh: '中文“两个朋友”词不变，英语超过 1 个时名词必须加复数 -s。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确复数形式：',
        sentenceWithBlank: 'I bought three ___ yesterday.',
        options: ['book', 'books', 'bookes'],
        answer: 'books',
        explanationZh: 'book 直接在词尾加 -s。',
      },
      {
        type: 'fix',
        promptZh: '选出正确改法：',
        wrongSentence: 'There are two bus at the stop.',
        options: ['There are two buses at the stop.', 'There is two bus at the stop.'],
        answer: 'There are two buses at the stop.',
        explanationZh: 'bus 以 s 结尾，复数要加 -es 变成 buses。',
      },
      {
        type: 'build',
        promptZh: '拼出“我有两个姐妹”：',
        wordBank: ['sisters.', 'have', 'I', 'two'],
        answer: 'I have two sisters.',
        explanationZh: 'two 后面表示两个以上，sister 要加 -s。',
      },
    ],
  },
  {
    id: 'pronouns',
    title: '人称代词',
    subtitle: '我你他她它，主格与宾格不混淆',
    oneLineZh: '动作发出者放句首用主格 (I, he, she)，放在动词/介词后用宾格 (me, him, her)。',
    formula: '主格 (I/He/She) + 动词 + 宾格 (me/him/her)',
    blocks: [
      { label: '主格', text: 'I / She / They', role: 'subject' },
      { label: '动词', text: 'help / know / like', role: 'verb' },
      { label: '宾格', text: 'me / him / them', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '选择“谁”帮助“谁”，体会主格与宾格位置：',
      slots: [
        {
          label: '主语(发出者)',
          options: [
            { text: 'I', zh: '我' },
            { text: 'He', zh: '他' },
            { text: 'She', zh: '她' },
            { text: 'They', zh: '他们' },
          ],
        },
        {
          label: '宾语(接收者)',
          options: [
            { text: 'me', zh: '我' },
            { text: 'you', zh: '你' },
            { text: 'him', zh: '他' },
            { text: 'her', zh: '她' },
          ],
        },
      ],
      buildSentence: ([s, o]) => {
        const verb = s === 'He' || s === 'She' ? 'helps' : 'help';
        const sZh: Record<string, string> = { I: '我', He: '他', She: '她', They: '他们' };
        const oZh: Record<string, string> = { me: '我', you: '你', him: '他', her: '她' };
        return {
          en: `${s} ${verb} ${o}.`,
          zh: `${sZh[s]}帮助${oZh[o]}。`,
        };
      },
    },
    examples: [
      { en: 'Can you help me?', zh: '你能帮我吗？' },
      { en: 'He knows her very well.', zh: '他很了解她。' },
      { en: 'We often call them.', zh: '我们经常给他们打电话。' },
    ],
    mistake: {
      wrong: 'Please call I tomorrow.',
      right: 'Please call me tomorrow.',
      reasonZh: 'call 是动词，动词后面必须用宾格 me，不能用 I。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确的代词：',
        sentenceWithBlank: 'My friend likes ___ very much.',
        options: ['she', 'her'],
        answer: 'her',
        explanationZh: '放在动词 likes 后面作宾语，要用宾格 her。',
      },
      {
        type: 'build',
        promptZh: '拼出“他经常帮我”：',
        wordBank: ['helps', 'often', 'He', 'me.'],
        answer: 'He often helps me.',
        explanationZh: '主格 He 在句首，宾格 me 在动词 helps 后。',
      },
      {
        type: 'fix',
        promptZh: '找出并改正错误句子：',
        wrongSentence: 'Please send the email to he.',
        options: ['Please send the email to him.', 'Please send the email to his.', 'Please send the email to she.'],
        answer: 'Please send the email to him.',
        explanationZh: '介词 to 后面要接宾格 him，不能用主格 he。',
      },
    ],
  },
  {
    id: 'demonstratives',
    title: '指示代词：this / that / these / those',
    subtitle: '手指一指，远近单复全说清',
    oneLineZh: '近处用 this(单) / these(复)，远处用 that(单) / those(复)。',
    formula: 'This/That is + 单数 | These/Those are + 复数',
    blocks: [
      { label: '指示词', text: 'This / These', role: 'subject' },
      { label: 'be动词', text: 'is / are', role: 'verb' },
      { label: '物品', text: 'my bag / apples', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '选择距离与数量，生成指代句子：',
      slots: [
        {
          label: '距离与单复',
          options: [
            { text: 'This', zh: '这(近·单个)' },
            { text: 'That', zh: '那(远·单个)' },
            { text: 'These', zh: '这些(近·多个)' },
            { text: 'Those', zh: '那些(远·多个)' },
          ],
        },
        {
          label: '名词',
          options: [
            { text: 'apple', zh: '苹果' },
            { text: 'cup', zh: '杯子' },
            { text: 'shoe', zh: '鞋子' },
          ],
        },
      ],
      buildSentence: ([dem, noun]) => {
        const isPlural = dem === 'These' || dem === 'Those';
        const be = isPlural ? 'are' : 'is';
        const item = isPlural ? `${noun}s` : noun;
        const demZh: Record<string, string> = { This: '这个', That: '那个', These: '这些', Those: '那些' };
        const nounZh: Record<string, string> = { apple: '苹果', cup: '杯子', shoe: '鞋子' };
        return {
          en: `${dem} ${be} good ${item}.`,
          zh: `${demZh[dem]}${nounZh[noun]}很不错。`,
        };
      },
    },
    examples: [
      { en: 'This is my phone.', zh: '这是我的手机。' },
      { en: 'How much are those shoes?', zh: '那些鞋子多少钱？' },
      { en: 'Look at that tall building!', zh: '看那边那栋高楼！' },
    ],
    mistake: {
      wrong: 'These apple is sweet.',
      right: 'These apples are sweet.',
      reasonZh: 'these 是复数“这些”，名词和 be 动词都要跟着变成复数。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '指着远处的两只猫，应该说：',
        sentenceWithBlank: '___ are cute cats.',
        options: ['This', 'That', 'These', 'Those'],
        answer: 'Those',
        explanationZh: '远处 + 复数 cats，使用 Those。',
      },
      {
        type: 'build',
        promptZh: '指着手里拿着的苹果拼出“这些苹果很甜”：',
        wordBank: ['sweet.', 'apples', 'These', 'are'],
        answer: 'These apples are sweet.',
        explanationZh: '近处复数用 These，搭配复数名词 apples 和 are。',
      },
      {
        type: 'fix',
        promptZh: '选出正确改法：',
        wrongSentence: 'How much is these shoes?',
        options: ['How much are these shoes?', 'How much is this shoes?', 'How much are that shoes?'],
        answer: 'How much are these shoes?',
        explanationZh: 'shoes 是复数，前面用 these 时动词也要用 are。',
      },
    ],
  },
  {
    id: 'present-simple',
    title: '一般现在时',
    subtitle: '表达日常习惯、喜好和事实',
    oneLineZh: '说每天的习惯或客观事实；注意主语是 he/she/it 时，动词末尾要加 -s！',
    formula: '主语 + 动词原形（第三人称单数加 -s）',
    blocks: [
      { label: '主语', text: 'I / She', role: 'subject' },
      { label: '习惯动词', text: 'drink / drinks', role: 'verb' },
      { label: '内容与时间', text: 'tea every day', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换主语，看看动词尾部的变化：',
      slots: [
        {
          label: '主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'We', zh: '我们' },
            { text: 'He', zh: '他' },
            { text: 'She', zh: '她' },
          ],
        },
        {
          label: '日常动作',
          options: [
            { text: 'work here', zh: '在这里工作' },
            { text: 'drink coffee', zh: '喝咖啡' },
            { text: 'study English', zh: '学英语' },
          ],
        },
      ],
      buildSentence: ([s, act]) => {
        const third = s === 'He' || s === 'She';
        const [v, ...rest] = act.split(' ');
        const verbForm = third ? (v === 'study' ? 'studies' : `${v}s`) : v;
        const sZh: Record<string, string> = { I: '我', We: '我们', He: '他', She: '她' };
        const aZh: Record<string, string> = {
          'work here': '在这里工作',
          'drink coffee': '喝咖啡',
          'study English': '学英语',
        };
        return {
          en: `${s} ${verbForm} ${rest.join(' ')} every day.`,
          zh: `${sZh[s]}每天都${aZh[act]}。`,
        };
      },
    },
    examples: [
      { en: 'I walk to work every morning.', zh: '我每天早上走路去上班。' },
      { en: 'She speaks English well.', zh: '她英语说得很好。' },
      { en: 'The shop opens at nine.', zh: '商店九点开门。' },
    ],
    mistake: {
      wrong: 'He like music.',
      right: 'He likes music.',
      reasonZh: 'he/she/it 作主语的一般现在时，动词一定要加 -s。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出正确动词形式：',
        sentenceWithBlank: 'Tom ___ coffee every morning.',
        options: ['drink', 'drinks', 'drinking'],
        answer: 'drinks',
        explanationZh: 'Tom 是第三人称单数“他”，习惯动作加 -s。',
      },
      {
        type: 'build',
        promptZh: '拼出“我每天学英语”：',
        wordBank: ['English', 'every', 'study', 'day.', 'I'],
        answer: 'I study English every day.',
        explanationZh: '主语 I + 动词 study + 宾语 English + 时间 every day。',
      },
      {
        type: 'fix',
        promptZh: '找出第三人称单数的正确改法：',
        wrongSentence: 'She live in Beijing.',
        options: ['She lives in Beijing.', 'She living in Beijing.', 'Her lives in Beijing.'],
        answer: 'She lives in Beijing.',
        explanationZh: '一般现在时中，主语 She 是单数第三人称，live 要加 -s。',
      },
    ],
  },
  {
    id: 'present-continuous',
    title: '现在进行时',
    subtitle: '表达“此刻正在做某事”',
    oneLineZh: '描述此时此刻正在发生的动作，结构就是 be 动词 + 动词-ing！',
    formula: '主语 + am/is/are + 动词-ing',
    blocks: [
      { label: '主语', text: 'I / He', role: 'subject' },
      { label: 'be动词', text: 'am / is', role: 'verb' },
      { label: '正在做', text: 'eating / waiting', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '组合谁正在做什么：',
      slots: [
        {
          label: '主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'She', zh: '她' },
            { text: 'They', zh: '他们' },
          ],
        },
        {
          label: '正在进行',
          options: [
            { text: 'learning English', zh: '学英语' },
            { text: 'waiting for the bus', zh: '等公交车' },
            { text: 'eating lunch', zh: '吃午饭' },
          ],
        },
      ],
      buildSentence: ([s, act]) => {
        const be = s === 'I' ? 'am' : s === 'She' ? 'is' : 'are';
        const sZh: Record<string, string> = { I: '我', She: '她', They: '他们' };
        const aZh: Record<string, string> = {
          'learning English': '在学英语',
          'waiting for the bus': '在等公交车',
          'eating lunch': '在吃午饭',
        };
        return {
          en: `${s} ${be} ${act} now.`,
          zh: `${sZh[s]}现在正${aZh[act]}。`,
        };
      },
    },
    examples: [
      { en: 'I am listening to you.', zh: '我正在听你说话。' },
      { en: 'He is working right now.', zh: '他现在正在工作。' },
      { en: 'We are having dinner.', zh: '我们正在吃晚饭。' },
    ],
    mistake: {
      wrong: 'I learning English now.',
      right: 'I am learning English now.',
      reasonZh: '千万别漏掉动词-ing 前面的 be 动词 (am/is/are)！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确表达：',
        sentenceWithBlank: 'Look! She ___ a book.',
        options: ['reading', 'is reading', 'reads'],
        answer: 'is reading',
        explanationZh: 'Look! 提示此刻正在发生，用 is reading。',
      },
      {
        type: 'build',
        promptZh: '拼出“我正在等公交车”：',
        wordBank: ['for', 'am', 'waiting', 'the', 'bus.', 'I'],
        answer: 'I am waiting for the bus.',
        acceptedAnswers: ["I'm waiting for the bus."],
        explanationZh: 'I + am + waiting for + 交通工具，表示此时此刻正在等车。',
      },
      {
        type: 'fix',
        promptZh: '找出漏掉 be 动词的错误并改正：',
        wrongSentence: 'They eating lunch now.',
        options: ['They are eating lunch now.', 'They is eating lunch now.', 'They eat lunching now.'],
        answer: 'They are eating lunch now.',
        explanationZh: '现在进行时必须有 be 动词，主语 They 配 are。',
      },
    ],
  },
  {
    id: 'modal-can',
    title: '情态动词：can（能 / 可以）',
    subtitle: '礼貌请求、表达能力的最万能动词',
    oneLineZh: 'can 超级友好！不管主语是谁都不变形，后面永远接动词原形！',
    formula: '主语 + can + 动词原形 | Can you + 动词原形?',
    blocks: [
      { label: '主语', text: 'I / You / He', role: 'subject' },
      { label: '情态词', text: 'can', role: 'verb' },
      { label: '原形动词', text: 'help / speak', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '搭配主语和能力，体验 can 的零变形特性：',
      slots: [
        {
          label: '主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'She', zh: '她' },
            { text: 'We', zh: '我们' },
          ],
        },
        {
          label: '能力动作',
          options: [
            { text: 'speak a little English', zh: '说一点英语' },
            { text: 'swim', zh: '游泳' },
            { text: 'help you', zh: '帮助你' },
          ],
        },
      ],
      buildSentence: ([s, act]) => {
        const sZh: Record<string, string> = { I: '我', She: '她', We: '我们' };
        const aZh: Record<string, string> = {
          'speak a little English': '说一点英语',
          swim: '游泳',
          'help you': '帮助你',
        };
        return {
          en: `${s} can ${act}.`,
          zh: `${sZh[s]}可以${aZh[act]}。`,
        };
      },
    },
    examples: [
      { en: 'Can you help me?', zh: '你能帮帮我吗？' },
      { en: 'I can speak Chinese and a little English.', zh: '我会说中文和一点英语。' },
      { en: 'You can sit here.', zh: '你可以坐在这里。' },
    ],
    mistake: {
      wrong: 'She cans swim. / Can you to help me?',
      right: 'She can swim. / Can you help me?',
      reasonZh: 'can 后不加 s 也不加 to，直接接动词原形。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确句型：',
        sentenceWithBlank: 'Can you ___ slowly, please?',
        options: ['speak', 'speaks', 'to speak'],
        answer: 'speak',
        explanationZh: 'Can 后面永远接动词原形 speak。',
      },
      {
        type: 'build',
        promptZh: '拼出“我可以刷卡付款吗？”：',
        wordBank: ['by', 'pay', 'card?', 'I', 'Can'],
        answer: 'Can I pay by card?',
        explanationZh: '提问时将 Can 放句首，后面主语 I 加动词原形 pay。',
      },
      {
        type: 'fix',
        promptZh: '改正情态动词搭配错误：',
        wrongSentence: 'He cans speak English.',
        options: ['He can speak English.', 'He can speaks English.', 'He can to speak English.'],
        answer: 'He can speak English.',
        explanationZh: 'can 永远不加 -s，后面的动词也保持原形 speak。',
      },
    ],
  },
  {
    id: 'like-want-need',
    title: '高频动词：like / love / want / need',
    subtitle: '表达喜好、愿望与需求',
    oneLineZh: '表达想做某事，用 want to / need to / like to + 动词原形；接物品直接放名词。',
    formula: '主语 + like/want/need + 名词 (或 to + 动词)',
    blocks: [
      { label: '主语', text: 'I', role: 'subject' },
      { label: '核心动词', text: 'like / want / need', role: 'verb' },
      { label: '事物或动作', text: 'tea / to rest', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '选择想表达的态度和目标：',
      slots: [
        {
          label: '表达',
          options: [
            { text: 'like', zh: '喜欢' },
            { text: 'love', zh: '非常喜欢' },
            { text: 'want', zh: '想要' },
            { text: 'need', zh: '需要' },
          ],
        },
        {
          label: '搭配',
          options: [
            { text: 'water', zh: '水' },
            { text: 'to practice speaking', zh: '练习口语' },
            { text: 'some help', zh: '一些帮助' },
          ],
        },
      ],
      buildSentence: ([v, obj]) => {
        const vZh: Record<string, string> = { like: '喜欢', love: '热爱', want: '想要', need: '需要' };
        const oZh: Record<string, string> = {
          water: '喝水',
          'to practice speaking': '练习口语',
          'some help': '一些帮助',
        };
        return {
          en: `I ${v} ${obj}.`,
          zh: `我${vZh[v]}${oZh[obj]}。`,
        };
      },
    },
    examples: [
      { en: 'I want to buy this shirt.', zh: '我想买这件衬衫。' },
      { en: 'We need some water.', zh: '我们需要一些水。' },
      { en: 'I love traveling!', zh: '我非常喜欢旅行！' },
    ],
    mistake: {
      wrong: 'I want drink water.',
      right: 'I want to drink water.',
      reasonZh: 'want 和动词之间必须加连接小桥 to！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确句子：',
        sentenceWithBlank: 'I need ___ a break now.',
        options: ['take', 'to take', 'taking'],
        answer: 'to take',
        explanationZh: 'need 接动作时用 need to + 动词原形。',
      },
      {
        type: 'build',
        promptZh: '拼出“我想买这件衬衫”：',
        wordBank: ['buy', 'want', 'this', 'to', 'shirt.', 'I'],
        answer: 'I want to buy this shirt.',
        explanationZh: '表达“想做某事”要用 want to + 动词原形。',
      },
      {
        type: 'fix',
        promptZh: '补全中间的连接词 to：',
        wrongSentence: 'Do you want drink tea?',
        options: ['Do you want to drink tea?', 'Do you want drinking tea?', 'Do you to want drink tea?'],
        answer: 'Do you want to drink tea?',
        explanationZh: 'want 和动词 drink 之间必须加 to。',
      },
    ],
  },
  {
    id: 'questions',
    title: '疑问句（提问魔法）',
    subtitle: '一秒把陈述句变成提问句',
    oneLineZh: '有 be 动词或 can 时直接把它移到主语前面；普通实义动词前面请出 Do / Does！',
    formula: '(疑问词) + Are/Is/Do/Can + 主语 + ...?',
    blocks: [
      { label: '提问词', text: 'Where / What / Do / Are', role: 'modifier' },
      { label: '主语', text: 'you / it', role: 'subject' },
      { label: '其余部分', text: 'live? / ready?', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点选你想问的问题模块：',
      slots: [
        {
          label: '疑问句开头',
          options: [
            { text: 'Where is', zh: '……在哪里？' },
            { text: 'Do you', zh: '你……吗？' },
            { text: 'Can I', zh: '我可以……吗？' },
          ],
        },
        {
          label: '内容',
          options: [
            { text: 'the subway station', zh: '地铁站' },
            { text: 'like Chinese food', zh: '喜欢中餐' },
            { text: 'pay by card', zh: '刷卡付款' },
          ],
        },
      ],
      buildSentence: ([start, content]) => {
        if (start === 'Where is' && content === 'the subway station') {
          return { en: 'Where is the subway station?', zh: '地铁站在哪里？' };
        }
        if (start === 'Do you' && content === 'like Chinese food') {
          return { en: 'Do you like Chinese food?', zh: '你喜欢中餐吗？' };
        }
        if (start === 'Can I' && content === 'pay by card') {
          return { en: 'Can I pay by card?', zh: '我可以刷卡付款吗？' };
        }
        // Sensible fallback mapping for any mix
        if (start === 'Where is') return { en: 'Where is the bathroom?', zh: '洗手间在哪里？' };
        if (start === 'Do you') return { en: 'Do you speak English?', zh: '你会说英语吗？' };
        return { en: 'Can I sit here?', zh: '我可以坐这里吗？' };
      },
    },
    examples: [
      { en: 'Are you hungry?', zh: '你饿了吗？' },
      { en: 'Do you live near here?', zh: '你住在附近吗？' },
      { en: 'What is your phone number?', zh: '你的电话号码是多少？' },
    ],
    mistake: {
      wrong: 'You are ready? / Where the bank is?',
      right: 'Are you ready? / Where is the bank?',
      reasonZh: '正式疑问句要把 be 动词放到主语前面！',
    },
    exercises: [
      {
        type: 'build',
        promptZh: '把单词拼成“你住在这里吗？”：',
        wordBank: ['live', 'Do', 'here?', 'you'],
        answer: 'Do you live here?',
        explanationZh: '实义动词 live 变疑问句，在句首加助动词 Do。',
      },
      {
        type: 'choice',
        promptZh: '问别人“地铁站在哪里”，选出正确开头：',
        sentenceWithBlank: '___ the subway station?',
        options: ['Where is', 'Where are', 'What is'],
        answer: 'Where is',
        explanationZh: '询问单个地点在哪里，用 Where is + 地点？。',
      },
      {
        type: 'fix',
        promptZh: '调整语序，选出正确的疑问句：',
        wrongSentence: 'Where the restroom is?',
        options: ['Where is the restroom?', 'Where does the restroom is?', 'Is where the restroom?'],
        answer: 'Where is the restroom?',
        explanationZh: '疑问词 Where 后面要把 be 动词 is 提前到主语前面。',
      },
    ],
  },
  {
    id: 'negatives',
    title: '否定句（说“不”）',
    subtitle: '加 not / don’t / doesn’t 礼貌拒绝与澄清',
    oneLineZh: '在 am/is/are/can 后面加 not；在普通动词前面加 don’t（单数他她它用 doesn’t）。',
    formula: '主语 + am/is/are not | 主语 + don’t/doesn’t + 动词原形',
    blocks: [
      { label: '主语', text: 'I / She', role: 'subject' },
      { label: '否定词', text: 'am not / don’t', role: 'modifier' },
      { label: '动作或状态', text: 'understand / tired', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '组合常见否定表达：',
      slots: [
        {
          label: '主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'He', zh: '他' },
            { text: 'We', zh: '我们' },
          ],
        },
        {
          label: '内容',
          options: [
            { text: 'understand', zh: '明白' },
            { text: 'know', zh: '知道' },
            { text: 'like spicy food', zh: '喜欢辣的食物' },
          ],
        },
      ],
      buildSentence: ([s, act]) => {
        const neg = s === 'He' ? "doesn't" : "don't";
        const sZh: Record<string, string> = { I: '我', He: '他', We: '我们' };
        const aZh: Record<string, string> = {
          understand: '不明白',
          know: '不知道',
          'like spicy food': '喜欢吃辣',
        };
        return {
          en: `${s} ${neg} ${act}.`,
          zh: `${sZh[s]}不${aZh[act]}。`,
        };
      },
    },
    examples: [
      { en: "I don't understand.", zh: '我没听懂。' },
      { en: "I'm not sure.", zh: '我不太确定。' },
      { en: "She doesn't drink coffee.", zh: '她不喝咖啡。' },
    ],
    mistake: {
      wrong: 'I no know. / She don’t like it.',
      right: "I don't know. / She doesn't like it.",
      reasonZh: '动词前表示“不”要用 don’t / doesn’t，不能直接写 no！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确否定形式：',
        sentenceWithBlank: 'Sorry, I ___ understand.',
        options: ['no', "don't", 'am not'],
        answer: "don't",
        acceptedAnswers: ['do not'],
        explanationZh: 'understand 是实义动词，主语为 I 时用 don’t（完整形式 do not）。',
      },
      {
        type: 'build',
        promptZh: '拼出“我不太确定”：',
        wordBank: ['not', 'am', 'sure.', 'I'],
        answer: 'I am not sure.',
        acceptedAnswers: ["I'm not sure."],
        explanationZh: '形容词 sure 前面的否定在 be 动词 am 后直接加 not。',
      },
      {
        type: 'fix',
        promptZh: '改正第三人称单数的否定错误：',
        wrongSentence: "He don't drink coffee.",
        options: ["He doesn't drink coffee.", "He don't drinks coffee.", "He not drink coffee."],
        answer: "He doesn't drink coffee.",
        acceptedAnswers: ['He does not drink coffee.'],
        explanationZh: '主语 He 是单数第三人称，普通动词否定要用 doesn’t。',
      },
    ],
  },
  {
    id: 'prepositions',
    title: '常用空间介词：in / on / at / under / behind',
    subtitle: '用画面记住物品在哪里',
    oneLineZh: 'in 在里面，on 在表面，at 在具体地点，under 在下面，behind 在后面。',
    formula: '物品 + is/are + 介词 + the 地点',
    blocks: [
      { label: '物品', text: 'The cat / The key', role: 'subject' },
      { label: 'be动词', text: 'is', role: 'verb' },
      { label: '位置介词', text: 'in / on / under', role: 'prep' },
      { label: '参照物', text: 'the box / the table', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点选小猫的位置，观察介词对应的画面意思：',
      slots: [
        {
          label: '介词位置',
          options: [
            { text: 'in', zh: '📦 在……里面' },
            { text: 'on', zh: '🛋️ 在……上面' },
            { text: 'under', zh: '⬇️ 在……下面' },
            { text: 'behind', zh: '🙈 在……后面' },
          ],
        },
        {
          label: '物体',
          options: [
            { text: 'the box', zh: '盒子' },
            { text: 'the table', zh: '桌子' },
            { text: 'the chair', zh: '椅子' },
          ],
        },
      ],
      buildSentence: ([prep, obj]) => {
        const prepZh: Record<string, string> = {
          in: '里面',
          on: '上面',
          under: '下面',
          behind: '后面',
        };
        const objZh: Record<string, string> = {
          'the box': '盒子',
          'the table': '桌子',
          'the chair': '椅子',
        };
        return {
          en: `The cat is ${prep} ${obj}.`,
          zh: `小猫在${objZh[obj]}${prepZh[prep]}。`,
        };
      },
    },
    examples: [
      { en: 'My phone is on the table.', zh: '我的手机在桌子上。' },
      { en: 'The keys are in my bag.', zh: '钥匙在我的包里。' },
      { en: 'Meet me at the cafe.', zh: '在咖啡店和我见面。' },
    ],
    mistake: {
      wrong: 'I am in home.',
      right: 'I am at home.',
      reasonZh: '表示“在家”固定使用 at home。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '苹果放在箱子里面，应该用：',
        sentenceWithBlank: 'The apple is ___ the box.',
        options: ['in', 'on', 'under'],
        answer: 'in',
        explanationZh: '在容器内部使用 in。',
      },
      {
        type: 'build',
        promptZh: '拼出“我的手机在桌子上”：',
        wordBank: ['on', 'My', 'the', 'is', 'table.', 'phone'],
        answer: 'My phone is on the table.',
        explanationZh: '在物体表面上方接触时用介词 on。',
      },
      {
        type: 'fix',
        promptZh: '改正“我在家”的固定搭配错误：',
        wrongSentence: 'I am in home right now.',
        options: ['I am at home right now.', 'I am on home right now.', 'I am under home right now.'],
        answer: 'I am at home right now.',
        explanationZh: '表示“在家”的英文固定介词搭配是 at home。',
      },
    ],
  },
  ...GRAMMAR_EXPANSION_TOPICS,
  ...GRAMMAR_EXPANSION_TOPICS_2,
  ...GRAMMAR_EXPANSION_TOPICS_3,
];
