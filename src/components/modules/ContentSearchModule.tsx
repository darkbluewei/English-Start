import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  Heart,
  Layers,
  MessageCircle,
  RotateCw,
  Search,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { PhraseItem, SRSRecord, VocabTheme, VocabWord } from '../../types';
import { VOCAB_WORDS } from '../../data/vocabData';
import { PHRASES_DATA } from '../../data/phrasesData';
import { THEMATIC_PACKS } from '../../data/thematicPacksData';
import {
  LIFE_ABBREVIATIONS_DATA,
  NATURAL_SPEECH_ITEMS,
} from '../../data/naturalSpeechData';
import { AudioControls } from '../common/AudioButton';
import { RippleButton } from '../common/FeedbackEffects';
import { playClickSound } from '../../utils/soundEffects';
import { stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText } from '../../utils/answerMatching';

interface ContentSearchModuleProps {
  bookmarkedVocab: string[];
  bookmarkedPhrases: string[];
  bookmarkedNaturalSpeech?: string[];
  srsRecords: Record<string, SRSRecord>;
  customVocabWords?: VocabWord[];
  customPhrases?: PhraseItem[];
  soundEnabled: boolean;
  onToggleBookmarkVocab: (id: string) => void;
  onToggleBookmarkPhrase: (id: string) => void;
  onToggleBookmarkNaturalSpeech?: (id: string) => void;
  onSelectThemePack?: (theme: VocabTheme) => void;
  onOpenNaturalSpeech?: (id?: string) => void;
  onOpenImportModal?: () => void;
}

type ContentFilterType = 'all' | 'vocab' | 'phrase' | 'natural_speech' | 'abbreviation';
type DifficultyFilter = 'all' | 'A1' | 'A2' | 'Core';
type FavoriteFilter = 'all' | 'bookmarked' | 'unlearned';

