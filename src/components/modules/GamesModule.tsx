import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarCheck,
  Clock,
  Compass,
  Eye,
  Factory,
  Fish,
  Flame,
  Gamepad2,
  Headphones,
  Layers,
  MessageSquare,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PHRASES_DATA } from '../../data/phrasesData';
import { VOCAB_WORDS } from '../../data/vocabData';
import { GameHistoryEntry, PhraseItem, VocabWord } from '../../types';
import { getTodayStr } from '../../utils/storage';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText, isAcceptedAnswer } from '../../utils/answerMatching';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playGentleWrongSound,
} from '../../utils/soundEffects';
import { AudioControls, SpeakingPracticeBox } from '../common/AudioButton';
import { ConfettiBurst } from '../common/ConfettiBurst';
import { AnswerFeedbackBanner, RippleButton, ShakeContainer } from '../common/FeedbackEffects';

interface GamesModuleProps {
  nickname: string;
  xp: number;
  highScores: Record<
    string,
    { score: number; stars: number; bestAccuracy?: number; bestTimeSec?: number }
  >;
  gameHistory: GameHistoryEntry[];
  dailyChallengeDoneDate?: string;
  soundEnabled: boolean;
  onSaveGameScore: (
    gameId: string,
    gameTitle: string,
    score: number,
    stars: number,
    accuracy: number,
    durationSec: number,
    isDailyChallenge?: boolean
  ) => void;
  onDailyGameDone: () => void;
  onSpeakingPractice: () => void;
  onGoToReview: () => void;
  onGlobalAnswer?: (isCorrect: boolean) => void;
  customVocabWords?: VocabWord[];
  customPhrases?: PhraseItem[];
}

type GameId =
  | 'dailyChallenge'
  | 'memoryFlip'
  | 'listeningMaze'
  | 'sentenceFactory'
  | 'situationQuest'
  | 'wordMatch'
  | 'audioCatch'
  | 'soundDetective'
  | 'grammarRocket'
  | 'wordFishing'
  | 'speakingRelay';

interface RecommendedReviewItem {
  en: string;
  zh: string;
  note?: string;
}

const GAME_CATALOG: {
  id: GameId;
  title: string;
  desc: string;
  emoji: string;
  durationSec: number;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'memoryFlip',
    title: '单词记忆翻牌',
    desc: '限时翻开卡片，配对英文单词和中文释义',
    emoji: '🃏',
    durationSec: 65,
    icon: Layers,
  },
  {
    id: 'listeningMaze',
    title: '听力迷宫',
    desc: '听英语方向和物体指令，选对路径走出迷宫',
    emoji: '🧭',
    durationSec: 60,
    icon: Compass,
  },
  {
    id: 'sentenceFactory',
    title: '造句工厂',
    desc: '拖拽或点选单词积木造句，机器人为你欢呼庆祝',
    emoji: '🏭',
    durationSec: 75,
    icon: Factory,
  },
  {
    id: 'situationQuest',
    title: '情景对话闯关',
    desc: '生活场景 6 轮连环对话，选对回应成功通关',
    emoji: '💬',
    durationSec: 80,
    icon: MessageSquare,
  },
  {
    id: 'dailyChallenge',
    title: '每日挑战（10题）',
    desc: '每天随机听力、词汇、语法、短语与口语 10 题综合赛',
    emoji: '🏆',
    durationSec: 120,
    icon: CalendarCheck,
  },
  {
    id: 'wordMatch',
    title: '单词消消乐',
    desc: '左右快速连线把英文单词和中文释义消除',
    emoji: '✨',
    durationSec: 45,
    icon: Gamepad2,
  },
  {
    id: 'audioCatch',
    title: '听音抓词',
    desc: '听英文朗读，快速抓住正确单词卡',
    emoji: '🎧',
    durationSec: 45,
    icon: Headphones,
  },
  {
    id: 'soundDetective',
    title: '发音小侦探',
    desc: '听两个英文词，判断读音相同还是易混词',
    emoji: '🔎',
    durationSec: 50,
    icon: Search,
  },
  {
    id: 'grammarRocket',
    title: '语法飞船',
    desc: '选对语法填空，助推飞船穿越星球',
    emoji: '🚀',
    durationSec: 50,
    icon: Rocket,
  },
  {
    id: 'wordFishing',
    title: '单词钓鱼',
    desc: '在海洋里钓起匹配中文意思的英文鱼',
    emoji: '🐟',
    durationSec: 45,
    icon: Fish,
  },
  {
    id: 'speakingRelay',
    title: '口语接力',
    desc: '听示范后开口跟读，完成 4 棒口语接力',
    emoji: '🎙️',
    durationSec: 90,
    icon: Volume2,
  },
];

