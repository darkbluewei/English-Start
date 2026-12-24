import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Brain,
  Gamepad2,
  Home,
  Mic,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Upload,
  Volume2,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CustomExpressionItem, NaturalSpeechItem, NavTab, PhraseItem, UserProfile, VocabWord } from './types';
import { VOCAB_WORDS } from './data/vocabData';
import { PHRASES_DATA } from './data/phrasesData';
import { GRAMMAR_TOPICS } from './data/grammarData';
import { SPEAKING_SCENARIOS } from './data/scenariosData';
import { getNaturalSpeechItemById } from './data/naturalSpeechData';
import {
  clearAllLearningData,
  createDefaultProfile,
  getTodayStr,
  hydrateProfileFromIndexedDB,
  incrementDailyReviewCount,
  loadProfile,
  recordGameHistory,
  recordMistakeItem,
  saveProfile,
  subscribeStorageNotice,
  updateSRSItem,
} from './utils/storage';
import { playClickSound } from './utils/soundEffects';
import { setSpeechPreferences, stopSpeaking, subscribeSpeechNotice } from './utils/speech';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { HomeDashboard } from './components/home/HomeDashboard';
import { AlphabetModule } from './components/modules/AlphabetModule';
import { PhonicsModule } from './components/modules/PhonicsModule';
import { VocabularyModule } from './components/modules/VocabularyModule';
import { PhrasesModule } from './components/modules/PhrasesModule';
import { GrammarModule } from './components/modules/GrammarModule';
import { ScenariosModule } from './components/modules/ScenariosModule';
import { ReviewModule } from './components/modules/ReviewModule';
import { ProgressView } from './components/modules/ProgressView';
import { VoiceSettingsModal } from './components/common/VoiceSettingsPanel';
import { DiagnosticPlacementModal } from './components/onboarding/DiagnosticPlacementModal';
import { LearningPathSettingsModal } from './components/common/LearningPathSettingsModal';
import { EntryImportModal } from './components/common/EntryImportModal';
import { ImportEntryKind } from './utils/customEntries';
import { LevelUpModal } from './components/common/LevelUpModal';
import { OfflineBanner } from './components/common/OfflineIndicator';
import { PWAInstallButton } from './components/common/PWAInstallButton';
import {
  getComboMilestoneBonus,
  getLevelStatus,
  LevelDefinition,
  LINGO_DAILY_TIPS,
  MAX_DAILY_LINGO_HINTS,
} from './utils/gamification';

const GamesModule = lazy(() =>
  import('./components/modules/GamesModule').then((m) => ({ default: m.GamesModule }))
);
const MemoryMethodView = lazy(() =>
  import('./components/modules/MemoryMethodView').then((m) => ({ default: m.MemoryMethodView }))
);
const ContentSearchModule = lazy(() =>
  import('./components/modules/ContentSearchModule').then((m) => ({ default: m.ContentSearchModule }))
);
const ExpressionLadderModule = lazy(() =>
  import('./components/modules/ExpressionLadderModule').then((m) => ({
    default: m.ExpressionLadderModule,
  }))
);
const SlangIdiomsModule = lazy(() =>
  import('./components/modules/SlangIdiomsModule').then((m) => ({ default: m.SlangIdiomsModule }))
);
const FamousSpeechesModule = lazy(() =>
  import('./components/modules/FamousSpeechesModule').then((m) => ({
    default: m.FamousSpeechesModule,
  }))
);
const NaturalSpeechModule = lazy(() =>
  import('./components/modules/NaturalSpeechModule').then((m) => ({ default: m.NaturalSpeechModule }))
);
const AuthenticMaterialsModule = lazy(() =>
  import('./components/modules/AuthenticMaterialsModule').then((m) => ({
    default: m.AuthenticMaterialsModule,
  }))
);
const MyNotebookModule = lazy(() =>
  import('./components/modules/MyNotebookModule').then((m) => ({ default: m.MyNotebookModule }))
);

