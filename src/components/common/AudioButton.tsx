import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Headphones,
  Lightbulb,
  ListMusic,
  Mic,
  MicOff,
  Play,
  RefreshCw,
  SkipForward,
  Square,
  Star,
  StepForward,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  compareSpokenText,
  isAudioRecordingSupported,
  isSpeechRecognitionSupported,
  speakEnglish,
  speakSequence,
  speakWordByWord,
  startEnglishRecognition,
  stopSpeaking,
} from '../../utils/speech';
import { playClickSound, playCorrectSound } from '../../utils/soundEffects';
import { getPlayableEnglishText } from '../../utils/answerMatching';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { RippleButton } from './FeedbackEffects';

interface AudioControlsProps {
  text: string;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
  showStudio?: boolean;
}

export const AudioControls: React.FC<AudioControlsProps> = ({
  text,
  soundEnabled = true,
  compact = false,
  className = '',
  showStudio = false,
}) => {
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | 'word' | 'shadow' | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [activeWords, setActiveWords] = useState<string[]>([]);
  const [studioOpen, setStudioOpen] = useState(showStudio);

  // Shadowing single-sentence countdown state
  const [shadowPhase, setShadowPhase] = useState<'idle' | 'listening' | 'repeat' | 'done'>('idle');
  const [shadowSec, setShadowSec] = useState(4);
  const shadowTimerRef = useRef<number | null>(null);
  const wordStopRef = useRef<(() => void) | null>(null);

  // Voice recording playback state
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [playingRecord, setPlayingRecord] = useState(false);
  const [recordErr, setRecordErr] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioPlayRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlRef = useRef<string | null>(null);

  const recordingSupported = isAudioRecordingSupported();
  const cleanText = getPlayableEnglishText(text);
  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    recordedUrlRef.current = recordedUrl;
  }, [recordedUrl]);

  useEffect(() => {
    return () => {
      wordStopRef.current?.();
      wordStopRef.current = null;
      if (shadowTimerRef.current !== null) {
        window.clearInterval(shadowTimerRef.current);
        shadowTimerRef.current = null;
      }
      if (audioPlayRef.current) {
        audioPlayRef.current.pause();
        audioPlayRef.current = null;
      }
      stopSpeaking();
      setPlayingMode(null);
      setShadowPhase('idle');
      setPlayingRecord(false);
    };
  }, [text]);

  useEffect(() => {
    return () => {
      wordStopRef.current?.();
      wordStopRef.current = null;
      if (shadowTimerRef.current !== null) {
        window.clearInterval(shadowTimerRef.current);
        shadowTimerRef.current = null;
      }
      if (audioPlayRef.current) {
        audioPlayRef.current.pause();
        audioPlayRef.current = null;
      }
      stopSpeaking();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
      }
    };
  }, []);

  const clearTimersAndPlayback = () => {
    wordStopRef.current?.();
    wordStopRef.current = null;
    if (shadowTimerRef.current !== null) {
      window.clearInterval(shadowTimerRef.current);
      shadowTimerRef.current = null;
    }
    stopSpeaking();
    setActiveWordIdx(null);
    setActiveWords([]);
  };

  const handleSpeak = (rate: 'normal' | 'slow', e?: React.MouseEvent) => {
    e?.stopPropagation();
    playClickSound(soundEnabled);
    clearTimersAndPlayback();
    setShadowPhase('idle');
    speakEnglish(cleanText, {
      rate,
      onStart: () => setPlayingMode(rate),
      onEnd: () => setPlayingMode(null),
      onError: () => setPlayingMode(null),
    });
  };

  const handleWordByWord = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    playClickSound(soundEnabled);
    if (playingMode === 'word') {
      clearTimersAndPlayback();
      setPlayingMode(null);
      return;
    }
    clearTimersAndPlayback();
    setShadowPhase('idle');
    setPlayingMode('word');
    wordStopRef.current = speakWordByWord(cleanText, {
      onWordStart: (idx, words) => {
        setActiveWordIdx(idx);
        setActiveWords(words);
      },
      onComplete: () => {
        setPlayingMode(null);
        setActiveWordIdx(null);
      },
    });
  };

  const handleSingleShadow = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    playClickSound(soundEnabled);
    if (playingMode === 'shadow' || shadowPhase === 'repeat') {
      clearTimersAndPlayback();
      setPlayingMode(null);
      setShadowPhase('idle');
      return;
    }
    clearTimersAndPlayback();
    setStudioOpen(true);
    setPlayingMode('shadow');
    setShadowPhase('listening');
    setShadowSec(4);

    speakEnglish(cleanText, {
      rate: 'slow',
      onEnd: () => {
        setPlayingMode(null);
        setShadowPhase('repeat');
        let left = 4;
        setShadowSec(left);
        shadowTimerRef.current = window.setInterval(() => {
          left -= 1;
          setShadowSec(left);
          if (left <= 0) {
            if (shadowTimerRef.current !== null) window.clearInterval(shadowTimerRef.current);
            shadowTimerRef.current = null;
            setShadowPhase('done');
          }
        }, 1000);
      },
      onError: () => {
        setPlayingMode(null);
        setShadowPhase('idle');
      },
    });
  };

  const toggleRecording = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    playClickSound(soundEnabled);
    setRecordErr(null);

    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setRecording(false);
      return;
    }

    if (!recordingSupported) {
      setRecordErr('当前浏览器不支持网页录音回放，可直接点击示范音频跟着朗读。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current);
          const nextUrl = URL.createObjectURL(blob);
          recordedUrlRef.current = nextUrl;
          setRecordedUrl(nextUrl);
        }
      };

      recorder.start();
      setRecording(true);
      setStudioOpen(true);
    } catch {
      setRecordErr('未能获取麦克风录音权限，请在浏览器设置中允许麦克风，或先跟读示范音频。');
      setRecording(false);
    }
  };

  const playRecordedAudio = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!recordedUrl) return;
    playClickSound(soundEnabled);
    if (audioPlayRef.current) {
      audioPlayRef.current.pause();
    }
    const audio = new Audio(recordedUrl);
    audioPlayRef.current = audio;
    setPlayingRecord(true);
    audio.onended = () => setPlayingRecord(false);
    audio.onerror = () => setPlayingRecord(false);
    audio.play().catch(() => setPlayingRecord(false));
  };

  const btnSize = compact ? 'min-h-[36px] px-2.5 py-1 text-xs' : 'min-h-[42px] px-3.5 py-2 text-xs sm:text-sm';

  return (
    <div className={`space-y-2 ${className}`} onClick={(e) => e.stopPropagation()}>
      <div className="inline-flex items-center gap-1.5 flex-wrap">
        <RippleButton
          type="button"
          onClick={(e) => handleSpeak('normal', e)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer ${btnSize} ${
            playingMode === 'normal'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200/70 dark:border-blue-800'
          }`}
          aria-label={`示范朗读 ${text}`}
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span>{playingMode === 'normal' ? '朗读中' : '示范朗读'}</span>
        </RippleButton>

        <RippleButton
          type="button"
          onClick={(e) => handleSpeak('slow', e)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer ${btnSize} ${
            playingMode === 'slow'
              ? 'bg-orange-500 text-white shadow-sm'
              : 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/60 border border-orange-200/70 dark:border-orange-800'
          }`}
          aria-label={`慢速朗读 ${text}`}
        >
          <Turtle className="w-3.5 h-3.5 shrink-0" />
          <span>{playingMode === 'slow' ? '慢速中' : '慢速'}</span>
        </RippleButton>

        {wordCount > 1 && (
          <RippleButton
            type="button"
            onClick={handleWordByWord}
            className={`inline-flex items-center justify-center gap-1 rounded-xl font-medium transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer ${btnSize} ${
              playingMode === 'word'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/60 border border-violet-200/70 dark:border-violet-800'
            }`}
            aria-label={`逐词朗读 ${text}`}
          >
            <StepForward className="w-3.5 h-3.5 shrink-0" />
            <span>{playingMode === 'word' ? '停止逐词' : '逐词读'}</span>
          </RippleButton>
        )}

        <RippleButton
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playClickSound(soundEnabled);
            setStudioOpen((v) => !v);
          }}
          className={`inline-flex items-center justify-center gap-1 rounded-xl font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${btnSize} ${
            studioOpen || recording || shadowPhase === 'repeat'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700'
          }`}
          aria-label="打开影子跟读与录音回放"
        >
          <Mic className="w-3.5 h-3.5 shrink-0" />
          <span>影子/录音</span>
        </RippleButton>
      </div>

      {/* Word-by-word highlight bar */}
      {playingMode === 'word' && activeWords.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-violet-50/80 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 px-3 py-2">
          <span className="text-[11px] font-semibold text-violet-700 dark:text-violet-300 mr-1">逐词听音：</span>
          {activeWords.map((w, idx) => (
            <span
              key={idx}
              className={`px-2 py-0.5 rounded-md text-xs font-bold transition-colors ${
                activeWordIdx === idx
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {w}
            </span>
          ))}
        </div>
      )}

      {/* Expandable Shadowing & Voice Recording Mini Studio */}
      {studioOpen && (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <RippleButton
              type="button"
              onClick={handleSingleShadow}
              className={`min-h-[34px] px-3 py-1 rounded-lg font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                playingMode === 'shadow' || shadowPhase === 'repeat'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>
                {playingMode === 'shadow'
                  ? '示范中，请先听…'
                  : shadowPhase === 'repeat'
                  ? `请跟读！(${shadowSec}s)`
                  : '影子跟读(播完停顿)'}
              </span>
            </RippleButton>

            <RippleButton
              type="button"
              onClick={toggleRecording}
              className={`min-h-[34px] px-3 py-1 rounded-lg font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                recording
                  ? 'bg-rose-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              }`}
            >
              {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{recording ? '点击停止录音' : '录制我的发音'}</span>
            </RippleButton>

            {recordedUrl && (
              <>
                <RippleButton
                  type="button"
                  onClick={playRecordedAudio}
                  className={`min-h-[34px] px-3 py-1 rounded-lg font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    playingRecord
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{playingRecord ? '正在回放…' : '回放我的录音'}</span>
                </RippleButton>

                <RippleButton
                  type="button"
                  onClick={(e) => handleSpeak('normal', e)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  对比原音
                </RippleButton>
              </>
            )}
          </div>

          {shadowPhase === 'repeat' && (
            <p className="text-blue-700 dark:text-blue-300 font-semibold">
              🎙️ 暂停中（剩余 {shadowSec} 秒）：请照着刚才听到的节奏大声跟读一遍！
            </p>
          )}
          {shadowPhase === 'done' && (
            <p className="text-emerald-700 dark:text-emerald-300 font-semibold">
              ✓ 影子跟读回合结束！你可以再试一次，或点击「录制我的发音」自己听一下对比效果。
            </p>
          )}
          {recordErr && (
            <p className="text-amber-700 dark:text-amber-300">{recordErr}</p>
          )}
        </div>
      )}
    </div>
  );
};

interface LineByLinePlayerProps {
  lines: string[];
  soundEnabled?: boolean;
  onActiveLineChange?: (index: number | null) => void;
  compact?: boolean;
}

export const LineByLinePlayer: React.FC<LineByLinePlayerProps> = ({
  lines,
  soundEnabled = true,
  onActiveLineChange,
  compact = false,
}) => {
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, [lines]);

  const togglePlay = (rate: 'normal' | 'slow') => {
    playClickSound(soundEnabled);
    if (playingMode) {
      stopRef.current?.();
      setPlayingMode(null);
      onActiveLineChange?.(null);
      if (playingMode === rate) return;
    }
    setPlayingMode(rate);
    stopRef.current = speakSequence(
      lines,
      rate,
      (idx) => onActiveLineChange?.(idx),
      () => {
        setPlayingMode(null);
        onActiveLineChange?.(null);
      },
      rate === 'slow' ? 650 : 420
    );
  };

  return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      <RippleButton
        type="button"
        onClick={() => togglePlay('normal')}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'
        } ${
          playingMode === 'normal'
            ? 'bg-rose-600 text-white shadow-sm'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {playingMode === 'normal' ? <Square className="w-3.5 h-3.5" /> : <ListMusic className="w-4 h-4" />}
        <span>{playingMode === 'normal' ? '停止逐句' : '逐句播放'}</span>
      </RippleButton>

      <RippleButton
        type="button"
        onClick={() => togglePlay('slow')}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'
        } ${
          playingMode === 'slow'
            ? 'bg-orange-500 text-white shadow-sm'
            : 'bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 border border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-200'
        }`}
      >
        <Turtle className="w-4 h-4" />
        <span>{playingMode === 'slow' ? '停止慢速' : '慢速逐句'}</span>
      </RippleButton>
    </div>
  );
};

interface SpeakingPracticeBoxProps {
  targetText: string;
  targetIpa?: string;
  targetZh?: string;
  tipText?: string;
  soundEnabled?: boolean;
  onPracticeDone?: (result: 'good' | 'practice') => void;
  onSkip?: () => void;
}

export const SpeakingPracticeBox: React.FC<SpeakingPracticeBoxProps> = ({
  targetText,
  targetIpa,
  targetZh,
  tipText,
  soundEnabled = true,
  onPracticeDone,
  onSkip,
}) => {
  const [listening, setListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    matched: boolean;
    percent: number;
    stars: number;
    hintZh: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selfEval, setSelfEval] = useState<'good' | 'practice' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const supported = isSpeechRecognitionSupported();
  const { isOnline } = useOnlineStatus();

  useEffect(() => {
    setRecognizedText(null);
    setFeedback(null);
    setErrorMsg(null);
    setSelfEval(null);
    setShowHint(false);
    setListening(false);
    return () => {
      stopRef.current?.();
    };
  }, [targetText]);

  const handleStartListen = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }
    setErrorMsg(null);
    setRecognizedText(null);
    setFeedback(null);
    setListening(true);

    stopRef.current = startEnglishRecognition({
      onResult: (transcript) => {
        setRecognizedText(transcript);
        const cmp = compareSpokenText(targetText, transcript);
        setFeedback({
          matched: cmp.matched,
          percent: cmp.percent,
          stars: cmp.stars,
          hintZh: cmp.hintZh,
        });
        playCorrectSound(soundEnabled);
        onPracticeDone?.(cmp.stars >= 2 ? 'good' : 'practice');
      },
      onError: (reason) => {
        setErrorMsg(reason);
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  const handleSelfEval = (grade: 'good' | 'practice') => {
    setSelfEval(grade);
    if (grade === 'good') {
      playCorrectSound(soundEnabled);
    } else {
      playClickSound(soundEnabled);
    }
    onPracticeDone?.(grade);
  };

  const playableTarget = getPlayableEnglishText(targetText);
  const wordBreakdown = playableTarget
    .split(/\s+/)
    .filter(Boolean);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-4 space-y-3.5">
      {/* Prompt & Model Audio Controls (Normal / Slow / Word-by-word / Shadow & Record) */}
      <div className="space-y-2.5">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">跟读练习模式 · 先听示范，再开口跟读或录音对比</p>
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{targetText}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {targetIpa && <span className="font-ipa text-blue-700 dark:text-blue-300">{targetIpa}</span>}
            {targetIpa && targetZh && <span aria-hidden="true">·</span>}
            {targetZh && <span>中文提示：{targetZh}</span>}
          </div>
        </div>

        <AudioControls text={targetText} soundEnabled={soundEnabled} compact showStudio />
      </div>

      {supported && !isOnline && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          当前处于离线状态：浏览器在线语音识别需要联网。你可以直接使用上方「录制我的发音」离线录音对比，或点击下方「手动确认：我已说对」继续学习！
        </div>
      )}

      {/* Recognition & Manual Self-Eval Controls */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800">
        {supported && (
          <RippleButton
            type="button"
            onClick={handleStartListen}
            className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer ${
              listening
                ? 'bg-rose-600 text-white shadow-sm'
                : !isOnline
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                : 'bg-violet-600 text-white hover:bg-violet-700 shadow-sm'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>
              {listening ? '正在聆听…点击停止' : !isOnline ? '语音识别（需联网）' : '开始跟读（语音识别）'}
            </span>
          </RippleButton>
        )}

        <RippleButton
          type="button"
          onClick={() => handleSelfEval('good')}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            selfEval === 'good'
              ? 'bg-emerald-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{supported ? '手动确认：我已说对' : '我已跟读'}</span>
        </RippleButton>

        <RippleButton
          type="button"
          onClick={() => handleSelfEval('practice')}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            selfEval === 'practice'
              ? 'bg-blue-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>还需练习</span>
        </RippleButton>
      </div>

      {/* Fallback Helper Bar: Listen Again / Show Hint / Skip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => speakEnglish(playableTarget, { rate: 'slow' })}
          className="min-h-[34px] px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 text-orange-600" />
          <span>再听一次(慢速)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            setShowHint((h) => !h);
          }}
          className="min-h-[34px] px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 inline-flex items-center gap-1 cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>{showHint ? '收起提示' : '看提示'}</span>
        </button>

        {onSkip && (
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onSkip();
            }}
            className="min-h-[34px] px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400 inline-flex items-center gap-1 cursor-pointer ml-auto"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>跳过此句</span>
          </button>
        )}
      </div>

      {/* Hint Drawer */}
      {showHint && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-950 dark:text-amber-100 space-y-1.5">
          {tipText && <p><strong>表达提示：</strong>{tipText}</p>}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold">逐词点击单独听音：</span>
            {wordBreakdown.map((w, i) => (
              <button
                key={i}
                type="button"
                onClick={() => speakEnglish(w.replace(/[^a-zA-Z0-9'-]/g, ''), { rate: 'slow' })}
                className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-300/80 dark:border-amber-700 text-slate-900 dark:text-white font-semibold hover:bg-amber-100 cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recognition Result with mandatory cautious disclaimer */}
      {recognizedText && feedback && (
        <div className="rounded-xl p-3.5 text-sm border bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              识别文本：<span className="font-bold">“{recognizedText}”</span>
            </p>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= feedback.stars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                文字匹配参考 {feedback.percent}%（仅供参考）
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 bg-emerald-200/70 dark:bg-emerald-900 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-600 rounded-full transition-all" style={{ width: `${feedback.percent}%` }} />
          </div>

          <p className="text-xs leading-relaxed">{feedback.hintZh}</p>

          <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 border border-amber-200/80 dark:border-amber-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>仅供参考：</strong>背景噪音、不同口音、语速语调及浏览器识别模型限制都可能影响识别结果，本功能无法精确判断发音是否标准。
            </span>
          </div>
        </div>
      )}

      {/* Recognition Error Fallback Banner */}
      {errorMsg && (
        <div className="rounded-xl p-3 text-xs bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100 space-y-2">
          <p>{errorMsg}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelfEval('good')}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
            >
              我已读对，记录练习
            </button>
            <button
              type="button"
              onClick={() => speakEnglish(playableTarget, { rate: 'slow' })}
              className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-blue-300 text-blue-700 dark:text-blue-300 font-semibold cursor-pointer"
            >
              再听一次慢速
            </button>
          </div>
        </div>
      )}

      {/* Self-eval confirmation */}
      {selfEval && !recognizedText && (
        <div className="rounded-xl p-3 text-xs font-medium border bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200">
          {selfEval === 'good'
            ? '太棒了！已完成本次开口确认，练习次数已记录 +1。可以点击上方「录制我的发音」听听自己的声音哦！'
            : '没关系，已记录练习次数 +1！建议先点「逐词读」和「慢速」，多听两遍再跟读会越来越顺口！'}
        </div>
      )}
    </div>
  );
};
