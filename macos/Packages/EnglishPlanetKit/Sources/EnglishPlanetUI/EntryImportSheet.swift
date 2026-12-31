import DomainCore
import SwiftUI
import UniformTypeIdentifiers

public struct EntryImportSheet: View {
    @Bindable var vm: AppViewModel
    @Environment(\.dismiss) private var dismiss

    @State private var mode: ImportMode = .auto
    @State private var rawInput: String = ""
    @State private var showFileImporter: Bool = false

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    private var parsed: ParseImportResult {
        CustomEntryParser.parse(
            rawInput: rawInput,
            mode: mode,
            existingBuiltInVocab: vm.bundle?.vocab ?? [],
            existingBuiltInPhrases: vm.bundle?.phrases ?? [],
            existingCustomVocab: vm.profile.customVocabWords,
            existingCustomPhrases: vm.profile.customPhrases
        )
    }

    public var body: some View {
        let readyVocab = parsed.candidates.filter { !$0.duplicate }.compactMap(\.vocab)
        let readyPhrases = parsed.candidates.filter { !$0.duplicate }.compactMap(\.phrase)

        VStack(alignment: .leading, spacing: 16) {
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("词条导入中心（单词 + 短语）")
                        .font(.title2.bold())
                    Text("支持直接粘贴 Excel/文本（逗号/制表符/竖线/等号）或导入 CSV / TXT / JSON 文件。")
                        .font(.system(size: 15.5))
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button("关闭") { dismiss() }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
            }

            HStack(spacing: 12) {
                Picker("识别模式", selection: $mode) {
                    Text("自动识别单词/短语").tag(ImportMode.auto)
                    Text("全部作为单词").tag(ImportMode.vocab)
                    Text("全部作为短语").tag(ImportMode.phrase)
                }
                .pickerStyle(.segmented)
                .frame(maxWidth: 420)
                .handCursor()

                Spacer()

                Button("填充示例") {
                    rawInput = CustomEntryParser.sampleImportText()
                }
                .buttonStyle(TactilePillButtonStyle(tint: .blue))
                Button("选择文件...") {
                    showFileImporter = true
                }
                .buttonStyle(TactilePillButtonStyle(tint: .indigo))
            }

            TextEditor(text: $rawInput)
                .font(.system(.body, design: .monospaced))
                .frame(minHeight: 160)
                .overlay(
                    RoundedRectangle(cornerRadius: 8)
                        .stroke(.quaternary, lineWidth: 1)
                )

            HStack {
                Text("可导入：\(readyVocab.count) 个单词、\(readyPhrases.count) 条短语 · 重复已跳过：\(parsed.candidates.filter(\.duplicate).count) · 无效行：\(parsed.skippedRows.count)")
                    .font(.system(size: 15.5))
                    .foregroundStyle(.secondary)
                Spacer()
                Button("确认导入 (\(readyVocab.count + readyPhrases.count) 条)") {
                    Task {
                        await vm.importCustomEntries(vocab: readyVocab, phrases: readyPhrases)
                        dismiss()
                    }
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                .disabled(readyVocab.isEmpty && readyPhrases.isEmpty)
            }
        }
        .padding(24)
        .frame(minWidth: 720, minHeight: 480)
        .onAppear {
            if !vm.pendingDroppedImportText.isEmpty {
                rawInput = vm.pendingDroppedImportText
                vm.pendingDroppedImportText = ""
            }
        }
        .fileImporter(
            isPresented: $showFileImporter,
            allowedContentTypes: [.commaSeparatedText, .json, .plainText, .tabSeparatedText],
            allowsMultipleSelection: false
        ) { result in
            if case let .success(urls) = result, let url = urls.first {
                let accessing = url.startAccessingSecurityScopedResource()
                defer { if accessing { url.stopAccessingSecurityScopedResource() } }
                if let content = try? String(contentsOf: url, encoding: .utf8) {
                    rawInput = content
                }
            }
        }
    }
}

