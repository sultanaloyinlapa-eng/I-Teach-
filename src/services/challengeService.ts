import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { ChallengeAttempt, QuestionItem, QuizChallenge, SubjectId, UserProfile } from '../types';
import { resolveStudentDisplayName } from './leaderboardService';

const VALID_SUBJECTS: SubjectId[] = [
  'english',
  'mathematics',
  'physics',
  'chemistry',
  'biology',
  'agric',
  'computer',
  'geography',
];

function sanitizeId(raw: string, fallback = 'ch'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || fallback;
}

function compactQuestionForChallenge(q: QuestionItem): QuestionItem {
  const sub = VALID_SUBJECTS.includes(q.subject_id) ? q.subject_id : 'physics';
  return {
    id: sanitizeId(q.id, `q_${Date.now().toString(36)}`),
    subject_id: sub,
    topic_id: sanitizeId(q.topic_id || 'topic', 'topic'),
    topic_title: String(q.topic_title || '').slice(0, 140),
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    is_concept_check: Boolean(q.is_concept_check),
    question_latex: String(q.question_latex || 'Question').slice(0, 2200),
    options: {
      A: String(q.options?.A || '').slice(0, 450),
      B: String(q.options?.B || '').slice(0, 450),
      C: String(q.options?.C || '').slice(0, 450),
      D: String(q.options?.D || '').slice(0, 450),
    },
    correct_option: ['A', 'B', 'C', 'D'].includes(q.correct_option) ? q.correct_option : 'A',
    solution_steps: (Array.isArray(q.solution_steps) ? q.solution_steps : [])
      .slice(0, 6)
      .map((s) => String(s).slice(0, 400)),
    common_trap: String(q.common_trap || '').slice(0, 350),
  };
}

function parseQuestionFromChallenge(raw: unknown): QuestionItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const opts = (obj.options && typeof obj.options === 'object' ? obj.options : {}) as Record<string, unknown>;
  const sub = VALID_SUBJECTS.includes(obj.subject_id as SubjectId) ? (obj.subject_id as SubjectId) : 'physics';
  return {
    id: String(obj.id || `q_${Math.random().toString(36).slice(2, 8)}`),
    subject_id: sub,
    topic_id: String(obj.topic_id || 'topic'),
    topic_title: typeof obj.topic_title === 'string' ? obj.topic_title : '',
    difficulty: (['easy', 'medium', 'hard'].includes(String(obj.difficulty))
      ? obj.difficulty
      : 'medium') as QuestionItem['difficulty'],
    is_concept_check: Boolean(obj.is_concept_check),
    question_latex: String(obj.question_latex || ''),
    options: {
      A: String(opts.A || ''),
      B: String(opts.B || ''),
      C: String(opts.C || ''),
      D: String(opts.D || ''),
    },
    correct_option: (['A', 'B', 'C', 'D'].includes(String(obj.correct_option))
      ? obj.correct_option
      : 'A') as QuestionItem['correct_option'],
    solution_steps: Array.isArray(obj.solution_steps) ? obj.solution_steps.map(String) : [],
    common_trap: String(obj.common_trap || ''),
  };
}

export function buildChallengeShareUrl(challengeId: string): string {
  if (typeof window === 'undefined') return `?challenge=${encodeURIComponent(challengeId)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('challenge', challengeId);
  return url.toString();
}

export async function createQuizChallenge(params: {
  authUser: User;
  profile: UserProfile;
  title: string;
  subjectId: SubjectId | 'mixed';
  mode: 'topic_sprint' | 'subject_drill' | 'full_utme';
  timeLimitSeconds: number;
  questions: QuestionItem[];
}): Promise<QuizChallenge> {
  const challengeId = `ch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const safeQuestions = params.questions.slice(0, 20).map(compactQuestionForChallenge);
  if (safeQuestions.length === 0) {
    throw new Error('At least 1 question is required to create a friend challenge.');
  }

  const creatorName = resolveStudentDisplayName(params.profile, params.authUser.displayName, params.authUser.email);
  const cleanTitle = (params.title || 'JAMB Science Race').trim().slice(0, 140) || 'JAMB Science Race';
  const clampedTime = Math.min(7200, Math.max(60, Math.round(params.timeLimitSeconds || safeQuestions.length * 45)));
  const subjectVal: SubjectId | 'mixed' =
    params.subjectId === 'mixed' || VALID_SUBJECTS.includes(params.subjectId) ? params.subjectId : 'mixed';

  const payload = {
    challengeId,
    creatorUid: params.authUser.uid,
    creatorName: creatorName.slice(0, 100),
    title: cleanTitle,
    subjectId: subjectVal,
    mode: params.mode,
    timeLimitSeconds: clampedTime,
    questionCount: safeQuestions.length,
    questions: safeQuestions,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'challenges', challengeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `challenges/${challengeId}`);
  }

  return {
    challengeId,
    creatorUid: params.authUser.uid,
    creatorName: creatorName.slice(0, 100),
    title: cleanTitle,
    subjectId: subjectVal,
    mode: params.mode,
    timeLimitSeconds: clampedTime,
    questionCount: safeQuestions.length,
    questions: safeQuestions,
    createdAtIso: new Date().toISOString(),
  };
}

