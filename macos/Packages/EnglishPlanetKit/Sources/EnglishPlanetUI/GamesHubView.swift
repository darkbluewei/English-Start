import AudioSpeechKit
import DomainCore
import SwiftUI

public struct GamesHubView: View {
    @Bindable var vm: AppViewModel
    @State private var activeGame: GameMeta?
    @State private var sessionSeed: Int = 1
    @State private var remainingSec: Int = 60
    @State private var score: Int = 0
    @State private var isFinished: Bool = false
    @State private var timerTask: Task<Void, Never>?

    public init(vm: AppViewModel) {
        self.vm = vm
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                if let game = activeGame {
                    gameStage(game)
                } else {
                    hubGrid
                }
            }
            .padding(24)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(StudioBackdrop(tint: .orange))
        .onDisappear {
            stopTimer()
            vm.recognizer.stop()
        }
    }

    private var hubGrid: some View {
        VStack(alignment: .leading, spacing: 20) {
            HStack(alignment: .bottom, spacing: 16) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("11 款原生趣味闯关游戏")
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.orange)
                    Text("边玩边练听说读写，最高分自动写入本地记录")
                        .font(.system(size: 28, weight: .bold, design: .rounded))
                }
                Spacer()
                if vm.totalCustomCount > 0 {
                    Toggle(isOn: $vm.customOnlyGames) {
                        Text("仅玩已导入词条（\(vm.profile.customVocabWords.count) 词 / \(vm.profile.customPhrases.count) 句）")
                            .font(.system(size: 15.5, weight: .semibold, design: .rounded))
                    }
                    .toggleStyle(.switch)
                    .handCursor()
                    .padding(.horizontal, 15)
                    .padding(.vertical, 9)
                    .background(.regularMaterial, in: Capsule())
                }
            }

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 265), spacing: 16)], spacing: 16) {
                ForEach(GameMeta.catalog) { meta in
                    let best = vm.profile.gameBestScores[meta.id.rawValue] ?? 0
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text(meta.emoji).font(.system(size: 40))
                            Spacer()
                            if best > 0 {
                                Label("\(best) 分", systemImage: "trophy.fill")
                                    .font(.system(size: 14.5, weight: .bold, design: .rounded).monospacedDigit())
                                    .foregroundStyle(Color.orange)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 4)
                                    .background(Color.orange.opacity(0.14), in: Capsule())
                            }
                        }
                        Text(meta.title)
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                        Text(meta.desc)
                            .font(.system(size: 15.5))
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                        HStack {
                            Text("限时 \(meta.durationSec) 秒")
                                .font(.system(size: 14.5, weight: .medium).monospacedDigit())
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button("开始") {
                                launch(meta)
                            }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true))
                        }
                    }
                    .padding(20)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                    .hoverCard(cornerRadius: 20, tint: .orange, lift: 4, scale: 1.016)
                }
            }
        }
    }

    private func gameStage(_ game: GameMeta) -> some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 12) {
                Button {
                    exitToHub()
                } label: {
                    Label("返回游戏大厅", systemImage: "chevron.left")
                }
                .buttonStyle(TactilePillButtonStyle(tint: .secondary))

                Text("\(game.emoji) \(game.title)")
                    .font(.system(size: 26, weight: .bold, design: .rounded))

                if vm.customOnlyGames && vm.totalCustomCount > 0 {
                    Text("仅已导入词条")
                        .font(.system(size: 12.5, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.teal)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(Color.teal.opacity(0.14), in: Capsule())
                }

                Spacer()

                Text("得分：\(score)")
                    .font(.system(size: 18, weight: .bold, design: .rounded).monospacedDigit())
                    .foregroundStyle(Color.blue)

                Text("剩余：\(remainingSec)s")
                    .font(.system(size: 18, weight: .bold, design: .rounded).monospacedDigit())
                    .foregroundStyle(remainingSec <= 10 ? Color.red : Color.secondary)
            }

            Divider()

            if isFinished {
                VStack(spacing: 18) {
                    Image(systemName: "trophy.fill")
                        .font(.system(size: 58))
                        .foregroundStyle(Color.orange)
                    Text("\(game.title) · 本局结束！")
                        .font(.system(size: 30, weight: .bold, design: .rounded))
                    Text("最终得分：\(score) 分 · 历史最高：\(max(score, vm.profile.gameBestScores[game.id.rawValue] ?? 0)) 分")
                        .font(.system(size: 20, weight: .semibold, design: .rounded).monospacedDigit())
                        .foregroundStyle(.secondary)
                    HStack(spacing: 12) {
                        Button("再来一局") { launch(game) }
                            .buttonStyle(TactilePillButtonStyle(tint: .accentColor, prominent: true, large: true))
                        Button("返回大厅") { exitToHub() }
                            .buttonStyle(TactilePillButtonStyle(tint: .secondary, large: true))
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(40)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
            } else {
                activeGameContent(game)
                    .id("\(game.id.rawValue)_\(sessionSeed)")
                    .frame(maxWidth: .infinity)
            }
        }
    }

    @ViewBuilder
    private func activeGameContent(_ game: GameMeta) -> some View {
        let onAddScore: (Int) -> Void = { delta in
            score += delta
        }
        let onComplete: () -> Void = {
            finishGame(game)
        }

        switch game.id {
        case .memoryFlip:
            MemoryFlipGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .listeningMaze:
            ListeningMazeGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .sentenceFactory:
            SentenceFactoryGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .situationQuest:
            SituationQuestGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .dailyChallenge:
            DailyChallengeGameView(vm: vm, onAddScore: onAddScore, onFinish: onComplete)
        case .wordMatch:
            WordMatchGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .audioCatch:
            AudioCatchGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .soundDetective:
            SoundDetectiveGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .grammarRocket:
            GrammarRocketGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .wordFishing:
            WordFishingGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        case .speakingRelay:
            SpeakingRelayGameView(vm: vm, seed: sessionSeed, onAddScore: onAddScore, onFinish: onComplete)
        }
    }

    private func launch(_ game: GameMeta) {
        stopTimer()
        vm.recognizer.resetResult()
        activeGame = game
        sessionSeed += 1
        score = 0
        remainingSec = game.durationSec
        isFinished = false
        vm.sfx.play(.tap)

        timerTask = Task { @MainActor in
            while !Task.isCancelled && remainingSec > 0 && !isFinished {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled && !isFinished else { return }
                remainingSec -= 1
                if remainingSec <= 0 {
                    finishGame(game)
                }
            }
        }
    }

    private func finishGame(_ game: GameMeta) {
        guard !isFinished else { return }
        stopTimer()
        vm.recognizer.stop()
        isFinished = true
        vm.sfx.play(.fanfare)
        let finalScore = score
        let bonus = max(6, min(40, finalScore / 5))
        Task {
            await vm.recordGameScore(gameId: game.id.rawValue, score: finalScore, xpBonus: bonus)
        }
    }

    private func exitToHub() {
        stopTimer()
        vm.recognizer.stop()
        activeGame = nil
        isFinished = false
    }

    private func stopTimer() {
        timerTask?.cancel()
        timerTask = nil
    }
}
