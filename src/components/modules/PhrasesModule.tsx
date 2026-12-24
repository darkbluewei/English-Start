import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Ear, Eye, RotateCw, Search, Star, Upload } from 'lucide-react';
import { PHRASE_CATEGORIES, PHRASES_DATA } from '../../data/phrasesData';
import { PHRASE_SPOKEN_TIPS_MAP } from '../../data/naturalSpeechData';
import { LearningGoal, PhraseCategory, PhraseItem, SRSRecord } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText, isAcceptedAnswer } from '../../utils/answerMatching';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, LineByLinePlayer, SpeakingPracticeBox } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface PhrasesModuleProps {
  srsRecords: Record<string, SRSRecord>;
  soundEnabled: boolean;
  onRatePhrase: (phrase: PhraseItem, isCorrect: boolean) => void;
  onSpeakingPractice: (itemId?: string) => void;
  bookmarkedPhrases?: string[];
  onToggleBookmarkPhrase?: (id: string) => void;
  onOpenSlangLab?: () => void;
  onOpenNaturalSpeech?: (itemId?: string) => void;
  userGoal?: LearningGoal;
  blindListeningMode?: boolean;
  onToggleBlindMode?: () => void;
  customPhrases?: PhraseItem[];
  onOpenImportModal?: () => void;
}

type PhraseMode = 'cards' | 'situation' | 'reorder' | 'cloze';
type RegisterFilter = '全部' | '通用' | '中性' | '随意' | '正式';

function getGoalDefaultPhraseCategory(goal?: LearningGoal): PhraseCategory {
  switch (goal) {
    case '旅行':
      return '旅行';
    case '职场':
      return '工作';
    case '考试':
      return '学习';
    case '兴趣':
      return '情感表达';
    default:
      return '日常交流';
  }
}

