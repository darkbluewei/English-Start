import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Ear,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  Link2,
  Mic,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  SkipForward,
  Sparkles,
  Square,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  CONTRACTION_CONFUSABLE_PAIRS,
  LIFE_ABBREVIATIONS_DATA,
  NATURAL_SPEECH_ITEMS,
  NATURAL_SPEECH_SUBMODULES,
  REPLACEMENT_DETECTIVE_CASES,
  REGISTER_CONTEXT_CASES,
} from '../../data/naturalSpeechData';
import {
  NaturalSpeechItem,
  NaturalSpeechSubmoduleId,
  NavTab,
  SRSRecord,
} from '../../types';
import {
  getActiveVoiceDisplayLabel,
  isAudioRecordingSupported,
  playAudioSourceOrSpeech,
  speakEnglish,
  stopSpeaking,
  subscribeVoicesChanged,
} from '../../utils/speech';
import {
  playClickSound,
  playCorrectSound,
  playGentleWrongSound,
} from '../../utils/soundEffects';
import { RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface NaturalSpeechModuleProps {
  soundEnabled: boolean;
  initialItemId?: string | null;
  completedLessonIds: string[];
  quizSolvedIds: string[];
  bookmarkedIds: string[];
  srsRecords: Record<string, SRSRecord>;
  listeningAttempts: number;
  listeningCorrect: number;
  expressionPracticeCount: number;
  reducedMotion: boolean;
  blindListeningMode?: boolean;
  onToggleBlindMode?: () => void;
  onToggleReducedMotion: () => void;
  onToggleCompleteLesson: (lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
  onAddToReview: (item: NaturalSpeechItem) => void;
  onRecordListening: (lessonId: string, isCorrect: boolean) => void;
  onRecordExpression: (lessonId: string) => void;
  onSpeakingPractice: (itemId?: string) => void;
  onNavigate?: (tab: NavTab) => void;
  onOpenVoiceSettings?: () => void;
}

type PracticeLabMode =
  | 'study'
  | 'listen_restore'
  | 'pairing'
  | 'linking_gaps'
  | 'detective_context'
  | 'three_step_speak'
  | 'abbreviations';

const PAIRING_CARDS = [
  { id: 'pair_1', full: 'I am', short: "I'm", zh: '我是 / 我正在' },
  { id: 'pair_2', full: 'do not', short: "don't", zh: '不（现在/习惯）' },
  { id: 'pair_3', full: 'you are', short: "you're", zh: '你是 / 你们是' },
  { id: 'pair_4', full: 'is not', short: "isn't", zh: '不是（单数）' },
  { id: 'pair_5', full: 'I will', short: "I'll", zh: '我将要 / 我会' },
  { id: 'pair_6', full: 'cannot', short: "can't", zh: '不能 / 不会' },
];

const STRESS_SIMULATOR_CONFIG: Record<
  string,
  { words: string[]; defaultIdx: number; hints: Record<number, string> }
> = {
  ns_stress_tea_contrast: {
    words: ['I', 'wanted', 'TEA,', 'not', 'coffee.'],
    defaultIdx: 2,
    hints: {
      0: '重读 I：强调“是我想要茶（也许别人要咖啡）”。',
      1: '重读 wanted：强调“我原本点/想的是茶”。',
      2: '重读 TEA：最常见澄清焦点——强调“我要的是茶，而不是咖啡”。',
      4: '如果误把 coffee 重读成主焦点，容易听起来像在强调“咖啡”本身而非“不要咖啡”。',
    },
  },
  ns_stress_she_contrast: {
    words: ['SHE', 'called', 'me,', 'not', 'Tom.'],
    defaultIdx: 0,
    hints: {
      0: '重读 SHE：在对比人选时，平常轻读的代词立刻升为句子焦点——“是【她】打来的，不是汤姆”。',
      1: '重读 called：焦点变成动作本身（“她是打电话给我，不是发短信”）。',
      2: '重读 me：焦点变成接电话的人（“她打给了我，不是打给别人”）。',
    },
  },
  ns_stress_chunks: {
    words: ['On', 'Monday', 'morning,', 'I', 'have', 'an', 'English', 'class.'],
    defaultIdx: 2,
    hints: {
      1: '时间词块核心（Monday morning）适合清楚读出。',
      2: '时间词块收尾可自然换气停顿（但不是强制必须停）。',
      6: '信息重心词块（English class）清楚稳重读出，其余小词（an / I / have）贴近跟上。',
      7: '两个核心信息块：Monday morning 与 English class，把它们读清楚，整句立刻顺耳。',
    },
  },
  ns_stress_greeting_request: {
    words: ['Excuse', 'me,', 'could', 'you', 'help', 'me?'],
    defaultIdx: 4,
    hints: {
      0: 'Excuse me 轻柔微扬，礼貌引起对方注意。',
      2: 'could you 通常读得轻快自然，不用每个词都用力。',
      4: 'help 是请求的核心动词，读得清楚饱满，句尾柔和上扬更显友好。',
    },
  },
  ns_stress_confirm_thanks: {
    words: ['Thank', 'you', 'so', 'much.', 'Have', 'a', 'good', 'day!'],
    defaultIdx: 0,
    hints: {
      0: 'Thank 咬字稳重饱满，传达真诚谢意。',
      3: 'so much 自然落稳，听起来诚恳不敷衍。',
      6: 'good day 明朗轻快，作为友好道别收尾。',
    },
  },
};

export const NaturalSpeechModule: React.FC<NaturalSpeechModuleProps> = ({
  soundEnabled,
  initialItemId,
  completedLessonIds,
  quizSolvedIds,
  bookmarkedIds,
  srsRecords,
  listeningAttempts,
  listeningCorrect,
  expressionPracticeCount,
  reducedMotion,
  blindListeningMode = false,
  onToggleBlindMode,
  onToggleReducedMotion,
  onToggleCompleteLesson,
  onToggleBookmark,
  onAddToReview,
  onRecordListening,
  onRecordExpression,
  onSpeakingPractice,
  onNavigate,
  onOpenVoiceSettings,
}) => {
  const [activeSubmoduleId, setActiveSubmoduleId] =
    useState<NaturalSpeechSubmoduleId>('contractions');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    NATURAL_SPEECH_ITEMS[0]?.id || 'ns_con_im'
  );
  const [labMode, setLabMode] = useState<PracticeLabMode>('study');
  const [showStage2Optional, setShowStage2Optional] = useState(false);
  const [showAdvancedNote, setShowAdvancedNote] = useState(false);
  const [localBlindMode, setLocalBlindMode] = useState<boolean>(blindListeningMode);
  const [blindRevealed, setBlindRevealed] = useState<boolean>(false);
  const [variantSeed, setVariantSeed] = useState<number>(0);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>(() =>
    getActiveVoiceDisplayLabel()
  );

  // Activity 7 & 8: Contrast listening & rescue controls
  const [playingTag, setPlayingTag] = useState<string | null>(null);
  const [showSubtitleHint, setShowSubtitleHint] = useState(false);
  const [showPhenomenonHint, setShowPhenomenonHint] = useState(false);
  const [contrastChoice, setContrastChoice] = useState<'natural' | 'careful' | null>(null);

  // Activity 1: Listening Restore
  const [restoreChoice, setRestoreChoice] = useState<number | null>(null);
  const [restoreShakeKey, setRestoreShakeKey] = useState(0);

  // Activity 2: Contraction Pairing (drag & drop + click + keyboard)
  const [selectedFullId, setSelectedFullId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairFeedback, setPairFeedback] = useState<string | null>(null);
  const shuffledShorts = useMemo(() => {
    const arr = [...PAIRING_CARDS];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = (i * 5 + variantSeed + 3) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [variantSeed]);

  // Activity 3: Linking Gap Interactive
  const [pickedGaps, setPickedGaps] = useState<number[]>([]);
  const [linkingRevealed, setLinkingRevealed] = useState(false);

  // Activity 4 & 5: Register Context & Replacement Detective
  const [regAnswers, setRegAnswers] = useState<Record<string, string>>({});
  const [detAnswers, setDetAnswers] = useState<Record<string, boolean>>({});

  // Activity 6: Three-step shadowing & MediaRecorder
  const [shadowStep, setShadowStep] = useState<1 | 2 | 3>(1);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordNotice, setRecordNotice] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedUrlRef = useRef<string | null>(null);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);

  // Contrastive Stress Simulator state for stress_intonation
  const [stressedWordIdx, setStressedWordIdx] = useState<number>(2);

  useEffect(() => {
    setLocalBlindMode(blindListeningMode);
  }, [blindListeningMode]);

  useEffect(() => {
    recordedUrlRef.current = recordedUrl;
  }, [recordedUrl]);

  useEffect(() => {
    if (!initialItemId) return;
    const found = NATURAL_SPEECH_ITEMS.find((i) => i.id === initialItemId);
    if (found) {
      setActiveSubmoduleId(found.submoduleId);
      setSelectedItemId(found.id);
      setLabMode('study');
      const stressCfg = STRESS_SIMULATOR_CONFIG[found.id];
      if (stressCfg) {
        setStressedWordIdx(stressCfg.defaultIdx);
      }
      if (found.stage === 'stage2_optional' && found.submoduleId === 'linking') {
        setShowStage2Optional(true);
      }
    }
  }, [initialItemId]);

  useEffect(() => {
    const unsub = subscribeVoicesChanged(() => {
      setActiveVoiceLabel(getActiveVoiceDisplayLabel());
    });
    return unsub;
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recordedAudioRef.current) {
        recordedAudioRef.current.pause();
        recordedAudioRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
    };
  }, []);

  const submoduleItems = useMemo(() => {
    return NATURAL_SPEECH_ITEMS.filter((item) => item.submoduleId === activeSubmoduleId).sort(
      (a, b) => a.orderInPath - b.orderInPath
    );
  }, [activeSubmoduleId]);

  const coreSubmoduleItems = useMemo(
    () => submoduleItems.filter((i) => i.stage === 'stage1_core'),
    [submoduleItems]
  );
  const optionalSubmoduleItems = useMemo(
    () => submoduleItems.filter((i) => i.stage === 'stage2_optional'),
    [submoduleItems]
  );

  const activeSubmoduleMeta = useMemo(
    () =>
      NATURAL_SPEECH_SUBMODULES.find((s) => s.id === activeSubmoduleId) ||
      NATURAL_SPEECH_SUBMODULES[0],
    [activeSubmoduleId]
  );

  const currentItem: NaturalSpeechItem = useMemo(() => {
    return (
      submoduleItems.find((i) => i.id === selectedItemId) ||
      coreSubmoduleItems[0] ||
      submoduleItems[0] ||
      NATURAL_SPEECH_ITEMS[0]
    );
  }, [submoduleItems, coreSubmoduleItems, selectedItemId]);

  const allOrderedItems = useMemo(
    () => [...NATURAL_SPEECH_ITEMS].sort((a, b) => a.orderInPath - b.orderInPath),
    []
  );
  const currentIdx = allOrderedItems.findIndex((i) => i.id === currentItem.id);
  const prevItem = currentIdx > 0 ? allOrderedItems[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < allOrderedItems.length - 1
      ? allOrderedItems[currentIdx + 1]
      : null;

  const linkingPracticeItem = useMemo(() => {
    if (currentItem.linkGapIndices && currentItem.linkGapIndices.length > 0) {
      return currentItem;
    }
    return (
      NATURAL_SPEECH_ITEMS.find((i) => i.linkGapIndices && i.linkGapIndices.length > 0) ||
      currentItem
    );
  }, [currentItem]);

  const linkingWords = useMemo(
    () => linkingPracticeItem.standardWrittenSentence.split(/\s+/).filter(Boolean),
    [linkingPracticeItem]
  );

  const resetCardExerciseState = (targetId?: string) => {
    setRestoreChoice(null);
    setShowSubtitleHint(false);
    setShowPhenomenonHint(false);
    setContrastChoice(null);
    setPickedGaps([]);
    setLinkingRevealed(false);
    setShadowStep(1);
    setShowAdvancedNote(false);
    setBlindRevealed(false);
    if (targetId && STRESS_SIMULATOR_CONFIG[targetId]) {
      setStressedWordIdx(STRESS_SIMULATOR_CONFIG[targetId].defaultIdx);
    } else {
      setStressedWordIdx(0);
    }
  };

  const selectItem = (item: NaturalSpeechItem) => {
    playClickSound(soundEnabled);
    setActiveSubmoduleId(item.submoduleId);
    setSelectedItemId(item.id);
    if (item.stage === 'stage2_optional' && item.submoduleId === 'linking') {
      setShowStage2Optional(true);
    }
    resetCardExerciseState(item.id);
  };

  const playNatural = (item: NaturalSpeechItem, rate: 'normal' | 'slow' = 'normal') => {
    playClickSound(soundEnabled);
    playAudioSourceOrSpeech({
      audioUrl: item.audioSpec.naturalAudioUrl,
      fallbackText: item.audioSpec.ttsNaturalText,
      rate,
      onStart: () => setPlayingTag(rate === 'slow' ? 'slow' : 'natural'),
      onEnd: () => setPlayingTag(null),
      onError: () => setPlayingTag(null),
    });
  };

  const playCareful = (item: NaturalSpeechItem) => {
    playClickSound(soundEnabled);
    playAudioSourceOrSpeech({
      audioUrl: item.audioSpec.carefulAudioUrl,
      fallbackText: item.audioSpec.ttsCarefulText,
      rate: 'normal',
      onStart: () => setPlayingTag('careful'),
      onEnd: () => setPlayingTag(null),
      onError: () => setPlayingTag(null),
    });
  };

  const toggleRecording = async () => {
    playClickSound(soundEnabled);
    setRecordNotice(null);
    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setRecording(false);
      return;
    }
    if (!isAudioRecordingSupported()) {
      setRecordNotice('当前浏览器不支持录音回放，可直接先跟读，再点“我已开口跟读”记录练习。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
        const nextUrl = URL.createObjectURL(blob);
        recordedUrlRef.current = nextUrl;
        setRecordedUrl(nextUrl);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      setRecording(true);
    } catch {
      setRecordNotice('未能打开麦克风（权限或设备限制），这不会判定你发音错误，可直接点击“我已跟读确认”。');
    }
  };

  const attemptPairMatch = (fullId: string, shortId: string) => {
    if (matchedPairIds.includes(fullId)) return;
    if (fullId === shortId) {
      playCorrectSound(soundEnabled);
      const card = PAIRING_CARDS.find((c) => c.id === fullId);
      setMatchedPairIds((prev) => [...prev, fullId]);
      setSelectedFullId(null);
      setPairFeedback(`配对成功：${card?.full} → ${card?.short}（${card?.zh}）`);
    } else {
      playGentleWrongSound(soundEnabled);
      setPairFeedback('这一组还不对哦，注意看词根和撇号省略的字母提示。');
    }
  };

  const isCompleted = completedLessonIds.includes(currentItem.id);
  const isBookmarked = bookmarkedIds.includes(currentItem.id);
  const isInSRS = Boolean(srsRecords[currentItem.id]);
  const listeningAccuracyDisplay =
    listeningAttempts > 0 ? `${Math.round((listeningCorrect / listeningAttempts) * 100)}%` : '尚未测试';

  const coreCount = NATURAL_SPEECH_ITEMS.filter((i) => i.stage === 'stage1_core').length;

  return (
    <div className="space-y-6">
      {/* Top Workspace Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            听力解码与自然口语 · 学习顺序：C 缩约 → A 连读 → B 弱读 → E 重音停顿 → D 非正式口语
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            自然口语与听力解码
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            先理解句子意思，再观察声音变化，最后按词块开口表达。不追求语速快，不强求模仿某一种口音。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setLocalBlindMode((b) => !b);
              setBlindRevealed(false);
              onToggleBlindMode?.();
            }}
            className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              localBlindMode
                ? 'bg-sky-600 border-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {localBlindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{localBlindMode ? '盲听模式：开' : '盲听训练'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {reducedMotion ? '已开启减少动画' : '减少动画'}
          </button>
          {onOpenVoiceSettings && (
            <button
              type="button"
              onClick={onOpenVoiceSettings}
              className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-violet-700 dark:text-violet-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>音色设置</span>
            </button>
          )}
        </div>
      </div>

      {/* Separated Listening vs Expression Metrics + Audio Authenticity Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">核心解码进度</p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {completedLessonIds.length} / {NATURAL_SPEECH_ITEMS.length}
              <span className="text-[11px] font-normal text-slate-500 ml-1">（基础 {coreCount}）</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">听力理解记录（独立统计）</p>
            <p className="text-lg font-extrabold text-sky-700 dark:text-sky-400 tabular-nums mt-0.5">
              {listeningCorrect}/{listeningAttempts}
              <span className="text-[11px] font-normal text-slate-500 ml-1">({listeningAccuracyDisplay})</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">口语按块跟读（独立统计）</p>
            <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
              {expressionPracticeCount} 次
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">连读/流畅度评分状态</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">
              尚未评估（不伪造假分数）
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800 px-4 py-2.5 text-xs text-amber-950 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="font-bold">
              音频状态：示范音频待核验 · 当前引擎：{activeVoiceLabel}
            </p>
            <p className="text-[11px] opacity-90">
              说明：浏览器合成语音在连读/弱读细节上仅供参考；“放慢播放”仅改变语速，不等于真人刻意逐词分读。待核验音频不用于扣分制精细辨音考核。
            </p>
          </div>
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            音标状态：均标为待核验
          </span>
        </div>
      </div>

      {/* Strict 5-Step Ordered Submodule Bar + Optional Abbreviations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
        {NATURAL_SPEECH_SUBMODULES.map((sub) => {
          const subItems = NATURAL_SPEECH_ITEMS.filter((i) => i.submoduleId === sub.id);
          const doneCount = subItems.filter((i) => completedLessonIds.includes(i.id)).length;
          const active = labMode !== 'abbreviations' && activeSubmoduleId === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setActiveSubmoduleId(sub.id);
                if (labMode === 'abbreviations') setLabMode('study');
                const first =
                  subItems.find((i) => i.stage === 'stage1_core') || subItems[0];
                if (first) {
                  setSelectedItemId(first.id);
                  resetCardExerciseState(first.id);
                }
              }}
              className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-sky-300 text-slate-800 dark:text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className={active ? 'text-sky-100' : 'text-sky-700 dark:text-sky-400'}>
                  第 {sub.stepNumber} 步 · {sub.codeLetter}
                </span>
                <span className="tabular-nums">
                  {doneCount}/{subItems.length}
                </span>
              </div>
              <p className="text-sm font-extrabold mt-1 truncate">{sub.titleZh}</p>
              <p
                className={`text-[11px] mt-0.5 truncate ${
                  active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {sub.isAdvancedByDefault ? '选学 · 优先听懂即可' : '基础主线'}
              </p>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            setLabMode('abbreviations');
          }}
          className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
            labMode === 'abbreviations'
              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 text-slate-800 dark:text-slate-100'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span
              className={
                labMode === 'abbreviations'
                  ? 'text-indigo-100'
                  : 'text-indigo-700 dark:text-indigo-400'
              }
            >
              独立选学
            </span>
            <span className="tabular-nums">{LIFE_ABBREVIATIONS_DATA.length} 项</span>
          </div>
          <p className="text-sm font-extrabold mt-1 truncate">生活中的字母缩写</p>
          <p
            className={`text-[11px] mt-0.5 truncate ${
              labMode === 'abbreviations'
                ? 'text-indigo-100'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            FAQ / ASAP / ID（≠缩约）
          </p>
        </button>
      </div>

      {/* Mode Switcher Bar */}
      {labMode !== 'abbreviations' && (
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80">
          {[
            { id: 'study' as const, label: '1. 精讲与对比听辨' },
            { id: 'listen_restore' as const, label: '2. 听音还原句子' },
            { id: 'pairing' as const, label: '3. 缩约配对练习' },
            { id: 'linking_gaps' as const, label: '4. 连接线互动' },
            { id: 'detective_context' as const, label: '5. 语境与替换侦探' },
            { id: 'three_step_speak' as const, label: '6. 三步按块跟读' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setLabMode(tab.id);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                labMode === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* =======================================================
          OPTIONAL SECTION: 生活中的字母缩写 (Abbreviations)
         ======================================================= */}
      {labMode === 'abbreviations' ? (
        <div className="space-y-5">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                  独立选学专区 · 不影响零基础主线通关
                </p>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  生活中的字母缩写（Abbreviations）
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLabMode('study')}
                className="min-h-[38px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                返回主线课程 →
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              重要区分：这里教的是把几个词的首字母拼在一起的<strong>字母缩写（如 FAQ、ASAP、ID）</strong>，
              它们<strong>不是</strong>前面学的缩约形式（I'm、don't），也<strong>不是</strong>非正式口语简化（gonna、wanna）。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LIFE_ABBREVIATIONS_DATA.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-400">
                        {item.abbr}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.usageChannel}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                      完整英文：{item.fullForm}
                    </p>
                    <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      {item.zhMeaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      speakEnglish(item.exampleEn, { rate: 'normal' });
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" /> 听例句
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>常见场景：</strong>{item.commonScenes}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>读法提醒：</strong>{item.pronunciationNote}
                </p>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-white">{item.exampleEn}</p>
                  <p className="text-slate-500 dark:text-slate-400">{item.exampleZh}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Rail: Submodule Cards (Stage 1 Core + Collapsible Stage 2 Optional) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
                  {activeSubmoduleMeta.shortTitleZh}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {activeSubmoduleMeta.learningGoalZh}
                </p>
              </div>

              {submoduleItems.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-2">
                  <p className="font-bold">当前子模块暂无匹配卡片</p>
                  <p>
                    请切换上方学习步骤，继续体验「C. 缩约形式」「A. 基础连读」「B. 弱读」「E. 重音停顿」「D. 非正式口语」课程内容。
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {coreSubmoduleItems.map((item) => {
                    const selected = item.id === currentItem.id;
                    const done = completedLessonIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectItem(item)}
                        className={`w-full rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-400'
                            : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700 hover:border-sky-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.titleZh}
                          </span>
                          {done && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {item.standardWrittenSentence} · {item.zhMeaning}
                        </p>
                      </button>
                    );
                  })}

                  {optionalSubmoduleItems.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      {activeSubmoduleId === 'linking' ? (
                        <button
                          type="button"
                          onClick={() => setShowStage2Optional((v) => !v)}
                          className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer"
                        >
                          <span>
                            第二阶段选学（{optionalSubmoduleItems.length} 项 · 标明口音与语境，不强制模仿）
                          </span>
                          {showStage2Optional ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      ) : (
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
                          选学识别卡（先听懂即可）：
                        </p>
                      )}

                      {(activeSubmoduleId !== 'linking' || showStage2Optional) &&
                        optionalSubmoduleItems.map((item) => {
                          const selected = item.id === currentItem.id;
                          const done = completedLessonIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => selectItem(item)}
                              className={`w-full rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-400'
                                  : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700 hover:border-sky-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {item.titleZh}
                                </span>
                                {done && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                {item.spokenUsageStatus || '选学识别'} · {item.standardWrittenSentence}
                              </p>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {activeSubmoduleMeta.beginnerNoteZh}
              </p>
            </div>
          </div>

          {/* Right Main Interactive Stage */}
          <div className="lg:col-span-8 space-y-4">
            {/* =======================================================
                MODE 1: STUDY + CONTRAST LISTENING + RESCUE BAR
               ======================================================= */}
            {labMode === 'study' && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 space-y-5">
                {/* Title + Bookmark + Add to Review */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {currentItem.phenomenonTag} · {currentItem.registerTag}
                      {currentItem.spokenUsageStatus ? ` · ${currentItem.spokenUsageStatus}` : ''}
                    </p>
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {currentItem.titleZh}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      适用口音说明：{currentItem.accentTag}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        onToggleBookmark(currentItem.id);
                      }}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? '已收藏' : '收藏'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        onAddToReview(currentItem);
                      }}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        isInSRS
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isInSRS ? '已加入复习' : '加入复习'}</span>
                    </button>
                  </div>
                </div>

                {/* Step 1: Understand meaning FIRST (or blind-listen reveal) */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {localBlindMode && !blindRevealed
                        ? '盲听模式已开启 · 先用耳朵听句子节奏，再点击揭晓文字对照'
                        : '第一步 · 先看懂标准书面句与意思（单词拼写始终保持标准，不用临时拼读替代拼写）'}
                    </p>
                    {localBlindMode && (
                      <button
                        type="button"
                        onClick={() => setBlindRevealed((r) => !r)}
                        className="px-3 py-1 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{blindRevealed ? '重新隐藏文字' : '揭晓英文与中文'}</span>
                      </button>
                    )}
                  </div>

                  {localBlindMode && !blindRevealed ? (
                    <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-dashed border-sky-300 dark:border-sky-700 p-4 text-center space-y-1">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        🎧 纯听觉输入练习中（已隐藏文字与释义）
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        点击下方「自然口语示范」或「放慢语速听」，试着在脑海里还原这句话的意思。
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                          {currentItem.standardWrittenSentence}
                        </p>
                        <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                          {currentItem.zhMeaning}
                        </p>
                      </div>

                      {currentItem.linkedVisualSentence && (
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 px-3.5 py-2.5 text-sm">
                          <span className="text-xs font-semibold text-sky-700 dark:text-sky-400 mr-2">
                            声音衔接示意：
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {currentItem.linkedVisualSentence}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Activity 7: Contrast Audio Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <RippleButton
                      type="button"
                      onClick={() => playNatural(currentItem, 'normal')}
                      className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        playingTag === 'natural'
                          ? 'bg-sky-700 text-white'
                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>自然口语示范（示范音频待核验）</span>
                    </RippleButton>

                    <RippleButton
                      type="button"
                      onClick={() => playCareful(currentItem)}
                      className={`min-h-[42px] px-4 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        playingTag === 'careful'
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>
                        {currentItem.contentType === 'weak_form'
                          ? '强读单字对照'
                          : '清晰完整形式对照'}
                      </span>
                    </RippleButton>

                    <RippleButton
                      type="button"
                      onClick={() => playNatural(currentItem, 'slow')}
                      className={`min-h-[42px] px-4 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        playingTag === 'slow'
                          ? 'bg-amber-600 border-amber-600 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Turtle className="w-3.5 h-3.5" />
                      <span>放慢语速听（0.7x · 仅调慢速度）</span>
                    </RippleButton>
                  </div>

                  {/* Self-check listening contrast (non-punitive due to unverified TTS) */}
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      对比听辨自检：你能听出“清晰对照”和“自然表达”节奏或强弱上的区别吗？
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setContrastChoice('natural')}
                        className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                          contrastChoice === 'natural'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        听出差异了
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setContrastChoice('careful');
                          setShowPhenomenonHint(true);
                        }}
                        className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                          contrastChoice === 'careful'
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-200 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        声音接近（看文字提示）
                      </button>
                    </div>
                  </div>
                  {contrastChoice === 'careful' && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300">
                      完全正常！浏览器合成语音有时无法体现真人弱读/连读的细微差别（待核验），直接看下方声音边界解析即可，系统不会扣分。
                    </p>
                  )}
                </div>

                {/* Step 2: Observe ONE main phenomenon */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    第二步 · 观察这一句的 1 个核心声音变化
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {currentItem.beginnerExplanation}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {currentItem.tokens.map((tok, i) => (
                      <div
                        key={i}
                        className={`rounded-2xl border px-3.5 py-2 text-xs ${
                          tok.role === 'focus' || tok.role === 'linked'
                            ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-700'
                            : tok.role === 'stress'
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700'
                            : tok.role === 'weak'
                            ? 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-600'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <p className="text-base font-extrabold text-slate-900 dark:text-white">
                          {tok.text}
                        </p>
                        {tok.note && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 max-w-[190px]">
                            {tok.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* IPA Comparison (clearly marked 待核验) */}
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        音标参考对比（{currentItem.ipaComparison.verificationStatus}）
                      </span>
                      <span className="text-[11px] text-slate-500">
                        绝不使用中文谐音标注读音
                      </span>
                    </div>
                    <p className="font-ipa text-slate-700 dark:text-slate-200">
                      清晰分读：{currentItem.ipaComparison.careful} · 自然口语：{currentItem.ipaComparison.natural}
                    </p>
                  </div>

                  {/* Weak-form special Strong vs Weak card */}
                  {currentItem.strongVsWeakDetail && (
                    <div className="rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800 p-4 text-xs space-y-2">
                      <p className="font-bold text-indigo-900 dark:text-indigo-200">
                        强读 vs. 弱读条件说明（{currentItem.strongVsWeakDetail.word} · 音标{currentItem.strongVsWeakDetail.ipaStatus}）
                      </p>
                      <p className="text-slate-700 dark:text-slate-200">
                        <strong>弱读常见情况（{currentItem.strongVsWeakDetail.weakIpa}）：</strong>
                        {currentItem.strongVsWeakDetail.whenWeakZh}
                      </p>
                      <p className="text-slate-700 dark:text-slate-200">
                        <strong>何时恢复强读（{currentItem.strongVsWeakDetail.strongIpa}）：</strong>
                        {currentItem.strongVsWeakDetail.whenStrongZh}
                      </p>
                    </div>
                  )}

                  {/* Interactive Contrastive Stress Tester for Stress & Intonation */}
                  {currentItem.submoduleId === 'stress_intonation' && (() => {
                    const sim = STRESS_SIMULATOR_CONFIG[currentItem.id] || {
                      words: currentItem.standardWrittenSentence.split(/\s+/),
                      defaultIdx: 0,
                      hints: {},
                    };
                    const activeHint =
                      sim.hints[stressedWordIdx] ||
                      '提示：同一个句子里，把声音重音放到不同的实词或对比词上，听众抓到的对话焦点就会改变；小词通常轻量带过即可。';
                    return (
                      <div className="rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800 p-4 space-y-2.5 text-xs">
                        <p className="font-bold text-amber-950 dark:text-amber-200">
                          点选句中不同单词，体会重音换位带来的焦点变化：
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {sim.words.map((w, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setStressedWordIdx(idx);
                                speakEnglish(w.replace(/[.,!?]/g, ''), { rate: 'normal' });
                              }}
                              className={`px-3 py-1.5 rounded-xl border text-sm font-bold cursor-pointer ${
                                stressedWordIdx === idx
                                  ? 'bg-amber-600 border-amber-600 text-white scale-105'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                        <p className="text-slate-700 dark:text-slate-200">{activeHint}</p>
                      </div>
                    );
                  })()}
                </div>

                {/* 3 Explicit Pillars: 常见情况 / 语境限制 / 口音差异 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">常见情况</p>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentItem.usageLimits.commonCase}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">语境限制</p>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentItem.usageLimits.contextConstraint}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">口音差异</p>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentItem.usageLimits.accentDifference}
                    </p>
                  </div>
                </div>

                {/* Contractions Confusable Pairs + Apostrophe clarification */}
                {currentItem.submoduleId === 'contractions' && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        撇号与易混词对比（注意：不是所有带撇号的词都是缩约形式，例如所有格 Tom's book）
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                      {CONTRACTION_CONFUSABLE_PAIRS.map((pair) => (
                        <div
                          key={pair.id}
                          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-3 space-y-1.5"
                        >
                          <p className="font-extrabold text-sky-700 dark:text-sky-400">
                            {pair.pairTitle}
                          </p>
                          <p>
                            <strong>{pair.itemA.form}</strong>：{pair.itemA.meaningZh}
                            <br />
                            <span className="text-slate-500">{pair.itemA.exampleEn}</span>
                          </p>
                          <p>
                            <strong>{pair.itemB.form}</strong>：{pair.itemB.meaningZh}
                            <br />
                            <span className="text-slate-500">{pair.itemB.exampleEn}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                            {pair.tipZh}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Collapsible 进阶解释 (Disambiguation) */}
                {currentItem.disambiguationNote && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 text-xs space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedNote((v) => !v)}
                      className="w-full flex items-center justify-between font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      <span>进阶解释：{currentItem.disambiguationNote.titleZh}</span>
                      {showAdvancedNote ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {showAdvancedNote && (
                      <div className="space-y-2 pt-1 text-slate-600 dark:text-slate-300">
                        <p>{currentItem.disambiguationNote.detailZh}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {currentItem.disambiguationNote.extraExamples.map((ex, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl bg-slate-50 dark:bg-slate-800 p-2.5"
                            >
                              <p className="font-bold text-slate-900 dark:text-white">{ex.en}</p>
                              <p>{ex.zh}</p>
                              <p className="text-[11px] text-slate-500">{ex.note}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Expression Tip + Cross-Module Links */}
                <div className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800 p-4 text-xs space-y-2">
                  <p className="font-bold text-emerald-900 dark:text-emerald-200">
                    开口建议（清晰就是好表达）
                  </p>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {currentItem.expressionTipZh}
                  </p>
                  {onNavigate && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate('phrases')}
                        className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        去「学短语」实战这些句型 →
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('speaking')}
                        className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        去「口语中心」场景对话 →
                      </button>
                    </div>
                  )}
                </div>

                {/* Activity 8: Rescue / Can't Hear Clearly Bar */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    听不出来也能继续（零挫败辅助条）：
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => playNatural(currentItem, 'normal')}
                      className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      再听一次
                    </button>
                    <button
                      type="button"
                      onClick={() => playNatural(currentItem, 'slow')}
                      className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      放慢播放
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSubtitleHint((v) => !v)}
                      className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {showSubtitleHint ? '隐藏标准字幕' : '显示标准字幕'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPhenomenonHint((v) => !v)}
                      className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {showPhenomenonHint ? '收起声音提示' : '显示声音变化提示'}
                    </button>
                    <button
                      type="button"
                      onClick={() => nextItem && selectItem(nextItem)}
                      className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      暂时跳过
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToReview(currentItem)}
                      className="min-h-[36px] px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                    >
                      加入复习
                    </button>
                  </div>

                  {showSubtitleHint && (
                    <p className="text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 rounded-xl p-2.5 border border-slate-200 dark:border-slate-700">
                      <strong>标准书面字幕：</strong>{currentItem.standardWrittenSentence}（{currentItem.zhMeaning}）
                    </p>
                  )}
                  {showPhenomenonHint && (
                    <p className="text-xs text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 rounded-xl p-2.5 border border-sky-200 dark:border-sky-800">
                      <strong>声音变化重点：</strong>{currentItem.phenomenonBoundary} —— {currentItem.whyHardZh}
                    </p>
                  )}
                </div>

                {/* Card Bottom Navigation + Mark Complete */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={!prevItem}
                    onClick={() => prevItem && selectItem(prevItem)}
                    className="min-h-[44px] px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> 上一张
                  </button>

                  <RippleButton
                    type="button"
                    onClick={() => {
                      playCorrectSound(soundEnabled);
                      onToggleCompleteLesson(currentItem.id);
                    }}
                    className={`min-h-[44px] px-6 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 dark:bg-sky-600 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isCompleted ? '已学完此条（点击取消）' : '听懂了，标记完成'}</span>
                  </RippleButton>

                  <button
                    type="button"
                    disabled={!nextItem}
                    onClick={() => nextItem && selectItem(nextItem)}
                    className="min-h-[44px] px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    下一张 <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* =======================================================
                MODE 2: LISTENING RESTORE (Activity 1 + Activity 8)
               ======================================================= */}
            {labMode === 'listen_restore' && (
              <ShakeContainer
                shakeKey={restoreShakeKey}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
                      互动活动 1 · 听音还原句子（每次只专注 1 个主要声音现象）
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {currentItem.listeningRestoreQuiz.promptZh}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {quizSolvedIds.includes(currentItem.id) && (
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 本句曾听辨过关
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const nextCandidate =
                          allOrderedItems[(Math.max(0, currentIdx) + 3) % allOrderedItems.length];
                        if (nextCandidate) selectItem(nextCandidate);
                      }}
                      className="min-h-[34px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> 换一句听辨
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <RippleButton
                    type="button"
                    onClick={() => playNatural(currentItem, 'normal')}
                    className="min-h-[44px] px-5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Ear className="w-4 h-4" /> 听自然口语（待核验音频）
                  </RippleButton>
                  <button
                    type="button"
                    onClick={() => playNatural(currentItem, 'slow')}
                    className="min-h-[44px] px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Turtle className="w-4 h-4" /> 放慢播放
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPhenomenonHint((v) => !v)}
                    className="min-h-[44px] px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" /> 显示声音变化提示
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubtitleHint((v) => !v)}
                    className="min-h-[44px] px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" /> 显示标准字幕
                  </button>
                </div>

                {showPhenomenonHint && (
                  <p className="text-xs text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 rounded-xl p-3 border border-sky-200 dark:border-sky-800">
                    声音线索：{currentItem.phenomenonBoundary}
                  </p>
                )}
                {showSubtitleHint && (
                  <p className="text-xs text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                    标准书面句子：{currentItem.standardWrittenSentence}（{currentItem.zhMeaning}）
                  </p>
                )}

                <div className="space-y-2.5">
                  {currentItem.listeningRestoreQuiz.options.map((opt, idx) => {
                    const chosen = restoreChoice === idx;
                    const isRight = idx === currentItem.listeningRestoreQuiz.answerIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (restoreChoice !== null) return;
                          setRestoreChoice(idx);
                          onRecordListening(currentItem.id, isRight);
                          if (isRight) {
                            playCorrectSound(soundEnabled);
                          } else {
                            playGentleWrongSound(soundEnabled);
                            setRestoreShakeKey((k) => k + 1);
                          }
                        }}
                        className={`w-full min-h-[52px] p-4 rounded-2xl border text-left text-sm font-bold transition-colors cursor-pointer ${
                          restoreChoice !== null
                            ? isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                              : chosen
                              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-900 dark:text-amber-100'
                              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-900 dark:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {restoreChoice !== null && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {restoreChoice === currentItem.listeningRestoreQuiz.answerIndex
                        ? '还原正确！'
                        : '没关系，看看声音边界标记就会明白：'}
                    </p>
                    <p className="text-slate-700 dark:text-slate-200">
                      {currentItem.listeningRestoreQuiz.explanationZh}
                    </p>
                    <p className="text-sky-700 dark:text-sky-400 font-semibold">
                      现象边界提示：{currentItem.phenomenonBoundary}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onAddToReview(currentItem)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold cursor-pointer"
                      >
                        加入后续复习
                      </button>
                      {nextItem && (
                        <button
                          type="button"
                          onClick={() => selectItem(nextItem)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-sky-600 text-white font-semibold cursor-pointer"
                        >
                          练下一条 →
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {restoreChoice === null && (
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => nextItem && selectItem(nextItem)}
                      className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> 暂时跳过此题
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToReview(currentItem)}
                      className="text-indigo-700 dark:text-indigo-400 font-semibold cursor-pointer"
                    >
                      先加入复习本
                    </button>
                  </div>
                )}
              </ShakeContainer>
            )}

            {/* =======================================================
                MODE 3: CONTRACTION PAIRING (Activity 2: Drag + Click + Keyboard)
               ======================================================= */}
            {labMode === 'pairing' && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
                      互动活动 2 · 完整形式与缩约形式配对（支持拖拽，也支持点击/键盘逐项配对）
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                      把左侧完整形式，连到右侧对应的标准缩约形式
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMatchedPairIds([]);
                        setSelectedFullId(null);
                        setPairFeedback(null);
                        setVariantSeed((s) => s + 1);
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> 换序重置
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">完整形式（点击或拖起）</p>
                    {PAIRING_CARDS.map((card) => {
                      const matched = matchedPairIds.includes(card.id);
                      const selected = selectedFullId === card.id;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          draggable={!matched}
                          onDragStart={(e) => e.dataTransfer.setData('text/plain', card.id)}
                          disabled={matched}
                          onClick={() => {
                            playClickSound(soundEnabled);
                            setSelectedFullId(selected ? null : card.id);
                          }}
                          className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                            matched
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                              : selected
                              ? 'bg-sky-600 border-sky-600 text-white'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                          }`}
                        >
                          <span className="font-bold text-sm">{card.full}</span>
                          <span className={`text-xs ${selected ? 'text-sky-100' : 'text-slate-500'}`}>
                            {card.zh}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">缩约形式（点击或拖放到此）</p>
                    {shuffledShorts.map((card) => {
                      const matched = matchedPairIds.includes(card.id);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const droppedId = e.dataTransfer.getData('text/plain');
                            if (droppedId) attemptPairMatch(droppedId, card.id);
                          }}
                          disabled={matched}
                          onClick={() => {
                            if (selectedFullId) {
                              attemptPairMatch(selectedFullId, card.id);
                            } else {
                              speakEnglish(card.short, { rate: 'normal' });
                            }
                          }}
                          className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                            matched
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-900 dark:text-white'
                          }`}
                        >
                          <span className="font-extrabold text-base">{card.short}</span>
                          <span className="text-xs text-slate-500">
                            {matched ? '已配对 ✓' : selectedFullId ? '点击配对' : '点听读音'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {pairFeedback && (
                  <p className="text-xs font-semibold text-sky-800 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl px-4 py-2.5">
                    {pairFeedback}
                  </p>
                )}
              </div>
            )}

            {/* =======================================================
                MODE 4: LINKING GAPS INTERACTIVE (Activity 3 + SVG Arcs)
               ======================================================= */}
            {labMode === 'linking_gaps' && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
                    互动活动 3 · 连接线互动（根据实际发音，点选哪些词与词之间可以顺滑衔接）
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {linkingPracticeItem.zhMeaning}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    点击词与词之间的间隔圆点做预测，再点击“查看本段音频中的连接”。注意：连读受语速和停顿影响，不是每次都必须连读。
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <RippleButton
                    type="button"
                    onClick={() => playNatural(linkingPracticeItem, 'normal')}
                    className="min-h-[40px] px-4 rounded-xl bg-sky-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> 听句子示范
                  </RippleButton>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setLinkingRevealed(true);
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5" /> 查看本段音频中的连接
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPickedGaps([]);
                      setLinkingRevealed(false);
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    清空重选
                  </button>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 flex flex-wrap items-center justify-center gap-y-4">
                  {linkingWords.map((word, idx) => {
                    const hasGapAfter = idx < linkingWords.length - 1;
                    const userPicked = pickedGaps.includes(idx);
                    const isTrueLink =
                      linkingPracticeItem.linkGapIndices?.includes(idx) || false;
                    return (
                      <React.Fragment key={idx}>
                        <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white px-1.5">
                          {word}
                        </span>
                        {hasGapAfter && (
                          <button
                            type="button"
                            aria-label={`选择 ${word} 与 ${linkingWords[idx + 1]} 之间的连接`}
                            onClick={() => {
                              playClickSound(soundEnabled);
                              setPickedGaps((prev) =>
                                prev.includes(idx)
                                  ? prev.filter((g) => g !== idx)
                                  : [...prev, idx]
                              );
                            }}
                            className={`mx-1 min-w-[36px] min-h-[36px] rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-colors ${
                              linkingRevealed
                                ? isTrueLink
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400'
                                : userPicked
                                ? 'bg-sky-600 border-sky-600 text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-500'
                            }`}
                          >
                            {linkingRevealed && isTrueLink ? (
                              <svg width="24" height="14" viewBox="0 0 24 14" aria-hidden="true">
                                <path
                                  d="M2 2 Q12 13 22 2"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            ) : (
                              <span className="text-xs font-bold">{userPicked ? '‿' : '+'}</span>
                            )}
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {linkingRevealed && (
                  <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-xs space-y-1.5">
                    <p className="font-bold text-emerald-900 dark:text-emerald-200">
                      标准衔接示意：{linkingPracticeItem.linkedVisualSentence}
                    </p>
                    <p className="text-slate-700 dark:text-slate-200">
                      {linkingPracticeItem.beginnerExplanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* =======================================================
                MODE 5: REGISTER CONTEXT & REPLACEMENT DETECTIVE (Activities 4 & 5)
               ======================================================= */}
            {labMode === 'detective_context' && (
              <div className="space-y-5">
                {/* Activity 4: Register Context Selection */}
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                  <div>
                    <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
                      互动活动 4 · 语境选择（区分“自然口语表达”与“正式书面场景”，绝不把非正式说成语法错误）
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                      判断下面这些句子放在对应场景里是否合适
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {REGISTER_CONTEXT_CASES.map((rc) => {
                      const picked = regAnswers[rc.id];
                      const isRight = picked === rc.suitability;
                      return (
                        <div
                          key={rc.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 p-4 space-y-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-indigo-700 dark:text-indigo-400">
                              场景：{rc.scenario}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakEnglish(rc.expressionEn, { rate: 'normal' })}
                              className="text-sky-700 dark:text-sky-400 font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Volume2 className="w-3.5 h-3.5" /> 听一句
                            </button>
                          </div>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {rc.expressionEn}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">{rc.meaningZh}</p>

                          <div className="flex flex-wrap gap-2 pt-1">
                            {(
                              [
                                '自然合适',
                                '不太合适（建议换用标准完整表达）',
                              ] as const
                            ).map((choice) => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() => {
                                  playClickSound(soundEnabled);
                                  setRegAnswers((prev) => ({ ...prev, [rc.id]: choice }));
                                }}
                                className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                                  picked === choice
                                    ? choice === rc.suitability
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'bg-amber-500 border-amber-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {choice}
                              </button>
                            ))}
                          </div>

                          {picked && (
                            <div
                              className={`rounded-xl p-2.5 leading-relaxed ${
                                isRight
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                              }`}
                            >
                              <p>{rc.explanationZh}</p>
                              {rc.recommendedAlternativeEn && (
                                <p className="font-bold mt-1">
                                  推荐写法：{rc.recommendedAlternativeEn}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Activity 5: Replacement Detective */}
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
                  <div>
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-400">
                      互动活动 5 · 错误替换侦探（防止机械把所有 going to / want to 乱改）
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                      下面这些口语简化替换成立吗？
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {REPLACEMENT_DETECTIVE_CASES.map((dc) => {
                      const picked = detAnswers[dc.id];
                      const answered = typeof picked === 'boolean';
                      const isRight = answered && picked === dc.canReplace;
                      return (
                        <div
                          key={dc.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 p-4 space-y-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-bold text-slate-900 dark:text-white">
                              原句：{dc.originalSentenceEn}
                            </span>
                            <span className="text-slate-400">→</span>
                            <span className="font-extrabold text-rose-700 dark:text-rose-400">
                              替换成：{dc.proposedChangeEn}
                            </span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400">句意：{dc.zhMeaning}</p>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                playClickSound(soundEnabled);
                                setDetAnswers((prev) => ({ ...prev, [dc.id]: true }));
                              }}
                              className={`px-3.5 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                                picked === true
                                  ? dc.canReplace
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-amber-500 border-amber-500 text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              随意口语里可替换
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                playClickSound(soundEnabled);
                                setDetAnswers((prev) => ({ ...prev, [dc.id]: false }));
                              }}
                              className={`px-3.5 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                                picked === false
                                  ? !dc.canReplace
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-amber-500 border-amber-500 text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              不能这样替换
                            </button>
                          </div>

                          {answered && (
                            <div
                              className={`rounded-xl p-3 space-y-1 ${
                                isRight
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                              }`}
                            >
                              <p className="font-bold">
                                {isRight ? '判断准确！' : '注意看结构区别：'}
                                {dc.explanationZh}
                              </p>
                              <p className="opacity-90">
                                对比句：{dc.validContrastEn}（{dc.validContrastZh}）
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* =======================================================
                MODE 6: THREE-STEP SHADOWING (Activity 6: Meaning -> Chunks -> Whole Sentence)
               ======================================================= */}
            {labMode === 'three_step_speak' && (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    互动活动 6 · 三步跟读（整句意思 → 词块练习 → 整句自然表达；逐词跟读不是最终目标）
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {currentItem.standardWrittenSentence}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    中文意思：{currentItem.zhMeaning} · 提示：{currentItem.expressionTipZh}
                  </p>
                </div>

                {/* 3-Step Indicator */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { step: 1 as const, label: '第 1 步：听整句懂意思' },
                    { step: 2 as const, label: '第 2 步：按意思词块读' },
                    { step: 3 as const, label: '第 3 步：整句表达与回放' },
                  ].map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setShadowStep(s.step)}
                      className={`py-2.5 px-3 rounded-xl border font-semibold cursor-pointer ${
                        shadowStep === s.step
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {shadowStep === 1 && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5 space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      先不拆词，完整听一遍整句话的语气和意思，明白你想表达什么：
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <RippleButton
                        type="button"
                        onClick={() => playNatural(currentItem, 'normal')}
                        className="min-h-[42px] px-4 rounded-xl bg-sky-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" /> 完整听一遍
                      </RippleButton>
                      <button
                        type="button"
                        onClick={() => setShadowStep(2)}
                        className="min-h-[42px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        意思懂了，进入第 2 步词块 →
                      </button>
                    </div>
                  </div>
                )}

                {shadowStep === 2 && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5 space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      点击每个意思词块听一听、跟读一遍（把短词自然挂在一起，不用一个词卡顿一次）：
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentItem.chunks.map((c, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            speakEnglish(c.en, { rate: 'normal' });
                          }}
                          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 p-3.5 text-left cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-extrabold text-slate-900 dark:text-white">
                              {c.en}
                            </span>
                            <Volume2 className="w-4 h-4 text-emerald-600" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {c.zh}
                          </p>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShadowStep(3)}
                      className="min-h-[42px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      词块顺了，进入第 3 步整句开口 →
                    </button>
                  </div>
                )}

                {shadowStep === 3 && (
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5 space-y-4">
                    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300">
                      <strong>评估透明说明：</strong>本网站<strong>不</strong>用文字识别相似度伪造“连读评分”。连读与自然度：<strong>尚未评估</strong>。请通过“录音回放”自己对照，说出完整清晰的标准形式同样非常棒。
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={toggleRecording}
                        className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          recording
                            ? 'bg-rose-600 text-white'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {recording ? (
                          <>
                            <Square className="w-3.5 h-3.5" /> 停止录音
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5 text-rose-600" /> 录音并自己回放对比
                          </>
                        )}
                      </button>

                      {recordedUrl && (
                        <audio ref={recordedAudioRef} controls src={recordedUrl} className="h-10 max-w-full" />
                      )}

                      <RippleButton
                        type="button"
                        onClick={() => {
                          playCorrectSound(soundEnabled);
                          onRecordExpression(currentItem.id);
                          onSpeakingPractice(`ns:${currentItem.id}`);
                        }}
                        className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> 我已按词块完成跟读（+1 次记录）
                      </RippleButton>
                    </div>

                    {recordNotice && (
                      <p className="text-xs text-amber-800 dark:text-amber-300">{recordNotice}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
