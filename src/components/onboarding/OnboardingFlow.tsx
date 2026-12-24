import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Moon, RotateCw, Sparkles, Sun, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LearningGoal } from '../../types';
import { speakEnglish } from '../../utils/speech';
import { playCelebrationSound, playClickSound, playCorrectSound, playGentleWrongSound } from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface OnboardingFlowProps {
  initialNickname: string;
  initialGoal: LearningGoal;
  soundEnabled: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onComplete: (result: {
    nickname: string;
    goal: LearningGoal;
    recommendedStart: 1 | 3;
    jumpToLevel?: 1 | 3;
  }) => void;
}

const GOALS: { value: LearningGoal; emoji: string; desc: string }[] = [
  { value: '旅行', emoji: '✈️', desc: '点餐问路、酒店机场' },
  { value: '日常交流', emoji: '💬', desc: '打招呼、交朋友聊天' },
  { value: '职场', emoji: '💼', desc: '基础办公、电话沟通' },
  { value: '考试', emoji: '📝', desc: '打牢音标词汇语法' },
  { value: '兴趣', emoji: '🌟', desc: '看懂听懂生活英语' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialNickname,
  initialGoal,
  soundEnabled,
  darkMode,
  onToggleDarkMode,
  onComplete,
}) => {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [nickname, setNickname] = useState(initialNickname === '英语探索者' ? '' : initialNickname);
  const [goal, setGoal] = useState<LearningGoal>(initialGoal);

  const [listenedDemo, setListenedDemo] = useState(false);
  const [flippedCard, setFlippedCard] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [quizFeedbackKey, setQuizFeedbackKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [spokeDone, setSpokeDone] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const quizCorrect = quizAnswer === '很高兴认识你';
  const recommendedStart: 1 | 3 = quizCorrect && spokeDone ? 3 : 1;
  const finalNickname = nickname.trim() || '英语小探险家';

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (step === 2) {
      playCelebrationSound(soundEnabled);
    }
    setStep((prev) => (prev < 3 ? ((prev + 1) as 0 | 1 | 2 | 3) : prev));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-orange-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-5 px-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
            <Compass className="w-4 h-4" />
            <span>零基础英语口语星球</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="切换深色或浅色模式"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  nickname: finalNickname,
                  goal,
                  recommendedStart: 1,
                })
              }
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 px-3 py-2 rounded-lg transition-colors cursor-pointer"
            >
              跳过引导，直接进首页
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm text-center"
            >
              <div className="mx-auto w-28 h-28 rounded-3xl overflow-hidden bg-orange-50 dark:bg-slate-800 border border-orange-100 dark:border-slate-700 mb-5 flex items-center justify-center">
                {!imgErr ? (
                  <img
                    src="/src/assets/images/lingo_mascot_1795366786143.jpg"
                    alt="Lingo 小猫欢迎你"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-6xl">🐱</span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
                欢迎来到零基础英语口语星球！
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-3 max-w-lg mx-auto leading-relaxed">
                我是你的陪学伙伴 <strong className="text-blue-700 dark:text-blue-400">Lingo</strong>。不用死记硬背，不用担心发音不好——在这里，每天只需 <strong className="text-orange-600 dark:text-orange-400">10 分钟</strong>，通过动画、闯关游戏和科学记忆法，从 0 开口说英语！
              </p>

              <div className="grid grid-cols-3 gap-3 mt-6 text-left">
                <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/50 p-3.5 border border-blue-100 dark:border-blue-900">
                  <div className="text-xl mb-1">🔤</div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">字母到对话</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">8 大进阶关卡</p>
                </div>
                <div className="rounded-2xl bg-orange-50/70 dark:bg-orange-950/50 p-3.5 border border-orange-100 dark:border-orange-900">
                  <div className="text-xl mb-1">🐢</div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">慢速跟读</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">真人合成音带练</p>
                </div>
                <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/50 p-3.5 border border-emerald-100 dark:border-emerald-900">
                  <div className="text-xl mb-1">🧠</div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">科学记忆</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">遗忘曲线复习</p>
                </div>
              </div>

              {/* First-time Plain Chinese Privacy & Local Data Notice */}
              <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700 p-4 text-left space-y-1.5">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span>🔒</span>
                  <span>数据保存与隐私说明（无需注册 · 离线可用）</span>
                </p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                  <li>
                    • <strong>哪些数据保存在本设备：</strong>你的学习进度、表达本、复习计划、错题本、收藏词句、游戏记录与语音设置，均自动保存在当前浏览器的本地存储（localStorage 与 IndexedDB）。你的录音仅在当前设备临时回放，不会上传服务器。
                  </li>
                  <li>
                    • <strong>哪些情况会发起网络请求：</strong>首页「AI 每日金句」与名人演讲「阅读全文」模式会将选定主题或篇目编号发往服务端生成/获取（无需开启也可离线学习）；在线语音合成（若选用）、浏览器语音识别与网页字体加载也会请求对应服务，你的昵称与个人学习进度绝不上传。
                  </li>
                  <li>
                    • <strong>完全由你掌控：</strong>你随时可以在「我的 → 数据与隐私管理」中将学习数据导出为 JSON 备份，或一键彻底删除。
                  </li>
                </ul>
              </div>

              <RippleButton
                type="button"
                onClick={handleNext}
                className="mt-6 w-full sm:w-auto min-w-[240px] min-h-[50px] px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>我已了解，开始 60 秒探索之旅</span>
                <ArrowRight className="w-5 h-5" />
              </RippleButton>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm"
            >
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">先认识一下你吧 👋</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                所有学习进度只保存在你的浏览器本地，无需注册登录。
              </p>

              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  1. Lingo 该怎么称呼你？
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="输入你的昵称（例如：小明、Mia）"
                  maxLength={18}
                  className="w-full min-h-[48px] px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 focus:outline-none text-base text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
                  2. 你最想学英语用来做什么？
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GOALS.map((g) => (
                    <RippleButton
                      key={g.value}
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setGoal(g.value);
                      }}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.015] cursor-pointer min-h-[56px] ${
                        goal === g.value
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                          : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-2xl shrink-0">{g.emoji}</span>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{g.value}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{g.desc}</p>
                      </div>
                    </RippleButton>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex justify-end">
                <RippleButton
                  type="button"
                  onClick={handleNext}
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <span>进入 60 秒快速体验</span>
                  <ArrowRight className="w-4 h-4" />
                </RippleButton>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">60 秒快速体验 ✨</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  完成下面 4 个小互动，帮 Lingo 给你推荐最合适的起点：
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">第 1 步 · 听一个高频词</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                      hello <span className="text-sm font-normal font-ipa text-slate-500 dark:text-slate-400">/həˈloʊ/</span>
                    </p>
                  </div>
                  <div onClick={() => setListenedDemo(true)} className="inline-block">
                    <AudioControls text="hello" soundEnabled={soundEnabled} />
                  </div>
                </div>
                {listenedDemo && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium mt-2 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 听得很棒！记住它就是打招呼“你好”。
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">第 2 步 · 点击翻转一张记忆卡片</p>
                <div className="perspective-1000">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setFlippedCard((f) => !f);
                      if (!flippedCard) speakEnglish('apple', { rate: 'slow' });
                    }}
                    className="w-full h-32 relative transform-style-3d transition-transform duration-500 hover:scale-[1.015] cursor-pointer text-left"
                    style={{ transform: flippedCard ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                  >
                    <div className="absolute inset-0 backface-hidden rounded-2xl border border-violet-200 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/50 p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-4xl">🍎</span>
                        <div>
                          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">apple</p>
                          <p className="text-xs font-ipa text-violet-700 dark:text-violet-300">/ˈæpl/</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-300">
                        <RotateCw className="w-4 h-4" /> 点击翻面看释义
                      </span>
                    </div>
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xl font-bold text-emerald-900 dark:text-emerald-100">苹果（n. 名词）</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">例句：I eat an apple every day.</p>
                      </div>
                      <Volume2 className="w-5 h-5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                    </div>
                  </button>
                </div>
              </div>

              <ShakeContainer shakeKey={shakeKey} className="space-y-2.5">
                <p className="text-xs font-semibold text-orange-700 dark:text-orange-400">第 3 步 · 完成一道小测验</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  听到 “Nice to meet you.” 时，它的意思是？
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['很高兴认识你', '这个多少钱', '洗手间在哪里'].map((opt) => {
                    const selected = quizAnswer === opt;
                    const isRight = opt === '很高兴认识你';
                    return (
                      <RippleButton
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQuizAnswer(opt);
                          setQuizFeedbackKey((k) => k + 1);
                          if (isRight) {
                            playCorrectSound(soundEnabled);
                          } else {
                            playGentleWrongSound(soundEnabled);
                            setShakeKey((k) => k + 1);
                          }
                        }}
                        className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          selected
                            ? isRight
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                              : 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-200'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {opt}
                      </RippleButton>
                    );
                  })}
                </div>
                {quizAnswer && (
                  <AnswerFeedbackBanner
                    triggerKey={quizFeedbackKey}
                    isCorrect={quizCorrect}
                    points={10}
                    message={
                      quizCorrect
                        ? '答对啦！Nice to meet you 就是初次见面说的“很高兴认识你”。'
                        : '温和提示：Nice to meet you 是初次见面说的“很高兴认识你”哦！'
                    }
                  />
                )}
              </ShakeContainer>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">第 4 步 · 开口跟读你的第一句英语</p>
                <SpeakingPracticeBox
                  targetText="Hello, I am ready!"
                  targetIpa="/həˈloʊ aɪ æm ˈredi/"
                  targetZh="你好，我准备好了！"
                  soundEnabled={soundEnabled}
                  onPracticeDone={() => setSpokeDone(true)}
                />
              </div>

              <div className="flex justify-end pt-2">
                <RippleButton
                  type="button"
                  onClick={handleNext}
                  className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <span>查看我的学习推荐</span>
                  <ArrowRight className="w-4 h-4" />
                </RippleButton>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28 }}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm text-center"
            >
              <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                太棒了，{finalNickname}！🎉
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                根据你的快速体验，Lingo 建议你从{' '}
                <strong className="text-blue-700 dark:text-blue-400">
                  {recommendedStart === 3 ? '关卡 3：高频核心词汇与场景包' : '关卡 1：英语字母与发音入门'}
                </strong>{' '}
                开始！当然，你随时也可以自由探索所有 8 个关卡。
              </p>

              <div className="mt-5 rounded-2xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800 p-4 max-w-md mx-auto">
                <p className="text-sm font-bold text-orange-900 dark:text-orange-200">⏰ 今天只需 10 分钟</p>
                <p className="text-xs text-orange-800 dark:text-orange-300 mt-1">
                  不必一次学太多，每天坚持完成“今日 5 分钟计划”，大脑记忆效率最高！
                </p>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <RippleButton
                  type="button"
                  onClick={() =>
                    onComplete({
                      nickname: finalNickname,
                      goal,
                      recommendedStart,
                      jumpToLevel: recommendedStart,
                    })
                  }
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <span>前往推荐关卡（关卡 {recommendedStart}）</span>
                  <ArrowRight className="w-4 h-4" />
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() =>
                    onComplete({
                      nickname: finalNickname,
                      goal,
                      recommendedStart,
                    })
                  }
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold transition-all cursor-pointer"
                >
                  进入学习首页
                </RippleButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