export const ContentSearchModule: React.FC<ContentSearchModuleProps> = ({
  bookmarkedVocab,
  bookmarkedPhrases,
  bookmarkedNaturalSpeech = [],
  srsRecords,
  customVocabWords = [],
  customPhrases = [],
  soundEnabled,
  onToggleBookmarkVocab,
  onToggleBookmarkPhrase,
  onToggleBookmarkNaturalSpeech,
  onSelectThemePack,
  onOpenNaturalSpeech,
  onOpenImportModal,
}) => {
  const [query, setQuery] = useState('');
  const [contentType, setContentType] = useState<ContentFilterType>('all');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [favFilter, setFavFilter] = useState<FavoriteFilter>('all');
  const [expandedPhraseId, setExpandedPhraseId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const quickKeywords = ['你好', '点餐', '多少钱', '问路', "I'm", 'gonna', 'FAQ', 'pick it up'];

  const allVocab = useMemo(() => [...VOCAB_WORDS, ...customVocabWords], [customVocabWords]);
  const allPhrases = useMemo(() => [...PHRASES_DATA, ...customPhrases], [customPhrases]);

  // Search logic
  const filteredVocab = useMemo(() => {
    if (contentType !== 'all' && contentType !== 'vocab') return [];
    let list = allVocab;

    // Theme filter
    if (selectedTheme !== 'all') {
      const pack = THEMATIC_PACKS.find(
        (p) => p.name === selectedTheme || p.theme === selectedTheme
      );
      if (pack) {
        list = list.filter(
          (w) =>
            w.theme === pack.theme ||
            w.themes?.includes(pack.theme) ||
            pack.wordFilterThemes.includes(w.theme) ||
            w.themes?.some((t) => pack.wordFilterThemes.includes(t))
        );
      } else {
        list = list.filter(
          (w) => w.theme === selectedTheme || w.themes?.includes(selectedTheme as VocabTheme)
        );
      }
    }

    // Difficulty filter
    if (difficulty === 'A1') {
      list = list.filter((w) => w.cefr === 'A1');
    } else if (difficulty === 'A2') {
      list = list.filter((w) => w.cefr === 'A2');
    } else if (difficulty === 'Core') {
      list = list.filter((w) => w.freqTier === 'Core');
    }

    // Bookmark filter
    if (favFilter === 'bookmarked') {
      list = list.filter((w) => bookmarkedVocab.includes(w.id));
    } else if (favFilter === 'unlearned') {
      list = list.filter((w) => !srsRecords[w.id]);
    }

    // Text query
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.ipa.toLowerCase().includes(q) ||
          w.collocation.toLowerCase().includes(q) ||
          w.example.toLowerCase().includes(q) ||
          w.exampleZh.includes(q)
      );
    }

    return list;
  }, [allVocab, query, contentType, selectedTheme, difficulty, favFilter, bookmarkedVocab, srsRecords]);

  const filteredPhrases = useMemo(() => {
    if (contentType !== 'all' && contentType !== 'phrase') return [];
    let list = allPhrases;

    // Theme filter
    if (selectedTheme !== 'all') {
      const pack = THEMATIC_PACKS.find((p) => p.name === selectedTheme);
      if (pack) {
        list = list.filter((p) =>
          pack.phraseFilterThemes.some(
            (t) => (p.theme && p.theme.includes(t)) || (p.category && p.category.includes(t))
          )
        );
      } else {
        list = list.filter((p) => p.theme === selectedTheme || p.category === selectedTheme);
      }
    }

    // Bookmark filter
    if (favFilter === 'bookmarked') {
      list = list.filter((p) => bookmarkedPhrases.includes(p.id));
    } else if (favFilter === 'unlearned') {
      list = list.filter((p) => !srsRecords[p.id]);
    }

    // Text query
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.en.toLowerCase().includes(q) ||
          p.zh.toLowerCase().includes(q) ||
          p.ipa.toLowerCase().includes(q) ||
          p.scene.toLowerCase().includes(q) ||
          (p.chinglishError && p.chinglishError.toLowerCase().includes(q))
      );
    }

    return list;
  }, [allPhrases, query, contentType, selectedTheme, favFilter, bookmarkedPhrases, srsRecords]);

  const filteredNaturalSpeech = useMemo(() => {
    if (contentType !== 'all' && contentType !== 'natural_speech') return [];
    if (selectedTheme !== 'all' || difficulty !== 'all') return [];
    let list = NATURAL_SPEECH_ITEMS;

    if (favFilter === 'bookmarked') {
      list = list.filter((n) => bookmarkedNaturalSpeech.includes(n.id));
    } else if (favFilter === 'unlearned') {
      list = list.filter((n) => !srsRecords[n.id]);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (n) =>
          n.titleZh.toLowerCase().includes(q) ||
          n.standardWrittenSentence.toLowerCase().includes(q) ||
          n.zhMeaning.toLowerCase().includes(q) ||
          n.targetPhenomenon.toLowerCase().includes(q) ||
          n.phenomenonTag.toLowerCase().includes(q) ||
          n.beginnerExplanation.toLowerCase().includes(q)
      );
    }
    return list;
  }, [query, contentType, selectedTheme, difficulty, favFilter, bookmarkedNaturalSpeech, srsRecords]);

  const filteredAbbreviations = useMemo(() => {
    if (contentType !== 'all' && contentType !== 'abbreviation') return [];
    if (selectedTheme !== 'all' || difficulty !== 'all' || favFilter !== 'all') return [];
    let list = LIFE_ABBREVIATIONS_DATA;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.abbr.toLowerCase().includes(q) ||
          a.fullForm.toLowerCase().includes(q) ||
          a.zhMeaning.toLowerCase().includes(q) ||
          a.exampleEn.toLowerCase().includes(q)
      );
    }
    return list;
  }, [query, contentType, selectedTheme, difficulty, favFilter]);

  const totalResults =
    filteredVocab.length +
    filteredPhrases.length +
    filteredNaturalSpeech.length +
    filteredAbbreviations.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <Search className="w-4 h-4" /> 真实场景语料总库
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            内容与实用口语多维检索
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            涵盖 {allVocab.length} 个 CEFR A1-A2 高频与自定义词汇、{allPhrases.length} 条场景口语短语，支持中文、英文、主题、难度与收藏状态即搜即听。
          </p>
        </div>
        {onOpenImportModal && (
          <RippleButton
            type="button"
            onClick={onOpenImportModal}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>📥 导入词条（单词/短语）</span>
          </RippleButton>
        )}
      </div>

      {/* Main Search & Filter Control Bar */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
        {/* Input field */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入中文关键词、英文单词或短语（例如：你好、水、多少钱、coffee、thank you）"
            className="w-full min-h-[50px] pl-12 pr-10 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick keywords pill bar */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 mr-1">快捷词条：</span>
          {quickKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setQuery(kw);
              }}
              className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 text-[11px] font-medium transition-colors cursor-pointer"
            >
              {kw}
            </button>
          ))}
        </div>

        {/* Multi-dimension filter rows */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {/* Row 1: Content Type & Bookmark status */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                内容类型：
              </span>
              {[
                {
                  id: 'all' as const,
                  label: `全部 (${
                    VOCAB_WORDS.length +
                    PHRASES_DATA.length +
                    NATURAL_SPEECH_ITEMS.length +
                    LIFE_ABBREVIATIONS_DATA.length
                  })`,
                },
                { id: 'vocab' as const, label: `单词 (${VOCAB_WORDS.length})` },
                { id: 'phrase' as const, label: `短语 (${PHRASES_DATA.length})` },
                { id: 'natural_speech' as const, label: `听力解码 (${NATURAL_SPEECH_ITEMS.length})` },
                { id: 'abbreviation' as const, label: `字母缩写 (${LIFE_ABBREVIATIONS_DATA.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setContentType(t.id);
                  }}
                  className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    contentType === t.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                状态筛选：
              </span>
              {[
                { id: 'all' as const, label: '全部' },
                {
                  id: 'bookmarked' as const,
                  label: `⭐ 我的收藏 (${
                    bookmarkedVocab.length +
                    bookmarkedPhrases.length +
                    bookmarkedNaturalSpeech.length
                  })`,
                },
                { id: 'unlearned' as const, label: '待掌握' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setFavFilter(f.id);
                  }}
                  className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    favFilter === f.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Theme Pack selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              主题场景：
            </span>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setSelectedTheme('all');
              }}
              className={`min-h-[32px] px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                selectedTheme === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              全部主题
            </button>
            {THEMATIC_PACKS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSelectedTheme(p.name);
                }}
                className={`min-h-[32px] px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors inline-flex items-center gap-1 ${
                  selectedTheme === p.name
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <span>{p.emoji}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          {/* Row 3: Difficulty filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              难度与频级：
            </span>
            {[
              { id: 'all' as const, label: '全部级别' },
              { id: 'Core' as const, label: '🌟 核心最高频' },
              { id: 'A1' as const, label: 'A1 零基础入门' },
              { id: 'A2' as const, label: 'A2 初级进阶' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setDifficulty(d.id);
                }}
                className={`min-h-[30px] px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                  difficulty === d.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results header indicator */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 px-1">
        <span>
          共检索到 <strong className="text-blue-700 dark:text-blue-400 font-bold">{totalResults}</strong> 条条目
          （{filteredVocab.length} 个单词 · {filteredPhrases.length} 条口语短语 · {filteredNaturalSpeech.length} 条听力解码 · {filteredAbbreviations.length} 条字母缩写）
        </span>
        {(query || selectedTheme !== 'all' || difficulty !== 'all' || favFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedTheme('all');
              setDifficulty('all');
              setFavFilter('all');
            }}
            className="text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            重置所有筛选
          </button>
        )}
      </div>

      {/* Empty State */}
      {totalResults === 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-12 text-center space-y-3">
          <div className="text-5xl">🔍</div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">未找到匹配的词汇或短语</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            试着用更简短的中文关键词（如“水”、“问路”、“你好”）或者英文拼写进行检索，或者点击下方重置筛选条件。
          </p>
          <RippleButton
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedTheme('all');
              setDifficulty('all');
              setFavFilter('all');
            }}
            className="min-h-[40px] px-5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            清空搜索条件
          </RippleButton>
        </div>
      )}

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Render Words */}
        {filteredVocab.map((w) => {
          const isBookmarked = bookmarkedVocab.includes(w.id);
          return (
            <div
              key={w.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5 shadow-xs hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              {/* Header line: word, ipa, badges, bookmark */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-3xl shrink-0">{w.emoji}</span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl font-bold text-slate-900 dark:text-white">{w.word}</span>
                      <span className="text-xs font-ipa text-blue-700 dark:text-blue-400">{w.ipa}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800">
                        {w.pos}
                      </span>
                      <span
                        title="词表音标与 CEFR 分级标为待核验，持续人工校对中"
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800"
                      >
                        {w.cefr || 'A1'} · 待核验
                      </span>
                      {w.freqTier && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800">
                          {w.freqTier}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                      {w.meaning}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onToggleBookmarkVocab(w.id);
                    }}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 text-amber-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                    }`}
                    title={isBookmarked ? '取消收藏' : '加入单词收藏'}
                  >
                    <Star className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-500' : ''}`} />
                  </button>
                  <AudioControls text={w.word} soundEnabled={soundEnabled} compact />
                </div>
              </div>

              {/* Examples block (2-3 authentic examples) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  📖 真实例句示范：
                </p>
                <div className="rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        1. {w.example}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{w.exampleZh}</p>
                    </div>
                    <AudioControls text={w.example} soundEnabled={soundEnabled} compact />
                  </div>

                  {w.example2 && (
                    <div className="pt-1.5 border-t border-slate-200/50 dark:border-slate-700 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          2. {w.example2}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{w.example2Zh}</p>
                      </div>
                      <AudioControls text={w.example2} soundEnabled={soundEnabled} compact />
                    </div>
                  )}
                </div>
              </div>

              {/* Collocations & Tips */}
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <strong className="text-slate-700 dark:text-slate-200">常见搭配：</strong>
                  <span className="font-semibold text-blue-700 dark:text-blue-400 ml-1">
                    {w.collocation}
                  </span>
                </p>
                {(w.synonyms?.length || w.antonyms?.length) && (
                  <p>
                    {w.synonyms?.length ? `近义：${w.synonyms.join(', ')} ` : ''}
                    {w.antonyms?.length ? `· 反义：${w.antonyms.join(', ')}` : ''}
                  </p>
                )}
                {w.confusableTip && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/40 p-2 rounded-xl border border-amber-200/60 dark:border-amber-900">
                    <strong>易混淆/避坑点：</strong>
                    {w.confusableTip}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {/* Render Phrases */}
        {filteredPhrases.map((p) => {
          const isBookmarked = bookmarkedPhrases.includes(p.id);
          const isExpanded = expandedPhraseId === p.id;
          return (
            <div
              key={p.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5 shadow-xs hover:border-orange-300 dark:hover:border-orange-700 transition-colors"
            >
              {/* Header line: Phrase, Register, Category, bookmark */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800">
                      短语 · {p.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-800">
                      {p.register}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      场景：{p.scene}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">{p.en}</h4>
                  <p className="text-xs font-ipa text-blue-700 dark:text-blue-400 mt-0.5">{p.ipa}</p>
                  <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mt-1">
                    {p.zh}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onToggleBookmarkPhrase(p.id);
                    }}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 text-amber-600'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                    }`}
                    title={isBookmarked ? '取消收藏' : '加入短语收藏'}
                  >
                    <Star className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-500' : ''}`} />
                  </button>
                  <AudioControls text={getPlayableEnglishText(p.en, p.audioSample)} soundEnabled={soundEnabled} compact />
                </div>
              </div>

              {/* 3 Registers: Formal, Neutral, Casual */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-200/60 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-500">正式版 (Formal)</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    {p.formalVersion || p.en}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-200/60 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-500">中性通用版 (Neutral)</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    {p.neutralVersion || p.en}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2 border border-slate-200/60 dark:border-slate-700">
                  <p className="text-[10px] font-bold text-slate-500">随意口语版 (Casual)</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    {p.casualVersion || p.en}
                  </p>
                </div>
              </div>

              {/* Tone Reply & Chinglish Warning */}
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                {p.toneReply && (
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">常见回应：</strong>
                    <span className="text-blue-700 dark:text-blue-400 font-semibold">{p.toneReply}</span>
                  </p>
                )}
                {p.chinglishError && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/40 p-2 rounded-xl border border-amber-200/60 dark:border-amber-900">
                    <strong>中式英语避坑：</strong>
                    {p.chinglishError}
                  </p>
                )}
                {p.whenNotToUse && (
                  <p className="text-[11px] text-rose-800 dark:text-rose-300 bg-rose-50/60 dark:bg-rose-950/40 p-2 rounded-xl border border-rose-200/60 dark:border-rose-900 flex items-start gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                    <span>
                      <strong>什么时候不要使用：</strong>
                      {p.whenNotToUse}
                    </span>
                  </p>
                )}
              </div>

              {/* Collapsible 3-round dialogue preview */}
              {p.dialogueRounds && p.dialogueRounds.length > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setExpandedPhraseId(isExpanded ? null : p.id);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                      <span>查看 3 轮实战情景小对话（{p.dialogueRounds.length} 句）</span>
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900 p-3 space-y-2">
                      {p.dialogueRounds.map((round, rIdx) => (
                        <div
                          key={rIdx}
                          className={`p-2 rounded-xl text-xs space-y-0.5 ${
                            round.speaker === 'A'
                              ? 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700'
                              : 'bg-blue-100/70 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[11px] text-blue-700 dark:text-blue-300">
                              {round.name} ({round.speaker})
                            </span>
                            <AudioControls text={round.en} soundEnabled={soundEnabled} compact />
                          </div>
                          <p className="font-bold text-slate-900 dark:text-white">{round.en}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{round.zh}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Render Natural Speech Items */}
        {filteredNaturalSpeech.map((n) => {
          const isBookmarked = bookmarkedNaturalSpeech.includes(n.id);
          return (
            <div
              key={n.id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3 shadow-xs hover:border-sky-300 dark:hover:border-sky-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    听力解码 · {n.phenomenonTag} · {n.registerTag}
                  </p>
                  <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {n.titleZh}
                  </h4>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                    {n.standardWrittenSentence} ·{' '}
                    <span className="text-emerald-700 dark:text-emerald-400">{n.zhMeaning}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onToggleBookmarkNaturalSpeech && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        onToggleBookmarkNaturalSpeech(n.id);
                      }}
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 text-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                      }`}
                      title={isBookmarked ? '取消收藏' : '加入听力解码收藏'}
                    >
                      <Star className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-500' : ''}`} />
                    </button>
                  )}
                  <AudioControls text={n.audioSpec.ttsNaturalText} soundEnabled={soundEnabled} compact />
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {n.beginnerExplanation}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  音标对比（{n.ipaComparison.verificationStatus}）：{n.ipaComparison.natural}
                </span>
                {onOpenNaturalSpeech && (
                  <button
                    type="button"
                    onClick={() => onOpenNaturalSpeech(n.id)}
                    className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    进入互动解码 →
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Render Abbreviations */}
        {filteredAbbreviations.map((a) => (
          <div
            key={a.id}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2.5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                  生活中的字母缩写 · {a.usageChannel}
                </p>
                <h4 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {a.abbr} <span className="text-sm font-medium text-slate-500">({a.fullForm})</span>
                </h4>
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {a.zhMeaning}
                </p>
              </div>
              <AudioControls text={a.exampleEn} soundEnabled={soundEnabled} compact />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{a.pronunciationNote}</p>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">{a.exampleEn}</p>
              <p className="text-slate-500 dark:text-slate-400">{a.exampleZh}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
