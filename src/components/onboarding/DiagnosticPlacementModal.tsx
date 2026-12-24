import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { DailyTimeMinutes, DiagnosticAnswers, FoundationLevel, LearningGoal } from '../../types';
import { playCelebrationSound, playClickSound, playCorrectSound } from '../../utils/soundEffects';
import { RippleButton } from '../common/FeedbackEffects';

interface DiagnosticPlacementModalProps {
  open: boolean;
  onComplete: (result: {
    foundationLevel: FoundationLevel;
    recommendedStart: 1 | 3 | 6;
    dailyTime: DailyTimeMinutes;
    diagnosticAnswers: DiagnosticAnswers;
  }) => void;
  onClose?: () => void;
}

export const DiagnosticPlacementModal: React.FC<DiagnosticPlacementModalProps> = ({
  open,
  onComplete,
  onClose,
}) => {
  const [q1Letters, setQ1Letters] = useState<'yes' | 'somewhat' | 'no'>('somewhat');
  const [q2Greetings, setQ2Greetings] = useState<'yes' | 'somewhat' | 'no'>('somewhat');
  const [q3Words, setQ3Words] = useState<'yes' | 'somewhat' | 'no'>('somewhat');
  const [q4Sentences, setQ4Sentences] = useState<'yes' | 'somewhat' | 'no'>('no');
  const [dailyTime, setDailyTime] = useState<DailyTimeMinutes>(10);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = () => {
    playClickSound(true);
    setSubmitting(true);

    let score = 0;
    if (q1Letters === 'yes') score += 1;
    if (q2Greetings === 'yes') score += 1;
    if (q3Words === 'yes') score += 2;
    if (q4Sentences === 'yes') score += 2;

    let foundation: FoundationLevel = 'absolute_beginner';
    let startLevel: 1 | 3 | 6 = 1;

    if (score >= 5) {
      foundation = 'intermediate';
      startLevel = 6;
    } else if (score >= 2) {
      foundation = 'some_foundation';
      startLevel = 3;
    } else {
      foundation = 'absolute_beginner';
      startLevel = 1;
    }

    playCelebrationSound(true);

    setTimeout(() => {
      onComplete({
        foundationLevel: foundation,
        recommendedStart: startLevel,
        dailyTime,
        diagnosticAnswers: {
          knowsLetters: q1Letters,
          knowsGreetings: q2Greetings,
          knowsWords: q3Words,
          knowsSentences: q4Sentences,
          dailyTime,
        },
      });
    }, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="2分钟入门与诊断测试"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6 my-8">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
              <Compass className="w-4 h-4" /> 2 分钟个性化路线诊断
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              定制你的专属英语学习方案
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-5 text-sm">
          {/* Q1 */}
          <div className="space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              1. 你目前对 26 个英语字母和发音的熟悉程度是？
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'yes', label: '完全认识' },
                { val: 'somewhat', label: '基本认识' },
                { val: 'no', label: '完全零基础' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    playClickSound(true);
                    setQ1Letters(opt.val as any);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    q1Letters === opt.val
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q2 */}
          <div className="space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              2. 你能否听懂并说出基础问候语（如 Hello, Thank you, Good morning）？
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'yes', label: '能听懂会说' },
                { val: 'somewhat', label: '听得懂但难开口' },
                { val: 'no', label: '不太懂' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    playClickSound(true);
                    setQ2Greetings(opt.val as any);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    q2Greetings === opt.val
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q3 */}
          <div className="space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              3. 你是否掌握了至少 20 个日常高频单词（如 apple, water, friend）？
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'yes', label: '掌握许多词' },
                { val: 'somewhat', label: '掌握几个' },
                { val: 'no', label: '几乎没有' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    playClickSound(true);
                    setQ3Words(opt.val as any);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    q3Words === opt.val
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q4 */}
          <div className="space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              4. 你能否看懂并完成简单的英文日常句型结构？
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'yes', label: '可以' },
                { val: 'somewhat', label: '有点吃力' },
                { val: 'no', label: '完全不会' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    playClickSound(true);
                    setQ4Sentences(opt.val as any);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    q4Sentences === opt.val
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q5: Daily Time */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              5. 你希望每天投入多少时间学习英语？
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { mins: 5, label: '5 分钟轻量' },
                { mins: 10, label: '10 分钟推荐' },
                { mins: 20, label: '20 分钟高效' },
                { mins: 30, label: '30 分钟深度' },
              ].map((opt) => (
                <button
                  key={opt.mins}
                  type="button"
                  onClick={() => {
                    playClickSound(true);
                    setDailyTime(opt.mins as any);
                  }}
                  className={`min-h-[46px] px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex flex-col items-center justify-center ${
                    dailyTime === opt.mins
                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{opt.mins} 分钟</span>
                  <span className="text-[10px] opacity-80">{opt.label.split(' ')[1]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <RippleButton
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>生成我的个性化学习路线</span>
            <ArrowRight className="w-4 h-4" />
          </RippleButton>
        </div>
      </div>
    </div>
  );
};
