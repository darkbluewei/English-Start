import React, { useMemo } from 'react';
import { Award, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ConfettiBurstProps {
  visible: boolean;
  title: string;
  subtitle: string;
  stars?: number;
  xpEarned?: number;
  onClose: () => void;
  actionLabel?: string;
}

const COLORS = ['#2563EB', '#F97316', '#10B981', '#7C3AED', '#FACC15', '#EC4899'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  visible,
  title,
  subtitle,
  stars = 3,
  xpEarned = 20,
  onClose,
  actionLabel = '继续加油',
}) => {
  const pieces = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => ({
      id: i,
      left: `${(i * 3.2) % 100}%`,
      delay: (i % 7) * 0.07,
      duration: 1.5 + (i % 5) * 0.25,
      color: COLORS[i % COLORS.length],
      rotate: (i * 47) % 360,
      xShift: (i % 2 === 0 ? 1 : -1) * (15 + (i % 4) * 12),
    }));
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {pieces.map((p) => (
          <motion.div
            key={p.id}
            initial={{ y: -20, x: 0, opacity: 1, rotate: p.rotate }}
            animate={{ y: '100vh', x: p.xShift, opacity: 0, rotate: p.rotate + 360 }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
            style={{ left: p.left, backgroundColor: p.color }}
            className="absolute top-0 w-2.5 h-4 rounded-sm"
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 text-center shadow-2xl border border-slate-100 dark:border-slate-800"
      >
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center mb-4">
          <Award className="w-9 h-9 text-amber-500" />
        </div>

        <div className="flex items-center justify-center gap-1.5 mb-3">
          {[1, 2, 3].map((idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.1 + idx * 0.08, type: 'spring', stiffness: 260 }}
            >
              <Star
                className={`w-7 h-7 ${
                  idx <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                }`}
              />
            </motion.div>
          ))}
        </div>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{subtitle}</p>

        {xpEarned > 0 && (
          <motion.div
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3.5 py-1.5 tabular-nums"
          >
            <Sparkles className="w-4 h-4" />
            <span>获得 +{xpEarned} 学习能量</span>
          </motion.div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full min-h-[48px] rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base transition-all active:scale-[0.98] cursor-pointer"
        >
          {actionLabel}
        </button>
      </motion.div>
    </div>
  );
};
