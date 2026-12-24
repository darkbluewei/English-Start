import AudioSpeechKit
import DomainCore
import SwiftUI

private func seededSlice<T>(_ items: [T], count: Int, seed: Int) -> [T] {
    guard !items.isEmpty, count > 0 else { return [] }
    let start = abs(seed * 7) % items.count
    var out: [T] = []
    for i in 0..<min(count, items.count) {
        out.append(items[(start + i * 3) % items.count])
    }
    return out
}

private func deterministicSortKey(_ text: String, salt: Int, modulus: Int) -> Int {
    var sum = 0
    for byte in text.utf8 {
        sum = sum &+ Int(byte)
    }
    return abs(sum &+ salt) % max(1, modulus)
}

// MARK: 1. 单词记忆翻牌
struct MemoryFlipGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    private struct Card: Identifiable {
        let id: String
        let pairId: String
        let text: String
        let isEnglish: Bool
    }

    @State private var cards: [Card] = []
    @State private var revealed: [String] = []
    @State private var matched: Set<String> = []
    @State private var locked: Bool = false

    var body: some View {
        VStack(spacing: 16) {
            Text("翻开英文单词与对应中文释义完成配对（已配对 \(matched.count) / 6）")
                .font(.subheadline)
                .foregroundStyle(.secondary)

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 130), spacing: 12)], spacing: 12) {
                ForEach(cards) { card in
                    let isMatched = matched.contains(card.pairId)
                    let isOpen = isMatched || revealed.contains(card.id)
                    Button {
                        tapCard(card)
                    } label: {
                        Text(isOpen ? card.text : "?")
                            .font(isOpen ? .headline : .largeTitle.bold())
                            .multilineTextAlignment(.center)
                            .frame(maxWidth: .infinity, minHeight: 84)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(isMatched ? .green : (isOpen ? (card.isEnglish ? .blue : .orange) : .secondary.opacity(0.4)))
                    .disabled(isMatched || locked)
                }
            }
            .frame(maxWidth: 640)
        }
        .padding(20)
        .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
        .onAppear(perform: setup)
    }

    private func setup() {
        let words = seededSlice(vm.allVocabWords, count: 6, seed: seed)
        var deck: [Card] = []
        for w in words {
            deck.append(Card(id: "\(w.id)_en", pairId: w.id, text: w.word, isEnglish: true))
            deck.append(Card(id: "\(w.id)_zh", pairId: w.id, text: "\(w.emoji) \(w.meaning)", isEnglish: false))
        }
        let salt = seed * 19
        cards = deck.sorted { a, b in
            deterministicSortKey(a.id, salt: salt, modulus: 41) < deterministicSortKey(b.id, salt: salt, modulus: 41)
        }
    }

    private func tapCard(_ card: Card) {
        guard !revealed.contains(card.id), !matched.contains(card.pairId) else { return }
        if card.isEnglish { vm.speak(card.text) }
        revealed.append(card.id)
        if revealed.count == 2 {
            guard let c1 = cards.first(where: { $0.id == revealed[0] }),
                  let c2 = cards.first(where: { $0.id == revealed[1] }) else { return }
            if c1.pairId == c2.pairId {
                matched.insert(c1.pairId)
                revealed = []
                onAddScore(20)
                vm.sfx.play(.correct)
                if matched.count >= max(1, cards.count / 2) {
                    onFinish()
                }
            } else {
                locked = true
                vm.sfx.play(.wrong)
                Task { @MainActor in
                    try? await Task.sleep(for: .milliseconds(650))
                    revealed = []
                    locked = false
                }
            }
        }
    }
}

