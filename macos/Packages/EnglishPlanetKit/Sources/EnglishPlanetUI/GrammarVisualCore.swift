import DomainCore
import SwiftUI

// MARK: - Grammar Category & Professor Coaching Metadata

enum GrammarCategory: String, CaseIterable, Identifiable {
    case all = "全部"
    case timeline = "时态时间轴"
    case syntax = "句型变形"
    case spaceQty = "空间与数量"
    case expression = "地道升级"

    var id: String { rawValue }

    var tint: Color {
        switch self {
        case .all: return .teal
        case .timeline: return .blue
        case .syntax: return .orange
        case .spaceQty: return .purple
        case .expression: return .indigo
        }
    }

    var systemImage: String {
        switch self {
        case .all: return "square.grid.2x2.fill"
        case .timeline: return "clock.arrow.2.circlepath"
        case .syntax: return "arrow.left.arrow.right.circle.fill"
        case .spaceQty: return "cube.transparent.fill"
        case .expression: return "sparkles"
        }
    }
}

enum GrammarVisualCatalog {
    static func category(for id: String) -> GrammarCategory {
        switch id {
        case "present-simple", "present-continuous", "past-simple", "future-plans",
             "present-perfect", "past-continuous", "present-perfect-vs-past", "used-to":
            return .timeline
        case "be-verb", "pronouns", "questions", "negatives", "passive-voice",
             "reported-speech", "imperatives-instructions":
            return .syntax
        case "a-an", "plural-nouns", "demonstratives", "prepositions",
             "there-is-are", "possessives", "countable-uncountable", "prepositions-time":
            return .spaceQty
        default:
            return .expression
        }
    }

    static func diagramBadge(for id: String) -> String {
        switch id {
        case "present-simple", "present-continuous", "past-simple", "future-plans",
             "present-perfect", "past-continuous", "used-to":
            return "时间轴图解"
        case "present-perfect-vs-past":
            return "双轴对比图"
        case "prepositions":
            return "3D 空间互动剧场"
        case "prepositions-time":
            return "倒金字塔图"
        case "demonstratives":
            return "远近×单复数矩阵"
        case "adverbs-frequency", "modal-should-must", "modal-deduction",
             "so-such-too-enough", "comparatives":
            return "强度刻度尺"
        case "questions", "negatives", "passive-voice", "reported-speech",
             "imperatives-instructions":
            return "语序变形图"
        case "be-verb", "a-an", "plural-nouns", "pronouns", "possessives",
             "there-is-are", "countable-uncountable":
            return "角色配对图"
        default:
            return "分支决策图"
        }
    }

