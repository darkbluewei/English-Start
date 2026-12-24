import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ALPHABET_DATA } from '../../data/alphabetData';
import { AlphabetItem } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { playCelebrationSound, playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface AlphabetModuleProps {
  masteredLetters: string[];
  soundEnabled: boolean;
  onMasterLetter: (letter: string) => void;
  onRecordAnswer: (isCorrect: boolean, mistake?: { id: string; prompt: string; expected: string; meaning: string; tip: string }) => void;
  onSpeakingPractice: () => void;
  onCompleteCelebration?: () => void;
}

type Mode = 'explore' | 'listenQuiz' | 'matchGame';

export const AlphabetModule: React.FC<AlphabetModuleProps> = ({
  masteredLetters,
  soundEnabled,
  onMasterLetter,
  onRecordAnswer,
  onSpeakingPractice,
}) => {
  const [mode, setMode] = useState<Mode>('explore');
  const [selected, setSelected] = useState<AlphabetItem>(ALPHABET_DATA[0]);
  const [visitedLetters, setVisitedLetters] = useState<string[]>(() => masteredLetters);
  const [strokeReplayKey, setStrokeReplayKey] = useState(0);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Listen & Pick Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedbackKey, setQuizFeedbackKey] = useState(0);
  const [quizShakeKey, setQuizShakeKey] = useState(0);

  // Matching Game state
  const [matchRound, setMatchRound] = useState(0);
  const [pickedUpper, setPickedUpper] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [matchFeedback, setMatchFeedback] = useState<{ ok: boolean; msg: string; key: number } | null>(null);
  const [matchShakeKey, setMatchShakeKey] = useState(0);

  const quizBatch = useMemo(() => {
    const start = (quizIndex * 1) % ALPHABET_DATA.length;
    const target = ALPHABET_DATA[start];
    const distractors = ALPHABET_DATA.filter((a) => a.letter !== target.letter)
      .sort((a, b) => ((a.letter.charCodeAt(0) + quizIndex * 7) % 19) - ((b.letter.charCodeAt(0) + quizIndex * 7) % 19))
      .slice(0, 3);
    const options = [target, ...distractors].sort((a, b) => a.letter.localeCompare(b.letter));
    return { target, options };
  }, [quizIndex]);

  const matchSet = useMemo(() => {
    const start = (matchRound * 6) % 20;
    const slice = ALPHABET_DATA.slice(start, start + 6);
    const shuffledLowers = [...slice].sort((a, b) => ((a.lower.charCodeAt(0) * 5 + matchRound) % 17) - ((b.lower.charCodeAt(0) * 5 + matchRound) % 17));
    return { uppers: slice, lowers: shuffledLowers };
  }, [matchRound]);

  const handleSelectLetter = (item: AlphabetItem) => {
    playClickSound(soundEnabled);
    setSelected(item);
    setStrokeReplayKey((k) => k + 1);
    setVisitedLetters((prev) => (prev.includes(item.letter) ? prev : [...prev, item.letter]));
    speakEnglish(`${item.letter}. ${item.word}`, { rate: 'slow' });
  };

  const handleQuizPick = (chosenLetter: string) => {
    if (quizPicked) return;
    setQuizPicked(chosenLetter);
    setQuizFeedbackKey((k) => k + 1);
    const isCorrect = chosenLetter === quizBatch.target.letter;
    if (isCorrect) {
      playCorrectSound(soundEnabled);
      setQuizScore((s) => s + 1);
      onMasterLetter(quizBatch.target.letter);
      onRecordAnswer(true);
    } else {
      playGentleWrongSound(soundEnabled);
      setQuizShakeKey((k) => k + 1);
      onRecordAnswer(false, {
        id: `alpha_${quizBatch.target.letter}`,
        prompt: `听音选字母：${quizBatch.target.letter}`,
        expected: `${quizBatch.target.letter} (${quizBatch.target.nameIpa})`,
        meaning: `常见发音 ${quizBatch.target.phonicSound}，例词 ${quizBatch.target.word}`,
        tip: quizBatch.target.phonicTip,
      });
    }
  };

  const handleLowerPick = (lowerItem: AlphabetItem) => {
    if (!pickedUpper || matchedPairs.includes(lowerItem.letter)) return;
    if (pickedUpper === lowerItem.letter) {
      playCorrectSound(soundEnabled);
      const next = [...matchedPairs, lowerItem.letter];
      setMatchedPairs(next);
      setPickedUpper(null);
      setMatchFeedback({
        ok: true,
        msg: `配对成功！${lowerItem.letter} 和 ${lowerItem.lower} 是一对！`,
        key: Date.now(),
      });
      onMasterLetter(lowerItem.letter);
      onRecordAnswer(true);
      speakEnglish(lowerItem.letter, { rate: 'normal' });
      if (next.length === matchSet.uppers.length) {
        playCelebrationSound(soundEnabled);
        setConfetti(true);
      }
    } else {
      playGentleWrongSound(soundEnabled);
      setWrongFlash(lowerItem.lower);
      setMatchShakeKey((k) => k + 1);
      setMatchFeedback({
        ok: false,
        msg: `差一点！再看看大写字母 ${pickedUpper} 长什么样子吧`,
        key: Date.now(),
      });
      setTimeout(() => setWrongFlash(null), 500);
      onRecordAnswer(false);
    }
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst
        visible={confetti}
        title="字母大小写配对通关！"
        subtitle="你已经准确认出这组大小写字母啦，继续挑战下一组或学习自然拼读吧！"
        stars={3}
        xpEarned={25}
        onClose={() => {
          setConfetti(false);
          setMatchedPairs([]);
          setMatchFeedback(null);
          setMatchRound((r) => r + 1);
        }}
        actionLabel="再玩下一组"
      />

      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">关卡 01 · 26 个英文字母</p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">英语字母与发音入门</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            已掌握 <span className="font-bold text-blue-700 dark:text-blue-400 tabular-nums">{masteredLetters.length}</span> / 26 个字母 · 已听读{' '}
            <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">{new Set([...visitedLetters, ...masteredLetters]).size}</span> 个
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-2xl">
          {[
            { id: 'explore' as const, label: '字母学习' },
            { id: 'listenQuiz' as const, label: '听音选字母' },
            { id: 'matchGame' as const, label: '大小写配对' },
          ].map((tab) => (
            <RippleButton
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode(tab.id);
              }}
              className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </RippleButton>
          ))}
        </div>
      </div>

      {mode === 'explore' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Letter Grid */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              点击任意字母播放动画与发音；完成「听音选字母」「大小写配对」或下方跟读打卡计入已掌握：
            </p>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {ALPHABET_DATA.map((item) => {
                const isSelected = selected.letter === item.letter;
                const isMastered = masteredLetters.includes(item.letter);
                const isVisited = visitedLetters.includes(item.letter);
                return (
                  <motion.button
                    key={item.letter}
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleSelectLetter(item)}
                    className={`relative min-h-[54px] rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                        : isMastered
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-slate-100 hover:border-blue-300'
                        : isVisited
                        ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <span className="text-lg font-bold leading-none">
                      {item.letter}
                      <span className="text-sm font-medium opacity-80 ml-0.5">{item.lower}</span>
                    </span>
                    <span className={`text-[10px] font-ipa mt-1 ${isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-400'}`}>
                      {item.phonicSound}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Detail & Animated Stroke Board */}
          <motion.div
            key={selected.letter}
            initial={{ opacity: 0.6, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5 transition-transform hover:scale-[1.005]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800 flex items-center justify-center text-4xl font-extrabold text-blue-700 dark:text-blue-300">
                  {selected.letter}{selected.lower}
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>字母读音</span>
                    <span className="font-ipa font-semibold text-slate-800 dark:text-slate-200">{selected.nameIpa}</span>
                    <span aria-hidden="true">·</span>
                    <span>常见发音</span>
                    <span className="font-ipa font-semibold text-orange-600 dark:text-orange-400">{selected.phonicSound}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">{selected.phonicTip}</p>
                </div>
              </div>
              <AudioControls text={`${selected.letter}. ${selected.word}`} soundEnabled={soundEnabled} />
            </div>

            {/* Animated Stroke Canvas */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-32 h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 relative">
                <svg viewBox="0 0 100 100" className="w-28 h-28">
                  <line x1="10" y1="50" x2="90" y2="50" stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.5" />
                  <line x1="50" y1="10" x2="50" y2="90" stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.5" />
                  <path
                    d={selected.svgPath}
                    fill="none"
                    stroke="#94a3b8"
                    strokeOpacity="0.3"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    key={`${selected.letter}-${strokeReplayKey}`}
                    d={selected.svgPath}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-draw-stroke"
                  />
                </svg>
              </div>
              <div className="flex-1 text-center sm:text-left space-y-2">
                <p className="text-sm font-bold text-slate-900 dark:text-white">书写笔画动画示范</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  跟着蓝色线条的轨迹用手指在屏幕上描一遍，记住大写 {selected.letter} 的笔顺！
                </p>
                <RippleButton
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setStrokeReplayKey((k) => k + 1);
                  }}
                  className="min-h-[42px] px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-300 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重播笔画动画</span>
                </RippleButton>
              </div>
            </div>

            {/* Word & Sentence */}
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selected.emoji}</span>
                  <div>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      {selected.word}{' '}
                      <span className="text-sm font-normal font-ipa text-slate-500 dark:text-slate-400">{selected.wordIpa}</span>
                    </p>
                    <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{selected.wordMeaning}</p>
                  </div>
                </div>
                <AudioControls text={selected.word} soundEnabled={soundEnabled} compact />
              </div>

              <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{selected.sentence}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{selected.sentenceZh}</p>
                </div>
                <AudioControls text={selected.sentence} soundEnabled={soundEnabled} compact />
              </div>
            </div>

            <SpeakingPracticeBox
              targetText={selected.word}
              targetIpa={selected.wordIpa}
              targetZh={selected.wordMeaning}
              soundEnabled={soundEnabled}
              onPracticeDone={() => {
                onSpeakingPractice();
                onMasterLetter(selected.letter);
              }}
            />
          </motion.div>
        </div>
      )}

      {mode === 'listenQuiz' && (
        <ShakeContainer shakeKey={quizShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>听音选字母挑战</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">已答对：{quizScore} 题</span>
          </div>

          <div className="space-y-3">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">点击播放发音，选出你听到的字母：</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <RippleButton
                type="button"
                onClick={() => speakEnglish(quizBatch.target.letter, { rate: 'normal' })}
                className="min-h-[52px] px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5" />
                <span>播放字母发音</span>
              </RippleButton>
              <RippleButton
                type="button"
                onClick={() => speakEnglish(`${quizBatch.target.letter}. ${quizBatch.target.word}`, { rate: 'slow' })}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-800 font-semibold text-sm cursor-pointer"
              >
                慢速+提示词
              </RippleButton>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {quizBatch.options.map((opt) => {
              const chosen = quizPicked === opt.letter;
              const isTarget = opt.letter === quizBatch.target.letter;
              return (
                <RippleButton
                  key={opt.letter}
                  type="button"
                  onClick={() => handleQuizPick(opt.letter)}
                  className={`min-h-[84px] rounded-2xl border text-3xl font-extrabold transition-all cursor-pointer flex flex-col items-center justify-center hover:scale-[1.02] ${
                    quizPicked
                      ? isTarget
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : chosen
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-800 dark:text-amber-200'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:bg-blue-50/40 text-slate-900 dark:text-white'
                  }`}
                >
                  <span>{opt.letter} {opt.lower}</span>
                  {quizPicked && (
                    <span className="text-xs font-medium mt-1">
                      {opt.emoji} {opt.word}
                    </span>
                  )}
                </RippleButton>
              );
            })}
          </div>

          {quizPicked && (
            <div className="space-y-3 text-left">
              <AnswerFeedbackBanner
                triggerKey={quizFeedbackKey}
                isCorrect={quizPicked === quizBatch.target.letter}
                points={10}
                message={
                  quizPicked === quizBatch.target.letter
                    ? `太棒了！${quizBatch.target.letter} (${quizBatch.target.word}) 回答正确！`
                    : `正确答案是 ${quizBatch.target.letter}（${quizBatch.target.word}，${quizBatch.target.wordMeaning}），再听一遍记住它！`
                }
              />
              <div className="text-center">
                <RippleButton
                  type="button"
                  onClick={() => {
                    setQuizPicked(null);
                    setQuizIndex((i) => i + 1);
                  }}
                  className="min-h-[46px] px-7 py-2.5 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white font-semibold text-sm cursor-pointer"
                >
                  下一题
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}

      {mode === 'matchGame' && (
        <ShakeContainer shakeKey={matchShakeKey} className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">字母大小写配对游戏</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">先点左边一个大写字母，再点右边对应的小写字母</p>
            </div>
            <span className="text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
              {matchedPairs.length} / {matchSet.uppers.length} 已配对
            </span>
          </div>

          {matchFeedback && (
            <AnswerFeedbackBanner
              triggerKey={matchFeedback.key}
              isCorrect={matchFeedback.ok}
              points={5}
              message={matchFeedback.msg}
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">大写字母</p>
              {matchSet.uppers.map((item) => {
                const done = matchedPairs.includes(item.letter);
                const active = pickedUpper === item.letter;
                return (
                  <RippleButton
                    key={item.letter}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setPickedUpper(item.letter);
                    }}
                    className={`w-full min-h-[54px] rounded-2xl border text-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02] ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-70'
                        : active
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 text-slate-900 dark:text-white'
                    }`}
                  >
                    <span>{item.letter}</span>
                    {done && <CheckCircle2 className="w-4 h-4" />}
                  </RippleButton>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">小写字母</p>
              {matchSet.lowers.map((item) => {
                const done = matchedPairs.includes(item.letter);
                const flash = wrongFlash === item.lower;
                return (
                  <RippleButton
                    key={item.lower}
                    type="button"
                    disabled={done}
                    onClick={() => handleLowerPick(item)}
                    className={`w-full min-h-[54px] rounded-2xl border text-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02] ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-70'
                        : flash
                        ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-400 text-amber-900 dark:text-amber-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-orange-300 text-slate-900 dark:text-white'
                    }`}
                  >
                    <span>{item.lower}</span>
                    {done && <Sparkles className="w-4 h-4" />}
                  </RippleButton>
                );
              })}
            </div>
          </div>
        </ShakeContainer>
      )}
    </div>
  );
};
