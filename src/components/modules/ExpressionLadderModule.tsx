import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Ear,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Target,
  Volume2,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import {
  UserProfile,
  AbilityLadderRecord,
  SpeakingScenario,
  ScenarioLadderProgress,
  ScenarioLadderStageKey,
  ScenarioLadderStageStatus,
} from '../../types';
import { VOCAB_WORDS } from '../../data/vocabData';
import { PHRASES_DATA } from '../../data/phrasesData';
import { SPEAKING_SCENARIOS } from '../../data/scenariosData';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { getPlayableEnglishText, isAcceptedAnswer, normalizeEnglishAnswer } from '../../utils/answerMatching';

interface ExpressionLadderModuleProps {
  profile: UserProfile;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onNavigate: (tab: any) => void;
  soundEnabled: boolean;
}

interface LadderStageMeta {
  step: 1 | 2 | 3 | 4 | 5;
  key: ScenarioLadderStageKey;
  label: string;
  shortDesc: string;
  abilityTier?: 'readingRecognition' | 'listeningRecognition' | 'promptRecall' | 'contextExpression';
}

const LADDER_STAGES: LadderStageMeta[] = [
  {
    step: 1,
    key: 'demo',
    label: '听示范',
    shortDesc: '听示范、看完整句、跟读',
    abilityTier: 'listeningRecognition',
  },
  {
    step: 2,
    key: 'replace',
    label: '看替换',
    shortDesc: '看句型替换关键词',
    abilityTier: 'readingRecognition',
  },
  {
    step: 3,
    key: 'recall',
    label: '回忆',
    shortDesc: '看中文/情景提示回忆',
    abilityTier: 'promptRecall',
  },
  {
    step: 4,
    key: 'dialogue',
    label: '简短交际',
    shortDesc: '撤去完整答案完成交际',
    abilityTier: 'contextExpression',
  },
  {
    step: 5,
    key: 'summary',
    label: '总结',
    shortDesc: '多种参考表达与目标小结',
  },
];

const STAGE_STATUS_META: Record<
  ScenarioLadderStageStatus,
  { label: string; badgeClass: string; pillClass: string }
> = {
  pending: {
    label: '待开始',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
    pillClass: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300',
  },
  in_progress: {
    label: '进行中',
    badgeClass: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300',
    pillClass: 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200',
  },
  completed: {
    label: '已完成',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300',
    pillClass: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200',
  },
  skipped: {
    label: '已跳过',
    badgeClass: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300',
    pillClass: 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200',
  },
};

function createDefaultScenarioProgress(): ScenarioLadderProgress {
  return {
    currentStep: 1,
    stages: {
      demo: 'in_progress',
      replace: 'pending',
      recall: 'pending',
      dialogue: 'pending',
      summary: 'pending',
    },
    selectedPatternIndices: [],
    playedDialogueIndices: [],
    lastInputRecall: '',
    lastTaskResponse: '',
    updatedAt: Date.now(),
  };
}

function countFinishedStages(progress?: ScenarioLadderProgress): number {
  if (!progress) return 0;
  return LADDER_STAGES.filter((st) => {
    const status = progress.stages?.[st.key];
    return status === 'completed' || status === 'skipped';
  }).length;
}

