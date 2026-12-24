import React, { useState } from 'react';
import { Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import { MAX_DAILY_LINGO_HINTS } from '../../utils/gamification';
import { speakEnglish } from '../../utils/speech';

interface LingoBuddyProps {
  message: string;
  englishTip?: string;
  mood?: 'cheer' | 'tip' | 'celebrate';
  hintsRemaining?: number;
  activeHint?: { zh: string; en: string } | null;
  onRequestHint?: () => void;
  className?: string;
}

export const LingoBuddy: React.FC<LingoBuddyProps> = ({
  message,
  englishTip,
  mood = 'cheer',
  hintsRemaining,
  activeHint,
  onRequestHint,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const moodLabel =
    mood === 'celebrate'
      ? '为你鼓掌的小猫'
      : mood === 'tip'
      ? '给你送锦囊的小猫'
      : '你的陪学小猫';

  const displayMsg = activeHint ? `💡 锦囊小提示：${activeHint.zh}` : message;
  const displayEnglish = activeHint ? activeHint.en : englishTip;

  return (
    <div
      className={`flex items-start gap-3.5 rounded-2xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-orange-50 dark:bg-slate-800 border border-orange-100 dark:border-slate-700 shrink-0 flex items-center justify-center relative">
        {!imgError ? (
          <img
            src="/src/assets/images/lingo_mascot_1795366786143.jpg"
            alt="学习伙伴 Lingo 小猫"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-3xl" role="img" aria-label="Lingo">
            🐱
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <span>学习伙伴 Lingo</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400 font-normal">{moodLabel}</span>
          </div>

          {typeof hintsRemaining === 'number' && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              今日剩余 {hintsRemaining}/{MAX_DAILY_LINGO_HINTS} 次提示
            </span>
          )}
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
          {displayMsg}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {displayEnglish && (
            <button
              type="button"
              onClick={() => speakEnglish(displayEnglish, { rate: 'normal' })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:text-blue-800 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>听 Lingo 说：{displayEnglish}</span>
            </button>
          )}

          {onRequestHint && typeof hintsRemaining === 'number' && (
            <button
              type="button"
              disabled={hintsRemaining <= 0}
              onClick={onRequestHint}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                hintsRemaining > 0
                  ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 cursor-pointer'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              {hintsRemaining > 0 ? (
                <>
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>向 Lingo 讨个锦囊提示</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>今日提示已用完，试试独立思考吧！</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