// MARK: 2. 听力迷宫
struct ListeningMazeGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    private struct Step: Identifiable {
        let id: Int
        let prompt: String
        let hint: String
        let options: [String]
        let answer: Int
    }

    private let steps: [Step] = [
        Step(id: 0, prompt: "Turn left at the coffee shop.", hint: "听到地点后选出正确方向", options: ["向左去咖啡店", "向右去医院", "直走去机场"], answer: 0),
        Step(id: 1, prompt: "Go straight and take the second door on the right.", hint: "注意数字和左右", options: ["左转第一扇门", "直走后右侧第二扇门", "往回走"], answer: 1),
        Step(id: 2, prompt: "The exit is behind the blue library.", hint: "注意方位词 behind", options: ["红色银行前面", "蓝色图书馆后面", "绿色公园里面"], answer: 1),
        Step(id: 3, prompt: "Walk past the bridge and stop near the fountain.", hint: "关注 stop near", options: ["在桥上停下", "过桥后在喷泉旁停下", "绕回起点"], answer: 1),
        Step(id: 4, prompt: "Open the golden gate beside the tall tower.", hint: "找到最终出口大门", options: ["高塔旁的金色大门", "地下室的小窗", "车站旁边的矮墙"], answer: 0),
    ]

    @State private var index: Int = 0
    @State private var feedback: String?

    var body: some View {
        let current = steps[min(index, steps.count - 1)]
        VStack(spacing: 18) {
            Text("迷宫关卡：\(index + 1) / \(steps.count)").font(.callout.monospacedDigit()).foregroundStyle(.secondary)
            ProgressView(value: Double(index), total: Double(steps.count)).frame(maxWidth: 420)
            Button { vm.speak(current.prompt, slowOverride: false) } label: {
                Label("播放方向指令", systemImage: "speaker.wave.3.fill")
                    .font(.title3.weight(.semibold))
                    .padding(.horizontal, 18)
                    .padding(.vertical, 8)
            }
            .buttonStyle(.borderedProminent)
            Text(current.hint).font(.caption).foregroundStyle(.secondary)

            HStack(spacing: 12) {
                ForEach(Array(current.options.enumerated()), id: \.offset) { idx, opt in
                    Button(opt) {
                        if idx == current.answer {
                            onAddScore(25)
                            vm.sfx.play(.correct)
                            feedback = "走对了！\(current.prompt)"
                            if index + 1 >= steps.count {
                                onFinish()
                            } else {
                                index += 1
                            }
                        } else {
                            vm.sfx.play(.wrong)
                            feedback = "方向偏了，再听一遍指令试试"
                        }
                    }
                    .buttonStyle(.bordered)
                    .controlSize(.large)
                }
            }
            if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.blue) }
        }
        .padding(28)
        .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
        .onAppear { vm.speak(current.prompt) }
    }
}

// MARK: 3. 造句工厂
struct SentenceFactoryGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var round: Int = 0
    @State private var built: [String] = []
    @State private var feedback: String?

    private var targets: [PhraseItem] {
        let short = vm.allPhrases.filter {
            let wc = $0.en.split(separator: " ").count
            return wc >= 3 && wc <= 6
        }
        return seededSlice(short.isEmpty ? vm.allPhrases : short, count: 5, seed: seed)
    }

    var body: some View {
        let list = targets
        Group {
            if list.isEmpty {
                ContentUnavailableView("暂无短语数据", systemImage: "hammer")
            } else {
                let target = list[min(round, list.count - 1)]
                let cleaned = target.en
                    .replacingOccurrences(of: ".", with: "")
                    .replacingOccurrences(of: "!", with: "")
                    .replacingOccurrences(of: "?", with: "")
                let tokens: [String] = cleaned.split(separator: " ").map(String.init)
                let salt = round * 13 + seed
                let bank: [String] = tokens.sorted { a, b in
                    deterministicSortKey(a, salt: salt, modulus: 29) < deterministicSortKey(b, salt: salt, modulus: 29)
                }

                VStack(spacing: 16) {
                    Text("第 \(round + 1) / \(list.count) 句 · 请按语序拼接：").font(.callout).foregroundStyle(.secondary)
                    Text(target.zh).font(.title2.bold())
                    Text(built.isEmpty ? "点击下方词块拼句…" : built.joined(separator: " "))
                        .font(.title3.weight(.semibold))
                        .frame(minHeight: 36)
                        .foregroundStyle(built.isEmpty ? .tertiary : .blue)

                    HStack(spacing: 8) {
                        ForEach(Array(bank.enumerated()), id: \.offset) { _, word in
                            Button(word) { built.append(word); vm.sfx.play(.tap) }
                                .buttonStyle(.bordered)
                        }
                    }

                    HStack(spacing: 12) {
                        Button("清空") { built = [] }
                        Button("提交检验") {
                            let ok = built.map { $0.lowercased() } == tokens.map { $0.lowercased() }
                            if ok {
                                onAddScore(25)
                                vm.sfx.play(.correct)
                                vm.speak(target.en)
                                feedback = "✓ 拼句完美：\(target.en)"
                                built = []
                                if round + 1 >= list.count {
                                    onFinish()
                                } else {
                                    round += 1
                                }
                            } else {
                                vm.sfx.play(.wrong)
                                feedback = "语序还不对，参考：\(tokens.joined(separator: " "))"
                            }
                        }
                        .buttonStyle(.borderedProminent)
                    }
                    if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.orange) }
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
    }
}

