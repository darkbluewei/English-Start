import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  Search,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { SLANG_IDIOMS_DATA } from '../../data/slangIdiomsData';
import { SlangCategory, SlangIdiomItem, SlangRegisterLevel } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText } from '../../utils/answerMatching';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';

interface SlangIdiomsModuleProps {
  soundEnabled: boolean;
  masteredSlangIds: string[];
  slangQuizSolved: string[];
  onToggleMasterSlang: (id: string) => void;
  onSolveSlangQuiz: (id: string) => void;
  onSpeakingPractice: (itemId?: string) => void;
}

const CATEGORIES: (SlangCategory | '全部')[] = [
  '全部',
  '地道习语',
  '潮流俚语',
  '市井口语',
  '粗俗避坑',
];

const REGISTER_META: Record<
  SlangRegisterLevel,
  { colorClass: string; icon: React.ComponentType<{ className?: string }>; advice: string }
> = {
  日常友好: {
    colorClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800',
    icon: CheckCircle2,
    advice: '日常朋友、同学与常规职场对话均可安心使用。',
  },
  熟人随意: {
    colorClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800',
    icon: MessageSquare,
    advice: '适合好友、同龄人闲聊；正式邮件或面试请替换为右方得体说法。',
  },
  '粗鲁冒犯(慎用)': {
    colorClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800',
    icon: AlertTriangle,
    advice: '带有明显攻击性或失礼风险！重点在于听懂对方情绪，切勿轻易对人使用。',
  },
  '强烈粗俗(勿对人说)': {
    colorClass: 'bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800',
    icon: ShieldAlert,
    advice: '强粗俗词警示：仅作影视剧、街头听力识别，正式及陌生社交绝对避免使用。',
  },
};

