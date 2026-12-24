import React, { useEffect, useState } from 'react';
import { Blocks, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { GrammarTopic } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { isAcceptedAnswer } from '../../utils/answerMatching';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, LineByLinePlayer } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface GrammarModuleProps {
  masteredGrammar: string[];
  grammarSolvedMap?: Record<string, number[]>;
  soundEnabled: boolean;
  onMasterGrammar: (topicId: string) => void;
  onSolveGrammarExercise?: (topicId: string, exerciseIdx: number, requiredToMaster: number) => void;
  onRecordAnswer: (isCorrect: boolean, mistake?: { id: string; prompt: string; expected: string; meaning: string; tip: string }) => void;
}

const ROLE_STYLES: Record<string, string> = {
  subject: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200',
  verb: 'bg-orange-50 dark:bg-orange-950/60 border-orange-200 dark:border-orange-800 text-orange-900 dark:text-orange-200',
  object: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
  prep: 'bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-800 text-violet-900 dark:text-violet-200',
  modifier: 'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200',
};

export const GrammarModule: React.FC<GrammarModuleProps> = ({
  masteredGrammar,
  grammarSolvedMap = {},
  soundEnabled,
  onMasterGrammar,
  onSolveGrammarExercise,
  onRecordAnswer,
}) => {
  const [selected, setSelected] = useState<GrammarTopic>(GRAMMAR_TOPICS[0]);
  const [localSolvedMap, setLocalSolvedMap] = useState<Record<string, number[]>>(() => grammarSolvedMap);
  const [slotChoices, setSlotChoices] = useState<string[]>([
    GRAMMAR_TOPICS[0].interactiveDemo.slots[0].options[0].text,
    GRAMMAR_TOPICS[0].interactiveDemo.slots[1].options[0].text,
  ]);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [builtTokens, setBuiltTokens] = useState<string[]>([]);
  const [buildChecked, setBuildChecked] = useState<'correct' | 'wrong' | null>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [activeExIdx, setActiveExIdx] = useState<number | null>(null);

  useEffect(() => {
    setSlotChoices([
      selected.interactiveDemo.slots[0].options[0].text,
      selected.interactiveDemo.slots[1].options[0].text,
    ]);
    setExerciseIdx(0);
    setPickedOption(null);
    setBuiltTokens([]);
    setBuildChecked(null);
  }, [selected]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const demoResult = selected.interactiveDemo.buildSentence(slotChoices);
  const currentExIdx = exerciseIdx % selected.exercises.length;
  const currentExercise = selected.exercises[currentExIdx];
  const solvedForSelected = Array.from(
    new Set([...(grammarSolvedMap[selected.id] || []), ...(localSolvedMap[selected.id] || [])])
  );
  const requiredToMaster = Math.min(2, selected.exercises.length);

  const markSolvedAndMaybeMaster = () => {
    const nextSolved = Array.from(new Set([...solvedForSelected, currentExIdx]));
    setLocalSolvedMap((prev) => ({ ...prev, [selected.id]: nextSolved }));
    if (onSolveGrammarExercise) {
      onSolveGrammarExercise(selected.id, currentExIdx, requiredToMaster);
    } else if (nextSolved.length >= requiredToMaster) {
      onMasterGrammar(selected.id);
    }
  };

  const handleSelectTopic = (t: GrammarTopic) => {
    playClickSound(soundEnabled);
    setSelected(t);
  };

  const handleExerciseChoice = (opt: string) => {
    if (pickedOption) return;
    setPickedOption(opt);
    setFeedbackKey((k) => k + 1);
    const ok = isAcceptedAnswer(opt, currentExercise.answer, currentExercise.acceptedAnswers);
    if (ok) {
      playCorrectSound(soundEnabled);
      markSolvedAndMaybeMaster();
      onRecordAnswer(true);
    } else {
      playGentleWrongSound(soundEnabled);
      setShakeKey((k) => k + 1);
      onRecordAnswer(false, {
        id: `gram_${selected.id}_${currentExIdx}`,
        prompt: currentExercise.sentenceWithBlank || currentExercise.wrongSentence || currentExercise.promptZh,
        expected: currentExercise.answer,
        meaning: selected.title,
        tip: currentExercise.explanationZh,
      });
    }
  };

  const isExerciseCorrect =
    pickedOption !== null
      ? isAcceptedAnswer(pickedOption, currentExercise.answer, currentExercise.acceptedAnswers)
      : buildChecked === 'correct';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">关卡 05 · 积木式图解语法</p>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">零基础语法图解</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          不背晦涩语法术语！用积木直观拼接英语句子 · 已掌握{' '}
          <span className="font-bold text-sky-700 dark:text-sky-400 tabular-nums">{masteredGrammar.length}</span> / {GRAMMAR_TOPICS.length} 个句型
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Topic Selector */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 space-y-1.5">
          {GRAMMAR_TOPICS.map((t, idx) => {
            const active = selected.id === t.id;
            const mastered = masteredGrammar.includes(t.id);
            return (
              <RippleButton
                key={t.id}
                type="button"
                onClick={() => handleSelectTopic(t)}
                className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {String(idx + 1).padStart(2, '0')}. {t.title}
                  </p>
                  <p className={`text-[11px] truncate ${active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {t.subtitle}
                  </p>
                </div>
                {mastered && (
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                )}
              </RippleButton>
            );
          })}
        </div>

        {/* Right Interactive Lesson */}
        <div className="lg:col-span-8 space-y-5">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0.7, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 space-y-6"
          >
            {/* Title & One-liner */}
            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{selected.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{selected.oneLineZh}</p>
            </div>

            {/* Visual Building Blocks */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Blocks className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>积木公式：{selected.formula}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {selected.blocks.map((b, i) => (
                  <React.Fragment key={i}>
                    <div className={`rounded-2xl border px-4 py-2.5 transition-transform hover:scale-105 ${ROLE_STYLES[b.role]}`}>
                      <p className="text-[10px] font-semibold opacity-75">{b.label}</p>
                      <p className="text-sm font-bold mt-0.5">{b.text}</p>
                    </div>
                    {i < selected.blocks.length - 1 && (
                      <span className="text-slate-400 font-bold">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Interactive Animated Sentence Builder */}
            <div className="rounded-2xl border border-sky-200 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/30 p-4 sm:p-5 space-y-4">
              <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>动态句型实验台：{selected.interactiveDemo.promptZh}</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selected.interactiveDemo.slots.map((slot, sIdx) => (
                  <div key={slot.label} className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{slot.label}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {slot.options.map((opt) => {
                        const active = slotChoices[sIdx] === opt.text;
                        return (
                          <RippleButton
                            key={opt.text}
                            type="button"
                            onClick={() => {
                              playClickSound(soundEnabled);
                              const next = [...slotChoices];
                              next[sIdx] = opt.text;
                              setSlotChoices(next);
                              const built = selected.interactiveDemo.buildSentence(next);
                              speakEnglish(built.en, { rate: 'normal' });
                            }}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? 'bg-sky-600 text-white'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-300'
                            }`}
                          >
                            {opt.text} ({opt.zh})
                          </RippleButton>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <motion.div
                key={demoResult.en}
                initial={{ opacity: 0.7, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white">{demoResult.en}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{demoResult.zh}</p>
                </div>
                <AudioControls text={demoResult.en} soundEnabled={soundEnabled} compact />
              </motion.div>
            </div>

            {/* 3 Real Examples with Play / Slow / Line-by-Line */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">地道例句（支持常速、慢速与逐句连播）：</p>
                <LineByLinePlayer
                  lines={selected.examples.map((e) => e.en)}
                  soundEnabled={soundEnabled}
                  onActiveLineChange={setActiveExIdx}
                  compact
                />
              </div>
              <div className="space-y-2">
                {selected.examples.map((ex, i) => (
                  <div
                    key={i}
                    className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                      activeExIdx === i
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{ex.en}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{ex.zh}</p>
                    </div>
                    <AudioControls text={ex.en} soundEnabled={soundEnabled} compact />
                  </div>
                ))}
              </div>
            </div>

            {/* Common Mistake Comparison */}
            <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-1.5 text-xs">
              <p className="font-bold text-amber-950 dark:text-amber-200">常见错误对比</p>
              <p className="text-slate-700 dark:text-slate-300">❌ 常见误区：<span className="line-through">{selected.mistake.wrong}</span></p>
              <p className="text-emerald-800 dark:text-emerald-300 font-semibold">✅ 正确说法：{selected.mistake.right}</p>
              <p className="text-slate-600 dark:text-slate-300 pt-0.5">原因：{selected.mistake.reasonZh}</p>
            </div>
          </motion.div>

          {/* Interactive Exercise Card */}
          <ShakeContainer shakeKey={shakeKey} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">互动巩固小练习</p>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                第 {currentExIdx + 1} / {selected.exercises.length} 题 · 本组已答对 {solvedForSelected.length} / {selected.exercises.length}（答对 {requiredToMaster} 题掌握）
              </span>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{currentExercise.promptZh}</p>
            {currentExercise.sentenceWithBlank && (
              <p className="text-lg font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
                {currentExercise.sentenceWithBlank}
              </p>
            )}
            {currentExercise.wrongSentence && (
              <p className="text-base font-semibold text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 rounded-2xl p-4 border border-amber-200 dark:border-amber-800">
                原句：{currentExercise.wrongSentence}
              </p>
            )}

            {(currentExercise.type === 'choice' || currentExercise.type === 'fix') && currentExercise.options && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {currentExercise.options.map((opt) => {
                  const chosen = pickedOption === opt;
                  const isAnswer = isAcceptedAnswer(opt, currentExercise.answer, currentExercise.acceptedAnswers);
                  return (
                    <RippleButton
                      key={opt}
                      type="button"
                      onClick={() => handleExerciseChoice(opt)}
                      className={`min-h-[48px] px-4 py-2 rounded-2xl border font-bold text-sm transition-all hover:scale-[1.02] cursor-pointer ${
                        pickedOption
                          ? isAnswer
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : chosen
                            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-800 dark:text-amber-200'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-900 dark:text-white'
                      }`}
                    >
                      {opt}
                    </RippleButton>
                  );
                })}
              </div>
            )}

            {currentExercise.type === 'build' && currentExercise.wordBank && (
              <div className="space-y-3">
                <div className="min-h-[58px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 flex flex-wrap gap-2">
                  {builtTokens.length === 0 ? (
                    <span className="text-xs text-slate-400 m-auto">点选下方积木组成句子…</span>
                  ) : (
                    builtTokens.map((w, idx) => (
                      <RippleButton
                        key={`${w}-${idx}`}
                        type="button"
                        onClick={() => {
                          if (buildChecked) return;
                          setBuiltTokens((prev) => prev.filter((_, i) => i !== idx));
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer"
                      >
                        {w}
                      </RippleButton>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentExercise.wordBank.map((w, idx) => {
                    const usedCount = builtTokens.filter((t) => t === w).length;
                    const totalBeforeOrAt = currentExercise.wordBank!.slice(0, idx + 1).filter((t) => t === w).length;
                    const used = usedCount >= totalBeforeOrAt;
                    return (
                      <RippleButton
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={used || buildChecked !== null}
                        onClick={() => {
                          playClickSound(soundEnabled);
                          setBuiltTokens((prev) => [...prev, w]);
                        }}
                        className={`min-h-[42px] px-4 rounded-xl border text-sm font-semibold cursor-pointer ${
                          used
                            ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600'
                            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-sky-400 text-slate-900 dark:text-white'
                        }`}
                      >
                        {w}
                      </RippleButton>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <RippleButton
                    type="button"
                    onClick={() => {
                      setBuiltTokens([]);
                      setBuildChecked(null);
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    重排
                  </RippleButton>
                  <RippleButton
                    type="button"
                    disabled={builtTokens.length === 0}
                    onClick={() => {
                      const builtStr = builtTokens.join(' ').trim();
                      const ok = isAcceptedAnswer(
                        builtStr,
                        currentExercise.answer,
                        currentExercise.acceptedAnswers
                      );
                      setBuildChecked(ok ? 'correct' : 'wrong');
                      setFeedbackKey((k) => k + 1);
                      if (ok) {
                        playCorrectSound(soundEnabled);
                        markSolvedAndMaybeMaster();
                        onRecordAnswer(true);
                        speakEnglish(builtStr, { rate: 'normal' });
                      } else {
                        playGentleWrongSound(soundEnabled);
                        setShakeKey((k) => k + 1);
                        onRecordAnswer(false, {
                          id: `gram_${selected.id}_${currentExIdx}`,
                          prompt: currentExercise.promptZh,
                          expected: currentExercise.answer,
                          meaning: selected.title,
                          tip: currentExercise.explanationZh,
                        });
                      }
                    }}
                    className="min-h-[42px] px-5 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    检查积木
                  </RippleButton>
                </div>
              </div>
            )}

            {(pickedOption || buildChecked) && (
              <div className="space-y-3">
                <AnswerFeedbackBanner
                  triggerKey={feedbackKey}
                  isCorrect={isExerciseCorrect}
                  points={12}
                  message={
                    isExerciseCorrect
                      ? `答对啦！${currentExercise.answer} · ${currentExercise.explanationZh}`
                      : `正确答案：${currentExercise.answer}（${currentExercise.explanationZh}）`
                  }
                />
                <div className="flex justify-end">
                  <RippleButton
                    type="button"
                    onClick={() => {
                      setExerciseIdx((i) => i + 1);
                      setPickedOption(null);
                      setBuiltTokens([]);
                      setBuildChecked(null);
                    }}
                    className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    下一题
                  </RippleButton>
                </div>
              </div>
            )}
          </ShakeContainer>
        </div>
      </div>
    </div>
  );
};