// MARK: 4. 情景对话闯关
struct SituationQuestGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var turnIdx: Int = 0
    @State private var feedback: String?

    private var activeScenario: ScenarioItem? {
        let withTurns = (vm.bundle?.scenarios ?? []).filter { !$0.interactiveTurns.isEmpty }
        return withTurns.isEmpty ? nil : withTurns[abs(seed) % withTurns.count]
    }

    var body: some View {
        Group {
            if let s = activeScenario {
                let turns = s.interactiveTurns
                let turn = turns[min(turnIdx, turns.count - 1)]
                VStack(alignment: .leading, spacing: 14) {
                    Text("\(s.emoji) \(s.title) · 第 \(turnIdx + 1) / \(turns.count) 轮")
                        .font(.headline)
                    GroupBox(s.roleA) {
                        HStack {
                            VStack(alignment: .leading) {
                                Text(turn.npcLine).font(.title3.bold())
                                Text(turn.npcZh).font(.callout).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Button("听") { vm.speak(turn.npcLine) }
                        }
                    }
                    ForEach(turn.options) { opt in
                        Button {
                            vm.speak(opt.en)
                            if opt.isBest {
                                onAddScore(30)
                                vm.sfx.play(.correct)
                                feedback = "✓ \(opt.feedbackZh)"
                                if turnIdx + 1 >= turns.count {
                                    onFinish()
                                } else {
                                    turnIdx += 1
                                }
                            } else {
                                vm.sfx.play(.wrong)
                                feedback = opt.feedbackZh
                            }
                        } label: {
                            VStack(alignment: .leading) {
                                Text(opt.en).font(.headline)
                                Text(opt.zh).font(.caption).foregroundStyle(.secondary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }
                        .buttonStyle(.bordered)
                    }
                    if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.blue) }
                }
                .padding(24)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            } else {
                ContentUnavailableView("暂无情景对话关卡", systemImage: "bubble.left")
            }
        }
    }
}

// MARK: 5. 每日挑战（10题）
struct DailyChallengeGameView: View {
    @Bindable var vm: AppViewModel
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    private struct Q: Identifiable {
        let id: Int
        let tag: String
        let prompt: String
        let speakText: String?
        let options: [String]
        let answerIdx: Int
    }

    @State private var index: Int = 0
    @State private var feedback: String?
    @State private var questions: [Q] = []

    var body: some View {
        Group {
            if questions.isEmpty {
                ProgressView("正在生成今日挑战…")
            } else {
                let q = questions[min(index, questions.count - 1)]
                VStack(spacing: 16) {
                    Text("每日挑战 \(index + 1) / \(questions.count) · \(q.tag)").font(.callout.monospacedDigit()).foregroundStyle(.secondary)
                    ProgressView(value: Double(index), total: Double(questions.count)).frame(maxWidth: 460)
                    Text(q.prompt).font(.title3.bold()).multilineTextAlignment(.center)
                    if let spk = q.speakText {
                        Button("播放发音") { vm.speak(spk) }.buttonStyle(.bordered)
                    }
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                        ForEach(Array(q.options.enumerated()), id: \.offset) { idx, opt in
                            Button(opt) {
                                if idx == q.answerIdx {
                                    onAddScore(15)
                                    vm.sfx.play(.correct)
                                    feedback = "✓ 答对了！"
                                } else {
                                    vm.sfx.play(.wrong)
                                    feedback = "正确答案：\(q.options[q.answerIdx])"
                                }
                                if index + 1 >= questions.count {
                                    onFinish()
                                } else {
                                    index += 1
                                }
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.large)
                        }
                    }
                    .frame(maxWidth: 560)
                    if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.blue) }
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
        .onAppear(perform: buildQuestions)
    }

