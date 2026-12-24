import { SpeakingScenario } from '../types';

export const SCENARIOS_EXPANSION: SpeakingScenario[] = [
  {
    id: 'repair_misunderstanding',
    title: '听不懂与请求重复',
    emoji: '👂',
    description: '当没听清或语速太快时，学会礼貌请对方重复、放慢或解释。',
    roleA: '外籍同事 David',
    roleB: '你',
    coreWords: [
      { word: 'pardon', ipa: '/ˈpɑːrdn/', meaning: '原谅 / 请重复' },
      { word: 'repeat', ipa: '/rɪˈpiːt/', meaning: '重复' },
      { word: 'slow', ipa: '/sloʊ/', meaning: '慢的' },
    ],
    corePhrases: [
      { en: 'Pardon me? I did not catch that.', ipa: '/ˈpɑːrdn miː aɪ dɪd nɑːt kætʃ ðæt/', zh: '请再说一遍？我没听清。' },
      { en: 'Could you speak a little slower?', ipa: '/kʊd juː spiːk ə ˈlɪtl ˈsloʊər/', zh: '请问能说慢一点吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: 'David', avatar: '👨‍💼', en: 'We need to submit the quarterly report by Friday morning.', ipa: '/wiː niːd tuː səbˈmɪt ðə ˈkwɔːrtərli rɪˈpɔːrt baɪ ˈfraɪdeɪ ˈmɔːrnɪŋ/', zh: '我们需要在周五早上前提交季度报告。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Pardon me? I did not catch that. Could you speak slower?', ipa: '/ˈpɑːrdn miː aɪ dɪd nɑːt kætʃ ðæt kʊd juː spiːk ˈsloʊər/', zh: '请再说一遍？我没听清。能说慢一点吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'We need to submit the quarterly report by Friday morning.',
        npcIpa: '/wiː niːd tuː səbˈmɪt ðə ˈkwɔːrtərli rɪˈpɔːrt baɪ ˈfraɪdeɪ ˈmɔːrnɪŋ/',
        npcZh: '我们需要在周五早上前提交季度报告。',
        options: [
          { en: 'Pardon me? Could you repeat that slowly?', zh: '请再说一遍？你能慢一点重复吗？', isBest: true, feedbackZh: '非常完美！礼貌又清晰地请求对方重复。' },
          { en: 'Give me money.', zh: '给我钱。', isBest: false, feedbackZh: '答非所问哦！对方是在讲提交报告的时间。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Could you please ',
      templateAfter: '?',
      zhBefore: '请问你能',
      options: [
        { en: 'speak a little slower', zh: '说慢一点' },
        { en: 'repeat that again', zh: '再重复一遍' },
        { en: 'spell your name', zh: '拼写你的名字' },
      ],
    },
  },
  {
    id: 'digital_life',
    title: '数字化生活与扫码',
    emoji: '📱',
    description: '体验扫码点餐、使用手机软件与网购快递的现代英语。',
    roleA: '餐厅服务员',
    roleB: '你',
    coreWords: [
      { word: 'code', ipa: '/koʊd/', meaning: '代码 / 二维码' },
      { word: 'scan', ipa: '/skæn/', meaning: '扫描' },
      { word: 'app', ipa: '/æp/', meaning: '手机软件' },
    ],
    corePhrases: [
      { en: 'Scan the QR code to pay.', ipa: '/skæn ðə kjuː ɑːr koʊd tuː peɪ/', zh: '扫二维码支付。' },
      { en: 'Can I order food using this app?', ipa: '/kæn aɪ ˈɔːrdər fuːd ˈjuːzɪŋ ðɪs æp/', zh: '能用这个软件点餐吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '服务员', avatar: '🧑‍🍳', en: 'Good evening! Please scan the QR code on the table to order.', ipa: '/ɡʊd ˈiːvnɪŋ pliːz skæn ðə kjuː ɑːr koʊd ɑːn ðə ˈteɪbl tuː ˈɔːrdər/', zh: '晚上好！请扫描桌上的二维码点餐。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Got it. Is free Wi-Fi available here?', ipa: '/ɡɑːt ɪt ɪz friː ˈwaɪ faɪ əˈveɪləbl hɪr/', zh: '明白了。这里有免费 Wi-Fi 吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Please scan the QR code on the table to order.',
        npcIpa: '/pliːz skæn ðə kjuː ɑːr koʊd ɑːn ðə ˈteɪbl tuː ˈɔːrdər/',
        npcZh: '请扫描桌上的二维码点餐。',
        options: [
          { en: 'Got it, let me scan the code now.', zh: '明白了，我现在扫码。', isBest: true, feedbackZh: '极为地道自然！' },
          { en: 'Where is the airport?', zh: '机场在哪里？', isBest: false, feedbackZh: '这和餐厅点餐无关哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Please ',
      templateAfter: ' to order food.',
      zhBefore: '请',
      options: [
        { en: 'scan the code', zh: '扫码' },
        { en: 'use this app', zh: '使用这个软件' },
      ],
    },
  },
  {
    id: 'changing_plans',
    title: '更改计划与推迟会议',
    emoji: '⏳',
    description: '当突发急事或天气变化时，学会礼貌取消或推迟行程。',
    roleA: '合伙人 Lisa',
    roleB: '你',
    coreWords: [
      { word: 'cancel', ipa: '/ˈkænsl/', meaning: '取消' },
      { word: 'postpone', ipa: '/poʊˈspoʊn/', meaning: '推迟' },
      { word: 'schedule', ipa: '/ˈskedʒuːl/', meaning: '日程' },
    ],
    corePhrases: [
      { en: 'Can we postpone the meeting?', ipa: '/kæn wiː poʊˈspoʊn ðə ˈmiːɪŋ/', zh: '我们能推迟会议吗？' },
      { en: 'Let us reschedule our appointment.', ipa: '/let ˈʌs ˌriːˈskedʒuːl ˈaʊər əˈpɔɪntmənt/', zh: '我们重新安排预约吧。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Lisa', avatar: '👩‍💻', en: 'Are we still meeting at two o\'clock today?', ipa: '/ɑːr wiː stɪl ˈmiːɪŋ æt tuː əˈklɑːk təˈdeɪ/', zh: '我们今天两点钟照常开会吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Something urgent came up. Can we postpone it to tomorrow?', ipa: '/ˈsʌmθɪŋ ˈɜːrdʒənt keɪm ʌp kæn wiː poʊˈspoʊn ɪt tuː təˈmɑːroʊ/', zh: '我遇到了急事。能把会议推迟到明天吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Can we meet at two o\'clock?',
        npcIpa: '/kæn wiː miːt æt tuː əˈklɑːk/',
        npcZh: '我们两点钟能见面吗？',
        options: [
          { en: 'I am busy. Can we postpone it?', zh: '我很忙，能推迟吗？', isBest: true, feedbackZh: '非常符合临时变更计划的商务场景！' },
          { en: 'I love you.', zh: '我爱你。', isBest: false, feedbackZh: '用在这里不太合适哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Can we postpone the meeting to ',
      templateAfter: '?',
      zhBefore: '我们可以把会议推迟到',
      options: [
        { en: 'tomorrow morning', zh: '明天早上' },
        { en: 'next Monday', zh: '下周一' },
        { en: 'this afternoon', zh: '今天下午' },
      ],
    },
  },
  {
    id: 'dietary_preferences',
    title: '饮食偏好与过敏忌口',
    emoji: '🥗',
    description: '在餐厅清楚告知素食需求或坚果花生过敏原，吃得安心。',
    roleA: '餐厅服务员',
    roleB: '你',
    coreWords: [
      { word: 'allergy', ipa: '/ˈælərdʒi/', meaning: '过敏' },
      { word: 'vegetarian', ipa: '/ˌvedʒəˈteriən/', meaning: '素食者' },
      { word: 'nuts', ipa: '/nʌts/', meaning: '坚果' },
    ],
    corePhrases: [
      { en: 'I am a vegetarian.', ipa: '/aɪ əm ə ˌvedʒəˈteriən/', zh: '我是素食主义者。' },
      { en: 'I have a food allergy to nuts.', ipa: '/aɪ hæv ə fuːd ˈælərdʒi tuː nʌts/', zh: '我对坚果过敏。' },
    ],
    dialogue: [
      { speaker: 'A', name: '服务员', avatar: '🧑‍🍳', en: 'Does anyone have any food allergies at the table?', ipa: '/dʌz ˈeniwʌn hæv ˈeni fuːd ˈælərdʒiz æt ðə ˈteɪbl/', zh: '请问桌上有人有食物过敏吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes, I am a vegetarian and I have a food allergy to nuts.', ipa: '/jes aɪ əm ə ˌvedʒəˈteriən ænd aɪ hæv ə fuːd ˈælərdʒi tuː nʌts/', zh: '有的，我是素食者，而且我对坚果过敏。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Does this dish contain peanuts?',
        npcIpa: '/dʌz ðɪs dɪʃ kənˈteɪn ˈpiːnʌts/',
        npcZh: '这道菜含有花生吗？',
        options: [
          { en: 'Please check, I have a food allergy to nuts.', zh: '请核对一下，我对坚果过敏。', isBest: true, feedbackZh: '保护自身健康的极其重要表达！' },
          { en: 'I want two tickets.', zh: '我要两张票。', isBest: false, feedbackZh: '这里是餐厅点餐问过敏哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I have a food allergy to ',
      templateAfter: '.',
      zhBefore: '我对',
      options: [
        { en: 'peanuts', zh: '花生' },
        { en: 'seafood', zh: '海鲜' },
        { en: 'dairy', zh: '奶制品' },
      ],
    },
  },
  {
    id: 'product_issue',
    title: '商品破损与退款换货',
    emoji: '🛍️',
    description: '网购或商场买到损坏商品时，学会礼貌申请退款或换货。',
    roleA: '客服人员',
    roleB: '你',
    coreWords: [
      { word: 'broken', ipa: '/ˈbroʊkən/', meaning: '损坏的' },
      { word: 'refund', ipa: '/ˈriːfʌnd/', meaning: '退款' },
      { word: 'exchange', ipa: '/ɪksˈtʃeɪndʒ/', meaning: '更换' },
    ],
    corePhrases: [
      { en: 'This item is broken.', ipa: '/ðɪs ˈaɪtəm ɪz ˈbroʊkən/', zh: '这件商品坏了。' },
      { en: 'Can I get a refund or exchange?', ipa: '/kæn aɪ get ə ˈriːfʌnd ɔːr ɪksˈtʃeɪndʒ/', zh: '我可以退款还是换货？' },
    ],
    dialogue: [
      { speaker: 'A', name: '客服', avatar: '👩‍💼', en: 'Hello! How can I assist you with your order today?', ipa: '/həˈloʊ haʊ kən aɪ əˈsɪst juː wɪð jʊr ˈɔːrdər təˈdeɪ/', zh: '您好！今天有什么我可以帮您的订单？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'This item arrived broken. Can I get a full refund?', ipa: '/ðɪs ˈaɪtəm əˈraɪvd ˈbroʊkən kæn aɪ get ə fʊl ˈriːfʌnd/', zh: '这件商品送来时是坏的。我可以全额退款吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'What seems to be the problem with the product?',
        npcIpa: '/wʌt siːmz tuː biː ðə ˈprɑːbləm wɪð ðə ˈprɑːdʌkt/',
        npcZh: '请问产品有什么问题吗？',
        options: [
          { en: 'It is broken, I want a refund.', zh: '它坏了，我想退款。', isBest: true, feedbackZh: '直接点出问题并提出诉求，简洁有力！' },
          { en: 'The weather is sunny.', zh: '天气很晴朗。', isBest: false, feedbackZh: '答非所问哦！' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'This item is broken. Can I get a ',
      templateAfter: '?',
      zhBefore: '商品坏了，我可以',
      options: [
        { en: 'refund', zh: '退款' },
        { en: 'replacement', zh: '换新' },
      ],
    },
  },
  {
    id: 'number_verification',
    title: '金额、电话与地址核对',
    emoji: '🔢',
    description: '结账、留电话或寄快递时，准确核对数字、金额与地址。',
    roleA: '前台工作人员',
    roleB: '你',
    coreWords: [
      { word: 'total', ipa: '/ˈtoʊtl/', meaning: '总数' },
      { word: 'address', ipa: '/ˈædres/', meaning: '地址' },
      { word: 'number', ipa: '/ˈnʌmbər/', meaning: '号码' },
    ],
    corePhrases: [
      { en: 'What is the total price?', ipa: '/wʌt ɪz ðə ˈtoʊtl praɪs/', zh: '总价格是多少？' },
      { en: 'Could you double check the address?', ipa: '/kʊd juː ˈdʌbl tʃek ði ˈædres/', zh: '能仔细核对地址吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '前台', avatar: '🧑‍💼', en: 'Your room is confirmed. Please verify your phone number.', ipa: '/jʊr ruːm ɪz kənˈfɜːrmd pliːz ˈverɪfaɪ jʊr foʊn ˈnʌmbər/', zh: '您的房间已确认。请核对您的电话号码。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Sure, my number is 555-0192. What is the total price?', ipa: '/ʃʊr maɪ ˈnʌmbər ɪz wʌt ɪz ðə ˈtoʊtl praɪs/', zh: '好的，我的号码是 555-0192。总价格是多少？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Please check your delivery address.',
        npcIpa: '/pliːz tʃek jʊr dɪˈlɪvəri ˈædres/',
        npcZh: '请核对您的收货地址。',
        options: [
          { en: 'Everything is correct. Thank you!', zh: '一切都对。谢谢你！', isBest: true, feedbackZh: '核对无误后的标准礼貌回复！' },
          { en: 'I want to sleep.', zh: '我想睡觉。', isBest: false, feedbackZh: '这里是在核对快递地址哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'My phone number is ',
      templateAfter: '.',
      zhBefore: '我的电话号码是',
      options: [
        { en: '555-0192', zh: '555-0192' },
        { en: '138-0013-8000', zh: '138-0013-8000' },
      ],
    },
  },
  {
    id: 'pharmacy_health',
    title: '药店买药与描述症状',
    emoji: '💊',
    description: '感冒、发烧、咳嗽或头痛时，学会向药剂师准确描述症状并询问用法。',
    roleA: '药剂师',
    roleB: '你',
    coreWords: [
      { word: 'fever', ipa: '/ˈfiːvər/', meaning: '发烧' },
      { word: 'cough', ipa: '/kɔːf/', meaning: '咳嗽' },
      { word: 'headache', ipa: '/ˈhedeɪk/', meaning: '头痛' },
    ],
    corePhrases: [
      { en: 'Do you have anything for a cough?', ipa: '/duː juː hæv ˈeniθɪŋ fɔːr ə kɔːf/', zh: '请问有治咳嗽的药吗？' },
      { en: 'How often should I take this?', ipa: '/haʊ ˈɔːfn ʃʊd aɪ teɪk ðɪs/', zh: '这个药我应该多久吃一次？' },
    ],
    dialogue: [
      { speaker: 'A', name: '药剂师', avatar: '🧑‍⚕️', en: 'Hello! What symptoms are you having today?', ipa: '/həˈloʊ wʌt ˈsɪmptəmz ɑːr juː ˈhævɪŋ təˈdeɪ/', zh: '您好！您今天有什么症状呢？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I have a slight fever and a bad headache. Do you have anything for it?', ipa: '/aɪ hæv ə slaɪt ˈfiːvər ænd ə bæd ˈhedeɪk duː juː hæv ˈeniθɪŋ fɔːr ɪt/', zh: '我有点低烧，而且头痛得厉害。有对症的药吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Are you allergic to any medicine?',
        npcIpa: '/ɑːr juː əˈlɜːrdʒɪk tuː ˈeni ˈmedɪsn/',
        npcZh: '您对任何药物过敏吗？',
        options: [
          { en: 'No, I have no allergies. How often should I take it?', zh: '没有过敏。请问这个药多久吃一次？', isBest: true, feedbackZh: '清晰又实用，主动确认了过敏情况与服药频率！' },
          { en: 'Yes, I like coffee.', zh: '是的，我喜欢咖啡。', isBest: false, feedbackZh: '对方问的是药物过敏情况哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Do you have anything for a ',
      templateAfter: '?',
      zhBefore: '请问有治……的药吗？',
      options: [
        { en: 'cough', zh: '咳嗽' },
        { en: 'headache', zh: '头痛' },
        { en: 'slight fever', zh: '低烧' },
      ],
    },
  },
  {
    id: 'renting_repair',
    title: '租房沟通与设施报修',
    emoji: '🏠',
    description: '询问房租水电、反映电梯故障或家电损坏并礼貌预约维修。',
    roleA: '房东 / 物业',
    roleB: '你',
    coreWords: [
      { word: 'rent', ipa: '/rent/', meaning: '租金' },
      { word: 'elevator', ipa: '/ˈelɪveɪtər/', meaning: '电梯' },
      { word: 'repair', ipa: '/rɪˈper/', meaning: '修理' },
    ],
    corePhrases: [
      { en: 'The air conditioner is not working.', ipa: '/ði er kənˈdɪʃənər ɪz nɑːt ˈwɜːrkɪŋ/', zh: '空调不工作了。' },
      { en: 'When can someone come to repair it?', ipa: '/wen kæn ˈsʌmwʌn kʌm tuː rɪˈper ɪt/', zh: '什么时候能有人来修呢？' },
    ],
    dialogue: [
      { speaker: 'A', name: '物业', avatar: '🧑‍🔧', en: 'Good morning! How can I help you with your apartment?', ipa: '/ɡʊd ˈmɔːrnɪŋ haʊ kæn aɪ help juː wɪð jʊr əˈpɑːrtmənt/', zh: '早上好！关于您的公寓有什么可以帮您？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hi, the elevator on floor five is out of order, and my sink needs repair.', ipa: '/haɪ ði ˈelɪveɪtər ɑːn flɔːr faɪv ɪz aʊt əv ˈɔːrdər ænd maɪ sɪŋk niːdz rɪˈper/', zh: '你好，五楼的电梯停运了，而且我的洗手池需要维修。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Can the repair worker visit tomorrow at 10 AM?',
        npcIpa: '/kæn ðə rɪˈper ˈwɜːrkər ˈvɪzɪt təˈmɑːroʊ æt ten eɪ em/',
        npcZh: '维修师傅明天上午十点过来可以吗？',
        options: [
          { en: 'Yes, I will be home tomorrow morning. Thank you!', zh: '可以，我明天早上在家。谢谢！', isBest: true, feedbackZh: '确认时间简洁礼貌！' },
          { en: 'I am allergic to nuts.', zh: '我对坚果过敏。', isBest: false, feedbackZh: '这里是在确认上门维修时间哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'The ',
      templateAfter: ' is not working.',
      zhBefore: '……坏了/不工作了。',
      options: [
        { en: 'elevator', zh: '电梯' },
        { en: 'Wi-Fi', zh: '无线网络' },
        { en: 'heating', zh: '暖气' },
      ],
    },
  },
  {
    id: 'making_appointment',
    title: '预约时间与电话确认',
    emoji: '📅',
    description: '预约牙医、剪发或线下办事时，学会说清想要的时间并礼貌改期。',
    roleA: '接待员',
    roleB: '你',
    coreWords: [
      { word: 'appointment', ipa: '/əˈpɔɪntmənt/', meaning: '预约' },
      { word: 'available', ipa: '/əˈveɪləbl/', meaning: '有空的' },
      { word: 'confirm', ipa: '/kənˈfɜːrm/', meaning: '确认' },
    ],
    corePhrases: [
      { en: 'I would like to make an appointment.', ipa: '/aɪ wʊd laɪk tuː meɪk ən əˈpɔɪntmənt/', zh: '我想预约一下。' },
      { en: 'Do you have anything available this Friday?', ipa: '/duː juː hæv ˈeniθɪŋ əˈveɪləbl ðɪs ˈfraɪdeɪ/', zh: '本周五还有空位吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '接待员', avatar: '💁', en: 'Sunny Dental Clinic, how may I help you?', ipa: '/ˈsʌni ˈdentl ˈklɪnɪk haʊ meɪ aɪ help juː/', zh: '阳光牙科诊所，请问有什么可以帮您？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hi, I would like to make an appointment for a check-up this week.', ipa: '/haɪ aɪ wʊd laɪk tuː meɪk ən əˈpɔɪntmənt fɔːr ə tʃek ʌp ðɪs wiːk/', zh: '你好，我想预约本周做一次检查。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'We have an opening on Thursday at 2:30 PM. Does that work for you?',
        npcIpa: '/wiː hæv ən ˈoʊpənɪŋ ɑːn ˈθɜːrzdeɪ æt tuː ˈθɜːrti piː em dʌz ðæt wɜːrk fɔːr juː/',
        npcZh: '我们周四下午两点半有空档。这个时间方便吗？',
        options: [
          { en: 'Yes, Thursday at 2:30 PM works great for me!', zh: '可以，周四下午两点半很合适！', isBest: true, feedbackZh: '用 works for me 确认时间非常地道！' },
          { en: 'Check, please.', zh: '请买单。', isBest: false, feedbackZh: '这句是餐厅结账时说的哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I would like to make an appointment for ',
      templateAfter: '.',
      zhBefore: '我想预约……',
      options: [
        { en: 'a haircut', zh: '剪头发' },
        { en: 'a check-up', zh: '检查身体' },
        { en: 'tomorrow afternoon', zh: '明天下午' },
      ],
    },
  },
  {
    id: 'job_interview',
    title: '英文面试自我介绍入门',
    emoji: '💼',
    description: '用简洁自信的短句介绍经历、优势与学习能力，轻松应对基础英文面试。',
    roleA: '面试官',
    roleB: '你',
    coreWords: [
      { word: 'interview', ipa: '/ˈɪntərvjuː/', meaning: '面试' },
      { word: 'teamwork', ipa: '/ˈtiːmwɜːrk/', meaning: '团队合作' },
      { word: 'improve', ipa: '/ɪmˈpruːv/', meaning: '提升' },
    ],
    corePhrases: [
      { en: 'Thank you for having me today.', ipa: '/θæŋk juː fɔːr ˈhævɪŋ miː təˈdeɪ/', zh: '谢谢今天给我这次面试机会。' },
      { en: 'I enjoy working with a team.', ipa: '/aɪ ɪnˈdʒɔɪ ˈwɜːrkɪŋ wɪð ə tiːm/', zh: '我喜欢团队协作。' },
    ],
    dialogue: [
      { speaker: 'A', name: '面试官', avatar: '👔', en: 'Welcome! Could you tell me a little bit about yourself?', ipa: '/ˈwelkəm kʊd juː tel miː ə ˈlɪtl bɪt əˈbaʊt jərˈself/', zh: '欢迎！能简单介绍一下你自己吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you for having me! I am a fast learner and I enjoy solving problems with a team.', ipa: '/θæŋk juː fɔːr ˈhævɪŋ miː aɪ æm ə fæst ˈlɜːrnər ænd aɪ ɪnˈdʒɔɪ ˈsɑːlvɪŋ ˈprɑːbləmz wɪð ə tiːm/', zh: '谢谢邀请！我学习很快，也很喜欢和团队一起解决问题。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Do you have any questions for us?',
        npcIpa: '/duː juː hæv ˈeni ˈkwestʃənz fɔːr ʌs/',
        npcZh: '你有什么问题想问我们吗？',
        options: [
          { en: 'Yes, what does a normal day look like in this role?', zh: '有的，这个岗位平时的一天大概是怎么样的？', isBest: true, feedbackZh: '非常专业且真诚的面试反问！' },
          { en: 'Where is the bathroom?', zh: '洗手间在哪里？', isBest: false, feedbackZh: '正式反问环节建议问岗位职责或团队协作方式。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I am good at ',
      templateAfter: '.',
      zhBefore: '我擅长……',
      options: [
        { en: 'teamwork', zh: '团队合作' },
        { en: 'solving problems', zh: '解决问题' },
        { en: 'learning new tools', zh: '学习新工具' },
      ],
    },
  },
  {
    id: 'bank_account',
    title: '银行办卡与换汇',
    emoji: '🏦',
    description: '学会在银行办理开户、查询余额、兑换外币和挂失银行卡。',
    roleA: '银行柜员',
    roleB: '你',
    coreWords: [
      { word: 'account', ipa: '/əˈkaʊnt/', meaning: '账户' },
      { word: 'currency', ipa: '/ˈkɜːrənsi/', meaning: '货币' },
      { word: 'balance', ipa: '/ˈbæləns/', meaning: '余额' },
    ],
    corePhrases: [
      { en: 'I would like to exchange some currency.', ipa: '/aɪ wʊd laɪk tuː ɪksˈtʃeɪndʒ sʌm ˈkɜːrənsi/', zh: '我想兑换一些外币。' },
      { en: 'What is the exchange rate today?', ipa: '/wʌt ɪz ði ɪksˈtʃeɪndʒ reɪt təˈdeɪ/', zh: '今天的汇率是多少？' },
    ],
    dialogue: [
      { speaker: 'A', name: '柜员', avatar: '🧑‍💼', en: 'Good afternoon! How can I help you today?', ipa: '/ɡʊd ˌæftərˈnuːn haʊ kæn aɪ help juː təˈdeɪ/', zh: '下午好！今天有什么可以帮您？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hi, I would like to open a basic bank account. What documents do I need?', ipa: '/haɪ aɪ wʊd laɪk tuː ˈoʊpən ə ˈbeɪsɪk bæŋk əˈkaʊnt wʌt ˈdɑːkjəmənts duː aɪ niːd/', zh: '你好，我想开一个基础银行账户，需要什么证件？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Please bring your passport and proof of address.',
        npcIpa: '/pliːz brɪŋ jʊr ˈpæspɔːrt ænd pruːf əv ˈædres/',
        npcZh: '请带上您的护照和住址证明。',
        options: [
          { en: 'Got it! Is there a monthly fee for this account?', zh: '明白了！这个账户有月费吗？', isBest: true, feedbackZh: '实用又细心的追问，避免隐藏费用！' },
          { en: 'Two lattes, please.', zh: '请给我两杯拿铁。', isBest: false, feedbackZh: '这里是在银行办业务哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I would like to ',
      templateAfter: '.',
      zhBefore: '我想要……',
      options: [
        { en: 'check my balance', zh: '查询余额' },
        { en: 'exchange some cash', zh: '兑换一些现金' },
        { en: 'open an account', zh: '开设账户' },
      ],
    },
  },
  {
    id: 'post_office',
    title: '邮局寄包裹与查物流',
    emoji: '📦',
    description: '轻松搞定国际邮寄、选配送速度、询问运费和填写地址。',
    roleA: '邮局工作人员',
    roleB: '你',
    coreWords: [
      { word: 'package', ipa: '/ˈpækɪdʒ/', meaning: '包裹' },
      { word: 'shipping', ipa: '/ˈʃɪpɪŋ/', meaning: '运费 / 配送' },
      { word: 'address', ipa: '/ˈædres/', meaning: '地址' },
    ],
    corePhrases: [
      { en: 'I would like to send this package to China.', ipa: '/aɪ wʊd laɪk tuː send ðɪs ˈpækɪdʒ tuː ˈtʃaɪnə/', zh: '我想把这个包裹寄到中国。' },
      { en: 'How long will delivery take?', ipa: '/haʊ lɔːŋ wɪl dɪˈlɪvəri teɪk/', zh: '大概需要几天寄到？' },
    ],
    dialogue: [
      { speaker: 'A', name: '工作人员', avatar: '📮', en: 'Would you like standard or express shipping?', ipa: '/wʊd juː laɪk ˈstændərd ɔːr ɪkˈspres ˈʃɪpɪŋ/', zh: '您要寄标准快递还是加急快递？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'How much is standard shipping, and does it come with tracking?', ipa: '/haʊ mʌtʃ ɪz ˈstændərd ˈʃɪpɪŋ ænd dʌz ɪt kʌm wɪð ˈtrækɪŋ/', zh: '标准快递多少钱，包含物流追踪吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Standard shipping is twenty dollars and takes about seven days.',
        npcIpa: '/ˈstændərd ˈʃɪpɪŋ ɪz ˈtwenti ˈdɑːlərz ænd teɪks əˈbaʊt ˈsevən deɪz/',
        npcZh: '标准快递二十美元，大概需要七天。',
        options: [
          { en: 'That works for me. Could I get a receipt with the tracking number?', zh: '这个挺合适的，能给我带追踪单号的小票吗？', isBest: true, feedbackZh: '太地道了！寄包裹一定要保留 tracking number！' },
          { en: 'Less ice, please.', zh: '请少冰。', isBest: false, feedbackZh: '这句是点饮料用的哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Does this package include ',
      templateAfter: '?',
      zhBefore: '这个包裹包含……吗？',
      options: [
        { en: 'a tracking number', zh: '物流单号' },
        { en: 'shipping insurance', zh: '运输保险' },
        { en: 'express delivery', zh: '加急配送' },
      ],
    },
  },
  {
    id: 'hair_salon',
    title: '理发店描述发型',
    emoji: '💇',
    description: '不再怕理发翻车！用简单词说清“只修一点点”、“剪短两厘米”。',
    roleA: '理发师',
    roleB: '你',
    coreWords: [
      { word: 'trim', ipa: '/trɪm/', meaning: '略微修剪' },
      { word: 'shorter', ipa: '/ˈʃɔːrtər/', meaning: '更短一点' },
      { word: 'wash', ipa: '/wɑːʃ/', meaning: '洗头' },
    ],
    corePhrases: [
      { en: 'Just a little trim, please.', ipa: '/dʒʌst ə ˈlɪtl trɪm pliːz/', zh: '请稍微修剪一点点就好。' },
      { en: 'Please keep the length mostly the same.', ipa: '/pliːz kiːp ðə leŋθ ˈmoʊstli ðə seɪm/', zh: '请尽量保持原来的长度。' },
    ],
    dialogue: [
      { speaker: 'A', name: '理发师', avatar: '✂️', en: 'What are we doing with your hair today?', ipa: '/wʌt ɑːr wiː ˈduːɪŋ wɪð jʊr her təˈdeɪ/', zh: '今天想怎么剪头发呢？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Just a light trim, please—about two centimeters shorter. Here is a reference photo.', ipa: '/dʒʌst ə laɪt trɪm pliːz əˈbaʊt tuː ˈsentɪmiːtərz ˈʃɔːrtər hɪr ɪz ə ˈrefərəns ˈfoʊtoʊ/', zh: '稍微修一下就好，剪短大概两厘米。这是参考图。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'How does the length look in the mirror?',
        npcIpa: '/haʊ dʌz ðə leŋθ lʊk ɪn ðə ˈmɪrər/',
        npcZh: '照镜子看看这个长度怎么样？',
        options: [
          { en: 'It looks great! Thank you so much.', zh: '看起来太棒了！非常感谢！', isBest: true, feedbackZh: '礼貌大方又自然！' },
          { en: 'Where is Gate 12?', zh: '12 号登机口在哪里？', isBest: false, feedbackZh: '理发师在问发型长度哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Could you make it a little ',
      templateAfter: '?',
      zhBefore: '能剪得……一点吗？',
      options: [
        { en: 'shorter on the sides', zh: '两边更短' },
        { en: 'lighter in the front', zh: '前面更轻薄' },
        { en: 'tidier around the neck', zh: '脖子后面更利落' },
      ],
    },
  },
  {
    id: 'gym_fitness',
    title: '健身房办理与请教器械',
    emoji: '🏋️',
    description: '轻松询问体验课、储物柜位置和健身房月卡收费。',
    roleA: '健身房前台',
    roleB: '你',
    coreWords: [
      { word: 'locker', ipa: '/ˈlɑːkər/', meaning: '储物柜' },
      { word: 'exercise', ipa: '/ˈeksərsaɪz/', meaning: '锻炼' },
      { word: 'stretch', ipa: '/stretʃ/', meaning: '拉伸' },
    ],
    corePhrases: [
      { en: 'Do you offer a one-day pass?', ipa: '/duː juː ˈɔːfər ə wʌn deɪ pæs/', zh: '你们提供单日体验卡吗？' },
      { en: 'Are towels provided in the locker room?', ipa: '/ɑːr ˈtaʊəlz prəˈvaɪdɪd ɪn ðə ˈlɑːkər ruːm/', zh: '更衣室提供毛巾吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '前台', avatar: '🤸', en: 'Welcome to FitZone! Are you a member?', ipa: '/ˈwelkəm tuː fɪtzoʊn ɑːr juː ə ˈmembər/', zh: '欢迎来到活力健身！请问您是会员吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Not yet—do you have a trial pass or a monthly plan?', ipa: '/nɑːt jet duː juː hæv ə ˈtraɪəl pæs ɔːr ə ˈmʌnθli plæn/', zh: '还不是——请问有体验卡或月卡方案吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Yes! Your first trial class is free if you sign up online.',
        npcIpa: '/jes jʊr fɜːrst ˈtraɪəl klæs ɪz friː ɪf juː saɪn ʌp ˈɑːnlaɪn/',
        npcZh: '有的！如果您在线预约，第一节体验课免费。',
        options: [
          { en: 'Awesome, I will sign up right now. Where are the lockers?', zh: '太好了，我现在就约。储物柜在哪里？', isBest: true, feedbackZh: '衔接流畅，顺便问到了核心实用信息！' },
          { en: 'Can I return these shoes?', zh: '我能退这双鞋吗？', isBest: false, feedbackZh: '那是商店退货句子哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Where can I find the ',
      templateAfter: '?',
      zhBefore: '我在哪里可以找到……？',
      options: [
        { en: 'stretching area', zh: '拉伸区' },
        { en: 'water fountain', zh: '饮水机' },
        { en: 'locker room', zh: '更衣室' },
      ],
    },
  },
  {
    id: 'car_rental',
    title: '租车柜台取车与保险',
    emoji: '🚗',
    description: '自驾旅行必备：核对车辆划痕、加油规则和保险条款。',
    roleA: '租车专员',
    roleB: '你',
    coreWords: [
      { word: 'insurance', ipa: '/ɪnˈʃʊrəns/', meaning: '保险' },
      { word: 'deposit', ipa: '/dɪˈpɑːzɪt/', meaning: '押金' },
      { word: 'highway', ipa: '/ˈhaɪweɪ/', meaning: '高速' },
    ],
    corePhrases: [
      { en: 'Should I return the car with a full tank?', ipa: '/ʃʊd aɪ rɪˈtɜːrn ðə kɑːr wɪð ə fʊl tæŋk/', zh: '还车时需要加满油吗？' },
      { en: 'Does this price include full insurance?', ipa: '/dʌz ðɪs praɪs ɪnˈkluːd fʊl ɪnˈʃʊrəns/', zh: '这个价格包含全险吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '专员', avatar: '🗝️', en: 'Here are your keys. Please return the car by 5 PM on Sunday.', ipa: '/hɪr ɑːr jʊr kiːz pliːz rɪˈtɜːrn ðə kɑːr baɪ faɪv piː em ɑːn ˈsʌndeɪ/', zh: '这是您的车钥匙，请在周日下午五点前还车。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you. Should I take photos of the car before driving off?', ipa: '/θæŋk juː ʃʊd aɪ teɪk ˈfoʊtoʊz əv ðə kɑːr bɪˈfɔːr ˈdraɪvɪŋ ɔːf/', zh: '谢谢。开车离开前我应该先拍几张车身照片吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Yes, good habit! And please bring it back with a full tank of gas.',
        npcIpa: '/jes ɡʊd ˈhæbɪt ænd pliːz brɪŋ ɪt bæk wɪð ə fʊl tæŋk əv ɡæs/',
        npcZh: '是的，好习惯！还车时请加满油。',
        options: [
          { en: 'Understood. Is there a gas station near the airport?', zh: '明白了，机场附近有加油站吗？', isBest: true, feedbackZh: '太靠谱了，提前问清楚免得还车赶时间！' },
          { en: 'I have a slight fever.', zh: '我有点低烧。', isBest: false, feedbackZh: '这是看病表达哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Does the rental include ',
      templateAfter: '?',
      zhBefore: '租车费用包含……吗？',
      options: [
        { en: 'full insurance', zh: '全险' },
        { en: 'an extra driver', zh: '额外驾驶员' },
        { en: 'free cancellation', zh: '免费取消' },
      ],
    },
  },
  {
    id: 'coffee_shop_chat',
    title: '咖啡馆拼桌与轻社交',
    emoji: '☕',
    description: '练习询问空位、借插座充电，以及轻松自然的英式/美式破冰闲聊。',
    roleA: '咖啡馆邻桌',
    roleB: '你',
    coreWords: [
      { word: 'seat', ipa: '/siːt/', meaning: '座位' },
      { word: 'charger', ipa: '/ˈtʃɑːrdʒər/', meaning: '充电器' },
      { word: 'signal', ipa: '/ˈsɪɡnəl/', meaning: '信号' },
    ],
    corePhrases: [
      { en: 'Excuse me, is this seat taken?', ipa: '/ɪkˈskjuːz miː ɪz ðɪs siːt ˈteɪkən/', zh: '打扰一下，这个座位有人吗？' },
      { en: 'Mind watching my laptop for a minute?', ipa: '/maɪnd ˈwɑːtʃɪŋ maɪ ˈlæptɑːp fɔːr ə ˈmɪnɪt/', zh: '介意帮我看一分钟电脑吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '邻桌', avatar: '🧑‍💻', en: 'No, not at all—go right ahead!', ipa: '/noʊ nɑːt æt ɔːl ɡoʊ raɪt əˈhed/', zh: '没人坐，请便！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thanks a lot! By the way, is there a power outlet near here?', ipa: '/θæŋks ə lɑːt baɪ ðə weɪ ɪz ðer ə ˈpaʊər ˈaʊtlet nɪr hɪr/', zh: '多谢！顺便问一下，这附近有电源插座吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Yes, there is one right under the window ledge!',
        npcIpa: '/jes ðer ɪz wʌn raɪt ˈʌndər ðə ˈwɪndoʊ ledʒ/',
        npcZh: '有的，就在窗台下面！',
        options: [
          { en: 'Found it—you are a lifesaver, thanks!', zh: '找到了——你真是救星，太感谢了！', isBest: true, feedbackZh: 'you are a lifesaver 超地道温暖！' },
          { en: 'I am allergic to nuts.', zh: '我对坚果过敏。', isBest: false, feedbackZh: '这句是点餐忌口表达哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Excuse me, could I ',
      templateAfter: '?',
      zhBefore: '打扰一下，我可以……吗？',
      options: [
        { en: 'sit right here', zh: '坐这里' },
        { en: 'use this outlet', zh: '用一下这个插座' },
        { en: 'borrow a napkin', zh: '借一张纸巾' },
      ],
    },
  },
  {
    id: 'inkjet_site_survey',
    title: '喷码机海外安装前现场勘察',
    emoji: '🏭',
    description: '和海外工厂电工与车间主管确认电压、接地、支架固定位置、喷距间隙及安全规范。',
    roleA: '工厂主管 Mark',
    roleB: '现场工程师（你）',
    coreWords: [
      { word: 'voltage', ipa: '/ˈvoʊltɪdʒ/', meaning: '电压' },
      { word: 'grounding', ipa: '/ˈɡraʊndɪŋ/', meaning: '接地' },
      { word: 'clearance', ipa: '/ˈklɪrəns/', meaning: '喷距间隙' },
    ],
    corePhrases: [
      { en: 'Let us confirm the power voltage before turning it on.', ipa: '/let ʌs kənˈfɜːrm ðə ˈpaʊər ˈvoʊltɪdʒ bɪˈfɔːr ˈtɜːrnɪŋ ɪt ɑːn/', zh: '通电前我们先确认一下电源电压。' },
      { en: 'Is this power line properly grounded?', ipa: '/ɪz ðɪs ˈpaʊər laɪn ˈprɑːpərli ˈɡraʊndɪd/', zh: '这条供电线路有可靠接地吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Mark', avatar: '👷', en: 'Welcome to our plant! The line stops for twenty minutes at noon. Feel free to inspect the mounting area.', ipa: '/ˈwelkəm tuː ˈaʊər plænt ðə laɪn stɑːps fɔːr ˈtwenti ˈmɪnɪts æt nuːn fiːl friː tuː ɪnˈspekt ðə ˈmaʊntɪŋ ˈeriə/', zh: '欢迎来到我们工厂！中午产线会停二十分钟，你可以看看安装位置。' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Thank you! First, could you confirm whether this outlet is 220V single phase and properly grounded?', ipa: '/θæŋk juː fɜːrst kʊd juː kənˈfɜːrm ˈweðər ðɪs ˈaʊtlet ɪz tuː ˈtwenti viː ˈsɪŋɡl feɪz ænd ˈprɑːpərli ˈɡraʊndɪd/', zh: '谢谢！首先能确认一下这个插座是单相 220V 且可靠接地吗？' },
      { speaker: 'A', name: 'Mark', avatar: '👷', en: 'Yes, our electrician checked it yesterday. Where would you like to bolt the floor stand?', ipa: '/jes ˈaʊər ɪˌlekˈtrɪʃn tʃekt ɪt ˈjestərdeɪ wer wʊd juː laɪk tuː boʊlt ðə flɔːr stænd/', zh: '是的，我们电工昨天刚测过。你想把落地支架固定在哪儿？' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Right beside this conveyor rail—please leave a 5 mm clearance and keep signal wires away from power cables.', ipa: '/raɪt bɪˈsaɪd ðɪs kənˈveɪər reɪl pliːz liːv ə faɪv ˈmɪlɪmiːtər ˈklɪrəns ænd kiːp ˈsɪɡnəl ˈwaɪərz əˈweɪ frəm ˈpaʊər ˈkeɪblz/', zh: '就在这条输送带导轨旁——留 5 毫米间隙，信号线和强电线分开走。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Can we plug in the printer right now to test?',
        npcIpa: '/kæn wiː plʌɡ ɪn ðə ˈprɪntər raɪt naʊ tuː test/',
        npcZh: '我们现在能直接插电测机器吗？',
        options: [
          { en: 'Please wait a moment—let us verify the voltage and grounding first.', zh: '请稍等——我们先核实一下电压和接地再通电。', isBest: true, feedbackZh: '太专业安全了！国外通电前务必先测电压接地！' },
          { en: 'Table for two, please.', zh: '请给我一张两人桌。', isBest: false, feedbackZh: '那是餐厅领位句子哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Please confirm the ',
      templateAfter: ' before power on.',
      zhBefore: '通电前请先确认……',
      options: [
        { en: 'power voltage', zh: '电源电压' },
        { en: 'grounding wire', zh: '接地线' },
        { en: 'cable connections', zh: '线缆连接' },
      ],
    },
  },
  {
    id: 'inkjet_commissioning',
    title: '喷码机通电调试与打码测试',
    emoji: '🖨️',
    description: '练习充墨排气、光电触发测试、编码器校准、日期格式确认、延迟微调与扫码附着力测试。',
    roleA: '品控经理 Elena',
    roleB: '现场工程师（你）',
    coreWords: [
      { word: 'encoder', ipa: '/ɪnˈkoʊdər/', meaning: '编码器' },
      { word: 'alignment', ipa: '/əˈlaɪnmənt/', meaning: '对准/对齐' },
      { word: 'adhesion', ipa: '/ədˈhiːʒn/', meaning: '附着力' },
    ],
    corePhrases: [
      { en: 'Could you confirm the exact date format you need?', ipa: '/kʊd juː kənˈfɜːrm ði ɪɡˈzækt deɪt ˈfɔːrmæt juː niːd/', zh: '能确认一下你们要求的确切日期格式吗？' },
      { en: 'Please do a rub test to check ink adhesion.', ipa: '/pliːz duː ə rʌb test tuː tʃek ɪŋk ədˈhiːʒn/', zh: '请做一下摩擦测试检查墨水附着力。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Elena', avatar: '👩‍🔬', en: 'Pressure looks steady now. Should we print the expiry date in DD/MM/YYYY format?', ipa: '/ˈpreʃər lʊks ˈstedi naʊ ʃʊd wiː prɪnt ði ɪkˈspaɪəri deɪt ɪn deɪ mʌnθ jɪr ˈfɔːrmæt/', zh: '压力现在看起来很稳了。我们要用日/月/年格式喷有效期吗？' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Yes, let us verify that format first. Then wave your hand across the sensor to test the trigger.', ipa: '/jes let ʌs ˈverɪfaɪ ðæt ˈfɔːrmæt fɜːrst ðen weɪv jʊr hænd əˈkrɔːs ðə ˈsensər tuː test ðə ˈtrɪɡər/', zh: '对，我们先确认格式。然后在传感器前挥手测一下触发信号。' },
      { speaker: 'A', name: 'Elena', avatar: '👩‍🔬', en: 'The green light blinked! Oh, the first sample print looks slightly too far left.', ipa: '/ðə ɡriːn laɪt blɪŋkt oʊ ðə fɜːrst ˈsæmpl prɪnt lʊks ˈslaɪtli tuː fɑːr left/', zh: '绿灯闪了！咦，第一个样品喷码稍微偏左了一点。' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Easy fix—let us add 15 milliseconds of delay, run ten bottles, and scan the barcode.', ipa: '/ˈiːzi fɪks let ʌs æd ˌfɪfˈtiːn ˈmɪlɪsekəndz əv dɪˈleɪ rʌn ten ˈbɑːtlz ænd skæn ðə ˈbɑːrkoʊd/', zh: '好解决——把延迟加 15 毫秒，再跑十个瓶子并用扫码枪扫条码测试。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'The code sits dead center now! How do we make sure the ink will not rub off?',
        npcIpa: '/ðə koʊd sɪts ded ˈsentər naʊ haʊ duː wiː meɪk ʃʊr ði ɪŋk wɪl nɑːt rʌb ɔːf/',
        npcZh: '喷码现在正好居中了！怎么确认墨水不会蹭掉呢？',
        options: [
          { en: 'Wait ten seconds and do a quick rub test—no smudge means good adhesion!', zh: '等十秒做个快速摩擦测试——不蹭花就说明附着力好！', isBest: true, feedbackZh: '现场最直观的验收方式，既专业又令人放心！' },
          { en: 'Let us call an ambulance.', zh: '我们叫救护车吧。', isBest: false, feedbackZh: '这和喷码测试无关哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'The print is slightly too ',
      templateAfter: '—let us adjust the delay.',
      zhBefore: '喷码位置稍微太……了，我们调一下延迟。',
      options: [
        { en: 'far to the left', zh: '偏左' },
        { en: 'far to the right', zh: '偏右' },
        { en: 'close to the edge', zh: '靠近边缘' },
      ],
    },
  },
  {
    id: 'inkjet_troubleshooting',
    title: '产线故障排查与墨路维护',
    emoji: '🔧',
    description: '快速定位喷嘴堵塞、报警代码、文字倒置、接头松动、黏度偏高与漏墨应急停机。',
    roleA: '夜班领班 Carlos',
    roleB: '售后工程师（你）',
    coreWords: [
      { word: 'clogged', ipa: '/klɑːɡd/', meaning: '堵塞的' },
      { word: 'viscosity', ipa: '/vɪˈskɑːsəti/', meaning: '黏度' },
      { word: 'alarm', ipa: '/əˈlɑːrm/', meaning: '报警' },
    ],
    corePhrases: [
      { en: 'Could you take a clear photo of the alarm code?', ipa: '/kʊd juː teɪk ə klɪr ˈfoʊtoʊ əv ði əˈlɑːrm koʊd/', zh: '能把报警代码清晰拍张照发我吗？' },
      { en: 'Try reseating the sensor cable and watch the light.', ipa: '/traɪ riːˈsiːtɪŋ ðə ˈsensər ˈkeɪbl ænd wɑːtʃ ðə laɪt/', zh: '试试把传感器线重新拔插牢固看灯亮不亮。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Carlos', avatar: '🧑‍🔧', en: 'Line two stopped! The letters look broken and there is a red warning on screen.', ipa: '/laɪn tuː stɑːpt ðə ˈletərz lʊk ˈbroʊkən ænd ðer ɪz ə red ˈwɔːrnɪŋ ɑːn skriːn/', zh: '二号线停了！字迹断墨了，屏幕上有红色警告。' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Do not reset it yet—please take a clear photo of the alarm code and check the makeup bottle.', ipa: '/duː nɑːt ˈriːset ɪt jet pliːz teɪk ə klɪr ˈfoʊtoʊ əv ði əˈlɑːrm koʊd ænd tʃek ðə ˈmeɪkʌp ˈbɑːtl/', zh: '先别复位——麻烦拍张清晰的报警代码照片，再看看稀释液瓶子。' },
      { speaker: 'A', name: 'Carlos', avatar: '🧑‍🔧', en: 'Alarm E204 says high viscosity, and the nozzle tip has dried ink on it.', ipa: '/əˈlɑːrm iː tuː oʊ fɔːr sez haɪ vɪˈskɑːsəti ænd ðə ˈnɑːzl tɪp hæz draɪd ɪŋk ɑːn ɪt/', zh: '报警 E204 提示黏度过高，喷嘴前端还有干墨。' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Got it! Add a fresh makeup bottle, gently flush the nozzle with solvent, and observe for ten minutes.', ipa: '/ɡɑːt ɪt æd ə freʃ ˈmeɪkʌp ˈbɑːtl ˈdʒentli flʌʃ ðə ˈnɑːzl wɪð ˈsɑːlvənt ænd əbˈzɜːrv fɔːr ten ˈmɪnɪts/', zh: '明白了！换上新稀释液，用溶剂轻轻冲洗喷嘴，复机观察十分钟。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Oh! And there is a small ink drip under the bottom tube fitting.',
        npcIpa: '/oʊ ænd ðer ɪz ə smɔːl ɪŋk drɪp ˈʌndər ðə ˈbɑːtəm tuːb ˈfɪtɪŋ/',
        npcZh: '哦！还有底部管接头下面在轻微滴墨。',
        options: [
          { en: 'Shut the power off right away and place an absorb pad under the leak.', zh: '立刻断电停机，在漏点下面放上吸液垫！', isBest: true, feedbackZh: '安全第一！处理漏液的标准应急反应。' },
          { en: 'Speed up the conveyor belt.', zh: '把传送带加速吧。', isBest: false, feedbackZh: '漏墨时必须先停机断电排除隐患！' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'It might be ',
      templateAfter: '—let us check that first.',
      zhBefore: '可能是……，我们先检查这个。',
      options: [
        { en: 'a clogged nozzle', zh: '喷嘴堵塞' },
        { en: 'a loose sensor connector', zh: '传感器接头松了' },
        { en: 'high ink viscosity', zh: '墨水黏度偏高' },
      ],
    },
  },
  {
    id: 'inkjet_operator_training',
    title: '海外工厂操作员培训与验收',
    emoji: '🎓',
    description: '带外国操作员从零学会戴 PPE、编辑有效期模板、自动清洗关机、复述考核及签字验收移交。',
    roleA: '新操作员 Priya',
    roleB: '培训工程师（你）',
    coreWords: [
      { word: 'operator', ipa: '/ˈɑːpəreɪtər/', meaning: '操作员' },
      { word: 'shutdown', ipa: '/ˈʃʌtdaʊn/', meaning: '关机流程' },
      { word: 'handover', ipa: '/ˈhændoʊvər/', meaning: '验收移交' },
    ],
    corePhrases: [
      { en: 'Today I will show you, then you try it yourself.', ipa: '/təˈdeɪ aɪ wɪl ʃoʊ juː ðen juː traɪ ɪt jərˈself/', zh: '今天我先演示一遍，然后大家亲自上手试一下。' },
      { en: 'Run the auto-clean cycle before daily shutdown.', ipa: '/rʌn ði ˈɔːtoʊ kliːn ˈsaɪkl bɪˈfɔːr ˈdeɪli ˈʃʌtdaʊn/', zh: '每天关机前请执行自动清洗流程。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Priya', avatar: '👩‍🏭', en: 'Good morning! We are ready for the printer training.', ipa: '/ɡʊd ˈmɔːrnɪŋ wiː ɑːr ˈredi fɔːr ðə ˈprɪntər ˈtreɪnɪŋ/', zh: '早上好！我们准备好参加喷码机培训了。' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Welcome! Safety first—always wear gloves and goggles when changing cartridges. I will show you once, then you try.', ipa: '/ˈwelkəm ˈseɪfti fɜːrst ˈɔːlweɪz wer ɡlʌvz ænd ˈɡɑːɡlz wen ˈtʃeɪndʒɪŋ ˈkɑːrtrɪdʒɪz aɪ wɪl ʃoʊ juː wʌns ðen juː traɪ/', zh: '欢迎！安全第一——换墨盒务必戴手套和护目镜。我先演示一遍，然后大家上手。' },
      { speaker: 'A', name: 'Priya', avatar: '👩‍🏭', en: 'Can I turn off the main wall switch right after work?', ipa: '/kæn aɪ tɜːrn ɔːf ðə meɪn wɔːl swɪtʃ raɪt ˈæftər wɜːrk/', zh: '下班后我能直接关掉墙上的总电闸吗？' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Never cut power directly! Tap "Auto-Clean Shutdown" and wait until the ready light turns off.', ipa: '/ˈnevər kʌt ˈpaʊər dəˈrektli tæp ˈɔːtoʊ kliːn ˈʃʌtdaʊn ænd weɪt ənˈtɪl ðə ˈredi laɪt tɜːrnz ɔːf/', zh: '千万不能直接断电！点“自动清洗关机”，等指示灯灭掉后再离开。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Great, I tried creating a template and running shutdown. Anything else?',
        npcIpa: '/ɡreɪt aɪ traɪd kriˈeɪtɪŋ ə ˈtemplət ænd ˈrʌnɪŋ ˈʃʌtdaʊn ˈeniθɪŋ els/',
        npcZh: '太好了，我试了新建模板和关机清洗，还有别的吗？',
        options: [
          { en: 'Awesome job! Now walk me through the steps once, then let us sign the handover report.', zh: '做得超棒！再给我复述一遍步骤，然后我们签验收交接单。', isBest: true, feedbackZh: '用 teach-back 复述确认掌握程度，再顺利闭环签单！' },
          { en: 'I forgot my passport at home.', zh: '我把护照忘在家里了。', isBest: false, feedbackZh: '这和验收培训流程无关哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Always ',
      templateAfter: ' before daily shutdown.',
      zhBefore: '每天关机前务必……',
      options: [
        { en: 'run the auto-clean cycle', zh: '执行自动清洗流程' },
        { en: 'wipe the printhead gently', zh: '轻擦喷头表面' },
        { en: 'save your message template', zh: '保存当前信息模板' },
      ],
    },
  },
  {
    id: 'hotel_business_support',
    title: '出差酒店报销发票与转接头',
    emoji: '🧾',
    description: '海外出差高频需求：向酒店前台借电源转换器、打印公司抬头报销发票、约早班去工厂的车。',
    roleA: '酒店前台',
    roleB: '出差工程师（你）',
    coreWords: [
      { word: 'invoice', ipa: '/ˈɪnvɔɪs/', meaning: '报销发票' },
      { word: 'adapter', ipa: '/əˈdæptər/', meaning: '转换插头' },
      { word: 'pickup', ipa: '/ˈpɪkʌp/', meaning: '接送' },
    ],
    corePhrases: [
      { en: 'Could I get an invoice with our company name?', ipa: '/kʊd aɪ ɡet ən ˈɪnvɔɪs wɪð ˈaʊər ˈkʌmpəni neɪm/', zh: '能开一张带公司抬头的发票吗？' },
      { en: 'Could you call a taxi for seven tomorrow morning?', ipa: '/kʊd juː kɔːl ə ˈtæksi fɔːr ˈsevən təˈmɑːroʊ ˈmɔːrnɪŋ/', zh: '能帮我约一辆明早七点的出租车吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '前台', avatar: '🛎️', en: 'Good evening! Is everything comfortable with your stay?', ipa: '/ɡʊd ˈiːvnɪŋ ɪz ˈevriθɪŋ ˈkʌmftəbl wɪð jʊr steɪ/', zh: '晚上好！您住得还舒心吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Very nice, thanks! Could I borrow a plug adapter and book a taxi to the industrial park at 7 AM?', ipa: '/ˈveri naɪs θæŋks kʊd aɪ ˈbɑːroʊ ə plʌɡ əˈdæptər ænd bʊk ə ˈtæksi tuː ði ɪnˈdʌstriəl pɑːrk æt ˈsevən eɪ em/', zh: '非常好，谢谢！能借个电源转换器并约辆明早七点去工业园的出租车吗？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Certainly! Would you like your check-out receipt emailed as a PDF?',
        npcIpa: '/ˈsɜːrtnli wʊd juː laɪk jʊr tʃek aʊt rɪˈsiːt ˈiːmeɪld æz ə piː diː ef/',
        npcZh: '当然！您需要把退房账单 PDF 发到邮箱吗？',
        options: [
          { en: 'Yes, please include our company name for expense reimbursement.', zh: '好的，请加上我们公司抬头方便报销。', isBest: true, feedbackZh: '太清晰了，出差财务报销一步到位！' },
          { en: 'My phone battery is green.', zh: '我的手机电池是绿色的。', isBest: false, feedbackZh: '答非所问哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Could I get ',
      templateAfter: ' for my business trip?',
      zhBefore: '我出差能要一份……吗？',
      options: [
        { en: 'an itemized invoice', zh: '带明细的发票' },
        { en: 'a travel plug adapter', zh: '旅行转换插头' },
        { en: 'a 7 AM wake-up call', zh: '明早七点的叫醒服务' },
      ],
    },
  },
  {
    id: 'factory_safety_checkin',
    title: '海外工厂门岗登记与访客通行',
    emoji: '🛂',
    description: '顺利通过国外工厂安保门岗：说明来访目的、登记对接人、领访客证与 PPE 装备。',
    roleA: '工厂保安',
    roleB: '你',
    coreWords: [
      { word: 'permission', ipa: '/pərˈmɪʃn/', meaning: '许可' },
      { word: 'goggles', ipa: '/ˈɡɑːɡlz/', meaning: '护目镜' },
      { word: 'badge', ipa: '/bædʒ/', meaning: '通行胸卡' },
    ],
    corePhrases: [
      { en: 'I have an appointment with the plant manager.', ipa: '/aɪ hæv ən əˈpɔɪntmənt wɪð ðə plænt ˈmænɪdʒər/', zh: '我和工厂经理约好了。' },
      { en: 'Is photography allowed in this zone?', ipa: '/ɪz fəˈtɑːɡrəfi əˈlaʊd ɪn ðɪs zoʊn/', zh: '这个区域允许拍照吗？' },
    ],
    dialogue: [
      { speaker: 'A', name: '保安', avatar: '👮', en: 'Hello! Please sign in here. Who are you visiting today?', ipa: '/həˈloʊ pliːz saɪn ɪn hɪr huː ɑːr juː ˈvɪzɪtɪŋ təˈdeɪ/', zh: '您好！请在这里登记。您今天来找谁？' },
      { speaker: 'B', name: '你', avatar: '🛠️', en: 'Hi, I am here to install the inkjet printer for Mr. Mark. Here is my passport and invitation.', ipa: '/haɪ aɪ æm hɪr tuː ɪnˈstɔːl ði ˈɪŋkdʒet ˈprɪntər fɔːr ˈmɪstər mɑːrk hɪr ɪz maɪ ˈpæspɔːrt ænd ˌɪnvɪˈteɪʃn/', zh: '您好，我来给马克先生安装喷码机的。这是我的护照和邀请函。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Please wear your visitor badge at all times and leave lighters outside.',
        npcIpa: '/pliːz wer jʊr ˈvɪzɪtər bædʒ æt ɔːl taɪmz ænd liːv ˈlaɪtərz ˌaʊtˈsaɪd/',
        npcZh: '请全程佩戴访客证，打火机请留在门外。',
        options: [
          { en: 'Understood! Where should I put on my safety goggles and vest?', zh: '明白！我应该在哪里穿戴护目镜和反光背心？', isBest: true, feedbackZh: '配合安全管理又显职业素养！' },
          { en: 'One iced coffee, please.', zh: '请给我一杯冰咖啡。', isBest: false, feedbackZh: '门岗登记时别说点单句哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I am here for ',
      templateAfter: '.',
      zhBefore: '我今天来这里是为了……',
      options: [
        { en: 'equipment installation', zh: '设备安装' },
        { en: 'on-site commissioning', zh: '现场联机调试' },
        { en: 'operator training', zh: '操作员培训' },
      ],
    },
  },
];
