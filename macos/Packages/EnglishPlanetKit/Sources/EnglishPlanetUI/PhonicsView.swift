import DomainCore
import SwiftUI

public struct PhonicsWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedRuleID: String = ""
    @State private var builderWordIndex: Int = 0
    @State private var chosenSegments: [String] = []
    @State private var builderFeedback: String?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var rules: [PhonicsRule] { vm.bundle?.phonics ?? [] }
    private var activeRule: PhonicsRule? {
        rules.first { $0.id == selectedRuleID } ?? rules.first
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("关卡 02 · 15 组自然拼读规则与拼词训练")
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.purple)
                    Text("已掌握 \(vm.profile.masteredPhonics.count) / \(max(15, rules.count)) 组规则")
                        .font(.system(size: 28, weight: .bold, design: .rounded))
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 110), spacing: 8)], spacing: 8) {
                    ForEach(rules) { rule in
                        let isActive = rule.id == (activeRule?.id ?? "")
                        let mastered = vm.profile.masteredPhonics.contains(rule.id)
                        Button {
                            selectedRuleID = rule.id
                            builderWordIndex = 0
                            chosenSegments = []
                            builderFeedback = nil
                        } label: {
                            HStack(spacing: 4) {
                                Text(rule.pattern).font(.headline.bold())
                                Text(rule.ipa).font(.caption).foregroundStyle(.white.opacity(0.85))
                                if mastered {
                                    Image(systemName: "checkmark.circle.fill").font(.caption2)
                                }
                            }
                            .frame(maxWidth: .infinity, minHeight: 34)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(isActive ? Color.purple : (mastered ? Color.green.opacity(0.75) : Color.secondary.opacity(0.35)))
                        .handCursor()
                    }
                }

                if let rule = activeRule {
                    GroupBox {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Text("\(rule.pattern)  \(rule.ipa) · \(rule.titleZh)")
                                    .font(.title3.bold())
                                Spacer()
                                if vm.profile.masteredPhonics.contains(rule.id) {
                                    Label("已掌握", systemImage: "checkmark.seal.fill")
                                        .foregroundStyle(.green)
                                } else {
                                    Button("标记本组已掌握") {
                                        Task { await vm.markPhonicsMastered(rule.id) }
                                    }
                                    .buttonStyle(.borderedProminent)
                                }
                            }
                            Text(rule.tipZh)
                                .font(.body)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(6)
                    }

                    Text("拆音例词（点击任意音块或喇叭听发音）").font(.headline)
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: 12)], spacing: 12) {
                        ForEach(rule.words) { word in
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Text("\(word.emoji) \(word.word)")
                                        .font(.title3.bold())
                                    Spacer()
                                    Button {
                                        vm.speak(word.word, slowOverride: true)
                                    } label: {
                                        Image(systemName: "speaker.wave.2.fill")
                                    }
                                    .buttonStyle(.borderless)
                                }
                                Text("\(word.ipa) · \(word.meaning)")
                                    .font(.callout)
                                    .foregroundStyle(.secondary)

                                HStack(spacing: 6) {
                                    ForEach(Array(word.segments.enumerated()), id: \.offset) { _, seg in
                                        Text(seg)
                                            .font(.callout.bold())
                                            .padding(.horizontal, 10)
                                            .padding(.vertical, 4)
                                            .background(seg == rule.pattern ? Color.purple.opacity(0.22) : Color.secondary.opacity(0.14), in: RoundedRectangle(cornerRadius: 8))
                                    }
                                }
                            }
                            .padding(16)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .hoverCard(cornerRadius: 16, tint: .purple, lift: 3, scale: 1.015)
                        }
                    }

                    if let pair = rule.contrastPair {
                        GroupBox("对比辨音（听出核心差异）") {
                            VStack(alignment: .leading, spacing: 10) {
                                HStack(spacing: 20) {
                                    Button { vm.speak(pair.wordA) } label: {
                                        VStack(alignment: .leading) {
                                            Text("\(pair.wordA) \(pair.ipaA)").font(.headline)
                                            Text(pair.meaningA).font(.caption).foregroundStyle(.secondary)
                                        }
                                        .padding(10)
                                    }
                                    .buttonStyle(.bordered)

                                    Text("vs").font(.headline).foregroundStyle(.secondary)

                                    Button { vm.speak(pair.wordB) } label: {
                                        VStack(alignment: .leading) {
                                            Text("\(pair.wordB) \(pair.ipaB)").font(.headline)
                                            Text(pair.meaningB).font(.caption).foregroundStyle(.secondary)
                                        }
                                        .padding(10)
                                    }
                                    .buttonStyle(.bordered)
                                }
                                Text(pair.noteZh).font(.callout).foregroundStyle(.secondary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }
                    }

                    if !rule.words.isEmpty {
                        let target = rule.words[builderWordIndex % rule.words.count]
                        let shuffled = target.segments.sorted { a, b in
                            let av = (a.hashValue &+ builderWordIndex * 31) & 0xFF
                            let bv = (b.hashValue &+ builderWordIndex * 31) & 0xFF
                            return av < bv
                        }

                        GroupBox("互动拼读小测：听音按顺序点击音块") {
                            VStack(alignment: .leading, spacing: 12) {
                                HStack {
                                    Button {
                                        vm.speak(target.word)
                                    } label: {
                                        Label("播放单词发音", systemImage: "speaker.wave.3.fill")
                                    }
                                    .buttonStyle(.borderedProminent)
                                    Text("释义提示：\(target.emoji) \(target.meaning)")
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                    Button("换一词") {
                                        builderWordIndex += 1
                                        chosenSegments = []
                                        builderFeedback = nil
                                    }
                                }

                                HStack(spacing: 8) {
                                    ForEach(Array(chosenSegments.enumerated()), id: \.offset) { _, seg in
                                        Text(seg)
                                            .font(.title3.bold())
                                            .padding(.horizontal, 12)
                                            .padding(.vertical, 6)
                                            .background(Color.blue.opacity(0.18), in: RoundedRectangle(cornerRadius: 8))
                                    }
                                    if chosenSegments.isEmpty {
                                        Text("点击下方音块开始拼词…")
                                            .font(.callout)
                                            .foregroundStyle(.tertiary)
                                    }
                                }
                                .frame(minHeight: 38)

                                HStack(spacing: 10) {
                                    ForEach(Array(shuffled.enumerated()), id: \.offset) { _, seg in
                                        Button(seg) {
                                            chosenSegments.append(seg)
                                            if chosenSegments.count == target.segments.count {
                                                if chosenSegments == target.segments {
                                                    builderFeedback = "拼读正确！\(target.word) \(target.ipa)"
                                                    vm.speak(target.word)
                                                    Task { await vm.markPhonicsMastered(rule.id) }
                                                } else {
                                                    builderFeedback = "顺序还差一点，正确拼法是：\(target.segments.joined(separator: " + "))"
                                                }
                                            }
                                        }
                                        .buttonStyle(.bordered)
                                        .font(.headline)
                                    }
                                    Button("重置") {
                                        chosenSegments = []
                                        builderFeedback = nil
                                    }
                                }

                                if let fb = builderFeedback {
                                    Text(fb)
                                        .font(.callout.weight(.semibold))
                                        .foregroundStyle(chosenSegments == target.segments ? .green : .orange)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(6)
                        }
                    }
                }
            }
            .padding(26)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(StudioBackdrop(tint: .purple))
    }
}
