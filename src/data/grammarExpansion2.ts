import { GrammarTopic } from '../types';

export const GRAMMAR_EXPANSION_TOPICS_2: GrammarTopic[] = [
  {
    id: 'countable-uncountable',
    title: '可数与不可数：much / many / some / any',
    subtitle: '轻松分清 water、advice、luggage 与 apples',
    oneLineZh: '可数复数用 many / a few；不可数名词（water、advice、time、money）永远不加 -s，用 much / a little。',
    formula: 'many + 可数复数  |  much + 不可数名词',
    blocks: [
      { label: '数量词', text: 'many / much / some', role: 'modifier' },
      { label: '名词', text: 'apples / water / advice', role: 'subject' },
    ],
    interactiveDemo: {
      promptZh: '选择数量词与名词搭配，查看正确表达：',
      slots: [
        {
          label: '选择搭配',
          options: [
            { text: 'How many', zh: '多少（可数）' },
            { text: 'How much', zh: '多少（不可数/价格）' },
          ],
        },
        {
          label: '选择名词',
          options: [
            { text: 'tickets', zh: '票（可数复数）' },
            { text: 'luggage', zh: '行李（不可数）' },
            { text: 'stops', zh: '站（可数复数）' },
            { text: 'time', zh: '时间（不可数）' },
          ],
        },
      ],
      buildSentence: ([q, noun]) => {
        const isCountable = noun === 'tickets' || noun === 'stops';
        const fixedQ = isCountable ? 'How many' : 'How much';
        const nZh: Record<string, string> = { tickets: '张票', luggage: '行李', stops: '站', time: '时间' };
        return {
          en: `${fixedQ} ${noun} do we need?`,
          zh: `我们需要多少${nZh[noun]}？（${q !== fixedQ ? `已自动纠正为 ${fixedQ}` : '搭配正确'}）`,
        };
      },
    },
    examples: [
      { en: 'How much luggage do you have?', zh: '你有多少行李？' },
      { en: 'She gave me some helpful advice.', zh: '她给了我一些很有帮助的建议。' },
      { en: 'Do you have any questions?', zh: '你还有什么问题吗？' },
    ],
    mistake: {
      wrong: 'He gave me many good advices.',
      right: 'He gave me a lot of good advice.',
      reasonZh: 'advice、information、luggage、feedback 都是不可数名词，不能加 -s，也不能配 many。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确表达“你有多少时间？”：',
        sentenceWithBlank: 'How ___ time do we have left?',
        options: ['many', 'much', 'a few'],
        answer: 'much',
        explanationZh: 'time 表示“时间”时不可数，用 How much。',
      },
      {
        type: 'build',
        promptZh: '拼出“你有什么问题吗？”：',
        wordBank: ['Do', 'any', 'you', 'questions?', 'have'],
        answer: 'Do you have any questions?',
        explanationZh: '疑问句中通常用 any 代替 some。',
      },
      {
        type: 'fix',
        promptZh: '改正中式表达“我有两个行李”：',
        wrongSentence: 'I have two luggages.',
        options: ['I have two pieces of luggage.', 'I have two luggage.', 'I have many luggages.'],
        answer: 'I have two pieces of luggage.',
        explanationZh: 'luggage 不可数，计数要说 two pieces of luggage 或 two bags。',
      },
    ],
  },
  {
    id: 'prepositions-time',
    title: '时间介词：in / on / at',
    subtitle: '口诀记牢年、月、星期与几点钟',
    oneLineZh: '大时间（年/月/季节/早中晚）用 in；具体某一天/星期用 on；精准时刻点（7:30 / noon）用 at。',
    formula: 'in 年月季  |  on 星期日期  |  at 几点钟',
    blocks: [
      { label: '时间介词', text: 'in / on / at', role: 'prep' },
      { label: '时间', text: 'May / Monday / 9 AM', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点击事件与时间，看介词如何自动切换：',
      slots: [
        {
          label: '选择事件',
          options: [
            { text: 'The class starts', zh: '课程开始' },
            { text: 'We will meet', zh: '我们会见面' },
          ],
        },
        {
          label: '选择时间',
          options: [
            { text: '9:00 AM', zh: '具体时刻 → at' },
            { text: 'Friday', zh: '星期几 → on' },
            { text: 'October', zh: '月份 → in' },
            { text: 'the morning', zh: '早上 → in' },
          ],
        },
      ],
      buildSentence: ([evt, t]) => {
        const prep = t === '9:00 AM' ? 'at' : t === 'Friday' ? 'on' : 'in';
        const evtZh = evt === 'The class starts' ? '课程在' : '我们在';
        const endZh = evt === 'The class starts' ? '开始。' : '见面。';
        const tZh: Record<string, string> = { '9:00 AM': '九点', Friday: '周五', October: '十月', 'the morning': '早上' };
        return { en: `${evt} ${prep} ${t}.`, zh: `${evtZh}${tZh[t]}${endZh}` };
      },
    },
    examples: [
      { en: 'My birthday is in August.', zh: '我的生日在八月。' },
      { en: 'Let us meet on Saturday afternoon.', zh: '我们周六下午见吧。' },
      { en: 'The train leaves at 6:30 PM.', zh: '列车晚上六点半出发。' },
    ],
    mistake: {
      wrong: 'See you in Monday at the morning.',
      right: 'See you on Monday in the morning.',
      reasonZh: '具体星期几永远用 on；“在早上”固定用 in the morning。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确介词“我们周五见”：',
        sentenceWithBlank: 'Let us have lunch ___ Friday.',
        options: ['in', 'on', 'at'],
        answer: 'on',
        explanationZh: '具体某一天或星期几前面用 on。',
      },
      {
        type: 'build',
        promptZh: '拼出“飞机晚上八点起飞”：',
        wordBank: ['at', 'leaves', '8 PM.', 'plane', 'The'],
        answer: 'The plane leaves at 8 PM.',
        explanationZh: '精准时刻点前面用 at。',
      },
      {
        type: 'fix',
        promptZh: '改正“我冬天喜欢喝热茶”：',
        wrongSentence: 'I like hot tea at winter.',
        options: ['I like hot tea in winter.', 'I like hot tea on winter.', 'I like hot tea to winter.'],
        answer: 'I like hot tea in winter.',
        explanationZh: '季节属于较长时间段，介词用 in。',
      },
    ],
  },
  {
    id: 'past-continuous',
    title: '过去进行时：was / were + doing',
    subtitle: '描述“昨天那时我正在做某事”的背景画面',
    oneLineZh: '讲故事或解释为什么没接电话时超好用：主语 + was / were + 动词-ing。',
    formula: '主语 + was / were + 动词-ing (+ when ...)',
    blocks: [
      { label: '主语', text: 'I / They', role: 'subject' },
      { label: '过去进行', text: 'was / were + doing', role: 'verb' },
      { label: '时间背景', text: 'at 8 PM / when you called', role: 'prep' },
    ],
    interactiveDemo: {
      promptZh: '组合人物与正在做的动作，描述过去的瞬间：',
      slots: [
        {
          label: '选择主语',
          options: [
            { text: 'I', zh: '我 → was' },
            { text: 'She', zh: '她 → was' },
            { text: 'We', zh: '我们 → were' },
          ],
        },
        {
          label: '选择动作',
          options: [
            { text: 'cooking dinner', zh: '在做晚饭' },
            { text: 'taking a shower', zh: '在洗澡' },
            { text: 'driving home', zh: '在开车回家' },
          ],
        },
      ],
      buildSentence: ([s, a]) => {
        const be = s === 'We' ? 'were' : 'was';
        const sZh: Record<string, string> = { I: '我', She: '她', We: '我们' };
        const aZh: Record<string, string> = { 'cooking dinner': '在做晚饭', 'taking a shower': '在洗澡', 'driving home': '在开车回家' };
        return { en: `${s} ${be} ${a} when you called.`, zh: `你打电话时，${sZh[s]}正${aZh[a]}。` };
      },
    },
    examples: [
      { en: 'Sorry I missed your call—I was driving.', zh: '抱歉没接到电话——我当时在开车。' },
      { en: 'It was raining when we left the hotel.', zh: '我们离开酒店时天正在下雨。' },
      { en: 'They were watching a movie at nine.', zh: '他们九点钟时正在看电影。' },
    ],
    mistake: {
      wrong: 'When you called, I cooked dinner.',
      right: 'When you called, I was cooking dinner.',
      reasonZh: '强调电话响起的那一刻“正在持续进行”的动作，需要用 was cooking。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确形式“昨晚八点我们在吃晚餐”：',
        sentenceWithBlank: 'We ___ having dinner at 8 PM last night.',
        options: ['was', 'were', 'are'],
        answer: 'were',
        explanationZh: '主语 we 是复数，过去进行时用 were + doing。',
      },
      {
        type: 'build',
        promptZh: '拼出“她当时正在读书”：',
        wordBank: ['reading', 'She', 'book.', 'a', 'was'],
        answer: 'She was reading a book.',
        explanationZh: '单数第三人称主语 she 搭配 was reading。',
      },
      {
        type: 'fix',
        promptZh: '改正“昨天出门时正在下雪”：',
        wrongSentence: 'It is snowing when I went out yesterday.',
        options: ['It was snowing when I went out yesterday.', 'It were snowing when I went out yesterday.', 'It snow when I went out yesterday.'],
        answer: 'It was snowing when I went out yesterday.',
        explanationZh: '描述过去时间点的背景动作，be 动词要用过去式 was。',
      },
    ],
  },
  {
    id: 'present-perfect-vs-past',
    title: '现在完成时 vs 一般过去时',
    subtitle: '分清“有过经历/影响现在”与“具体过去某天”',
    oneLineZh: '只要出现 yesterday / last week / in 2022 等明确过去时间，必须用一般过去时（did）；强调经历或到现在的结果用 have done。',
    formula: 'have done（不提具体过去时间） |  did（yesterday/last year）',
    blocks: [
      { label: '表达重点', text: '经历 / 影响', role: 'modifier' },
      { label: '动词结构', text: 'have been / went', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '切换时间线索，观察句子时态自动变化：',
      slots: [
        {
          label: '选择时间感',
          options: [
            { text: 'already', zh: '已经（不指具体时间）' },
            { text: 'yesterday', zh: '昨天（具体过去）' },
          ],
        },
        {
          label: '选择事件',
          options: [
            { text: 'buy the tickets', zh: '买票' },
            { text: 'finish the report', zh: '完成报告' },
          ],
        },
      ],
      buildSentence: ([t, evt]) => {
        if (t === 'already') {
          const pp = evt === 'buy the tickets' ? 'bought the tickets' : 'finished the report';
          return { en: `I have already ${pp}.`, zh: `我已经${evt === 'buy the tickets' ? '把票买好了' : '完成报告了'}（强调现在已完成）。` };
        }
        const sp = evt === 'buy the tickets' ? 'bought the tickets' : 'finished the report';
        return { en: `I ${sp} yesterday.`, zh: `我昨天${evt === 'buy the tickets' ? '买了票' : '完成了报告'}（强调发生时间）。` };
      },
    },
    examples: [
      { en: 'I have visited Tokyo twice.', zh: '我去过东京两次（谈人生经历）。' },
      { en: 'I visited Tokyo last autumn.', zh: '我去年秋天去了东京（具体时间）。' },
      { en: 'She has lived here for three years.', zh: '她在这里住了三年（现在仍住这儿）。' },
    ],
    mistake: {
      wrong: 'I have seen him yesterday.',
      right: 'I saw him yesterday.',
      reasonZh: '句子里只要有 yesterday，就不能用现在完成时 have seen，必须用过去式 saw。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确动词“我上周买了这双鞋”：',
        sentenceWithBlank: 'I ___ these shoes last week.',
        options: ['have bought', 'bought', 'buy'],
        answer: 'bought',
        explanationZh: 'last week 是明确过去时间点，用一般过去时 bought。',
      },
      {
        type: 'build',
        promptZh: '拼出“我已经吃过午饭了”：',
        wordBank: ['already', 'lunch.', 'have', 'I', 'eaten'],
        answer: 'I have already eaten lunch.',
        explanationZh: '不指明具体时间而强调现在“吃饱了”，用 have already eaten。',
      },
      {
        type: 'fix',
        promptZh: '改正“我昨天看过那部电影”：',
        wrongSentence: 'I have watched that movie yesterday.',
        options: ['I watched that movie yesterday.', 'I watch that movie yesterday.', 'I has watched that movie yesterday.'],
        answer: 'I watched that movie yesterday.',
        explanationZh: 'yesterday 必须搭配过去式 watched。',
      },
    ],
  },
  {
    id: 'passive-voice',
    title: '被动语态入门：be + 过去分词',
    subtitle: '轻松看懂标志牌、快递状态与通知',
    oneLineZh: '不想强调“谁做的”，只关心“什么东西被怎么处理了”，就用 be + done。',
    formula: '物品/主语 + am / is / are / was + 过去分词 (done)',
    blocks: [
      { label: '承受者', text: 'Breakfast / Pets / It', role: 'subject' },
      { label: '被动结构', text: 'is included / are allowed', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '组合常见英文公告或状态提示：',
      slots: [
        {
          label: '选择主语',
          options: [
            { text: 'Breakfast', zh: '早餐' },
            { text: 'Your order', zh: '你的订单' },
            { text: 'Credit cards', zh: '信用卡（复数）' },
          ],
        },
        {
          label: '选择状态',
          options: [
            { text: 'included', zh: '包含在内' },
            { text: 'delivered', zh: '已送达' },
            { text: 'accepted', zh: '被接受' },
          ],
        },
      ],
      buildSentence: ([s, st]) => {
        const be = s === 'Credit cards' ? 'are' : 'is';
        const sZh: Record<string, string> = { Breakfast: '早餐', 'Your order': '你的订单', 'Credit cards': '信用卡' };
        const stZh: Record<string, string> = { included: '已包含在内', delivered: '已配送送达', accepted: '可正常使用（被接受）' };
        return { en: `${s} ${be} ${st}.`, zh: `${sZh[s]}${stZh[st]}。` };
      },
    },
    examples: [
      { en: 'Is breakfast included in the price?', zh: '价格里包含早餐吗？' },
      { en: 'My flight was delayed by fog.', zh: '我的航班因为大雾延误了。' },
      { en: 'English is spoken in many countries.', zh: '很多国家都说英语。' },
    ],
    mistake: {
      wrong: 'Pets are not allow here.',
      right: 'Pets are not allowed here.',
      reasonZh: '被动语态里 be 动词后面必须是过去分词 allowed，不能用动词原形 allow。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确形式“这间房间每天都会被打扫”：',
        sentenceWithBlank: 'This room is ___ every day.',
        options: ['clean', 'cleaned', 'cleaning'],
        answer: 'cleaned',
        explanationZh: '房间是“被”打扫，用 is + 过去分词 cleaned。',
      },
      {
        type: 'build',
        promptZh: '拼出“这里不收现金”：',
        wordBank: ['not', 'is', 'Cash', 'accepted.', 'here'],
        answer: 'Cash is not accepted here.',
        explanationZh: '常用公告句型：Cash is not accepted here.。',
      },
      {
        type: 'fix',
        promptZh: '改正“我的包在机场被找到了”：',
        wrongSentence: 'My bag was find at the airport.',
        options: ['My bag was found at the airport.', 'My bag found at the airport.', 'My bag is find at the airport.'],
        answer: 'My bag was found at the airport.',
        explanationZh: 'find 的过去分词是 found，过去被动用 was found。',
      },
    ],
  },
  {
    id: 'first-conditional',
    title: '第一条件句：If + 现在时, will + 动词',
    subtitle: '表达真实可能发生的“如果……我就……”',
    oneLineZh: '讲未来的真实计划时，口诀“主将从现”：if 后面用一般现在时，主句用 will。',
    formula: 'If + 主语 + 现在时, 主语 + will + 动词原形',
    blocks: [
      { label: '条件从句', text: 'If it rains', role: 'modifier' },
      { label: '结果主句', text: 'we will take a taxi', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '搭配不同的条件与结果，记住主将从现：',
      slots: [
        {
          label: '选择条件',
          options: [
            { text: 'If it rains', zh: '如果下雨' },
            { text: 'If we leave early', zh: '如果我们早点走' },
          ],
        },
        {
          label: '选择结果',
          options: [
            { text: 'we will take the subway', zh: '我们就坐地铁' },
            { text: 'we will avoid traffic', zh: '我们就能避开堵车' },
            { text: 'I will bring an umbrella', zh: '我就带一把伞' },
          ],
        },
      ],
      buildSentence: ([c, r]) => ({
        en: `${c}, ${r}.`,
        zh: `${c === 'If it rains' ? '如果下雨' : '如果我们早点走'}，${r === 'we will take the subway' ? '我们就坐地铁' : r === 'we will avoid traffic' ? '我们就能避开堵车' : '我就带一把伞'}。`,
      }),
    },
    examples: [
      { en: 'If you practice every day, you will improve fast.', zh: '如果你每天练习，你会进步很快。' },
      { en: 'Call me if you need any help.', zh: '如果你需要任何帮助，就给我打电话。' },
      { en: 'If she is busy, we will wait for her.', zh: '如果她现在忙，我们就等她。' },
    ],
    mistake: {
      wrong: 'If it will rain tomorrow, I stay home.',
      right: 'If it rains tomorrow, I will stay home.',
      reasonZh: '牢记“主将从现”：will 放在结果主句里，不要放在 if 紧跟的从句里！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确动词“如果明天天气晴朗，我们就去公园”：',
        sentenceWithBlank: 'If it ___ sunny tomorrow, we will go to the park.',
        options: ['will be', 'is', 'was'],
        answer: 'is',
        explanationZh: 'if 从句用一般现在时表示将来，it 配 is。',
      },
      {
        type: 'build',
        promptZh: '拼出“如果你现在出发，你就会赶上公交”：',
        wordBank: ['you', 'will', 'leave now,', 'catch the bus.', 'If you'],
        answer: 'If you leave now, you will catch the bus.',
        explanationZh: '主句用 will catch，从句用现在时 leave。',
      },
      {
        type: 'fix',
        promptZh: '改正“如果我晚到了，我会给你发消息”：',
        wrongSentence: 'If I will be late, I text you.',
        options: ['If I am late, I will text you.', 'If I am late, I texting you.', 'If I will late, I will text you.'],
        answer: 'If I am late, I will text you.',
        explanationZh: '主句用 will text，从句用 am。',
      },
    ],
  },
  {
    id: 'second-conditional',
    title: '第二条件句：If + 过去式, would + 动词',
    subtitle: '礼貌假设与表达愿望：“如果我是你……”',
    oneLineZh: '表达与现在事实相反的假设或提建议（如果我是你，我会……），if 后用过去式（be 常用 were），主句用 would。',
    formula: 'If I were you / If I had ..., I would + 动词原形',
    blocks: [
      { label: '虚拟条件', text: 'If I were you', role: 'modifier' },
      { label: '结果主句', text: 'I would ask first', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '点击积木感受虚拟语气提建议：',
      slots: [
        {
          label: '选择假设',
          options: [
            { text: 'If I were you', zh: '如果我是你' },
            { text: 'If I had more time', zh: '如果我有更多时间' },
          ],
        },
        {
          label: '选择行动',
          options: [
            { text: 'I would take a short break', zh: '我会先歇一会儿' },
            { text: 'I would learn Japanese', zh: '我会去学日语' },
            { text: 'I would double-check it', zh: '我会再核对一遍' },
          ],
        },
      ],
      buildSentence: ([c, r]) => ({
        en: `${c}, ${r}.`,
        zh: `${c === 'If I were you' ? '如果我是你' : '如果我有更多时间'}，${r === 'I would take a short break' ? '我会先歇一会儿' : r === 'I would learn Japanese' ? '我会去学日语' : '我会再核对一遍'}。`,
      }),
    },
    examples: [
      { en: 'If I were you, I would bring a jacket.', zh: '如果我是你，我会带件外套。' },
      { en: 'What would you do if you won a free trip?', zh: '如果你赢了一次免费旅行，你会做什么？' },
      { en: 'We would walk if the weather were nice.', zh: '如果天气好的话我们就会走路去。' },
    ],
    mistake: {
      wrong: 'If I am you, I will accept the offer.',
      right: 'If I were you, I would accept the offer.',
      reasonZh: '“如果我是你”在现实中不可能发生，是虚拟假设，固定说 If I were you, I would...。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '补全高频建议句“如果我是你，我会早睡”：',
        sentenceWithBlank: 'If I ___ you, I would sleep early.',
        options: ['am', 'were', 'will be'],
        answer: 'were',
        explanationZh: '虚拟语气固定搭配 If I were you。',
      },
      {
        type: 'build',
        promptZh: '拼出“如果我有辆车，我就会开车上班”：',
        wordBank: ['had', 'would', 'If I', 'drive.', 'a car, I'],
        answer: 'If I had a car, I would drive.',
        explanationZh: 'if 从句用过去式 had，主句用 would + 原形。',
      },
      {
        type: 'fix',
        promptZh: '改正“如果我有翅膀，我就会飞”：',
        wrongSentence: 'If I have wings, I would fly.',
        options: ['If I had wings, I would fly.', 'If I had wings, I will fly.', 'If I have wings, I flew.'],
        answer: 'If I had wings, I would fly.',
        explanationZh: '虚构假设两半要呼应：had 配 would。',
      },
    ],
  },
  {
    id: 'relative-clauses',
    title: '定语从句：who / which / that',
    subtitle: '把两个短句连成一个自然长句（卡壳描述神器）',
    oneLineZh: '修饰“人”用 who / that；修饰“物”用 which / that——忘记某个英语单词时用 the thing that... 描述超好用！',
    formula: '人 + who ...  |  物 + which / that ...',
    blocks: [
      { label: '被修饰名词', text: 'the cafe / the friend', role: 'subject' },
      { label: '关系代词', text: 'that / who / which', role: 'modifier' },
      { label: '补充说明', text: 'sells great tea', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '组合人和物的描述句子：',
      slots: [
        {
          label: '选择对象',
          options: [
            { text: 'the colleague', zh: '那位同事（人 → who）' },
            { text: 'the app', zh: '那个软件（物 → that/which）' },
          ],
        },
        {
          label: '选择特征',
          options: [
            { text: 'helped me yesterday', zh: '昨天帮过我的' },
            { text: 'translates menus fast', zh: '快速翻译菜单的' },
          ],
        },
      ],
      buildSentence: ([o, d]) => {
        const isPerson = o === 'the colleague';
        const rel = isPerson ? 'who' : 'that';
        return {
          en: `I like ${o} ${rel} ${d}.`,
          zh: `我喜欢${d === 'helped me yesterday' ? '昨天帮过我的' : '能快速翻译菜单的'}${isPerson ? '那位同事' : '那个软件'}。`,
        };
      },
    },
    examples: [
      { en: 'The woman who sits next to me is from Spain.', zh: '坐在我旁边的那位女士来自西班牙。' },
      { en: 'It is the thing that you use to open a bottle.', zh: '就是你用来开瓶子的那个东西（描述开瓶器）。' },
      { en: 'This is the cafe that serves oat milk.', zh: '这就是那家提供燕麦奶的咖啡馆。' },
    ],
    mistake: {
      wrong: 'The phone who I bought is light.',
      right: 'The phone that I bought is light.',
      reasonZh: 'who 只用来指“人”；指“东西/物体”要用 that 或 which。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确词指代“刚才教我英语的老师”：',
        sentenceWithBlank: 'She is the teacher ___ helped me a lot.',
        options: ['which', 'who', 'where'],
        answer: 'who',
        explanationZh: '先行词 teacher 是“人”，用 who（或 that）。',
      },
      {
        type: 'build',
        promptZh: '拼出“这是我最喜欢的那个公园”：',
        wordBank: ['park', 'the', 'that', 'I love.', 'This is'],
        answer: 'This is the park that I love.',
        explanationZh: 'that 引导定语从句紧跟在名词 the park 后面。',
      },
      {
        type: 'fix',
        promptZh: '改正“我丢了昨天买的伞”：',
        wrongSentence: 'I lost the umbrella who I bought yesterday.',
        options: ['I lost the umbrella that I bought yesterday.', 'I lost the umbrella whose I bought yesterday.', 'I lost the umbrella what I bought yesterday.'],
        answer: 'I lost the umbrella that I bought yesterday.',
        explanationZh: 'umbrella 是物品，不能用 who，要用 that 或 which。',
      },
    ],
  },
  {
    id: 'gerund-vs-infinitive',
    title: '动名词 doing vs 不定式 to do',
    subtitle: '分清 enjoy doing 与 want to do',
    oneLineZh: 'enjoy / avoid / finish / mind / keep 后面跟动词-ing；want / need / decide / promise / hope 后面跟 to do。',
    formula: 'enjoy / finish + doing  |  want / decide + to do',
    blocks: [
      { label: '核心动词', text: 'enjoy / want / avoid', role: 'verb' },
      { label: '搭档形式', text: 'reading / to read', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换核心动词，看看后面该加 -ing 还是 to：',
      slots: [
        {
          label: '选择动词',
          options: [
            { text: 'I enjoy', zh: '我享受 → -ing' },
            { text: 'I avoid', zh: '我避免 → -ing' },
            { text: 'I want', zh: '我想要 → to' },
            { text: 'I plan', zh: '我计划 → to' },
          ],
        },
        {
          label: '选择动作',
          options: [
            { text: 'walk', zh: '散步' },
            { text: 'cook', zh: '做饭' },
          ],
        },
      ],
      buildSentence: ([v, a]) => {
        const useIng = v === 'I enjoy' || v === 'I avoid';
        const form = useIng ? `${a}ing` : `to ${a}`;
        const vZh: Record<string, string> = { 'I enjoy': '我喜欢', 'I avoid': '我避免', 'I want': '我想', 'I plan': '我计划' };
        return { en: `${v} ${form}.`, zh: `${vZh[v]}${a === 'walk' ? '散步' : '做饭'}。` };
      },
    },
    examples: [
      { en: 'I enjoy listening to English podcasts.', zh: '我喜欢听英语播客。' },
      { en: 'We decided to leave a little earlier.', zh: '我们决定早点出发。' },
      { en: 'Have you finished packing your bag?', zh: '你打包完行李了吗？' },
    ],
    mistake: {
      wrong: 'I enjoy to swim in summer.',
      right: 'I enjoy swimming in summer.',
      reasonZh: 'enjoy 后面绝对不能加 to do，固定用 enjoy + doing。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确形式“他避免熬夜太晚”：',
        sentenceWithBlank: 'He avoids ___ up too late.',
        options: ['stay', 'to stay', 'staying'],
        answer: 'staying',
        explanationZh: 'avoid 固定搭配动名词 -ing 形式。',
      },
      {
        type: 'build',
        promptZh: '拼出“我决定去游泳”：',
        wordBank: ['decided', 'I', 'swim.', 'to'],
        answer: 'I decided to swim.',
        explanationZh: 'decide 后面固定接 to do：decided to swim。',
      },
      {
        type: 'fix',
        promptZh: '改正“你介意打开窗户吗？”：',
        wrongSentence: 'Do you mind to open the window?',
        options: ['Do you mind opening the window?', 'Do you mind open the window?', 'Do you mind opened the window?'],
        answer: 'Do you mind opening the window?',
        explanationZh: 'mind 后面接动词必须用 -ing 形式：Do you mind doing...? ',
      },
    ],
  },
  {
    id: 'used-to',
    title: '过去习惯：used to + 动词原形',
    subtitle: '轻松说“我以前常常……（但现在不这样了）”',
    oneLineZh: '讲过去和现在的对比超有画面感：used to + 动词原形；注意 be used to doing 则是“习惯于做某事”。',
    formula: 'used to + 动词原形（过去常做）  |  didn’t use to + 原形',
    blocks: [
      { label: '主语', text: 'I / She / We', role: 'subject' },
      { label: '过去习惯', text: 'used to', role: 'verb' },
      { label: '动词原形', text: 'live / drink', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点击积木表达“过去和现在不一样”的经历：',
      slots: [
        {
          label: '选择主语',
          options: [
            { text: 'I', zh: '我' },
            { text: 'We', zh: '我们' },
          ],
        },
        {
          label: '选择昔日习惯',
          options: [
            { text: 'be very shy', zh: '非常害羞' },
            { text: 'live near the sea', zh: '住在海边' },
            { text: 'drink a lot of soda', zh: '喝很多汽水' },
          ],
        },
      ],
      buildSentence: ([s, h]) => {
        const sZh = s === 'I' ? '我' : '我们';
        const hZh: Record<string, string> = { 'be very shy': '非常害羞', 'live near the sea': '住在海边', 'drink a lot of soda': '喝很多汽水' };
        return { en: `${s} used to ${h}, but not anymore.`, zh: `${sZh}以前常常${hZh[h]}，但现在不了。` };
      },
    },
    examples: [
      { en: 'I used to be afraid of speaking English.', zh: '我以前很怕说英语。' },
      { en: 'There used to be a bookstore here.', zh: '这里以前曾有一家书店。' },
      { en: 'I did not use to like black coffee.', zh: '我以前不太喜欢喝美式黑咖啡。' },
    ],
    mistake: {
      wrong: 'I used to drinking tea every morning.',
      right: 'I used to drink tea every morning.',
      reasonZh: '表示“过去常常”用 used to + 动词原形（drink）；说“现在习惯了”才是 am used to drinking。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选择正确动词“她以前住在北京”：',
        sentenceWithBlank: 'She used to ___ in Beijing.',
        options: ['live', 'living', 'lived'],
        answer: 'live',
        explanationZh: 'used to 后面接动词原形 live。',
      },
      {
        type: 'build',
        promptZh: '拼出“我以前常早起”：',
        wordBank: ['up', 'to', 'early.', 'I', 'used', 'wake'],
        answer: 'I used to wake up early.',
        explanationZh: '固定结构：主语 + used to + 动词原形。',
      },
      {
        type: 'fix',
        promptZh: '改正“我以前不喜欢吃辣”：',
        wrongSentence: 'I used not like spicy food.',
        options: ['I did not use to like spicy food.', 'I did not used liking spicy food.', 'I do not used to like spicy food.'],
        answer: 'I did not use to like spicy food.',
        explanationZh: '否定句借助 did not，后面的 used 还原为 use to。',
      },
    ],
  },
];
