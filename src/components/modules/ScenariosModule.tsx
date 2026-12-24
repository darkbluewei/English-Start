import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  FastForward,
  Headphones,
  Lightbulb,
  MessageSquarePlus,
  MessageSquareText,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Theater,
  Volume2,
} from 'lucide-react';
import { PHRASES_DATA, PHRASE_CATEGORIES } from '../../data/phrasesData';
import { PRONUNCIATION_GUIDES } from '../../data/pronunciationGuides';
import { ROLEPLAY_SCRIPTS, RoleplayScenarioScript } from '../../data/roleplayScripts';
import { SPEAKING_SCENARIOS } from '../../data/scenariosData';
import { THEME_DIALOGUES } from '../../data/themeDialogues';
import { PhraseCategory, PhraseItem, SpeakingScenario } from '../../types';
import {
  FREE_EXPRESSION_PROMPTS,
  generateFreeExpressionSentences,
} from '../../utils/freeExpression';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText } from '../../utils/answerMatching';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playGentleWrongSound,
} from '../../utils/soundEffects';
import { AudioControls, LineByLinePlayer, SpeakingPracticeBox } from '../common/AudioButton';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

type SpeakingMode =
  | 'scenarios'
  | 'shadowing'
  | 'roleplay'
  | 'freeExpress'
  | 'pronunciation'
  | 'scoring';

interface ScenariosModuleProps {
  completedScenarios: string[];
  soundEnabled: boolean;
  onCompleteScenario: (scenarioId: string) => void;
  onCompleteDialogue?: () => void;
  onSpeakingPractice: (itemId?: string) => void;
  onRecordAnswer: (isCorrect: boolean) => void;
  onOpenVoiceSettings?: () => void;
  customPhrases?: PhraseItem[];
}

interface UnifiedLine {
  speaker: 'A' | 'B';
  name: string;
  avatar: string;
  en: string;
  ipa: string;
  zh: string;
}

const SHADOW_PAUSE_SECONDS = 4;

