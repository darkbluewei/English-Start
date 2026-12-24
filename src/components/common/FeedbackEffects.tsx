import React, { useCallback, useState } from 'react';
import { Star, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function useRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const triggerRipple = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 0.5;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);
  }, []);

  const RippleOverlay = () => (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
          className="absolute rounded-full bg-current opacity-25 animate-ripple"
        />
      ))}
    </span>
  );

  return { triggerRipple, RippleOverlay };
}

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const RippleButton: React.FC<RippleButtonProps> = ({
  children,
  onClick,
  className = '',
  ...rest
}) => {
  const { triggerRipple, RippleOverlay } = useRipple();

  return (
    <button
      {...rest}
      onClick={(e) => {
        triggerRipple(e);
        onClick?.(e);
      }}
      className={`relative overflow-hidden transition-transform active:scale-[0.97] ${className}`}
    >
      <RippleOverlay />
      {children}
    </button>
  );
};

interface FeedbackPopupProps {
  triggerKey: number;
  isCorrect: boolean | null;
  points?: number;
  message?: string;
}

const MINI_CONFETTI = [
  { x: -38, y: -32, color: '#10B981', rot: -25 },
  { x: 36, y: -38, color: '#2563EB', rot: 30 },
  { x: -24, y: -48, color: '#F59E0B', rot: 45 },
  { x: 22, y: -50, color: '#8B5CF6', rot: -40 },
  { x: 0, y: -56, color: '#F97316', rot: 15 },
];

export const AnswerFeedbackBanner: React.FC<FeedbackPopupProps> = ({
  triggerKey,
  isCorrect,
  points = 5,
  message,
}) => {
  return (
    <AnimatePresence mode="wait">
      {isCorrect !== null && (
        <motion.div
          key={triggerKey}
          initial={{ opacity: 0, y: 8, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={`relative rounded-2xl border px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
            isCorrect
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
              : 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100'
          }`}
        >
          <div className="flex items-center gap-2">
            {isCorrect ? (
              <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
            ) : (
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
            )}
            <span>{message || (isCorrect ? '太棒了！回答正确！' : '差一点点，看看提示再试一次吧！')}</span>
          </div>

          {isCorrect && (
            <div className="relative shrink-0">
              {MINI_CONFETTI.map((c, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{ x: c.x, y: c.y, opacity: 0, scale: 0.7, rotate: c.rot }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  style={{ backgroundColor: c.color }}
                  className="pointer-events-none absolute left-1/2 top-1/2 w-2 h-2 rounded-xs"
                />
              ))}
              <motion.span
                initial={{ y: 8, opacity: 0, scale: 0.8 }}
                animate={{ y: -2, opacity: 1, scale: 1.05 }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold tabular-nums shadow-xs"
              >
                +{points} XP ★
              </motion.span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ShakeContainerProps {
  shakeKey: number;
  children: React.ReactNode;
  className?: string;
}

export const ShakeContainer: React.FC<ShakeContainerProps> = ({
  shakeKey,
  children,
  className = '',
}) => {
  return (
    <motion.div
      key={shakeKey}
      animate={shakeKey > 0 ? { x: [0, -7, 7, -5, 5, -2, 2, 0] } : undefined}
      transition={{ duration: 0.38, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
