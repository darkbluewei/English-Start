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
                                Text(rule.pattern).font(.system(size: 17, weight: .bold, design: .rounded))
                                Text(rule.ipa).font(.system(size: 14)).foregroundStyle(.white.opacity(0.88))
                                if mastered {
                                    Image(systemName: "checkmark.circle.fill").font(.system(size: 13))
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
                                    .buttonStyle(TactilePillButtonStyle(tint: .purple, prominent: true))
                                }
                            }
                            Text(rule.tipZh)
                                .font(.system(size: 17))
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(8)
                    }

                    PhonicsBlendBridgeCard(vm: vm, rule: rule)

                    Text("拆音例词（点击任意音块或喇叭听发音）")
                        .font(.system(size: 19, weight: .bold, design: .rounded))
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 235), spacing: 14)], spacing: 14) {
                        ForEach(rule.words) { word in
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Text("\(word.emoji) \(word.word)")
                                        .font(.system(size: 21, weight: .bold, design: .rounded))
                                    Spacer()
                                    Button {
                                        vm.speak(word.word, slowOverride: true)
                                    } label: {
                                        Image(systemName: "speaker.wave.2.fill")
                                    }
                                    .buttonStyle(.borderless)
                                    .handCursor()
                                }
                                Text("\(word.ipa) · \(word.meaning)")
                                    .font(.system(size: 16))
                                    .foregroundStyle(.secondary)

                                HStack(spacing: 6) {
                                    ForEach(Array(word.segments.enumerated()), id: \.offset) { _, seg in
                                        Text(seg)
                                            .font(.system(size: 16, weight: .bold))
                                            .padding(.horizontal, 11)
                                            .padding(.vertical, 5)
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
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text("\(pair.wordA) \(pair.ipaA)").font(.system(size: 18, weight: .bold))
                                            Text(pair.meaningA).font(.system(size: 15)).foregroundStyle(.secondary)
                                        }
                                        .padding(10)
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .purple))

                                    Text("vs").font(.system(size: 17, weight: .bold)).foregroundStyle(.secondary)

                                    Button { vm.speak(pair.wordB) } label: {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text("\(pair.wordB) \(pair.ipaB)").font(.system(size: 18, weight: .bold))
                                            Text(pair.meaningB).font(.system(size: 15)).foregroundStyle(.secondary)
                                        }
                                        .padding(10)
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .purple))
                                }
                                Text(pair.noteZh).font(.system(size: 16.5)).foregroundStyle(.secondary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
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
                                    .buttonStyle(TactilePillButtonStyle(tint: .purple, prominent: true))
                                    Text("释义提示：\(target.emoji) \(target.meaning)")
                                        .font(.system(size: 16.5))
                                        .foregroundStyle(.secondary)
                                    Spacer()
                                    Button("换一词") {
                                        builderWordIndex += 1
                                        chosenSegments = []
                                        builderFeedback = nil
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                                }

                                HStack(spacing: 8) {
                                    ForEach(Array(chosenSegments.enumerated()), id: \.offset) { _, seg in
                                        Text(seg)
                                            .font(.system(size: 21, weight: .bold))
                                            .padding(.horizontal, 13)
                                            .padding(.vertical, 6)
                                            .background(Color.blue.opacity(0.18), in: RoundedRectangle(cornerRadius: 8))
                                    }
                                    if chosenSegments.isEmpty {
                                        Text("点击下方音块开始拼词…")
                                            .font(.system(size: 16))
                                            .foregroundStyle(.secondary)
                                    }
                                }
                                .frame(minHeight: 40)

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
                                        .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                    }
                                    Button("重置") {
                                        chosenSegments = []
                                        builderFeedback = nil
                                    }
                                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                                }

                                if let fb = builderFeedback {
                                    Text(fb)
                                        .font(.system(size: 16, weight: .semibold))
                                        .foregroundStyle(chosenSegments == target.segments ? Color.green : Color.orange)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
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