    /// Crisp spoken-English coaching note from a veteran university English professor.
    static func professorNote(for id: String) -> String {
        switch id {
        case "be-verb":
            return "别把 am/is/are 当成中文的“是”死背！口语里它其实是一座“贴标签的桥”：只要后面跟形容词或状态（I’m tired / It’s hot），桥不能省。顺嘴缩读成 I’m / She’s / They’re，才是母语节奏。"
        case "a-an":
            return "判别 a 还是 an，闭上眼睛用“耳朵”别用“眼睛”！听单词第一个发音是不是元音：hour 开头不发音，听起来是元音，所以说 an hour；university 开头读 /ju:/，是辅音音素，所以说 a university。"
        case "plural-nouns":
            return "中国人最容易漏掉词尾的 -s，但老外靠那个小小的嘶音判断数量。练习时把复数词尾轻微拖长 0.1 秒：two books、three cups，耳朵先听习惯，嘴巴就再也不会丢。"
        case "pronouns":
            return "记住一个简单的动作箭头：站在动词“左边”干活的用主格（I/He/She），站在动词或介词“右边”接活的用宾格（me/him/her）。开口说 Call me / Tell him，一秒定型。"
        case "demonstratives":
            return "拿手指比划着说！手边能摸到用 this/these，要伸长胳膊指远处用 that/those。记住口诀：单数短音配 is，复数长音配 are，肢体动作一配合，大脑永远不会混。"
        case "present-simple":
            return "一般现在时讲的不是“此刻”，而是你人生里的“播放清单”——习惯、规律、事实。第三人称单数加 -s 是英语的节奏暗号，先用每天必说的三句话练顺：He works / She likes / It rains。"
        case "present-continuous":
            return "只要脑海里出现一个“正在转动的摄像头”，就用 be + doing！不仅能说眼下正在发生（I’m eating），老外还常用它聊已经订好的近期安排（I’m flying tomorrow）。"
        case "modal-can":
            return "can 是零基础最划算的万能钥匙：会做事、能帮忙、礼貌请求都能靠它。注意后面永远跟“裸奔的动词原形”，千万别画蛇添足加 to 或 -s！"
        case "like-want-need":
            return "这三个词就是你的情绪需求温度计：like 是平时喜欢，want 是心里想要，need 是不得不做。想接动作时中间架一座小桥 to（I want to rest），口语里常自然滑读成 wanna。"
        case "questions":
            return "英语提问的秘密只有一招——把“小助手”拉到主语前面！有 be/can 就让它们自己跳过去；普通动词请出 do/does 顶在最前面，记住主语后面立刻变回动词原形。"
        case "negatives":
            return "说“不”也看谁坐阵：be 动词和 can 身强体壮，直接贴上 not；普通动词很怕孤单，得先召唤 don’t / doesn’t 盾牌挡在前面。日常口语几乎全用缩写，听起来自然得多。"
        case "prepositions":
            return "空间介词千万别靠中文硬翻！在脑海里放一个透明盒子和一颗球：钻进里面是 in，贴在表面是 on，精确锁定某个点是 at，压在底下是 under，躲在后头是 behind。"
        case "there-is-are":
            return "中国人总爱把“这里有”说成 Here have / Have a...，快换掉！英语用 There is / There are 像雷达一样先报“存在”，再报“位置”，主语是后面那个物品，单复数听它的！"
        case "possessives":
            return "一个极好用的天平原则：后面跟着东西，用形容词性物主代词（my phone）；不想重复那个名词、一个人扛下所有，就用名词性（mine）。记住口诀：有尾巴不加东西，没尾巴才接名词。"
        case "adverbs-frequency":
            return "频率副词其实就是 0%–100% 的概率滑块。座位规律记一句话：be 动词“后”，实义动词“前”——I’m always ready，I always drink coffee。"
        case "past-simple":
            return "只要故事已经“拉上帷幕”，就切到一般过去时。最常用的 30 个不规则动词（went/saw/did/got/took）先单独打通；一旦出现 didn’t 或 Did，后面动词立刻“脱回原形”。"
        case "future-plans":
            return "未来双轨超清晰：口袋里已经有计划、或者眼看就要发生，用 be going to（口语读 gonna）；话音刚落灵机一动决定去帮忙，用 will（I’ll get it!）。"
        case "comparatives":
            return "短词像快刀，直接加 -er / -est（big → bigger）；多音节长词笨重，前面加 more / the most。说出口时别忘了 than 是用来“拉出差距”的那道分界线。"
        case "modal-should-must":
            return "选词看语气重量：should 是老友拍肩给建议，have to 是现实规则逼你做，must 是你打心底觉得“非做不可”或铁律警告。日常交流多用 should 和 have to，说话更柔和。"
        case "present-perfect":
            return "现在完成时就是一座从过去修到“此时此刻”的桥！它关心的不是“具体哪天发生”，而是“这件事给现在留下了什么结果或经历”。看到 yesterday / last year 就立刻拆桥改用一般过去时！"
        case "countable-uncountable":
            return "用“数苹果还是倒水”来区分最直观：能一颗颗数的用 many / a few，一整摊倒出来的液体/抽象概念（water/time/money/info）用 much / a little。实在拿不准？肯定句先用 a lot of / some 救急！"
        case "prepositions-time":
            return "永远记住这个倒金字塔：顶层最宽大（年、月、季节、上下午）用 in；中间切到具体某一天/星期用 on；尖端精准扎到某个钟点用 at。从大到小，1 秒钟不再犹豫。"
        case "past-continuous":
            return "这是一个超有画面感的“电影长镜头”：过去进行时负责铺开正在发生的背景画面，突然一声闪电（when + 一般过去时）把动作定格或打断，讲故事瞬间生动十倍！"
        case "present-perfect-vs-past":
            return "把这两句话并排放在双时间轴上看：I lost my key（只陈述过去丢了，也许找回来了）；I have lost my key（有桥连到现在——我这会儿还在门外罚站呢！）。"
        case "passive-voice":
            return "被动语态不是“死板书面语”，而是口语里的“聚光灯切换键”！当你不知道谁干的、或者压根不想怪罪谁时，把受害者/物品推到句首当主角：My bike was stolen / It’s done."
        case "first-conditional":
            return "第一条件句说的是“只要满足条件，现实里十有八九会这样”。记住母语者的铁律：If 这扇门里面绝对不要塞 will，把 will 留给后面的结果通道！"
        case "second-conditional":
            return "第二条件句带你走进“平行宇宙”——用来聊几乎不可能发生的假设或委婉给建议（If I were you...）。动词刻意往过去退一格，就是在提醒对方：我只是做个假设而已！"
        case "relative-clauses":
            return "定语从句就像给名词挂上一个“补充说明标签”！中国人习惯把很长的修饰语全堆在名词前面，老外恰好相反：先把人或物抛出来，再轻轻挂上 who / which / that 往后补细节。"
        case "gerund-vs-infinitive":
            return "抓住核心画面就通透了：doing 像一段已经体验过或正在享受的过程圆环（enjoy / finish / avoid）；to do 像射向未来目标的箭头（want / decide / plan）。"
        case "used-to":
            return "used to 专门用来讲“当年很常干，如今早已告别”的往事，带着淡淡的回忆感。特别注意否定和疑问：借出 didn’t / Did 后，used 立刻把 d 还回去变成 use to！"
        case "imperatives-instructions":
            return "发指令时干脆利落，直接把主语 You 藏起来，动词打头阵！想礼貌一点就在开头或结尾挂上 Please；提醒“千万别”直接用 Don’t / Never 亮红灯。"
        case "reported-speech":
            return "转述别人的原话，就像把现场录音往“昨天”倒带一格：am→was，can→could，will→would；而交代别人去做什么（tell/ask sb. to do）直接架桥接 to do 最地道。"
        case "modal-deduction":
            return "这是福尔摩斯式的“证据推测温度计”：手里铁证如山说 must be；五五开不确定说 might be；绝对不可能说 can’t be（注意英语不说 mustn’t be 来表推测！）。"
        case "connectors-contrast":
            return "这三个“但是”家族成员各有门票：although 后面必须跟完整的句子；despite 是介词，后面只能跟名词或 doing；However 最自由，另起一句或停顿后用逗号隔开。"
        case "so-such-too-enough":
            return "记住三个画面：too 是水杯“太满了溢出来”（往往带消极结果）；enough 必须躲在形容词“后面”（fast enough）才够格；so 修饰形容词，such 用来拥抱一整个名词短语（such a good day）。"
        case "wish-if-only":
            return "表达遗憾时，英语会把时态往左“拉远一格”来拉开距离：希望现在情况不一样，用 wish + 过去式（I wish I had more time）；后悔过去没做好，再往左拉一格用 wish + had done！"
        default:
            return "先看图抓住母语者的空间或时间画面，再大声跟读例句 3 遍，比背十条语法条文都管用！"
        }
    }
}

// MARK: - Main Visual Diagram Router

struct GrammarVisualDiagramCard: View {
    @Bindable var vm: AppViewModel
    let topic: GrammarTopicItem

    var body: some View {
        let badge = GrammarVisualCatalog.diagramBadge(for: topic.id)
        let cat = GrammarVisualCatalog.category(for: topic.id)

        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 10) {
                Label(badge, systemImage: cat.systemImage)
                    .font(.system(size: 14.5, weight: .bold, design: .rounded))
                    .foregroundStyle(cat.tint)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background(cat.tint.opacity(0.13), in: Capsule())

                Text("点图中的英文卡片或选项可直接听发音")
                    .font(.system(size: 14.5))
                    .foregroundStyle(Color.secondary)

                Spacer()
            }

