import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { PHRASES_DATA } from '../../data/phrasesData';
import { VOCAB_WORDS } from '../../data/vocabData';
import { NATURAL_SPEECH_ITEMS } from '../../data/naturalSpeechData';
import { NaturalSpeechItem, PhraseItem, SRSRecord, SRSStatus, VocabWord } from '../../types';
import {
  SRS_INTERVAL_DAYS,
  SRS_STATUS_META,
  getItemAccuracy,
  getSRSStatus,
  previewNextIntervalDays,
} from '../../utils/storage';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playGentleWrongSound,
} from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';
import { EbbinghausCurveInteractive } from './EbbinghausCurveInteractive';

interface ReviewModuleProps {
  srsRecords: Record<string, SRSRecord>;
  customVocabWords?: VocabWord[];
  customPhrases?: PhraseItem[];
  soundEnabled: boolean;
  onReviewSubmit: (
    id: string,
    type: 'vocab' | 'phrase' | 'natural_speech',
    isCorrect: boolean,
    quality?: 'forgot' | 'fuzzy' | 'good'
  ) => void;
  onSpeakingPractice: () => void;
  onDailyReviewDone: () => void;
  onOpenMemoryMethod: () => void;
  launchMode?: 'due' | 'comeback';
  onComebackComplete?: () => void;
}

type ReviewMode = 'due' | 'comeback' | 'weak' | 'status' | 'random';
type ExerciseFormat = 'recall' | 'picture' | 'listen' | 'speak';

interface UnifiedItem {
  id: string;
  type: 'vocab' | 'phrase' | 'natural_speech';
  en: string;
  ipa: string;
  zh: string;
  emoji?: string;
  hint?: string;
  srs?: SRSRecord;
  status: SRSStatus;
  accuracy: number;
}

const STATUS_ORDER: SRSStatus[] = ['relearn', 'learning', 'familiar', 'mastered', 'new'];

