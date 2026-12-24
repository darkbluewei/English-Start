import React from 'react';
import { Award, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LevelDefinition } from '../../utils/gamification';
import { RippleButton } from './FeedbackEffects';

interface LevelUpModalProps {
  levelDef: LevelDefinition | null;
  xp: number;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ levelDef, xp, onClose }) => {
  return (
    <AnimatePresence>
      {levelDef && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="等级提升庆祝"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/70 p-6 sm:p-7 shadow-2xl relative overflow-hidden text-center space-y-5"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭升级弹窗"
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <motion.div
              animate={{ rotate: [0, -8, 8, -4, 0], scale: [1, 1.12, 1] }}
              transition={{ duration: 0.9 }}
              className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100 dark:from-amber-950 dark:to-orange-950 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-5xl shadow-sm"
            >
              {levelDef.emoji}
            </motion.div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 恭喜晋级 Lv.{levelDef.level} · 累计 {xp} XP
              </p>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {levelDef.enTitle} · {levelDef.zhTitle}
              </h3>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/70 dark:from-slate-800 dark:to-indigo-950/40 border border-blue-200/80 dark:border-slate-700 p-4 text-left space-y-1.5">
              <p className="text-xs font-bold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1.5">
                <Award className="w-4 h-4" /> 解锁新能力：{levelDef.abilityTitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {levelDef.abilityDesc}
              </p>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              🐱 Lingo：“每一次认真开口和复习都算数，继续保持你自己的舒服节奏吧！”
            </p>

            <RippleButton
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer"
            >
              太棒了，继续学习
            </RippleButton>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
