export interface CircumlocutionTemplate {
  id: string;
  pattern: string;
  zhTemplate: string;
  exampleEn: string;
  exampleZh: string;
  tipZh: string;
}

export interface CircumlocutionDrill {
  id: string;
  targetConceptZh: string;
  targetWordEn: string;
  emoji: string;
  sceneZh: string;
  hintWords: string[];
  /** Each inner array is a synonym group; matching any group or 2+ hint words counts as communicating the idea. */
  keywordGroups: string[][];
  sampleDescriptions: { en: string; zh: string; note: string }[];
}

export interface AuthenticMaterialQuestion {
  id: string;
  promptZh: string;
  options: string[];
  answerIndex: number;
  explanationZh: string;
}

export interface AuthenticMaterialItem {
  id: string;
  kind: 'menu' | 'hours' | 'ticket' | 'receipt' | 'chat';
  badge: string;
  titleZh: string;
  subtitleZh: string;
  audioLines: string[];
  keyWordsUsed: { en: string; zh: string }[];
  payload:
    | {
        type: 'menu';
        shopName: string;
        tagline: string;
        sections: {
          heading: string;
          items: { name: string; zh: string; price: string; note?: string }[];
        }[];
        footerNote: string;
      }
    | {
        type: 'hours';
        shopName: string;
        statusBadge: string;
        schedule: { day: string; time: string; closed?: boolean }[];
        notices: string[];
      }
    | {
        type: 'ticket';
        carrier: string;
        routeFrom: string;
        routeTo: string;
        trainNo: string;
        date: string;
        departure: string;
        gate: string;
        platform: string;
        seat: string;
        note: string;
      }
    | {
        type: 'receipt';
        storeName: string;
        orderNo: string;
        dateTime: string;
        items: { qty: number; name: string; price: string }[];
        subtotal: string;
        tax: string;
        total: string;
        paymentMethod: string;
        footerMessage: string;
      }
    | {
        type: 'chat';
        contactName: string;
        statusText: string;
        messages: {
          sender: 'other' | 'me';
          time: string;
          en: string;
          zh: string;
          skillTag?: string;
        }[];
      };
  questions: AuthenticMaterialQuestion[];
}

export const CIRCUMLOCUTION_TEMPLATES: CircumlocutionTemplate[] = [
  {
    id: 'ct_thing',
    pattern: 'It is a thing for + 动词-ing / 名词',
    zhTemplate: '它是一个用来……的东西',
    exampleEn: 'It is a thing for making coffee.',
    exampleZh: '它是一个用来煮咖啡的东西。（形容咖啡机）',
    tipZh: '想不起具体名词时，thing（东西）永远是最稳妥的万能替身！',
  },
  {
    id: 'ct_place',
    pattern: 'It is a place where you + 动作',
    zhTemplate: '它是一个你可以……的地方',
    exampleEn: 'It is a place where you buy medicine.',
    exampleZh: '它是一个你买药的地方。（形容药店 pharmacy）',
    tipZh: '用 place + 核心动词（buy / eat / wait / sleep），就能说清任何地点。',
  },
  {
    id: 'ct_person',
    pattern: 'He / She is a person who + 动作',
    zhTemplate: '他/她是一个……的人',
    exampleEn: 'She is a person who helps sick people.',
    exampleZh: '她是一个帮助生病的人的人。（形容医生/护士）',
    tipZh: '不记得职业名称时，person who helps... 别人一听就明白。',
  },
  {
    id: 'ct_looks',
    pattern: 'It looks like a + 已知事物 + 颜色/大小',
    zhTemplate: '它看起来像一个……',
    exampleEn: 'It looks like a small white card.',
    exampleZh: '它看起来像一张白色小卡片。（形容门禁卡/房卡）',
    tipZh: '搭配颜色（white/black/red）和大小（big/small），画面感立刻出来。',
  },
  {
    id: 'ct_need',
    pattern: 'I need it when + 简单情况',
    zhTemplate: '当……的时候我需要它',
    exampleEn: 'I need it when it rains.',
    exampleZh: '下雨的时候我需要它。（形容雨伞/雨衣）',
    tipZh: '直接说出使用时机（when it is hot / cold / late），对方马上懂你想买或找什么。',
  },
  {
    id: 'ct_opposite',
    pattern: 'Not + 反义词 / No + 名词',
    zhTemplate: '不是…… / 没有……',
    exampleEn: 'Not hot, very cold, with ice.',
    exampleZh: '不要热的，要很冰的，加冰块。',
    tipZh: '用已知简单词的反面表达（not big, not expensive, no sugar），零基础也能精准点单。',
  },
];

