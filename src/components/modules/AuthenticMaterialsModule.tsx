import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  MessageCircle,
  Receipt,
  RefreshCw,
  Sparkles,
  Ticket,
  Utensils,
  Volume2,
} from 'lucide-react';
import {
  AUTHENTIC_MATERIALS,
  AuthenticMaterialItem,
  CIRCUMLOCUTION_DRILLS,
  CIRCUMLOCUTION_TEMPLATES,
} from '../../data/authenticMaterialsData';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton } from '../common/FeedbackEffects';

interface AuthenticMaterialsModuleProps {
  soundEnabled: boolean;
  onRecordAnswer: (isCorrect: boolean) => void;
  onSpeakingPractice: (itemId?: string) => void;
}

type MaterialSubTab = 'materials' | 'circumlocution';

const KIND_ICON_MAP: Record<AuthenticMaterialItem['kind'], React.ComponentType<{ className?: string }>> = {
  menu: Utensils,
  hours: Clock,
  ticket: Ticket,
  receipt: Receipt,
  chat: MessageCircle,
};

export const AuthenticMaterialsModule: React.FC<AuthenticMaterialsModuleProps> = ({
  soundEnabled,
  onRecordAnswer,
  onSpeakingPractice,
}) => {
  const [subTab, setSubTab] = useState<MaterialSubTab>('materials');

  // Materials reader state
  const [matIdx, setMatIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);

  // Circumlocution drills state
  const [drillIdx, setDrillIdx] = useState(0);
  const [userDesc, setUserDesc] = useState('');
  const [drillStatus, setDrillStatus] = useState<'idle' | 'pass' | 'need_more'>('idle');
  const [showAllSamples, setShowAllSamples] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const currentMaterial = AUTHENTIC_MATERIALS[matIdx % AUTHENTIC_MATERIALS.length];
  const currentQuestion =
    currentMaterial.questions[questionIdx % currentMaterial.questions.length];

  const currentDrill = CIRCUMLOCUTION_DRILLS[drillIdx % CIRCUMLOCUTION_DRILLS.length];

  const handleSelectMaterial = (nextIdx: number) => {
    playClickSound(soundEnabled);
    stopSpeaking();
    setMatIdx(nextIdx);
    setQuestionIdx(0);
    setPickedOpt(null);
  };

  const handleCheckCircumlocution = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = userDesc
      .toLowerCase()
      .replace(/[^a-z\s']/g, ' ')
      .trim();
    if (!cleaned) return;
    const tokens = cleaned.split(/\s+/).filter(Boolean);

    const matchedGroups = currentDrill.keywordGroups.filter((group) =>
      group.some((kw) => tokens.includes(kw) || cleaned.includes(kw))
    ).length;
    const matchedHints = currentDrill.hintWords.filter((hw) => cleaned.includes(hw)).length;

    const ok = matchedGroups >= 2 || matchedHints >= 2 || (tokens.length >= 4 && matchedGroups >= 1);
    setDrillStatus(ok ? 'pass' : 'need_more');
    setShowAllSamples(true);
    onRecordAnswer(ok);
    if (ok) {
      playCorrectSound(soundEnabled);
    } else {
      playGentleWrongSound(soundEnabled);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            真实生活识读 + 开口救急技巧
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            真实生活材料与“用简单词说”
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            把已学基础词直接用在菜单、营业牌、车票、小票和聊天中；遇到不会的词也能靠简单词救急沟通。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-2xl">
          <RippleButton
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setSubTab('materials');
            }}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
              subTab === 'materials'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileText className="w-4 h-4 inline mr-1.5" />
            1. 真实生活材料阅读
          </RippleButton>
          <RippleButton
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setSubTab('circumlocution');
            }}
            className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
              subTab === 'circumlocution'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Lightbulb className="w-4 h-4 inline mr-1.5" />
            2. 不会的词用简单词说
          </RippleButton>
        </div>
      </div>

      {subTab === 'materials' && (
        <div className="space-y-5">
          {/* Material Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {AUTHENTIC_MATERIALS.map((mat, idx) => {
              const Icon = KIND_ICON_MAP[mat.kind];
              const active = idx === matIdx;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => handleSelectMaterial(idx)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                    active
                      ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-teal-400'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <p className="text-xs font-extrabold truncate">{mat.badge.split(' · ')[1]}</p>
                  <p className={`text-[11px] truncate ${active ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {mat.questions.length} 道读图题
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Visual Material Card */}
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                    {currentMaterial.badge}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {currentMaterial.titleZh}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {currentMaterial.subtitleZh}
                  </p>
                </div>
                <AudioControls
                  text={currentMaterial.audioLines.join(' ')}
                  soundEnabled={soundEnabled}
                  compact
                />
              </div>

              {/* Render specialized authentic UI per kind */}
              {currentMaterial.payload.type === 'menu' && (
                <div className="rounded-2xl bg-amber-50/70 dark:bg-slate-800/80 border-2 border-amber-200 dark:border-amber-800/70 p-5 space-y-4">
                  <div className="text-center border-b border-amber-200 dark:border-slate-700 pb-3">
                    <p className="text-lg font-black tracking-wider text-amber-950 dark:text-amber-200">
                      ☕ {currentMaterial.payload.shopName}
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300/80">
                      {currentMaterial.payload.tagline}
                    </p>
                  </div>
                  <div className="space-y-4">
                    {currentMaterial.payload.sections.map((sec) => (
                      <div key={sec.heading} className="space-y-2">
                        <p className="text-xs font-extrabold tracking-wide text-amber-900 dark:text-amber-300">
                          {sec.heading}
                        </p>
                        <div className="space-y-1.5">
                          {sec.items.map((item) => (
                            <div
                              key={item.name}
                              className="flex items-center justify-between gap-2 rounded-xl bg-white/90 dark:bg-slate-900/80 px-3 py-2 border border-amber-100 dark:border-slate-700"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => speakEnglish(item.name, { rate: 'normal' })}
                                    className="text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <span>{item.name}</span>
                                    <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                                  </button>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {item.zh}
                                  </span>
                                </div>
                                {item.note && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {item.note}
                                  </p>
                                )}
                              </div>
                              <span className="text-sm font-extrabold text-amber-900 dark:text-amber-300 tabular-nums shrink-0">
                                {item.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-center text-amber-900 dark:text-amber-200 pt-2 border-t border-amber-200 dark:border-slate-700">
                    {currentMaterial.payload.footerNote}
                  </p>
                </div>
              )}

              {currentMaterial.payload.type === 'hours' && (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
                    <p className="text-lg font-black text-slate-900 dark:text-white">
                      📖 {currentMaterial.payload.shopName}
                    </p>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                      {currentMaterial.payload.statusBadge}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {currentMaterial.payload.schedule.map((row) => (
                      <div
                        key={row.day}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 border ${
                          row.closed
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <span className="text-xs font-bold">{row.day}</span>
                        <span className="text-xs font-extrabold tabular-nums">{row.time}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5 pt-2">
                    {currentMaterial.payload.notices.map((n) => (
                      <p
                        key={n}
                        className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
                      >
                        <span>•</span>
                        <span>{n}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {currentMaterial.payload.type === 'ticket' && (
                <div className="rounded-2xl bg-sky-50/70 dark:bg-slate-800/80 border-2 border-dashed border-sky-300 dark:border-sky-700 p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs font-extrabold text-sky-900 dark:text-sky-300 border-b border-sky-200 dark:border-slate-700 pb-2.5">
                    <span>🚆 {currentMaterial.payload.carrier}</span>
                    <span>TRAIN {currentMaterial.payload.trainNo} · {currentMaterial.payload.date}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 items-center">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">FROM 出发站</p>
                      <p className="text-base font-extrabold text-slate-900 dark:text-white">
                        {currentMaterial.payload.routeFrom}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">TO 终点站</p>
                      <p className="text-base font-extrabold text-slate-900 dark:text-white">
                        {currentMaterial.payload.routeTo}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { label: 'DEPART 发车', val: currentMaterial.payload.departure },
                      { label: 'GATE 检票口', val: currentMaterial.payload.gate },
                      { label: 'PLATFORM 站台', val: currentMaterial.payload.platform },
                      { label: 'SEAT 座位', val: currentMaterial.payload.seat },
                    ].map((cell) => (
                      <div
                        key={cell.label}
                        className="rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 p-2.5"
                      >
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{cell.label}</p>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {cell.val}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-sky-900 dark:text-sky-200 font-medium">
                    ℹ️ {currentMaterial.payload.note}
                  </p>
                </div>
              )}

              {currentMaterial.payload.type === 'receipt' && (
                <div className="max-w-md mx-auto rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 p-5 font-mono space-y-3">
                  <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-600 pb-3">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {currentMaterial.payload.storeName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Order {currentMaterial.payload.orderNo} · {currentMaterial.payload.dateTime}
                    </p>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {currentMaterial.payload.items.map((it) => (
                      <div key={it.name} className="flex justify-between text-slate-800 dark:text-slate-100">
                        <span>
                          {it.qty} x {it.name}
                        </span>
                        <span className="font-bold">{it.price}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-2.5 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Subtotal 小计</span>
                      <span>{currentMaterial.payload.subtotal}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Tax 税费</span>
                      <span>{currentMaterial.payload.tax}</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-slate-900 dark:text-white pt-1">
                      <span>TOTAL 总计</span>
                      <span>{currentMaterial.payload.total}</span>
                    </div>
                  </div>
                  <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-2.5 text-center space-y-1">
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {currentMaterial.payload.paymentMethod}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {currentMaterial.payload.footerMessage}
                    </p>
                  </div>
                </div>
              )}

              {currentMaterial.payload.type === 'chat' && (
                <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      💬 {currentMaterial.payload.contactName}
                    </span>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      ● {currentMaterial.payload.statusText}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {currentMaterial.payload.messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                      >
                        {msg.skillTag && (
                          <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 mb-1">
                            {msg.skillTag}
                          </span>
                        )}
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 space-y-1 ${
                            msg.sender === 'me'
                              ? 'bg-blue-600 text-white'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold">{msg.en}</p>
                            <button
                              type="button"
                              onClick={() => speakEnglish(msg.en, { rate: 'normal' })}
                              className={`p-1 rounded-lg cursor-pointer shrink-0 ${
                                msg.sender === 'me' ? 'text-blue-100 hover:bg-blue-500' : 'text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                              aria-label="朗读该消息"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className={`text-xs ${msg.sender === 'me' ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                            {msg.zh} · {msg.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key existing words reused */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  复用已学基础词（你早就认识它们！）：
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentMaterial.keyWordsUsed.map((kw) => (
                    <span
                      key={kw.en}
                      className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                    >
                      <strong>{kw.en}</strong> · {kw.zh}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Rotating Comprehension Quiz */}
            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                  生活识读测验（第 {(questionIdx % currentMaterial.questions.length) + 1} /{' '}
                  {currentMaterial.questions.length} 题）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setQuestionIdx((q) => (q + 1) % currentMaterial.questions.length);
                    setPickedOpt(null);
                  }}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> 换一题变式
                </button>
              </div>

              <p className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQuestion.promptZh}
              </p>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isAns = idx === currentQuestion.answerIndex;
                  const isChosen = pickedOpt === idx;
                  return (
                    <RippleButton
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (pickedOpt !== null) return;
                        setPickedOpt(idx);
                        setFeedbackKey((k) => k + 1);
                        onRecordAnswer(isAns);
                        if (isAns) playCorrectSound(soundEnabled);
                        else playGentleWrongSound(soundEnabled);
                      }}
                      className={`w-full p-3.5 rounded-2xl border text-left text-sm font-semibold cursor-pointer transition-all ${
                        pickedOpt !== null
                          ? isAns
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                            : isChosen
                            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-100'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-teal-400 text-slate-900 dark:text-white'
                      }`}
                    >
                      {opt}
                    </RippleButton>
                  );
                })}
              </div>

              {pickedOpt !== null && (
                <div className="space-y-3">
                  <AnswerFeedbackBanner
                    triggerKey={feedbackKey}
                    isCorrect={pickedOpt === currentQuestion.answerIndex}
                    points={10}
                    message={currentQuestion.explanationZh}
                  />
                  <div className="flex justify-end">
                    <RippleButton
                      type="button"
                      onClick={() => {
                        if (questionIdx + 1 < currentMaterial.questions.length) {
                          setQuestionIdx((q) => q + 1);
                          setPickedOpt(null);
                        } else {
                          handleSelectMaterial((matIdx + 1) % AUTHENTIC_MATERIALS.length);
                        }
                      }}
                      className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      {questionIdx + 1 < currentMaterial.questions.length ? '做下一变式题' : '换下一份生活材料'}
                    </RippleButton>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'circumlocution' && (
        <div className="space-y-6">
          {/* 6 Simple-word Templates */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                核心心法：想不起难词没关系，用 6 个简单词万能模板照样聊！
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                真实交流以“对方听懂”为第一目标，不强求唯一标准词汇。下面每个句型只用到基础词：
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {CIRCUMLOCUTION_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2"
                >
                  <p className="text-xs font-extrabold text-blue-700 dark:text-blue-400">
                    {tpl.pattern}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{tpl.zhTemplate}</p>
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{tpl.exampleEn}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{tpl.exampleZh}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglish(tpl.exampleEn, { rate: 'normal' })}
                      className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 cursor-pointer shrink-0"
                      aria-label="朗读例句"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300">{tpl.tipZh}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Drills */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                选择救急场景（共 {CIRCUMLOCUTION_DRILLS.length} 个）：
              </p>
              {CIRCUMLOCUTION_DRILLS.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setDrillIdx(idx);
                    setUserDesc('');
                    setDrillStatus('idle');
                    setShowAllSamples(false);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                    idx === drillIdx
                      ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-amber-400'
                  }`}
                >
                  <span className="text-2xl shrink-0">{d.emoji}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold truncate">忘词救急：{d.targetConceptZh}</p>
                    <p className={`text-[11px] truncate ${idx === drillIdx ? 'text-amber-100' : 'text-slate-500'}`}>
                      原词参考：{d.targetWordEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                  {currentDrill.emoji} 实战场景
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {currentDrill.sceneZh}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  试试用下面几个基础词拼出一句简单英文（不要求唯一标准答案，能表意就算过！）：
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {currentDrill.hintWords.map((hw) => (
                    <button
                      key={hw}
                      type="button"
                      onClick={() =>
                        setUserDesc((prev) => (prev.trim() ? `${prev.trim()} ${hw}` : hw))
                      }
                      className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 cursor-pointer"
                    >
                      + {hw}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCheckCircumlocution} className="space-y-3">
                <textarea
                  rows={2}
                  value={userDesc}
                  onChange={(e) => setUserDesc(e.target.value)}
                  placeholder="试着用简单英文描述它（例如：It is a thing for...）"
                  className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAllSamples((s) => !s)}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {showAllSamples ? '收起多种参考说法' : '直接看 3 种地道简单说法'}
                  </button>
                  <RippleButton
                    type="submit"
                    className="min-h-[42px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    检查是否已说清意思
                  </RippleButton>
                </div>
              </form>

              {drillStatus === 'pass' && (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 text-xs text-emerald-900 dark:text-emerald-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">完全能听懂！这就叫有效沟通 🎉</p>
                    <p className="mt-0.5">
                      哪怕一时想不起 <strong>{currentDrill.targetWordEn}</strong>，你的简单词描述也足够对方立刻明白你的意思！
                    </p>
                  </div>
                </div>
              )}

              {drillStatus === 'need_more' && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 text-xs text-amber-900 dark:text-amber-100">
                  再补 1–2 个提示词（比如用途、场景或外形）就会更清楚啦！也可以参考下方多种简单表达：
                </div>
              )}

              {showAllSamples && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    以下说法都完全正确（无需唯一标准答案）：
                  </p>
                  {currentDrill.sampleDescriptions.map((samp) => (
                    <div
                      key={samp.en}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{samp.en}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{samp.zh}</p>
                        <p className="text-[11px] text-teal-700 dark:text-teal-400 mt-0.5">{samp.note}</p>
                      </div>
                      <AudioControls text={samp.en} soundEnabled={soundEnabled} compact />
                    </div>
                  ))}
                </div>
              )}

              <SpeakingPracticeBox
                targetText={currentDrill.sampleDescriptions[0].en}
                targetZh={currentDrill.sampleDescriptions[0].zh}
                tipText="用慢速重读关键词（如 thing / rain / medicine），对方一定能听懂。"
                soundEnabled={soundEnabled}
                onPracticeDone={() => onSpeakingPractice(`circumlocution:${currentDrill.id}`)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
