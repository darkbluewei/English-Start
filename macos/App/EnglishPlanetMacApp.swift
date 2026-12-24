import DomainCore
import EnglishPlanetUI
import PersistenceKit
import SwiftData
import SwiftUI

@main
struct EnglishPlanetMacApp: App {
    @State private var viewModel: AppViewModel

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
            }
        }

        Settings {
            PreferencesSettingsView(vm: viewModel)
        }
    }
}
