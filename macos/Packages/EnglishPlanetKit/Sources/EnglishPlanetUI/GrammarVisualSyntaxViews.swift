import DomainCore
import SwiftUI

// MARK: - Archetype 6: Interactive Syntax Transform Diagrams

struct SyntaxTransformDiagramView: View {
    @Bindable var vm: AppViewModel
    let topicID: String

    var body: some View {
        switch topicID {
        case "questions":
            QuestionFlipDiagramView(vm: vm)
        case "negatives":
            NegativeShieldDiagramView(vm: vm)
        case "passive-voice":
            PassiveSpotlightDiagramView(vm: vm)
        case "reported-speech":
            ReportedBackshiftDiagramView(vm: vm)
        case "imperatives-instructions":
            ImperativeSwitchDiagramView(vm: vm)
        default:
            QuestionFlipDiagramView(vm: vm)
        }
    }
}

private struct QuestionFlipDiagramView: View {
    @Bindable var vm: AppViewModel
    @State private var isQuestion: Bool = true
    @State private var mode: Int = 0

    private struct Pattern {
        let label: String
        let helper: String
        let subject: String
        let rest: String
        let statementEn: String
        let questionEn: String
        let zh: String
        let note: String
        let tint: Color
    }

    private let patterns: [Pattern] = [
        Pattern(
            label: "be 动词",
            helper: "Are",
            subject: "you",
            rest: "ready?",
            statementEn: "You are ready.",
            questionEn: "Are you ready?",
            zh: "你准备好了吗？",
            note: "be 动词力气大，直接自己跳到主语前面！",
            tint: .orange
        ),
        Pattern(
            label: "普通动词",
            helper: "Do",
            subject: "you",
            rest: "like tea?",
            statementEn: "You like tea.",
            questionEn: "Do you like tea?",
            zh: "你喜欢茶吗？",
            note: "普通动词跳不动，请出小助手 Do / Does 顶到句首！",
            tint: .blue
        ),
        Pattern(
            label: "情态动词",
            helper: "Can",
            subject: "she",
            rest: "swim?",
            statementEn: "She can swim.",
            questionEn: "Can she swim?",
            zh: "她会游泳吗？",
            note: "can / will 也能直接跳到主语前面，后面动词保持原形。",
            tint: .purple
        ),
    ]

