import AudioSpeechKit
import DomainCore
import SwiftUI
import UniformTypeIdentifiers

public struct RootSplitView: View {
    @Bindable var vm: AppViewModel
    @Environment(\.openWindow) private var openWindow

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    public var body: some View {
        NavigationSplitView {
            List(selection: Binding<NavSection?>(
                get: { vm.selectedSection },
                set: { next in
                    if let next {
                        if next != vm.selectedSection {
                            MacSoundFeedback.click()
                        }
                        vm.selectedSection = next
                    }
                }
            )) {
                Section("今日概览") {
                    sidebarRow(.home)
                    sidebarRow(.review, badge: vm.dueReviewItems.count)
                    sidebarRow(.search)
                }

                Section("主线关卡") {
                    sidebarRow(.alphabet)
                    sidebarRow(.phonics)
                    sidebarRow(.vocab, badge: vm.allVocabWords.count)
                    sidebarRow(.phrases, badge: vm.allPhrases.count)
                    sidebarRow(.grammar)
                }

                Section("听说实战与精读") {
                    sidebarRow(.speaking)
                    sidebarRow(.fluencyLab)
                    sidebarRow(.naturalSpeech)
                    sidebarRow(.speeches)
                    sidebarRow(.slang)
                    sidebarRow(.games, badge: 11)
                }

                Section("个人与数据") {
                    sidebarRow(.progress)
                }
            }
            .navigationSplitViewColumnWidth(min: 210, ideal: 240, max: 290)
            .listStyle(.sidebar)
        } detail: {
            Group {
                switch vm.selectedSection {
                case .home:
                    HomeOverviewView(vm: vm)
                case .alphabet:
                    AlphabetWorkspaceView(vm: vm)
                case .phonics:
                    PhonicsWorkspaceView(vm: vm)
                case .vocab:
                    VocabWorkspaceView(vm: vm)
                case .phrases:
                    PhrasesBrowserView(vm: vm)
                case .grammar:
                    GrammarWorkspaceView(vm: vm)
                case .speaking:
                    SpeakingWorkspaceView(vm: vm)
                case .fluencyLab:
                    FluencyLabWorkspaceView(vm: vm)
                case .naturalSpeech:
                    NaturalSpeechWorkspaceView(vm: vm)
                case .speeches:
                    SpeechesReaderView(vm: vm)
                case .slang:
                    SlangLabWorkspaceView(vm: vm)
                case .games:
                    GamesHubView(vm: vm)
                case .review:
                    ReviewSessionView(vm: vm)
                case .search:
                    SearchWorkspaceView(vm: vm)
                case .progress:
                    ProgressWorkspaceView(vm: vm)
                }
            }
            .id(vm.selectedSection)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .overlay(alignment: .bottom) {
                if let banner = vm.statusBanner {
                    Text(banner)
                        .font(.system(size: 16, weight: .semibold, design: .rounded))
                        .padding(.horizontal, 18)
                        .padding(.vertical, 11)
                        .background(.regularMaterial, in: Capsule())
                        .shadow(radius: 6)
                        .padding(.bottom, 18)
                }
            }
        }
        .searchable(text: $vm.searchQuery, placement: .toolbar, prompt: "全局检索单词、中文释义或短语...")
        .onChange(of: vm.selectedSection) { _, section in
            switch section {
            case .vocab:
                vm.inspectorFocus = .vocab
            case .phrases:
                vm.inspectorFocus = .phrase
            case .review:
                vm.inspectorFocus = .review
            default:
                break
            }
        }
        .onChange(of: vm.searchQuery) { _, newValue in
            if !newValue.trimmingCharacters(in: .whitespaces).isEmpty {
                vm.selectedSection = .search
            }
        }
        .toolbar {
            ToolbarItemGroup(placement: .primaryAction) {
                Button {
                    vm.showVoiceSettingsSheet.toggle()
                } label: {
                    Label("音色设置", systemImage: "waveform.circle")
                }
                .help("选择电脑英文朗读音色、口音与语速")
                .accessibilityLabel("选择电脑朗读音色")
                .popover(isPresented: $vm.showVoiceSettingsSheet) {
                    VoiceSettingsQuickView(vm: vm)
                }
                .handCursor()

                Button {
                    openWindow(id: "mini-flashcard")
                } label: {
                    Label("迷你背词卡", systemImage: "rectangle.portrait.on.rectangle.portrait")
                }
                .help("打开置顶悬浮迷你背词卡 (Cmd+Shift+M)")
                .accessibilityLabel("打开置顶迷你背词卡")
                .handCursor()

                Button {
                    vm.showImportSheet = true
                } label: {
                    Label("导入词条", systemImage: "square.and.arrow.down")
                }
                .help("导入 CSV / TSV / JSON 词条或直接拖拽文件到窗口 (Cmd+I)")
                .accessibilityLabel("导入词条")
                .handCursor()

                Button {
                    Task {
                        await vm.updatePreferences(speechRateSlow: !vm.profile.speechRateSlow)
                    }
                } label: {
                    Label(
                        vm.profile.speechRateSlow ? "慢速 0.65x" : "常速朗读",
                        systemImage: vm.profile.speechRateSlow ? "tortoise.fill" : "hare.fill"
                    )
                }
                .help("切换默认朗读语速 (Cmd+R)")
                .accessibilityLabel("切换慢速或常速朗读")
                .handCursor()
            }
        }
        .sheet(isPresented: $vm.showImportSheet) {
            EntryImportSheet(vm: vm)
        }
        .onDrop(of: [.fileURL, .plainText, .commaSeparatedText, .json], isTargeted: nil) { providers in
            guard let provider = providers.first else { return false }
            let viewModel = vm
            if provider.hasItemConformingToTypeIdentifier(UTType.fileURL.identifier) {
                provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { item, _ in
                    if let data = item as? Data, let url = URL(dataRepresentation: data, relativeTo: nil) {
                        Task { @MainActor in
                            viewModel.handleDroppedFileURL(url)
                        }
                    }
                }
                return true
            }
            return false
        }
        .task {
            await vm.bootstrap()
        }
    }

