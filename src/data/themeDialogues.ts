import { ThemeDialogue } from '../types';

export const THEME_DIALOGUES: ThemeDialogue[] = [
  // 1. 自我介绍 (2)
  {
    id: 'td_01',
    theme: '自我介绍',
    title: '咖啡厅初次认识新朋友',
    sceneZh: '在社区活动遇到外国邻居，互相报名字和家乡',
    lines: [
      { speaker: 'A', name: 'Tom', avatar: '🧑‍💻', en: "Hello! I'm Tom. What's your name?", ipa: '/həˈloʊ aɪm tɑːm wʌts jʊr neɪm/', zh: '你好！我是汤姆，你叫什么名字？' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: "Hi Tom! My name is Lin. Nice to meet you.", ipa: '/haɪ tɑːm maɪ neɪm ɪz lɪn naɪs tuː miːt juː/', zh: '嗨汤姆！我叫林，很高兴认识你。' },
      { speaker: 'A', name: 'Tom', avatar: '🧑‍💻', en: 'Nice to meet you too! Where are you from?', ipa: '/naɪs tuː miːt juː tuː wer ɑːr juː frʌm/', zh: '我也很高兴认识你！你来自哪里？' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: "I'm from China, and I live here now.", ipa: '/aɪm frʌm ˈtʃaɪnə ænd aɪ lɪv hɪr naʊ/', zh: '我来自中国，现在住在这里。' },
    ],
  },
  {
    id: 'td_02',
    theme: '自我介绍',
    title: '聊聊爱好与英文水平',
    sceneZh: '新朋友问起你的业余爱好和学习目标',
    lines: [
      { speaker: 'A', name: 'Amy', avatar: '👩', en: 'Your English sounds friendly! What do you like doing?', ipa: '/jʊr ˈɪŋɡlɪʃ saʊndz ˈfrendli wʌt duː juː laɪk ˈduːɪŋ/', zh: '你的英语听起来很亲切！你平时喜欢做什么？' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: "Thanks! I'm still a beginner. I like cooking and traveling.", ipa: '/θæŋks aɪm stɪl ə bɪˈɡɪnər aɪ laɪk ˈkʊkɪŋ ænd ˈtrævəlɪŋ/', zh: '谢谢！我还是初学者呢，我喜欢做饭和旅行。' },
      { speaker: 'A', name: 'Amy', avatar: '👩', en: 'Awesome! We can practice English together.', ipa: '/ˈɔːsəm wiː kæn ˈpræktɪs ˈɪŋɡlɪʃ təˈɡeðər/', zh: '太棒了！我们可以一起练英语。' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: 'That sounds great! Let us stay in touch.', ipa: '/ðæt saʊndz ɡreɪt let ʌs steɪ ɪn tʌtʃ/', zh: '听起来太好了！我们保持联系！' },
    ],
  },

  // 2. 家庭 (2)
  {
    id: 'td_03',
    theme: '家庭',
    title: '分享全家福照片',
    sceneZh: '拿出手机照片向朋友介绍家人',
    lines: [
      { speaker: 'A', name: 'Emma', avatar: '👩‍🎨', en: 'Who are the people in this photo?', ipa: '/huː ɑːr ðə ˈpiːpl ɪn ðɪs ˈfoʊtoʊ/', zh: '这张照片里的人都是谁呀？' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: 'This is my mom, my dad, and my little sister.', ipa: '/ðɪs ɪz maɪ mɑːm maɪ dæd ænd maɪ ˈlɪtl ˈsɪstər/', zh: '这是我妈妈、我爸爸和我妹妹。' },
      { speaker: 'A', name: 'Emma', avatar: '👩‍🎨', en: 'You have a lovely family! Where do they live?', ipa: '/juː hæv ə ˈlʌvli ˈfæməli wer duː ðeɪ lɪv/', zh: '你家好温馨呀！他们住在哪里？' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: 'They live in Chengdu. I miss them very much.', ipa: '/ðeɪ lɪv ɪn tʃʌŋˈduː aɪ mɪs ðem ˈveri mʌtʃ/', zh: '他们住在成都，我非常想念他们。' },
    ],
  },
  {
    id: 'td_04',
    theme: '家庭',
    title: '周末回家吃晚饭',
    sceneZh: '下班回到家和家人暖心互动',
    lines: [
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: "I'm home! Smells so good in the kitchen!", ipa: '/aɪm hoʊm smelz soʊ ɡʊd ɪn ðə ˈkɪtʃɪn/', zh: '我回来啦！厨房里闻着好香！' },
      { speaker: 'A', name: 'Mom', avatar: '👩‍🍳', en: 'Welcome home! Wash your hands. Dinner is ready.', ipa: '/ˈwelkəm hoʊm wɑːʃ jʊr hændz ˈdɪnər ɪz ˈredi/', zh: '欢迎回家！快洗手，晚饭准备好啦。' },
      { speaker: 'B', name: 'Lin', avatar: '🌟', en: 'Great! What is for dinner tonight?', ipa: '/ɡreɪt wʌt ɪz fɔːr ˈdɪnər təˈnaɪt/', zh: '太好了！今晚吃什么？' },
      { speaker: 'A', name: 'Mom', avatar: '👩‍🍳', en: 'Your favorite tomato soup and dumplings!', ipa: '/jʊr ˈfeɪvərɪt təˈmeɪtoʊ suːp ænd ˈdʌmplɪŋz/', zh: '你最喜欢的番茄汤和饺子！' },
    ],
  },

  // 3. 数字 (2)
  {
    id: 'td_05',
    theme: '数字',
    title: '集市买水果算账',
    sceneZh: '用数字询问数量和总价',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hello, I would like five apples and two bananas, please.', ipa: '/həˈloʊ aɪ wʊd laɪk faɪv ˈæplz ænd tuː bəˈnænəz pliːz/', zh: '你好，请给我五个苹果和两根香蕉。' },
      { speaker: 'A', name: '摊主', avatar: '🧑‍🌾', en: 'Sure! Anything else?', ipa: '/ʃʊr ˈeniθɪŋ els/', zh: '好的！还需要别的吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'No, thank you. How much are they in total?', ipa: '/noʊ θæŋk juː haʊ mʌtʃ ɑːr ðeɪ ɪn ˈtoʊtl/', zh: '不用了谢谢，一共多少钱？' },
      { speaker: 'A', name: '摊主', avatar: '🧑‍🌾', en: 'Eight dollars, please. Here is two dollars change!', ipa: '/eɪt ˈdɑːlərz pliːz hɪr ɪz tuː ˈdɑːlərz tʃeɪndʒ/', zh: '8美元，这是找您的2美元零钱！' },
    ],
  },
  {
    id: 'td_06',
    theme: '数字',
    title: '核对房间号与手机号',
    sceneZh: '酒店登记时清晰说出数字',
    lines: [
      { speaker: 'A', name: '前台', avatar: '🛎️', en: 'Could you confirm your phone number, please?', ipa: '/kʊd juː kənˈfɜːrm jʊr foʊn ˈnʌmbər pliːz/', zh: '能麻烦确认一下您的手机号吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes, it is 139-2048.', ipa: '/jes ɪt ɪz wʌn θriː naɪn tuː oʊ fɔːr eɪt/', zh: '好的，是 139-2048。' },
      { speaker: 'A', name: '前台', avatar: '🛎️', en: 'Thank you! Your room is 405, on the fourth floor.', ipa: '/θæŋk juː jʊr ruːm ɪz fɔːr oʊ faɪv ɑːn ðə fɔːrθ flɔːr/', zh: '谢谢！您的房间是 405，在四楼。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Got it, room 405. Thank you!', ipa: '/ɡɑːt ɪt ruːm fɔːr oʊ faɪv θæŋk juː/', zh: '记住了，405房间，谢谢！' },
    ],
  },

  // 4. 时间 (2)
  {
    id: 'td_07',
    theme: '时间',
    title: '询问现在时间与班车时间',
    sceneZh: '在车站确认现在几点和下一班车时间',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, what time is it now?', ipa: '/ɪkˈskjuːz miː wʌt taɪm ɪz ɪt naʊ/', zh: '不好意思，请问现在几点了？' },
      { speaker: 'A', name: '路人', avatar: '🧑', en: "It's eight fifteen in the morning.", ipa: '/ɪts eɪt ˌfɪfˈtiːn ɪn ðə ˈmɔːrnɪŋ/', zh: '现在是早上八点十五分。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Great, when does the next train leave?', ipa: '/ɡreɪt wen dʌz ðə nekst treɪn liːv/', zh: '太好了，下一班火车几点发车？' },
      { speaker: 'A', name: '路人', avatar: '🧑', en: 'In ten minutes, at eight twenty-five.', ipa: '/ɪn ten ˈmɪnɪts æt eɪt ˈtwenti faɪv/', zh: '十分钟后，八点二十五分。' },
    ],
  },
  {
    id: 'td_08',
    theme: '时间',
    title: '聊聊日常作息',
    sceneZh: '和朋友对比平时起床、午饭和睡觉时间',
    lines: [
      { speaker: 'A', name: 'Sam', avatar: '🧑‍🎨', en: 'What time do you usually wake up?', ipa: '/wʌt taɪm duː juː ˈjuːʒuəli weɪk ʌp/', zh: '你平时通常几点醒来？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I wake up at seven on weekdays, and nine on Sunday.', ipa: '/aɪ weɪk ʌp æt ˈsevn ɑːn ˈwiːkdeɪz ænd naɪn ɑːn ˈsʌndeɪ/', zh: '工作日七点醒，周日九点醒。' },
      { speaker: 'A', name: 'Sam', avatar: '🧑‍🎨', en: 'Me too! Do you go to bed early?', ipa: '/miː tuː duː juː ɡoʊ tuː bed ˈɜːrli/', zh: '我也是！你睡得早吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes, I always sleep before eleven at night.', ipa: '/jes aɪ ˈɔːlweɪz sliːp bɪˈfɔːr ɪˈlevn æt naɪt/', zh: '是的，我晚上十一点前一定会睡。' },
    ],
  },

  // 5. 颜色 (2)
  {
    id: 'td_09',
    theme: '颜色',
    title: '在服装店挑选颜色',
    sceneZh: '挑毛衣时询问有没有其他颜色并试穿',
    lines: [
      { speaker: 'A', name: '店员', avatar: '🛍️', en: 'Good afternoon! Which color do you prefer?', ipa: '/ɡʊd ˌæftərˈnuːn wɪtʃ ˈkʌlər duː juː prɪˈfɜːr/', zh: '下午好！您更喜欢哪种颜色？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I like light blue. Do you have this sweater in blue?', ipa: '/aɪ laɪk laɪt bluː duː juː hæv ðɪs ˈswetər ɪn bluː/', zh: '我喜欢浅蓝色，这件毛衣有蓝色的吗？' },
      { speaker: 'A', name: '店员', avatar: '🛍️', en: 'Yes! We also have white and soft pink.', ipa: '/jes wiː ˈɔːlsoʊ hæv waɪt ænd sɔːft pɪŋk/', zh: '有的！我们还有白色和柔和粉色。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Blue looks fresh! I will try the blue one.', ipa: '/bluː lʊks freʃ aɪ wɪl traɪ ðə bluː wʌn/', zh: '蓝色看起来很清新！我试试蓝色的那件。' },
    ],
  },
  {
    id: 'td_10',
    theme: '颜色',
    title: '根据颜色找东西',
    sceneZh: '在失物招领处通过颜色描述自己的背包',
    lines: [
      { speaker: 'A', name: '工作人员', avatar: '💁', en: 'What color is your lost backpack?', ipa: '/wʌt ˈkʌlər ɪz jʊr lɔːst ˈbækpæk/', zh: '你丢的双肩包是什么颜色的？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It is dark green with a small yellow tag.', ipa: '/ɪt ɪz dɑːrk ɡriːn wɪð ə smɔːl ˈjeloʊ tæɡ/', zh: '是深绿色的，带一个黄色小吊牌。' },
      { speaker: 'A', name: '工作人员', avatar: '💁', en: 'Look here—is this green bag yours?', ipa: '/lʊk hɪr ɪz ðɪs ɡriːn bæɡ jʊrz/', zh: '看这里——这个绿包是你的吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes! Thank you so much!', ipa: '/jes θæŋk juː soʊ mʌtʃ/', zh: '是的！太感谢您了！' },
    ],
  },

  // 6. 食物 (2)
  {
    id: 'td_11',
    theme: '食物',
    title: '早餐店点三明治与橙汁',
    sceneZh: '早上出门买热早餐和饮品',
    lines: [
      { speaker: 'A', name: '店员', avatar: '🥐', en: 'Morning! What would you like for breakfast?', ipa: '/ˈmɔːrnɪŋ wʌt wʊd juː laɪk fɔːr ˈbrekfəst/', zh: '早安！早餐想吃点什么？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I would like an egg sandwich and orange juice, please.', ipa: '/aɪ wʊd laɪk æn eɡ ˈsænwɪtʃ ænd ˈɔːrɪndʒ dʒuːs pliːz/', zh: '我想要一个鸡蛋三明治和一杯橙汁。' },
      { speaker: 'A', name: '店员', avatar: '🥐', en: 'No problem! Any ice in your juice?', ipa: '/noʊ ˈprɑːbləm ˈeni aɪs ɪn jʊr dʒuːs/', zh: '没问题！果汁里加冰吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'No ice, please. Thank you!', ipa: '/noʊ aɪs pliːz θæŋk juː/', zh: '不要加冰，谢谢！' },
    ],
  },
  {
    id: 'td_12',
    theme: '食物',
    title: '中餐厅点菜问辣度',
    sceneZh: '点热菜时确认不要太辣并夸赞美味',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'What do you recommend for dinner?', ipa: '/wʌt duː juː ˌrekəˈmend fɔːr ˈdɪnər/', zh: '晚饭您有什么推荐的菜吗？' },
      { speaker: 'A', name: '服务员', avatar: '🍜', en: 'Our beef noodles and fried rice are very popular!', ipa: '/ˈaʊər biːf ˈnuːdlz ænd fraɪd raɪs ɑːr ˈveri ˈpɑːpjələr/', zh: '我们的牛肉面和炒饭非常受欢迎！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Sounds good! Not too spicy, please.', ipa: '/saʊndz ɡʊd nɑːt tuː ˈspaɪsi pliːz/', zh: '听起来不错！请不要太辣。' },
      { speaker: 'A', name: '服务员', avatar: '🍜', en: 'Got it, mild spice. Enjoy your meal!', ipa: '/ɡɑːt ɪt maɪld spaɪs ɪnˈdʒɔɪ jʊr miːl/', zh: '明白，微辣。请慢用！' },
    ],
  },

  // 7. 动物 (2)
  {
    id: 'td_13',
    theme: '动物',
    title: '公园遇见可爱小狗',
    sceneZh: '散步时和狗主人聊起宠物名字和习惯',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Look at that dog! What a cute puppy!', ipa: '/lʊk æt ðæt dɔːɡ wʌt ə kjuːt ˈpʌpi/', zh: '看那只小狗！好可爱的小奶狗！' },
      { speaker: 'A', name: '邻居', avatar: '🐕', en: 'Thank you! His name is Lucky. Do you have a pet?', ipa: '/θæŋk juː hɪz neɪm ɪz ˈlʌki duː juː hæv ə pet/', zh: '谢谢！它叫Lucky。你养宠物吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes, I have a lazy white cat at home.', ipa: '/jes aɪ hæv ə ˈleɪzi waɪt kæt æt hoʊm/', zh: '是的，我家里养了一只慵懒的白猫。' },
      { speaker: 'A', name: '邻居', avatar: '🐕', en: 'Haha, cats love sleeping on warm sofas!', ipa: '/ˈhɑːhɑː kæts lʌv ˈsliːpɪŋ ɑːn wɔːrm ˈsoʊfəz/', zh: '哈哈，猫咪最爱在暖和的沙发上睡觉了！' },
    ],
  },
  {
    id: 'td_14',
    theme: '动物',
    title: '动物园看大熊猫',
    sceneZh: '周末去动物园买票并寻找熊猫馆',
    lines: [
      { speaker: 'A', name: '朋友', avatar: '🐼', en: 'The zoo opens at nine! Which animal first?', ipa: '/ðə zuː ˈoʊpənz æt naɪn wɪtʃ ˈænɪməl fɜːrst/', zh: '动物园九点开门！先看什么动物？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I love pandas! Let us see the giant pandas.', ipa: '/aɪ lʌv ˈpændəz let ʌs siː ðə ˈdʒaɪənt ˈpændəz/', zh: '我超喜欢大熊猫！我们去看大熊猫吧。' },
      { speaker: 'A', name: '朋友', avatar: '🐼', en: 'Look! That panda is eating green bamboo!', ipa: '/lʊk ðæt ˈpændə ɪz ˈiːtɪŋ ɡriːn ˌbæmˈbuː/', zh: '看！那只熊猫正在吃绿竹子呢！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'So adorable! Remember, do not feed the animals.', ipa: '/soʊ əˈdɔːrəbl rɪˈmembər duː nɑːt fiːd ði ˈænɪməlz/', zh: '太萌了！记住不能投喂动物哦。' },
    ],
  },

  // 8. 天气 (2)
  {
    id: 'td_15',
    theme: '天气',
    title: '出门前看天气预报',
    sceneZh: '早上准备出门上班或游玩检查天气',
    lines: [
      { speaker: 'A', name: '室友', avatar: '🌤️', en: 'What is the weather like outside today?', ipa: '/wʌt ɪz ðə ˈweðər laɪk ˌaʊtˈsaɪd təˈdeɪ/', zh: '今天外面天气怎么样？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It is cloudy and windy. It might rain later.', ipa: '/ɪt ɪz ˈklaʊdi ænd ˈwɪndi ɪt maɪt reɪn ˈleɪtər/', zh: '多云而且有风，待会儿可能会下雨。' },
      { speaker: 'A', name: '室友', avatar: '🌤️', en: 'Oh, thank you! Let me take an umbrella and a jacket.', ipa: '/oʊ θæŋk juː let miː teɪk æn ʌmˈbrelə ænd ə ˈdʒækɪt/', zh: '哦谢谢提醒！我拿把伞再穿件外套。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Good idea! Stay warm today.', ipa: '/ɡʊd aɪˈdiːə steɪ wɔːrm təˈdeɪ/', zh: '好主意！今天注意保暖。' },
    ],
  },
  {
    id: 'td_16',
    theme: '天气',
    title: '夏日晴天去郊游',
    sceneZh: '阳光明媚的周末计划户外活动',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Look! The sky is clear and blue today.', ipa: '/lʊk ðə skaɪ ɪz klɪr ænd bluː təˈdeɪ/', zh: '看！今天天空晴朗又湛蓝。' },
      { speaker: 'A', name: 'Sam', avatar: '☀️', en: 'Yes! It is sunny and warm. How is tomorrow?', ipa: '/jes ɪt ɪz ˈsʌni ænd wɔːrm haʊ ɪz təˈmɔːroʊ/', zh: '是呀！晴朗又暖和。明天天气如何？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Tomorrow will be hot, so let us go to the park today!', ipa: '/təˈmɔːroʊ wɪl biː hɑːt soʊ let ʌs ɡoʊ tuː ðə pɑːrk təˈdeɪ/', zh: '明天会很热，所以我们今天去公园吧！' },
      { speaker: 'A', name: 'Sam', avatar: '☀️', en: 'Sounds great! Let us bring sunglasses and water.', ipa: '/saʊndz ɡreɪt let ʌs brɪŋ ˈsʌnɡlæsɪz ænd ˈwɔːtər/', zh: '太棒了！带上墨镜和水。' },
    ],
  },

  // 9. 身体 (2)
  {
    id: 'td_17',
    theme: '身体',
    title: '药店买感冒药',
    sceneZh: '向药剂师简单描述感冒症状并问清用法',
    lines: [
      { speaker: 'A', name: '药剂师', avatar: '💊', en: 'Hello, how can I help you today?', ipa: '/həˈloʊ haʊ kæn aɪ help juː təˈdeɪ/', zh: '您好，今天有什么可以帮您？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I caught a cold. My head hurts and my throat is sore.', ipa: '/aɪ kɔːt ə koʊld maɪ hed hɜːrts ænd maɪ θroʊt ɪz sɔːr/', zh: '我感冒了，头疼而且嗓子痛。' },
      { speaker: 'A', name: '药剂师', avatar: '💊', en: 'Take this medicine twice a day after meals.', ipa: '/teɪk ðɪs ˈmedɪsn twaɪs ə deɪ ˈæftər miːlz/', zh: '这个药饭后一天吃两次。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you! I will drink more warm water too.', ipa: '/θæŋk juː aɪ wɪl drɪŋk mɔːr wɔːrm ˈwɔːtər tuː/', zh: '谢谢！我也会多喝温水的。' },
    ],
  },
  {
    id: 'td_18',
    theme: '身体',
    title: '暴走旅游后的放松',
    sceneZh: '逛了一天景区互相提醒拉伸休息',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Let us sit down for a minute. My legs feel sore!', ipa: '/let ʌs sɪt daʊn fɔːr ə ˈmɪnɪt maɪ leɡz fiːl sɔːr/', zh: '我们坐下来歇一分钟吧，我腿好酸！' },
      { speaker: 'A', name: '旅伴', avatar: '🦶', en: 'Haha, mine too! And my eyes feel dry from the sun.', ipa: '/ˈhɑːhɑː maɪn tuː ænd maɪ aɪz fiːl draɪ frʌm ðə sʌn/', zh: '哈哈，我也是！太阳照得眼睛也干干的。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Let us wash our hands and eat dinner nearby.', ipa: '/let ʌs wɑːʃ ˈaʊər hændz ænd iːt ˈdɪnər ˌnɪrˈbaɪ/', zh: '我们先去洗个手，就在附近吃晚饭吧。' },
      { speaker: 'A', name: '旅伴', avatar: '🦶', en: 'Perfect plan! Good rest tonight.', ipa: '/ˈpɜːrfɪkt plæn ɡʊd rest təˈnaɪt/', zh: '完美计划！今晚好好睡一觉。' },
    ],
  },

  // 10. 情绪 (2)
  {
    id: 'td_19',
    theme: '情绪',
    title: '开口前紧张互相打气',
    sceneZh: '第一次参加英语活动前互相鼓励放松',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I feel a little nervous before speaking.', ipa: '/aɪ fiːl ə ˈlɪtl ˈnɜːrvəs bɪˈfɔːr ˈspiːkɪŋ/', zh: '开口前我感觉有点小紧张。' },
      { speaker: 'A', name: '好友', avatar: '🤗', en: 'Take it easy! Take a deep breath.', ipa: '/teɪk ɪt ˈiːzi teɪk ə diːp breθ/', zh: '放轻松！深呼吸一下。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you, I feel much better now!', ipa: '/θæŋk juː aɪ fiːl mʌtʃ ˈbetər naʊ/', zh: '谢谢你，我现在感觉好多了！' },
      { speaker: 'A', name: '好友', avatar: '🤗', en: 'Good luck! I am so proud of you!', ipa: '/ɡʊd lʌk aɪ æm soʊ praʊd əv juː/', zh: '祝你好运！我为你感到骄傲！' },
    ],
  },
  {
    id: 'td_20',
    theme: '情绪',
    title: '收到惊喜小礼物',
    sceneZh: '朋友送上奶茶祝贺打卡成功，开心欢呼',
    lines: [
      { speaker: 'A', name: 'Leo', avatar: '🎁', en: 'Hey! Here is a warm milk tea for you. Congrats!', ipa: '/heɪ hɪr ɪz ə wɔːrm mɪlk tiː fɔːr juː kənˈɡræts/', zh: '嘿！给你带了杯热奶茶，恭喜你达成目标！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'What a nice surprise! You made my day!', ipa: '/wʌt ə naɪs sərˈpraɪz juː meɪd maɪ deɪ/', zh: '太惊喜了！你让我今天超开心！' },
      { speaker: 'A', name: 'Leo', avatar: '🎁', en: 'You practiced hard all week. You deserve it!', ipa: '/juː ˈpræktɪst hɑːrd ɔːl wiːk juː dɪˈzɜːrv ɪt/', zh: '你这周练得那么认真，这是你应得的！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I am so happy! Let us celebrate together!', ipa: '/aɪ æm soʊ ˈhæpi let ʌs ˈselɪbreɪt təˈɡeðər/', zh: '我好开心！我们一起庆祝一下吧！' },
    ],
  },

  // 11. 学校 (2)
  {
    id: 'td_21',
    theme: '学校',
    title: '请教老师单词发音与拼写',
    sceneZh: '课堂上主动提问新单词读音和例句',
    lines: [
      { speaker: 'B', name: '学生', avatar: '🙋', en: 'Excuse me, teacher. How do you pronounce this word?', ipa: '/ɪkˈskjuːz miː ˈtiːtʃər haʊ duː juː prəˈnaʊns ðɪs wɜːrd/', zh: '请问老师，这个单词怎么发音？' },
      { speaker: 'A', name: '老师', avatar: '👩‍🏫', en: 'Listen closely: "library". Please repeat after me.', ipa: '/ˈlɪsn ˈkloʊsli ˈlaɪbreri pliːz rɪˈpiːt ˈæftər miː/', zh: '仔细听：“library”。请跟我读。' },
      { speaker: 'B', name: '学生', avatar: '🙋', en: 'Library! Can you give me an example sentence?', ipa: '/ˈlaɪbreri kæn juː ɡɪv miː æn ɪɡˈzæmpl ˈsentəns/', zh: 'Library！能给我举个例句吗？' },
      { speaker: 'A', name: '老师', avatar: '👩‍🏫', en: 'Sure! "I read books in the library." Great job!', ipa: '/ʃʊr aɪ riːd bʊks ɪn ðə ˈlaɪbreri ɡreɪt dʒɑːb/', zh: '当然！“我在图书馆看书。”读得真棒！' },
    ],
  },
  {
    id: 'td_22',
    theme: '学校',
    title: '课间借笔与复习笔记',
    sceneZh: '同学之间借文具并互相鼓励学习进度',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Oops, I forgot my pen. Do you have one I can borrow?', ipa: '/uːps aɪ fərˈɡɑːt maɪ pen duː juː hæv wʌn aɪ kæn ˈbɑːroʊ/', zh: '哎呀我忘带笔了，你有笔可以借我吗？' },
      { speaker: 'A', name: '同学', avatar: '📓', en: 'Of course! Here you go. Turn to page ten!', ipa: '/əv kɔːrs hɪr juː ɡoʊ tɜːrn tuː peɪdʒ ten/', zh: '当然！给你，翻到第10页！' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thanks! Let us review our notes during the break.', ipa: '/θæŋks let ʌs rɪˈvjuː ˈaʊər noʊts ˈdʊrɪŋ ðə breɪk/', zh: '谢谢！课间我们一起复习一下笔记吧。' },
      { speaker: 'A', name: '同学', avatar: '📓', en: 'Yes! Practice makes perfect!', ipa: '/jes ˈpræktɪs meɪks ˈpɜːrfɪkt/', zh: '好呀！熟能生巧！' },
    ],
  },

  // 12. 工作 (2)
  {
    id: 'td_23',
    theme: '工作',
    title: '早间沟通日程与截止时间',
    sceneZh: '和同事协调会议时间、确认邮件和Deadline',
    lines: [
      { speaker: 'A', name: '同事', avatar: '💼', en: 'Good morning! Can we talk at ten o’clock?', ipa: '/ɡʊd ˈmɔːrnɪŋ kæn wiː tɔːk æt ten əˈklɑːk/', zh: '早安！我们十点能聊一下吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Sorry, I have a meeting at ten. How about eleven?', ipa: '/ˈsɑːri aɪ hæv ə ˈmiːtɪŋ æt ten haʊ əˈbaʊt ɪˈlevn/', zh: '抱歉，我十点有会，十一点怎么样？' },
      { speaker: 'A', name: '同事', avatar: '💼', en: 'Eleven works! Please send me the email before that.', ipa: '/ɪˈlevn wɜːrks pliːz send miː ði ˈiːmeɪl bɪˈfɔːr ðæt/', zh: '十一点行！那之前把邮件发我一份吧。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Got it! Let me double-check the file and send it soon.', ipa: '/ɡɑːt ɪt let miː ˌdʌbl ˈtʃek ðə faɪl ænd send ɪt suːn/', zh: '收到！我再核对一下文件很快发你。' },
    ],
  },
  {
    id: 'td_24',
    theme: '工作',
    title: '居家办公与项目收尾致谢',
    sceneZh: '告知远程办公状态并在项目完成后相互赞美',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Hi team, I am working from home today.', ipa: '/haɪ tiːm aɪ æm ˈwɜːrkɪŋ frʌm hoʊm təˈdeɪ/', zh: '团队好，我今天居家办公。' },
      { speaker: 'A', name: '主管', avatar: '👩‍💻', en: 'Okay, got it! When is the report deadline?', ipa: '/oʊˈkeɪ ɡɑːt ɪt wen ɪz ðə rɪˈpɔːrt ˈdedlaɪn/', zh: '好的收到！报告截止日是什么时候？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It is due Friday. I will finish it early today.', ipa: '/ɪt ɪz duː ˈfraɪdeɪ aɪ wɪl ˈfɪnɪʃ ɪt ˈɜːrli təˈdeɪ/', zh: '周五截止，我今天就能提前做完。' },
      { speaker: 'A', name: '主管', avatar: '👩‍💻', en: 'Awesome! Thank you for your hard work!', ipa: '/ˈɔːsəm θæŋk juː fɔːr jʊr hɑːrd wɜːrk/', zh: '太棒了！辛苦你啦！' },
    ],
  },

  // 13. 交通 (2)
  {
    id: 'td_25',
    theme: '交通',
    title: '买火车票确认站台',
    sceneZh: '在车站买票并问清楚车厢与几号站台',
    lines: [
      { speaker: 'B', name: '旅客', avatar: '🧳', en: 'Hello, one round-trip ticket to Oxford, please.', ipa: '/həˈloʊ wʌn ˌraʊndˈtrɪp ˈtɪkɪt tuː ˈɑːksfərd pliːz/', zh: '您好，请给我一张去牛津的往返票。' },
      { speaker: 'A', name: '售票员', avatar: '🚆', en: 'Sure, twenty-four dollars. Here is your ticket.', ipa: '/ʃʊr ˈtwenti fɔːr ˈdɑːlərz hɪr ɪz jʊr ˈtɪkɪt/', zh: '好的，24美元，这是您的车票。' },
      { speaker: 'B', name: '旅客', avatar: '🧳', en: 'Thanks! Which platform is the train on?', ipa: '/θæŋks wɪtʃ ˈplætfɔːrm ɪz ðə treɪn ɑːn/', zh: '谢谢！这趟车在几号站台？' },
      { speaker: 'A', name: '售票员', avatar: '🚆', en: 'Platform two, go straight ahead and turn left.', ipa: '/ˈplætfɔːrm tuː ɡoʊ streɪt əˈhed ænd tɜːrn left/', zh: '二号站台，一直往前走再左转。' },
    ],
  },
  {
    id: 'td_26',
    theme: '交通',
    title: '坐公交问下车站名',
    sceneZh: '上车前确认是否去市中心并请司机提醒下车',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, does this bus go downtown?', ipa: '/ɪkˈskjuːz miː dʌz ðɪs bʌs ɡoʊ ˈdaʊntaʊn/', zh: '请问这路公交去市中心吗？' },
      { speaker: 'A', name: '司机', avatar: '🚌', en: 'Yes, hop on! Where are you going?', ipa: '/jes hɑːp ɑːn wer ɑːr juː ˈɡoʊɪŋ/', zh: '去的，上车吧！你要去哪儿？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'To the art museum. Where do I get off?', ipa: '/tuː ði ɑːrt mjuːˈziːəm wer duː aɪ ɡet ɔːf/', zh: '去艺术博物馆，我在哪一站下车？' },
      { speaker: 'A', name: '司机', avatar: '🚌', en: 'Get off in three stops. I will call out the stop!', ipa: '/ɡet ɔːf ɪn θriː stɑːps aɪ wɪl kɔːl aʊt ðə stɑːp/', zh: '再过三站下，到时候我喊你！' },
    ],
  },

  // 14. 购物 (2)
  {
    id: 'td_27',
    theme: '购物',
    title: '试穿新衣问尺码和折扣',
    sceneZh: '挑选夹克试穿换大码并询问有没有打折',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, can I try this jacket on?', ipa: '/ɪkˈskjuːz miː kæn aɪ traɪ ðɪs ˈdʒækɪt ɑːn/', zh: '打扰一下，我可以试穿这件夹克吗？' },
      { speaker: 'A', name: '店员', avatar: '🧥', en: 'Sure! The fitting room is right over there.', ipa: '/ʃʊr ðə ˈfɪtɪŋ ruːm ɪz raɪt ˈoʊvər ðer/', zh: '当然！试衣间就在那边。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It fits perfectly! Is it on sale today?', ipa: '/ɪt fɪts ˈpɜːrfɪktli ɪz ɪt ɑːn seɪl təˈdeɪ/', zh: '非常合身！这件今天打折吗？' },
      { speaker: 'A', name: '店员', avatar: '🧥', en: 'Yes, twenty percent off! Would you like it?', ipa: '/jes ˈtwenti pərˈsent ɔːf wʊd juː laɪk ɪt/', zh: '打折，八折优惠！您要买下吗？' },
    ],
  },
  {
    id: 'td_28',
    theme: '购物',
    title: '超市结账与移动支付',
    sceneZh: '找到收银台刷卡或扫码付款、要小票',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, where is the checkout counter?', ipa: '/ɪkˈskjuːz miː wer ɪz ðə ˈtʃekaʊt ˈkaʊntər/', zh: '请问收银台在哪里？' },
      { speaker: 'A', name: '收银员', avatar: '🛒', en: 'Right here! Do you need a shopping bag?', ipa: '/raɪt hɪr duː juː niːd ə ˈʃɑːpɪŋ bæɡ/', zh: '这里就行！需要购物袋吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'No thanks, I have my own. Can I pay by card?', ipa: '/noʊ θæŋks aɪ hæv maɪ oʊn kæn aɪ peɪ baɪ kɑːrd/', zh: '不用谢谢，我自己带了。可以刷卡吗？' },
      { speaker: 'A', name: '收银员', avatar: '🛒', en: 'Yes! Here is your receipt. Have a nice day!', ipa: '/jes hɪr ɪz jʊr rɪˈsiːt hæv ə naɪs deɪ/', zh: '可以！这是您的小票，祝您愉快！' },
    ],
  },

  // 15. 地点 (2)
  {
    id: 'td_29',
    theme: '地点',
    title: '街头问附近银行与地铁站',
    sceneZh: '学会听懂 across the street / next to 等方位词',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Excuse me, is there a bank near here?', ipa: '/ɪkˈskjuːz miː ɪz ðer ə bæŋk nɪr hɪr/', zh: '打扰一下，这附近有银行吗？' },
      { speaker: 'A', name: '路人', avatar: '🏦', en: 'Yes, it is across the street, next to the bookstore.', ipa: '/jes ɪt ɪz əˈkrɔːs ðə striːt nekst tuː ðə ˈbʊkstɔːr/', zh: '有的，就在马路对面，书店旁边。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you! And where is the subway station?', ipa: '/θæŋk juː ænd wer ɪz ðə ˈsʌbweɪ ˈsteɪʃn/', zh: '谢谢！那地铁站在哪里呢？' },
      { speaker: 'A', name: '路人', avatar: '🏦', en: 'Walk straight past the park—only three minutes!', ipa: '/wɔːk streɪt pæst ðə pɑːrk ˈoʊnli θriː ˈmɪnɪts/', zh: '走过公园直走就是——只要三分钟！' },
    ],
  },
  {
    id: 'td_30',
    theme: '地点',
    title: '约在入口处碰头',
    sceneZh: '在博物馆或商场门口约定集合地点',
    lines: [
      { speaker: 'A', name: 'Sam', avatar: '🏛️', en: 'I am at the museum now! Where are you?', ipa: '/aɪ æm æt ðə mjuːˈziːəm naʊ wer ɑːr juː/', zh: '我现在在博物馆了！你在哪儿呢？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'I am on my way! Wait for me at the main entrance.', ipa: '/aɪ æm ɑːn maɪ weɪ weɪt fɔːr miː æt ðə meɪn ˈentrəns/', zh: '我在路上了！在主入口那儿等我。' },
      { speaker: 'A', name: 'Sam', avatar: '🏛️', en: 'Okay! There is a cozy cafe right inside.', ipa: '/oʊˈkeɪ ðer ɪz ə ˈkoʊzi kæˈfeɪ raɪt ˌɪnˈsaɪd/', zh: '好的！里面就有一家很舒服的咖啡馆。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Awesome, see you in two minutes!', ipa: '/ˈɔːsəm siː juː ɪn tuː ˈmɪnɪts/', zh: '太棒了，两分钟后见！' },
    ],
  },

  // 16. 动词 (2)
  {
    id: 'td_31',
    theme: '动词',
    title: '找人搭把手帮忙搬箱子',
    sceneZh: '用常见生活动词请求帮忙开门、抬东西、整理',
    lines: [
      { speaker: 'A', name: '朋友', avatar: '📦', en: 'This box is so heavy! Can you give me a hand?', ipa: '/ðɪs bɑːks ɪz soʊ ˈhevi kæn juː ɡɪv miː ə hænd/', zh: '这箱子好重！能帮我搭把手吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Of course! Let me open the door first.', ipa: '/əv kɔːrs let miː ˈoʊpən ðə dɔːr fɜːrst/', zh: '当然！让我先把门打开。' },
      { speaker: 'A', name: '朋友', avatar: '📦', en: 'Thanks! Let us put it next to the desk.', ipa: '/θæŋks let ʌs pʊt ɪt nekst tuː ðə desk/', zh: '谢谢！我们把它放在书桌旁边吧。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Done! Now let us take a break and drink tea.', ipa: '/dʌn naʊ let ʌs teɪk ə breɪk ænd drɪŋk tiː/', zh: '搞定！现在休息一下喝杯茶吧。' },
    ],
  },
  {
    id: 'td_32',
    theme: '动词',
    title: '打电话听不清请求慢说',
    sceneZh: '用 speak, repeat, write, check 高效沟通',
    lines: [
      { speaker: 'A', name: '客服', avatar: '📞', en: 'Hello, your order arrives at Gate 7B today.', ipa: '/həˈloʊ jʊr ˈɔːrdər əˈraɪvz æt ɡeɪt ˈsevn biː təˈdeɪ/', zh: '您好，您的订单今天送达 7B 门。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Sorry, could you speak more slowly and repeat that?', ipa: '/ˈsɑːri kʊd juː spiːk mɔːr ˈsloʊli ænd rɪˈpiːt ðæt/', zh: '抱歉，您能说慢点再重复一遍吗？' },
      { speaker: 'A', name: '客服', avatar: '📞', en: 'Sure! Gate 7-B. I can send you a message too.', ipa: '/ʃʊr ɡeɪt ˈsevn biː aɪ kæn send juː ə ˈmesɪdʒ tuː/', zh: '好的！7-B 门，我也可以发条短信给您。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Thank you so much! I will check my phone.', ipa: '/θæŋk juː soʊ mʌtʃ aɪ wɪl tʃek maɪ foʊn/', zh: '非常感谢！我会看手机短信的。' },
    ],
  },

  // 17. 形容词 (2)
  {
    id: 'td_33',
    theme: '形容词',
    title: '参观朋友新家赞美环境',
    sceneZh: '用 clean, bright, quiet, cozy 夸奖房间',
    lines: [
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Wow, your new apartment is so clean and bright!', ipa: '/waʊ jʊr nuː əˈpɑːrtmənt ɪz soʊ kliːn ænd braɪt/', zh: '哇，你的新公寓既干净又明亮！' },
      { speaker: 'A', name: '主人', avatar: '🏡', en: 'Thank you! I also love how quiet this street is.', ipa: '/θæŋk juː aɪ ˈɔːlsoʊ lʌv haʊ ˈkwaɪət ðɪs striːt ɪz/', zh: '谢谢！我也很喜欢这条街特别安静。' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'It feels really peaceful here. And this sofa is soft!', ipa: '/ɪt fiːlz ˈriːəli ˈpiːsfl hɪr ænd ðɪs ˈsoʊfə ɪz sɔːft/', zh: '这里让人感觉很宁静，而且这个沙发好软！' },
      { speaker: 'A', name: '主人', avatar: '🏡', en: 'Make yourself at home! Tea or coffee?', ipa: '/meɪk jʊrˈself æt hoʊm tiː ɔːr ˈkɔːfi/', zh: '别拘束当自己家！喝茶还是咖啡？' },
    ],
  },
  {
    id: 'td_34',
    theme: '形容词',
    title: '讨论学习难易与进步',
    sceneZh: '用 easy, clear, helpful, wonderful 表达正面反馈',
    lines: [
      { speaker: 'A', name: '好友', avatar: '✨', en: 'Is this beginner app easy to use?', ipa: '/ɪz ðɪs bɪˈɡɪnər æp ˈiːzi tuː juːz/', zh: '这个零基础学习软件好用吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Yes! The slow audio is super clear and helpful.', ipa: '/jes ðə sloʊ ˈɔːdi.oʊ ɪz ˈsuːpər klɪr ænd ˈhelpfl/', zh: '好用！慢速朗读特别清晰有帮助。' },
      { speaker: 'A', name: '好友', avatar: '✨', en: 'That is wonderful! Can I try it too?', ipa: '/ðæt ɪz ˈwʌndərfl kæn aɪ traɪ ɪt tuː/', zh: '太棒了！我也能试试吗？' },
      { speaker: 'B', name: '你', avatar: '🌟', en: 'Of course! It is fun and friendly for beginners.', ipa: '/əv kɔːrs ɪt ɪz fʌn ænd ˈfrendli fɔːr bɪˈɡɪnərz/', zh: '当然！它对初学者既有趣又友好。' },
    ],
  },
];
