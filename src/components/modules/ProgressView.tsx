import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Brain,
  CheckCircle2,
  Database,
  Download,
  Flame,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  TrendingUp,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PHRASES_DATA } from '../../data/phrasesData';
import { VOCAB_WORDS } from '../../data/vocabData';
import { NATURAL_SPEECH_ITEMS } from '../../data/naturalSpeechData';
import { NavTab, SRSStatus, UserProfile } from '../../types';
import {
  SRS_STATUS_META,
  exportProfileBackup,
  getDateOffsetStr,
  getItemAccuracy,
  getLocalStorageStats,
  getSRSStatus,
  getTodayStr,
  importProfileBackup,
} from '../../utils/storage';
import { getLevelStatus, getUserBadges } from '../../utils/gamification';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText } from '../../utils/answerMatching';
import { OfflineCapabilityPanel } from '../common/OfflineIndicator';
import { RippleButton } from '../common/FeedbackEffects';
import { AudioControls } from '../common/AudioButton';

interface ProgressViewProps {
  profile: UserProfile;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
  onToggleAiDailyQuote?: () => void;
  onClearMistake: (id: string) => void;
  onImportProfile: (restored: UserProfile) => void;
  onResetAll: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenVoiceSettings?: () => void;
  onOpenImportModal?: () => void;
}

