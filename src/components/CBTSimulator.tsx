import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpenCheck,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  CBTMode,
  CBTResult,
  ChallengeAttempt,
  LessonContent,
  QuestionItem,
  QuizChallenge,
  SubjectId,
  SyllabusTopic,
} from '../types';
import { getTopicsForSubject, SUBJECTS } from '../data/syllabus';
import { getSeededQuestionsForSubject } from '../data/seedLessons';
import { MathText } from './MathText';
import { BasicCalculator } from './BasicCalculator';
import { CBTResultsView } from './CBTResultsView';
import { postJson, postSse } from '../utils/api';

const ALL_SUBJECT_IDS = Object.keys(SUBJECTS) as SubjectId[];

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

type QuestionSourceMode = 'fresh' | 'mixed' | 'cached';
type QuestionDifficulty = 'mixed' | 'easy' | 'medium' | 'hard';

interface CBTSimulatorProps {
  userSubjects: SubjectId[];
  cachedLessons: Record<string, LessonContent>;
  generatedBank?: Partial<Record<SubjectId, QuestionItem[]>>;
  errorBankQuestions: QuestionItem[];
  bookmarkedQuestions?: QuestionItem[];
  bookmarkedIds?: Set<string>;
  initialMode?: CBTMode;
  initialTopic?: SyllabusTopic | null;
  activeChallenge?: QuizChallenge | null;
  challengeAttempts?: ChallengeAttempt[];
  onConsumeLaunchConfig?: () => void;
  onCacheLesson: (lesson: LessonContent) => void;
  onAddGeneratedQuestions?: (subjectId: SubjectId, questions: QuestionItem[]) => void;
  onToggleBookmark?: (question: QuestionItem) => void;
  onFinishTest: (result: CBTResult) => void;
  onFinishChallengeAttempt?: (challenge: QuizChallenge, correctCount: number, durationSeconds: number) => void;
  onExitChallenge?: () => void;
  onCreateChallenge?: (params: {
    title: string;
    subjectId: SubjectId | 'mixed';
    mode: 'topic_sprint' | 'subject_drill' | 'full_utme';
    timeLimitSeconds: number;
    questions: QuestionItem[];
  }) => Promise<QuizChallenge | null>;
  onCopyChallengeLink?: (challenge: QuizChallenge) => void;
  onPrintReport?: (result: CBTResult) => void;
  onOpenTopicByTitle: (subjectId: SubjectId, topicTitle: string) => void;
  onOpenTutor: (context: string, prompt?: string, subjectName?: string) => void;
  onFlagQuestion: (questionId: string, subjectId: SubjectId) => void;
}

interface ActiveSession {
  mode: CBTMode;
  questions: QuestionItem[];
  subjectOrder: SubjectId[];
  totalSeconds: number;
  untimed: boolean;
  challenge?: QuizChallenge | null;
}

const CBT_INPROGRESS_KEY = 'iteach_cbt_inprogress_v1';

interface SavedCBTSession {
  session: ActiveSession;
  currentIdx: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  studyRevealed: Record<string, boolean>;
  secondsLeft: number;
  questionTimeMs: Record<string, number>;
  savedAt: number;
}

