import DomainCore
import SwiftUI

public struct SlangLabWorkspaceView: View {
    @Bindable var vm: AppViewModel
    @State private var selectedCategory: String = "全部"
    @State private var selectedID: String = ""
    @State private var pickedQuizIdx: Int?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private let categories = ["全部", "地道习语", "潮流俚语", "市井口语", "粗俗避坑"]

    private var allItems: [SlangItem] { vm.bundle?.slang ?? [] }
    private var filtered: [SlangItem] {
        if selectedCategory == "全部" { return allItems }
        return allItems.filter { $0.category == selectedCategory }
    }
    private var active: SlangItem? {
        filtered.first { $0.id == selectedID } ?? filtered.first
    }

    private func categoryColor(_ cat: String) -> Color {
        switch cat {
        case "地道习语": return .blue
        case "潮流俚语": return .purple
        case "市井口语": return .orange
        case "粗俗避坑": return .red
        default: return .secondary
        }
    }

    public var body: some View {
        HStack(spacing: 0) {
            VStack(spacing: 0) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(categories, id: \.self) { cat in
                            Button(cat) {
                                selectedCategory = cat
                                pickedQuizIdx = nil
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: selectedCategory == cat ? categoryColor(cat) : .secondary, prominent: selectedCategory == cat))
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
                            let rowTint = item.category == "粗俗避坑" ? Color.red : (item.category == "市井口语" ? Color.orange : Color.purple)
                            Button {
                                MacSoundFeedback.click()
                                selectedID = item.id
                                pickedQuizIdx = nil
                            } label: {
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(item.expression)
                                            .font(.system(size: 16.5, weight: .semibold, design: .rounded))
                                            .foregroundStyle(isSelected ? Color.white : Color.primary)
                                            .lineLimit(1)
                                        Text("\(item.category) · \(item.meaningZh)")
                                            .font(.system(size: 13.5))
                                            .foregroundStyle(isSelected ? Color.white.opacity(0.88) : Color.secondary)
                                            .lineLimit(1)
                                    }
                                    Spacer()
                                    if vm.profile.masteredSlang.contains(item.id) {
                                        Image(systemName: "checkmark.circle.fill")
                                            .foregroundStyle(isSelected ? Color.white : Color.green)
                                    }
                                }
                                .interactiveListRow(isSelected: isSelected, tint: rowTint)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 12)
                }
            }
            .frame(width: 298)
            .background(Color.purple.opacity(0.035))

            Divider()

            ScrollView {
                if let item = active {
                    VStack(alignment: .leading, spacing: 16) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 6) {
                                HStack(spacing: 8) {
                                    Text(item.category)
                                        .font(.system(size: 13.5, weight: .bold))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 4)
                                        .background(categoryColor(item.category).opacity(0.18), in: Capsule())
                                    Text(item.registerLevel)
                                        .font(.system(size: 14.5))
                                        .foregroundStyle(.secondary)
                                }
                                Text(item.expression)
                                    .font(.system(size: 36, weight: .bold, design: .rounded))
                                    .speakable(item.expression, vm: vm)
                                Text(item.ipa)
                                    .font(.system(size: 17.5))
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            Button { vm.speak(item.expression) } label: {
                                Label("朗读表达", systemImage: "speaker.wave.2.fill")
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                        }

                        SlangRegisterSpectrumCard(vm: vm, item: item)

                        GroupBox("字面 vs 真实含义") {
                            VStack(alignment: .leading, spacing: 9) {
                                Text("字面意思：\(item.literalZh)").font(.system(size: 16.5)).foregroundStyle(.secondary)
                                Text("真实含义：\(item.meaningZh)").font(.system(size: 21, weight: .bold, design: .rounded)).foregroundStyle(Color.blue)
                                Divider()
                                Text("礼貌/正式替代：\(item.politeAlternative)（\(item.politeAlternativeZh)）").font(.system(size: 16.5))
                                    .speakable(item.politeAlternative, vm: vm)
                                Text("使用场合：\(item.whenToUse)").font(.system(size: 16)).foregroundStyle(.secondary)
                                if !item.warningNote.isEmpty {
                                    Text("⚠️ 避坑提示：\(item.warningNote)")
                                        .font(.system(size: 16))
                                        .foregroundStyle(item.category == "粗俗避坑" ? Color.red : Color.orange)
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
                        }

                        GroupBox("真实对话示范") {
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text("A: \(item.dialogue.speakerA)").font(.system(size: 18, weight: .semibold))
                                            .speakable(item.dialogue.speakerA, vm: vm)
                                        Text(item.dialogue.speakerAZh).font(.system(size: 16)).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Button { vm.speak(item.dialogue.speakerA) } label: { Image(systemName: "play.fill") }
                                        .buttonStyle(.borderless)
                                        .handCursor()
                                }
                                Divider()
                                HStack {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text("B: \(item.dialogue.speakerB)").font(.system(size: 18, weight: .semibold))
                                            .speakable(item.dialogue.speakerB, vm: vm)
                                        Text(item.dialogue.speakerBZh).font(.system(size: 16)).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Button { vm.speak(item.dialogue.speakerB) } label: { Image(systemName: "play.fill") }
                                        .buttonStyle(.borderless)
                                        .handCursor()
                                }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(8)
                        }

                        if let quiz = item.quiz {
                            GroupBox("语境避坑小测") {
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
                                                Task { await vm.markSlangMastered(item.id) }
                                            }
                                        }
                                        .buttonStyle(TactilePillButtonStyle(tint: pickedQuizIdx == nil ? .secondary : (isRight ? .green : (isPicked ? .red : .secondary)), prominent: pickedQuizIdx != nil && (isRight || isPicked)))
                                    }
                                    if let p = pickedQuizIdx {
                                        Text((p == quiz.answerIndex ? "✓ 判断准确！" : "提示：") + quiz.explanationZh)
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
                    ContentUnavailableView("请选择一条俚语表达", systemImage: "exclamationmark.bubble.fill")
                        .padding(40)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(StudioBackdrop(tint: .purple))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
