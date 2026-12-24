import { SpeakingScenario } from '../types';
import { SCENARIOS_EXPANSION } from './scenariosExpansion';

const ORIGINAL_SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: 'intro',
    title: '自我介绍',
    emoji: '🪪',
    description: '自信报出名字、家乡和爱好，开启第一句英文交流。',
    roleA: '新朋友 Alex',
    roleB: '你',
    coreWords: [
      { word: 'name', ipa: '/neɪm/', meaning: '名字' },
      { word: 'China', ipa: '/ˈtʃaɪnə/', meaning: '中国' },
      { word: 'hobby', ipa: '/ˈhɑːbi/', meaning: '爱好' },
    ],
    corePhrases: [
      { en: 'My name is...', ipa: '/maɪ neɪm ɪz/', zh: '我的名字叫……' },
      { en: "I'm from China.", ipa: '/aɪm frʌm ˈtʃaɪnə/', zh: '我来自中国。' },
      { en: 'Nice to meet you!', ipa: '/naɪs tuː miːt juː/', zh: '很高兴认识你！' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Alex', avatar: '🧑‍💻', en: "Hi there! I'm Alex. What's your name?", ipa: '/haɪ ðer aɪm ˈælɪks wʌts jʊr neɪm/', zh: '嗨！我是亚历克斯，你叫什么名字？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: "Hello Alex! I'm Lin. Nice to meet you.", ipa: '/həˈloʊ ˈælɪks aɪm lɪn naɪs tuː miːt juː/', zh: '你好亚历克斯！我是林，很高兴认识你。' },
      { speaker: 'A', name: 'Alex', avatar: '🧑‍💻', en: 'Nice to meet you too! Where are you from?', ipa: '/naɪs tuː miːt juː tuː wer ɑːr juː frʌm/', zh: '我也很高兴认识你！你来自哪里？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: "I'm from China. I love music and food!", ipa: '/aɪm frʌm ˈtʃaɪnə aɪ lʌv ˈmjuːzɪk ænd fuːd/', zh: '我来自中国。我喜欢音乐和美食！' },
    ],
    interactiveTurns: [
      {
        npcLine: "Hi! I'm Alex. What's your name?",
        npcIpa: '/haɪ aɪm ˈælɪks wʌts jʊr neɪm/',
        npcZh: '嗨！我是亚历克斯，你叫什么名字？',
        options: [
          { en: "Hi Alex! My name is Lin. Nice to meet you.", zh: '嗨亚历克斯！我叫林，很高兴认识你。', isBest: true, feedbackZh: '非常礼貌又自然！完美回应了对方的自我介绍。' },
          { en: 'How much is it?', zh: '这个多少钱？', isBest: false, feedbackZh: '这是购物问价的句子，这里对方在问你的名字哦！' },
          { en: 'My name Lin.', zh: '我的名字林。', isBest: false, feedbackZh: '小提醒：别忘了加上 be 动词 is 哦（My name is...）。' },
        ],
      },
      {
        npcLine: 'Where are you from, Lin?',
        npcIpa: '/wer ɑːr juː frʌm lɪn/',
        npcZh: '林，你来自哪里？',
        options: [
          { en: "I'm from China.", zh: '我来自中国。', isBest: true, feedbackZh: '太棒了！简单清晰又准确！' },
          { en: 'I am come from China.', zh: '我来自中国（常见语法错）。', isBest: false, feedbackZh: '注意 am 和 come 不能连用，直接说 I’m from China 即可。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I am from China, and I like ',
      templateAfter: '.',
      zhBefore: '我来自中国，我喜欢',
      options: [
        { en: 'traveling', zh: '旅行' },
        { en: 'cooking', zh: '做饭' },
        { en: 'music', zh: '听音乐' },
        { en: 'learning English', zh: '学英语' },
      ],
    },
  },
  {
    id: 'greeting',
    title: '日常打招呼',
    emoji: '👋',
    description: '早中晚自然寒暄，告别不再只会说 Bye-bye。',
    roleA: '邻居 Mia',
    roleB: '你',
    coreWords: [
      { word: 'morning', ipa: '/ˈmɔːrnɪŋ/', meaning: '早上' },
      { word: 'weekend', ipa: '/ˈwiːkend/', meaning: '周末' },
      { word: 'later', ipa: '/ˈleɪtər/', meaning: '稍后' },
    ],
    corePhrases: [
      { en: 'Good morning! How are you?', ipa: '/ɡʊd ˈmɔːrnɪŋ haʊ ɑːr juː/', zh: '早上好！你好吗？' },
      { en: "I'm good, thanks!", ipa: '/aɪm ɡʊd θæŋks/', zh: '我很好，谢谢！' },
      { en: 'Have a nice day!', ipa: '/hæv ə naɪs deɪ/', zh: '祝你今天愉快！' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Mia', avatar: '👩', en: 'Good morning! How are you today?', ipa: '/ɡʊd ˈmɔːrnɪŋ haʊ ɑːr juː təˈdeɪ/', zh: '早上好！你今天怎么样？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: "Morning, Mia! I'm good, thanks. And you?", ipa: '/ˈmɔːrnɪŋ ˈmiːə aɪm ɡʊd θæŋks ænd juː/', zh: '早啊米娅！我很好，谢谢，你呢？' },
      { speaker: 'A', name: 'Mia', avatar: '👩', en: "I'm great! Have a nice day at work.", ipa: '/aɪm ɡreɪt hæv ə naɪs deɪ æt wɜːrk/', zh: '我超棒！祝你今天工作顺利。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you, you too! See you later.', ipa: '/θæŋk juː juː tuː siː juː ˈleɪtər/', zh: '谢谢，你也是！回头见。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Hey! How is it going?',
        npcIpa: '/heɪ haʊ ɪz ɪt ˈɡoʊɪŋ/',
        npcZh: '嘿！最近怎么样？',
        options: [
          { en: "Pretty good, thanks! How about you?", zh: '挺好的，谢谢！你呢？', isBest: true, feedbackZh: '太地道了！反问一句 How about you? 让对话继续下去。' },
          { en: 'Good night!', zh: '晚安！', isBest: false, feedbackZh: 'Good night 只在睡前告别用哦。' },
        ],
      },
      {
        npcLine: 'Enjoy your weekend!',
        npcIpa: '/ɪnˈdʒɔɪ jʊr ˈwiːkend/',
        npcZh: '祝你周末愉快！',
        options: [
          { en: 'Thanks, you too!', zh: '谢谢，你也是！', isBest: true, feedbackZh: '满分回应！简洁又热情。' },
          { en: "I don't know.", zh: '我不知道。', isBest: false, feedbackZh: '别人祝福你时回一句 You too! 就好啦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Have a great ',
      templateAfter: '!',
      zhBefore: '祝你有个美好的',
      options: [
        { en: 'day', zh: '一天' },
        { en: 'weekend', zh: '周末' },
        { en: 'trip', zh: '旅行' },
      ],
    },
  },
  {
    id: 'ordering',
    title: '餐厅点餐与结账',
    emoji: '🍜',
    description: '看菜单、点招牌菜、询问忌口并礼貌买单。',
    roleA: '服务员 Sam',
    roleB: '你',
    coreWords: [
      { word: 'menu', ipa: '/ˈmenjuː/', meaning: '菜单' },
      { word: 'water', ipa: '/ˈwɔːtər/', meaning: '水' },
      { word: 'check', ipa: '/tʃek/', meaning: '账单' },
    ],
    corePhrases: [
      { en: 'Could I have the menu, please?', ipa: '/kʊd aɪ hæv ðə ˈmenjuː pliːz/', zh: '请给我看一下菜单。' },
      { en: "I'd like a cup of coffee.", ipa: '/aɪd laɪk ə kʌp əv ˈkɔːfi/', zh: '我想来一杯咖啡。' },
      { en: 'The check, please.', ipa: '/ðə tʃek pliːz/', zh: '请结账。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Sam', avatar: '🧑‍🍳', en: 'Good afternoon! Are you ready to order?', ipa: '/ɡʊd ˈɑːftərnuːn ɑːr juː ˈredi tuː ˈɔːrdər/', zh: '下午好！您准备好点餐了吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes. Could I have a bowl of beef noodles, please?', ipa: '/jes kʊd aɪ hæv ə boʊl əv biːf ˈnuːdlz pliːz/', zh: '好了。请给我来一碗牛肉面。' },
      { speaker: 'A', name: 'Sam', avatar: '🧑‍🍳', en: 'Sure! Would you like anything to drink?', ipa: '/ʃʊr wʊd juː laɪk ˈeniθɪŋ tuː drɪŋk/', zh: '好的！您需要喝点什么吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Just some warm water, thanks. And the check later.', ipa: '/dʒʌst sʌm wɔːrm ˈwɔːtər θæŋks ænd ðə tʃek ˈleɪtər/', zh: '只要一些温水，谢谢。等下再结账。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Are you ready to order?',
        npcIpa: '/ɑːr juː ˈredi tuː ˈɔːrdər/',
        npcZh: '您准备好点餐了吗？',
        options: [
          { en: 'Yes, I would like a coffee, please.', zh: '好了，我想来一杯咖啡。', isBest: true, feedbackZh: '非常礼貌标准地点餐回答！' },
          { en: 'I am a cat.', zh: '我是一只猫。', isBest: false, feedbackZh: '点餐时请告诉服务员你想吃什么哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I would like ',
      templateAfter: ', please.',
      zhBefore: '我想来一份',
      options: [
        { en: 'a cup of tea', zh: '一杯茶' },
        { en: 'some noodles', zh: '一些面条' },
        { en: 'a bottle of water', zh: '一瓶水' },
      ],
    },
  },
  {
    id: 'shopping',
    title: '商场购物与询价',
    emoji: '🛍️',
    description: '看中一件衣服，询问价格并要求试穿。',
    roleA: '导购 Emma',
    roleB: '你',
    coreWords: [
      { word: 'much', ipa: '/mʌtʃ/', meaning: '多少（钱）' },
      { word: 'try', ipa: '/traɪ/', meaning: '尝试' },
      { word: 'size', ipa: '/saɪz/', meaning: '尺寸/尺码' },
    ],
    corePhrases: [
      { en: 'How much is this?', ipa: '/haʊ mʌtʃ ɪz ðɪs/', zh: '这个多少钱？' },
      { en: 'Can I try it on?', ipa: '/kæn aɪ traɪ ɪt ɑːn/', zh: '我能试穿一下吗？' },
      { en: "I'll take it.", ipa: '/aɪl teɪk ɪt/', zh: '我就要这件了。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Emma', avatar: '👩‍💼', en: 'Hello! Can I help you find something?', ipa: '/həˈloʊ kən aɪ help juː faɪnd ˈsʌmθɪŋ/', zh: '您好！有什么需要我帮您找的吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes, how much is this jacket? Can I try it on?', ipa: '/jes haʊ mʌtʃ ɪz ðɪs ˈdʒækɪt kæn aɪ traɪ ɪt ɑːn/', zh: '是的，这件夹克多少钱？我能试穿一下吗？' },
      { speaker: 'A', name: 'Emma', avatar: '👩‍💼', en: 'It is fifty dollars. The fitting room is right over there.', ipa: '/ɪt ɪz ˈfɪfti ˈdɑːlərz ðə ˈfɪtɪŋ ruːm ɪz raɪt ˈoʊvər ðer/', zh: '五十美元。试穿室就在那边。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Great, thank you!', ipa: '/ɡreɪt θæŋk juː/', zh: '太好了，谢谢你！' },
    ],
    interactiveTurns: [
      {
        npcLine: 'How much is this?',
        npcIpa: '/haʊ mʌtʃ ɪz ðɪs/',
        npcZh: '这个多少钱？',
        options: [
          { en: 'It is twenty dollars.', zh: '二十美元。', isBest: true, feedbackZh: '完美回答价格！' },
          { en: 'I am fine.', zh: '我很好。', isBest: false, feedbackZh: '对方在问价格哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Do you have this in a ',
      templateAfter: ' size?',
      zhBefore: '你们有',
      options: [
        { en: 'smaller', zh: '更小' },
        { en: 'larger', zh: '更大' },
      ],
    },
  },
  {
    id: 'transport',
    title: '问路与乘坐地铁',
    emoji: '🚇',
    description: '在街头向路人打听地铁站方向，顺利到达目的地。',
    roleA: '路人 Tom',
    roleB: '你',
    coreWords: [
      { word: 'station', ipa: '/ˈsteɪʃn/', meaning: '车站' },
      { word: 'left', ipa: '/left/', meaning: '左边' },
      { word: 'straight', ipa: '/streɪt/', meaning: '直行' },
    ],
    corePhrases: [
      { en: 'Where is the subway station?', ipa: '/wer ɪz ðə ˈsʌbweɪ ˈsteɪʃn/', zh: '地铁站在哪里？' },
      { en: 'Go straight and turn left.', ipa: '/ɡoʊ streɪt ænd tɜːrn left/', zh: '一直直走然后左转。' },
    ],
    dialogue: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, where is the nearest subway station?', ipa: '/ɪkˈskjuːz miː wer ɪz ðə ˈnɪrɪst ˈsʌbweɪ ˈsteɪʃn/', zh: '打扰一下，最近的地铁站在哪里？' },
      { speaker: 'A', name: 'Tom', avatar: '🚶‍♂️', en: 'Go straight ahead and turn left at the corner.', ipa: '/ɡoʊ streɪt əˈhed ænd tɜːrn left æt ðə ˈkɔːrnər/', zh: '一直直走，在拐角处左转。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Is it far from here?', ipa: '/ɪz ɪt fɑːr frʌm hɪr/', zh: '离这里远吗？' },
      { speaker: 'A', name: 'Tom', avatar: '🚶‍♂️', en: 'No, only five minutes on foot.', ipa: '/noʊ ˈoʊnli faɪv ˈmɪnɪts ɑːn fʊt/', zh: '不远，步行只要五分钟。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Excuse me, where is the station?',
        npcIpa: '/ɪkˈskjuːz miː wer ɪz ðə ˈsteɪʃn/',
        npcZh: '请问车站在哪里？',
        options: [
          { en: 'Go straight and turn right.', zh: '直走然后右转。', isBest: true, feedbackZh: '标准的指路回答！' },
          { en: 'I like apples.', zh: '我喜欢苹果。', isBest: false, feedbackZh: '别人在问路哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Turn ',
      templateAfter: ' at the next corner.',
      zhBefore: '在下一个路口',
      options: [
        { en: 'left', zh: '左转' },
        { en: 'right', zh: '右转' },
      ],
    },
  },
  {
    id: 'hotel',
    title: '酒店入住与寄存行李',
    emoji: '🏨',
    description: '出示护照办理入住，寄存行李并询问退房时间。',
    roleA: '前台经理',
    roleB: '你',
    coreWords: [
      { word: 'reservation', ipa: '/ˌrezərˈveɪʃn/', meaning: '预订' },
      { word: 'passport', ipa: '/ˈpæspɔːrt/', meaning: '护照' },
      { word: 'breakfast', ipa: '/ˈbrekfəst/', meaning: '早餐' },
    ],
    corePhrases: [
      { en: 'I have a reservation.', ipa: '/aɪ hæv ə ˌrezərˈveɪʃn/', zh: '我有一个预订。' },
      { en: 'Is breakfast included?', ipa: '/ɪz ˈbrekfəst ɪnˈkluːdɪd/', zh: '包含早餐吗？' },
      { en: 'What time is check-out?', ipa: '/wʌt taɪm ɪz tʃek aʊt/', zh: '退房时间是几点？' },
    ],
    dialogue: [
      { speaker: 'A', name: '前台', avatar: '🧑‍💼', en: 'Good afternoon! Welcome to our hotel.', ipa: '/ɡʊd ˈɑːftərnuːn ˈwelkəm tuː ˈaʊər hoʊˈtel/', zh: '下午好！欢迎来到我们酒店。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hello, I have a reservation under the name Lin. Here is my passport.', ipa: '/həˈloʊ aɪ hæv ə ˌrezərˈveɪʃn ˈʌndər ðə neɪm lɪn hɪr ɪz maɪ ˈpæspɔːrt/', zh: '你好，我以林的名字预订了房间。这是我的护照。' },
      { speaker: 'A', name: '前台', avatar: '🧑‍💼', en: 'Thank you. Breakfast is served from 7 to 10 AM.', ipa: '/θæŋk juː ˈbrekfəst ɪz sɜːrvd frʌm seɪvən tuː ten eɪ em/', zh: '谢谢。早餐在早上 7 点到 10 点供应。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Great! What time is check-out tomorrow?', ipa: '/ɡreɪt wʌt taɪm ɪz tʃek aʊt təˈmɑːroʊ/', zh: '太好了！明天退房时间是几点？' },
    ],
    interactiveTurns: [
      {
        npcLine: 'May I see your passport, please?',
        npcIpa: '/meɪ aɪ siː jʊr ˈpæspɔːrt pliːz/',
        npcZh: '请出示您的护照好吗？',
        options: [
          { en: 'Sure, here is my passport and reservation.', zh: '好的，这是我的护照和预订单。', isBest: true, feedbackZh: '非常标准得体的入住回答！' },
          { en: 'I want to buy shoes.', zh: '我想买鞋子。', isBest: false, feedbackZh: '这里是酒店前台办理入住哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'What time is ',
      templateAfter: '?',
      zhBefore: '请问',
      options: [
        { en: 'check-out', zh: '退房' },
        { en: 'breakfast', zh: '吃早餐' },
      ],
    },
  },
  {
    id: 'airport',
    title: '机场值机与行李提取',
    emoji: '✈️',
    description: '换登机牌、托运行李并在到达后寻找行李提取处。',
    roleA: '地勤人员',
    roleB: '你',
    coreWords: [
      { word: 'flight', ipa: '/flaɪt/', meaning: '航班' },
      { word: 'gate', ipa: '/ɡeɪt/', meaning: '登机口' },
      { word: 'baggage', ipa: '/ˈbæɡɪdʒ/', meaning: '行李' },
    ],
    corePhrases: [
      { en: 'Where is gate number five?', ipa: '/wer ɪz ɡeɪt ˈnʌmbər faɪv/', zh: '五号登机口在哪里？' },
      { en: 'Where is baggage claim?', ipa: '/wer ɪz ˈbæɡɪdʒ kleɪm/', zh: '行李提取处在哪里？' },
    ],
    dialogue: [
      { speaker: 'A', name: '地勤', avatar: '👩‍✈️', en: 'Good morning! Where are you flying to today?', ipa: '/ɡʊd ˈmɔːrnɪŋ wer ɑːr juː ˈflaɪɪŋ tuː təˈdeɪ/', zh: '早上好！您今天飞往哪里？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I am flying to London. Here is my ticket.', ipa: '/aɪ əm ˈflaɪɪŋ tuː ˈlʌndən hɪr ɪz maɪ ˈtɪkɪt/', zh: '我要飞往伦敦。这是我的机票。' },
      { speaker: 'A', name: '地勤', avatar: '👩‍✈️', en: 'Thank you. Your gate is number twelve.', ipa: '/θæŋk juː jʊr ɡeɪt ɪz ˈnʌmbər twelv/', zh: '谢谢。您的登机口是 12 号。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you so much!', ipa: '/θæŋk juː soʊ mʌtʃ/', zh: '非常感谢！' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Where is baggage claim?',
        npcIpa: '/wer ɪz ˈbæɡɪdʒ kleɪm/',
        npcZh: '请问行李提取处在哪里？',
        options: [
          { en: 'It is downstairs on your right.', zh: '在楼下你的右手边。', isBest: true, feedbackZh: '清晰准确的指路回答！' },
          { en: 'I am eating noodles.', zh: '我在吃面条。', isBest: false, feedbackZh: '对方在寻找行李提取处哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Where is ',
      templateAfter: '?',
      zhBefore: '请问',
      options: [
        { en: 'gate twelve', zh: '12号登机口' },
        { en: 'baggage claim', zh: '行李提取处' },
      ],
    },
  },
  {
    id: 'directions',
    title: '方向指引与确认',
    emoji: '🧭',
    description: '向问路人确认目的地是否还在附近，避免走错路。',
    roleA: '市民',
    roleB: '你',
    coreWords: [
      { word: 'far', ipa: '/fɑːr/', meaning: '远的' },
      { word: 'near', ipa: '/nɪr/', meaning: '附近的' },
      { word: 'corner', ipa: '/ˈkɔːrnər/', meaning: '拐角' },
    ],
    corePhrases: [
      { en: 'Is it far from here?', ipa: '/ɪz ɪt fɑːr frʌm hɪr/', zh: '离这里远吗？' },
      { en: 'It is right around the corner.', ipa: '/ɪt ɪz raɪt əˈraʊnd ðə ˈkɔːrnər/', zh: '就在拐角不远处。' },
    ],
    dialogue: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, is the post office near here?', ipa: '/ɪkˈskjuːz miː ɪz ðə poʊst ˈɑːfɪs nɪr hɪr/', zh: '打扰一下，邮局在附近吗？' },
      { speaker: 'A', name: '市民', avatar: '👤', en: 'Yes, it is right around the corner.', ipa: '/jes ɪt ɪz raɪt əˈraʊnd ðə ˈkɔːrnər/', zh: '是的，就在拐角不远。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you for your help!', ipa: '/θæŋk juː fɔːr jʊr help/', zh: '谢谢你的帮忙！' },
      { speaker: 'A', name: '市民', avatar: '👤', en: 'You are welcome!', ipa: '/juː ɑːr ˈwelkəm/', zh: '不客气！' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Is it far from here?',
        npcIpa: '/ɪz ɪt fɑːr frʌm hɪr/',
        npcZh: '离这里远吗？',
        options: [
          { en: 'No, only two minutes on foot.', zh: '不远，步行只要两分钟。', isBest: true, feedbackZh: '极为地道的日常回答！' },
          { en: 'I am reading a book.', zh: '我在读书。', isBest: false, feedbackZh: '对方在询问距离远近哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'It is about ',
      templateAfter: ' minutes on foot.',
      zhBefore: '步行大约',
      options: [
        { en: 'five', zh: '五分钟' },
        { en: 'ten', zh: '十分钟' },
      ],
    },
  },
  {
    id: 'hospital',
    title: '看病与身体不适',
    emoji: '🏥',
    description: '向医生或药剂师描述头痛发烧等症状，买药求助。',
    roleA: '医生',
    roleB: '你',
    coreWords: [
      { word: 'headache', ipa: '/ˈhedeɪk/', meaning: '头痛' },
      { word: 'fever', ipa: '/ˈfiːvər/', meaning: '发烧' },
      { word: 'doctor', ipa: '/ˈdɑːktər/', meaning: '医生' },
    ],
    corePhrases: [
      { en: 'I have a headache.', ipa: '/aɪ hæv ə ˈhedeɪk/', zh: '我头痛。' },
      { en: 'I do not feel well today.', ipa: '/aɪ duː nɑːt fiːl wel təˈdeɪ/', zh: '我今天感觉不太舒服。' },
    ],
    dialogue: [
      { speaker: 'A', name: '医生', avatar: '👨‍⚕️', en: 'Hello! How are you feeling today?', ipa: '/həˈloʊ haʊ ɑːr juː ˈfiːlɪŋ təˈdeɪ/', zh: '你好！你今天感觉怎么样？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I do not feel well. I have a headache and a fever.', ipa: '/aɪ duː nɑːt fiːl wel aɪ hæv ə ˈhedeɪk ænd ə ˈfiːvər/', zh: '我感觉不太舒服。我头痛并且发烧了。' },
      { speaker: 'A', name: '医生', avatar: '👨‍⚕️', en: 'Let me check your temperature. Open your mouth.', ipa: '/let miː tʃek jʊr ˈtemprətʃər ˈoʊpən jʊr maʊθ/', zh: '让我量一下体温。张开嘴巴。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Okay, thank you doctor.', ipa: '/oʊˈkeɪ θæŋk juː ˈdɑːktər/', zh: '好的，谢谢医生。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'What\'s wrong with you?',
        npcIpa: '/wʌts rɔːŋ wɪð juː/',
        npcZh: '你怎么啦？哪里不舒服？',
        options: [
          { en: 'I have a bad headache.', zh: '我头痛得很厉害。', isBest: true, feedbackZh: '准确描述了病情！' },
          { en: 'I want to play football.', zh: '我想踢足球。', isBest: false, feedbackZh: '看病时要描述身体症状哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'I have a ',
      templateAfter: '.',
      zhBefore: '我得了',
      options: [
        { en: 'headache', zh: '头痛' },
        { en: 'cold', zh: '感冒' },
      ],
    },
  },
  {
    id: 'weather',
    title: '天气谈论与提醒带伞',
    emoji: '☀️',
    description: '谈论今天晴朗或下雨的天气，贴心提醒朋友带伞。',
    roleA: '朋友 Anna',
    roleB: '你',
    coreWords: [
      { word: 'weather', ipa: '/ˈweðər/', meaning: '天气' },
      { word: 'sunny', ipa: '/ˈsʌni/', meaning: '晴朗的' },
      { word: 'umbrella', ipa: '/ʌmˈbrelə/', meaning: '雨伞' },
    ],
    corePhrases: [
      { en: "What's the weather like?", ipa: '/wʌts ðə ˈweðər laɪk/', zh: '天气怎么样？' },
      { en: 'Take an umbrella with you.', ipa: '/teɪk ən ʌmˈbrelə wɪð juː/', zh: '随身带把伞吧。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Anna', avatar: '👧', en: 'What is the weather like outside?', ipa: '/wʌt ɪz ðə ˈweðər laɪk ˈaʊtsaɪd/', zh: '外面天气怎么样？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It looks like rain. Take an umbrella with you!', ipa: '/ɪt lʊks laɪk reɪn teɪk ən ʌmˈbrelə wɪð juː/', zh: '看起来要下雨了。带把伞吧！' },
      { speaker: 'A', name: 'Anna', avatar: '👧', en: 'Good catch! Thank you so much.', ipa: '/ɡʊd kætʃ θæŋk juː soʊ mʌtʃ/', zh: '提醒得太及时了！非常感谢。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'You are welcome!', ipa: '/juː ɑːr ˈwelkəm/', zh: '不客气！' },
    ],
    interactiveTurns: [
      {
        npcLine: 'How is the weather today?',
        npcIpa: '/haʊ ɪz ðə ˈweðər təˈdeɪ/',
        npcZh: '今天天气怎么样？',
        options: [
          { en: 'It is sunny and warm.', zh: '今天晴朗而且很暖和。', isBest: true, feedbackZh: '完美回答天气状况！' },
          { en: 'I am twenty years old.', zh: '我二十岁。', isBest: false, feedbackZh: '别人在问天气哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'It is ',
      templateAfter: ' today.',
      zhBefore: '今天天气',
      options: [
        { en: 'sunny', zh: '晴朗' },
        { en: 'raining', zh: '下雨' },
      ],
    },
  },
  {
    id: 'smalltalk',
    title: '日常闲聊与近况',
    emoji: '☕',
    description: '老朋友重逢，互道最近过得怎么样，分享快乐。',
    roleA: '老朋友 Ben',
    roleB: '你',
    coreWords: [
      { word: 'busy', ipa: '/ˈbɪzi/', meaning: '忙碌的' },
      { word: 'happy', ipa: '/ˈhæpi/', meaning: '高兴的' },
      { word: 'coffee', ipa: '/ˈkɔːfi/', meaning: '咖啡' },
    ],
    corePhrases: [
      { en: 'How have you been?', ipa: '/haʊ hæv juː biːn/', zh: '你最近过得怎么样？' },
      { en: 'Just busy with work.', ipa: '/dʒʌst ˈbɪzi wɪð wɜːrk/', zh: '就是工作有点忙。' },
    ],
    dialogue: [
      { speaker: 'A', name: 'Ben', avatar: '👦', en: 'Long time no see! How have you been?', ipa: '/lɔːŋ taɪm noʊ siː haʊ hæv juː biːn/', zh: '好久不见！你最近过得怎么样？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Pretty good, thanks! Just busy with work.', ipa: '/ˈprɪti ɡʊd θæŋks dʒʌst ˈbɪzi wɪð wɜːrk/', zh: '挺好的，谢谢！就是工作有点忙。' },
      { speaker: 'A', name: 'Ben', avatar: '👦', en: 'Let us grab a coffee together sometime.', ipa: '/let ʌs ɡræb ə ˈkɔːfi təˈɡeðər ˈsʌmtaɪm/', zh: '有空一起去喝杯咖啡吧。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Sounds great! Let us do that this weekend.', ipa: '/saʊnds ɡreɪt let ʌs duː ðæt ðɪs ˈwiːkend/', zh: '听起来不错！咱们这周末就去。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'How have you been lately?',
        npcIpa: '/haʊ hæv juː biːn ˈleɪtli/',
        npcZh: '你最近过得怎么样？',
        options: [
          { en: 'Pretty good, just studying English.', zh: '挺好的，一直在学英语。', isBest: true, feedbackZh: '地道又亲切的寒暄！' },
          { en: 'One ticket to Paris.', zh: '一张去巴黎的票。', isBest: false, feedbackZh: '答非所问哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Just busy with ',
      templateAfter: '.',
      zhBefore: '最近都在忙',
      options: [
        { en: 'work', zh: '工作' },
        { en: 'study', zh: '学习' },
      ],
    },
  },
  {
    id: 'emergency',
    title: '紧急求助与应急',
    emoji: '🆘',
    description: '丢钱包、迷路、手机没电、急需帮助时冷静开口。',
    roleA: '工作人员',
    roleB: '你',
    coreWords: [
      { word: 'help', ipa: '/help/', meaning: '帮助' },
      { word: 'lost', ipa: '/lɔːst/', meaning: '丢失/迷路' },
      { word: 'police', ipa: '/pəˈliːs/', meaning: '警察' },
    ],
    corePhrases: [
      { en: 'Can you help me? It is urgent.', ipa: '/kæn juː help miː ɪt ɪz ˈɜːrdʒənt/', zh: '你能帮我吗？很紧急。' },
      { en: 'I lost my bag.', ipa: '/aɪ lɔːst maɪ bæɡ/', zh: '我的包丢了。' },
      { en: 'Please call the police.', ipa: '/pliːz kɔːl ðə pəˈliːs/', zh: '请帮忙报警。' },
    ],
    dialogue: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, please help me! I lost my phone.', ipa: '/ɪkˈskjuːz miː pliːz help miː aɪ lɔːst maɪ foʊn/', zh: '打扰了，请帮帮我！我的手机丢了。' },
      { speaker: 'A', name: '工作人员', avatar: '👮', en: 'Stay calm. Where did you last see it?', ipa: '/steɪ kɑːm wer dɪd juː læst siː ɪt/', zh: '别慌，你最后一次看到它是在哪里？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'At the coffee shop near gate five.', ipa: '/æt ðə ˈkɔːfi ʃɑːp nɪr ɡeɪt faɪv/', zh: '在五号口旁边的咖啡店里。' },
      { speaker: 'A', name: '工作人员', avatar: '👮', en: 'Let me call them right now to check.', ipa: '/let miː kɔːl ðem raɪt naʊ tuː tʃek/', zh: '我马上打电话过去问一下。' },
    ],
    interactiveTurns: [
      {
        npcLine: 'Are you okay? What happened?',
        npcIpa: '/ɑːr juː oʊˈkeɪ wʌt ˈhæpənd/',
        npcZh: '你还好吗？发生什么事了？',
        options: [
          { en: 'I lost my passport. Please help me!', zh: '我的护照丢了，请帮帮我！', isBest: true, feedbackZh: '表达清晰，立刻能获得工作人员协助！' },
          { en: 'Practice makes perfect.', zh: '熟能生巧。', isBest: false, feedbackZh: '紧急求助时要直接说出丢了什么或需要什么帮助哦。' },
        ],
      },
    ],
    patternReplacer: {
      templateBefore: 'Excuse me, I lost my ',
      templateAfter: '!',
      zhBefore: '打扰一下，我的……丢了！',
      options: [
        { en: 'wallet', zh: '钱包' },
        { en: 'passport', zh: '护照' },
        { en: 'phone', zh: '手机' },
        { en: 'room key', zh: '房卡/钥匙' },
      ],
    },
  },
  ...SCENARIOS_EXPANSION,
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = ORIGINAL_SPEAKING_SCENARIOS;
