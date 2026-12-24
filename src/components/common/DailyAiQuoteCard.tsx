import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Sparkles,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { DailyQuoteItem, UserProfile } from '../../types';
import { getTodayStr } from '../../utils/storage';
import { speakEnglish } from '../../utils/speech';
import { getPlayableEnglishText } from '../../utils/answerMatching';
import { playClickSound } from '../../utils/soundEffects';

interface DailyAiQuoteCardProps {
  profile: UserProfile;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
}

const QUOTE_THEMES = [
  { id: '坚持成长与开口自信', label: '坚持成长' },
  { id: '勇敢开口不怕犯错', label: '开口勇气' },
  { id: '每日微习惯与自律', label: '日常自律' },
  { id: '职场沟通与自我突破', label: '职场进阶' },
  { id: '好奇心与终身学习', label: '好奇探索' },
];

const LOCAL_BUILTIN_QUOTES: Record<string, DailyQuoteItem> = {
  '坚持成长与开口自信': {
    date: 'builtin',
    theme: '坚持成长与开口自信',
    quoteEn: 'Small steps every day build real confidence.',
    quoteZh: '每天迈出一小步，就能积累起真正的自信。',
    author: 'Built-in Practice Quote',
    themeTag: '坚持成长 · 离线内置',
    breakdown: [
      {
        phrase: 'small steps',
        ipaOrNote: '/smɔːl steps/',
        meaningZh: '小小的进步；一步一步来',
      },
      {
        phrase: 'build confidence',
        ipaOrNote: '/bɪld ˈkɒnfɪdəns/',
        meaningZh: '建立自信',
      },
    ],
    grammarHighlight: {
      pattern: '主语 + every day + 动词原形',
      explanationZh: '表达每天坚持的日常习惯，用一般现在时；Small steps 为复数主语，动词 build 保持原形。',
    },
    dailyChallengePrompt: '用 “Small steps...” 仿造或大声说出：Small steps help me speak better.',
    generatedAt: 0,
  },
  '勇敢开口不怕犯错': {
    date: 'builtin',
    theme: '勇敢开口不怕犯错',
    quoteEn: 'Speak simply, listen calmly, and keep going.',
    quoteZh: '说得简单一点，静静地听，然后继续向前。',
    author: 'Built-in Practice Quote',
    themeTag: '开口勇气 · 离线内置',
    breakdown: [
      {
        phrase: 'speak simply',
        ipaOrNote: '/spiːk ˈsɪmpli/',
        meaningZh: '用简单清晰的词表达',
      },
      {
        phrase: 'keep going',
        ipaOrNote: '/kiːp ˈɡoʊɪŋ/',
        meaningZh: '继续坚持下去',
      },
    ],
    grammarHighlight: {
      pattern: '动词原形 + 副词（祈使鼓励句）',
      explanationZh: '用三个并列动词原形给出温和行动建议：speak / listen / keep going，节奏清晰好上口。',
    },
    dailyChallengePrompt: '慢速跟读一遍后，对着自己说：I can speak simply!',
    generatedAt: 0,
  },
  '每日微习惯与自律': {
    date: 'builtin',
    theme: '每日微习惯与自律',
    quoteEn: 'Five calm minutes today beats zero hours tomorrow.',
    quoteZh: '今天从容练习五分钟，胜过寄希望于明天的空想。',
    author: 'Built-in Practice Quote',
    themeTag: '日常自律 · 离线内置',
    breakdown: [
      {
        phrase: 'five minutes',
        ipaOrNote: '/faɪv ˈmɪnɪts/',
        meaningZh: '五分钟（复数加 -s）',
      },
      {
        phrase: 'beats',
        ipaOrNote: '/biːts/',
        meaningZh: '胜过，强于',
      },
    ],
    grammarHighlight: {
      pattern: '时间段作主语（视作单数概念）+ 动词-s',
      explanationZh: 'Five minutes 作为一个整体时间概念时，谓语动词常用单数 beats。',
    },
    dailyChallengePrompt: '试着用这个句式鼓励自己：Ten minutes today is enough for me.',
    generatedAt: 0,
  },
  '职场沟通与自我突破': {
    date: 'builtin',
    theme: '职场沟通与自我突破',
    quoteEn: 'Clear words make teamwork easy and warm.',
    quoteZh: '清晰的表达让团队协作既轻松又温暖。',
    author: 'Built-in Practice Quote',
    themeTag: '职场进阶 · 离线内置',
    breakdown: [
      {
        phrase: 'clear words',
        ipaOrNote: '/klɪr wɜːrdz/',
        meaningZh: '清楚明白的话语',
      },
      {
        phrase: 'teamwork',
        ipaOrNote: '/ˈtiːmwɜːrk/',
        meaningZh: '团队合作',
      },
    ],
    grammarHighlight: {
      pattern: 'make + 名词 + 形容词（让某事变得……）',
      explanationZh: 'make + teamwork + easy 表示“让合作变得容易”，在工作场景非常实用。',
    },
    dailyChallengePrompt: '开口练习一句职场万能句：Let me explain in clear words.',
    generatedAt: 0,
  },
  '好奇心与终身学习': {
    date: 'builtin',
    theme: '好奇心与终身学习',
    quoteEn: 'Every new word opens one more friendly door.',
    quoteZh: '每学会一个新词，就多打开一扇友好的门。',
    author: 'Built-in Practice Quote',
    themeTag: '好奇探索 · 离线内置',
    breakdown: [
      {
        phrase: 'every new word',
        ipaOrNote: '/ˈevri nuː wɜːrd/',
        meaningZh: '每一个新单词',
      },
      {
        phrase: 'one more',
        ipaOrNote: '/wʌn mɔːr/',
        meaningZh: '再多一个',
      },
    ],
    grammarHighlight: {
      pattern: 'Every + 单数可数名词 + 单数动词',
      explanationZh: 'Every 后接单数名词 word，动词用 opens（词尾发 /z/）。',
    },
    dailyChallengePrompt: '回想你今天刚学的一个单词，用它造一个 3 词短句说出来！',
    generatedAt: 0,
  },
};

