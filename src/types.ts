export type SubjectId =
  | 'english'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'agric'
  | 'computer'
  | 'geography';

export type CourseTrackId = 'medicine' | 'engineering' | 'computer_science' | 'custom';

export type SimulationId =
  | 'projectile_motion'
  | 'ohms_law'
  | 'acid_base_ph'
  | 'wave_motion'
  | 'quadratic_parabola'
  | 'osmosis_cell'
  | 'ideal_gas_law'
  | 'optics_lens'
  | 'linear_coordinate';

export interface SyllabusTopic {
  topic_id: string;
  subject_id: SubjectId;
  topic_number: number;
  module: string;
  title: string;
  subtopics: string[];
  objectives: string[];
  summary_notes?: string;
  key_concepts?: string[];
  exam_focus?: string;
  recommended_simulation?: SimulationId;
  is_custom?: boolean;
  created_at?: string;
}

export interface CoreSection {
  heading: string;
  explanation_markdown: string;
  key_formula_latex?: string;
}

export interface WorkedExampleStandard {
  level: 'Level 1: Warm-Up' | 'Level 2: JAMB Twist';
  problem: string;
  given: string;
  formula: string;
  steps: string[];
  final_answer: string;
}

export interface WorkedExampleInteractive {
  level: 'Level 3: Your Turn (Interactive)';
  problem: string;
  given: string;
  formula: string;
  guided_steps: string[];
  missing_step_prompt: string;
  expected_answer_text: string;
  acceptable_answers?: string[];
  full_final_explanation: string;
}

export type WorkedExample = WorkedExampleStandard | WorkedExampleInteractive;

export interface QuestionItem {
  id: string;
  subject_id: SubjectId;
  topic_id: string;
  topic_title?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  is_concept_check: boolean;
  question_latex: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correct_option: 'A' | 'B' | 'C' | 'D';
  solution_steps: string[];
  common_trap: string;
}

export interface LessonContent {
  topic_id: string;
  subject_id: SubjectId;
  title: string;
  prerequisite_check: string;
  intuition_analogy: string;
  core_sections: CoreSection[];
  worked_examples: WorkedExample[];
  jamb_traps: string[];
  memory_hook: string;
  recommended_simulation?: SimulationId;
  questions: QuestionItem[];
  generated_by_ai?: boolean;
  schema_version?: number;
}

export type TopicStatus = 'not_started' | 'in_progress' | 'mastered';

export interface TopicProgress {
  status: TopicStatus;
  concept_check_best: number;
  concept_check_total: number;
  last_visited_at: string;
}

export interface ErrorBankItem {
  question: QuestionItem;
  wrong_option: 'A' | 'B' | 'C' | 'D';
  correct_streak: number;
  missed_count: number;
  last_missed_at: string;
}

export interface BookmarkedQuestion {
  question: QuestionItem;
  bookmarked_at: string;
  note?: string;
}

export type CBTMode = 'study' | 'topic_sprint' | 'subject_drill' | 'full_utme' | 'error_bank' | 'bookmarks';

export interface CBTResult {
  id: string;
  mode: CBTMode;
  created_at: string;
  duration_seconds: number;
  total_questions: number;
  correct_count: number;
  scaled_utme_score?: number;
  avg_seconds_per_question?: number;
  subject_breakdown: Array<{
    subject_id: SubjectId;
    subject_name: string;
    correct: number;
    total: number;
    scaled_100: number;
    avg_seconds?: number;
  }>;
  missed_questions: Array<{
    question: QuestionItem;
    selected_option: 'A' | 'B' | 'C' | 'D' | null;
  }>;
  tested_question_ids?: string[];
}

export interface StudyTimetableWeek {
  week_number: number;
  focus_theme: string;
  daily_plan: Array<{
    day: string;
    subject: string;
    topic: string;
    activity: string;
    minutes: number;
  }>;
}

export interface StudyTimetableResponse {
  summary: string;
  daily_hours: number;
  weeks: StudyTimetableWeek[];
}

export type TutorMode = 'beginner' | 'coach' | 'speed';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  image_preview?: string;
  mode?: TutorMode;
  cached?: boolean;
  streaming?: boolean;
  isError?: boolean;
  retryText?: string;
  retryQuickAction?: string;
  retryImage?: {
    base64: string;
    mimeType: string;
    preview: string;
  };
}

export interface UserProfile {
  display_name?: string;
  target_university?: string;
  target_score?: number;
  bio?: string;
  track_id: CourseTrackId;
  track_label: string;
  subjects: SubjectId[]; // Always length 4, with 'english' first
  target_exam_date: string;
  daily_hours: number;
  streak_days: number;
  last_active_date: string;
  questions_answered_today: number;
  onboarded: boolean;
}

export interface FlaggedIssue {
  id: string;
  question_id: string;
  subject_id: SubjectId;
  note: string;
  created_at: string;
}

export interface QuizChallenge {
  challengeId: string;
  creatorUid: string;
  creatorName: string;
  title: string;
  subjectId: SubjectId | 'mixed';
  mode: 'topic_sprint' | 'subject_drill' | 'full_utme';
  timeLimitSeconds: number;
  questionCount: number;
  questions: QuestionItem[];
  createdAtIso?: string;
}

export interface ChallengeAttempt {
  attemptId: string;
  challengeId: string;
  playerUid: string;
  playerName: string;
  photoURL?: string;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  submittedAtIso?: string;
}