const BOTTOM_NAV: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'vocab', label: '学词句', icon: BookOpen },
  { id: 'speaking', label: '听说实战', icon: Mic },
  { id: 'review', label: '复习', icon: RefreshCw },
  { id: 'games', label: '游戏', icon: Gamepad2 },
  { id: 'progress', label: '我的', icon: BarChart3 },
];

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !loadProfile().onboardingCompleted);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [showDiagnosticModal, setShowDiagnosticModal] = useState<boolean>(false);
  const [showLearningPathSettings, setShowLearningPathSettings] = useState<boolean>(false);
  const [celebrateLevel, setCelebrateLevel] = useState<LevelDefinition | null>(null);
  const [comboToast, setComboToast] = useState<string | null>(null);
  const [speechNoticeToast, setSpeechNoticeToast] = useState<string | null>(null);
  const [storageNoticeToast, setStorageNoticeToast] = useState<string | null>(null);
  const [activeLingoHint, setActiveLingoHint] = useState<{ zh: string; en: string } | null>(null);
  const [naturalSpeechTargetId, setNaturalSpeechTargetId] = useState<string | null>(null);
  const [reviewLaunchMode, setReviewLaunchMode] = useState<'due' | 'comeback'>('due');
  const [importModalState, setImportModalState] = useState<{
    visible: boolean;
    tab: 'single' | 'batch' | 'manage';
    kind: ImportEntryKind;
  }>({ visible: false, tab: 'batch', kind: 'vocab' });
  const profileRef = useRef<UserProfile>(profile);
  const skipNextSaveRef = useRef(false);

  const customVocabWords = profile.customVocabWords || [];
  const customPhrases = profile.customPhrases || [];
  const totalVocabCount = VOCAB_WORDS.length + customVocabWords.length;
  const totalPhraseCount = PHRASES_DATA.length + customPhrases.length;

  // Recover from IndexedDB if localStorage was evicted while IndexedDB still has saved progress
  useEffect(() => {
    void hydrateProfileFromIndexedDB().then((recovered) => {
      if (recovered) {
        setProfile(recovered);
        setShowOnboarding(!recovered.onboardingCompleted);
      }
    });
  }, []);

  // Subscribe to offline/network speech fallback notices so online TTS never fails silently
  useEffect(() => {
    let timer: number | null = null;
    const unsub = subscribeSpeechNotice((msg) => {
      setSpeechNoticeToast(msg);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setSpeechNoticeToast(null), 4600);
    });
    return () => {
      unsub();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  // Subscribe to localStorage quota/write warnings so data risk is never silent
  useEffect(() => {
    let timer: number | null = null;
    const unsub = subscribeStorageNotice((msg) => {
      setStorageNoticeToast(msg);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setStorageNoticeToast(null), 5000);
    });
    return () => {
      unsub();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  // Sync speech engine/accent/voiceURI preferences on initial load & profile changes
  useEffect(() => {
    setSpeechPreferences({
      accent: profile.voiceAccent || 'en-US',
      voiceURI: profile.voiceURI || '',
      engine: profile.voiceEngine || 'auto',
    });
  }, [profile.voiceAccent, profile.voiceURI, profile.voiceEngine]);

  useEffect(() => {
    profileRef.current = profile;
    document.documentElement.classList.toggle('dark', Boolean(profile.darkMode));
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    saveProfile(profile);
  }, [profile]);

  // Flush synchronously before tab hide, page refresh, or browser close to guarantee zero progress loss
  useEffect(() => {
    const flushProfile = () => {
      if (!skipNextSaveRef.current) {
        saveProfile(profileRef.current);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushProfile();
      }
    };
    window.addEventListener('beforeunload', flushProfile);
    window.addEventListener('pagehide', flushProfile);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', flushProfile);
      window.removeEventListener('pagehide', flushProfile);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Detect level-up and show gentle celebratory modal
  useEffect(() => {
    const levelStatus = getLevelStatus(profile.xp);
    const celebrated = profile.lastCelebratedLevel || 1;
    if (levelStatus.current.level > celebrated) {
      setCelebrateLevel(levelStatus.current);
      setProfile((prev) => ({
        ...prev,
        lastCelebratedLevel: levelStatus.current.level,
      }));
    }
  }, [profile.xp, profile.lastCelebratedLevel]);

  // Track full daily plan completion for the 7-day plan badge
  useEffect(() => {
    const today = getTodayStr();
    const dp = profile.dailyPlan;
    const allDoneToday =
      dp.date === today && dp.reviewDone && dp.newWordsDone && dp.speakingDone && dp.gameDone;
    const completedDates = profile.dailyPlanCompletedDates || [];
    if (allDoneToday && !completedDates.includes(today)) {
      setProfile((prev) => {
        const prevDates = prev.dailyPlanCompletedDates || [];
        if (prevDates.includes(today)) return prev;
        return {
          ...prev,
          dailyPlanCompletedDates: [...prevDates, today],
          completedDailyPlansCount: (prev.completedDailyPlansCount || 0) + 1,
        };
      });
    }
  }, [profile.dailyPlan, profile.dailyPlanCompletedDates]);

  const navigateTo = (tab: NavTab, options?: { reviewMode?: 'due' | 'comeback' }) => {
    stopSpeaking();
    playClickSound(profile.soundEnabled);
    if (tab === 'review') {
      setReviewLaunchMode(options?.reviewMode || 'due');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComeback = () => {
    navigateTo('review', { reviewMode: 'comeback' });
  };

  const handleDismissComeback = () => {
    updateProfile({ comebackCompletedDate: getTodayStr() });
  };

  const handleComebackComplete = () => {
    setProfile((prev) => {
      const today = getTodayStr();
      if (prev.comebackCompletedDate === today) return prev;
      return {
        ...prev,
        comebackCompletedDate: today,
        xp: prev.xp + 15,
      };
    });
  };

  const handleToggleBlindMode = () => {
    setProfile((prev) => ({ ...prev, blindListeningMode: !prev.blindListeningMode }));
  };

  const handleToggleAiDailyQuote = () => {
    setProfile((prev) => ({
      ...prev,
      aiDailyQuoteEnabled: prev.aiDailyQuoteEnabled === false ? true : false,
    }));
  };

  const handleAddExpression = (item: Omit<CustomExpressionItem, 'id' | 'createdAt'>) => {
    const newEntry: CustomExpressionItem = {
      ...item,
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    setProfile((prev) => ({
      ...prev,
      customExpressions: [newEntry, ...(prev.customExpressions || [])],
      xp: prev.xp + 5,
    }));
  };

  const handleDeleteExpression = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      customExpressions: (prev.customExpressions || []).filter((e) => e.id !== id),
    }));
  };

  const handleMarkPracticed = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      customExpressions: (prev.customExpressions || []).map((e) =>
        e.id === id ? { ...e, practicedCount: (e.practicedCount || 0) + 1 } : e
      ),
      xp: prev.xp + 3,
    }));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const toggleDarkMode = () => {
    playClickSound(profile.soundEnabled);
    setProfile((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const triggerComboToast = (msg: string) => {
    setComboToast(msg);
    window.setTimeout(() => {
      setComboToast((cur) => (cur === msg ? null : cur));
    }, 3400);
  };

  const computeComboAndXp = (prev: UserProfile, isCorrect: boolean, baseXp: number) => {
    if (!isCorrect) {
      return {
        currentCombo: 0,
        bestCombo: prev.bestCombo || 0,
        earnedXp: baseXp,
      };
    }
    const nextCombo = (prev.currentCombo || 0) + 1;
    const nextBest = Math.max(prev.bestCombo || 0, nextCombo);
    const milestone = getComboMilestoneBonus(nextCombo);
    if (milestone) {
      triggerComboToast(`⚡ ${milestone.label}`);
    }
    return {
      currentCombo: nextCombo,
      bestCombo: nextBest,
      earnedXp: baseXp + (milestone ? milestone.bonusXp : 0),
    };
  };

  const handleRecordAnswer = (
    isCorrect: boolean,
    mistake?: { id: string; prompt: string; expected: string; meaning: string; tip: string },
    itemType: 'vocab' | 'phrase' | 'grammar' | 'phonics' | 'alphabet' = 'vocab'
  ) => {
    setProfile((prev) => {
      const { currentCombo, bestCombo, earnedXp } = computeComboAndXp(
        prev,
        isCorrect,
        isCorrect ? 5 : 1
      );
      return {
        ...prev,
        totalAttempts: prev.totalAttempts + 1,
        totalCorrectAnswers: prev.totalCorrectAnswers + (isCorrect ? 1 : 0),
        currentCombo,
        bestCombo,
        xp: prev.xp + earnedXp,
        mistakes:
          !isCorrect && mistake
            ? recordMistakeItem(prev.mistakes, { ...mistake, itemType })
            : prev.mistakes,
      };
    });
  };

  const handleRateVocab = (word: VocabWord, isCorrect: boolean) => {
    setProfile((prev) => {
      const nextSrs = updateSRSItem(prev.srsRecords, word.id, 'vocab', isCorrect);
      const vocabCount = Object.values(nextSrs).filter((rec) => rec.type === 'vocab').length;
      const denom = Math.max(1, VOCAB_WORDS.length + (prev.customVocabWords || []).length);
      const pct = Math.min(100, Math.round((vocabCount / denom) * 100));
      const stars = pct >= 50 ? 3 : pct >= 15 ? 2 : vocabCount >= 3 ? 1 : 0;
      const { currentCombo, bestCombo, earnedXp } = computeComboAndXp(
        prev,
        isCorrect,
        isCorrect ? 6 : 2
      );

      return {
        ...prev,
        srsRecords: nextSrs,
        totalAttempts: prev.totalAttempts + 1,
        totalCorrectAnswers: prev.totalCorrectAnswers + (isCorrect ? 1 : 0),
        totalCardsReviewed: (prev.totalCardsReviewed || 0) + 1,
        currentCombo,
        bestCombo,
        xp: prev.xp + earnedXp,
        mistakes: !isCorrect
          ? recordMistakeItem(prev.mistakes, {
              id: word.id,
              itemType: 'vocab',
              prompt: `${word.emoji} ${word.meaning}`,
              expected: word.word,
              meaning: word.meaning,
              tip: word.confusableTip,
            })
          : prev.mistakes,
        levels: {
          ...prev.levels,
          3: {
            unlocked: true,
            progress: Math.max(prev.levels[3]?.progress || 0, pct),
            stars: Math.max(prev.levels[3]?.stars || 0, stars),
          },
        },
      };
    });
  };

  const handleRatePhrase = (phrase: PhraseItem, isCorrect: boolean) => {
    setProfile((prev) => {
      const nextSrs = updateSRSItem(prev.srsRecords, phrase.id, 'phrase', isCorrect);
      const phraseCount = Object.values(nextSrs).filter((rec) => rec.type === 'phrase').length;
      const denom = Math.max(1, PHRASES_DATA.length + (prev.customPhrases || []).length);
      const pct = Math.min(100, Math.round((phraseCount / denom) * 100));
      const stars = pct >= 40 ? 3 : pct >= 12 ? 2 : phraseCount >= 2 ? 1 : 0;
      const { currentCombo, bestCombo, earnedXp } = computeComboAndXp(
        prev,
        isCorrect,
        isCorrect ? 8 : 2
      );

      return {
        ...prev,
        srsRecords: nextSrs,
        totalAttempts: prev.totalAttempts + 1,
        totalCorrectAnswers: prev.totalCorrectAnswers + (isCorrect ? 1 : 0),
        totalCardsReviewed: (prev.totalCardsReviewed || 0) + 1,
        currentCombo,
        bestCombo,
        xp: prev.xp + earnedXp,
        mistakes: !isCorrect
          ? recordMistakeItem(prev.mistakes, {
              id: phrase.id,
              itemType: 'phrase',
              prompt: phrase.zh,
              expected: phrase.en,
              meaning: phrase.zh,
              tip: phrase.mistakeTip,
            })
          : prev.mistakes,
        levels: {
          ...prev.levels,
          4: {
            unlocked: true,
            progress: Math.max(prev.levels[4]?.progress || 0, pct),
            stars: Math.max(prev.levels[4]?.stars || 0, stars),
          },
        },
      };
    });
  };

  const handleSpeakingPractice = (itemId?: string) => {
    setProfile((prev) => {
      const prevSpoken = prev.spokenItems || [];
      const nextSpoken =
        itemId && !prevSpoken.includes(itemId) ? [...prevSpoken, itemId] : prevSpoken;
      return {
        ...prev,
        totalSpeakingCount: prev.totalSpeakingCount + 1,
        spokenItems: nextSpoken,
        xp: prev.xp + 8,
        dailyPlan: { ...prev.dailyPlan, speakingDone: true },
      };
    });
  };

  const handleRequestLingoHint = () => {
    playClickSound(profile.soundEnabled);
    const today = getTodayStr();
    const usedToday = profile.lingoHintsDate === today ? profile.lingoHintsUsedToday || 0 : 0;
    if (usedToday >= MAX_DAILY_LINGO_HINTS) return;
    const tip = LINGO_DAILY_TIPS[(usedToday + profile.xp) % LINGO_DAILY_TIPS.length];
    setActiveLingoHint(tip);
    setProfile((prev) => {
      const curUsed = prev.lingoHintsDate === today ? prev.lingoHintsUsedToday || 0 : 0;
      return {
        ...prev,
        lingoHintsDate: today,
        lingoHintsUsedToday: curUsed + 1,
      };
    });
  };

  const handleToggleBookmarkVocab = (wordId: string) => {
    setProfile((prev) => {
      const list = prev.bookmarkedVocab || [];
      const next = list.includes(wordId) ? list.filter((id) => id !== wordId) : [...list, wordId];
      return { ...prev, bookmarkedVocab: next };
    });
  };

  const handleToggleBookmarkPhrase = (phraseId: string) => {
    setProfile((prev) => {
      const list = prev.bookmarkedPhrases || [];
      const next = list.includes(phraseId) ? list.filter((id) => id !== phraseId) : [...list, phraseId];
      return { ...prev, bookmarkedPhrases: next };
    });
  };

  const handleToggleBookmarkNaturalSpeech = (itemId: string) => {
    setProfile((prev) => {
      const list = prev.bookmarkedNaturalSpeech || [];
      const next = list.includes(itemId) ? list.filter((id) => id !== itemId) : [...list, itemId];
      return { ...prev, bookmarkedNaturalSpeech: next };
    });
  };

  const handleAddNaturalSpeechToReview = (item: NaturalSpeechItem) => {
    setProfile((prev) => {
      const existing = prev.srsRecords[item.id];
      if (existing) return prev;
      return {
        ...prev,
        srsRecords: updateSRSItem(prev.srsRecords, item.id, 'natural_speech', false, 'forgot'),
      };
    });
    triggerComboToast(`已加入复习队列：${item.titleZh}`);
  };

  const handleOpenNaturalSpeech = (itemId?: string) => {
    setNaturalSpeechTargetId(itemId || null);
    navigateTo('natural_speech');
  };

  const openImportModal = (
    tab: 'single' | 'batch' | 'manage' = 'batch',
    kind: ImportEntryKind = 'vocab'
  ) => {
    playClickSound(profile.soundEnabled);
    setImportModalState({ visible: true, tab, kind });
  };

  const handleImportCustomEntries = (newVocab: VocabWord[], newPhrases: PhraseItem[]) => {
    let addedVocab = 0;
    let addedPhrases = 0;

    setProfile((prev) => {
      const existingVocab = prev.customVocabWords || [];
      const existingPhrases = prev.customPhrases || [];
      const seenVocab = new Set([
        ...VOCAB_WORDS.map((w) => w.word.trim().toLowerCase()),
        ...existingVocab.map((w) => w.word.trim().toLowerCase()),
      ]);
      const seenPhrases = new Set([
        ...PHRASES_DATA.map((p) => p.en.trim().toLowerCase()),
        ...existingPhrases.map((p) => p.en.trim().toLowerCase()),
      ]);

      const uniqueNewVocab = newVocab.filter((item) => {
        const key = item.word.trim().toLowerCase();
        if (!key || seenVocab.has(key)) return false;
        seenVocab.add(key);
        return true;
      });
      const uniqueNewPhrases = newPhrases.filter((item) => {
        const key = item.en.trim().toLowerCase();
        if (!key || seenPhrases.has(key)) return false;
        seenPhrases.add(key);
        return true;
      });

      addedVocab = uniqueNewVocab.length;
      addedPhrases = uniqueNewPhrases.length;

      if (addedVocab === 0 && addedPhrases === 0) return prev;

      return {
        ...prev,
        customVocabWords: [...uniqueNewVocab, ...existingVocab].slice(0, 2000),
        customPhrases: [...uniqueNewPhrases, ...existingPhrases].slice(0, 2000),
        xp: prev.xp + Math.min(30, (addedVocab + addedPhrases) * 2),
      };
    });

    if (addedVocab > 0 || addedPhrases > 0) {
      const parts: string[] = [];
      if (addedVocab > 0) parts.push(`${addedVocab} 个单词`);
      if (addedPhrases > 0) parts.push(`${addedPhrases} 条短语`);
      triggerComboToast(`📥 成功导入 ${parts.join('、')}，已自动同步到学习、复习与游戏`);
    }
  };

  const handleDeleteCustomVocab = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      customVocabWords: (prev.customVocabWords || []).filter((w) => w.id !== id),
      bookmarkedVocab: (prev.bookmarkedVocab || []).filter((bid) => bid !== id),
    }));
  };

  const handleDeleteCustomPhrase = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      customPhrases: (prev.customPhrases || []).filter((p) => p.id !== id),
      bookmarkedPhrases: (prev.bookmarkedPhrases || []).filter((bid) => bid !== id),
    }));
  };

  const handleClearAllCustomEntries = () => {
    setProfile((prev) => {
      const customVocabIds = new Set((prev.customVocabWords || []).map((w) => w.id));
      const customPhraseIds = new Set((prev.customPhrases || []).map((p) => p.id));
      return {
        ...prev,
        customVocabWords: [],
        customPhrases: [],
        bookmarkedVocab: (prev.bookmarkedVocab || []).filter((id) => !customVocabIds.has(id)),
        bookmarkedPhrases: (prev.bookmarkedPhrases || []).filter((id) => !customPhraseIds.has(id)),
      };
    });
    triggerComboToast('已清空所有自导入词条');
  };

  if (showOnboarding) {
    return (
      <>
        <OfflineBanner />
        <OnboardingFlow
          initialNickname={profile.nickname}
          initialGoal={profile.goal}
          soundEnabled={profile.soundEnabled}
          darkMode={Boolean(profile.darkMode)}
          onToggleDarkMode={toggleDarkMode}
          onComplete={(result) => {
            setProfile((prev) => ({
              ...prev,
              nickname: result.nickname,
              goal: result.goal,
              onboardingCompleted: true,
              recommendedStart: result.recommendedStart,
            }));
            setShowOnboarding(false);
            if (result.jumpToLevel === 3) {
              setActiveTab('vocab');
            } else if (result.jumpToLevel === 1) {
              setActiveTab('alphabet');
            } else {
              setActiveTab('home');
            }
          }}
        />
      </>
    );
  }

  return (
    <MotionConfig reducedMotion={profile.reducedMotion ? 'always' : 'user'}>
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-50 via-blue-50/30 to-orange-50/25 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/50 flex flex-col pb-24 transition-colors duration-300">
      <OfflineBanner />
      {/* Clean 3-Zone Top Bar (sticky on lg+ desktop, relative on mobile to keep fixed mobile chrome <= 15%) */}
      <header className="relative lg:sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-sm sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            零基础英语口语星球
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {[
              { id: 'alphabet' as const, label: '字母拼读' },
              { id: 'vocab' as const, label: `${totalVocabCount}高频词` },
              { id: 'phrases' as const, label: `${totalPhraseCount}口语` },
              { id: 'grammar' as const, label: '图解语法' },
              { id: 'speaking' as const, label: '口语中心' },
              { id: 'ladder' as const, label: '表达阶梯' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => navigateTo(link.id)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer ${
                  activeTab === link.id ? 'text-blue-700 dark:text-blue-400 font-semibold' : ''
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => setShowVoiceModal(true)}
              aria-label="语音模块与音色设置"
              title="切换本地/在线Google语音与美英音色"
              className="min-h-[36px] sm:min-h-[38px] px-2 sm:px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Volume2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span className="hidden sm:inline">语音</span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={profile.darkMode ? '切换浅色模式' : '切换深色模式'}
              title={profile.darkMode ? '切换浅色模式' : '切换深色模式'}
              className="min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] px-2 sm:px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              {profile.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => openImportModal('batch', activeTab === 'phrases' ? 'phrase' : 'vocab')}
              title="批量或单条导入自己的单词与短语"
              className="min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="sm:hidden">导入</span>
              <span className="hidden sm:inline">导入词条</span>
              {customVocabWords.length + customPhrases.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-bold tabular-nums">
                  {customVocabWords.length + customPhrases.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('search')}
              aria-label="全库检索"
              title="全库检索"
              className={`min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'search'
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">全库检索</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('memory')}
              aria-label="记忆方法"
              title="记忆方法"
              className="min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Brain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">记忆方法</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {/* Quick Sub-Level Strip for Alphabet & Phonics */}
        {(activeTab === 'alphabet' || activeTab === 'phonics') && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <button
              type="button"
              onClick={() => navigateTo('alphabet')}
              className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'alphabet'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              关卡 1：26 个字母入门
            </button>
            <button
              type="button"
              onClick={() => navigateTo('phonics')}
              className={`min-h-[42px] px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'phonics'
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              关卡 2：15 组自然拼读
            </button>
          </div>
        )}

        {/* Quick Sub-Level Strip for Vocab, Phrases, Grammar & Slang */}
        {(activeTab === 'vocab' ||
          activeTab === 'phrases' ||
          activeTab === 'grammar' ||
          activeTab === 'slang') && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
              主线学习
            </span>
            <button
              type="button"
              onClick={() => navigateTo('vocab')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'vocab'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              高频单词 {totalVocabCount}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('phrases')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'phrases'
                  ? 'bg-orange-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              日常口语 {totalPhraseCount} 句
            </button>
            <button
              type="button"
              onClick={() => navigateTo('grammar')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'grammar'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              图解语法
            </button>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
              进阶选学
            </span>
            <button
              type="button"
              onClick={() => navigateTo('slang')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'slang'
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              俚语与语体避坑
            </button>
            <button
              type="button"
              onClick={() => openImportModal('batch', activeTab === 'phrases' ? 'phrase' : 'vocab')}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>导入单词/短语</span>
            </button>
          </div>
        )}

        {/* Quick Sub-Level Strip for Speaking, Materials, Notebook & Optional Deep-Dive */}
        {(activeTab === 'speaking' ||
          activeTab === 'materials' ||
          activeTab === 'notebook' ||
          activeTab === 'speeches' ||
          activeTab === 'natural_speech' ||
          activeTab === 'ladder') && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
              主线学习
            </span>
            <button
              type="button"
              onClick={() => navigateTo('speaking')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'speaking'
                  ? 'bg-rose-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              情景对话与跟读
            </button>
            <button
              type="button"
              onClick={() => navigateTo('materials')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'materials'
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              生活材料与救急绕词
            </button>
            <button
              type="button"
              onClick={() => navigateTo('notebook')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'notebook'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              我的英语表达本
            </button>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
              进阶选学
            </span>
            <button
              type="button"
              onClick={() => navigateTo('natural_speech')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'natural_speech'
                  ? 'bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              自然口语听力解码
            </button>
            <button
              type="button"
              onClick={() => navigateTo('ladder')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'ladder'
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              表达阶梯
            </button>
            <button
              type="button"
              onClick={() => navigateTo('speeches')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'speeches'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              名人演讲精读
            </button>
          </div>
        )}

        <Suspense
          fallback={
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
              正在加载学习模块，请稍候...
            </div>
          }
        >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && (
              <HomeDashboard
                profile={profile}
                onUpdateProfile={updateProfile}
                onSetProfile={setProfile}
                onNavigate={navigateTo}
                onOpenOnboarding={() => setShowOnboarding(true)}
                onOpenLearningPathSettings={() => setShowLearningPathSettings(true)}
                onRetakeDiagnostic={() => setShowDiagnosticModal(true)}
                onOpenVoiceSettings={() => setShowVoiceModal(true)}
                onStartComeback={handleStartComeback}
                onDismissComeback={handleDismissComeback}
                activeLingoHint={activeLingoHint}
                onRequestLingoHint={handleRequestLingoHint}
                onOpenImportModal={() => openImportModal('batch', 'vocab')}
              />
            )}

            {activeTab === 'alphabet' && (
              <AlphabetModule
                masteredLetters={profile.masteredAlphabets}
                soundEnabled={profile.soundEnabled}
                onMasterLetter={(letter) => {
                  setProfile((prev) => {
                    if (prev.masteredAlphabets.includes(letter)) return prev;
                    const next = [...prev.masteredAlphabets, letter];
                    const pct = Math.round((next.length / 26) * 100);
                    const stars = pct >= 85 ? 3 : pct >= 45 ? 2 : next.length >= 3 ? 1 : 0;
                    return {
                      ...prev,
                      masteredAlphabets: next,
                      xp: prev.xp + 5,
                      levels: {
                        ...prev.levels,
                        1: { unlocked: true, progress: pct, stars },
                      },
                    };
                  });
                }}
                onRecordAnswer={(ok, mistake) => handleRecordAnswer(ok, mistake, 'alphabet')}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'phonics' && (
              <PhonicsModule
                masteredPhonics={profile.masteredPhonics}
                soundEnabled={profile.soundEnabled}
                onMasterPhonics={(ruleId) => {
                  setProfile((prev) => {
                    if (prev.masteredPhonics.includes(ruleId)) return prev;
                    const next = [...prev.masteredPhonics, ruleId];
                    const pct = Math.round((next.length / 15) * 100);
                    const stars = pct >= 80 ? 3 : pct >= 40 ? 2 : next.length >= 2 ? 1 : 0;
                    return {
                      ...prev,
                      masteredPhonics: next,
                      xp: prev.xp + 6,
                      levels: {
                        ...prev.levels,
                        2: { unlocked: true, progress: pct, stars },
                      },
                    };
                  });
                }}
                onRecordAnswer={(ok) => handleRecordAnswer(ok, undefined, 'phonics')}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'vocab' && (
              <VocabularyModule
                srsRecords={profile.srsRecords}
                soundEnabled={profile.soundEnabled}
                onRateWord={handleRateVocab}
                onDailyNewWordsDone={() => {
                  setProfile((prev) => ({
                    ...prev,
                    xp: prev.xp + 20,
                    dailyPlan: { ...prev.dailyPlan, newWordsDone: true },
                  }));
                }}
                bookmarkedVocab={profile.bookmarkedVocab || []}
                onToggleBookmarkVocab={handleToggleBookmarkVocab}
                bookmarkedPhrases={profile.bookmarkedPhrases || []}
                onToggleBookmarkPhrase={handleToggleBookmarkPhrase}
                onNavigateToSearch={() => navigateTo('search')}
                onSpeakingPractice={handleSpeakingPractice}
                packSubProgress={profile.packSubProgress || {}}
                onUpdatePackSubProgress={(theme, patch) => {
                  setProfile((prev) => {
                    const currentMap = prev.packSubProgress || {};
                    const currentSub = currentMap[theme] || {};
                    return {
                      ...prev,
                      packSubProgress: {
                        ...currentMap,
                        [theme]: { ...currentSub, ...patch },
                      },
                    };
                  });
                }}
                onPackCompleted={(theme) => {
                  setProfile((prev) => {
                    const existing = prev.completedPacks || [];
                    if (existing.includes(theme)) return prev;
                    return {
                      ...prev,
                      completedPacks: [...existing, theme],
                      xp: prev.xp + 25,
                    };
                  });
                }}
                userGoal={profile.goal}
                blindListeningMode={Boolean(profile.blindListeningMode)}
                onToggleBlindMode={handleToggleBlindMode}
                customVocabWords={customVocabWords}
                onOpenImportModal={() => openImportModal('batch', 'vocab')}
              />
            )}

            {activeTab === 'phrases' && (
              <PhrasesModule
                srsRecords={profile.srsRecords}
                soundEnabled={profile.soundEnabled}
                onRatePhrase={handleRatePhrase}
                onSpeakingPractice={handleSpeakingPractice}
                bookmarkedPhrases={profile.bookmarkedPhrases || []}
                onToggleBookmarkPhrase={handleToggleBookmarkPhrase}
                onOpenSlangLab={() => navigateTo('slang')}
                onOpenNaturalSpeech={handleOpenNaturalSpeech}
                userGoal={profile.goal}
                blindListeningMode={Boolean(profile.blindListeningMode)}
                onToggleBlindMode={handleToggleBlindMode}
                customPhrases={customPhrases}
                onOpenImportModal={() => openImportModal('batch', 'phrase')}
              />
            )}

            {activeTab === 'slang' && (
              <SlangIdiomsModule
                soundEnabled={profile.soundEnabled}
                masteredSlangIds={profile.masteredSlangIds || []}
                slangQuizSolved={profile.slangQuizSolved || []}
                onToggleMasterSlang={(id) => {
                  setProfile((prev) => {
                    const list = prev.masteredSlangIds || [];
                    const exists = list.includes(id);
                    const next = exists ? list.filter((x) => x !== id) : [...list, id];
                    return {
                      ...prev,
                      masteredSlangIds: next,
                      xp: prev.xp + (exists ? 0 : 6),
                    };
                  });
                }}
                onSolveSlangQuiz={(id) => {
                  setProfile((prev) => {
                    const list = prev.slangQuizSolved || [];
                    if (list.includes(id)) return prev;
                    return {
                      ...prev,
                      slangQuizSolved: [...list, id],
                      totalCorrectAnswers: prev.totalCorrectAnswers + 1,
                      totalAttempts: prev.totalAttempts + 1,
                      xp: prev.xp + 8,
                    };
                  });
                }}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'speeches' && (
              <FamousSpeechesModule
                soundEnabled={profile.soundEnabled}
                completedSpeeches={profile.completedSpeeches || []}
                speechSolvedMap={profile.speechSolvedMap || {}}
                onSolveSpeechExercise={(speechId, exIdx, totalExercises) => {
                  setProfile((prev) => {
                    const prevMap = prev.speechSolvedMap || {};
                    const prevSolved = prevMap[speechId] || [];
                    const alreadySolved = prevSolved.includes(exIdx);
                    const nextSolved = alreadySolved ? prevSolved : [...prevSolved, exIdx];
                    const nextMap = { ...prevMap, [speechId]: nextSolved };
                    const prevDone = prev.completedSpeeches || [];
                    const shouldComplete =
                      nextSolved.length >= totalExercises && !prevDone.includes(speechId);
                    return {
                      ...prev,
                      speechSolvedMap: nextMap,
                      completedSpeeches: shouldComplete ? [...prevDone, speechId] : prevDone,
                      totalCorrectAnswers: prev.totalCorrectAnswers + (alreadySolved ? 0 : 1),
                      totalAttempts: prev.totalAttempts + (alreadySolved ? 0 : 1),
                      xp: prev.xp + (alreadySolved ? 0 : shouldComplete ? 20 : 8),
                    };
                  });
                }}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'natural_speech' && (
              <NaturalSpeechModule
                soundEnabled={profile.soundEnabled}
                initialItemId={naturalSpeechTargetId}
                completedLessonIds={profile.completedNaturalSpeechIds || []}
                quizSolvedIds={profile.naturalSpeechQuizSolved || []}
                bookmarkedIds={profile.bookmarkedNaturalSpeech || []}
                srsRecords={profile.srsRecords}
                listeningAttempts={profile.naturalListeningAttempts || 0}
                listeningCorrect={profile.naturalListeningCorrect || 0}
                expressionPracticeCount={profile.naturalExpressionPracticeCount || 0}
                reducedMotion={Boolean(profile.reducedMotion)}
                onToggleReducedMotion={() =>
                  setProfile((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }))
                }
                onToggleCompleteLesson={(lessonId) => {
                  setProfile((prev) => {
                    const list = prev.completedNaturalSpeechIds || [];
                    const exists = list.includes(lessonId);
                    const next = exists ? list.filter((id) => id !== lessonId) : [...list, lessonId];
                    return {
                      ...prev,
                      completedNaturalSpeechIds: next,
                      xp: prev.xp + (exists ? 0 : 8),
                    };
                  });
                }}
                onToggleBookmark={handleToggleBookmarkNaturalSpeech}
                onAddToReview={handleAddNaturalSpeechToReview}
                onRecordListening={(lessonId, isCorrect) => {
                  setProfile((prev) => {
                    const item = getNaturalSpeechItemById(lessonId);
                    const prevSolved = prev.naturalSpeechQuizSolved || [];
                    const nextSolved =
                      isCorrect && !prevSolved.includes(lessonId)
                        ? [...prevSolved, lessonId]
                        : prevSolved;
                    const nextSrs = item
                      ? updateSRSItem(prev.srsRecords, lessonId, 'natural_speech', isCorrect)
                      : prev.srsRecords;
                    return {
                      ...prev,
                      naturalSpeechQuizSolved: nextSolved,
                      naturalListeningAttempts: (prev.naturalListeningAttempts || 0) + 1,
                      naturalListeningCorrect:
                        (prev.naturalListeningCorrect || 0) + (isCorrect ? 1 : 0),
                      totalAttempts: prev.totalAttempts + 1,
                      totalCorrectAnswers: prev.totalCorrectAnswers + (isCorrect ? 1 : 0),
                      srsRecords: nextSrs,
                      mistakes:
                        !isCorrect && item
                          ? recordMistakeItem(prev.mistakes, {
                              id: item.id,
                              itemType: 'natural_speech',
                              prompt: `听力解码：${item.titleZh}`,
                              expected: item.standardWrittenSentence,
                              meaning: item.zhMeaning,
                              tip: item.phenomenonBoundary,
                            })
                          : prev.mistakes,
                      xp: prev.xp + (isCorrect ? 8 : 2),
                    };
                  });
                }}
                onRecordExpression={() => {
                  setProfile((prev) => ({
                    ...prev,
                    naturalExpressionPracticeCount: (prev.naturalExpressionPracticeCount || 0) + 1,
                  }));
                }}
                onSpeakingPractice={handleSpeakingPractice}
                onNavigate={navigateTo}
                onOpenVoiceSettings={() => setShowVoiceModal(true)}
              />
            )}

            {activeTab === 'grammar' && (
              <GrammarModule
                masteredGrammar={profile.masteredGrammar}
                grammarSolvedMap={profile.grammarSolvedMap || {}}
                soundEnabled={profile.soundEnabled}
                onSolveGrammarExercise={(topicId, exIdx, requiredToMaster) => {
                  setProfile((prev) => {
                    const prevMap = prev.grammarSolvedMap || {};
                    const prevSolved = prevMap[topicId] || [];
                    const nextSolved = prevSolved.includes(exIdx)
                      ? prevSolved
                      : [...prevSolved, exIdx];
                    const nextMap = { ...prevMap, [topicId]: nextSolved };
                    const shouldMaster =
                      nextSolved.length >= requiredToMaster &&
                      !prev.masteredGrammar.includes(topicId);
                    const nextMastered = shouldMaster
                      ? [...prev.masteredGrammar, topicId]
                      : prev.masteredGrammar;
                    const pct = Math.round((nextMastered.length / GRAMMAR_TOPICS.length) * 100);
                    const stars = pct >= 80 ? 3 : pct >= 40 ? 2 : nextMastered.length >= 1 ? 1 : 0;
                    return {
                      ...prev,
                      grammarSolvedMap: nextMap,
                      masteredGrammar: nextMastered,
                      xp: prev.xp + (shouldMaster ? 10 : 0),
                      levels: {
                        ...prev.levels,
                        5: {
                          unlocked: true,
                          progress: Math.max(prev.levels[5]?.progress || 0, pct),
                          stars: Math.max(prev.levels[5]?.stars || 0, stars),
                        },
                      },
                    };
                  });
                }}
                onMasterGrammar={(topicId) => {
                  setProfile((prev) => {
                    if (prev.masteredGrammar.includes(topicId)) return prev;
                    const next = [...prev.masteredGrammar, topicId];
                    const pct = Math.round((next.length / GRAMMAR_TOPICS.length) * 100);
                    const stars = pct >= 80 ? 3 : pct >= 40 ? 2 : next.length >= 1 ? 1 : 0;
                    return {
                      ...prev,
                      masteredGrammar: next,
                      xp: prev.xp + 10,
                      levels: {
                        ...prev.levels,
                        5: {
                          unlocked: true,
                          progress: Math.max(prev.levels[5]?.progress || 0, pct),
                          stars: Math.max(prev.levels[5]?.stars || 0, stars),
                        },
                      },
                    };
                  });
                }}
                onRecordAnswer={(ok, mistake) => handleRecordAnswer(ok, mistake, 'grammar')}
              />
            )}

            {activeTab === 'speaking' && (
              <ScenariosModule
                completedScenarios={profile.completedScenarios}
                soundEnabled={profile.soundEnabled}
                onCompleteScenario={(scId) => {
                  setProfile((prev) => {
                    const next = prev.completedScenarios.includes(scId)
                      ? prev.completedScenarios
                      : [...prev.completedScenarios, scId];
                    const pct = Math.round((next.length / SPEAKING_SCENARIOS.length) * 100);
                    const stars = pct >= 75 ? 3 : pct >= 35 ? 2 : next.length >= 1 ? 1 : 0;
                    return {
                      ...prev,
                      completedScenarios: next,
                      completedDialoguesCount: (prev.completedDialoguesCount || 0) + 1,
                      xp: prev.xp + 20,
                      dailyPlan: { ...prev.dailyPlan, speakingDone: true },
                      levels: {
                        ...prev.levels,
                        6: { unlocked: true, progress: pct, stars },
                      },
                    };
                  });
                }}
                onCompleteDialogue={() => {
                  setProfile((prev) => ({
                    ...prev,
                    completedDialoguesCount: (prev.completedDialoguesCount || 0) + 1,
                    xp: prev.xp + 12,
                  }));
                }}
                onSpeakingPractice={handleSpeakingPractice}
                onRecordAnswer={(ok) => handleRecordAnswer(ok)}
                onOpenVoiceSettings={() => setShowVoiceModal(true)}
                customPhrases={customPhrases}
              />
            )}

            {activeTab === 'ladder' && (
              <ExpressionLadderModule
                profile={profile}
                onUpdateProfile={setProfile}
                onNavigate={navigateTo}
                soundEnabled={profile.soundEnabled}
              />
            )}

            {activeTab === 'materials' && (
              <AuthenticMaterialsModule
                soundEnabled={profile.soundEnabled}
                onRecordAnswer={(ok) => handleRecordAnswer(ok)}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'notebook' && (
              <MyNotebookModule
                expressions={profile.customExpressions || []}
                soundEnabled={profile.soundEnabled}
                onAddExpression={handleAddExpression}
                onDeleteExpression={handleDeleteExpression}
                onMarkPracticed={handleMarkPracticed}
                onSpeakingPractice={handleSpeakingPractice}
              />
            )}

            {activeTab === 'review' && (
              <ReviewModule
                srsRecords={profile.srsRecords}
                soundEnabled={profile.soundEnabled}
                launchMode={reviewLaunchMode}
                customVocabWords={customVocabWords}
                customPhrases={customPhrases}
                onComebackComplete={handleComebackComplete}
                onReviewSubmit={(id, type, isCorrect, quality) => {
                  setProfile((prev) => {
                    const nextSrs = updateSRSItem(prev.srsRecords, id, type, isCorrect, quality);
                    const reviewedCount = Object.values(nextSrs).reduce((sum, r) => sum + r.correctCount, 0);
                    const pct = Math.min(100, reviewedCount * 4);
                    const stars = pct >= 80 ? 3 : pct >= 40 ? 2 : reviewedCount >= 3 ? 1 : 0;
                    const { currentCombo, bestCombo, earnedXp } = computeComboAndXp(
                      prev,
                      isCorrect,
                      isCorrect ? 8 : 2
                    );
                    return {
                      ...prev,
                      srsRecords: nextSrs,
                      dailyReviewCounts: incrementDailyReviewCount(prev.dailyReviewCounts),
                      totalAttempts: prev.totalAttempts + 1,
                      totalCorrectAnswers: prev.totalCorrectAnswers + (isCorrect ? 1 : 0),
                      totalCardsReviewed: (prev.totalCardsReviewed || 0) + 1,
                      currentCombo,
                      bestCombo,
                      xp: prev.xp + earnedXp,
                      levels: {
                        ...prev.levels,
                        7: { unlocked: true, progress: Math.max(prev.levels[7]?.progress || 0, pct), stars: Math.max(prev.levels[7]?.stars || 0, stars) },
                      },
                    };
                  });
                }}
                onSpeakingPractice={handleSpeakingPractice}
                onDailyReviewDone={() => {
                  setProfile((prev) => ({
                    ...prev,
                    xp: prev.xp + 20,
                    dailyPlan: { ...prev.dailyPlan, reviewDone: true },
                  }));
                }}
                onOpenMemoryMethod={() => navigateTo('memory')}
              />
            )}

            {activeTab === 'games' && (
              <GamesModule
                nickname={profile.nickname}
                xp={profile.xp}
                highScores={profile.gameHighScores}
                gameHistory={profile.gameHistory || []}
                dailyChallengeDoneDate={profile.dailyChallengeDoneDate}
                soundEnabled={profile.soundEnabled}
                customVocabWords={customVocabWords}
                customPhrases={customPhrases}
                onSaveGameScore={(gameId, gameTitle, score, stars, accuracy, durationSec, isDailyChallenge) => {
                  setProfile((prev) => {
                    const prevBest = prev.gameHighScores[gameId] || { score: 0, stars: 0, bestAccuracy: 0 };
                    const updatedScores = {
                      ...prev.gameHighScores,
                      [gameId]: {
                        score: Math.max(prevBest.score, score),
                        stars: Math.max(prevBest.stars, stars),
                        bestAccuracy: Math.max(prevBest.bestAccuracy || 0, accuracy),
                        bestTimeSec: prevBest.bestTimeSec ? Math.min(prevBest.bestTimeSec, durationSec) : durationSec,
                      },
                    };
                    const playedCount = Object.keys(updatedScores).length;
                    const pct = Math.min(100, Math.round((playedCount / 11) * 100));
                    const lvlStars = pct >= 70 ? 3 : pct >= 35 ? 2 : playedCount >= 1 ? 1 : 0;
                    return {
                      ...prev,
                      gameHighScores: updatedScores,
                      gameHistory: recordGameHistory(prev.gameHistory, {
                        gameId,
                        gameTitle,
                        score,
                        accuracy,
                        durationSec,
                        stars,
                      }),
                      dailyChallengeDoneDate: isDailyChallenge ? getTodayStr() : prev.dailyChallengeDoneDate,
                      xp: prev.xp + 15 + Math.round(score / 10),
                      levels: {
                        ...prev.levels,
                        8: { unlocked: true, progress: pct, stars: lvlStars },
                      },
                    };
                  });
                }}
                onDailyGameDone={() => {
                  setProfile((prev) => ({
                    ...prev,
                    dailyPlan: { ...prev.dailyPlan, gameDone: true },
                  }));
                }}
                onSpeakingPractice={handleSpeakingPractice}
                onGoToReview={() => navigateTo('review')}
                onGlobalAnswer={(ok) => handleRecordAnswer(ok)}
              />
            )}

            {activeTab === 'memory' && (
              <MemoryMethodView
                soundEnabled={profile.soundEnabled}
                srsRecords={profile.srsRecords}
                onNavigate={navigateTo}
              />
            )}

            {activeTab === 'search' && (
              <ContentSearchModule
                soundEnabled={profile.soundEnabled}
                bookmarkedVocab={profile.bookmarkedVocab || []}
                bookmarkedPhrases={profile.bookmarkedPhrases || []}
                bookmarkedNaturalSpeech={profile.bookmarkedNaturalSpeech || []}
                srsRecords={profile.srsRecords}
                customVocabWords={customVocabWords}
                customPhrases={customPhrases}
                onToggleBookmarkVocab={handleToggleBookmarkVocab}
                onToggleBookmarkPhrase={handleToggleBookmarkPhrase}
                onToggleBookmarkNaturalSpeech={handleToggleBookmarkNaturalSpeech}
                onSelectThemePack={() => {
                  navigateTo('vocab');
                }}
                onOpenNaturalSpeech={handleOpenNaturalSpeech}
                onOpenImportModal={() => openImportModal('batch', 'vocab')}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressView
                profile={profile}
                onToggleSound={() => updateProfile({ soundEnabled: !profile.soundEnabled })}
                onToggleDarkMode={toggleDarkMode}
                onToggleAiDailyQuote={handleToggleAiDailyQuote}
                onClearMistake={(id) =>
                  updateProfile({ mistakes: profile.mistakes.filter((m) => m.id !== id) })
                }
                onImportProfile={(restored) => setProfile(restored)}
                onResetAll={() => {
                  skipNextSaveRef.current = true;
                  const fresh = createDefaultProfile();
                  void clearAllLearningData();
                  setProfile(fresh);
                  setActiveTab('home');
                  setShowOnboarding(true);
                }}
                onNavigate={navigateTo}
                onOpenVoiceSettings={() => setShowVoiceModal(true)}
                onOpenImportModal={() => openImportModal('batch', 'vocab')}
              />
            )}
          </motion.div>
        </AnimatePresence>
        </Suspense>
      </main>

      {comboToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-bold shadow-lg pointer-events-none">
          {comboToast}
        </div>
      )}

      {speechNoticeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-40 max-w-sm px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100 text-xs font-semibold shadow-lg"
        >
          {speechNoticeToast}
        </div>
      )}

      {storageNoticeToast && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed bottom-20 left-4 z-40 max-w-sm px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950 border border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-100 text-xs font-semibold shadow-lg"
        >
          {storageNoticeToast}
        </div>
      )}

      <LevelUpModal
        levelDef={celebrateLevel}
        xp={profile.xp}
        onClose={() => setCelebrateLevel(null)}
      />

      <VoiceSettingsModal
        open={showVoiceModal}
        voiceAccent={profile.voiceAccent || 'en-US'}
        voiceEngine={profile.voiceEngine || 'auto'}
        voiceURI={profile.voiceURI || ''}
        soundEnabled={profile.soundEnabled}
        onChangeVoice={(accent, uri, engine) => {
          const nextEngine = engine || profile.voiceEngine || 'auto';
          setProfile((prev) => ({
            ...prev,
            voiceAccent: accent,
            voiceURI: uri,
            voiceEngine: nextEngine,
          }));
          setSpeechPreferences({ accent, voiceURI: uri, engine: nextEngine });
        }}
        onClose={() => setShowVoiceModal(false)}
      />

      <DiagnosticPlacementModal
        open={showDiagnosticModal}
        onComplete={(res) => {
          setProfile((prev) => ({
            ...prev,
            foundationLevel: res.foundationLevel,
            recommendedStart: res.recommendedStart,
            dailyTimeMinutes: res.dailyTime,
            diagnosticAnswers: res.diagnosticAnswers,
          }));
          setShowDiagnosticModal(false);
          if (res.recommendedStart === 3) {
            setActiveTab('vocab');
          } else if (res.recommendedStart === 6) {
            setActiveTab('speaking');
          } else {
            setActiveTab('alphabet');
          }
        }}
        onClose={() => setShowDiagnosticModal(false)}
      />

      <LearningPathSettingsModal
        open={showLearningPathSettings}
        profile={profile}
        onUpdateProfile={updateProfile}
        onRetakeDiagnostic={() => {
          setShowLearningPathSettings(false);
          setShowDiagnosticModal(true);
        }}
        onClose={() => setShowLearningPathSettings(false)}
      />

      <EntryImportModal
        visible={importModalState.visible}
        initialTab={importModalState.tab}
        initialKind={importModalState.kind}
        customVocabWords={customVocabWords}
        customPhrases={customPhrases}
        soundEnabled={profile.soundEnabled}
        onClose={() => setImportModalState((prev) => ({ ...prev, visible: false }))}
        onImportEntries={handleImportCustomEntries}
        onDeleteCustomVocab={handleDeleteCustomVocab}
        onDeleteCustomPhrase={handleDeleteCustomPhrase}
        onClearAllCustom={handleClearAllCustomEntries}
      />

      {/* Fixed Bottom Navigation (6 primary tabs grouping all learning, practice, review & personal tools) */}
      <nav
        aria-label="底部主导航"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 transition-colors"
      >
        <div className="max-w-3xl mx-auto flex items-center justify-around h-16 px-2">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              activeTab === item.id ||
              (item.id === 'home' &&
                (activeTab === 'alphabet' ||
                  activeTab === 'phonics' ||
                  activeTab === 'memory' ||
                  activeTab === 'search')) ||
              (item.id === 'vocab' &&
                (activeTab === 'phrases' || activeTab === 'grammar' || activeTab === 'slang')) ||
              (item.id === 'speaking' &&
                (activeTab === 'materials' ||
                  activeTab === 'notebook' ||
                  activeTab === 'natural_speech' ||
                  activeTab === 'speeches' ||
                  activeTab === 'ladder'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`min-w-[54px] sm:min-w-[84px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </MotionConfig>
  );
}