    private func buildQuestions() {
        let dayKey = Int(Calendar.current.ordinality(of: .day, in: .year, for: .now) ?? 1)
        var list: [Q] = []
        let vocabSlice = seededSlice(vm.allVocabWords, count: 6, seed: dayKey)
        for (i, w) in vocabSlice.prefix(4).enumerated() {
            let dist = vm.allVocabWords.filter { $0.id != w.id }.prefix(3).map(\.meaning)
            var opts = [w.meaning] + dist
            opts.sort()
            list.append(Q(id: i, tag: "高频词汇", prompt: "\(w.emoji) “\(w.word)” 的中文意思是？", speakText: w.word, options: opts, answerIdx: opts.firstIndex(of: w.meaning) ?? 0))
        }
        let grammars = (vm.bundle?.grammar ?? []).compactMap { g in g.exercises?.first(where: { $0.type == "choice" && ($0.options?.count ?? 0) >= 2 }) }
        for (i, ex) in seededSlice(grammars, count: 3, seed: dayKey).enumerated() {
            let opts = ex.options ?? []
            list.append(Q(id: 4 + i, tag: "语法填空", prompt: "\(ex.promptZh)\n\(ex.sentenceWithBlank ?? "")", speakText: nil, options: opts, answerIdx: opts.firstIndex(of: ex.answer) ?? 0))
        }
        let slangs = (vm.bundle?.slang ?? []).compactMap(\.quiz)
        for (i, sq) in seededSlice(slangs, count: 3, seed: dayKey).enumerated() {
            list.append(Q(id: 7 + i, tag: "俚语避坑", prompt: sq.promptZh, speakText: nil, options: sq.options, answerIdx: min(sq.answerIndex, max(0, sq.options.count - 1))))
        }
        questions = list
    }
}

// MARK: 6. 单词消消乐
struct WordMatchGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var words: [VocabItem] = []
    @State private var pickedEn: String?
    @State private var eliminated: Set<String> = []

    var body: some View {
        let salt = seed * 11
        let shuffledZh: [VocabItem] = words.sorted { a, b in
            deterministicSortKey(a.id, salt: salt, modulus: 31) < deterministicSortKey(b.id, salt: salt, modulus: 31)
        }
        VStack(spacing: 16) {
            Text("先点左侧英文，再点右侧中文快速消除（\(eliminated.count) / \(words.count)）")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            HStack(alignment: .top, spacing: 24) {
                VStack(spacing: 10) {
                    ForEach(words) { w in
                        let done = eliminated.contains(w.id)
                        Button(w.word) {
                            pickedEn = w.id
                            vm.speak(w.word)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(done ? .green : (pickedEn == w.id ? .blue : .secondary.opacity(0.35)))
                        .disabled(done)
                        .frame(maxWidth: .infinity)
                    }
                }
                .frame(maxWidth: 200)

                VStack(spacing: 10) {
                    ForEach(shuffledZh) { w in
                        let done = eliminated.contains(w.id)
                        Button("\(w.emoji) \(w.meaning)") {
                            guard let p = pickedEn else { return }
                            if p == w.id {
                                eliminated.insert(w.id)
                                pickedEn = nil
                                onAddScore(18)
                                vm.sfx.play(.correct)
                                if eliminated.count >= words.count {
                                    onFinish()
                                }
                            } else {
                                vm.sfx.play(.wrong)
                            }
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(done ? .green : .orange.opacity(0.65))
                        .disabled(done)
                        .frame(maxWidth: .infinity)
                    }
                }
                .frame(maxWidth: 220)
            }
        }
        .padding(24)
        .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
        .onAppear { words = seededSlice(vm.allVocabWords, count: 6, seed: seed) }
    }
}

// MARK: 7. 听音抓词
struct AudioCatchGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var round: Int = 0
    @State private var streak: Int = 0

    var body: some View {
        let pool = seededSlice(vm.allVocabWords, count: 8, seed: seed)
        Group {
            if pool.count < 4 {
                ContentUnavailableView("词汇不足", systemImage: "headphones")
            } else {
                let target = pool[round % pool.count]
                let opts = ([target] + pool.filter { $0.id != target.id }.prefix(3)).sorted { $0.word < $1.word }
                VStack(spacing: 18) {
                    Text("第 \(round + 1) / 8 题 · 连击 ×\(max(1, streak))").font(.callout.monospacedDigit()).foregroundStyle(.secondary)
                    Button { vm.speak(target.word) } label: {
                        Label("听发音抓词", systemImage: "speaker.wave.3.fill")
                            .font(.title3.weight(.semibold))
                            .padding(.horizontal, 20)
                            .padding(.vertical, 10)
                    }
                    .buttonStyle(.borderedProminent)

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                        ForEach(opts) { w in
                            Button(w.word) {
                                if w.id == target.id {
                                    streak += 1
                                    onAddScore(15 + streak * 3)
                                    vm.sfx.play(.correct)
                                } else {
                                    streak = 0
                                    vm.sfx.play(.wrong)
                                }
                                if round + 1 >= 8 {
                                    onFinish()
                                } else {
                                    round += 1
                                    vm.speak(pool[round % pool.count].word)
                                }
                            }
                            .buttonStyle(.bordered)
                            .controlSize(.large)
                        }
                    }
                    .frame(maxWidth: 460)
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
                .onAppear { vm.speak(target.word) }
            }
        }
    }
}