export async function fetchQuizChallenge(challengeId: string): Promise<QuizChallenge | null> {
  const safeId = sanitizeId(challengeId);
  try {
    const snap = await getDoc(doc(db, 'challenges', safeId));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    const rawQuestions = Array.isArray(raw.questions) ? raw.questions : [];
    const parsedQuestions = rawQuestions.map(parseQuestionFromChallenge).filter((x): x is QuestionItem => Boolean(x));
    if (parsedQuestions.length === 0) return null;

    const rawMode = String(raw.mode || 'subject_drill');
    const mode: QuizChallenge['mode'] =
      rawMode === 'topic_sprint' || rawMode === 'subject_drill' || rawMode === 'full_utme' ? rawMode : 'subject_drill';
    const rawSub = String(raw.subjectId || 'mixed');
    const subjectId: SubjectId | 'mixed' =
      rawSub === 'mixed' || VALID_SUBJECTS.includes(rawSub as SubjectId) ? (rawSub as SubjectId | 'mixed') : 'mixed';

    return {
      challengeId: String(raw.challengeId || safeId),
      creatorUid: String(raw.creatorUid || ''),
      creatorName: String(raw.creatorName || 'I-Teach Scholar'),
      title: String(raw.title || 'JAMB Science Race'),
      subjectId,
      mode,
      timeLimitSeconds: Math.min(7200, Math.max(60, Number(raw.timeLimitSeconds) || 600)),
      questionCount: parsedQuestions.length,
      questions: parsedQuestions,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `challenges/${safeId}`);
  }
}

export async function fetchMyCreatedChallenges(uid: string): Promise<QuizChallenge[]> {
  try {
    const q = query(
      collection(db, 'challenges'),
      where('creatorUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(8),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const rawQuestions = Array.isArray(raw.questions) ? raw.questions : [];
        const parsedQuestions = rawQuestions
          .map(parseQuestionFromChallenge)
          .filter((x): x is QuestionItem => Boolean(x));
        if (parsedQuestions.length === 0) return null;
        const rawMode = String(raw.mode || 'subject_drill');
        const mode: QuizChallenge['mode'] =
          rawMode === 'topic_sprint' || rawMode === 'subject_drill' || rawMode === 'full_utme'
            ? rawMode
            : 'subject_drill';
        const rawSub = String(raw.subjectId || 'mixed');
        const subjectId: SubjectId | 'mixed' =
          rawSub === 'mixed' || VALID_SUBJECTS.includes(rawSub as SubjectId)
            ? (rawSub as SubjectId | 'mixed')
            : 'mixed';
        return {
          challengeId: String(raw.challengeId || d.id),
          creatorUid: String(raw.creatorUid || uid),
          creatorName: String(raw.creatorName || 'I-Teach Scholar'),
          title: String(raw.title || 'JAMB Science Race'),
          subjectId,
          mode,
          timeLimitSeconds: Math.min(7200, Math.max(60, Number(raw.timeLimitSeconds) || 600)),
          questionCount: parsedQuestions.length,
          questions: parsedQuestions,
        } satisfies QuizChallenge;
      })
      .filter((x): x is QuizChallenge => Boolean(x));
  } catch (err) {
    // Fallback without orderBy index if composite index isn't created yet
    try {
      const qFallback = query(collection(db, 'challenges'), where('creatorUid', '==', uid), limit(8));
      const snap = await getDocs(qFallback);
      return snap.docs
        .map((d) => {
          const raw = d.data() as Record<string, unknown>;
          const rawQuestions = Array.isArray(raw.questions) ? raw.questions : [];
          const parsedQuestions = rawQuestions
            .map(parseQuestionFromChallenge)
            .filter((x): x is QuestionItem => Boolean(x));
          if (parsedQuestions.length === 0) return null;
          const rawMode = String(raw.mode || 'subject_drill');
          const mode: QuizChallenge['mode'] =
            rawMode === 'topic_sprint' || rawMode === 'subject_drill' || rawMode === 'full_utme'
              ? rawMode
              : 'subject_drill';
          const rawSub = String(raw.subjectId || 'mixed');
          const subjectId: SubjectId | 'mixed' =
            rawSub === 'mixed' || VALID_SUBJECTS.includes(rawSub as SubjectId)
              ? (rawSub as SubjectId | 'mixed')
              : 'mixed';
          return {
            challengeId: String(raw.challengeId || d.id),
            creatorUid: String(raw.creatorUid || uid),
            creatorName: String(raw.creatorName || 'I-Teach Scholar'),
            title: String(raw.title || 'JAMB Science Race'),
            subjectId,
            mode,
            timeLimitSeconds: Math.min(7200, Math.max(60, Number(raw.timeLimitSeconds) || 600)),
            questionCount: parsedQuestions.length,
            questions: parsedQuestions,
          } satisfies QuizChallenge;
        })
        .filter((x): x is QuizChallenge => Boolean(x));
    } catch {
      console.warn('Could not load created challenges:', err);
      return [];
    }
  }
}

