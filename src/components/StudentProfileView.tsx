import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  Download,
  FileJson,
  Flame,
  GraduationCap,
  LogIn,
  LogOut,
  RefreshCw,
  Save,
  Sparkles,
  Target,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { COURSE_TRACKS, SUBJECTS } from '../data/syllabus';
import { computeHonestBestUtmeScore, resolveStudentDisplayName } from '../services/leaderboardService';
import type { CBTResult, CourseTrackId, SubjectId, UserProfile } from '../types';
import {
  applyPendingUpdate,
  checkForAppUpdate,
  getAppUpdateState,
  subscribeToAppUpdate,
  type AppUpdateState,
} from '../utils/autoUpdater';

const SCIENCE_ELECTIVES: SubjectId[] = [
  'mathematics',
  'physics',
  'chemistry',
  'biology',
  'agric',
  'computer',
  'geography',
];

const POPULAR_UNIVERSITIES = [
  'University of Lagos (UNILAG)',
  'University of Ibadan (UI)',
  'Obafemi Awolowo University (OAU)',
  'University of Nigeria, Nsukka (UNN)',
  'Ahmadu Bello University (ABU)',
  'University of Benin (UNIBEN)',
  'FUTA',
  'LASU',
];

interface StudentProfileViewProps {
  authUser: User | null;
  authLoading: boolean;
  cloudSyncing: boolean;
  profile: UserProfile;
  cbtResults: CBTResult[];
  masteredCount: number;
  totalTrackTopics: number;
  errorBankCount: number;
  customTopicsCount: number;
  onSaveProfile: (updated: UserProfile) => void;
  onSignInGoogle: () => void;
  onSyncNow: () => void;
  onSignOut: () => void;
  onBackToDashboard: () => void;
  onExportBackupJson?: () => void;
  onImportBackupJson?: (file: File) => Promise<void> | void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  authUser,
  authLoading,
  cloudSyncing,
  profile,
  cbtResults,
  masteredCount,
  totalTrackTopics,
  errorBankCount,
  customTopicsCount,
  onSaveProfile,
  onSignInGoogle,
  onSyncNow,
  onSignOut,
  onBackToDashboard,
  onExportBackupJson,
  onImportBackupJson,
}) => {
  const initialName = resolveStudentDisplayName(profile, authUser?.displayName, authUser?.email);
  const [displayName, setDisplayName] = useState(profile.display_name || (initialName !== 'I-Teach Scholar' ? initialName : ''));
  const [targetUniversity, setTargetUniversity] = useState(profile.target_university || '');
  const [targetScore, setTargetScore] = useState<number>(profile.target_score || 300);
  const [dailyHours, setDailyHours] = useState<number>(profile.daily_hours || 2);
  const [bio, setBio] = useState(profile.bio || '');
  const [trackId, setTrackId] = useState<CourseTrackId>(profile.track_id);
  const [customThree, setCustomThree] = useState<SubjectId[]>(() => {
    const electives = profile.subjects.filter((s) => s !== 'english');
    return electives.length === 3 ? electives : ['mathematics', 'physics', 'biology'];
  });
  const [savedNotice, setSavedNotice] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [updateState, setUpdateState] = useState<AppUpdateState>(() => getAppUpdateState());

  useEffect(() => {
    return subscribeToAppUpdate(setUpdateState);
  }, []);

  useEffect(() => {
    const nextResolved = resolveStudentDisplayName(profile, authUser?.displayName, authUser?.email);
    setDisplayName(profile.display_name || (nextResolved !== 'I-Teach Scholar' ? nextResolved : ''));
    setTargetUniversity(profile.target_university || '');
    setTargetScore(profile.target_score || 300);
    setDailyHours(profile.daily_hours || 2);
    setBio(profile.bio || '');
    setTrackId(profile.track_id);
    const electives = profile.subjects.filter((s) => s !== 'english');
    if (electives.length === 3) {
      setCustomThree(electives);
    }
  }, [profile, authUser]);

  const toggleCustomSubject = (subId: SubjectId) => {
    setCustomThree((prev) => {
      if (prev.includes(subId)) return prev.filter((s) => s !== subId);
      if (prev.length >= 3) return [...prev.slice(1), subId];
      return [...prev, subId];
    });
  };

  const selectedTrackObj = COURSE_TRACKS.find((t) => t.id === trackId) || COURSE_TRACKS[0];
  const activeSubjects: SubjectId[] =
    trackId === 'custom' ? ['english', ...customThree] : selectedTrackObj.subjects;

  const canSave = trackId !== 'custom' || customThree.length === 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    const cleanName = displayName.trim().slice(0, 100);
    const cleanUni = targetUniversity.trim().slice(0, 120);
    const cleanBio = bio.trim().slice(0, 300);
    const clampedScore = Math.min(400, Math.max(100, Math.round(Number(targetScore) || 300)));
    const clampedHours = Math.min(12, Math.max(0.5, Number(dailyHours) || 2));

    onSaveProfile({
      ...profile,
      display_name: cleanName || undefined,
      target_university: cleanUni || undefined,
      target_score: clampedScore,
      daily_hours: clampedHours,
      bio: cleanBio || undefined,
      track_id: trackId,
      track_label: selectedTrackObj.label,
      subjects: activeSubjects,
      onboarded: true,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const bestUtme = computeHonestBestUtmeScore(cbtResults);
  const totalQuestionsSolved = Math.max(
    cbtResults.reduce((sum, r) => sum + r.total_questions, 0),
    profile.questions_answered_today,
  );
  const shownName = displayName.trim() || resolveStudentDisplayName(profile, authUser?.displayName, authUser?.email);

  const milestones = [
    {
      label: 'First Topic Mastered',
      achieved: masteredCount >= 1,
      detail: `${masteredCount} mastered`,
    },
    {
      label: 'CBT Challenger',
      achieved: cbtResults.length >= 1,
      detail: `${cbtResults.length} sessions`,
    },
    {
      label: '3-Day Streak Builder',
      achieved: profile.streak_days >= 3,
      detail: `${profile.streak_days}d streak`,
    },
    {
      label: '250+ UTME Scorer',
      achieved: bestUtme >= 250,
      detail: bestUtme > 0 ? `Best ${bestUtme}/400` : 'Take a CBT test',
    },
    {
      label: 'Self-Directed Explorer',
      achieved: customTopicsCount >= 1,
      detail: `${customTopicsCount} custom tutorials`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-indigo-950 text-white p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-14 w-14 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-lg flex items-center justify-center shrink-0 overflow-hidden border-2 border-emerald-300/60">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={shownName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              shownName.slice(0, 2).toUpperCase()
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
              {shownName}
            </h1>
            <p className="text-xs text-indigo-200 truncate">
              {selectedTrackObj.label}
              {targetUniversity.trim() ? ` · Target: ${targetUniversity.trim()}` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Target className="h-3.5 w-3.5" />
                Target Score: <strong className="font-mono tabular-nums text-white">{targetScore}/400</strong>
              </span>
              {authUser && (
                <span className="inline-flex items-center gap-1 text-indigo-200">
                  <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                  {authUser.email}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="self-start sm:self-auto rounded-xl border border-indigo-700 bg-indigo-900/70 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-indigo-900 whitespace-nowrap"
        >
          Back to Study Hub
        </button>
      </div>

      {/* Personal Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            Study Streak
          </div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {profile.streak_days} {profile.streak_days === 1 ? 'day' : 'days'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-700 dark:text-emerald-400" />
            Best CBT Score
          </div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {bestUtme > 0 ? `${bestUtme} / 400` : 'No CBT yet'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Topics Mastered
          </div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {masteredCount} / {totalTrackTopics}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Practice Volume
          </div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {totalQuestionsSolved} Qs
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {errorBankCount} in Error Bank · {customTopicsCount} custom tutorials
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Student Details &amp; Leaderboard Name
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your student name and target university appear on the real peer leaderboard when signed in.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Student Display Name
              </span>
              <input
                type="text"
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Chinedu Okafor"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Target University / Course
              </span>
              <input
                type="text"
                maxLength={120}
                list="nigerian-universities"
                value={targetUniversity}
                onChange={(e) => setTargetUniversity(e.target.value)}
                placeholder="e.g. UNILAG Medicine"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <datalist id="nigerian-universities">
                {POPULAR_UNIVERSITIES.map((uni) => (
                  <option key={uni} value={uni} />
                ))}
              </datalist>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Target UTME Score (/400)
              </span>
              <input
                type="number"
                min={140}
                max={400}
                step={5}
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Daily Study Hours
              </span>
              <select
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {[1, 1.5, 2, 3, 4, 5, 6].map((h) => (
                  <option key={h} value={h}>
                    {h} {h === 1 ? 'hour' : 'hours'} / day
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Study Goal or Personal Note
            </span>
            <textarea
              rows={2}
              maxLength={300}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Aiming for 320+ in 2027 UTME — focusing on Organic Chemistry & Mechanics."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </label>

          {/* Course Track & Subjects */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              JAMB Course Track &amp; 4 Exam Subjects
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COURSE_TRACKS.map((track) => {
                const active = trackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setTrackId(track.id)}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{track.label}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{track.subtitle}</div>
                  </button>
                );
              })}
            </div>

            {trackId === 'custom' && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Pick 3 Science Electives (English is compulsory)
                  </span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">{customThree.length}/3</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SCIENCE_ELECTIVES.map((subId) => {
                    const picked = customThree.includes(subId);
                    return (
                      <button
                        key={subId}
                        type="button"
                        onClick={() => toggleCustomSubject(subId)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          picked
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {picked && <Check className="h-3 w-3" />}
                        {SUBJECTS[subId].name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Active subjects:{' '}
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {activeSubjects.map((s) => SUBJECTS[s].shortName).join(' · ')}
              </span>
            </div>

            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 whitespace-nowrap"
            >
              {savedNotice ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {savedNotice ? 'Profile Saved' : 'Save Profile'}
            </button>
          </div>
        </form>

        {/* Right Column: Account Sync & Achievements */}
        <div className="lg:col-span-4 space-y-5">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cloud className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Cloud Backup &amp; Account
            </h2>

            {authUser ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">
                    {authUser.displayName || shownName}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 truncate">{authUser.email}</div>
                  <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                    {cloudSyncing ? 'Syncing with Firestore…' : 'Cloud Sync & Leaderboard Active'}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={cloudSyncing}
                    onClick={onSyncNow}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  You are currently studying locally on this device. Sign in with Google to save your profile, sync across devices, and appear on the real I-Teach leaderboard.
                </p>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onSignInGoogle}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {authLoading ? 'Opening Sign-In…' : 'Sign in with Google'}
                </button>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" />
              Study Milestones
            </h2>
            <div className="space-y-2">
              {milestones.map((m) => (
                <div
                  key={m.label}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                    m.achieved
                      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 text-slate-900 dark:text-white'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        m.achieved ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                    {m.label}
                  </span>
                  <span className="font-mono text-[11px]">{m.detail}</span>
                </div>
              ))}
            </div>
          </section>

          {(onExportBackupJson || onImportBackupJson) && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileJson className="h-4 w-4 text-indigo-700 dark:text-emerald-400" />
                JSON Data Backup &amp; Restore
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Download a portable <span className="font-mono">.json</span> backup of your topic progress, Error Bank, bookmarks, CBT history, and study timetable—or restore from a file.
              </p>

              <div className="flex flex-wrap gap-2">
                {onExportBackupJson && (
                  <button
                    type="button"
                    onClick={() => {
                      setBackupError(null);
                      onExportBackupJson();
                      setBackupMessage('Backup file downloaded.');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON Backup
                  </button>
                )}

                {onImportBackupJson && (
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap">
                    <Upload className="h-3.5 w-3.5" />
                    Restore Backup
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        setBackupError(null);
                        setBackupMessage(null);
                        try {
                          await onImportBackupJson(file);
                          setBackupMessage('Backup restored cleanly!');
                        } catch (err) {
                          setBackupError(err instanceof Error ? err.message : 'Invalid backup file.');
                        }
                      }}
                    />
                  </label>
                )}
              </div>

              {backupMessage && (
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{backupMessage}</div>
              )}
              {backupError && (
                <div className="text-xs font-medium text-rose-600 dark:text-rose-400">{backupError}</div>
              )}
            </section>
          )}

          {/* App Updates & Build Info */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <RefreshCw className={`h-4 w-4 text-emerald-600 dark:text-emerald-400 ${updateState.status === 'checking' ? 'animate-spin' : ''}`} />
                App Updates
              </h2>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {updateState.currentBuildId}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {updateState.status === 'update_ready'
                ? 'A newer version of I-Teach is ready. Install now to get the latest fixes and features.'
                : updateState.status === 'offline'
                  ? 'You are offline. Auto-updates resume automatically when internet returns.'
                  : updateState.status === 'up_to_date'
                    ? 'You are running the latest version of I-Teach. Updates apply automatically when idle.'
                    : 'Automatic background updates keep I-Teach fresh without interrupting active CBT tests.'}
            </p>
            <div className="flex items-center justify-between gap-2">
              {updateState.status === 'update_ready' ? (
                <button
                  type="button"
                  onClick={() => applyPendingUpdate()}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Install Update &amp; Reload
                </button>
              ) : (
                <button
                  type="button"
                  disabled={updateState.status === 'checking'}
                  onClick={() => void checkForAppUpdate(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${updateState.status === 'checking' ? 'animate-spin' : ''}`} />
                  {updateState.status === 'checking' ? 'Checking for Updates…' : 'Check for Updates'}
                </button>
              )}
            </div>
            {updateState.lastCheckedAt && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Last checked: {new Date(updateState.lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