// Deterministic seed hash for Daily Challenge based on YYYY-MM-DD
function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const GamesModule: React.FC<GamesModuleProps> = ({
  nickname,
  xp,
  highScores,
  gameHistory,
  dailyChallengeDoneDate,
  soundEnabled,
  onSaveGameScore,
  onDailyGameDone,
  onSpeakingPractice,
  onGoToReview,
  onGlobalAnswer,
  customVocabWords = [],
  customPhrases = [],
}) => {
  const allVocabWords = useMemo(
    () => [...VOCAB_WORDS, ...customVocabWords],
    [customVocabWords]
  );
  const allPhrasesData = useMemo(
    () => [...PHRASES_DATA, ...customPhrases],
    [customPhrases]
  );
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const flipMismatchTimerRef = useRef<number | null>(null);
  const clearFlipMismatchTimer = () => {
    if (flipMismatchTimerRef.current !== null) {
      window.clearTimeout(flipMismatchTimerRef.current);
      flipMismatchTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearFlipMismatchTimer();
      stopSpeaking();
    };
  }, []);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [totalDuration, setTotalDuration] = useState(45);
  const [round, setRound] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [gameOver, setGameOver] = useState<'win' | 'timeout' | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    msg: string;
    pts: number;
    key: number;
  } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [reviewQueue, setReviewQueue] = useState<RecommendedReviewItem[]>([]);

  // Word Match state
  const [pickedEn, setPickedEn] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Memory Flip state
  const [flipIndices, setFlipIndices] = useState<number[]>([]);
  const [flipMatchedPairIds, setFlipMatchedPairIds] = useState<string[]>([]);
  const [flipLock, setFlipLock] = useState(false);
  const [flipDeckSeed, setFlipDeckSeed] = useState(0);
  const [flipPreviewSec, setFlipPreviewSec] = useState(0);

  // Sentence Factory state (supports drag-and-drop + click)
  const [factoryBuilt, setFactoryBuilt] = useState<string[]>([]);
  const [dragWord, setDragWord] = useState<string | null>(null);
  const [robotCelebrate, setRobotCelebrate] = useState(false);

  // Situation Quest track
  const [questTrackIdx, setQuestTrackIdx] = useState(0);

  // Daily Challenge sentence builder state
  const [dailyBuiltWords, setDailyBuiltWords] = useState<string[]>([]);

  const startTimeRef = useRef<number>(Date.now());
  const todayStr = getTodayStr();
  const isDailyDoneToday = dailyChallengeDoneDate === todayStr;

  useEffect(() => {
    if (activeGame !== 'memoryFlip' || gameOver || flipPreviewSec <= 0) return;
    const previewTimer = window.setTimeout(() => {
      setFlipPreviewSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(previewTimer);
  }, [activeGame, gameOver, flipPreviewSec]);

  useEffect(() => {
    if (
      !activeGame ||
      gameOver ||
      activeGame === 'speakingRelay' ||
      (activeGame === 'memoryFlip' && flipPreviewSec > 0)
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeGame, gameOver, flipPreviewSec]);

  useEffect(() => {
    if (activeGame && !gameOver && activeGame !== 'speakingRelay' && timeLeft === 0) {
      finalizeGame('timeout', score, attempts, correctCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, activeGame, gameOver]);

  const pushReviewItem = (item: RecommendedReviewItem) => {
    setReviewQueue((prev) => {
      if (prev.some((x) => x.en === item.en)) return prev;
      return [item, ...prev].slice(0, 6);
    });
  };

  const exitGame = () => {
    clearFlipMismatchTimer();
    stopSpeaking();
    setFlipPreviewSec(0);
    setFlipLock(false);
    setActiveGame(null);
  };

  const startGame = (id: GameId, nextFlipSeed?: number) => {
    playClickSound(soundEnabled);
    clearFlipMismatchTimer();
    stopSpeaking();
    const meta = GAME_CATALOG.find((g) => g.id === id)!;
    setActiveGame(id);
    setScore(0);
    setCombo(0);
    setTimeLeft(meta.durationSec);
    setTotalDuration(meta.durationSec);
    setRound(0);
    setAttempts(0);
    setCorrectCount(0);
    setGameOver(null);
    setShowConfetti(false);
    setFeedback(null);
    setReviewQueue([]);
    setPickedEn(null);
    setMatchedIds([]);
    setFlipIndices([]);
    setFlipMatchedPairIds([]);
    setFlipLock(false);
    if (id === 'memoryFlip') {
      if (typeof nextFlipSeed === 'number') {
        setFlipDeckSeed(nextFlipSeed);
      }
      setFlipPreviewSec(5);
    } else {
      setFlipPreviewSec(0);
    }
    setFactoryBuilt([]);
    setDailyBuiltWords([]);
    setRobotCelebrate(false);
    startTimeRef.current = Date.now();
  };

  const finalizeGame = (
    status: 'win' | 'timeout',
    finalScore: number,
    finalAttempts: number,
    finalCorrect: number
  ) => {
    if (!activeGame || gameOver) return;
    const meta = GAME_CATALOG.find((g) => g.id === activeGame)!;
    const elapsedSec = Math.max(
      1,
      Math.min(totalDuration, Math.round((Date.now() - startTimeRef.current) / 1000))
    );
    const acc =
      finalAttempts > 0
        ? Math.round((finalCorrect / finalAttempts) * 100)
        : status === 'win'
        ? 100
        : 0;
    const stars =
      status === 'timeout' && finalScore < 20
        ? 1
        : finalScore >= 65 && acc >= 75
        ? 3
        : finalScore >= 30
        ? 2
        : 1;

    onSaveGameScore(
      activeGame,
      meta.title,
      finalScore,
      stars,
      acc,
      elapsedSec,
      activeGame === 'dailyChallenge'
    );
    onDailyGameDone();
    if (status === 'win') {
      playCelebrationSound(soundEnabled);
      setShowConfetti(true);
    }
    setGameOver(status);
  };

  const recordCorrect = (
    base: number,
    msg: string,
    item?: RecommendedReviewItem
  ): { nextScore: number; nextAttempts: number; nextCorrect: number } => {
    const nextCombo = combo + 1;
    const gained = base + nextCombo * 2;
    const nextScore = score + gained;
    const nextAttempts = attempts + 1;
    const nextCorrect = correctCount + 1;
    setCombo(nextCombo);
    setScore(nextScore);
    setAttempts(nextAttempts);
    setCorrectCount(nextCorrect);
    setFeedback({ ok: true, msg, pts: gained, key: Date.now() });
    if (item) pushReviewItem(item);
    playCorrectSound(soundEnabled);
    onGlobalAnswer?.(true);
    return { nextScore, nextAttempts, nextCorrect };
  };

  const recordWrong = (msg: string, item?: RecommendedReviewItem) => {
    setCombo(0);
    setAttempts((a) => a + 1);
    setShakeKey((k) => k + 1);
    setFeedback({ ok: false, msg, pts: 0, key: Date.now() });
    if (item) pushReviewItem(item);
    playGentleWrongSound(soundEnabled);
    onGlobalAnswer?.(false);
  };

  // --- 1. Memory Flip Deck (6 distinct pairs across all vocab words = 12 cards) ---
  const memoryCards = useMemo(() => {
    const seedKey = `${todayStr}:${flipDeckSeed}`;
    const baseSeed = hashStr(seedKey) % Math.max(1, allVocabWords.length);
    const step = 37;
    const picked: typeof allVocabWords = [];
    const seenWords = new Set<string>();
    const seenMeanings = new Set<string>();
    for (let i = 0; i < allVocabWords.length && picked.length < 6; i++) {
      const w = allVocabWords[(baseSeed + i * step) % allVocabWords.length];
      const normW = w.word.trim().toLowerCase();
      const normM = w.meaning.trim();
      if (seenWords.has(normW) || seenMeanings.has(normM)) continue;
      seenWords.add(normW);
      seenMeanings.add(normM);
      picked.push(w);
    }
    const cards = picked.flatMap((w) => [
      { uid: `${w.id}-en`, pairId: w.id, side: 'en' as const, label: w.word, sub: w.ipa, word: w },
      { uid: `${w.id}-zh`, pairId: w.id, side: 'zh' as const, label: `${w.emoji} ${w.meaning}`, sub: w.theme, word: w },
    ]);
    return cards.sort(
      (a, b) => hashStr(`${a.uid}:${seedKey}`) - hashStr(`${b.uid}:${seedKey}`)
    );
  }, [todayStr, flipDeckSeed, allVocabWords]);

  // --- 2. Listening Maze (5 stages) ---
  const mazeStages = useMemo(
    () => [
      {
        instruction: 'Go straight to the coffee shop!',
        zhHint: '听指令选路线：一直往前走去咖啡店！',
        correctDir: 'straight',
        options: [
          { dir: 'left', arrow: '⬅️ 左转', place: '🏥 Hospital 医院' },
          { dir: 'straight', arrow: '⬆️ 直走', place: '☕ Coffee Shop 咖啡店' },
          { dir: 'right', arrow: '➡️ 右转', place: '🏦 Bank 银行' },
        ],
      },
      {
        instruction: 'Turn left and pick the red apple!',
        zhHint: '向左转并拿起红苹果！',
        correctDir: 'left',
        options: [
          { dir: 'left', arrow: '⬅️ 左转', place: '🍎 Red Apple 红苹果' },
          { dir: 'straight', arrow: '⬆️ 直走', place: '🍌 Yellow Banana 香蕉' },
          { dir: 'right', arrow: '➡️ 右转', place: '🍇 Purple Grape 葡萄' },
        ],
      },
      {
        instruction: 'Turn right to reach the subway station!',
        zhHint: '右转到达地铁站！',
        correctDir: 'right',
        options: [
          { dir: 'left', arrow: '⬅️ 左转', place: '🚌 Bus Stop 公交站' },
          { dir: 'straight', arrow: '⬆️ 直走', place: '🚕 Taxi Stand 出租车点' },
          { dir: 'right', arrow: '➡️ 右转', place: '🚇 Subway Station 地铁站' },
        ],
      },
      {
        instruction: 'Go straight to find the cute panda!',
        zhHint: '直走找到可爱的大熊猫！',
        correctDir: 'straight',
        options: [
          { dir: 'left', arrow: '⬅️ 左转', place: '🐱 Cat 小猫' },
          { dir: 'straight', arrow: '⬆️ 直走', place: '🐼 Panda 熊猫' },
          { dir: 'right', arrow: '➡️ 右转', place: '🐶 Dog 小狗' },
        ],
      },
      {
        instruction: 'Turn left to exit through Gate B!',
        zhHint: '左转从 B 出口离开迷宫！',
        correctDir: 'left',
        options: [
          { dir: 'left', arrow: '⬅️ 左转', place: '🚪 Gate B 出口' },
          { dir: 'straight', arrow: '⬆️ 直走', place: '🧱 Wall 墙壁' },
          { dir: 'right', arrow: '➡️ 右转', place: '🔒 Locked Door 锁住的门' },
        ],
      },
    ],
    []
  );
  const currentMaze = mazeStages[round % mazeStages.length];

  // --- 3. Sentence Factory (Drag & Drop + Click) ---
  const factorySentences = useMemo(
    () => [
      { zh: '你好，你今天怎么样？', words: ['Hello,', 'how', 'are', 'you', 'today?'] },
      { zh: '请问最近的地铁站在哪里？', words: ['Where', 'is', 'the', 'subway', 'station?'] },
      { zh: '我想要一杯冰咖啡。', words: ['I', 'would', 'like', 'iced', 'coffee.'] },
      { zh: '请问这件蓝衬衫多少钱？', words: ['How', 'much', 'is', 'this', 'shirt?'] },
      { zh: '很高兴今天认识你！', words: ['Nice', 'to', 'meet', 'you', 'today!'] },
      { zh: '你能说得再慢一点吗？', words: ['Could', 'you', 'speak', 'more', 'slowly?'] },
    ],
    []
  );
  const currentFactory = factorySentences[round % factorySentences.length];
  const scrambledFactory = useMemo(
    () => [...currentFactory.words].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
    [currentFactory]
  );

  // --- 4. Situation Quest (6 rounds per scenario!) ---
  const situationTracks = useMemo(
    () => [
      {
        title: '☕ 咖啡与餐厅全流程（6 轮闯关）',
        rounds: [
          { prompt: '走进咖啡店，店员微笑说：Welcome! What can I get for you?', opts: ['I would like an iced coffee, please.', 'Turn left at the light.', 'Good night!'], ans: 'I would like an iced coffee, please.' },
          { prompt: '店员接着问：For here or to go?（堂食还是带走？）', opts: ['To go, please.', 'I am from China.', 'My name is Lin.'], ans: 'To go, please.' },
          { prompt: '你想要少冰，怎么礼貌表达？', opts: ['Less ice, please.', 'Where is the airport?', 'I lost my key.'], ans: 'Less ice, please.' },
          { prompt: '店员问：Would you like a bag?（需要袋子吗？）', opts: ['Yes, thank you!', 'It is sunny.', 'Three dollars.'], ans: 'Yes, thank you!' },
          { prompt: '喝完想结账，礼貌喊服务员怎么说？', opts: ['Excuse me, check please.', 'Open the window.', 'Nice to meet you.'], ans: 'Excuse me, check please.' },
          { prompt: '拿到小票和咖啡离开时，店员说 Have a nice day!', opts: ['Thank you, you too!', 'How old are you?', 'No water.'], ans: 'Thank you, you too!' },
        ],
      },
      {
        title: '✈️ 旅行机场与酒店入住（6 轮闯关）',
        rounds: [
          { prompt: '值机柜台工作人员说：Passport and ticket, please.', opts: ['Sure, here you are.', 'I like apples.', 'See you yesterday.'], ans: 'Sure, here you are.' },
          { prompt: '工作人员问：Window seat or aisle seat?（靠窗还是走廊？）', opts: ['A window seat, please.', 'For here, please.', 'I am hungry.'], ans: 'A window seat, please.' },
          { prompt: '过了安检找不到登机口，怎么问？', opts: ['Excuse me, which gate is it?', 'How much is this shirt?', 'I have a fever.'], ans: 'Excuse me, which gate is it?' },
          { prompt: '抵达酒店前台想办理入住，第一句说什么？', opts: ['Hi, I have a reservation.', 'Stop here, please.', 'Call the police!'], ans: 'Hi, I have a reservation.' },
          { prompt: '拿到房卡后想连网络，怎么问 Wi-Fi 密码？', opts: ['What is the Wi-Fi password?', 'Where is the supermarket?', 'Too small!'], ans: 'What is the Wi-Fi password?' },
          { prompt: '想确认明天退房时间，怎么问？', opts: ['What time is check-out?', 'Do you have a cat?', 'I speak Chinese.'], ans: 'What time is check-out?' },
        ],
      },
    ],
    []
  );
  const activeQuestTrack = situationTracks[questTrackIdx % situationTracks.length];
  const currentSituation = activeQuestTrack.rounds[round % activeQuestTrack.rounds.length];

  // --- 5. Daily Challenge (10 mixed questions seeded per day: 听力、词汇、短语、语法、造句、情景选择) ---
  const dailyQuestions = useMemo(() => {
    const seed = hashStr(todayStr);
    const v1 = allVocabWords[seed % allVocabWords.length];
    const v2 = allVocabWords[(seed + 37) % allVocabWords.length];
    const v3 = allVocabWords[(seed + 73) % allVocabWords.length];
    const p1 = allPhrasesData[seed % allPhrasesData.length];
    const p2 = allPhrasesData[(seed + 29) % allPhrasesData.length];
    const p3 = allPhrasesData[(seed + 61) % allPhrasesData.length];

    const sentencePool = [
      { zh: '我想要一杯水。', words: ['I', 'would', 'like', 'some', 'water.'] },
      { zh: '请问洗手间在哪里？', words: ['Where', 'is', 'the', 'restroom', 'please?'] },
      { zh: '很高兴今天认识你！', words: ['Nice', 'to', 'meet', 'you', 'today!'] },
      { zh: '请问这件多少钱？', words: ['How', 'much', 'is', 'this', 'one?'] },
    ];
    const s1 = sentencePool[seed % sentencePool.length];
    const s2 = sentencePool[(seed + 1) % sentencePool.length];

    const situationPool = [
      {
        prompt: '情景选择：咖啡店员问你 "For here or to go?"（堂食还是带走？），最恰当的回应是？',
        options: ['To go, please.', 'I am from China.', 'Yes, it is blue.'],
        answer: 'To go, please.',
        reviewItem: { en: 'To go, please.', zh: '打包带走，谢谢。' },
      },
      {
        prompt: '情景选择：外国朋友夸你 "Your English is great!"，地道客气的回答是？',
        options: ['Thank you! I am still learning.', 'No, no, very bad!', 'Turn left here.'],
        answer: 'Thank you! I am still learning.',
        reviewItem: { en: 'Thank you! I am still learning.', zh: '谢谢！我还在学习中。' },
      },
    ];
    const sit = situationPool[seed % situationPool.length];

    const pickMeaningDistractors = (excludeWord: string, excludeMeaning: string, offset: number) => {
      const seenMeanings = new Set<string>([excludeMeaning.trim()]);
      const seenWords = new Set<string>([excludeWord.trim().toLowerCase()]);
      const res: string[] = [];
      for (let i = 0; i < allVocabWords.length && res.length < 3; i++) {
        const cand = allVocabWords[(offset + i * 7) % allVocabWords.length];
        const wNorm = cand.word.trim().toLowerCase();
        const mNorm = cand.meaning.trim();
        if (seenWords.has(wNorm) || seenMeanings.has(mNorm)) continue;
        seenWords.add(wNorm);
        seenMeanings.add(mNorm);
        res.push(cand.meaning);
      }
      return res;
    };

    const pickWordDistractors = (excludeWord: string, excludeMeaning: string, offset: number) => {
      const seenWords = new Set<string>([excludeWord.trim().toLowerCase()]);
      const seenMeanings = new Set<string>([excludeMeaning.trim()]);
      const res: string[] = [];
      for (let i = 0; i < allVocabWords.length && res.length < 3; i++) {
        const cand = allVocabWords[(offset + i * 11) % allVocabWords.length];
        const wNorm = cand.word.trim().toLowerCase();
        const mNorm = cand.meaning.trim();
        if (seenWords.has(wNorm) || seenMeanings.has(mNorm)) continue;
        seenWords.add(wNorm);
        seenMeanings.add(mNorm);
        res.push(cand.word);
      }
      return res;
    };

    const pickPhraseZhDistractors = (excludeEn: string, excludeZh: string, offset: number) => {
      const seenEn = new Set<string>([excludeEn.trim().toLowerCase()]);
      const seenZh = new Set<string>([excludeZh.trim()]);
      const res: string[] = [];
      for (let i = 0; i < allPhrasesData.length && res.length < 3; i++) {
        const cand = allPhrasesData[(offset + i * 11) % allPhrasesData.length];
        if (seenEn.has(cand.en.trim().toLowerCase()) || seenZh.has(cand.zh.trim())) continue;
        seenEn.add(cand.en.trim().toLowerCase());
        seenZh.add(cand.zh.trim());
        res.push(cand.zh);
      }
      return res;
    };

    const pickPhraseEnDistractors = (excludeEn: string, excludeZh: string, offset: number) => {
      const seenEn = new Set<string>([excludeEn.trim().toLowerCase()]);
      const seenZh = new Set<string>([excludeZh.trim()]);
      const res: string[] = [];
      for (let i = 0; i < allPhrasesData.length && res.length < 2; i++) {
        const cand = allPhrasesData[(offset + i * 13) % allPhrasesData.length];
        if (seenEn.has(cand.en.trim().toLowerCase()) || seenZh.has(cand.zh.trim())) continue;
        seenEn.add(cand.en.trim().toLowerCase());
        seenZh.add(cand.zh.trim());
        res.push(cand.en);
      }
      return res;
    };

    const shuffle = (arr: string[]) => [...arr].sort((a, b) => hashStr(a + todayStr) - hashStr(b + todayStr));

    return [
      {
        tag: '🎧 听力第1/2题',
        kind: 'listen' as const,
        audio: v1.word,
        prompt: '点击上方播放发音，选出正确的中文意思：',
        options: shuffle([v1.meaning, ...pickMeaningDistractors(v1.word, v1.meaning, seed + 5)]),
        answer: v1.meaning,
        reviewItem: { en: v1.word, zh: v1.meaning },
      },
      {
        tag: '🎧 听力第2/2题',
        kind: 'listen' as const,
        audio: getPlayableEnglishText(p1.en, p1.audioSample),
        prompt: '点击播放日常短语，选出正确中文意思：',
        options: shuffle([p1.zh, ...pickPhraseZhDistractors(p1.en, p1.zh, seed + 11)]),
        answer: p1.zh,
        reviewItem: { en: p1.en, zh: p1.zh },
      },
      {
        tag: '📘 词汇第1/2题',
        kind: 'choice' as const,
        prompt: `「${v2.emoji} ${v2.meaning}」对应的英文单词是？`,
        options: shuffle([v2.word, ...pickWordDistractors(v2.word, v2.meaning, seed + 15)]),
        answer: v2.word,
        reviewItem: { en: v2.word, zh: v2.meaning },
      },
      {
        tag: '📘 词汇第2/2题',
        kind: 'choice' as const,
        prompt: `「${v3.emoji} ${v3.meaning}」对应的英文单词是？`,
        options: shuffle([v3.word, ...pickWordDistractors(v3.word, v3.meaning, seed + 25)]),
        answer: v3.word,
        reviewItem: { en: v3.word, zh: v3.meaning },
      },
      {
        tag: '💬 短语第1/2题',
        kind: 'choice' as const,
        prompt: `想表达「${p2.zh}」，应该说哪句？`,
        options: shuffle([p2.en, ...pickPhraseEnDistractors(p2.en, p2.zh, seed + 17)]),
        answer: p2.en,
        reviewItem: { en: p2.en, zh: p2.zh },
      },
      {
        tag: '💬 短语第2/2题',
        kind: 'choice' as const,
        prompt: `想表达「${p3.zh}」，应该说哪句？`,
        options: shuffle([p3.en, ...pickPhraseEnDistractors(p3.en, p3.zh, seed + 19)]),
        answer: p3.en,
        reviewItem: { en: p3.en, zh: p3.zh },
      },
      {
        tag: '🧩 语法题',
        kind: 'choice' as const,
        prompt: '选出正确句子：She ___ from China.',
        options: ['is', 'am', 'are', 'be'],
        answer: 'is',
        reviewItem: { en: 'She is from China.', zh: '她来自中国（第三人称单数用 is）' },
      },
      {
        tag: '🧱 造句第1/2题',
        kind: 'build' as const,
        prompt: `点击单词积木，拼出句子：「${s1.zh}」`,
        words: s1.words,
        scrambled: shuffle(s1.words),
        answer: s1.words.join(' '),
        reviewItem: { en: s1.words.join(' '), zh: s1.zh },
      },
      {
        tag: '🧱 造句第2/2题',
        kind: 'build' as const,
        prompt: `点击单词积木，拼出句子：「${s2.zh}」`,
        words: s2.words,
        scrambled: shuffle(s2.words),
        answer: s2.words.join(' '),
        reviewItem: { en: s2.words.join(' '), zh: s2.zh },
      },
      {
        tag: '🎭 情景选择题',
        kind: 'choice' as const,
        prompt: sit.prompt,
        options: shuffle(sit.options),
        answer: sit.answer,
        reviewItem: sit.reviewItem,
      },
    ];
  }, [todayStr, allVocabWords, allPhrasesData]);
  const currentDaily = dailyQuestions[round % dailyQuestions.length];

  // --- Classic games slices ---
  const matchBatch = useMemo(() => {
    const start = (round * 5) % Math.max(1, allVocabWords.length - 5);
    const slice = allVocabWords.slice(start, start + 5);
    const zh = [...slice].sort((a, b) => a.meaning.localeCompare(b.meaning));
    return { en: slice, zh };
  }, [round, allVocabWords]);

  const audioCatchItem = allVocabWords[(round * 7 + 3) % allVocabWords.length];
  const audioCatchOpts = useMemo(() => {
    const seenWords = new Set<string>([audioCatchItem.word.trim().toLowerCase()]);
    const seenMeanings = new Set<string>([audioCatchItem.meaning.trim()]);
    const others: typeof allVocabWords = [];
    for (let i = 0; i < allVocabWords.length && others.length < 3; i++) {
      const cand = allVocabWords[(round * 11 + i * 5) % allVocabWords.length];
      if (cand.id === audioCatchItem.id) continue;
      if (seenWords.has(cand.word.trim().toLowerCase()) || seenMeanings.has(cand.meaning.trim())) continue;
      seenWords.add(cand.word.trim().toLowerCase());
      seenMeanings.add(cand.meaning.trim());
      others.push(cand);
    }
    return [audioCatchItem, ...others].sort((a, b) => a.word.localeCompare(b.word));
  }, [audioCatchItem, round, allVocabWords]);

  const detectivePairs = useMemo(
    () => [
      { a: 'ship', b: 'sheep', same: false, note: 'ship /ʃɪp/ (船) vs sheep /ʃiːp/ (羊)' },
      { a: 'meet', b: 'meat', same: true, note: 'meet 与 meat 发音完全相同 /miːt/！' },
      { a: 'mad', b: 'made', same: false, note: 'mad /mæd/ vs made /meɪd/ (魔法e变长音)' },
      { a: 'son', b: 'sun', same: true, note: 'son 与 sun 发音完全相同 /sʌn/！' },
      { a: 'thin', b: 'sin', same: false, note: 'thin 咬舌 /θɪn/ vs sin 平舌 /sɪn/' },
    ],
    []
  );
  const currentDetective = detectivePairs[round % detectivePairs.length];

  const rocketQuestions = useMemo(
    () => [
      { q: 'I ___ a beginner.', opts: ['am', 'is', 'are'], ans: 'am' },
      { q: 'She eats ___ apple.', opts: ['a', 'an'], ans: 'an' },
      { q: 'Can you ___ slowly?', opts: ['speak', 'speaks', 'to speak'], ans: 'speak' },
      { q: 'Sorry, I ___ understand.', opts: ['no', "don't", 'am not'], ans: "don't" },
      { q: 'The cat is ___ the box.（在盒子里）', opts: ['in', 'on', 'under'], ans: 'in' },
      { q: 'He ___ coffee every day.', opts: ['drink', 'drinks'], ans: 'drinks' },
    ],
    []
  );
  const currentRocket = rocketQuestions[round % rocketQuestions.length];

  const fishingBatch = useMemo(() => {
    const target = allVocabWords[(round * 11 + 5) % allVocabWords.length];
    const seenWords = new Set<string>([target.word.trim().toLowerCase()]);
    const seenMeanings = new Set<string>([target.meaning.trim()]);
    const decoys: typeof allVocabWords = [];
    for (let i = 0; i < allVocabWords.length && decoys.length < 3; i++) {
      const cand = allVocabWords[(round * 13 + 7 + i * 5) % allVocabWords.length];
      if (cand.id === target.id) continue;
      if (seenWords.has(cand.word.trim().toLowerCase()) || seenMeanings.has(cand.meaning.trim())) continue;
      seenWords.add(cand.word.trim().toLowerCase());
      seenMeanings.add(cand.meaning.trim());
      decoys.push(cand);
    }
    const fishList = [target, ...decoys].sort((a, b) => a.word.localeCompare(b.word));
    return { target, fishList };
  }, [round, allVocabWords]);

  const relaySentences = useMemo(() => PHRASES_DATA.slice(0, 4), []);
  const currentRelay = relaySentences[round % relaySentences.length];

  const totalStarsEarned = Object.values(highScores).reduce((sum, h) => sum + (h.stars || 0), 0);

  // ==================== LOBBY VIEW ====================
  if (!activeGame) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              关卡 08 · 玩中学记得更牢（全游戏共享积分、XP与徽章）
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              互动游戏中心（{GAME_CATALOG.length} 款玩法）
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              累计经验 <strong className="text-blue-700 dark:text-blue-400">{xp} XP</strong> · 获得游戏星数{' '}
              <strong className="text-amber-600 dark:text-amber-400">{totalStarsEarned} ⭐</strong> · 本地历史纪录自动保存
            </p>
          </div>

          <RippleButton
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLeaderboard((s) => !s);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer border ${
              showLeaderboard
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>{showLeaderboard ? '返回游戏大厅' : '本地排行榜与战绩'}</span>
          </RippleButton>
        </div>

        {/* Featured Daily Challenge Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-100">
              <CalendarCheck className="w-4 h-4" />
              <span>今日专属混合挑战（听力 + 词汇 + 短语 + 语法 + 造句 + 情景选择共 10 题）</span>
            </div>
            <h3 className="text-xl font-extrabold">
              🏆 每日挑战 · {todayStr} {isDailyDoneToday ? '（今日已打卡 ✓）' : ''}
            </h3>
            <p className="text-xs text-blue-100">
              最高纪录：{highScores.dailyChallenge?.score || 0} 分 · 每天刷新全新 10 题组合！
            </p>
          </div>

          <RippleButton
            type="button"
            onClick={() => startGame('dailyChallenge')}
            className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-white text-indigo-700 font-bold text-sm hover:bg-blue-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDailyDoneToday ? '再次刷新今日挑战 →' : '立即开始今日 10 题 →'}
          </RippleButton>
        </div>

        {showLeaderboard ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Per-game Best Scores */}
            <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {nickname} 的各游戏历史最高分（本地保存）
                </h3>
              </div>
              <div className="space-y-2">
                {GAME_CATALOG.map((g) => {
                  const rec = highScores[g.id];
                  return (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg">{g.emoji}</span>
                        <span className="font-bold text-slate-900 dark:text-white truncate">
                          {g.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400">
                          {rec?.bestAccuracy ? `最佳正确率 ${rec.bestAccuracy}%` : '暂未挑战'}
                        </span>
                        <span className="font-extrabold text-blue-700 dark:text-blue-400">
                          {rec?.score || 0} 分
                        </span>
                        <span className="text-amber-500">{'★'.repeat(rec?.stars || 0)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Local Leaderboard Runs */}
            <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  近期最佳成绩榜（按得分排序）
                </h3>
              </div>
              {gameHistory.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                  完成任意一局游戏后，你的战绩、正确率和用时会自动登上本地排行榜！
                </p>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {[...gameHistory]
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 12)
                    .map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-[11px] shrink-0 ${
                              idx === 0
                                ? 'bg-amber-400 text-slate-900'
                                : idx === 1
                                ? 'bg-slate-300 text-slate-800'
                                : idx === 2
                                ? 'bg-orange-300 text-slate-900'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {entry.gameTitle}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              正确率 {entry.accuracy}% · 用时 {entry.durationSec}s
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="font-extrabold text-blue-700 dark:text-blue-400">
                            {entry.score} 分
                          </p>
                          <p className="text-[11px] text-amber-500">{'★'.repeat(entry.stars)}</p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GAME_CATALOG.map((g) => {
              const best = highScores[g.id];
              return (
                <motion.button
                  key={g.id}
                  type="button"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => startGame(g.id)}
                  className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500 p-5 text-left flex flex-col justify-between transition-all cursor-pointer shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl">{g.emoji}</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= (best?.stars || 0)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {g.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      最高分：
                      <strong className="text-slate-800 dark:text-slate-100">
                        {best?.score || 0}
                      </strong>
                    </span>
                    <span className="font-bold text-blue-700 dark:text-blue-400">开始挑战 →</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const gameMeta = GAME_CATALOG.find((g) => g.id === activeGame)!;
  const finalElapsed = Math.max(
    1,
    Math.min(totalDuration, Math.round((Date.now() - startTimeRef.current) / 1000))
  );
  const finalAcc =
    attempts > 0 ? Math.round((correctCount / attempts) * 100) : gameOver === 'win' ? 100 : 0;
  const finalStars =
    gameOver === 'timeout' && score < 20
      ? 1
      : score >= 65 && finalAcc >= 75
      ? 3
      : score >= 30
      ? 2
      : 1;

  const recommendedReviews =
    reviewQueue.length > 0
      ? reviewQueue
      : VOCAB_WORDS.slice(0, 3).map((w) => ({ en: w.word, zh: `${w.emoji} ${w.meaning}` }));

  return (
    <div className="space-y-5">
      <ConfettiBurst
        visible={showConfetti}
        title={`${gameMeta.title} 通关成功！`}
        subtitle={`得分 ${score} 分 · 正确率 ${finalAcc}% · 用时 ${finalElapsed} 秒！`}
        stars={finalStars}
        xpEarned={25}
        onClose={() => setShowConfetti(false)}
        actionLabel="查看本局结算"
      />

      {/* Game Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
        <RippleButton
          type="button"
          onClick={exitGame}
          className="min-h-[42px] px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> 返回游戏大厅
        </RippleButton>

        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          {gameMeta.emoji} {gameMeta.title}
        </h3>

        <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
          <span className="text-blue-700 dark:text-blue-400">得分：{score}</span>
          <span className="text-orange-600 dark:text-orange-400 inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> 连击 x{combo}
          </span>
          {activeGame !== 'speakingRelay' && (
            <span
              className={`inline-flex items-center gap-1 ${
                timeLeft <= 10
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {/* End-of-Game Summary Card (Accuracy, Duration, Stars, Recommended Review Content) */}
      {gameOver ? (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="text-center space-y-2">
            <div className="text-5xl">{gameOver === 'win' ? '🎉' : '⏰'}</div>
            <h4 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {gameOver === 'win' ? `${gameMeta.title} 挑战完成！` : '时间到啦！继续加油！'}
            </h4>
            <div className="flex items-center justify-center gap-1.5 py-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-7 h-7 ${
                    s <= finalStars
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">正确率</p>
              <p className="text-xl font-extrabold text-blue-700 dark:text-blue-400 tabular-nums mt-0.5">
                {finalAcc}%
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">用时</p>
              <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {finalElapsed} 秒
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">本局得分</p>
              <p className="text-xl font-extrabold text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
                {score} 分
              </p>
            </div>
            <div className="rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-3.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">获得经验</p>
              <p className="text-xl font-extrabold text-violet-700 dark:text-violet-400 tabular-nums mt-0.5">
                +{15 + Math.round(score / 10)} XP
              </p>
            </div>
          </div>

          {/* Recommended Review Content */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                本局推荐复习内容：
              </p>
              <button
                type="button"
                onClick={onGoToReview}
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                去科学复习系统巩固 →
              </button>
            </div>
            <div className="space-y-2">
              {recommendedReviews.map((item) => (
                <div
                  key={item.en}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{item.en}</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">{item.zh}</span>
                  </div>
                  <AudioControls text={item.en} soundEnabled={soundEnabled} compact />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <RippleButton
              type="button"
              onClick={() => startGame(activeGame, activeGame === 'memoryFlip' ? flipDeckSeed + 1 : undefined)}
              className="min-h-[44px] px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              {activeGame === 'memoryFlip' ? '换一组新词再玩' : '再来一局刷新纪录'}
            </RippleButton>
            <RippleButton
              type="button"
              onClick={exitGame}
              className="min-h-[44px] px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer"
            >
              返回游戏大厅
            </RippleButton>
          </div>
        </div>
      ) : (
        <ShakeContainer
          shakeKey={shakeKey}
          className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-5"
        >
          {/* 1. Memory Flip (单词记忆翻牌) */}
          {activeGame === 'memoryFlip' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  点击两张编号卡，配对英文与中文释义
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 mr-1">
                    已配对 {flipMatchedPairIds.length} / 6 组
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      clearFlipMismatchTimer();
                      setFlipIndices([]);
                      setFlipLock(false);
                      setFlipPreviewSec(5);
                    }}
                    disabled={flipPreviewSec > 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 font-semibold hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> 再看 5 秒
                  </button>
                  <button
                    type="button"
                    onClick={() => startGame('memoryFlip', flipDeckSeed + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> 换一组新词
                  </button>
                </div>
              </div>

              {flipPreviewSec > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">
                    记牌时间：{flipPreviewSec} 秒后自动翻面（计时已暂停）
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setFlipPreviewSec(0);
                    }}
                    className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                  >
                    马上开始
                  </button>
                </div>
              )}

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {memoryCards.map((card, idx) => {
                  const isMatched = flipMatchedPairIds.includes(card.pairId);
                  const isPreviewing = flipPreviewSec > 0 && !isMatched;
                  const isFlipped = isMatched || isPreviewing || flipIndices.includes(idx);
                  const cardNum = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      disabled={isMatched || isPreviewing || flipIndices.includes(idx) || flipLock}
                      onClick={() => {
                        if (flipLock || isPreviewing || flipIndices.includes(idx) || isMatched) return;
                        playClickSound(soundEnabled);
                        if (card.side === 'en') {
                          speakEnglish(card.label, { rate: 'normal' });
                        }
                        const nextFlipped = [...flipIndices, idx];
                        setFlipIndices(nextFlipped);

                        if (nextFlipped.length === 2) {
                          const [i1, i2] = nextFlipped;
                          const c1 = memoryCards[i1];
                          const c2 = memoryCards[i2];
                          if (c1.pairId === c2.pairId) {
                            const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                              14,
                              `配对成功！${c1.word.word} = ${c1.word.meaning}`,
                              { en: c1.word.word, zh: c1.word.meaning }
                            );
                            const nextMatched = [...flipMatchedPairIds, c1.pairId];
                            setFlipMatchedPairIds(nextMatched);
                            setFlipIndices([]);
                            if (nextMatched.length >= 6) {
                              finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                            }
                          } else {
                            setFlipLock(true);
                            recordWrong('这两张不太匹配，记住位置再试试！', {
                              en: c1.word.word,
                              zh: c1.word.meaning,
                            });
                            clearFlipMismatchTimer();
                            flipMismatchTimerRef.current = window.setTimeout(() => {
                              flipMismatchTimerRef.current = null;
                              setFlipIndices([]);
                              setFlipLock(false);
                            }, 850);
                          }
                        }
                      }}
                      className={`min-h-[88px] sm:min-h-[96px] rounded-2xl border p-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-900 dark:text-emerald-100'
                          : isPreviewing
                          ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white'
                          : isFlipped
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-slate-900 dark:text-white scale-[1.02]'
                          : 'bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-slate-800 dark:to-slate-900 border-indigo-200 dark:border-slate-700 hover:border-indigo-400 hover:-translate-y-0.5 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {isFlipped ? (
                        <>
                          <span className="text-[10px] font-semibold uppercase tracking-wide opacity-55 mb-0.5">
                            {card.side === 'en' ? 'EN' : '中文'}
                          </span>
                          <span className="text-sm font-extrabold leading-tight break-words">
                            {card.label}
                          </span>
                          <span className="text-[10px] opacity-70 mt-0.5 line-clamp-1">
                            {card.sub}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-extrabold tabular-nums tracking-wider px-2 py-0.5 rounded-full bg-indigo-100/90 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                            {cardNum}
                          </span>
                          <span className="text-[11px] font-semibold mt-1.5 text-slate-600 dark:text-slate-300">
                            点我翻开
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. NEW: Listening Maze (听力迷宫) */}
          {activeGame === 'listeningMaze' && (
            <div className="space-y-5 text-center">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  迷宫关卡：第 {round + 1} / {mazeStages.length} 关
                </span>
                <span className="text-slate-500 dark:text-slate-400">听懂英文方向与目标再迈步！</span>
              </div>

              <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-5 space-y-3">
                <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                  🔊 点击听迷宫语音指令（可慢速重听）：
                </p>
                <AudioControls text={currentMaze.instruction} soundEnabled={soundEnabled} />
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                  英文提示：{currentMaze.instruction}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentMaze.options.map((opt) => (
                  <RippleButton
                    key={opt.dir}
                    type="button"
                    onClick={() => {
                      if (opt.dir === currentMaze.correctDir) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          15,
                          `走对方向啦！${currentMaze.zhHint}`,
                          { en: currentMaze.instruction, zh: currentMaze.zhHint }
                        );
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round + 1 >= mazeStages.length) {
                            finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          } else {
                            setRound((r) => r + 1);
                          }
                        }, 650);
                      } else {
                        recordWrong('这条岔路走不通哦，再听一遍语音指令！', {
                          en: currentMaze.instruction,
                          zh: currentMaze.zhHint,
                        });
                      }
                    }}
                    className="min-h-[96px] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-lg font-extrabold text-blue-700 dark:text-blue-400">
                      {opt.arrow}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {opt.place}
                    </span>
                  </RippleButton>
                ))}
              </div>
            </div>
          )}

          {/* 3. NEW: Sentence Factory (造句工厂：拖拽+点选 & 机器人庆祝动画) */}
          {activeGame === 'sentenceFactory' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                  造句车间第 {round + 1} / {factorySentences.length} 条 · 拖拽或点击下方零件块拼出句子
                </p>
              </div>

              <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">目标中文意思：</p>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {currentFactory.zh}
                  </p>
                </div>

                {/* Animated Factory Robot */}
                <motion.div
                  animate={
                    robotCelebrate
                      ? { y: [0, -14, 0, -10, 0], rotate: [0, -10, 10, -8, 0], scale: [1, 1.2, 1] }
                      : { y: [0, -3, 0] }
                  }
                  transition={{ duration: robotCelebrate ? 0.65 : 2, repeat: robotCelebrate ? 1 : Infinity }}
                  className="flex flex-col items-center shrink-0"
                >
                  <span className="text-4xl">{robotCelebrate ? '🥳' : '🤖'}</span>
                  <span className="text-[10px] font-bold text-violet-700 dark:text-violet-300">
                    {robotCelebrate ? '组装成功！' : '等待拼装'}
                  </span>
                </motion.div>
              </div>

              {/* Conveyor Belt Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragWord) {
                    const maxCount = scrambledFactory.filter((x) => x === dragWord).length;
                    const usedCount = factoryBuilt.filter((x) => x === dragWord).length;
                    if (usedCount < maxCount) {
                      setFactoryBuilt((p) => [...p, dragWord]);
                    }
                    setDragWord(null);
                  }
                }}
                className="min-h-[72px] rounded-2xl border-2 border-dashed border-violet-300 dark:border-violet-700 bg-slate-50 dark:bg-slate-800/60 p-3 flex flex-wrap items-center gap-2"
              >
                {factoryBuilt.length === 0 ? (
                  <span className="text-xs text-slate-400 mx-auto">
                    把下方英文词块拖到这里（或直接点击词块）
                  </span>
                ) : (
                  factoryBuilt.map((w, i) => (
                    <RippleButton
                      key={`${w}-${i}`}
                      type="button"
                      onClick={() => setFactoryBuilt((p) => p.filter((_, idx) => idx !== i))}
                      className="px-3.5 py-2 rounded-xl bg-violet-600 text-white font-bold text-sm cursor-pointer shadow-xs"
                    >
                      {w}
                    </RippleButton>
                  ))
                )}
              </div>

              {/* Draggable Word Blocks */}
              <div className="flex flex-wrap gap-2">
                {scrambledFactory.map((w, i) => {
                  const usedCount = factoryBuilt.filter((b) => b === w).length;
                  const nthCount = scrambledFactory.filter((s, si) => s === w && si <= i).length;
                  const used = usedCount >= nthCount;
                  return (
                    <button
                      key={`${w}-${i}`}
                      type="button"
                      draggable={!used}
                      disabled={used}
                      onDragStart={() => setDragWord(w)}
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setFactoryBuilt((p) => [...p, w]);
                      }}
                      className={`min-h-[44px] px-4 rounded-xl border font-bold text-sm cursor-grab active:cursor-grabbing transition-all ${
                        used
                          ? 'opacity-30 bg-slate-100 dark:bg-slate-800'
                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-violet-500 text-slate-900 dark:text-white shadow-xs'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <RippleButton
                  type="button"
                  onClick={() => setFactoryBuilt([])}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  清空传送带
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() => {
                    const built = factoryBuilt.join(' ');
                    const target = currentFactory.words.join(' ');
                    if (isAcceptedAnswer(built, target)) {
                      setRobotCelebrate(true);
                      speakEnglish(target, { rate: 'normal' });
                      const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                        16,
                        `机器人欢呼！组装完美：${target}`,
                        { en: target, zh: currentFactory.zh }
                      );
                      window.setTimeout(() => {
                        setRobotCelebrate(false);
                        setFactoryBuilt([]);
                        setFeedback(null);
                        if (round + 1 >= factorySentences.length) {
                          finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                        } else {
                          setRound((r) => r + 1);
                        }
                      }, 900);
                    } else {
                      recordWrong(`语序还差一点点，试试用「${currentFactory.words[0]}」开头`, {
                        en: target,
                        zh: currentFactory.zh,
                      });
                    }
                  }}
                  className="min-h-[42px] px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer"
                >
                  启动工厂检验
                </RippleButton>
              </div>
            </div>
          )}

          {/* 4. Situation Quest (6 rounds per scenario) */}
          {activeGame === 'situationQuest' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {situationTracks.map((tr, idx) => (
                    <button
                      key={tr.title}
                      type="button"
                      onClick={() => {
                        setQuestTrackIdx(idx);
                        setRound(0);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        questTrackIdx === idx
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {tr.title}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-bold text-orange-700 dark:text-orange-400">
                  第 {round + 1} / {activeQuestTrack.rounds.length} 轮
                </span>
              </div>

              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white bg-orange-50/70 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 rounded-2xl p-4">
                {currentSituation.prompt}
              </p>

              <div className="space-y-2.5">
                {currentSituation.opts.map((opt) => (
                  <RippleButton
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt === currentSituation.ans) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          14,
                          '回应完美！顺利进入下一轮！',
                          { en: currentSituation.ans, zh: currentSituation.prompt }
                        );
                        speakEnglish(opt, { rate: 'normal' });
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round + 1 >= activeQuestTrack.rounds.length) {
                            finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          } else {
                            setRound((r) => r + 1);
                          }
                        }, 650);
                      } else {
                        recordWrong('这个回应不太符合当前场景，再换一个试试！', {
                          en: currentSituation.ans,
                          zh: currentSituation.prompt,
                        });
                      }
                    }}
                    className="w-full min-h-[52px] px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-orange-400 text-left font-bold text-sm text-slate-900 dark:text-white cursor-pointer"
                  >
                    {opt}
                  </RippleButton>
                ))}
              </div>
            </div>
          )}

          {/* 5. Daily Challenge (10 mixed questions) */}
          {activeGame === 'dailyChallenge' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
                  {currentDaily.tag}
                </span>
                <span className="font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  总进度：{round + 1} / {dailyQuestions.length} 题
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((round + 1) / dailyQuestions.length) * 100}%` }}
                />
              </div>

              <p className="text-lg font-bold text-slate-900 dark:text-white">
                {currentDaily.prompt}
              </p>

              {currentDaily.kind === 'listen' && currentDaily.audio && (
                <div>
                  <AudioControls text={currentDaily.audio} soundEnabled={soundEnabled} />
                </div>
              )}

              {currentDaily.kind === 'build' ? (
                <div className="space-y-4">
                  <div className="min-h-[64px] rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-slate-50 dark:bg-slate-800/60 p-3 flex flex-wrap items-center gap-2">
                    {dailyBuiltWords.length === 0 ? (
                      <span className="text-xs text-slate-400 mx-auto">点击下方词块拼出句子</span>
                    ) : (
                      dailyBuiltWords.map((w, i) => (
                        <RippleButton
                          key={`${w}-${i}`}
                          type="button"
                          onClick={() => setDailyBuiltWords((p) => p.filter((_, idx) => idx !== i))}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-sm cursor-pointer"
                        >
                          {w}
                        </RippleButton>
                      ))
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentDaily.scrambled!.map((w, i) => {
                      const usedCount = dailyBuiltWords.filter((b) => b === w).length;
                      const nthCount = currentDaily.scrambled!.filter((s, si) => s === w && si <= i).length;
                      const used = usedCount >= nthCount;
                      return (
                        <button
                          key={`${w}-${i}`}
                          type="button"
                          disabled={used}
                          onClick={() => {
                            playClickSound(soundEnabled);
                            setDailyBuiltWords((p) => [...p, w]);
                          }}
                          className={`min-h-[42px] px-3.5 rounded-xl border font-bold text-sm cursor-pointer ${
                            used
                              ? 'opacity-30 bg-slate-100 dark:bg-slate-800'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-slate-900 dark:text-white'
                          }`}
                        >
                          {w}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setDailyBuiltWords([])}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      清空重拼
                    </button>
                    <RippleButton
                      type="button"
                      onClick={() => {
                        const built = dailyBuiltWords.join(' ');
                        if (isAcceptedAnswer(built, currentDaily.answer)) {
                          speakEnglish(currentDaily.answer, { rate: 'normal' });
                          const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                            14,
                            `造句正确！${currentDaily.answer}`,
                            currentDaily.reviewItem
                          );
                          window.setTimeout(() => {
                            setFeedback(null);
                            setDailyBuiltWords([]);
                            if (round + 1 >= dailyQuestions.length) {
                              finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                            } else {
                              setRound((r) => r + 1);
                            }
                          }, 650);
                        } else {
                          recordWrong(`试试看用「${currentDaily.words![0]}」开头`, currentDaily.reviewItem);
                        }
                      }}
                      className="min-h-[42px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      确认提交造句
                    </RippleButton>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentDaily.options!.map((opt) => (
                    <RippleButton
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (opt === currentDaily.answer) {
                          const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                            12,
                            `答对啦！${currentDaily.reviewItem.en}`,
                            currentDaily.reviewItem
                          );
                          window.setTimeout(() => {
                            setFeedback(null);
                            setDailyBuiltWords([]);
                            if (round + 1 >= dailyQuestions.length) {
                              finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                            } else {
                              setRound((r) => r + 1);
                            }
                          }, 600);
                        } else {
                          recordWrong(`正确答案是：${currentDaily.answer}`, currentDaily.reviewItem);
                        }
                      }}
                      className="min-h-[54px] px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 font-bold text-sm text-slate-900 dark:text-white cursor-pointer"
                    >
                      {opt}
                    </RippleButton>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. Classic Word Match */}
          {activeGame === 'wordMatch' && (
            <>
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                点击左边英文和右边对应中文消除（完成 2 轮即可胜利）
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  {matchBatch.en.map((w) => {
                    const done = matchedIds.includes(w.id);
                    return (
                      <RippleButton
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setPickedEn(w.id);
                          speakEnglish(w.word, { rate: 'normal' });
                        }}
                        className={`w-full min-h-[52px] rounded-2xl border font-bold text-sm cursor-pointer ${
                          done
                            ? 'opacity-30 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                            : pickedEn === w.id
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                        }`}
                      >
                        {w.word}
                      </RippleButton>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {matchBatch.zh.map((w) => {
                    const done = matchedIds.includes(w.id);
                    return (
                      <RippleButton
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (!pickedEn || done) return;
                          if (pickedEn === w.id) {
                            const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                              10,
                              `消除成功！${w.word} = ${w.meaning}`,
                              { en: w.word, zh: w.meaning }
                            );
                            const nextMatched = [...matchedIds, w.id];
                            setMatchedIds(nextMatched);
                            setPickedEn(null);
                            if (nextMatched.length === matchBatch.en.length) {
                              if (round >= 1) finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                              else {
                                setMatchedIds([]);
                                setRound((r) => r + 1);
                              }
                            }
                          } else {
                            recordWrong('词义不对哦，再试一次！', { en: w.word, zh: w.meaning });
                          }
                        }}
                        className={`w-full min-h-[52px] rounded-2xl border font-semibold text-sm cursor-pointer ${
                          done
                            ? 'opacity-30 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-orange-300 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {w.emoji} {w.meaning}
                      </RippleButton>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* 7. Classic Audio Catch */}
          {activeGame === 'audioCatch' && (
            <div className="text-center space-y-5">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                第 {round + 1} / 5 轮 · 听声音抓住对应单词！
              </p>
              <AudioControls text={audioCatchItem.word} soundEnabled={soundEnabled} />

              <div className="grid grid-cols-2 gap-3">
                {audioCatchOpts.map((opt) => (
                  <RippleButton
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (opt.id === audioCatchItem.id) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          12,
                          `抓对啦！${opt.word}（${opt.meaning}）`,
                          { en: opt.word, zh: opt.meaning }
                        );
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round >= 4) finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          else setRound((r) => r + 1);
                        }, 650);
                      } else {
                        recordWrong('差一点点！再听一遍声音试试', {
                          en: audioCatchItem.word,
                          zh: audioCatchItem.meaning,
                        });
                      }
                    }}
                    className="min-h-[68px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400 p-3 font-bold text-slate-900 dark:text-white cursor-pointer hover:scale-[1.02] transition-transform"
                  >
                    <p className="text-lg">{opt.word}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
                      {opt.emoji} {opt.meaning}
                    </p>
                  </RippleButton>
                ))}
              </div>
            </div>
          )}

          {/* 8. Classic Sound Detective */}
          {activeGame === 'soundDetective' && (
            <div className="text-center space-y-5">
              <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                第 {round + 1} / 5 案 · 听两个词发音是否相同？
              </p>
              <div className="grid grid-cols-2 gap-3">
                <RippleButton
                  type="button"
                  onClick={() => speakEnglish(currentDetective.a, { rate: 'slow' })}
                  className="min-h-[68px] rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 font-bold text-lg text-blue-900 dark:text-blue-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" /> 词 A：{currentDetective.a}
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() => speakEnglish(currentDetective.b, { rate: 'slow' })}
                  className="min-h-[68px] rounded-2xl bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 font-bold text-lg text-violet-900 dark:text-violet-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" /> 词 B：{currentDetective.b}
                </RippleButton>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: '发音完全相同', val: true },
                  { label: '发音不同（易混词）', val: false },
                ].map((btn) => (
                  <RippleButton
                    key={String(btn.val)}
                    type="button"
                    onClick={() => {
                      if (btn.val === currentDetective.same) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          14,
                          currentDetective.note,
                          { en: `${currentDetective.a} / ${currentDetective.b}`, zh: currentDetective.note }
                        );
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round >= 4) finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          else setRound((r) => r + 1);
                        }, 1000);
                      } else {
                        recordWrong(`提示：${currentDetective.note}`, {
                          en: `${currentDetective.a} / ${currentDetective.b}`,
                          zh: currentDetective.note,
                        });
                      }
                    }}
                    className="min-h-[52px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 font-bold text-sm text-slate-900 dark:text-white cursor-pointer"
                  >
                    {btn.label}
                  </RippleButton>
                ))}
              </div>
            </div>
          )}

          {/* 9. Classic Grammar Rocket */}
          {activeGame === 'grammarRocket' && (
            <div className="space-y-5 text-center">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  飞船推进进度：{round + 1} / 6 站
                </p>
                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${((round + 1) / 6) * 100}%` }}
                  />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {currentRocket.q}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {currentRocket.opts.map((opt) => (
                  <RippleButton
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt === currentRocket.ans) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          12,
                          '燃料加注成功！飞船加速前进 🚀',
                          { en: currentRocket.q.replace('___', currentRocket.ans), zh: '语法填空巩固' }
                        );
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round >= 5) finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          else setRound((r) => r + 1);
                        }, 550);
                      } else {
                        recordWrong('这个零件不太匹配，再换一个试试！', {
                          en: currentRocket.q.replace('___', currentRocket.ans),
                          zh: '语法填空巩固',
                        });
                      }
                    }}
                    className="min-h-[52px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-sky-50/50 dark:bg-sky-950/40 hover:border-sky-500 font-bold text-base text-slate-900 dark:text-white cursor-pointer"
                  >
                    {opt}
                  </RippleButton>
                ))}
              </div>
            </div>
          )}

          {/* 10. Classic Word Fishing */}
          {activeGame === 'wordFishing' && (
            <div className="space-y-5 text-center">
              <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                第 {round + 1} / 5 竿 · 钓起代表下面中文的英文鱼！
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                目标：{fishingBatch.target.emoji} {fishingBatch.target.meaning}
              </p>

              <div className="rounded-3xl bg-gradient-to-b from-sky-50 to-cyan-100 dark:from-sky-950/60 dark:to-cyan-950/70 border border-cyan-200 dark:border-cyan-800 p-5 grid grid-cols-2 gap-3">
                {fishingBatch.fishList.map((fish, idx) => (
                  <motion.button
                    key={fish.id}
                    type="button"
                    animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.2 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      if (fish.id === fishingBatch.target.id) {
                        const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                          14,
                          `钓到大鱼啦！${fish.word} = ${fish.meaning}`,
                          { en: fish.word, zh: fish.meaning }
                        );
                        speakEnglish(fish.word, { rate: 'normal' });
                        window.setTimeout(() => {
                          setFeedback(null);
                          if (round >= 4) finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                          else setRound((r) => r + 1);
                        }, 650);
                      } else {
                        recordWrong(`这条鱼是“${fish.meaning}”哦，再找找！`, {
                          en: fishingBatch.target.word,
                          zh: fishingBatch.target.meaning,
                        });
                      }
                    }}
                    className="min-h-[64px] rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-cyan-300 dark:border-cyan-700 hover:border-blue-500 px-4 py-3 font-bold text-base text-slate-900 dark:text-white inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <span className="text-xl">🐟</span>
                    <span>{fish.word}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* 11. Classic Speaking Relay */}
          {activeGame === 'speakingRelay' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  口语接力棒：第 {round + 1} / 4 棒
                </p>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  开口跟读后即可传给下一棒！
                </span>
              </div>
              <SpeakingPracticeBox
                targetText={getPlayableEnglishText(currentRelay.en, currentRelay.audioSample)}
                targetIpa={currentRelay.ipa}
                targetZh={currentRelay.zh}
                soundEnabled={soundEnabled}
                onPracticeDone={() => {
                  onSpeakingPractice();
                  const { nextScore, nextAttempts, nextCorrect } = recordCorrect(
                    18,
                    '接力传递成功！口语越来越顺畅！',
                    { en: currentRelay.en, zh: currentRelay.zh }
                  );
                  if (round >= 3) {
                    finalizeGame('win', nextScore, nextAttempts, nextCorrect);
                  } else {
                    setRound((r) => r + 1);
                  }
                }}
              />
            </div>
          )}

          {feedback && (
            <AnswerFeedbackBanner
              triggerKey={feedback.key}
              isCorrect={feedback.ok}
              points={feedback.pts}
              message={feedback.msg}
            />
          )}
        </ShakeContainer>
      )}
    </div>
  );
};