export async function fetchChallengeAttempts(challengeId: string): Promise<ChallengeAttempt[]> {
  const safeChallengeId = sanitizeId(challengeId);
  try {
    const q = query(
      collection(db, 'challenges', safeChallengeId, 'attempts'),
      where('challengeId', '==', safeChallengeId),
      limit(30),
    );
    const snap = await getDocs(q);
    const list: ChallengeAttempt[] = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        attemptId: String(raw.attemptId || d.id),
        challengeId: String(raw.challengeId || safeChallengeId),
        playerUid: String(raw.playerUid || d.id),
        playerName: String(raw.playerName || 'I-Teach Scholar'),
        photoURL: typeof raw.photoURL === 'string' && raw.photoURL ? raw.photoURL : undefined,
        correctCount: Math.max(0, Math.trunc(Number(raw.correctCount) || 0)),
        totalQuestions: Math.max(1, Math.trunc(Number(raw.totalQuestions) || 1)),
        durationSeconds: Math.max(0, Math.trunc(Number(raw.durationSeconds) || 0)),
      };
    });
    return sortChallengeAttempts(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `challenges/${safeChallengeId}/attempts`);
  }
}

export function sortChallengeAttempts(attempts: ChallengeAttempt[]): ChallengeAttempt[] {
  return [...attempts].sort((a, b) => {
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.durationSeconds - b.durationSeconds;
  });
}

export async function submitChallengeAttempt(params: {
  authUser: User;
  profile: UserProfile;
  challengeId: string;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
}): Promise<ChallengeAttempt> {
  const safeChallengeId = sanitizeId(params.challengeId);
  const uid = params.authUser.uid;
  const attemptRef = doc(db, 'challenges', safeChallengeId, 'attempts', uid);
  const playerName = resolveStudentDisplayName(params.profile, params.authUser.displayName, params.authUser.email).slice(
    0,
    100,
  );
  const totalQ = Math.min(20, Math.max(1, Math.trunc(params.totalQuestions)));
  const correctC = Math.min(totalQ, Math.max(0, Math.trunc(params.correctCount)));
  const durationS = Math.min(7200, Math.max(0, Math.trunc(params.durationSeconds)));

  let existingSnapExists = false;
  try {
    const existingSnap = await getDoc(attemptRef);
    existingSnapExists = existingSnap.exists();
  } catch {
    existingSnapExists = false;
  }

  try {
    if (existingSnapExists) {
      const updatePayload: Record<string, unknown> = {
        playerName,
        correctCount: correctC,
        durationSeconds: durationS,
        submittedAt: serverTimestamp(),
      };
      if (params.authUser.photoURL) {
        updatePayload.photoURL = params.authUser.photoURL.slice(0, 512);
      }
      await updateDoc(attemptRef, updatePayload);
    } else {
      const createPayload: Record<string, unknown> = {
        attemptId: uid,
        challengeId: safeChallengeId,
        playerUid: uid,
        playerName,
        correctCount: correctC,
        totalQuestions: totalQ,
        durationSeconds: durationS,
        submittedAt: serverTimestamp(),
      };
      if (params.authUser.photoURL) {
        createPayload.photoURL = params.authUser.photoURL.slice(0, 512);
      }
      await setDoc(attemptRef, createPayload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existingSnapExists ? OperationType.UPDATE : OperationType.CREATE,
      `challenges/${safeChallengeId}/attempts/${uid}`,
    );
  }

  return {
    attemptId: uid,
    challengeId: safeChallengeId,
    playerUid: uid,
    playerName,
    photoURL: params.authUser.photoURL || undefined,
    correctCount: correctC,
    totalQuestions: totalQ,
    durationSeconds: durationS,
    submittedAtIso: new Date().toISOString(),
  };
}
