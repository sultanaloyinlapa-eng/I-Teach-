import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BookmarkedQuestion,
  CBTResult,
  CourseTrackId,
  ErrorBankItem,
  FlaggedIssue,
  QuestionItem,
  StudyTimetableResponse,
  SubjectId,
  SyllabusTopic,
  TopicProgress,
  UserProfile,
} from '../types';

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

const VALID_TRACKS: CourseTrackId[] = ['medicine', 'engineering', 'computer_science', 'custom'];

function sanitizeId(raw: string, fallback = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || fallback;
}

function clampDateString(raw: string | undefined, fallback: string): string {
  if (raw && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(raw)) return raw;
  return fallback;
}

function ensureFourSubjects(subjects: SubjectId[]): SubjectId[] {
  const valid = subjects.filter((s): s is SubjectId => VALID_SUBJECTS.includes(s));
  const withEnglish: SubjectId[] = ['english', ...valid.filter((s) => s !== 'english')];
  for (const fallback of ['biology', 'chemistry', 'physics', 'mathematics'] as SubjectId[]) {
    if (withEnglish.length >= 4) break;
    if (!withEnglish.includes(fallback)) withEnglish.push(fallback);
  }
  return withEnglish.slice(0, 4);
}

function buildProfilePayload(uid: string, profile: UserProfile, authUser?: User | null) {
  const today = new Date().toISOString().slice(0, 10);
  const trackId: CourseTrackId = VALID_TRACKS.includes(profile.track_id) ? profile.track_id : 'medicine';
  const payload: Record<string, unknown> = {
    uid,
    trackId,
    trackLabel: (profile.track_label || 'Medicine, Nursing & Medical Sciences').slice(0, 120),
    subjects: ensureFourSubjects(profile.subjects),
    targetExamDate: clampDateString(profile.target_exam_date, '2027-04-15'),
    dailyHours: Math.min(12, Math.max(0.5, Number(profile.daily_hours) || 2)),
    streakDays: Math.min(3650, Math.max(0, Math.trunc(Number(profile.streak_days) || 0))),
    lastActiveDate: clampDateString(profile.last_active_date, today),
    questionsAnsweredToday: Math.min(1000, Math.max(0, Math.trunc(Number(profile.questions_answered_today) || 0))),
    onboarded: Boolean(profile.onboarded),
    updatedAt: serverTimestamp(),
  };
  const resolvedDisplayName = (profile.display_name || authUser?.displayName || '').trim();
  if (resolvedDisplayName) {
    payload.displayName = resolvedDisplayName.slice(0, 120);
  }
  if (typeof profile.target_university === 'string') {
    payload.targetUniversity = profile.target_university.trim().slice(0, 120);
  }
  if (typeof profile.target_score === 'number' && Number.isFinite(profile.target_score)) {
    payload.targetScore = Math.min(400, Math.max(100, Math.trunc(profile.target_score)));
  }
  if (typeof profile.bio === 'string') {
    payload.bio = profile.bio.trim().slice(0, 300);
  }
  if (authUser?.email) {
    payload.email = authUser.email.slice(0, 254);
  }
  if (authUser?.photoURL) {
    payload.photoURL = authUser.photoURL.slice(0, 512);
  }
  return payload;
}

function buildTopicProgressPayload(uid: string, topicId: string, progress: TopicProgress) {
  const safeTopicId = sanitizeId(topicId);
  return {
    topicId: safeTopicId,
    ownerId: uid,
    status: progress.status,
    conceptCheckBest: Math.min(20, Math.max(0, Math.trunc(progress.concept_check_best || 0))),
    conceptCheckTotal: Math.min(20, Math.max(1, Math.trunc(progress.concept_check_total || 5))),
    lastVisitedAt: (progress.last_visited_at || new Date().toISOString()).slice(0, 40),
    updatedAt: serverTimestamp(),
  };
}

function buildErrorBankPayload(uid: string, item: ErrorBankItem) {
  const q = item.question;
  const safeId = sanitizeId(q.id);
  const safeSubject = VALID_SUBJECTS.includes(q.subject_id) ? q.subject_id : 'physics';
  return {
    questionId: safeId,
    ownerId: uid,
    subjectId: safeSubject,
    topicId: sanitizeId(q.topic_id || 'topic'),
    topicTitle: (q.topic_title || q.topic_id || '').slice(0, 200),
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    isConceptCheck: Boolean(q.is_concept_check),
    questionLatex: (q.question_latex || 'Question').slice(0, 6000),
    options: {
      A: String(q.options?.A || '').slice(0, 1000),
      B: String(q.options?.B || '').slice(0, 1000),
      C: String(q.options?.C || '').slice(0, 1000),
      D: String(q.options?.D || '').slice(0, 1000),
    },
    correctOption: ['A', 'B', 'C', 'D'].includes(q.correct_option) ? q.correct_option : 'A',
    solutionSteps: (Array.isArray(q.solution_steps) ? q.solution_steps : [])
      .slice(0, 15)
      .map((s) => String(s).slice(0, 1000)),
    commonTrap: String(q.common_trap || '').slice(0, 1000),
    wrongOption: ['A', 'B', 'C', 'D'].includes(item.wrong_option) ? item.wrong_option : 'A',
    correctStreak: Math.min(10, Math.max(0, Math.trunc(item.correct_streak || 0))),
    missedCount: Math.min(1000, Math.max(1, Math.trunc(item.missed_count || 1))),
    lastMissedAt: (item.last_missed_at || new Date().toISOString()).slice(0, 40),
    updatedAt: serverTimestamp(),
  };
}

