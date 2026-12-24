import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, Mic, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { CustomExpressionItem } from '../../types';
import { stopSpeaking } from '../../utils/speech';
import { playClickSound, playCorrectSound } from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { RippleButton } from '../common/FeedbackEffects';

interface MyNotebookModuleProps {
  expressions: CustomExpressionItem[];
  soundEnabled: boolean;
  onAddExpression: (item: Omit<CustomExpressionItem, 'id' | 'createdAt'>) => void;
  onDeleteExpression: (id: string) => void;
  onMarkPracticed: (id: string) => void;
  onSpeakingPractice: (itemId?: string) => void;
}

const SCENE_TAGS: CustomExpressionItem['sceneTag'][] = [
  '日常',
  '点餐',
  '旅行',
  '职场',
  '应急',
  '其他',
];

const STARTER_TEMPLATES: Omit<CustomExpressionItem, 'id' | 'createdAt'>[] = [
  {
    en: 'Less ice and no sugar, please.',
    zh: '请少冰、不要加糖。',
    sceneTag: '点餐',
    note: '买奶茶/咖啡点单常用',
  },
  {
    en: 'I am on my way. See you in ten minutes.',
    zh: '我在路上了，十分钟后见。',
    sceneTag: '日常',
    note: '和朋友或同事发消息常用',
  },
  {
    en: 'Could you write that down for me, please?',
    zh: '请问能帮我写下来吗？',
    sceneTag: '应急',
    note: '没听清地址、价格或Wi-Fi密码时超好用',
  },
  {
    en: 'Let me check and get back to you.',
    zh: '我核实一下再回复你。',
    sceneTag: '职场',
    note: '礼貌争取确认时间',
  },
  {
    en: 'Do you have a bag for this?',
    zh: '请问这个有袋子装吗？',
    sceneTag: '旅行',
    note: '超市、便利店结账常用',
  },
  {
    en: 'I like cooking simple meals on weekends.',
    zh: '我周末喜欢自己做简单的饭菜。',
    sceneTag: '日常',
    note: '聊兴趣爱好的中性示例（不涉及隐私）',
  },
];

export const MyNotebookModule: React.FC<MyNotebookModuleProps> = ({
  expressions,
  soundEnabled,
  onAddExpression,
  onDeleteExpression,
  onMarkPracticed,
  onSpeakingPractice,
}) => {
  const [en, setEn] = useState('');
  const [zh, setZh] = useState('');
  const [sceneTag, setSceneTag] = useState<CustomExpressionItem['sceneTag']>('日常');
  const [note, setNote] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const [filterTag, setFilterTag] = useState<CustomExpressionItem['sceneTag'] | '全部'>('全部');
  const [search, setSearch] = useState('');
  const [activeSpeakId, setActiveSpeakId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const filtered = useMemo(() => {
    return expressions.filter((item) => {
      if (filterTag !== '全部' && item.sceneTag !== filterTag) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          item.en.toLowerCase().includes(q) ||
          item.zh.toLowerCase().includes(q) ||
          (item.note || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [expressions, filterTag, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = en.trim();
    const cleanZh = zh.trim();
    if (!cleanEn || !cleanZh) {
      setFormMsg('请同时填写英文句子和中文意思。');
      return;
    }
    onAddExpression({
      en: cleanEn,
      zh: cleanZh,
      sceneTag,
      note: note.trim() || undefined,
    });
    playCorrectSound(soundEnabled);
    setEn('');
    setZh('');
    setNote('');
    setFormMsg('已存入「我的英语表达本」（仅保存在本地浏览器）。');
    window.setTimeout(() => setFormMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            个人口语素材沉淀 · 无需真实姓名或手机号
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            我的英语表达本
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            把你最常想说的一句话、点餐需求或工作短句记下来，支持随时听读与跟读练习。
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 max-w-md">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            隐私提示：<strong>无需填写真实姓名、手机号或住址</strong>，所有句子仅存储在当前设备本地。
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Expression & Templates */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              新增一条我的常用表达
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                英文表达 *
              </label>
              <input
                type="text"
                value={en}
                onChange={(e) => setEn(e.target.value)}
                maxLength={220}
                placeholder="例如：No sugar, please."
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                中文意思 *
              </label>
              <input
                type="text"
                value={zh}
                onChange={(e) => setZh(e.target.value)}
                maxLength={140}
                placeholder="例如：请不要加糖。"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                场景分类
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SCENE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSceneTag(tag)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                      sceneTag === tag
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                个人备注（可选，勿填敏感信息）
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={140}
                placeholder="例如：买咖啡时跟店员说"
                className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {formMsg && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {formMsg}
              </p>
            )}

            <RippleButton
              type="submit"
              className="w-full min-h-[44px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              保存到我的表达本
            </RippleButton>
          </form>

          {/* Zero-PII Quick Starter Templates */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              一键收进场景模版（均不含个人信息）
            </h4>
            <div className="space-y-2">
              {STARTER_TEMPLATES.map((tpl) => {
                const alreadyAdded = expressions.some(
                  (ex) => ex.en.toLowerCase() === tpl.en.toLowerCase()
                );
                return (
                  <div
                    key={tpl.en}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {tpl.en}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        [{tpl.sceneTag}] {tpl.zh}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => {
                        playClickSound(soundEnabled);
                        onAddExpression(tpl);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        alreadyAdded
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 cursor-default'
                          : 'bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {alreadyAdded ? '已加入' : '+ 添加'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: My Saved Expressions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                已保存 {expressions.length} 条表达
              </span>
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索已存英文或中文..."
                  className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['全部', ...SCENE_TAGS] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilterTag(tag)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                    filterTag === tag
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center space-y-2">
              <p className="text-3xl">📒</p>
              <p className="text-base font-bold text-slate-900 dark:text-white">
                {expressions.length === 0
                  ? '你的表达本还是空的'
                  : '当前筛选下没有找到匹配的句子'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {expressions.length === 0
                  ? '可以在左侧手动输入自己常用的英文，或点击“+ 添加”一键收藏实用模版！'
                  : '可以切换“全部”分类或清空搜索关键词。'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const isSpeakingOpen = activeSpeakId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold">
                            {item.sceneTag}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            已练 {item.practicedCount || 0} 次
                          </span>
                        </div>
                        <p className="text-lg font-extrabold text-slate-900 dark:text-white break-words">
                          {item.en}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{item.zh}</p>
                        {item.note && (
                          <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl px-2.5 py-1 inline-block">
                            笔记：{item.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            setActiveSpeakId(isSpeakingOpen ? null : item.id);
                          }}
                          className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                            isSpeakingOpen
                              ? 'bg-violet-600 border-violet-600 text-white'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" /> 跟读
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            onDeleteExpression(item.id);
                          }}
                          aria-label="删除该条表达"
                          className="min-h-[36px] min-w-[36px] rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center cursor-pointer hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <AudioControls text={item.en} soundEnabled={soundEnabled} compact />

                    {isSpeakingOpen && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                        <SpeakingPracticeBox
                          targetText={item.en}
                          targetZh={item.zh}
                          soundEnabled={soundEnabled}
                          onPracticeDone={() => {
                            onMarkPracticed(item.id);
                            onSpeakingPractice(`custom:${item.id}`);
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
