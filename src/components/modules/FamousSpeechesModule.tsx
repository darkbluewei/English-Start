import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Loader2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { FAMOUS_SPEECHES_DATA } from '../../data/speechesData';
import { CachedFullSpeech, FamousSpeechItem, SpeechEditionType } from '../../types';
import { loadCachedFullSpeeches, saveCachedFullSpeech } from '../../utils/storage';
import { speakEnglish, speakLongTextQueued, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText, isAcceptedAnswer } from '../../utils/answerMatching';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';

interface FamousSpeechesModuleProps {
  soundEnabled: boolean;
  completedSpeeches: string[];
  speechSolvedMap: Record<string, number[]>;
  onSolveSpeechExercise: (speechId: string, exIdx: number, totalExercises: number) => void;
  onSpeakingPractice: (itemId?: string) => void;
}

type SpeechStudyTab = 'context' | 'passages' | 'grammar' | 'exercises';

export const FamousSpeechesModule: React.FC<FamousSpeechesModuleProps> = ({
  soundEnabled,
  completedSpeeches,
  speechSolvedMap,
  onSolveSpeechExercise,
  onSpeakingPractice,
}) => {
  const [editionFilter, setEditionFilter] = useState<SpeechEditionType>('full_public_domain');
  const [selectedSpeechId, setSelectedSpeechId] = useState<string>(FAMOUS_SPEECHES_DATA[0].id);
  const [studyTab, setStudyTab] = useState<SpeechStudyTab>('context');
  const [showPauses, setShowPauses] = useState<boolean>(true);
  const [playingPassageId, setPlayingPassageId] = useState<string | null>(null);

  // Full-text mode (via Gemini API) states across all speeches
  const [fullReadModeMap, setFullReadModeMap] = useState<Record<string, boolean>>({});
  const [geminiFullSpeeches, setGeminiFullSpeeches] = useState<Record<string, CachedFullSpeech>>(() =>
    loadCachedFullSpeeches()
  );
  const [loadingSpeechId, setLoadingSpeechId] = useState<string | null>(null);
  const [fetchErrors, setFetchErrors] = useState<Record<string, string>>({});

  // Exercise local states keyed per exercise
  const [choicePicked, setChoicePicked] = useState<Record<string, string>>({});
  const [transferInputs, setTransferInputs] = useState<Record<string, string>>({});
  const [transferStatus, setTransferStatus] = useState<Record<string, 'correct' | 'retry'>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const longStopRef = useRef<(() => void) | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const visibleSpeeches = FAMOUS_SPEECHES_DATA.filter((s) => s.editionType === editionFilter);
  const currentSpeech: FamousSpeechItem =
    visibleSpeeches.find((s) => s.id === selectedSpeechId) ||
    FAMOUS_SPEECHES_DATA.find((s) => s.id === selectedSpeechId) ||
    visibleSpeeches[0] ||
    FAMOUS_SPEECHES_DATA[0];

  const solvedIndices = speechSolvedMap[currentSpeech.id] || [];
  const isCompleted =
    completedSpeeches.includes(currentSpeech.id) ||
    solvedIndices.length >= currentSpeech.exercises.length;
  const isFullReadMode = Boolean(fullReadModeMap[currentSpeech.id]);
  const cachedFullSpeech = geminiFullSpeeches[currentSpeech.id] || null;
  const isFetchingFull = loadingSpeechId === currentSpeech.id;
  const fullFetchError = fetchErrors[currentSpeech.id] || null;

  useEffect(() => {
    longStopRef.current?.();
    longStopRef.current = null;
    setPlayingPassageId(null);
    stopSpeaking();
  }, [selectedSpeechId]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      longStopRef.current?.();
      longStopRef.current = null;
      stopSpeaking();
    };
  }, []);

  const handlePlayPassage = (passageId: string, text: string, rate: 'normal' | 'slow') => {
    playClickSound(soundEnabled);
    const key = `${passageId}_${rate}`;
    if (playingPassageId === key) {
      longStopRef.current?.();
      longStopRef.current = null;
      stopSpeaking();
      setPlayingPassageId(null);
      return;
    }
    longStopRef.current?.();
    setPlayingPassageId(key);
    longStopRef.current = speakLongTextQueued(getPlayableEnglishText(text), {
      rate,
      onEnd: () => {
        setPlayingPassageId(null);
        onSpeakingPractice(passageId);
      },
      onError: () => {
        setPlayingPassageId(null);
      },
    });
  };

  const fetchFullSpeechFromGemini = async (speechId: string, forceRefresh = false) => {
    playClickSound(soundEnabled);
    longStopRef.current?.();
    longStopRef.current = null;
    setPlayingPassageId(null);
    stopSpeaking();

    setFullReadModeMap((prev) => ({ ...prev, [speechId]: true }));
    setStudyTab('passages');

    if (!forceRefresh && geminiFullSpeeches[speechId]) {
      setFetchErrors((prev) => {
        const next = { ...prev };
        delete next[speechId];
        return next;
      });
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setFetchErrors((prev) => ({
        ...prev,
        [speechId]: '当前处于离线状态，无法联网调用 Gemini API 获取全文。可先查看原有精讲与离线音频。',
      }));
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const clientTimer = window.setTimeout(() => controller.abort(), 48000);

    setLoadingSpeechId(speechId);
    setFetchErrors((prev) => {
      const next = { ...prev };
      delete next[speechId];
      return next;
    });

    try {
      const res = await fetch('/api/speech-full-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speechId }),
        signal: controller.signal,
      });

      const payload = (await res.json().catch(() => null)) as {
        speech?: CachedFullSpeech;
        message?: string;
      } | null;

      if (!res.ok || !payload?.speech || !Array.isArray(payload.speech.paragraphs) || payload.speech.paragraphs.length === 0) {
        throw new Error(payload?.message || '获取演讲全文失败，请稍后重试。');
      }

      saveCachedFullSpeech(payload.speech);
      setGeminiFullSpeeches((prev) => ({ ...prev, [speechId]: payload.speech! }));
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (abortControllerRef.current === controller) {
          setFetchErrors((prev) => ({
            ...prev,
            [speechId]: '请求超时或已取消，可点击「重试获取全文」或切回原节选/精讲视图。',
          }));
        }
      } else {
        const msg = err instanceof Error ? err.message : '获取演讲全文失败，请稍后重试。';
        setFetchErrors((prev) => ({ ...prev, [speechId]: msg }));
      }
    } finally {
      window.clearTimeout(clientTimer);
      setLoadingSpeechId((cur) => (cur === speechId ? null : cur));
    }
  };

  const handleExitFullReadMode = (speechId: string) => {
    playClickSound(soundEnabled);
    longStopRef.current?.();
    longStopRef.current = null;
    setPlayingPassageId(null);
    stopSpeaking();
    setFullReadModeMap((prev) => ({ ...prev, [speechId]: false }));
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                经典英文演讲精读实验室
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">共 {FAMOUS_SPEECHES_DATA.length} 篇</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                已通关 {completedSpeeches.length}/{FAMOUS_SPEECHES_DATA.length} 篇
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              名人演讲精读：5 篇公有领域完整全文 + 5 篇现代金句节选
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              收录林肯、约瑟夫酋长、索杰纳·特鲁思、伊丽莎白一世与华盛顿 5 篇<strong>一字未删的完整公有领域原文</strong>；另保留乔布斯、马丁·路德·金等 5 篇受版权保护现代演说的精选金句赏析，清晰区分全文与节选。
            </p>
          </div>
        </div>

        {/* Edition Switcher: Full Public Domain vs Modern Excerpts */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setEditionFilter('full_public_domain');
              const firstFull = FAMOUS_SPEECHES_DATA.find(
                (s) => s.editionType === 'full_public_domain'
              );
              if (firstFull) {
                setSelectedSpeechId(firstFull.id);
                setStudyTab('context');
              }
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              editionFilter === 'full_public_domain'
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            公有领域完整原文版（5 篇 · 一字未删全文）
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setEditionFilter('copyrighted_excerpt');
              const firstModern = FAMOUS_SPEECHES_DATA.find(
                (s) => s.editionType === 'copyrighted_excerpt'
              );
              if (firstModern) {
                setSelectedSpeechId(firstModern.id);
                setStudyTab('context');
              }
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              editionFilter === 'copyrighted_excerpt'
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            现代名篇金句节选（5 篇 · 受版权保护仅赏析关键句）
          </button>
        </div>

        {/* 5 Speech Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {visibleSpeeches.map((sp, idx) => {
            const active = sp.id === currentSpeech.id;
            const spSolved = speechSolvedMap[sp.id]?.length || 0;
            const done =
              completedSpeeches.includes(sp.id) || spSolved >= sp.exercises.length;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedSpeechId(sp.id);
                  setStudyTab('context');
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className={active ? 'text-indigo-100 font-bold' : 'text-slate-500 dark:text-slate-400 font-semibold'}>
                    0{idx + 1}. {sp.speaker}
                  </span>
                  {done ? (
                    <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                  ) : (
                    <span className={`tabular-nums ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {spSolved}/{sp.exercises.length}
                    </span>
                  )}
                </div>
                <p className="text-xs font-extrabold truncate">{sp.titleEn}</p>
                <p className={`text-[11px] truncate ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {sp.speakerZh} ·{' '}
                  {geminiFullSpeeches[sp.id]
                    ? '已缓存全文'
                    : sp.editionType === 'full_public_domain'
                    ? '完整全文'
                    : '节选 · 可读全文'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Speech Workspace */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        {/* Edition / Copyright Honesty Banner + Global Read Full Text Mode Switcher */}
        <div
          className={`rounded-2xl px-4 py-3.5 text-xs leading-relaxed border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isFullReadMode && cachedFullSpeech
              ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-950 dark:text-blue-100'
              : currentSpeech.editionType === 'full_public_domain'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
              : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100'
          }`}
        >
          <div>
            <p className="font-bold flex items-center gap-1.5">
              {isFullReadMode && cachedFullSpeech ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>当前处于「阅读全文」模式（Gemini API 获取并已缓存 · 已替换原展示卡片内容）</span>
                </>
              ) : currentSpeech.editionType === 'full_public_domain' ? (
                <span>完整版声明 · {currentSpeech.fullTranscriptNoteZh || '公有领域全文无删减'}</span>
              ) : (
                <span>版权与节选说明（本地收录核心金句，支持点击右侧「阅读全文」调用 Gemini API 获取完整演讲）</span>
              )}
            </p>
            <p className="mt-0.5 opacity-90">
              {isFullReadMode && cachedFullSpeech
                ? cachedFullSpeech.fullNoticeZh || '已为您切换为完整演讲全文对照展示，可随时朗读或切回原精讲卡片。'
                : currentSpeech.copyrightNoticeZh}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isFullReadMode ? (
              <button
                type="button"
                disabled={isFetchingFull}
                onClick={() => void fetchFullSpeechFromGemini(currentSpeech.id, false)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
              >
                {isFetchingFull ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{cachedFullSpeech ? '阅读全文模式（已缓存）' : '阅读全文模式（Gemini API）'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isFetchingFull}
                  onClick={() => void fetchFullSpeechFromGemini(currentSpeech.id, true)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingFull ? 'animate-spin' : ''}`} />
                  <span>重新获取全文</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExitFullReadMode(currentSpeech.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  切回原节选/精讲
                </button>
              </>
            )}
          </div>
        </div>

        {/* Speech Title + Study Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{currentSpeech.yearAndPlace}</span>
              <span aria-hidden="true">·</span>
              <span>{currentSpeech.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" /> 建议精读 {currentSpeech.estimatedMinutes} 分钟
              </span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    本篇练习已通关
                  </span>
                </>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {currentSpeech.speaker} —{' '}
              {isFullReadMode && cachedFullSpeech ? cachedFullSpeech.titleEn : currentSpeech.titleEn}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {currentSpeech.titleZh} · 核心主题：{currentSpeech.coreTheme}
            </p>
          </div>

          {/* 4 Sub-section Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 shrink-0">
            {[
              { id: 'context' as const, label: '1. 历史语境' },
              { id: 'passages' as const, label: '2. 逐段精讲与朗读' },
              { id: 'grammar' as const, label: '3. 语法应用' },
              { id: 'exercises' as const, label: `4. 检测练习 (${solvedIndices.length}/${currentSpeech.exercises.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setStudyTab(t.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  studyTab === t.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: Context & Rhetoric */}
        {studyTab === 'context' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                  <BookOpen className="w-4 h-4" />
                  <span>历史与演讲语境（为什么要这样说？）</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentSpeech.contextBackground}
                </p>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
                  <Award className="w-4 h-4" />
                  <span>修辞与口语表达亮点</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentSpeech.rhetoricHighlights.map((hl, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                        0{i + 1}.
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStudyTab('passages')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                进入第 2 步：逐段精讲与跟读 →
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Annotated Passages OR Full Text Mode (Gemini API replacing excerpts) */}
        {studyTab === 'passages' && (
          <div className="space-y-5">
            {isFullReadMode ? (
              <div className="space-y-5">
                {isFetchingFull && (
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-6 sm:p-8 text-center space-y-3">
                    <Loader2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      正在调用 Gemini API 获取「{currentSpeech.speaker}」完整演讲全文...
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                      正在生成从首句到末句的无删减英文原文及逐段中文对照，篇幅较长通常需要 10–30 秒，请稍候。
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        abortControllerRef.current?.abort();
                        handleExitFullReadMode(currentSpeech.id);
                      }}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      取消并返回原节选/精讲
                    </button>
                  </div>
                )}

                {!isFetchingFull && fullFetchError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-5 space-y-3"
                  >
                    <div className="flex items-start gap-2.5 text-rose-900 dark:text-rose-200">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                      <div className="space-y-1">
                        <p className="text-sm font-bold">未能获取演讲完整全文</p>
                        <p className="text-xs leading-relaxed">{fullFetchError}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void fetchFullSpeechFromGemini(currentSpeech.id, true)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>重试获取全文</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExitFullReadMode(currentSpeech.id)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                      >
                        切回原节选/精讲视图
                      </button>
                    </div>
                  </div>
                )}

                {!isFetchingFull && cachedFullSpeech && (() => {
                  const fullEnText = cachedFullSpeech.paragraphs.map((p) => p.en).join('\n\n');
                  const fullZhText = cachedFullSpeech.paragraphs.map((p) => p.zh).join('\n\n');
                  const wordCount = fullEnText.split(/\s+/).filter(Boolean).length;
                  const isPlayingFullNormal = playingPassageId === `${currentSpeech.id}_gemini_full_normal`;
                  const isPlayingFullSlow = playingPassageId === `${currentSpeech.id}_gemini_full_slow`;
                  return (
                    <>
                      {/* Full Continuous Bilingual Card */}
                      <div className="rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-extrabold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                              <FileText className="w-4 h-4" />
                              <span>
                                阅读全文模式（已替换原有节选 · 共 {wordCount} 词 ·{' '}
                                {cachedFullSpeech.paragraphs.length} 段）
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                              {cachedFullSpeech.fullNoticeZh} · 已自动保存在本地设备，下次可随时离线阅读。
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handlePlayPassage(
                                  `${currentSpeech.id}_gemini_full`,
                                  fullEnText,
                                  'normal'
                                )
                              }
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {isPlayingFullNormal ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5" />
                              )}
                              <span>{isPlayingFullNormal ? '停止通篇朗读' : '通篇常速朗读'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handlePlayPassage(
                                  `${currentSpeech.id}_gemini_full`,
                                  fullEnText,
                                  'slow'
                                )
                              }
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {isPlayingFullSlow ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Mic className="w-3.5 h-3.5" />
                              )}
                              <span>{isPlayingFullSlow ? '停止' : '通篇慢速跟读'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2">
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              完整英文演讲全文（Gemini API Full Text）
                            </p>
                            <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                              {fullEnText}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2">
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              完整中文译文对照
                            </p>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                              {fullZhText}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Full Paragraph-by-Paragraph Cards replacing excerpt cards */}
                      <div className="space-y-4">
                        {cachedFullSpeech.paragraphs.map((p) => {
                          const isPlayingNormal = playingPassageId === `${p.id}_normal`;
                          const isPlayingSlow = playingPassageId === `${p.id}_slow`;
                          return (
                            <article
                              key={p.id}
                              className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-5 sm:p-6 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
                                  {p.sectionLabel}
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handlePlayPassage(p.id, p.en, 'normal')}
                                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    {isPlayingNormal ? (
                                      <Pause className="w-3.5 h-3.5" />
                                    ) : (
                                      <Play className="w-3.5 h-3.5" />
                                    )}
                                    <span>{isPlayingNormal ? '暂停' : '常速朗读'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePlayPassage(p.id, p.en, 'slow')}
                                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    {isPlayingSlow ? (
                                      <Pause className="w-3.5 h-3.5" />
                                    ) : (
                                      <Mic className="w-3.5 h-3.5 text-emerald-600" />
                                    )}
                                    <span>{isPlayingSlow ? '暂停' : '慢速跟读'}</span>
                                  </button>
                                </div>
                              </div>

                              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                                {p.en}
                              </p>
                              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {p.zh}
                              </p>
                            </article>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <>
                {currentSpeech.editionType === 'copyrighted_excerpt' && (
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-bold text-indigo-900 dark:text-indigo-200">
                        当前卡片展示精选片段，想直接阅读本场演讲从头到尾的完整版？
                      </p>
                      <p className="text-slate-600 dark:text-slate-300">
                        点击右侧按钮开启「阅读全文模式」，调用 Gemini API 获取完整演讲原文与双语分段对照，替换下方节选内容。
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void fetchFullSpeechFromGemini(currentSpeech.id, false)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{cachedFullSpeech ? '进入阅读全文模式（已缓存）' : '阅读全文'}</span>
                    </button>
                  </div>
                )}

                {currentSpeech.editionType === 'full_public_domain' && (() => {
                  const fullEnText = currentSpeech.passages.map((p) => p.en).join('\n\n');
                  const fullZhText = currentSpeech.passages.map((p) => p.zh).join('\n\n');
                  const wordCount = fullEnText.split(/\s+/).filter(Boolean).length;
                  const isPlayingFullNormal = playingPassageId === `${currentSpeech.id}_full_normal`;
                  const isPlayingFullSlow = playingPassageId === `${currentSpeech.id}_full_slow`;
                  return (
                    <div className="rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                            整篇完整原文连读（从首句至末句一字未删 · 共 {wordCount} 词 · {currentSpeech.passages.length} 个自然段）
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                            先通篇听读掌握全貌，再向下滚动查看逐段断句、语法与词汇拆解；音频由浏览器语音引擎提供。
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void fetchFullSpeechFromGemini(currentSpeech.id, false)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Gemini 阅读全文模式</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handlePlayPassage(`${currentSpeech.id}_full`, fullEnText, 'normal')
                            }
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {isPlayingFullNormal ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                            <span>{isPlayingFullNormal ? '停止通篇朗读' : '通篇常速朗读'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handlePlayPassage(`${currentSpeech.id}_full`, fullEnText, 'slow')
                            }
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {isPlayingFullSlow ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Mic className="w-3.5 h-3.5" />
                            )}
                            <span>{isPlayingFullSlow ? '停止' : '通篇慢速跟读'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2">
                          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            完整英文原文（Full Verbatim Text）
                          </p>
                          <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                            {fullEnText}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2">
                          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            完整中文译文对照
                          </p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {fullZhText}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    开启「断句停顿标记（/ 短停、// 换行停顿）」可以更轻松地跟上演讲者的真实呼吸节奏。
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPauses((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      showPauses
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {showPauses ? '✓ 显示断句停顿标记 (/)' : '显示原句排版'}
                  </button>
                </div>

                <div className="space-y-5">
                  {currentSpeech.passages.map((p) => {
                    const isPlayingNormal = playingPassageId === `${p.id}_normal`;
                    const isPlayingSlow = playingPassageId === `${p.id}_slow`;
                    return (
                      <article
                        key={p.id}
                        className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-400">
                            {p.sectionLabel}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePlayPassage(p.id, p.en, 'normal')}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {isPlayingNormal ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              <span>{isPlayingNormal ? '暂停' : '常速朗读'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePlayPassage(p.id, p.en, 'slow')}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {isPlayingSlow ? <Pause className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-emerald-600" />}
                              <span>{isPlayingSlow ? '暂停' : '慢速跟读'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                            {showPauses ? p.pauseAnnotatedEn : p.en}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {p.zh}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                            <p className="text-xs font-bold text-blue-700 dark:text-blue-400">
                              语境与深层讲解
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {p.detailedExplanation}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              语音语调与演讲节奏技巧
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {p.deliveryTip}
                            </p>
                          </div>
                        </div>

                        {/* Key Vocabulary Chips */}
                        <div className="space-y-2 pt-1">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            本段重点词块（点击听发音）：
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {p.keyVocabulary.map((kv, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  playClickSound(soundEnabled);
                                  speakEnglish(getPlayableEnglishText(kv.term), { rate: 'normal' });
                                }}
                                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-left hover:border-indigo-400 transition-colors cursor-pointer space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                    {kv.term}
                                  </span>
                                  <Volume2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                </div>
                                <p className="text-[11px] font-ipa text-slate-500 dark:text-slate-400">
                                  {kv.ipa} · {kv.pos}
                                </p>
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                  {kv.meaningZh}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                  {kv.usageNote}
                                </p>
                              </button>
                            ))}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStudyTab('grammar')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                进入第 3 步：核心语法与日常迁移 →
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Grammar Applications */}
        {studyTab === 'grammar' && (
          <div className="space-y-5">
            {currentSpeech.grammarApplications.map((ga, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {ga.patternTitle}
                    </h4>
                    <p className="text-xs font-mono text-indigo-700 dark:text-indigo-400 mt-1">
                      结构公式：{ga.structureFormula}
                    </p>
                  </div>
                  <Layers className="w-4 h-4 text-indigo-500 shrink-0 mt-1" />
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-slate-500 dark:text-slate-400">演讲原句：</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      “{ga.originalQuote}”
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      speakEnglish(getPlayableEnglishText(ga.originalQuote), { rate: 'normal' });
                    }}
                    className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 cursor-pointer shrink-0"
                    aria-label="播放原句"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {ga.explanationZh}
                </p>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    举一反三 · 日常生活立刻用起来：
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ga.everydayTransfers.map((tr, tIdx) => (
                      <div
                        key={tIdx}
                        className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {tr.en}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {tr.zh}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            speakEnglish(getPlayableEnglishText(tr.en), { rate: 'normal' });
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
                          aria-label="朗读迁移例句"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStudyTab('exercises')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                进入第 4 步：完成本篇检测练习 →
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: Exercises */}
        {studyTab === 'exercises' && (
          <div className="space-y-5">
            {currentSpeech.exercises.map((ex, idx) => {
              const isSolved = solvedIndices.includes(idx);
              const picked = choicePicked[ex.id];
              const inputVal = transferInputs[ex.id] || '';
              const trStat = transferStatus[ex.id];
              const hintShown = revealedHints[ex.id];

              return (
                <div
                  key={ex.id}
                  className={`rounded-2xl border p-5 space-y-3 ${
                    isSolved
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-indigo-700 dark:text-indigo-400">
                      练习 0{idx + 1} ·{' '}
                      {ex.type === 'choice'
                        ? '语境理解'
                        : ex.type === 'grammar_fill'
                        ? '语法结构应用'
                        : '句型迁移仿写'}
                    </span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 已通过
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-900 dark:text-white">{ex.promptZh}</p>
                  {ex.contextHint && (
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                      {ex.contextHint}
                    </p>
                  )}

                  {(ex.type === 'choice' || ex.type === 'grammar_fill') && ex.options && (
                    <div className="space-y-2">
                      {ex.options.map((opt) => {
                        const chosen = picked === opt;
                        const isAns = opt === ex.answer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setChoicePicked((prev) => ({ ...prev, [ex.id]: opt }));
                              if (isAns) {
                                playCorrectSound(soundEnabled);
                                onSolveSpeechExercise(
                                  currentSpeech.id,
                                  idx,
                                  currentSpeech.exercises.length
                                );
                              } else {
                                playGentleWrongSound(soundEnabled);
                              }
                            }}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                              picked
                                ? isAns
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : chosen
                                  ? 'bg-rose-600 border-rose-600 text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {ex.type === 'sentence_transfer' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={inputVal}
                          onChange={(e) =>
                            setTransferInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                          }
                          placeholder="输入你的英文句子或核心填空词..."
                          className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const ok = isAcceptedAnswer(inputVal, ex.answer, ex.acceptedAnswers);
                            if (ok) {
                              setTransferStatus((prev) => ({ ...prev, [ex.id]: 'correct' }));
                              playCorrectSound(soundEnabled);
                              onSolveSpeechExercise(
                                currentSpeech.id,
                                idx,
                                currentSpeech.exercises.length
                              );
                            } else {
                              setTransferStatus((prev) => ({ ...prev, [ex.id]: 'retry' }));
                              playGentleWrongSound(soundEnabled);
                            }
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          检查造句
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                          }
                          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>参考答案</span>
                        </button>
                      </div>

                      {trStat === 'retry' && (
                        <p className="text-xs text-rose-700 dark:text-rose-300 font-semibold">
                          暂未匹配参考句式，可对比「参考答案」检查介词或动词搭配后再试一次。
                        </p>
                      )}
                      {(trStat === 'correct' || hintShown) && (
                        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="text-slate-500 dark:text-slate-400">参考表达：</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {ex.answer}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playClickSound(soundEnabled);
                              speakEnglish(getPlayableEnglishText(ex.answer), { rate: 'normal' });
                            }}
                            className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 cursor-pointer"
                            aria-label="播放参考答案"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {(picked || trStat === 'correct' || isSolved) && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">
                      解析：{ex.explanationZh}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