export const DailyAiQuoteCard: React.FC<DailyAiQuoteCardProps> = ({
  profile,
  onUpdateProfile,
}) => {
  const today = getTodayStr();
  const [selectedTheme, setSelectedTheme] = useState<string>(QUOTE_THEMES[0].id);
  const cacheKey = `${today}__${selectedTheme}`;
  const cachedQuote = profile.dailyQuotesCache?.[cacheKey] || null;
  const aiEnabled = profile.aiDailyQuoteEnabled !== false;
  const displayQuote =
    cachedQuote || (aiEnabled ? null : LOCAL_BUILTIN_QUOTES[selectedTheme] || LOCAL_BUILTIN_QUOTES['坚持成长与开口自信']);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<boolean>(true);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  const activeQuote = displayQuote || (usingFallback ? LOCAL_BUILTIN_QUOTES[selectedTheme] || LOCAL_BUILTIN_QUOTES['坚持成长与开口自信'] : null);

  const isSaved = Boolean(
    activeQuote &&
      (profile.savedQuotes || []).some(
        (q) => q.quoteEn.toLowerCase() === activeQuote.quoteEn.toLowerCase()
      )
  );

  const fetchDailyQuote = async (forceRefresh = false) => {
    if (!aiEnabled) return;
    if (!forceRefresh && cachedQuote) return;
    setLoading(true);
    setErrorMsg(null);
    setUsingFallback(false);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const resp = await fetch('/api/daily-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          date: today,
          theme: selectedTheme,
          goal: profile.goal,
          foundationLevel: profile.foundationLevel || 'absolute_beginner',
          previousQuote: forceRefresh && cachedQuote ? cachedQuote.quoteEn : undefined,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.quote) {
        setErrorMsg(
          data.message || 'AI 金句服务暂不可用，已自动为你切换本地内置金句，可继续听读练习。'
        );
        setUsingFallback(true);
        return;
      }
      const nextQuote = data.quote as DailyQuoteItem;
      onUpdateProfile((prev) => ({
        ...prev,
        dailyQuotesCache: {
          ...(prev.dailyQuotesCache || {}),
          [cacheKey]: nextQuote,
        },
      }));
    } catch {
      setErrorMsg('当前网络较慢或处于离线状态，已为你展示本地内置励志金句，不影响继续学习。');
      setUsingFallback(true);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (aiEnabled && !cachedQuote && !loading && !errorMsg) {
      void fetchDailyQuote(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, aiEnabled]);

  const handleToggleAiMode = () => {
    playClickSound(profile.soundEnabled);
    setErrorMsg(null);
    setUsingFallback(false);
    onUpdateProfile((prev) => ({
      ...prev,
      aiDailyQuoteEnabled: prev.aiDailyQuoteEnabled === false ? true : false,
    }));
  };

  const handleToggleSave = () => {
    if (!activeQuote) return;
    playClickSound(profile.soundEnabled);
    onUpdateProfile((prev) => {
      const existing = prev.savedQuotes || [];
      const exists = existing.some(
        (q) => q.quoteEn.toLowerCase() === activeQuote.quoteEn.toLowerCase()
      );
      const nextSaved = exists
        ? existing.filter((q) => q.quoteEn.toLowerCase() !== activeQuote.quoteEn.toLowerCase())
        : [activeQuote, ...existing].slice(0, 30);
      return {
        ...prev,
        savedQuotes: nextSaved,
      };
    });
  };

  return (
    <section
      aria-label="每日励志金句"
      className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4"
    >
      {/* Top Bar: Title + Theme Selector + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {aiEnabled ? (
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {aiEnabled ? 'AI 每日励志金句' : '本地离线每日金句'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{today}</span>
            {activeQuote?.themeTag && (
              <>
                <span aria-hidden="true">·</span>
                <span>{activeQuote.themeTag}</span>
              </>
            )}
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
            每天一句英文微精读，点亮开口动力
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {QUOTE_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playClickSound(profile.soundEnabled);
                  setErrorMsg(null);
                  setSelectedTheme(t.id);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  selectedTheme === t.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleAiMode}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {aiEnabled ? 'AI 联网：开' : '仅用本地金句'}
          </button>

          {aiEnabled && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                playClickSound(profile.soundEnabled);
                void fetchDailyQuote(true);
              }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'AI 生成中...' : '换一句灵感'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Error State with fallback notice */}
      {errorMsg && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {aiEnabled && (
            <button
              type="button"
              onClick={() => void fetchDailyQuote(true)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              重试联网生成
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !activeQuote && (
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-6 space-y-3 animate-pulse">
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
        </div>
      )}

      {/* Quote Display */}
      {activeQuote && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  “{activeQuote.quoteEn}”
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeQuote.quoteZh}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  — {activeQuote.author}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    speakEnglish(getPlayableEnglishText(activeQuote.quoteEn), { rate: 'normal' });
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>常速朗读</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    speakEnglish(getPlayableEnglishText(activeQuote.quoteEn), { rate: 'slow' });
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-blue-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>慢速跟读</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    isSaved
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-300'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                  <span>{isSaved ? '已收藏金句' : '收藏金句'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-200/70 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{expanded ? '收起精讲' : '展开精讲'}</span>
                  {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {expanded && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700 grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Key Vocabulary / Phrase Breakdown */}
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    金句核心词块拆解
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeQuote.breakdown?.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playClickSound(profile.soundEnabled);
                          speakEnglish(getPlayableEnglishText(item.phrase), { rate: 'normal' });
                        }}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-left hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {item.phrase}
                          </span>
                          <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </div>
                        <p className="text-[11px] font-mono text-blue-700 dark:text-blue-400 mt-0.5">
                          {item.ipaOrNote}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {item.meaningZh}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grammar & Daily Challenge */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
                    <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                      句型语法点 · {activeQuote.grammarHighlight?.pattern}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeQuote.grammarHighlight?.explanationZh}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 space-y-1">
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      今日 20 秒开口微挑战
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeQuote.dailyChallengePrompt}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {(profile.savedQuotes || []).length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                已累计收藏 <strong className="text-slate-800 dark:text-slate-200 tabular-nums">{profile.savedQuotes?.length}</strong> 条每日励志金句
              </span>
              <span>点击任意词块即可直接听发音</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
