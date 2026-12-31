import DomainCore
import SwiftUI

public struct NaturalSpeechWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedSubmodule: String = "all"
    @State private var selectedID: String = ""
    @State private var pickedQuizIdx: Int?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private let filters: [(id: String, label: String)] = [
        ("all", "全部"),
        ("contractions", "缩约形式"),
        ("linking", "自然连读"),
        ("weak_forms", "弱读"),
        ("stress_intonation", "重音语调"),
        ("informal_reductions", "口语减音"),
    ]

    private var allItems: [NaturalSpeechItem] { vm.bundle?.naturalSpeech ?? [] }
    private var filtered: [NaturalSpeechItem] {
        if selectedSubmodule == "all" { return allItems }
        return allItems.filter { $0.submoduleId == selectedSubmodule }
    }
    private var active: NaturalSpeechItem? {
        filtered.first { $0.id == selectedID } ?? filtered.first
    }

    public var body: some View {
        HStack(spacing: 0) {
            VStack(spacing: 0) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(filters, id: \.id) { f in
                            Button(f.label) {
                                selectedSubmodule = f.id
                                pickedQuizIdx = nil
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: selectedSubmodule == f.id ? .indigo : .secondary, prominent: selectedSubmodule == f.id))
                        }
                    }
                    .padding(10)
                }
                .background(.bar)
                Divider()

                ScrollView {
                    LazyVStack(spacing: 7) {
                        ForEach(filtered) { item in
                            let isSelected = active?.id == item.id
                            Button {
                                MacSoundFeedback.click()
                                selectedID = item.id
                                pickedQuizIdx = nil
                            } label: {
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(item.titleZh)
                                            .font(.system(size: 16.5, weight: .semibold, design: .rounded))
                                            .foregroundStyle(isSelected ? Color.white : Color.primary)
                                            .lineLimit(1)
                                        Text("\(item.submoduleLabel) · \(item.phenomenonTag)")
                                            .font(.system(size: 13.5))
                                            .foregroundStyle(isSelected ? Color.white.opacity(0.88) : Color.secondary)
                                            .lineLimit(1)
                                    }
                                    Spacer()
                                    if vm.profile.masteredNaturalSpeech.contains(item.id) {
                                        Image(systemName: "checkmark.circle.fill")
                                            .foregroundStyle(isSelected ? Color.white : Color.green)
                                    }
                                }
                                .interactiveListRow(isSelected: isSelected, tint: .indigo)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 12)
                }
            }
            .frame(width: 298)
            .background(Color.indigo.opacity(0.035))

            Divider()

            ScrollView {
                if let item = active {
                    VStack(alignment: .leading, spacing: 16) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("\(item.submoduleLabel) · \(item.registerTag)")
                                    .font(.system(size: 13.5, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.indigo)
                                Text(item.titleZh)
                                    .font(.system(size: 30, weight: .bold, design: .rounded))
                                Text(item.phenomenonBoundary)
                                    .font(.system(size: 17))
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            if vm.profile.masteredNaturalSpeech.contains(item.id) {
                                Label("已掌握", systemImage: "checkmark.seal.fill")
                                    .font(.system(size: 15.5, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.green)
                            } else {
                                Button("标记已掌握") {
                                    Task {
                                        await vm.markNaturalSpeechMastered(item.id)
                                        vm.sfx.play(.correct)
                                    }
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .indigo, prominent: true))
                            }
                        }

                        NaturalSpeechVisualCard(vm: vm, item: item)

                        GroupBox("标准写法 vs 自然口语") {
                            VStack(alignment: .leading, spacing: 12) {
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(item.standardWrittenSentence).font(.system(size: 22, weight: .bold, design: .rounded))
                                            .speakable(item.standardWrittenSentence, vm: vm)
                                        if let linked = item.linkedVisualSentence, !linked.isEmpty {
                                            Text("连读标注：\(linked)").font(.system(size: 17, weight: .medium)).foregroundStyle(Color.indigo)
                                        }
                                        Text(item.zhMeaning).font(.system(size: 16.5)).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Button("常速自然") { vm.speak(item.standardWrittenSentence, slowOverride: false) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                                    Button("慢速拆听") { vm.speak(item.standardWrittenSentence, slowOverride: true) }
                                        .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                }

                                if let ipa = item.ipaComparison {
                                    Divider()
                                    HStack(spacing: 24) {
                                        Text("慢读音标：\(ipa.careful)").font(.system(size: 15)).foregroundStyle(.secondary)
                                        Text("自然音标：\(ipa.natural)").font(.system(size: 15, weight: .semibold)).foregroundStyle(Color.indigo)
                                    }
                                }

                                if let tokens = item.tokens, !tokens.isEmpty {
                                    HStack(spacing: 8) {
                                        ForEach(Array(tokens.enumerated()), id: \.offset) { _, tok in
                                            VStack(spacing: 3) {
                                                Text(tok.text)
                                                    .font(.system(size: 16.5, weight: .bold))
                                                    .padding(.horizontal, 12)
                                                    .padding(.vertical, 5)
                                                    .background(tok.role == "focus" ? Color.indigo.opacity(0.22) : Color.secondary.opacity(0.14), in: RoundedRectangle(cornerRadius: 8))
                                                    .speakable(tok.text, vm: vm)
                                                if let note = tok.note, !note.isEmpty {
                                                    Text(note).font(.system(size: 13.5)).foregroundStyle(.secondary)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
                        }

                        GroupBox("为什么难听懂 & 使用提示") {
                            VStack(alignment: .leading, spacing: 9) {
                                Text(item.beginnerExplanation).font(.system(size: 17))
                                Text("听力难点：\(item.whyHardZh)").font(.system(size: 16)).foregroundStyle(Color.orange)
                                if let limits = item.usageLimits {
                                    Divider()
                                    Text("常见场景：\(limits.commonCase)").font(.system(size: 15)).foregroundStyle(.secondary)
                                    Text("语境限制：\(limits.contextConstraint)").font(.system(size: 15)).foregroundStyle(.secondary)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
                        }

                        if let sw = item.strongVsWeakDetail {
                            GroupBox("强读 vs 弱读对比（\(sw.word)）") {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("弱读 \(sw.weakIpa)：\(sw.whenWeakZh)").font(.system(size: 16.5))
                                    Text("强读 \(sw.strongIpa)：\(sw.whenStrongZh)").font(.system(size: 16.5)).foregroundStyle(.secondary)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(8)
                            }
                        }

                        if let dis = item.disambiguationNote {
                            GroupBox("容易混淆：\(dis.titleZh)") {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(dis.detailZh).font(.system(size: 16.5))
                                    ForEach(Array((dis.extraExamples ?? []).enumerated()), id: \.offset) { _, ex in
                                        Text("• \(ex.en) — \(ex.zh)（\(ex.note)）").font(.system(size: 15.5)).foregroundStyle(.secondary)
                                            .speakable(ex.en, vm: vm)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(8)
                            }
                        }

                        if let quiz = item.listeningRestoreQuiz {
                            GroupBox("听力还原小测") {
                                VStack(alignment: .leading, spacing: 10) {
                                    Text(quiz.promptZh).font(.system(size: 18, weight: .semibold))
                                    ForEach(Array(quiz.options.enumerated()), id: \.offset) { idx, opt in
                                        let isPicked = pickedQuizIdx == idx
                                        let isRight = idx == quiz.answerIndex
                                        Button(opt) {
                                            guard pickedQuizIdx == nil else { return }
                                            pickedQuizIdx = idx
                                            vm.sfx.play(isRight ? .correct : .wrong)
                                            if isRight {
                                                Task { await vm.markNaturalSpeechMastered(item.id) }
                                            }
                                        }
                                        .buttonStyle(TactilePillButtonStyle(tint: pickedQuizIdx == nil ? .secondary : (isRight ? .green : (isPicked ? .red : .secondary)), prominent: pickedQuizIdx != nil && (isRight || isPicked)))
                                    }
                                    if let p = pickedQuizIdx {
                                        Text((p == quiz.answerIndex ? "✓ 回答正确！" : "提示：") + quiz.explanationZh)
                                            .font(.system(size: 16, weight: .semibold))
                                            .foregroundStyle(p == quiz.answerIndex ? Color.green : Color.orange)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(8)
                            }
                        }
                    }
                    .padding(24)
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    ContentUnavailableView("请选择一条自然口语现象", systemImage: "ear.and.waveform")
                        .padding(40)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(StudioBackdrop(tint: .indigo))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
