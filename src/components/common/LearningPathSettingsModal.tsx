import React, { useState } from 'react';
import { Clock, Compass, Flame, Sliders, Target, X } from 'lucide-react';
import { DailyTimeMinutes, LearningGoal, UserProfile } from '../../types';
import { playClickSound } from '../../utils/soundEffects';
import { RippleButton } from './FeedbackEffects';

interface LearningPathSettingsModalProps {
  open: boolean;
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onRetakeDiagnostic: () => void;
  onClose: () => void;
}

const GOALS: LearningGoal[] = ['旅行', '日常交流', '职场', '考试', '兴趣'];
const TIME_OPTIONS: { mins: DailyTimeMinutes; label: string; desc: string }[] = [
  { mins: 5, label: '5 分钟轻量', desc: '快速打卡，保持习惯' },
  { mins: 10, label: '10 分钟推荐', desc: '科学黄金时长' },
  { mins: 20, label: '20 分钟高效', desc: '加速突破进阶' },
  { mins: 30, label: '30 分钟深度', desc: '浸入式全面提升' },
];

export const LearningPathSettingsModal: React.FC<LearningPathSettingsModalProps> = ({
  open,
  profile,
  onUpdateProfile,
  onRetakeDiagnostic,
  onClose,
}) => {
  const [goal, setGoal] = useState<LearningGoal>(profile.goal);
  const [dailyTime, setDailyTime] = useState<DailyTimeMinutes>(profile.dailyTimeMinutes || 10);
  const [intensity, setIntensity] = useState<'gentle' | 'standard' | 'intensive'>(
    profile.reviewIntensity || 'standard'
  );

  if (!open) return null;

  const handleSave = () => {
    playClickSound(profile.soundEnabled);
    onUpdateProfile({
      goal,
      dailyTimeMinutes: dailyTime,
      reviewIntensity: intensity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="个性化学习路径设置"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6 my-8">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
              <Sliders className="w-4 h-4" /> 路径与目标调整
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              定制你的学习节奏
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 text-sm">
          {/* Goal */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              当前学习目标
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    setGoal(g);
                  }}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    goal === g
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Time */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              每日学习时长目标
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_OPTIONS.map((t) => (
                <button
                  key={t.mins}
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    setDailyTime(t.mins);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    dailyTime === t.mins
                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="font-bold text-sm">{t.label}</span>
                  <span className={`text-[11px] ${dailyTime === t.mins ? 'text-orange-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {t.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Review Intensity */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-800 dark:text-slate-200">
              间隔重复复习强度
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'gentle', label: '温和', desc: '少量多次' },
                { val: 'standard', label: '标准', desc: '遗忘曲线' },
                { val: 'intensive', label: '强化', desc: '高频巩固' },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => {
                    playClickSound(profile.soundEnabled);
                    setIntensity(item.val as any);
                  }}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    intensity === item.val
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <p className="font-bold text-xs">{item.label}</p>
                  <p className={`text-[10px] ${intensity === item.val ? 'text-indigo-100' : 'text-slate-500'}`}>{item.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Retake Diagnostic */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                需要重新评估英语水平吗？
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                重新进行 2 分钟入门测试以调整推荐关卡
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRetakeDiagnostic();
              }}
              className="min-h-[36px] px-3.5 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 text-xs font-semibold hover:bg-violet-200 transition-colors cursor-pointer"
            >
              重新诊断
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
          >
            取消
          </button>
          <RippleButton
            type="button"
            onClick={handleSave}
            className="min-h-[40px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            保存设置
          </RippleButton>
        </div>
      </div>
    </div>
  );
};