const STATUS_KEYS: SRSStatus[] = ['mastered', 'familiar', 'learning', 'relearn', 'new'];

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  onToggleSound,
  onToggleDarkMode,
  onToggleAiDailyQuote,
  onClearMistake,
  onImportProfile,
  onResetAll,
  onNavigate,
  onOpenVoiceSettings,
  onOpenImportModal,
}) => {
  const [showClearModal, setShowClearModal] = useState(false);
  const [clearStep2Checked, setClearStep2Checked] = useState(false);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const storageStats = useMemo(() => getLocalStorageStats(profile), [profile]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const learnedVocabIds = Object.entries(profile.srsRecords)
    .filter(([, rec]) => rec.type === 'vocab')
    .map(([id]) => id);
  const learnedPhraseIds = Object.entries(profile.srsRecords)
    .filter(([, rec]) => rec.type === 'phrase')
    .map(([id]) => id);

  const accuracy =
    profile.totalAttempts > 0
      ? Math.round((profile.totalCorrectAnswers / profile.totalAttempts) * 100)
      : 100;

  const allVocab = useMemo(
    () => [...VOCAB_WORDS, ...(profile.customVocabWords || [])],
    [profile.customVocabWords]
  );
  const allPhrases = useMemo(
    () => [...PHRASES_DATA, ...(profile.customPhrases || [])],
    [profile.customPhrases]
  );

  // 5-status counts across all learned + unlearned items
  const statusSummary = useMemo(() => {
    const counts: Record<SRSStatus, number> = {
      new: 0,
      learning: 0,
      familiar: 0,
      mastered: 0,
      relearn: 0,
    };
    const allIds = [
      ...allVocab.map((w) => w.id),
      ...allPhrases.map((p) => p.id),
      ...NATURAL_SPEECH_ITEMS.map((n) => n.id),
    ];
    for (const id of allIds) {
      const st = getSRSStatus(profile.srsRecords[id]);
      counts[st] += 1;
    }
    return counts;
  }, [profile.srsRecords, allVocab, allPhrases]);

  // Stage breakdown by SRS interval [0, 1, 3, 7, 14, 30]
  const intervalStageCounts = useMemo(() => {
    const stages = [0, 0, 0, 0, 0, 0];
    for (const rec of Object.values(profile.srsRecords)) {
      const idx = Math.max(0, Math.min(5, rec.intervalIndex));
      stages[idx] += 1;
    }
    return stages;
  }, [profile.srsRecords]);

  // Last 7 days daily review counts
  const last7DaysReviews = useMemo(() => {
    const list: { date: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dStr = getDateOffsetStr(i);
      const count = profile.dailyReviewCounts?.[dStr] || 0;
      list.push({
        date: dStr,
        label: i === 0 ? '今天' : dStr.slice(5),
        count,
      });
    }
    return list;
  }, [profile.dailyReviewCounts]);

  const maxDailyReview = Math.max(5, ...last7DaysReviews.map((d) => d.count));

  // Weak words list (from SRS records with relearn/errors or low accuracy)
  const weakWordsList = useMemo(() => {
    return Object.values(profile.srsRecords)
      .filter((r) => {
        const st = getSRSStatus(r);
        return st === 'relearn' || r.wrongCount > 0 || getItemAccuracy(r) < 80;
      })
      .sort((a, b) => {
        const aRe = getSRSStatus(a) === 'relearn' ? 1 : 0;
        const bRe = getSRSStatus(b) === 'relearn' ? 1 : 0;
        if (aRe !== bRe) return bRe - aRe;
        return b.wrongCount - a.wrongCount || getItemAccuracy(a) - getItemAccuracy(b);
      })
      .slice(0, 10)
      .map((rec) => {
        const wordObj = allVocab.find((w) => w.id === rec.id);
        const phraseObj = allPhrases.find((p) => p.id === rec.id);
        const nsObj = NATURAL_SPEECH_ITEMS.find((n) => n.id === rec.id);
        return {
          rec,
          status: getSRSStatus(rec),
          acc: getItemAccuracy(rec),
          en: wordObj
            ? wordObj.word
            : phraseObj
            ? phraseObj.en
            : nsObj
            ? nsObj.standardWrittenSentence
            : rec.id,
          zh: wordObj ? wordObj.meaning : phraseObj ? phraseObj.zh : nsObj ? nsObj.zhMeaning : '',
          emoji: wordObj ? wordObj.emoji : nsObj ? '👂' : '💬',
          ipa: wordObj ? wordObj.ipa : phraseObj?.ipa || nsObj?.ipaComparison.natural || '',
        };
      });
  }, [profile.srsRecords, allVocab, allPhrases]);

  const levelStatus = useMemo(() => getLevelStatus(profile.xp), [profile.xp]);
  const badges = useMemo(() => getUserBadges(profile), [profile]);
  const unlockedBadgeCount = badges.filter((b) => b.unlocked).length;

  const recentWords = learnedVocabIds
    .slice(0, 12)
    .map((id) => allVocab.find((w) => w.id === id))
    .filter(Boolean);

  const recentPhrases = learnedPhraseIds
    .slice(0, 8)
    .map((id) => allPhrases.find((p) => p.id === id))
    .filter(Boolean);

  const handleExportJson = () => {
    const json = exportProfileBackup(profile);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `english-start-backup-${getTodayStr()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupMsg({ ok: true, text: '已成功导出完整学习与复习进度 JSON 备份文件！' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importProfileBackup(content);
      if (result.ok === true) {
        onImportProfile(result.profile);
        setBackupMsg({ ok: true, text: `恢复成功！已导入「${result.profile.nickname}」的复习与学习记录。` });
      } else {
        setBackupMsg({ ok: false, text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            个人学习档案 · localStorage 自动保存
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {profile.nickname} 的学习进度与记忆曲线
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RippleButton
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {profile.darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
            <span>{profile.darkMode ? '夜间护眼模式' : '日间明亮模式'}</span>
          </RippleButton>

          <RippleButton
            type="button"
            onClick={onToggleSound}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {profile.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span>音效：{profile.soundEnabled ? '已开启' : '已静音'}</span>
          </RippleButton>
        </div>
      </div>

      {/* XP Level & Habit Card */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5 shadow-xs">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shrink-0">
            {levelStatus.current.emoji}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-100">
              Lv.{levelStatus.current.level} · {levelStatus.current.abilityTitle}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold truncate">
              {levelStatus.current.enTitle} · {levelStatus.current.zhTitle}
            </h3>
            <p className="text-xs text-blue-100 mt-0.5">{levelStatus.current.abilityDesc}</p>
          </div>
        </div>

        <div className="w-full sm:w-64 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="tabular-nums">当前经验：{profile.xp} XP</span>
            <span className="text-blue-100 tabular-nums">
              {levelStatus.next
                ? `距 ${levelStatus.next.enTitle} 还差 ${levelStatus.xpNeededForNext} XP`
                : '已达最高领航等级'}
            </span>
          </div>
          <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-300 rounded-full transition-all duration-300"
              style={{ width: `${levelStatus.progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-blue-100 tabular-nums">
            当前连击：{profile.currentCombo || 0} 题 · 历史最高连击：{profile.bestCombo || 0} 题
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">学习能量</p>
          <p className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
            {profile.xp}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">连续打卡</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400 mt-1 tabular-nums inline-flex items-center gap-1">
            <Flame className="w-5 h-5" /> {profile.streakDays} 天
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">已接触单词</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {learnedVocabIds.length}{' '}
            <span className="text-xs font-normal text-slate-400">/ {allVocab.length}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">稳固掌握 (较熟/掌握)</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {statusSummary.mastered + statusSummary.familiar}{' '}
            <span className="text-xs font-normal text-slate-400">
              （掌握 {statusSummary.mastered} · 较熟 {statusSummary.familiar}）
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">已开口实练</p>
          <p className="text-2xl font-bold text-violet-700 dark:text-violet-400 mt-1 tabular-nums">
            {profile.totalSpeakingCount} 次
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">答题正确率</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {accuracy}%
          </p>
        </div>
      </div>

      {/* Natural Speech Separated Listening vs Expression Tracking */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-sky-700 dark:text-sky-400">
            自然口语与听力解码 · 听力与表达分开记录（不生成虚假连读评分）
          </p>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            已完成 {(profile.completedNaturalSpeechIds || []).length} / {NATURAL_SPEECH_ITEMS.length} 课 · 收藏 {(profile.bookmarkedNaturalSpeech || []).length} 项
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            听力还原练习：{profile.naturalListeningCorrect || 0}/{profile.naturalListeningAttempts || 0} · 按词块跟读：{profile.naturalExpressionPracticeCount || 0} 次 · 连读准确度：尚未评估
          </p>
        </div>
        <RippleButton
          type="button"
          onClick={() => onNavigate('natural_speech')}
          className="min-h-[40px] px-4 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
        >
          进入听力解码 →
        </RippleButton>
      </div>

      {/* Memory Curve Diagram & Daily Review Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Ebbinghaus vs SRS Memory Curve */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                间隔重复记忆曲线示意图
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                对比“不复习遗忘曲线”与“科学间隔复习巩固曲线（当天→1→3→7→14→30天）”
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              去今日复习 →
            </button>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4">
            <svg viewBox="0 0 600 210" className="w-full h-auto overflow-visible" role="img" aria-label="艾宾浩斯记忆曲线与间隔重复对比图">
              {/* Grid lines */}
              {[30, 80, 130, 175].map((y, idx) => (
                <line
                  key={idx}
                  x1="40"
                  y1={y}
                  x2="580"
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  strokeDasharray="4 4"
                />
              ))}
              {/* Y-Axis Labels */}
              <text x="8" y="34" className="fill-slate-400 text-[10px]">100%</text>
              <text x="12" y="84" className="fill-slate-400 text-[10px]">70%</text>
              <text x="12" y="134" className="fill-slate-400 text-[10px]">40%</text>
              <text x="12" y="179" className="fill-slate-400 text-[10px]">20%</text>

              {/* Dashed Forgetting Curve (No Review) */}
              <path
                d="M 45 30 Q 105 125, 165 140 T 300 162 T 565 174"
                fill="none"
                stroke="#f97316"
                strokeWidth="2.5"
                strokeDasharray="6 5"
              />

              {/* Solid SRS Retention Sawtooth-to-High Curve */}
              <path
                d="M 45 30 L 95 70 L 110 34 L 185 68 L 200 32 L 295 62 L 310 31 L 415 54 L 430 30 L 565 40"
                fill="none"
                stroke="#10b981"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Review Nodes */}
              {[
                { x: 45, y: 30, label: '当天' },
                { x: 110, y: 34, label: '1天' },
                { x: 200, y: 32, label: '3天' },
                { x: 310, y: 31, label: '7天' },
                { x: 430, y: 30, label: '14天' },
                { x: 565, y: 40, label: '30天' },
              ].map((pt, i) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="5.5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y="198"
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold"
                  >
                    {pt.label} ({intervalStageCounts[i]})
                  </text>
                </g>
              ))}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-emerald-500 inline-block" /> 间隔重复复习曲线（留存率 85%+）
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 border-t-2 border-dashed border-orange-500 inline-block" /> 不复习自然遗忘曲线
                </span>
              </div>
              <span className="text-slate-400">括号内为各阶段当前卡片数</span>
            </div>
          </div>

          {/* 5 SRS Status Pills Breakdown */}
          <div className="grid grid-cols-5 gap-2">
            {STATUS_KEYS.map((st) => {
              const meta = SRS_STATUS_META[st];
              return (
                <div
                  key={st}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-700 p-2 text-center"
                >
                  <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {statusSummary[st]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Daily Review Count Chart */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              最近 7 天每日复习数量
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              今日已复习{' '}
              <strong className="text-blue-700 dark:text-blue-400">
                {last7DaysReviews[last7DaysReviews.length - 1]?.count || 0}
              </strong>{' '}
              条内容
            </p>
          </div>

          <div className="flex items-end justify-between gap-2 h-40 pt-4 pb-1 px-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
            {last7DaysReviews.map((d) => {
              const heightPct = Math.max(8, Math.round((d.count / maxDailyReview) * 100));
              const isToday = d.label === '今天';
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {d.count}
                  </span>
                  <div className="w-full max-w-[32px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        isToday ? 'bg-blue-600' : 'bg-indigo-400/80 dark:bg-indigo-500/80'
                      }`}
                      style={{ height: `${d.count === 0 ? 6 : heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] ${
                      isToday ? 'font-bold text-blue-700 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* JSON Export & Import Backup */}
          <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800 p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              💾 本地学习数据备份（JSON 导出 / 导入恢复）
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              无需账号即可把所有学习进度、复习计划、错题本、收藏内容与设置导出为 JSON 文件，或从备份一键恢复。
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <RippleButton
                type="button"
                onClick={onOpenVoiceSettings}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> 切换美音/英音/系统音色
              </RippleButton>

              <RippleButton
                type="button"
                onClick={handleExportJson}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> 导出学习数据 (JSON)
              </RippleButton>

              <RippleButton
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> 导入学习数据
              </RippleButton>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="选择 JSON 备份文件"
              />
            </div>

            {backupMsg && (
              <p
                className={`text-xs font-semibold pt-1 ${
                  backupMsg.ok
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {backupMsg.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Weak Words List (SRS-driven) */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              薄弱词与需重学列表（{weakWordsList.length} 项）
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              系统根据遗忘次数和正确率自动筛选，建议优先进入「今日复习」加固
            </p>
          </div>
          <RippleButton
            type="button"
            onClick={() => onNavigate('review')}
            className="min-h-[40px] px-4 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            立即去科学复习
          </RippleButton>
        </div>

        {weakWordsList.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-5 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            暂无高错误率薄弱词！开始在单词卡或复习模块标记“没想起来”，系统会自动把它们集中到这里。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {weakWordsList.map(({ rec, status, acc, en, zh, emoji }) => {
              const meta = SRS_STATUS_META[status];
              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{emoji}</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {en}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {zh} · 正确率 {acc}%（对 {rec.correctCount} / 错 {rec.wrongCount}）
                    </p>
                  </div>
                  <AudioControls text={getPlayableEnglishText(en)} soundEnabled={profile.soundEnabled} compact />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Achievement Badges (8 Core Learning Habit Badges) */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              学习习惯与成长徽章（{unlockedBadgeCount} / {badges.length}）
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            所有奖励服务于长期语感养成，轻松积累即可点亮
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 text-left space-y-2 transition-transform hover:scale-[1.02] ${
                b.unlocked
                  ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{b.emoji}</span>
                {b.unlocked && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-200/80 dark:bg-amber-800 text-amber-900 dark:text-amber-100">
                    已点亮
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-bold">{b.title}</p>
                <p className="text-[11px] leading-snug opacity-85 mt-0.5">{b.desc}</p>
              </div>
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums">
                  <span>进度</span>
                  <span>{b.progressText}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      b.unlocked ? 'bg-amber-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${b.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mistake Notebook */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              错题本（{profile.mistakes.length} 条）
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              所有做错过的题目自动记录在这里，点一点可立即听发音巩固
            </p>
          </div>
          {profile.mistakes.length > 0 && (
            <RippleButton
              type="button"
              onClick={() => onNavigate('review')}
              className="min-h-[40px] px-4 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
            >
              去薄弱词复习
            </RippleButton>
          )}
        </div>

        {profile.mistakes.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            目前还没有错题记录，继续保持这份自信吧！
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {profile.mistakes.slice(0, 12).map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    出错 {m.count} 次 · {m.prompt}
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{m.expected}</p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300">{m.meaning}</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{m.tip}</p>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <RippleButton
                    type="button"
                    onClick={() => speakEnglish(getPlayableEnglishText(m.expected), { rate: 'slow' })}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-400 cursor-pointer"
                    aria-label="听发音"
                  >
                    <Volume2 className="w-4 h-4" />
                  </RippleButton>
                  <RippleButton
                    type="button"
                    onClick={() => onClearMistake(m.id)}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-emerald-600 cursor-pointer"
                    title="已掌握，移出错题本"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </RippleButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mastered Vocab & Phrases */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              最近学习的单词（已掌握 {statusSummary.mastered} 项）
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('vocab')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              继续学词 →
            </button>
          </div>
          {recentWords.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              还没有学习记录，去「学单词」翻几张卡片吧！
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentWords.map((w) => (
                <RippleButton
                  key={w!.id}
                  type="button"
                  onClick={() => speakEnglish(getPlayableEnglishText(w!.word), { rate: 'normal' })}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{w!.emoji}</span>
                  <span>{w!.word}</span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal">
                    {w!.meaning}
                  </span>
                </RippleButton>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">最近练习的短语</h3>
            <button
              type="button"
              onClick={() => onNavigate('phrases')}
              className="text-xs font-semibold text-orange-700 dark:text-orange-400 cursor-pointer"
            >
              继续学短语 →
            </button>
          </div>
          {recentPhrases.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              还没有短语练习记录，去「学短语」练一练吧！
            </p>
          ) : (
            <div className="space-y-2">
              {recentPhrases.map((p) => (
                <RippleButton
                  key={p!.id}
                  type="button"
                  onClick={() => speakEnglish(getPlayableEnglishText(p!.en, p!.audioSample), { rate: 'normal' })}
                  className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-orange-300 text-xs flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="font-bold text-slate-900 dark:text-white">{p!.en}</span>
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">{p!.zh}</span>
                </RippleButton>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Data Privacy, Local Persistence & Offline Mode Center */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              数据保存、隐私保护与离线体验中心
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              所有进度、设置、错题、复习计划与收藏内容均保存在你的本机浏览器中（localStorage + IndexedDB 双重本地保护）
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
            <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>
              本地占用 {storageStats.kbLabel} ·{' '}
              {storageStats.indexedDbReady ? 'IndexedDB 双备份已开启' : 'localStorage 已开启'}
            </span>
          </div>
        </div>

        {/* Plain Chinese Privacy Statement */}
        <div className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800 p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <p className="font-bold text-emerald-900 dark:text-emerald-200 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            隐私声明（简单中文说明）
          </p>
          <ul className="space-y-1 leading-relaxed">
            <li>
              • <strong>保存在本设备的数据：</strong>学习进度（{storageStats.srsCount} 条词句记忆曲线）、错题本（{storageStats.mistakesCount} 条）、收藏内容（{storageStats.bookmarksCount} 项）、个人表达本（{(profile.customExpressions || []).length} 条）、自定义导入词条（{(profile.customVocabWords || []).length} 词 / {(profile.customPhrases || []).length} 短语）、每日学习计划、游戏成绩与音色设置。个人录音仅在本机临时生成回放。
            </li>
            <li>
              • <strong>哪些操作会连接外部服务：</strong>① 开启「AI 每日金句」或在名人演讲中点击「阅读全文」时会向服务端发送主题或篇目编号获取内容；② 语音设置中选择「在线英语发音」时会将当前朗读的英文短句发往外部语音合成；③ 点击「语音识别」时由浏览器调用系统/厂商语音识别；④ 网页字体资源加载。你的昵称、学习进度与表达本绝不上传。
            </li>
            <li>
              • <strong>数据完全归你所有：</strong>刷新页面、关闭浏览器或切换模块均不会丢失进度；你可随时下方导出 JSON 备份或彻底清除数据。
            </li>
            <li>
              • <strong>词库校对说明：</strong>词库音标与 CEFR 分级均标为「待核验」，持续人工校对中。
            </li>
          </ul>
        </div>

        {/* Network Privacy Control */}
        {onToggleAiDailyQuote && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">
                AI 每日金句联网生成
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                关闭后首页将只展示内置精选金句，不向 AI 接口发送生成请求。
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleAiDailyQuote}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                profile.aiDailyQuoteEnabled !== false
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
              }`}
            >
              {profile.aiDailyQuoteEnabled !== false ? '已开启联网生成' : '已关闭（仅本地金句）'}
            </button>
          </div>
        )}

        {/* Offline Capability Panel */}
        <OfflineCapabilityPanel />

        {/* Export / Import / Two-Step Clear Data */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <RippleButton
              type="button"
              onClick={handleExportJson}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> 导出学习数据 (JSON)
            </RippleButton>
            <RippleButton
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" /> 导入学习进度备份
            </RippleButton>
            {onOpenImportModal && (
              <RippleButton
                type="button"
                onClick={onOpenImportModal}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> 导入单词/短语词条 ({(profile.customVocabWords || []).length + (profile.customPhrases || []).length})
              </RippleButton>
            )}
          </div>

          <RippleButton
            type="button"
            onClick={() => {
              setClearStep2Checked(false);
              setShowClearModal(true);
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> 清除所有数据
          </RippleButton>
        </div>
      </div>

      {/* Mandatory Two-Step Confirmation Modal for Clearing All Data */}
      {showClearModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="二次确认清除所有学习数据"
          onClick={() => setShowClearModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="text-base font-extrabold">二次确认：清除所有本地学习数据？</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
                aria-label="关闭弹窗"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 text-xs text-rose-900 dark:text-rose-200 space-y-1.5 leading-relaxed">
              <p className="font-bold">以下保存在本设备上的数据将被永久删除且无法撤销：</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>全部学习进度、经验值、连击与徽章成就</li>
                <li>间隔重复复习记录（{storageStats.srsCount} 条）与每日学习计划</li>
                <li>错题本（{storageStats.mistakesCount} 条）与已收藏单词/短语（{storageStats.bookmarksCount} 项）</li>
                <li>个性化学习目标、测试定级与音色偏好设置</li>
              </ul>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              💡 建议在清除前先点一次 <strong>「导出学习数据」</strong> 保存 JSON 备份文件。
            </p>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 cursor-pointer text-xs text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={clearStep2Checked}
                onChange={(e) => setClearStep2Checked(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-600 cursor-pointer"
              />
              <span>我已知晓清除后数据无法恢复，确认清空 localStorage 与 IndexedDB 中的全部记录</span>
            </label>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleExportJson();
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold cursor-pointer mr-auto"
              >
                先导出备份
              </button>
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                disabled={!clearStep2Checked}
                onClick={() => {
                  setShowClearModal(false);
                  onResetAll();
                }}
                className="min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                确认永久清除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