    private func sidebarRow(_ section: NavSection, badge: Int? = nil) -> some View {
        SidebarNavRow(
            section: section,
            badge: badge,
            isSelected: vm.selectedSection == section
        )
    }
}

private struct SidebarNavRow: View {
    let section: NavSection
    let badge: Int?
    let isSelected: Bool
    @State private var isHovered: Bool = false

    private var sectionTint: Color {
        switch section {
        case .home, .review, .search: return .blue
        case .alphabet, .phonics: return .purple
        case .vocab, .phrases: return .teal
        case .grammar: return .cyan
        case .speaking: return .orange
        case .fluencyLab: return .teal
        case .naturalSpeech, .speeches: return .indigo
        case .slang, .games: return .pink
        case .progress: return .green
        }
    }

    var body: some View {
        NavigationLink(value: section) {
            HStack(spacing: 8) {
                Label {
                    Text(section.title)
                        .font(.system(size: 16, weight: isSelected ? .semibold : .medium, design: .rounded))
                } icon: {
                    Image(systemName: section.systemImage)
                        .foregroundStyle(isSelected ? Color.white : sectionTint)
                }
                Spacer()
                if let badge, badge > 0 {
                    Text("\(badge)")
                        .font(.system(size: 13, weight: .semibold, design: .rounded).monospacedDigit())
                        .foregroundStyle(isSelected ? Color.white : sectionTint)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 2)
                        .background(
                            Capsule()
                                .fill(isSelected ? Color.white.opacity(0.24) : sectionTint.opacity(isHovered ? 0.22 : 0.13))
                        )
                }
            }
            .padding(.vertical, 4)
            .padding(.horizontal, 6)
            .offset(x: isHovered && !isSelected ? 2 : 0)
            .background(
                RoundedRectangle(cornerRadius: 8, style: .continuous)
                    .fill(isSelected ? Color.clear : (isHovered ? sectionTint.opacity(0.14) : sectionTint.opacity(0.05)))
            )
            .contentShape(Rectangle())
            .animation(.spring(response: 0.2, dampingFraction: 0.8), value: isHovered)
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .handCursor()
        }
    }
}