    var body: some View {
        let p = patterns[mode]
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 8) {
                ForEach(Array(patterns.enumerated()), id: \.offset) { idx, item in
                    let active = mode == idx
                    Button(item.label) {
                        withAnimation(.spring(response: 0.32, dampingFraction: 0.76)) {
                            mode = idx
                        }
                        vm.speak(isQuestion ? item.questionEn : item.statementEn)
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: active ? item.tint : Color.secondary, prominent: active))
                }
                Spacer()
                Button {
                    withAnimation(.spring(response: 0.42, dampingFraction: 0.72)) {
                        isQuestion.toggle()
                    }
                    vm.speak(isQuestion ? p.questionEn : p.statementEn)
                } label: {
                    Label(isQuestion ? "切回陈述句" : "变身疑问句", systemImage: "arrow.left.arrow.right")
                }
                .buttonStyle(TactilePillButtonStyle(tint: p.tint, prominent: true))
            }

            VStack(spacing: 6) {
                Canvas { ctx, size in
                    let midY = size.height - 4
                    var arc = Path()
                    let startX = isQuestion ? size.width * 0.40 : size.width * 0.24
                    let endX = isQuestion ? size.width * 0.20 : size.width * 0.42
                    arc.move(to: CGPoint(x: startX, y: midY))
                    arc.addQuadCurve(to: CGPoint(x: endX, y: midY), control: CGPoint(x: (startX + endX) / 2, y: 8))
                    ctx.stroke(arc, with: .color(p.tint), style: StrokeStyle(lineWidth: 3, lineCap: .round, dash: [6, 4]))

                    let arrowDir: CGFloat = isQuestion ? 1 : -1
                    var head = Path()
                    head.move(to: CGPoint(x: endX + 8 * arrowDir, y: midY - 9))
                    head.addLine(to: CGPoint(x: endX, y: midY))
                    head.addLine(to: CGPoint(x: endX - 6 * arrowDir, y: midY - 7))
                    ctx.stroke(head, with: .color(p.tint), style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))

                    let tag = isQuestion ? "小助手跳到最前面！" : "陈述语序：主语 + 动词"
                    ctx.draw(Text(tag).font(.system(size: 12.5, weight: .bold)).foregroundStyle(p.tint), at: CGPoint(x: size.width * 0.31, y: 12))
                }
                .frame(height: 36)

                HStack(spacing: 12) {
                    if isQuestion {
                        wordTile(p.helper, role: "小助手", tint: p.tint)
                        wordTile(p.subject, role: "主语", tint: .teal)
                        wordTile(p.rest, role: "动作/状态", tint: .green)
                    } else {
                        wordTile(p.subject.capitalized, role: "主语", tint: .teal)
                        wordTile(mode == 1 ? "(隐形 do)" : p.helper.lowercased(), role: "小助手", tint: p.tint)
                        wordTile(p.rest.replacingOccurrences(of: "?", with: "."), role: "动作/状态", tint: .green)
                    }
                    Spacer()
                }
            }
            .padding(16)
            .background(p.tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))

            Text(p.note)
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(Color.secondary)

            diagramSpeechPill(
                en: isQuestion ? p.questionEn : p.statementEn,
                zh: isQuestion ? p.zh : "陈述句对照",
                tint: p.tint,
                vm: vm
            )
        }
    }

    private func wordTile(_ text: String, role: String, tint: Color) -> some View {
        VStack(spacing: 3) {
            Text(role)
                .font(.system(size: 12, weight: .bold))
                .foregroundStyle(Color.white.opacity(0.90))
            Text(text)
                .font(.system(size: 19, weight: .bold, design: .rounded))
                .foregroundStyle(Color.white)
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 10)
        .background(tint, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

private struct NegativeShieldDiagramView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("说“不”就看谁坐阵：直接贴 not，还是召唤 don't / doesn't 盾牌")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(alignment: .top, spacing: 14) {
                shieldCard(
                    title: "强壮组 · 直接贴 not",
                    formula: "be / can  +  not",
                    desc: "不需要找帮手，口语几乎都缩写：",
                    badge: "isn't · aren't · can't",
                    en: "She isn't tired today.",
                    zh: "她今天不累。",
                    tint: .teal
                )
                shieldCard(
                    title: "普通动词 · 请盾牌挡前面",
                    formula: "don't / doesn't  +  原形",
                    desc: "盾牌吸收了三单 -s，后面动词立刻脱回原形！",
                    badge: "doesn't like ✗ likes",
                    en: "He doesn't drink coffee.",
                    zh: "他不喝咖啡。",
                    tint: .orange
                )
            }
        }
    }

    private func shieldCard(
        title: String,
        formula: String,
        desc: String,
        badge: String,
        en: String,
        zh: String,
        tint: Color
    ) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Label(title, systemImage: "shield.lefthalf.filled")
                .font(.system(size: 15.5, weight: .bold, design: .rounded))
                .foregroundStyle(tint)
            Text(formula)
                .font(.system(size: 19, weight: .bold, design: .rounded))
                .foregroundStyle(Color.primary)
            Text(desc)
                .font(.system(size: 14.5))
                .foregroundStyle(Color.secondary)
            Text(badge)
                .font(.system(size: 13.5, weight: .bold))
                .foregroundStyle(tint)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(tint.opacity(0.14), in: Capsule())
            diagramSpeechPill(en: en, zh: zh, tint: tint, vm: vm)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

private struct PassiveSpotlightDiagramView: View {
    @Bindable var vm: AppViewModel
    @State private var isPassive: Bool = true

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("聚光灯切换：把“受害者 / 物品”推到句首当主角！")
                    .font(.system(size: 16, weight: .semibold, design: .rounded))
                Spacer()
                Button {
                    withAnimation(.spring(response: 0.42, dampingFraction: 0.72)) {
                        isPassive.toggle()
                    }
                    vm.speak(isPassive ? "My bike was stolen yesterday." : "Someone stole my bike yesterday.")
                } label: {
                    Label(isPassive ? "切换为主动" : "聚光灯切到被动", systemImage: "light.max")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .indigo, prominent: true))
            }

            HStack(spacing: 12) {
                if isPassive {
                    spotlightChip("My bike", tag: "主角 (承受者)", tint: .green, glowing: true)
                    Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                    spotlightChip("was stolen", tag: "be + 过去分词", tint: .orange, glowing: false)
                    Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                    spotlightChip("(by someone)", tag: "可省掉不提", tint: .secondary, glowing: false)
                } else {
                    spotlightChip("Someone", tag: "主角 (动作人)", tint: .blue, glowing: true)
                    Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                    spotlightChip("stole", tag: "过去式动词", tint: .orange, glowing: false)
                    Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                    spotlightChip("my bike", tag: "承受者", tint: .green, glowing: false)
                }
                Spacer()
            }
            .padding(18)
            .background(Color.indigo.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))

            diagramSpeechPill(
                en: isPassive ? "My bike was stolen yesterday." : "Someone stole my bike yesterday.",
                zh: isPassive ? "被动口语高频：我的自行车昨天被偷了（重点是车！）" : "主动说法：昨天有人偷了我的车。",
                tint: isPassive ? .green : .blue,
                vm: vm
            )
        }
    }

    private func spotlightChip(_ text: String, tag: String, tint: Color, glowing: Bool) -> some View {
        VStack(spacing: 4) {
            Text(tag)
                .font(.system(size: 12.5, weight: .bold))
                .foregroundStyle(Color.white.opacity(0.90))
            Text(text)
                .font(.system(size: 19, weight: .bold, design: .rounded))
                .foregroundStyle(Color.white)
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 12)
        .background(tint, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: glowing ? tint.opacity(0.45) : .clear, radius: 12, y: 4)
        .scaleEffect(glowing ? 1.04 : 1.0)
    }
}