export const PhrasesModule: React.FC<PhrasesModuleProps> = ({
  srsRecords,
  soundEnabled,
  onRatePhrase,
  onSpeakingPractice,
  bookmarkedPhrases = [],
  onToggleBookmarkPhrase,
  onOpenSlangLab,
  onOpenNaturalSpeech,
  userGoal,
  blindListeningMode,
  onToggleBlindMode,
  customPhrases = [],
  onOpenImportModal,
}) => {
  const [category, setCategory] = useState<PhraseCategory | '全部' | '已导入'>(() =>
    getGoalDefaultPhraseCategory(userGoal)
  );
  const [registerFilter, setRegisterFilter] = useState<RegisterFilter>('全部');
  const [localBlindMode, setLocalBlindMode] = useState(Boolean(blindListeningMode));
  const [blindRevealed, setBlindRevealed] = useState(false);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<PhraseMode>('cards');
  const [index, setIndex] = useState(0);
  const [flipMode, setFlipMode] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [miniActiveIdx, setMiniActiveIdx] = useState<number | null>(null);

  const isBlindMode = blindListeningMode ?? localBlindMode;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Quiz states
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [sitFeedbackKey, setSitFeedbackKey] = useState(0);
  const [sitShakeKey, setSitShakeKey] = useState(0);

  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [reorderResult, setReorderResult] = useState<'correct' | 'wrong' | null>(null);
  const [reorderFeedbackKey, setReorderFeedbackKey] = useState(0);
  const [reorderShakeKey, setReorderShakeKey] = useState(0);

  const [clozePicked, setClozePicked] = useState<string | null>(null);
  const [clozeFeedbackKey, setClozeFeedbackKey] = useState(0);
  const [clozeShakeKey, setClozeShakeKey] = useState(0);

  const allPhrasesData = useMemo(
    () => [...PHRASES_DATA, ...customPhrases],
    [customPhrases]
  );

  const filtered = useMemo(() => {
    let list =
      category === '全部'
        ? allPhrasesData
        : category === '已导入'
        ? customPhrases
        : allPhrasesData.filter((p) => p.category === category);
    if (registerFilter !== '全部') {
      list = list.filter((p) => p.register === registerFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.en.toLowerCase().includes(q) || p.zh.includes(q));
    }
    return list;
  }, [allPhrasesData, customPhrases, category, registerFilter, search]);

  const current = filtered.length > 0 ? filtered[index % filtered.length] : null;
  const playableEn = current ? getPlayableEnglishText(current.en, current.audioSample) : '';
  const masteredCount = Object.values(srsRecords).filter((rec) => rec.type === 'phrase').length;

  const situationOptions = useMemo(() => {
    if (!current) return [];
    const seen = new Set<string>([current.en.trim().toLowerCase()]);
    const candidates = allPhrasesData.filter((p) => p.id !== current.id)
      .sort((a, b) => ((a.en.charCodeAt(0) + index * 7) % 29) - ((b.en.charCodeAt(0) + index * 7) % 29));
    const others: PhraseItem[] = [];
    for (const c of candidates) {
      const norm = c.en.trim().toLowerCase();
      if (seen.has(norm)) continue;
      seen.add(norm);
      others.push(c);
      if (others.length >= 2) break;
    }
    return [current, ...others].sort((a, b) => a.en.localeCompare(b.en));
  }, [current, index]);

  const targetTokens = useMemo(() => {
    return playableEn.split(/\s+/).filter(Boolean);
  }, [playableEn]);

  const scrambledTokens = useMemo(() => {
    const arr = [...targetTokens];
    if (arr.length <= 1) return arr;
    let seed = (index + 1) * 31 + playableEn.length * 17;
    for (let i = arr.length - 1; i > 0; i -= 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.join(' ') === targetTokens.join(' ')) {
      arr.push(arr.shift()!);
    }
    return arr;
  }, [targetTokens, index, playableEn]);

  const clozeData = useMemo(() => {
    if (!current) return { masked: '', answer: '', options: [] as string[] };
    const words = playableEn.split(/\s+/).filter(Boolean);
    let blankIdx =
      typeof current.clozeBlankIndex === 'number' &&
      current.clozeBlankIndex >= 0 &&
      current.clozeBlankIndex < words.length
        ? current.clozeBlankIndex
        : words.length > 2
        ? 1
        : 0;
    const strip = (s: string) => s.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, '');
    if (!strip(words[blankIdx] || '') && words.length > 0) {
      const found = words.findIndex((w) => strip(w).length > 0);
      if (found >= 0) blankIdx = found;
    }
    const answer = strip(words[blankIdx] || '') || 'hello';
    const masked = words.map((w, i) => (i === blankIdx ? '____' : w)).join(' ');

    const low = answer.toLowerCase();
    let distractors: string[] = [];
    if (current.clozeDistractors && current.clozeDistractors.length >= 2) {
      distractors = current.clozeDistractors.filter((d) => d.toLowerCase() !== low).slice(0, 2);
    } else {
      const buckets: string[][] = [
        ['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'can', 'could', 'would', 'will'],
        ['in', 'on', 'at', 'to', 'for', 'with', 'from', 'by', 'of', 'about'],
        ['I', 'you', 'he', 'she', 'we', 'they', 'it', 'me', 'my', 'your'],
        ['this', 'that', 'these', 'those', 'here', 'there'],
        ['good', 'great', 'nice', 'fine', 'sorry', 'happy', 'ready', 'busy'],
        ['go', 'come', 'have', 'take', 'make', 'get', 'see', 'know', 'want', 'need'],
        ['what', 'where', 'when', 'how', 'why', 'who', 'which'],
      ];
      const matchedBucket =
        buckets.find((b) => b.some((w) => w.toLowerCase() === low)) ||
        ['please', 'today', 'now', 'very', 'much', 'more', 'right'];
      distractors = matchedBucket.filter((d) => d.toLowerCase() !== low).slice(0, 2);
    }
    const options = Array.from(new Set([answer, ...distractors])).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );
    return { masked, answer, options };
  }, [current, playableEn]);

  const resetExercises = (nextIdx: number) => {
    setIndex(nextIdx);
    setFlipped(false);
    setBlindRevealed(false);
    setMiniActiveIdx(null);
    setPickedOpt(null);
    setBuiltWords([]);
    setReorderResult(null);
    setClozePicked(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">
            关卡 04 · 8 大生活实用领域全覆盖
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            高频短语与日常口语 {allPhrasesData.length} 句
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              共 <span className="font-bold tabular-nums">{allPhrasesData.length}</span> 句地道表达
              {customPhrases.length > 0 && (
                <span className="text-blue-700 dark:text-blue-400 font-semibold">
                  （含已导入 {customPhrases.length} 句）
                </span>
              )}{' '}
              · 已练{' '}
              <span className="font-bold text-orange-700 dark:text-orange-400 tabular-nums">{masteredCount}</span> 句
            </span>
            {onOpenImportModal && (
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onOpenImportModal();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> 导入短语/单词
              </button>
            )}
            {onOpenSlangLab && (
              <>
                {' · '}
                <button
                  type="button"
                  onClick={onOpenSlangLab}
                  className="font-semibold text-orange-700 dark:text-orange-400 hover:underline cursor-pointer"
                >
                  进入「俚语·习语·市井粗俗避坑」→
                </button>
              </>
            )}
            {onOpenNaturalSpeech && (
              <>
                {' · '}
                <button
                  type="button"
                  onClick={() => onOpenNaturalSpeech(current ? PHRASE_SPOKEN_TIPS_MAP[current.id]?.naturalSpeechId : undefined)}
                  className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  自然口语提示 →
                </button>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-2xl">
          {[
            { id: 'cards' as const, label: '场景卡片' },
            { id: 'situation' as const, label: '情景选答' },
            { id: 'reorder' as const, label: '句子排序' },
            { id: 'cloze' as const, label: '关键词填空' },
          ].map((t) => (
            <RippleButton
              key={t.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode(t.id);
                resetExercises(index);
              }}
              className={`min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                mode === t.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </RippleButton>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            选择交流场景分类（日常交流 / 旅行 / 餐饮 / 购物 / 交通 / 工作 / 学习 / 情感表达）：
          </p>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetExercises(0);
              }}
              placeholder="搜索英文或中文短语..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <RippleButton
            type="button"
            onClick={() => {
              setCategory('全部');
              resetExercises(0);
            }}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              category === '全部'
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            全部 {allPhrasesData.length} 句
          </RippleButton>
          {customPhrases.length > 0 && (
            <RippleButton
              type="button"
              onClick={() => {
                setCategory('已导入');
                resetExercises(0);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                category === '已导入'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              }`}
            >
              📥 我的导入 ({customPhrases.length})
            </RippleButton>
          )}
          {PHRASE_CATEGORIES.map((c) => (
            <RippleButton
              key={c.category}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setCategory(c.category);
                resetExercises(0);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                category === c.category
                  ? 'bg-orange-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{c.emoji}</span>
              <span>{c.category}</span>
            </RippleButton>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
              语体筛选：
            </span>
            {(['全部', '通用', '中性', '随意', '正式'] as RegisterFilter[]).map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setRegisterFilter(reg);
                  resetExercises(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  registerFilter === reg
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          {mode === 'cards' && (
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                if (onToggleBlindMode) onToggleBlindMode();
                else setLocalBlindMode((v) => !v);
                setBlindRevealed(false);
              }}
              className={`min-h-[34px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                isBlindMode
                  ? 'bg-violet-600 border-violet-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Ear className="w-3.5 h-3.5" />
              <span>{isBlindMode ? '盲听模式：开' : '盲听模式：关'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty Search Fallback */}
      {!current && (
        <div className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <p className="text-3xl">🔍</p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            在「{category}」分类下未找到匹配 “{search}” 的短语
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <RippleButton
              type="button"
              onClick={() => {
                setSearch('');
                resetExercises(0);
              }}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              清空搜索
            </RippleButton>
            <RippleButton
              type="button"
              onClick={() => {
                setCategory('全部');
                setSearch('');
                resetExercises(0);
              }}
              className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              查看全部 {allPhrasesData.length} 句
            </RippleButton>
          </div>
        </div>
      )}

      {/* Mode 1: Scene Cards */}
      {mode === 'cards' && current && (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              {current.category} · {current.register}表达 {current.theme ? `· 关联主题：${current.theme}` : ''} · 第 {(index % filtered.length) + 1} / {filtered.length} 句
            </span>
            <RippleButton
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setFlipMode((v) => !v);
                setFlipped(false);
              }}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{flipMode ? '切回展开详情' : '3D 自测翻卡'}</span>
            </RippleButton>
          </div>

          {flipMode ? (
            <div className="perspective-1000 transition-transform duration-300 hover:scale-[1.01]">
              <div
                onClick={() => {
                  playClickSound(soundEnabled);
                  setFlipped((f) => !f);
                }}
                className="w-full min-h-[320px] relative transform-style-3d transition-transform duration-500 cursor-pointer"
                style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
              >
                <div className="absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-7 flex flex-col items-center justify-between text-center shadow-sm">
                  <div className="w-full flex items-center justify-between text-xs text-slate-400">
                    <span>{current.scene}</span>
                    <span className="text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" /> 点击翻转看中文、正式/随意与避坑
                    </span>
                  </div>
                  <div className="space-y-2 my-3">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{current.en}</h3>
                    <p
                      title="短语音标标为待核验，持续人工校对中"
                      className="text-sm font-ipa text-blue-700 dark:text-blue-400"
                    >
                      {current.ipa} <span className="text-[10px] font-sans text-slate-400">(待核验)</span>
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <AudioControls text={playableEn} soundEnabled={soundEnabled} />
                  </div>
                </div>

                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-700 p-6 flex flex-col justify-between text-left shadow-sm overflow-y-auto">
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">{current.scene}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{current.zh}</p>
                    {current.toneReply && (
                      <p className="text-xs text-emerald-800 dark:text-emerald-300">
                        <strong>常见语气回答：</strong>{current.toneReply}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>正式说法：</strong>{current.formalVersion} · <strong>随意说法：</strong>{current.casualVersion}
                    </p>
                    <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-950 dark:text-amber-100">
                      <strong>常见中式英语避坑：</strong>{current.chinglishError || current.mistakeTip}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 text-center pt-2">点击翻回正面</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 space-y-5 shadow-xs transition-transform hover:scale-[1.005]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">
                    使用场景：{current.scene}
                  </p>
                  {isBlindMode && !blindRevealed ? (
                    <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-4 space-y-2.5">
                      <p className="text-xs font-bold text-violet-800 dark:text-violet-300">
                        🎧 盲听训练中：先点右侧播放听声音，再自己试着复述整句意思
                      </p>
                      <button
                        type="button"
                        onClick={() => setBlindRevealed(true)}
                        className="min-h-[34px] px-3.5 py-1 rounded-xl bg-violet-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> 显示英文与中文对照
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{current.en}</h3>
                      <p
                        title="短语音标标为待核验，持续人工校对中"
                        className="text-sm font-ipa text-blue-700 dark:text-blue-400"
                      >
                        {current.ipa} <span className="text-[10px] font-sans text-slate-400">(待核验)</span>
                      </p>
                      <p className="text-lg font-bold text-slate-800 dark:text-slate-100 pt-1">{current.zh}</p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {onToggleBookmarkPhrase && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        onToggleBookmarkPhrase(current.id);
                      }}
                      className={`p-2 rounded-xl border cursor-pointer transition-colors ${
                        bookmarkedPhrases.includes(current.id)
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 text-amber-500'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                      }`}
                      title={bookmarkedPhrases.includes(current.id) ? '已收藏' : '收藏短语'}
                    >
                      <Star className={`w-4 h-4 ${bookmarkedPhrases.includes(current.id) ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  <AudioControls text={playableEn} soundEnabled={soundEnabled} />
                </div>
              </div>

              {/* Tone Reply & Formal/Casual Versions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800 p-3.5 space-y-1">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300">典型语气回答</p>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {current.toneReply || current.dialogue.speakerB}
                  </p>
                </div>
                <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800 p-3.5 space-y-1">
                  <p className="font-bold text-blue-800 dark:text-blue-300">正式 vs 随意表达</p>
                  <p className="text-slate-700 dark:text-slate-200">
                    <strong>正式：</strong>{current.formalVersion || current.en}
                  </p>
                  <p className="text-slate-700 dark:text-slate-200">
                    <strong>随意：</strong>{current.casualVersion || current.en}
                  </p>
                </div>
              </div>

              {current.alternatives.length > 0 && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">其他替换说法：</span>
                  {current.alternatives.join('  /  ')}
                </div>
              )}

              {/* Mini Dialogue with Play, Slow & Line-by-Line */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    情景对话演示（支持播放、慢速播放、逐句连播）：
                  </p>
                  <LineByLinePlayer
                    lines={[current.dialogue.speakerA, current.dialogue.speakerB]}
                    soundEnabled={soundEnabled}
                    onActiveLineChange={setMiniActiveIdx}
                    compact
                  />
                </div>
                <div className="space-y-2.5">
                  <div
                    className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                      miniActiveIdx === 0
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <p className={`text-sm font-semibold ${miniActiveIdx === 0 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                        A: {current.dialogue.speakerA}
                      </p>
                      <p className={`text-xs mt-0.5 ${miniActiveIdx === 0 ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        {current.dialogue.speakerAZh}
                      </p>
                    </div>
                    {miniActiveIdx !== 0 && (
                      <AudioControls text={current.dialogue.speakerA} soundEnabled={soundEnabled} compact />
                    )}
                  </div>

                  <div
                    className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                      miniActiveIdx === 1
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-blue-50/60 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800'
                    }`}
                  >
                    <div>
                      <p className={`text-sm font-semibold ${miniActiveIdx === 1 ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                        B: {current.dialogue.speakerB}
                      </p>
                      <p className={`text-xs mt-0.5 ${miniActiveIdx === 1 ? 'text-blue-100' : 'text-slate-600 dark:text-slate-300'}`}>
                        {current.dialogue.speakerBZh}
                      </p>
                    </div>
                    {miniActiveIdx !== 1 && (
                      <AudioControls text={current.dialogue.speakerB} soundEnabled={soundEnabled} compact />
                    )}
                  </div>
                </div>
              </div>

              {/* Chinglish & Mistake Tip */}
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800 p-3.5 text-xs text-amber-950 dark:text-amber-100 space-y-1 leading-relaxed">
                <p><strong>常见中式英语避坑：</strong>{current.chinglishError || current.mistakeTip}</p>
                {current.chinglishError && current.chinglishError !== current.mistakeTip && (
                  <p className="opacity-90"><strong>地道贴士：</strong>{current.mistakeTip}</p>
                )}
              </div>

              {/* 自然口语提示 */}
              {onOpenNaturalSpeech && (
                <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800 p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5 text-sky-950 dark:text-sky-100">
                    <p className="font-bold">
                      自然口语提示
                      {PHRASE_SPOKEN_TIPS_MAP[current.id]
                        ? ` · ${PHRASE_SPOKEN_TIPS_MAP[current.id].phenomenonLabel}`
                        : ''}
                    </p>
                    <p className="opacity-90">
                      {PHRASE_SPOKEN_TIPS_MAP[current.id]?.hintZh ||
                        '日常听别人说整句时常出现弱读、缩约或辅音+元音顺滑连接；你自己按意思词块说清楚就是好表达。'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenNaturalSpeech(PHRASE_SPOKEN_TIPS_MAP[current.id]?.naturalSpeechId)
                    }
                    className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer shrink-0"
                  >
                    查看自然口语解码 →
                  </button>
                </div>
              )}

              <SpeakingPracticeBox
                targetText={playableEn}
                targetIpa={current.ipa}
                targetZh={current.zh}
                soundEnabled={soundEnabled}
                onPracticeDone={(res) => {
                  onSpeakingPractice(`phrase:${current.id}`);
                  onRatePhrase(current, res === 'good');
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <RippleButton
              type="button"
              onClick={() => resetExercises((index - 1 + filtered.length) % filtered.length)}
              className="min-h-[46px] px-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> 上一句
            </RippleButton>

            <RippleButton
              type="button"
              onClick={() => {
                playCorrectSound(soundEnabled);
                onRatePhrase(current, true);
                resetExercises((index + 1) % filtered.length);
              }}
              className="min-h-[46px] px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              学会了，下一句
            </RippleButton>

            <RippleButton
              type="button"
              onClick={() => resetExercises((index + 1) % filtered.length)}
              className="min-h-[46px] px-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              跳过 <ChevronRight className="w-4 h-4" />
            </RippleButton>
          </div>
        </div>
      )}

      {/* Mode 2: Situation Choice */}
      {mode === 'situation' && current && (
        <ShakeContainer shakeKey={sitShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">情景对话选择</p>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">当前场景：{current.scene}</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
              你想对别人说：“{current.zh}”，应该怎么开口？
            </p>
          </div>

          <div className="space-y-2.5">
            {situationOptions.map((opt) => {
              const chosen = pickedOpt === opt.id;
              const isRight = opt.id === current.id;
              return (
                <RippleButton
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (pickedOpt) return;
                    setPickedOpt(opt.id);
                    setSitFeedbackKey((k) => k + 1);
                    onRatePhrase(current, isRight);
                    if (isRight) {
                      playCorrectSound(soundEnabled);
                      speakEnglish(opt.en, { rate: 'normal' });
                    } else {
                      playGentleWrongSound(soundEnabled);
                      setSitShakeKey((k) => k + 1);
                    }
                  }}
                  className={`w-full min-h-[56px] p-4 rounded-2xl border text-left transition-all hover:scale-[1.015] cursor-pointer ${
                    pickedOpt
                      ? isRight
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                        : chosen
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-white'
                  }`}
                >
                  <p className="text-base font-bold">{opt.en}</p>
                  {pickedOpt && <p className="text-xs mt-0.5 opacity-80">{opt.zh}</p>}
                </RippleButton>
              );
            })}
          </div>

          {pickedOpt && (
            <div className="space-y-3">
              <AnswerFeedbackBanner
                triggerKey={sitFeedbackKey}
                isCorrect={pickedOpt === current.id}
                points={10}
                message={
                  pickedOpt === current.id
                    ? `选对啦！地道表达：${current.en}`
                    : `正确答案是：${current.en}（${current.zh}）`
                }
              />
              <div className="flex justify-end">
                <RippleButton
                  type="button"
                  onClick={() => resetExercises((index + 1) % filtered.length)}
                  className="min-h-[46px] px-6 py-2 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                >
                  下一题
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}

      {/* Mode 3: Sentence Reorder */}
      {mode === 'reorder' && current && (
        <ShakeContainer shakeKey={reorderShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">点击单词积木，按正确语序拼成句子</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{current.zh}</p>
          </div>

          <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 flex flex-wrap items-center gap-2">
            {builtWords.length === 0 ? (
              <span className="text-xs text-slate-400 mx-auto">点击下方单词块放到这里…</span>
            ) : (
              builtWords.map((w, i) => (
                <RippleButton
                  key={`${w}-${i}`}
                  type="button"
                  onClick={() => {
                    if (reorderResult) return;
                    setBuiltWords((prev) => prev.filter((_, idx) => idx !== i));
                  }}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-semibold text-sm cursor-pointer"
                >
                  {w}
                </RippleButton>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {scrambledTokens.map((tok, i) => {
              const usedCount = builtWords.filter((b) => b === tok).length;
              const totalCount = scrambledTokens.filter((s, si) => s === tok && si <= i).length;
              const disabled = usedCount >= totalCount;
              return (
                <RippleButton
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={disabled || reorderResult !== null}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setBuiltWords((prev) => [...prev, tok]);
                  }}
                  className={`min-h-[42px] px-4 py-2 rounded-xl border font-semibold text-sm transition-all cursor-pointer ${
                    disabled
                      ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-blue-400 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {tok}
                </RippleButton>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <RippleButton
              type="button"
              onClick={() => {
                setBuiltWords([]);
                setReorderResult(null);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              清空重排
            </RippleButton>

            <RippleButton
              type="button"
              onClick={() => {
                const formed = builtWords.join(' ').trim();
                const expected = targetTokens.join(' ').trim();
                const ok = isAcceptedAnswer(formed, expected, [playableEn, ...current.alternatives]);
                setReorderResult(ok ? 'correct' : 'wrong');
                setReorderFeedbackKey((k) => k + 1);
                onRatePhrase(current, ok);
                if (ok) {
                  playCorrectSound(soundEnabled);
                  speakEnglish(expected, { rate: 'normal' });
                } else {
                  playGentleWrongSound(soundEnabled);
                  setReorderShakeKey((k) => k + 1);
                }
              }}
              disabled={builtWords.length === 0}
              className="min-h-[44px] px-6 rounded-xl bg-blue-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-semibold cursor-pointer"
            >
              检查句子
            </RippleButton>
          </div>

          {reorderResult && (
            <div className="space-y-3">
              <AnswerFeedbackBanner
                triggerKey={reorderFeedbackKey}
                isCorrect={reorderResult === 'correct'}
                points={15}
                message={
                  reorderResult === 'correct'
                    ? '语序完全正确！开口读一遍更牢固！'
                    : `参考语序：${targetTokens.join(' ')}`
                }
              />
              <RippleButton
                type="button"
                onClick={() => resetExercises((index + 1) % filtered.length)}
                className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                下一句
              </RippleButton>
            </div>
          )}
        </ShakeContainer>
      )}

      {/* Mode 4: Cloze Fill */}
      {mode === 'cloze' && current && (
        <ShakeContainer shakeKey={clozeShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-center">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">选出空缺的关键词</p>
          <p className="text-base text-slate-600 dark:text-slate-300">{current.zh}</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{clozeData.masked}</p>

          <div className="grid grid-cols-3 gap-3">
            {clozeData.options.map((opt) => {
              const isChosen = clozePicked === opt;
              const isAnswer = opt === clozeData.answer;
              return (
                <RippleButton
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (clozePicked) return;
                    setClozePicked(opt);
                    setClozeFeedbackKey((k) => k + 1);
                    onRatePhrase(current, isAnswer);
                    if (isAnswer) {
                      playCorrectSound(soundEnabled);
                      speakEnglish(playableEn, { rate: 'normal' });
                    } else {
                      playGentleWrongSound(soundEnabled);
                      setClozeShakeKey((k) => k + 1);
                    }
                  }}
                  className={`min-h-[52px] rounded-2xl border font-bold text-sm hover:scale-[1.03] transition-transform cursor-pointer ${
                    clozePicked
                      ? isAnswer
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : isChosen
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-800 dark:text-amber-200'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-white'
                  }`}
                >
                  {opt}
                </RippleButton>
              );
            })}
          </div>

          {clozePicked && (
            <div className="space-y-3 text-left">
              <AnswerFeedbackBanner
                triggerKey={clozeFeedbackKey}
                isCorrect={clozePicked === clozeData.answer}
                points={10}
                message={
                  clozePicked === clozeData.answer
                    ? `填对啦！完整句子：${current.en}`
                    : `正确答案是 ${clozeData.answer}。完整句子：${current.en}`
                }
              />
              <div className="text-center">
                <RippleButton
                  type="button"
                  onClick={() => resetExercises((index + 1) % filtered.length)}
                  className="min-h-[46px] px-6 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                >
                  下一题
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}
    </div>
  );
};