            diagramBody(for: topic)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .strokeBorder(cat.tint.opacity(0.22), lineWidth: 1.2)
                .allowsHitTesting(false)
        )
        .shadow(color: cat.tint.opacity(0.08), radius: 14, x: 0, y: 6)
        .id(topic.id)
    }

    @ViewBuilder
    private func diagramBody(for topic: GrammarTopicItem) -> some View {
        switch topic.id {
        // 1. Timelines
        case "present-simple":
            TimelineDiagramView(vm: vm, config: .presentSimple)
        case "present-continuous":
            TimelineDiagramView(vm: vm, config: .presentContinuous)
        case "past-simple":
            TimelineDiagramView(vm: vm, config: .pastSimple)
        case "future-plans":
            TimelineDiagramView(vm: vm, config: .futurePlans)
        case "present-perfect":
            TimelineDiagramView(vm: vm, config: .presentPerfect)
        case "past-continuous":
            TimelineDiagramView(vm: vm, config: .pastContinuous)
        case "used-to":
            TimelineDiagramView(vm: vm, config: .usedTo)
        case "present-perfect-vs-past":
            DualTimelineCompareView(vm: vm)

        // 2. Spatial & Time Prepositions
        case "prepositions":
            SpatialPrepTheaterView(vm: vm)
        case "prepositions-time":
            TimePyramidDiagramView(vm: vm)

        // 3. Demonstratives 2x2 Matrix
        case "demonstratives":
            DemonstrativesMatrixView(vm: vm)

        // 4. Scales & Meters
        case "adverbs-frequency":
            ScaleMeterDiagramView(vm: vm, config: .frequency)
        case "modal-should-must":
            ScaleMeterDiagramView(vm: vm, config: .obligation)
        case "modal-deduction":
            ScaleMeterDiagramView(vm: vm, config: .deduction)
        case "so-such-too-enough":
            DegreeScaleDiagramView(vm: vm)
        case "comparatives":
            ComparativeLadderView(vm: vm)

        // 5. Syntax Transforms & Word Order Arrows
        case "questions", "negatives", "passive-voice", "reported-speech", "imperatives-instructions":
            SyntaxTransformDiagramView(vm: vm, topicID: topic.id)

        // 6. Pairing Boards & Trees
        case "be-verb", "a-an", "plural-nouns", "pronouns", "possessives", "there-is-are", "countable-uncountable":
            PairingTreeDiagramView(vm: vm, topicID: topic.id)

        // 7. Branch & Intent Flows
        default:
            BranchFlowDiagramView(vm: vm, topicID: topic.id)
        }
    }
}

// MARK: - Archetype 1: Timeline Diagram

struct TimelineSpec {
    enum Mode {
        case habitDots
        case nowWave
        case pastPoint
        case futureSplit
        case bridgeToNow
        case interruptedBar
        case pastHabitStop
    }

    let mode: Mode
    let tint: Color
    let headline: String
    let sampleEn: String
    let sampleZh: String
    let altEn: String?
    let altZh: String?
    let leftCaption: String
    let rightCaption: String

    static let presentSimple = TimelineSpec(
        mode: .habitDots, tint: .blue,
        headline: "不是“此刻”，而是沿着时间轴反复出现的规律点",
        sampleEn: "I drink coffee every morning.", sampleZh: "我每天早上都喝咖啡。",
        altEn: "She works near the station.", altZh: "她在车站附近上班。",
        leftCaption: "过去一直如此", rightCaption: "以后通常也如此"
    )
    static let presentContinuous = TimelineSpec(
        mode: .nowWave, tint: .teal,
        headline: "镜头拉近到 NOW！此刻正在发生的一段流动画面",
        sampleEn: "I am cooking dinner right now.", sampleZh: "我现在正在做晚饭。",
        altEn: "Listen! Someone is knocking.", altZh: "听！有人正在敲门。",
        leftCaption: "刚刚开始", rightCaption: "马上继续"
    )
    static let pastSimple = TimelineSpec(
        mode: .pastPoint, tint: .orange,
        headline: "已翻篇的历史定格点（yesterday / last week）",
        sampleEn: "I visited Beijing last year.", sampleZh: "我去年去了北京。",
        altEn: "She didn't go out yesterday.", altZh: "她昨天没出门。",
        leftCaption: "过去某一点已结束", rightCaption: "与现在无绑定"
    )
    static let futurePlans = TimelineSpec(
        mode: .futureSplit, tint: .indigo,
        headline: "双轨走向未来：计划蓝图 (going to) vs 当下拍板 (will)",
        sampleEn: "I'm going to buy a laptop tonight.", sampleZh: "我今晚打算买台笔记本。（已计划）",
        altEn: "Don't worry, I'll help you!", altZh: "别担心，我来帮你！（当下决定）",
        leftCaption: "NOW 决定/计划", rightCaption: "未来执行"
    )
    static let presentPerfect = TimelineSpec(
        mode: .bridgeToNow, tint: .green,
        headline: "一座发光的桥，把过去发生的事和“此刻结果”连在一起",
        sampleEn: "I have lived here for five years.", sampleZh: "我在这里住了五年了。（现在仍住着）",
        altEn: "I've already finished my work.", altZh: "我已经干完活了。（现在一身轻松）",
        leftCaption: "过去某个起点", rightCaption: "影响直达 NOW"
    )
    static let pastContinuous = TimelineSpec(
        mode: .interruptedBar, tint: .purple,
        headline: "背景长条动作正在播放，被一个瞬间事件“闪电打断”",
        sampleEn: "I was sleeping when you called.", sampleZh: "你打来电话时，我正在睡觉。",
        altEn: "It was raining while we walked home.", altZh: "我们走回家时天正下着雨。",
        leftCaption: "was/were doing 长镜头", rightCaption: "when + did 瞬间打断"
    )
    static let usedTo = TimelineSpec(
        mode: .pastHabitStop, tint: .brown,
        headline: "过去密集重复的习惯，到今天已经彻底画上句号",
        sampleEn: "I used to stay up late every night.", sampleZh: "我以前每晚都熬夜。（现在不了）",
        altEn: "I didn't use to like spicy food.", altZh: "我以前不爱吃辣。",
        leftCaption: "过去常做（已成往事）", rightCaption: "NOW 已经改变"
    )
}