export const CIRCUMLOCUTION_DRILLS: CircumlocutionDrill[] = [
  {
    id: 'cd_charger',
    targetConceptZh: '手机充电器 / 充电线',
    targetWordEn: 'charger / cable',
    emoji: '🔌',
    sceneZh: '酒店房间找不到充电头，想找前台借一个，但想不起 charger 怎么说：',
    hintWords: ['phone', 'power', 'battery', 'cable', 'need', 'no'],
    keywordGroups: [
      ['phone', 'mobile'],
      ['power', 'battery', 'charge', 'electricity', 'dead', 'low', 'wire', 'line', 'cable', 'thing'],
    ],
    sampleDescriptions: [
      {
        en: 'I need a thing for my phone power.',
        zh: '我需要一个给手机供电的东西。',
        note: '用 thing + phone + power，非常清楚！',
      },
      {
        en: 'My phone battery is low. Do you have a line for it?',
        zh: '我手机电量低了，你们有给它用的线吗？',
        note: '描述现状 + 请求，实用又自然。',
      },
      {
        en: 'It is a small thing to give power to my phone.',
        zh: '是一个给手机充电的小东西。',
        note: '简单词拼出完整意思，完全不用背生词。',
      },
    ],
  },
  {
    id: 'cd_umbrella',
    targetConceptZh: '雨伞',
    targetWordEn: 'umbrella',
    emoji: '☂️',
    sceneZh: '商店里突然下大雨，想买雨伞，但不记得 umbrella 这个词：',
    hintWords: ['rain', 'water', 'thing', 'head', 'wet', 'outside'],
    keywordGroups: [
      ['rain', 'water', 'wet'],
      ['thing', 'need', 'use', 'keep', 'head', 'dry', 'outside', 'buy', 'hold'],
    ],
    sampleDescriptions: [
      {
        en: 'I need a thing for the rain outside.',
        zh: '我需要一个外面下雨时用的东西。',
        note: 'thing + rain 一说店员立刻拿伞给你。',
      },
      {
        en: 'I want to buy the thing you hold when it rains.',
        zh: '我想买下雨时手里拿的那个东西。',
        note: '用动作 when it rains 解释，表达很地道。',
      },
      {
        en: 'Something to keep the rain off my head.',
        zh: '用来挡住头上雨水的东西。',
        note: '不必逐字精确，意思直白就能沟通。',
      },
    ],
  },
  {
    id: 'cd_pharmacy',
    targetConceptZh: '药店',
    targetWordEn: 'pharmacy / drugstore',
    emoji: '💊',
    sceneZh: '在街头突然头痛想找药店，但不记得 pharmacy 这个词：',
    hintWords: ['place', 'buy', 'medicine', 'sick', 'head', 'help'],
    keywordGroups: [
      ['place', 'shop', 'store', 'where'],
      ['medicine', 'sick', 'head', 'pain', 'ill', 'doctor', 'help'],
    ],
    sampleDescriptions: [
      {
        en: 'Where is a place to buy medicine?',
        zh: '哪里有买药的地方？',
        note: 'place + buy + medicine 简洁高效。',
      },
      {
        en: 'My head hurts. I need a shop for sick people.',
        zh: '我头疼，我需要去给生病的人买东西的店。',
        note: '用最基础的 hurt / sick 也能快速求助。',
      },
      {
        en: 'I am looking for a store where they sell things for a cold.',
        zh: '我在找一家卖感冒用品的店。',
        note: '多种表达都能被听懂，没有唯一标准答案。',
      },
    ],
  },
  {
    id: 'cd_receipt',
    targetConceptZh: '购物小票 / 发票凭证',
    targetWordEn: 'receipt',
    emoji: '🧾',
    sceneZh: '买完东西需要一张消费小票用于报销或退换，但忘记 receipt 怎么拼读：',
    hintWords: ['paper', 'price', 'money', 'paid', 'list', 'show'],
    keywordGroups: [
      ['paper', 'list', 'card', 'note'],
      ['money', 'paid', 'pay', 'price', 'buy', 'bought', 'show', 'total'],
    ],
    sampleDescriptions: [
      {
        en: 'Can I have the paper showing the money I paid?',
        zh: '能给我一张写着我付了多少钱的纸吗？',
        note: '用 paper + paid money 完美替代生词。',
      },
      {
        en: 'I need the small paper with the price list, please.',
        zh: '请问我需要那张写着价格清单的小纸条。',
        note: '加上 please，礼貌又好懂。',
      },
      {
        en: 'Could you give me the paper for what I bought?',
        zh: '能给我我买东西的那张凭证纸吗？',
        note: '只要说清 paper + bought 就完全达意。',
      },
    ],
  },
  {
    id: 'cd_passport',
    targetConceptZh: '护照',
    targetWordEn: 'passport',
    emoji: '🛂',
    sceneZh: '办理入住或机场手续时，想描述“出国用的那本证件小本子”：',
    hintWords: ['book', 'small', 'travel', 'country', 'name', 'photo'],
    keywordGroups: [
      ['book', 'card', 'paper', 'id'],
      ['travel', 'country', 'airport', 'plane', 'fly', 'name', 'photo'],
    ],
    sampleDescriptions: [
      {
        en: 'It is a small book with my name and photo for travel.',
        zh: '是一本带我名字和照片、旅行用的小本子。',
        note: '用 small book + name + photo + travel 非常清晰。',
      },
      {
        en: 'You show this book at the airport when you go to another country.',
        zh: '去别的国家时在机场出示的小本子。',
        note: '用场景动作解释名词，口语高手都在用！',
      },
    ],
  },
  {
    id: 'cd_menu',
    targetConceptZh: '菜单',
    targetWordEn: 'menu',
    emoji: '📖',
    sceneZh: '坐进餐厅想看点菜本，但一时想不起 menu：',
    hintWords: ['list', 'book', 'food', 'drinks', 'price', 'order'],
    keywordGroups: [
      ['list', 'book', 'paper', 'card'],
      ['food', 'eat', 'drink', 'coffee', 'order', 'price'],
    ],
    sampleDescriptions: [
      {
        en: 'Can I see the food and drink list, please?',
        zh: '请问我能看一下食物和饮品清单吗？',
        note: 'food and drink list 是最自然的简单词替换。',
      },
      {
        en: 'I want the paper that shows the food and prices.',
        zh: '我想要那张写着菜品和价格的纸。',
        note: '把关键信息 food + prices 说出来就对了。',
      },
    ],
  },
];

