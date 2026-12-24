import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Laptop,
  RefreshCw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { VoiceAccent, VoiceEngine } from '../../types';
import {
  getAllSystemVoices,
  isOnlineGoogleOrCloudVoice,
  pickEnglishVoice,
  speakEnglish,
  subscribeVoicesChanged,
} from '../../utils/speech';
import { playClickSound } from '../../utils/soundEffects';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { RippleButton } from './FeedbackEffects';

interface VoiceSettingsPanelProps {
  voiceAccent: VoiceAccent;
  voiceEngine: VoiceEngine;
  voiceURI: string;
  soundEnabled: boolean;
  onChangeVoice: (accent: VoiceAccent, voiceURI: string, engine?: VoiceEngine) => void;
  compactHeader?: boolean;
}

function getLangFlagAndLabel(lang: string): { flag: string; label: string } {
  const norm = lang.replace('_', '-').toLowerCase();
  if (norm.startsWith('en-us')) return { flag: '🇺🇸', label: '美式英语 (en-US)' };
  if (norm.startsWith('en-gb')) return { flag: '🇬🇧', label: '英式英语 (en-GB)' };
  if (norm.startsWith('en-au')) return { flag: '🇦🇺', label: '澳式英语 (en-AU)' };
  if (norm.startsWith('en-ca')) return { flag: '🇨🇦', label: '加式英语 (en-CA)' };
  if (norm.startsWith('en-in')) return { flag: '🇮🇳', label: '印度英语 (en-IN)' };
  if (norm.startsWith('en')) return { flag: '🌐', label: `英语 (${lang})` };
  return { flag: '💻', label: `系统音色 (${lang})` };
}