private struct ReportedBackshiftDiagramView: View {
    @Bindable var vm: AppViewModel

    private let rows: [(direct: String, arrow: String, reported: String, en: String, zh: String, tint: Color)] = [
        ("I am busy.", "倒退一格", "was busy", "He said he was busy.", "他说他很忙。", .blue),
        ("I will call you.", "倒退一格", "would call", "She said she would call me.", "她说她会给我打电话。", .indigo),
        ("I can help.", "倒退一格", "could help", "He said he could help.", "他说他能帮忙。", .purple),
        ("Open the door.", "转述指令", "told me to ...", "She told me to open the door.", "她叫我把门打开。", .orange),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("把现场原话“往昨天倒带一格”——时态跟着说话人往左退")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                Button {
                    vm.speak(row.en)
                } label: {
                    HStack(spacing: 12) {
                        Text("“\(row.direct)”")
                            .font(.system(size: 15.5, weight: .medium))
                            .foregroundStyle(Color.secondary)
                            .frame(width: 150, alignment: .leading)

                        HStack(spacing: 4) {
                            Image(systemName: "backward.fill")
                            Text(row.arrow)
                        }
                        .font(.system(size: 12.5, weight: .bold))
                        .foregroundStyle(row.tint)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(row.tint.opacity(0.14), in: Capsule())

                        VStack(alignment: .leading, spacing: 2) {
                            Text(row.en)
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(Color.primary)
                            Text(row.zh)
                                .font(.system(size: 14))
                                .foregroundStyle(Color.secondary)
                        }
                        Spacer()
                        Image(systemName: "speaker.wave.2.fill")
                            .foregroundStyle(row.tint)
                    }
                    .padding(12)
                    .background(row.tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .buttonStyle(.plain)
                .handCursor()
            }
        }
    }
}

private struct ImperativeSwitchDiagramView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("主语 (You) 隐身，动词直接打头阵发指令")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 10) {
                Text("(You)")
                    .font(.system(size: 18, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.secondary)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .overlay(
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .strokeBorder(Color.secondary.opacity(0.45), style: StrokeStyle(lineWidth: 2, dash: [5, 4]))
                    )
                Text("隐形省掉")
                    .font(.system(size: 13.5))
                    .foregroundStyle(Color.secondary)
                Image(systemName: "arrow.right")
                    .foregroundStyle(Color.teal)
                Text("动词原形开头！")
                    .font(.system(size: 18, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.white)
                    .padding(.horizontal, 18)
                    .padding(.vertical, 10)
                    .background(Color.teal, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                Spacer()
            }

            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 8) {
                    Label("绿灯 · 建议 / 礼貌指令", systemImage: "checkmark.circle.fill")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(Color.green)
                    diagramSpeechPill(en: "Always save your work.", zh: "记得随时保存进度。", tint: .green, vm: vm)
                    diagramSpeechPill(en: "Please wait a moment.", zh: "请稍等一下。（加 Please 更礼貌）", tint: .teal, vm: vm)
                }
                VStack(alignment: .leading, spacing: 8) {
                    Label("红灯 · 禁止 / 警告", systemImage: "xmark.octagon.fill")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(Color.red)
                    diagramSpeechPill(en: "Don't press that button!", zh: "别按那个按钮！", tint: .red, vm: vm)
                    diagramSpeechPill(en: "Never share your password.", zh: "绝不要泄露密码。", tint: .orange, vm: vm)
                }
            }
        }
    }
}