struct TimelineDiagramView: View {
    @Bindable var vm: AppViewModel
    let config: TimelineSpec

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(config.headline)
                .font(.system(size: 16.5, weight: .semibold, design: .rounded))
                .foregroundStyle(Color.primary)

            timelineCanvas
                .frame(height: 132)
                .padding(.horizontal, 6)
                .background(config.tint.opacity(0.05), in: RoundedRectangle(cornerRadius: 16, style: .continuous))

            HStack {
                Text(config.leftCaption).font(.system(size: 13.5, weight: .medium)).foregroundStyle(Color.secondary)
                Spacer()
                Text(config.rightCaption).font(.system(size: 13.5, weight: .medium)).foregroundStyle(Color.secondary)
            }

            HStack(spacing: 12) {
                diagramSpeechPill(en: config.sampleEn, zh: config.sampleZh, tint: config.tint, vm: vm)
                if let altEn = config.altEn, let altZh = config.altZh {
                    diagramSpeechPill(en: altEn, zh: altZh, tint: config.tint.opacity(0.85), vm: vm)
                }
            }
        }
    }

    private var nowFraction: CGFloat {
        switch config.mode {
        case .futureSplit: return 0.28
        case .pastPoint, .interruptedBar: return 0.74
        case .bridgeToNow: return 0.72
        case .pastHabitStop: return 0.68
        case .habitDots, .nowWave: return 0.50
        }
    }

    private var timelineCanvas: some View {
        Canvas { ctx, size in
            let y = size.height * 0.62
            let leftX: CGFloat = 28
            let rightX = size.width - 28
            let span = rightX - leftX
            let nowX = leftX + span * nowFraction

            // Base axis line
            var axis = Path()
            axis.move(to: CGPoint(x: leftX, y: y))
            axis.addLine(to: CGPoint(x: rightX, y: y))
            ctx.stroke(axis, with: .color(.secondary.opacity(0.35)), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))

            // Arrowhead on right
            var arrow = Path()
            arrow.move(to: CGPoint(x: rightX - 9, y: y - 6))
            arrow.addLine(to: CGPoint(x: rightX, y: y))
            arrow.addLine(to: CGPoint(x: rightX - 9, y: y + 6))
            ctx.stroke(arrow, with: .color(.secondary.opacity(0.55)), style: StrokeStyle(lineWidth: 2.5, lineCap: .round, lineJoin: .round))

            // PAST / FUTURE subtle labels
            ctx.draw(Text("PAST 过去").font(.system(size: 11.5, weight: .bold)).foregroundStyle(.secondary), at: CGPoint(x: leftX + 34, y: y + 24))
            ctx.draw(Text("FUTURE 未来").font(.system(size: 11.5, weight: .bold)).foregroundStyle(.secondary), at: CGPoint(x: rightX - 42, y: y + 24))

            // Mode-specific visual storytelling
            switch config.mode {
            case .habitDots:
                for i in 0..<7 {
                    let x = leftX + span * (0.12 + CGFloat(i) * 0.125)
                    let rect = CGRect(x: x - 8, y: y - 28, width: 16, height: 16)
                    ctx.fill(Path(ellipseIn: rect), with: .color(config.tint))
                    ctx.stroke(Path(ellipseIn: rect.insetBy(dx: -4, dy: -4)), with: .color(config.tint.opacity(0.22)), lineWidth: 2)
                }
                ctx.draw(Text("重复周期 · 习惯").font(.system(size: 12.5, weight: .bold)).foregroundStyle(config.tint), at: CGPoint(x: size.width / 2, y: 18))

            case .nowWave:
                let barRect = CGRect(x: nowX - span * 0.20, y: y - 34, width: span * 0.40, height: 24)
                ctx.fill(Path(roundedRect: barRect, cornerRadius: 12), with: .color(config.tint.opacity(0.24)))
                var wave = Path()
                let steps = 40
                for i in 0...steps {
                    let t = CGFloat(i) / CGFloat(steps)
                    let wx = barRect.minX + 10 + t * (barRect.width - 20)
                    let wy = barRect.midY + sin(t * .pi * 5) * 6
                    if i == 0 { wave.move(to: CGPoint(x: wx, y: wy)) } else { wave.addLine(to: CGPoint(x: wx, y: wy)) }
                }
                ctx.stroke(wave, with: .color(config.tint), style: StrokeStyle(lineWidth: 3, lineCap: .round))
                ctx.draw(Text("正在进行 · LIVE").font(.system(size: 12.5, weight: .bold)).foregroundStyle(config.tint), at: CGPoint(x: nowX, y: 18))

            case .pastPoint:
                let px = leftX + span * 0.34
                let ring = CGRect(x: px - 14, y: y - 34, width: 28, height: 28)
                ctx.fill(Path(ellipseIn: ring), with: .color(config.tint.opacity(0.2)))
                ctx.fill(Path(ellipseIn: ring.insetBy(dx: 6, dy: 6)), with: .color(config.tint))
                ctx.draw(Text("yesterday / last year").font(.system(size: 12.5, weight: .bold)).foregroundStyle(config.tint), at: CGPoint(x: px, y: 18))
                // Small stop slash separating from NOW
                var sep = Path()
                sep.move(to: CGPoint(x: px + span * 0.16, y: y - 16))
                sep.addLine(to: CGPoint(x: px + span * 0.16, y: y + 10))
                ctx.stroke(sep, with: .color(.secondary.opacity(0.35)), style: StrokeStyle(lineWidth: 2, dash: [4, 4]))

            case .futureSplit:
                // Going to (solid planned arc)
                var planArc = Path()
                planArc.move(to: CGPoint(x: nowX, y: y - 6))
                planArc.addQuadCurve(to: CGPoint(x: leftX + span * 0.80, y: y - 42), control: CGPoint(x: nowX + span * 0.26, y: y - 72))
                ctx.stroke(planArc, with: .color(.indigo), style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                ctx.draw(Text("be going to (已计划)").font(.system(size: 12, weight: .bold)).foregroundStyle(.indigo), at: CGPoint(x: leftX + span * 0.60, y: 16))
                // Will (dashed spontaneous arrow)
                var willLine = Path()
                willLine.move(to: CGPoint(x: nowX, y: y - 4))
                willLine.addLine(to: CGPoint(x: leftX + span * 0.86, y: y - 10))
                ctx.stroke(willLine, with: .color(.orange), style: StrokeStyle(lineWidth: 3, lineCap: .round, dash: [6, 5]))
                ctx.draw(Text("will (当下决定)").font(.system(size: 12, weight: .bold)).foregroundStyle(.orange), at: CGPoint(x: leftX + span * 0.72, y: y - 24))

            case .bridgeToNow:
                let startX = leftX + span * 0.22
                var bridge = Path()
                bridge.move(to: CGPoint(x: startX, y: y - 6))
                bridge.addQuadCurve(to: CGPoint(x: nowX, y: y - 6), control: CGPoint(x: (startX + nowX) / 2, y: y - 62))
                ctx.stroke(bridge, with: .color(config.tint), style: StrokeStyle(lineWidth: 4.5, lineCap: .round))
                ctx.fill(Path(ellipseIn: CGRect(x: startX - 6, y: y - 12, width: 12, height: 12)), with: .color(config.tint))
                ctx.draw(Text("过去起点 → 影响连到此刻").font(.system(size: 12.5, weight: .bold)).foregroundStyle(config.tint), at: CGPoint(x: (startX + nowX) / 2, y: 18))

            case .interruptedBar:
                let bx = leftX + span * 0.14
                let bw = span * 0.44
                let rect = CGRect(x: bx, y: y - 34, width: bw, height: 22)
                ctx.fill(Path(roundedRect: rect, cornerRadius: 11), with: .color(config.tint.opacity(0.28)))
                ctx.stroke(Path(roundedRect: rect, cornerRadius: 11), with: .color(config.tint), lineWidth: 2.5)
                let hitX = bx + bw * 0.62
                var bolt = Path()
                bolt.move(to: CGPoint(x: hitX + 4, y: 14))
                bolt.addLine(to: CGPoint(x: hitX - 6, y: 36))
                bolt.addLine(to: CGPoint(x: hitX + 3, y: 36))
                bolt.addLine(to: CGPoint(x: hitX - 5, y: y + 4))
                ctx.stroke(bolt, with: .color(.orange), style: StrokeStyle(lineWidth: 3.5, lineCap: .round, lineJoin: .round))
                ctx.draw(Text("when 打断!").font(.system(size: 12, weight: .bold)).foregroundStyle(.orange), at: CGPoint(x: hitX + 42, y: 20))

            case .pastHabitStop:
                for i in 0..<4 {
                    let x = leftX + span * (0.12 + CGFloat(i) * 0.11)
                    ctx.fill(Path(ellipseIn: CGRect(x: x - 7, y: y - 26, width: 14, height: 14)), with: .color(config.tint))
                }
                var stopX = Path()
                let sx = leftX + span * 0.56
                stopX.move(to: CGPoint(x: sx - 8, y: y - 28))
                stopX.addLine(to: CGPoint(x: sx + 8, y: y - 10))
                stopX.move(to: CGPoint(x: sx + 8, y: y - 28))
                stopX.addLine(to: CGPoint(x: sx - 8, y: y - 10))
                ctx.stroke(stopX, with: .color(.red), style: StrokeStyle(lineWidth: 3, lineCap: .round))
                ctx.draw(Text("曾经天天如此 → 现在停了").font(.system(size: 12.5, weight: .bold)).foregroundStyle(config.tint), at: CGPoint(x: leftX + span * 0.34, y: 18))
            }

            // NOW glowing vertical pin
            var pin = Path()
            pin.move(to: CGPoint(x: nowX, y: y - 42))
            pin.addLine(to: CGPoint(x: nowX, y: y + 12))
            ctx.stroke(pin, with: .color(.red.opacity(0.85)), style: StrokeStyle(lineWidth: 2.5, dash: [4, 3]))
            let nowBadge = CGRect(x: nowX - 24, y: y + 12, width: 48, height: 22)
            ctx.fill(Path(roundedRect: nowBadge, cornerRadius: 8), with: .color(.red))
            ctx.draw(Text("NOW").font(.system(size: 11, weight: .bold, design: .rounded)).foregroundStyle(.white), at: CGPoint(x: nowX, y: y + 23))
        }
    }
}

