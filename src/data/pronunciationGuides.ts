export interface PronunciationQuizVariant {
  prompt: string;
  targetAudio: string;
  targetMeaning: string;
  options: { word: string; zh: string; ipa: string }[];
  tip: string;
}

export interface PronunciationTopic {
  id: string;
  symbol: string;
  title: string;
  subtitle: string;
  emoji: string;
  mouthTip: string;
  chineseAnalogy: string;
  commonMistake: string;
  examples: {
    word: string;
    ipa: string;
    zh: string;
    pairWord?: string;
    pairIpa?: string;
    pairZh?: string;
  }[];
  practiceSentence: {
    en: string;
    ipa: string;
    zh: string;
  };
  contrastQuiz: {
    prompt: string;
    audioA: string;
    audioB: string;
    targetAudio: string;
    targetMeaning: string;
    options: { word: string; zh: string; ipa: string }[];
    tip: string;
  };
  quizVariants?: PronunciationQuizVariant[];
}

export const PRONUNCIATION_GUIDES: PronunciationTopic[] = [
  {
    id: 'th',
    symbol: 'th (/θ/ & /ð/)',
    title: '咬舌音 th（清音与浊音）',
    subtitle: '中文母语者最常读成 s / z / d 的核心音素',
    emoji: '👅',
    mouthTip:
      '上下牙齿轻轻咬住（或碰触）舌尖最前端 1-2 毫米，留出一点小缝隙让气流“嘶嘶”穿过。清音 /θ/ 只吹气、声带不震动；浊音 /ð/ 吹气同时喉咙震动。',
    chineseAnalogy:
      '中文普通话里没有“咬舌音”。如果舌头缩在牙齿后面，thank 就会变成 sank，that 就会变成 zat 或 dat。练习时照镜子看到“一点点舌尖”就对了！',
    commonMistake: '常见误区：把 thank you 读成 "sank you"，或把 this / that 读成 "zis / dat"。',
    examples: [
      { word: 'think', ipa: '/θɪŋk/', zh: '思考（清音 /θ/）', pairWord: 'sink', pairIpa: '/sɪŋk/', pairZh: '下沉（平舌 /s/）' },
      { word: 'thank', ipa: '/θæŋk/', zh: '感谢（清音 /θ/）', pairWord: 'sank', pairIpa: '/sæŋk/', pairZh: '下沉过去式（/s/）' },
      { word: 'three', ipa: '/θriː/', zh: '数字三（清音 /θ/）', pairWord: 'tree', pairIpa: '/triː/', pairZh: '大树（/tr/）' },
      { word: 'this', ipa: '/ðɪs/', zh: '这个（浊音 /ð/）', pairWord: 'that', pairIpa: '/ðæt/', pairZh: '那个（浊音 /ð/）' },
    ],
    practiceSentence: {
      en: 'Thank you for this three-day trip.',
      ipa: '/ˈθæŋk juː fɔːr ðɪs θriː deɪ trɪp/',
      zh: '谢谢你安排这趟三天之旅。（练清浊两个 th）',
    },
    contrastQuiz: {
      prompt: '听一听示范读音，选出你听到的正确单词（注意区分咬舌 th 与平舌 s）：',
      audioA: 'think',
      audioB: 'sink',
      targetAudio: 'think',
      targetMeaning: '思考（咬舌 /θ/）',
      options: [
        { word: 'think', zh: '思考（咬舌 /θ/）', ipa: '/θɪŋk/' },
        { word: 'sink', zh: '水槽/下沉（平舌 /s/）', ipa: '/sɪŋk/' },
      ],
      tip: 'think 开头气流柔和且有明显舌尖接触感；sink 开头则像中文“思”一样尖锐。',
    },
    quizVariants: [
      {
        prompt: '听一听示范读音，你听到的是 three 还是 tree？',
        targetAudio: 'three',
        targetMeaning: '数字三（咬舌 /θ/）',
        options: [
          { word: 'three', zh: '数字三（先轻咬舌尖）', ipa: '/θriː/' },
          { word: 'tree', zh: '大树（舌尖顶住上牙龈）', ipa: '/triː/' },
        ],
        tip: 'three 开头先吐出柔和的咬舌气流再卷舌；tree 则是清脆的 /t/ 爆破。',
      },
    ],
  },
  {
    id: 'r_l',
    symbol: 'r vs l (/r/ & /l/)',
    title: '卷舌 r 与 舌侧音 l',
    subtitle: '轻松分清 right / light 与 read / lead',
    emoji: '🌀',
    mouthTip:
      '发 /r/ 时嘴唇稍微撅起呈圆形，舌尖向后上方轻轻卷起，注意舌尖“悬空”不碰上颚；发 /l/ 时嘴唇放松，舌尖必须紧紧顶住上牙齿背后的牙龈。',
    chineseAnalogy:
      '/r/ 很像中文“日/若”的起始口型但舌头不要擦到硬腭；词首的 /l/ 就像中文“来/乐”时舌尖弹一下上牙龈，而在词尾（如 ball）时舌后部抬高、嘴巴微张留一点“欧”的余音。',
    commonMistake: '常见误区：词首 r/l 混淆（把 rice 读成 lice），或漏读词尾的 l（把 milk 读成 "miuk"）。',
    examples: [
      { word: 'right', ipa: '/raɪt/', zh: '右边/正确', pairWord: 'light', pairIpa: '/laɪt/', pairZh: '灯光/轻的' },
      { word: 'read', ipa: '/riːd/', zh: '阅读', pairWord: 'lead', pairIpa: '/liːd/', pairZh: '带领' },
      { word: 'rice', ipa: '/raɪs/', zh: '米饭', pairWord: 'lice', pairIpa: '/laɪs/', pairZh: '虱子（慎用！）' },
      { word: 'glass', ipa: '/ɡlæs/', zh: '玻璃杯', pairWord: 'grass', pairIpa: '/ɡræs/', pairZh: '草地' },
    ],
    practiceSentence: {
      en: 'Turn right at the red light.',
      ipa: '/tɜːrn raɪt æt ðə red laɪt/',
      zh: '在红灯处向右转。（连练 r 和 l 对比）',
    },
    contrastQuiz: {
      prompt: '仔细听发音，你听到的是哪个词？（注意开头舌尖是否顶住上牙龈）：',
      audioA: 'right',
      audioB: 'light',
      targetAudio: 'light',
      targetMeaning: '灯光 / 轻的',
      options: [
        { word: 'right', zh: '右边 / 正确（撅嘴悬舌）', ipa: '/raɪt/' },
        { word: 'light', zh: '灯光 / 轻的（舌尖顶牙龈）', ipa: '/laɪt/' },
      ],
      tip: 'light 的开头清楚干脆像“来”；right 开头圆唇柔和带卷舌感。',
    },
    quizVariants: [
      {
        prompt: '听一遍，区分“米饭”和“虱子”：你听到的是哪一个？',
        targetAudio: 'rice',
        targetMeaning: '米饭（圆唇卷舌 /r/）',
        options: [
          { word: 'rice', zh: '米饭（卷舌 /r/）', ipa: '/raɪs/' },
          { word: 'lice', zh: '虱子（舌尖顶上牙龈 /l/）', ipa: '/laɪs/' },
        ],
        tip: '点餐说 I want rice 时一定要轻微撅嘴，免得听成 lice。',
      },
    ],
  },
  {
    id: 'v_w',
    symbol: 'v vs w (/v/ & /w/)',
    title: '咬唇音 v 与 圆唇音 w',
    subtitle: '告别把 very 读成 "wery" 的典型习惯',
    emoji: '👄',
    mouthTip:
      '发 /v/ 时上牙齿轻轻碰住下嘴唇内侧，吹气同时声带震动（能感觉到下唇麻麻的）；发 /w/ 时双唇向前撮成小圆圈，牙齿完全不碰嘴唇。',
    chineseAnalogy:
      '中文普通话没有 /v/ 这个音，只有接近 /w/ 的“乌/我”。所以很多朋友会把 very nice 读成 "wery nice"，把 vest（背心）读成 west（西方）。记住：看见 v，上牙轻咬下唇！',
    commonMistake: '常见误区：所有 v 都发成 w，例如把 love 读成 "lo-wu"，把 video 读成 "wideo"。',
    examples: [
      { word: 'very', ipa: '/ˈveri/', zh: '非常（咬唇 /v/）', pairWord: 'wary', pairIpa: '/ˈweri/', pairZh: '谨慎的（圆唇 /w/）' },
      { word: 'vest', ipa: '/vest/', zh: '背心（咬唇 /v/）', pairWord: 'west', pairIpa: '/west/', pairZh: '西方（圆唇 /w/）' },
      { word: 'vine', ipa: '/vaɪn/', zh: '藤蔓（咬唇 /v/）', pairWord: 'wine', pairIpa: '/waɪn/', pairZh: '葡萄酒（圆唇 /w/）' },
      { word: 'love', ipa: '/lʌv/', zh: '爱（词尾轻咬下唇）', pairWord: 'five', pairIpa: '/faɪv/', pairZh: '数字五（词尾咬唇）' },
    ],
    practiceSentence: {
      en: 'We have five very warm vests.',
      ipa: '/wiː hæv faɪv ˈveri wɔːrm vests/',
      zh: '我们有五件非常暖和的背心。',
    },
    contrastQuiz: {
      prompt: '听一听示范单词，分辨它是咬唇音 /v/ 还是圆唇音 /w/：',
      audioA: 'vest',
      audioB: 'west',
      targetAudio: 'vest',
      targetMeaning: '背心（咬唇 /v/）',
      options: [
        { word: 'vest', zh: '背心（上牙咬下唇）', ipa: '/vest/' },
        { word: 'west', zh: '西方（双唇撮圆）', ipa: '/west/' },
      ],
      tip: 'vest 开头有一点“摩擦震动感”；west 开头则滑顺地像“乌-爱斯特”。',
    },
  },
  {
    id: 'vowels',
    symbol: '长元音 vs 短元音',
    title: '长元音与短元音对比',
    subtitle: '长短和口型不对，绵羊 sheep 会变成轮船 ship',
    emoji: '🎵',
    mouthTip:
      '英语长短元音不只是“时间长短”不同，口型紧张度也不同！比如 /iː/（sheep）嘴角向两边用力咧开像微笑；短元音 /ɪ/（ship）口型放松、短促有力收住。',
    chineseAnalogy:
      '/iː/ 像微笑着拉长“衣——”；/ɪ/ 则是口型略开、介于“衣”和“哎”之间的短音。同理 /uː/（food）嘴撅紧，/ʊ/（foot）嘴唇微松短收。',
    commonMistake: '常见误区：只拖长不改口型，导致 sit 听起来像 seat，或者 full 听起来像 fool。',
    examples: [
      { word: 'sheep', ipa: '/ʃiːp/', zh: '绵羊（长音咧嘴）', pairWord: 'ship', pairIpa: '/ʃɪp/', pairZh: '轮船（短音放松）' },
      { word: 'seat', ipa: '/siːt/', zh: '座位（长音 /iː/）', pairWord: 'sit', pairIpa: '/sɪt/', pairZh: '坐下（短音 /ɪ/）' },
      { word: 'food', ipa: '/fuːd/', zh: '食物（长圆 /uː/）', pairWord: 'foot', pairIpa: '/fʊt/', pairZh: '脚（短松 /ʊ/）' },
      { word: 'car', ipa: '/kɑːr/', zh: '汽车（张大 /ɑː/）', pairWord: 'cup', pairIpa: '/kʌp/', pairZh: '杯子（短 /ʌ/）' },
    ],
    practiceSentence: {
      en: 'Please take a seat and see the big ship.',
      ipa: '/pliːz teɪk ə siːt ænd siː ðə bɪɡ ʃɪp/',
      zh: '请入座，看看那艘大轮船。',
    },
    contrastQuiz: {
      prompt: '听一遍示范音，选出对应的单词（注意区分咧嘴长音 /iː/ 和短促放松音 /ɪ/）：',
      audioA: 'sheep',
      audioB: 'ship',
      targetAudio: 'sheep',
      targetMeaning: '绵羊（长元音 /iː/）',
      options: [
        { word: 'sheep', zh: '绵羊（长元音 /iː/）', ipa: '/ʃiːp/' },
        { word: 'ship', zh: '轮船（短元音 /ɪ/）', ipa: '/ʃɪp/' },
      ],
      tip: 'sheep 的元音拉得更长更紧；ship 非常短促干脆，几乎一闪而过。',
    },
    quizVariants: [
      {
        prompt: '听一听示范音，区分“座位 seat”和“坐下 sit”：',
        targetAudio: 'sit',
        targetMeaning: '坐下（短元音 /ɪ/）',
        options: [
          { word: 'seat', zh: '座位（长音咧嘴 /iː/）', ipa: '/siːt/' },
          { word: 'sit', zh: '坐下（短促放松 /ɪ/）', ipa: '/sɪt/' },
        ],
        tip: 'sit 干脆利落收尾，不像 seat 那样拉长。',
      },
    ],
  },
  {
    id: 'stress',
    symbol: '重音 (Word & Sentence Stress)',
    title: '单词重音与句子重音',
    subtitle: '找准强弱节拍，英语立刻不“平”不“机械”',
    emoji: '🥁',
    mouthTip:
      '英语不是每个音节都一样响亮！重读音节要“音高更高、声音更响、稍微拉长”，非重读音节要“轻、快、弱化（常读成 /ə/ 呃）”。',
    chineseAnalogy:
      '就像唱歌打节拍“DA-da”或“da-DA”。比如 banana 是 ba-NA-na（中间最响），而不是“巴-那-那”三个字一样重；句子里只重读实词（名词/动词/形容词），虚词（to/a/the/in）轻轻带过。',
    commonMistake: '常见误区：每个音节、每个单词均等用力，听起来像机器人逐字念，别人反而抓不到重点。',
    examples: [
      { word: 'hotel', ipa: '/hoʊˈTEL/', zh: '酒店（重音在后！不是 HO-tel）' },
      { word: 'banana', ipa: '/bəˈNÆnə/', zh: '香蕉（中间 NA 最重，前后轻带）' },
      { word: 'coffee', ipa: '/ˈKƆːfi/', zh: '咖啡（重音在前 COF）' },
      { word: 'record', ipa: '/ˈrekərd/ vs /rɪˈkɔːrd/', zh: '名词“记录”在前，动词“录制”在后' },
    ],
    practiceSentence: {
      en: 'I WANT a CUP of HOT COFfee at the hoTEL.',
      ipa: '/aɪ ˈwɑːnt ə ˈkʌp əv ˈhɑːt ˈkɔːfi æt ðə hoʊˈtel/',
      zh: '我想在酒店来一杯热咖啡。（大写重读，小写轻读）',
    },
    contrastQuiz: {
      prompt: '听一听 hotel 的读音，它的重音位置在哪里？',
      audioA: 'hotel',
      audioB: 'coffee',
      targetAudio: 'hotel',
      targetMeaning: '重音在第二个音节 ho-TEL',
      options: [
        { word: 'hotel', zh: '重音在后：ho-TEL（第二个音节响）', ipa: '/hoʊˈtel/' },
        { word: 'coffee', zh: '重音在前：COF-fee（第一个音节响）', ipa: '/ˈkɔːfi/' },
      ],
      tip: '注意听 "ho-" 比较轻短，"-TEL" 明显抬高拉长；而 coffee 则是前重后轻。',
    },
  },
  {
    id: 'intonation',
    symbol: '语调 (Rising ↗ & Falling ↘)',
    title: '升调与降调（礼貌与语气秘密）',
    subtitle: '一句同样的话，用升调和降调听起来礼貌度完全不同',
    emoji: '📈',
    mouthTip:
      '一般陈述句、感叹句和特殊疑问句（What/Where/How）结尾用降调 ↘（显得肯定、真诚）；一般疑问句（Yes/No 问句）和客气确认（Excuse me? / Really?）结尾用升调 ↗。',
    chineseAnalogy:
      '就像中文里说“真的吗↗？”尾音往上扬表示询问和友好；而说“好的，谢谢↘。”尾音稳稳落下来表示确定和礼貌结束。',
    commonMistake: '常见误区：问路时把 "Excuse me?" 用力往下压变成命令语气，或陈述句尾音一直飘上去显得不自信。',
    examples: [
      { word: 'Excuse me? ↗', ipa: '升调上扬', zh: '请问一下？（柔和礼貌引起注意）' },
      { word: 'Is this seat free? ↗', ipa: 'Yes/No 疑问句升调', zh: '这个座位有人吗？' },
      { word: 'Nice to meet you. ↘', ipa: '陈述句降调', zh: '很高兴认识你。（真诚自然）' },
      { word: 'Where is the exit? ↘', ipa: 'Wh-疑问句通常降调', zh: '请问出口在哪里？' },
    ],
    practiceSentence: {
      en: 'Excuse me? ↗ Could you help me? ↗ Thank you very much. ↘',
      ipa: '前两句句尾上扬 ↗，最后一句稳稳降落 ↘',
      zh: '请问一下？能帮我个忙吗？非常感谢您。',
    },
    contrastQuiz: {
      prompt: '听一听下面这句英文，感受句尾语调：',
      audioA: 'Are you ready?',
      audioB: 'I am ready.',
      targetAudio: 'Are you ready?',
      targetMeaning: '一般疑问句，句尾轻轻上扬 ↗',
      options: [
        { word: 'Are you ready?', zh: '一般疑问句 · 句尾升调 ↗', ipa: '询问准备好了吗' },
        { word: 'I am ready.', zh: '陈述句 · 句尾降调 ↘', ipa: '肯定回答准备好了' },
      ],
      tip: '听 "ready" 的最后一个音节：问句尾音向上挑起，陈述句尾音稳稳落下。',
    },
  },
  {
    id: 'syllables',
    symbol: '音节划分 (Syllables)',
    title: '音节划分与拍手数节拍',
    subtitle: '长单词不怕记：数一数有几个元音“响核”，一拍一拍拆开读',
    emoji: '👏',
    mouthTip:
      '每个音节的核心就是一个“元音”。看到长单词不要慌，从元音位置拆成小块（wa-ter 两拍，ba-na-na 三拍，to-mor-row 三拍），拍手跟着节拍读就会非常稳！',
    chineseAnalogy:
      '有点像中文里按汉字一字一拍拼出来：wa-ter 就像“沃-特”（2 拍），hos-pi-tal 就像“霍斯-皮-托”（3 拍）。注意别漏掉中间轻读的小音节，也别把一个音节拆成两半。',
    commonMistake: '常见误区：把 vegetable 误读成 4 个音节，其实只读 3 拍 /ˈvedʒ-tə-bl/；把 banana 三拍读得一样长。',
    examples: [
      { word: 'wa·ter', ipa: '/ˈwɔː·tər/ (2拍)', zh: '水（前重后轻 2 个音节）', pairWord: 'ba·na·na', pairIpa: '/bə·ˈnæ·nə/ (3拍)', pairZh: '香蕉（中间重读 3 音节）' },
      { word: 'to·mor·row', ipa: '/tə·ˈmɔː·roʊ/ (3拍)', zh: '明天（中间重读）', pairWord: 'yes·ter·day', pairIpa: '/ˈjes·tər·deɪ/ (3拍)', pairZh: '昨天（开头重读）' },
      { word: 'hos·pi·tal', ipa: '/ˈhɑːs·pɪ·tl/ (3拍)', zh: '医院（三拍清晰）', pairWord: 'af·ter·noon', pairIpa: '/ˌæf·tər·ˈnuːn/ (3拍)', pairZh: '下午（尾拍最重）' },
      { word: 'veg·e·ta·ble', ipa: '/ˈvedʒ·tə·bl/ (实际3拍)', zh: '蔬菜（第二个 e 省略不读）' },
    ],
    practiceSentence: {
      en: 'I will buy water and bananas tomorrow afternoon.',
      ipa: 'wa·ter(2) / ba·na·nas(3) / to·mor·row(3) / af·ter·noon(3)',
      zh: '我明天下午要去买水和香蕉。（跟着拍手数音节）',
    },
    contrastQuiz: {
      prompt: '听一听示范单词，分辨它的音节节拍数量：',
      audioA: 'banana',
      audioB: 'water',
      targetAudio: 'banana',
      targetMeaning: '3 个音节：ba-NA-na',
      options: [
        { word: 'banana', zh: '3 拍（ba-NA-na，中间重读）', ipa: '/bəˈnænə/' },
        { word: 'water', zh: '2 拍（WA-ter，前重后轻）', ipa: '/ˈwɔːtər/' },
      ],
      tip: 'banana 有三拍节奏（轻-重-轻）；water 只有两拍（重-轻）。',
    },
  },
  {
    id: 'final_consonants',
    symbol: '词尾辅音 (Final Consonants)',
    title: '词尾辅音轻轻收住（不乱加“呃”）',
    subtitle: '把 bus / book / good 收干净，告别“中式拖尾呃”',
    emoji: '✋',
    mouthTip:
      '英语单词经常以辅音字母结尾（如 -p, -t, -k, -d, -s）。发音时舌头或嘴唇到位后“轻收、点到为止”，声带不额外再吐出一个“呃 /ə/”音！',
    chineseAnalogy:
      '中文拼音几乎都以元音结尾，所以习惯把 book 读成“布-克”，bus 读成“巴-斯”，good 读成“古-德”。记住：结尾的 -k/-t/-d 只做嘴型或轻吐一丝气，立刻闭音！',
    commonMistake: '常见误区：把 good morning 读成 "gu-de morning"，把 big bag 读成 "bi-ge ba-ge"。',
    examples: [
      { word: 'book', ipa: '/bʊk/', zh: '书（词尾 /k/ 轻收，不读“布克”）', pairWord: 'bag', pairIpa: '/bæɡ/', pairZh: '包（词尾 /ɡ/ 轻收）' },
      { word: 'cup', ipa: '/kʌp/', zh: '杯子（双唇一抿即止）', pairWord: 'bus', pairIpa: '/bʌs/', pairZh: '公交（/s/ 气流轻收）' },
      { word: 'good', ipa: '/ɡʊd/', zh: '好的（舌尖轻点上牙龈即止）', pairWord: 'food', pairIpa: '/fuːd/', pairZh: '食物（不加“德”）' },
      { word: 'desk', ipa: '/desk/', zh: '书桌（/sk/ 连起来轻收）', pairWord: 'bed', pairIpa: '/bed/', pairZh: '床（对比 bet）' },
    ],
    practiceSentence: {
      en: 'Put the good book and red cup on the desk.',
      ipa: 'good / book / red / cup / desk 词尾全部干脆收住',
      zh: '把这本好书和红杯子放到书桌上。',
    },
    contrastQuiz: {
      prompt: '听一遍示范音，选出你听到的正确单词（注意词尾辅音收音不同）：',
      audioA: 'cup',
      audioB: 'bus',
      targetAudio: 'cup',
      targetMeaning: '杯子（双唇闭住轻收 /p/）',
      options: [
        { word: 'cup', zh: '杯子（词尾闭唇 /p/）', ipa: '/kʌp/' },
        { word: 'bus', zh: '公交车（词尾嘶声 /s/）', ipa: '/bʌs/' },
      ],
      tip: 'cup 收尾双唇突然抿紧；bus 收尾是短促的平舌气流声 /s/。',
    },
  },
  {
    id: 'plural_s_es',
    symbol: '-s / -es 词尾读音',
    title: '名词复数与三单 -s / -es 三种读音',
    subtitle: '清读 /s/、浊读 /z/、遇嘶声加一拍 /ɪz/',
    emoji: '➕',
    mouthTip:
      '规则其实很顺嘴：1) 清辅音后读 /s/（books, cups）；2) 浊辅音和元音后声带不停，自然带出 /z/（bags, pens, apples）；3) 本身就是 s/x/sh/ch/ge 结尾时必须读成 /ɪz/（buses, boxes, watches）！',
    chineseAnalogy:
      '不用死记表格，靠喉咙震动就懂：摸着喉咙说 bag（声带震），顺势加上去的 s 也跟着震成 /z/；摸着喉咙说 book（声带停），顺势吹气就是 /s/；bus 本身结尾已经是“丝”，再加一个音自然要隔开读 bus-es（两拍）。',
    commonMistake: '常见误区：所有 -s 都一律读成重重的 /s/，或者把 boxes 漏读成单数 box。',
    examples: [
      { word: 'books / cups', ipa: '/bʊks/ · /kʌps/', zh: '清辅音后读 /s/', pairWord: 'bags / pens', pairIpa: '/bæɡz/ · /penz/', pairZh: '浊辅音后读 /z/' },
      { word: 'days / apples', ipa: '/deɪz/ · /ˈæplz/', zh: '元音与 /l/ 后读 /z/' },
      { word: 'bus·es', ipa: '/ˈbʌsɪz/', zh: '-s 结尾加 -es 读 /ɪz/（变两拍）', pairWord: 'box·es', pairIpa: '/ˈbɑːksɪz/', pairZh: '-x 结尾加 -es 读 /ɪz/' },
      { word: 'watch·es', ipa: '/ˈwɑːtʃɪz/', zh: '-ch 结尾加 -es 读 /ɪz/' },
    ],
    practiceSentence: {
      en: 'Two cups, three bags, and two buses.',
      ipa: 'cups (/s/) · bags (/z/) · buses (/ɪz/)',
      zh: '两个杯子、三个包和两辆公交车。（一分钟集齐三种 -s 读音）',
    },
    contrastQuiz: {
      prompt: '听一听 buses 的读音，注意末尾多了哪一个音节？',
      audioA: 'buses',
      audioB: 'books',
      targetAudio: 'buses',
      targetMeaning: '多了一个 /ɪz/ 音节，读成两拍 bus-es',
      options: [
        { word: 'buses', zh: '读作 /ˈbʌsɪz/（两拍，因为原词以 s 结尾）', ipa: '/ˈbʌsɪz/' },
        { word: 'books', zh: '读作 /bʊks/（仍是一拍，清辅音后读 /s/）', ipa: '/bʊks/' },
      ],
      tip: 's / x / ch / sh 结尾加 -es 都会多出一拍 /ɪz/，听起来非常明显。',
    },
  },
  {
    id: 'past_ed',
    symbol: '-ed 过去式词尾读音',
    title: '过去式 -ed 的三种自然读音',
    subtitle: '绝不把 worked 读成 "wor-ki-de" 两拍！',
    emoji: '⏮️',
    mouthTip:
      '过去式 -ed 大多数时候不单独占一拍！1) 清辅音后读 /t/（worked, liked）；2) 浊辅音和元音后读 /d/（played, lived）；3) 只有词尾原本是 t 或 d 时，才必须读成 /ɪd/（wanted, needed）！',
    chineseAnalogy:
      '最省力的记忆法：只要单词结尾不是 t 或 d，千万不要把 -ed 读成“伊德”！worked 仍是一拍（work+t），played 仍是一拍（play+d）；只有 want-ed、need-ed 为了把两个 t/d 音分开才读两拍！',
    commonMistake: '常见误区：见到 -ed 就读“伊德”，把 worked 读成 "work-id"，把 liked 读成 "like-id"。',
    examples: [
      { word: 'worked / liked', ipa: '/wɜːrkt/ · /laɪkt/', zh: '清辅音后轻收 /t/（仍为一拍）', pairWord: 'helped / cooked', pairIpa: '/helpt/ · /kʊkt/', pairZh: '都是单音节轻收 /t/' },
      { word: 'played / lived', ipa: '/pleɪd/ · /lɪvd/', zh: '元音/浊辅音后轻收 /d/', pairWord: 'called / smiled', pairIpa: '/kɔːld/ · /smaɪld/', pairZh: '轻收 /d/ 不多加音节' },
      { word: 'want·ed', ipa: '/ˈwɑːntɪd/', zh: 't 结尾加 -ed 读 /ɪd/（两拍）', pairWord: 'need·ed', pairIpa: '/ˈniːdɪd/', pairZh: 'd 结尾加 -ed 读 /ɪd/（两拍）' },
    ],
    practiceSentence: {
      en: 'I worked hard, played well, and needed rest.',
      ipa: 'worked (/t/) · played (/d/) · needed (/ɪd/)',
      zh: '我努力工作了、玩得很开心，现在需要休息。（集齐三种 -ed）',
    },
    contrastQuiz: {
      prompt: '听一遍发音，哪一个词的 -ed 真正多读了一拍 /ɪd/？',
      audioA: 'wanted',
      audioB: 'worked',
      targetAudio: 'wanted',
      targetMeaning: '原词以 t 结尾，读两拍 want-ed (/ɪd/)',
      options: [
        { word: 'wanted', zh: '两拍 /ˈwɑːntɪd/（因为原词以 t 结尾）', ipa: '/ˈwɑːntɪd/' },
        { word: 'worked', zh: '一拍 /wɜːrkt/（清辅音 k 后轻收 /t/）', ipa: '/wɜːrkt/' },
      ],
      tip: 'worked 结尾干脆利落只有一拍；wanted 可以清晰听到后面的 /ɪd/。',
    },
  },
];