// MARK: - Archetype 7: Pairing Boards & Matching Trees

struct PairingTreeDiagramView: View {
    @Bindable var vm: AppViewModel
    let topicID: String

    var body: some View {
        switch topicID {
        case "be-verb":
            BeVerbIslandsView(vm: vm)
        case "a-an":
            AAnSoundSwitchView(vm: vm)
        case "plural-nouns":
            PluralRulesGridView(vm: vm)
        case "pronouns":
            PronounFlowDiagramView(vm: vm)
        case "possessives":
            PossessiveBalanceView(vm: vm)
        case "there-is-are":
            ThereIsAreRadarView(vm: vm)
        case "countable-uncountable":
            CountableSplitDiagramView(vm: vm)
        default:
            BeVerbIslandsView(vm: vm)
        }
    }
}

private struct BeVerbIslandsView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("三座专属配对岛——顺嘴缩读，口语才够地道")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 12) {
                islandCard(subject: "I", verb: "am", short: "I'm", en: "I'm ready to go.", zh: "我准备好出发了。", tint: .blue)
                islandCard(subject: "He / She / It", verb: "is", short: "He's / It's", en: "She's really friendly.", zh: "她人真的超友好。", tint: .orange)
                islandCard(subject: "You / We / They", verb: "are", short: "You're / They're", en: "They're from Canada.", zh: "他们来自加拿大。", tint: .green)
            }
        }
    }

    private func islandCard(subject: String, verb: String, short: String, en: String, zh: String, tint: Color) -> some View {
        Button { vm.speak(en) } label: {
            VStack(spacing: 8) {
                Text(subject)
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.primary)
                Image(systemName: "arrow.down")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(tint)
                Text(verb)
                    .font(.system(size: 28, weight: .heavy, design: .rounded))
                    .foregroundStyle(Color.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 8)
                    .background(tint, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                Text("缩读：\(short)")
                    .font(.system(size: 13.5, weight: .bold))
                    .foregroundStyle(tint)
                Text(en)
                    .font(.system(size: 14.5, weight: .semibold))
                    .foregroundStyle(Color.primary)
                    .multilineTextAlignment(.center)
                Text(zh)
                    .font(.system(size: 13.5))
                    .foregroundStyle(Color.secondary)
            }
            .padding(14)
            .frame(maxWidth: .infinity)
            .background(tint.opacity(0.07), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct AAnSoundSwitchView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Label("用耳朵听第一个音素，不要用眼睛看首字母！", systemImage: "ear.fill")
                .font(.system(size: 16, weight: .bold, design: .rounded))
                .foregroundStyle(Color.purple)

            HStack(alignment: .top, spacing: 14) {
                soundBox(
                    article: "a",
                    rule: "辅音音素开头",
                    samples: [("a book", "一本书"), ("a coffee", "一杯咖啡"), ("a university", "⚠️ 读 /ju:/ 是辅音！")],
                    tint: .blue
                )
                soundBox(
                    article: "an",
                    rule: "元音音素开头",
                    samples: [("an apple", "一个苹果"), ("an idea", "一个主意"), ("an hour", "⚠️ h 不发音，听元音！")],
                    tint: .orange
                )
            }
        }
    }

    private func soundBox(article: String, rule: String, samples: [(String, String)], tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Text(article)
                    .font(.system(size: 32, weight: .heavy, design: .rounded))
                    .foregroundStyle(Color.white)
                    .frame(width: 58, height: 50)
                    .background(tint, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                VStack(alignment: .leading, spacing: 2) {
                    Text(rule).font(.system(size: 16, weight: .bold)).foregroundStyle(tint)
                    Text("点击任意词听读音").font(.system(size: 13.5)).foregroundStyle(Color.secondary)
                }
            }
            ForEach(Array(samples.enumerated()), id: \.offset) { _, s in
                diagramSpeechPill(en: s.0, zh: s.1, tint: tint, vm: vm)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

private struct PluralRulesGridView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("名词变复数 4 条主干道——开口时把尾音 -s 清晰带出来")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ruleTile("直接 + s", "book → books", "two books", "绝大多数名词", .blue)
                ruleTile("嘶音 + es", "box → boxes", "two boxes", "结尾 s / x / ch / sh", .teal)
                ruleTile("辅音+y → ies", "city → cities", "big cities", "去 y 变 ies", .orange)
                ruleTile("不规则特例", "child → children", "three children", "man→men · foot→feet", .purple)
            }
        }
    }

    private func ruleTile(_ title: String, _ change: String, _ speak: String, _ note: String, _ tint: Color) -> some View {
        Button { vm.speak(speak) } label: {
            VStack(alignment: .leading, spacing: 6) {
                Text(title).font(.system(size: 15, weight: .bold)).foregroundStyle(tint)
                Text(change).font(.system(size: 20, weight: .bold, design: .rounded)).foregroundStyle(Color.primary)
                HStack {
                    Text(note).font(.system(size: 13.5)).foregroundStyle(Color.secondary)
                    Spacer()
                    Image(systemName: "speaker.wave.2.fill").foregroundStyle(tint)
                }
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct PronounFlowDiagramView: View {
    @Bindable var vm: AppViewModel

    private let pairs: [(sub: String, obj: String, en: String, zh: String, tint: Color)] = [
        ("I", "me", "Please call me later.", "请晚点打给我。", .blue),
        ("He", "him", "I met him yesterday.", "我昨天见了他。", .teal),
        ("She", "her", "Tell her the good news.", "把好消息告诉她。", .pink),
        ("We", "us", "Come join us tonight!", "今晚来加入我们！", .orange),
        ("They", "them", "I really like them.", "我真的很喜欢他们。", .purple),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("主格（干活的）").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.blue).frame(width: 110)
                Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                Text("动词桥梁").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.orange).frame(width: 90)
                Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                Text("宾格（接活的）").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.purple)
                Spacer()
            }

            ForEach(Array(pairs.enumerated()), id: \.offset) { _, p in
                Button { vm.speak(p.en) } label: {
                    HStack(spacing: 12) {
                        Text(p.sub)
                            .font(.system(size: 18, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.white)
                            .frame(width: 68)
                            .padding(.vertical, 6)
                            .background(Color.blue, in: RoundedRectangle(cornerRadius: 10))
                        Image(systemName: "arrow.right").foregroundStyle(Color.secondary)
                        Text(p.obj)
                            .font(.system(size: 18, weight: .bold, design: .rounded))
                            .foregroundStyle(Color.white)
                            .frame(width: 68)
                            .padding(.vertical, 6)
                            .background(p.tint, in: RoundedRectangle(cornerRadius: 10))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(p.en).font(.system(size: 16, weight: .semibold)).foregroundStyle(Color.primary)
                            Text(p.zh).font(.system(size: 14)).foregroundStyle(Color.secondary)
                        }
                        Spacer()
                        Image(systemName: "speaker.wave.2").foregroundStyle(p.tint)
                    }
                    .padding(10)
                    .background(p.tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 12))
                }
                .buttonStyle(.plain)
                .handCursor()
            }
        }
    }
}