struct DualTimelineCompareView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("同一件事，看“是否连到现在”——上下双轴一眼分清！")
                .font(.system(size: 16.5, weight: .semibold, design: .rounded))

            VStack(spacing: 12) {
                compareRow(
                    title: "现在完成时 · 有桥连到现在",
                    en: "I have lost my key.",
                    zh: "钥匙丢了 → 我此刻还进不了门！",
                    tint: .green,
                    isBridge: true
                )
                compareRow(
                    title: "一般过去时 · 孤立过去点",
                    en: "I lost my key yesterday.",
                    zh: "昨天丢过钥匙 → 只是讲昨天发生的事。",
                    tint: .orange,
                    isBridge: false
                )
            }
        }
    }

    private func compareRow(title: String, en: String, zh: String, tint: Color, isBridge: Bool) -> some View {
        HStack(spacing: 14) {
            Canvas { ctx, size in
                let y = size.height * 0.65
                var axis = Path()
                axis.move(to: CGPoint(x: 10, y: y))
                axis.addLine(to: CGPoint(x: size.width - 10, y: y))
                ctx.stroke(axis, with: .color(.secondary.opacity(0.35)), lineWidth: 2)
                let startX: CGFloat = size.width * 0.28
                let nowX: CGFloat = size.width * 0.80
                if isBridge {
                    var arc = Path()
                    arc.move(to: CGPoint(x: startX, y: y))
                    arc.addQuadCurve(to: CGPoint(x: nowX, y: y), control: CGPoint(x: (startX + nowX) / 2, y: 12))
                    ctx.stroke(arc, with: .color(tint), style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                }
                ctx.fill(Path(ellipseIn: CGRect(x: startX - 6, y: y - 6, width: 12, height: 12)), with: .color(tint))
                ctx.fill(Path(ellipseIn: CGRect(x: nowX - 5, y: y - 5, width: 10, height: 10)), with: .color(.red))
                ctx.draw(Text("NOW").font(.system(size: 9.5, weight: .bold)).foregroundStyle(.red), at: CGPoint(x: nowX, y: y + 14))
            }
            .frame(width: 170, height: 68)

            VStack(alignment: .leading, spacing: 3) {
                Text(title).font(.system(size: 14, weight: .bold)).foregroundStyle(tint)
                Text(en).font(.system(size: 18, weight: .bold, design: .rounded)).speakable(en, vm: vm)
                Text(zh).font(.system(size: 15)).foregroundStyle(Color.secondary)
            }
            Spacer()
            Button { vm.speak(en) } label: {
                Image(systemName: "speaker.wave.2.fill")
            }
            .buttonStyle(TactilePillButtonStyle(tint: tint, prominent: true))
        }
        .padding(14)
        .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

// MARK: - Archetype 2: Interactive 3D Spatial Preposition Theater

struct SpatialPrepTheaterView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedPrep: PrepSpec = .inBox

    private enum PrepSpec: String, CaseIterable, Identifiable {
        case inBox = "in"
        case onBox = "on"
        case atPoint = "at"
        case underBox = "under"
        case behindBox = "behind"
        case nextTo = "next to"
        case between = "between"

        var id: String { rawValue }
        var zh: String {
            switch self {
            case .inBox: return "在……里面"
            case .onBox: return "贴在表面上"
            case .atPoint: return "精准某一点"
            case .underBox: return "在……正下方"
            case .behindBox: return "躲在……后面"
            case .nextTo: return "紧挨在旁边"
            case .between: return "夹在两者之间"
            }
        }
        var sampleEn: String {
            switch self {
            case .inBox: return "The keys are in the box."
            case .onBox: return "Your phone is on the table."
            case .atPoint: return "Meet me at the front door."
            case .underBox: return "The cat is under the chair."
            case .behindBox: return "The park is behind the station."
            case .nextTo: return "Sit next to me, please."
            case .between: return "The cafe is between the two banks."
            }
        }
        var sampleZh: String {
            switch self {
            case .inBox: return "钥匙在盒子里。"
            case .onBox: return "你的手机在桌上。"
            case .atPoint: return "在前门那儿碰面吧。"
            case .underBox: return "猫在椅子下面。"
            case .behindBox: return "公园在车站后面。"
            case .nextTo: return "请坐我旁边。"
            case .between: return "咖啡店在两家银行中间。"
            }
        }
        var ballOffset: CGSize {
            switch self {
            case .inBox: return CGSize(width: 0, height: 2)
            case .onBox: return CGSize(width: 0, height: -54)
            case .atPoint: return CGSize(width: 72, height: -18)
            case .underBox: return CGSize(width: 0, height: 58)
            case .behindBox: return CGSize(width: 38, height: -26)
            case .nextTo: return CGSize(width: 74, height: 14)
            case .between: return CGSize(width: 0, height: 6)
            }
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 8) {
                ForEach(PrepSpec.allCases) { prep in
                    let active = selectedPrep == prep
                    Button(prep.rawValue) {
                        withAnimation(.spring(response: 0.42, dampingFraction: 0.72)) {
                            selectedPrep = prep
                        }
                        vm.speak(prep.sampleEn)
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: active ? .purple : .secondary, prominent: active))
                }
            }

            HStack(spacing: 22) {
                ZStack {
                    if selectedPrep == .between {
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .fill(Color.blue.opacity(0.20))
                            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.blue.opacity(0.5), lineWidth: 2))
                            .frame(width: 52, height: 64)
                            .offset(x: -58, y: 6)
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .fill(Color.blue.opacity(0.20))
                            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.blue.opacity(0.5), lineWidth: 2))
                            .frame(width: 52, height: 64)
                            .offset(x: 58, y: 6)
                    } else if selectedPrep == .behindBox {
                        Circle()
                            .fill(LinearGradient(colors: [.orange, .red], startPoint: .topLeading, endPoint: .bottomTrailing))
                            .frame(width: 38, height: 38)
                            .shadow(color: .orange.opacity(0.45), radius: 8, y: 4)
                            .offset(selectedPrep.ballOffset)
                        boxGraphic
                    } else {
                        if selectedPrep == .atPoint {
                            Circle()
                                .strokeBorder(Color.purple.opacity(0.45), style: StrokeStyle(lineWidth: 2, dash: [5, 4]))
                                .frame(width: 58, height: 58)
                                .offset(selectedPrep.ballOffset)
                        }
                        boxGraphic
                        Circle()
                            .fill(LinearGradient(colors: [.orange, .pink], startPoint: .topLeading, endPoint: .bottomTrailing))
                            .frame(width: 38, height: 38)
                            .shadow(color: .orange.opacity(0.45), radius: 8, y: 4)
                            .offset(selectedPrep.ballOffset)
                    }
                    if selectedPrep == .between {
                        Circle()
                            .fill(LinearGradient(colors: [.orange, .pink], startPoint: .topLeading, endPoint: .bottomTrailing))
                            .frame(width: 38, height: 38)
                            .shadow(color: .orange.opacity(0.45), radius: 8, y: 4)
                            .offset(selectedPrep.ballOffset)
                    }
                }
                .frame(width: 240, height: 164)
                .background(Color.purple.opacity(0.06), in: RoundedRectangle(cornerRadius: 18, style: .continuous))

                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 8) {
                        Text(selectedPrep.rawValue)
                            .font(.system(size: 32, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.purple)
                        Text(selectedPrep.zh)
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundStyle(Color.secondary)
                    }
                    Text(selectedPrep.sampleEn)
                        .font(.system(size: 20, weight: .bold, design: .rounded))
                        .speakable(selectedPrep.sampleEn, vm: vm)
                    Text(selectedPrep.sampleZh)
                        .font(.system(size: 16))
                        .foregroundStyle(Color.secondary)
                    Button {
                        vm.speak(selectedPrep.sampleEn)
                    } label: {
                        Label("朗读空间例句", systemImage: "speaker.wave.2.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .purple, prominent: true))
                }
                Spacer()
            }
        }
    }

    private var boxGraphic: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(selectedPrep == .inBox ? Color.blue.opacity(0.14) : Color.blue.opacity(0.24))
                .frame(width: 96, height: 74)
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.blue.opacity(0.55), lineWidth: 2.5)
                .frame(width: 96, height: 74)
            if selectedPrep != .inBox {
                Text("BOX")
                    .font(.system(size: 13, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.blue.opacity(0.75))
            }
        }
    }
}

