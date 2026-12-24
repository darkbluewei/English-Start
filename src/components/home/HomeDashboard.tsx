import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  Edit3,
  FileText,
  Flame,
  Gamepad2,
  Lock,
  MessageCircle,
  Mic,
  Sliders,
  Sparkles,
  Star,
  Target,
  Trophy,
  Unlock,
  Upload,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { LearningGoal, NavTab, UserProfile } from '../../types';
import { VOCAB_WORDS } from '../../data/vocabData';
import { PHRASES_DATA } from '../../data/phrasesData';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { SPEAKING_SCENARIOS } from '../../data/scenariosData';
import { NATURAL_SPEECH_ITEMS } from '../../data/naturalSpeechData';
import { FAMOUS_SPEECHES_DATA } from '../../data/speechesData';
import { diffLocalCalendarDays, getGoalLabel, getTodayStr } from '../../utils/storage';
import { getLevelStatus, getUserBadges, MAX_DAILY_LINGO_HINTS } from '../../utils/gamification';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { playClickSound } from '../../utils/soundEffects';
import { LingoBuddy } from '../common/LingoBuddy';
import { RippleButton } from '../common/FeedbackEffects';
import { DailyAiQuoteCard } from '../common/DailyAiQuoteCard';

interface HomeDashboardProps {
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSetProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenOnboarding: () => void;
  onOpenLearningPathSettings: () => void;
  onRetakeDiagnostic: () => void;
  onOpenVoiceSettings?: () => void;
  onStartComeback?: () => void;
  onDismissComeback?: () => void;
  activeLingoHint?: { zh: string; en: string } | null;
  onRequestLingoHint?: () => void;
  onOpenImportModal?: () => void;
}

const GOALS: LearningGoal[] = ['旅行', '日常交流', '职场', '考试', '兴趣'];

interface LevelConfig {
  level: number;
  title: string;
  desc: string;
  emoji: string;
  tab: NavTab;
  accentBg: string;
  accentText: string;
  nodeBg: string;
}

const LEVEL_MAP: LevelConfig[] = [
  { level: 1, title: '英语字母与发音入门', desc: '26个字母笔画、发音与配对', emoji: '🔤', tab: 'alphabet', accentBg: 'bg-blue-50 dark:bg-blue-950/60', accentText: 'text-blue-700 dark:text-blue-300', nodeBg: 'bg-blue-600' },
  { level: 2, title: '自然拼读与基础发音', desc: '15大组合规则与拼读机器人', emoji: '🤖', tab: 'phonics', accentBg: 'bg-violet-50 dark:bg-violet-950/60', accentText: 'text-violet-700 dark:text-violet-300', nodeBg: 'bg-violet-600' },
  { level: 3, title: `高频单词 ${VOCAB_WORDS.length} 词 · 12大主题通关包`, desc: '12大真实场景闭环包 · 双例句与搭配 · 语法与口语挑战', emoji: '📘', tab: 'vocab', accentBg: 'bg-emerald-50 dark:bg-emerald-950/60', accentText: 'text-emerald-700 dark:text-emerald-300', nodeBg: 'bg-emerald-600' },
  { level: 4, title: `高频短语 ${PHRASES_DATA.length} 句 · 3大语体`, desc: '正式/中性/随意 3 版本 · 语气回答 · 3轮微对话与避坑', emoji: '💬', tab: 'phrases', accentBg: 'bg-orange-50 dark:bg-orange-950/60', accentText: 'text-orange-700 dark:text-orange-300', nodeBg: 'bg-orange-500' },
  { level: 5, title: '零基础语法图解', desc: `${GRAMMAR_TOPICS.length}个句型积木动态拼装`, emoji: '🧩', tab: 'grammar', accentBg: 'bg-sky-50 dark:bg-sky-950/60', accentText: 'text-sky-700 dark:text-sky-300', nodeBg: 'bg-sky-600' },
  { level: 6, title: '口语中心与角色扮演', desc: `${SPEAKING_SCENARIOS.length}场景 · 影子跟读 · 角色扮演 · 跟读打分参考`, emoji: '🎙️', tab: 'speaking', accentBg: 'bg-rose-50 dark:bg-rose-950/60', accentText: 'text-rose-700 dark:text-rose-300', nodeBg: 'bg-rose-600' },
  { level: 7, title: '科学记忆与复习系统', desc: '5大状态 · 遗忘曲线 · 主动回忆', emoji: '🧠', tab: 'review', accentBg: 'bg-indigo-50 dark:bg-indigo-950/60', accentText: 'text-indigo-700 dark:text-indigo-300', nodeBg: 'bg-indigo-600' },
  { level: 8, title: '互动游戏中心', desc: '11款趣味闯关 + 每日10题挑战赛', emoji: '🎮', tab: 'games', accentBg: 'bg-amber-50 dark:bg-amber-950/60', accentText: 'text-amber-700 dark:text-amber-300', nodeBg: 'bg-amber-500' },
];

