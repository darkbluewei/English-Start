// Web Speech Synthesis, Online Google TTS Fallback, Word-by-Word Playback & Speech Recognition helpers
import { VoiceAccent, VoiceEngine } from '../types';

let cachedVoices: SpeechSynthesisVoice[] = [];
let preferredAccent: VoiceAccent = 'en-US';
let preferredEngine: VoiceEngine = 'auto';
let preferredVoiceURI = '';
let activeAudioEl: HTMLAudioElement | null = null;
const voiceListeners = new Set<() => void>();
const speechNoticeListeners = new Set<(msg: string) => void>();

export function subscribeSpeechNotice(listener: (msg: string) => void): () => void {
  speechNoticeListeners.add(listener);
  return () => {
    speechNoticeListeners.delete(listener);
  };
}

function emitSpeechNotice(msg: string): void {
  speechNoticeListeners.forEach((cb) => cb(msg));
}

export function isNetworkOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
    voiceListeners.forEach((cb) => cb());
  };
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function subscribeVoicesChanged(listener: () => void): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

export function getAllSystemVoices(): SpeechSynthesisVoice[] {
  return loadVoices();
}

export function getAvailableEnglishVoices(): SpeechSynthesisVoice[] {
  const voices = loadVoices();
  return voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
}

export function isOnlineGoogleOrCloudVoice(v: SpeechSynthesisVoice): boolean {
  const name = v.name.toLowerCase();
  return !v.localService || name.includes('google') || name.includes('online') || name.includes('natural');
}

export function setSpeechPreferences(prefs: {
  accent?: VoiceAccent;
  voiceURI?: string;
  engine?: VoiceEngine;
}): void {
  if (prefs.accent) {
    preferredAccent = prefs.accent;
  }
  if (prefs.voiceURI !== undefined) {
    preferredVoiceURI = prefs.voiceURI;
  }
  if (prefs.engine) {
    preferredEngine = prefs.engine;
  }
}

export function getSpeechPreferences(): {
  accent: VoiceAccent;
  voiceURI: string;
  engine: VoiceEngine;
} {
  return {
    accent: preferredAccent,
    voiceURI: preferredVoiceURI,
    engine: preferredEngine,
  };
}

function normalizeLang(lang: string): string {
  return lang.replace('_', '-').toLowerCase();
}

export function pickEnglishVoice(
  overrideAccent?: VoiceAccent,
  overrideVoiceURI?: string,
  overrideEngine?: VoiceEngine
): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const targetURI = overrideVoiceURI !== undefined ? overrideVoiceURI : preferredVoiceURI;
  if (targetURI) {
    const exact = voices.find((v) => v.voiceURI === targetURI);
    if (exact) return exact;
  }

  const engine = overrideEngine || preferredEngine;
  const accent = (overrideAccent || preferredAccent).toLowerCase();

  let pool = voices.filter((v) => normalizeLang(v.lang).startsWith('en'));
  if (pool.length === 0) pool = voices;

  if (engine === 'local') {
    const localOnly = pool.filter((v) => v.localService);
    if (localOnly.length > 0) pool = localOnly;
  } else if (engine === 'online_google') {
    const googleOrOnline = pool.filter((v) => isOnlineGoogleOrCloudVoice(v));
    if (googleOrOnline.length > 0) pool = googleOrOnline;
  }

  const accentMatches = pool.filter((v) => normalizeLang(v.lang).startsWith(accent));

  const priorityKeywords =
    engine === 'local'
      ? accent === 'en-gb'
        ? ['daniel', 'serena', 'kate', 'george', 'hazel', 'uk', 'british']
        : ['samantha', 'alex', 'david', 'zira', 'mark', 'aria', 'us']
      : accent === 'en-gb'
      ? ['google', 'natural', 'online', 'sonia', 'libby', 'ryan', 'daniel', 'serena', 'kate', 'uk']
      : ['google', 'natural', 'online', 'aria', 'jenny', 'guy', 'samantha', 'alex', 'us'];

  const findBestInList = (list: SpeechSynthesisVoice[]) => {
    for (const kw of priorityKeywords) {
      const hit = list.find((v) => v.name.toLowerCase().includes(kw));
      if (hit) return hit;
    }
    return list[0] || null;
  };

  if (accentMatches.length > 0) {
    return findBestInList(accentMatches);
  }

  return findBestInList(pool);
}

let speechSessionCounter = 0;