// MARK: - Archetype 3: IN / ON / AT Time Pyramid

struct TimePyramidDiagramView: View {
    @Bindable var vm: AppViewModel
    @State private var activeTier: Int = 0

    private let tiers: [(tag: String, scope: String, examples: String, speak: String, zh: String, widthRatio: CGFloat, tint: Color)] = [
        ("IN · 宽大时间段", "年 / 月 / 季节 / 早中晚", "in 2026 · in May · in summer · in the morning", "I was born in May, in 1998.", "我出生在 1998 年 5 月。", 1.0, .blue),
        ("ON · 具体某一天", "星期 / 日期 / 节日当天", "on Monday · on June 1st · on my birthday", "Let's meet on Monday morning.", "我们周一早上碰面吧。", 0.72, .teal),
        ("AT · 精准小尖点", "钟点 / 正午 / 午夜", "at 7:30 · at noon · at midnight · at night", "The train leaves at eight thirty.", "火车八点半出发。", 0.48, .orange),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(spacing: 10) {
                ForEach(Array(tiers.enumerated()), id: \.offset) { idx, tier in
                    let active = activeTier == idx
                    Button {
                        withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) {
                            activeTier = idx
                        }
                        vm.speak(tier.speak)
                    } label: {
                        VStack(spacing: 3) {
                            Text("\(tier.tag)  —  \(tier.scope)")
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(Color.white)
                            Text(tier.examples)
                                .font(.system(size: 14))
                                .foregroundStyle(Color.white.opacity(0.92))
                        }
                        .padding(.vertical, 12)
                        .padding(.horizontal, 16)
                        .frame(maxWidth: .infinity)
                        .background(tier.tint.opacity(active ? 1.0 : 0.78), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                        .scaleEffect(active ? 1.02 : 1.0)
                        .shadow(color: active ? tier.tint.opacity(0.32) : .clear, radius: 10, y: 4)
                    }
                    .buttonStyle(.plain)
                    .frame(maxWidth: 640 * tier.widthRatio)
                    .handCursor()
                }
            }
            .frame(maxWidth: .infinity)

            let current = tiers[activeTier]
            diagramSpeechPill(en: current.speak, zh: current.zh, tint: current.tint, vm: vm)
        }
    }
}