const FLOATING_BUBBLES = [
  { word: 'Hello!', zh: '你好', posClass: 'top-3 left-3', animClass: 'animate-float-slow' },
  { word: 'Thank you!', zh: '谢谢', posClass: 'top-4 right-3', animClass: 'animate-float-delayed' },
  { word: 'Good job!', zh: '干得好', posClass: 'bottom-4 left-4', animClass: 'animate-float-delayed' },
  { word: 'Ready?', zh: '准备好了吗', posClass: 'bottom-3 right-4', animClass: 'animate-float-slow' },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  onUpdateProfile,
  onSetProfile,
  onNavigate,
  onOpenOnboarding,
  onOpenLearningPathSettings,
  onRetakeDiagnostic,
  onOpenVoiceSettings,
  onStartComeback,
  onDismissComeback,
  activeLingoHint,
  onRequestLingoHint,
  onOpenImportModal,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile.nickname);
  const [heroImgErr, setHeroImgErr] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const todayStr = getTodayStr();
  const lastActive = profile.lastActiveDate || todayStr;
  const liveDiffDays = diffLocalCalendarDays(lastActive, todayStr);
  const persistedComebackPending =
    profile.comebackPromptDate === todayStr &&
    profile.comebackCompletedDate !== todayStr &&
    (profile.comebackGapDays || 0) >= 3;
  const isInactiveLong = persistedComebackPending || liveDiffDays >= 3;
  const gapDaysShown = Math.max(3, profile.comebackGapDays || liveDiffDays);
  const dailyTargetMinutes = profile.dailyTimeMinutes || 10;
  const dailyTargetWords = Math.max(3, Math.round(dailyTargetMinutes / 2));

  const TOMORROW_PREVIEW_BY_GOAL: Record<LearningGoal, string> = {
    旅行: '机场值机、问路与酒店入住核心口语',
    日常交流: '超市购物、点单与好友约见实用对话',
    职场: '职场确认进度、礼貌请教与日常沟通',
    考试: '核心词高频搭配、音节辨音与句子听写',
    兴趣: '咖啡点心、日常表达与经典演讲片段',
  };

  const levelStatus = getLevelStatus(profile.xp);
  const badges = getUserBadges(profile);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const hintsUsedToday =
    profile.lingoHintsDate === todayStr ? profile.lingoHintsUsedToday || 0 : 0;
  const hintsRemaining = Math.max(0, MAX_DAILY_LINGO_HINTS - hintsUsedToday);

  const totalVocabCount = VOCAB_WORDS.length + (profile.customVocabWords || []).length;
  const totalPhraseCount = PHRASES_DATA.length + (profile.customPhrases || []).length;

  const learnedWordsCount = Object.values(profile.srsRecords).filter(
    (r) => r.type === 'vocab'
  ).length;
  const masteredPhrasesCount = Object.values(profile.srsRecords).filter(
    (r) => r.type === 'phrase' && (r.mastery >= 2 || r.correctCount >= 2)
  ).length;
  const accuracy =
    profile.totalAttempts > 0
      ? Math.round((profile.totalCorrectAnswers / profile.totalAttempts) * 100)
      : 100;

  const dailyItems = [
    {
      key: 'reviewDone' as const,
      title: '科学复习旧词',
      sub: '巩固大脑记忆痕迹',
      done: profile.dailyPlan.reviewDone,
      tab: 'review' as NavTab,
      icon: Brain,
    },
    {
      key: 'newWordsDone' as const,
      title: `学习 ${dailyTargetWords} 个新单词`,
      sub: '翻卡与听音识词',
      done: profile.dailyPlan.newWordsDone,
      tab: 'vocab' as NavTab,
      icon: BookOpen,
    },
    {
      key: 'speakingDone' as const,
      title: '开口跟读 1 段对话',
      sub: '慢速带练建立语感',
      done: profile.dailyPlan.speakingDone,
      tab: 'speaking' as NavTab,
      icon: Mic,
    },
    {
      key: 'gameDone' as const,
      title: '玩 1 局趣味小游戏',
      sub: '轻松巩固今日所学',
      done: profile.dailyPlan.gameDone,
      tab: 'games' as NavTab,
      icon: Gamepad2,
    },
  ];

  const completedPlanCount = dailyItems.filter((i) => i.done).length;

  const handleSaveProfile = () => {
    playClickSound(profile.soundEnabled);
    onUpdateProfile({ nickname: draftName.trim() || '英语探索者' });
    setEditingProfile(false);
  };

  return (
    <div className="space-y-8">
      {isInactiveLong && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl shrink-0">🌱</span>
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                距离上次学习已过 {gapDaysShown} 天 · 欢迎回来，{profile.nickname}！
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                不用从头补作业！开启 <strong className="font-bold">2 分钟轻量回归模式</strong>，先轻松复习 4 张熟词卡就能找回语感。
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <RippleButton
              type="button"
              onClick={() => (onStartComeback ? onStartComeback() : onNavigate('review'))}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
            >
              开始 2 分钟微学习
            </RippleButton>
            {onDismissComeback && (
              <button
                type="button"
                onClick={onDismissComeback}
                className="min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-900/50 cursor-pointer"
              >
                今天先跳过
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* 1. Welcome Hero with soft gradient & floating clickable English word bubbles */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-gradient-to-br from-white via-sky-50/70 to-amber-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                你好，{profile.nickname} · {levelStatus.current.emoji} Lv.{levelStatus.current.level}{' '}
                {levelStatus.current.enTitle}（{levelStatus.current.zhTitle}） · 目标：{getGoalLabel(profile.goal)}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 mt-2 tracking-tight text-balance">
                从零开始，开口说英语
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-xl">
                每天 {dailyTargetMinutes} 分钟，用动画、游戏和科学记忆法学会英语。不用怕犯错，跟着示范慢慢读，你很快就能听懂并说出第一句地道英文！
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <RippleButton
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    onNavigate(
                      profile.recommendedStart === 6
                        ? 'speaking'
                        : profile.recommendedStart === 3
                        ? 'vocab'
                        : 'alphabet'
                    );
                  }}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>继续学习（推荐关卡 {profile.recommendedStart}）</span>
                  <ArrowRight className="w-4 h-4" />
                </RippleButton>

                <RippleButton
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    onNavigate('memory');
                  }}
                  className="min-h-[48px] px-5 py-3 rounded-2xl bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-100 dark:hover:bg-violet-900/60 text-violet-800 dark:text-violet-200 border border-violet-200/70 dark:border-violet-800 font-semibold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Brain className="w-4 h-4" />
                  <span>查看科学记忆法</span>
                </RippleButton>

                {onOpenImportModal && (
                  <RippleButton
                    type="button"
                    onClick={() => {
                      playClickSound(profile.soundEnabled);
                      onOpenImportModal();
                    }}
                    className="min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-2 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                  >
                    <Upload className="w-4 h-4" />
                    <span>导入单词 / 短语</span>
                  </RippleButton>
                )}
              </div>

              {/* Nickname & Goal Interactive Bar */}
              <div className="rounded-2xl bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {editingProfile ? (
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        placeholder="输入昵称"
                        maxLength={18}
                        className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleSaveProfile}
                        className="min-h-[40px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        保存
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-semibold">昵称：{profile.nickname}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftName(profile.nickname);
                          setEditingProfile(true);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-blue-700 dark:text-blue-400 hover:underline px-2 py-1 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>修改</span>
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenVoiceSettings && (
                      <button
                        type="button"
                        onClick={onOpenVoiceSettings}
                        className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/60 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> 音色与语音模块
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onOpenLearningPathSettings}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" /> 路径与目标设置
                    </button>
                    <button
                      type="button"
                      onClick={onOpenOnboarding}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 px-2 py-1 cursor-pointer"
                    >
                      重温 60 秒引导
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                    <Target className="w-3.5 h-3.5" /> 学习目标：
                  </span>
                  {GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        playClickSound(profile.soundEnabled);
                        onUpdateProfile({ goal: g });
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        profile.goal === g
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Illustration + Interactive Floating English Word Bubbles */}
          <div className="lg:col-span-5 relative bg-orange-50/40 dark:bg-slate-950/40 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden min-h-[250px]">
            {!heroImgErr ? (
              <img
                src="/src/assets/images/planet_hero_banner_1795366786238.jpg"
                alt="零基础英语口语星球学习地图插画"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgErr(true)}
                className="w-full h-full object-cover dark:opacity-90"
              />
            ) : (
              <div className="p-8 text-center">
                <div className="text-6xl mb-3">🪐</div>
                <p className="font-bold text-slate-800 dark:text-slate-200">English Start Planet</p>
              </div>
            )}

            {/* Floating clickable English word bubbles */}
            {FLOATING_BUBBLES.map((b) => (
              <button
                key={b.word}
                type="button"
                onClick={() => {
                  playClickSound(profile.soundEnabled);
                  speakEnglish(b.word, { rate: 'normal' });
                }}
                className={`absolute ${b.posClass} ${b.animClass} rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700 px-3 py-1.5 shadow-md hover:scale-105 transition-transform inline-flex items-center gap-1.5 cursor-pointer`}
                title={`点击朗读：${b.word}`}
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{b.word}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{b.zh}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 2. Stats Panel (5 Metrics) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        aria-label="学习数据面板"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">已接触单词数</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {learnedWordsCount}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {totalVocabCount}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">稳固掌握短语</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {masteredPhrasesCount}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {totalPhraseCount}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-500" /> 连续学习天数
            </p>
            <p className="text-2xl font-bold text-orange-600 dark:text-orange-400 mt-1 tabular-nums">
              {profile.streakDays}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">天</span>
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">答题正确率</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
              {accuracy}%
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">已开口实练</p>
            <p className="text-2xl font-bold text-violet-700 dark:text-violet-400 mt-1 tabular-nums">
              {profile.totalSpeakingCount}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">次</span>
            </p>
          </div>
        </div>
      </motion.section>

      {/* 2.5 AI 每日励志金句 */}
      <DailyAiQuoteCard profile={profile} onUpdateProfile={onSetProfile} />

      {/* 3. Today's 5-Minute Plan + Lingo Buddy */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                今日 {dailyTargetMinutes} 分钟计划
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                目标：{getGoalLabel(profile.goal)} · 每天完成这 4 件小事，轻松养成英语语感
              </p>
            </div>
            <span className="text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
              {completedPlanCount} / 4 已完成
            </span>
          </div>

          {completedPlanCount === 4 && (
            <div className="mb-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-100">今日 4 项计划全部达成！🎉</p>
                  <p className="text-[11px] text-emerald-50 mt-0.5">
                    获得全勤打卡奖励。明日预告：“{TOMORROW_PREVIEW_BY_GOAL[profile.goal]}”。
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-xl bg-white/20 shrink-0">
                🌟 3 连击
              </span>
            </div>
          )}

          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${(completedPlanCount / 4) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dailyItems.map((item) => {
              const Icon = item.icon;
              return (
                <RippleButton
                  key={item.key}
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    onNavigate(item.tab);
                  }}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.015] cursor-pointer min-h-[64px] ${
                    item.done
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 hover:border-blue-300'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      item.done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.sub}</p>
                  </div>
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                  )}
                </RippleButton>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <LingoBuddy
            message={
              completedPlanCount === 4
                ? `太厉害了 ${profile.nickname}！你完成了今日全部计划，坚持就是最大的胜利！`
                : `记住哦，零基础学口语不需要一下子背 100 个词！点一点“慢速读”或“逐词读”，跟着嘴巴动起来最重要。`
            }
            englishTip="Practice makes perfect!"
            mood={completedPlanCount === 4 ? 'celebrate' : activeLingoHint ? 'tip' : 'cheer'}
            hintsRemaining={hintsRemaining}
            activeHint={activeLingoHint}
            onRequestHint={onRequestLingoHint}
            className="h-full"
          />

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <span>{levelStatus.current.emoji}</span>
              <span className="font-bold">
                Lv.{levelStatus.current.level} {levelStatus.current.enTitle}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-orange-600 dark:text-orange-400 font-semibold tabular-nums">
                连击 {profile.currentCombo || 0} 题
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
                徽章 {unlockedBadgesCount}/{badges.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              查看等级与徽章 →
            </button>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-blue-100 font-medium">不知道怎么记住单词？</p>
              <p className="text-base font-bold mt-0.5">看看科学记忆方法实验室</p>
            </div>
            <RippleButton
              type="button"
              onClick={() => {
                playClickSound(profile.soundEnabled);
                onNavigate('memory');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-blue-700 font-semibold text-xs whitespace-nowrap shrink-0 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              立即体验
            </RippleButton>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-emerald-100 font-medium">从背单词升级为场景实战！</p>
              <p className="text-base font-bold mt-0.5">12 大真实主题场景通关包</p>
            </div>
            <RippleButton
              type="button"
              onClick={() => {
                playClickSound(profile.soundEnabled);
                onNavigate('vocab');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-emerald-800 font-semibold text-xs whitespace-nowrap shrink-0 hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              进入通关包
            </RippleButton>
          </div>
        </div>
      </motion.section>

      {/* 4. Winding Path-Style Learning Map (8 Levels) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">星际闯关路径图 · 8 大关卡</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              沿着星际航道一步步解锁奖杯与星星，完成任意关卡都会点亮航道节点
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="tabular-nums">累计能量：{profile.xp} XP</span>
          </div>
        </div>

        {/* Path Container */}
        <div className="relative rounded-3xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-8">
          {/* Center vertical dashed path on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-12 bottom-12 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-blue-200 dark:border-slate-700"
          />

          <div className="space-y-5 md:space-y-6 relative">
            {LEVEL_MAP.map((item, idx) => {
              const state = profile.levels[item.level] || { unlocked: true, stars: 0, progress: 0 };
              const isUnlocked = state.unlocked;
              const isCompleted = state.progress >= 75 || state.stars === 3;
              const isRecommended = profile.recommendedStart === item.level;
              const isLeft = idx % 2 === 0;

              return (
                <div
                  key={item.level}
                  className={`relative flex flex-col md:flex-row items-center gap-3 md:gap-0 ${
                    isLeft ? 'md:justify-start' : 'md:justify-end'
                  }`}
                >
                  {/* Center Milestone Node on Desktop */}
                  <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex-col items-center">
                    <div
                      className={`w-11 h-11 rounded-full border-4 border-white dark:border-slate-900 shadow-sm flex items-center justify-center text-white font-extrabold text-sm tabular-nums ${
                        isCompleted
                          ? 'bg-amber-500'
                          : isUnlocked
                          ? item.nodeBg
                          : 'bg-slate-400'
                      }`}
                    >
                      {isCompleted ? <Trophy className="w-5 h-5" /> : item.level}
                    </div>
                  </div>

                  {/* Connector Arm on Desktop */}
                  <div
                    aria-hidden="true"
                    className={`hidden md:block absolute top-1/2 -translate-y-1/2 w-[calc(50%-2.5rem)] max-w-[3.5rem] border-t-2 border-dashed border-blue-200 dark:border-slate-700 ${
                      isLeft ? 'right-1/2 mr-5' : 'left-1/2 ml-5'
                    }`}
                  />

                  {/* Level Card */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -2 }}
                    className={`w-full md:w-[calc(50%-3.5rem)]`}
                  >
                    <RippleButton
                      type="button"
                      onClick={() => {
                        playClickSound(profile.soundEnabled);
                        if (!isUnlocked) {
                          onUpdateProfile({
                            levels: {
                              ...profile.levels,
                              [item.level]: { ...state, unlocked: true },
                            },
                          });
                        }
                        onNavigate(item.tab);
                      }}
                      className={`w-full group rounded-3xl border p-5 text-left transition-all flex flex-col justify-between cursor-pointer shadow-xs ${
                        isCompleted
                          ? 'bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-emerald-950/20 border-amber-300 dark:border-amber-700/70'
                          : isRecommended
                          ? 'bg-white dark:bg-slate-900 border-blue-400 dark:border-blue-600 ring-2 ring-blue-500/15'
                          : isUnlocked
                          ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                          : 'bg-slate-100/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${item.accentText}`}>
                            第 0{item.level} 关
                          </span>
                          {isRecommended && !isCompleted && (
                            <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                              · 推荐起点
                            </span>
                          )}
                          {isCompleted && (
                            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                              · 已通关 🏆
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= state.stars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-start gap-3.5">
                        <motion.div
                          animate={{ y: [0, -2, 0] }}
                          transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.2 }}
                          className={`w-12 h-12 rounded-2xl ${item.accentBg} flex items-center justify-center text-2xl shrink-0`}
                        >
                          {isCompleted ? '🏆' : item.emoji}
                        </motion.div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            {isUnlocked ? (
                              <>
                                <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>已解锁</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                                <span>点击解锁</span>
                              </>
                            )}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{state.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCompleted ? 'bg-amber-500' : 'bg-blue-600'
                            }`}
                            style={{ width: `${state.progress}%` }}
                          />
                        </div>
                      </div>
                    </RippleButton>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 5. Featured Deep-Dive Labs (Natural Speech, Speeches, Slang/Idioms, Ebbinghaus) */}
      <section aria-label="专题精读与进阶实验室" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              专题精读与语感进阶实验室
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              自然口语与听力解码 · 艾宾浩斯遗忘曲线 · 名人演讲精读 · 俚语习语与市井粗俗避坑
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('natural_speech');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 p-5 text-left transition-all cursor-pointer space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-bold text-sky-700 dark:text-sky-400">零基础听力解码</span>
              <span className="tabular-nums">
                {(profile.completedNaturalSpeechIds || []).length}/{NATURAL_SPEECH_ITEMS.length} 课
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              自然口语与听力解码
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              破解缩约、基础连读、弱读节奏与词块停顿，听懂日常对话，不必追求快语速。
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('speeches');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 p-5 text-left transition-all cursor-pointer space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-bold text-indigo-700 dark:text-indigo-400">名人演讲精读</span>
              <span className="tabular-nums">
                {(profile.completedSpeeches || []).length}/{FAMOUS_SPEECHES_DATA.length} 篇
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              5 篇完整原文 + 5 篇现代金句节选
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              包含林肯《葛底斯堡演说》等 5 篇公有领域完整全文，以及乔布斯等现代名篇版权节选精讲。
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('slang');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-600 p-5 text-left transition-all cursor-pointer space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-bold text-orange-700 dark:text-orange-400">真实街区语体边界</span>
              <span className="tabular-nums">
                {(profile.masteredSlangIds || []).length} 已掌握
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              俚语、习语与市井粗俗避坑
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              听懂电影和街头的地道表达，明确粗俗与冒犯边界，并配礼貌安全替代句对比。
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('memory');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 p-5 text-left transition-all cursor-pointer space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-bold text-blue-700 dark:text-blue-400">艾宾浩斯遗忘曲线</span>
              <span className="tabular-nums">
                {Object.keys(profile.srsRecords || {}).length} 词追踪中
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              交互式曲线模拟与记忆分布
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              动态查看 0–30 天遗忘对比与个人 6 大间隔阶段词条分布，精准安排复习。
            </p>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('materials');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600 p-5 text-left transition-all cursor-pointer flex items-start gap-3.5"
          >
            <div className="w-11 h-11 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-teal-700 dark:text-teal-400">生活识读 + 救急表达</p>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                真实生活材料（菜单/营业时间/车票/小票/聊天）与“用简单词说”
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                直接看懂生活里的英文菜单、时刻表与小票；忘记生词时用 thing / place / like 等简单词也能聊清楚。
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(profile.soundEnabled);
              onNavigate('notebook');
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 p-5 text-left transition-all cursor-pointer flex items-start gap-3.5"
          >
            <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
              <BookMarked className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-blue-700 dark:text-blue-400">
                个人本地积累（{(profile.customExpressions || []).length} 条）
              </p>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                我的英语表达本（无需填真实个人信息）
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                把你最常想说的英文短句存进本地笔记本，支持一键听读、跟读练习与导出备份。
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Quick shortcut footer */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-5 h-5 text-orange-500 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            想直接查高频实用短语、测试起点或管理错题？可随时快捷进入：
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RippleButton
            type="button"
            onClick={() => onNavigate('phrases')}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-800 dark:text-orange-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {totalPhraseCount}句日常口语
          </RippleButton>
          {onOpenImportModal && (
            <RippleButton
              type="button"
              onClick={onOpenImportModal}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              📥 导入单词 / 短语
            </RippleButton>
          )}
          <RippleButton
            type="button"
            onClick={() => onNavigate('speaking')}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            影子跟读与角色扮演
          </RippleButton>
          <RippleButton
            type="button"
            onClick={onRetakeDiagnostic}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-800 dark:text-blue-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            重新评估起点
          </RippleButton>
          <RippleButton
            type="button"
            onClick={() => onNavigate('progress')}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            错题与进度
          </RippleButton>
        </div>
      </section>
    </div>
  );
};
