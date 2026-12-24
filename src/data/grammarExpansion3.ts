import { GrammarTopic } from '../types';

export const GRAMMAR_EXPANSION_TOPICS_3: GrammarTopic[] = [
  {
    id: 'imperatives-instructions',
    title: '祈使句与操作指令：Always / Never + 动词原形',
    subtitle: '设备培训、安全提醒与写 SOP 的黄金句型',
    oneLineZh: '省去主语 you，直接用动词原形开头就能发出清晰指令；否定禁止用 Don’t / Never + 动词原形。',
    formula: '(Please / Always / Never) + 动词原形 + 对象',
    blocks: [
      { label: '语气/频度', text: 'Always / Never / Please', role: 'modifier' },
      { label: '动词原形', text: 'wear / unplug / check', role: 'verb' },
      { label: '对象', text: 'gloves / the cable', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '点击积木组合清晰安全的车间培训指令：',
      slots: [
        {
          label: '选择指令词',
          options: [
            { text: 'Always', zh: '务必总是' },
            { text: 'Never', zh: '绝对不要' },
            { text: 'Please', zh: '请' },
          ],
        },
        {
          label: '选择动作',
          options: [
            { text: 'wear safety goggles', zh: '佩戴护目镜' },
            { text: 'cut power directly', zh: '直接拔电关机' },
            { text: 'check ink pressure', zh: '检查墨水压力' },
          ],
        },
      ],
      buildSentence: ([p, a]) => {
        const prefixZh: Record<string, string> = { Always: '务必', Never: '切勿', Please: '请' };
        const aZh: Record<string, string> = { 'wear safety goggles': '佩戴护目镜', 'cut power directly': '直接断电', 'check ink pressure': '检查墨水压力' };
        return { en: `${p} ${a}.`, zh: `${prefixZh[p]}${aZh[a]}。` };
      },
    },
    examples: [
      { en: 'Always wear gloves when changing ink.', zh: '换墨盒时务必戴手套。' },
      { en: 'Never touch a moving conveyor belt.', zh: '切勿触碰运转中的传送带。' },
      { en: 'Please press Save before exiting.', zh: '退出前请点击保存。' },
    ],
    mistake: {
      wrong: 'Never touches the nozzle! / Not unplug it.',
      right: 'Never touch the nozzle! / Do not unplug it.',
      reasonZh: '祈使句必须使用动词原形；否定用 Do not (Don’t) 或 Never，不能直接加 Not。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出正确的安全指令“操作前先确认电压”：',
        sentenceWithBlank: '___ the voltage before turning it on.',
        options: ['Checks', 'Check', 'Checking'],
        answer: 'Check',
        explanationZh: '祈使句直接用动词原形 Check 开头。',
      },
      {
        type: 'build',
        promptZh: '拼出“千万别直接拔插头”：',
        wordBank: ['the', 'directly.', 'Never', 'unplug', 'cable'],
        answer: 'Never unplug the cable directly.',
        explanationZh: 'Never + 动词原形 unplug，表达强烈的安全禁止。',
      },
      {
        type: 'fix',
        promptZh: '改正“请不要修改这些参数”：',
        wrongSentence: 'Please not change these settings.',
        options: ['Please do not change these settings.', 'Please no change these settings.', 'Please changes not these settings.'],
        answer: 'Please do not change these settings.',
        explanationZh: '否定祈使句需借助 do not。',
      },
    ],
  },
  {
    id: 'reported-speech',
    title: '间接引语：He said that ... / She told me to ...',
    subtitle: '向领导和团队准确转述客户的话',
    oneLineZh: '转述陈述句用 said (that) + 退一级时态；转述要求或指令用 told / asked someone to do。',
    formula: 'He said (that) ...  |  She told me to + 动词原形',
    blocks: [
      { label: '转述动词', text: 'said / told me / asked', role: 'verb' },
      { label: '内容', text: 'that it worked / to wait', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '选择转述方式与客户反馈：',
      slots: [
        {
          label: '选择转述句头',
          options: [
            { text: 'The manager said', zh: '经理说（陈述）' },
            { text: 'The client asked us', zh: '客户让我们（请求）' },
          ],
        },
        {
          label: '选择内容',
          options: [
            { text: 'the print looked sharp', zh: '喷码很清晰' },
            { text: 'to double-check the date', zh: '再核对一下日期' },
          ],
        },
      ],
      buildSentence: ([h, b]) => {
        const connector = h === 'The manager said' ? 'that' : '';
        const text = h === 'The manager said' && b.startsWith('to ') ? 'we should double-check the date' : h === 'The client asked us' && !b.startsWith('to ') ? 'to keep the print sharp' : b;
        return {
          en: `${h}${connector ? ' ' + connector : ''} ${text}.`,
          zh: `${h === 'The manager said' ? '经理说' : '客户要求我们'}${text.includes('date') ? '再核对一下日期' : '喷码很清晰/保持清晰'}。`,
        };
      },
    },
    examples: [
      { en: 'He said he was available at two.', zh: '他说他两点有空。' },
      { en: 'They asked us to test 100 bottles.', zh: '他们让我们测试一百个瓶子。' },
      { en: 'She told me not to change the password.', zh: '她告诉我不要改密码。' },
    ],
    mistake: {
      wrong: 'He said me that it works. / She told to wait.',
      right: 'He told me that it worked. / She told me to wait.',
      reasonZh: 'said 后不直接接人名（要说 said to me 或 told me）；tell 后面必须接“人”。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出正确转述动词“她告诉我等五分钟”：',
        sentenceWithBlank: 'She ___ me to wait five minutes.',
        options: ['said', 'told', 'spoke'],
        answer: 'told',
        explanationZh: '固定结构：tell someone to do something。',
      },
      {
        type: 'build',
        promptZh: '拼出“他让我检查线缆”：',
        wordBank: ['check', 'me', 'the', 'He', 'to', 'asked', 'cable.'],
        answer: 'He asked me to check the cable.',
        explanationZh: 'ask someone to do：请某人做某事。',
      },
      {
        type: 'fix',
        promptZh: '改正“客户说我们需要更多墨水”：',
        wrongSentence: 'The client said me we need more ink.',
        options: ['The client told me we needed more ink.', 'The client spoke me we need ink.', 'The client told that we need ink.'],
        answer: 'The client told me we needed more ink.',
        explanationZh: '后面接了宾语 me，动词用 told；主句过去时，从句通常退为 needed。',
      },
    ],
  },
  {
    id: 'modal-deduction',
    title: '推测判断：must be / might be / can’t be',
    subtitle: '设备排障与日常猜原因的超地道表达',
    oneLineZh: '十有八九确定用 must be；有可能用 might / could be；绝对不可能用 can’t be。',
    formula: 'It + must / might / can’t + be + 原因',
    blocks: [
      { label: '把握程度', text: 'must / might / can’t', role: 'verb' },
      { label: '判断原因', text: 'a loose cable / clogged', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '根据把握程度判断故障原因：',
      slots: [
        {
          label: '选择把握度',
          options: [
            { text: 'must be', zh: '肯定是（95%）' },
            { text: 'might be', zh: '可能是（50%）' },
            { text: 'can’t be', zh: '不可能是（0%）' },
          ],
        },
        {
          label: '选择原因',
          options: [
            { text: 'a clogged nozzle', zh: '喷嘴堵了' },
            { text: 'a loose sensor wire', zh: '传感器线松了' },
            { text: 'a voltage problem', zh: '电压问题' },
          ],
        },
      ],
      buildSentence: ([m, r]) => {
        const mZh: Record<string, string> = { 'must be': '肯定是', 'might be': '可能是', 'can’t be': '不可能是' };
        const rZh: Record<string, string> = { 'a clogged nozzle': '喷嘴堵了', 'a loose sensor wire': '传感器线松了', 'a voltage problem': '电压问题' };
        return { en: `It ${m} ${r}.`, zh: `这${mZh[m]}${rZh[r]}。` };
      },
    },
    examples: [
      { en: 'The bottle skipped—it must be the sensor.', zh: '瓶子漏喷了——肯定是因为传感器。' },
      { en: 'It might be static noise on the film.', zh: '可能是薄膜上的静电干扰。' },
      { en: 'It can’t be empty; we refilled it today.', zh: '不可能空了；我们今天刚加的墨。' },
    ],
    mistake: {
      wrong: 'It must not be empty (表“不可能”).',
      right: 'It can’t be empty.',
      reasonZh: '表示“绝对不可能”的推测时，英文用 can’t be，不用 must not be！',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '刚充完电还开不了机，选出“不可能是没电了”：',
        sentenceWithBlank: 'It ___ be out of battery—I just charged it.',
        options: ['must not', 'can’t', 'might'],
        answer: 'can’t',
        explanationZh: '否定推测“不可能”固定使用 can’t be。',
      },
      {
        type: 'build',
        promptZh: '拼出“可能是个松动的接头”：',
        wordBank: ['be', 'loose', 'It', 'connector.', 'a', 'might'],
        answer: 'It might be a loose connector.',
        explanationZh: 'might be 表示“有可能是……”，留出排查余地。',
      },
      {
        type: 'fix',
        promptZh: '改正“你忙了一天肯定累坏了”：',
        wrongSentence: 'You must tired after working all day.',
        options: ['You must be tired after working all day.', 'You must being tired after working all day.', 'You must to be tired after working all day.'],
        answer: 'You must be tired after working all day.',
        explanationZh: '情态动词 must 后面接形容词必须补上 be。',
      },
    ],
  },
  {
    id: 'connectors-contrast',
    title: '转折对比连接：although / despite / however',
    subtitle: '说话有层次，不再只会用 but',
    oneLineZh: 'although 后接完整句子；despite 后接名词/动名词；however 放句首并加逗号。',
    formula: 'although + 句子  |  despite + 名词  |  However, + 句子',
    blocks: [
      { label: '连接词', text: 'Although / Despite', role: 'modifier' },
      { label: '让步内容', text: 'it rained / the rain', role: 'subject' },
    ],
    interactiveDemo: {
      promptZh: '感受不同连接词后面接“句子”还是“名词”：',
      slots: [
        {
          label: '选择连接词',
          options: [
            { text: 'Although', zh: '后接完整句子' },
            { text: 'Despite', zh: '后接名词/动名词' },
          ],
        },
        {
          label: '选择后续结果',
          options: [
            { text: 'we finished on time', zh: '我们还是按时完成了' },
            { text: 'the print stayed sharp', zh: '喷码依然清晰' },
          ],
        },
      ],
      buildSentence: ([c, r]) => ({
        en: `${c} ${c === 'Although' ? 'it was humid' : 'the high humidity'}, ${r}.`,
        zh: `尽管空气很潮湿，${r === 'we finished on time' ? '我们还是按时完成了' : '喷码依然清晰'}。`,
      }),
    },
    examples: [
      { en: 'Although the line was fast, every code scanned.', zh: '虽然产线很快，但每个码都能扫出来。' },
      { en: 'Despite the delay, we arrived before six.', zh: '尽管延误了，我们六点前还是到了。' },
      { en: 'It is small. However, it works reliably.', zh: '它体积小，不过运行非常稳定。' },
    ],
    mistake: {
      wrong: 'Although I was tired, but I kept going.',
      right: 'Although I was tired, I kept going.',
      reasonZh: '英文铁律：although 和 but 绝不能出现在同一句话里！选一个即可。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出可接名词短语 the heavy rain 的词：',
        sentenceWithBlank: '___ the heavy rain, we got to the factory.',
        options: ['Although', 'Despite', 'But'],
        answer: 'Despite',
        explanationZh: 'despite 是介词，后面接名词短语 the heavy rain。',
      },
      {
        type: 'build',
        promptZh: '拼出“虽然他很忙，他还是帮了我们”：',
        wordBank: ['he', 'Although', 'was busy,', 'helped us.', 'he'],
        answer: 'Although he was busy, he helped us.',
        explanationZh: '记住去掉多余的 but，主句直接用 he helped us。',
      },
      {
        type: 'fix',
        promptZh: '改正“虽然很贵，但质量很好”：',
        wrongSentence: 'Although it is expensive, but the quality is great.',
        options: ['Although it is expensive, the quality is great.', 'Although it expensive, but great quality.', 'Despite it is expensive, but quality great.'],
        answer: 'Although it is expensive, the quality is great.',
        explanationZh: '删掉多余的 but 即为地道英文。',
      },
    ],
  },
  {
    id: 'so-such-too-enough',
    title: '程度表达：so / such / too / enough',
    subtitle: '把“太快、够稳、这么简单”说得精确地道',
    oneLineZh: 'so + 形容词；such + (a) 名词；too + 形容词（太……以致于）；形容词 + enough（足够……）。',
    formula: 'too fast  |  fast enough  |  so clear  |  such a clear code',
    blocks: [
      { label: '程度词', text: 'so / too / such', role: 'modifier' },
      { label: '被修饰词', text: 'fast / clear / tight', role: 'object' },
    ],
    interactiveDemo: {
      promptZh: '切换程度词，感受语气与语序变化：',
      slots: [
        {
          label: '选择表达',
          options: [
            { text: 'too', zh: '太……（过了头）' },
            { text: 'so', zh: '非常/如此' },
            { text: 'enough', zh: '足够（放形容词后）' },
          ],
        },
        {
          label: '选择形容词',
          options: [
            { text: 'close', zh: '近（间隙）' },
            { text: 'bright', zh: '亮（灯光）' },
            { text: 'fast', zh: '快（线速）' },
          ],
        },
      ],
      buildSentence: ([deg, adj]) => {
        if (deg === 'enough') {
          const adjZh: Record<string, string> = { close: '够近', bright: '够亮', fast: '够快' };
          return { en: `It is ${adj} enough now.`, zh: `现在已经${adjZh[adj]}了。` };
        }
        const dZh = deg === 'too' ? '太' : '这么';
        const adjZh: Record<string, string> = { close: '近', bright: '亮', fast: '快' };
        return { en: `It is ${deg} ${adj} right now.`, zh: `现在${dZh}${adjZh[adj]}了。` };
      },
    },
    examples: [
      { en: 'The printhead is too close to the bottle.', zh: '喷头离瓶身太近了。' },
      { en: 'Is the belt stable enough for barcodes?', zh: '皮带对于喷条码来说够稳吗？' },
      { en: 'That was such a smooth training session!', zh: '刚才那场培训真是太顺畅了！' },
    ],
    mistake: {
      wrong: 'The gap is enough wide. / That is so great idea.',
      right: 'The gap is wide enough. / That is such a great idea.',
      reasonZh: 'enough 修饰形容词要放后面（wide enough）；修饰名词短语用 such a。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出正确表达“这个照明灯够亮了”：',
        sentenceWithBlank: 'This lamp is ___ for inspection.',
        options: ['enough bright', 'bright enough', 'such bright'],
        answer: 'bright enough',
        explanationZh: 'enough 修饰形容词时必须放在形容词后面。',
      },
      {
        type: 'build',
        promptZh: '拼出“那个字号太小了”：',
        wordBank: ['is', 'small.', 'That', 'font', 'too'],
        answer: 'That font is too small.',
        explanationZh: 'too + 形容词表示“太……（不合适）”。',
      },
      {
        type: 'fix',
        promptZh: '改正“他给了我们这么好的建议”：',
        wrongSentence: 'He gave us so good advice.',
        options: ['He gave us such good advice.', 'He gave us such a good advice.', 'He gave us too good advices.'],
        answer: 'He gave us such good advice.',
        explanationZh: 'advice 是不可数名词，前面用 such good advice（不加 a）。',
      },
    ],
  },
  {
    id: 'wish-if-only',
    title: '表达愿望与遗憾：I wish + 过去式 / had done',
    subtitle: '轻松说“要是……就好了”',
    oneLineZh: '希望现在不一样用 I wish + 过去式（be 用 were）；后悔过去没做某事用 I wish + had done。',
    formula: 'I wish + 主语 + 过去式（现在愿望） | had done（过去遗憾）',
    blocks: [
      { label: '愿望开头', text: 'I wish', role: 'subject' },
      { label: '退时态动作', text: 'I had / we were', role: 'verb' },
    ],
    interactiveDemo: {
      promptZh: '点击积木表达“真希望……”：',
      slots: [
        {
          label: '选择时间感',
          options: [
            { text: 'now', zh: '针对现在（过去式）' },
            { text: 'past', zh: '针对过去（had done）' },
          ],
        },
        {
          label: '选择情境',
          options: [
            { text: 'spare', zh: '多带个备件' },
            { text: 'english', zh: '英语更好点' },
          ],
        },
      ],
      buildSentence: ([t, s]) => {
        if (t === 'now') {
          return s === 'spare'
            ? { en: 'I wish I had a spare cable right now.', zh: '我真希望我现在手头有根备用线缆。' }
            : { en: 'I wish my English were even smoother.', zh: '我真希望我的英语现在能更流利点。' };
        }
        return s === 'spare'
          ? { en: 'I wish I had packed a spare cable.', zh: '真后悔当时没打包一根备用线缆。' }
          : { en: 'I wish I had practiced speaking earlier.', zh: '真后悔没更早开始练口语。' };
      },
    },
    examples: [
      { en: 'I wish I had more time in this city.', zh: '真希望我在这个城市有更多时间。' },
      { en: 'I wish I had taken a photo before leaving.', zh: '真希望离开前我拍了张照片。' },
      { en: 'She wishes it were not so humid today.', zh: '她真希望今天没这么潮湿。' },
    ],
    mistake: {
      wrong: 'I wish I have a taller bracket now.',
      right: 'I wish I had a taller bracket now.',
      reasonZh: 'wish 后面表与现实相反的愿望，动词要退一级用过去式 had。',
    },
    exercises: [
      {
        type: 'choice',
        promptZh: '选出正确形式“真希望我知道答案”：',
        sentenceWithBlank: 'I wish I ___ the answer right now.',
        options: ['know', 'knew', 'will know'],
        answer: 'knew',
        explanationZh: '针对现在的虚拟愿望，动词用一般过去式 knew。',
      },
      {
        type: 'build',
        promptZh: '拼出“真希望我带了手套”：',
        wordBank: ['had', 'gloves.', 'wish', 'I', 'I', 'brought'],
        answer: 'I wish I had brought gloves.',
        explanationZh: '针对过去的遗憾用 I wish + had + 过去分词。',
      },
      {
        type: 'fix',
        promptZh: '改正“我真希望现在天气暖和点”：',
        wrongSentence: 'I wish the weather is warmer now.',
        options: ['I wish the weather were warmer now.', 'I wish the weather will be warmer now.', 'I wish the weather being warmer now.'],
        answer: 'I wish the weather were warmer now.',
        explanationZh: 'wish 从句中 be 动词常用 were 表虚拟。',
      },
    ],
  },
];