// MARK: - Archetype 4: Demonstratives 2x2 Matrix

struct DemonstrativesMatrixView: View {
    @Bindable var vm: AppViewModel
    @State private var selected: String = "this"

    private struct Quad: Identifiable {
        let id: String
        let word: String
        let badge: String
        let desc: String
        let en: String
        let zh: String
        let tint: Color
    }

    private let quads: [Quad] = [
        Quad(id: "this", word: "this", badge: "近 · 1 个", desc: "手边摸得到的单个", en: "This is my coffee.", zh: "这是我的咖啡。", tint: .blue),
        Quad(id: "that", word: "that", badge: "远 · 1 个", desc: "手指指向远处的单个", en: "That is a nice car.", zh: "远处那辆车真不错。", tint: .orange),
        Quad(id: "these", word: "these", badge: "近 · 多个", desc: "手边的这一堆", en: "These are my keys.", zh: "这些是我的钥匙。", tint: .teal),
        Quad(id: "those", word: "those", badge: "远 · 多个", desc: "远处的那一堆", en: "Those shoes look cool.", zh: "远处那双鞋真酷。", tint: .purple),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("近处（手边能摸到）").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.blue).frame(maxWidth: .infinity)
                Text("远处（要伸手去指）").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.orange).frame(maxWidth: .infinity)
            }
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ForEach(quads) { q in
                    let active = selected == q.id
                    Button {
                        selected = q.id
                        vm.speak(q.en)
                    } label: {
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(q.word)
                                    .font(.system(size: 24, weight: .bold, design: .rounded))
                                    .foregroundStyle(active ? Color.white : q.tint)
                                Spacer()
                                Text(q.badge)
                                    .font(.system(size: 13, weight: .bold))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(active ? Color.white.opacity(0.24) : q.tint.opacity(0.14), in: Capsule())
                                    .foregroundStyle(active ? Color.white : q.tint)
                            }
                            Text(q.desc)
                                .font(.system(size: 14.5))
                                .foregroundStyle(active ? Color.white.opacity(0.92) : Color.secondary)
                            Text(q.en)
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundStyle(active ? Color.white : Color.primary)
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(active ? q.tint : q.tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                    .buttonStyle(.plain)
                    .handCursor()
                }
            }
        }
    }
}

// MARK: - Archetype 5: Scale Meter / Comparative Ladder

struct MeterSpec {
    struct Bar: Identifiable {
        let id: String
        let word: String
        let percent: Double
        let labelZh: String
        let en: String
        let tint: Color
    }

    let title: String
    let bars: [Bar]

    static let frequency = MeterSpec(
        title: "频率概率滑块（点击任意条听例句）",
        bars: [
            Bar(id: "always", word: "always", percent: 1.0, labelZh: "100% 总是", en: "I always drink water in the morning.", tint: .green),
            Bar(id: "usually", word: "usually", percent: 0.8, labelZh: "80% 通常", en: "I usually walk to work.", tint: .teal),
            Bar(id: "sometimes", word: "sometimes", percent: 0.45, labelZh: "45% 有时", en: "I sometimes eat noodles for lunch.", tint: .orange),
            Bar(id: "never", word: "never", percent: 0.06, labelZh: "0% 从不", en: "I am never late for flights.", tint: .red),
        ]
    )

    static let obligation = MeterSpec(
        title: "语气强弱计（越靠下越强硬）",
        bars: [
            Bar(id: "should", word: "should", percent: 0.48, labelZh: "温柔建议", en: "You should get some rest.", tint: .teal),
            Bar(id: "have_to", word: "have to", percent: 0.78, labelZh: "外部规则要求", en: "I have to finish this report today.", tint: .orange),
            Bar(id: "must", word: "must", percent: 0.98, labelZh: "铁律 / 强烈必须", en: "You must wear a seatbelt.", tint: .red),
        ]
    )