public struct PreferencesSettingsView: View {
    @Bindable var vm: AppViewModel
    @State private var nicknameDraft: String = ""

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    public var body: some View {
        Form {
            Section("个人档案") {
                HStack {
                    TextField("学习者昵称", text: $nicknameDraft)
                        .accessibilityLabel("学习者昵称")
                    Button("保存") {
                        let trimmed = nicknameDraft.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !trimmed.isEmpty else { return }
                        Task { await vm.updatePreferences(nickname: trimmed) }
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                }
            }

            Section("语音与口音") {
                Picker("默认口音", selection: Binding(
                    get: { vm.profile.voiceAccent },
                    set: { accent in Task { await vm.updatePreferences(voiceAccent: accent) } }
                )) {
                    ForEach(VoiceAccent.allCases, id: \.self) { accent in
                        Text(accent.label).tag(accent)
                    }
                }

                Picker("系统朗读音色", selection: Binding(
                    get: { vm.profile.voiceIdentifier },
                    set: { id in Task { await vm.updatePreferences(voiceIdentifier: id) } }
                )) {
                    Text("自动选择最佳音色").tag("")
                    ForEach(vm.speech.availableEnglishVoices) { voice in
                        Text("\(voice.name) (\(voice.language))\(voice.isEnhancedOrPremium ? " ★" : "")").tag(voice.id)
                    }
                }

                HStack(spacing: 10) {
                    Button {
                        vm.speak("Hello! Welcome to English Planet. Let's practice speaking naturally together.")
                    } label: {
                        Label("试听当前音色", systemImage: "play.circle.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))

                    Button {
                        vm.speech.refreshVoices()
                    } label: {
                        Label("刷新音色列表（\(vm.speech.availableEnglishVoices.count)）", systemImage: "arrow.clockwise")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
                }

                Text("提示：如需更自然的发音，可在 macOS「系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音」中下载带 ★ 的增强型/Siri 英文音色，再点击上方刷新。")
                    .font(.system(size: 14.5))
                    .foregroundStyle(.secondary)

                Toggle("默认慢速朗读（0.65x）", isOn: Binding(
                    get: { vm.profile.speechRateSlow },
                    set: { slow in Task { await vm.updatePreferences(speechRateSlow: slow) } }
                ))

                Toggle("开启答对/答错提示音效", isOn: Binding(
                    get: { vm.sfx.isEnabled },
                    set: { enabled in vm.sfx.isEnabled = enabled }
                ))
            }

            Section("AI 与可访问性体验") {
                Toggle("开启每日金句 AI 联网生成", isOn: Binding(
                    get: { vm.profile.aiDailyQuoteEnabled },
                    set: { enabled in Task { await vm.updatePreferences(aiDailyQuoteEnabled: enabled) } }
                ))

                Toggle("盲听优先模式（先听后看）", isOn: Binding(
                    get: { vm.profile.blindListeningMode },
                    set: { blind in Task { await vm.updatePreferences(blindListeningMode: blind) } }
                ))

                Toggle("减少动态效果（适合敏感视觉用户）", isOn: Binding(
                    get: { vm.profile.reducedMotion },
                    set: { reduced in Task { await vm.updatePreferences(reducedMotion: reduced) } }
                ))
            }
        }
        .formStyle(.grouped)
        .frame(width: 540, height: 490)
        .padding()
        .onAppear {
            nicknameDraft = vm.profile.nickname
            vm.speech.refreshVoices()
        }
    }
}

public struct VoiceSettingsQuickView: View {
    @Bindable var vm: AppViewModel
    @Environment(\.dismiss) private var dismiss

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Label("电脑语音与音色设置", systemImage: "waveform.circle.fill")
                    .font(.headline)
                Spacer()
                Button("完成") { dismiss() }
                    .buttonStyle(TactilePillButtonStyle(tint: .secondary))
            }

            Divider()

            Picker("默认口音", selection: Binding(
                get: { vm.profile.voiceAccent },
                set: { accent in Task { await vm.updatePreferences(voiceAccent: accent) } }
            )) {
                ForEach(VoiceAccent.allCases, id: \.self) { accent in
                    Text(accent.label).tag(accent)
                }
            }

            Picker("系统英文音色", selection: Binding(
                get: { vm.profile.voiceIdentifier },
                set: { id in Task { await vm.updatePreferences(voiceIdentifier: id) } }
            )) {
                Text("自动选择最佳音色").tag("")
                ForEach(vm.speech.availableEnglishVoices) { voice in
                    Text("\(voice.name) (\(voice.language))\(voice.isEnhancedOrPremium ? " ★" : "")").tag(voice.id)
                }
            }

            Toggle("默认慢速朗读（0.65x）", isOn: Binding(
                get: { vm.profile.speechRateSlow },
                set: { slow in Task { await vm.updatePreferences(speechRateSlow: slow) } }
            ))

            Toggle("开启提示音效", isOn: Binding(
                get: { vm.sfx.isEnabled },
                set: { enabled in vm.sfx.isEnabled = enabled }
            ))

            HStack(spacing: 10) {
                Button {
                    vm.speak("Hello! Welcome to English Planet. Let's practice speaking naturally together.")
                } label: {
                    Label("试听当前音色", systemImage: "play.circle.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))

                Button {
                    vm.speech.refreshVoices()
                } label: {
                    Label("刷新（\(vm.speech.availableEnglishVoices.count)）", systemImage: "arrow.clockwise")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .secondary))
            }

            Text("可在 macOS「系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音」下载更多高质量英文音色。")
                .font(.system(size: 14.5))
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(18)
        .frame(width: 400)
        .onAppear {
            vm.speech.refreshVoices()
        }
    }
}