export function stopSpeaking(): void {
  speechSessionCounter += 1;
  if (activeAudioEl) {
    try {
      activeAudioEl.onplay = null;
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.pause();
      activeAudioEl.src = '';
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

function speakWithWebSpeech(
  text: string,
  options?: {
    rate?: 'slow' | 'normal' | number;
    accent?: VoiceAccent;
    voiceURI?: string;
    engine?: VoiceEngine;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
  sessionToken = speechSessionCounter
): void {
  if (!isSpeechSynthesisSupported()) {
    options?.onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickEnglishVoice(options?.accent, options?.voiceURI, options?.engine);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = options?.accent || preferredAccent;
    }
    if (typeof options?.rate === 'number') {
      utterance.rate = options.rate;
    } else {
      utterance.rate = options?.rate === 'slow' ? 0.65 : 0.96;
    }
    utterance.pitch = 1.02;

    utterance.onstart = () => {
      if (sessionToken === speechSessionCounter) options?.onStart?.();
    };
    utterance.onend = () => {
      if (sessionToken === speechSessionCounter) options?.onEnd?.();
    };
    utterance.onerror = () => {
      if (sessionToken === speechSessionCounter) options?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (sessionToken === speechSessionCounter) options?.onError?.();
  }
}

export function speakEnglish(
  text: string,
  options?: {
    rate?: 'slow' | 'normal' | number;
    accent?: VoiceAccent;
    voiceURI?: string;
    engine?: VoiceEngine;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  stopSpeaking();
  const sessionToken = speechSessionCounter;
  const engine = options?.engine || preferredEngine;
  const targetURI = options?.voiceURI !== undefined ? options.voiceURI : preferredVoiceURI;
  const accent = options?.accent || preferredAccent;

  // If online_google mode is explicitly chosen and no specific system voiceURI is locked,
  // check online availability first with a 3s timeout so we never hang silently.
  if (engine === 'online_google' && !targetURI && typeof Audio !== 'undefined') {
    if (!isNetworkOnline()) {
      emitSpeechNotice('当前处于离线状态：在线 Google 语音需要联网，已自动为您改用设备本地语音朗读。');
      speakWithWebSpeech(text, { ...options, engine: 'local' }, sessionToken);
      return;
    }

    const voices = loadVoices();
    const hasBrowserGoogle = voices.some(
      (v) =>
        normalizeLang(v.lang).startsWith(accent.toLowerCase()) &&
        v.name.toLowerCase().includes('google')
    );
    if (!hasBrowserGoogle && text.trim().length > 0 && text.trim().length <= 180) {
      const speedParam = options?.rate === 'slow' || (typeof options?.rate === 'number' && options.rate < 0.8) ? '0.35' : '1';
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(
        accent
      )}&client=tw-ob&ttsspeed=${speedParam}&q=${encodeURIComponent(text.trim())}`;
      try {
        const audio = new Audio(url);
        activeAudioEl = audio;
        let fellBack = false;
        let loadTimer: number | null = window.setTimeout(() => {
          triggerFallback();
        }, 3200);
        const clearLoadTimer = () => {
          if (loadTimer !== null) {
            window.clearTimeout(loadTimer);
            loadTimer = null;
          }
        };
        const triggerFallback = () => {
          clearLoadTimer();
          if (fellBack || sessionToken !== speechSessionCounter) return;
          fellBack = true;
          if (activeAudioEl === audio) {
            try {
              audio.pause();
              audio.src = '';
            } catch {
              // ignore
            }
            activeAudioEl = null;
          }
          if (!isNetworkOnline()) {
            emitSpeechNotice('当前网络已断开，在线 Google 语音无法连接，已自动改用设备本地语音朗读。');
          } else {
            emitSpeechNotice('在线 Google 语音连接超时或受限，已自动切换为本地语音继续朗读。');
          }
          speakWithWebSpeech(text, { ...options, engine: 'local' }, sessionToken);
        };
        audio.onplaying = () => {
          clearLoadTimer();
          if (sessionToken === speechSessionCounter) options?.onStart?.();
        };
        audio.onended = () => {
          clearLoadTimer();
          if (activeAudioEl === audio) activeAudioEl = null;
          if (sessionToken === speechSessionCounter) options?.onEnd?.();
        };
        audio.onerror = triggerFallback;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(triggerFallback);
        }
        return;
      } catch {
        // Fallback immediately to Web Speech API
      }
    }
  }

  speakWithWebSpeech(text, options, sessionToken);
}

/**
 * Split long multi-sentence / multi-paragraph English passages into safe chunks (~180 chars)
 * so browser SpeechSynthesis does not cut off mid-speech.
 */
export function speakLongTextQueued(
  fullText: string,
  options?: {
    rate?: 'slow' | 'normal';
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): () => void {
  const cleaned = fullText.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    options?.onEnd?.();
    return () => {};
  }
  const rawSentences = cleaned.match(/[^.!?;]+[.!?;]*\s*/g) || [cleaned];
  const chunks: string[] = [];
  let current = '';
  for (const seg of rawSentences) {
    const piece = seg.trim();
    if (!piece) continue;
    if (current && (current + ' ' + piece).length > 180) {
      chunks.push(current);
      current = piece;
    } else {
      current = current ? `${current} ${piece}` : piece;
    }
  }
  if (current) chunks.push(current);

  let cancelled = false;
  let timerId: number | null = null;
  let started = false;

  const playChunk = (idx: number) => {
    if (cancelled || idx >= chunks.length) {
      if (!cancelled) options?.onEnd?.();
      return;
    }
    speakEnglish(chunks[idx], {
      rate: options?.rate || 'normal',
      onStart: () => {
        if (!cancelled && !started) {
          started = true;
          options?.onStart?.();
        }
      },
      onEnd: () => {
        if (!cancelled) {
          timerId = window.setTimeout(() => playChunk(idx + 1), 160);
        }
      },
      onError: () => {
        if (!cancelled) options?.onError?.();
      },
    });
  };

  playChunk(0);

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
    stopSpeaking();
  };
}

export function getActiveVoiceDisplayLabel(): string {
  const prefs = getSpeechPreferences();
  const voice = pickEnglishVoice(prefs.accent, prefs.voiceURI, prefs.engine);
  if (prefs.engine === 'online_google' && !prefs.voiceURI) {
    return `在线语音尝试 (${prefs.accent}) · 合成音频`;
  }
  if (voice) {
    return `${voice.name} (${voice.lang})`;
  }
  return `浏览器默认语音 (${prefs.accent})`;
}

export function playAudioSourceOrSpeech(params: {
  audioUrl?: string;
  fallbackText: string;
  rate?: 'slow' | 'normal' | number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): void {
  const { audioUrl, fallbackText, rate = 'normal', onStart, onEnd, onError } = params;
  if (audioUrl && typeof Audio !== 'undefined') {
    stopSpeaking();
    try {
      const el = new Audio(audioUrl);
      activeAudioEl = el;
      el.playbackRate = rate === 'slow' ? 0.72 : typeof rate === 'number' ? rate : 1;
      el.onplay = () => onStart?.();
      el.onended = () => {
        if (activeAudioEl === el) activeAudioEl = null;
        onEnd?.();
      };
      el.onerror = () => {
        if (activeAudioEl === el) activeAudioEl = null;
        speakEnglish(fallbackText, { rate, onStart, onEnd, onError });
      };
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (activeAudioEl === el) activeAudioEl = null;
          speakEnglish(fallbackText, { rate, onStart, onEnd, onError });
        });
      }
      return;
    } catch {
      // fall through to TTS
    }
  }
  speakEnglish(fallbackText, { rate, onStart, onEnd, onError });
}

export function speakSequence(
  lines: string[],
  rate: 'slow' | 'normal',
  onLineStart: (index: number) => void,
  onComplete: () => void,
  pauseMs = 450
): () => void {
  let cancelled = false;
  let timerId: number | null = null;

  const playNext = (index: number) => {
    if (cancelled || index >= lines.length) {
      if (!cancelled) onComplete();
      return;
    }
    onLineStart(index);
    speakEnglish(lines[index], {
      rate,
      onEnd: () => {
        if (!cancelled) {
          timerId = window.setTimeout(() => playNext(index + 1), pauseMs);
        }
      },
      onError: () => {
        if (!cancelled) onComplete();
      },
    });
  };

  playNext(0);

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
    stopSpeaking();
  };
}

export function speakWordByWord(
  text: string,
  options?: {
    onWordStart?: (wordIndex: number, words: string[]) => void;
    onComplete?: () => void;
    pauseMs?: number;
  }
): () => void {
  const words = text
    .replace(/\.\.\./g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, ''))
    .filter(Boolean);

  if (words.length === 0) {
    options?.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  let timerId: number | null = null;
  const pause = options?.pauseMs ?? 360;

  const playWord = (idx: number) => {
    if (cancelled || idx >= words.length) {
      if (!cancelled) options?.onComplete?.();
      return;
    }
    options?.onWordStart?.(idx, words);
    speakEnglish(words[idx], {
      rate: 0.78,
      onEnd: () => {
        if (!cancelled) {
          timerId = window.setTimeout(() => playWord(idx + 1), pause);
        }
      },
      onError: () => {
        if (!cancelled) options?.onComplete?.();
      },
    });
  };

  playWord(0);

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
    stopSpeaking();
  };
}

// Web Speech Recognition
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
    length: number;
  };
}

function getRecognitionConstructor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as Record<string, unknown>;
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  return (Ctor as new () => SpeechRecognitionInstance) || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionConstructor() !== null;
}

export function isAudioRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function startEnglishRecognition(callbacks: {
  onResult: (transcript: string) => void;
  onError: (reason: string) => void;
  onEnd: () => void;
}): () => void {
  if (!isNetworkOnline()) {
    callbacks.onError(
      '当前处于离线状态：浏览器语音识别通常需要联网。你可以直接使用下方“我已跟读”/“手动确认”，或点击“录制我的发音”离线回放对比，练习进度照常本地保存！'
    );
    callbacks.onEnd();
    return () => {};
  }

  const Ctor = getRecognitionConstructor();
  if (!Ctor) {
    callbacks.onError('当前浏览器暂不支持语音识别，你可以直接使用下方“我已跟读”/“还需练习”按钮或录音回放完成练习！');
    callbacks.onEnd();
    return () => {};
  }

  try {
    const recognition = new Ctor();
    recognition.lang = preferredAccent;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    let settled = false;
    let hasResult = false;
    let hasError = false;
    let timeoutId: number | null = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      hasError = true;
      try {
        recognition.abort();
      } catch {
        // ignore
      }
      callbacks.onError('语音识别响应超时。可靠近麦克风再试一次，或使用录音回放与「手动确认」完成练习。');
      callbacks.onEnd();
    }, 12000);

    const clearTimer = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      clearTimer();
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        hasResult = true;
        callbacks.onResult(transcript.trim());
      } else {
        hasError = true;
        callbacks.onError('未能识别到清晰英文词句，可能是音量偏轻。建议靠近麦克风再试，或点「手动确认」继续。');
      }
    };

    recognition.onerror = (event: { error: string }) => {
      clearTimer();
      if (settled) return;
      hasError = true;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacks.onError('未开启麦克风权限。你可以允许浏览器访问麦克风，或直接点击下方手动确认按钮继续学习，不会影响进度。');
      } else if (event.error === 'no-speech') {
        callbacks.onError('没有检测到清晰语音。可靠近麦克风重试，或点击“再听一次”/“我已跟读”继续。');
      } else {
        callbacks.onError('语音识别暂不可用（可能受网络或浏览器限制）。你可以使用录音回放对比，或手动确认完成跟读！');
      }
    };

    recognition.onend = () => {
      clearTimer();
      if (settled) return;
      settled = true;
      if (!hasResult && !hasError) {
        callbacks.onError('本次收音未捕获到有效英文文本，你可以再试一次或点击下方「手动确认」继续。');
      }
      callbacks.onEnd();
    };

    recognition.start();

    return () => {
      settled = true;
      clearTimer();
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    };
  } catch {
    callbacks.onError('当前环境无法启动语音识别，请放心使用下方自评确认或“跳过”按钮继续学习。');
    callbacks.onEnd();
    return () => {};
  }
}

export function compareSpokenText(target: string, spoken: string): {
  matched: boolean;
  ratio: number;
  percent: number;
  stars: number;
  hintZh: string;
} {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = normalize(target);
  const spokenWords = normalize(spoken);

  if (targetWords.length === 0 || spokenWords.length === 0) {
    return {
      matched: false,
      ratio: 0.2,
      percent: 30,
      stars: 1,
      hintZh: '识别出的词汇较少。此结果仅供参考（环境噪音或收音距离都可能影响识别），建议点“慢速朗读”再试一次，或手动确认继续。',
    };
  }

  let hits = 0;
  for (const tw of targetWords) {
    if (
      spokenWords.some(
        (sw) =>
          sw === tw ||
          (tw.length >= 3 && sw.includes(tw.slice(0, 3))) ||
          (sw.length >= 3 && tw.includes(sw.slice(0, 3)))
      )
    ) {
      hits++;
    }
  }

  const ratio = Math.min(1, hits / targetWords.length);
  const percent = Math.round(ratio * 100);

  if (ratio >= 0.75) {
    return {
      matched: true,
      ratio,
      percent,
      stars: 3,
      hintZh: '目标关键词大多能被识别出来！提示：识别仅反映文字匹配度，仅供参考；建议结合“录音回放”亲自听一听节奏与重音。',
    };
  }
  if (ratio >= 0.4) {
    return {
      matched: true,
      ratio,
      percent,
      stars: 2,
      hintZh: '识别到了部分关键词，勇敢开口很棒！结果仅供参考，可点“逐词朗读”听清连读弱读后再对比一次。',
    };
  }
  return {
    matched: false,
    ratio,
    percent: Math.max(15, percent),
    stars: 1,
    hintZh: '识别文本与原句差异较大（可能受口音、噪音或语速影响，仅供参考）。你可以用“录音回放”自己对照，或直接手动确认进入下一句。',
  };
}