function buildCBTResultPayload(uid: string, res: CBTResult) {
  const safeId = sanitizeId(res.id);
  const totalQ = Math.min(200, Math.max(1, Math.trunc(res.total_questions || 1)));
  const correctC = Math.min(totalQ, Math.max(0, Math.trunc(res.correct_count || 0)));
  const payload: Record<string, unknown> = {
    resultId: safeId,
    ownerId: uid,
    mode: res.mode,
    createdAtIso: (res.created_at || new Date().toISOString()).slice(0, 40),
    durationSeconds: Math.min(20000, Math.max(0, Math.trunc(res.duration_seconds || 0))),
    totalQuestions: totalQ,
    correctCount: correctC,
    subjectBreakdown: (res.subject_breakdown || []).slice(0, 8).map((b) => {
      const entry: Record<string, unknown> = {
        subject_id: b.subject_id,
        subject_name: String(b.subject_name || '').slice(0, 80),
        correct: Math.max(0, Math.trunc(b.correct || 0)),
        total: Math.max(0, Math.trunc(b.total || 0)),
        scaled_100: Math.min(100, Math.max(0, Math.trunc(b.scaled_100 || 0))),
      };
      if (typeof b.avg_seconds === 'number' && Number.isFinite(b.avg_seconds)) {
        entry.avg_seconds = Math.min(3600, Math.max(0, Math.round(b.avg_seconds)));
      }
      return entry;
    }),
    missedQuestions: (res.missed_questions || []).slice(0, 40).map((m) => ({
      question: {
        id: sanitizeId(m.question.id),
        subject_id: m.question.subject_id,
        topic_id: sanitizeId(m.question.topic_id || 'topic'),
        topic_title: String(m.question.topic_title || '').slice(0, 200),
        difficulty: m.question.difficulty,
        is_concept_check: Boolean(m.question.is_concept_check),
        question_latex: String(m.question.question_latex || '').slice(0, 2000),
        options: {
          A: String(m.question.options?.A || '').slice(0, 500),
          B: String(m.question.options?.B || '').slice(0, 500),
          C: String(m.question.options?.C || '').slice(0, 500),
          D: String(m.question.options?.D || '').slice(0, 500),
        },
        correct_option: m.question.correct_option,
        solution_steps: (m.question.solution_steps || []).slice(0, 8).map((s) => String(s).slice(0, 500)),
        common_trap: String(m.question.common_trap || '').slice(0, 400),
      },
      selected_option: m.selected_option,
    })),
    createdAt: serverTimestamp(),
  };

  if (typeof res.scaled_utme_score === 'number') {
    payload.scaledUtmeScore = Math.min(400, Math.max(0, Math.trunc(res.scaled_utme_score)));
  }

  return payload;
}

function buildStudyPlanPayload(
  uid: string,
  timetable: StudyTimetableResponse,
  checkedTasks: Record<string, boolean>,
) {
  const safeChecks: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(checkedTasks).slice(0, 100)) {
    safeChecks[k.slice(0, 40)] = Boolean(v);
  }
  return {
    planId: 'current',
    ownerId: uid,
    summary: String(timetable.summary || '4-Week JAMB Study Plan').slice(0, 1500),
    dailyHours: Math.min(12, Math.max(0.5, Number(timetable.daily_hours) || 2)),
    weeks: (timetable.weeks || []).slice(0, 8),
    checkedTasks: safeChecks,
    updatedAt: serverTimestamp(),
  };
}

