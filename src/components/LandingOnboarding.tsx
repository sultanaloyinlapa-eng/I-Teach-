import React, { useState } from 'react';
import { ArrowRight, Atom, Check, CheckCircle2, Cloud, Info, Sparkles } from 'lucide-react';
import type { CourseTrackId, SubjectId } from '../types';
import { COURSE_TRACKS, SUBJECTS } from '../data/syllabus';
import heroScienceImg from '../assets/images/hero_science_lab_1797076342126.jpg';

interface LandingOnboardingProps {
  onCompleteTrack: (trackId: CourseTrackId, trackLabel: string, subjects: SubjectId[]) => void;
  signedInUserName?: string | null;
  authLoading?: boolean;
  onSignInGoogle?: () => void;
  onOpenAuthModal?: () => void;
}

const SCIENCE_ELECTIVES: SubjectId[] = ['mathematics', 'physics', 'chemistry', 'biology', 'agric', 'computer', 'geography'];

export const LandingOnboarding: React.FC<LandingOnboardingProps> = ({
  onCompleteTrack,
  signedInUserName,
  authLoading,
  onSignInGoogle,
  onOpenAuthModal,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<CourseTrackId>('medicine');
  const [customThree, setCustomThree] = useState<SubjectId[]>(['mathematics', 'physics', 'biology']);

  const toggleCustomSubject = (subId: SubjectId) => {
    setCustomThree((prev) => {
      if (prev.includes(subId)) {
        return prev.filter((s) => s !== subId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), subId];
      }
      return [...prev, subId];
    });
  };

  const handleStart = () => {
    const track = COURSE_TRACKS.find((t) => t.id === selectedTrack) || COURSE_TRACKS[0];
    const finalSubjects: SubjectId[] =
      selectedTrack === 'custom' ? ['english', ...customThree] : track.subjects;
    onCompleteTrack(track.id, track.label, finalSubjects);
  };

  const canStart = selectedTrack !== 'custom' || customThree.length === 3;

  return (
    <div className="space-y-10 pb-12">
      {/* Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <span>Nigerian JAMB UTME Science Edition</span>
            <span aria-hidden="true"> · </span>
            <span>100% Free AI Tutor</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.12]">
            Understand every JAMB Science topic deeply, then master the CBT.
          </h1>

          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            Most apps only dump past questions. I-Teach teaches each official syllabus topic from first principles with everyday Nigerian analogies, interactive science labs, a Socratic AI tutor, and an authentic 4-subject UTME simulator.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#track-onboarding"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
            >
              Choose Your Track
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            {!signedInUserName && (onOpenAuthModal || onSignInGoogle) && (
              <button
                type="button"
                disabled={authLoading}
                onClick={onOpenAuthModal || onSignInGoogle}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                {authLoading ? 'Signing in…' : 'Sign in with Google'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">5-Step Teaching</div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Prerequisites, analogies, interactive labs, and worked examples.</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Snap &amp; Solve AI</div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Upload notebook math or choose Beginner, Coach, or Speed mode.</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Real CBT Simulator</div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">A/B/C/D/N/P/R/S keys, basic 4-function calculator, and /400 score.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-indigo-950">
            <img
              src={heroScienceImg}
              alt="I-Teach scientific waves, cellular biology, and crystal lattice visual"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex flex-col justify-end p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                <Atom className="h-4 w-4" />
                <span>Aligned with Official JAMB Syllabus</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-100">
                Use of English, Mathematics, Physics, Chemistry, Biology &amp; Science Electives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Course Track Onboarding Selector */}
      <section id="track-onboarding" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">01. Choose Your JAMB Science Track</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Start immediately as a guest or sign in with Google to save your progress, Error Bank, and CBT scores across devices.
            </p>
          </div>
          {signedInUserName ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Cloud className="h-3.5 w-3.5" />
              Signed in as {signedInUserName}
            </span>
          ) : (onOpenAuthModal || onSignInGoogle) ? (
            <button
              type="button"
              disabled={authLoading}
              onClick={onOpenAuthModal || onSignInGoogle}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 whitespace-nowrap"
            >
              <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {authLoading ? 'Signing in…' : 'Sign in with Google'}
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COURSE_TRACKS.map((track) => {
            const active = selectedTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                className={`rounded-xl border p-5 text-left transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{track.label}</h3>
                    <div className="mt-1 text-xs font-medium text-indigo-800 dark:text-emerald-400">{track.subtitle}</div>
                  </div>
                  {active && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                </div>
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">Best for: {track.targetExamples}</p>
              </button>
            );
          })}
        </div>

        {/* Custom Science Mix Picker */}
        {selectedTrack === 'custom' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Select 3 Science Subjects (Use of English is compulsory):
              </div>
              <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">{customThree.length}/3 selected</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {SCIENCE_ELECTIVES.map((subId) => {
                const picked = customThree.includes(subId);
                return (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => toggleCustomSubject(subId)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      picked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {picked && <Check className="h-3.5 w-3.5" />}
                    {SUBJECTS[subId].name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 pt-1">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Always double-check your chosen university’s exact subject requirements on the official JAMB IBASS brochure before registering.</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <span>110+ verified starter questions + automatic AI lesson generator ready</span>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 whitespace-nowrap"
          >
            Enter My Study Hub
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