export const ExpressionLadderModule: React.FC<ExpressionLadderModuleProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  soundEnabled,
}) => {
  const [selectedTab, setSelectedTab] = useState<'ladder' | 'scenarios' | 'weekly_report'>('ladder');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SPEAKING_SCENARIOS[0]?.id || 'intro');
  const [ladderTableFilter, setLadderTableFilter] = useState<'vocab' | 'phrase'>('vocab');

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const currentScenario: SpeakingScenario =
    SPEAKING_SCENARIOS.find((s) => s.id === selectedScenarioId) || SPEAKING_SCENARIOS[0];

  const scenarioProgressMap = profile.scenarioLadderProgress || {};
  const savedScenarioProgress: ScenarioLadderProgress = useMemo(() => {
    const existing = scenarioProgressMap[currentScenario.id];
    if (!existing) return createDefaultScenarioProgress();
    return {
      ...createDefaultScenarioProgress(),
      ...existing,
      stages: {
        ...createDefaultScenarioProgress().stages,
        ...(existing.stages || {}),
      },
    };
  }, [scenarioProgressMap, currentScenario.id]);

  // Local transient UI states hydrated from persisted scenario progress
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(savedScenarioProgress.currentStep);
  const [patternIndex, setPatternIndex] = useState<number>(
    savedScenarioProgress.selectedPatternIndices?.[savedScenarioProgress.selectedPatternIndices.length - 1] ?? 0
  );
  const [recallInput, setRecallInput] = useState<string>(savedScenarioProgress.lastInputRecall || '');
  const [taskInput, setTaskInput] = useState<string>(savedScenarioProgress.lastTaskResponse || '');
  const [freeTaskInput, setFreeTaskInput] = useState<string>('');
  const [stepStatus, setStepStatus] = useState<'idle' | 'correct' | 'retry' | 'skipped'>('idle');
  const [showHintModal, setShowHintModal] = useState<boolean>(false);
  const [restoredDemo, setRestoredDemo] = useState<boolean>(false);

  // Sync local inputs & step when switching scenarios
  useEffect(() => {
    const existing = profile.scenarioLadderProgress?.[currentScenario.id];
    const resolved = existing
      ? {
          ...createDefaultScenarioProgress(),
          ...existing,
          stages: {
            ...createDefaultScenarioProgress().stages,
            ...(existing.stages || {}),
          },
        }
      : createDefaultScenarioProgress();

    setStep(resolved.currentStep);
    setPatternIndex(resolved.selectedPatternIndices?.[resolved.selectedPatternIndices.length - 1] ?? 0);
    setRecallInput(resolved.lastInputRecall || '');
    setTaskInput(resolved.lastTaskResponse || '');
    setFreeTaskInput('');
    setRestoredDemo(false);

    const activeStageKey = LADDER_STAGES.find((s) => s.step === resolved.currentStep)?.key || 'demo';
    const activeStatus = resolved.stages[activeStageKey];
    setStepStatus(
      activeStatus === 'completed' ? 'correct' : activeStatus === 'skipped' ? 'skipped' : 'idle'
    );
  }, [currentScenario.id]);

  const ladderMap = profile.abilityLadder || {};

  // Compute 4-tier ladder stats across tracked vocab & phrase records
  const vocabFocusItems = useMemo(() => VOCAB_WORDS.slice(0, 60), []);
  const phraseFocusItems = useMemo(() => PHRASES_DATA.slice(0, 60), []);

  const { readingTotal, listeningTotal, recallTotal, contextTotal, trackedCount } = useMemo(() => {
    let reading = 0;
    let listening = 0;
    let recall = 0;
    let context = 0;
    let tracked = 0;

    Object.values(ladderMap).forEach((rec) => {
      if (!rec) return;
      reading += rec.readingRecognition || 0;
      listening += rec.listeningRecognition || 0;
      recall += rec.promptRecall || 0;
      context += rec.contextExpression || 0;
      if (
        rec.readingRecognition > 0 ||
        rec.listeningRecognition > 0 ||
        rec.promptRecall > 0 ||
        rec.contextExpression > 0
      ) {
        tracked += 1;
      }
    });

    return {
      readingTotal: reading,
      listeningTotal: listening,
      recallTotal: recall,
      contextTotal: context,
      trackedCount: tracked,
    };
  }, [ladderMap]);

  const updateScenarioProgress = (
    scenarioId: string,
    updater: (prevProgress: ScenarioLadderProgress, prevProfile: UserProfile) => {
      progress: ScenarioLadderProgress;
      markScenarioCompleted?: boolean;
    }
  ) => {
    onUpdateProfile((prev) => {
      const curMap = prev.scenarioLadderProgress || {};
      const base = curMap[scenarioId]
        ? {
            ...createDefaultScenarioProgress(),
            ...curMap[scenarioId],
            stages: {
              ...createDefaultScenarioProgress().stages,
              ...(curMap[scenarioId]?.stages || {}),
            },
          }
        : createDefaultScenarioProgress();

      const { progress: nextProgress, markScenarioCompleted } = updater(base, prev);
      const nextCompleted =
        markScenarioCompleted && !prev.completedScenarios.includes(scenarioId)
          ? [...prev.completedScenarios, scenarioId]
          : prev.completedScenarios;

      return {
        ...prev,
        completedScenarios: nextCompleted,
        scenarioLadderProgress: {
          ...curMap,
          [scenarioId]: {
            ...nextProgress,
            updatedAt: Date.now(),
          },
        },
      };
    });
  };

  const applyAbilityIncrements = (
    prevMap: Record<string, AbilityLadderRecord>,
    itemIds: string[],
    tier: 'readingRecognition' | 'listeningRecognition' | 'promptRecall' | 'contextExpression',
    increment: number
  ): Record<string, AbilityLadderRecord> => {
    const nextMap = { ...prevMap };
    const now = Date.now();
    itemIds.forEach((itemId) => {
      const existing: AbilityLadderRecord = nextMap[itemId] || {
        readingRecognition: 0,
        listeningRecognition: 0,
        promptRecall: 0,
        contextExpression: 0,
      };
      nextMap[itemId] = {
        ...existing,
        [tier]: Math.min(3, Math.max(0, existing[tier] + increment)),
        lastUpdated: now,
      };
    });
    return nextMap;
  };

  const findScenarioItemIds = (scenario: SpeakingScenario): string[] => {
    const ids = new Set<string>();
    scenario.coreWords.forEach((cw) => {
      const foundWord = VOCAB_WORDS.find((w) => w.word.toLowerCase() === cw.word.toLowerCase());
      if (foundWord) ids.add(foundWord.id);
    });
    scenario.corePhrases.forEach((cp) => {
      const normTarget = normalizeEnglishAnswer(cp.en.replace(/\.\.\./g, ''));
      const foundPhrase = PHRASES_DATA.find((p) => {
        const normP = normalizeEnglishAnswer(p.en);
        return normP === normTarget || (normTarget.length >= 6 && normP.includes(normTarget));
      });
      if (foundPhrase) ids.add(foundPhrase.id);
    });
    return Array.from(ids);
  };

  const goToStep = (targetStep: 1 | 2 | 3 | 4 | 5) => {
    const targetStage = LADDER_STAGES.find((s) => s.step === targetStep) || LADDER_STAGES[0];
    setStep(targetStep);
    setRestoredDemo(false);

    const existingStatus = savedScenarioProgress.stages[targetStage.key];
    setStepStatus(
      existingStatus === 'completed' ? 'correct' : existingStatus === 'skipped' ? 'skipped' : 'idle'
    );

    updateScenarioProgress(currentScenario.id, (prog) => {
      const nextStages = { ...prog.stages };
      if (nextStages[targetStage.key] === 'pending') {
        nextStages[targetStage.key] = 'in_progress';
      }
      return {
        progress: {
          ...prog,
          currentStep: targetStep,
          stages: nextStages,
        },
      };
    });
  };

  const completeCurrentStageAndAdvance = (
    stageStep: 1 | 2 | 3 | 4 | 5,
    status: 'completed' | 'skipped',
    options?: {
      recallText?: string;
      taskText?: string;
      advance?: boolean;
      awardAbility?: boolean;
    }
  ) => {
    const stageMeta = LADDER_STAGES.find((s) => s.step === stageStep) || LADDER_STAGES[0];
    const nextStepVal =
      options?.advance && stageStep < 5 ? ((stageStep + 1) as 1 | 2 | 3 | 4 | 5) : stageStep;
    const nextStageMeta = LADDER_STAGES.find((s) => s.step === nextStepVal);
    const shouldAward = options?.awardAbility ?? status === 'completed';

    onUpdateProfile((prev) => {
      const curProgressMap = prev.scenarioLadderProgress || {};
      const base = curProgressMap[currentScenario.id]
        ? {
            ...createDefaultScenarioProgress(),
            ...curProgressMap[currentScenario.id],
            stages: {
              ...createDefaultScenarioProgress().stages,
              ...(curProgressMap[currentScenario.id]?.stages || {}),
            },
          }
        : createDefaultScenarioProgress();

      const nextStages = {
        ...base.stages,
        [stageMeta.key]: status,
      };

      if (options?.advance && nextStageMeta) {
        if (nextStageMeta.key === 'summary') {
          nextStages.summary = 'completed';
        } else if (nextStages[nextStageMeta.key] === 'pending') {
          nextStages[nextStageMeta.key] = 'in_progress';
        }
      }

      const nextAbilityLadder =
        shouldAward && stageMeta.abilityTier
          ? applyAbilityIncrements(
              prev.abilityLadder || {},
              findScenarioItemIds(currentScenario),
              stageMeta.abilityTier,
              1
            )
          : prev.abilityLadder || {};

      const scenarioDone =
        nextStages.summary === 'completed' ||
        (stageStep === 5 && status === 'completed') ||
        (options?.advance && nextStepVal === 5);

      const nextCompletedScenarios =
        scenarioDone && !prev.completedScenarios.includes(currentScenario.id)
          ? [...prev.completedScenarios, currentScenario.id]
          : prev.completedScenarios;

      return {
        ...prev,
        completedScenarios: nextCompletedScenarios,
        abilityLadder: nextAbilityLadder,
        scenarioLadderProgress: {
          ...curProgressMap,
          [currentScenario.id]: {
            ...base,
            currentStep: nextStepVal,
            stages: nextStages,
            lastInputRecall:
              options?.recallText !== undefined ? options.recallText : base.lastInputRecall,
            lastTaskResponse:
              options?.taskText !== undefined ? options.taskText : base.lastTaskResponse,
            updatedAt: Date.now(),
          },
        },
      };
    });

    if (options?.advance && stageStep < 5) {
      setStep(nextStepVal);
      setRestoredDemo(false);
      const upcomingKey = nextStageMeta?.key || 'summary';
      const existingUpcoming = savedScenarioProgress.stages[upcomingKey];
      setStepStatus(
        upcomingKey === 'summary' || existingUpcoming === 'completed'
          ? 'correct'
          : existingUpcoming === 'skipped'
          ? 'skipped'
          : 'idle'
      );
    } else {
      setStepStatus(status === 'completed' ? 'correct' : 'skipped');
    }
  };

  const handlePlayDialogueLine = (idx: number, text: string) => {
    if (soundEnabled) {
      speakEnglish(getPlayableEnglishText(text), { rate: 'normal' });
    }
    updateScenarioProgress(currentScenario.id, (prog) => {
      const prevPlayed = prog.playedDialogueIndices || [];
      const nextPlayed = prevPlayed.includes(idx) ? prevPlayed : [...prevPlayed, idx];
      return {
        progress: {
          ...prog,
          stages: {
            ...prog.stages,
            demo: prog.stages.demo === 'pending' ? 'in_progress' : prog.stages.demo,
          },
          playedDialogueIndices: nextPlayed,
        },
      };
    });
  };

  const handleSelectPattern = (idx: number) => {
    setPatternIndex(idx);
    const opt = currentScenario.patternReplacer.options[idx];
    if (soundEnabled && opt) {
      const fullSentence = `${currentScenario.patternReplacer.templateBefore}${opt.en}${currentScenario.patternReplacer.templateAfter}`;
      speakEnglish(getPlayableEnglishText(fullSentence), { rate: 'normal' });
    }
    updateScenarioProgress(currentScenario.id, (prog) => {
      const prevSelected = prog.selectedPatternIndices || [];
      const nextSelected = prevSelected.includes(idx) ? prevSelected : [...prevSelected, idx];
      return {
        progress: {
          ...prog,
          stages: {
            ...prog.stages,
            replace: prog.stages.replace === 'pending' ? 'in_progress' : prog.stages.replace,
          },
          selectedPatternIndices: nextSelected,
        },
      };
    });
  };

  const checkRecallAnswer = (rawInput: string): boolean => {
    const turn = currentScenario.interactiveTurns[0];
    const turnAcceptable = (turn?.options || [])
      .filter((o) => o.isBest || o.isAcceptable)
      .map((o) => o.en);
    const corePhraseCandidates = currentScenario.corePhrases
      .map((cp) => cp.en.replace(/\.\.\./g, '').trim())
      .filter(Boolean);
    const bLines = currentScenario.dialogue
      .filter((line) => line.speaker === 'B')
      .map((line) => line.en);

    const allAccepted = [...turnAcceptable, ...corePhraseCandidates, ...bLines];
    if (allAccepted.length === 0) return false;
    return isAcceptedAnswer(rawInput, allAccepted[0], allAccepted.slice(1));
  };

  const checkFreeDialogueAnswer = (rawInput: string): boolean => {
    const turn = currentScenario.interactiveTurns[0];
    const turnAcceptable = (turn?.options || [])
      .filter((o) => o.isBest || o.isAcceptable)
      .map((o) => o.en);
    const corePhraseCandidates = currentScenario.corePhrases
      .map((cp) => cp.en.replace(/\.\.\./g, '').trim())
      .filter(Boolean);
    const allAccepted = [...turnAcceptable, ...corePhraseCandidates];
    if (allAccepted.length === 0) return false;
    return isAcceptedAnswer(rawInput, allAccepted[0], allAccepted.slice(1));
  };

  const resetCurrentScenarioRun = () => {
    setStep(1);
    setPatternIndex(0);
    setRecallInput('');
    setTaskInput('');
    setFreeTaskInput('');
    setStepStatus('idle');
    setRestoredDemo(false);
    updateScenarioProgress(currentScenario.id, () => ({
      progress: createDefaultScenarioProgress(),
    }));
  };

  // Compute Weekly Communicative Goals dynamically for all 4 weeks
  const weeklyGoals = useMemo(() => {
    const isScenarioDone = (id: string) => {
      const prog = scenarioProgressMap[id];
      return (
        profile.completedScenarios.includes(id) ||
        prog?.stages?.summary === 'completed' ||
        countFinishedStages(prog) >= 4
      );
    };

    const defs = [
      {
        week: '第 1 周',
        goalTitle: '日常破冰、自我介绍与基础寒暄',
        communicativeOutcomes: ['自信报出姓名与来源地', '自然进行早中晚问候与道别', '展开简短破冰闲聊'],
        targetScenarioIds: ['intro', 'greeting', 'smalltalk'],
      },
      {
        week: '第 2 周',
        goalTitle: '数字化生活、扫码点餐与问路出行',
        communicativeOutcomes: ['在移动支付与扫码场景顺利沟通', '完成餐厅点餐与礼貌结账', '准确询问并乘坐公共交通'],
        targetScenarioIds: ['digital_life', 'ordering', 'transport'],
      },
      {
        week: '第 3 周',
        goalTitle: '更改计划、饮食偏好与商品问题',
        communicativeOutcomes: ['礼貌调整或改期原定计划', '说明过敏、忌口与饮食偏好', '清晰反馈商品问题并申请售后'],
        targetScenarioIds: ['changing_plans', 'dietary_preferences', 'product_issue'],
      },
      {
        week: '第 4 周',
        goalTitle: '酒店入住、机场值机与紧急求助应急',
        communicativeOutcomes: ['顺利办理酒店登记与入住确认', '应对机场值机、登机口与行李询问', '在突发迷路或紧急情况清晰求助'],
        targetScenarioIds: ['hotel', 'airport', 'emergency'],
      },
    ];

    return defs.map((d) => {
      const completedIds = d.targetScenarioIds.filter(isScenarioDone);
      const completedCount = completedIds.length;
      const totalCount = d.targetScenarioIds.length;
      const completed = completedCount === totalCount;
      return {
        ...d,
        completedIds,
        completedCount,
        totalCount,
        completed,
      };
    });
  }, [profile.completedScenarios, scenarioProgressMap]);

  const bonusScenarios = useMemo(
    () =>
      SPEAKING_SCENARIOS.filter((sc) =>
        ['repair_misunderstanding', 'number_verification', 'shopping', 'directions', 'hospital', 'weather'].includes(
          sc.id
        )
      ),
    []
  );

  const currentStageMeta = LADDER_STAGES.find((s) => s.step === step) || LADDER_STAGES[0];
  const finishedStageCount = countFinishedStages(savedScenarioProgress);
  const progressPercent = Math.round((finishedStageCount / 5) * 100);
  const nextScenarioCandidate = useMemo(() => {
    const idx = SPEAKING_SCENARIOS.findIndex((s) => s.id === currentScenario.id);
    if (idx >= 0 && idx < SPEAKING_SCENARIOS.length - 1) {
      return SPEAKING_SCENARIOS[idx + 1];
    }
    return SPEAKING_SCENARIOS[0];
  }, [currentScenario.id]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 skew-x-12 pointer-events-none" />
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>口语进阶系统 · 表达能力阶梯与五步场景任务</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            从“看懂听懂”到“脱口而出”
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
            告别单一假分数！系统独立追踪您的阅读识别、听力识别、提示回忆与真实场景表达四级阶梯，并保存每个场景五阶段训练进度，配合每周交际目标达成报告稳步提升。
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedTab('ladder')}
              className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedTab === 'ladder'
                  ? 'bg-white text-blue-700 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              📊 表达能力阶梯仪表盘
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('scenarios')}
              className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedTab === 'scenarios'
                  ? 'bg-white text-blue-700 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              🎬 五步场景交际任务 ({finishedStageCount}/5)
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('weekly_report')}
              className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedTab === 'weekly_report'
                  ? 'bg-white text-blue-700 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              📅 每周交际目标报告
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Expression Ability Ladder Dashboard */}
      {selectedTab === 'ladder' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>四维表达能力阶梯（分维度记录，不用总分替代）</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  独立记录每个词条或短语在不同认知与输出阶段的掌握深度（Lv.0–Lv.3），当前已点亮 {trackedCount} 个重点表达。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTab('scenarios')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>立即开始五步场景训练</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Tiers Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-4 space-y-2">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-xs">
                  <Eye className="w-4 h-4" />
                  <span>1. 阅读识别 (Reading)</span>
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {readingTotal} <span className="text-xs font-normal text-slate-500">阶梯积分</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  看到英文文本时，快速反应并理解中文释义与句式搭配。
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                  <Ear className="w-4 h-4" />
                  <span>2. 听力识别 (Listening)</span>
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {listeningTotal} <span className="text-xs font-normal text-slate-500">阶梯积分</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  听示范音频辨识关键语义，无需依赖逐字翻译。
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-xs">
                  <Lightbulb className="w-4 h-4" />
                  <span>3. 提示下回忆 (Prompt Recall)</span>
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {recallTotal} <span className="text-xs font-normal text-slate-500">阶梯积分</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  看到中文情景提示后，主动拼写并回忆完整英文表达。
                </p>
              </div>

              <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-4 space-y-2">
                <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold text-xs">
                  <MessageSquare className="w-4 h-4" />
                  <span>4. 场景中表达 (Context Expression)</span>
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {contextTotal} <span className="text-xs font-normal text-slate-500">阶梯积分</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  撤去完整答案后，在交际对话回合中完成得体回应。
                </p>
              </div>
            </div>

            {/* Key Vocabulary & Phrase Ladder Breakdown Table */}
            <div className="space-y-3 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  核心词条与短语阶梯明细
                </h4>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setLadderTableFilter('vocab')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      ladderTableFilter === 'vocab'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    重点单词 ({vocabFocusItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLadderTableFilter('phrase')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      ladderTableFilter === 'phrase'
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    常用短语 ({phraseFocusItems.length})
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                      <th className="py-2.5 px-3">{ladderTableFilter === 'vocab' ? '单词' : '短语表达'}</th>
                      <th className="py-2.5 px-3">释义</th>
                      <th className="py-2.5 px-3 text-center">阅读识别</th>
                      <th className="py-2.5 px-3 text-center">听力识别</th>
                      <th className="py-2.5 px-3 text-center">提示回忆</th>
                      <th className="py-2.5 px-3 text-center">场景表达</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ladderTableFilter === 'vocab'
                      ? vocabFocusItems.slice(0, 12).map((w) => {
                          const rec = ladderMap[w.id] || {
                            readingRecognition: 0,
                            listeningRecognition: 0,
                            promptRecall: 0,
                            contextExpression: 0,
                          };
                          return (
                            <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                              <td className="py-3 px-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <span>{w.emoji}</span>
                                <span>{w.word}</span>
                              </td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{w.meaning}</td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.readingRecognition > 0
                                      ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.readingRecognition}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.listeningRecognition > 0
                                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.listeningRecognition}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.promptRecall > 0
                                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.promptRecall}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.contextExpression > 0
                                      ? 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.contextExpression}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      : phraseFocusItems.slice(0, 12).map((p) => {
                          const rec = ladderMap[p.id] || {
                            readingRecognition: 0,
                            listeningRecognition: 0,
                            promptRecall: 0,
                            contextExpression: 0,
                          };
                          return (
                            <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                              <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                                {p.en}
                              </td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{p.zh}</td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.readingRecognition > 0
                                      ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.readingRecognition}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.listeningRecognition > 0
                                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.listeningRecognition}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.promptRecall > 0
                                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.promptRecall}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-bold ${
                                    rec.contextExpression > 0
                                      ? 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  Lv.{rec.contextExpression}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 5-Step Scenario Tasks (五步场景任务) */}
      {selectedTab === 'scenarios' && (
        <div className="space-y-6">
          {/* Scenario Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {SPEAKING_SCENARIOS.map((sc) => {
              const scProg = scenarioProgressMap[sc.id];
              const scDoneStages = countFinishedStages(scProg);
              const isScCompleted =
                profile.completedScenarios.includes(sc.id) || scProg?.stages?.summary === 'completed';

              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selectedScenarioId === sc.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : isScCompleted
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{sc.emoji}</span>
                  <span>{sc.title}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                      selectedScenarioId === sc.id
                        ? 'bg-white/20 text-white'
                        : isScCompleted
                        ? 'bg-emerald-200/80 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isScCompleted ? '✓ 5/5' : `${scDoneStages}/5`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 5-Step Card Container */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            {/* Scenario Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{currentScenario.emoji}</span>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {currentScenario.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentScenario.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold">
                  当前阶段：{step}. {currentStageMeta.label}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-extrabold">
                  已完成 {finishedStageCount} / 5 阶段
                </span>
              </div>
            </div>

            {/* 5-Stage Visual UI State Tracker */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>五步阶梯进度追踪（自动保存至本地档案）</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(8, progressPercent)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {LADDER_STAGES.map((stage) => {
                  const stageStatus = savedScenarioProgress.stages[stage.key];
                  const isCurrent = step === stage.step;
                  const meta = STAGE_STATUS_META[stageStatus];

                  return (
                    <button
                      key={stage.key}
                      type="button"
                      onClick={() => goToStep(stage.step)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/60 ring-2 ring-blue-600/20 shadow-xs'
                          : `${meta.pillClass} hover:opacity-90`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-black inline-flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? 'bg-blue-600 text-white'
                              : stageStatus === 'completed'
                              ? 'bg-emerald-600 text-white'
                              : stageStatus === 'skipped'
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {stageStatus === 'completed' ? '✓' : stageStatus === 'skipped' ? '↷' : stage.step}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {stage.label}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {stage.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step Content */}
            <div className="space-y-6 pt-2">
              {/* STEP 1: 听示范、看完整句、跟读 */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold">
                        阶段 1 / 5 · 听示范：听示范、看完整句、跟读
                      </span>
                      <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300">
                        已播放 {savedScenarioProgress.playedDialogueIndices?.length || 0} / {currentScenario.dialogue.length} 句示范
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      请仔细聆听核心对话示范，对照中英文原句并进行影子跟读。
                    </p>
                  </div>

                  <div className="space-y-3">
                    {currentScenario.dialogue.map((line, idx) => {
                      const playable = getPlayableEnglishText(line.en);
                      const played = savedScenarioProgress.playedDialogueIndices?.includes(idx);
                      return (
                        <div
                          key={idx}
                          className={`rounded-2xl border p-4 flex items-start justify-between gap-4 transition-colors ${
                            played
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                              <span>{line.avatar}</span>
                              <span>{line.name}</span>
                              <span className="text-[10px] font-normal text-slate-400">{line.ipa}</span>
                              {played && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                  已听示范 ✓
                                </span>
                              )}
                            </div>
                            <p className="text-base font-extrabold text-slate-900 dark:text-white">
                              {line.en}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">{line.zh}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handlePlayDialogueLine(idx, playable)}
                            className="p-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shrink-0 shadow-sm"
                            aria-label="播放示范音频"
                            title="播放示范音频"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        completeCurrentStageAndAdvance(1, 'skipped', {
                          advance: true,
                          awardAbility: false,
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span>跳过本阶段</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        completeCurrentStageAndAdvance(1, 'completed', {
                          advance: true,
                          awardAbility: true,
                        })
                      }
                      className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>已完成跟读，进入第 2 阶段</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: 看句型替换关键词 */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold">
                        阶段 2 / 5 · 看替换：看句型替换关键词
                      </span>
                      <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        已演练 {savedScenarioProgress.selectedPatternIndices?.length || 0} / {currentScenario.patternReplacer.options.length} 个替换词块
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      掌握核心句式骨架，点击下方不同选项体验关键词灵活替换并试听整句。
                    </p>
                  </div>

                  <div className="rounded-3xl bg-slate-900 text-white p-6 shadow-inner space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-indigo-300 font-semibold">句型模板演练：</p>
                      <button
                        type="button"
                        onClick={() => {
                          const opt = currentScenario.patternReplacer.options[patternIndex];
                          if (soundEnabled && opt) {
                            const full = `${currentScenario.patternReplacer.templateBefore}${opt.en}${currentScenario.patternReplacer.templateAfter}`;
                            speakEnglish(getPlayableEnglishText(full), { rate: 'normal' });
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>朗读当前整句</span>
                      </button>
                    </div>
                    <div className="text-lg sm:text-xl font-black tracking-tight flex flex-wrap items-center gap-2">
                      <span className="text-slate-300">{currentScenario.patternReplacer.templateBefore}</span>
                      <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white font-mono text-base underline decoration-wavy">
                        {currentScenario.patternReplacer.options[patternIndex]?.en}
                      </span>
                      <span className="text-slate-300">{currentScenario.patternReplacer.templateAfter}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      中文含义：{currentScenario.patternReplacer.zhBefore}{' '}
                      <span className="text-amber-300 font-bold">
                        {currentScenario.patternReplacer.options[patternIndex]?.zh}
                      </span>
                    </p>
                  </div>

                  {/* Option Chips */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      选择替换选项（点击即记录演练并朗读）：
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentScenario.patternReplacer.options.map((opt, idx) => {
                        const explored = savedScenarioProgress.selectedPatternIndices?.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectPattern(idx)}
                            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                              patternIndex === idx
                                ? 'bg-indigo-600 text-white shadow-md'
                                : explored
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {explored && <Check className="w-3.5 h-3.5" />}
                            <span>
                              {opt.en} ({opt.zh})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-between items-center gap-3 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
                      >
                        返回第 1 阶段
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          completeCurrentStageAndAdvance(2, 'skipped', {
                            advance: true,
                            awardAbility: false,
                          })
                        }
                        className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>跳过本阶段</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        completeCurrentStageAndAdvance(2, 'completed', {
                          advance: true,
                          awardAbility: true,
                        })
                      }
                      className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>掌握句型，进入第 3 阶段</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: 看图片或中文提示回忆 (Recall with Prompt) */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-2">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold">
                      阶段 3 / 5 · 回忆：看中文/情景提示回忆 (Prompt Recall)
                    </span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      根据下方情景与中文意图，在输入框中主动拼写或回忆对应的英文表达（支持多种合理变体与缩写）。
                    </p>
                  </div>

                  <div className="rounded-3xl bg-amber-500/10 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-700 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{currentScenario.emoji}</span>
                      <div>
                        <p className="text-xs text-amber-800 dark:text-amber-300 font-bold">中文情景提示：</p>
                        <p className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                          对方说：“{currentScenario.interactiveTurns[0]?.npcZh}”
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          请回忆一个得体回应（参考意象：{currentScenario.corePhrases[0]?.zh}）
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={recallInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRecallInput(val);
                          if (stepStatus !== 'idle') setStepStatus('idle');
                          updateScenarioProgress(currentScenario.id, (prog) => ({
                            progress: {
                              ...prog,
                              lastInputRecall: val,
                            },
                          }));
                        }}
                        placeholder="请输入对应的英文句子或核心短语..."
                        className="w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    {restoredDemo && (
                      <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 p-4 flex items-center justify-between gap-3">
                        <div className="space-y-1 text-xs">
                          <p className="font-bold text-blue-700 dark:text-blue-300">🔊 已恢复示范句：</p>
                          <p className="text-sm font-black text-slate-900 dark:text-white">
                            {currentScenario.interactiveTurns[0]?.options.find((o) => o.isBest)?.en ||
                              currentScenario.corePhrases[0]?.en}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            {currentScenario.interactiveTurns[0]?.options.find((o) => o.isBest)?.zh ||
                              currentScenario.corePhrases[0]?.zh}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const sample =
                              currentScenario.interactiveTurns[0]?.options.find((o) => o.isBest)?.en ||
                              currentScenario.corePhrases[0]?.en ||
                              '';
                            if (soundEnabled && sample) {
                              speakEnglish(getPlayableEnglishText(sample), { rate: 'slow' });
                            }
                          }}
                          className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shrink-0"
                          aria-label="慢速播放示范"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {stepStatus === 'correct' && (
                      <div className="rounded-xl bg-emerald-100 dark:bg-emerald-950 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>文本匹配通过！已记录提示下回忆阶梯积分，可进入第 4 阶段。</span>
                      </div>
                    )}

                    {stepStatus === 'retry' && (
                      <div className="rounded-xl bg-rose-100 dark:bg-rose-950/70 p-3 text-xs font-semibold text-rose-800 dark:text-rose-200 space-y-1">
                        <p className="font-bold">暂未完全匹配参考表达，您可以继续修改重试：</p>
                        <p>可点击下方「请求提示」查看关键短语，或点击「恢复示范」对照后再试，也可以先跳过进入下一阶段。</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowHintModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                        <span>请求提示</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRestoredDemo(true)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 text-blue-500" />
                        <span>恢复示范</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRecallInput('');
                          setStepStatus('idle');
                          updateScenarioProgress(currentScenario.id, (prog) => ({
                            progress: { ...prog, lastInputRecall: '' },
                          }));
                        }}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>重试</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          completeCurrentStageAndAdvance(3, 'skipped', {
                            recallText: recallInput,
                            advance: true,
                            awardAbility: false,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>跳过本阶段</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const ok = checkRecallAnswer(recallInput);
                          if (ok) {
                            completeCurrentStageAndAdvance(3, 'completed', {
                              recallText: recallInput,
                              advance: false,
                              awardAbility: true,
                            });
                          } else {
                            setStepStatus('retry');
                          }
                        }}
                        className="px-4 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <span>检查回忆</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const ok = checkRecallAnswer(recallInput);
                          if (ok || savedScenarioProgress.stages.recall === 'completed') {
                            completeCurrentStageAndAdvance(3, 'completed', {
                              recallText: recallInput,
                              advance: true,
                              awardAbility: ok && savedScenarioProgress.stages.recall !== 'completed',
                            });
                          } else {
                            setStepStatus('retry');
                          }
                        }}
                        className="px-5 py-3 rounded-2xl bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <span>进入第 4 阶段</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: 撤去完整答案，完成简短交际任务 */}
              {step === 4 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-4 space-y-2">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-bold">
                      阶段 4 / 5 · 简短交际：撤去完整答案，完成交际任务 (Context Expression)
                    </span>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      面对真实 NPC 互动提问，在选项中选择最得体回应，或直接自主输入您的合理英文答复。
                    </p>
                  </div>

                  <div className="rounded-3xl bg-slate-900 text-white p-6 space-y-5 shadow-lg">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">🤖</span>
                        <div>
                          <p className="text-xs text-violet-400 font-bold">NPC 对方台词：</p>
                          <p className="text-base font-extrabold text-white mt-0.5">
                            {currentScenario.interactiveTurns[0]?.npcLine}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {currentScenario.interactiveTurns[0]?.npcZh}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const line = currentScenario.interactiveTurns[0]?.npcLine || '';
                          if (soundEnabled && line) {
                            speakEnglish(getPlayableEnglishText(line), { rate: 'normal' });
                          }
                        }}
                        className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white cursor-pointer shrink-0"
                        aria-label="播放对方台词"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-bold text-slate-300">方式一 · 选择您的回应：</p>
                      <div className="space-y-2">
                        {currentScenario.interactiveTurns[0]?.options.map((opt, idx) => {
                          const isAcceptedOption = opt.isBest || Boolean(opt.isAcceptable);
                          const isSelected = taskInput === opt.en;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setTaskInput(opt.en);
                                if (isAcceptedOption) {
                                  completeCurrentStageAndAdvance(4, 'completed', {
                                    taskText: opt.en,
                                    advance: false,
                                    awardAbility: true,
                                  });
                                } else {
                                  setStepStatus('retry');
                                  updateScenarioProgress(currentScenario.id, (prog) => ({
                                    progress: { ...prog, lastTaskResponse: opt.en },
                                  }));
                                }
                              }}
                              className={`w-full text-left p-4 rounded-2xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-between gap-3 ${
                                isSelected
                                  ? opt.isBest
                                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                                    : isAcceptedOption
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                                    : 'bg-amber-600 border-amber-500 text-white shadow-md'
                                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-750'
                              }`}
                            >
                              <div className="space-y-1">
                                <p className="text-sm font-black">{opt.en}</p>
                                <p className="text-[11px] opacity-90">{opt.zh}</p>
                              </div>
                              {isSelected && (
                                <span className="shrink-0 text-xs bg-white/20 px-2.5 py-1 rounded-lg">
                                  {opt.isBest
                                    ? '✓ 推荐最佳'
                                    : isAcceptedOption
                                    ? '✓ 合理可接受'
                                    : '⚠ 建议再调整'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Free expression text input */}
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                      <p className="text-xs font-bold text-slate-300">
                        方式二 · 自主输入英文回应（允许多种合理答案）：
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={freeTaskInput}
                          onChange={(e) => setFreeTaskInput(e.target.value)}
                          placeholder="输入您自己的英文回应..."
                          className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!freeTaskInput.trim()) return;
                            setTaskInput(freeTaskInput.trim());
                            const ok = checkFreeDialogueAnswer(freeTaskInput);
                            if (ok) {
                              completeCurrentStageAndAdvance(4, 'completed', {
                                taskText: freeTaskInput.trim(),
                                advance: false,
                                awardAbility: true,
                              });
                            } else {
                              setStepStatus('retry');
                              updateScenarioProgress(currentScenario.id, (prog) => ({
                                progress: { ...prog, lastTaskResponse: freeTaskInput.trim() },
                              }));
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer shrink-0"
                        >
                          提交自由表达
                        </button>
                      </div>
                    </div>

                    {taskInput && (
                      <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-4 text-xs text-slate-300 space-y-2">
                        <p className="font-bold text-amber-300">💡 表达反馈与判题说明：</p>
                        <p>
                          {currentScenario.interactiveTurns[0]?.options.find((o) => o.en === taskInput)
                            ?.feedbackZh ||
                            (stepStatus === 'correct'
                              ? '您的自由表达已匹配可接受的交际回应！语义清晰有效。'
                              : '当前文本未直接命中预设的常见表达，您可参考上方推荐回应调整后重试，或点击跳过。')}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-slate-700/80 text-slate-200 font-semibold">
                            文本交际匹配：{stepStatus === 'correct' ? '已达标' : '待调整'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-700/80 text-amber-200 font-semibold">
                            口语发音评估：尚未评估（仅做文本匹配，绝不伪造发音分）
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTaskInput('');
                          setFreeTaskInput('');
                          setStepStatus('idle');
                          updateScenarioProgress(currentScenario.id, (prog) => ({
                            progress: { ...prog, lastTaskResponse: '' },
                          }));
                        }}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>重试</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          completeCurrentStageAndAdvance(4, 'skipped', {
                            taskText: taskInput,
                            advance: true,
                            awardAbility: false,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>跳过本阶段</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const alreadyDone = savedScenarioProgress.stages.dialogue === 'completed';
                        const hasValidChoice = Boolean(
                          currentScenario.interactiveTurns[0]?.options.find(
                            (o) => o.en === taskInput && (o.isBest || o.isAcceptable)
                          ) || (taskInput && checkFreeDialogueAnswer(taskInput))
                        );
                        completeCurrentStageAndAdvance(
                          4,
                          hasValidChoice || alreadyDone ? 'completed' : 'skipped',
                          {
                            taskText: taskInput,
                            advance: true,
                            awardAbility: hasValidChoice && !alreadyDone,
                          }
                        );
                      }}
                      className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>完成交际任务，查看第 5 阶段总结</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: 展示多种参考表达、任务完成情况与下一步练习 */}
              {step === 5 && (
                <div className="space-y-6 py-2">
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-lg">
                      <Award className="w-8 h-8" />
                    </div>
                    <div className="space-y-1.5 max-w-lg mx-auto">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                        阶段 5 / 5 · 总结：多种参考表达与任务完成小结
                      </span>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        「{currentScenario.title}」五步训练复盘
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        以下为本场景 5 个阶段的实际记录状态，以及可互换使用的多种地道参考表达。
                      </p>
                    </div>
                  </div>

                  {/* 5-Stage Completion Breakdown */}
                  <div className="max-w-2xl mx-auto rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      <span>五阶段完成明细</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {finishedStageCount} / 5 已记录
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                      {LADDER_STAGES.map((st) => {
                        const status = savedScenarioProgress.stages[st.key];
                        const meta = STAGE_STATUS_META[status];
                        return (
                          <div
                            key={st.key}
                            className={`rounded-2xl border p-3 text-center space-y-1 ${meta.pillClass}`}
                          >
                            <p className="text-[11px] font-black">{st.step}. {st.label}</p>
                            <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${meta.badgeClass}`}>
                              {meta.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {savedScenarioProgress.stages.summary !== 'completed' && (
                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            completeCurrentStageAndAdvance(5, 'completed', {
                              advance: false,
                              awardAbility: false,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>确认完成本场景总结并记入目标</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Multiple Reference Expressions */}
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-6 text-left space-y-3 max-w-2xl mx-auto">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      多种地道参考表达小结：
                    </h4>
                    <div className="space-y-2">
                      {currentScenario.corePhrases.map((cp, idx) => (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-3 text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800"
                        >
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white">{cp.en}</p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">{cp.zh}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              soundEnabled && speakEnglish(getPlayableEnglishText(cp.en), { rate: 'normal' })
                            }
                            className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 cursor-pointer shrink-0"
                            aria-label="播放参考发音"
                            title="播放参考发音"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetCurrentScenarioRun}
                      className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>重置并再次训练本场景</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedScenarioId(nextScenarioCandidate.id)}
                      className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <span>下一场景：{nextScenarioCandidate.title}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTab('weekly_report')}
                      className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>查看每周交际目标报告</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Weekly Communicative Goals Report (每周交际目标报告) */}
      {selectedTab === 'weekly_report' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <span>每周交际目标与实际达成报告</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  聚焦真实生活场景中“已能完成哪些交际目标”，而不是只看单一总正确率。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('speaking')}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                前往情景对话大厅
              </button>
            </div>

            <div className="space-y-4">
              {weeklyGoals.map((wg, idx) => (
                <div
                  key={idx}
                  className={`rounded-3xl border p-5 sm:p-6 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    wg.completed
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                          wg.completed
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {wg.week}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        {wg.goalTitle}
                      </h4>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        ({wg.completedCount}/{wg.totalCount} 场景已达成)
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {wg.targetScenarioIds.map((scId, scIdx) => {
                        const sc = SPEAKING_SCENARIOS.find((item) => item.id === scId);
                        const done = wg.completedIds.includes(scId);
                        const outcome = wg.communicativeOutcomes[scIdx];
                        return (
                          <button
                            key={scId}
                            type="button"
                            onClick={() => {
                              setSelectedScenarioId(scId);
                              setSelectedTab('scenarios');
                            }}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer border ${
                              done
                                ? 'bg-emerald-100/80 dark:bg-emerald-900/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            <span>
                              {sc?.title || scId} · {outcome}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const nextUnfinished =
                        wg.targetScenarioIds.find((id) => !wg.completedIds.includes(id)) ||
                        wg.targetScenarioIds[0] ||
                        'intro';
                      setSelectedTab('scenarios');
                      setSelectedScenarioId(nextUnfinished);
                    }}
                    className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      wg.completed
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                    }`}
                  >
                    <span>{wg.completed ? '复习该周目标' : '继续完成本周目标'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Additional Scenarios Communicative Goals */}
            <div className="pt-2 space-y-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                拓展交流场景目标（交流修复 / 数字核对 / 高频日常）
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {bonusScenarios.map((sc) => {
                  const prog = scenarioProgressMap[sc.id];
                  const done =
                    profile.completedScenarios.includes(sc.id) || prog?.stages?.summary === 'completed';
                  const stageCount = countFinishedStages(prog);
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        setSelectedScenarioId(sc.id);
                        setSelectedTab('scenarios');
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        done
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{sc.emoji}</span>
                          <span className="truncate">{sc.title}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {sc.description}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {done ? '已达成' : `${stageCount}/5`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hint Modal */}
      {showHintModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowHintModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <span>学习提示 (Hint)</span>
              </h4>
              <button
                type="button"
                onClick={() => setShowHintModal(false)}
                className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                💡 核心表达参考：
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  "{currentScenario.corePhrases[0]?.en}"
                </span>{' '}
                ({currentScenario.corePhrases[0]?.zh})
              </p>
              <p>
                🧩 可参考句型骨架：
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {currentScenario.patternReplacer.templateBefore}
                  {currentScenario.patternReplacer.options[0]?.en}
                  {currentScenario.patternReplacer.templateAfter}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHintModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
