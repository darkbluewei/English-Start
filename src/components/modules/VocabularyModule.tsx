import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Blocks,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Ear,
  Eye,
  Gamepad2,
  Info,
  Layers,
  MessageSquare,
  Mic,
  RefreshCw,
  RotateCw,
  Search,
  Sparkles,
  Star,
  Upload,
  Volume2,
} from 'lucide-react';
import { VOCAB_THEMES, VOCAB_WORDS } from '../../data/vocabData';
import { PHRASES_DATA } from '../../data/phrasesData';
import { THEME_DIALOGUES } from '../../data/themeDialogues';
import {
  THEMATIC_PACKS,
  getThematicPackWords,
  getThematicPackPhrases,
  getThematicPackDialogues,
} from '../../data/thematicPacksData';
import { LearningGoal, SRSRecord, VocabTheme, VocabWord } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText, isAcceptedAnswer } from '../../utils/answerMatching';
import { playCelebrationSound, playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, LineByLinePlayer, SpeakingPracticeBox } from '../common/AudioButton';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

export interface PackSubProgressEntry {
  wordsDone?: boolean;
  phrasesDone?: boolean;
  dialoguesDone?: boolean;
  speakingDone?: boolean;
  reviewDone?: boolean;
  gameDone?: boolean;
}

interface VocabularyModuleProps {
  srsRecords: Record<string, SRSRecord>;
  soundEnabled: boolean;
  onRateWord: (word: VocabWord, isCorrect: boolean) => void;
  onDailyNewWordsDone: () => void;
  bookmarkedVocab?: string[];
  onToggleBookmarkVocab?: (id: string) => void;
  bookmarkedPhrases?: string[];
  onToggleBookmarkPhrase?: (id: string) => void;
  onNavigateToSearch?: () => void;
  onSpeakingPractice?: (itemId?: string) => void;
  packSubProgress?: Record<string, PackSubProgressEntry>;
  onUpdatePackSubProgress?: (theme: VocabTheme, patch: Partial<PackSubProgressEntry>) => void;
  onPackCompleted?: (theme: VocabTheme) => void;
  userGoal?: LearningGoal;
  blindListeningMode?: boolean;
  onToggleBlindMode?: () => void;
  customVocabWords?: VocabWord[];
  onOpenImportModal?: () => void;
}

type VocabMode = 'flashcard' | 'pack' | 'picQuiz' | 'listenQuiz' | 'spell' | 'match';
type PackSection = 'words' | 'phrases' | 'dialogues' | 'grammar' | 'speaking' | 'review' | 'game';

function getGoalDefaultTheme(goal?: LearningGoal): VocabTheme {
  switch (goal) {
    case '旅行':
      return '旅行与酒店';
    case '职场':
      return '工作与学习';
    case '日常交流':
      return '打招呼与告别';
    case '考试':
      return '功能词';
    case '兴趣':
      return '食物与点餐';
    default:
      return '自我介绍';
  }
}