function loadSavedCBTSession(): SavedCBTSession | null {
  try {
    const raw = localStorage.getItem(CBT_INPROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedCBTSession;
    if (
      !parsed?.session?.questions ||
      !Array.isArray(parsed.session.questions) ||
      parsed.session.questions.length === 0 ||
      typeof parsed.savedAt !== 'number' ||
      Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000
    ) {
      localStorage.removeItem(CBT_INPROGRESS_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function clearSavedCBTSession(): void {
  try {
    localStorage.removeItem(CBT_INPROGRESS_KEY);
  } catch {
    // Ignore storage failures
  }
}

export const CBTSimulator: React.FC<CBTSimulatorProps> = ({
  userSubjects,
  cachedLessons,
  generatedBank = {},
  errorBankQuestions,
  bookmarkedQuestions = [],
  bookmarkedIds,
  initialMode,
  initialTopic,
  activeChallenge = null,
  challengeAttempts = [],
  onConsumeLaunchConfig,
  onCacheLesson,
  onAddGeneratedQuestions,
  onToggleBookmark,
  onFinishTest,
  onFinishChallengeAttempt,
  onExitChallenge,
  onCreateChallenge,
  onCopyChallengeLink,
  onPrintReport,
  onOpenTopicByTitle,
  onOpenTutor,
  onFlagQuestion,
}) => {
  const [selectedMode, setSelectedMode] = useState<CBTMode>(initialMode || 'study');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(initialTopic?.subject_id || userSubjects[0] || 'physics');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialTopic?.topic_id || '');
  const [questionSource, setQuestionSource] = useState<QuestionSourceMode>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('mixed');
  const [customFocus, setCustomFocus] = useState<string>('');
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [lastCompletedQuestions, setLastCompletedQuestions] = useState<QuestionItem[]>([]);
  const [lastCompletedMeta, setLastCompletedMeta] = useState<{
    subjectId: SubjectId | 'mixed';
    mode: 'topic_sprint' | 'subject_drill' | 'full_utme';
    totalSeconds: number;
  } | null>(null);
  const [savedSession, setSavedSession] = useState<SavedCBTSession | null>(() => loadSavedCBTSession());
  const [result, setResult] = useState<CBTResult | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [studyRevealed, setStudyRevealed] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showCalc, setShowCalc] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [loadingBatch, setLoadingBatch] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string>('Preparing CBT Questions…');
  const [batchError, setBatchError] = useState<string | null>(null);
  const [bankNotice, setBankNotice] = useState<string | null>(null);
  const [flaggedIssueIds, setFlaggedIssueIds] = useState<Record<string, boolean>>({});
  const questionTimeMsRef = useRef<Record<string, number>>({});
  const activeQuestionEnteredRef = useRef<{ id: string; enteredAt: number } | null>(null);
  const submittingRef = useRef(false);
  const genAbortRef = useRef<AbortController | null>(null);

  const subjectTopics = useMemo(() => getTopicsForSubject(selectedSubject), [selectedSubject]);
  const otherSubjects = useMemo(
    () => ALL_SUBJECT_IDS.filter((id) => !userSubjects.includes(id)),
    [userSubjects],
  );

  useEffect(() => {
    if (!subjectTopics.some((t) => t.topic_id === selectedTopicId)) {
      setSelectedTopicId(subjectTopics[0]?.topic_id || '');
    }
  }, [subjectTopics, selectedTopicId]);

  const gatherQuestionsForSubject = useCallback(
    (subId: SubjectId, extraLessons: Record<string, LessonContent> = cachedLessons): QuestionItem[] => {
      const fromGenerated = generatedBank[subId] || [];
      const fromLessons = Object.values(extraLessons)
        .filter((l) => l.subject_id === subId)
        .flatMap((l) => l.questions || []);
      const fromSeed = getSeededQuestionsForSubject(subId);
      const seen = new Set<string>();
      const merged: QuestionItem[] = [];
      for (const q of [...fromGenerated, ...fromLessons, ...fromSeed]) {
        if (q && q.id && !seen.has(q.id)) {
          seen.add(q.id);
          merged.push(q);
        }
      }
      return merged;
    },
    [cachedLessons, generatedBank],
  );

  const fetchFreshCbtQuestions = async (params: {
    subjectId: SubjectId;
    count: number;
    difficulty: QuestionDifficulty;
    focus?: string;
    topics?: SyllabusTopic[];
    signal?: AbortSignal;
  }): Promise<QuestionItem[]> => {
    const existingPool = gatherQuestionsForSubject(params.subjectId);
    const avoidStems = existingPool.slice(0, 18).map((q) => q.question_latex.slice(0, 100));
    const topicsPayload = (params.topics || getTopicsForSubject(params.subjectId)).map((t) => ({
      topic_id: t.topic_id,
      title: t.title,
      subtopics: t.subtopics.slice(0, 4),
    }));

    const payload = {
      subject_id: params.subjectId,
      subject_name: SUBJECTS[params.subjectId].name,
      count: params.count,
      difficulty: params.difficulty,
      focus: params.focus?.trim() || undefined,
      topics: topicsPayload,
      avoid_stems: avoidStems,
    };

    let generated: QuestionItem[] = [];
    const streamedBatches: QuestionItem[] = [];
    let streamError: unknown = null;

    try {
      await postSse<{ questions: QuestionItem[] }>(
        '/api/cbt/generate-stream',
        payload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'progress' && typeof data.generated === 'number') {
              setLoadingStatus(
                `Generating fresh ${SUBJECTS[params.subjectId].shortName} questions (${data.generated}/${data.total || params.count})…`,
              );
            }
            if (eventName === 'batch' && Array.isArray(data.questions)) {
              streamedBatches.push(...(data.questions as QuestionItem[]));
            }
            if (eventName === 'complete' && Array.isArray(data.questions)) {
              generated = data.questions as QuestionItem[];
            }
          },
          onJsonFallback: (data) => {
            if (Array.isArray(data.questions)) {
              generated = data.questions;
            }
          },
        },
        { inactivityTimeoutMs: 55_000, signal: params.signal },
      );
    } catch (err) {
      streamError = err;
    }

    if (generated.length === 0 && streamedBatches.length > 0) {
      generated = streamedBatches;
    }

    if (generated.length === 0) {
      if (streamError) {
        if (params.signal?.aborted || (streamError instanceof DOMException && streamError.name === 'AbortError')) {
          throw new Error('Question generation cancelled.');
        }
        throw streamError;
      }
      const data = await postJson<{ questions: QuestionItem[] }>('/api/cbt/generate', payload, {
        timeoutMs: 62_000,
      });
      generated = Array.isArray(data.questions) ? data.questions : [];
    }

    if (generated.length === 0) {
      throw new Error(`Could not generate fresh ${SUBJECTS[params.subjectId].name} questions right now.`);
    }

    onAddGeneratedQuestions?.(params.subjectId, generated);
    return generated;
  };

  const fetchTopicQuestionsIfNeeded = async (topic: SyllabusTopic, signal?: AbortSignal): Promise<QuestionItem[]> => {
    const existing = cachedLessons[topic.topic_id];
    if (
      existing &&
      Array.isArray(existing.questions) &&
      existing.questions.length > 0 &&
      (!existing.generated_by_ai || existing.schema_version === 3)
    ) {
      return existing.questions;
    }

    const payload = {
      subject_id: topic.subject_id,
      subject_name: SUBJECTS[topic.subject_id].name,
      topic_id: topic.topic_id,
      topic_title: topic.title,
      subtopics: topic.subtopics,
      objectives: topic.objectives,
      summary_notes: topic.summary_notes,
      recommended_simulation: topic.recommended_simulation,
    };

    let resolvedLesson: LessonContent | null = null;
    let streamErr: unknown = null;
    try {
      await postSse<{ lesson: LessonContent }>(
        '/api/lessons/generate-stream',
        payload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'complete' && data.lesson) {
              resolvedLesson = data.lesson as LessonContent;
            }
          },
          onJsonFallback: (data) => {
            if (data.lesson) {
              resolvedLesson = data.lesson;
            }
          },
        },
        { inactivityTimeoutMs: 55_000, signal },
      );
    } catch (err) {
      streamErr = err;
    }

    if (!resolvedLesson) {
      if (streamErr) {
        throw streamErr;
      }
      const data = await postJson<{ lesson: LessonContent }>('/api/lessons/generate', payload, {
        timeoutMs: 62_000,
      });
      resolvedLesson = data.lesson ?? null;
    }

    if (!resolvedLesson) {
      throw new Error('Could not generate topic questions.');
    }
    onCacheLesson(resolvedLesson);
    return resolvedLesson.questions || [];
  };

  const handleCancelGeneration = () => {
    genAbortRef.current?.abort();
    genAbortRef.current = null;
    setLoadingBatch(false);
    setBatchError('Generation cancelled. You can retry or launch with your saved question bank.');
  };

  const handleGenerateIntoBankOnly = async () => {
    if (loadingBatch) return;
    const controller = new AbortController();
    genAbortRef.current = controller;
    setBatchError(null);
    setBankNotice(null);
    setLoadingBatch(true);
    setLoadingStatus(`Generating ${questionCount} fresh ${SUBJECTS[selectedSubject].name} questions…`);
    try {
      const topic = selectedMode === 'topic_sprint' ? subjectTopics.find((t) => t.topic_id === selectedTopicId) : undefined;
      const fresh = await fetchFreshCbtQuestions({
        subjectId: selectedSubject,
        count: questionCount,
        difficulty,
        focus: customFocus || topic?.title,
        topics: topic ? [topic] : subjectTopics,
        signal: controller.signal,
      });
      setBankNotice(`Added ${fresh.length} brand-new ${SUBJECTS[selectedSubject].name} questions to your CBT bank.`);
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Unable to generate fresh questions.');
    } finally {
      if (genAbortRef.current === controller) genAbortRef.current = null;
      setLoadingBatch(false);
    }
  };

  const startSession = async (
    overrideMode?: CBTMode,
    overrideQuestions?: QuestionItem[],
    sourceOverride?: QuestionSourceMode | boolean,
  ) => {
    if (loadingBatch) return;
    const mode = overrideMode || selectedMode;
    const effectiveSource: QuestionSourceMode =
      sourceOverride === true
        ? 'fresh'
        : sourceOverride === 'fresh' || sourceOverride === 'mixed' || sourceOverride === 'cached'
          ? sourceOverride
          : questionSource;
    submittingRef.current = false;
    setBatchError(null);
    setBankNotice(null);
    setResult(null);
    questionTimeMsRef.current = {};
    activeQuestionEnteredRef.current = null;

    if (mode === 'error_bank') {
      const bankPool = overrideQuestions && overrideQuestions.length > 0 ? overrideQuestions : errorBankQuestions;
      if (bankPool.length === 0) {
        setBatchError('Your Error Bank is currently empty! Missed questions from any CBT session appear here automatically.');
        return;
      }
      clearSavedCBTSession();
      setSavedSession(null);
      setSession({
        mode: 'error_bank',
        questions: bankPool,
        subjectOrder: Array.from(new Set(bankPool.map((q) => q.subject_id))),
        totalSeconds: Math.max(300, bankPool.length * 60),
        untimed: false,
      });
      setAnswers({});
      setFlagged({});
      setStudyRevealed({});
      setCurrentIdx(0);
      setSecondsLeft(Math.max(300, bankPool.length * 60));
      return;
    }

    if (mode === 'bookmarks') {
      const bmPool = overrideQuestions && overrideQuestions.length > 0 ? overrideQuestions : bookmarkedQuestions;
      if (bmPool.length === 0) {
        setBatchError('You have not bookmarked any questions yet. Tap the Bookmark icon during any quiz or CBT test.');
        return;
      }
      clearSavedCBTSession();
      setSavedSession(null);
      setSession({
        mode: 'bookmarks',
        questions: bmPool,
        subjectOrder: Array.from(new Set(bmPool.map((q) => q.subject_id))),
        totalSeconds: Math.max(300, bmPool.length * 60),
        untimed: true,
      });
      setAnswers({});
      setFlagged({});
      setStudyRevealed({});
      setCurrentIdx(0);
      setSecondsLeft(Math.max(300, bmPool.length * 60));
      return;
    }

    const controller = new AbortController();
    genAbortRef.current = controller;

    if (mode === 'topic_sprint') {
      const topic = subjectTopics.find((t) => t.topic_id === selectedTopicId) || subjectTopics[0];
      if (!topic) return;
      setLoadingBatch(true);
      try {
        let sprintQuestions: QuestionItem[] = [];
        const sprintCount = Math.min(20, Math.max(10, questionCount));
        if (effectiveSource === 'fresh') {
          setLoadingStatus(`Generating ${sprintCount} fresh questions on ${topic.title}…`);
          sprintQuestions = await fetchFreshCbtQuestions({
            subjectId: topic.subject_id,
            count: sprintCount,
            difficulty,
            focus: customFocus || topic.title,
            topics: [topic],
            signal: controller.signal,
          });
        } else if (effectiveSource === 'mixed') {
          const cachedPool = shuffleList(
            gatherQuestionsForSubject(topic.subject_id).filter((q) => q.topic_id === topic.topic_id),
          );
          const halfFresh = Math.min(10, Math.max(5, Math.ceil(sprintCount / 2)));
          setLoadingStatus(`Generating fresh + mixed questions on ${topic.title}…`);
          const fresh = await fetchFreshCbtQuestions({
            subjectId: topic.subject_id,
            count: halfFresh,
            difficulty,
            focus: customFocus || topic.title,
            topics: [topic],
            signal: controller.signal,
          }).catch(() => [] as QuestionItem[]);
          if (controller.signal.aborted) throw new Error('Question generation cancelled.');
          const combined = [...fresh, ...cachedPool];
          if (combined.length > 0) {
            sprintQuestions = combined.slice(0, sprintCount);
          } else {
            sprintQuestions = (await fetchTopicQuestionsIfNeeded(topic, controller.signal)).slice(0, sprintCount);
          }
        } else {
          setLoadingStatus(`Loading ${topic.title} questions…`);
          const qList = await fetchTopicQuestionsIfNeeded(topic, controller.signal);
          sprintQuestions = shuffleList(qList).slice(0, sprintCount);
        }

        if (sprintQuestions.length === 0) {
          throw new Error('Could not load questions for this Topic Sprint.');
        }

        setSession({
          mode: 'topic_sprint',
          questions: sprintQuestions,
          subjectOrder: [topic.subject_id],
          totalSeconds: Math.max(10 * 60, sprintQuestions.length * 45),
          untimed: false,
        });
        setAnswers({});
        setFlagged({});
        setStudyRevealed({});
        setCurrentIdx(0);
        setSecondsLeft(Math.max(10 * 60, sprintQuestions.length * 45));
      } catch (err) {
        setBatchError(err instanceof Error ? err.message : 'Could not prepare Topic Sprint.');
      } finally {
        if (genAbortRef.current === controller) genAbortRef.current = null;
        setLoadingBatch(false);
      }
      return;
    }

    if (mode === 'subject_drill' || mode === 'study') {
      setLoadingBatch(true);
      try {
        const subMeta = SUBJECTS[selectedSubject];
        const maxAllowed = selectedSubject === 'english' ? 60 : 40;
        const targetCount = Math.min(maxAllowed, Math.max(10, questionCount));
        let drillQuestions: QuestionItem[] = [];

        if (effectiveSource === 'fresh') {
          setLoadingStatus(`Generating ${targetCount} fresh ${subMeta.name} questions…`);
          drillQuestions = await fetchFreshCbtQuestions({
            subjectId: selectedSubject,
            count: targetCount,
            difficulty,
            focus: customFocus || undefined,
            topics: subjectTopics,
            signal: controller.signal,
          });
        } else if (effectiveSource === 'mixed') {
          const cachedPool = shuffleList(gatherQuestionsForSubject(selectedSubject));
          const freshCount = Math.min(10, Math.max(6, Math.ceil(targetCount / 2)));
          setLoadingStatus(`Generating fresh ${subMeta.shortName} questions & mixing with bank…`);
          const fresh = await fetchFreshCbtQuestions({
            subjectId: selectedSubject,
            count: freshCount,
            difficulty,
            focus: customFocus || undefined,
            topics: subjectTopics,
            signal: controller.signal,
          }).catch(() => [] as QuestionItem[]);
          if (controller.signal.aborted) throw new Error('Question generation cancelled.');
          const seenIds = new Set(fresh.map((q) => q.id));
          drillQuestions = [...fresh, ...cachedPool.filter((q) => !seenIds.has(q.id))].slice(0, targetCount);
          if (drillQuestions.length === 0 && subjectTopics[0]) {
            drillQuestions = await fetchTopicQuestionsIfNeeded(subjectTopics[0], controller.signal);
          }
        } else {
          setLoadingStatus(`Loading saved ${subMeta.name} questions…`);
          let qList = shuffleList(gatherQuestionsForSubject(selectedSubject));
          if (qList.length === 0 && subjectTopics[0]) {
            qList = await fetchTopicQuestionsIfNeeded(subjectTopics[0], controller.signal);
          }
          drillQuestions = qList.slice(0, maxAllowed);
        }

        if (drillQuestions.length === 0) {
          throw new Error('No questions available for this subject yet.');
        }
        const totalSecs = Math.max(10 * 60, drillQuestions.length * 45);
        setSession({
          mode,
          questions: drillQuestions,
          subjectOrder: [selectedSubject],
          totalSeconds: totalSecs,
          untimed: mode === 'study',
        });
        setAnswers({});
        setFlagged({});
        setStudyRevealed({});
        setCurrentIdx(0);
        setSecondsLeft(totalSecs);
      } catch (err) {
        setBatchError(err instanceof Error ? err.message : 'Unable to launch drill.');
      } finally {
        if (genAbortRef.current === controller) genAbortRef.current = null;
        setLoadingBatch(false);
      }
      return;
    }

    // Full 4-subject UTME Simulation (runs 2 subjects concurrently for 2x speed)
    setLoadingBatch(true);
    try {
      const pools: QuestionItem[][] = userSubjects.map(() => []);
      let completedSubs = 0;

      const buildSubjectPool = async (idx: number) => {
        if (controller.signal.aborted) return;
        const subId = userSubjects[idx];
        const subTopics = getTopicsForSubject(subId);
        const subName = SUBJECTS[subId].shortName;
        const cachedPool = shuffleList(gatherQuestionsForSubject(subId));

        setLoadingStatus(
          effectiveSource === 'cached'
            ? `Loading ${subName} bank (${completedSubs + 1}/${userSubjects.length})…`
            : `Preparing fresh ${subName} questions (${completedSubs}/${userSubjects.length} ready)…`,
        );

        if (effectiveSource === 'fresh') {
          const freshCount = subId === 'english' ? 15 : 12;
          const fresh = await fetchFreshCbtQuestions({
            subjectId: subId,
            count: freshCount,
            difficulty,
            focus: customFocus || undefined,
            topics: subTopics,
            signal: controller.signal,
          });
          pools[idx] = fresh;
        } else if (effectiveSource === 'mixed') {
          const freshCount = subId === 'english' ? 10 : 8;
          const fresh = await fetchFreshCbtQuestions({
            subjectId: subId,
            count: freshCount,
            difficulty,
            topics: subTopics,
            signal: controller.signal,
          }).catch(() => [] as QuestionItem[]);
          if (controller.signal.aborted) return;
          const targetTotal = subId === 'english' ? 60 : 40;
          const seenIds = new Set(fresh.map((q) => q.id));
          let combined = [...fresh, ...cachedPool.filter((q) => !seenIds.has(q.id))];
          if (combined.length === 0 && subTopics[0]) {
            combined = await fetchTopicQuestionsIfNeeded(subTopics[0], controller.signal);
          }
          pools[idx] = combined.slice(0, targetTotal);
        } else {
          let pool = cachedPool;
          if (pool.length === 0 && subTopics[0]) {
            pool = await fetchTopicQuestionsIfNeeded(subTopics[0], controller.signal);
          }
          const targetCount = subId === 'english' ? 60 : 40;
          pools[idx] = pool.slice(0, targetCount);
        }
        completedSubs += 1;
        setLoadingStatus(`Prepared ${subName} (${completedSubs}/${userSubjects.length} subjects ready)…`);
      };

      // Concurrency 2 for AI modes, instant for cached mode
      if (effectiveSource === 'cached') {
        for (let i = 0; i < userSubjects.length; i += 1) {
          await buildSubjectPool(i);
        }
      } else {
        let nextIdx = 0;
        const workers = Array.from({ length: Math.min(2, userSubjects.length) }, async () => {
          while (nextIdx < userSubjects.length && !controller.signal.aborted) {
            const myIdx = nextIdx;
            nextIdx += 1;
            await buildSubjectPool(myIdx);
          }
        });
        await Promise.all(workers);
      }

      if (controller.signal.aborted) {
        throw new Error('Question generation cancelled.');
      }

      const fullList: QuestionItem[] = pools.flat();
      if (fullList.length === 0) {
        throw new Error('Unable to load questions for UTME mock.');
      }
      const totalSecs = effectiveSource === 'fresh' ? 60 * 60 : 120 * 60;
      setSession({
        mode: 'full_utme',
        questions: fullList,
        subjectOrder: userSubjects,
        totalSeconds: totalSecs,
        untimed: false,
      });
      setAnswers({});
      setFlagged({});
      setStudyRevealed({});
      setCurrentIdx(0);
      setSecondsLeft(totalSecs);
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Could not launch UTME mock.');
    } finally {
      if (genAbortRef.current === controller) genAbortRef.current = null;
      setLoadingBatch(false);
    }
  };

  // Start immediately when racing a shared friend challenge link
  useEffect(() => {
    if (activeChallenge && (!session || session.challenge?.challengeId !== activeChallenge.challengeId) && !result) {
      submittingRef.current = false;
      setBatchError(null);
      setResult(null);
      questionTimeMsRef.current = {};
      activeQuestionEnteredRef.current = null;
      const subjectOrder = Array.from(new Set(activeChallenge.questions.map((q) => q.subject_id)));
      setSession({
        mode: activeChallenge.mode,
        questions: activeChallenge.questions,
        subjectOrder: subjectOrder.length > 0 ? subjectOrder : ['physics'],
        totalSeconds: activeChallenge.timeLimitSeconds,
        untimed: false,
        challenge: activeChallenge,
      });
      setAnswers({});
      setFlagged({});
      setStudyRevealed({});
      setCurrentIdx(0);
      setSecondsLeft(activeChallenge.timeLimitSeconds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChallenge?.challengeId]);

  // Start immediately if launched from a specific topic, then clear launch config so returning to lobby works cleanly
  useEffect(() => {
    if (activeChallenge) return;
    if (initialMode && !session && !result) {
      setSelectedMode(initialMode);
      if (initialMode === 'topic_sprint' && !initialTopic) {
        onConsumeLaunchConfig?.();
        return;
      }
      if (initialTopic) {
        setSelectedSubject(initialTopic.subject_id);
        setSelectedTopicId(initialTopic.topic_id);
      }
      void startSession(initialMode);
      onConsumeLaunchConfig?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode, initialTopic?.topic_id, activeChallenge?.challengeId]);

  // Record per-question dwell time cleanly across navigation
  useEffect(() => {
    if (!session) {
      activeQuestionEnteredRef.current = null;
      return;
    }
    const now = Date.now();
    const prev = activeQuestionEnteredRef.current;
    if (prev) {
      questionTimeMsRef.current[prev.id] =
        (questionTimeMsRef.current[prev.id] || 0) + Math.max(0, now - prev.enteredAt);
    }
    const curQ = session.questions[currentIdx];
    if (curQ) {
      activeQuestionEnteredRef.current = { id: curQ.id, enteredAt: now };
    }
  }, [session, currentIdx]);

  const finishExam = useCallback(() => {
    if (!session || submittingRef.current) return;
    submittingRef.current = true;
    setShowSubmitConfirm(false);
    setShowCalc(false);

    // Flush elapsed time for the active question
    const now = Date.now();
    if (activeQuestionEnteredRef.current) {
      const prev = activeQuestionEnteredRef.current;
      questionTimeMsRef.current[prev.id] =
        (questionTimeMsRef.current[prev.id] || 0) + Math.max(0, now - prev.enteredAt);
      activeQuestionEnteredRef.current = null;
    }

    const breakdownMap = new Map<SubjectId, { correct: number; total: number; timeMs: number }>();
    for (const s of session.subjectOrder) {
      breakdownMap.set(s, { correct: 0, total: 0, timeMs: 0 });
    }

    const missed: CBTResult['missed_questions'] = [];
    let totalCorrect = 0;
    let totalTrackedMs = 0;

    for (const q of session.questions) {
      const entry = breakdownMap.get(q.subject_id) || { correct: 0, total: 0, timeMs: 0 };
      const qMs = questionTimeMsRef.current[q.id] || 0;
      entry.total += 1;
      entry.timeMs += qMs;
      totalTrackedMs += qMs;
      const chosen = answers[q.id] || null;
      if (chosen === q.correct_option) {
        totalCorrect += 1;
        entry.correct += 1;
      } else {
        missed.push({ question: q, selected_option: chosen });
      }
      breakdownMap.set(q.subject_id, entry);
    }

    const subjectBreakdown = Array.from(breakdownMap.entries()).map(([subId, counts]) => ({
      subject_id: subId,
      subject_name: SUBJECTS[subId].name,
      correct: counts.correct,
      total: counts.total,
      scaled_100: counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
      avg_seconds: counts.total > 0 ? Math.max(1, Math.round(counts.timeMs / 1000 / counts.total)) : undefined,
    }));

    const scaledUtme =
      session.mode === 'full_utme'
        ? subjectBreakdown.reduce((sum, item) => sum + item.scaled_100, 0)
        : undefined;

    const elapsed = session.untimed
      ? 0
      : Math.max(1, Math.min(session.totalSeconds, session.totalSeconds - secondsLeft));
    const avgSecPerQ =
      session.questions.length > 0
        ? Math.max(1, Math.round((totalTrackedMs > 0 ? totalTrackedMs / 1000 : elapsed) / session.questions.length))
        : undefined;

    const finalResult: CBTResult = {
      id: `cbt_${Date.now()}`,
      mode: session.mode,
      created_at: new Date().toISOString(),
      duration_seconds: elapsed,
      total_questions: session.questions.length,
      correct_count: totalCorrect,
      scaled_utme_score: scaledUtme,
      avg_seconds_per_question: avgSecPerQ,
      subject_breakdown: subjectBreakdown,
      missed_questions: missed,
      tested_question_ids: session.questions.map((q) => q.id),
    };

    clearSavedCBTSession();
    setSavedSession(null);
    setLastCompletedQuestions(session.questions.slice(0, 20));
    setLastCompletedMeta({
      subjectId: session.subjectOrder.length === 1 ? session.subjectOrder[0] : 'mixed',
      mode:
        session.mode === 'topic_sprint' || session.mode === 'full_utme'
          ? session.mode
          : 'subject_drill',
      totalSeconds: session.totalSeconds,
    });
    setResult(finalResult);
    const finishedChallenge = session.challenge;
    setSession(null);
    onFinishTest(finalResult);
    if (finishedChallenge && onFinishChallengeAttempt) {
      onFinishChallengeAttempt(finishedChallenge, totalCorrect, Math.max(1, elapsed));
    }
  }, [answers, onFinishChallengeAttempt, onFinishTest, secondsLeft, session]);

  const finishExamRef = useRef(finishExam);
  finishExamRef.current = finishExam;

  // Mark workspace busy while an active CBT exam or challenge race is running so auto-updates wait
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (session) {
      document.body.dataset.iteachBusy = '1';
    } else {
      delete document.body.dataset.iteachBusy;
    }
    return () => {
      delete document.body.dataset.iteachBusy;
    };
  }, [session]);

  // Auto-save normal CBT sessions to localStorage (never overwrite paused UTME mock during friend challenges)
  useEffect(() => {
    if (!session || session.challenge || submittingRef.current) return;
    const snapshot: SavedCBTSession = {
      session,
      currentIdx,
      answers,
      flagged,
      studyRevealed,
      secondsLeft,
      questionTimeMs: questionTimeMsRef.current,
      savedAt: Date.now(),
    };
    try {
      localStorage.setItem(CBT_INPROGRESS_KEY, JSON.stringify(snapshot));
      setSavedSession(snapshot);
    } catch {
      // Ignore storage quota errors
    }
  }, [session, currentIdx, answers, flagged, studyRevealed, secondsLeft]);

  const handleResumeSavedSession = () => {
    const latest = loadSavedCBTSession() || savedSession;
    if (!latest) return;
    submittingRef.current = false;
    setBatchError(null);
    setResult(null);
    questionTimeMsRef.current = latest.questionTimeMs || {};
    activeQuestionEnteredRef.current = null;
    setSession(latest.session);
    setCurrentIdx(Math.min(Math.max(0, latest.currentIdx || 0), latest.session.questions.length - 1));
    setAnswers(latest.answers || {});
    setFlagged(latest.flagged || {});
    setStudyRevealed(latest.studyRevealed || {});
    setSecondsLeft(Math.max(15, latest.secondsLeft || latest.session.totalSeconds));
  };

  const handleDiscardSavedSession = () => {
    clearSavedCBTSession();
    setSavedSession(null);
  };

  // Live countdown timer (stable interval with zero 1-second teardown)
  useEffect(() => {
    if (!session || session.untimed) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishExamRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session]);

  // Authentic JAMB CBT Keyboard Shortcuts (A, B, C, D, N, P, R, S)
  useEffect(() => {
    if (!session) return;
    const currentQ = session.questions[currentIdx];
    if (!currentQ) return;

    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [currentQ.id]: key as 'A' | 'B' | 'C' | 'D' }));
        if (session.mode === 'study') {
          setStudyRevealed((prev) => ({ ...prev, [currentQ.id]: true }));
        }
      } else if (key === 'N') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(session.questions.length - 1, i + 1));
      } else if (key === 'P') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (key === 'R') {
        e.preventDefault();
        setAnswers((prev) => {
          const copy = { ...prev };
          delete copy[currentQ.id];
          return copy;
        });
        setStudyRevealed((prev) => {
          const copy = { ...prev };
          delete copy[currentQ.id];
          return copy;
        });
      } else if (key === 'S') {
        e.preventDefault();
        setShowSubmitConfirm(true);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [session, currentIdx]);

  const formatTimer = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const rem = secs % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  if (result) {
    return (
      <CBTResultsView
        result={result}
        bookmarkedIds={bookmarkedIds}
        activeChallenge={activeChallenge}
        challengeAttempts={challengeAttempts}
        onToggleBookmark={onToggleBookmark}
        onRetakeNew={() => {
          setResult(null);
          if (activeChallenge) onExitChallenge?.();
        }}
        onGenerateFresh={() => void startSession(result.mode, undefined, true)}
        onPracticeMissed={() =>
          void startSession(
            'error_bank',
            result.missed_questions.map((m) => m.question),
          )
        }
        onOpenTopicByTitle={onOpenTopicByTitle}
        onOpenTutor={onOpenTutor}
        onPrintReport={onPrintReport}
        onCopyChallengeLink={onCopyChallengeLink}
        onCreateChallenge={
          onCreateChallenge && lastCompletedQuestions.length > 0 && lastCompletedMeta
            ? () => {
                const subLabel =
                  lastCompletedMeta.subjectId === 'mixed'
                    ? 'UTME Mixed Race'
                    : `${SUBJECTS[lastCompletedMeta.subjectId].shortName} Race`;
                return onCreateChallenge({
                  title: `${subLabel} (${Math.min(20, lastCompletedQuestions.length)} Qs)`,
                  subjectId: lastCompletedMeta.subjectId,
                  mode: lastCompletedMeta.mode,
                  timeLimitSeconds: Math.min(7200, Math.max(60, lastCompletedMeta.totalSeconds)),
                  questions: lastCompletedQuestions.slice(0, 20),
                });
              }
            : undefined
        }
      />
    );
  }

  // Active Exam Screen
  if (session) {
    const currentQ = session.questions[currentIdx];
    const chosen = answers[currentQ.id];
    const answeredCount = Object.keys(answers).length;
    const isRevealed = session.mode === 'study' && studyRevealed[currentQ.id];

    return (
      <div className="space-y-4">
        {/* CBT Top Control Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {session.subjectOrder.map((subId) => {
              const firstIdx = session.questions.findIndex((q) => q.subject_id === subId);
              const active = currentQ.subject_id === subId;
              return (
                <button
                  key={subId}
                  type="button"
                  onClick={() => firstIdx >= 0 && setCurrentIdx(firstIdx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {SUBJECTS[subId].shortName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {!session.untimed ? (
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono tabular-nums text-sm font-semibold ${
                  secondsLeft < 180
                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {formatTimer(secondsLeft)}
              </div>
            ) : (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Study Mode (Untimed)</span>
            )}

            <button
              type="button"
              onClick={() => setShowCalc((c) => !c)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Calculator className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Calculator</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const wasChallenge = Boolean(session.challenge);
                setSession(null);
                if (wasChallenge) onExitChallenge?.();
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              title={session.challenge ? 'Exit challenge race back to CBT lobby' : 'Pause and save progress to resume later'}
            >
              {session.challenge ? 'Exit Race' : 'Save & Exit'}
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              Submit
            </button>
          </div>
        </div>

        {/* Main Question Card + Palette */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
                  Question {currentIdx + 1} / {session.questions.length}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{SUBJECTS[currentQ.subject_id].name}</span>
                {currentQ.topic_title && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>{currentQ.topic_title}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(currentQ)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      bookmarkedIds?.has(currentQ.id)
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-emerald-950/50 text-indigo-900 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                    title="Bookmark question for later revision"
                  >
                    <Bookmark className={`h-3 w-3 ${bookmarkedIds?.has(currentQ.id) ? 'fill-current' : ''}`} />
                    {bookmarkedIds?.has(currentQ.id) ? 'Saved' : 'Save'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFlagged((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    flagged[currentQ.id]
                      ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Flag className="h-3 w-3" />
                  {flagged[currentQ.id] ? 'Flagged' : 'Flag'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlaggedIssueIds((p) => ({ ...p, [currentQ.id]: true }));
                    onFlagQuestion(currentQ.id, currentQ.subject_id);
                  }}
                  className="text-xs text-slate-400 hover:text-rose-600"
                  title="Report issue with this question"
                >
                  {flaggedIssueIds[currentQ.id] ? 'Reported' : 'Report'}
                </button>
              </div>
            </div>

            <div className="text-base leading-relaxed font-medium text-slate-900 dark:text-white">
              <MathText text={currentQ.question_latex} />
            </div>

            <div className="space-y-2.5">
              {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                const isPicked = chosen === optKey;
                const isCorrect = currentQ.correct_option === optKey;
                let optStyle =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';

                if (isRevealed) {
                  if (isCorrect) {
                    optStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium';
                  } else if (isPicked) {
                    optStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                  }
                } else if (isPicked) {
                  optStyle = 'border-indigo-700 dark:border-emerald-500 bg-indigo-50/70 dark:bg-emerald-950/40 text-indigo-950 dark:text-white font-medium';
                }

                return (
                  <button
                    key={optKey}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: optKey }));
                      if (session.mode === 'study') {
                        setStudyRevealed((prev) => ({ ...prev, [currentQ.id]: true }));
                      }
                    }}
                    className={`w-full flex items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${optStyle}`}
                  >
                    <span className="font-mono text-xs font-bold mt-0.5 shrink-0">{optKey}.</span>
                    <MathText text={currentQ.options[optKey]} />
                  </button>
                );
              })}
            </div>

            {/* Study Mode Instant Explanation */}
            {isRevealed && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs space-y-2">
                <div className="font-semibold flex items-center gap-1.5">
                  {chosen === currentQ.correct_option ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Correct! Option {currentQ.correct_option}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                      <XCircle className="h-4 w-4" /> Correct Answer is {currentQ.correct_option}
                    </span>
                  )}
                </div>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  {currentQ.solution_steps.map((s, idx) => (
                    <div key={idx}><MathText text={s} /></div>
                  ))}
                </div>
                {currentQ.common_trap && (
                  <p className="text-amber-800 dark:text-amber-300">
                    <strong>JAMB Trap:</strong> <MathText text={currentQ.common_trap} />
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      `Subject: ${SUBJECTS[currentQ.subject_id].name}\nTopic: ${currentQ.topic_title || currentQ.topic_id}\nQuestion: ${currentQ.question_latex}\nOptions: A) ${currentQ.options.A}, B) ${currentQ.options.B}, C) ${currentQ.options.C}, D) ${currentQ.options.D}\nStudent chose: ${chosen || 'Nothing'}\nCorrect: ${currentQ.correct_option}`,
                      `Why is option ${currentQ.correct_option} right and why did ${chosen || 'this'} confuse students?`,
                      SUBJECTS[currentQ.subject_id].name,
                    )
                  }
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-800 dark:text-emerald-400 hover:underline pt-1"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask I-Teach Tutor for step-by-step help
                </button>
              </div>
            )}

            {/* Navigation Footer + Shortcut Guide */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous (P)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers((prev) => {
                      const copy = { ...prev };
                      delete copy[currentQ.id];
                      return copy;
                    });
                    setStudyRevealed((prev) => {
                      const copy = { ...prev };
                      delete copy[currentQ.id];
                      return copy;
                    });
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Clear (R)
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (currentIdx < session.questions.length - 1) {
                    setCurrentIdx((i) => i + 1);
                  } else {
                    setShowSubmitConfirm(true);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                {currentIdx < session.questions.length - 1 ? 'Next (N)' : 'Finish & Submit (S)'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Question Palette */}
          <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">Question Palette</span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{answeredCount}/{session.questions.length} answered</span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5">
              {session.questions.map((q, idx) => {
                const isCur = idx === currentIdx;
                const isAns = Boolean(answers[q.id]);
                const isFlg = Boolean(flagged[q.id]);

                let cls = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300';
                if (isFlg) {
                  cls = 'border-amber-400 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-semibold';
                } else if (isAns) {
                  cls = 'border-emerald-500 bg-emerald-600 text-white font-semibold';
                }
                if (isCur) {
                  cls += ' ring-2 ring-indigo-600 dark:ring-white';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 rounded-md border text-xs font-mono tabular-nums transition-colors ${cls}`}
                    title={`Question ${idx + 1}${isFlg ? ' (Flagged)' : isAns ? ' (Answered)' : ' (Unanswered)'}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-600 inline-block" /> Answered</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-amber-200 border border-amber-400 inline-block" /> Flagged</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-100 border border-slate-300 inline-block" /> Unanswered</span>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-[11px] text-slate-500 dark:text-slate-400 hidden md:block">
              <strong>CBT Keyboard Shortcuts:</strong> Press <kbd className="font-mono font-semibold">A</kbd> <kbd className="font-mono font-semibold">B</kbd> <kbd className="font-mono font-semibold">C</kbd> <kbd className="font-mono font-semibold">D</kbd> to answer, <kbd className="font-mono font-semibold">N</kbd> Next, <kbd className="font-mono font-semibold">P</kbd> Prev, <kbd className="font-mono font-semibold">R</kbd> Clear, <kbd className="font-mono font-semibold">S</kbd> Submit.
            </div>
          </aside>
        </div>

        {showCalc && <BasicCalculator onClose={() => setShowCalc(false)} />}

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Submit CBT Exam?</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You have answered <strong className="font-mono tabular-nums">{answeredCount}</strong> out of{' '}
                <strong className="font-mono tabular-nums">{session.questions.length}</strong> questions.
                {answeredCount < session.questions.length &&
                  ` ${session.questions.length - answeredCount} unanswered questions will be marked incorrect.`}
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Continue Test
                </button>
                <button
                  type="button"
                  onClick={finishExam}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Yes, Submit Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // CBT Mode Selection Lobby
  const modeCards: Array<{ id: CBTMode; title: string; subtitle: string; badge: string; icon: React.ReactNode }> = [
    {
      id: 'study',
      title: 'Study Mode',
      subtitle: 'Untimed practice with instant step-by-step explanations and AI help after each answer.',
      badge: 'Best for learning',
      icon: <BookOpenCheck className="h-5 w-5 text-emerald-600" />,
    },
    {
      id: 'topic_sprint',
      title: 'Topic Sprint',
      subtitle: 'Focused 12-minute drill on one syllabus topic. Auto-generates fresh questions if needed.',
      badge: '12 mins · 1 topic',
      icon: <Timer className="h-5 w-5 text-indigo-700 dark:text-indigo-400" />,
    },
    {
      id: 'subject_drill',
      title: 'Single-Subject Drill',
      subtitle: 'Timed practice on one chosen subject (up to 40 Science or 60 English questions).',
      badge: '30–40 mins',
      icon: <Layers className="h-5 w-5 text-amber-600" />,
    },
    {
      id: 'full_utme',
      title: 'Full UTME Simulation',
      subtitle: '4-subject JAMB CBT simulation with 2-hour countdown, basic calculator, and /400 score.',
      badge: '120 mins · /400 score',
      icon: <Sparkles className="h-5 w-5 text-emerald-600" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">JAMB CBT Simulator</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Train with real JAMB keyboard shortcuts (A/B/C/D, N, P, R, S), basic 4-function calculator, and AI Mistake Doctor diagnostics.
        </p>
      </div>

      {/* Interrupted CBT Session Recovery Banner */}
      {savedSession && (
        <section className="rounded-xl border border-emerald-500/60 bg-emerald-50/70 dark:bg-emerald-950/35 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Resume Interrupted CBT Session
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              <span className="capitalize font-sans font-semibold">{savedSession.session.mode.replace('_', ' ')}</span>
              {' · '}
              {Object.keys(savedSession.answers || {}).length}/{savedSession.session.questions.length} answered
              {!savedSession.session.untimed && ` · ${formatTimer(savedSession.secondsLeft)} left`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscardSavedSession}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Discard
            </button>
            <button
              type="button"
              onClick={handleResumeSavedSession}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Play className="h-3.5 w-3.5" />
              Resume Exam
            </button>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modeCards.map((card) => {
          const active = selectedMode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedMode(card.id)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                active
                  ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {card.icon}
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">{card.title}</h3>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.badge}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Subject, Fresh Generator & Topic Config */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        {/* Question Source Mode */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Question Source
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                {
                  id: 'fresh',
                  title: 'Brand New AI Questions',
                  desc: 'Generates fresh uncached questions on demand',
                },
                {
                  id: 'mixed',
                  title: 'Smart Mix (Fresh + Bank)',
                  desc: 'Blends new AI questions with your saved bank',
                },
                {
                  id: 'cached',
                  title: 'Offline Bank Only',
                  desc: 'Instant launch from cached & seeded questions',
                },
              ] as const
            ).map((opt) => {
              const active = questionSource === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQuestionSource(opt.id)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    {opt.id === 'fresh' && <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                    {opt.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {selectedMode !== 'full_utme' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Subject (All 8 JAMB Subjects Available)
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                <optgroup label="Your 4 Track Subjects">
                  {userSubjects.map((subId) => (
                    <option key={subId} value={subId}>
                      {SUBJECTS[subId].name} ({gatherQuestionsForSubject(subId).length} in bank)
                    </option>
                  ))}
                </optgroup>
                {otherSubjects.length > 0 && (
                  <optgroup label="Other JAMB Subjects">
                    {otherSubjects.map((subId) => (
                      <option key={subId} value={subId}>
                        {SUBJECTS[subId].name} ({gatherQuestionsForSubject(subId).length} in bank)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {selectedMode === 'topic_sprint' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Syllabus Topic</label>
                <select
                  value={selectedTopicId}
                  onChange={(e) => setSelectedTopicId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                >
                  {subjectTopics.map((t) => (
                    <option key={t.topic_id} value={t.topic_id}>
                      {t.topic_number}. {t.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Topic or Focus (Optional — for New AI Questions)
                </label>
                <input
                  type="text"
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                  placeholder={`e.g., ${subjectTopics[0]?.title || 'Key calculations & exam traps'}`}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            )}
          </div>
        )}

        {questionSource !== 'cached' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {selectedMode !== 'full_utme' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Number of Fresh Questions
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedMode === 'topic_sprint' ? [10, 15, 20] : [10, 15, 20, 30]).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setQuestionCount(cnt)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-colors ${
                        questionCount === cnt
                          ? 'border-indigo-950 dark:border-emerald-600 bg-indigo-950 dark:bg-emerald-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cnt} Qs
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['mixed', 'easy', 'medium', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      difficulty === diff
                        ? 'border-indigo-950 dark:border-emerald-600 bg-indigo-950 dark:bg-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedMode === 'full_utme' && (
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">Your 4 UTME Subjects:</div>
            <p>
              {userSubjects.map((s) => `${SUBJECTS[s].name} (${gatherQuestionsForSubject(s).length} in bank)`).join(' · ')}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {questionSource === 'fresh'
                ? 'Generates 51 brand-new AI questions across all 4 subjects (15 English + 12 each for your 3 Science subjects) with accurate /400 UTME scaling.'
                : 'Uses your saved & freshly generated question pools across all 4 subjects.'}
            </p>
          </div>
        )}

        {bankNotice && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{bankNotice}</span>
          </div>
        )}

        {batchError && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-800 dark:text-rose-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{batchError}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void startSession()}
                className="rounded-md border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-rose-800 dark:text-rose-200 hover:bg-rose-100/50"
              >
                Try Again
              </button>
              {questionSource !== 'cached' && (
                <button
                  type="button"
                  onClick={() => {
                    setQuestionSource('cached');
                    void startSession(undefined, undefined, 'cached');
                  }}
                  className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                >
                  Launch Saved Bank Now
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={loadingBatch}
              onClick={() => void startSession()}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              {loadingBatch ? loadingStatus : 'Launch CBT Session'}
            </button>

            {loadingBatch && (
              <button
                type="button"
                onClick={handleCancelGeneration}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            )}

            {selectedMode !== 'full_utme' && !loadingBatch && (
              <button
                type="button"
                disabled={loadingBatch}
                onClick={() => void handleGenerateIntoBankOnly()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-2.5 text-xs font-semibold text-indigo-950 dark:text-emerald-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/50 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate Fresh Questions
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {bookmarkedQuestions.length > 0 && (
              <button
                type="button"
                disabled={loadingBatch}
                onClick={() => void startSession('bookmarks')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-2.5 text-xs font-semibold text-indigo-900 dark:text-emerald-300 hover:bg-indigo-100/70"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Practice Bookmarked ({bookmarkedQuestions.length})
              </button>
            )}
            {errorBankQuestions.length > 0 && (
              <button
                type="button"
                disabled={loadingBatch}
                onClick={() => void startSession('error_bank')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Practice Error Bank ({errorBankQuestions.length} saved)
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