function buildCustomTopicPayload(uid: string, topic: SyllabusTopic) {
  const safeTid = sanitizeId(topic.topic_id);
  const safeSubject = VALID_SUBJECTS.includes(topic.subject_id) ? topic.subject_id : 'physics';
  const cleanTitle = (topic.title || 'Custom Topic').trim().slice(0, 140) || 'Custom Topic';
  const cleanModule = (topic.module || 'Custom AI Tutorials').trim().slice(0, 120) || 'Custom AI Tutorials';
  const payload: Record<string, unknown> = {
    topicId: safeTid,
    ownerId: uid,
    subjectId: safeSubject,
    topicNumber: Math.min(500, Math.max(1, Math.trunc(Number(topic.topic_number) || 1))),
    module: cleanModule,
    title: cleanTitle,
    subtopics: (Array.isArray(topic.subtopics) ? topic.subtopics : [])
      .slice(0, 10)
      .map((s) => String(s || '').trim().slice(0, 200))
      .filter(Boolean),
    objectives: (Array.isArray(topic.objectives) ? topic.objectives : [])
      .slice(0, 10)
      .map((o) => String(o || '').trim().slice(0, 300))
      .filter(Boolean),
    createdAtIso: (topic.created_at || new Date().toISOString()).slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  if (typeof topic.summary_notes === 'string' && topic.summary_notes.trim()) {
    payload.summaryNotes = topic.summary_notes.trim().slice(0, 1000);
  }
  return payload;
}

function buildQuestionBasePayload(uid: string, q: QuestionItem) {
  const safeId = sanitizeId(q.id);
  const safeSubject = VALID_SUBJECTS.includes(q.subject_id) ? q.subject_id : 'physics';
  return {
    questionId: safeId,
    ownerId: uid,
    subjectId: safeSubject,
    topicId: sanitizeId(q.topic_id || 'topic'),
    topicTitle: (q.topic_title || q.topic_id || '').slice(0, 200),
    difficulty: (['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium') as
      | 'easy'
      | 'medium'
      | 'hard',
    isConceptCheck: Boolean(q.is_concept_check),
    questionLatex: (q.question_latex || 'Question').slice(0, 6000),
    options: {
      A: String(q.options?.A || '').slice(0, 1000),
      B: String(q.options?.B || '').slice(0, 1000),
      C: String(q.options?.C || '').slice(0, 1000),
      D: String(q.options?.D || '').slice(0, 1000),
    },
    correctOption: (['A', 'B', 'C', 'D'].includes(q.correct_option) ? q.correct_option : 'A') as
      | 'A'
      | 'B'
      | 'C'
      | 'D',
    solutionSteps: (Array.isArray(q.solution_steps) ? q.solution_steps : [])
      .slice(0, 15)
      .map((s) => String(s).slice(0, 1000)),
    commonTrap: String(q.common_trap || '').slice(0, 1000),
  };
}

function buildGeneratedQuestionPayload(uid: string, q: QuestionItem) {
  return {
    ...buildQuestionBasePayload(uid, q),
    updatedAt: serverTimestamp(),
  };
}

function buildBookmarkPayload(uid: string, bm: BookmarkedQuestion) {
  const payload: Record<string, unknown> = {
    ...buildQuestionBasePayload(uid, bm.question),
    bookmarkedAtIso: (bm.bookmarked_at || new Date().toISOString()).slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  if (typeof bm.note === 'string' && bm.note.trim()) {
    payload.note = bm.note.trim().slice(0, 300);
  }
  return payload;
}

function parseQuestionFromDoc(raw: Record<string, unknown>): QuestionItem {
  const opts = (raw.options || {}) as Record<string, string>;
  return {
    id: String(raw.questionId || ''),
    subject_id: VALID_SUBJECTS.includes(raw.subjectId as SubjectId) ? (raw.subjectId as SubjectId) : 'physics',
    topic_id: String(raw.topicId || 'topic'),
    topic_title: String(raw.topicTitle || ''),
    difficulty: (['easy', 'medium', 'hard'].includes(String(raw.difficulty))
      ? raw.difficulty
      : 'medium') as QuestionItem['difficulty'],
    is_concept_check: Boolean(raw.isConceptCheck),
    question_latex: String(raw.questionLatex || ''),
    options: {
      A: String(opts.A || ''),
      B: String(opts.B || ''),
      C: String(opts.C || ''),
      D: String(opts.D || ''),
    },
    correct_option: (['A', 'B', 'C', 'D'].includes(String(raw.correctOption))
      ? raw.correctOption
      : 'A') as QuestionItem['correct_option'],
    solution_steps: Array.isArray(raw.solutionSteps) ? raw.solutionSteps.map(String) : [],
    common_trap: String(raw.commonTrap || ''),
  };
}

export interface LocalGuestSnapshot {
  profile: UserProfile;
  topicProgress: Record<string, TopicProgress>;
  errorBank: ErrorBankItem[];
  cbtResults: CBTResult[];
  timetable: StudyTimetableResponse | null;
  timetableChecks: Record<string, boolean>;
  customTopics: SyllabusTopic[];
  generatedBank: Partial<Record<SubjectId, QuestionItem[]>>;
  bookmarks: BookmarkedQuestion[];
}

export interface CloudSyncSessionState {
  profileExists: boolean;
  knownTopicIds: Set<string>;
  knownErrorIds: Set<string>;
  knownResultIds: Set<string>;
  knownCustomTopicIds: Set<string>;
  knownGeneratedIds: Set<string>;
  knownBookmarkIds: Set<string>;
  hasStudyPlan: boolean;
}

export interface MergedUserData extends LocalGuestSnapshot {
  syncState: CloudSyncSessionState;
}

function mergeStatus(a?: TopicProgress['status'], b?: TopicProgress['status']): TopicProgress['status'] {
  if (a === 'mastered' || b === 'mastered') return 'mastered';
  if (a === 'in_progress' || b === 'in_progress') return 'in_progress';
  return 'not_started';
}

export async function loadAndMergeUserData(
  authUser: User,
  localData: LocalGuestSnapshot,
): Promise<MergedUserData> {
  const uid = authUser.uid;
  const userPath = `users/${uid}`;

  let cloudProfileRaw: Record<string, unknown> | null = null;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (profileSnap.exists()) {
      cloudProfileRaw = profileSnap.data() as Record<string, unknown>;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let cloudTopicsDocs: Record<string, unknown>[] = [];
  let cloudErrorDocs: Record<string, unknown>[] = [];
  let cloudResultsDocs: Record<string, unknown>[] = [];
  let cloudPlanDocs: Record<string, unknown>[] = [];
  let cloudCustomTopicsDocs: Record<string, unknown>[] = [];
  let cloudGeneratedDocs: Record<string, unknown>[] = [];
  let cloudBookmarksDocs: Record<string, unknown>[] = [];

  if (cloudProfileRaw) {
    try {
      const [topicsSnap, errorsSnap, resultsSnap, planSnap, customSnap, generatedSnap, bookmarksSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'topicProgress'), where('ownerId', '==', uid), limit(250))),
        getDocs(query(collection(db, 'users', uid, 'errorBank'), where('ownerId', '==', uid), limit(250))),
        getDocs(query(collection(db, 'users', uid, 'cbtResults'), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, 'users', uid, 'studyPlan'), where('ownerId', '==', uid), limit(5))),
        getDocs(query(collection(db, 'users', uid, 'customTopics'), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, 'users', uid, 'generatedQuestions'), where('ownerId', '==', uid), limit(120))),
        getDocs(query(collection(db, 'users', uid, 'bookmarks'), where('ownerId', '==', uid), limit(120))),
      ]);
      cloudTopicsDocs = topicsSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudErrorDocs = errorsSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudResultsDocs = resultsSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudPlanDocs = planSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudCustomTopicsDocs = customSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudGeneratedDocs = generatedSnap.docs.map((d) => d.data() as Record<string, unknown>);
      cloudBookmarksDocs = bookmarksSnap.docs.map((d) => d.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, userPath);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  // 1. Merge Profile
  let mergedProfile: UserProfile;
  let shouldUpdateProfile = false;
  if (!cloudProfileRaw) {
    mergedProfile = {
      ...localData.profile,
      display_name: (localData.profile.display_name || authUser.displayName || '').trim() || undefined,
      subjects: ensureFourSubjects(localData.profile.subjects),
    };
  } else {
    const cloudDisplayName = typeof cloudProfileRaw.displayName === 'string' ? cloudProfileRaw.displayName.trim() : '';
    const cloudTargetUni = typeof cloudProfileRaw.targetUniversity === 'string' ? cloudProfileRaw.targetUniversity.trim() : '';
    const cloudTargetScore = typeof cloudProfileRaw.targetScore === 'number' ? cloudProfileRaw.targetScore : undefined;
    const cloudBio = typeof cloudProfileRaw.bio === 'string' ? cloudProfileRaw.bio.trim() : '';

    const cloudProfile: UserProfile = {
      display_name: cloudDisplayName || localData.profile.display_name || authUser.displayName || undefined,
      track_id: VALID_TRACKS.includes(cloudProfileRaw.trackId as CourseTrackId)
        ? (cloudProfileRaw.trackId as CourseTrackId)
        : localData.profile.track_id,
      track_label: String(cloudProfileRaw.trackLabel || localData.profile.track_label),
      subjects: ensureFourSubjects(
        Array.isArray(cloudProfileRaw.subjects) ? (cloudProfileRaw.subjects as SubjectId[]) : localData.profile.subjects,
      ),
      target_exam_date: String(cloudProfileRaw.targetExamDate || localData.profile.target_exam_date),
      target_university: cloudTargetUni || localData.profile.target_university || undefined,
      target_score: cloudTargetScore ?? localData.profile.target_score,
      bio: cloudBio || localData.profile.bio || undefined,
      daily_hours: Number(cloudProfileRaw.dailyHours || localData.profile.daily_hours || 2),
      streak_days: Number(cloudProfileRaw.streakDays ?? 1),
      last_active_date: String(cloudProfileRaw.lastActiveDate || today),
      questions_answered_today: Number(cloudProfileRaw.questionsAnsweredToday ?? 0),
      onboarded: Boolean(cloudProfileRaw.onboarded),
    };

    const adoptLocalTrack = !cloudProfile.onboarded && localData.profile.onboarded;
    const sameDayToday = cloudProfile.last_active_date === today && localData.profile.last_active_date === today;
    const mergedTodayQuestions = sameDayToday
      ? Math.max(cloudProfile.questions_answered_today, localData.profile.questions_answered_today)
      : cloudProfile.last_active_date === today
        ? cloudProfile.questions_answered_today
        : localData.profile.last_active_date === today
          ? localData.profile.questions_answered_today
          : cloudProfile.questions_answered_today;

    const mergedLastActive =
      cloudProfile.last_active_date >= localData.profile.last_active_date
        ? cloudProfile.last_active_date
        : localData.profile.last_active_date;

    mergedProfile = {
      ...(adoptLocalTrack ? localData.profile : cloudProfile),
      display_name: cloudProfile.display_name,
      target_university: cloudProfile.target_university,
      target_score: cloudProfile.target_score,
      bio: cloudProfile.bio,
      streak_days: Math.max(cloudProfile.streak_days, localData.profile.streak_days),
      last_active_date: mergedLastActive,
      questions_answered_today: mergedTodayQuestions,
    };

    if (
      adoptLocalTrack ||
      mergedProfile.streak_days !== cloudProfile.streak_days ||
      mergedProfile.questions_answered_today !== cloudProfile.questions_answered_today ||
      mergedProfile.last_active_date !== cloudProfile.last_active_date ||
      (mergedProfile.display_name || '') !== cloudDisplayName ||
      (mergedProfile.target_university || '') !== cloudTargetUni ||
      mergedProfile.target_score !== cloudTargetScore ||
      (mergedProfile.bio || '') !== cloudBio ||
      cloudProfileRaw.email !== authUser.email
    ) {
      shouldUpdateProfile = true;
    }
  }

  // 2. Merge Topic Progress
  const knownTopicIds = new Set<string>();
  const mergedProgress: Record<string, TopicProgress> = {};
  const topicsToUpload: Array<{ topicId: string; progress: TopicProgress; isNew: boolean }> = [];

  for (const raw of cloudTopicsDocs) {
    const tid = String(raw.topicId || '');
    if (!tid) continue;
    knownTopicIds.add(tid);
    mergedProgress[tid] = {
      status: (raw.status as TopicProgress['status']) || 'in_progress',
      concept_check_best: Number(raw.conceptCheckBest || 0),
      concept_check_total: Number(raw.conceptCheckTotal || 5),
      last_visited_at: String(raw.lastVisitedAt || new Date().toISOString()),
    };
  }

  for (const [tid, localItem] of Object.entries(localData.topicProgress)) {
    const safeTid = sanitizeId(tid);
    const cloudItem = mergedProgress[safeTid];
    if (!cloudItem) {
      mergedProgress[safeTid] = localItem;
      topicsToUpload.push({ topicId: safeTid, progress: localItem, isNew: true });
    } else {
      const nextStatus = mergeStatus(cloudItem.status, localItem.status);
      const nextBest = Math.max(cloudItem.concept_check_best, localItem.concept_check_best);
      const nextTotal = Math.max(cloudItem.concept_check_total, localItem.concept_check_total);
      const nextVisited =
        cloudItem.last_visited_at >= localItem.last_visited_at ? cloudItem.last_visited_at : localItem.last_visited_at;
      if (
        nextStatus !== cloudItem.status ||
        nextBest !== cloudItem.concept_check_best ||
        nextVisited !== cloudItem.last_visited_at
      ) {
        const updated: TopicProgress = {
          status: nextStatus,
          concept_check_best: nextBest,
          concept_check_total: nextTotal,
          last_visited_at: nextVisited,
        };
        mergedProgress[safeTid] = updated;
        topicsToUpload.push({ topicId: safeTid, progress: updated, isNew: false });
      }
    }
  }

  // 3. Merge Error Bank
  const knownErrorIds = new Set<string>();
  const errorMap = new Map<string, ErrorBankItem>();
  const errorsToUpload: Array<{ item: ErrorBankItem; isNew: boolean }> = [];

  for (const raw of cloudErrorDocs) {
    const qid = String(raw.questionId || '');
    if (!qid) continue;
    knownErrorIds.add(qid);
    const opts = (raw.options || {}) as Record<string, string>;
    errorMap.set(qid, {
      question: {
        id: qid,
        subject_id: raw.subjectId as SubjectId,
        topic_id: String(raw.topicId || ''),
        topic_title: String(raw.topicTitle || ''),
        difficulty: (raw.difficulty as 'easy' | 'medium' | 'hard') || 'medium',
        is_concept_check: Boolean(raw.isConceptCheck),
        question_latex: String(raw.questionLatex || ''),
        options: {
          A: String(opts.A || ''),
          B: String(opts.B || ''),
          C: String(opts.C || ''),
          D: String(opts.D || ''),
        },
        correct_option: (raw.correctOption as 'A' | 'B' | 'C' | 'D') || 'A',
        solution_steps: Array.isArray(raw.solutionSteps) ? raw.solutionSteps.map(String) : [],
        common_trap: String(raw.commonTrap || ''),
      },
      wrong_option: (raw.wrongOption as 'A' | 'B' | 'C' | 'D') || 'A',
      correct_streak: Number(raw.correctStreak || 0),
      missed_count: Number(raw.missedCount || 1),
      last_missed_at: String(raw.lastMissedAt || new Date().toISOString()),
    });
  }

  for (const localErr of localData.errorBank) {
    const qid = sanitizeId(localErr.question.id);
    const cloudErr = errorMap.get(qid);
    if (!cloudErr) {
      errorMap.set(qid, localErr);
      errorsToUpload.push({ item: localErr, isNew: true });
    } else if (localErr.last_missed_at > cloudErr.last_missed_at || localErr.missed_count > cloudErr.missed_count) {
      const mergedErr: ErrorBankItem = {
        ...cloudErr,
        wrong_option: localErr.last_missed_at > cloudErr.last_missed_at ? localErr.wrong_option : cloudErr.wrong_option,
        missed_count: Math.max(cloudErr.missed_count, localErr.missed_count),
        correct_streak: Math.min(cloudErr.correct_streak, localErr.correct_streak),
        last_missed_at:
          localErr.last_missed_at > cloudErr.last_missed_at ? localErr.last_missed_at : cloudErr.last_missed_at,
      };
      errorMap.set(qid, mergedErr);
      errorsToUpload.push({ item: mergedErr, isNew: false });
    }
  }
  const mergedErrorBank = Array.from(errorMap.values()).sort((a, b) => b.last_missed_at.localeCompare(a.last_missed_at));

  // 4. Merge CBT Results
  const knownResultIds = new Set<string>();
  const resultMap = new Map<string, CBTResult>();
  const resultsToUpload: CBTResult[] = [];

  for (const raw of cloudResultsDocs) {
    const rid = String(raw.resultId || '');
    if (!rid) continue;
    knownResultIds.add(rid);
    const dur = Number(raw.durationSeconds || 0);
    const totalQ = Math.max(1, Number(raw.totalQuestions || 1));
    const mode = raw.mode as CBTResult['mode'];
    resultMap.set(rid, {
      id: rid,
      mode,
      created_at: String(raw.createdAtIso || new Date().toISOString()),
      duration_seconds: dur,
      total_questions: totalQ,
      correct_count: Number(raw.correctCount || 0),
      scaled_utme_score: typeof raw.scaledUtmeScore === 'number' ? raw.scaledUtmeScore : undefined,
      avg_seconds_per_question: mode !== 'study' && dur > 0 ? Math.max(1, Math.round(dur / totalQ)) : undefined,
      subject_breakdown: Array.isArray(raw.subjectBreakdown)
        ? (raw.subjectBreakdown as CBTResult['subject_breakdown'])
        : [],
      missed_questions: Array.isArray(raw.missedQuestions)
        ? (raw.missedQuestions as CBTResult['missed_questions'])
        : [],
    });
  }

  for (const localRes of localData.cbtResults) {
    const rid = sanitizeId(localRes.id);
    if (!resultMap.has(rid)) {
      resultMap.set(rid, localRes);
      resultsToUpload.push(localRes);
    }
  }
  const mergedResults = Array.from(resultMap.values())
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 25);

  // 5. Merge Study Plan
  let hasStudyPlan = false;
  let mergedTimetable: StudyTimetableResponse | null = localData.timetable;
  let mergedChecks: Record<string, boolean> = localData.timetableChecks;
  let shouldUploadPlan = false;

  const currentCloudPlan = cloudPlanDocs.find((d) => d.planId === 'current') || cloudPlanDocs[0];
  if (currentCloudPlan) {
    hasStudyPlan = true;
    mergedTimetable = {
      summary: String(currentCloudPlan.summary || ''),
      daily_hours: Number(currentCloudPlan.dailyHours || 2),
      weeks: Array.isArray(currentCloudPlan.weeks)
        ? (currentCloudPlan.weeks as StudyTimetableResponse['weeks'])
        : [],
    };
    const cloudChecks =
      currentCloudPlan.checkedTasks && typeof currentCloudPlan.checkedTasks === 'object'
        ? (currentCloudPlan.checkedTasks as Record<string, boolean>)
        : {};
    mergedChecks = { ...cloudChecks };
  } else if (localData.timetable && localData.timetable.weeks.length > 0) {
    shouldUploadPlan = true;
  }

  // 5b. Merge Custom AI Tutorials
  const knownCustomTopicIds = new Set<string>();
  const customTopicMap = new Map<string, SyllabusTopic>();
  const customTopicsToUpload: SyllabusTopic[] = [];

  for (const raw of cloudCustomTopicsDocs) {
    const tid = String(raw.topicId || '');
    if (!tid) continue;
    knownCustomTopicIds.add(tid);
    const subId = VALID_SUBJECTS.includes(raw.subjectId as SubjectId) ? (raw.subjectId as SubjectId) : 'physics';
    customTopicMap.set(tid, {
      topic_id: tid,
      subject_id: subId,
      topic_number: Math.max(1, Number(raw.topicNumber || 1)),
      module: String(raw.module || 'Custom AI Tutorials'),
      title: String(raw.title || 'Custom Topic'),
      subtopics: Array.isArray(raw.subtopics) ? raw.subtopics.map(String) : [],
      objectives: Array.isArray(raw.objectives) ? raw.objectives.map(String) : [],
      summary_notes: typeof raw.summaryNotes === 'string' && raw.summaryNotes.trim() ? raw.summaryNotes : undefined,
      is_custom: true,
      created_at: String(raw.createdAtIso || new Date().toISOString()),
    });
  }

  for (const localCustom of localData.customTopics || []) {
    const tid = sanitizeId(localCustom.topic_id);
    if (!customTopicMap.has(tid)) {
      const normalized = { ...localCustom, topic_id: tid, is_custom: true };
      customTopicMap.set(tid, normalized);
      customTopicsToUpload.push(normalized);
    }
  }

  const mergedCustomTopics = Array.from(customTopicMap.values()).sort((a, b) =>
    (b.created_at || '').localeCompare(a.created_at || ''),
  );

  // 5c. Merge Generated CBT Question Bank
  const knownGeneratedIds = new Set<string>();
  const mergedGeneratedBank: Partial<Record<SubjectId, QuestionItem[]>> = {};
  const generatedIdsBySub = new Map<SubjectId, Set<string>>();
  const generatedToUpload: QuestionItem[] = [];

  const pushGeneratedToMerged = (q: QuestionItem) => {
    const sub = VALID_SUBJECTS.includes(q.subject_id) ? q.subject_id : 'physics';
    if (!generatedIdsBySub.has(sub)) generatedIdsBySub.set(sub, new Set());
    const seen = generatedIdsBySub.get(sub)!;
    const qid = sanitizeId(q.id);
    if (!qid || seen.has(qid)) return;
    seen.add(qid);
    const list = mergedGeneratedBank[sub] || [];
    if (list.length < 120) {
      mergedGeneratedBank[sub] = [...list, { ...q, id: qid, subject_id: sub }];
    }
  };

  for (const raw of cloudGeneratedDocs) {
    const qid = String(raw.questionId || '');
    if (!qid) continue;
    knownGeneratedIds.add(qid);
    pushGeneratedToMerged(parseQuestionFromDoc(raw));
  }

  for (const sub of VALID_SUBJECTS) {
    const localList = (localData.generatedBank?.[sub] || []).slice(0, 15);
    for (const q of localList) {
      const qid = sanitizeId(q.id);
      if (!knownGeneratedIds.has(qid) && !(generatedIdsBySub.get(sub)?.has(qid))) {
        generatedToUpload.push({ ...q, id: qid, subject_id: sub });
      }
      pushGeneratedToMerged({ ...q, id: qid, subject_id: sub });
    }
  }

  // 5d. Merge Question Bookmarks
  const knownBookmarkIds = new Set<string>();
  const bookmarkMap = new Map<string, BookmarkedQuestion>();
  const bookmarksToUpload: BookmarkedQuestion[] = [];

  for (const raw of cloudBookmarksDocs) {
    const qid = String(raw.questionId || '');
    if (!qid) continue;
    knownBookmarkIds.add(qid);
    bookmarkMap.set(qid, {
      question: parseQuestionFromDoc(raw),
      bookmarked_at: String(raw.bookmarkedAtIso || new Date().toISOString()),
      note: typeof raw.note === 'string' && raw.note.trim() ? raw.note : undefined,
    });
  }

  for (const localBm of localData.bookmarks || []) {
    const qid = sanitizeId(localBm.question.id);
    if (!bookmarkMap.has(qid)) {
      const normalized: BookmarkedQuestion = {
        ...localBm,
        question: { ...localBm.question, id: qid },
      };
      bookmarkMap.set(qid, normalized);
      bookmarksToUpload.push(normalized);
    }
  }

  const mergedBookmarks = Array.from(bookmarkMap.values()).sort((a, b) =>
    b.bookmarked_at.localeCompare(a.bookmarked_at),
  );

  // 6. Commit profile & merged local changes atomically in batches (parent created first!)
  const userRef = doc(db, 'users', uid);
  try {
    if (!cloudProfileRaw) {
      await setDoc(userRef, {
        ...buildProfilePayload(uid, mergedProfile, authUser),
        createdAt: serverTimestamp(),
      });
    } else if (shouldUpdateProfile) {
      await updateDoc(userRef, buildProfilePayload(uid, mergedProfile, authUser));
    }
  } catch (error) {
    handleFirestoreError(error, cloudProfileRaw ? OperationType.UPDATE : OperationType.CREATE, userPath);
  }

  // Batch remaining subcollection writes (<= 400 ops per batch)
  const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  for (const t of topicsToUpload) {
    const ref = doc(db, 'users', uid, 'topicProgress', t.topicId);
    const payload = buildTopicProgressPayload(uid, t.topicId, t.progress);
    if (t.isNew) {
      ops.push((b) => b.set(ref, { ...payload, createdAt: serverTimestamp() }));
      knownTopicIds.add(t.topicId);
    } else {
      ops.push((b) => b.update(ref, payload));
    }
  }

  for (const e of errorsToUpload) {
    const qid = sanitizeId(e.item.question.id);
    const ref = doc(db, 'users', uid, 'errorBank', qid);
    const payload = buildErrorBankPayload(uid, e.item);
    if (e.isNew) {
      ops.push((b) => b.set(ref, { ...payload, createdAt: serverTimestamp() }));
      knownErrorIds.add(qid);
    } else {
      ops.push((b) => b.update(ref, payload));
    }
  }

  for (const r of resultsToUpload.slice(0, 20)) {
    const rid = sanitizeId(r.id);
    const ref = doc(db, 'users', uid, 'cbtResults', rid);
    ops.push((b) => b.set(ref, buildCBTResultPayload(uid, r)));
    knownResultIds.add(rid);
  }

  for (const ct of customTopicsToUpload.slice(0, 50)) {
    const tid = sanitizeId(ct.topic_id);
    const ref = doc(db, 'users', uid, 'customTopics', tid);
    ops.push((b) => b.set(ref, { ...buildCustomTopicPayload(uid, ct), createdAt: serverTimestamp() }));
    knownCustomTopicIds.add(tid);
  }

  for (const gq of generatedToUpload.slice(0, 60)) {
    const qid = sanitizeId(gq.id);
    const ref = doc(db, 'users', uid, 'generatedQuestions', qid);
    ops.push((b) => b.set(ref, { ...buildGeneratedQuestionPayload(uid, gq), createdAt: serverTimestamp() }));
    knownGeneratedIds.add(qid);
  }

  for (const bm of bookmarksToUpload.slice(0, 80)) {
    const qid = sanitizeId(bm.question.id);
    const ref = doc(db, 'users', uid, 'bookmarks', qid);
    ops.push((b) => b.set(ref, { ...buildBookmarkPayload(uid, bm), createdAt: serverTimestamp() }));
    knownBookmarkIds.add(qid);
  }

  if (shouldUploadPlan && mergedTimetable) {
    const planRef = doc(db, 'users', uid, 'studyPlan', 'current');
    ops.push((b) =>
      b.set(planRef, {
        ...buildStudyPlanPayload(uid, mergedTimetable!, mergedChecks),
        createdAt: serverTimestamp(),
      }),
    );
    hasStudyPlan = true;
  }

  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    for (const apply of ops.slice(i, i + 400)) {
      apply(batch);
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }

  return {
    profile: mergedProfile,
    topicProgress: mergedProgress,
    errorBank: mergedErrorBank,
    cbtResults: mergedResults,
    timetable: mergedTimetable,
    timetableChecks: mergedChecks,
    customTopics: mergedCustomTopics,
    generatedBank: mergedGeneratedBank,
    bookmarks: mergedBookmarks,
    syncState: {
      profileExists: true,
      knownTopicIds,
      knownErrorIds,
      knownResultIds,
      knownCustomTopicIds,
      knownGeneratedIds,
      knownBookmarkIds,
      hasStudyPlan,
    },
  };
}