export const AUTHENTIC_MATERIALS: AuthenticMaterialItem[] = [
  {
    id: 'mat_menu',
    kind: 'menu',
    badge: '材料 01 · 咖啡馆菜单',
    titleZh: '街角咖啡店点单牌（Menu）',
    subtitleZh: '练习看懂饮品/食物名称、冷热冰度标注与美元标价',
    audioLines: [
      'Hot Coffee, four dollars.',
      'Iced Green Tea, four dollars fifty.',
      'Egg Sandwich, six dollars.',
      'No sugar or half ice available.',
    ],
    keyWordsUsed: [
      { en: 'coffee / tea / water', zh: '咖啡 / 茶 / 水' },
      { en: 'bread / egg / cake', zh: '面包 / 鸡蛋 / 蛋糕' },
      { en: 'hot / cold / ice', zh: '热的 / 冷的 / 冰' },
      { en: 'sugar / milk', zh: '糖 / 牛奶' },
    ],
    payload: {
      type: 'menu',
      shopName: 'SUNNY CORNER CAFE',
      tagline: 'Fresh Drinks & Light Food Every Day',
      sections: [
        {
          heading: 'DRINKS（饮品）',
          items: [
            { name: 'Hot Coffee', zh: '热咖啡', price: '$4.00', note: 'Black or with milk' },
            { name: 'Iced Coffee', zh: '冰咖啡', price: '$4.50', note: 'No sugar / Half sugar' },
            { name: 'Green Tea (Hot / Iced)', zh: '绿茶（热/冰）', price: '$3.50' },
            { name: 'Bottled Water', zh: '瓶装水', price: '$1.50' },
          ],
        },
        {
          heading: 'FOOD（轻食点心）',
          items: [
            { name: 'Egg & Bread Sandwich', zh: '鸡蛋面包三明治', price: '$6.00', note: 'Served warm' },
            { name: 'Apple Cake (1 slice)', zh: '苹果蛋糕（一块）', price: '$3.80' },
          ],
        },
      ],
      footerNote: 'Free water at the counter · Ask for "No sugar" or "Less ice"!',
    },
    questions: [
      {
        id: 'q_menu_1',
        promptZh: '你想点一杯 4 美元以内的热饮，菜单里哪一项符合？',
        options: ['Hot Coffee ($4.00)', 'Iced Coffee ($4.50)', 'Egg & Bread Sandwich ($6.00)'],
        answerIndex: 0,
        explanationZh: 'Hot Coffee 标价 $4.00 且是热饮；Iced Coffee 是冰饮且为 $4.50。',
      },
      {
        id: 'q_menu_2',
        promptZh: '如果不想喝太甜，点 Iced Coffee 时可以怎么告诉店员？',
        options: ['No sugar, please.', 'Extra hot, please.', 'Two cakes, please.'],
        answerIndex: 0,
        explanationZh: '菜单备注写了 "No sugar / Half sugar"，直接说 No sugar, please 即可。',
      },
    ],
  },
  {
    id: 'mat_hours',
    kind: 'hours',
    badge: '材料 02 · 门店营业时间牌',
    titleZh: '书店门口营业时间告示（Opening Hours）',
    subtitleZh: '练习看懂星期缩写、营业时段、Closed（休息）与门牌提示',
    audioLines: [
      'Open Monday to Friday, nine a.m. to six p.m.',
      'Saturday, ten a.m. to four p.m.',
      'Closed on Sunday.',
      'Please push the door gently.',
    ],
    keyWordsUsed: [
      { en: 'open / closed', zh: '营业 / 关门休息' },
      { en: 'today / tomorrow / weekend', zh: '今天 / 明天 / 周末' },
      { en: 'morning / afternoon', zh: '上午 / 下午' },
      { en: 'door / free', zh: '门 / 免费的' },
    ],
    payload: {
      type: 'hours',
      shopName: 'CITY BOOKSHOP',
      statusBadge: 'OPEN NOW · 营业中',
      schedule: [
        { day: 'Mon - Fri (周一至周五)', time: '09:00 AM - 06:00 PM' },
        { day: 'Saturday (周六)', time: '10:00 AM - 04:00 PM' },
        { day: 'Sunday (周日)', time: 'CLOSED（休息）', closed: true },
      ],
      notices: [
        'PUSH to enter · 推门进入',
        'No food or drinks inside · 店内请勿饮食',
        'Free Wi-Fi password at the desk · 前台可问免费无线网密码',
      ],
    },
    questions: [
      {
        id: 'q_hours_1',
        promptZh: '如果你周日上午 11 点来这家书店，能进去买书吗？',
        options: ['不能，周日写着 CLOSED（休息）', '可以，周日 10 点开门', '可以，24 小时营业'],
        answerIndex: 0,
        explanationZh: '营业时间表最后一行写着 Sunday: CLOSED（周日闭店休息）。',
      },
      {
        id: 'q_hours_2',
        promptZh: '周六下午 4:30 到门口，书店还开着吗？',
        options: ['已经关门了（周六 04:00 PM 关门）', '还开着，营业到 6 点', '周六全天休息'],
        answerIndex: 0,
        explanationZh: 'Saturday 营业到 04:00 PM（下午 4 点），4:30 已经超过营业时间。',
      },
    ],
  },
  {
    id: 'mat_ticket',
    kind: 'ticket',
    badge: '材料 03 · 车站车票',
    titleZh: '城际快车电子车票（Train Ticket）',
    subtitleZh: '旅行乘车必备：一眼找到车次、出发时间、检票口与座位号',
    audioLines: [
      'Express Train E204 from City Central to Lake Town.',
      'Departure at ten thirty a.m.',
      'Gate three, Platform two, Seat twelve A.',
    ],
    keyWordsUsed: [
      { en: 'train / ticket / seat', zh: '火车 / 车票 / 座位' },
      { en: 'time / morning', zh: '时间 / 上午' },
      { en: 'from / to', zh: '从……到……' },
      { en: 'number / gate', zh: '号码 / 检票口' },
    ],
    payload: {
      type: 'ticket',
      carrier: 'CITY EXPRESS RAIL',
      routeFrom: 'City Central（中心站）',
      routeTo: 'Lake Town（湖滨镇）',
      trainNo: 'E204',
      date: 'May 12',
      departure: '10:30 AM',
      gate: 'Gate 3',
      platform: 'Platform 2',
      seat: '12A (Window)',
      note: 'Please arrive at the gate 15 minutes before departure.',
    },
    questions: [
      {
        id: 'q_ticket_1',
        promptZh: '乘客应该去几号检票口（Gate）和几号站台（Platform）候车？',
        options: ['3 号检票口 · 2 号站台', '2 号检票口 · 3 号站台', '12 号检票口 · 1 号站台'],
        answerIndex: 0,
        explanationZh: '车票上清楚标注 Gate 3（3号检票口）和 Platform 2（2号站台）。',
      },
      {
        id: 'q_ticket_2',
        promptZh: '火车 10:30 AM 发车，票面提示应该最晚几点前到检票口？',
        options: ['10:15 AM（提前 15 分钟）', '10:30 AM 整', '10:45 AM'],
        answerIndex: 0,
        explanationZh: '票面提示 "15 minutes before departure"（发车前 15 分钟），即 10:15 AM。',
      },
    ],
  },
  {
    id: 'mat_receipt',
    kind: 'receipt',
    badge: '材料 04 · 购物订单小票',
    titleZh: '超市与咖啡店结账小票（Receipt）',
    subtitleZh: '看懂数量、单品金额、小计（Subtotal）、税费（Tax）与实付方式',
    audioLines: [
      'Order number four zero eight.',
      'Two Hot Coffee, eight dollars.',
      'Subtotal nine dollars fifty, tax fifty cents.',
      'Total ten dollars. Paid by card. Thank you!',
    ],
    keyWordsUsed: [
      { en: 'price / money / card', zh: '价格 / 钱 / 银行卡' },
      { en: 'two / one / total', zh: '二 / 一 / 总计' },
      { en: 'water / coffee / fruit', zh: '水 / 咖啡 / 水果' },
      { en: 'thank you', zh: '谢谢你' },
    ],
    payload: {
      type: 'receipt',
      storeName: 'GREEN MARKET & CAFE',
      orderNo: '#0408',
      dateTime: '2026-05-12  14:20',
      items: [
        { qty: 2, name: 'Hot Coffee', price: '$8.00' },
        { qty: 1, name: 'Bottled Water', price: '$1.50' },
      ],
      subtotal: '$9.50',
      tax: '$0.50',
      total: '$10.00',
      paymentMethod: 'Card Paid（刷卡已付）',
      footerMessage: 'Thank you for shopping with us! Have a nice day!',
    },
    questions: [
      {
        id: 'q_receipt_1',
        promptZh: '小票上的 Tax $0.50 是什么意思？总计一共付了多少钱？',
        options: ['税费 0.50 美元，总计实付 $10.00', '找零 0.50 美元，总计 $9.50', '折扣 0.50 美元，总计 $9.00'],
        answerIndex: 0,
        explanationZh: 'Subtotal（商品小计）$9.50 + Tax（税费）$0.50 = Total（总计）$10.00。',
      },
      {
        id: 'q_receipt_2',
        promptZh: '这位顾客一共买了几杯热咖啡，是用什么方式结账的？',
        options: ['买了 2 杯热咖啡，刷卡支付（Card Paid）', '买了 1 杯热咖啡，现金支付', '买了 2 瓶水，刷卡支付'],
        answerIndex: 0,
        explanationZh: '第一行写着 2 x Hot Coffee $8.00，付款方式显示 Card Paid。',
      },
    ],
  },
  {
    id: 'mat_chat',
    kind: 'chat',
    badge: '材料 05 · 英文聊天消息',
    titleZh: '朋友约见面的英文聊天记录（Text Chat）',
    subtitleZh: '示范真实对话的四大动作：自然开场 → 礼貌追问 → 确认细节 → 礼貌结束',
    audioLines: [
      'Hey! Are you free this Saturday afternoon?',
      'Yes, I am free! What time should we meet?',
      'How about two o clock at the coffee shop near Exit B?',
      'Sounds good! See you on Saturday!',
    ],
    keyWordsUsed: [
      { en: 'free / meet / time', zh: '有空的 / 见面 / 时间' },
      { en: 'afternoon / weekend', zh: '下午 / 周末' },
      { en: 'near / shop / coffee', zh: '在……附近 / 商店 / 咖啡' },
      { en: 'see you', zh: '待会儿/到时候见' },
    ],
    payload: {
      type: 'chat',
      contactName: 'Alex (朋友)',
      statusText: 'Online',
      messages: [
        {
          sender: 'other',
          time: '10:02',
          en: 'Hey! Are you free this Saturday afternoon?',
          zh: '嗨！这周六下午你有空吗？',
          skillTag: '1. 自然开场邀约',
        },
        {
          sender: 'me',
          time: '10:04',
          en: 'Yes, I am! What time should we meet?',
          zh: '有空的！我们几点见面好呢？',
          skillTag: '2. 接话并追问时间',
        },
        {
          sender: 'other',
          time: '10:05',
          en: "How about 2:00 PM at Sunny Cafe near Exit B?",
          zh: '下午 2 点在 B 出口附近的阳光咖啡店怎么样？',
          skillTag: '给出具体建议',
        },
        {
          sender: 'me',
          time: '10:06',
          en: '2:00 PM at Exit B — got it! See you on Saturday!',
          zh: '下午两点 B 出口，收到确认！周六见！',
          skillTag: '3. 复述确认 + 4. 礼貌结束',
        },
      ],
    },
    questions: [
      {
        id: 'q_chat_1',
        promptZh: '最后一条消息为什么既说了 "2:00 PM at Exit B" 又说了 "See you on Saturday"？',
        options: [
          '先复述确认时间和地点避免记错，再礼貌结束对话',
          '因为没看懂对方说什么，重新问一遍',
          '因为想取消周六的见面',
        ],
        answerIndex: 0,
        explanationZh: '真实英文沟通中，复述关键信息（时间+地点）再说 See you... 是非常加分的礼貌习惯。',
      },
      {
        id: 'q_chat_2',
        promptZh: '他们约定的见面地点在哪里？',
        options: ['B 出口附近的 Sunny Cafe', 'A 出口附近的书店', '火车站 2 号站台'],
        answerIndex: 0,
        explanationZh: '聊天中写明 "at Sunny Cafe near Exit B"（B 出口附近的阳光咖啡店）。',
      },
    ],
  },
];
