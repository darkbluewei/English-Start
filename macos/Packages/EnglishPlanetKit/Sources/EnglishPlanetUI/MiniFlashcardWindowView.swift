import AppKit
import DomainCore
import SwiftUI

private struct FloatingWindowConfigurator: NSViewRepresentable {
    let alwaysOnTop: Bool

    func makeNSView(context: Context) -> NSView {
        let view = NSView()
        DispatchQueue.main.async { [weak view] in
            guard let window = view?.window else { return }
            window.level = alwaysOnTop ? .floating : .normal
            window.collectionBehavior.insert(.canJoinAllSpaces)
            window.titlebarAppearsTransparent = true
        }
        return view
    }

    func updateNSView(_ nsView: NSView, context: Context) {
        DispatchQueue.main.async { [weak nsView] in
            guard let window = nsView?.window else { return }
            window.level = alwaysOnTop ? .floating : .normal
        }
    }
}

public struct MiniFlashcardWindowView: View {
    @Bindable var vm: AppViewModel
    @State private var alwaysOnTop: Bool = true
    @State private var showAnswer: Bool = false

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    public var body: some View {
        let queue = vm.dueReviewItems
        VStack(spacing: 14) {
            HStack {
                Text("迷你背词卡")
                    .font(.caption.bold())
                    .foregroundStyle(.secondary)
                Spacer()
                Button {
                    alwaysOnTop.toggle()
                } label: {
                    Image(systemName: alwaysOnTop ? "pin.fill" : "pin.slash")
                        .foregroundStyle(alwaysOnTop ? .orange : .secondary)
                }
                .buttonStyle(.borderless)
                .help(alwaysOnTop ? "已置顶，点击取消置顶" : "点击置顶窗口")
                .accessibilityLabel(alwaysOnTop ? "取消窗口置顶" : "置顶迷你背词卡")
            }

            if queue.isEmpty {
                Spacer()
                Text("暂无待复习卡片")
                    .font(.headline)
                    .foregroundStyle(.secondary)
                Button("生成复习卡片") {
                    vm.refreshDueReviewItems(resetIndex: true)
                }
                .buttonStyle(.borderedProminent)
                Spacer()
            } else {
                let entry = queue[vm.currentReviewIndex % queue.count]
                Spacer(minLength: 4)
                Text(entry.title)
                    .font(.title2.bold())
                    .multilineTextAlignment(.center)
                    .speakable(entry.title, vm: vm)
                    .accessibilityLabel("当前英文卡片：\(entry.title)")
                if !entry.ipa.isEmpty {
                    Text(entry.ipa)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                Button {
                    vm.speak(entry.title)
                } label: {
                    Label("朗读", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(.bordered)
                .keyboardShortcut(.space, modifiers: [])
                .accessibilityLabel("朗读当前词条发音")

                VStack(spacing: 6) {
                    if showAnswer {
                        Text(entry.subtitle)
                            .font(.headline)
                            .foregroundStyle(.blue)
                            .multilineTextAlignment(.center)
                        if !entry.contextHint.isEmpty {
                            Text(entry.contextHint)
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                                .lineLimit(2)
                                .multilineTextAlignment(.center)
                        }
                    } else {
                        Button("翻看释义") {
                            showAnswer = true
                        }
                        .buttonStyle(.borderedProminent)
                        .controlSize(.small)
                    }
                }
                .frame(minHeight: 54)
                Spacer(minLength: 4)

                HStack(spacing: 10) {
                    Button("1 重学") {
                        showAnswer = false
                        let target = entry
                        vm.currentReviewIndex = (vm.currentReviewIndex + 1) % max(1, queue.count)
                        Task { await vm.rateItem(id: target.id, type: target.type, isCorrect: false) }
                    }
                    .buttonStyle(.bordered)
                    .keyboardShortcut("1", modifiers: [])
                    .accessibilityLabel("需要重学")

                    Button("2 记得牢") {
                        showAnswer = false
                        let target = entry
                        vm.currentReviewIndex = (vm.currentReviewIndex + 1) % max(1, queue.count)
                        Task { await vm.rateItem(id: target.id, type: target.type, isCorrect: true) }
                    }
                    .buttonStyle(.borderedProminent)
                    .keyboardShortcut("2", modifiers: [])
                    .accessibilityLabel("记得牢，延长复习间隔")
                }
            }
        }
        .padding(18)
        .frame(width: 310, height: 270)
        .background(FloatingWindowConfigurator(alwaysOnTop: alwaysOnTop))
    }
}
