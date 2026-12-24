import { FamousSpeechItem } from '../types';

export const PUBLIC_DOMAIN_FULL_SPEECHES: FamousSpeechItem[] = [
  {
    id: 'speech_lincoln_gettysburg',
    editionType: 'full_public_domain',
    copyrightNoticeZh:
      '公有领域完整原文（Public Domain）：依据 1864 年林肯亲笔定稿的 Bliss 手稿本（Bliss Copy）逐字全文收录，共 272 词，一字未删。',
    fullTranscriptNoteZh: '1864 Bliss 定本全文 · 3 段共 10 句 · 逐字无删减',
    speaker: 'Abraham Lincoln',
    speakerZh: '亚伯拉罕·林肯',
    titleEn: 'The Gettysburg Address (Full Text)',
    titleZh: '1863《葛底斯堡演说》（完整原文全篇）',
    yearAndPlace: '1863年11月19日 · 美国宾夕法尼亚州葛底斯堡',
    difficulty: 'B1 经典精读',
    estimatedMinutes: 12,
    coreTheme: '平等建国信念、纪念牺牲者，以及“民有、民治、民享”的民主誓言',
    contextBackground:
      '1863 年 11 月 19 日，美国内战最惨烈的葛底斯堡战役结束四个月后，林肯总统出席葛底斯堡国家公墓落成典礼。在主讲人长达两小时的演说之后，林肯登台仅用了两分多钟、十句话（272 个英文单词），却成为英语演讲史上最凝练、最著名的全文经典。以下按原文三段拆分为 4 个精读单元，涵盖从首句到末句的 100% 完整文本。',
    rhetoricHighlights: [
      '三段式时间轴结构：过去（87 年前立国）→ 现在（眼前战场与奉献）→ 未来（未竟之业与新生）',
      '排比递进否定：we can not dedicate — we can not consecrate — we can not hallow（层层强化敬畏感）',
      '千古绝唱三连介词短语：of the people, by the people, for the people（结构极简、节奏浑然天成）',
    ],
    passages: [
      {
        id: 'lincoln_gb_p1',
        sectionLabel: '第 1 段（原文 1/4）· 八十七年前的立国誓言',
        en: 'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.',
        pauseAnnotatedEn:
          'Four score and seven years ago / our fathers brought forth on this continent, / a new nation, / conceived in Liberty, // and dedicated to the proposition / that all men are created equal.',
        zh: '八十七年前，我们的先辈在这片大陆上创立了一个新的国家，它孕育于自由之中，并致力于“人人生而平等”的崇高信念。',
        deliveryTip:
          '开篇 "Four score and seven years ago" 节奏沉稳庄重；结尾 "all men are created equal" 清晰笃定落地。',
        detailedExplanation:
          '英语里一 "score" 是 20，因此 "four score and seven" 就是 4×20+7 = 87 年（1863 - 87 = 1776 年《独立宣言》）。"brought forth" 是庄重书面的“诞生、创立”；"proposition" 在这里指国家立足的核心政治主张。',
        keyVocabulary: [
          {
            term: 'score',
            ipa: '/skɔːr/（待核验）',
            pos: 'n.',
            meaningZh: '二十（古旧或庄重计数法）',
            usageNote: 'Four score and seven = 87。日常里 score 更常指“得分、分数”。',
          },
          {
            term: 'dedicated to',
            ipa: '/ˈdedɪkeɪtɪd tuː/（待核验）',
            pos: 'adj. + prep.',
            meaningZh: '致力于……；献身于……',
            usageNote: '注意 to 是介词，后接名词或动名词（如 dedicated to learning）。',
          },
          {
            term: 'equal',
            ipa: '/ˈiːkwəl/（待核验）',
            pos: 'adj.',
            meaningZh: '平等的、相等的',
            usageNote: '名词形式是 equality（平等）。',
          },
        ],
      },
      {
        id: 'lincoln_gb_p2',
        sectionLabel: '第 2 段（原文 2/4）· 战火中的考验与安息之地',
        en: 'Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. We are met on a great battle-field of that war. We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live. It is altogether fitting and proper that we should do this.',
        pauseAnnotatedEn:
          'Now we are engaged in a great civil war, / testing whether that nation, / or any nation so conceived and so dedicated, / can long endure. // We are met on a great battle-field of that war. // We have come to dedicate a portion of that field, / as a final resting place / for those who here gave their lives / that that nation might live. // It is altogether fitting and proper / that we should do this.',
        zh: '如今，我们正卷入一场伟大的内战，考验着这个国家，或任何如此孕育并怀有此种信念的国家，能否长久存续。我们聚会于这场战争的一处重要战场。我们来到这里，是要把这片战场的一部分奉献出来，作为那些在此献出生命、以使这个国家得以存续的人们最后的安息之地。我们这样做是完全合宜且恰当的。',
        deliveryTip:
          '注意连着的两个 "that that nation might live"：第一个 that 表示“以便（so that）”，轻读；第二个 that 指代“那个（国家）”，略重读区分层次。',
        detailedExplanation:
          '林肯从立国理想瞬间拉回残酷的战争现实。"be engaged in" 表示“正投入于/卷入”；"endure" 意为“持久存在、经受住考验”。“gave their lives that that nation might live” 用生死对照写尽牺牲意义，全句用词朴素却感人至深。',
        keyVocabulary: [
          {
            term: 'endure',
            ipa: '/ɪnˈdʊr/（待核验）',
            pos: 'v.',
            meaningZh: '持久存在；忍耐承受',
            usageNote: 'can long endure = 能够长久存续。',
          },
          {
            term: 'a portion of',
            ipa: '/ə ˈpɔːrʃn əv/（待核验）',
            pos: '名词短语',
            meaningZh: '……的一部分',
            usageNote: '比 part of 更正式，常见于演讲与餐厅指“一份食物”。',
          },
          {
            term: 'fitting and proper',
            ipa: '/ˈfɪtɪŋ ənd ˈprɑːpər/（待核验）',
            pos: '并列形容词',
            meaningZh: '合宜且恰当的',
            usageNote: '英语演讲常将两个近义形容词并列使用以增强庄重节奏感。',
          },
        ],
      },
      {
        id: 'lincoln_gb_p3',
        sectionLabel: '第 3 段前半（原文 3/4）· 言语无法超越行动',
        en: 'But, in a larger sense, we can not dedicate — we can not consecrate — we can not hallow — this ground. The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract. The world will little note, nor long remember what we say here, but it can never forget what they did here.',
        pauseAnnotatedEn:
          'But, in a larger sense, / we can not dedicate — / we can not consecrate — / we can not hallow — / this ground. // The brave men, living and dead, / who struggled here, / have consecrated it, / far above our poor power / to add or detract. // The world will little note, / nor long remember what we say here, / but it can never forget / what they did here.',
        zh: '但是，从更深远的意义上来说，我们无法奉献、无法使之神圣、也无法祝圣这片土地。曾在这里浴血奋战的勇士们，无论生者还是逝者，已经使它神圣了，这远远超出了我们微薄之力所能增减的范畴。世人或许不会太在意、也不会长久记住我们今天在这里说了什么，但世人永远不会忘记他们在这里做过什么。',
        deliveryTip:
          '三个 "we can not..." 读出谦卑而递进的停顿；最后把 "what we SAY here" 与 "what they DID here" 做鲜明对比重读。',
        detailedExplanation:
          '这是全篇修辞的转折点：在 Bliss 手稿中林肯分开拼写 "can not"。他用 "in a larger sense" 温柔却坚定地指出：生者的言辞（say）远不及战士的行动（did）有份量。具有反讽意味的是，林肯谦虚地说“世人不会记住我在这里说了什么”，结果这篇演讲却被全世界传诵至今。',
        keyVocabulary: [
          {
            term: 'in a larger sense',
            ipa: '/ɪn ə ˈlɑːrdʒər sens/（待核验）',
            pos: '介词短语',
            meaningZh: '从更广/更深远的意义上来说',
            usageNote: '日常讨论问题升华视角时很实用：in a broader sense。',
          },
          {
            term: 'consecrate / hallow',
            ipa: '/ˈkɑːnsɪkreɪt/ · /ˈhæloʊ/（待核验）',
            pos: 'v.',
            meaningZh: '使神圣；敬奉',
            usageNote: '与 dedicate 形成由一般到神圣的三重同义递进。',
          },
          {
            term: 'detract',
            ipa: '/dɪˈtrækt/（待核验）',
            pos: 'v.',
            meaningZh: '减损、贬低',
            usageNote: 'add or detract（增或减）是一组精准反义搭配。',
          },
        ],
      },
      {
        id: 'lincoln_gb_p4',
        sectionLabel: '第 3 段后半（原文 4/4）· 民有、民治、民享',
        en: 'It is for us the living, rather, to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced. It is rather for us to be here dedicated to the great task remaining before us — that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion — that we here highly resolve that these dead shall not have died in vain — that this nation, under God, shall have a new birth of freedom — and that government of the people, by the people, for the people, shall not perish from the earth.',
        pauseAnnotatedEn:
          'It is for us the living, rather, / to be dedicated here to the unfinished work / which they who fought here / have thus far so nobly advanced. // It is rather for us to be here dedicated / to the great task remaining before us — // that from these honored dead / we take increased devotion to that cause / for which they gave the last full measure of devotion — // that we here highly resolve / that these dead shall not have died in vain — // that this nation, under God, / shall have a new birth of freedom — // and that government of the people, / by the people, / for the people, // shall not perish from the earth.',
        zh: '相反，是我们这些活着的人，应当在这里献身于那些曾在此战斗的人们迄今如此崇高推进的未竟事业。相反，是我们应当在这里投身于摆在我们面前的伟大任务——从这些受人敬仰的逝者身上，汲取更加坚定的信念，投入到他们为之付出全部最后忠诚的事业中去——我们在此庄严立誓，决不让这些逝者白白牺牲——要使这个国家在上帝庇佑下获得自由的新生——并使这个民有、民治、民享的政府，永不从地球上消逝。',
        deliveryTip:
          '这是全篇唯一的长句高潮，借助四个 "that..." 从句稳步蓄力，在最后的 "of the people, by the people, for the people" 放慢每组节奏，有力托出 "shall not perish from the earth"。',
        detailedExplanation:
          '最后一句虽然长达 82 个词，但骨架非常清晰：It is for us to be dedicated to the great task — followed by 四个由破折号引出的同位语从句（that we take... / that we resolve... / that this nation shall have... / that government ... shall not perish）。"in vain"（白费地）和 "perish"（消亡）是极高频的书面与新闻词汇。',
        keyVocabulary: [
          {
            term: 'devotion',
            ipa: '/dɪˈvoʊʃn/（待核验）',
            pos: 'n.',
            meaningZh: '忠诚；献身；挚爱',
            usageNote: '动词形式为 devote（devote time to sth.）。',
          },
          {
            term: 'in vain',
            ipa: '/ɪn veɪn/（待核验）',
            pos: '介词短语',
            meaningZh: '徒劳地、白费地',
            usageNote: '常见句：All our effort was not in vain.（我们的努力没有白费）。',
          },
          {
            term: 'perish',
            ipa: '/ˈperɪʃ/（待核验）',
            pos: 'v.',
            meaningZh: '消逝；灭亡',
            usageNote: '书面语，对应口语中的 die out 或 disappear。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. It is for us to do sth.（轮到我们来做……/这是我们的责任）',
        originalQuote: 'It is for us the living, rather, to be dedicated here to the unfinished work.',
        structureFormula: 'It is for + 人 + to + 动词原形（强调“该由谁来承担行动”）',
        explanationZh:
          '当你想表达“轮到我们去完成某件事”“这取决于我来决定”时，用 It is for + sb. + to do sth. 既地道又有责任感。',
        everydayTransfers: [
          {
            en: 'It is for us to finish the plan we started last week.',
            zh: '现在该由我们来完成上周启动的计划了。',
          },
          {
            en: 'It is not for me to judge other people’s choices.',
            zh: '轮不到我去评判别人的选择。',
          },
        ],
      },
      {
        patternTitle: '2. 并列短介词短语打造极强节奏（of / by / for the people）',
        originalQuote: 'government of the people, by the people, for the people',
        structureFormula: '核心名词 + 介词 A + 对象, 介词 B + 对象, 介词 C + 对象',
        explanationZh:
          '英文中改变介词却保留同一个名词（the people），能用最少的词汇量精准区分“属于谁（of）”“由谁运作（by）”“为了谁（for）”。',
        everydayTransfers: [
          {
            en: 'This is a club of beginners, by beginners, and for beginners.',
            zh: '这是一个属于初学者、由初学者共建、也服务于初学者的俱乐部。',
          },
          {
            en: 'We want a plan made by the team and for the team.',
            zh: '我们想要一份由团队共创、服务于团队的方案。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'lincoln_gb_ex1',
        type: 'choice',
        promptZh: '演讲开头 “Four score and seven years ago” 指的是多少年前？',
        options: ['87 年前（1776 年《独立宣言》发表时）', '47 年前', '100 年前'],
        answer: '87 年前（1776 年《独立宣言》发表时）',
        explanationZh: '1 score = 20，four score and seven = 4×20 + 7 = 87。',
      },
      {
        id: 'lincoln_gb_ex2',
        type: 'grammar_fill',
        promptZh: '选择正确介词搭配：“所有的努力都没有白费。”',
        contextHint: 'All their hard work was not ______ vain.',
        options: ['in', 'on', 'for'],
        answer: 'in',
        explanationZh: '表示“徒劳、白费”固定搭配为 in vain。',
      },
      {
        id: 'lincoln_gb_ex3',
        type: 'sentence_transfer',
        promptZh: '仿照 “It is for us to...” 写出：“轮到我们来继续这项工作了。”',
        contextHint: 'It is for us to ______ this work.',
        answer: 'It is for us to continue this work.',
        acceptedAnswers: [
          'It is for us to continue this work',
          'It is for us to finish this work.',
          'continue',
        ],
        explanationZh: '使用 It is for us to + 动词原形 表达责任归属。',
      },
    ],
  },
  {
    id: 'speech_chief_joseph_1877',
    editionType: 'full_public_domain',
    copyrightNoticeZh:
      '公有领域完整原文（Public Domain）：依据 1877 年霍华德将军副官 C.E.S. Wood 现场笔录版本逐字全文收录，共 142 词，完整无删减。',
    fullTranscriptNoteZh: '1877 现场记录完整原文 · 4 段共 142 词 · 最适合零基础精读的经典全篇',
    speaker: 'Chief Joseph',
    speakerZh: '约瑟夫酋长',
    titleEn: 'I Will Fight No More Forever (Full Text)',
    titleZh: '1877《我将永不再战》（完整原文全篇）',
    yearAndPlace: '1877年10月5日 · 美国蒙大拿州熊掌山',
    difficulty: 'A2-B1 入门进阶',
    estimatedMinutes: 7,
    coreTheme: '厌战悲悯、对族人的牵挂与坦荡沉痛的尊严',
    contextBackground:
      '1877 年秋，内兹珀斯（Nez Perce）部落领袖约瑟夫酋长率领族人在严寒中跋涉上千英里后被美军围困于蒙大拿熊掌山。部落长老与多名酋长相继战死，妇女儿童在暴雪中饥寒交迫。为了拯救仅存的族人与失散的孩子，约瑟夫酋长放下武器并发表了这篇传世演讲。全篇极短却字字千钧，词汇几乎全部是基础高频词，非常适合初学英语的人从头到尾一字不落地通读、跟读。',
    rhetoricHighlights: [
      '极简短句的哀伤力量：连续用 "is dead" / "are all dead" 交代沉重现实，毫无华丽辞藻却直击心灵',
      '由“大局”落回“孩童”：关心失去毛毯、躲进山里的孩子是否还活着，展现人性温度',
      '传世尾句誓言：“From where the sun now stands I will fight no more forever.”（以太阳当下所在之处起誓）',
    ],
    passages: [
      {
        id: 'joseph_p1',
        sectionLabel: '第 1 节（原文 1/4）· 致霍华德将军的开场',
        en: 'Tell General Howard I know his heart. What he told me before, I have in my heart.',
        pauseAnnotatedEn:
          'Tell General Howard / I know his heart. // What he told me before, / I have in my heart.',
        zh: '告诉霍华德将军，我了解他的心意。他以前对我说过的话，我一直铭记在心。',
        deliveryTip:
          '语气平静克制，重读两次出现的 "heart"，体现对谈判对象的坦诚。',
        detailedExplanation:
          '非常口语且直观的两句话：第一句省略了宾语从句引导词 that（Tell General Howard [that] I know his heart）；第二句把宾语 "What he told me before" 提前到句首作强调，意思是“他之前跟我说的那些话，我都记在心里”。',
        keyVocabulary: [
          {
            term: 'General',
            ipa: '/ˈdʒenərəl/（待核验）',
            pos: 'n. / adj.',
            meaningZh: '将军；（作形容词）一般的、普遍的',
            usageNote: '作军衔头衔放在姓氏前时首字母大写（General Howard）。',
          },
          {
            term: 'have ... in one’s heart',
            ipa: '/hæv ɪn hɑːrt/（待核验）',
            pos: '习惯表达',
            meaningZh: '铭记在心、放在心上',
            usageNote: '日常口语也可说 keep it in mind / keep it in my heart。',
          },
        ],
      },
      {
        id: 'joseph_p2',
        sectionLabel: '第 2 节（原文 2/4）· 长老尽逝的沉痛现实',
        en: 'I am tired of fighting. Our chiefs are killed. Looking Glass is dead. Toohoolhoolzote is dead. The old men are all dead. It is the young men who say yes and no. He who led on the young men is dead.',
        pauseAnnotatedEn:
          'I am tired of fighting. // Our chiefs are killed. // Looking Glass is dead. // Toohoolhoolzote is dead. // The old men are all dead. // It is the young men / who say yes and no. // He who led on the young men / is dead.',
        zh: '我打仗打累了。我们的酋长们阵亡了。“镜面”死了，“图胡尔胡尔佐特”死了，老人们全都死了。如今是年轻人在做决定，而曾经带领年轻人的那位领袖也死了。',
        deliveryTip:
          '这连续七个短句要放慢语速，句与句之间留出呼吸停顿，让每一次 "is dead" 沉稳落地。',
        detailedExplanation:
          '零基础必学核心句型 "be tired of + V-ing"（对做某事感到厌倦/疲惫）。后面提到的 Looking Glass 与 Toohoolhoolzote 是另外两位在战役中牺牲的部落酋长；“say yes and no” 意为“拿主意、作决定”；最后一句中的 "He who..." 指约瑟夫酋长的弟弟 Ollokot。',
        keyVocabulary: [
          {
            term: 'be tired of',
            ipa: '/bi ˈtaɪərd əv/（待核验）',
            pos: '动词短语',
            meaningZh: '对……感到厌倦、厌烦',
            usageNote: '后接名词或动名词（V-ing），如 I am tired of waiting.（我等烦了）。',
          },
          {
            term: 'chief',
            ipa: '/tʃiːf/（待核验）',
            pos: 'n. / adj.',
            meaningZh: '首领、酋长；（形容词）主要的',
            usageNote: '复数形式直接加 s：chiefs。',
          },
          {
            term: 'lead on',
            ipa: '/liːd ɑːn/（待核验）',
            pos: '动词短语',
            meaningZh: '率领前行（led 为 lead 的过去式）',
            usageNote: 'lead 的过去式和过去分词都是 led，注意读作 /led/。',
          },
        ],
      },
      {
        id: 'joseph_p3',
        sectionLabel: '第 3 节（原文 3/4）· 暴雪与挨冻的孩子',
        en: 'It is cold and we have no blankets. The little children are freezing to death. My people, some of them, have run away to the hills and have no blankets, no food; no one knows where they are—perhaps freezing to death.',
        pauseAnnotatedEn:
          'It is cold / and we have no blankets. // The little children are freezing to death. // My people, / some of them, / have run away to the hills / and have no blankets, no food; // no one knows where they are — / perhaps freezing to death.',
        zh: '天气很冷，我们没有毛毯。小孩子们快冻死了。我的族人中，有些人逃到了山里，没有毯子，也没有食物；没有人知道他们在哪里——也许正冻死在外面。',
        deliveryTip:
          '在 "no blankets, no food" 处微重读两个 no，最后的 "perhaps freezing to death" 声音轻轻放低。',
        detailedExplanation:
          '全篇最触动人心的一段。"be freezing to death" 字面是“正在冻死”，在日常口语里也常用来夸张形容“冷死了”（如 It’s freezing outside!）。"My people, some of them, ..." 是口语感十足的同位插说，读起来仿佛亲耳听见一位老人焦急地诉说。',
        keyVocabulary: [
          {
            term: 'blanket',
            ipa: '/ˈblæŋkɪt/（待核验）',
            pos: 'n.',
            meaningZh: '毛毯、毯子',
            usageNote: '旅行住酒店/坐飞机常用：Could I have an extra blanket?（能再给我一条毯子吗？）',
          },
          {
            term: 'freeze to death',
            ipa: '/friːz tə deθ/（待核验）',
            pos: '动词短语',
            meaningZh: '冻死（freeze-froze-frozen）',
            usageNote: '现在进行时 are freezing 表示正处于危急之中。',
          },
          {
            term: 'run away',
            ipa: '/rʌn əˈweɪ/（待核验）',
            pos: '动词短语',
            meaningZh: '逃跑、逃离',
            usageNote: '过去分词依然是 run（have run away）。',
          },
        ],
      },
      {
        id: 'joseph_p4',
        sectionLabel: '第 4 节（原文 4/4）· 找寻孩子与永不再战的誓言',
        en: 'I want to have time to look for my children and see how many I can find. Maybe I shall find them among the dead. Hear me, my chiefs. I am tired; my heart is sick and sad. From where the sun now stands I will fight no more forever.',
        pauseAnnotatedEn:
          'I want to have time / to look for my children / and see how many I can find. // Maybe I shall find them / among the dead. // Hear me, my chiefs. // I am tired; / my heart is sick and sad. // From where the sun now stands / I will fight no more forever.',
        zh: '我只想有时间去寻找我的孩子们，看看还能找到多少。也许我只能在死者当中找到他们。听我说，我的酋长们。我累了；我的心又痛又悲伤。以太阳此刻所在之处起誓，我将永远不再战斗。',
        deliveryTip:
          '读到 "Hear me, my chiefs." 略作停顿召唤注意，最后一句 "From where the sun now stands / I will fight no more forever." 用庄严、毫不摇摆的平稳语调收尾。',
        detailedExplanation:
          '这里集齐了初学者日常极实用的词组：look for（寻找）、how many I can find（宾语从句使用陈述语序）、among the dead（在逝者之中；"the + 形容词" 表一类人）。结尾句 "From where the sun now stands..." 以太阳方位作时间见证，庄重而极具画面感。',
        keyVocabulary: [
          {
            term: 'look for',
            ipa: '/lʊk fɔːr/（待核验）',
            pos: '动词短语',
            meaningZh: '寻找',
            usageNote: '对比 look for（寻找的过程）与 find（找到的结果）。',
          },
          {
            term: 'sick and sad',
            ipa: '/sɪk ənd sæd/（待核验）',
            pos: '形容词搭配',
            meaningZh: '痛心而悲伤的',
            usageNote: 'sick 在此不仅指身体生病，更指内心感到痛苦难受。',
          },
          {
            term: 'no more',
            ipa: '/noʊ mɔːr/（待核验）',
            pos: '副词短语',
            meaningZh: '不再、再也不',
            usageNote: '与 forever 连用，强化“永远不再”的绝对决心。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. Be tired of + 名词 / V-ing（厌倦了做某事）',
        originalQuote: 'I am tired of fighting.',
        structureFormula: '主语 + be tired of + 名词 / V-ing',
        explanationZh:
          '注意区分：be tired 仅表示身体累了（I am tired.）；加上介词 of 后（be tired of...）则表示“对某事受够了、厌倦了”，后面跟动词时必须变成 -ing 形式。',
        everydayTransfers: [
          {
            en: 'I am tired of eating the same lunch every day.',
            zh: '我每天吃一样的午饭都吃腻了。',
          },
          {
            en: 'Are you tired of memorizing isolated words?',
            zh: '你是不是背孤立的单词背累了？',
          },
        ],
      },
      {
        patternTitle: '2. 宾语从句保持陈述语序（see how many I can find / know where they are）',
        originalQuote: 'see how many I can find. / no one knows where they are.',
        structureFormula: '动词 + 疑问词(where/how many) + 主语 + 谓语（不要倒装！）',
        explanationZh:
          '单独提问要说 "Where are they?"（把 are 提前）；但当它放进另一句话后面作宾语从句时，必须恢复“主语在前、动词在后”的正常顺序："no one knows where they are"。',
        everydayTransfers: [
          {
            en: 'Do you know where the nearest subway station is?',
            zh: '请问您知道最近的地铁站在哪儿吗？',
          },
          {
            en: 'Let me see how many English words I can remember today.',
            zh: '让我看看我今天能记住多少个英语单词。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'joseph_ex1',
        type: 'choice',
        promptZh: '“I am tired of fighting.” 与 “I am tired.” 在意思上有什么重要区别？',
        options: [
          'be tired of fighting 表示“厌倦了继续打仗”；be tired 多指身体困倦累了',
          '两者意思完全一样',
          'fighting 在这里只能表示“吵架”',
        ],
        answer: 'be tired of fighting 表示“厌倦了继续打仗”；be tired 多指身体困倦累了',
        explanationZh: '介词 of 引出令你感到厌倦的事物或动作（-ing）。',
      },
      {
        id: 'joseph_ex2',
        type: 'grammar_fill',
        promptZh: '检查宾语从句语序：“没有人知道他们现在在哪里。”',
        contextHint: 'No one knows ______.',
        options: ['where they are', 'where are they', 'where is they'],
        answer: 'where they are',
        explanationZh: '宾语从句必须使用陈述语序（主语 they + 动词 are）。',
      },
      {
        id: 'joseph_ex3',
        type: 'sentence_transfer',
        promptZh: '用 “be tired of + V-ing” 写出：“我厌倦了每天等待。”',
        contextHint: 'I am tired of ______ every day.',
        answer: 'I am tired of waiting every day.',
        acceptedAnswers: ['I am tired of waiting every day', 'waiting'],
        explanationZh: 'of 是介词，后面接 wait 的动名词形式 waiting。',
      },
    ],
  },
  {
    id: 'speech_sojourner_truth_1851',
    editionType: 'full_public_domain',
    copyrightNoticeZh:
      '公有领域完整原文（Public Domain）：依据 1851 年 6 月 21 日《The Anti-Slavery Bugle》记者 Marius Robinson 现场最接近原貌的完整笔录全文收录，共 5 段一字未删（注：后世常见的“Ain’t I a Woman?”为十二年后他人改写本）。',
    fullTranscriptNoteZh: '1851 Marius Robinson 现场完整笔录 · 5 段全篇无删减',
    speaker: 'Sojourner Truth',
    speakerZh: '索杰纳·特鲁思',
    titleEn: '1851 Akron Women’s Rights Speech (Full Record)',
    titleZh: '1851 阿克伦妇女权利大会演讲（最忠实完整原文）',
    yearAndPlace: '1851年5月 · 美国俄亥俄州阿克伦',
    difficulty: 'A2-B1 入门进阶',
    estimatedMinutes: 10,
    coreTheme: '以生活常识、幽默比喻和亲身劳动经历论证人人平等',
    contextBackground:
      '1851 年 5 月，曾身为黑人奴隶并重获自由的索杰纳·特鲁思在俄亥俄州阿克伦妇女权利大会上即兴发言。后世流传的“Ain’t I a Woman?”版本其实是十二年后另一位作家带南方口音润色的改写；历史学界公认现场出席的报社编辑 Marius Robinson 在几周后刊登的报道才最贴近她当天质朴有力的真实原话。下面为您完整呈现这篇 1851 年原始演讲全文。',
    rhetoricHighlights: [
      '常识类比法（Pint vs. Quart）：“如果女性的杯子只有半品脱，为什么不让人家装满她自己的半品脱呢？”幽默而犀利',
      '接地气日常反问：用犁地、割草、吃饭量、干重活直接回应“女性体弱”的偏见',
      '短句对话感：句子如唠家常般直白自然，极具现场感染力',
    ],
    passages: [
      {
        id: 'truth_p1',
        sectionLabel: '第 1 段（原文 1/5）· 力量与劳动的证明',
        en: "May I say a few words? I want to say a few words about this matter. I am a woman's rights. I have as much muscle as any man, and can do as much work as any man. I have plowed and reaped and husked and chopped and mowed, and can any man do more than that? I have heard much about the sexes being equal; I can carry as much as any man, and can eat as much too, if I can get it. I am as strong as any man that is now.",
        pauseAnnotatedEn:
          "May I say a few words? // I want to say a few words about this matter. // I am a woman's rights. // I have as much muscle as any man, / and can do as much work as any man. // I have plowed / and reaped / and husked / and chopped / and mowed, / and can any man do more than that? // I have heard much about the sexes being equal; // I can carry as much as any man, / and can eat as much too, / if I can get it. // I am as strong as any man that is now.",
        zh: '我可以讲几句话吗？我想就这件事说几句话。我就是“妇女权利”的化身。我的力气不比任何男人小，干活也不比任何男人少。我犁过地、收割过庄稼、剥过玉米皮、劈过柴、除过草，还有哪个男人能比这干得更多吗？我听过许多关于男女平等的讨论；我能扛一样重的东西，只要能吃饱，我也能吃一样多。我现在就和任何男人一样强壮。',
        deliveryTip:
          '朗读连续五个农活动词 "plowed and reaped and husked and chopped and mowed" 时，节奏明快有力，一个动作一个重音；最后一句 "can eat as much too" 带出爽朗的幽默感。',
        detailedExplanation:
          '留意开篇 "I am a woman\'s rights." 这是当年演讲者质朴口语中的强调方式，意为“我亲身就是妇女权利的见证与支持者”。此外，本段连续三次使用超级实用的原级比较句型 "as + 形容词/名词短语 + as..."（和……一样多/一样强），非常适合初学者模仿！',
        keyVocabulary: [
          {
            term: 'a few words',
            ipa: '/ə fjuː wɜːrdz/（待核验）',
            pos: '日常开场白',
            meaningZh: '几句话（简单讲两句）',
            usageNote: '上台发言或插话时极礼貌：May I say a few words?',
          },
          {
            term: 'as much ... as',
            ipa: '/æz mʌtʃ æz/（待核验）',
            pos: '比较结构',
            meaningZh: '和……一样多的（接不可数名词 muscle / work）',
            usageNote: '记住不可数名词用 as much as，可数复数用 as many as。',
          },
          {
            term: 'equal',
            ipa: '/ˈiːkwəl/（待核验）',
            pos: 'adj.',
            meaningZh: '平等的、同等的',
            usageNote: 'the sexes being equal = 两性平等。',
          },
        ],
      },
      {
        id: 'truth_p2',
        sectionLabel: '第 2 段（原文 2/5）· 品脱杯与夸脱杯的比喻',
        en: "As for intellect, all I can say is, if women have a pint and man a quart — why can't she have her little pint full? You need not be afraid to give us our rights for fear we will take too much, for we can't take more than our pint'll hold.",
        pauseAnnotatedEn:
          "As for intellect, / all I can say is, / if women have a pint / and man a quart — // why can't she have her little pint full? // You need not be afraid / to give us our rights / for fear we will take too much, // for we can't take more / than our pint'll hold.",
        zh: '至于才智，我只想说，就算女性的杯子只有一品脱、男性的杯子有一夸脱——那为什么不让她把自己的那小小一品脱装满呢？你们不必因为怕我们索取太多而不敢给我们权利，因为我们不可能装下超过我们这小杯子容量的东西。',
        deliveryTip:
          '读到 "why can’t she have her little pint full?" 时用轻松又反诘的提问语调，把对方的担心用幽默巧妙化解。',
        detailedExplanation:
          '1 夸脱（quart）等于 2 品脱（pint）。特鲁思并没有先争辩男女天生智力是否相同，而是顺着偏见反问：“退一步讲，哪怕我的容器小，我也有权把自己的那份装满吧？”这里还出现了缩约形式 "pint\'ll"（pint will），是真实口语把名词和 will 连读缩写的活教材！',
        keyVocabulary: [
          {
            term: 'as for',
            ipa: '/æz fɔːr/（待核验）',
            pos: '介词短语',
            meaningZh: '至于……；说到……',
            usageNote: '口语切换话题非常好用：As for me, I prefer tea.（至于我，我更喜欢喝茶）。',
          },
          {
            term: 'for fear (that)',
            ipa: '/fər fɪr/（待核验）',
            pos: '连词短语',
            meaningZh: '唯恐、生怕……',
            usageNote: '解释某人为什么不敢做某事的原因。',
          },
          {
            term: 'hold',
            ipa: '/hoʊld/（待核验）',
            pos: 'v.',
            meaningZh: '容纳、装得下（也可指握住、举办）',
            usageNote: '例：How many people can this room hold?（这房间能坐多少人？）',
          },
        ],
      },
      {
        id: 'truth_p3',
        sectionLabel: '第 3 段（原文 3/5）· 给予彼此的权利与轻松',
        en: "The poor men seem to be all in confusion, and don't know what to do. Why children, if you have woman's rights, give it to her and you will feel better. You will have your own rights, and they won't be so much trouble.",
        pauseAnnotatedEn:
          "The poor men seem to be all in confusion, / and don't know what to do. // Why children, / if you have woman's rights, / give it to her / and you will feel better. // You will have your own rights, / and they won't be so much trouble.",
        zh: '可怜的男人们看起来都糊涂了，不知道该怎么办。哎呀孩子们，要是你们手里握着原本属于女性的权利，就还给她吧，这样你们自己心里也会好受些。你们依然拥有自己的那份权利，而且她们也就不会再添那么多麻烦啦。',
        deliveryTip:
          '这里的 "Why children" 是长辈对台下观众带点调侃慈爱的口语叹词（“哎呀孩子们”），语气温暖放松。',
        detailedExplanation:
          '"in confusion" 意为“处于混乱、茫然不知所措之中”；"don\'t know what to do" 是超级高频的“疑问词 + to do”结构（不知道该做什么）。"give it to her and you will feel better" 是非常地道的“祈使句 + and + 将来时结果句”表达。',
        keyVocabulary: [
          {
            term: 'in confusion',
            ipa: '/ɪn kənˈfjuːʒn/（待核验）',
            pos: '介词短语',
            meaningZh: '困惑、混乱中',
            usageNote: '形容词为 confused（感到困惑的）。',
          },
          {
            term: 'what to do',
            ipa: '/wʌt tə duː/（待核验）',
            pos: '疑问词 + 不定式',
            meaningZh: '该做什么',
            usageNote: '同理可用 where to go（去哪儿）、how to say it（怎么说）。',
          },
        ],
      },
      {
        id: 'truth_p4',
        sectionLabel: '第 4 段（原文 4/5）· 倾听与反驳',
        en: "I can't read, but I can hear. I have heard the bible and have learned that Eve caused man to sin. Well if woman upset the world, do give her a chance to set it right side up again.",
        pauseAnnotatedEn:
          "I can't read, / but I can hear. // I have heard the bible / and have learned that Eve caused man to sin. // Well if woman upset the world, / do give her a chance / to set it right side up again.",
        zh: '我虽然不识字，但我耳朵听得见。我听人读过《圣经》，听说夏娃让人类犯了罪。好吧，既然是女人把世界弄翻了，那务必给她一个机会，再把世界扶正回来吧。',
        deliveryTip:
          '重点注意 "do give her a chance" 里的助动词 "do"——这是祈使句前的强调重读，读作“务必、真的请给她一次机会”！',
        detailedExplanation:
          '索杰纳·特鲁思一生没有机会学认字，却凭超常听力和机智辩才征服全场。"upset" 本义有“弄翻、倾覆”，她巧借字面意思与后面的 "set it right side up again"（把它正面朝上重新扶正）形成绝妙双关！另外 "do + 动词原形" 是英语里超地道的加强恳求语气用法（如 Do come in! 一定要进来坐坐！）。',
        keyVocabulary: [
          {
            term: 'upset',
            ipa: '/ʌpˈset/（待核验）',
            pos: 'v. / adj.',
            meaningZh: '1) 打翻、扰乱；2) 心烦沮丧的',
            usageNote: '日常常见 I feel a bit upset.（我心里有点难过）。',
          },
          {
            term: 'right side up',
            ipa: '/raɪt saɪd ʌp/（待核验）',
            pos: '固定短语',
            meaningZh: '正面朝上、扶正状态',
            usageNote: '反义短语是 upside down（倒过来、上下颠倒）。',
          },
        ],
      },
      {
        id: 'truth_p5',
        sectionLabel: '第 5 段（原文 5/5）· 时代转折与幽默收尾',
        en: "The Lady has spoken about Jesus, how he never spurned woman from him, and she was right. When Lazarus died, Mary and Martha came to him with faith and love and besought him to raise their brother. And Jesus wept — and Lazarus came forth. And how came Jesus into the world? Through God who created him and woman who bore him. Man, where is your part? But the women are coming up blessed be God and a few of the men are coming up with them. But man is in a tight place, the poor slave is on him, woman is coming on him, and he is surely between—a hawk and a buzzard.",
        pauseAnnotatedEn:
          'The Lady has spoken about Jesus, / how he never spurned woman from him, / and she was right. // When Lazarus died, / Mary and Martha came to him with faith and love / and besought him to raise their brother. // And Jesus wept — / and Lazarus came forth. // And how came Jesus into the world? / Through God who created him / and woman who bore him. // Man, where is your part? // But the women are coming up / blessed be God / and a few of the men are coming up with them. // But man is in a tight place, / the poor slave is on him, / woman is coming on him, / and he is surely between — / a hawk and a buzzard.',
        zh: '刚才那位女士提到了耶稣，说他从未把女性拒之门外，她说得对。拉撒路去世时，马利亚和马大怀着信念与爱来到他面前，恳求他复活她们的兄弟。于是耶稣哭了——拉撒路走了出来。而耶稣又是如何来到世上的呢？通过创造他的上帝，以及生下他的女性。男人啊，这里面哪有你的份？如今女性正在站起来，感谢上帝，也有少数男性正与她们同行。至于顽固的人可就处境窘迫了——可怜的奴隶在追问他，女性也在向他走来，他真是进退两难，夹在苍鹰和秃鹫之间。',
        deliveryTip:
          '反问句 "Man, where is your part?" 语气俏皮有力；最后 "between — a hawk and a buzzard" 略微停顿引出这个民间俗语，逗乐又发人深省。',
        detailedExplanation:
          '段尾用了当年美国民间生动俗语 "between a hawk and a buzzard"（字面“在老鹰和秃鹫之间”），意思就是现代英语常说的 "between a rock and a hard place"（左右为难、处于夹击之中）。"in a tight place" 也是超地道的口语词组，意思是“处境棘手、进退两难”。',
        keyVocabulary: [
          {
            term: 'in a tight place / spot',
            ipa: '/ɪn ə taɪt pleɪs/（待核验）',
            pos: '口语习语',
            meaningZh: '处于困境、处境窘迫',
            usageNote: '现代日常依然常用 I’m in a tight spot.（我现在挺为难的）。',
          },
          {
            term: 'come up',
            ipa: '/kʌm ʌp/（待核验）',
            pos: '动词短语',
            meaningZh: '站出来、崛起、走上前（也可指计划/问题突然出现）',
            usageNote: '口语：Something urgent came up.（突然出了件急事）。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. As + 形容词/副词/much+名词 + as（和……一样）',
        originalQuote: 'I have as much muscle as any man, and can do as much work as any man.',
        structureFormula: 'as + adj./adv. + as + 比较对象（或 as much + 不可数名词 + as）',
        explanationZh:
          '这是表达“同等程度”的基础必备句型。在否定句里既可用 not as... as，也可用 not so... as。',
        everydayTransfers: [
          {
            en: 'Please speak as clearly as you can.',
            zh: '请尽可能清晰地说话。',
          },
          {
            en: 'She reads as fast as a native speaker.',
            zh: '她读得和母语者一样快。',
          },
        ],
      },
      {
        patternTitle: '2. 祈使句前的强调助动词 Do（务必、一定……）',
        originalQuote: 'Do give her a chance to set it right side up again.',
        structureFormula: 'Do + 动词原形（在祈使句中加重诚恳或坚持语气）',
        explanationZh:
          '平时祈使句直接动词原形开头（Give her a chance.），在前面加上一个重读的 Do，就会瞬间变得更真诚、更有恳请或强调力度。',
        everydayTransfers: [
          {
            en: 'Do let me know if you change your plan.',
            zh: '如果你改了计划，一定要告诉我一声。',
          },
          {
            en: 'Do sit down and have a cup of tea!',
            zh: '快请坐，喝杯茶吧！',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'truth_ex1',
        type: 'choice',
        promptZh: '特鲁思用 “if women have a pint and man a quart” 主要是为了反驳什么？',
        options: [
          '反对用“能力大小”作为借口，剥夺女性原本就该拥有且能承载的权利',
          '讨论厨房里用哪种量杯做饭更好',
          '认为女性不需要受教育',
        ],
        answer: '反对用“能力大小”作为借口，剥夺女性原本就该拥有且能承载的权利',
        explanationZh: '哪怕按对方假设女性杯子较小（pint），也完全有权把自己的小杯子装满，不该害怕给出平等权利。',
      },
      {
        id: 'truth_ex2',
        type: 'grammar_fill',
        promptZh: '选择正确结构表达“我的工作量不比他少”：',
        contextHint: 'I can do ______ work as him.',
        options: ['as much', 'as many', 'so many'],
        answer: 'as much',
        explanationZh: 'work 作“工作”讲时为不可数名词，因此用 as much work as。',
      },
      {
        id: 'truth_ex3',
        type: 'sentence_transfer',
        promptZh: '用祈使句强调 “Do + 动词原形” 写出：“一定要告诉我！”',
        contextHint: '______ tell me!',
        answer: 'Do tell me!',
        acceptedAnswers: ['Do tell me', 'Do let me know!', 'Do let me know'],
        explanationZh: 'Do + 动词原形构成强调祈使句，表示“务必、一定”。',
      },
    ],
  },
  {
    id: 'speech_elizabeth_tilbury_1588',
    editionType: 'full_public_domain',
    copyrightNoticeZh:
      '公有领域完整原文（Public Domain）：伊丽莎白一世 1588 年提尔伯里校阅演说经典完整文本（255 词，一字未删，采用标准现代通行拼写校本）。',
    fullTranscriptNoteZh: '1588 提尔伯里完整原文 · 4 段全篇无删减',
    speaker: 'Queen Elizabeth I',
    speakerZh: '伊丽莎白一世女王',
    titleEn: 'Speech to the Troops at Tilbury (Full Text)',
    titleZh: '1588 提尔伯里誓师演说（完整原文全篇）',
    yearAndPlace: '1588年8月9日 · 英国埃塞克斯郡提尔伯里军营',
    difficulty: 'B1 经典精读',
    estimatedMinutes: 10,
    coreTheme: '临危不惧的信任、刚柔并济的勇气以及与众人并肩的领导力',
    contextBackground:
      '1588 年夏，西班牙“无敌舰队”（Spanish Armada）大军压境，英国面临入侵危机。伊丽莎白一世女王不顾大臣关于“刺杀与兵变”的警告，独自骑白马亲临提尔伯里军营鼓舞守军。这篇演讲短小精悍、全篇一气呵成，其中 “I know I have the body but of a weak and feeble woman; but I have the heart and stomach of a king” 已成为英语文学史上最著名的排比金句之一。',
    rhetoricHighlights: [
      '反差对照金句：用 "body of a weak and feeble woman" 对比 "heart and stomach of a king"（以柔克刚、力挽狂澜）',
      '反身代词强调：连续两次使用 "I myself will..."（我亲自将……），表明绝不躲在后方',
      '首尾情感锚点：全篇从 "my loving people" 起，到 "of my God, of my kingdom, and of my people" 落，紧扣信任二字',
    ],
    passages: [
      {
        id: 'eliz_p1',
        sectionLabel: '第 1 段（原文 1/4）· 拒绝猜疑，信任子民',
        en: 'My loving people, We have been persuaded by some that are careful of our safety, to take heed how we commit ourselves to armed multitudes, for fear of treachery; but I assure you I do not desire to live to distrust my faithful and loving people.',
        pauseAnnotatedEn:
          'My loving people, // We have been persuaded by some / that are careful of our safety, / to take heed how we commit ourselves to armed multitudes, / for fear of treachery; // but I assure you / I do not desire to live / to distrust my faithful and loving people.',
        zh: '我亲爱的子民们：一直有人出于对寡人安危的顾虑而劝说我，要当心将自己托付给手持武器的人群，唯恐遭遇背叛；但我向你们保证，如果活着却要猜忌我忠实而亲爱的子民，我宁愿不这样活下去。',
        deliveryTip:
          '前半句语气平稳带出他人劝阻，转折词 "but I assure you" 之后语气立刻变得温暖而笃定。',
        detailedExplanation:
          '16 世纪英国君主自称常在 "We"（王室复数，royal we）与 "I"（真情流露时的个人第一人称）之间切换——当她说出 "but I assure you" 时特意改用单数 I，瞬间拉近与士兵的心灵距离！常用词组 "I assure you"（我向你保证）在现代职场与日常中依然极其高频。',
        keyVocabulary: [
          {
            term: 'persuade',
            ipa: '/pərˈsweɪd/（待核验）',
            pos: 'v.',
            meaningZh: '说服、劝说',
            usageNote: '常见搭配 persuade sb. to do sth.（说服某人做某事）。',
          },
          {
            term: 'take heed',
            ipa: '/teɪk hiːd/（待核验）',
            pos: '书面短语',
            meaningZh: '留心、警惕注意',
            usageNote: '现代日常多用 pay attention 或 be careful。',
          },
          {
            term: 'assure',
            ipa: '/əˈʃʊr/（待核验）',
            pos: 'v.',
            meaningZh: '向……保证；使确信',
            usageNote: '高频口语：I assure you, it is safe.（我向你保证，这很安全）。',
          },
        ],
      },
      {
        id: 'eliz_p2',
        sectionLabel: '第 2 段（原文 2/4）· 愿与大家同生共死',
        en: 'Let tyrants fear, I have always so behaved myself that, under God, I have placed my chiefest strength and safeguard in the loyal hearts and good-will of my subjects; and therefore I am come amongst you, as you see, at this time, not for my recreation and disport, but being resolved, in the midst and heat of the battle, to live and die amongst you all; to lay down for my God, and for my kingdom, and my people, my honour and my blood, even in the dust.',
        pauseAnnotatedEn:
          'Let tyrants fear, / I have always so behaved myself that, / under God, / I have placed my chiefest strength and safeguard / in the loyal hearts and good-will of my subjects; // and therefore I am come amongst you, / as you see, / at this time, / not for my recreation and disport, // but being resolved, / in the midst and heat of the battle, / to live and die amongst you all; // to lay down for my God, / and for my kingdom, / and my people, / my honour and my blood, / even in the dust.',
        zh: '让暴君去害怕吧！我向来严于律己，在上帝之下，始终将我最大的力量与保障寄托在臣民忠诚的心与善意之中；因此正如你们所见，我此刻来到你们中间，绝非为了消遣娱乐，而是下定决心，要在战火正酣之际与诸位同生共死；为了我的上帝、我的王国和我的子民，纵使把我的荣誉与热血洒入尘埃也在所不惜。',
        deliveryTip:
          '开篇 "Let tyrants fear" 只有三个词，掷地有声；后面的 "not for... but..." 读出清晰对比。',
        detailedExplanation:
          '注意早期现代英语的语法习惯："I am come" 等同于现代英语的 "I have come"（早期移动类动词可用 be 作完成时助动词）；"chiefest" 是当时允许的最高级写法，现代英语写作 "chief" 或 "main"。"resolved to do sth."（下定决心做某事）至今仍是地道高阶表达。',
        keyVocabulary: [
          {
            term: 'good-will',
            ipa: '/ɡʊd ˈwɪl/（待核验）',
            pos: 'n.',
            meaningZh: '善意、友好支持',
            usageNote: '现代常拼作 goodwill，例如 goodwill ambassador（亲善大使）。',
          },
          {
            term: 'resolved',
            ipa: '/rɪˈzɑːlvd/（待核验）',
            pos: 'adj.',
            meaningZh: '下定决心的、坚决的',
            usageNote: '搭配 be resolved to + V（决心要做某事）。',
          },
          {
            term: 'in the midst of',
            ipa: '/ɪn ðə mɪdst əv/（待核验）',
            pos: '介词短语',
            meaningZh: '在……的中心/正当中',
            usageNote: '现代常见 in the middle of 或 in the midst of busy work。',
          },
        ],
      },
      {
        id: 'eliz_p3',
        sectionLabel: '第 3 段（原文 3/4）· 女王与国王之心',
        en: 'I know I have the body but of a weak and feeble woman; but I have the heart and stomach of a king, and of a king of England too, and think foul scorn that Parma or Spain, or any prince of Europe, should dare to invade the borders of my realm; to which rather than any dishonour shall grow by me, I myself will take up arms, I myself will be your general, judge, and rewarder of every one of your virtues in the field.',
        pauseAnnotatedEn:
          'I know I have the body / but of a weak and feeble woman; // but I have the heart and stomach of a king, / and of a king of England too, // and think foul scorn / that Parma or Spain, or any prince of Europe, / should dare to invade the borders of my realm; // to which rather than any dishonour shall grow by me, / I myself will take up arms, // I myself will be your general, judge, and rewarder / of every one of your virtues in the field.',
        zh: '我知道我拥有的只是一副柔弱女子的躯体；但我却拥有一位国王的心胸与胆魄，而且是一位英格兰国王的心胸与胆魄！我绝不容忍帕尔马、西班牙或欧洲任何君主胆敢侵犯我国疆界；若要因此在我身上蒙受任何屈辱，我宁愿亲自拿起武器，亲自担任你们战场上每一位英勇之士的统帅、裁判与封赏者。',
        deliveryTip:
          '在 "but of a weak and feeble woman" 处声线略轻柔，到了 "but I have the HEART and STOMACH of a KING" 骤然转强，两次 "I myself" 干脆利落！',
        detailedExplanation:
          '这是全篇最著名的段落。"but of..." 在这里相当于 "only of..."（只不过是……）。在文艺复兴时期的英语里，"stomach" 不仅指胃，更象征“胆量、气魄、傲骨”（现代成语 have no stomach for sth. = 对某事没有胆量/兴致，正是从这里沿用下来的！）。',
        keyVocabulary: [
          {
            term: 'heart and stomach',
            ipa: '/hɑːrt ənd ˈstʌmək/（待核验）',
            pos: '固定隐喻',
            meaningZh: '心胸与胆识/气魄',
            usageNote: '现代衍生用法：have the stomach for（有胆量面对……）。',
          },
          {
            term: 'take up arms',
            ipa: '/teɪk ʌp ɑːrmz/（待核验）',
            pos: '动词短语',
            meaningZh: '拿起武器（参战/奋起反抗）',
            usageNote: 'arm 作复数 arms 时常指“武器、兵戎”。',
          },
        ],
      },
      {
        id: 'eliz_p4',
        sectionLabel: '第 4 段（原文 4/4）· 赏罚承诺与胜利信心',
        en: 'I know already, for your forwardness you have deserved rewards and crowns; and We do assure you in the word of a prince, they shall be duly paid you. In the mean time, my lieutenant general shall be in my stead, than whom never prince commanded a more noble or worthy subject; not doubting but by your obedience to my general, by your concord in the camp, and your valour in the field, we shall shortly have a famous victory over those enemies of my God, of my kingdom, and of my people.',
        pauseAnnotatedEn:
          'I know already, / for your forwardness / you have deserved rewards and crowns; // and We do assure you / in the word of a prince, / they shall be duly paid you. // In the mean time, / my lieutenant general shall be in my stead, / than whom never prince commanded a more noble or worthy subject; // not doubting but by your obedience to my general, / by your concord in the camp, / and your valour in the field, // we shall shortly have a famous victory / over those enemies of my God, / of my kingdom, / and of my people.',
        zh: '我已深知，凭着你们的无畏踊跃，你们理应获得奖赏与荣冠；寡人以君王之名向你们起誓，这些奖赏必将如数兑现。在此期间，我的副将将代我统军，任何君主也未曾指挥过比他更崇高、更值得信赖的臣属；我毫不怀疑，凭借你们对统帅的服从、营中的团结同心以及战场上的英勇无畏，我们很快就会战胜那些与我的上帝、我的王国和我的子民为敌的入侵者，赢得一场赫赫大捷！',
        deliveryTip:
          '结尾三重 "by your obedience..., by your concord..., and your valour..." 与最后的 "of my God, of my kingdom, and of my people" 形成雄浑的呼应终曲。',
        detailedExplanation:
          '当时士兵军饷常常拖欠，女王没有只讲空洞口号，而是立刻加上一句 "they shall be duly paid you"（一定会如期发给大家），非常务实！"in the mean time"（现代多连写为 meantime）意为“在此期间”；"in my stead" 意为“代替我（现代常用 instead of me）”；"victory over..." 注意胜利的介词固定用 over（战胜某人）。',
        keyVocabulary: [
          {
            term: 'deserve',
            ipa: '/dɪˈzɜːrv/（待核验）',
            pos: 'v.',
            meaningZh: '值得、理应得到',
            usageNote: '日常高频夸赞：You deserve it!（这是你应得的 / 当之无愧！）。',
          },
          {
            term: 'victory over',
            ipa: '/ˈvɪktəri ˈoʊvər/（待核验）',
            pos: '名词 + 介词',
            meaningZh: '战胜……的胜利',
            usageNote: '表达“赢得对某对手的胜利”，介词固定使用 over。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. 反身代词紧跟主语作强调（I myself / We ourselves）',
        originalQuote: 'I myself will take up arms, I myself will be your general.',
        structureFormula: '主语 + 反身代词 (myself / yourself / themselves) + 谓语',
        explanationZh:
          '在主语后面直接加上反身代词，不代表“对我自己做什么”，而是表示“由我本人亲自……”，在工作担责或表态时非常有力量。',
        everydayTransfers: [
          {
            en: 'I myself checked all the numbers before the meeting.',
            zh: '开会前我亲自核对了所有数字。',
          },
          {
            en: 'The manager herself replied to my email.',
            zh: '经理本人亲自回复了我的邮件。',
          },
        ],
      },
      {
        patternTitle: '2. Not ..., but ...（不是为了……，而是为了……）',
        originalQuote: 'not for my recreation and disport, but being resolved ... to live and die amongst you all',
        structureFormula: 'not + 成分 A, but + 成分 B',
        explanationZh:
          '用 "not... but..." 先排除别人可能有的误解，再亮出真实动机，是最清楚有力的立场澄清法。',
        everydayTransfers: [
          {
            en: 'I learn English not just for exams, but to talk with people around the world.',
            zh: '我学英语不只是为了考试，而是为了能和世界各地的人交流。',
          },
          {
            en: 'She came here not to complain, but to solve the problem.',
            zh: '她来这里不是为了抱怨，而是为了解决问题。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'eliz_ex1',
        type: 'choice',
        promptZh: '“I have the heart and stomach of a king” 中的 stomach 在这段历史演说里指什么？',
        options: ['胆量、气魄与坚毅意志', '国王的胃口和饮食习惯', '宫廷厨师团队'],
        answer: '胆量、气魄与坚毅意志',
        explanationZh: '在古典英语中 stomach 喻指面对危险的胆识与气概，现代习语 have the stomach for sth. 也源自此义。',
      },
      {
        id: 'eliz_ex2',
        type: 'grammar_fill',
        promptZh: '用反身代词强调“我亲自写了这封信”：',
        contextHint: 'I ______ wrote this letter.',
        options: ['myself', 'me', 'mine'],
        answer: 'myself',
        explanationZh: '主语 I 后紧跟 myself 表示强调“我本人亲自”。',
      },
      {
        id: 'eliz_ex3',
        type: 'sentence_transfer',
        promptZh: '用常用高频句 “You deserve...” 写出：“你配得上一次愉快的休息。”',
        contextHint: 'You ______ a good rest.',
        answer: 'You deserve a good rest.',
        acceptedAnswers: ['You deserve a good rest', 'deserve'],
        explanationZh: 'deserve 直接作及物动词接名词宾语（You deserve a good rest.）。',
      },
    ],
  },
  {
    id: 'speech_washington_resignation_1783',
    editionType: 'full_public_domain',
    copyrightNoticeZh:
      '公有领域完整原文（Public Domain）：依据美国国会图书馆（Library of Congress）所藏 1783 年 12 月 23 日乔治·华盛顿亲笔手稿逐字全文收录，共 326 词，一字未删。',
    fullTranscriptNoteZh: '1783 国会图书馆手稿全文 · 5 段全篇无删减',
    speaker: 'George Washington',
    speakerZh: '乔治·华盛顿',
    titleEn: 'Resignation Address to Congress (Full Text)',
    titleZh: '1783《辞去大陆军总司令职务演说》（完整原文全篇）',
    yearAndPlace: '1783年12月23日 · 美国马里兰州安纳波利斯',
    difficulty: 'B1 经典精读',
    estimatedMinutes: 12,
    coreTheme: '功成身退的谦逊、感恩同袍以及向民选文官交还军权的政治风范',
    contextBackground:
      '美国独立战争胜利后，拥有极高威望与军权的乔治·华盛顿在 1783 年 12 月 23 日亲自走进大陆会议大厅，当众交还总司令委任状并辞归田园。这一举动震惊了当时的欧洲王室，也被后世公认为民主宪政史上的基石时刻。演讲共六自然段，下面拆分为 5 个段落单元为您逐字完整呈献全文。',
    rhetoricHighlights: [
      '极度克制的谦逊平衡：将自己的犹豫不安（diffidence）与对事业正义的信心（confidence）放在同一句对比',
      '念念不忘身边助手：专门腾出一段向随行军官致谢并请国会予以关照，显露统帅温度',
      '以“剧场谢幕”比喻卸任：retire from the great theatre of Action（退出行动的大舞台）',
    ],
    passages: [
      {
        id: 'wash_p1',
        sectionLabel: '第 1 段（原文 1/5）· 交还重托，请求退休',
        en: 'Mr. President: The great events on which my resignation depended having at length taken place; I have now the honor of offering my sincere Congratulations to Congress and of presenting myself before them to surrender into their hands the trust committed to me, and to claim the indulgence of retiring from the Service of my Country.',
        pauseAnnotatedEn:
          'Mr. President: // The great events on which my resignation depended / having at length taken place; // I have now the honor of offering my sincere Congratulations to Congress / and of presenting myself before them / to surrender into their hands the trust committed to me, // and to claim the indulgence / of retiring from the Service of my Country.',
        zh: '议长先生：我之所以一直留任所等待的重大事件（独立和约的签署）终于圆满完成；我现在荣幸地向国会致以最诚挚的祝贺，并站在诸位面前，将当初托付给我的重任交还到国会手中，同时恳请准许我从报效国家的军旅职务中荣退。',
        deliveryTip:
          '开篇结构严谨庄重，把 "offering my sincere Congratulations" 和 "presenting myself before them" 两个并列结构读出清晰断句。',
        detailedExplanation:
          '注意 18 世纪英文书写习惯会给重要名词首字母大写（如 Congratulations, Service, Country）。本段包含非常实用的句式 "have the honor of + V-ing"（荣幸地做……），以及日常高频词组 "take place"（发生、举行）与 "at length"（终于、最终）。',
        keyVocabulary: [
          {
            term: 'take place',
            ipa: '/teɪk pleɪs/（待核验）',
            pos: '动词短语',
            meaningZh: '发生、举行',
            usageNote: '注意 take place 无被动语态，例：The meeting will take place tomorrow.',
          },
          {
            term: 'depend on',
            ipa: '/dɪˈpend ɑːn/（待核验）',
            pos: '动词短语',
            meaningZh: '取决于、依赖',
            usageNote: '句中 on which my resignation depended 是介词提前的定语从句。',
          },
          {
            term: 'retire from',
            ipa: '/rɪˈtaɪər frəm/（待核验）',
            pos: '动词短语',
            meaningZh: '从（某职位/行业）退休、退出',
            usageNote: '例：She retired from teaching last year.（她去年从教职退休了）。',
          },
        ],
      },
      {
        id: 'wash_p2',
        sectionLabel: '第 2 段（原文 2/5）· 以信心战胜对自身能力的忐忑',
        en: 'Happy in the confirmation of our Independence and Sovereignty, and pleased with the opportunity afforded the United States of becoming a respectable Nation, I resign with satisfaction the Appointment I accepted with diffidence. A diffidence in my abilities to accomplish so arduous a task, which however was superseded by a confidence in the rectitude of our Cause, the support of the Supreme Power of the Union, and the patronage of Heaven.',
        pauseAnnotatedEn:
          'Happy in the confirmation of our Independence and Sovereignty, / and pleased with the opportunity afforded the United States / of becoming a respectable Nation, // I resign with satisfaction / the Appointment I accepted with diffidence. // A diffidence in my abilities / to accomplish so arduous a task, // which however was superseded / by a confidence in the rectitude of our Cause, / the support of the Supreme Power of the Union, / and the patronage of Heaven.',
        zh: '欣逢我们的独立与主权得以确认，并欣慰于合众国获得了成为一个受人尊敬之国家的机遇，我满怀欣慰地辞去当初曾忐忑不安才接下的任命。那份忐忑是对自己能否胜任如此艰巨重任的不安；然而它最终被对我们事业正当性的信心、合众国最高权力的支持以及上天的眷顾所取代。',
        deliveryTip:
          '注意对称亮点句："resign with satisfaction"（欣慰卸任）与 "accepted with diffidence"（忐忑受命）——把这两个词读成清晰的感情对比。',
        detailedExplanation:
          '华盛顿用了极为漂亮的对仗："I resign with satisfaction the Appointment I accepted with diffidence." 卸任时满怀欣慰，当年接任时却充满自谦的不安（diffidence）。此外，"so + 形容词 + a/an + 单数可数名词"（so arduous a task，如此艰巨的一项任务）是书面英语很常用的语序。',
        keyVocabulary: [
          {
            term: 'with satisfaction',
            ipa: '/wɪð ˌsætɪsˈfækʃn/（待核验）',
            pos: '介词短语',
            meaningZh: '满意地、欣慰地',
            usageNote: '形容词是 satisfied（感到满意的）。',
          },
          {
            term: 'accomplish',
            ipa: '/əˈkɑːmplɪʃ/（待核验）',
            pos: 'v.',
            meaningZh: '完成、实现（艰巨任务或目标）',
            usageNote: '比 finish 更正式，常搭配 accomplish a task / goal。',
          },
        ],
      },
      {
        id: 'wash_p3',
        sectionLabel: '第 3 段（原文 3/5）· 感谢国人相助',
        en: 'The Successful termination of the War has verified the most sanguine expectations, and my gratitude for the interposition of Providence, and the assistance I have received from my Countrymen, increases with every review of the momentous Contest.',
        pauseAnnotatedEn:
          'The Successful termination of the War / has verified the most sanguine expectations, // and my gratitude / for the interposition of Providence, / and the assistance I have received from my Countrymen, // increases with every review / of the momentous Contest.',
        zh: '战争的成功结束印证了最乐观的期待；每当回顾这场意义重大的抗争时，我对天意相助以及国人所给予我的帮助的感激之情便愈发深厚。',
        deliveryTip:
          '主干是 "my gratitude ... increases with every review"，把中间的两个 "for..." 长定语轻轻托起，再稳稳落在 "increases"。',
        detailedExplanation:
          '核心词 "gratitude"（感激）常搭配介词 for（对某事心怀感激：my gratitude for your help）。"verify"（证实、验证）和 "assistance"（协助、帮助）在现代职场与技术英语中也高频出现。',
        keyVocabulary: [
          {
            term: 'gratitude',
            ipa: '/ˈɡrætɪtjuːd/（待核验）',
            pos: 'n.',
            meaningZh: '感激、感谢之情',
            usageNote: '正式致谢常用：express gratitude for...（对……表达感谢）。',
          },
          {
            term: 'assistance',
            ipa: '/əˈsɪstəns/（待核验）',
            pos: 'n.',
            meaningZh: '帮助、协助',
            usageNote: '动词为 assist；礼貌求助：May I offer you any assistance?',
          },
        ],
      },
      {
        id: 'wash_p4',
        sectionLabel: '第 4 段（原文 4/5）· 举荐随行军官',
        en: 'While I repeat my obligations to the Army in general, I should do injustice to my own feelings not to acknowledge in this place the peculiar Services and distinguished merits of the Gentlemen who have been attached to my person during the War. It was impossible the choice of confidential Officers to compose my family should have been more fortunate. Permit me Sir, to recommend in particular those, who have continued in Service to the present moment, as worthy of the favorable notice and patronage of Congress.',
        pauseAnnotatedEn:
          'While I repeat my obligations to the Army in general, / I should do injustice to my own feelings / not to acknowledge in this place / the peculiar Services and distinguished merits of the Gentlemen / who have been attached to my person during the War. // It was impossible the choice of confidential Officers to compose my family / should have been more fortunate. // Permit me Sir, / to recommend in particular those / who have continued in Service to the present moment, // as worthy of the favorable notice and patronage of Congress.',
        zh: '在重申我对全军的谢意之际，若不在此地公开铭记战时一直随侍我左右的诸位军官的卓越功绩与杰出贡献，便有违我内心的真实感受。能挑选到如此值得信赖的幕僚组成我的指挥团队，实属莫大幸事。议长先生，请允许我特别举荐那些一直坚守岗位至今的同仁，他们理应得到国会的青睐与照顾。',
        deliveryTip:
          '"Permit me Sir, to recommend..." 语气诚恳而有担当，突出 "worthy of"（值得……的）。',
        detailedExplanation:
          '在 18 世纪军中英语里，总司令的贴身参谋幕僚团队被亲切称作 his "military family"（因此文中说 compose my family）；"peculiar" 在当年常作中性褒义“独特的、专有的”（现代则偏指“奇特怪异”）。"worthy of + 名词"（值得……）和 "in general"（总体上）至今极其常用。',
        keyVocabulary: [
          {
            term: 'in general',
            ipa: '/ɪn ˈdʒenrəl/（待核验）',
            pos: '固定短语',
            meaningZh: '总体上、一般来说',
            usageNote: '日常句：In general, morning practice works best for me.',
          },
          {
            term: 'worthy of',
            ipa: '/ˈwɜːrði əv/（待核验）',
            pos: 'adj. + prep.',
            meaningZh: '配得上……的；值得……的',
            usageNote: '例：This movie is worthy of attention.（这部电影值得一看）。',
          },
        ],
      },
      {
        id: 'wash_p5',
        sectionLabel: '第 5 段（原文 5/5）· 告别公职，交出委任状',
        en: 'I consider it an indispensable duty to close this last solemn act of my Official life, by commending the Interests of our dearest Country to the protection of Almighty God, and those who have the superintendence of them, to his holy keeping. Having now finished the work assigned to me, I retire from the great theatre of Action; and bidding an Affectionate farewell to this august body, under whose orders I have so long acted, I here offer my Commission, and take my leave of all the employments of public life.',
        pauseAnnotatedEn:
          'I consider it an indispensable duty / to close this last solemn act of my Official life, / by commending the Interests of our dearest Country / to the protection of Almighty God, / and those who have the superintendence of them, / to his holy keeping. // Having now finished the work assigned to me, / I retire from the great theatre of Action; // and bidding an Affectionate farewell to this august body, / under whose orders I have so long acted, // I here offer my Commission, / and take my leave of all the employments of public life.',
        zh: '我认为自己有一项义不容辞的责任，即在我公职生涯这最后一项庄严仪式结束之际，将我们最挚爱的国家之利益托付给全能上帝的庇护，也将肩负管理这些事务的诸位托付给他的神圣佑护。如今，托付给我的使命既已完成，我便退出这片行动的大舞台；向长久以来我受其节制的这一庄严机构深情告别，我在此交出我的委任状，并告别公职生涯的一切职务。',
        deliveryTip:
          '结尾句 "I here offer my Commission, and take my leave of all the employments of public life." 放慢语速，与林肯告别辞里同款的 "affectionate farewell" 一样沉稳体面地收束全篇。',
        detailedExplanation:
          '句中 "consider it + 名词 + to do sth." 是英语写作与正式口语的王牌形式宾语句型（认为做某事是……）；"Having now finished..." 为现在分词完成式作状语，表示“在已经完成……之后”；"take my leave of..." 则是典雅的“向……告别”。',
        keyVocabulary: [
          {
            term: 'consider it + adj./n. + to do',
            ipa: '/kənˈsɪdər/（待核验）',
            pos: '经典句型',
            meaningZh: '认为做某事是……的',
            usageNote: 'it 作形式宾语，真正宾语是后面的不定式 to do。',
          },
          {
            term: 'take one’s leave (of)',
            ipa: '/teɪk liːv/（待核验）',
            pos: '正式短语',
            meaningZh: '告辞、告别',
            usageNote: '日常口语里常说 say goodbye to 或 take off。',
          },
        ],
      },
    ],
    grammarApplications: [
      {
        patternTitle: '1. Consider it + 名词/形容词 + to do sth.（形式宾语句型）',
        originalQuote: 'I consider it an indispensable duty to close this last solemn act...',
        structureFormula: '主语 + consider / find / think + it + 名词/形容词 + to do sth.',
        explanationZh:
          '当动词后面要表达“我觉得做某事很重要/很有必要”时，英语不喜欢直接把长长的 to do 放中间，而是先放一个 it 占位置，把真正要做的事（to do）放句尾。',
        everydayTransfers: [
          {
            en: 'I consider it very helpful to read one short paragraph aloud every morning.',
            zh: '我觉得每天早上大声朗读一小段英文非常有帮助。',
          },
          {
            en: 'We find it easier to learn words inside real sentences.',
            zh: '我们发现在真实句子里记单词更容易。',
          },
        ],
      },
      {
        patternTitle: '2. 介词 + which / whom 定语从句（formal style）',
        originalQuote: 'the great events on which my resignation depended / under whose orders I have so long acted',
        structureFormula: '名词 + 介词 + which/whom/whose + 主语 + 谓语',
        explanationZh:
          '在正式文体里，动词或短语自带的介词（如 depend on, act under）可以提到关系代词 which/whom/whose 前面，这样句子逻辑严密紧凑。',
        everydayTransfers: [
          {
            en: 'This is the notebook in which I write down useful phrases.',
            zh: '这就是我用来记录实用短语的笔记本。',
          },
          {
            en: 'The teacher from whom I learned phonics is very patient.',
            zh: '教我自然拼读的那位老师非常有耐心。',
          },
        ],
      },
    ],
    exercises: [
      {
        id: 'wash_ex1',
        type: 'choice',
        promptZh: '“I resign with satisfaction the Appointment I accepted with diffidence.” 体现华盛顿怎样的心境对比？',
        options: [
          '当初接任时自谦忐忑（diffidence），如今完成使命欣慰辞职（satisfaction）',
          '对担任总司令感到非常愤怒',
          '因为军饷太少决定辞职',
        ],
        answer: '当初接任时自谦忐忑（diffidence），如今完成使命欣慰辞职（satisfaction）',
        explanationZh: 'resign with satisfaction（欣慰卸任）与 accepted with diffidence（忐忑受任）形成对称呼应。',
      },
      {
        id: 'wash_ex2',
        type: 'grammar_fill',
        promptZh: '用形式宾语结构补全：“我认为每天练习听力很必要。”',
        contextHint: 'I consider ______ necessary to practice listening every day.',
        options: ['it', 'this', 'that'],
        answer: 'it',
        explanationZh: 'consider + it + 形容词 + to do sth. 固定用 it 作形式宾语。',
      },
      {
        id: 'wash_ex3',
        type: 'sentence_transfer',
        promptZh: '用 “take place” 写出：“会议明天举行。”',
        contextHint: 'The meeting will ______ tomorrow.',
        answer: 'The meeting will take place tomorrow.',
        acceptedAnswers: ['The meeting will take place tomorrow', 'take place'],
        explanationZh: 'take place 表示“举行、发生”，直接用主动语态即可。',
      },
    ],
  },
];
