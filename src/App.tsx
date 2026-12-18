import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Cloud,
  FileText,
  Flame,
  FlaskConical,
  FunctionSquare,
  GraduationCap,
  Layers,
  LogIn,
  LogOut,
  Moon,
  Play,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  User as UserIcon,
  Volume2,
} from 'lucide-react';
import { MathText } from './components/MathText';
import type {
  BookmarkedQuestion,
  CBTMode,
  CBTResult,
  CourseTrackId,
  ErrorBankItem,
  FlaggedIssue,
  LessonContent,
  QuestionItem,
  StudyTimetableResponse,
  SubjectId,
  SyllabusTopic,
  TopicProgress,
  UserProfile,
} from './types';
import { getTopicsForSubject, SUBJECTS, SYLLABUS_TOPICS } from './data/syllabus';
import { SEED_LESSONS } from './data/seedLessons';
import { LandingOnboarding } from './components/LandingOnboarding';
import { AuthModal } from './components/AuthModal';
import { LessonViewer } from './components/LessonViewer';
import { AITutorDrawer } from './components/AITutorDrawer';
import { BrandMark } from './components/BrandMark';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { ReadinessAnalytics } from './components/ReadinessAnalytics';
import { PeerLeaderboardView } from './components/PeerLeaderboardView';
import { postJson, postSse } from './utils/api';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  deleteCustomTopicFromCloud,
  loadAndMergeUserData,
  removeBookmarkFromCloud,
  removeErrorBankItemFromCloud,
  saveCBTResultToCloud,
  saveFlaggedIssueToCloud,
  saveStudyPlanToCloud,
  syncBookmarkToCloud,
  syncCustomTopicToCloud,
  syncErrorBankItemToCloud,
  syncGeneratedQuestionsToCloud,
  syncProfileToCloud,
  syncTopicProgressToCloud,
  toggleStudyTaskInCloud,
} from './services/userSync';
import type { CloudSyncSessionState } from './services/userSync';
import { resolveStudentDisplayName, upsertLeaderboardEntry } from './services/leaderboardService';

// Lazy-load secondary workspace views so Landing & Dashboard paint immediately
const CBTSimulator = lazy(() =>
  import('./components/CBTSimulator').then((m) => ({ default: m.CBTSimulator })),
);
const ErrorBankView = lazy(() =>
  import('./components/ErrorBankView').then((m) => ({ default: m.ErrorBankView })),
);
const StudyTimetableView = lazy(() =>
  import('./components/StudyTimetableView').then((m) => ({ default: m.StudyTimetableView })),
);
const FormulaCheatSheetView = lazy(() =>
  import('./components/FormulaCheatSheetView').then((m) => ({ default: m.FormulaCheatSheetView })),
);
const ChemistryLabView = lazy(() =>
  import('./components/ChemistryLabView').then((m) => ({ default: m.ChemistryLabView })),
);
const FlashcardsOralView = lazy(() =>
  import('./components/FlashcardsOralView').then((m) => ({ default: m.FlashcardsOralView })),
);
const EnglishStudioView = lazy(() =>
  import('./components/EnglishStudioView').then((m) => ({ default: m.EnglishStudioView })),
);
const StudentProfileView = lazy(() =>
  import('./components/StudentProfileView').then((m) => ({ default: m.StudentProfileView })),
);

type ActiveTab = 'dashboard' | 'syllabus' | 'study_lab' | 'cbt' | 'error_bank' | 'study_plan' | 'profile';
type StudyLabTool = 'formulas' | 'chemistry' | 'flashcards' | 'english';

const STORAGE_KEYS = {
  profile: 'iteach_profile_v1',
  progress: 'iteach_topic_progress_v1',
  lessons: 'iteach_cached_lessons_v1',
  generatedQuestions: 'iteach_generated_questions_v1',
  customTopics: 'iteach_custom_topics_v1',
  bookmarks: 'iteach_bookmarks_v1',
  errorBank: 'iteach_error_bank_v1',
  results: 'iteach_cbt_results_v1',
  timetable: 'iteach_timetable_v1',
  timetableChecks: 'iteach_timetable_checks_v1',
  flags: 'iteach_flagged_issues_v1',
  theme: 'iteach_theme_v1',
  clientId: 'iteach_client_id_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonSafe(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function clearUserLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.profile);
    localStorage.removeItem(STORAGE_KEYS.progress);
    localStorage.removeItem(STORAGE_KEYS.customTopics);
    localStorage.removeItem(STORAGE_KEYS.bookmarks);
    localStorage.removeItem(STORAGE_KEYS.errorBank);
    localStorage.removeItem(STORAGE_KEYS.results);
    localStorage.removeItem(STORAGE_KEYS.timetable);
    localStorage.removeItem(STORAGE_KEYS.timetableChecks);
    localStorage.removeItem(STORAGE_KEYS.flags);
  } catch {
    // Ignore storage errors
  }
}