private struct PossessiveBalanceView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("左右天平口诀：后面带名词用左边，独自扛全场用右边")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(alignment: .top, spacing: 14) {
                balanceSide(
                    title: "形容词性 · 必须带名词",
                    pairs: "my · your · his · her · their",
                    en: "This is my phone.",
                    zh: "这是我的手机。（后面有 phone）",
                    tint: .blue
                )
                balanceSide(
                    title: "名词性 · 单独站得住",
                    pairs: "mine · yours · his · hers · theirs",
                    en: "This phone is mine.",
                    zh: "这部手机是我的。（后面没东西）",
                    tint: .green
                )
            }
            diagramSpeechPill(en: "Tom's laptop is on the desk.", zh: "人名加 ’s 表示“……的”：汤姆的笔记本", tint: .orange, vm: vm)
        }
    }

    private func balanceSide(title: String, pairs: String, en: String, zh: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title).font(.system(size: 15.5, weight: .bold)).foregroundStyle(tint)
            Text(pairs).font(.system(size: 16.5, weight: .bold, design: .rounded)).foregroundStyle(Color.primary)
            diagramSpeechPill(en: en, zh: zh, tint: tint, vm: vm)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.07), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

private struct ThereIsAreRadarView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("英语报“某处有”像雷达扫描：先发信号 There is / are，再报地点")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 14) {
                radarTile(
                    signal: "There is",
                    target: "1 个 / 不可数",
                    en: "There is a cafe near here.",
                    zh: "这附近有家咖啡店。",
                    tint: .teal
                )
                radarTile(
                    signal: "There are",
                    target: "2 个及以上",
                    en: "There are two banks on this street.",
                    zh: "这条街上有两家银行。",
                    tint: .purple
                )
            }

            HStack(spacing: 10) {
                Label("切忌中式直译：Here have a cafe", systemImage: "xmark.circle.fill")
                    .font(.system(size: 14.5, weight: .bold))
                    .foregroundStyle(Color.red)
                Spacer()
                Text("永远听后面那个物品决定 is / are！")
                    .font(.system(size: 14.5, weight: .medium))
                    .foregroundStyle(Color.secondary)
            }
            .padding(10)
            .background(Color.red.opacity(0.07), in: RoundedRectangle(cornerRadius: 10))
        }
    }

    private func radarTile(signal: String, target: String, en: String, zh: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: "dot.radiowaves.left.and.right").foregroundStyle(tint)
                Text(signal).font(.system(size: 22, weight: .bold, design: .rounded)).foregroundStyle(tint)
                Spacer()
                Text(target).font(.system(size: 13.5, weight: .bold)).foregroundStyle(tint)
                    .padding(.horizontal, 10).padding(.vertical, 3)
                    .background(tint.opacity(0.14), in: Capsule())
            }
            diagramSpeechPill(en: en, zh: zh, tint: tint, vm: vm)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

