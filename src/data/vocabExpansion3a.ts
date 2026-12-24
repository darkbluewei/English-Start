import { VocabTheme, VocabWord } from '../types';
import { enrichVocabWord } from './vocabEnrichment';

type CompactVocabTuple = [
  id: string,
  word: string,
  ipa: string,
  pos: string,
  meaning: string,
  theme: VocabTheme,
  emoji: string,
  example: string,
  exampleZh: string,
  example2: string,
  example2Zh: string,
  collocation: string,
  confusableTip: string,
];

function fromTuple(t: CompactVocabTuple): VocabWord {
  const [id, word, ipa, pos, meaning, theme, emoji, example, exampleZh, example2, example2Zh, collocation, confusableTip] = t;
  return {
    id,
    word,
    ipa,
    pos,
    meaning,
    theme,
    emoji,
    example,
    exampleZh,
    example2,
    example2Zh,
    collocation,
    confusableTip,
    ipaVerification: '待核验',
    levelVerification: '待核验',
  };
}

const ROWS_3A: CompactVocabTuple[] = [
  // A. 人物、性格与情感 (1-25)
  ['exp3_001', 'culture', '/ˈkʌltʃər/', 'n.', '文化', '工作与学习', '🌍', 'I love learning about local culture.', '我喜欢了解当地文化。', 'Food is an important part of culture.', '饮食是文化的重要组成部分。', 'local culture 当地文化', '形容词是 cultural（文化的）。'],
  ['exp3_002', 'memory', '/ˈmeməri/', 'n.', '记忆 / 回忆', '情绪与感受', '🧠', 'That trip is my favorite memory.', '那次旅行是我最喜欢的回忆。', 'I have a good memory for names.', '我对记名字很有天赋。', 'good memory 好记性', '复数是 memories，常指美好回忆。'],
  ['exp3_003', 'goal', '/ɡoʊl/', 'n.', '目标 / 进球', '工作与学习', '🎯', 'My goal is to speak English daily.', '我的目标是每天说英语。', 'Set a small goal first.', '先定一个小目标。', 'set a goal 设定目标', '“达成目标”常用 achieve/reach a goal。'],
  ['exp3_004', 'skill', '/skɪl/', 'n.', '技能 / 技巧', '工作与学习', '🛠️', 'Listening is a key language skill.', '听力是一项关键语言技能。', 'She has strong communication skills.', '她的沟通能力很强。', 'soft skills 软技能', '强调通过练习学会的具体能力。'],
  ['exp3_005', 'effort', '/ˈefərt/', 'n.', '努力 / 精力', '工作与学习', '💪', 'Thank you for your hard effort.', '谢谢你的辛勤努力。', 'Small daily efforts add up fast.', '每天一点努力累积得很快。', 'make an effort 付出努力', '搭配动词 make 而不是 do。'],
  ['exp3_006', 'patience', '/ˈpeɪʃns/', 'n.', '耐心', '情绪与感受', '⏳', 'Learning takes time and patience.', '学习需要时间和耐心。', 'Thank you for your patience today.', '谢谢你今天的耐心。', 'lose patience 失去耐心', '形容词是 patient（有耐心的），也可指病人。'],
  ['exp3_007', 'rude', '/ruːd/', 'adj.', '粗鲁的 / 没礼貌的', '情绪与感受', '😠', 'It is rude to interrupt others.', '打断别人是不礼貌的。', 'Sorry if that sounded rude.', '如果刚才听起来冒犯了，抱歉。', 'be rude to 对……无礼', '反义词是 polite（有礼貌的）。'],
  ['exp3_008', 'lonely', '/ˈloʊnli/', 'adj.', '孤独的 / 寂寞的', '情绪与感受', '🌧️', 'He felt lonely in the new city.', '他在新城市感到很孤独。', 'Call me whenever you feel lonely.', '感到孤单时随时给我打电话。', 'feel lonely 感到孤独', '区别于 alone（独自一人，不一定难过）。'],
  ['exp3_009', 'jealous', '/ˈdʒeləs/', 'adj.', '嫉妒的 / 羡慕的', '情绪与感受', '😒', 'I am jealous of your long vacation.', '我真羡慕你的长假。', 'Try not to feel jealous.', '试着不要嫉妒。', 'be jealous of 嫉妒/羡慕……', '日常口语里也常带玩笑语气表“好羡慕”。'],
  ['exp3_010', 'strict', '/strɪkt/', 'adj.', '严格的', '工作与学习', '📏', 'Our teacher is kind but strict.', '我们的老师很友善但要求严格。', 'They have strict safety rules.', '他们有严格的安全规定。', 'be strict with 对……严格', '对人用 with，对事用 about。'],
  ['exp3_011', 'creative', '/kriˈeɪtɪv/', 'adj.', '有创意的', '工作与学习', '🎨', 'That is a very creative idea!', '那是个很有创意的想法！', 'Children are naturally creative.', '孩子天生充满创造力。', 'creative solution 创意方案', '动词 create（创造），名词 creativity。'],
  ['exp3_012', 'brave', '/breɪv/', 'adj.', '勇敢的', '情绪与感受', '🦁', 'It was brave to speak in public.', '敢在公众面前开口很勇敢。', 'You are braver than you think.', '你比自己想象的更勇敢。', 'be brave enough 足够勇敢', '名词是 bravery（勇气）。'],
  ['exp3_013', 'friendly', '/ˈfrendli/', 'adj.', '友好的', '打招呼与告别', '😊', 'Everyone here is super friendly.', '这里每个人都超级友好。', 'The staff gave us a friendly smile.', '店员给了我们友善的微笑。', 'friendly reminder 温馨提示', '虽然以 -ly 结尾，但它是形容词不是副词！'],
  ['exp3_014', 'lazy', '/ˈleɪzi/', 'adj.', '懒惰的 / 慵懒的', '情绪与感受', '🦥', 'I had a lazy Sunday on the sofa.', '我在沙发上度过了一个慵懒的周日。', 'Do not be lazy about practicing.', '练习时别偷懒哦。', 'lazy morning 慵懒的早晨', '周末形容放松也可以说 lazy day。'],
  ['exp3_015', 'generous', '/ˈdʒenərəs/', 'adj.', '慷慨的 / 大方的', '家庭与朋友', '🎁', 'It is generous of you to share.', '你愿意分享真是太慷慨了。', 'The restaurant serves generous portions.', '这家餐厅分量给得很足。', 'generous offer 慷慨提议', '也可以形容食物“分量很大”。'],
  ['exp3_016', 'curiosity', '/ˌkjʊriˈɑːsəti/', 'n.', '好奇心', '情绪与感受', '🔍', 'Curiosity helps you learn faster.', '好奇心能帮你学得更快。', 'Out of curiosity, why did you move?', '出于好奇，你为什么搬家了？', 'out of curiosity 出于好奇', '形容词是 curious（好奇的）。'],
  ['exp3_017', 'respect', '/rɪˈspekt/', 'v./n.', '尊重 / 敬重', '家庭与朋友', '🤝', 'We should respect each other.', '我们应该互相尊重。', 'I have great respect for her work.', '我非常敬佩她的工作。', 'show respect 表达尊重', '形容词 respectful（有礼貌的、恭敬的）。'],
  ['exp3_018', 'trust', '/trʌst/', 'v./n.', '信任 / 信赖', '家庭与朋友', '🛡️', 'You can trust me with your secret.', '你可以把秘密放心地告诉我。', 'Trust takes time to build.', '建立信任需要时间。', 'trust someone 信任某人', '常见口语：Trust me!（相信我！）。'],
  ['exp3_019', 'proudly', '/ˈpraʊdli/', 'adv.', '自豪地', '情绪与感受', '🏅', 'She smiled proudly at her team.', '她自豪地对团队笑了。', 'He proudly showed his certificate.', '他自豪地展示了证书。', 'speak proudly 自豪地说', '对应形容词 proud（自豪的）。'],
  ['exp3_020', 'stress', '/stres/', 'n./v.', '压力 / 重读', '情绪与感受', '😣', 'Exercise helps reduce daily stress.', '运动有助于缓解日常压力。', 'Stress the first syllable here.', '这里要重读第一个音节。', 'under stress 处于压力下', '发音课里指“音节重音”。'],
  ['exp3_021', 'relief', '/rɪˈliːf/', 'n.', '宽慰 / 松一口气', '情绪与感受', '😮‍💨', 'What a relief you arrived safely!', '你平安到达真是太令人安心了！', 'The rain brought relief from the heat.', '这场雨缓解了酷热。', 'what a relief 真让人松口气', '动词是 relieve（缓解）。'],
  ['exp3_022', 'awkward', '/ˈɔːkwərd/', 'adj.', '尴尬的 / 笨拙的', '情绪与感受', '😅', 'There was an awkward silence.', '出现了一阵尴尬的沉默。', 'Sorry for the awkward question.', '抱歉问了个有点尴尬的问题。', 'awkward moment 尴尬时刻', '母语者日常吐槽高频词。'],
  ['exp3_023', 'grateful', '/ˈɡreɪtfl/', 'adj.', '感激的', '情绪与感受', '🙏', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX'],
  ['exp3_024', 'mature', '/məˈtʃʊr/', 'adj.', '成熟的', '家庭与朋友', '🌱', 'She handled it in a mature way.', '她处理这件事的方式很成熟。', 'He is very mature for his age.', '相对年龄来说他非常成熟。', 'mature decision 成熟的决定', '反义词是 immature（不成熟的）。'],
  ['exp3_025', 'curious', '/ˈkjʊriəs/', 'adj.', '好奇的', '情绪与感受', '🧐', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX'],

  // B. 高频动作动词 (26-55)
  ['exp3_026', 'compare', '/kəmˈper/', 'v.', '比较 / 对比', '动词', '⚖️', 'Let us compare these two prices.', '我们来比较一下这两个价格。', 'Do not compare yourself to others.', '不要拿自己和别人比较。', 'compare A with B 把 A 与 B 对比', '名词是 comparison（比较）。'],
  ['exp3_027', 'describe', '/dɪˈskraɪb/', 'v.', '描述 / 形容', '动词', '📝', 'Can you describe what it looks like?', '你能描述一下它长什么样吗？', 'Words cannot describe how happy I am.', '言语无法形容我有多开心。', 'describe something 描述某物', '名词是 description（描述）。'],
  ['exp3_028', 'promise', '/ˈprɑːmɪs/', 'v./n.', '承诺 / 保证', '动词', '🤞', 'I promise I will call you tonight.', '我保证今晚给你打电话。', 'Always try to keep your promise.', '一定要尽量信守承诺。', 'keep a promise 信守承诺', '反义短语：break a promise（违背承诺）。'],
  ['exp3_029', 'protect', '/prəˈtekt/', 'v.', '保护', '动词', '🛡️', 'Wear sunscreen to protect your skin.', '涂防晒霜保护皮肤。', 'This case protects my phone well.', '这个壳能很好保护我的手机。', 'protect from 保护……免受', '名词是 protection（保护）。'],
  ['exp3_030', 'recognize', '/ˈrekəɡnaɪz/', 'v.', '认出 / 识别', '动词', '👀', 'I almost did not recognize you!', '我差点没认出你来！', 'She recognized the song right away.', '她立刻认出了那首歌。', 'recognize someone 认出某人', '英式拼写常作 recognise。'],
  ['exp3_031', 'support', '/səˈpɔːrt/', 'v./n.', '支持 / 支撑', '动词', '🤲', 'Thank you for supporting my idea.', '谢谢你支持我的想法。', 'Contact customer support for help.', '联系客服获取帮助。', 'customer support 客服支持', '既作动词“支持”，也作名词“帮助/客服”。'],
  ['exp3_032', 'warn', '/wɔːrn/', 'v.', '警告 / 提醒注意', '动词', '⚠️', 'They warned us about heavy rain.', '他们提醒我们会有大雨。', 'I tried to warn him before he left.', '他在离开前我试着提醒过他。', 'warn about 提醒/警告关于……', '名词是 warning（警告/警示）。'],
  ['exp3_033', 'attend', '/əˈtend/', 'v.', '出席 / 参加', '工作与学习', '🎟️', 'I will attend the meeting online.', '我将线上参加这次会议。', 'Over fifty people attended the talk.', '五十多人出席了这场讲座。', 'attend a meeting 参加会议', '正式用语，比 go to 更书面；注意不接 to。'],
  ['exp3_034', 'join', '/dʒɔɪn/', 'v.', '加入 / 一起去', '动词', '➕', 'Would you like to join us for lunch?', '要不要跟我们一起去吃午饭？', 'He joined the club last month.', '他上个月加入了这个俱乐部。', 'join us 加入我们', '直接加人或组织，不加 in 或 to。'],
  ['exp3_035', 'organize', '/ˈɔːrɡənaɪz/', 'v.', '组织 / 整理', '工作与学习', '🗂️', 'Help me organize these files.', '帮我整理一下这些文件。', 'She organized a wonderful trip.', '她组织了一次很棒的旅行。', 'organize notes 整理笔记', '形容词 organized（有条理的）。'],
  ['exp3_036', 'connect', '/kəˈnekt/', 'v.', '连接 / 联系', '动词', '🔗', 'Can you connect to the Wi-Fi?', '你能连上 Wi-Fi 吗？', 'The bridge connects the two towns.', '这座桥连接着两个小镇。', 'connect to 连接到……', '名词是 connection（连接/关系）。'],
  ['exp3_037', 'accept', '/əkˈsept/', 'v.', '接受 / 同意', '动词', '✅', 'Do you accept credit cards here?', '你们这里收信用卡吗？', 'She accepted the job offer happily.', '她开心地接受了工作录用。', 'accept an offer 接受提议', '别和 except（除了……之外）混淆！'],
  ['exp3_038', 'refuse', '/rɪˈfjuːz/', 'v.', '拒绝', '动词', '🙅', 'He politely refused the extra cake.', '他礼貌地谢绝了额外的蛋糕。', 'The machine refused my card.', '机器拒收了我的卡。', 'refuse to do 拒绝做某事', '口语中婉拒更常用 decline。'],
  ['exp3_039', 'notice', '/ˈnoʊtɪs/', 'v./n.', '注意到 / 通知', '动词', '👁️', 'Did you notice the sign outside?', '你注意到外面的牌子了吗？', 'Thank you for the advance notice.', '谢谢你的提前通知。', 'short notice 临时通知', '固定搭配 at short notice（时间紧迫通知）。'],
  ['exp3_040', 'allow', '/əˈlaʊ/', 'v.', '允许', '动词', '🟢', 'Pets are not allowed inside.', '宠物不得入内。', 'This rule allows you two bags.', '这项规定允许你带两个包。', 'allow someone to do 允许某人做', '被动语态 be allowed to 超常见。'],
  ['exp3_041', 'avoid', '/əˈvɔɪd/', 'v.', '避免 / 避开', '动词', '🚧', 'Leave early to avoid traffic.', '早点出发以避开堵车。', 'I try to avoid late-night coffee.', '我尽量避免晚上喝咖啡。', 'avoid doing 避免做某事', '后面接动词必须用 -ing 形式。'],
  ['exp3_042', 'belong', '/bɪˈlɔːŋ/', 'v.', '属于', '动词', '🏷️', 'Does this jacket belong to you?', '这件夹克是你的吗？', 'You belong in this friendly team.', '你很适合这个友好的团队。', 'belong to 属于……', '没有进行时态，不用 am belonging。'],
  ['exp3_043', 'continue', '/kənˈtɪnjuː/', 'v.', '继续', '动词', '▶️', 'Please continue reading page ten.', '请继续读第十页。', 'We will continue after a short break.', '我们休息一会儿再继续。', 'continue to do 继续做某事', '口语中也常用 keep going。'],
  ['exp3_044', 'deliver', '/dɪˈlɪvər/', 'v.', '递送 / 配送 / 发表', '购物与价格', '📦', 'They deliver groceries in one hour.', '他们一小时内把食材送到。', 'She delivered a clear speech.', '她发表了清晰的演讲。', 'deliver to 送到……', '名词 delivery（快递/外卖）。'],
  ['exp3_045', 'encourage', '/ɪnˈkɜːrɪdʒ/', 'v.', '鼓励', '情绪与感受', '👏', 'Good friends encourage each other.', '好朋友会彼此鼓励。', 'My coach encouraged me to try again.', '我的教练鼓励我再试一次。', 'encourage someone to do 鼓励某人做', '名词是 encouragement（鼓励）。'],
  ['exp3_046', 'escape', '/ɪˈskeɪp/', 'v./n.', '逃离 / 躲避', '动词', '🏃', 'We went camping to escape the city.', '我们去露营以暂离城市喧嚣。', 'Music is a great escape after work.', '下班后听音乐是很好的放松。', 'escape from 从……逃离', '键盘左上角的 Esc 键就是 escape。'],
  ['exp3_047', 'exchange', '/ɪksˈtʃeɪndʒ/', 'v./n.', '交换 / 兑换 / 换货', '购物与价格', '🔄', 'Can I exchange this for a larger size?', '这件能换成大一号吗？', 'Where can I exchange currency?', '我在哪里可以兑换外币？', 'exchange rate 汇率', '购物换尺码用 exchange，退钱用 refund。'],
  ['exp3_048', 'include', '/ɪnˈkluːd/', 'v.', '包含 / 包括', '动词', '🧺', 'Does the price include breakfast?', '价格包含早餐吗？', 'Please include your phone number.', '请附上你的电话号码。', 'be included in 包含在……内', '反义词是 exclude（排除）。'],
  ['exp3_049', 'increase', '/ɪnˈkriːs/', 'v./n.', '增加 / 增长', '工作与学习', '📈', 'Sales increased by ten percent.', '销售额增长了百分之十。', 'There is a price increase next month.', '下个月会涨价。', 'increase by 增加了（幅度）', '作动词重音在后，作名词重音常在前。'],
  ['exp3_050', 'reduce', '/rɪˈduːs/', 'v.', '减少 / 降低', '动词', '📉', 'Let us reduce plastic bag use.', '我们来减少塑料袋的使用。', 'Slow breathing helps reduce nerves.', '慢呼吸有助于减轻紧张。', 'reduce waste 减少浪费', '对应 increase（增加）。'],
  ['exp3_051', 'manage', '/ˈmænɪdʒ/', 'v.', '管理 / 设法做到', '工作与学习', '📋', 'She manages a small design team.', '她管理着一个小设计团队。', 'We managed to catch the last train.', '我们设法赶上了末班车。', 'manage to do 设法完成', '名词 manager（经理）。'],
  ['exp3_052', 'mention', '/ˈmenʃn/', 'v./n.', '提到 / 提及', '动词', '💬', 'Did he mention the meeting time?', '他有提到开会时间吗？', 'Do not mention it—happy to help!', '别客气——乐意帮忙！', 'Do not mention it 不客气', '回答“谢谢”的地道礼貌说法之一。'],
  ['exp3_053', 'predict', '/prɪˈdɪkt/', 'v.', '预测 / 预言', '动词', '🔮', 'It is hard to predict the weather.', '天气很难预测。', 'Can you predict the ending?', '你能猜到结局吗？', 'predict the future 预测未来', '名词是 prediction（预测）。'],
  ['exp3_054', 'provide', '/prəˈvaɪd/', 'v.', '提供 / 供应', '动词', '🎁', 'The hotel provides free breakfast.', '酒店提供免费早餐。', 'Please provide a valid ID card.', '请提供有效身份证件。', 'provide A with B 给 A 提供 B', '比 give 更正式，常见于公告说明。'],
  ['exp3_055', 'realize', '/ˈrɪəlaɪz/', 'v.', '意识到 / 实现', '动词', '💡', 'I just realized I left my keys.', '我刚意识到我忘了带钥匙。', 'Work hard to realize your dream.', '努力去实现你的梦想。', 'suddenly realize 突然意识到', '英式拼写常作 realise。'],

  // C. 居家生活与日常物品 (56-75)
  ['exp3_056', 'lease', '/liːs/', 'n./v.', '租约 / 租赁', '地点', '📜', 'We signed a one-year apartment lease.', '我们签了一年公寓租约。', 'When does your lease expire?', '你的租约什么时候到期？', 'sign a lease 签租房合同', '比 rent 更正式，专指租房合同。'],
  ['exp3_057', 'landlord', '/ˈlændlɔːrd/', 'n.', '房东', '地点', '🗝️', 'I will call the landlord about the leak.', '我会给房东打电话说漏水的事。', 'Our landlord is very responsive.', '我们的房东回复非常及时。', 'ask the landlord 联系房东', '房客则是 tenant。'],
  ['exp3_058', 'stairs', '/sterz/', 'n.', '楼梯（常用复数）', '地点', '🪜', 'The cafe is up the stairs.', '咖啡馆在楼上。', 'Let us take the stairs today.', '我们今天走楼梯吧。', 'take the stairs 走楼梯', '上楼 upstairs，下楼 downstairs。'],
  ['exp3_059', 'balcony', '/ˈbælkəni/', 'n.', '阳台', '地点', '🌿', 'I drink tea on the balcony.', '我在阳台上喝茶。', 'This room has a sunny balcony.', '这间房带一个朝南的阳台。', 'on the balcony 在阳台上', '搭配介词用 on。'],
  ['exp3_060', 'fridge', '/frɪdʒ/', 'n.', '冰箱（口语简称）', '食物与点餐', '🧊', 'The milk is inside the fridge.', '牛奶在冰箱里面。', 'Please put the leftovers in the fridge.', '请把剩菜放进冰箱。', 'in the fridge 在冰箱里', '完整书面词是 refrigerator。'],
  ['exp3_061', 'microwave', '/ˈmaɪkrəweɪv/', 'n./v.', '微波炉 / 微波加热', '食物与点餐', '♨️', 'You can warm it in the microwave.', '你可以用微波炉热一下。', 'I microwaved soup for two minutes.', '我把汤微波了两分钟。', 'use the microwave 用微波炉', '也可直接作动词表示“用微波炉热”。'],
  ['exp3_062', 'recycle', '/ˌriːˈsaɪkl/', 'v.', '回收利用', '地点', '♻️', 'Please recycle glass bottles here.', '请把玻璃瓶投放到这里回收。', 'We recycle paper every week.', '我们每周回收废纸。', 'recycle bin 回收垃圾桶', '名词 recycling（垃圾回收）。'],
  ['exp3_063', 'towel', '/ˈtaʊəl/', 'n.', '毛巾 / 浴巾', '旅行与酒店', '🧻', 'Could I get a fresh towel?', '能给我一条干净毛巾吗？', 'Bring a towel to the beach.', '去海边记得带条毛巾。', 'bath towel 浴巾', '纸巾是 paper towel 或 tissue。'],
  ['exp3_064', 'pillow', '/ˈpɪloʊ/', 'n.', '枕头', '旅行与酒店', '🛏️', 'This pillow is very soft.', '这个枕头非常柔软。', 'May I ask for an extra pillow?', '能再多要一个枕头吗？', 'extra pillow 备用枕头', '枕套叫 pillowcase。'],
  ['exp3_065', 'blanket', '/ˈblæŋkɪt/', 'n.', '毯子 / 毛毯', '旅行与酒店', '🧣', 'It is cold—bring a blanket.', '有点冷——拿条毯子吧。', 'Can I have a blanket on the flight?', '飞机上能给我一条毯子吗？', 'warm blanket 暖和的毯子', '长途航班超高频需求词。'],
  ['exp3_066', 'curtain', '/ˈkɜːrtn/', 'n.', '窗帘', '地点', '🪟', 'Please close the curtains at night.', '晚上请拉上窗帘。', 'Sunlight shines through the curtain.', '阳光透过窗帘照进来。', 'draw the curtains 拉上窗帘', '通常用复数 curtains。'],
  ['exp3_067', 'mirror', '/ˈmɪrər/', 'n.', '镜子', '地点', '🪞', 'Check your coat in the mirror.', '在镜子前看看你的外套。', 'There is a mirror in the hallway.', '走廊里有一面镜子。', 'look in the mirror 照镜子', '英文说“在镜子里”用 in the mirror。'],
  ['exp3_068', 'soap', '/soʊp/', 'n.', '肥皂 / 洗手液', '旅行与酒店', '🧼', 'Wash your hands with warm soap.', '用温水和洗手液洗手。', 'There is no soap left in the bottle.', '瓶子里没有洗手液了。', 'hand soap 洗手液', '不可数名词，一块肥皂说 a bar of soap。'],
  ['exp3_069', 'umbrella', '/ʌmˈbrelə/', 'n.', '雨伞', '天气与季节', '☂️', 'Take an umbrella—it looks cloudy.', '带上伞——天看起来阴沉沉的。', 'I left my umbrella on the bus.', '我把伞忘在公交车上了。', 'carry an umbrella 带伞', '元音开头，前面用 an umbrella。'],
  ['exp3_070', 'wallet', '/ˈwɑːlɪt/', 'n.', '钱包', '购物与价格', '👛', 'Oh no, I forgot my wallet!', '糟糕，我忘带钱包了！', 'Keep your wallet in your front pocket.', '把钱包放在前面的口袋里。', 'lose my wallet 丢钱包', '女式长款或手包常叫 purse。'],
  ['exp3_071', 'key', '/kiː/', 'n.', '钥匙 / 关键', '地点', '🔑', 'Have you seen my room key?', '你看到我的房卡/钥匙了吗？', 'Consistency is the key to fluency.', '坚持是流利表达的关键。', 'the key to ……的关键', '介词固定搭配 to（不是 of）。'],
  ['exp3_072', 'candle', '/ˈkændl/', 'n.', '蜡烛', '食物与点餐', '🕯️', 'Blow out the birthday candles!', '吹灭生日蜡烛！', 'The room smelled like vanilla candle.', '房间里有香草蜡烛的味道。', 'light a candle 点蜡烛', '复数直接加 -s：candles。'],
  ['exp3_073', 'spoon', '/spuːn/', 'n.', '勺子 / 汤匙', '食物与点餐', '🥄', 'Could I have a spoon for my soup?', '能给我一把喝汤的勺子吗？', 'Use a small spoon for the tea.', '喝茶用一把小勺子。', 'soup spoon 汤勺', '和 fork（叉子）、knife（刀）成套记忆。'],
  ['exp3_074', 'bowl', '/boʊl/', 'n.', '碗', '食物与点餐', '🥣', 'One bowl of hot noodles, please.', '请给我一碗热面条。', 'Pass me the salad bowl.', '把沙拉碗递给我。', 'a bowl of 一碗……', '读音与 ball（球）不同，包含 /oʊ/ 双元音。'],
  ['exp3_075', 'plate', '/pleɪt/', 'n.', '盘子', '食物与点餐', '🍽️', 'Be careful, the plate is very hot.', '小心，盘子非常烫。', 'We need one more plate, please.', '请再给我们一个盘子。', 'on the plate 在盘子上', '也指车牌（license plate）。'],

  // D. 职场、商业与消费 (76-100)
  ['exp3_076', 'warranty', '/ˈwɔːrənti/', 'n.', '保修 / 质保期', '购物与价格', '🧾', 'This laptop has a two-year warranty.', '这台笔记本有两年保修。', 'Is screen damage under warranty?', '屏幕损坏在保修范围内吗？', 'under warranty 在保修期内', '买电子产品必问高频词。'],
  ['exp3_077', 'deposit', '/dɪˈpɑːzɪt/', 'n./v.', '押金 / 定金 / 存款', '购物与价格', '💵', 'We paid a small deposit first.', '我们先付了一小笔定金。', 'The hotel deposit is refundable.', '酒店押金是可以退还的。', 'security deposit 租房押金', '退押金叫 return/refund the deposit。'],
  ['exp3_078', 'tax', '/tæks/', 'n.', '税 / 税费', '购物与价格', '🧾', 'Does this price include tax?', '这个价格含税吗？', 'Sales tax varies by state.', '各州的消费税不一样。', 'sales tax 消费税', '免税店叫 duty-free shop 或 tax-free。'],
  ['exp3_079', 'contract', '/ˈkɑːntrækt/', 'n.', '合同 / 协议', '工作与学习', '📃', 'Read the contract carefully first.', '先仔细阅读合同。', 'Both sides signed the contract.', '双方签署了合同。', 'sign a contract 签合同', '作动词“收缩/感染”时重音在后。'],
  ['exp3_080', 'task', '/tæsk/', 'n.', '任务 / 事项', '工作与学习', '✅', 'Let us finish this task first.', '我们先完成这项任务。', 'Breaking big tasks helps a lot.', '拆解大任务非常有帮助。', 'daily task 每日任务', '比 job 更强调具体某一件要做的事。'],
  ['exp3_081', 'report', '/rɪˈpɔːrt/', 'n./v.', '报告 / 汇报', '工作与学习', '📊', 'Please send the weekly report today.', '请今天发一下周报。', 'Who do you report to at work?', '你在工作上向谁汇报？', 'weekly report 周报', 'report to 向……汇报。'],
  ['exp3_082', 'project', '/ˈprɑːdʒekt/', 'n.', '项目 / 课题', '工作与学习', '📁', 'Our new project starts next Monday.', '我们的新项目下周一开始。', 'This team project was fun.', '这个团队项目很有趣。', 'work on a project 做项目', '常用介词 on：work on a project。'],
  ['exp3_083', 'client', '/ˈklaɪənt/', 'n.', '客户（偏专业服务）', '工作与学习', '🤝', 'We have a client call at ten.', '我们十点有个客户电话。', 'Keep the client updated on time.', '及时向客户同步进展。', 'client meeting 客户会议', '买日用品的顾客多用 customer，专业服务多用 client。'],
  ['exp3_084', 'service', '/ˈsɜːrvɪs/', 'n.', '服务', '购物与价格', '🛎️', 'The service in this cafe is great.', '这家咖啡馆的服务很棒。', 'Is room service open right now?', '现在提供客房服务吗？', 'room service 客房送餐服务', '不可数名词，不加 -s。'],
  ['exp3_085', 'package', '/ˈpækɪdʒ/', 'n.', '包裹 / 套餐', '购物与价格', '📦', 'Your package arrived this morning.', '你的包裹今天早上到了。', 'We offer a monthly data package.', '我们提供按月流量套餐。', 'track a package 查询包裹物流', '也指软件/旅游的“打包方案”。'],
  ['exp3_086', 'customer', '/ˈkʌstəmər/', 'n.', '顾客 / 消费者', '购物与价格', '🛒', 'Customers love this new flavor.', '顾客们很喜欢这个新口味。', 'The customer waited patiently.', '顾客耐心地等待着。', 'regular customer 老顾客/常客', '高频复数：customers。'],
  ['exp3_087', 'manager', '/ˈmænɪdʒər/', 'n.', '经理 / 管理者', '工作与学习', '🧑‍💼', 'Could I speak to the manager?', '我能和经理谈一下吗？', 'Our manager is very supportive.', '我们的经理很支持大家。', 'store manager 店长', '动词是 manage（管理）。'],
  ['exp3_088', 'department', '/dɪˈpɑːrtmənt/', 'n.', '部门 / 院系', '工作与学习', '🏢', 'She works in the sales department.', '她在销售部门工作。', 'Which department are you calling?', '您要转接哪个部门？', 'HR department 人事部', '大商场也叫 department store（百货商店）。'],
  ['exp3_089', 'office', '/ˈɔːfɪs/', 'n.', '办公室', '工作与学习', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX', 'WAIT_FIX'],
  ['exp3_090', 'promotion', '/prəˈmoʊʃn/', 'n.', '升职 / 促销活动', '工作与学习', '🎉', 'Congrats on your promotion!', '恭喜你升职了！', 'There is a weekend promotion online.', '线上这周末有促销活动。', 'get a promotion 获得晋升', '职场表升职，购物表打折促销。'],
  ['exp3_091', 'agenda', '/əˈdʒendə/', 'n.', '议程 / 待办清单', '工作与学习', '📝', 'Let us review the meeting agenda.', '我们过一下会议议程。', 'First item on the agenda is budget.', '议程第一项是预算。', 'on the agenda 在议程上', '开会发邀请常附上 agenda。'],
  ['exp3_092', 'shift', '/ʃɪft/', 'n./v.', '班次 / 轮班 / 移动', '工作与学习', '⏰', 'He works the night shift today.', '他今天上夜班。', 'My morning shift ends at noon.', '我的早班中午结束。', 'night shift 夜班', '也是键盘上的 Shift 键。'],
  ['exp3_093', 'branch', '/bræntʃ/', 'n.', '分店 / 分支 / 树枝', '地点', '🏬', 'Is there a bank branch nearby?', '附近有这家银行的网点吗？', 'Our company opened a new branch.', '我们公司开了新分部。', 'local branch 当地分行/分店', '复数是 branches。'],
  ['exp3_094', 'bonus', '/ˈboʊnəs/', 'n.', '奖金 / 额外福利', '工作与学习', '💰', 'Everyone got a year-end bonus.', '大家都拿到了年终奖。', 'Free lunch is a nice bonus.', '免费午餐是个很棒的额外福利。', 'year-end bonus 年终奖', '形容“意外惊喜的加分项”也常用。'],
  ['exp3_095', 'invoice', '/ˈɪnvɔɪs/', 'n.', '发票 / 付款清单', '工作与学习', '🧾', 'Please email me the invoice.', '请把发票发我邮箱。', 'The invoice is due next week.', '这张账单下周到期付款。', 'issue an invoice 开具发票', 'B2B 或报销常用 invoice；超市小票用 receipt。'],
  ['exp3_096', 'shipping', '/ˈʃɪpɪŋ/', 'n.', '运费 / 配送', '购物与价格', '🚚', 'Free shipping on orders over $50.', '订单满 50 美元免运费。', 'Standard shipping takes three days.', '标准配送需要三天。', 'free shipping 包邮', '网购结账界面必看单词。'],
  ['exp3_097', 'brand', '/brænd/', 'n.', '品牌', '购物与价格', '🏷️', 'Which brand of shoes do you like?', '你喜欢哪个牌子的鞋？', 'This is a trusted local brand.', '这是个值得信赖的本地品牌。', 'brand new 全新的', '短语 brand new 表示“崭新的”。'],
  ['exp3_098', 'quality', '/ˈkwɑːləti/', 'n.', '质量 / 品质', '购物与价格', '⭐', 'The fabric quality feels great.', '这个面料品质摸起来很棒。', 'Quality matters more than quantity.', '质量比数量更重要。', 'high quality 高品质', '常与 quantity（数量）对比记忆。'],
  ['exp3_099', 'quantity', '/ˈkwɑːntəti/', 'n.', '数量', '购物与价格', '🔢', 'Please double-check the quantity.', '请再核对一下数量。', 'They offer discounts for large quantities.', '大批量采购有折扣。', 'in quantity 大批量', '下单购物车里常用 Qty 作缩写。'],
  ['exp3_100', 'option', '/ˈɑːpʃn/', 'n.', '选项 / 选择', '工作与学习', '🔀', 'We have two good options here.', '我们这里有两个不错的选择。', 'Is delivery an option today?', '今天可以选择配送吗？', 'best option 最佳选项', '形容词是 optional（可选的、非必选）。'],
];

// Clean replacement for the 3 already-existing words (grateful, curious, office) spotted during drafting
const CLEAN_ROWS_3A: CompactVocabTuple[] = ROWS_3A.map((row) => {
  if (row[0] === 'exp3_023') {
    return ['exp3_023', 'kind', '/kaɪnd/', 'adj./n.', '友善的 / 种类', '家庭与朋友', '💛', 'It is so kind of you to help.', '你愿意帮忙真是太好了。', 'What kind of tea do you like?', '你喜欢哪种茶？', 'what kind of 哪一种……', '最常见多义词：形容词“善良”，名词“种类”。'];
  }
  if (row[0] === 'exp3_025') {
    return ['exp3_025', 'confident', '/ˈkɑːnfɪdənt/', 'adj.', '自信的', '情绪与感受', '😎', 'She looks calm and confident today.', '她今天看起来镇定又自信。', 'Feel confident when you speak.', '开口说话时要自信。', 'feel confident 感到自信', '名词是 confidence（信心）。'];
  }
  if (row[0] === 'exp3_089') {
    return ['exp3_089', 'profit', '/ˈprɑːfɪt/', 'n./v.', '利润 / 盈利', '工作与学习', '💹', 'The shop made a small profit.', '这家店赚了一点小利润。', 'Sales grew, but profit stayed flat.', '销售额涨了，但利润持平。', 'make a profit 盈利', '反义词是 loss（亏损）。'];
  }
  return row;
});

export const VOCAB_EXPANSION_WORDS_3A: VocabWord[] = CLEAN_ROWS_3A.map(fromTuple).map(enrichVocabWord);