export const VocabularyModule: React.FC<VocabularyModuleProps> = ({
  srsRecords,
  soundEnabled,
  onRateWord,
  onDailyNewWordsDone,
  bookmarkedVocab = [],
  onToggleBookmarkVocab,
  bookmarkedPhrases = [],
  onToggleBookmarkPhrase,
  onNavigateToSearch,
  onSpeakingPractice,
  packSubProgress = {},
  onUpdatePackSubProgress,
  onPackCompleted,
  userGoal,
  blindListeningMode,
  onToggleBlindMode,
  customVocabWords = [],
  onOpenImportModal,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<VocabTheme | '全部' | '已导入'>(() =>
    getGoalDefaultTheme(userGoal)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [coreOnly, setCoreOnly] = useState(false);
  const [localBlindMode, setLocalBlindMode] = useState(Boolean(blindListeningMode));
  const [blindRevealed, setBlindRevealed] = useState(false);
  const [mode, setMode] = useState<VocabMode>('flashcard');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [confetti, setConfetti] = useState(false);

  const isBlindMode = blindListeningMode ?? localBlindMode;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Theme Pack state
  const [packSection, setPackSection] = useState<PackSection>('words');
  const [activeDialogueLine, setActiveDialogueLine] = useState<{ dlgId: string; idx: number } | null>(null);
  const [packPickedEn, setPackPickedEn] = useState<string | null>(null);
  const [packMatchedIds, setPackMatchedIds] = useState<string[]>([]);
  const [packGameFeedback, setPackGameFeedback] = useState<{ ok: boolean; msg: string; key: number } | null>(null);
  const [packReviewIdx, setPackReviewIdx] = useState(0);
  const [packReviewPicked, setPackReviewPicked] = useState<string | null>(null);
  const [packReviewScore, setPackReviewScore] = useState(0);
  const [packReviewDone, setPackReviewDone] = useState(false);
  const [expandedPhraseDialogues, setExpandedPhraseDialogues] = useState<Record<string, boolean>>({});

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizFeedbackKey, setQuizFeedbackKey] = useState(0);
  const [quizShakeKey, setQuizShakeKey] = useState(0);

  // Spelling state
  const [spellInput, setSpellInput] = useState('');
  const [spellResult, setSpellResult] = useState<'correct' | 'wrong' | null>(null);
  const [spellShakeKey, setSpellShakeKey] = useState(0);
  const [spellFeedbackKey, setSpellFeedbackKey] = useState(0);

  // Match state (5 pairs)
  const [matchRound, setMatchRound] = useState(0);
  const [pickedEn, setPickedEn] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchFeedback, setMatchFeedback] = useState<{ ok: boolean; msg: string; key: number } | null>(null);
  const [matchShakeKey, setMatchShakeKey] = useState(0);

  const allVocabWords = useMemo(
    () => [...VOCAB_WORDS, ...customVocabWords],
    [customVocabWords]
  );

  const filteredWords = useMemo(() => {
    let list: VocabWord[];
    if (selectedTheme === '全部') {
      list = allVocabWords;
    } else if (selectedTheme === '已导入') {
      list = customVocabWords;
    } else {
      const pack = THEMATIC_PACKS.find(
        (p) => p.name === selectedTheme || p.theme === selectedTheme
      );
      if (pack) {
        list = allVocabWords.filter(
          (w) =>
            w.theme === selectedTheme ||
            w.themes?.includes(selectedTheme) ||
            pack.wordFilterThemes.includes(w.theme) ||
            w.themes?.some((t) => pack.wordFilterThemes.includes(t))
        );
      } else {
        list = allVocabWords.filter(
          (w) => w.theme === selectedTheme || w.themes?.includes(selectedTheme)
        );
      }
    }
    if (coreOnly) {
      const coreMatches = list.filter((w) => w.freqTier === 'Core');
      if (coreMatches.length > 0 || searchQuery.trim()) {
        list = coreMatches;
      } else {
        list = coreMatches;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.collocation.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allVocabWords, customVocabWords, selectedTheme, searchQuery, coreOnly]);

  const activePackTheme: VocabTheme =
    selectedTheme === '全部' || selectedTheme === '已导入' ? '自我介绍' : selectedTheme;
  const currentPackConfig = useMemo(
    () => THEMATIC_PACKS.find((p) => p.name === activePackTheme || p.theme === activePackTheme) || THEMATIC_PACKS[0],
    [activePackTheme]
  );
  const currentPackSub = packSubProgress[activePackTheme] || {};
  const packWords = useMemo(() => getThematicPackWords(activePackTheme), [activePackTheme]);
  const packPhrases = useMemo(() => getThematicPackPhrases(activePackTheme), [activePackTheme]);
  const packDialogues = useMemo(() => getThematicPackDialogues(activePackTheme), [activePackTheme]);

  const markPackStep = (patch: Partial<PackSubProgressEntry>) => {
    const merged: PackSubProgressEntry = { ...currentPackSub, ...patch };
    onUpdatePackSubProgress?.(activePackTheme, patch);
    if (merged.speakingDone && merged.reviewDone && merged.gameDone) {
      onPackCompleted?.(activePackTheme);
    }
  };

  const packGamePairs = useMemo(() => {
    const pairs = currentPackConfig.game.pairs;
    const enList = pairs.map((p, idx) => ({ id: `p_en_${idx}`, en: p.en, zh: p.zh, ipa: p.ipa }));
    const zhList = [...pairs]
      .map((p, idx) => ({ id: `p_en_${idx}`, en: p.en, zh: p.zh, ipa: p.ipa }))
      .sort((a, b) => a.zh.localeCompare(b.zh));
    return { enList, zhList };
  }, [currentPackConfig]);

  const packReviewQuestions = useMemo(() => {
    return currentPackConfig.reviewQuestions;
  }, [currentPackConfig]);

  const currentWord = filteredWords.length > 0 ? filteredWords[cardIndex % filteredWords.length] : null;
  const learnedTotal = Object.values(srsRecords).filter((rec) => rec.type === 'vocab').length;

  const quizItem = filteredWords.length > 0 ? filteredWords[quizIdx % filteredWords.length] : null;
  const quizOptions = useMemo(() => {
    if (!quizItem) return [];
    const seenWords = new Set<string>([quizItem.word.trim().toLowerCase()]);
    const seenMeanings = new Set<string>([quizItem.meaning.trim()]);
    const candidates = allVocabWords.filter((w) => w.id !== quizItem.id).sort(
      (a, b) =>
        ((a.word.charCodeAt(0) + quizIdx * 11) % 31) -
        ((b.word.charCodeAt(0) + quizIdx * 11) % 31)
    );
    const distractors: VocabWord[] = [];
    for (const cand of candidates) {
      const normW = cand.word.trim().toLowerCase();
      const normM = cand.meaning.trim();
      if (seenWords.has(normW) || seenMeanings.has(normM)) continue;
      seenWords.add(normW);
      seenMeanings.add(normM);
      distractors.push(cand);
      if (distractors.length >= 3) break;
    }
    return [quizItem, ...distractors].sort((a, b) => a.word.localeCompare(b.word));
  }, [quizItem, quizIdx]);

  const matchBatch = useMemo(() => {
    if (filteredWords.length === 0) return { enList: [], zhList: [] };
    const start = (matchRound * 5) % Math.max(1, filteredWords.length - 4);
    const slice = filteredWords.slice(start, start + 5);
    const zhList = [...slice].sort((a, b) => a.meaning.localeCompare(b.meaning));
    return { enList: slice, zhList };
  }, [filteredWords, matchRound]);

  const handleFlashRate = (known: boolean) => {
    if (!currentWord) return;
    onRateWord(currentWord, known);
    if (known) playCorrectSound(soundEnabled);
    else playClickSound(soundEnabled);

    const nextCount = sessionCount + 1;
    setSessionCount(nextCount);
    if (nextCount === 5) {
      onDailyNewWordsDone();
      playCelebrationSound(soundEnabled);
      setConfetti(true);
    }
    setFlipped(false);
    setBlindRevealed(false);
    setCardIndex((i) => (i + 1) % filteredWords.length);
  };

  const handleQuizOption = (opt: VocabWord) => {
    if (quizSelected || !quizItem) return;
    setQuizSelected(opt.id);
    setQuizFeedbackKey((k) => k + 1);
    const ok = opt.id === quizItem.id;
    onRateWord(quizItem, ok);
    if (ok) {
      playCorrectSound(soundEnabled);
    } else {
      playGentleWrongSound(soundEnabled);
      setQuizShakeKey((k) => k + 1);
    }
  };

  const handleSpellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spellInput.trim() || !quizItem) return;
    const ok = isAcceptedAnswer(spellInput, quizItem.word);
    setSpellResult(ok ? 'correct' : 'wrong');
    setSpellFeedbackKey((k) => k + 1);
    onRateWord(quizItem, ok);
    if (ok) {
      playCorrectSound(soundEnabled);
    } else {
      playGentleWrongSound(soundEnabled);
      setSpellShakeKey((k) => k + 1);
    }
  };

  const handleMatchZh = (zhWord: VocabWord) => {
    if (!pickedEn || matchedIds.includes(zhWord.id)) return;
    if (pickedEn === zhWord.id) {
      playCorrectSound(soundEnabled);
      const next = [...matchedIds, zhWord.id];
      setMatchedIds(next);
      setPickedEn(null);
      setMatchFeedback({ ok: true, msg: `消除了 ${zhWord.word} = ${zhWord.meaning}！`, key: Date.now() });
      onRateWord(zhWord, true);
      speakEnglish(zhWord.word, { rate: 'normal' });
      if (next.length === matchBatch.enList.length) {
        playCelebrationSound(soundEnabled);
        setConfetti(true);
      }
    } else {
      playGentleWrongSound(soundEnabled);
      setMatchShakeKey((k) => k + 1);
      setMatchFeedback({ ok: false, msg: '词义不太匹配哦，再换个中文卡片试试！', key: Date.now() });
      onRateWord(zhWord, false);
    }
  };

  const resetPackActivities = () => {
    setPackPickedEn(null);
    setPackMatchedIds([]);
    setPackGameFeedback(null);
    setPackReviewIdx(0);
    setPackReviewPicked(null);
    setPackReviewScore(0);
    setPackReviewDone(false);
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst
        visible={confetti}
        title="单词与主题挑战达成！"
        subtitle="多感官记忆结合例句朗读最有效！已为你计入间隔复习队列。"
        stars={3}
        xpEarned={30}
        onClose={() => {
          setConfetti(false);
          if (mode === 'match') {
            setMatchedIds([]);
            setMatchFeedback(null);
            setMatchRound((r) => r + 1);
          }
        }}
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            关卡 03 · 12 大场景主题通关包（CEFR A1–A2 真实语境）
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            高频单词 {allVocabWords.length} 词 · 12 大主题学习包
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              词库共 <span className="font-bold tabular-nums">{allVocabWords.length}</span> 词
              {customVocabWords.length > 0 && (
                <span className="text-blue-700 dark:text-blue-400 font-semibold">
                  （含已导入 {customVocabWords.length} 词）
                </span>
              )}{' '}
              · 已入库学习{' '}
              <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{learnedTotal}</span> 词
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
                <Upload className="w-3.5 h-3.5" /> 导入单词/短语
              </button>
            )}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-2xl">
          {[
            { id: 'pack' as const, label: '🌟 12大主题通关包' },
            { id: 'flashcard' as const, label: '翻卡记忆' },
            { id: 'picQuiz' as const, label: '看图选词' },
            { id: 'listenQuiz' as const, label: '听音选词' },
            { id: 'spell' as const, label: '拼写练习' },
            { id: 'match' as const, label: '中英消消乐' },
          ].map((t) => (
            <RippleButton
              key={t.id}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setMode(t.id);
                setQuizSelected(null);
                setSpellResult(null);
                setSpellInput('');
              }}
              className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* Theme Selector & Search Bar */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {mode === 'pack'
              ? '选择 12 大主题学习包（每个包包含词汇、短语、双对话、语法、口语、复习与游戏）：'
              : '选择词库主题（按类别浏览与训练）：'}
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCardIndex(0);
                }}
                placeholder="搜索英文或中文单词..."
                className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            {onNavigateToSearch && (
              <RippleButton
                type="button"
                onClick={onNavigateToSearch}
                className="min-h-[40px] px-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>高级检索</span>
              </RippleButton>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {mode !== 'pack' && (
            <>
              <RippleButton
                type="button"
                onClick={() => {
                  setSelectedTheme('全部');
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedTheme === '全部'
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                全部 {allVocabWords.length} 词
              </RippleButton>
              {customVocabWords.length > 0 && (
                <RippleButton
                  type="button"
                  onClick={() => {
                    setSelectedTheme('已导入');
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selectedTheme === '已导入'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  📥 我的导入 ({customVocabWords.length})
                </RippleButton>
              )}
            </>
          )}

          {/* If pack mode, show the 12 core packs; if other modes, show all VOCAB_THEMES */}
          {(mode === 'pack' ? THEMATIC_PACKS : VOCAB_THEMES).map((item) => {
            const themeName = item.theme;
            const emoji = item.emoji;
            const active = mode === 'pack' ? activePackTheme === themeName : selectedTheme === themeName;
            return (
              <RippleButton
                key={themeName}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedTheme(themeName);
                  setCardIndex(0);
                  setQuizIdx(0);
                  setFlipped(false);
                  setBlindRevealed(false);
                  resetPackActivities();
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{emoji}</span>
                <span>{themeName}</span>
              </RippleButton>
            );
          })}
        </div>

        {mode !== 'pack' && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200">分层学习要求：</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                Core 必会开口
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold">
                High 高频常用
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                Medium 先听懂识别即可
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setCoreOnly((v) => !v);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`min-h-[34px] px-3 py-1 rounded-xl border text-xs font-semibold cursor-pointer ${
                  coreOnly
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {coreOnly ? '✓ 仅看 Core 必会词' : '筛选 Core 必会词'}
              </button>

              {mode === 'flashcard' && (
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
        )}
      </div>

      {/* Empty Search Fallback for Word Modes */}
      {mode !== 'pack' && filteredWords.length === 0 && (
        <div className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
          <p className="text-3xl">🔍</p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            在「{selectedTheme}」下未找到匹配 “{searchQuery}” 的单词
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            可以清空搜索关键词，或切换到「全部 {allVocabWords.length} 词」继续检索。
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <RippleButton
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCardIndex(0);
              }}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              清空搜索词
            </RippleButton>
            <RippleButton
              type="button"
              onClick={() => {
                setSelectedTheme('全部');
                setSearchQuery('');
                setCardIndex(0);
              }}
              className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              查看全部词库
            </RippleButton>
          </div>
        </div>
      )}

      {/* Mode 1: Flashcard */}
      {mode === 'flashcard' && currentWord && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              当前主题：{currentWord.theme} · 第 {(cardIndex % filteredWords.length) + 1} / {filteredWords.length} 词
            </span>
            <span className="tabular-nums">今日进度：{sessionCount} 词</span>
          </div>

          <div className="perspective-1000 transition-transform duration-300 hover:scale-[1.015]">
            <div
              onClick={() => {
                playClickSound(soundEnabled);
                setFlipped((f) => !f);
              }}
              className="w-full min-h-[420px] relative transform-style-3d transition-transform duration-500 cursor-pointer"
              style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                <div className="w-full flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {currentWord.theme} · {currentWord.pos}
                    </span>
                    <span
                      title="词表音标与 CEFR 分级标为待核验，持续人工校对中"
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300"
                    >
                      CEFR {currentWord.cefr || 'A1'} · 待核验
                    </span>
                    {currentWord.freqTier && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
                        {currentWord.freqTier}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {onToggleBookmarkVocab && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClickSound(soundEnabled);
                          onToggleBookmarkVocab(currentWord.id);
                        }}
                        className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                          bookmarkedVocab.includes(currentWord.id)
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 text-amber-500'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                        }`}
                        title={bookmarkedVocab.includes(currentWord.id) ? '已收藏' : '收藏单词'}
                      >
                        <Star className={`w-4 h-4 ${bookmarkedVocab.includes(currentWord.id) ? 'fill-current' : ''}`} />
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
                      <RotateCw className="w-3.5 h-3.5" /> 翻看释义搭配
                    </span>
                  </div>
                </div>

                <div className="space-y-2 my-4">
                  <div className="text-5xl mb-2">{currentWord.emoji}</div>
                  {isBlindMode && !blindRevealed ? (
                    <div className="space-y-2.5 py-1">
                      <p className="text-sm font-bold text-violet-700 dark:text-violet-300">
                        🎧 盲听训练中：先点下方播放声音，闭眼回忆意思和拼写
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBlindRevealed(true);
                        }}
                        className="min-h-[36px] px-4 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> 揭晓英文与音标
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {currentWord.word}
                      </h3>
                      <p className="text-base font-ipa text-blue-700 dark:text-blue-400">
                        {currentWord.ipa}
                      </p>
                    </>
                  )}
                </div>

                <div onClick={(e) => e.stopPropagation()}>
                  <AudioControls text={currentWord.word} soundEnabled={soundEnabled} />
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-700 shadow-sm p-5 sm:p-6 flex flex-col justify-between text-left overflow-y-auto">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-2xl">{currentWord.emoji}</span>
                      <span className="text-xl font-bold text-slate-900 dark:text-white">{currentWord.word}</span>
                      <span className="text-xs font-ipa text-slate-500 dark:text-slate-400">{currentWord.ipa}</span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {currentWord.pos} · {currentWord.cefr || 'A1'}
                    </span>
                  </div>

                  <p className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">{currentWord.meaning}</p>

                  {/* 2 Authentic Examples */}
                  <div className="space-y-2">
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-3 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{currentWord.example}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">{currentWord.exampleZh}</p>
                        </div>
                        <AudioControls text={currentWord.example} soundEnabled={soundEnabled} compact />
                      </div>
                    </div>

                    {currentWord.example2 && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-3 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">{currentWord.example2}</p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300">{currentWord.example2Zh}</p>
                          </div>
                          <AudioControls text={currentWord.example2} soundEnabled={soundEnabled} compact />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                    <p><strong className="text-slate-800 dark:text-slate-100">常用搭配：</strong>{currentWord.collocation}</p>
                    {((currentWord.synonyms && currentWord.synonyms.length > 0) ||
                      (currentWord.antonyms && currentWord.antonyms.length > 0)) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {currentWord.synonyms && currentWord.synonyms.length > 0 && (
                          <p>
                            <strong className="text-blue-700 dark:text-blue-400">同义词：</strong>
                            {currentWord.synonyms.join(' / ')}
                          </p>
                        )}
                        {currentWord.antonyms && currentWord.antonyms.length > 0 && (
                          <p>
                            <strong className="text-violet-700 dark:text-violet-400">反义词：</strong>
                            {currentWord.antonyms.join(' / ')}
                          </p>
                        )}
                      </div>
                    )}
                    <p><strong className="text-orange-700 dark:text-orange-400">易混淆/避坑提醒：</strong>{currentWord.confusableTip}</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 text-center pt-2">再次点击卡片可翻回正面</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <RippleButton
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filteredWords.length) % filteredWords.length);
              }}
              className="min-h-[46px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> 上一词
            </RippleButton>

            <div className="flex items-center gap-2.5">
              <RippleButton
                type="button"
                onClick={() => handleFlashRate(false)}
                className="min-h-[46px] px-5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm font-semibold cursor-pointer"
              >
                还需巩固
              </RippleButton>
              <RippleButton
                type="button"
                onClick={() => handleFlashRate(true)}
                className="min-h-[46px] px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> 我记住了
              </RippleButton>
            </div>

            <RippleButton
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filteredWords.length);
              }}
              className="min-h-[46px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              下一词 <ChevronRight className="w-4 h-4" />
            </RippleButton>
          </div>
        </div>
      )}

      {/* Mode 2: 12 大主题成体系通关包 (20+ words, 12+ phrases, 2 dialogues, 1 grammar, 1 speaking, 1 review, 1 game) */}
      {mode === 'pack' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-white to-blue-50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-blue-950/30 border border-emerald-200/80 dark:border-emerald-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{currentPackConfig.emoji}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${currentPackConfig.badgeBg} ${currentPackConfig.badgeText}`}>
                    主题成体系通关包 · {activePackTheme}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  「{activePackTheme}」真实场景 7 维闭环学习包
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                  {currentPackConfig.summary} 涵盖 <strong className="text-emerald-700 dark:text-emerald-400">{packWords.length}</strong> 个核心词 ·{' '}
                  <strong className="text-orange-700 dark:text-orange-400">{packPhrases.length}</strong> 条地道短语 ·{' '}
                  <strong className="text-blue-700 dark:text-blue-400">{packDialogues.length}</strong> 段实战对话 · 1 核心句型 · 1 口语挑战 · 1 复习任务 · 1 消消乐
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="font-semibold">通关闭环进度：</span>
                {[
                  { label: '词汇', done: Boolean(currentPackSub.wordsDone) },
                  { label: '短语', done: Boolean(currentPackSub.phrasesDone) },
                  { label: '对话', done: Boolean(currentPackSub.dialoguesDone) },
                  { label: '口语实练*', done: Boolean(currentPackSub.speakingDone) },
                  { label: '主动复习*', done: Boolean(currentPackSub.reviewDone) },
                  { label: '配对游戏*', done: Boolean(currentPackSub.gameDone) },
                ].map((ck) => (
                  <span
                    key={ck.label}
                    className={`px-2 py-0.5 rounded-lg font-semibold ${
                      ck.done
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {ck.done ? '✓ ' : ''}
                    {ck.label}
                  </span>
                ))}
                <span className="text-[10px] text-slate-400">（完成带 * 三项即解锁主题包徽章）</span>
              </div>
            </div>

            {/* 7 Section Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: 'words' as const, label: `1. 核心词汇 (${packWords.length})`, icon: BookOpen },
                { id: 'phrases' as const, label: `2. 地道短语 (${packPhrases.length})`, icon: Layers },
                { id: 'dialogues' as const, label: `3. 完整对话 (${packDialogues.length})`, icon: MessageSquare },
                { id: 'grammar' as const, label: '4. 语法与句型', icon: Blocks },
                { id: 'speaking' as const, label: '5. 口语挑战', icon: Mic },
                { id: 'review' as const, label: '6. 复习任务', icon: RefreshCw },
                { id: 'game' as const, label: '7. 互动游戏', icon: Gamepad2 },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <RippleButton
                    key={s.id}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setPackSection(s.id);
                      if (s.id === 'phrases' && !currentPackSub.wordsDone) {
                        markPackStep({ wordsDone: true });
                      } else if (s.id === 'dialogues' && !currentPackSub.phrasesDone) {
                        markPackStep({ phrasesDone: true });
                      } else if (s.id === 'grammar' && !currentPackSub.dialoguesDone) {
                        markPackStep({ dialoguesDone: true });
                      }
                    }}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      packSection === s.id
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.label}</span>
                  </RippleButton>
                );
              })}
            </div>
          </div>

          {/* Activity 1: Words (>= 20) */}
          {packSection === 'words' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>本主题精选核心词汇共 {packWords.length} 词（均配音标、双例句、常见搭配与避坑提示）</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {packWords.map((w) => {
                  const isBookmarked = bookmarkedVocab.includes(w.id);
                  return (
                    <div
                      key={w.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span className="text-3xl shrink-0 mt-0.5">{w.emoji}</span>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-lg font-bold text-slate-900 dark:text-white">{w.word}</span>
                              <span className="text-xs font-ipa text-blue-700 dark:text-blue-400">{w.ipa}</span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                                {w.cefr || 'A1'}
                              </span>
                              {w.freqTier && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                                  {w.freqTier}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mt-0.5">
                              {w.pos} · {w.meaning}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {onToggleBookmarkVocab && (
                            <button
                              type="button"
                              onClick={() => {
                                playClickSound(soundEnabled);
                                onToggleBookmarkVocab(w.id);
                              }}
                              className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                                isBookmarked
                                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 text-amber-500'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                              }`}
                              title={isBookmarked ? '取消收藏' : '收藏单词'}
                            >
                              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                            </button>
                          )}
                          <AudioControls text={w.word} soundEnabled={soundEnabled} compact />
                        </div>
                      </div>

                      {/* 2 Authentic Example Sentences */}
                      <div className="space-y-1.5">
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{w.example}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{w.exampleZh}</p>
                          </div>
                          <AudioControls text={w.example} soundEnabled={soundEnabled} compact />
                        </div>

                        {w.example2 && (
                          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{w.example2}</p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{w.example2Zh}</p>
                            </div>
                            <AudioControls text={w.example2} soundEnabled={soundEnabled} compact />
                          </div>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <p><strong className="text-slate-800 dark:text-slate-200">常见搭配：</strong>{w.collocation}</p>
                        {((w.synonyms && w.synonyms.length > 0) || (w.antonyms && w.antonyms.length > 0)) && (
                          <p>
                            {w.synonyms && w.synonyms.length > 0 && <span className="text-blue-700 dark:text-blue-400">同义：{w.synonyms.join(' / ')} </span>}
                            {w.antonyms && w.antonyms.length > 0 && <span className="text-violet-700 dark:text-violet-400">· 反义：{w.antonyms.join(' / ')}</span>}
                          </p>
                        )}
                        <p className="text-orange-700 dark:text-orange-400">
                          <strong className="text-orange-800 dark:text-orange-300">易错避坑：</strong>{w.confusableTip}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Activity 2: Phrases (>= 12) */}
          {packSection === 'phrases' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>本主题精选地道口语短语共 {packPhrases.length} 条（配三种语体、语气回答、中式英语避坑与微对话）</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {packPhrases.map((p) => {
                  const isBookmarked = bookmarkedPhrases.includes(p.id);
                  const isDialogueOpen = Boolean(expandedPhraseDialogues[p.id]);

                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300">
                              {p.category}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                              {p.register || '通用'}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">{p.scene}</span>
                          </div>
                          <p className="text-base font-bold text-slate-900 dark:text-white mt-1">{p.en}</p>
                          <p className="text-xs font-ipa text-blue-700 dark:text-blue-400">{p.ipa}</p>
                          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mt-0.5">{p.zh}</p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {onToggleBookmarkPhrase && (
                            <button
                              type="button"
                              onClick={() => {
                                playClickSound(soundEnabled);
                                onToggleBookmarkPhrase(p.id);
                              }}
                              className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                                isBookmarked
                                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 text-amber-500'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                              }`}
                              title={isBookmarked ? '取消收藏' : '收藏短语'}
                            >
                              <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                            </button>
                          )}
                          <AudioControls text={getPlayableEnglishText(p.en, p.audioSample)} soundEnabled={soundEnabled} compact />
                        </div>
                      </div>

                      {/* Registers: Formal, Neutral, Casual */}
                      <div className="grid grid-cols-3 gap-1.5 text-[11px] bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div>
                          <span className="font-bold text-indigo-700 dark:text-indigo-400 block">正式版本：</span>
                          <span className="text-slate-700 dark:text-slate-300">{p.formalVersion}</span>
                        </div>
                        <div>
                          <span className="font-bold text-blue-700 dark:text-blue-400 block">中性通用：</span>
                          <span className="text-slate-700 dark:text-slate-300">{p.neutralVersion || p.en}</span>
                        </div>
                        <div>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 block">随意口语：</span>
                          <span className="text-slate-700 dark:text-slate-300">{p.casualVersion}</span>
                        </div>
                      </div>

                      {/* Tone response & Chinglish warning */}
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 bg-amber-50/50 dark:bg-amber-950/30 rounded-xl p-2.5 border border-amber-100 dark:border-amber-900/40">
                        {p.toneReply && (
                          <p>
                            <strong className="text-slate-800 dark:text-slate-200">自然回应范例：</strong>
                            <span className="font-medium text-blue-800 dark:text-blue-300">{p.toneReply}</span>
                          </p>
                        )}
                        {p.chinglishError && (
                          <p className="text-amber-800 dark:text-amber-300">
                            <strong>中式英语误区：</strong>
                            <span className="line-through opacity-80 mr-1.5">{p.chinglishError}</span>
                            {p.correctExpression && <span>👉 正确应为：<strong className="text-emerald-700 dark:text-emerald-400">{p.correctExpression}</strong></span>}
                          </p>
                        )}
                        {p.whenNotToUse && (
                          <p className="text-rose-700 dark:text-rose-400">
                            <strong>何时不要使用：</strong>{p.whenNotToUse}
                          </p>
                        )}
                      </div>

                      {/* Collapsible 3-round mini-dialogue */}
                      {p.dialogueRounds && p.dialogueRounds.length > 0 && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPhraseDialogues((prev) => ({
                                ...prev,
                                [p.id]: !prev[p.id],
                              }))
                            }
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
                          >
                            {isDialogueOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {isDialogueOpen ? '收起 3 轮实战微场景' : '展开 3 轮真实生活微对话'}
                          </button>

                          {isDialogueOpen && (
                            <div className="mt-2 space-y-2 bg-slate-50 dark:bg-slate-800/80 rounded-xl p-3 text-xs border border-slate-200/80 dark:border-slate-700">
                              {p.dialogueRounds.map((round, rIdx) => (
                                <div key={rIdx} className="space-y-0.5 pb-1.5 border-b border-slate-100 dark:border-slate-700 last:border-b-0 last:pb-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="space-y-0.5">
                                      <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {round.speaker} ({round.name}): {round.en}
                                      </span>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{round.zh}</p>
                                    </div>
                                    <AudioControls text={round.en} soundEnabled={soundEnabled} compact />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Activity 3: Dialogues (2 complete authentic dialogues) */}
          {packSection === 'dialogues' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {packDialogues.map((dlg, dIdx) => (
                <div
                  key={dlg.id}
                  className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-blue-700 dark:text-blue-400">对话 {dIdx + 1} · {dlg.theme}</p>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">{dlg.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{dlg.sceneZh}</p>
                    </div>
                    <LineByLinePlayer
                      lines={dlg.lines.map((l) => l.en)}
                      soundEnabled={soundEnabled}
                      onActiveLineChange={(idx) =>
                        setActiveDialogueLine(idx !== null ? { dlgId: dlg.id, idx } : null)
                      }
                      compact
                    />
                  </div>

                  <div className="space-y-2.5">
                    {dlg.lines.map((line, lIdx) => {
                      const active = activeDialogueLine?.dlgId === dlg.id && activeDialogueLine.idx === lIdx;
                      return (
                        <div
                          key={lIdx}
                          className={`rounded-2xl border p-3.5 transition-colors space-y-2 ${
                            active
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : line.speaker === 'B'
                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-slate-900 dark:text-white'
                              : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <span className="text-xl shrink-0">{line.avatar}</span>
                              <div>
                                <p className={`text-[11px] font-semibold ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                                  {line.name}
                                </p>
                                <p className="text-sm font-bold">{line.en}</p>
                                <p className={`text-[11px] font-ipa mt-0.5 ${active ? 'text-blue-100' : 'text-blue-700 dark:text-blue-400'}`}>
                                  {line.ipa}
                                </p>
                                <p className={`text-xs mt-0.5 ${active ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'}`}>
                                  {line.zh}
                                </p>
                              </div>
                            </div>
                          </div>
                          {!active && <AudioControls text={line.en} soundEnabled={soundEnabled} compact />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Activity 4: Grammar Point */}
          {packSection === 'grammar' && (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300">
                  核心句型与语法法则
                </span>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white pt-2">
                  {currentPackConfig.grammarPoint.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {currentPackConfig.grammarPoint.rule}
                </p>
              </div>

              {/* Formula banner */}
              <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-950/40 dark:to-indigo-950/40 border border-violet-200/80 dark:border-violet-800/70 p-4">
                <p className="text-xs font-bold text-violet-700 dark:text-violet-400 mb-1">【黄金句型公式】</p>
                <div className="text-base sm:text-lg font-mono font-bold text-slate-900 dark:text-white">
                  {currentPackConfig.grammarPoint.formula}
                </div>
              </div>

              {/* Key Example with Audio */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">经典应用例句：</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {currentPackConfig.grammarPoint.exampleEn}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {currentPackConfig.grammarPoint.exampleZh}
                    </p>
                  </div>
                  <AudioControls text={currentPackConfig.grammarPoint.exampleEn} soundEnabled={soundEnabled} />
                </div>
              </div>

              {/* Pitfall Alert */}
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-300">初学易错避坑：</p>
                  <p className="text-xs text-rose-700 dark:text-rose-200">
                    {currentPackConfig.grammarPoint.pitfall}
                  </p>
                </div>
              </div>

              <div className="text-center pt-2">
                <RippleButton
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setPackSection('speaking');
                  }}
                  className="min-h-[44px] px-6 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Mic className="w-4 h-4" /> 下一步：去练口语挑战
                </RippleButton>
              </div>
            </div>
          )}

          {/* Activity 5: Speaking Task */}
          {packSection === 'speaking' && (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                  真实场景口语跟读与打分
                </span>
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white pt-2">
                  {currentPackConfig.speakingTask.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  情景：{currentPackConfig.speakingTask.scenario}
                </p>
              </div>

              {/* Target Expression */}
              <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400">请尝试开口朗读：</p>
                  <AudioControls text={currentPackConfig.speakingTask.targetEn} soundEnabled={soundEnabled} />
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {currentPackConfig.speakingTask.targetEn}
                  </p>
                  <p className="text-sm font-ipa text-blue-700 dark:text-blue-400 mt-1">
                    {currentPackConfig.speakingTask.targetIpa}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    中文含义：{currentPackConfig.speakingTask.targetZh}
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-blue-100 dark:border-blue-900/40 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>发音贴士：{currentPackConfig.speakingTask.hints}</span>
                </div>
              </div>

              {/* Integrated Speaking Practice Box */}
              <SpeakingPracticeBox
                targetText={getPlayableEnglishText(currentPackConfig.speakingTask.targetEn)}
                targetIpa={currentPackConfig.speakingTask.targetIpa}
                targetZh={currentPackConfig.speakingTask.targetZh}
                soundEnabled={soundEnabled}
                onPracticeDone={() => {
                  onSpeakingPractice?.(`pack:${activePackTheme}`);
                  markPackStep({ speakingDone: true });
                  playCorrectSound(soundEnabled);
                }}
              />
            </div>
          )}

          {/* Activity 6: Review Task (Active Recall) */}
          {packSection === 'review' && (
            <div className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
              {packReviewDone ? (
                <div className="text-center space-y-4 py-4">
                  <div className="text-5xl">🎉</div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                    「{activePackTheme}」主题复习任务完成！
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    本次答对 <span className="font-bold text-emerald-600">{packReviewScore}</span> / {packReviewQuestions.length} 题，已为你加固记忆！
                    {!(currentPackSub.speakingDone && currentPackSub.gameDone) &&
                      ' 完成本包「5. 口语挑战」与「7. 互动游戏」后即可正式通关本主题包！'}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <RippleButton
                      type="button"
                      onClick={resetPackActivities}
                      className="min-h-[44px] px-6 rounded-2xl bg-emerald-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" /> 再练一轮本主题复习
                    </RippleButton>
                    {!currentPackSub.speakingDone && (
                      <RippleButton
                        type="button"
                        onClick={() => setPackSection('speaking')}
                        className="min-h-[44px] px-5 rounded-2xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                      >
                        去完成口语挑战
                      </RippleButton>
                    )}
                    {!currentPackSub.gameDone && (
                      <RippleButton
                        type="button"
                        onClick={() => setPackSection('game')}
                        className="min-h-[44px] px-5 rounded-2xl bg-orange-600 text-white text-sm font-semibold cursor-pointer"
                      >
                        去玩配对游戏
                      </RippleButton>
                    )}
                  </div>
                </div>
              ) : (
                (() => {
                  const q = packReviewQuestions[packReviewIdx];
                  if (!q) return null;
                  return (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>「{activePackTheme}」主动回忆复习任务</span>
                        <span className="tabular-nums">第 {packReviewIdx + 1} / {packReviewQuestions.length} 题</span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-base font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                        {q.audioText && (
                          <AudioControls text={q.audioText} soundEnabled={soundEnabled} compact />
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {q.options.map((optText) => {
                          const chosen = packReviewPicked === optText;
                          const isAns = optText === q.answer;
                          return (
                            <RippleButton
                              key={optText}
                              type="button"
                              onClick={() => {
                                if (packReviewPicked) return;
                                setPackReviewPicked(optText);
                                if (isAns) {
                                  playCorrectSound(soundEnabled);
                                  setPackReviewScore((s) => s + 1);
                                } else {
                                  playGentleWrongSound(soundEnabled);
                                }
                              }}
                              className={`w-full min-h-[52px] p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                                packReviewPicked
                                  ? isAns
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100 font-bold'
                                    : chosen
                                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-white'
                              }`}
                            >
                              <p className="text-sm font-semibold">{optText}</p>
                            </RippleButton>
                          );
                        })}
                      </div>

                      {packReviewPicked && (
                        <div className="space-y-3">
                          <AnswerFeedbackBanner
                            triggerKey={packReviewIdx + 100}
                            isCorrect={packReviewPicked === q.answer}
                            points={10}
                            message={
                              packReviewPicked === q.answer
                                ? `答对了！${q.explanation}`
                                : `正确表达为：${q.answer}（${q.explanation}）`
                            }
                          />
                          <div className="flex justify-end">
                            <RippleButton
                              type="button"
                              onClick={() => {
                                if (packReviewIdx + 1 >= packReviewQuestions.length) {
                                  setPackReviewDone(true);
                                  playCelebrationSound(soundEnabled);
                                  setConfetti(true);
                                  markPackStep({ reviewDone: true });
                                } else {
                                  setPackReviewIdx((i) => i + 1);
                                  setPackReviewPicked(null);
                                }
                              }}
                              className="min-h-[44px] px-6 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              {packReviewIdx + 1 >= packReviewQuestions.length ? '完成本主题复习打卡' : '下一题'}
                            </RippleButton>
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()
              )}
            </div>
          )}

          {/* Activity 7: Interactive Game (Lightning Match) */}
          {packSection === 'game' && (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                    {currentPackConfig.game.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentPackConfig.game.desc}
                  </p>
                </div>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {packMatchedIds.length} / {packGamePairs.enList.length}
                </span>
              </div>

              {packGameFeedback && (
                <AnswerFeedbackBanner
                  triggerKey={packGameFeedback.key}
                  isCorrect={packGameFeedback.ok}
                  points={5}
                  message={packGameFeedback.msg}
                />
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-2.5">
                  {packGamePairs.enList.map((w) => {
                    const done = packMatchedIds.includes(w.id);
                    const active = packPickedEn === w.id;
                    return (
                      <RippleButton
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          playClickSound(soundEnabled);
                          setPackPickedEn(w.id);
                          speakEnglish(w.en, { rate: 'normal' });
                        }}
                        className={`w-full min-h-[52px] px-3 rounded-2xl border font-bold text-sm cursor-pointer ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 opacity-50'
                            : active
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                        }`}
                      >
                        {w.en}
                      </RippleButton>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  {packGamePairs.zhList.map((w) => {
                    const done = packMatchedIds.includes(w.id);
                    return (
                      <RippleButton
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (!packPickedEn || done) return;
                          if (packPickedEn === w.id) {
                            playCorrectSound(soundEnabled);
                            const next = [...packMatchedIds, w.id];
                            setPackMatchedIds(next);
                            setPackPickedEn(null);
                            setPackGameFeedback({ ok: true, msg: `太棒了！${w.en} = ${w.zh}`, key: Date.now() });
                            if (next.length === packGamePairs.enList.length) {
                              playCelebrationSound(soundEnabled);
                              setConfetti(true);
                              markPackStep({ gameDone: true });
                            }
                          } else {
                            playGentleWrongSound(soundEnabled);
                            setPackGameFeedback({ ok: false, msg: '再试一个中文释义卡片哦！', key: Date.now() });
                          }
                        }}
                        className={`w-full min-h-[52px] px-3 rounded-2xl border font-semibold text-sm cursor-pointer ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 opacity-50'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-orange-300 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {w.zh}
                      </RippleButton>
                    );
                  })}
                </div>
              </div>

              {packMatchedIds.length === packGamePairs.enList.length && (
                <div className="text-center pt-2">
                  <RippleButton
                    type="button"
                    onClick={() => {
                      setPackMatchedIds([]);
                      setPackGameFeedback(null);
                    }}
                    className="min-h-[42px] px-5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    再玩一遍本主题配对
                  </RippleButton>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mode 3 & 4: Picture Quiz or Listen Quiz */}
      {(mode === 'picQuiz' || mode === 'listenQuiz') && quizItem && (
        <ShakeContainer shakeKey={quizShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6">
          {mode === 'picQuiz' ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">看图与释义选英文单词</p>
              <div className="text-6xl py-2">{quizItem.emoji}</div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{quizItem.meaning}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">听英语朗读，选出正确词义</p>
              <div className="py-2">
                <AudioControls text={quizItem.word} soundEnabled={soundEnabled} />
              </div>
              {quizSelected && (
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {quizItem.word} <span className="font-ipa text-sm text-blue-700 dark:text-blue-400">{quizItem.ipa}</span>
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const isChosen = quizSelected === opt.id;
              const isAnswer = opt.id === quizItem.id;
              return (
                <RippleButton
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuizOption(opt)}
                  className={`min-h-[60px] px-4 py-3 rounded-2xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${
                    quizSelected
                      ? isAnswer
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                        : isChosen
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-900 dark:text-white'
                  }`}
                >
                  {mode === 'picQuiz' ? (
                    <div>
                      <p className="text-base font-bold">{opt.word}</p>
                      <p className="text-xs font-ipa opacity-75">{opt.ipa}</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-base font-bold">{opt.emoji} {opt.meaning}</p>
                      {quizSelected && <p className="text-xs opacity-75">{opt.word}</p>}
                    </div>
                  )}
                </RippleButton>
              );
            })}
          </div>

          {quizSelected && (
            <div className="space-y-3 pt-1 text-left">
              <AnswerFeedbackBanner
                triggerKey={quizFeedbackKey}
                isCorrect={quizSelected === quizItem.id}
                points={10}
                message={
                  quizSelected === quizItem.id
                    ? `答对啦！${quizItem.word} (${quizItem.meaning})`
                    : `正确答案是 ${quizItem.word}（${quizItem.meaning}）· ${quizItem.confusableTip}`
                }
              />
              <div className="text-center">
                <RippleButton
                  type="button"
                  onClick={() => {
                    setQuizSelected(null);
                    setQuizIdx((i) => i + 1);
                  }}
                  className="min-h-[46px] px-7 py-2 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold cursor-pointer"
                >
                  下一题
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}

      {/* Mode 5: Spelling */}
      {mode === 'spell' && quizItem && (
        <ShakeContainer shakeKey={spellShakeKey} className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center space-y-5">
          <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">拼写练习</p>
          <div className="text-5xl">{quizItem.emoji}</div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{quizItem.meaning}</p>
            <p className="text-xs font-ipa text-slate-500 dark:text-slate-400 mt-1">
              {quizItem.ipa} · 提示：{quizItem.word[0]}___ ({quizItem.word.length} 个字母)
            </p>
          </div>
          <AudioControls text={quizItem.word} soundEnabled={soundEnabled} compact />

          <form onSubmit={handleSpellSubmit} className="space-y-3">
            <input
              type="text"
              value={spellInput}
              onChange={(e) => setSpellInput(e.target.value)}
              placeholder="输入英文拼写..."
              autoComplete="off"
              className="w-full min-h-[50px] px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:outline-none text-center text-xl font-bold tracking-wide text-slate-900 dark:text-white"
            />
            <RippleButton
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer"
            >
              检查拼写
            </RippleButton>
          </form>

          {spellResult && (
            <div className="space-y-3 text-left">
              <AnswerFeedbackBanner
                triggerKey={spellFeedbackKey}
                isCorrect={spellResult === 'correct'}
                points={15}
                message={
                  spellResult === 'correct'
                    ? `拼写完全正确！${quizItem.word}`
                    : `正确拼写是：${quizItem.word}（再读一遍记住字母顺序吧）`
                }
              />
              <div className="text-center">
                <RippleButton
                  type="button"
                  onClick={() => {
                    setSpellResult(null);
                    setSpellInput('');
                    setQuizIdx((i) => i + 1);
                  }}
                  className="min-h-[44px] px-6 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  下一个单词
                </RippleButton>
              </div>
            </div>
          )}
        </ShakeContainer>
      )}

      {/* Mode 6: Match Pairs / 消消乐 */}
      {mode === 'match' && filteredWords.length > 0 && (
        <ShakeContainer shakeKey={matchShakeKey} className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">中英单词消消乐</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">先点左侧英文单词，再点右侧中文释义消除配对</p>
            </div>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {matchedIds.length} / {matchBatch.enList.length}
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

          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-2.5">
              {matchBatch.enList.map((w) => {
                const done = matchedIds.includes(w.id);
                const active = pickedEn === w.id;
                return (
                  <RippleButton
                    key={w.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setPickedEn(w.id);
                      speakEnglish(w.word, { rate: 'normal' });
                    }}
                    className={`w-full min-h-[54px] px-3 rounded-2xl border font-bold text-sm sm:text-base transition-all hover:scale-[1.02] cursor-pointer ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 opacity-50'
                        : active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 text-slate-900 dark:text-white'
                    }`}
                  >
                    {w.word}
                  </RippleButton>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {matchBatch.zhList.map((w) => {
                const done = matchedIds.includes(w.id);
                return (
                  <RippleButton
                    key={w.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchZh(w)}
                    className={`w-full min-h-[54px] px-3 rounded-2xl border font-semibold text-sm transition-all hover:scale-[1.02] cursor-pointer ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 opacity-50'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-orange-300 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {w.emoji} {w.meaning}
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