// MARK: 8. 发音小侦探
struct SoundDetectiveGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    private struct Pair: Identifiable {
        let id: Int
        let wordA: String
        let wordB: String
        let isSame: Bool
        let note: String
    }

    @State private var index: Int = 0
    @State private var pairs: [Pair] = []
    @State private var feedback: String?

    var body: some View {
        Group {
            if pairs.isEmpty {
                ProgressView()
            } else {
                let p = pairs[min(index, pairs.count - 1)]
                VStack(spacing: 18) {
                    Text("听两段发音，判断它们是同一个词还是易混词（\(index + 1) / \(pairs.count)）")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    HStack(spacing: 16) {
                        Button("播放词 A") { vm.speak(p.wordA) }.buttonStyle(.borderedProminent)
                        Button("播放词 B") { vm.speak(p.wordB) }.buttonStyle(.borderedProminent)
                    }
                    HStack(spacing: 14) {
                        Button("发音相同") { judge(guessSame: true, pair: p) }.buttonStyle(.bordered).controlSize(.large)
                        Button("易混不同词") { judge(guessSame: false, pair: p) }.buttonStyle(.bordered).controlSize(.large)
                    }
                    if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.blue) }
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
        .onAppear(perform: buildPairs)
    }

    private func buildPairs() {
        var list: [Pair] = []
        let contrast = (vm.bundle?.phonics ?? []).compactMap(\.contrastPair)
        for (i, cp) in contrast.prefix(4).enumerated() {
            list.append(Pair(id: i, wordA: cp.wordA, wordB: cp.wordB, isSame: false, note: "\(cp.wordA) vs \(cp.wordB)：\(cp.noteZh)"))
        }
        for (i, w) in seededSlice(vm.allVocabWords, count: 3, seed: seed).enumerated() {
            list.append(Pair(id: 10 + i, wordA: w.word, wordB: w.word, isSame: true, note: "两个都是 \(w.word)（\(w.meaning)）"))
        }
        pairs = list.sorted { a, b in (a.id + seed) % 13 < (b.id + seed) % 13 }
    }

    private func judge(guessSame: Bool, pair: Pair) {
        if guessSame == pair.isSame {
            onAddScore(20)
            vm.sfx.play(.correct)
            feedback = "✓ 听出来了！\(pair.note)"
        } else {
            vm.sfx.play(.wrong)
            feedback = pair.note
        }
        if index + 1 >= pairs.count {
            onFinish()
        } else {
            index += 1
        }
    }
}

