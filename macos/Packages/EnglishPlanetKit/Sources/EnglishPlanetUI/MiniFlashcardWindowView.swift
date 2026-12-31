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
            window.isOpaque = false
            window.backgroundColor = .clear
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
        ZStack {
            StudioBackdrop(tint: showAnswer ? .indigo : .blue)

            VStack(spacing: 14) {
                HStack {
                    Label("迷你背词卡", systemImage: "rectangle.portrait.on.rectangle.portrait")
                        .font(.system(size: 13.5, weight: .bold, design: .rounded))
                        .foregroundStyle(.secondary)
                    Spacer()
                    Button {
                        alwaysOnTop.toggle()
                    } label: {
                        Image(systemName: alwaysOnTop ? "pin.fill" : "pin.slash")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(alwaysOnTop ? Color.orange : Color.secondary)
                    }
                    .buttonStyle(.plain)
                    .handCursor()
                    .help(alwaysOnTop ? "已置顶，点击取消置顶" : "点击置顶窗口")
                    .accessibilityLabel(alwaysOnTop ? "取消窗口置顶" : "置顶迷你背词卡")
                }

                if queue.isEmpty {
                    Spacer()
                    Text("暂无待复习卡片")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(.secondary)
                    Button("生成复习卡片") {
                        vm.refreshDueReviewItems(resetIndex: true)
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                    Spacer()
                } else {
                    let entry = queue[vm.currentReviewIndex % queue.count]
                    FlipCard3D(
                        isFlipped: $showAnswer,
                        height: 200,
                        maxWidth: 330,
                        cornerRadius: 20,
                        frontTint: .blue,
                        backTint: .indigo,
                        onFlip: { flipped in
                            vm.sfx.play(.tap)
                            if flipped { vm.speak(entry.title) }
                        },
                        front: {
                            VStack(spacing: 8) {
                                Text(entry.title)
                                    .font(.system(size: 32, weight: .bold, design: .rounded))
                                    .multilineTextAlignment(.center)
                                    .lineLimit(2)
                                    .minimumScaleFactor(0.75)
                                    .speakable(entry.title, vm: vm)
                                if !entry.ipa.isEmpty {
                                    Text(entry.ipa)
                                        .font(.system(size: 14.5))
                                        .foregroundStyle(.secondary)
                                }
                                Button {
                                    vm.speak(entry.title)
                                } label: {
                                    Label("朗读", systemImage: "speaker.wave.2.fill")
                                }
                                .buttonStyle(TactilePillButtonStyle(tint: .blue))
                                .keyboardShortcut(.space, modifiers: [])
                                Text("点击卡片翻转")
                                    .font(.system(size: 12))
                                    .foregroundStyle(.secondary)
                                    .padding(.top, 2)
                            }
                            .padding(16)
                        },
                        back: {
                            VStack(spacing: 8) {
                                Text(entry.title)
                                    .font(.system(size: 15, weight: .semibold, design: .rounded))
                                    .foregroundStyle(.secondary)
                                Text(entry.subtitle)
                                    .font(.system(size: 24, weight: .bold, design: .rounded))
                                    .foregroundStyle(Color.indigo)
                                    .multilineTextAlignment(.center)
                                if !entry.contextHint.isEmpty {
                                    Text(entry.contextHint)
                                        .font(.system(size: 13.5))
                                        .foregroundStyle(.secondary)
                                        .lineLimit(3)
                                        .multilineTextAlignment(.center)
                                }
                            }
                            .padding(16)
                        }
                    )
                    .id(entry.id)

                    HStack(spacing: 10) {
                        Button("1 重学") {
                            let target = entry
                            vm.sfx.play(.tap)
                            withAnimation(.spring(response: 0.34, dampingFraction: 0.8)) {
                                showAnswer = false
                                vm.currentReviewIndex = (vm.currentReviewIndex + 1) % max(1, queue.count)
                            }
                            Task { await vm.rateItem(id: target.id, type: target.type, rating: .again) }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .orange))
                        .keyboardShortcut("1", modifiers: [])

                        Button("2 记得") {
                            let target = entry
                            vm.sfx.play(.correct)
                            withAnimation(.spring(response: 0.34, dampingFraction: 0.8)) {
                                showAnswer = false
                                vm.currentReviewIndex = (vm.currentReviewIndex + 1) % max(1, queue.count)
                            }
                            Task { await vm.rateItem(id: target.id, type: target.type, rating: .good) }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                        .keyboardShortcut("2", modifiers: [])

                        Button("3 秒杀") {
                            let target = entry
                            vm.sfx.play(.fanfare)
                            withAnimation(.spring(response: 0.34, dampingFraction: 0.8)) {
                                showAnswer = false
                                vm.currentReviewIndex = (vm.currentReviewIndex + 1) % max(1, queue.count)
                            }
                            Task { await vm.rateItem(id: target.id, type: target.type, rating: .easy) }
                        }
                        .buttonStyle(TactilePillButtonStyle(tint: .green))
                        .keyboardShortcut("3", modifiers: [])
                    }
                }
            }
            .padding(18)
        }
        .frame(width: 370, height: 325)
        .background(FloatingWindowConfigurator(alwaysOnTop: alwaysOnTop))
    }
}
