import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, Layers, RefreshCw, TrendingUp } from 'lucide-react';
import { SRSRecord } from '../../types';
import { SRS_INTERVAL_DAYS } from '../../utils/storage';

interface EbbinghausCurveInteractiveProps {
  srsRecords?: Record<string, SRSRecord>;
  onStartReview?: () => void;
  compact?: boolean;
}

const REVIEW_NODES = [
  { day: 0, label: '第 0 天', short: '初学', desc: '建立第一印象（20分钟内易忘约 42%）' },
  { day: 1, label: '第 1 天', short: '1天', desc: '首次睡后巩固，把记忆保持率拉回 92%+' },
  { day: 3, label: '第 3 天', short: '3天', desc: '衰减放缓，开始形成中期检索通路' },
  { day: 7, label: '第 7 天', short: '7天', desc: '一周关键复现，防止高阶词块退化' },
  { day: 14, label: '第 14 天', short: '14天', desc: '记忆稳定性显著增强，进入长期库' },
  { day: 30, label: '第 30 天', short: '30天', desc: '形成长期稳固记忆，可随时提取表达' },
];

type RetentionMode = 'initial' | 'standard' | 'multisensory';

const STABILITY_CONFIG: Record<
  RetentionMode,
  { label: string; baseStability: number; boostFactor: number; tip: string }
> = {
  initial: {
    label: '只看不读（浅层记忆）',
    baseStability: 1.1,
    boostFactor: 1.5,
    tip: '仅用眼睛默读不开口时，遗忘速度较快，需要更密集复习。',
  },
  standard: {
    label: '主动回忆（标准 SRS）',
    baseStability: 1.8,
    boostFactor: 2.1,
    tip: '先遮住英文看中文回忆，再核对答案，记忆半衰期明显拉长。',
  },
  multisensory: {
    label: '主动回忆 + 朗读 + 语境造句',
    baseStability: 2.6,
    boostFactor: 2.8,
    tip: '调动听觉、口语肌肉与真实语境，30 天后仍保持高留存率！',
  },
};

// Map day [0..30] to SVG X coordinate [44..576]
function dayToX(day: number): number {
  return 44 + (day / 30) * 532;
}

// Map retention [0..100] to SVG Y coordinate [200..22]
function pctToY(pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  return 200 - (clamped / 100) * 178;
}