// MARK: 9. 语法飞船
struct GrammarRocketGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var altitude: Int = 0
    @State private var index: Int = 0
    @State private var feedback: String?

    private var exercises: [GrammarTopicItem.Exercise] {
        let topics: [GrammarTopicItem] = vm.bundle?.grammar ?? []
        var all: [GrammarTopicItem.Exercise] = []
        for topic in topics {
            for ex in topic.exercises ?? [] {
                if ex.type == "choice", let opts = ex.options, opts.count >= 2 {
                    all.append(ex)
                }
            }
        }
        return seededSlice(all, count: 6, seed: seed)
    }

    var body: some View {
        let list = exercises
        Group {
            if list.isEmpty {
                ContentUnavailableView("暂无语法题", systemImage: "paperplane")
            } else {
                let ex = list[min(index, list.count - 1)]
                VStack(spacing: 16) {
                    Text("🚀 飞船高度：\(altitude) km · 目标 120 km").font(.headline.monospacedDigit())
                    ProgressView(value: Double(altitude), total: 120).frame(maxWidth: 420)
                    Text(ex.promptZh).font(.title3.bold())
                    if let blank = ex.sentenceWithBlank { Text(blank).font(.title3).foregroundStyle(.blue) }
                    HStack(spacing: 10) {
                        ForEach(ex.options ?? [], id: \.self) { opt in
                            Button(opt) {
                                if opt == ex.answer {
                                    altitude += 20
                                    onAddScore(20)
                                    vm.sfx.play(.correct)
                                    feedback = "🚀 推进成功！\(ex.explanationZh)"
                                } else {
                                    vm.sfx.play(.wrong)
                                    feedback = "参考答案：\(ex.answer)"
                                }
                                if index + 1 >= list.count {
                                    onFinish()
                                } else {
                                    index += 1
                                }
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(.indigo)
                        }
                    }
                    if let fb = feedback { Text(fb).font(.callout).foregroundStyle(.secondary) }
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
    }
}

// MARK: 10. 单词钓鱼
struct WordFishingGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var round: Int = 0

    var body: some View {
        let pool = seededSlice(vm.allVocabWords, count: 10, seed: seed)
        Group {
            if pool.count < 4 {
                ContentUnavailableView("词汇不足", systemImage: "drop.fill")
            } else {
                let target = pool[round % pool.count]
                let fishes = ([target] + pool.filter { $0.id != target.id }.prefix(5)).sorted { $0.word < $1.word }
                VStack(spacing: 18) {
                    Text("钓起对应意思的小鱼（\(round + 1) / 8）").font(.callout).foregroundStyle(.secondary)
                    Text("\(target.emoji) \(target.meaning)").font(.largeTitle.bold())
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12)], spacing: 12) {
                        ForEach(fishes) { f in
                            Button {
                                if f.id == target.id {
                                    onAddScore(18)
                                    vm.sfx.play(.correct)
                                    vm.speak(f.word)
                                } else {
                                    vm.sfx.play(.wrong)
                                }
                                if round + 1 >= 8 { onFinish() } else { round += 1 }
                            } label: {
                                Text("🐟 \(f.word)").font(.headline).frame(maxWidth: .infinity, minHeight: 50)
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(.cyan)
                        }
                    }
                    .frame(maxWidth: 520)
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
    }
}

// MARK: 11. 口语接力
struct SpeakingRelayGameView: View {
    @Bindable var vm: AppViewModel
    let seed: Int
    let onAddScore: (Int) -> Void
    let onFinish: () -> Void

    @State private var leg: Int = 0

    private var prompts: [PhraseItem] {
        let short = vm.allPhrases.filter { $0.en.split(separator: " ").count <= 6 }
        return seededSlice(short.isEmpty ? vm.allPhrases : short, count: 4, seed: seed)
    }

    var body: some View {
        let list = prompts
        Group {
            if list.isEmpty {
                ContentUnavailableView("暂无口语接力句子", systemImage: "mic.fill")
            } else {
                let target = list[min(leg, list.count - 1)]
                let isRec = vm.recognizer.isRecording && vm.recognizer.activeTargetID == "relay_\(leg)"
                VStack(spacing: 16) {
                    Text("口语接力第 \(leg + 1) / \(list.count) 棒").font(.callout.monospacedDigit()).foregroundStyle(.secondary)
                    Text(target.en).font(.title.bold()).multilineTextAlignment(.center)
                    Text(target.zh).font(.headline).foregroundStyle(.secondary)

                    HStack(spacing: 12) {
                        Button("听示范") { vm.speak(target.en, slowOverride: true) }.buttonStyle(.bordered)
                        Button {
                            vm.recognizer.toggleRecording(
                                targetID: "relay_\(leg)",
                                expectedText: target.en,
                                accent: vm.profile.voiceAccent
                            )
                        } label: {
                            Label(isRec ? "停止并评分" : "开口跟读", systemImage: isRec ? "stop.circle.fill" : "mic.fill")
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(isRec ? .red : .blue)
                    }

                    if let status = vm.recognizer.statusMessage {
                        Text(status).font(.callout).foregroundStyle(.blue)
                    }
                    if let res = vm.recognizer.lastScore {
                        Text("识别得分：\(res.scorePercent) 分 · \(res.ratingLabel)")
                            .font(.headline)
                            .foregroundStyle(res.scorePercent >= 60 ? .green : .orange)
                    }

                    Button("完成本棒进入下一棒") {
                        let pts = max(15, (vm.recognizer.lastScore?.scorePercent ?? 60) / 3)
                        onAddScore(pts)
                        vm.sfx.play(.correct)
                        vm.recognizer.resetResult()
                        if leg + 1 >= list.count {
                            onFinish()
                        } else {
                            leg += 1
                        }
                    }
                    .buttonStyle(.borderedProminent)
                }
                .padding(28)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 18))
            }
        }
    }
}