private struct CountableSplitDiagramView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("一秒区分法：“能一颗颗数苹果” vs “只能整杯倒水”")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(alignment: .top, spacing: 14) {
                splitColumn(
                    icon: "circle.grid.3x3.fill",
                    title: "可数名词 · 数苹果",
                    words: "many · a few · a / an",
                    en: "I have a few questions.",
                    zh: "我有几个问题。（能 1 个 2 个数）",
                    tint: .green
                )
                splitColumn(
                    icon: "drop.fill",
                    title: "不可数名词 · 倒水流",
                    words: "much · a little（water / time / money）",
                    en: "I don't have much time.",
                    zh: "我时间不多了。（不能加 s）",
                    tint: .blue
                )
            }

            HStack(spacing: 10) {
                Label("万能救急桥：", systemImage: "lifepreserver.fill")
                    .font(.system(size: 14.5, weight: .bold))
                    .foregroundStyle(Color.orange)
                Text("a lot of / some（肯定句） · any（否定/疑问句）—— 可数不可数都能接！")
                    .font(.system(size: 14.5, weight: .medium))
                    .foregroundStyle(Color.primary)
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.orange.opacity(0.09), in: RoundedRectangle(cornerRadius: 12))
        }
    }

    private func splitColumn(icon: String, title: String, words: String, en: String, zh: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Label(title, systemImage: icon)
                .font(.system(size: 16, weight: .bold, design: .rounded))
                .foregroundStyle(tint)
            Text(words)
                .font(.system(size: 15, weight: .bold))
                .foregroundStyle(Color.primary)
            diagramSpeechPill(en: en, zh: zh, tint: tint, vm: vm)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

// MARK: - Archetype 8: Branch & Intent Flow Diagrams

struct BranchFlowDiagramView: View {
    @Bindable var vm: AppViewModel
    let topicID: String

    var body: some View {
        switch topicID {
        case "modal-can":
            ModalCanFanView(vm: vm)
        case "like-want-need":
            DesireLadderView(vm: vm)
        case "first-conditional":
            ConditionalTrackView(vm: vm, isSecond: false)
        case "second-conditional":
            ConditionalTrackView(vm: vm, isSecond: true)
        case "relative-clauses":
            RelativeTagView(vm: vm)
        case "gerund-vs-infinitive":
            GerundInfinitiveTrackView(vm: vm)
        case "connectors-contrast":
            ContrastTicketsView(vm: vm)
        case "wish-if-only":
            WishMirrorView(vm: vm)
        default:
            ModalCanFanView(vm: vm)
        }
    }
}

private struct ModalCanFanView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("can 的三大超能力——记住后面永远接“裸奔动词原形”")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 12) {
                fanCard("能力", "会做某事", "I can speak English.", "我会说英语。", .blue, "figure.walk")
                fanCard("许可", "允许 / 可以", "You can sit here.", "你可以坐这里。", .green, "checkmark.seal.fill")
                fanCard("请求", "礼貌求助", "Can you help me?", "能帮我一下吗？", .orange, "hand.raised.fill")
            }
        }
    }

    private func fanCard(_ tag: String, _ desc: String, _ en: String, _ zh: String, _ tint: Color, _ icon: String) -> some View {
        Button { vm.speak(en) } label: {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: icon).foregroundStyle(tint)
                    Text(tag).font(.system(size: 16, weight: .bold, design: .rounded)).foregroundStyle(tint)
                    Spacer()
                    Text(desc).font(.system(size: 13.5)).foregroundStyle(Color.secondary)
                }
                Text(en).font(.system(size: 16.5, weight: .bold, design: .rounded)).foregroundStyle(Color.primary)
                Text(zh).font(.system(size: 14)).foregroundStyle(Color.secondary)
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct DesireLadderView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("情绪需求温度阶梯——接动作时中间架桥 to（口语 wanna）")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(alignment: .bottom, spacing: 14) {
                stepCard("like", "日常喜欢 · 轻松", "I like music.", 0.45, .teal)
                stepCard("want", "心里想要 · 渴望", "I want to rest.", 0.72, .orange)
                stepCard("need", "不得不做 · 刚需", "I need to leave now.", 1.0, .red)
            }
        }
    }

    private func stepCard(_ word: String, _ desc: String, _ en: String, _ heat: Double, _ tint: Color) -> some View {
        Button { vm.speak(en) } label: {
            VStack(alignment: .leading, spacing: 8) {
                Text(word).font(.system(size: 24, weight: .heavy, design: .rounded)).foregroundStyle(tint)
                Text(desc).font(.system(size: 13.5, weight: .semibold)).foregroundStyle(Color.secondary)
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.primary.opacity(0.08))
                        Capsule().fill(tint).frame(width: geo.size.width * heat)
                    }
                }
                .frame(height: 10)
                Text(en).font(.system(size: 15.5, weight: .bold)).foregroundStyle(Color.primary)
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(tint.opacity(0.07), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct ConditionalTrackView: View {
    @Bindable var vm: AppViewModel
    let isSecond: Bool

    var body: some View {
        let tint: Color = isSecond ? .purple : .indigo
        VStack(alignment: .leading, spacing: 14) {
            Text(isSecond ? "平行宇宙假设轨道：动词往过去退一格，表示“只是假设”" : "现实因果轨道：铁律——If 门里绝对不塞 will！")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 12) {
                trackBox(
                    tag: isSecond ? "假设门 · If + 过去式" : "条件门 · If + 现在时",
                    text: isSecond ? "If I had more time," : "If it rains tomorrow,",
                    warn: isSecond ? "be 动词常统一用 were" : "禁止说 If it will rain!",
                    tint: tint
                )
                Image(systemName: "arrow.right.circle.fill")
                    .font(.system(size: 24))
                    .foregroundStyle(tint)
                trackBox(
                    tag: isSecond ? "平行结果 · would + 原形" : "现实结果 · will + 原形",
                    text: isSecond ? "I would travel the world." : "I will stay at home.",
                    warn: isSecond ? "If I were you... 给建议神句" : "will 留给结果通道",
                    tint: .green
                )
            }

            diagramSpeechPill(
                en: isSecond ? "If I had more time, I would travel the world." : "If it rains tomorrow, I will stay at home.",
                zh: isSecond ? "如果我有更多时间，我就会环游世界。（但现实没那么多时间）" : "如果明天下雨，我就待在家里。",
                tint: tint,
                vm: vm
            )
        }
    }

    private func trackBox(tag: String, text: String, warn: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(tag).font(.system(size: 13.5, weight: .bold)).foregroundStyle(tint)
            Text(text).font(.system(size: 18, weight: .bold, design: .rounded)).foregroundStyle(Color.primary)
            Text(warn).font(.system(size: 13.5)).foregroundStyle(Color.secondary)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

private struct RelativeTagView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("老外说话习惯：先抛出人或物，再在后面挂“放大镜补充标签”")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            VStack(spacing: 10) {
                tagRow(noun: "the teacher", badge: "who / that", tail: "helped me yesterday", en: "The teacher who helped me yesterday is kind.", zh: "昨天帮过我的那位老师人很好。（修饰人）", tint: .blue)
                tagRow(noun: "the book", badge: "which / that", tail: "I bought online", en: "The book which I bought online arrived today.", zh: "我在网上买的那本书今天到了。（修饰物）", tint: .purple)
            }
        }
    }

    private func tagRow(noun: String, badge: String, tail: String, en: String, zh: String, tint: Color) -> some View {
        Button { vm.speak(en) } label: {
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 8) {
                    Text(noun)
                        .font(.system(size: 17, weight: .bold, design: .rounded))
                        .padding(.horizontal, 12).padding(.vertical, 6)
                        .background(tint, in: RoundedRectangle(cornerRadius: 10))
                        .foregroundStyle(Color.white)
                    Image(systemName: "magnifyingglass").foregroundStyle(tint)
                    Text(badge)
                        .font(.system(size: 15, weight: .bold))
                        .padding(.horizontal, 10).padding(.vertical, 5)
                        .background(tint.opacity(0.16), in: Capsule())
                        .foregroundStyle(tint)
                    Text(tail)
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(Color.primary)
                    Spacer()
                    Image(systemName: "speaker.wave.2.fill").foregroundStyle(tint)
                }
                Text(zh).font(.system(size: 14.5)).foregroundStyle(Color.secondary)
            }
            .padding(14)
            .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct GerundInfinitiveTrackView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("双轨车站：体验过的过程圆环 (doing) vs 射向未来的箭头 (to do)")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 8) {
                    Label("doing · 享受 / 结束的过程", systemImage: "arrow.triangle.2.circlepath.circle.fill")
                        .font(.system(size: 15.5, weight: .bold)).foregroundStyle(Color.teal)
                    Text("enjoy · finish · avoid · keep · mind")
                        .font(.system(size: 15, weight: .bold, design: .rounded))
                    diagramSpeechPill(en: "I enjoy learning new words.", zh: "我享受学习新单词的过程。", tint: .teal, vm: vm)
                }
                .padding(14).frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.teal.opacity(0.07), in: RoundedRectangle(cornerRadius: 16))

                VStack(alignment: .leading, spacing: 8) {
                    Label("to do · 瞄准未来的目标", systemImage: "arrow.up.right.circle.fill")
                        .font(.system(size: 15.5, weight: .bold)).foregroundStyle(Color.indigo)
                    Text("want · decide · plan · hope · need")
                        .font(.system(size: 15, weight: .bold, design: .rounded))
                    diagramSpeechPill(en: "I decided to wake up early.", zh: "我决定以后早起。", tint: .indigo, vm: vm)
                }
                .padding(14).frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.indigo.opacity(0.07), in: RoundedRectangle(cornerRadius: 16))
            }
        }
    }
}