export const SlangIdiomsModule: React.FC<SlangIdiomsModuleProps> = ({
  soundEnabled,
  masteredSlangIds,
  slangQuizSolved,
  onToggleMasterSlang,
  onSolveSlangQuiz,
  onSpeakingPractice,
}) => {
  const [category, setCategory] = useState<SlangCategory | '全部'>('全部');
  const [search, setSearch] = useState('');
  const [hideStrongVulgar, setHideStrongVulgar] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>(SLANG_IDIOMS_DATA[0].id);
  const [pickedQuizIdx, setPickedQuizIdx] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const filteredList = useMemo(() => {
    let list =
      category === '全部'
        ? SLANG_IDIOMS_DATA
        : SLANG_IDIOMS_DATA.filter((item) => item.category === category);
    if (hideStrongVulgar) {
      list = list.filter((item) => item.registerLevel !== '强烈粗俗(勿对人说)');
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.expression.toLowerCase().includes(q) ||
          item.meaningZh.includes(q) ||
          item.politeAlternative.toLowerCase().includes(q)
      );
    }
    return list;
  }, [category, hideStrongVulgar, search]);

  const currentItem: SlangIdiomItem | null =
    filteredList.find((item) => item.id === selectedId) || filteredList[0] || null;

  const handleSelectItem = (item: SlangIdiomItem) => {
    playClickSound(soundEnabled);
    setSelectedId(item.id);
    setPickedQuizIdx(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-orange-700 dark:text-orange-400">
                语体边界与真实街区英语
              </span>
              <span aria-hidden="true">·</span>
              <span>地道习语 / 潮流俚语 / 市井口语 / 粗俗避坑</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                已掌握 {masteredSlangIds.length}/{SLANG_IDIOMS_DATA.length}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              俚语、习语与市井粗俗表达边界实验室
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              学英语不仅要会标准教科书用语，还要能听懂影视剧与街头的习语、流行俚语和市井口语；更关键的是分清礼貌边界，知道哪些词只能“听懂识别”，哪些场景该用“得体替代句”。
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setHideStrongVulgar((v) => !v);
            }}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              hideStrongVulgar
                ? 'bg-slate-900 dark:bg-blue-600 border-slate-900 dark:border-blue-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {hideStrongVulgar ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hideStrongVulgar ? '已隐藏强粗俗词条' : '隐藏强粗俗警示词'}</span>
          </button>
        </div>

        {/* Category Filter & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setCategory(cat);
                  setPickedQuizIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜表达、中文含义或替代说法..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      {filteredList.length === 0 || !currentItem ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          当前筛选条件下暂无匹配词条，请尝试切换分类或清空搜索词。
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Selector List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filteredList.map((item) => {
              const isSelected = item.id === currentItem.id;
              const isMastered = masteredSlangIds.includes(item.id);
              const quizDone = slangQuizSolved.includes(item.id);
              const regMeta = REGISTER_META[item.registerLevel];
              const RegIcon = regMeta.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/50 border-blue-500 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {item.expression}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                        {item.meaningZh}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isMastered && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-label="已掌握"
                        />
                      )}
                      {quizDone && (
                        <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300">
                          已测验
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">{item.category}</span>
                    <span
                      className={`px-2 py-0.5 rounded-lg border font-semibold inline-flex items-center gap-1 ${regMeta.colorClass}`}
                    >
                      <RegIcon className="w-3 h-3" />
                      <span>{item.registerLevel}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Breakdown & Register Quiz */}
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 space-y-6">
            {/* Expression Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{currentItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-ipa text-blue-700 dark:text-blue-400">{currentItem.ipa}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {currentItem.expression}
                </h3>
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {currentItem.meaningZh}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) {
                      speakEnglish(getPlayableEnglishText(currentItem.expression), { rate: 'normal' });
                    }
                    onSpeakingPractice(currentItem.id);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>听原表达发音</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onToggleMasterSlang(currentItem.id);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    masteredSlangIds.includes(currentItem.id)
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {masteredSlangIds.includes(currentItem.id) ? '已标记掌握' : '标记已掌握'}
                  </span>
                </button>
              </div>
            </div>

            {/* Register & Social Warning Banner */}
            {(() => {
              const meta = REGISTER_META[currentItem.registerLevel];
              const Icon = meta.icon;
              return (
                <div className={`rounded-2xl border p-4 space-y-1.5 ${meta.colorClass}`}>
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>语体分级：{currentItem.registerLevel}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{meta.advice}</p>
                  <p className="text-xs leading-relaxed opacity-90">{currentItem.warningNote}</p>
                </div>
              );
            })()}

            {/* Literal vs Real & Polite Alternative Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-1.5">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  字面直译 vs. 真实含义
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  字面意思：<span className="font-semibold">{currentItem.literalZh}</span>
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed pt-1">
                  适用场合：{currentItem.whenToUse}
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    职场/礼貌安全替代句
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) {
                        speakEnglish(getPlayableEnglishText(currentItem.politeAlternative), {
                          rate: 'normal',
                        });
                      }
                    }}
                    className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                    aria-label="播放替代句发音"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {currentItem.politeAlternative}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {currentItem.politeAlternativeZh}
                </p>
              </div>
            </div>

            {/* Real Context Micro-Dialogue */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  真实语境双人微对话
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) {
                      speakEnglish(
                        `${getPlayableEnglishText(currentItem.dialogue.speakerA)} ${getPlayableEnglishText(currentItem.dialogue.speakerB)}`,
                        { rate: 'normal' }
                      );
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>连读整段对话</span>
                </button>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700">
                  <p className="font-bold text-slate-900 dark:text-white">
                    A: {currentItem.dialogue.speakerA}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {currentItem.dialogue.speakerAZh}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700">
                  <p className="font-bold text-slate-900 dark:text-white">
                    B: {currentItem.dialogue.speakerB}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {currentItem.dialogue.speakerBZh}
                  </p>
                </div>
              </div>
            </div>

            {/* Register & Usage Quiz */}
            <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-3">
              <p className="text-xs font-bold text-amber-300">
                情景得体度测验
              </p>
              <p className="text-sm font-bold leading-relaxed">{currentItem.quiz.promptZh}</p>
              <div className="space-y-2">
                {currentItem.quiz.options.map((opt, idx) => {
                  const chosen = pickedQuizIdx === idx;
                  const isCorrect = idx === currentItem.quiz.answerIndex;
                  const answered = pickedQuizIdx !== null;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPickedQuizIdx(idx);
                        if (isCorrect) {
                          playCorrectSound(soundEnabled);
                          onSolveSlangQuiz(currentItem.id);
                        } else {
                          playGentleWrongSound(soundEnabled);
                        }
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        answered
                          ? isCorrect
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : chosen
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                          : 'bg-slate-800 border-slate-700 text-slate-100 hover:border-blue-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {pickedQuizIdx !== null && (
                <p className="text-xs text-slate-300 pt-1 leading-relaxed">
                  解析：{currentItem.quiz.explanationZh}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
