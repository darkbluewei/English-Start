import React, { useEffect, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Eye, Layers, MessageSquare, Repeat, Sparkles, Volume2 } from 'lucide-react';
import { NavTab, SRSRecord } from '../../types';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';
import { EbbinghausCurveInteractive } from './EbbinghausCurveInteractive';

interface MemoryMethodViewProps {
  soundEnabled: boolean;
  srsRecords?: Record<string, SRSRecord>;
  onNavigate: (tab: NavTab) => void;
}

export const MemoryMethodView: React.FC<MemoryMethodViewProps> = ({
  soundEnabled,
  srsRecords = {},
  onNavigate,
}) => {
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [mistakeTry, setMistakeTry] = useState<string | null>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const principles = [
    {
      num: '01',
      title: '间隔重复（Spaced Repetition）',
      desc: '不要一次背很多，把复习分散在多天：当天 → 1 天 → 3 天 → 7 天 → 14 天 → 30 天。刚要忘掉时复习一次，记忆效果翻倍！',
      icon: Repeat,
      color: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400',
    },
    {
      num: '02',
      title: '主动回忆（Active Recall）',
      desc: '一直盯着单词看很容易“以为自己记住了”。先遮住英文看中文，努力从大脑里“提取”出来，再看答案才算真正记住。',
      icon: Brain,
      color: 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400',
    },
    {
      num: '03',
      title: '多感官学习（Multi-Sensory）',
      desc: '眼睛看图片和例句、耳朵听慢速和正常朗读、嘴巴跟读、手指拼写同时进行，调用大脑多个区域一起记单词。',
      icon: Eye,
      color: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400',
    },
    {
      num: '04',
      title: '语境学习（Context Learning）',
      desc: '孤立背 water 很容易忘，但记住 “Can I have some water?”（能给我点水吗？）就能直接用在餐厅和生活里！',
      icon: Layers,
      color: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400',
    },
    {
      num: '05',
      title: '温柔的错误反馈（Error Feedback）',
      desc: '答错不是失败，而是帮你找到知识盲区的宝贵信号！系统会立刻告诉你正确答案和原因，并把错题放进更短间隔里。',
      icon: Sparkles,
      color: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400',
    },
    {
      num: '06',
      title: '小步高频（Micro-Habits）',
      desc: '周末突击背 2 小时不如每天坚持 10 分钟！“今日 5 分钟计划”让你毫无负担地每天保持英语语感。',
      icon: CheckCircle2,
      color: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400',
    },
    {
      num: '07',
      title: '输出倒逼输入（Active Output）',
      desc: '听得懂还不够，在语法积木里造句、在场景对话里开口跟读，把“认识的词”变成“能说出口的词”。',
      icon: MessageSquare,
      color: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">艾宾浩斯科学记忆实验室</p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              为什么“每天 10 分钟”比“死背 2 小时”更有效？
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              零基础英语口语星球把认知科学里的艾宾浩斯遗忘曲线与 7 个高效学习原则融进了每一个卡片、语法积木和复习系统里。下方可直接拖动观察你的实时艾宾浩斯记忆分布！
            </p>
          </div>
          <RippleButton
            type="button"
            onClick={() => onNavigate('review')}
            className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>立即去「科学复习」体验</span>
            <ArrowRight className="w-4 h-4" />
          </RippleButton>
        </div>
      </div>

      {/* Interactive Ebbinghaus Forgetting Curve & Real SRS Distribution */}
      <EbbinghausCurveInteractive
        srsRecords={srsRecords}
        onStartReview={() => onNavigate('review')}
      />

      {/* Interactive Mini-Demo: Active Recall & Error Feedback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <p className="text-xs font-bold text-violet-700 dark:text-violet-400">现场体验 · 主动回忆 + 多感官语境</p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            先别急着看答案，试着回忆这句英文怎么说：
          </p>
          <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-4 text-center space-y-3">
            <p className="text-xl font-bold text-slate-900 dark:text-white">“抱歉，我没听懂。”</p>
            {!recallRevealed ? (
              <RippleButton
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setRecallRevealed(true);
                  speakEnglish("Sorry, I don't understand.", { rate: 'slow' });
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                我想好了，核对答案并听发音
              </RippleButton>
            ) : (
              <div className="space-y-2">
                <p className="text-lg font-extrabold text-violet-900 dark:text-violet-200">Sorry, I don&apos;t understand.</p>
                <AudioControls text="Sorry, I don't understand." soundEnabled={soundEnabled} compact />
              </div>
            )}
          </div>
        </div>

        <ShakeContainer shakeKey={shakeKey} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <p className="text-xs font-bold text-amber-700 dark:text-amber-400">现场体验 · 即时纠错反馈</p>
          <p className="text-base font-bold text-slate-900 dark:text-white">
            想表达“我来自中国”，下面哪一句才是对的？
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {['I am come from China.', "I'm from China."].map((opt) => (
              <RippleButton
                key={opt}
                type="button"
                onClick={() => {
                  setMistakeTry(opt);
                  setFeedbackKey((k) => k + 1);
                  if (opt === "I'm from China.") {
                    playCorrectSound(soundEnabled);
                  } else {
                    playGentleWrongSound(soundEnabled);
                    setShakeKey((k) => k + 1);
                  }
                }}
                className={`min-h-[50px] px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer ${
                  mistakeTry === opt
                    ? opt === "I'm from China."
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {opt}
              </RippleButton>
            ))}
          </div>
          {mistakeTry && (
            <AnswerFeedbackBanner
              triggerKey={feedbackKey}
              isCorrect={mistakeTry === "I'm from China."}
              points={10}
              message={
                mistakeTry === "I'm from China."
                  ? '完全正确！be 动词 am 和 from 搭配就能表示“来自”，不用再加 come。'
                  : '温和提醒：am 和实义动词 come 不能直接连用哦！正确说法是 I\'m from China. 或 I come from China.。'
              }
            />
          )}
        </ShakeContainer>
      </div>

      {/* All 7 Principles Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {principles.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.num}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3 transition-transform hover:scale-[1.02]"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-400 tabular-nums">{p.num}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-blue-900 dark:text-blue-200 font-medium">
          <Volume2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
          <span>记住核心口诀：先听再说、少学多复、敢于犯错！</span>
        </div>
        <RippleButton
          type="button"
          onClick={() => onNavigate('vocab')}
          className="min-h-[42px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
        >
          去学 5 个新词
        </RippleButton>
      </div>
    </div>
  );
};