export const EbbinghausCurveInteractive: React.FC<EbbinghausCurveInteractiveProps> = ({
  srsRecords = {},
  onStartReview,
  compact = false,
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(7);
  const [retentionMode, setRetentionMode] = useState<RetentionMode>('standard');

  const cfg = STABILITY_CONFIG[retentionMode];

  // Natural forgetting curve without review: R(t) = 100 * (0.2 + 0.8 * exp(-t / 1.45))
  const computeNaturalRetention = (day: number): number => {
    if (day === 0) return 100;
    const raw = 21 + 79 * Math.exp(-Math.pow(day, 0.72) / 1.65);
    return Math.round(raw);
  };

  // Spaced repetition curve across nodes [0, 1, 3, 7, 14, 30]
  const computeSpacedRetention = (day: number): number => {
    const anchors = [0, 1, 3, 7, 14, 30];
    let lastReviewDay = 0;
    let stage = 0;
    for (let i = 0; i < anchors.length; i++) {
      if (anchors[i] <= day) {
        lastReviewDay = anchors[i];
        stage = i;
      }
    }
    const elapsed = day - lastReviewDay;
    const stability = cfg.baseStability * Math.pow(cfg.boostFactor, stage);
    const val = 100 * Math.exp(-elapsed / stability);
    return Math.max(25, Math.min(100, Math.round(val)));
  };

  const naturalPath = useMemo(() => {
    const pts: string[] = [];
    for (let d = 0; d <= 30; d += 0.5) {
      pts.push(`${d === 0 ? 'M' : 'L'} ${dayToX(d).toFixed(1)} ${pctToY(computeNaturalRetention(d)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const spacedPath = useMemo(() => {
    const anchors = [0, 1, 3, 7, 14, 30];
    const pts: string[] = [];
    let stage = 0;

    for (let i = 0; i < anchors.length; i++) {
      const start = anchors[i];
      const end = i < anchors.length - 1 ? anchors[i + 1] : 30;
      const stability = cfg.baseStability * Math.pow(cfg.boostFactor, stage);
      if (i === 0) {
        pts.push(`M ${dayToX(0).toFixed(1)} ${pctToY(100).toFixed(1)}`);
      } else {
        // Review spike back to 98-100%
        pts.push(`L ${dayToX(start).toFixed(1)} ${pctToY(98).toFixed(1)}`);
      }
      const steps = 12;
      for (let s = 1; s <= steps; s++) {
        const d = start + ((end - start) * s) / steps;
        const elapsed = d - start;
        const r = Math.max(30, 100 * Math.exp(-elapsed / stability));
        pts.push(`L ${dayToX(d).toFixed(1)} ${pctToY(r).toFixed(1)}`);
      }
      stage += 1;
    }
    return pts.join(' ');
  }, [cfg]);

  const activeNaturalPct = computeNaturalRetention(selectedDay);
  const activeSpacedPct = computeSpacedRetention(selectedDay);
  const retentionGain = activeSpacedPct - activeNaturalPct;

  // Real user SRS interval distribution
  const srsStats = useMemo(() => {
    const now = Date.now();
    const values = Object.values(srsRecords);
    const intervalBuckets = SRS_INTERVAL_DAYS.map((days, idx) => ({
      idx,
      days,
      label: days === 0 ? '当天初学' : `${days}天巩固`,
      count: values.filter((r) => r.intervalIndex === idx).length,
    }));
    const dueNow = values.filter((r) => r.nextReview <= now || r.status === 'relearn').length;
    const dueSoon = values.filter(
      (r) => r.nextReview > now && r.nextReview <= now + 24 * 60 * 60 * 1000
    ).length;
    const mastered = values.filter((r) => r.intervalIndex >= 4 && r.mastery >= 4).length;

    return {
      totalTracked: values.length,
      intervalBuckets,
      dueNow,
      dueSoon,
      mastered,
    };
  }, [srsRecords]);

  const activeNodeInfo =
    REVIEW_NODES.find((n) => n.day === selectedDay) ||
    [...REVIEW_NODES].reverse().find((n) => n.day <= selectedDay) ||
    REVIEW_NODES[0];

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              艾宾浩斯遗忘曲线交互实验室
            </span>
            <span aria-hidden="true">·</span>
            <span>Ebbinghaus Spaced Repetition</span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            科学间隔复习如何把记忆留存从 21% 提升至 85%+
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            拖动时间滑块或点击下方 6 个艾宾浩斯关键节点，观察「无复习自然遗忘」与「间隔重复加固」的实时记忆保持率对比。
          </p>
        </div>

        {onStartReview && (
          <button
            type="button"
            onClick={onStartReview}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span>立即复习到期词条 ({srsStats.dueNow})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Two-Zone Education Simulation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Curve Stage */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-300">
                <span className="w-3 h-0.5 bg-blue-600 inline-block" />
                艾宾浩斯科学复习曲线
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
                无复习自然遗忘
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              观察点：第 {selectedDay} 天
            </span>
          </div>

          <svg
            viewBox="0 0 600 232"
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label="艾宾浩斯记忆保持率与遗忘曲线交互图"
          >
            {/* Horizontal grid lines */}
            {[20, 40, 60, 80, 100].map((pct) => {
              const y = pctToY(pct);
              return (
                <g key={pct}>
                  <line
                    x1={44}
                    y1={y}
                    x2={576}
                    y2={y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-700"
                    strokeWidth="1"
                  />
                  <text
                    x={36}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    className="fill-slate-400 font-mono"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={44}
              y1={200}
              x2={576}
              y2={200}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-600"
              strokeWidth="1.5"
            />
            <line
              x1={44}
              y1={16}
              x2={44}
              y2={200}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-600"
              strokeWidth="1.5"
            />

            {/* Natural forgetting curve */}
            <path
              d={naturalPath}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.2"
              strokeDasharray="5 5"
            />

            {/* Spaced repetition curve */}
            <path
              d={spacedPath}
              fill="none"
              stroke="#2563eb"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Vertical inspection marker */}
            <line
              x1={dayToX(selectedDay)}
              y1={20}
              x2={dayToX(selectedDay)}
              y2={200}
              stroke="#0ea5e9"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />

            {/* Points on curves at selectedDay */}
            <circle
              cx={dayToX(selectedDay)}
              cy={pctToY(activeNaturalPct)}
              r={5}
              fill="#64748b"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <circle
              cx={dayToX(selectedDay)}
              cy={pctToY(activeSpacedPct)}
              r={6}
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />

            {/* X axis node labels */}
            {REVIEW_NODES.map((node) => {
              const x = dayToX(node.day);
              const isSelected = selectedDay === node.day;
              return (
                <g key={node.day}>
                  <circle
                    cx={x}
                    cy={200}
                    r={isSelected ? 4.5 : 3}
                    fill={isSelected ? '#2563eb' : '#64748b'}
                  />
                  <text
                    x={x}
                    y={219}
                    textAnchor="middle"
                    fontSize="10"
                    className={`font-mono ${
                      isSelected
                        ? 'fill-blue-600 dark:fill-blue-400 font-bold'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {node.short}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Slider & Quick Node Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <label htmlFor="ebbinghaus-day-slider">时间轴观察滑块：第 {selectedDay} 天</label>
              <span className="font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                留存率差值：+{retentionGain}%
              </span>
            </div>
            <input
              id="ebbinghaus-day-slider"
              type="range"
              min={0}
              max={30}
              step={1}
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {REVIEW_NODES.map((node) => (
                <button
                  key={node.day}
                  type="button"
                  onClick={() => setSelectedDay(node.day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    selectedDay === node.day
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {node.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone: Control & Real User Data Deck */}
        <div className="lg:col-span-5 space-y-4">
          {/* Live Simulation Readout */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>第 {selectedDay} 天模拟留存数据</span>
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {activeNodeInfo.label}阶段
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">科学间隔复习</p>
                <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 tabular-nums mt-0.5">
                  {activeSpacedPct}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">不复习自然遗忘</p>
                <p className="text-2xl font-extrabold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {activeNaturalPct}%
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeNodeInfo.desc}
            </p>
          </div>

          {/* Learning Strategy Toggle */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              切换学习深度，看曲线斜率变化：
            </p>
            <div className="space-y-1.5">
              {(Object.keys(STABILITY_CONFIG) as RetentionMode[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRetentionMode(key)}
                  className={`w-full px-3 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${
                    retentionMode === key
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {STABILITY_CONFIG[key].label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {cfg.tip}
            </p>
          </div>
        </div>
      </div>

      {/* Real User SRS Ebbinghaus Distribution */}
      {!compact && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                我的艾宾浩斯个人记忆分布（实时档案）
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-rose-500" />
                当前急需复习：<strong className="text-rose-600 dark:text-rose-400">{srsStats.dueNow}</strong> 项
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                24小时内到期：<strong>{srsStats.dueSoon}</strong> 项
              </span>
              <span>
                已入库词条：<strong>{srsStats.totalTracked}</strong> 项（长效掌握 {srsStats.mastered} 项）
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {srsStats.intervalBuckets.map((bucket) => {
              const pct =
                srsStats.totalTracked > 0
                  ? Math.round((bucket.count / srsStats.totalTracked) * 100)
                  : 0;
              return (
                <div
                  key={bucket.idx}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {bucket.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {bucket.count}
                    <span className="text-xs font-normal text-slate-500 ml-1">词</span>
                  </p>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(bucket.count > 0 ? 8 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
