import type {
  BookmarkedQuestion,
  CBTResult,
  CourseTrackId,
  ErrorBankItem,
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

export interface StudentBackupPayload {
  app: 'I-Teach';
  version: 1;
  exportedAt: string;
  data: {
    profile: UserProfile;
    topicProgress: Record<string, TopicProgress>;
    errorBank: ErrorBankItem[];
    cbtResults: CBTResult[];
    timetable: StudyTimetableResponse | null;
    timetableChecks: Record<string, boolean>;
    customTopics: SyllabusTopic[];
    bookmarks: BookmarkedQuestion[];
  };
}

export function buildStudentBackupPayload(data: StudentBackupPayload['data']): StudentBackupPayload {
  return {
    app: 'I-Teach',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      profile: data.profile,
      topicProgress: data.topicProgress,
      errorBank: data.errorBank,
      cbtResults: data.cbtResults.slice(0, 50),
      timetable: data.timetable,
      timetableChecks: data.timetableChecks,
      customTopics: data.customTopics.slice(0, 100),
      bookmarks: data.bookmarks.slice(0, 150),
    },
  };
}

export function downloadBackupJson(payload: StudentBackupPayload): string {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `iteach-backup-${dateStamp}.json`;
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return filename;
}

function sanitizeQuestion(raw: unknown): QuestionItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const opts = (obj.options && typeof obj.options === 'object' ? obj.options : {}) as Record<string, unknown>;
  const sub = VALID_SUBJECTS.includes(obj.subject_id as SubjectId) ? (obj.subject_id as SubjectId) : 'physics';
  const correctOpt = (['A', 'B', 'C', 'D'].includes(String(obj.correct_option))
    ? obj.correct_option
    : 'A') as QuestionItem['correct_option'];

  return {
    id: String(obj.id || `q_${Math.random().toString(36).slice(2, 8)}`).slice(0, 128),
    subject_id: sub,
    topic_id: String(obj.topic_id || 'topic').slice(0, 128),
    topic_title: typeof obj.topic_title === 'string' ? obj.topic_title.slice(0, 200) : '',
    difficulty: (['easy', 'medium', 'hard'].includes(String(obj.difficulty))
      ? obj.difficulty
      : 'medium') as QuestionItem['difficulty'],
    is_concept_check: Boolean(obj.is_concept_check),
    question_latex: String(obj.question_latex || 'Question').slice(0, 6000),
    options: {
      A: String(opts.A || '').slice(0, 1000),
      B: String(opts.B || '').slice(0, 1000),
      C: String(opts.C || '').slice(0, 1000),
      D: String(opts.D || '').slice(0, 1000),
    },
    correct_option: correctOpt,
    solution_steps: Array.isArray(obj.solution_steps)
      ? obj.solution_steps.slice(0, 15).map((s) => String(s).slice(0, 1000))
      : [],
    common_trap: String(obj.common_trap || '').slice(0, 1000),
  };
}

