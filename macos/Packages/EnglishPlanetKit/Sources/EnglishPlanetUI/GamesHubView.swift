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
        .onDisappear {
            stopTimer()
            vm.recognizer.stop()
        }
    }

    private var hubGrid: some View {
        VStack(alignment: .leading, spacing: 18) {
            VStack(alignment: .leading, spacing: 4) {
                Text("11 款原生趣味闯关游戏")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.orange)
                Text("边玩边练听说读写，最高分自动写入本地 SwiftData")
                    .font(.title2.bold())
            }

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: 14)], spacing: 14) {
                ForEach(GameMeta.catalog) { meta in
                    let best = vm.profile.gameBestScores[meta.id.rawValue] ?? 0
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text(meta.emoji).font(.largeTitle)
                            Spacer()
                            if best > 0 {
                                Label("\(best) 分", systemImage: "trophy.fill")
                                    .font(.caption.bold().monospacedDigit())
                                    .foregroundStyle(.orange)
                            }
                        }
                        Text(meta.title).font(.headline)
                        Text(meta.desc)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .lineLimit(2)
                        HStack {
                            Text("限时 \(meta.durationSec) 秒")
                                .font(.caption2.monospacedDigit())
                                .foregroundStyle(.tertiary)
                            Spacer()
                            Button("开始") {
                                launch(meta)
                            }
                            .buttonStyle(.borderedProminent)
                            .controlSize(.small)
                        }
                    }
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.background.secondary, in: RoundedRectangle(cornerRadius: 16))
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
                .buttonStyle(.bordered)

                Text("\(game.emoji) \(game.title)")
                    .font(.title2.bold())

                Spacer()

                Text("得分：\(score)")
                    .font(.headline.monospacedDigit())
                    .foregroundStyle(.blue)

                Text("剩余：\(remainingSec)s")
                    .font(.headline.monospacedDigit())
                    .foregroundStyle(remainingSec <= 10 ? .red : .secondary)
            }

            Divider()

            if isFinished {
                VStack(spacing: 16) {
                    Image(systemName: "trophy.fill")
                        .font(.system(size: 52))
                        .foregroundStyle(.orange)
                    Text("\(game.title) · 本局结束！")
                        .font(.title.bold())
                    Text("最终得分：\(score) 分 · 历史最高：\(max(score, vm.profile.gameBestScores[game.id.rawValue] ?? 0)) 分")
                        .font(.title3.monospacedDigit())
                        .foregroundStyle(.secondary)
                    HStack(spacing: 12) {
                        Button("再来一局") { launch(game) }
                            .buttonStyle(.borderedProminent)
                        Button("返回大厅") { exitToHub() }
                            .buttonStyle(.bordered)
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(36)
                .background(.background.secondary, in: RoundedRectangle(cornerRadius: 20))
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