function getOrCreateClientId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEYS.clientId);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = `stu_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem(STORAGE_KEYS.clientId, created);
    return created;
  } catch {
    return 'stu_local';
  }
}

function makeDefaultProfile(): UserProfile {
  return {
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
}

function createEmptySyncState(): CloudSyncSessionState {
  return {
    profileExists: false,
    knownTopicIds: new Set<string>(),
    knownErrorIds: new Set<string>(),
    knownResultIds: new Set<string>(),
    knownCustomTopicIds: new Set<string>(),
    knownGeneratedIds: new Set<string>(),
    knownBookmarkIds: new Set<string>(),
    hasStudyPlan: false,
  };
}

const ViewLoadingFallback: React.FC = () => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
    <Sparkles className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto animate-pulse" />
    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Loading module…</p>
  </div>
);

export default function App() {
  const [clientId] = useState<string>(() => getOrCreateClientId());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  // Firebase Auth & Cloud Sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const syncStateRef = useRef<CloudSyncSessionState>(createEmptySyncState());

  const [profile, setProfile] = useState<UserProfile>(() => loadJson(STORAGE_KEYS.profile, makeDefaultProfile()));
  const [topicProgress, setTopicProgress] = useState<Record<string, TopicProgress>>(() =>
    loadJson(STORAGE_KEYS.progress, {}),
  );
  const [cachedLessons, setCachedLessons] = useState<Record<string, LessonContent>>(() => ({
    ...SEED_LESSONS,
    ...loadJson<Record<string, LessonContent>>(STORAGE_KEYS.lessons, {}),
  }));
  const [generatedBank, setGeneratedBank] = useState<Partial<Record<SubjectId, QuestionItem[]>>>(() =>
    loadJson(STORAGE_KEYS.generatedQuestions, {}),
  );
  const [customTopics, setCustomTopics] = useState<SyllabusTopic[]>(() =>
    loadJson(STORAGE_KEYS.customTopics, []),
  );
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>(() =>
    loadJson(STORAGE_KEYS.bookmarks, []),
  );
  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.question.id)), [bookmarks]);
  const [errorBank, setErrorBank] = useState<ErrorBankItem[]>(() => loadJson(STORAGE_KEYS.errorBank, []));
  const [cbtResults, setCbtResults] = useState<CBTResult[]>(() => loadJson(STORAGE_KEYS.results, []));
  const [timetable, setTimetable] = useState<StudyTimetableResponse | null>(() => loadJson(STORAGE_KEYS.timetable, null));
  const [timetableChecks, setTimetableChecks] = useState<Record<string, boolean>>(() =>
    loadJson(STORAGE_KEYS.timetableChecks, {}),
  );
  const [, setFlaggedIssues] = useState<FlaggedIssue[]>(() => loadJson(STORAGE_KEYS.flags, []));

  // Refs holding latest state for accurate async sign-in merge & cloud writes
  const stateRef = useRef({
    profile,
    topicProgress,
    errorBank,
    cbtResults,
    timetable,
    timetableChecks,
    customTopics,
    generatedBank,
    bookmarks,
  });
  stateRef.current = {
    profile,
    topicProgress,
    errorBank,
    cbtResults,
    timetable,
    timetableChecks,
    customTopics,
    generatedBank,
    bookmarks,
  };

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [studyLabTool, setStudyLabTool] = useState<StudyLabTool>('formulas');
  const [flashcardsInitialSection, setFlashcardsInitialSection] = useState<'flashcards' | 'oral'>('flashcards');
  const [englishInitialSection, setEnglishInitialSection] = useState<'comprehension' | 'cloze' | 'novel'>('comprehension');
  const [syllabusSubject, setSyllabusSubject] = useState<SubjectId>(profile.subjects[1] || 'physics');
  const [syllabusModuleFilter, setSyllabusModuleFilter] = useState<string>('all');
  const [expandedNotesTopicIds, setExpandedNotesTopicIds] = useState<Record<string, boolean>>({});
  const [syllabusSearch, setSyllabusSearch] = useState('');
  const [syllabusStatusFilter, setSyllabusStatusFilter] = useState<'all' | 'not_started' | 'mastered'>('all');
  const [customCreatorOpen, setCustomCreatorOpen] = useState(false);
  const [customTopicTitle, setCustomTopicTitle] = useState('');
  const [customTopicFocus, setCustomTopicFocus] = useState('');

  const [activeLessonTopic, setActiveLessonTopic] = useState<SyllabusTopic | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonQuestionsLoading, setLessonQuestionsLoading] = useState(false);
  const [generatingMoreLessonQs, setGeneratingMoreLessonQs] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const lessonAbortRef = useRef<AbortController | null>(null);

  const [cbtLaunchConfig, setCbtLaunchConfig] = useState<{ mode?: CBTMode; topic?: SyllabusTopic | null }>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // AI Tutor Drawer state
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorMounted, setTutorMounted] = useState(false);
  const [tutorContext, setTutorContext] = useState<string | undefined>(undefined);
  const [tutorInitialPrompt, setTutorInitialPrompt] = useState<string | undefined>(undefined);
  const [tutorSubjectName, setTutorSubjectName] = useState<string | undefined>(undefined);
  const [tutorRequestId, setTutorRequestId] = useState<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [darkMode]);

  // Persist user data cleanly to local cache
  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.progress, topicProgress);
  }, [topicProgress]);

  useEffect(() => {
    try {
      const dynamicOnly: Record<string, LessonContent> = {};
      for (const [k, v] of Object.entries(cachedLessons)) {
        if (!SEED_LESSONS[k]) dynamicOnly[k] = v;
      }
      localStorage.setItem(STORAGE_KEYS.lessons, JSON.stringify(dynamicOnly));
    } catch {
      // Ignore quota exceeded
    }
  }, [cachedLessons]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.generatedQuestions, generatedBank);
  }, [generatedBank]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.customTopics, customTopics);
  }, [customTopics]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.errorBank, errorBank);
  }, [errorBank]);

  useEffect(() => {
    saveJsonSafe(STORAGE_KEYS.results, cbtResults.slice(0, 20));
  }, [cbtResults]);

  // Listen to Firebase Auth state & accurately load/merge cloud data
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setAuthUser(user);
      setAuthReady(true);

      if (!user) {
        syncStateRef.current = createEmptySyncState();
        setCloudSyncing(false);
        return;
      }

      setCloudSyncing(true);
      try {
        const merged = await loadAndMergeUserData(user, stateRef.current);
        if (!active) return;
        syncStateRef.current = merged.syncState;
        setProfile(merged.profile);
        setTopicProgress(merged.topicProgress);
        setErrorBank(merged.errorBank);
        setCbtResults(merged.cbtResults);
        setTimetable(merged.timetable);
        setTimetableChecks(merged.timetableChecks);
        setCustomTopics(merged.customTopics);
        setGeneratedBank(merged.generatedBank);
        setBookmarks(merged.bookmarks);
        saveJsonSafe(STORAGE_KEYS.timetable, merged.timetable);
        saveJsonSafe(STORAGE_KEYS.timetableChecks, merged.timetableChecks);
        setSyllabusSubject(merged.profile.subjects[1] || merged.profile.subjects[0] || 'physics');
        void upsertLeaderboardEntry(
          user.uid,
          merged.profile,
          merged.cbtResults,
          user.displayName,
          user.email,
          user.photoURL,
        ).catch(() => {});
        const friendly = resolveStudentDisplayName(merged.profile, user.displayName, user.email);
        showToast(`Synced progress for ${friendly}`);
      } catch (err) {
        console.error('Cloud sync failed:', err);
        showToast('Signed in. Local progress kept; cloud sync will retry shortly.');
      } finally {
        if (active) setCloudSyncing(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [showToast]);

  const handleGoogleSignIn = async () => {
    if (authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        const msg = 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and click Continue with Google again.';
        setAuthError(msg);
        showToast(msg);
      } else if (code === 'auth/unauthorized-domain') {
        const msg = 'This domain is not yet authorized in Firebase Authentication > Settings > Authorized domains.';
        setAuthError(msg);
        showToast(msg);
      } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        const msg = 'Could not complete Google sign-in. Please check your connection and try again.';
        setAuthError(msg);
        showToast(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleManualSync = async () => {
    if (!authUser || cloudSyncing) return;
    setCloudSyncing(true);
    setAuthError(null);
    try {
      const merged = await loadAndMergeUserData(authUser, stateRef.current);
      syncStateRef.current = merged.syncState;
      setProfile(merged.profile);
      setTopicProgress(merged.topicProgress);
      setErrorBank(merged.errorBank);
      setCbtResults(merged.cbtResults);
      setTimetable(merged.timetable);
      setTimetableChecks(merged.timetableChecks);
      setCustomTopics(merged.customTopics);
      setGeneratedBank(merged.generatedBank);
      setBookmarks(merged.bookmarks);
      saveJsonSafe(STORAGE_KEYS.timetable, merged.timetable);
      saveJsonSafe(STORAGE_KEYS.timetableChecks, merged.timetableChecks);
      showToast('Cloud progress synced cleanly.');
    } catch {
      setAuthError('Cloud sync could not reach Firestore right now. Local progress is safe.');
    } finally {
      setCloudSyncing(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      syncStateRef.current = createEmptySyncState();
      clearUserLocalStorage();
      const fresh = makeDefaultProfile();
      setProfile(fresh);
      setTopicProgress({});
      setCustomTopics([]);
      setBookmarks([]);
      setErrorBank([]);
      setCbtResults([]);
      setTimetable(null);
      setTimetableChecks({});
      setFlaggedIssues([]);
      setActiveLessonTopic(null);
      setActiveTab('dashboard');
      setAuthError(null);
      showToast('Signed out cleanly from this browser.');
    } catch {
      showToast('Unable to sign out right now.');
    }
  };

  const recordDailyActivity = useCallback(
    (questionsCount = 0) => {
      const today = new Date().toISOString().slice(0, 10);
      const prev = stateRef.current.profile;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextProfile: UserProfile =
        prev.last_active_date === today
          ? {
              ...prev,
              questions_answered_today: prev.questions_answered_today + questionsCount,
            }
          : {
              ...prev,
              streak_days: prev.last_active_date === yesterday ? prev.streak_days + 1 : 1,
              last_active_date: today,
              questions_answered_today: questionsCount,
            };

      setProfile(nextProfile);
      if (authUser) {
        void syncProfileToCloud(authUser, nextProfile, syncStateRef.current).catch(console.error);
      }
    },
    [authUser],
  );

  const handleCompleteTrack = (trackId: CourseTrackId, trackLabel: string, subjects: SubjectId[]) => {
    const nextProfile: UserProfile = {
      ...stateRef.current.profile,
      track_id: trackId,
      track_label: trackLabel,
      subjects,
      onboarded: true,
    };
    setProfile(nextProfile);
    setSyllabusSubject(subjects[1] || subjects[0]);
    setActiveTab('dashboard');
    if (authUser) {
      void syncProfileToCloud(authUser, nextProfile, syncStateRef.current).catch(console.error);
    }
  };

  const handleAddGeneratedQuestions = useCallback(
    (subjectId: SubjectId, questions: QuestionItem[]) => {
      if (!questions || questions.length === 0) return;
      const existing = stateRef.current.generatedBank[subjectId] || [];
      const seenStems = new Set(existing.map((q) => q.question_latex.trim().toLowerCase().slice(0, 90)));
      const seenIds = new Set(existing.map((q) => q.id));
      const freshOnes = questions.filter((q) => {
        const norm = q.question_latex.trim().toLowerCase().slice(0, 90);
        if (seenIds.has(q.id) || seenStems.has(norm)) return false;
        seenIds.add(q.id);
        seenStems.add(norm);
        return true;
      });
      if (freshOnes.length === 0) return;
      setGeneratedBank((prev) => ({
        ...prev,
        [subjectId]: [...freshOnes, ...(prev[subjectId] || [])].slice(0, 120),
      }));
      if (authUser) {
        void syncGeneratedQuestionsToCloud(
          authUser.uid,
          freshOnes,
          syncStateRef.current,
          stateRef.current.profile,
        ).catch(console.error);
      }
    },
    [authUser],
  );

  const openLessonTopic = async (topic: SyllabusTopic, forceRefresh = false) => {
    lessonAbortRef.current?.abort();
    setActiveTab('syllabus');
    setSyllabusSubject(topic.subject_id);
    setActiveLessonTopic(topic);
    setLessonError(null);
    setLessonQuestionsLoading(false);

    if (!stateRef.current.topicProgress[topic.topic_id]) {
      const initialProg: TopicProgress = {
        status: 'in_progress',
        concept_check_best: 0,
        concept_check_total: 5,
        last_visited_at: new Date().toISOString(),
      };
      setTopicProgress((prev) => ({
        ...prev,
        [topic.topic_id]: initialProg,
      }));
      if (authUser) {
        void syncTopicProgressToCloud(
          authUser.uid,
          topic.topic_id,
          initialProg,
          syncStateRef.current,
          stateRef.current.profile,
        ).catch(console.error);
      }
    }

    const cached = cachedLessons[topic.topic_id];
    const isValidCached =
      !forceRefresh &&
      Boolean(cached) &&
      Array.isArray(cached.core_sections) &&
      cached.core_sections.length >= 2 &&
      Array.isArray(cached.worked_examples) &&
      cached.worked_examples.length >= 3 &&
      Array.isArray(cached.questions) &&
      cached.questions.length >= 5 &&
      (Boolean(SEED_LESSONS[topic.topic_id]) || cached.schema_version === 3);

    if (isValidCached) {
      return;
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
      force_refresh: forceRefresh,
      variation_seed: forceRefresh ? `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` : undefined,
      custom_focus: topic.is_custom ? topic.summary_notes : undefined,
      is_custom: Boolean(topic.is_custom),
    };

    const controller = new AbortController();
    lessonAbortRef.current = controller;
    setLessonLoading(true);
    let receivedCore = false;
    let receivedComplete = false;

    try {
      await postSse<{ lesson: LessonContent }>(
        '/api/lessons/generate-stream',
        payload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'core' && data.lesson) {
              receivedCore = true;
              const partial = data.lesson as LessonContent;
              setCachedLessons((prev) => ({ ...prev, [topic.topic_id]: partial }));
              setLessonLoading(false);
              setLessonQuestionsLoading(true);
              return;
            }
            if (eventName === 'complete' && data.lesson) {
              receivedComplete = true;
              const full = data.lesson as LessonContent;
              setCachedLessons((prev) => ({ ...prev, [topic.topic_id]: full }));
              setLessonLoading(false);
              setLessonQuestionsLoading(false);
            }
          },
          onJsonFallback: (data) => {
            if (data.lesson) {
              receivedComplete = true;
              setCachedLessons((prev) => ({ ...prev, [topic.topic_id]: data.lesson }));
              setLessonLoading(false);
              setLessonQuestionsLoading(false);
            }
          },
        },
        { inactivityTimeoutMs: 55_000, signal: controller.signal },
      );

      if (!receivedComplete && !receivedCore) {
        const data = await postJson<{ lesson: LessonContent }>('/api/lessons/generate', payload, {
          timeoutMs: 62_000,
        });
        if (!data.lesson) {
          throw new Error('Could not load lesson.');
        }
        setCachedLessons((prev) => ({ ...prev, [topic.topic_id]: data.lesson }));
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      setLessonError(receivedCore ? null : err instanceof Error ? err.message : 'Unable to generate lesson.');
    } finally {
      if (lessonAbortRef.current === controller) {
        lessonAbortRef.current = null;
      }
      setLessonLoading(false);
      setLessonQuestionsLoading(false);
    }
  };

  const handleGenerateMoreLessonQuestions = async (topic: SyllabusTopic) => {
    if (generatingMoreLessonQs || lessonLoading) return;
    setGeneratingMoreLessonQs(true);
    const existingLesson = cachedLessons[topic.topic_id];
    const avoidStems = (existingLesson?.questions || []).map((q) => q.question_latex).slice(0, 12);

    const payload = {
      subject_id: topic.subject_id,
      subject_name: SUBJECTS[topic.subject_id].name,
      count: 10,
      difficulty: 'mixed',
      focus: topic.title,
      topics: [{ topic_id: topic.topic_id, title: topic.title, subtopics: topic.subtopics.slice(0, 6) }],
      avoid_stems: avoidStems,
    };

    try {
      let generated: QuestionItem[] = [];
      const streamedBatches: QuestionItem[] = [];
      let sseErr: unknown = null;

      try {
        await postSse<{ questions: QuestionItem[] }>(
          '/api/cbt/generate-stream',
          payload,
          {
            onEvent: (eventName, data) => {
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
          { inactivityTimeoutMs: 55_000 },
        );
      } catch (err) {
        sseErr = err;
      }

      if (generated.length === 0 && streamedBatches.length > 0) {
        generated = streamedBatches;
      }

      if (generated.length === 0) {
        if (sseErr) throw sseErr;
        const res = await postJson<{ questions: QuestionItem[] }>('/api/cbt/generate', payload, { timeoutMs: 62_000 });
        generated = res.questions || [];
      }

      if (generated.length === 0) {
        throw new Error('No new questions returned.');
      }

      const tagged: QuestionItem[] = generated.map((q, idx) => ({
        ...q,
        topic_id: topic.topic_id,
        topic_title: topic.title,
        is_concept_check: idx < 5,
      }));

      setCachedLessons((prev) => {
        const cur = prev[topic.topic_id];
        if (!cur) return prev;
        return {
          ...prev,
          [topic.topic_id]: {
            ...cur,
            questions: tagged,
            generated_by_ai: true,
          },
        };
      });
      handleAddGeneratedQuestions(topic.subject_id, tagged);
      showToast(`Generated ${tagged.length} new practice questions for ${topic.title}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to generate new questions right now.');
    } finally {
      setGeneratingMoreLessonQs(false);
    }
  };

  const upsertMissedIntoErrorBank = useCallback(
    (missed: Array<{ question: QuestionItem; wrongOption: 'A' | 'B' | 'C' | 'D' | null }>) => {
      if (missed.length === 0) return;
      const map = new Map(stateRef.current.errorBank.map((item) => [item.question.id, item]));
      const touched: ErrorBankItem[] = [];
      for (const { question, wrongOption } of missed) {
        const existing = map.get(question.id);
        const updatedItem: ErrorBankItem = {
          question,
          wrong_option: wrongOption || existing?.wrong_option || 'A',
          correct_streak: 0,
          missed_count: (existing?.missed_count || 0) + 1,
          last_missed_at: new Date().toISOString(),
        };
        map.set(question.id, updatedItem);
        touched.push(updatedItem);
      }
      const nextList = Array.from(map.values());
      setErrorBank(nextList);

      if (authUser) {
        for (const item of touched) {
          void syncErrorBankItemToCloud(authUser.uid, item, syncStateRef.current, stateRef.current.profile).catch(
            console.error,
          );
        }
      }
    },
    [authUser],
  );

  const handleCompleteConceptCheck = (
    score: number,
    total: number,
    missedItems: Array<{ question: QuestionItem; selectedOption: 'A' | 'B' | 'C' | 'D' | null }>,
  ) => {
    if (!activeLessonTopic) return;
    recordDailyActivity(total);

    const passed = score >= Math.min(4, total);
    const cur = stateRef.current.topicProgress[activeLessonTopic.topic_id];
    const best = Math.max(cur?.concept_check_best || 0, score);
    const status = passed || cur?.status === 'mastered' ? 'mastered' : 'in_progress';
    const nextProg: TopicProgress = {
      status,
      concept_check_best: best,
      concept_check_total: total,
      last_visited_at: new Date().toISOString(),
    };

    setTopicProgress((prev) => ({
      ...prev,
      [activeLessonTopic.topic_id]: nextProg,
    }));

    if (authUser) {
      void syncTopicProgressToCloud(
        authUser.uid,
        activeLessonTopic.topic_id,
        nextProg,
        syncStateRef.current,
        stateRef.current.profile,
      ).catch(console.error);
    }

    if (missedItems.length > 0) {
      upsertMissedIntoErrorBank(
        missedItems.map((m) => ({ question: m.question, wrongOption: m.selectedOption })),
      );
    }
    if (passed) {
      showToast(`Topic mastered (${score}/${total})!`);
    }
  };

  const handleFinishCBT = (res: CBTResult) => {
    recordDailyActivity(res.total_questions);
    const nextResults = [res, ...stateRef.current.cbtResults];
    setCbtResults(nextResults);

    if (authUser) {
      void saveCBTResultToCloud(authUser.uid, res, syncStateRef.current, stateRef.current.profile).catch(console.error);
      void upsertLeaderboardEntry(
        authUser.uid,
        stateRef.current.profile,
        nextResults,
        authUser.displayName,
        authUser.email,
        authUser.photoURL,
      ).catch(console.error);
    }

    if (res.mode === 'error_bank') {
      const missedMap = new Map(res.missed_questions.map((m) => [m.question.id, m.selected_option]));
      const testedSet =
        Array.isArray(res.tested_question_ids) && res.tested_question_ids.length > 0
          ? new Set(res.tested_question_ids)
          : null;
      const updatedItems: ErrorBankItem[] = [];
      const clearedIds: string[] = [];

      const nextBank = stateRef.current.errorBank
        .map((item) => {
          if (missedMap.has(item.question.id)) {
            const updated: ErrorBankItem = {
              ...item,
              wrong_option: missedMap.get(item.question.id) || item.wrong_option,
              correct_streak: 0,
              missed_count: item.missed_count + 1,
              last_missed_at: new Date().toISOString(),
            };
            updatedItems.push(updated);
            return updated;
          }
          // Only increment streak for questions actually tested in this Error Bank session
          if (testedSet && !testedSet.has(item.question.id)) {
            return item;
          }
          const nextStreak = item.correct_streak + 1;
          const updated: ErrorBankItem = { ...item, correct_streak: nextStreak };
          if (nextStreak >= 2) {
            clearedIds.push(item.question.id);
          } else {
            updatedItems.push(updated);
          }
          return updated;
        })
        .filter((item) => item.correct_streak < 2);

      setErrorBank(nextBank);

      if (authUser) {
        for (const item of updatedItems) {
          void syncErrorBankItemToCloud(authUser.uid, item, syncStateRef.current, stateRef.current.profile).catch(
            console.error,
          );
        }
        for (const qid of clearedIds) {
          void removeErrorBankItemFromCloud(authUser.uid, qid, syncStateRef.current).catch(console.error);
        }
      }
      if (clearedIds.length > 0) {
        showToast(`Cleared ${clearedIds.length} mastered question${clearedIds.length > 1 ? 's' : ''} from Error Bank!`);
      }
    } else if (res.missed_questions.length > 0) {
      upsertMissedIntoErrorBank(
        res.missed_questions.map((m) => ({ question: m.question, wrongOption: m.selected_option })),
      );
    }
  };

  const handleRemoveErrorItem = (qId: string) => {
    setErrorBank((prev) => prev.filter((item) => item.question.id !== qId));
    if (authUser) {
      void removeErrorBankItemFromCloud(authUser.uid, qId, syncStateRef.current).catch(console.error);
    }
  };

  const handleToggleBookmark = useCallback(
    (question: QuestionItem) => {
      const current = stateRef.current.bookmarks;
      const exists = current.some((b) => b.question.id === question.id);
      if (exists) {
        setBookmarks((prev) => prev.filter((b) => b.question.id !== question.id));
        if (authUser) {
          void removeBookmarkFromCloud(authUser.uid, question.id, syncStateRef.current).catch(console.error);
        }
        showToast('Removed from revision bookmarks.');
      } else {
        const nextItem: BookmarkedQuestion = {
          question,
          bookmarked_at: new Date().toISOString(),
        };
        setBookmarks((prev) => [nextItem, ...prev.filter((b) => b.question.id !== question.id)]);
        if (authUser) {
          void syncBookmarkToCloud(authUser.uid, nextItem, syncStateRef.current, stateRef.current.profile).catch(
            console.error,
          );
        }
        showToast('Saved to revision bookmarks.');
      }
    },
    [authUser, showToast],
  );

  const handleRemoveBookmark = useCallback(
    (questionId: string) => {
      setBookmarks((prev) => prev.filter((b) => b.question.id !== questionId));
      if (authUser) {
        void removeBookmarkFromCloud(authUser.uid, questionId, syncStateRef.current).catch(console.error);
      }
      showToast('Removed from revision bookmarks.');
    },
    [authUser, showToast],
  );

  const handleFlagQuestion = (questionId: string, subjectId: SubjectId) => {
    const issue: FlaggedIssue = {
      id: `flag_${Date.now()}`,
      question_id: questionId,
      subject_id: subjectId,
      note: 'Reported by student',
      created_at: new Date().toISOString(),
    };
    setFlaggedIssues((prev) => [issue, ...prev]);
    if (authUser) {
      void saveFlaggedIssueToCloud(authUser.uid, issue).catch(console.error);
    }
    showToast('Question flagged for review. Thank you!');
  };

  const openTutor = (context?: string, initialPrompt?: string, subjectName?: string) => {
    setTutorContext(context);
    setTutorInitialPrompt(initialPrompt);
    setTutorSubjectName(subjectName);
    if (initialPrompt) {
      setTutorRequestId((n) => n + 1);
    }
    setTutorMounted(true);
    setTutorOpen(true);
  };

  const openStudyLab = (
    tool: StudyLabTool,
    options?: 'flashcards' | 'oral' | { flashcardsSection?: 'flashcards' | 'oral'; englishSection?: 'comprehension' | 'cloze' | 'novel' },
  ) => {
    setStudyLabTool(tool);
    if (tool === 'flashcards') {
      const nextSec = typeof options === 'string' ? options : options?.flashcardsSection || 'flashcards';
      setFlashcardsInitialSection(nextSec);
    }
    if (tool === 'english') {
      const nextEng = typeof options === 'object' && options?.englishSection ? options.englishSection : 'comprehension';
      setEnglishInitialSection(nextEng);
    }
    setActiveLessonTopic(null);
    setActiveTab('study_lab');
  };

  const handleSaveStudentProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    setSyllabusSubject(updatedProfile.subjects[1] || updatedProfile.subjects[0] || 'physics');
    if (authUser) {
      void syncProfileToCloud(authUser, updatedProfile, syncStateRef.current).catch(console.error);
      void upsertLeaderboardEntry(
        authUser.uid,
        updatedProfile,
        stateRef.current.cbtResults,
        authUser.displayName,
        authUser.email,
        authUser.photoURL,
      ).catch(console.error);
    }
    showToast('Student profile saved!');
  };

  const handleCreateCustomTutorial = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = customTopicTitle.trim();
    if (cleanTitle.length < 3) {
      showToast('Enter a clear topic title (at least 3 characters).');
      return;
    }
    const cleanFocus = customTopicFocus.trim();
    const subjectCustomCount = customTopics.filter((t) => t.subject_id === syllabusSubject).length;
    const newTopic: SyllabusTopic = {
      topic_id: `custom_${syllabusSubject}_${Date.now().toString(36)}`,
      subject_id: syllabusSubject,
      topic_number: getTopicsForSubject(syllabusSubject).length + subjectCustomCount + 1,
      module: 'Custom AI Tutorials',
      title: cleanTitle.slice(0, 120),
      subtopics: cleanFocus
        ? cleanFocus
            .split(/[,;\n]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6)
        : [cleanTitle, 'Core principles & Nigerian analogies', 'JAMB CBT problem solving'],
      objectives: [
        `Understand ${cleanTitle} from first principles with clear worked examples`,
        `Solve standard JAMB UTME questions on ${cleanTitle} accurately`,
        cleanFocus ? `Focus specifically on: ${cleanFocus}` : `Avoid common UTME exam traps in ${cleanTitle}`,
      ],
      summary_notes: cleanFocus || undefined,
      is_custom: true,
      created_at: new Date().toISOString(),
    };

    setCustomTopics((prev) => [newTopic, ...prev]);
    if (authUser) {
      void syncCustomTopicToCloud(authUser.uid, newTopic, syncStateRef.current, stateRef.current.profile).catch(
        console.error,
      );
    }
    setCustomTopicTitle('');
    setCustomTopicFocus('');
    setCustomCreatorOpen(false);
    void openLessonTopic(newTopic, true);
  };

  const handleDeleteCustomTutorial = (topicId: string) => {
    setCustomTopics((prev) => prev.filter((t) => t.topic_id !== topicId));
    setCachedLessons((prev) => {
      if (!prev[topicId]) return prev;
      const copy = { ...prev };
      delete copy[topicId];
      return copy;
    });
    if (authUser) {
      void deleteCustomTopicFromCloud(authUser.uid, topicId, syncStateRef.current).catch(console.error);
    }
    showToast('Custom tutorial deleted.');
  };

  const getCombinedTopicsForSubject = useCallback(
    (subId: SubjectId): SyllabusTopic[] => {
      const customForSub = customTopics.filter((t) => t.subject_id === subId);
      return [...customForSub, ...getTopicsForSubject(subId)];
    },
    [customTopics],
  );

  const openTopicByTitle = (rawSubjectId: SubjectId | string, topicTitle: string) => {
    const normalizedRaw = String(rawSubjectId || '').trim().toLowerCase();
    const subjectId: SubjectId =
      normalizedRaw in SUBJECTS
        ? (normalizedRaw as SubjectId)
        : (Object.keys(SUBJECTS) as SubjectId[]).find(
            (id) =>
              SUBJECTS[id].name.toLowerCase() === normalizedRaw ||
              SUBJECTS[id].shortName.toLowerCase() === normalizedRaw,
          ) || 'physics';
    const topics = getCombinedTopicsForSubject(subjectId);
    const cleanTitle = String(topicTitle || '').trim();
    const needle = cleanTitle.toLowerCase();
    const matched = needle
      ? topics.find(
          (t) =>
            t.topic_id.toLowerCase() === needle ||
            t.title.toLowerCase() === needle ||
            t.title.toLowerCase().includes(needle) ||
            needle.includes(t.title.toLowerCase()) ||
            t.subtopics.some((s) => s.toLowerCase().includes(needle)),
        )
      : topics[0];

    if (matched) {
      void openLessonTopic(matched);
      return;
    }

    // Dynamic Weak-Topic Auto-Repair fallback: create a custom AI tutorial for this exact weak topic
    if (cleanTitle.length >= 3) {
      const subjectCustomCount = stateRef.current.customTopics.filter((t) => t.subject_id === subjectId).length;
      const repairTopic: SyllabusTopic = {
        topic_id: `custom_${subjectId}_repair_${Date.now().toString(36)}`,
        subject_id: subjectId,
        topic_number: getTopicsForSubject(subjectId).length + subjectCustomCount + 1,
        module: 'Custom AI Tutorials',
        title: cleanTitle.slice(0, 120),
        subtopics: [cleanTitle, 'Weak-topic remediation', 'Common JAMB UTME exam traps'],
        objectives: [
          `Close conceptual gaps in ${cleanTitle} from first principles`,
          `Master JAMB UTME calculation and objective patterns on ${cleanTitle}`,
        ],
        summary_notes: `Targeted remediation tutorial generated from your missed CBT questions on ${cleanTitle}.`,
        is_custom: true,
        created_at: new Date().toISOString(),
      };
      setCustomTopics((prev) => [repairTopic, ...prev]);
      if (authUser) {
        void syncCustomTopicToCloud(authUser.uid, repairTopic, syncStateRef.current, stateRef.current.profile).catch(
          console.error,
        );
      }
      void openLessonTopic(repairTopic, true);
      return;
    }

    if (topics[0]) {
      void openLessonTopic(topics[0]);
    }
  };

  // Derived Dashboard statistics
  const subjectStats = useMemo(() => {
    return profile.subjects.map((subId) => {
      const topics = getTopicsForSubject(subId);
      const masteredCount = topics.filter((t) => topicProgress[t.topic_id]?.status === 'mastered').length;
      const inProgressCount = topics.filter((t) => topicProgress[t.topic_id]?.status === 'in_progress').length;
      const relevantResults = cbtResults.flatMap((r) => r.subject_breakdown.filter((b) => b.subject_id === subId));
      const avgScore =
        relevantResults.length > 0
          ? Math.round(relevantResults.reduce((s, r) => s + r.scaled_100, 0) / relevantResults.length)
          : null;
      const nextTopic = topics.find((t) => topicProgress[t.topic_id]?.status !== 'mastered') || topics[0];
      return {
        subject: SUBJECTS[subId],
        totalTopics: topics.length,
        masteredCount,
        inProgressCount,
        avgScore,
        nextTopic,
      };
    });
  }, [profile.subjects, topicProgress, cbtResults]);

  const totalMastered = subjectStats.reduce((s, i) => s + i.masteredCount, 0);
  const totalTrackTopics = subjectStats.reduce((s, i) => s + i.totalTopics, 0);
  const masteredBySubject = useMemo(() => {
    const map = {} as Record<SubjectId, { mastered: number; total: number }>;
    for (const item of subjectStats) {
      map[item.subject.id] = { mastered: item.masteredCount, total: item.totalTopics };
    }
    return map;
  }, [subjectStats]);

  const navItems: Array<{ id: ActiveTab; label: string; mobileLabel: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'syllabus', label: 'Syllabus', mobileLabel: 'Syllabus', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'study_lab', label: 'Study Lab', mobileLabel: 'Lab', icon: <FlaskConical className="h-4 w-4" /> },
    { id: 'cbt', label: 'CBT Exam', mobileLabel: 'CBT', icon: <Layers className="h-4 w-4" /> },
    { id: 'error_bank', label: 'Error Bank', mobileLabel: 'Errors', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'study_plan', label: 'Study Plan', mobileLabel: 'Plan', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', mobileLabel: 'Profile', icon: <UserIcon className="h-4 w-4" /> },
  ];

  // Modules & filtered topics for Syllabus Explorer
  const currentSubjectModules = useMemo(() => {
    const seen = new Set<string>();
    const mods: string[] = [];
    for (const t of getCombinedTopicsForSubject(syllabusSubject)) {
      if (!seen.has(t.module)) {
        seen.add(t.module);
        mods.push(t.module);
      }
    }
    return mods;
  }, [syllabusSubject, getCombinedTopicsForSubject]);

  useEffect(() => {
    setSyllabusModuleFilter('all');
  }, [syllabusSubject]);

  const currentSubjectTopics = useMemo(() => {
    return getCombinedTopicsForSubject(syllabusSubject).filter((t) => {
      if (syllabusModuleFilter !== 'all' && t.module !== syllabusModuleFilter) return false;
      const status = topicProgress[t.topic_id]?.status || 'not_started';
      if (syllabusStatusFilter === 'mastered' && status !== 'mastered') return false;
      if (syllabusStatusFilter === 'not_started' && status !== 'not_started') return false;
      if (syllabusSearch.trim()) {
        const q = syllabusSearch.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.subtopics.some((s) => s.toLowerCase().includes(q)) ||
          t.objectives.some((o) => o.toLowerCase().includes(q)) ||
          t.module.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [syllabusSubject, syllabusModuleFilter, topicProgress, syllabusStatusFilter, syllabusSearch, getCombinedTopicsForSubject]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Single-element Brand Emblem + Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveLessonTopic(null);
              setActiveTab('dashboard');
            }}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-indigo-950 dark:text-white whitespace-nowrap shrink-0 font-display"
          >
            <BrandMark className="h-7 w-7 shrink-0" />
            <span>I-Teach</span>
          </button>

          {/* Zone 2: Concise single-line text nav links */}
          {profile.onboarded ? (
            <nav className="hidden md:flex items-center gap-3 lg:gap-5 text-sm font-medium">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'syllabus') setActiveLessonTopic(null);
                      if (item.id === 'cbt') setCbtLaunchConfig({});
                    }}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-emerald-600 text-indigo-950 dark:text-white font-semibold'
                        : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="hidden md:block" />
          )}

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                openTutor(
                  activeLessonTopic
                    ? `Topic: ${activeLessonTopic.title}`
                    : `Track: ${profile.track_label}`,
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Bot className="h-3.5 w-3.5" />
              Ask AI Tutor
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip (Track Switch, Google Account Sync, PWA Install, Theme toggle) */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 min-w-0 max-w-full">
            {profile.onboarded ? (
              <>
                <span className="font-medium text-slate-900 dark:text-white truncate">{profile.track_label}</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, onboarded: false }))}
                  className="text-indigo-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Change Track
                </button>
              </>
            ) : (
              <span>JAMB UTME Science Syllabus · Free AI Tutor</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
            {authReady && (
              authUser ? (
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 px-2.5 py-1 max-w-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 hover:opacity-85"
                    title="Manage account & cloud sync"
                  >
                    {authUser.photoURL && (
                      <img
                        src={authUser.photoURL}
                        alt={authUser.displayName || 'Student'}
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 rounded-full object-cover"
                      />
                    )}
                    <span className="font-medium text-slate-800 dark:text-slate-100 max-w-[140px] truncate">
                      {authUser.displayName || authUser.email}
                    </span>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 whitespace-nowrap">
                      <Cloud className="h-3 w-3" />
                      {cloudSyncing ? 'Syncing…' : 'Synced'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 pl-1 border-l border-slate-200 dark:border-slate-700 whitespace-nowrap"
                    title="Sign out"
                  >
                    <LogOut className="h-3 w-3" />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    setAuthError(null);
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/70 disabled:opacity-50 whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {authLoading ? 'Signing in…' : 'Sign in with Google'}
                </button>
              )
            )}
            <PWAInstallButton />
            {profile.onboarded && (
              <button
                type="button"
                onClick={() => {
                  setActiveLessonTopic(null);
                  setActiveTab('profile');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'profile'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>Profile</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              aria-label="Toggle light or dark reading mode"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-900" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 md:py-8 pb-24 md:pb-12">
        {!profile.onboarded ? (
          <LandingOnboarding
            onCompleteTrack={handleCompleteTrack}
            signedInUserName={authUser?.displayName || authUser?.email || null}
            authLoading={authLoading}
            onSignInGoogle={() => void handleGoogleSignIn()}
            onOpenAuthModal={() => {
              setAuthError(null);
              setAuthModalOpen(true);
            }}
          />
        ) : activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {authReady && !authUser && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <Cloud className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Studying as a guest on this browser. <strong>Sign in with Google</strong> to back up your mastered topics, Error Bank, and CBT scores across devices.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign in with Google
                </button>
              </div>
            )}
            {/* Study Hub Header + Quick Stats */}
            <section className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                  >
                    {`${resolveStudentDisplayName(profile, authUser?.displayName, authUser?.email).split(' ')[0]}’s Study Hub`}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{totalMastered}/{totalTrackTopics} topics mastered</span>
                  {profile.target_university && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{profile.target_university}</span>
                    </>
                  )}
                </div>
                <h1 className="mt-1 text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                  Ready to master today’s JAMB Science topics?
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 flex items-center gap-2.5">
                  <Flame className="h-4 w-4 text-amber-500" />
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Study Streak</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {profile.streak_days} {profile.streak_days === 1 ? 'day' : 'days'}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved Today</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {profile.questions_answered_today} / 15 goal
                  </div>
                </div>
              </div>
            </section>

            {/* I-Teach Student Peer Leaderboard */}
            <PeerLeaderboardView
              authUser={authUser}
              profile={profile}
              cbtResults={cbtResults}
              onEditProfile={() => setActiveTab('profile')}
              onSignIn={() => {
                setAuthError(null);
                setAuthModalOpen(true);
              }}
            />

            {/* Quick Launch Bar */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => {
                  const next = subjectStats[1]?.nextTopic || subjectStats[0]?.nextTopic;
                  if (next) void openLessonTopic(next);
                }}
                className="rounded-xl border border-emerald-600 bg-emerald-600 p-4 text-left text-white hover:bg-emerald-700 transition-colors"
              >
                <div className="text-xs text-emerald-100">Continue Learning</div>
                <div className="mt-1 text-sm font-semibold truncate">
                  {subjectStats[1]?.nextTopic?.title || 'Start First Science Topic'}
                </div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium">
                  Open 5-Step Lesson <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCbtLaunchConfig({ mode: 'full_utme', topic: null });
                  setActiveTab('cbt');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">UTME Mock</div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">Launch CBT Simulator</div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-emerald-400">
                  4 subjects · Basic calc <Play className="h-3 w-3" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('error_bank')}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">Mistake Notebook</div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
                  {errorBank.length} Saved Questions
                </div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-emerald-400">
                  Review Error Bank <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('study_plan')}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">Personalized Schedule</div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">AI Study Timetable</div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-emerald-400">
                  {timetable ? 'View 4-week plan' : 'Generate plan'} <Sparkles className="h-3 w-3" />
                </div>
              </button>
            </section>

            {/* Readiness Score & Speed Analytics */}
            <ReadinessAnalytics
              profile={profile}
              cbtResults={cbtResults}
              masteredBySubject={masteredBySubject}
              onLaunchCBT={() => {
                setCbtLaunchConfig({ mode: 'topic_sprint', topic: null });
                setActiveTab('cbt');
              }}
            />

            {/* JAMB Study Studio Launch Strip */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">JAMB Study Studio</h2>
                <button
                  type="button"
                  onClick={() => openStudyLab('formulas')}
                  className="text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                >
                  Open All Interactive Labs
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => openStudyLab('formulas')}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Quick Reference</span>
                    <FunctionSquare className="h-4 w-4 text-indigo-700 dark:text-emerald-400" />
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">Formula Cheat Sheet</div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Physics, Chemistry &amp; Maths equations ready to review.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openStudyLab('chemistry')}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Chemistry Bench</span>
                    <Atom className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    Periodic Table &amp; Chem Lab
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    42 UTME elements, cation/anion tests &amp; Ion Quiz.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openStudyLab('flashcards', 'flashcards')}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Active Recall &amp; SBE</span>
                    <Volume2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    2-Min Flashcards &amp; Oral
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Sprint cards, Error Bank deck &amp; British audio drills.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => openStudyLab('english')}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition-all duration-200 ease-out hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-400 dark:hover:border-emerald-500/60 active:scale-[0.99] motion-reduce:transform-none"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Use of English (25 Marks)</span>
                    <BookOpen className="h-4 w-4 text-indigo-700 dark:text-emerald-400" />
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    English &amp; Novel Studio
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Split passages, 10-gap Cloze &amp; Wounds to Wings quiz.
                  </p>
                </button>
              </div>
            </section>

            {/* 4 Subject Progress Cards */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your 4 JAMB Subjects</h2>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => openStudyLab('formulas')}
                    className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                  >
                    <FunctionSquare className="h-3.5 w-3.5" />
                    Formula Cheat Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLessonTopic(null);
                      setActiveTab('syllabus');
                    }}
                    className="text-indigo-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
                  >
                    Explore Full Syllabus
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjectStats.map(({ subject, totalTopics, masteredCount, avgScore, nextTopic }) => {
                  const pct = totalTopics > 0 ? Math.round((masteredCount / totalTopics) * 100) : 0;
                  return (
                    <div
                      key={subject.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 transition-all duration-200 ease-out hover:scale-[1.01] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-300 dark:hover:border-emerald-500/50 motion-reduce:transform-none"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">{subject.name}</h3>
                          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {masteredCount}/{totalTopics} mastered
                            {avgScore !== null && ` · Avg ${avgScore}%`}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subject.description}</p>
                        <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => nextTopic && void openLessonTopic(nextTopic)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
                        >
                          Learn Next Topic
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLessonTopic(null);
                            setSyllabusSubject(subject.id);
                            setActiveTab('syllabus');
                          }}
                          className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                        >
                          View All {totalTopics} Topics
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recent CBT Score History */}
            {cbtResults.length > 0 && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent CBT Practice History</h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {cbtResults.slice(0, 5).map((r) => (
                    <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white capitalize">{r.mode.replace('_', ' ')}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {r.subject_breakdown.map((s) => s.subject_name).join(', ')}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                        {r.scaled_utme_score !== undefined
                          ? `${r.scaled_utme_score} / 400`
                          : `${r.correct_count}/${r.total_questions} (${Math.round((r.correct_count / r.total_questions) * 100)}%)`}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : activeTab === 'syllabus' ? (
          activeLessonTopic ? (
            <LessonViewer
              key={activeLessonTopic.topic_id}
              topic={activeLessonTopic}
              lesson={cachedLessons[activeLessonTopic.topic_id] || null}
              loading={lessonLoading}
              questionsLoading={lessonQuestionsLoading}
              generatingMoreQuestions={generatingMoreLessonQs}
              error={lessonError}
              progress={topicProgress[activeLessonTopic.topic_id]}
              onRetryLoad={() => void openLessonTopic(activeLessonTopic)}
              onForceRegenerate={() => void openLessonTopic(activeLessonTopic, true)}
              onGenerateMoreQuestions={() => void handleGenerateMoreLessonQuestions(activeLessonTopic)}
              onBackToSyllabus={() => setActiveLessonTopic(null)}
              onCompleteConceptCheck={handleCompleteConceptCheck}
              onStartTopicCBT={() => {
                setCbtLaunchConfig({ mode: 'topic_sprint', topic: activeLessonTopic });
                setActiveLessonTopic(null);
                setActiveTab('cbt');
              }}
              onOpenTutor={openTutor}
              onFlagQuestion={(qId) => handleFlagQuestion(qId, activeLessonTopic.subject_id)}
              bookmarkedIds={bookmarkedIds}
              onToggleBookmark={handleToggleBookmark}
            />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">JAMB Science Syllabus Explorer</h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Open any syllabus topic or generate a brand-new 5-Step AI Tutorial on any concept in all 8 subjects.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomCreatorOpen((o) => !o)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    {customCreatorOpen ? 'Close Tutorial Builder' : 'Create Custom AI Tutorial'}
                  </button>
                  {syllabusSubject === 'chemistry' && (
                    <button
                      type="button"
                      onClick={() => openStudyLab('chemistry')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                    >
                      <Atom className="h-3.5 w-3.5" />
                      Periodic Table &amp; Chem Tests
                    </button>
                  )}
                  {syllabusSubject === 'english' && (
                    <>
                      <button
                        type="button"
                        onClick={() => openStudyLab('english', { englishSection: 'novel' })}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Wounds to Wings &amp; English Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => openStudyLab('flashcards', 'oral')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-indigo-900 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Oral Audio Drills
                      </button>
                    </>
                  )}
                  {(syllabusSubject === 'physics' || syllabusSubject === 'mathematics' || syllabusSubject === 'chemistry') && (
                    <button
                      type="button"
                      onClick={() => openStudyLab('formulas')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-indigo-900 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <FunctionSquare className="h-3.5 w-3.5" />
                      Formula Cheat Sheet
                    </button>
                  )}
                  {syllabusSubject !== 'english' && (
                    <button
                      type="button"
                      onClick={() => openStudyLab('flashcards', 'flashcards')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      2-Min Flashcards
                    </button>
                  )}
                </div>
              </div>

              {/* Subject Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...profile.subjects, ...(Object.keys(SUBJECTS) as SubjectId[])])).map((subId) => {
                  const active = syllabusSubject === subId;
                  const inTrack = profile.subjects.includes(subId);
                  return (
                    <button
                      key={subId}
                      type="button"
                      onClick={() => setSyllabusSubject(subId)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                          : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {SUBJECTS[subId].shortName}
                      {inTrack ? '' : ' (Elective)'}
                    </button>
                  );
                })}
              </div>

              {/* Custom AI Tutorial Creator */}
              {customCreatorOpen && (
                <form
                  onSubmit={handleCreateCustomTutorial}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        Generate New Tutorial &amp; Lesson for {SUBJECTS[syllabusSubject].name}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Type any topic, formula, or concept you want taught from scratch with analogies, worked examples, and 10 fresh CBT questions.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Tutorial Topic Title
                      </span>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={120}
                        value={customTopicTitle}
                        onChange={(e) => setCustomTopicTitle(e.target.value)}
                        placeholder={`e.g. ${syllabusSubject === 'physics' ? 'Simple Harmonic Motion & Resonance' : syllabusSubject === 'chemistry' ? 'Redox Titration & Back Titration' : syllabusSubject === 'english' ? 'Emphatic Stress & Concord Rules' : 'Key JAMB Topic'}`}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Subtopics or Focus (Optional)
                      </span>
                      <input
                        type="text"
                        maxLength={220}
                        value={customTopicFocus}
                        onChange={(e) => setCustomTopicFocus(e.target.value)}
                        placeholder="e.g. step-by-step calculations, common JAMB traps"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomCreatorOpen(false)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate &amp; Open Tutorial
                    </button>
                  </div>
                </form>
              )}

              {/* Search & Status Filters */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{SUBJECTS[syllabusSubject].name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{SUBJECTS[syllabusSubject].blueprintSummary}</div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {getCombinedTopicsForSubject(syllabusSubject).filter((t) => topicProgress[t.topic_id]?.status === 'mastered').length}
                    /{getCombinedTopicsForSubject(syllabusSubject).length} mastered
                  </div>
                </div>

                {currentSubjectModules.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSyllabusModuleFilter('all')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        syllabusModuleFilter === 'all'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      All Modules ({getCombinedTopicsForSubject(syllabusSubject).length})
                    </button>
                    {currentSubjectModules.map((mod) => (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => setSyllabusModuleFilter(mod)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          syllabusModuleFilter === mod
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {mod}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={syllabusSearch}
                    onChange={(e) => setSyllabusSearch(e.target.value)}
                    placeholder={`Search ${SUBJECTS[syllabusSubject].name} topics, formulas or subtopics…`}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1">
                  {(['all', 'not_started', 'mastered'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSyllabusStatusFilter(f)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        syllabusStatusFilter === f
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f === 'all' ? 'All' : f === 'not_started' ? 'Not Started' : 'Mastered'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic List */}
              <div className="space-y-3">
                {currentSubjectTopics.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500">
                    No matching topics found. Try clearing your search or module filter.
                  </div>
                ) : (
                  currentSubjectTopics.map((topic) => {
                    const prog = topicProgress[topic.topic_id];
                    const statusLabel =
                      prog?.status === 'mastered'
                        ? 'Mastered'
                        : prog?.status === 'in_progress'
                          ? 'In Progress'
                          : 'Not Started';
                    const isCached = Boolean(cachedLessons[topic.topic_id]);
                    const notesOpen = Boolean(expandedNotesTopicIds[topic.topic_id]);

                    return (
                      <article
                        key={topic.topic_id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 transition-all duration-200 ease-out hover:scale-[1.01] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-300 dark:hover:border-emerald-500/50 motion-reduce:transform-none"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono tabular-nums font-medium">{String(topic.topic_number).padStart(2, '0')}</span>
                              <span aria-hidden="true">·</span>
                              <span>{topic.module}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  prog?.status === 'mastered'
                                    ? 'font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1'
                                    : prog?.status === 'in_progress'
                                      ? 'font-semibold text-amber-700 dark:text-amber-400'
                                      : ''
                                }
                              >
                                {prog?.status === 'mastered' && <CheckCircle2 className="h-3.5 w-3.5" />}
                                {statusLabel}
                              </span>
                              {topic.recommended_simulation && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-indigo-700 dark:text-indigo-300">Interactive Lab</span>
                                </>
                              )}
                              {isCached && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Ready Offline</span>
                                </>
                              )}
                            </div>

                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">{topic.title}</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {topic.objectives[0]} ({topic.objectives.length} JAMB objectives · {topic.subtopics.length} subtopics)
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {topic.summary_notes && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedNotesTopicIds((prev) => ({
                                    ...prev,
                                    [topic.topic_id]: !prev[topic.topic_id],
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                              >
                                <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                {notesOpen ? 'Hide Notes' : 'Study Notes'}
                                {notesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void openLessonTopic(topic)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
                            >
                              Teach Me
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCbtLaunchConfig({ mode: 'topic_sprint', topic });
                                setActiveTab('cbt');
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                            >
                              Test Topic
                            </button>
                            {topic.is_custom && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomTutorial(topic.topic_id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100"
                                title="Delete custom tutorial"
                                aria-label="Delete custom tutorial"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {notesOpen && topic.summary_notes && (
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/80 p-4 space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            <div className="text-slate-800 dark:text-slate-200">
                              <MathText text={topic.summary_notes} />
                            </div>
                            {topic.key_concepts && topic.key_concepts.length > 0 && (
                              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
                                <div className="font-semibold text-slate-900 dark:text-white mb-1">Key Takeaways &amp; Formulas</div>
                                <ul className="space-y-1">
                                  {topic.key_concepts.map((kc, kIdx) => (
                                    <li key={kIdx} className="flex items-start gap-2">
                                      <span className="text-emerald-600 dark:text-emerald-400 font-bold" aria-hidden="true">•</span>
                                      <MathText text={kc} />
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {topic.exam_focus && (
                              <div className="rounded-md border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200">
                                <strong>JAMB Focus: </strong>
                                <MathText text={topic.exam_focus} />
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          )
        ) : activeTab === 'study_lab' ? (
          <div className="space-y-6">
            {/* Unified Study Lab Tool Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
              {(
                [
                  { id: 'formulas', label: 'Formula Cheat Sheet', icon: <FunctionSquare className="h-3.5 w-3.5" /> },
                  { id: 'chemistry', label: 'Periodic Table & Chem Lab', icon: <Atom className="h-3.5 w-3.5" /> },
                  { id: 'flashcards', label: '2-Min Flashcards & Oral Audio', icon: <Volume2 className="h-3.5 w-3.5" /> },
                  { id: 'english', label: 'English & Novel Studio', icon: <BookOpen className="h-3.5 w-3.5" /> },
                ] as const
              ).map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setStudyLabTool(tool.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    studyLabTool === tool.id
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {tool.icon}
                  {tool.label}
                </button>
              ))}
            </div>

            <Suspense fallback={<ViewLoadingFallback />}>
              {studyLabTool === 'formulas' ? (
                <FormulaCheatSheetView
                  userSubjects={profile.subjects}
                  onOpenTopic={(topic) => void openLessonTopic(topic)}
                  onOpenTutor={openTutor}
                />
              ) : studyLabTool === 'chemistry' ? (
                <ChemistryLabView onOpenTutor={openTutor} />
              ) : studyLabTool === 'flashcards' ? (
                <FlashcardsOralView
                  userSubjects={profile.subjects}
                  errorBank={errorBank}
                  initialSection={flashcardsInitialSection}
                  onOpenTutor={openTutor}
                />
              ) : (
                <EnglishStudioView initialSection={englishInitialSection} onOpenTutor={openTutor} />
              )}
            </Suspense>
          </div>
        ) : activeTab === 'cbt' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <CBTSimulator
              userSubjects={profile.subjects}
              cachedLessons={cachedLessons}
              generatedBank={generatedBank}
              errorBankQuestions={errorBank.map((e) => e.question)}
              bookmarkedQuestions={bookmarks.map((b) => b.question)}
              bookmarkedIds={bookmarkedIds}
              initialMode={cbtLaunchConfig.mode}
              initialTopic={cbtLaunchConfig.topic}
              onConsumeLaunchConfig={() => setCbtLaunchConfig({})}
              onCacheLesson={(lesson) => setCachedLessons((prev) => ({ ...prev, [lesson.topic_id]: lesson }))}
              onAddGeneratedQuestions={handleAddGeneratedQuestions}
              onToggleBookmark={handleToggleBookmark}
              onFinishTest={handleFinishCBT}
              onOpenTopicByTitle={openTopicByTitle}
              onOpenTutor={openTutor}
              onFlagQuestion={handleFlagQuestion}
            />
          </Suspense>
        ) : activeTab === 'error_bank' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <ErrorBankView
              items={errorBank}
              bookmarks={bookmarks}
              onPracticeErrors={() => {
                setCbtLaunchConfig({ mode: 'error_bank', topic: null });
                setActiveTab('cbt');
              }}
              onPracticeBookmarks={() => {
                setCbtLaunchConfig({ mode: 'bookmarks', topic: null });
                setActiveTab('cbt');
              }}
              onRemoveItem={handleRemoveErrorItem}
              onRemoveBookmark={handleRemoveBookmark}
              onOpenTutor={openTutor}
            />
          </Suspense>
        ) : activeTab === 'profile' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <StudentProfileView
              authUser={authUser}
              authLoading={authLoading}
              cloudSyncing={cloudSyncing}
              profile={profile}
              cbtResults={cbtResults}
              masteredCount={totalMastered}
              totalTrackTopics={totalTrackTopics}
              errorBankCount={errorBank.length}
              customTopicsCount={customTopics.length}
              onSaveProfile={handleSaveStudentProfile}
              onSignInGoogle={() => void handleGoogleSignIn()}
              onSyncNow={() => void handleManualSync()}
              onSignOut={() => void handleSignOut()}
              onBackToDashboard={() => setActiveTab('dashboard')}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<ViewLoadingFallback />}>
            <StudyTimetableView
              profile={profile}
              timetable={timetable}
              checkedTasks={timetableChecks}
              onSaveTimetable={(tt, examDate, dailyHours) => {
                setTimetable(tt);
                setTimetableChecks({});
                const nextProfile: UserProfile = {
                  ...stateRef.current.profile,
                  target_exam_date: examDate,
                  daily_hours: dailyHours,
                };
                setProfile(nextProfile);
                saveJsonSafe(STORAGE_KEYS.timetable, tt);
                saveJsonSafe(STORAGE_KEYS.timetableChecks, {});
                if (authUser) {
                  void saveStudyPlanToCloud(authUser.uid, tt, {}, syncStateRef.current, nextProfile).catch(
                    console.error,
                  );
                  void syncProfileToCloud(authUser, nextProfile, syncStateRef.current).catch(console.error);
                }
              }}
              onToggleTask={(taskKey) => {
                const next = { ...stateRef.current.timetableChecks, [taskKey]: !stateRef.current.timetableChecks[taskKey] };
                setTimetableChecks(next);
                saveJsonSafe(STORAGE_KEYS.timetableChecks, next);
                if (authUser) {
                  void toggleStudyTaskInCloud(authUser.uid, next, syncStateRef.current).catch(console.error);
                }
              }}
            />
          </Suspense>
        )}
      </main>

      {/* Mobile Bottom Navigation (Compact 56px height) */}
      {profile.onboarded && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur grid grid-cols-7"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'syllabus') setActiveLessonTopic(null);
                  if (item.id === 'cbt') setCbtLaunchConfig({});
                }}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  active ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full px-0.5 whitespace-nowrap">{item.mobileLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Mounted AI Tutor Drawer (kept alive after first open to preserve conversation) */}
      {tutorMounted && (
        <AITutorDrawer
          open={tutorOpen}
          onClose={() => setTutorOpen(false)}
          clientId={clientId}
          subjectName={
            tutorSubjectName ||
            (activeLessonTopic
              ? SUBJECTS[activeLessonTopic.subject_id].name
              : activeTab === 'study_lab'
                ? studyLabTool === 'chemistry'
                  ? 'Chemistry'
                  : studyLabTool === 'english'
                    ? 'Use of English'
                    : SUBJECTS[syllabusSubject]?.name || 'JAMB Science'
                : SUBJECTS[syllabusSubject]?.name || 'JAMB Science')
          }
          topicId={activeLessonTopic?.topic_id}
          topicTitle={activeLessonTopic?.title}
          contextSnippet={tutorContext}
          initialPrompt={tutorInitialPrompt}
          requestId={tutorRequestId}
        />
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        authUser={authUser}
        authLoading={authLoading}
        cloudSyncing={cloudSyncing}
        authError={authError}
        onSignInGoogle={() => void handleGoogleSignIn()}
        onSyncNow={() => void handleManualSync()}
        onSignOut={() => void handleSignOut()}
      />

      {/* Offline Banner + Toast Notification */}
      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-lg border border-emerald-500 bg-indigo-950 text-white px-4 py-2.5 text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-5">
        <div className="mx-auto max-w-6xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>I-Teach · Free Nigerian JAMB UTME Science Tutor &amp; CBT Practice</div>
          <div className="flex items-center gap-4">
            <span>{SYLLABUS_TOPICS.length} Syllabus Topics Covered</span>
            <button
              type="button"
              onClick={() => {
                setProfile((p) => ({ ...p, onboarded: false }));
                setActiveLessonTopic(null);
                setActiveTab('dashboard');
              }}
              className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
              Switch Course Track
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
