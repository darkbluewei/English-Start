import React, { useEffect, useMemo, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { BLENDER_BOT_RECIPES, PHONICS_RULES } from '../../data/phonicsData';
import { PhonicsRule } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface PhonicsModuleProps {
  masteredPhonics: string[];
  soundEnabled: boolean;
  onMasterPhonics: (ruleId: string) => void;
  onRecordAnswer: (isCorrect: boolean) => void;
  onSpeakingPractice: () => void;
}

type PhonicsTab = 'rules' | 'blender' | 'sort' | 'contrast';

export const PhonicsModule: React.FC<PhonicsModuleProps> = ({
  masteredPhonics,
  soundEnabled,
  onMasterPhonics,
  onRecordAnswer,
  onSpeakingPractice,
}) => {
  const [tab, setTab] = useState<PhonicsTab>('rules');
  const [selectedRule, setSelectedRule] = useState<PhonicsRule>(PHONICS_RULES[0]);
  const [visitedPhonics, setVisitedPhonics] = useState<string[]>(() => masteredPhonics);
  const [activeSegWord, setActiveSegWord] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Blender Bot
  const [botOnset, setBotOnset] = useState('c');
  const [botRime, setBotRime] = useState('ake');
  const matchedRecipe = BLENDER_BOT_RECIPES.find((r) => r.onset === botOnset && r.rime === botRime);

  // Sound Sorting Game
  const [sortRound, setSortRound] = useState(0);
  const [sortResult, setSortResult] = useState<{ ok: boolean; msg: string; key: number } | null>(null);
  const [sortShakeKey, setSortShakeKey] = useState(0);
  const [sortScore, setSortScore] = useState(0);

  const sortChallenges = useMemo(
    () => [
      { word: 'cake', target: 'a-e', left: 'a-e', right: 'ee', leftLabel: 'a-e (/eɪ/)', rightLabel: 'ee (/iː/)' },
      { word: 'tree', target: 'ee', left: 'a-e', right: 'ee', leftLabel: 'a-e (/eɪ/)', rightLabel: 'ee (/iː/)' },
      { word: 'ship', target: 'sh', left: 'sh', right: 'ch', leftLabel: 'sh (/ʃ/ 嘘)', rightLabel: 'ch (/tʃ/ 吃)' },
      { word: 'chair', target: 'ch', left: 'sh', right: 'ch', leftLabel: 'sh (/ʃ/ 嘘)', rightLabel: 'ch (/tʃ/ 吃)' },
      { word: 'night', target: 'igh', left: 'igh', right: 'oa', leftLabel: 'igh (/aɪ/)', rightLabel: 'oa (/oʊ/)' },
      { word: 'boat', target: 'oa', left: 'igh', right: 'oa', leftLabel: 'igh (/aɪ/)', rightLabel: 'oa (/oʊ/)' },
      { word: 'rain', target: 'ai', left: 'ai', right: 'oo', leftLabel: 'ai (/eɪ/)', rightLabel: 'oo (/uː/)' },
      { word: 'moon', target: 'oo', left: 'ai', right: 'oo', leftLabel: 'ai (/eɪ/)', rightLabel: 'oo (/uː/)' },
    ],
    []
  );

  const currentSort = sortChallenges[sortRound % sortChallenges.length];
  const contrastRules = PHONICS_RULES.filter((r) => r.contrastPair);

  const handleRuleSelect = (rule: PhonicsRule) => {
    playClickSound(soundEnabled);
    setSelectedRule(rule);
    setVisitedPhonics((prev) => (prev.includes(rule.id) ? prev : [...prev, rule.id]));
    speakEnglish(rule.words[0].word, { rate: 'slow' });
  };

  const handleSortPick = (choice: string) => {
    if (sortResult) return;
    const ok = choice === currentSort.target;
    if (ok) {
      playCorrectSound(soundEnabled);
      setSortScore((s) => s + 1);
      setSortResult({ ok: true, msg: `太准了！${currentSort.word} 属于 ${choice} 组合！`, key: Date.now() });
      onRecordAnswer(true);
      const matchedRule = PHONICS_RULES.find(
        (r) => r.pattern.toLowerCase().includes(currentSort.target.toLowerCase())
      );
      if (matchedRule) {
        onMasterPhonics(matchedRule.id);
      }
    } else {
      playGentleWrongSound(soundEnabled);
      setSortShakeKey((k) => k + 1);
      setSortResult({ ok: false, msg: `仔细看拼写和发音哦，${currentSort.word} 属于 ${currentSort.target} 组合！`, key: Date.now() });
      onRecordAnswer(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">关卡 02 · 见词能读</p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">自然拼读与基础发音</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            已掌握 <span className="font-bold text-violet-700 dark:text-violet-400 tabular-nums">{masteredPhonics.length}</span> / {PHONICS_RULES.length} 组核心字母组合 · 已听读{' '}
            <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">{new Set([...visitedPhonics, ...masteredPhonics]).size}</span> 组
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-2xl">
          {[
            { id: 'rules' as const, label: '15 组规则' },
            { id: 'blender' as const, label: '拼读机器人' },
            { id: 'sort' as const, label: '声音分类' },
            { id: 'contrast' as const, label: '发音对比' },
          ].map((t) => (
            <RippleButton
              key={t.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setTab(t.id);
              }}
              className={`min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </RippleButton>
          ))}
        </div>
      </div>

      {tab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">点击任意字母组合学习规律；完成下方跟读打卡或「声音分类」计入已掌握：</p>
            <div className="grid grid-cols-3 gap-2">
              {PHONICS_RULES.map((rule) => {
                const active = selectedRule.id === rule.id;
                const mastered = masteredPhonics.includes(rule.id);
                const visited = visitedPhonics.includes(rule.id);
                return (
                  <RippleButton
                    key={rule.id}
                    type="button"
                    onClick={() => handleRuleSelect(rule)}
                    className={`min-h-[60px] rounded-2xl border p-2.5 flex flex-col items-center justify-center transition-all hover:scale-[1.03] cursor-pointer ${
                      active
                        ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                        : mastered
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-slate-100 hover:border-violet-300'
                        : visited
                        ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-slate-800 dark:text-slate-200 hover:border-violet-300'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <span className="text-lg font-extrabold">{rule.pattern}</span>
                    <span className={`text-[11px] font-ipa ${active ? 'text-violet-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {rule.ipa}
                    </span>
                  </RippleButton>
                );
              })}
            </div>
          </div>

          <motion.div
            key={selectedRule.id}
            initial={{ opacity: 0.7, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-400">
                <span>字母组合：{selectedRule.pattern}</span>
                <span aria-hidden="true">·</span>
                <span className="font-ipa">{selectedRule.ipa}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{selectedRule.titleZh}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{selectedRule.tipZh}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                高频例词（点击音节积木可以拆解记忆，点击喇叭听慢速/正常发音）：
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedRule.words.map((w) => (
                  <div
                    key={w.word}
                    className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 p-3.5 space-y-2.5 transition-transform hover:scale-[1.02]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{w.emoji}</span>
                        <div>
                          <p className="text-base font-bold text-slate-900 dark:text-white">{w.word}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-ipa text-violet-700 dark:text-violet-400">{w.ipa}</span> · {w.meaning}
                          </p>
                        </div>
                      </div>
                      <AudioControls text={w.word} soundEnabled={soundEnabled} compact />
                    </div>

                    {/* Clickable segments */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {w.segments.map((seg, i) => {
                        const isHighlight = seg === selectedRule.pattern;
                        const isClicked = activeSegWord === `${w.word}-${i}`;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setActiveSegWord(`${w.word}-${i}`);
                              speakEnglish(w.word, { rate: 'slow' });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-transform active:scale-95 cursor-pointer ${
                              isClicked
                                ? 'bg-blue-600 text-white'
                                : isHighlight
                                ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-700'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {seg}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <SpeakingPracticeBox
              targetText={selectedRule.words[0].word}
              targetIpa={selectedRule.words[0].ipa}
              targetZh={`${selectedRule.words[0].meaning}（练习 ${selectedRule.pattern} 发音）`}
              soundEnabled={soundEnabled}
              onPracticeDone={() => {
                onSpeakingPractice();
                onMasterPhonics(selectedRule.id);
              }}
            />
          </motion.div>
        </div>
      )}

      {tab === 'blender' && (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">拼读机器人 Blender Bot</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">像搭积木一样，把“声母头”和“韵母尾”拼成一个真实英语单词！</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">1. 选择开头辅音：</p>
              <div className="flex flex-wrap gap-2">
                {['c', 'm', 'l', 'b', 'r', 'tr', 'n', 'sh', 'f'].map((o) => (
                  <RippleButton
                    key={o}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setBotOnset(o);
                    }}
                    className={`min-h-[44px] min-w-[46px] px-3 rounded-xl font-bold text-base cursor-pointer transition-all hover:scale-105 ${
                      botOnset === o
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {o}
                  </RippleButton>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">2. 选择拼读尾音组：</p>
              <div className="flex flex-wrap gap-2">
                {['ake', 'ike', 'ain', 'oat', 'ight', 'op', 'ood'].map((r) => (
                  <RippleButton
                    key={r}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setBotRime(r);
                    }}
                    className={`min-h-[44px] px-3.5 rounded-xl font-bold text-base cursor-pointer transition-all hover:scale-105 ${
                      botRime === r
                        ? 'bg-orange-500 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-orange-300'
                    }`}
                  >
                    -{r}
                  </RippleButton>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/30 p-5 text-center space-y-3">
            <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-extrabold flex-wrap">
              <span className="px-3 py-1.5 rounded-xl bg-blue-100 dark:bg-blue-900/70 text-blue-800 dark:text-blue-200">{botOnset}</span>
              <span className="text-slate-400">+</span>
              <span className="px-3 py-1.5 rounded-xl bg-orange-100 dark:bg-orange-900/70 text-orange-800 dark:text-orange-200">{botRime}</span>
              <span className="text-slate-400">=</span>
              <span className="px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-700 text-slate-900 dark:text-white">
                {botOnset}{botRime}
              </span>
            </div>

            {matchedRecipe ? (
              <div className="space-y-2 pt-1">
                <p className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                  {matchedRecipe.emoji} 成功拼出真实单词：{matchedRecipe.word}{' '}
                  <span className="font-ipa text-sm font-normal text-slate-600 dark:text-slate-300">{matchedRecipe.ipa}</span> ·{' '}
                  {matchedRecipe.meaning}
                </p>
                <AudioControls text={matchedRecipe.word} soundEnabled={soundEnabled} />
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  这是一个模拟发音组合 “{botOnset}{botRime}”，点击试听机器人怎么拼读它，或试试 c+ake / b+ike / r+ain！
                </p>
                <AudioControls text={`${botOnset}${botRime}`} soundEnabled={soundEnabled} compact />
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'sort' && (
        <ShakeContainer shakeKey={sortShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>声音分类挑战</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">得分：{sortScore}</span>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">听下面这个单词的发音，把它分进正确的发音篮子里：</p>
            <motion.div
              key={currentSort.word}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex flex-col items-center gap-3 bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 rounded-2xl px-8 py-5"
            >
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{currentSort.word}</span>
              <AudioControls text={currentSort.word} soundEnabled={soundEnabled} />
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: currentSort.left, label: currentSort.leftLabel },
              { id: currentSort.right, label: currentSort.rightLabel },
            ].map((bucket) => (
              <RippleButton
                key={bucket.id}
                type="button"
                onClick={() => handleSortPick(bucket.id)}
                className="min-h-[68px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-violet-500 hover:bg-violet-50/40 dark:hover:bg-violet-950/40 p-4 text-base font-bold text-slate-800 dark:text-slate-100 transition-all hover:scale-[1.02] cursor-pointer"
              >
                {bucket.label}
              </RippleButton>
            ))}
          </div>

          {sortResult && (
            <div className="space-y-3 text-left">
              <AnswerFeedbackBanner
                triggerKey={sortResult.key}
                isCorrect={sortResult.ok}
                points={10}
                message={sortResult.msg}
              />
              <div className="text-center">
                <RippleButton
                  type="button"
                  onClick={() => {
                    setSortResult(null);
                    setSortRound((r) => r + 1);
                  }}
                  className="min-h-[46px] px-6 py-2 rounded-xl bg-slate-900 dark:bg-violet-600 text-white text-sm font-semibold cursor-pointer"
                >
                  下一词
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}

      {tab === 'contrast' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contrastRules.map((rule) => {
            const pair = rule.contrastPair!;
            return (
              <div
                key={rule.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3 transition-transform hover:scale-[1.015]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-700 dark:text-violet-400">易混发音对比 · {rule.pattern}</span>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5 space-y-2">
                    <div>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">{pair.wordA}</span>
                      <p className="text-xs font-ipa text-blue-700 dark:text-blue-400 mt-0.5">{pair.ipaA}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{pair.meaningA}</p>
                    </div>
                    <AudioControls text={pair.wordA} soundEnabled={soundEnabled} compact />
                  </div>

                  <div className="rounded-2xl bg-orange-50/70 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 p-3.5 space-y-2">
                    <div>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">{pair.wordB}</span>
                      <p className="text-xs font-ipa text-orange-700 dark:text-orange-400 mt-0.5">{pair.ipaB}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{pair.meaningB}</p>
                    </div>
                    <AudioControls text={pair.wordB} soundEnabled={soundEnabled} compact />
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pair.noteZh}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
