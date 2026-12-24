import React, { useState } from 'react';
import {
  CheckCircle2,
  CloudOff,
  HardDriveDownload,
  Info,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { PWAInstallButton } from './PWAInstallButton';
import { VOCAB_WORDS } from '../../data/vocabData';
import { PHRASES_DATA } from '../../data/phrasesData';
import { THEMATIC_PACKS } from '../../data/thematicPacksData';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { SPEAKING_SCENARIOS } from '../../data/scenariosData';

export const OfflineBanner: React.FC = () => {
  const { isOnline } = useOnlineStatus();
  const [showDetails, setShowDetails] = useState(false);

  if (isOnline) return null;

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        className="bg-amber-50 dark:bg-amber-950/90 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-xs text-amber-950 dark:text-amber-100"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-semibold">
              当前处于离线模式：全部课程、单词/短语库、语法图解、小游戏、本地音色与学习进度均已就绪，可继续正常学习！
            </span>
            <span className="hidden md:inline text-amber-800 dark:text-amber-200">
              （仅在线 Google 语音与在线语音识别需联网）
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="px-2.5 py-1 rounded-lg bg-amber-200/70 dark:bg-amber-900 text-amber-950 dark:text-amber-100 font-semibold hover:bg-amber-300/80 transition-colors cursor-pointer shrink-0"
          >
            查看离线说明
          </button>
        </div>
      </div>

      {showDetails && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="离线模式可用功能说明"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <CloudOff className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  离线学习模式说明
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
                aria-label="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 space-y-1.5">
                <p className="font-bold text-emerald-900 dark:text-emerald-200">
                  ✅ 断网也可正常使用（100% 本地缓存）：
                </p>
                <ul className="space-y-1 text-emerald-800 dark:text-emerald-300 list-disc pl-4">
                  <li>字母拼读、自然拼读、{VOCAB_WORDS.length} 词库词条、{PHRASES_DATA.length} 条高频短语与 {THEMATIC_PACKS.length} 大主题包</li>
                  <li>{GRAMMAR_TOPICS.length} 个图解语法、{SPEAKING_SCENARIOS.length} 场景对话、11 款趣味小游戏与科学间隔复习</li>
                  <li>设备自带的本地电脑/手机英语音色朗读、本地录音回放对比</li>
                  <li>所有学习进度、错题本、收藏、每日计划自动保存至本地设备不丢失</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 space-y-1.5">
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  🌐 需要网络连接的功能（离线时会清晰提示并自动降级）：
                </p>
                <ul className="space-y-1 text-amber-800 dark:text-amber-300 list-disc pl-4">
                  <li>「在线 Google / 云端语音」引擎（离线时会自动切回设备本地语音）</li>
                  <li>浏览器「在线语音识别打分」（离线时可使用「我已跟读」和「录音回放对比」）</li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDetails(false)}
              className="w-full min-h-[42px] rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              继续离线学习
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineCapabilityPanel: React.FC = () => {
  const { isOnline, offlineReady, cachedAssetCount, warmOfflineCache } = useOnlineStatus();
  const [warming, setWarming] = useState(false);
  const [warmResult, setWarmResult] = useState<string | null>(null);

  const handleWarmCache = async () => {
    setWarming(true);
    setWarmResult(null);
    const ok = await warmOfflineCache();
    setWarming(false);
    setWarmResult(
      ok
        ? '已完成全部静态页面、插画与词句课程的离线缓存！断网也能顺畅学习。'
        : '当前浏览器环境限制了缓存接口，但本地词汇、短语、语法与进度存储仍可正常使用。'
    );
  };

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          )}
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            离线可用模式与资源缓存状态
          </span>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
            isOnline
              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
          }`}
        >
          {isOnline ? '在线 · 资源可随时更新' : '离线模式运行中'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-3 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100">本地化课程与静态资源</p>
            <p className="mt-0.5">
              {VOCAB_WORDS.length} 词、{PHRASES_DATA.length} 短语、{THEMATIC_PACKS.length} 套主题包、语法与插画已内置本地打包
              {offlineReady ? `（已缓存 ${cachedAssetCount} 项离线文件）` : ''}。
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 p-3 flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800 dark:text-slate-100">联网功能自动降级提示</p>
            <p className="mt-0.5">
              断网时在线 Google 语音与在线识别会弹出清晰提示，并自动切换本地语音/手动跟读确认。
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleWarmCache}
          disabled={warming || !isOnline}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <HardDriveDownload className="w-3.5 h-3.5" />
          <span>{warming ? '正在预缓存…' : '预缓存全部离线资源'}</span>
        </button>
        <PWAInstallButton />
      </div>

      {warmResult && (
        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          {warmResult}
        </p>
      )}
    </div>
  );
};