    static let deduction = MeterSpec(
        title: "福尔摩斯推测温度计",
        bars: [
            Bar(id: "must_be", word: "must be", percent: 0.95, labelZh: "95% 肯定是", en: "It must be a busy day.", tint: .green),
            Bar(id: "might_be", word: "might be", percent: 0.50, labelZh: "50% 可能是", en: "He might be stuck in traffic.", tint: .orange),
            Bar(id: "cant_be", word: "can't be", percent: 0.08, labelZh: "5% 不可能是", en: "That can't be true!", tint: .red),
        ]
    )
}

struct ScaleMeterDiagramView: View {
    @Bindable var vm: AppViewModel
    let config: MeterSpec

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(config.title)
                .font(.system(size: 15.5, weight: .semibold))
                .foregroundStyle(Color.secondary)

            ForEach(config.bars) { bar in
                Button {
                    vm.speak(bar.en)
                } label: {
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text(bar.word)
                                .font(.system(size: 18, weight: .bold, design: .rounded))
                                .foregroundStyle(bar.tint)
                                .frame(width: 112, alignment: .leading)
                            Text(bar.labelZh)
                                .font(.system(size: 14.5, weight: .semibold))
                                .foregroundStyle(Color.secondary)
                            Spacer()
                            Text(bar.en)
                                .font(.system(size: 15.5, weight: .medium))
                                .foregroundStyle(Color.primary)
                            Image(systemName: "speaker.wave.2")
                                .font(.system(size: 14))
                                .foregroundStyle(bar.tint)
                        }
                        GeometryReader { geo in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Color.primary.opacity(0.08))
                                Capsule().fill(bar.tint.gradient).frame(width: max(18, geo.size.width * bar.percent))
                            }
                        }
                        .frame(height: 12)
                    }
                    .padding(12)
                    .background(bar.tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .buttonStyle(.plain)
                .handCursor()
            }
        }
    }
}

struct DegreeScaleDiagramView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("把程度画成“水杯刻度”——一秒区分 too / enough / so / such")
                .font(.system(size: 16, weight: .semibold))
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                degreeTile(title: "too + 形容词", badge: "满到溢出 ⚠", en: "It is too fast for me.", zh: "太快了（结果跟不上）", fill: 1.0, tint: .red)
                degreeTile(title: "形容词 + enough", badge: "刚好达标 ✓", en: "This room is big enough.", zh: "足够大（注意 enough 在后）", fill: 0.72, tint: .green)
                degreeTile(title: "so + 形容词", badge: "情绪放大", en: "The view is so clear!", zh: "风景真清晰！", fill: 0.86, tint: .blue)
                degreeTile(title: "such + a + 名词", badge: "打包名词", en: "It's such a clear explanation.", zh: "真是太清晰的解释了。", fill: 0.90, tint: .purple)
            }
        }
    }

    private func degreeTile(title: String, badge: String, en: String, zh: String, fill: Double, tint: Color) -> some View {
        Button { vm.speak(en) } label: {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text(title).font(.system(size: 16, weight: .bold, design: .rounded)).foregroundStyle(tint)
                    Spacer()
                    Text(badge).font(.system(size: 12.5, weight: .bold)).foregroundStyle(tint)
                }
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.primary.opacity(0.08))
                        Capsule().fill(tint).frame(width: geo.size.width * fill)
                    }
                }
                .frame(height: 10)
                Text(en).font(.system(size: 16, weight: .semibold)).foregroundStyle(Color.primary)
                Text(zh).font(.system(size: 14.5)).foregroundStyle(Color.secondary)
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

struct ComparativeLadderView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("三阶梯对比图：短词加 -er / -est，长词前面加 more / the most")
                .font(.system(size: 16, weight: .semibold))
            HStack(alignment: .bottom, spacing: 18) {
                ladderBar(label: "原级", word: "big", note: "一般大小", height: 58, tint: .blue, speak: "This bag is big.")
                ladderBar(label: "比较级 (+ than)", word: "bigger", note: "两者 PK", height: 92, tint: .orange, speak: "This bag is bigger than that one.")
                ladderBar(label: "最高级 (the ...)", word: "the biggest", note: "全场冠军 👑", height: 128, tint: .green, speak: "This is the biggest bag in the store.")
            }
            .frame(maxWidth: .infinity)
            .padding(.top, 4)

            HStack(spacing: 10) {
                diagramSpeechPill(en: "more useful than before", zh: "长词比较级：前面加 more", tint: .indigo, vm: vm)
                diagramSpeechPill(en: "the most useful tool", zh: "长词最高级：the most + 原词", tint: .purple, vm: vm)
            }
        }
    }

    private func ladderBar(label: String, word: String, note: String, height: CGFloat, tint: Color, speak: String) -> some View {
        Button { vm.speak(speak) } label: {
            VStack(spacing: 8) {
                Text(word).font(.system(size: 18, weight: .bold, design: .rounded)).foregroundStyle(tint)
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .fill(tint.gradient)
                    .frame(maxWidth: 160)
                    .frame(height: height)
                    .overlay(
                        VStack(spacing: 4) {
                            Text(label).font(.system(size: 13.5, weight: .bold)).foregroundStyle(.white)
                            Text(note).font(.system(size: 13)).foregroundStyle(.white.opacity(0.9))
                        }
                    )
            }
            .frame(maxWidth: .infinity)
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

// MARK: - Shared Interactive Speech Pill

@MainActor
func diagramSpeechPill(en: String, zh: String, tint: Color, vm: AppViewModel) -> some View {
    Button {
        vm.speak(en)
    } label: {
        HStack(spacing: 10) {
            VStack(alignment: .leading, spacing: 3) {
                Text(en)
                    .font(.system(size: 16.5, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)
                Text(zh)
                    .font(.system(size: 14.5))
                    .foregroundStyle(Color.secondary)
            }
            Spacer(minLength: 6)
            Image(systemName: "speaker.wave.2.fill")
                .font(.system(size: 15))
                .foregroundStyle(tint)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.09), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
    .buttonStyle(.plain)
    .handCursor()
}