private struct ContrastTicketsView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("三张“虽然 / 但是”通行证——看后面接什么决定选哪张")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 12) {
                ticket("although", "+ 完整句子", "Although it rained, we went out.", "虽然下雨，但我们还是出门了。", .blue)
                ticket("despite", "+ 名词 / doing", "Despite the rain, we went out.", "尽管下雨，我们还是出门了。", .orange)
                ticket("However,", "+ 另起新句", "It rained. However, we went out.", "下雨了。不过我们还是出门了。", .purple)
            }
        }
    }

    private func ticket(_ word: String, _ rule: String, _ en: String, _ zh: String, _ tint: Color) -> some View {
        Button { vm.speak(en) } label: {
            VStack(alignment: .leading, spacing: 7) {
                Text(word).font(.system(size: 20, weight: .heavy, design: .rounded)).foregroundStyle(tint)
                Text(rule).font(.system(size: 13.5, weight: .bold)).foregroundStyle(Color.white)
                    .padding(.horizontal, 10).padding(.vertical, 3)
                    .background(tint, in: Capsule())
                Text(en).font(.system(size: 14.5, weight: .semibold)).foregroundStyle(Color.primary)
                Text(zh).font(.system(size: 13.5)).foregroundStyle(Color.secondary)
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(tint.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
        }
        .buttonStyle(.plain)
        .handCursor()
    }
}

private struct WishMirrorView: View {
    @Bindable var vm: AppViewModel

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("时光倒流镜：每想表达一层“遗憾”，就把时态往左拉一格")
                .font(.system(size: 16, weight: .semibold, design: .rounded))

            HStack(spacing: 14) {
                mirrorCard(
                    label: "对现在的遗憾",
                    shift: "往左 1 格 → 过去式",
                    en: "I wish I had more free time.",
                    zh: "真希望我现在有更多空闲时间。",
                    tint: .indigo
                )
                mirrorCard(
                    label: "对过去的后悔",
                    shift: "往左 2 格 → had done",
                    en: "I wish I had studied harder.",
                    zh: "真后悔我当初没再努力一点。",
                    tint: .pink
                )
            }
        }
    }

    private func mirrorCard(label: String, shift: String, en: String, zh: String, tint: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(label).font(.system(size: 15.5, weight: .bold)).foregroundStyle(tint)
                Spacer()
                Text(shift).font(.system(size: 12.5, weight: .bold)).foregroundStyle(tint)
                    .padding(.horizontal, 8).padding(.vertical, 3)
                    .background(tint.opacity(0.14), in: Capsule())
            }
            diagramSpeechPill(en: en, zh: zh, tint: tint, vm: vm)
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(tint.opacity(0.06), in: RoundedRectangle(cornerRadius: 16))
    }
}