export const ScenariosModule: React.FC<ScenariosModuleProps> = ({
  completedScenarios,
  soundEnabled,
  onCompleteScenario,
  onCompleteDialogue,
  onSpeakingPractice,
  onRecordAnswer,
  onOpenVoiceSettings,
  customPhrases = [],
}) => {
  const [mode, setMode] = useState<SpeakingMode>('scenarios');

  // --- Tab 1: 12 Scenarios ---
  const [selected, setSelected] = useState<SpeakingScenario>(SPEAKING_SCENARIOS[0]);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [turnIdx, setTurnIdx] = useState(0);
  const [pickedReply, setPickedReply] = useState<number | null>(null);
  const [replyFeedbackKey, setReplyFeedbackKey] = useState(0);
  const [replyShakeKey, setReplyShakeKey] = useState(0);
  const [speakTargetLine, setSpeakTargetLine] = useState(
    selected.dialogue[1]?.en || selected.corePhrases[0].en
  );
  const [patternSlotIdx, setPatternSlotIdx] = useState(0);
  const [confetti, setConfetti] = useState(false);

  // --- Tab 2: Shadowing ---
  const [shadowSource, setShadowSource] = useState<'scenarios' | 'themes'>('scenarios');
  const [shadowScenarioId, setShadowScenarioId] = useState<string>(SPEAKING_SCENARIOS[0].id);
  const [shadowThemeId, setShadowThemeId] = useState<string>(THEME_DIALOGUES[0].id);
  const [shadowRate, setShadowRate] = useState<'normal' | 'slow'>('slow');
  const [shadowRunning, setShadowRunning] = useState(false);
  const [shadowIdx, setShadowIdx] = useState(0);
  const [shadowPhase, setShadowPhase] = useState<'idle' | 'listening' | 'repeat' | 'done'>('idle');
  const [shadowCountdown, setShadowCountdown] = useState(SHADOW_PAUSE_SECONDS);
  const shadowTimerRef = useRef<number | null>(null);
  const shadowCancelledRef = useRef(false);

  // --- Tab 3: Interactive Roleplay (旅客、顾客、朋友、病人、学生) ---
  const [selectedRoleScript, setSelectedRoleScript] = useState<RoleplayScenarioScript>(
    ROLEPLAY_SCRIPTS[0]
  );
  const [rpTurnIdx, setRpTurnIdx] = useState(0);
  const [rpPickedOptionIdx, setRpPickedOptionIdx] = useState<number | null>(null);
  const [rpSpokenDone, setRpSpokenDone] = useState(false);
  const [rpUsedSpeaking, setRpUsedSpeaking] = useState(false);
  const [rpFinished, setRpFinished] = useState(false);
  const [rpShakeKey, setRpShakeKey] = useState(0);

  // --- Tab 4: Free Expression (自由表达) ---
  const [freePromptIdx, setFreePromptIdx] = useState(0);
  const [keywordInput, setKeywordInput] = useState('coffee, ice, please, to go');
  const [activeFreeIdx, setActiveFreeIdx] = useState(0);

  // --- Tab 5: Pronunciation Guides (发音重点讲解) ---
  const [pronIdx, setPronIdx] = useState(0);
  const [pronQuizVariantIdx, setPronQuizVariantIdx] = useState(0);
  const [pronQuizPicked, setPronQuizPicked] = useState<string | null>(null);
  const [pronQuizKey, setPronQuizKey] = useState(0);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // --- Tab 6: Speaking Scoring / Follow-Along Reference ---
  const [scoreSource, setScoreSource] = useState<'phrases' | 'scenarios' | 'custom'>('phrases');
  const [scoreCategory, setScoreCategory] = useState<PhraseCategory>(PHRASE_CATEGORIES[0].category);
  const [scorePhraseIdx, setScorePhraseIdx] = useState(0);
  const [scoreScenarioId, setScoreScenarioId] = useState(SPEAKING_SCENARIOS[0].id);
  const [scoreLineIdx, setScoreLineIdx] = useState(0);
  const [customSentence, setCustomSentence] = useState('Hello! Nice to meet you.');
  const [sessionScoredItems, setSessionScoredItems] = useState<
    { text: string; grade: 'good' | 'practice' }[]
  >([]);

  useEffect(() => {
    setActiveLineIdx(null);
    setTurnIdx(0);
    setPickedReply(null);
    setPatternSlotIdx(0);
    setSpeakTargetLine(
      selected.dialogue.find((d) => d.speaker === 'B')?.en || selected.corePhrases[0].en
    );
    stopSpeaking();
  }, [selected]);

  const clearShadowTimers = () => {
    shadowCancelledRef.current = true;
    if (shadowTimerRef.current !== null) {
      window.clearInterval(shadowTimerRef.current);
      window.clearTimeout(shadowTimerRef.current);
      shadowTimerRef.current = null;
    }
    stopSpeaking();
  };

  useEffect(() => {
    clearShadowTimers();
    setShadowRunning(false);
    setShadowPhase('idle');
    setActiveLineIdx(null);
    return () => {
      clearShadowTimers();
    };
  }, [mode, shadowSource, shadowScenarioId, shadowThemeId]);

  const shadowDialogueInfo = useMemo(() => {
    if (shadowSource === 'scenarios') {
      const sc = SPEAKING_SCENARIOS.find((s) => s.id === shadowScenarioId) || SPEAKING_SCENARIOS[0];
      return {
        title: `${sc.emoji} ${sc.title}`,
        subtitle: sc.description,
        lines: sc.dialogue as UnifiedLine[],
      };
    }
    const td = THEME_DIALOGUES.find((t) => t.id === shadowThemeId) || THEME_DIALOGUES[0];
    return {
      title: `📘 ${td.theme} · ${td.title}`,
      subtitle: td.sceneZh,
      lines: td.lines as UnifiedLine[],
    };
  }, [shadowSource, shadowScenarioId, shadowThemeId]);

  const runShadowStep = (index: number, lines: UnifiedLine[], rate: 'normal' | 'slow') => {
    if (shadowCancelledRef.current) return;
    if (index >= lines.length) {
      setShadowRunning(false);
      setShadowPhase('done');
      playCelebrationSound(soundEnabled);
      onSpeakingPractice();
      return;
    }

    setShadowIdx(index);
    setShadowPhase('listening');
    setShadowCountdown(SHADOW_PAUSE_SECONDS);

    speakEnglish(lines[index].en, {
      rate,
      onEnd: () => {
        if (shadowCancelledRef.current) return;
        setShadowPhase('repeat');
        let remaining = SHADOW_PAUSE_SECONDS;
        setShadowCountdown(remaining);

        const intervalId = window.setInterval(() => {
          if (shadowCancelledRef.current) {
            window.clearInterval(intervalId);
            return;
          }
          remaining -= 1;
          setShadowCountdown(Math.max(0, remaining));
          if (remaining <= 0) {
            window.clearInterval(intervalId);
            runShadowStep(index + 1, lines, rate);
          }
        }, 1000);
        shadowTimerRef.current = intervalId;
      },
      onError: () => {
        if (shadowCancelledRef.current) return;
        setShadowRunning(false);
        setShadowPhase('idle');
      },
    });
  };

  const handleToggleShadowAuto = () => {
    playClickSound(soundEnabled);
    if (shadowRunning) {
      clearShadowTimers();
      setShadowRunning(false);
      setShadowPhase('idle');
      return;
    }
    const startIndex = shadowPhase === 'done' ? 0 : shadowIdx;
    shadowCancelledRef.current = false;
    setShadowRunning(true);
    runShadowStep(startIndex, shadowDialogueInfo.lines, shadowRate);
  };

  const handleReplayCurrentShadow = () => {
    playClickSound(soundEnabled);
    clearShadowTimers();
    shadowCancelledRef.current = false;
    setShadowRunning(true);
    runShadowStep(shadowIdx, shadowDialogueInfo.lines, shadowRate);
  };

  const handleSkipNextShadow = () => {
    playClickSound(soundEnabled);
    clearShadowTimers();
    const next = shadowIdx + 1;
    if (next >= shadowDialogueInfo.lines.length) {
      setShadowRunning(false);
      setShadowPhase('done');
      playCelebrationSound(soundEnabled);
      onSpeakingPractice();
      return;
    }
    if (shadowRunning) {
      shadowCancelledRef.current = false;
      runShadowStep(next, shadowDialogueInfo.lines, shadowRate);
    } else {
      setShadowIdx(next);
      setShadowPhase('idle');
      speakEnglish(shadowDialogueInfo.lines[next].en, { rate: shadowRate });
    }
  };

  // Free expression generated sentences
  const currentFreePrompt = FREE_EXPRESSION_PROMPTS[freePromptIdx % FREE_EXPRESSION_PROMPTS.length];
  const parsedKeywords = useMemo(
    () =>
      keywordInput
        .split(/[,，\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5),
    [keywordInput]
  );
  const generatedSentences = useMemo(
    () => generateFreeExpressionSentences(parsedKeywords, currentFreePrompt.id),
    [parsedKeywords, currentFreePrompt.id]
  );
  const activeFreeSentence =
    generatedSentences[activeFreeIdx % Math.max(1, generatedSentences.length)];

  // Pronunciation guide active item
  const activePron = PRONUNCIATION_GUIDES[pronIdx % PRONUNCIATION_GUIDES.length];

  // Scoring target
  const allPhrases = useMemo(() => [...PHRASES_DATA, ...customPhrases], [customPhrases]);
  const categoryPhrases = useMemo(
    () => allPhrases.filter((p) => p.category === scoreCategory),
    [allPhrases, scoreCategory]
  );

  const activeScoringTarget = useMemo(() => {
    if (scoreSource === 'phrases') {
      const p = categoryPhrases[scorePhraseIdx % Math.max(1, categoryPhrases.length)] || allPhrases[0];
      return {
        en: p.en,
        ipa: p.ipa,
        zh: p.zh,
        tip: `${p.scene} · ${p.toneReply || p.mistakeTip}`,
      };
    }
    if (scoreSource === 'scenarios') {
      const sc = SPEAKING_SCENARIOS.find((s) => s.id === scoreScenarioId) || SPEAKING_SCENARIOS[0];
      const line = sc.dialogue[scoreLineIdx % sc.dialogue.length] || sc.dialogue[0];
      return {
        en: line.en,
        ipa: line.ipa,
        zh: line.zh,
        tip: `${sc.emoji} ${sc.title} · ${line.name} 的台词`,
      };
    }
    return {
      en: customSentence.trim() || 'Hello! Nice to meet you.',
      ipa: '自由输入练习句',
      zh: '点击上方示范播放，或展开“影子/录音”对比自己的发音',
      tip: '你可以输入任何想练习的英文单词或短句！',
    };
  }, [scoreSource, categoryPhrases, scorePhraseIdx, scoreScenarioId, scoreLineIdx, customSentence]);

  const currentTurn = selected.interactiveTurns[turnIdx % selected.interactiveTurns.length];
  const chosenOption = pickedReply !== null ? currentTurn.options[pickedReply] : null;
  const patternOpt =
    selected.patternReplacer.options[patternSlotIdx % selected.patternReplacer.options.length];
  const replacedSentence = `${selected.patternReplacer.templateBefore}${patternOpt.en}${selected.patternReplacer.templateAfter}`;

  const currentShadowLine =
    shadowDialogueInfo.lines[Math.min(shadowIdx, shadowDialogueInfo.lines.length - 1)];

  const currentRpTurn =
    selectedRoleScript.turns[Math.min(rpTurnIdx, selectedRoleScript.turns.length - 1)];
  const bestRpReply =
    currentRpTurn.options.find((o) => o.isBest) || currentRpTurn.options[0];
  const rpTurnRevealed = rpPickedOptionIdx !== null || rpSpokenDone;

  return (
    <div className="space-y-6">
      <ConfettiBurst
        visible={confetti}
        title={`完成「${selected.title}」口语实战！`}
        subtitle="你已经能在真实生活场景中听懂对方并自信回应啦！继续挑战下一个练习吧。"
        stars={3}
        xpEarned={35}
        onClose={() => setConfetti(false)}
      />

      {/* Header + Voice Settings Quick Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
            关卡 06 · 强化口语与发音训练中心
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            零基础口语与发音中心
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            已完成{' '}
            <span className="font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {completedScenarios.length}
            </span>{' '}
            / {SPEAKING_SCENARIOS.length} 个生活场景 · 支持示范、慢速、逐词、影子跟读与录音回放对比
          </p>
        </div>

        {onOpenVoiceSettings && (
          <RippleButton
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenVoiceSettings();
            }}
            className="min-h-[42px] px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Settings2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>语音模块 / 音色切换</span>
          </RippleButton>
        )}
      </div>

      {/* 6 Speaking & Pronunciation Modes Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          {
            id: 'scenarios' as const,
            label: `${SPEAKING_SCENARIOS.length}大场景实战`,
            sub: '逐句精听与问答',
            icon: MessageSquareText,
            activeBg: 'bg-rose-600 border-rose-600 text-white',
          },
          {
            id: 'shadowing' as const,
            label: '影子跟读模式',
            sub: '放一句停4秒跟读',
            icon: Headphones,
            activeBg: 'bg-blue-600 border-blue-600 text-white',
          },
          {
            id: 'roleplay' as const,
            label: '角色扮演',
            sub: '旅客/顾客/朋友/病人/学生',
            icon: Theater,
            activeBg: 'bg-violet-600 border-violet-600 text-white',
          },
          {
            id: 'freeExpress' as const,
            label: '自由表达',
            sub: '3-5词生成A1参考句',
            icon: MessageSquarePlus,
            activeBg: 'bg-indigo-600 border-indigo-600 text-white',
          },
          {
            id: 'pronunciation' as const,
            label: '发音重点讲解',
            sub: 'th · r/l · v/w · 重音语调',
            icon: BookOpenCheck,
            activeBg: 'bg-amber-600 border-amber-600 text-white',
          },
          {
            id: 'scoring' as const,
            label: '跟读自评台',
            sub: '逐词听音与录音对比',
            icon: Mic,
            activeBg: 'bg-emerald-600 border-emerald-600 text-white',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <RippleButton
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode(tab.id);
              }}
              className={`min-h-[64px] p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                active
                  ? `${tab.activeBg} shadow-sm`
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-300'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{tab.label}</p>
                <p
                  className={`text-[10px] truncate ${
                    active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.sub}
                </p>
              </div>
            </RippleButton>
          );
        })}
      </div>

      {/* ==================== MODE 1: 12 SCENARIOS ==================== */}
      {mode === 'scenarios' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {SPEAKING_SCENARIOS.map((sc) => {
              const active = selected.id === sc.id;
              const done = completedScenarios.includes(sc.id);
              return (
                <RippleButton
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSelected(sc);
                  }}
                  className={`min-h-[68px] p-2.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all hover:scale-[1.03] cursor-pointer relative ${
                    active
                      ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                      : done
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-slate-100 hover:border-rose-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-300'
                  }`}
                >
                  <span className="text-xl">{sc.emoji}</span>
                  <span className="text-xs font-bold truncate max-w-full">{sc.title}</span>
                  {done && !active && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute top-1.5 right-1.5" />
                  )}
                </RippleButton>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selected.emoji} {selected.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {selected.description}
                    </p>
                  </div>
                  <LineByLinePlayer
                    lines={selected.dialogue.map((d) => d.en)}
                    soundEnabled={soundEnabled}
                    onActiveLineChange={setActiveLineIdx}
                    compact
                  />
                </div>

                {/* Core Words & Phrases */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      核心词汇（支持示范/慢速/逐词/录音）：
                    </p>
                    <div className="space-y-2">
                      {selected.coreWords.map((w) => (
                        <div
                          key={w.word}
                          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {w.word}{' '}
                              <span className="font-ipa font-normal text-slate-500 dark:text-slate-400">
                                {w.ipa}
                              </span>
                            </span>
                            <span className="text-xs text-slate-600 dark:text-slate-300">
                              {w.meaning}
                            </span>
                          </div>
                          <AudioControls text={w.word} soundEnabled={soundEnabled} compact />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      高频必背短语（支持示范/慢速/逐词/录音）：
                    </p>
                    <div className="space-y-2">
                      {selected.corePhrases.map((p) => (
                        <div
                          key={p.en}
                          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{p.en}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{p.zh}</p>
                          </div>
                          <AudioControls text={p.en} soundEnabled={soundEnabled} compact />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Dialogue Bubbles */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      实战对话（点击任意句子可设为右侧跟读目标）：
                    </p>
                    <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                      对话 4 动作：接话 · 追问 · 确认 · 礼貌结束
                    </span>
                  </div>
                  {selected.dialogue.map((line, i) => {
                    const isUser = line.speaker === 'B';
                    const isPlaying = activeLineIdx === i;
                    const lower = line.en.toLowerCase();
                    const skillBadge =
                      i === 0
                        ? '开场接话'
                        : i === selected.dialogue.length - 1
                        ? '礼貌结束'
                        : lower.includes('?')
                        ? '礼貌追问'
                        : '复述确认';
                    return (
                      <div
                        key={i}
                        onClick={() => setSpeakTargetLine(line.en)}
                        className={`w-full text-left rounded-2xl p-3.5 border transition-all cursor-pointer space-y-2.5 ${
                          isPlaying
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : isUser
                            ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 hover:border-blue-400 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-900 dark:text-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl shrink-0">{line.avatar}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p
                                className={`text-[11px] font-semibold ${
                                  isPlaying ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {line.name}
                              </p>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                                  isPlaying
                                    ? 'bg-white/20 text-white'
                                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {skillBadge}
                              </span>
                            </div>
                            <p className="text-sm sm:text-base font-bold mt-0.5">{line.en}</p>
                            <p
                              className={`text-xs font-ipa mt-0.5 ${
                                isPlaying ? 'text-blue-100' : 'text-blue-700 dark:text-blue-400'
                              }`}
                            >
                              {line.ipa}
                            </p>
                            <p
                              className={`text-xs mt-1 ${
                                isPlaying ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {line.zh}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pl-9">
                          <AudioControls text={line.en} soundEnabled={soundEnabled} compact />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSpeakTargetLine(line.en);
                            }}
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg cursor-pointer ${
                              isPlaying
                                ? 'bg-white/20 text-white'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-violet-700 dark:text-violet-300'
                            }`}
                          >
                            设为跟读句
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sentence Pattern Replacer */}
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
                <p className="text-sm font-bold text-slate-900 dark:text-white">万能句型替换练习</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  点击下方替换词卡，一句话立刻举一反三：
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.patternReplacer.options.map((opt, idx) => (
                    <RippleButton
                      key={opt.en}
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setPatternSlotIdx(idx);
                        speakEnglish(
                          `${selected.patternReplacer.templateBefore}${opt.en}${selected.patternReplacer.templateAfter}`,
                          { rate: 'normal' }
                        );
                      }}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                        patternSlotIdx === idx
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {opt.en}（{opt.zh}）
                    </RippleButton>
                  ))}
                </div>
                <div className="rounded-2xl bg-orange-50/70 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {replacedSentence}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {selected.patternReplacer.zhBefore}「{patternOpt.zh}」
                    </p>
                  </div>
                  <AudioControls text={replacedSentence} soundEnabled={soundEnabled} compact />
                </div>
              </div>
            </div>

            {/* Right: Interactive Quiz & Speaking Repeat */}
            <div className="lg:col-span-5 space-y-5">
              <ShakeContainer
                shakeKey={replyShakeKey}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    情景对话回应练习
                  </h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    第 {(turnIdx % selected.interactiveTurns.length) + 1} /{' '}
                    {selected.interactiveTurns.length} 轮
                  </span>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {selected.roleA} 对你说：
                    </p>
                    <AudioControls text={currentTurn.npcLine} soundEnabled={soundEnabled} compact />
                  </div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {currentTurn.npcLine}
                  </p>
                  <p className="text-xs font-ipa text-blue-700 dark:text-blue-400">
                    {currentTurn.npcIpa}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{currentTurn.npcZh}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    选择你的回应：
                  </p>
                  {currentTurn.options.map((opt, idx) => {
                    const chosen = pickedReply === idx;
                    const optOk = opt.isBest || Boolean(opt.isAcceptable);
                    return (
                      <RippleButton
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (pickedReply !== null) return;
                          setPickedReply(idx);
                          setReplyFeedbackKey((k) => k + 1);
                          onRecordAnswer(optOk);
                          if (optOk) {
                            playCorrectSound(soundEnabled);
                            speakEnglish(getPlayableEnglishText(opt.en), { rate: 'normal' });
                            setSpeakTargetLine(opt.en);
                          } else {
                            playGentleWrongSound(soundEnabled);
                            setReplyShakeKey((k) => k + 1);
                          }
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all hover:scale-[1.01] cursor-pointer ${
                          pickedReply !== null
                            ? opt.isBest
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                              : opt.isAcceptable
                              ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-400 text-teal-900 dark:text-teal-100'
                              : chosen
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold">{opt.en}</p>
                          {pickedReply !== null && opt.isBest && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">✓ 推荐最佳</span>
                          )}
                          {pickedReply !== null && !opt.isBest && opt.isAcceptable && (
                            <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 shrink-0">✓ 正确且礼貌</span>
                          )}
                        </div>
                        <p className="text-xs opacity-80 mt-0.5">{opt.zh}</p>
                      </RippleButton>
                    );
                  })}
                </div>

                {chosenOption && (
                  <div className="space-y-2.5">
                    <AnswerFeedbackBanner
                      triggerKey={replyFeedbackKey}
                      isCorrect={chosenOption.isBest || Boolean(chosenOption.isAcceptable)}
                      points={15}
                      message={chosenOption.feedbackZh}
                    />
                    <div className="flex justify-end">
                      <RippleButton
                        type="button"
                        onClick={() => {
                          if (turnIdx + 1 >= selected.interactiveTurns.length) {
                            onCompleteScenario(selected.id);
                            onCompleteDialogue?.();
                            playCelebrationSound(soundEnabled);
                            setConfetti(true);
                            setTurnIdx(0);
                            setPickedReply(null);
                          } else {
                            setTurnIdx((t) => t + 1);
                            setPickedReply(null);
                          }
                        }}
                        className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {turnIdx + 1 >= selected.interactiveTurns.length
                          ? '完成本场景打卡'
                          : '下一轮对话'}
                      </RippleButton>
                    </div>
                  </div>
                )}
              </ShakeContainer>

              <SpeakingPracticeBox
                targetText={speakTargetLine}
                soundEnabled={soundEnabled}
                onPracticeDone={() => onSpeakingPractice()}
                onSkip={() => {
                  const lines = selected.dialogue.map((d) => d.en);
                  const idx = lines.indexOf(speakTargetLine);
                  const next = lines[(idx + 1) % lines.length];
                  setSpeakTargetLine(next);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: SHADOWING MODE ==================== */}
      {mode === 'shadowing' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  🎧 影子跟读训练营（Shadowing Mode）
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  系统先播放 1 句示范，随后自动留出 {SHADOW_PAUSE_SECONDS}{' '}
                  秒空白提示你张嘴跟读，再自动进入下一句！
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setShadowRate('slow');
                  }}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    shadowRate === 'slow'
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  慢速跟读 (0.65x)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setShadowRate('normal');
                  }}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    shadowRate === 'normal'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  标准语速 (1.0x)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setShadowSource('scenarios');
                  setShadowIdx(0);
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  shadowSource === 'scenarios'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {SPEAKING_SCENARIOS.length} 大生活场景对话
              </button>
              <button
                type="button"
                onClick={() => {
                  setShadowSource('themes');
                  setShadowIdx(0);
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  shadowSource === 'themes'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {THEME_DIALOGUES.length} 段主题精讲对话
              </button>

              {shadowSource === 'scenarios' ? (
                <select
                  aria-label="选择影子跟读生活场景"
                  value={shadowScenarioId}
                  onChange={(e) => {
                    setShadowScenarioId(e.target.value);
                    setShadowIdx(0);
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  {SPEAKING_SCENARIOS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.emoji} {s.title}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  aria-label="选择影子跟读主题对话"
                  value={shadowThemeId}
                  onChange={(e) => {
                    setShadowThemeId(e.target.value);
                    setShadowIdx(0);
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  {THEME_DIALOGUES.map((t) => (
                    <option key={t.id} value={t.id}>
                      【{t.theme}】{t.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950/40 border border-blue-200/80 dark:border-slate-700 p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400">
                    {shadowDialogueInfo.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {shadowDialogueInfo.subtitle}
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 tabular-nums">
                  第 {shadowIdx + 1} / {shadowDialogueInfo.lines.length} 句
                </span>
              </div>

              <div
                className={`rounded-2xl p-4 border transition-all ${
                  shadowPhase === 'repeat'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700'
                    : shadowPhase === 'listening'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : shadowPhase === 'done'
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                }`}
              >
                {shadowPhase === 'idle' && (
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    💡 点击下方「开始自动影子跟读」，先听示范读音，停顿时大胆开口跟着念！
                  </p>
                )}
                {shadowPhase === 'listening' && (
                  <p className="text-sm font-bold flex items-center gap-2">
                    <Headphones className="w-4 h-4 animate-pulse" />
                    <span>正在示范朗读第 {shadowIdx + 1} 句… 请认真听语音语调</span>
                  </p>
                )}
                {shadowPhase === 'repeat' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-emerald-900 dark:text-emerald-100">
                      <span className="text-sm font-bold flex items-center gap-2">
                        <Mic className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                        轮到你开口跟读啦！大胆念出来
                      </span>
                      <span className="text-sm font-extrabold tabular-nums">
                        {shadowCountdown} 秒后下一句
                      </span>
                    </div>
                    <div className="w-full h-2 bg-emerald-200 dark:bg-emerald-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-1000"
                        style={{
                          width: `${(shadowCountdown / SHADOW_PAUSE_SECONDS) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                {shadowPhase === 'done' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-amber-900 dark:text-amber-100">
                    <span className="text-sm font-bold">
                      🎉 太赞了！你完成了整段影子跟读！已记录口语练习次数 +1！
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShadowIdx(0);
                        setShadowPhase('idle');
                      }}
                      className="text-xs font-bold underline cursor-pointer"
                    >
                      再练一遍
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-lg">{currentShadowLine.avatar}</span>
                  <span className="font-semibold">{currentShadowLine.name}</span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {currentShadowLine.en}
                </p>
                <p className="text-sm font-ipa text-blue-700 dark:text-blue-400">
                  {currentShadowLine.ipa}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {currentShadowLine.zh}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <RippleButton
                  type="button"
                  onClick={handleToggleShadowAuto}
                  className={`min-h-[46px] px-5 py-2.5 rounded-2xl font-semibold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm ${
                    shadowRunning
                      ? 'bg-rose-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {shadowRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{shadowRunning ? '暂停跟读' : '开始自动影子跟读'}</span>
                </RippleButton>

                <RippleButton
                  type="button"
                  onClick={handleReplayCurrentShadow}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重听本句并跟读</span>
                </RippleButton>

                <RippleButton
                  type="button"
                  onClick={handleSkipNextShadow}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FastForward className="w-4 h-4" />
                  <span>下一句</span>
                </RippleButton>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                本段全部台词（支持逐词、慢速与录音对比）：
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {shadowDialogueInfo.lines.map((line, idx) => {
                  const isCurrent = shadowIdx === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        clearShadowTimers();
                        setShadowRunning(false);
                        setShadowPhase('idle');
                        setShadowIdx(idx);
                        speakEnglish(line.en, { rate: shadowRate });
                      }}
                      className={`rounded-2xl p-3.5 border cursor-pointer transition-all space-y-2 ${
                        isCurrent
                          ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600'
                          : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {line.avatar} {line.name} · 第 {idx + 1} 句
                        </p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          {line.en}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {line.zh}
                        </p>
                      </div>
                      <AudioControls text={line.en} soundEnabled={soundEnabled} compact />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 3: INTERACTIVE ROLEPLAY (旅客/顾客/朋友/病人/学生) ==================== */}
      {mode === 'roleplay' && (
        <div className="space-y-5">
          {/* 5 Requested Role Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {ROLEPLAY_SCRIPTS.map((script) => {
              const active = selectedRoleScript.id === script.id;
              return (
                <RippleButton
                  key={script.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSelectedRoleScript(script);
                    setRpTurnIdx(0);
                    setRpPickedOptionIdx(null);
                    setRpSpokenDone(false);
                    setRpUsedSpeaking(false);
                    setRpFinished(false);
                  }}
                  className={`min-h-[78px] p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                    active
                      ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-violet-300'
                  }`}
                >
                  <span className="text-2xl">{script.emoji}</span>
                  <div>
                    <p className="text-xs sm:text-sm font-bold leading-tight">
                      {script.roleTitle} ({script.roleEn})
                    </p>
                  </div>
                </RippleButton>
              );
            })}
          </div>

          <ShakeContainer
            shakeKey={rpShakeKey}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{selectedRoleScript.emoji}</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    我扮演：{selectedRoleScript.userLabel} · 对话 {selectedRoleScript.partnerLabel}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {selectedRoleScript.sceneDesc}
                </p>
              </div>
              <span className="text-xs font-bold text-violet-700 dark:text-violet-300 tabular-nums">
                第 {Math.min(rpTurnIdx + 1, selectedRoleScript.turns.length)} /{' '}
                {selectedRoleScript.turns.length} 轮对话
              </span>
            </div>

            {rpFinished ? (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 p-6 text-center space-y-3">
                <div className="text-4xl">🎉</div>
                <p className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
                  太棒了！你已成功扮演「{selectedRoleScript.roleTitle}」完成全部{' '}
                  {selectedRoleScript.turns.length} 轮对话！
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  {rpUsedSpeaking
                    ? '已完成本场情境对话与跟读开口练习！可以再练一遍或切换其他角色。'
                    : '已完成本场情境对话选择并计入对话进度；若想计入口语实练次数，欢迎使用右侧跟读录音练习开口！'}
                </p>
                <RippleButton
                  type="button"
                  onClick={() => {
                    setRpTurnIdx(0);
                    setRpPickedOptionIdx(null);
                    setRpSpokenDone(false);
                    setRpUsedSpeaking(false);
                    setRpFinished(false);
                  }}
                  className="min-h-[42px] px-5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  再演一遍当前角色
                </RippleButton>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Partner Line + Options */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-300">
                        {currentRpTurn.partnerAvatar} {currentRpTurn.partnerName} 对你说：
                      </span>
                      <AudioControls
                        text={currentRpTurn.partnerEn}
                        soundEnabled={soundEnabled}
                        compact
                      />
                    </div>
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {currentRpTurn.partnerEn}
                    </p>
                    <p className="text-xs font-ipa text-blue-700 dark:text-blue-400">
                      {currentRpTurn.partnerIpa}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {currentRpTurn.partnerZh}
                    </p>
                  </div>

                  {/* Choice Reply Options */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      方式一：选择你的得体回应（{currentRpTurn.userPromptZh}）
                    </p>
                    {currentRpTurn.options.map((opt, idx) => {
                      const isChosen = rpPickedOptionIdx === idx;
                      const optOk = opt.isBest || Boolean(opt.isAcceptable);
                      return (
                        <RippleButton
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (rpPickedOptionIdx !== null) return;
                            setRpPickedOptionIdx(idx);
                            onRecordAnswer(optOk);
                            if (optOk) {
                              playCorrectSound(soundEnabled);
                              speakEnglish(getPlayableEnglishText(opt.en), { rate: 'normal' });
                            } else {
                              playGentleWrongSound(soundEnabled);
                              setRpShakeKey((k) => k + 1);
                            }
                          }}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            rpPickedOptionIdx !== null
                              ? opt.isBest
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                : opt.isAcceptable
                                ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-400 text-teal-900 dark:text-teal-100'
                                : isChosen
                                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold">{opt.en}</p>
                            {rpPickedOptionIdx !== null && opt.isBest && (
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">✓ 推荐最佳</span>
                            )}
                            {rpPickedOptionIdx !== null && !opt.isBest && opt.isAcceptable && (
                              <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 shrink-0">✓ 正确且礼貌</span>
                            )}
                          </div>
                          <p className="text-xs opacity-80 mt-0.5">{opt.zh}</p>
                        </RippleButton>
                      );
                    })}
                  </div>

                  {/* Turn-End Rich Feedback: Alternatives, Natural Expression, Chinese Explanation */}
                  {rpTurnRevealed && (
                    <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-4 space-y-3">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-violet-800 dark:text-violet-300">
                          ✨ 更地道自然表达：
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {currentRpTurn.naturalExpression}
                          </p>
                          <AudioControls
                            text={currentRpTurn.naturalExpression}
                            soundEnabled={soundEnabled}
                            compact
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-violet-200/70 dark:border-violet-800/60">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          🔄 其他实用替代说法：
                        </p>
                        <div className="space-y-1.5">
                          {currentRpTurn.alternatives.map((alt) => (
                            <div
                              key={alt.en}
                              className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white/80 dark:bg-slate-900/80 rounded-xl px-3 py-2 border border-violet-100 dark:border-violet-900/50"
                            >
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {alt.en}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 ml-2">
                                  {alt.zh}
                                </span>
                              </div>
                              <AudioControls text={alt.en} soundEnabled={soundEnabled} compact />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                        <strong className="text-violet-800 dark:text-violet-300">
                          💡 中文精讲：
                        </strong>
                        {currentRpTurn.explanationZh}
                      </div>

                      <div className="flex justify-end pt-1">
                        <RippleButton
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            if (rpTurnIdx + 1 >= selectedRoleScript.turns.length) {
                              setRpFinished(true);
                              playCelebrationSound(soundEnabled);
                              onCompleteDialogue?.();
                            } else {
                              const nextIdx = rpTurnIdx + 1;
                              setRpTurnIdx(nextIdx);
                              setRpPickedOptionIdx(null);
                              setRpSpokenDone(false);
                              speakEnglish(selectedRoleScript.turns[nextIdx].partnerEn, {
                                rate: 'normal',
                              });
                            }
                          }}
                          className="min-h-[44px] px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          {rpTurnIdx + 1 >= selectedRoleScript.turns.length
                            ? '完成本场角色扮演'
                            : '进入下一轮对话 →'}
                        </RippleButton>
                      </div>
                    </div>
                  )}
                </div>

                {/* Spoken Reply Box */}
                <div className="lg:col-span-5 space-y-3">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    方式二：直接开口朗读目标回应
                  </p>
                  <SpeakingPracticeBox
                    targetText={getPlayableEnglishText(bestRpReply.en)}
                    targetZh={bestRpReply.zh}
                    tipText={currentRpTurn.explanationZh}
                    soundEnabled={soundEnabled}
                    onPracticeDone={() => {
                      onSpeakingPractice(`roleplay:${selectedRoleScript.id}:${rpTurnIdx}`);
                      setRpUsedSpeaking(true);
                      setRpSpokenDone(true);
                    }}
                    onSkip={() => {
                      setRpSpokenDone(true);
                    }}
                  />
                </div>
              </div>
            )}
          </ShakeContainer>
        </div>
      )}

      {/* ==================== MODE 4: FREE EXPRESSION (自由表达) ==================== */}
      {mode === 'freeExpress' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Scenario Picker + Keyword Input */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                ✍️ 自由表达练习（关键词造句）
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                看场景或中文提示，提供 3–5 个你想用的英文/拼音关键词，系统立即为你组合 3 句适合零基础的参考句！
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {FREE_EXPRESSION_PROMPTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setFreePromptIdx(idx);
                    setKeywordInput(item.suggestedKeywords.join(', '));
                    setActiveFreeIdx(0);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                    freePromptIdx === idx
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 text-indigo-950 dark:text-indigo-100'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span className="text-2xl shrink-0">{item.emoji}</span>
                  <div>
                    <p className="text-xs font-bold">{item.title}</p>
                    <p className="text-[11px] opacity-80 mt-0.5 leading-snug">{item.zhPrompt}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label
                htmlFor="free-keywords-input"
                className="text-xs font-bold text-slate-700 dark:text-slate-200 block"
              >
                输入 3–5 个英文关键词（用逗号或空格隔开）：
              </label>
              <input
                id="free-keywords-input"
                type="text"
                value={keywordInput}
                onChange={(e) => {
                  setKeywordInput(e.target.value);
                  setActiveFreeIdx(0);
                }}
                placeholder="例如：coffee, ice, please, to go"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[11px] text-slate-400">当前场景推荐词：</span>
                {currentFreePrompt.suggestedKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      if (!keywordInput.toLowerCase().includes(kw.toLowerCase())) {
                        setKeywordInput((prev) => (prev.trim() ? `${prev}, ${kw}` : kw));
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold cursor-pointer hover:bg-indigo-100"
                  >
                    + {kw}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Generated A1-A2 Reference Sentences + Practice */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  为你生成的 {generatedSentences.length} 句零基础参考表达：
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  点选任意一句练习跟读/录音
                </span>
              </div>

              <div className="space-y-3">
                {generatedSentences.map((sent, idx) => {
                  const isSel = activeFreeIdx === idx;
                  return (
                    <div
                      key={sent.id}
                      onClick={() => setActiveFreeIdx(idx)}
                      className={`rounded-2xl border p-4 cursor-pointer transition-all space-y-2.5 ${
                        isSel
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                            参考句 {idx + 1} · {sent.patternHint}
                          </p>
                          <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                            {sent.en}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {sent.zh}
                          </p>
                        </div>
                      </div>
                      <AudioControls text={sent.en} soundEnabled={soundEnabled} compact />
                    </div>
                  );
                })}
              </div>
            </div>

            {activeFreeSentence && (
              <SpeakingPracticeBox
                targetText={activeFreeSentence.en}
                targetZh={activeFreeSentence.zh}
                tipText={activeFreeSentence.patternHint}
                soundEnabled={soundEnabled}
                onPracticeDone={() => onSpeakingPractice()}
                onSkip={() => setActiveFreeIdx((i) => (i + 1) % generatedSentences.length)}
              />
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 5: KEY PRONUNCIATION GUIDES ==================== */}
      {mode === 'pronunciation' && (
        <div className="space-y-5">
          {/* Topic Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {PRONUNCIATION_GUIDES.map((g, idx) => {
              const active = pronIdx === idx;
              return (
                <RippleButton
                  key={g.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setPronIdx(idx);
                    setPronQuizVariantIdx(0);
                    setPronQuizPicked(null);
                  }}
                  className={`min-h-[68px] p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-amber-400'
                  }`}
                >
                  <span className="text-xl">{g.emoji}</span>
                  <div>
                    <p className="text-xs font-extrabold truncate">{g.symbol}</p>
                    <p className={`text-[10px] truncate ${active ? 'text-amber-100' : 'text-slate-500'}`}>
                      {g.title.split('（')[0]}
                    </p>
                  </div>
                </RippleButton>
              );
            })}
          </div>

          {(() => {
            const pairVariants = activePron.examples
              .filter((ex) => ex.pairWord)
              .map((ex) => ({
                prompt: `听一遍示范音，选出你听到的正确单词（区分 ${ex.word} 与 ${ex.pairWord}）：`,
                targetAudio: pronQuizVariantIdx % 2 === 1 && ex.pairWord ? ex.pairWord : ex.word,
                targetMeaning: pronQuizVariantIdx % 2 === 1 && ex.pairZh ? ex.pairZh : ex.zh,
                options: [
                  { word: ex.word, zh: ex.zh, ipa: ex.ipa },
                  { word: ex.pairWord!, zh: ex.pairZh || '', ipa: ex.pairIpa || '' },
                ],
                tip: `对比要点：${ex.word}（${ex.zh}） vs ${ex.pairWord}（${ex.pairZh}）。`,
              }));
            const quizList = [
              {
                prompt: activePron.contrastQuiz.prompt,
                targetAudio: activePron.contrastQuiz.targetAudio,
                targetMeaning: activePron.contrastQuiz.targetMeaning,
                options: activePron.contrastQuiz.options,
                tip: activePron.contrastQuiz.tip,
              },
              ...(activePron.quizVariants || []),
              ...pairVariants,
            ];
            const activeQuiz = quizList[pronQuizVariantIdx % quizList.length];

            return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Mouth Tip, Chinese Analogy, Contrast Examples */}
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                  {activePron.emoji} {activePron.symbol}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {activePron.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activePron.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    👄 口型与舌位要领：
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activePron.mouthTip}
                  </p>
                </div>

                <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-blue-900 dark:text-blue-300">
                    💡 中文类比记忆：
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activePron.chineseAnalogy}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                ⚠️ {activePron.commonMistake}
              </div>

              {/* Example Words & Contrast Pairs */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  🎧 经典例词与易混对比朗读（点一点听区别）：
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activePron.examples.map((ex) => (
                    <div
                      key={ex.word}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {ex.word}
                          </span>
                          <span className="text-xs font-ipa text-blue-700 dark:text-blue-400 ml-1.5">
                            {ex.ipa}
                          </span>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">{ex.zh}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakEnglish(getPlayableEnglishText(ex.word), { rate: 'slow' })}
                          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400 hover:border-blue-400 cursor-pointer shrink-0"
                          aria-label={`慢速听 ${ex.word}`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {ex.pairWord && (
                        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                              对比：{ex.pairWord}
                            </span>
                            <span className="text-[11px] font-ipa text-slate-500 ml-1">
                              {ex.pairIpa}
                            </span>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {ex.pairZh}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(getPlayableEnglishText(ex.pairWord!), { rate: 'slow' })}
                            className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-amber-700 dark:text-amber-400 hover:border-amber-400 cursor-pointer shrink-0"
                            aria-label={`慢速听 ${ex.pairWord}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Contrast Listening Quiz + Follow-Along Practice */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    辨音小测验 ({(pronQuizVariantIdx % quizList.length) + 1}/{quizList.length})
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setPronQuizVariantIdx((v) => v + 1);
                        setPronQuizPicked(null);
                      }}
                      className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> 换一题变式
                    </button>
                    <AudioControls
                      text={getPlayableEnglishText(activeQuiz.targetAudio)}
                      soundEnabled={soundEnabled}
                      compact
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {activeQuiz.prompt}
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {activeQuiz.options.map((opt) => {
                    const isAns = opt.word === activeQuiz.targetAudio;
                    const isChosen = pronQuizPicked === opt.word;
                    return (
                      <RippleButton
                        key={opt.word}
                        type="button"
                        onClick={() => {
                          if (pronQuizPicked) return;
                          setPronQuizPicked(opt.word);
                          setPronQuizKey((k) => k + 1);
                          onRecordAnswer(isAns);
                          if (isAns) playCorrectSound(soundEnabled);
                          else playGentleWrongSound(soundEnabled);
                        }}
                        className={`w-full p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                          pronQuizPicked
                            ? isAns
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                              : isChosen
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-900 dark:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold">{opt.word}</span>
                          <span className="text-xs font-ipa opacity-75">{opt.ipa}</span>
                        </div>
                        <p className="text-xs opacity-80 mt-0.5">{opt.zh}</p>
                      </RippleButton>
                    );
                  })}
                </div>

                {pronQuizPicked && (
                  <AnswerFeedbackBanner
                    triggerKey={pronQuizKey}
                    isCorrect={pronQuizPicked === activeQuiz.targetAudio}
                    points={10}
                    message={activeQuiz.tip}
                  />
                )}
              </div>

              <SpeakingPracticeBox
                targetText={getPlayableEnglishText(activePron.practiceSentence.en)}
                targetIpa={activePron.practiceSentence.ipa}
                targetZh={activePron.practiceSentence.zh}
                tipText={activePron.mouthTip}
                soundEnabled={soundEnabled}
                onPracticeDone={() => onSpeakingPractice(`pron:${activePron.id}`)}
                onSkip={() => {
                  setPronIdx((i) => (i + 1) % PRONUNCIATION_GUIDES.length);
                  setPronQuizVariantIdx(0);
                  setPronQuizPicked(null);
                }}
              />
            </div>
          </div>
            );
          })()}
        </div>
      )}

      {/* ==================== MODE 6: SPEAKING SCORING / SELF-EVAL ==================== */}
      {mode === 'scoring' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                选择要跟读自评的句子
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                支持从 {PHRASES_DATA.length} 条口语短语、{SPEAKING_SCENARIOS.length} 大场景对话挑句，或自己输入英文句子
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'phrases' as const, label: '高频口语短语' },
                { id: 'scenarios' as const, label: '生活场景对话' },
                { id: 'custom' as const, label: '自由输入句子' },
              ].map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setScoreSource(src.id);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    scoreSource === src.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            {scoreSource === 'phrases' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {PHRASE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.category}
                      type="button"
                      onClick={() => {
                        setScoreCategory(cat.category);
                        setScorePhraseIdx(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        scoreCategory === cat.category
                          ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat.emoji} {cat.category}
                    </button>
                  ))}
                </div>
                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {categoryPhrases.slice(0, 20).map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setScorePhraseIdx(idx);
                        speakEnglish(getPlayableEnglishText(p.en, p.audioSample), { rate: 'normal' });
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                        scorePhraseIdx === idx
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-900 dark:text-emerald-100'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <p className="font-bold">{p.en}</p>
                      <p className="text-[11px] opacity-75 mt-0.5">{p.zh}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {scoreSource === 'scenarios' && (
              <div className="space-y-3">
                <select
                  aria-label="选择场景"
                  value={scoreScenarioId}
                  onChange={(e) => {
                    setScoreScenarioId(e.target.value);
                    setScoreLineIdx(0);
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  {SPEAKING_SCENARIOS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.emoji} {s.title}
                    </option>
                  ))}
                </select>
                <div className="space-y-1.5">
                  {(
                    SPEAKING_SCENARIOS.find((s) => s.id === scoreScenarioId) ||
                    SPEAKING_SCENARIOS[0]
                  ).dialogue.map((line, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setScoreLineIdx(idx);
                        speakEnglish(line.en, { rate: 'normal' });
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer ${
                        scoreLineIdx === idx
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-900 dark:text-emerald-100'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <p className="font-bold">
                        {line.avatar} {line.en}
                      </p>
                      <p className="text-[11px] opacity-75 mt-0.5">{line.zh}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {scoreSource === 'custom' && (
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                  输入你想测试跟读的英文短句：
                </label>
                <textarea
                  rows={3}
                  value={customSentence}
                  onChange={(e) => setCustomSentence(e.target.value)}
                  placeholder="例如：Could you speak more slowly, please?"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Nice to meet you!',
                    'How much is it?',
                    'I would like some water, please.',
                  ].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setCustomSentence(sample)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> 跟读练习参考台（仅供参考）
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  本次已跟读 {sessionScoredItems.length} 句
                </span>
              </div>

              <div className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800 p-4 space-y-1.5">
                <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                  {activeScoringTarget.tip}
                </p>
              </div>

              <SpeakingPracticeBox
                targetText={getPlayableEnglishText(activeScoringTarget.en)}
                targetIpa={activeScoringTarget.ipa}
                targetZh={activeScoringTarget.zh}
                soundEnabled={soundEnabled}
                onPracticeDone={(grade) => {
                  onSpeakingPractice(`scoring:${activeScoringTarget.en}`);
                  setSessionScoredItems((prev) => [
                    { text: activeScoringTarget.en, grade },
                    ...prev.slice(0, 7),
                  ]);
                }}
                onSkip={() => {
                  if (scoreSource === 'phrases') {
                    setScorePhraseIdx((i) => i + 1);
                  } else if (scoreSource === 'scenarios') {
                    setScoreLineIdx((i) => i + 1);
                  }
                }}
              />

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                <p className="font-bold text-slate-800 dark:text-slate-100">
                  🌟 务实提示（识别结果仅供参考）：
                </p>
                <p>
                  • 背景噪音、个人口音、语调起伏与浏览器语音识别模型限制都可能影响识别结果，因此匹配度<strong>仅供参考</strong>，不代表对发音是否标准的精确评判。
                </p>
                <p>
                  • 最有效的办法是点击上方「影子/录音」录制自己的声音，再点击「对比原音」亲自听一听重音和元音长度！
                </p>
                <p>
                  • 若识别出现偏差或设备不支持，随时点击「手动确认：我已说对」「还需练习」或「跳过此句」，不会中断你的学习节奏。
                </p>
              </div>
            </div>

            {sessionScoredItems.length > 0 && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    本次跟读打卡记录
                  </h4>
                </div>
                <div className="space-y-2">
                  {sessionScoredItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {item.text}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {item.grade === 'good' ? '已完成跟读' : '标记再练习'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