export const ReviewModule: React.FC<ReviewModuleProps> = ({
  srsRecords,
  customVocabWords = [],
  customPhrases = [],
  soundEnabled,
  onReviewSubmit,
  onSpeakingPractice,
  onDailyReviewDone,
  onOpenMemoryMethod,
  launchMode = 'due',
  onComebackComplete,
}) => {
  const [mode, setMode] = useState<ReviewMode>(launchMode === 'comeback' ? 'comeback' : 'due');
  const [statusFilter, setStatusFilter] = useState<SRSStatus>('learning');
  const [format, setFormat] = useState<ExerciseFormat>('recall');
  const [queueIdx, setQueueIdx] = useState(0);
  const [variantTick, setVariantTick] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const [listenFeedbackKey, setListenFeedbackKey] = useState(0);
  const [listenShakeKey, setListenShakeKey] = useState(0);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [comebackDoneCount, setComebackDoneCount] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const [showEbbinghausPanel, setShowEbbinghausPanel] = useState(false);

  useEffect(() => {
    if (launchMode === 'comeback') {
      setMode('comeback');
      setQueueIdx(0);
      setRevealed(false);
      setPickedChoice(null);
      setComebackDoneCount(0);
    }
  }, [launchMode]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const allUnified: UnifiedItem[] = useMemo(() => {
    const allVocab = [...VOCAB_WORDS, ...customVocabWords];
    const allPhrases = [...PHRASES_DATA, ...customPhrases];
    const vItems: UnifiedItem[] = allVocab.map((w: VocabWord) => {
      const srs = srsRecords[w.id];
      return {
        id: w.id,
        type: 'vocab',
        en: w.word,
        ipa: w.ipa,
        zh: w.meaning,
        emoji: w.emoji,
        hint: `${w.theme} · 例句提示：${w.exampleZh}`,
        srs,
        status: getSRSStatus(srs),
        accuracy: getItemAccuracy(srs),
      };
    });
    const pItems: UnifiedItem[] = allPhrases.map((p: PhraseItem) => {
      const srs = srsRecords[p.id];
      return {
        id: p.id,
        type: 'phrase',
        en: p.en.replace(/\.\.\./g, ''),
        ipa: p.ipa,
        zh: p.zh,
        emoji: '💬',
        hint: `场景：${p.scene}`,
        srs,
        status: getSRSStatus(srs),
        accuracy: getItemAccuracy(srs),
      };
    });
    const nItems: UnifiedItem[] = NATURAL_SPEECH_ITEMS.map((n: NaturalSpeechItem) => {
      const srs = srsRecords[n.id];
      return {
        id: n.id,
        type: 'natural_speech',
        en: n.standardWrittenSentence,
        ipa: `${n.ipaComparison.natural}（${n.ipaComparison.verificationStatus}）`,
        zh: `${n.zhMeaning}（${n.titleZh}）`,
        emoji: '👂',
        hint: `自然口语解码 · ${n.phenomenonBoundary}`,
        srs,
        status: getSRSStatus(srs),
        accuracy: getItemAccuracy(srs),
      };
    });
    return [...vItems, ...pItems, ...nItems];
  }, [srsRecords, customVocabWords, customPhrases]);

  // 5-status breakdown counts
  const statusCounts = useMemo(() => {
    const counts: Record<SRSStatus, number> = {
      new: 0,
      learning: 0,
      familiar: 0,
      mastered: 0,
      relearn: 0,
    };
    for (const item of allUnified) {
      counts[item.status] += 1;
    }
    return counts;
  }, [allUnified]);

  const now = Date.now();

  // "今日复习" prioritizes: 1) relearn + high error rate, 2) overdue/soon due, 3) learned items
  const dueItems = useMemo(() => {
    const learned = allUnified.filter((item) => item.srs);
    if (learned.length === 0) {
      return allUnified.slice(0, 12);
    }

    const sorted = [...learned].sort((a, b) => {
      const aRelearn = a.status === 'relearn' ? 1 : 0;
      const bRelearn = b.status === 'relearn' ? 1 : 0;
      if (aRelearn !== bRelearn) return bRelearn - aRelearn;

      const aDue = (a.srs?.nextReview || 0) <= now ? 1 : 0;
      const bDue = (b.srs?.nextReview || 0) <= now ? 1 : 0;
      if (aDue !== bDue) return bDue - aDue;

      const aErrRate =
        (a.srs?.wrongCount || 0) /
        Math.max(1, (a.srs?.correctCount || 0) + (a.srs?.wrongCount || 0));
      const bErrRate =
        (b.srs?.wrongCount || 0) /
        Math.max(1, (b.srs?.correctCount || 0) + (b.srs?.wrongCount || 0));
      if (Math.abs(bErrRate - aErrRate) > 0.05) return bErrRate - aErrRate;

      return (a.srs?.nextReview || 0) - (b.srs?.nextReview || 0);
    });

    const urgent = sorted.filter(
      (item) =>
        item.status === 'relearn' ||
        (item.srs?.nextReview || 0) <= now + 12 * 60 * 60 * 1000 ||
        item.accuracy < 80
    );
    return urgent.length > 0 ? urgent : sorted.slice(0, 15);
  }, [allUnified, now]);

  const weakItems = useMemo(() => {
    const weak = allUnified
      .filter(
        (item) =>
          item.srs &&
          (item.status === 'relearn' || item.srs.wrongCount > 0 || item.accuracy < 80 || item.srs.mastery < 2)
      )
      .sort((a, b) => {
        if (a.status === 'relearn' && b.status !== 'relearn') return -1;
        if (b.status === 'relearn' && a.status !== 'relearn') return 1;
        return a.accuracy - b.accuracy || (b.srs?.wrongCount || 0) - (a.srs?.wrongCount || 0);
      });
    return weak.length > 0 ? weak : allUnified.slice(0, 10);
  }, [allUnified]);

  const statusFilteredItems = useMemo(() => {
    const list = allUnified.filter((item) => item.status === statusFilter);
    return list.length > 0 ? list.slice(0, 40) : allUnified.slice(0, 12);
  }, [allUnified, statusFilter]);

  const randomItems = useMemo(() => {
    return [...allUnified]
      .sort((a, b) => {
        const ha = ((a.id.charCodeAt(1) || 17) * (13 + variantTick * 7)) % 97;
        const hb = ((b.id.charCodeAt(1) || 19) * (13 + variantTick * 7)) % 97;
        return ha - hb;
      })
      .slice(0, 20);
  }, [allUnified, variantTick]);

  const comebackItems = useMemo(() => {
    const gentlePool = allUnified.filter(
      (item) => item.srs && (item.status === 'familiar' || item.status === 'learning' || item.status === 'mastered')
    );
    if (gentlePool.length >= 4) return gentlePool.slice(0, 4);
    const learned = allUnified.filter((item) => item.srs);
    if (learned.length >= 4) return learned.slice(0, 4);
    return allUnified.slice(0, 4);
  }, [allUnified]);

  const activeQueue =
    mode === 'due'
      ? dueItems
      : mode === 'comeback'
      ? comebackItems
      : mode === 'weak'
      ? weakItems
      : mode === 'status'
      ? statusFilteredItems
      : randomItems;
  const current = activeQueue[queueIdx % activeQueue.length];

  const listenChoices = useMemo(() => {
    const sameType = allUnified.filter((i) => i.type === current.type && i.id !== current.id);
    const pool = sameType.length >= 3 ? sameType : allUnified.filter((i) => i.id !== current.id);
    const start = ((queueIdx + variantTick) * 5) % Math.max(1, pool.length - 3);
    const distractors = pool.slice(start, start + 3);
    return [current, ...distractors].sort((a, b) => {
      const ha = ((a.id.charCodeAt(0) || 11) + (queueIdx + variantTick) * 3) % 43;
      const hb = ((b.id.charCodeAt(0) || 13) + (queueIdx + variantTick) * 3) % 43;
      return ha - hb || a.zh.localeCompare(b.zh);
    });
  }, [allUnified, current, queueIdx, variantTick]);

  const handleAnswer = (
    isCorrect: boolean,
    quality: 'forgot' | 'fuzzy' | 'good' = isCorrect ? 'good' : 'forgot'
  ) => {
    onReviewSubmit(current.id, current.type, isCorrect, quality);
    if (isCorrect) playCorrectSound(soundEnabled);
    else playGentleWrongSound(soundEnabled);

    const nextCount = reviewedInSession + 1;
    setReviewedInSession(nextCount);
    if (mode === 'comeback') {
      const nextComeback = comebackDoneCount + 1;
      setComebackDoneCount(nextComeback);
      if (nextComeback === 4) {
        onDailyReviewDone();
        onComebackComplete?.();
        playCelebrationSound(soundEnabled);
        setConfetti(true);
      }
    } else if (nextCount === 5) {
      onDailyReviewDone();
      playCelebrationSound(soundEnabled);
      setConfetti(true);
    }

    setRevealed(false);
    setPickedChoice(null);
    setQueueIdx((q) => (q + 1) % activeQueue.length);
  };

  const intervalDays = current.srs ? SRS_INTERVAL_DAYS[current.srs.intervalIndex] : 0;
  const statusMeta = SRS_STATUS_META[current.status];
  const goodPreview = previewNextIntervalDays(current.srs, true);

  return (
    <div className="space-y-6">
      <ConfettiBurst
        visible={confetti}
        title="完成今日科学间隔复习！"
        subtitle="每次主动回忆都在强化记忆神经！答对的卡片间隔会自动拉长（1→3→7→14→30天），答错的会优先重现。"
        stars={3}
        xpEarned={30}
        onClose={() => setConfetti(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
            关卡 07 · 完整间隔重复（SRS）+ 主动回忆
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            科学记忆与复习系统
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            动态复习间隔：当天 → 1 天 → 3 天 → 7 天 → 14 天 → 30 天（根据你的正确率智能调整）
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RippleButton
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowEbbinghausPanel((v) => !v);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showEbbinghausPanel
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>{showEbbinghausPanel ? '收起艾宾浩斯曲线' : '展开艾宾浩斯遗忘曲线'}</span>
          </RippleButton>
          <RippleButton
            type="button"
            onClick={onOpenMemoryMethod}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>完整记忆法实验室</span>
          </RippleButton>
        </div>
      </div>

      {showEbbinghausPanel && (
        <EbbinghausCurveInteractive srsRecords={srsRecords} />
      )}

      {/* 5 SRS Status Overview Strip (Clickable filter pills) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {STATUS_ORDER.map((st) => {
          const meta = SRS_STATUS_META[st];
          const active = mode === 'status' && statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode('status');
                setStatusFilter(st);
                setQueueIdx(0);
                setRevealed(false);
                setPickedChoice(null);
              }}
              className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                active
                  ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/40'
                  : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg ${meta.badgeClass}`}>
                  {meta.label}
                </span>
                <span className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {statusCounts[st]}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 truncate">
                {meta.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Mode & Exercise Format Controls */}
      {mode === 'comeback' && (
        <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="text-xl shrink-0">🌱</span>
            <div>
              <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                2 分钟轻量回归模式 · 只需复习 4 张熟面孔卡片
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                不考难词、不拼手速，轻松找回英语感觉即可完成今日回归打卡！
              </p>
            </div>
          </div>
          <span className="text-sm font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">
            回归进度 {Math.min(4, comebackDoneCount)} / 4
          </span>
        </div>
      )}

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          {[
            { id: 'due' as const, label: `今日复习优先 (${dueItems.length})` },
            { id: 'comeback' as const, label: '🌱 2分钟回归(4张)' },
            { id: 'weak' as const, label: `薄弱重学 (${weakItems.length})` },
            { id: 'random' as const, label: '随机巩固' },
          ].map((m) => (
            <RippleButton
              key={m.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode(m.id);
                setQueueIdx(0);
                setRevealed(false);
                setPickedChoice(null);
                if (m.id === 'random') {
                  setVariantTick((t) => t + 1);
                }
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                mode === m.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m.label}
            </RippleButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'recall' as const, label: '看中文主动回忆' },
            { id: 'picture' as const, label: '看图回忆英文' },
            { id: 'listen' as const, label: '听音辨词' },
            { id: 'speak' as const, label: '口语跟读' },
          ].map((f) => (
            <RippleButton
              key={f.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setFormat(f.id);
                setRevealed(false);
                setPickedChoice(null);
              }}
              className={`min-h-[40px] px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                format === f.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {f.label}
            </RippleButton>
          ))}
        </div>
      </div>

      {/* Main Active Recall Card */}
      <ShakeContainer
        shakeKey={listenShakeKey}
        className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-bold px-2.5 py-0.5 rounded-lg ${statusMeta.badgeClass}`}>
              状态：{statusMeta.label}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {intervalDays === 0 ? '当天巩固' : `${intervalDays} 天间隔`} · 掌握度{' '}
                {current.srs?.mastery || 0}/5
              </span>
            </span>
          </div>
          <span className="tabular-nums">
            本轮已复习：{reviewedInSession} 张 · 正确率 {current.accuracy}%
          </span>
        </div>

        {(format === 'recall' || format === 'picture') && (
          <div className="perspective-1000 transition-transform duration-300 hover:scale-[1.01]">
            <div
              className="w-full min-h-[320px] relative transform-style-3d transition-transform duration-500"
              style={{ transform: revealed ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              {/* Front of 3D Active Recall Card (Chinese / Picture ONLY first) */}
              <div className="absolute inset-0 backface-hidden rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-6 flex flex-col items-center justify-center text-center space-y-5">
                <div className="text-5xl sm:text-6xl">{current.emoji || '📘'}</div>
                <div>
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    {format === 'recall'
                      ? '第一步（主动回忆）：先看中文释义，试着在脑海或大声说出英文！'
                      : '看图片提示，回忆对应的英文表达：'}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                    {current.zh}
                  </h3>
                  {current.hint && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{current.hint}</p>
                  )}
                </div>

                <RippleButton
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setRevealed(true);
                    speakEnglish(current.en, { rate: 'normal' });
                  }}
                  className="min-h-[50px] px-8 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base cursor-pointer inline-flex items-center gap-2 shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>我想好了，显示英文答案</span>
                </RippleButton>
              </div>

              {/* Back of 3D Recall Card */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-indigo-200 dark:border-indigo-700 p-5 sm:p-6 flex flex-col items-center justify-between text-center space-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {current.emoji} {current.zh}
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {current.en}
                  </p>
                  <p className="text-sm font-ipa text-blue-700 dark:text-blue-400 mt-1">
                    {current.ipa}
                  </p>
                </div>

                <AudioControls text={current.en} soundEnabled={soundEnabled} />

                <div className="w-full pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <RippleButton
                    type="button"
                    onClick={() => handleAnswer(false, 'forgot')}
                    className="min-h-[50px] rounded-2xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 font-semibold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer px-2 py-1.5"
                  >
                    <span className="inline-flex items-center gap-1 font-bold">
                      <AlertCircle className="w-3.5 h-3.5" /> 没想起来（需重学）
                    </span>
                    <span className="text-[10px] opacity-80">2 分钟后快速再现</span>
                  </RippleButton>

                  <RippleButton
                    type="button"
                    onClick={() => handleAnswer(true, 'fuzzy')}
                    className="min-h-[50px] rounded-2xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-semibold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer px-2 py-1.5"
                  >
                    <span className="inline-flex items-center gap-1 font-bold">
                      <HelpCircle className="w-3.5 h-3.5" /> 有点模糊（学习中）
                    </span>
                    <span className="text-[10px] opacity-80">保持当前短间隔巩固</span>
                  </RippleButton>

                  <RippleButton
                    type="button"
                    onClick={() => handleAnswer(true, 'good')}
                    className="min-h-[50px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer px-2 py-1.5"
                  >
                    <span className="inline-flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 记住了（拉长间隔）
                    </span>
                    <span className="text-[10px] text-emerald-100">下次：{goodPreview.label}</span>
                  </RippleButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {format === 'listen' && (
          <div className="text-center space-y-5">
            <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
              点击播放英语朗读，选出正确的中文意思：
            </p>
            <AudioControls text={current.en} soundEnabled={soundEnabled} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {listenChoices.map((opt) => {
                const chosen = pickedChoice === opt.id;
                const isAnswer = opt.id === current.id;
                return (
                  <RippleButton
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (pickedChoice) return;
                      setPickedChoice(opt.id);
                      setListenFeedbackKey((k) => k + 1);
                      if (opt.id === current.id) {
                        playCorrectSound(soundEnabled);
                      } else {
                        playGentleWrongSound(soundEnabled);
                        setListenShakeKey((k) => k + 1);
                      }
                    }}
                    className={`min-h-[56px] p-3.5 rounded-2xl border text-sm font-bold transition-all hover:scale-[1.02] cursor-pointer ${
                      pickedChoice
                        ? isAnswer
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                          : chosen
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-900 dark:text-white'
                    }`}
                  >
                    {opt.zh}
                  </RippleButton>
                );
              })}
            </div>

            {pickedChoice && (
              <div className="space-y-3 text-left">
                <AnswerFeedbackBanner
                  triggerKey={listenFeedbackKey}
                  isCorrect={pickedChoice === current.id}
                  points={10}
                  message={
                    pickedChoice === current.id
                      ? `记忆准确！${current.en}（${current.zh}）— 下次复习：${goodPreview.label}`
                      : `正确答案：${current.en}（${current.zh}），已标记为“需重学”，稍后会更快为你安排复现！`
                  }
                />
                <div className="text-center">
                  <RippleButton
                    type="button"
                    onClick={() =>
                      handleAnswer(
                        pickedChoice === current.id,
                        pickedChoice === current.id ? 'good' : 'forgot'
                      )
                    }
                    className="min-h-[46px] px-7 py-2 rounded-2xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" /> 继续下一张
                  </RippleButton>
                </div>
              </div>
            )}
          </div>
        )}

        {format === 'speak' && (
          <div className="space-y-4">
            <SpeakingPracticeBox
              targetText={current.en}
              targetIpa={current.ipa}
              targetZh={current.zh}
              soundEnabled={soundEnabled}
              onPracticeDone={(res) => {
                onSpeakingPractice();
                handleAnswer(res === 'good', res === 'good' ? 'good' : 'fuzzy');
              }}
            />
          </div>
        )}
      </ShakeContainer>
    </div>
  );
};