export const VoiceSettingsPanel: React.FC<VoiceSettingsPanelProps> = ({
  voiceAccent,
  voiceEngine,
  voiceURI,
  soundEnabled,
  onChangeVoice,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAllSystemVoices());
  const [filterTab, setFilterTab] = useState<'en-all' | 'online' | 'local' | 'en-us' | 'en-gb' | 'all'>('en-all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sampleText, setSampleText] = useState(
    'Hello! Welcome to English Start. Could I have a glass of water, please?'
  );
  const [auditioningURI, setAuditioningURI] = useState<string | null>(null);
  const { isOnline } = useOnlineStatus();

  useEffect(() => {
    setVoices(getAllSystemVoices());
    return subscribeVoicesChanged(() => {
      setVoices(getAllSystemVoices());
    });
  }, []);

  const refreshVoices = () => {
    playClickSound(soundEnabled);
    setVoices(getAllSystemVoices());
  };

  const englishVoices = useMemo(
    () => voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en')),
    [voices]
  );

  const onlineEnglishVoices = useMemo(
    () => englishVoices.filter((v) => isOnlineGoogleOrCloudVoice(v)),
    [englishVoices]
  );

  const localEnglishVoices = useMemo(
    () => englishVoices.filter((v) => v.localService),
    [englishVoices]
  );

  const filteredVoices = useMemo(() => {
    const base =
      filterTab === 'all'
        ? voices
        : filterTab === 'online'
        ? onlineEnglishVoices
        : filterTab === 'local'
        ? localEnglishVoices
        : filterTab === 'en-us'
        ? englishVoices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en-us'))
        : filterTab === 'en-gb'
        ? englishVoices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en-gb'))
        : englishVoices;

    const q = searchTerm.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (v) => v.name.toLowerCase().includes(q) || v.lang.toLowerCase().includes(q)
    );
  }, [voices, englishVoices, onlineEnglishVoices, localEnglishVoices, filterTab, searchTerm]);

  const activeAutoVoice = useMemo(
    () => pickEnglishVoice(voiceAccent, voiceURI, voiceEngine),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voiceAccent, voiceURI, voiceEngine, voices]
  );

  const handleSelectEngine = (engine: VoiceEngine) => {
    playClickSound(soundEnabled);
    onChangeVoice(voiceAccent, '', engine);
    if (engine === 'local') setFilterTab('local');
    else if (engine === 'online_google') setFilterTab('online');
    else setFilterTab('en-all');

    speakEnglish(sampleText || 'Hello! Welcome to English Start.', {
      accent: voiceAccent,
      voiceURI: '',
      engine,
      rate: 'normal',
    });
  };

  const handleSelectAccent = (accent: VoiceAccent) => {
    playClickSound(soundEnabled);
    onChangeVoice(accent, '', voiceEngine);
    speakEnglish(sampleText || 'Hello! Welcome to English Start.', {
      accent,
      voiceURI: '',
      engine: voiceEngine,
      rate: 'normal',
    });
  };

  const handleSelectSystemVoice = (v: SpeechSynthesisVoice) => {
    playClickSound(soundEnabled);
    const norm = v.lang.replace('_', '-').toLowerCase();
    const inferredAccent: VoiceAccent = norm.startsWith('en-gb') ? 'en-GB' : 'en-US';
    const inferredEngine: VoiceEngine = isOnlineGoogleOrCloudVoice(v) ? 'online_google' : 'local';
    onChangeVoice(inferredAccent, v.voiceURI, inferredEngine);
    speakEnglish(sampleText || 'Hello! Nice to meet you.', {
      accent: inferredAccent,
      voiceURI: v.voiceURI,
      engine: inferredEngine,
      rate: 'normal',
    });
  };

  const handleAudition = (targetURI: string, targetAccent?: VoiceAccent, targetEngine?: VoiceEngine) => {
    playClickSound(soundEnabled);
    setAuditioningURI(targetURI || 'auto');
    speakEnglish(sampleText || 'Hello! Nice to meet you.', {
      accent: targetAccent || voiceAccent,
      voiceURI: targetURI,
      engine: targetEngine || voiceEngine,
      rate: 'normal',
      onEnd: () => setAuditioningURI(null),
      onError: () => setAuditioningURI(null),
    });
  };

  return (
    <div className="space-y-5">
      {!isOnline && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          🟠 <strong>当前处于离线状态：</strong>「在线 Google / 云端语音」需要联网才能请求云端音频；离线学习时系统会自动为您无缝切回<strong>💻 电脑/手机本地离线语音模块</strong>继续朗读。
        </div>
      )}

      {/* 1. Engine Source Selection: Local vs Online Google/Cloud vs Auto */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
            1. 选择语音模块来源（电脑现有语音 vs 在线 Google 等云端语音）：
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            当前引擎：
            <strong className="text-blue-700 dark:text-blue-400 ml-1">
              {voiceEngine === 'online_google'
                ? isOnline
                  ? '☁️ 在线 Google / 云端语音'
                  : '☁️ 在线语音（离线时自动用本地）'
                : voiceEngine === 'local'
                ? '💻 电脑本地语音模块（离线可用）'
                : '🌐 智能混选推荐'}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: 'auto' as const,
              title: '智能自动匹配',
              desc: '优先挑选当前设备最清晰的自然语音',
              icon: Sparkles,
              activeClass: 'bg-emerald-600 border-emerald-600 text-white',
            },
            {
              id: 'local' as const,
              title: '电脑本地语音模块',
              desc: `使用系统内置离线语音 (${localEnglishVoices.length} 个英语 · 断网可用)`,
              icon: Laptop,
              activeClass: 'bg-slate-900 dark:bg-violet-600 border-slate-900 dark:border-violet-600 text-white',
            },
            {
              id: 'online_google' as const,
              title: isOnline ? '在线 Google / 云端语音' : '在线 Google 语音（需联网）',
              desc: '优先使用 Google 在线/云端自然声线（离线自动切回本地）',
              icon: Cloud,
              activeClass: 'bg-blue-600 border-blue-600 text-white',
            },
          ].map((eng) => {
            const Icon = eng.icon;
            const active = voiceEngine === eng.id && !voiceURI;
            return (
              <RippleButton
                key={eng.id}
                type="button"
                onClick={() => handleSelectEngine(eng.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  active || voiceEngine === eng.id
                    ? active
                      ? `${eng.activeClass} shadow-sm`
                      : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-xs sm:text-sm">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{eng.title}</span>
                  </div>
                  {voiceEngine === eng.id && <Check className="w-4 h-4 shrink-0" />}
                </div>
                <p
                  className={`text-[11px] leading-relaxed ${
                    active ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {eng.desc}
                </p>
              </RippleButton>
            );
          })}
        </div>
      </div>

      {/* 2. Accent Quick Switch (US vs UK) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
            2. 选择英语口音偏好（切换后立即试听对比）：
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            生效声线：
            <strong className="text-blue-700 dark:text-blue-400 ml-1">
              {voiceURI && activeAutoVoice
                ? activeAutoVoice.name
                : voiceEngine === 'online_google'
                ? activeAutoVoice && isOnlineGoogleOrCloudVoice(activeAutoVoice)
                  ? activeAutoVoice.name
                  : `在线 Google TTS (${voiceAccent})`
                : activeAutoVoice
                ? activeAutoVoice.name
                : `${voiceAccent} 标准语音`}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RippleButton
            type="button"
            onClick={() => handleSelectAccent('en-US')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
              voiceAccent === 'en-US' && !voiceURI
                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                : voiceAccent === 'en-US'
                ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600 text-slate-900 dark:text-white'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🇺🇸</span>
              <div>
                <p className="text-sm font-extrabold">美式发音（美音 · en-US）</p>
                <p
                  className={`text-xs mt-0.5 ${
                    voiceAccent === 'en-US' && !voiceURI
                      ? 'text-blue-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  卷舌音清晰，适合日常美剧与通用交流
                </p>
              </div>
            </div>
            {voiceAccent === 'en-US' && <Check className="w-5 h-5 shrink-0" />}
          </RippleButton>

          <RippleButton
            type="button"
            onClick={() => handleSelectAccent('en-GB')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
              voiceAccent === 'en-GB' && !voiceURI
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                : voiceAccent === 'en-GB'
                ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 text-slate-900 dark:text-white'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🇬🇧</span>
              <div>
                <p className="text-sm font-extrabold">英式发音（英音 · en-GB）</p>
                <p
                  className={`text-xs mt-0.5 ${
                    voiceAccent === 'en-GB' && !voiceURI
                      ? 'text-indigo-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  经典伦敦腔韵味，适合英剧与雅思听力
                </p>
              </div>
            </div>
            {voiceAccent === 'en-GB' && <Check className="w-5 h-5 shrink-0" />}
          </RippleButton>
        </div>
      </div>

      {/* 3. Audition Bar */}
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
            🎧 试听测试句（对比本地电脑音色与在线 Google 语音效果）
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '经典对比句', text: 'Water, tomato, schedule, and half past two.' },
              { label: '点餐句', text: 'Could I have an iced coffee, please?' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSampleText(preset.text)}
                className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:border-blue-400 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="输入想试听对比的英文句子"
            className="flex-1 min-w-[200px] min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
          <RippleButton
            type="button"
            onClick={() =>
              speakEnglish(sampleText || 'Hello!', {
                accent: voiceAccent,
                voiceURI,
                engine: voiceEngine,
                rate: 'normal',
              })
            }
            className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" /> 正常试听
          </RippleButton>
          <RippleButton
            type="button"
            onClick={() =>
              speakEnglish(sampleText || 'Hello!', {
                accent: voiceAccent,
                voiceURI,
                engine: voiceEngine,
                rate: 'slow',
              })
            }
            className="min-h-[40px] px-3.5 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-200 text-xs font-semibold cursor-pointer"
          >
            慢速试听
          </RippleButton>
        </div>
      </div>

      {/* 4. Detailed System & Cloud Voices List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Laptop className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              3. 指定具体的系统或在线音色（英语 {englishVoices.length} 个 · 云端 {onlineEnglishVoices.length} · 本地 {localEnglishVoices.length}）
            </p>
          </div>
          <button
            type="button"
            onClick={refreshVoices}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> 刷新音色列表
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'en-all' as const, label: `全部英语 (${englishVoices.length})` },
              { id: 'online' as const, label: `☁️ 在线/Google (${onlineEnglishVoices.length})` },
              { id: 'local' as const, label: `💻 本地电脑 (${localEnglishVoices.length})` },
              { id: 'en-us' as const, label: '🇺🇸 美音' },
              { id: 'en-gb' as const, label: '🇬🇧 英音' },
              { id: 'all' as const, label: `全部 (${voices.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTab(t.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  filterTab === t.id
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[180px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索音色名 (如 Google / Natural / Daniel)"
              className="w-full min-h-[36px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* System Voices List */}
        {filteredVoices.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <p className="font-bold">当前筛选下暂未检测到浏览器列表音色</p>
            <p>
              • 如果你上方选择了 <strong>「☁️ 在线 Google / 云端语音」</strong>，即使浏览器列表里没有内置 Google 语音，系统也会自动尝试连接在线 Google TTS 并用标准引擎兜底朗读；
            </p>
            <p>
              • 你也可以在 Chrome / Edge 浏览器中打开本站（Edge 自带 Microsoft Natural 在线语音，Chrome 自带 Google US/UK 在线语音），或在 Windows/macOS 系统设置中下载离线英语语音包后点击「刷新音色列表」。
            </p>
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {filteredVoices.map((v) => {
              const selected = voiceURI === v.voiceURI;
              const info = getLangFlagAndLabel(v.lang);
              const isAuditioning = auditioningURI === v.voiceURI;
              const isCloud = isOnlineGoogleOrCloudVoice(v);
              return (
                <div
                  key={v.voiceURI}
                  className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-all ${
                    selected
                      ? 'bg-blue-50/80 dark:bg-blue-950/50 border-blue-500 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm">{info.flag}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[260px]">
                        {v.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {v.lang} · {isCloud ? '☁️ 在线/云端自然语音' : '💻 电脑本地音色'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleAudition(
                          v.voiceURI,
                          v.lang.toLowerCase().startsWith('en-gb') ? 'en-GB' : 'en-US',
                          isCloud ? 'online_google' : 'local'
                        )
                      }
                      className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        isAuditioning
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isAuditioning ? '试听中' : '试听'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectSystemVoice(v)}
                      className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> 已选中
                        </>
                      ) : (
                        <span>使用此音色</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface VoiceSettingsModalProps {
  open: boolean;
  voiceAccent: VoiceAccent;
  voiceEngine?: VoiceEngine;
  voiceURI: string;
  soundEnabled: boolean;
  onChangeVoice: (accent: VoiceAccent, voiceURI: string, engine?: VoiceEngine) => void;
  onClose: () => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  open,
  voiceAccent,
  voiceEngine = 'auto',
  voiceURI,
  soundEnabled,
  onChangeVoice,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="英语口音与语音模块设置"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              🎙️ 英语语音模块与音色设置
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              可自由切换电脑本地语音、在线 Google/云端语音及美音/英音，全站所有学习模块同步生效！
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭语音设置"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <VoiceSettingsPanel
          voiceAccent={voiceAccent}
          voiceEngine={voiceEngine}
          voiceURI={voiceURI}
          soundEnabled={soundEnabled}
          onChangeVoice={onChangeVoice}
        />

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <RippleButton
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-6 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            完成设置
          </RippleButton>
        </div>
      </div>
    </div>
  );
};