async function ensureUserProfileExists(
  uid: string,
  profile: UserProfile | undefined,
  syncState: CloudSyncSessionState,
): Promise<void> {
  if (syncState.profileExists) return;
  const userRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      syncState.profileExists = true;
      return;
    }
    const fallbackProfile: UserProfile = profile || {
      track_id: 'medicine',
      track_label: 'Medicine, Nursing & Medical Sciences',
      subjects: ['english', 'biology', 'chemistry', 'physics'],
      target_exam_date: '2027-04-15',
      daily_hours: 2,
      streak_days: 1,
      last_active_date: new Date().toISOString().slice(0, 10),
      questions_answered_today: 0,
      onboarded: false,
    };
    await setDoc(userRef, {
      ...buildProfilePayload(uid, fallbackProfile),
      createdAt: serverTimestamp(),
    });
    syncState.profileExists = true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function syncProfileToCloud(
  authUser: User,
  profile: UserProfile,
  syncState: CloudSyncSessionState,
): Promise<void> {
  const uid = authUser.uid;
  const path = `users/${uid}`;
  const payload = buildProfilePayload(uid, profile, authUser);
  try {
    if (!syncState.profileExists) {
      await setDoc(doc(db, 'users', uid), { ...payload, createdAt: serverTimestamp() });
      syncState.profileExists = true;
    } else {
      await updateDoc(doc(db, 'users', uid), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncTopicProgressToCloud(
  uid: string,
  topicId: string,
  progress: TopicProgress,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  await ensureUserProfileExists(uid, profile, syncState);
  const safeTid = sanitizeId(topicId);
  const path = `users/${uid}/topicProgress/${safeTid}`;
  const ref = doc(db, 'users', uid, 'topicProgress', safeTid);
  const payload = buildTopicProgressPayload(uid, safeTid, progress);
  try {
    if (syncState.knownTopicIds.has(safeTid)) {
      await updateDoc(ref, {
        status: payload.status,
        conceptCheckBest: payload.conceptCheckBest,
        conceptCheckTotal: payload.conceptCheckTotal,
        lastVisitedAt: payload.lastVisitedAt,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      syncState.knownTopicIds.add(safeTid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncErrorBankItemToCloud(
  uid: string,
  item: ErrorBankItem,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  await ensureUserProfileExists(uid, profile, syncState);
  const safeQid = sanitizeId(item.question.id);
  const path = `users/${uid}/errorBank/${safeQid}`;
  const ref = doc(db, 'users', uid, 'errorBank', safeQid);
  const payload = buildErrorBankPayload(uid, item);
  try {
    if (syncState.knownErrorIds.has(safeQid)) {
      await updateDoc(ref, {
        topicTitle: payload.topicTitle,
        solutionSteps: payload.solutionSteps,
        commonTrap: payload.commonTrap,
        wrongOption: payload.wrongOption,
        correctStreak: payload.correctStreak,
        missedCount: payload.missedCount,
        lastMissedAt: payload.lastMissedAt,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      syncState.knownErrorIds.add(safeQid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeErrorBankItemFromCloud(
  uid: string,
  questionId: string,
  syncState: CloudSyncSessionState,
): Promise<void> {
  const safeQid = sanitizeId(questionId);
  const path = `users/${uid}/errorBank/${safeQid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'errorBank', safeQid));
    syncState.knownErrorIds.delete(safeQid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCBTResultToCloud(
  uid: string,
  result: CBTResult,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  const safeRid = sanitizeId(result.id);
  if (syncState.knownResultIds.has(safeRid)) return;
  await ensureUserProfileExists(uid, profile, syncState);
  const path = `users/${uid}/cbtResults/${safeRid}`;
  try {
    await setDoc(doc(db, 'users', uid, 'cbtResults', safeRid), buildCBTResultPayload(uid, result));
    syncState.knownResultIds.add(safeRid);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveStudyPlanToCloud(
  uid: string,
  timetable: StudyTimetableResponse,
  checkedTasks: Record<string, boolean>,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  await ensureUserProfileExists(uid, profile, syncState);
  const path = `users/${uid}/studyPlan/current`;
  const ref = doc(db, 'users', uid, 'studyPlan', 'current');
  const payload = buildStudyPlanPayload(uid, timetable, checkedTasks);
  try {
    if (syncState.hasStudyPlan) {
      await updateDoc(ref, {
        summary: payload.summary,
        dailyHours: payload.dailyHours,
        weeks: payload.weeks,
        checkedTasks: payload.checkedTasks,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      syncState.hasStudyPlan = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleStudyTaskInCloud(
  uid: string,
  checkedTasks: Record<string, boolean>,
  syncState: CloudSyncSessionState,
): Promise<void> {
  if (!syncState.hasStudyPlan) return;
  const safeChecks: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(checkedTasks).slice(0, 100)) {
    safeChecks[k.slice(0, 40)] = Boolean(v);
  }
  const path = `users/${uid}/studyPlan/current`;
  try {
    await updateDoc(doc(db, 'users', uid, 'studyPlan', 'current'), {
      checkedTasks: safeChecks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveFlaggedIssueToCloud(uid: string, issue: FlaggedIssue): Promise<void> {
  const safeId = sanitizeId(issue.id);
  const path = `flaggedIssues/${safeId}`;
  try {
    await setDoc(doc(db, 'flaggedIssues', safeId), {
      issueId: safeId,
      reporterId: uid,
      questionId: sanitizeId(issue.question_id),
      subjectId: VALID_SUBJECTS.includes(issue.subject_id) ? issue.subject_id : 'physics',
      note: (issue.note || 'Reported by student').slice(0, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncCustomTopicToCloud(
  uid: string,
  topic: SyllabusTopic,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  await ensureUserProfileExists(uid, profile, syncState);
  const safeTid = sanitizeId(topic.topic_id);
  const path = `users/${uid}/customTopics/${safeTid}`;
  const ref = doc(db, 'users', uid, 'customTopics', safeTid);
  const payload = buildCustomTopicPayload(uid, topic);
  try {
    if (syncState.knownCustomTopicIds.has(safeTid)) {
      const updatePayload: Record<string, unknown> = {
        title: payload.title,
        subtopics: payload.subtopics,
        objectives: payload.objectives,
        updatedAt: payload.updatedAt,
      };
      if (typeof payload.summaryNotes === 'string') {
        updatePayload.summaryNotes = payload.summaryNotes;
      }
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      syncState.knownCustomTopicIds.add(safeTid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCustomTopicFromCloud(
  uid: string,
  topicId: string,
  syncState: CloudSyncSessionState,
): Promise<void> {
  const safeTid = sanitizeId(topicId);
  const path = `users/${uid}/customTopics/${safeTid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'customTopics', safeTid));
    syncState.knownCustomTopicIds.delete(safeTid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncGeneratedQuestionsToCloud(
  uid: string,
  questions: QuestionItem[],
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  const fresh = questions.filter((q) => !syncState.knownGeneratedIds.has(sanitizeId(q.id))).slice(0, 25);
  if (fresh.length === 0) return;
  await ensureUserProfileExists(uid, profile, syncState);
  const batch = writeBatch(db);
  for (const q of fresh) {
    const safeQid = sanitizeId(q.id);
    const ref = doc(db, 'users', uid, 'generatedQuestions', safeQid);
    batch.set(ref, { ...buildGeneratedQuestionPayload(uid, q), createdAt: serverTimestamp() });
    syncState.knownGeneratedIds.add(safeQid);
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/generatedQuestions`);
  }
}

export async function syncBookmarkToCloud(
  uid: string,
  bm: BookmarkedQuestion,
  syncState: CloudSyncSessionState,
  profile?: UserProfile,
): Promise<void> {
  await ensureUserProfileExists(uid, profile, syncState);
  const safeQid = sanitizeId(bm.question.id);
  const path = `users/${uid}/bookmarks/${safeQid}`;
  const ref = doc(db, 'users', uid, 'bookmarks', safeQid);
  const payload = buildBookmarkPayload(uid, bm);
  try {
    if (syncState.knownBookmarkIds.has(safeQid)) {
      const updatePayload: Record<string, unknown> = {
        bookmarkedAtIso: payload.bookmarkedAtIso,
        updatedAt: payload.updatedAt,
      };
      if (typeof payload.note === 'string') {
        updatePayload.note = payload.note;
      }
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      syncState.knownBookmarkIds.add(safeQid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeBookmarkFromCloud(
  uid: string,
  questionId: string,
  syncState: CloudSyncSessionState,
): Promise<void> {
  const safeQid = sanitizeId(questionId);
  const path = `users/${uid}/bookmarks/${safeQid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', safeQid));
    syncState.knownBookmarkIds.delete(safeQid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