export function parseAndSanitizeBackupJson(rawText: string): StudentBackupPayload['data'] {
  const parsed = JSON.parse(rawText) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object' || parsed.app !== 'I-Teach' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('This file is not a valid I-Teach JSON backup.');
  }

  const rawData = parsed.data as Record<string, unknown>;
  const rawProfile = (rawData.profile && typeof rawData.profile === 'object' ? rawData.profile : {}) as Record<
    string,
    unknown
  >;

  const rawSubjects = Array.isArray(rawProfile.subjects)
    ? rawProfile.subjects.filter((s): s is SubjectId => VALID_SUBJECTS.includes(s as SubjectId))
    : [];
  const normalizedSubs: SubjectId[] = ['english', ...rawSubjects.filter((s) => s !== 'english')];
  for (const fallback of ['biology', 'chemistry', 'physics', 'mathematics'] as SubjectId[]) {
    if (normalizedSubs.length >= 4) break;
    if (!normalizedSubs.includes(fallback)) normalizedSubs.push(fallback);
  }

  const today = new Date().toISOString().slice(0, 10);
  const profile: UserProfile = {
    display_name: typeof rawProfile.display_name === 'string' ? rawProfile.display_name.trim().slice(0, 100) || undefined : undefined,
    target_university:
      typeof rawProfile.target_university === 'string'
        ? rawProfile.target_university.trim().slice(0, 120) || undefined
        : undefined,
    target_score:
      typeof rawProfile.target_score === 'number' && Number.isFinite(rawProfile.target_score)
        ? Math.min(400, Math.max(100, Math.trunc(rawProfile.target_score)))
        : undefined,
    bio: typeof rawProfile.bio === 'string' ? rawProfile.bio.trim().slice(0, 300) || undefined : undefined,
    track_id: VALID_TRACKS.includes(rawProfile.track_id as CourseTrackId)
      ? (rawProfile.track_id as CourseTrackId)
      : 'medicine',
    track_label: String(rawProfile.track_label || 'Medicine, Nursing & Medical Sciences').slice(0, 120),
    subjects: normalizedSubs.slice(0, 4),
    target_exam_date:
      typeof rawProfile.target_exam_date === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(rawProfile.target_exam_date)
        ? rawProfile.target_exam_date
        : '2027-04-15',
    daily_hours: Math.min(12, Math.max(0.5, Number(rawProfile.daily_hours) || 2)),
    streak_days: Math.min(3650, Math.max(0, Math.trunc(Number(rawProfile.streak_days) || 1))),
    last_active_date:
      typeof rawProfile.last_active_date === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(rawProfile.last_active_date)
        ? rawProfile.last_active_date
        : today,
    questions_answered_today: Math.min(1000, Math.max(0, Math.trunc(Number(rawProfile.questions_answered_today) || 0))),
    onboarded: Boolean(rawProfile.onboarded ?? true),
  };

  const topicProgress: Record<string, TopicProgress> = {};
  if (rawData.topicProgress && typeof rawData.topicProgress === 'object') {
    for (const [k, v] of Object.entries(rawData.topicProgress as Record<string, unknown>).slice(0, 300)) {
      if (!v || typeof v !== 'object') continue;
      const item = v as Record<string, unknown>;
      const status = (['not_started', 'in_progress', 'mastered'].includes(String(item.status))
        ? item.status
        : 'in_progress') as TopicProgress['status'];
      topicProgress[k.slice(0, 128)] = {
        status,
        concept_check_best: Math.min(20, Math.max(0, Math.trunc(Number(item.concept_check_best) || 0))),
        concept_check_total: Math.min(20, Math.max(1, Math.trunc(Number(item.concept_check_total) || 5))),
        last_visited_at: String(item.last_visited_at || new Date().toISOString()).slice(0, 40),
      };
    }
  }

  const errorBank: ErrorBankItem[] = [];
  if (Array.isArray(rawData.errorBank)) {
    for (const rawItem of rawData.errorBank.slice(0, 250)) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as Record<string, unknown>;
      const q = sanitizeQuestion(item.question);
      if (!q) continue;
      errorBank.push({
        question: q,
        wrong_option: (['A', 'B', 'C', 'D'].includes(String(item.wrong_option))
          ? item.wrong_option
          : 'A') as ErrorBankItem['wrong_option'],
        correct_streak: Math.min(10, Math.max(0, Math.trunc(Number(item.correct_streak) || 0))),
        missed_count: Math.min(1000, Math.max(1, Math.trunc(Number(item.missed_count) || 1))),
        last_missed_at: String(item.last_missed_at || new Date().toISOString()).slice(0, 40),
      });
    }
  }

  const cbtResults: CBTResult[] = [];
  if (Array.isArray(rawData.cbtResults)) {
    for (const rawRes of rawData.cbtResults.slice(0, 30)) {
      if (!rawRes || typeof rawRes !== 'object') continue;
      const r = rawRes as Record<string, unknown>;
      const mode = (['study', 'topic_sprint', 'subject_drill', 'full_utme', 'error_bank', 'bookmarks'].includes(
        String(r.mode),
      )
        ? r.mode
        : 'subject_drill') as CBTResult['mode'];
      const totalQ = Math.min(200, Math.max(1, Math.trunc(Number(r.total_questions) || 1)));
      const correctC = Math.min(totalQ, Math.max(0, Math.trunc(Number(r.correct_count) || 0)));
      const breakdown = Array.isArray(r.subject_breakdown)
        ? (r.subject_breakdown as Array<Record<string, unknown>>).slice(0, 8).map((b) => ({
            subject_id: VALID_SUBJECTS.includes(b.subject_id as SubjectId) ? (b.subject_id as SubjectId) : 'physics',
            subject_name: String(b.subject_name || 'Subject').slice(0, 80),
            correct: Math.max(0, Math.trunc(Number(b.correct) || 0)),
            total: Math.max(0, Math.trunc(Number(b.total) || 0)),
            scaled_100: Math.min(100, Math.max(0, Math.trunc(Number(b.scaled_100) || 0))),
            avg_seconds: typeof b.avg_seconds === 'number' ? Math.max(1, Math.round(b.avg_seconds)) : undefined,
          }))
        : [];
      const missedQ = Array.isArray(r.missed_questions)
        ? (r.missed_questions as Array<Record<string, unknown>>)
            .slice(0, 40)
            .map((m) => {
              const q = sanitizeQuestion(m.question);
              if (!q) return null;
              return {
                question: q,
                selected_option: (['A', 'B', 'C', 'D'].includes(String(m.selected_option))
                  ? m.selected_option
                  : null) as 'A' | 'B' | 'C' | 'D' | null,
              };
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
        : [];

      cbtResults.push({
        id: String(r.id || `cbt_${Date.now()}`).slice(0, 128),
        mode,
        created_at: String(r.created_at || new Date().toISOString()).slice(0, 40),
        duration_seconds: Math.min(20000, Math.max(0, Math.trunc(Number(r.duration_seconds) || 0))),
        total_questions: totalQ,
        correct_count: correctC,
        scaled_utme_score:
          typeof r.scaled_utme_score === 'number' ? Math.min(400, Math.max(0, Math.trunc(r.scaled_utme_score))) : undefined,
        avg_seconds_per_question:
          typeof r.avg_seconds_per_question === 'number' ? Math.max(1, Math.round(r.avg_seconds_per_question)) : undefined,
        subject_breakdown: breakdown,
        missed_questions: missedQ,
      });
    }
  }

  const timetable =
    rawData.timetable &&
    typeof rawData.timetable === 'object' &&
    Array.isArray((rawData.timetable as Record<string, unknown>).weeks)
      ? (rawData.timetable as StudyTimetableResponse)
      : null;

  const timetableChecks: Record<string, boolean> = {};
  if (rawData.timetableChecks && typeof rawData.timetableChecks === 'object') {
    for (const [k, v] of Object.entries(rawData.timetableChecks as Record<string, unknown>).slice(0, 150)) {
      timetableChecks[k.slice(0, 40)] = Boolean(v);
    }
  }

  const customTopics: SyllabusTopic[] = [];
  if (Array.isArray(rawData.customTopics)) {
    for (const rawTopic of rawData.customTopics.slice(0, 80)) {
      if (!rawTopic || typeof rawTopic !== 'object') continue;
      const t = rawTopic as Record<string, unknown>;
      const sub = VALID_SUBJECTS.includes(t.subject_id as SubjectId) ? (t.subject_id as SubjectId) : 'physics';
      customTopics.push({
        topic_id: String(t.topic_id || `custom_${sub}_${Date.now()}`).slice(0, 128),
        subject_id: sub,
        topic_number: Math.max(1, Math.trunc(Number(t.topic_number) || 1)),
        module: String(t.module || 'Custom AI Tutorials').slice(0, 120),
        title: String(t.title || 'Custom Topic').slice(0, 140),
        subtopics: Array.isArray(t.subtopics) ? t.subtopics.slice(0, 10).map((s) => String(s).slice(0, 200)) : [],
        objectives: Array.isArray(t.objectives) ? t.objectives.slice(0, 10).map((o) => String(o).slice(0, 300)) : [],
        summary_notes: typeof t.summary_notes === 'string' ? t.summary_notes.slice(0, 1000) : undefined,
        is_custom: true,
        created_at: String(t.created_at || new Date().toISOString()).slice(0, 40),
      });
    }
  }

  const bookmarks: BookmarkedQuestion[] = [];
  if (Array.isArray(rawData.bookmarks)) {
    for (const rawBm of rawData.bookmarks.slice(0, 150)) {
      if (!rawBm || typeof rawBm !== 'object') continue;
      const bm = rawBm as Record<string, unknown>;
      const q = sanitizeQuestion(bm.question);
      if (!q) continue;
      bookmarks.push({
        question: q,
        bookmarked_at: String(bm.bookmarked_at || new Date().toISOString()).slice(0, 40),
        note: typeof bm.note === 'string' ? bm.note.slice(0, 300) : undefined,
      });
    }
  }

  return {
    profile,
    topicProgress,
    errorBank,
    cbtResults,
    timetable,
    timetableChecks,
    customTopics,
    bookmarks,
  };
}

export async function shareOrCopyLink(params: {
  title: string;
  text: string;
  url: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: params.url,
      });
      return 'shared';
    }
  } catch (err) {
    // User dismissed native share sheet — fall through to clipboard
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'failed';
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(params.url);
      return 'copied';
    }
  } catch {
    // Ignore clipboard denial
  }

  return 'failed';
}
