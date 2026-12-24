export interface RoleplayOption {
  en: string;
  zh: string;
  isBest: boolean;
  isAcceptable?: boolean;
}

export interface RoleplayTurn {
  partnerName: string;
  partnerAvatar: string;
  partnerEn: string;
  partnerIpa: string;
  partnerZh: string;
  userPromptZh: string;
  options: RoleplayOption[];
  alternatives: { en: string; zh: string }[];
  naturalExpression: string;
  explanationZh: string;
}

export interface RoleplayScenarioScript {
  id: string;
  roleTitle: string;
  roleEn: string;
  emoji: string;
  sceneDesc: string;
  partnerLabel: string;
  userLabel: string;
  turns: RoleplayTurn[];
}

export const ROLEPLAY_SCRIPTS: RoleplayScenarioScript[] = [
  {
    id: 'traveller',
    roleTitle: '旅客',
    roleEn: 'Traveller',
    emoji: '🧳',
    sceneDesc: '机场值机、选靠窗座位与问登机口（适合出国旅行沟通）',
    partnerLabel: '地勤人员 (Agent)',
    userLabel: '旅客 (Traveller)',
    turns: [
      {
        partnerName: '机场地勤',
        partnerAvatar: '👩‍✈️',
        partnerEn: 'Good morning! Passport and ticket, please.',
        partnerIpa: '/ɡʊd ˈmɔːrnɪŋ ˈpæspɔːrt ænd ˈtɪkɪt pliːz/',
        partnerZh: '早上好！请出示您的护照和机票。',
        userPromptZh: '把护照和机票递给地勤，礼貌回应：',
        options: [
          { en: 'Sure, here you are.', zh: '好的，给您。', isBest: true },
          { en: 'Here is my passport.', zh: '这是我的护照。', isBest: false, isAcceptable: true },
          { en: 'Where is the food?', zh: '食物在哪里？', isBest: false },
        ],
        alternatives: [
          { en: 'Here is my passport.', zh: '这是我的护照。' },
          { en: 'Yes, here you go.', zh: '好的，拿好。' },
        ],
        naturalExpression: 'Sure, here you are. Thank you!',
        explanationZh:
          '递交证件或物品给别人时，地道口语最常用 "Here you are." 或 "Here you go."，不要直译成 "Give you."。',
      },
      {
        partnerName: '机场地勤',
        partnerAvatar: '👩‍✈️',
        partnerEn: 'Would you like a window seat or an aisle seat?',
        partnerIpa: '/wʊd juː laɪk ə ˈwɪndoʊ siːt ɔːr ən aɪl siːt/',
        partnerZh: '您想要靠窗座位还是靠走廊座位？',
        userPromptZh: '告诉对方你想坐靠窗座位：',
        options: [
          { en: 'A window seat, please.', zh: '请给我靠窗座位。', isBest: true },
          { en: 'No, I have a bag.', zh: '不，我有一个包。', isBest: false },
          { en: 'See you tomorrow.', zh: '明天见。', isBest: false },
        ],
        alternatives: [
          { en: 'I prefer a window seat, please.', zh: '我更喜欢靠窗座位，谢谢。' },
          { en: 'Window, please.', zh: '靠窗，谢谢。（超简短版）' },
        ],
        naturalExpression: 'A window seat, please, if available.',
        explanationZh:
          '口语中回答选择问句无需说很长的完整句，"A window seat, please." 既简洁又有礼貌。',
      },
      {
        partnerName: '机场地勤',
        partnerAvatar: '👩‍✈️',
        partnerEn: 'Here is your boarding pass. Gate B5. Have a nice flight!',
        partnerIpa: '/hɪr ɪz jʊr ˈbɔːrdɪŋ pæs ɡeɪt biː faɪv hæv ə naɪs flaɪt/',
        partnerZh: '这是您的登机牌，在 B5 登机口。祝您旅途愉快！',
        userPromptZh: '确认登机口并礼貌道谢：',
        options: [
          { en: 'Thank you so much! Gate B5, right?', zh: '非常感谢！是 B5 登机口对吗？', isBest: true },
          { en: 'How old are you?', zh: '你多大了？', isBest: false },
          { en: 'It is raining.', zh: '正在下雨。', isBest: false },
        ],
        alternatives: [
          { en: 'Got it, thank you!', zh: '收到，谢谢你！' },
          { en: 'Thanks a lot!', zh: '多谢！' },
        ],
        naturalExpression: 'Thank you! Have a great day too!',
        explanationZh:
          '重复确认关键数字（如 Gate B5, right?）在旅行中非常实用，能避免走错登机口。',
      },
    ],
  },
  {
    id: 'customer',
    roleTitle: '顾客',
    roleEn: 'Customer',
    emoji: '🛍️',
    sceneDesc: '在咖啡店点单与商店询问价格尺码（实用高频场景）',
    partnerLabel: '店员 (Staff)',
    userLabel: '顾客 (Customer)',
    turns: [
      {
        partnerName: '咖啡店员',
        partnerAvatar: '🧑‍🍳',
        partnerEn: 'Hi there! Welcome! What can I get for you today?',
        partnerIpa: '/haɪ ðer ˈwelkəm wʌt kæn aɪ ɡet fɔːr juː təˈdeɪ/',
        partnerZh: '你好！欢迎光临！今天想喝点什么？',
        userPromptZh: '点一杯中杯冰美式/咖啡：',
        options: [
          { en: 'Can I have a medium iced coffee, please?', zh: '请问可以给我一杯中杯冰咖啡吗？', isBest: true },
          { en: 'I would like an iced coffee, please.', zh: '我想要一杯冰咖啡，谢谢。', isBest: false, isAcceptable: true },
          { en: 'I want drink coffee.', zh: '我要喝咖啡。（语序有误）', isBest: false },
        ],
        alternatives: [
          { en: 'I would like an iced coffee, please.', zh: '我想要一杯冰咖啡，谢谢。' },
          { en: 'Could I get a medium iced coffee?', zh: '能帮我拿一杯中杯冰咖啡吗？' },
        ],
        naturalExpression: 'Hi! Could I get a medium iced coffee, please?',
        explanationZh:
          '点餐时用 "Can I have..." 或 "Could I get..." 比直接说 "I want..." 温和礼貌得多，母语者每天都在用。',
      },
      {
        partnerName: '咖啡店员',
        partnerAvatar: '🧑‍🍳',
        partnerEn: 'Sure! Anything else? For here or to go?',
        partnerIpa: '/ʃʊr ˈeniθɪŋ els fɔːr hɪr ɔːr tuː ɡoʊ/',
        partnerZh: '好的！还需要别的吗？在这里喝还是打包带走？',
        userPromptZh: '告诉店员不需要别的了，打包带走：',
        options: [
          { en: "That's all. To go, please.", zh: '就这些。请帮我打包带走。', isBest: true },
          { en: 'I go home.', zh: '我回家。', isBest: false },
          { en: 'Yes, it is cheap.', zh: '是的，很便宜。', isBest: false },
        ],
        alternatives: [
          { en: 'Just this, to go please.', zh: '只要这个，带走谢谢。' },
          { en: 'Nothing else, for here please.', zh: '不要别的了，这里喝谢谢。' },
        ],
        naturalExpression: "That's it for today, to go please!",
        explanationZh:
          '记住经典二选一："For here"（堂食）与 "To go"（带走，美式常用），加上 "That\'s all" 表示点完了。',
      },
      {
        partnerName: '咖啡店员',
        partnerAvatar: '🧑‍🍳',
        partnerEn: 'That will be 4 dollars and 50 cents. Card or cash?',
        partnerIpa: '/ðæt wɪl biː fɔːr ˈdɑːlərz ænd ˈfɪfti sents kɑːrd ɔːr kæʃ/',
        partnerZh: '一共 4 美元 50 美分。刷卡还是付现金？',
        userPromptZh: '礼貌说明你想刷卡付款：',
        options: [
          { en: 'By card, please. Can I tap here?', zh: '刷卡谢谢。我可以在这里刷吗？', isBest: true },
          { en: 'No money.', zh: '没有钱。', isBest: false },
          { en: 'Five o’clock.', zh: '五点钟。', isBest: false },
        ],
        alternatives: [
          { en: 'Card, please.', zh: '刷卡，谢谢。' },
          { en: "I'll pay by card.", zh: '我用卡支付。' },
        ],
        naturalExpression: 'Card, please. Do you take Apple Pay?',
        explanationZh:
          '结账时直接说 "Card, please." 或 "Cash, please." 即可；感应用卡或手机轻触支付设备可以说 tap。',
      },
    ],
  },
  {
    id: 'friend',
    roleTitle: '朋友',
    roleEn: 'Friend',
    emoji: '🎉',
    sceneDesc: '跟老朋友见面寒暄、聊近况与约周末喝咖啡或看电影',
    partnerLabel: '好友 Sam',
    userLabel: '朋友 (Friend)',
    turns: [
      {
        partnerName: '好友 Sam',
        partnerAvatar: '🙋‍♂️',
        partnerEn: "Hey! Long time no see! How's it going?",
        partnerIpa: '/heɪ lɔːŋ taɪm noʊ siː haʊz ɪt ˈɡoʊɪŋ/',
        partnerZh: '嘿！好久不见！最近怎么样？',
        userPromptZh: '热情回应朋友的问候，并反问对方：',
        options: [
          { en: "Pretty good! How about you?", zh: '挺不错的！你呢？', isBest: true },
          { en: "I'm doing great, thanks!", zh: '我很好，谢谢！', isBest: false, isAcceptable: true },
          { en: 'My phone is black.', zh: '我的手机是黑色的。', isBest: false },
        ],
        alternatives: [
          { en: "Not bad! And you?", zh: '还不错！你怎么样？' },
          { en: "I'm doing great, thanks!", zh: '我很好，谢谢！' },
        ],
        naturalExpression: "Hey Sam! Pretty good! How have you been?",
        explanationZh:
          '朋友之间不用每次都刻板回答 "I am fine, thank you, and you?"，说 "Pretty good!" 或 "Not bad!" 瞬间更像地道朋友聊天。',
      },
      {
        partnerName: '好友 Sam',
        partnerAvatar: '🙋‍♂️',
        partnerEn: 'I am free this Saturday. Do you want to get coffee?',
        partnerIpa: '/aɪ æm friː ðɪs ˈsætərdeɪ duː juː wɑːnt tuː ɡet ˈkɔːfi/',
        partnerZh: '我这周六有空，想一起去喝杯咖啡吗？',
        userPromptZh: '开心答应邀约并询问几点：',
        options: [
          { en: 'Sounds great! What time should we meet?', zh: '听起来太棒了！我们几点见？', isBest: true },
          { en: 'I am busy yesterday.', zh: '我昨天很忙。', isBest: false },
          { en: 'Turn left here.', zh: '在这里左转。', isBest: false },
        ],
        alternatives: [
          { en: "Sure, I'd love to!", zh: '好呀，我很乐意！' },
          { en: 'Yes! When and where?', zh: '好啊！什么时候在哪里？' },
        ],
        naturalExpression: 'Sounds awesome! What time works for you?',
        explanationZh:
          '听到好提议时，"Sounds great!"（听起来真不错！）是最万能、最正能量的英美日常回应。',
      },
      {
        partnerName: '好友 Sam',
        partnerAvatar: '🙋‍♂️',
        partnerEn: "Let's meet at 2 PM near the park. See you then!",
        partnerIpa: '/lets miːt æt tuː piː em nɪr ðə pɑːrk siː juː ðen/',
        partnerZh: '我们下午两点在公园附近见吧，到时候见！',
        userPromptZh: '确认约定并道别：',
        options: [
          { en: 'Deal! See you on Saturday!', zh: '一言为定！周六见！', isBest: true },
          { en: 'Good morning!', zh: '早上好！', isBest: false },
          { en: 'Excuse me.', zh: '打扰一下。', isBest: false },
        ],
        alternatives: [
          { en: 'Great, see you then!', zh: '太好了，到时候见！' },
          { en: 'Okay, catch you later!', zh: '好的，回头见！' },
        ],
        naturalExpression: "Perfect! Text me when you're on your way!",
        explanationZh:
          '和朋友确认好时间后，说一声 "See you then!"（到时候见！）比 "Goodbye" 更亲切自然。',
      },
    ],
  },
  {
    id: 'patient',
    roleTitle: '病人',
    roleEn: 'Patient',
    emoji: '🩺',
    sceneDesc: '看医生时清楚描述头痛、发烧与拿药频率（旅行必备安全口语）',
    partnerLabel: '医生 (Doctor)',
    userLabel: '病人 (Patient)',
    turns: [
      {
        partnerName: '诊所医生',
        partnerAvatar: '👨‍⚕️',
        partnerEn: 'Hello, please have a seat. What seems to be the problem?',
        partnerIpa: '/həˈloʊ pliːz hæv ə siːt wʌt siːmz tuː biː ðə ˈprɑːbləm/',
        partnerZh: '你好，请坐。请问哪里不舒服？',
        userPromptZh: '清楚说明你头痛而且有点发烧：',
        options: [
          { en: 'I have a headache and a fever.', zh: '我头痛，还有点发烧。', isBest: true },
          { en: 'I like sunny days.', zh: '我喜欢晴天。', isBest: false },
          { en: 'How much is it?', zh: '这个多少钱？', isBest: false },
        ],
        alternatives: [
          { en: "My head hurts and I feel hot.", zh: '我头很痛，觉得浑身发热。' },
          { en: "I don't feel well today.", zh: '我今天感觉不太舒服。' },
        ],
        naturalExpression: "I've had a bad headache since last night.",
        explanationZh:
          '表达“哪里痛/生病”的黄金公式是 "I have a + 症状"，例如 a headache（头痛）、a fever（发烧）、a stomachache（胃痛）。',
      },
      {
        partnerName: '诊所医生',
        partnerAvatar: '👨‍⚕️',
        partnerEn: 'How long have you felt like this?',
        partnerIpa: '/haʊ lɔːŋ hæv juː felt laɪk ðɪs/',
        partnerZh: '你像这样不舒服多久了？',
        userPromptZh: '告诉医生从昨天开始的：',
        options: [
          { en: 'For two days, since yesterday morning.', zh: '两天了，从昨天早上开始。', isBest: true },
          { en: 'Two apples, please.', zh: '请给我两个苹果。', isBest: false },
          { en: 'Yes, I am a student.', zh: '是的，我是学生。', isBest: false },
        ],
        alternatives: [
          { en: 'About two days.', zh: '大约两天了。' },
          { en: 'It started yesterday.', zh: '昨天开始的。' },
        ],
        naturalExpression: 'It started about two days ago.',
        explanationZh:
          '零基础回答 "How long"（多久）不需要复杂时态，直接用 "For + 时间段"（如 For two days）就能让医生立刻听懂。',
      },
      {
        partnerName: '诊所医生',
        partnerAvatar: '👨‍⚕️',
        partnerEn: 'Take this medicine twice a day after meals and drink more water.',
        partnerIpa: '/teɪk ðɪs ˈmedɪsn twaɪs ə deɪ ˈæftər miːlz ænd drɪŋk mɔːr ˈwɔːtər/',
        partnerZh: '这个药饭后吃，一天两次，多喝水。',
        userPromptZh: '再次确认吃药时间和谢意：',
        options: [
          { en: 'Got it, twice a day after meals. Thank you, doctor!', zh: '明白了，饭后一天两次。谢谢医生！', isBest: true },
          { en: 'Where is the hotel?', zh: '酒店在哪里？', isBest: false },
          { en: 'Nice to meet you.', zh: '很高兴认识你。', isBest: false },
        ],
        alternatives: [
          { en: 'Okay, thank you very much!', zh: '好的，非常感谢您！' },
          { en: 'Should I take it with warm water?', zh: '我需要用温水吃吗？' },
        ],
        naturalExpression: 'Got it. Thanks a lot, doctor!',
        explanationZh:
          '吃药用动词 take（take medicine），不要用 eat（eat medicine 是常见中式英语错误）。',
      },
    ],
  },
  {
    id: 'student',
    roleTitle: '学生',
    roleEn: 'Student',
    emoji: '🎓',
    sceneDesc: '课堂上向老师提问、请老师说慢一点与自我介绍',
    partnerLabel: '外教老师 (Teacher)',
    userLabel: '学生 (Student)',
    turns: [
      {
        partnerName: '外教老师',
        partnerAvatar: '👩‍🏫',
        partnerEn: 'Welcome to class! Could you introduce yourself briefly?',
        partnerIpa: '/ˈwelkəm tuː klæs kʊd juː ˌɪntrəˈduːs jʊrˈself ˈbriːfli/',
        partnerZh: '欢迎来到课堂！能简单自我介绍一下吗？',
        userPromptZh: '大方说出自己的名字和目标：',
        options: [
          { en: "Hi everyone! I'm Lin, and I'm learning English for travel.", zh: '大家好！我叫林，我学英语是为了旅行。', isBest: true },
          { en: 'No problem, bye!', zh: '没问题，拜拜！', isBest: false },
          { en: 'This is a red pen.', zh: '这是一支红笔。', isBest: false },
        ],
        alternatives: [
          { en: 'Hello, my name is Lin. Nice to meet you all!', zh: '你好，我叫林，很高兴认识大家！' },
          { en: "I'm a beginner, nice to meet you!", zh: '我是零基础初学者，很高兴认识您！' },
        ],
        naturalExpression: "Hi everyone! I'm Lin. I'm really excited to learn with you!",
        explanationZh:
          '用 "I\'m + 名字, and I\'m learning English for + 目的" 是最清晰得体的课堂自我介绍模板。',
      },
      {
        partnerName: '外教老师',
        partnerAvatar: '👩‍🏫',
        partnerEn: 'Did you catch the pronunciation of that new phrase?',
        partnerIpa: '/dɪd juː kætʃ ðə prəˌnʌnsiˈeɪʃn əv ðæt nuː freɪz/',
        partnerZh: '刚刚那个新短语的发音你们听清了吗？',
        userPromptZh: '如果没听清，礼貌请老师再慢速说一遍：',
        options: [
          { en: 'Sorry, could you say that again more slowly?', zh: '不好意思，您能再慢一点说一遍吗？', isBest: true },
          { en: 'Pardon? Could you repeat that, please?', zh: '抱歉，您能重复一下吗？', isBest: false, isAcceptable: true },
          { en: 'You speak too fast!', zh: '你说得太快了！（略显生硬）', isBest: false },
        ],
        alternatives: [
          { en: 'Pardon? Could you repeat that, please?', zh: '抱歉，您能重复一下吗？' },
          { en: 'Sorry, I missed that part.', zh: '不好意思，我没听清那部分。' },
        ],
        naturalExpression: 'Sorry, could you please repeat that slowly?',
        explanationZh:
          '不要说 "You speak too fast"，这会让人感觉在指责对方；换成 "Could you speak a bit slower, please?" 立刻变得非常礼貌。',
      },
      {
        partnerName: '外教老师',
        partnerAvatar: '👩‍🏫',
        partnerEn: 'Of course! Great question. Keep practicing every day!',
        partnerIpa: '/əv kɔːrs ɡreɪt ˈkwestʃən kiːp ˈpræktɪsɪŋ ˈevri deɪ/',
        partnerZh: '当然可以！问得好，每天坚持练习哦！',
        userPromptZh: '感谢老师的耐心解答：',
        options: [
          { en: 'Thank you! That really helps me a lot.', zh: '谢谢老师！这真的帮了我很大忙。', isBest: true },
          { en: 'Turn right at the corner.', zh: '在拐角右转。', isBest: false },
          { en: 'To go, please.', zh: '打包带走。', isBest: false },
        ],
        alternatives: [
          { en: 'Thanks, I get it now!', zh: '谢谢，我现在明白啦！' },
          { en: 'I will keep practicing!', zh: '我会坚持练习的！' },
        ],
        naturalExpression: 'Thank you so much! Now it makes total sense!',
        explanationZh:
          '当别人耐心帮了你时，"That helps a lot!"（这太有帮助了！）是让对方非常开心的高分表达。',
      },
    ],
  },
];
