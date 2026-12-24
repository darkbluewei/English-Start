import DomainCore
import EnglishPlanetUI
import PersistenceKit
import SwiftData
import SwiftUI

@main
struct EnglishPlanetMacApp: App {
    @State private var viewModel: AppViewModel
    @Environment(\.openWindow) private var openWindow

    init() {
        do {
            let container = try PersistenceContainerFactory.makeContainer(inMemory: false)
            let store = PersistenceStore(modelContainer: container)
            let apiURL = URL(string: ProcessInfo.processInfo.environment["ENGLISH_PLANET_API_URL"] ?? "http://127.0.0.1:3000")!
            _viewModel = State(initialValue: AppViewModel(store: store, apiBaseURL: apiURL))
        } catch {
            fatalError("无法初始化 SwiftData 本地数据库: \(error)")
        }
    }

    var body: some Scene {
        WindowGroup("零基础英语口语星球") {
            RootSplitView(vm: viewModel)
                .frame(minWidth: 980, minHeight: 640)
        }
        .commands {
            CommandGroup(replacing: .newItem) {}
            CommandMenu("学习控制") {
                Button("打开迷你置顶背词卡") {
                    openWindow(id: "mini-flashcard")
                }
                .keyboardShortcut("m", modifiers: [.command, .shift])

                Button("导入单词 / 短语...") {
                    viewModel.showImportSheet = true
                }
                .keyboardShortcut("i", modifiers: [.command])

                Button("切换慢速 / 常速朗读") {
                    Task {
                        await viewModel.updatePreferences(speechRateSlow: !viewModel.profile.speechRateSlow)
                    }
                }
                .keyboardShortcut("r", modifiers: [.command])

                Button("显示 / 隐藏右侧详情面板") {
                    viewModel.showInspector.toggle()
                }
                .keyboardShortcut("i", modifiers: [.command, .option])

                Divider()

                Button("今日概览") { viewModel.selectedSection = .home }
                    .keyboardShortcut("1", modifiers: [.command])
                Button("高频单词库") { viewModel.selectedSection = .vocab }
                    .keyboardShortcut("2", modifiers: [.command])
                Button("日常实用口语") { viewModel.selectedSection = .phrases }
                    .keyboardShortcut("3", modifiers: [.command])
                Button("科学复习") { viewModel.selectedSection = .review }
                    .keyboardShortcut("4", modifiers: [.command])
                Button("名人演讲精读") { viewModel.selectedSection = .speeches }
                    .keyboardShortcut("5", modifiers: [.command])
                Button("情景对话实战") { viewModel.selectedSection = .speaking }
                    .keyboardShortcut("6", modifiers: [.command])
                Button("自然口语解码") { viewModel.selectedSection = .naturalSpeech }
                    .keyboardShortcut("7", modifiers: [.command])
                Button("俚语与避坑") { viewModel.selectedSection = .slang }
                    .keyboardShortcut("8", modifiers: [.command])
                Button("趣味游戏闯关") { viewModel.selectedSection = .games }
                    .keyboardShortcut("9", modifiers: [.command])
            }
        }

        Window("迷你背词卡", id: "mini-flashcard") {
            MiniFlashcardWindowView(vm: viewModel)
        }
        .windowResizability(.contentSize)

        Settings {
            PreferencesSettingsView(vm: viewModel)
        }
    }
}
