import React from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Flag,
  LogIn,
  Play,
  RefreshCw,
  Share2,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { SUBJECTS } from '../data/syllabus';
import type { ChallengeAttempt, QuizChallenge } from '../types';

interface ChallengeArenaViewProps {
  activeChallenge: QuizChallenge | null;
  challengeLoading: boolean;
  challengeError: string | null;
  attempts: ChallengeAttempt[];
  attemptsLoading: boolean;
  myChallenges: QuizChallenge[];
  authUser: User | null;
  copiedChallengeId: string | null;
  onStartChallengeRace: (challenge: QuizChallenge) => void;
  onOpenChallengeById: (challengeId: string) => void;
  onCopyInviteLink: (challenge: QuizChallenge) => void;
  onRefreshStandings: (challengeId: string) => void;
  onCreateNewChallenge: () => void;
  onBackToDashboard: () => void;
  onSignIn: () => void;
}

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export const ChallengeArenaView: React.FC<ChallengeArenaViewProps> = ({
  activeChallenge,
  challengeLoading,
  challengeError,
  attempts,
  attemptsLoading,
  myChallenges,
  authUser,
  copiedChallengeId,
  onStartChallengeRace,
  onOpenChallengeById,
  onCopyInviteLink,
  onRefreshStandings,
  onCreateNewChallenge,
  onBackToDashboard,
  onSignIn,
}) => {
  const subjectLabel = activeChallenge
    ? activeChallenge.subjectId === 'mixed'
      ? 'Mixed UTME'
      : SUBJECTS[activeChallenge.subjectId]?.name || activeChallenge.subjectId
    : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Study Hub
        </button>

        <button
          type="button"
          onClick={onCreateNewChallenge}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Create New Quiz Challenge
        </button>
      </div>

      {challengeLoading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <Trophy className="h-7 w-7 text-amber-500 mx-auto animate-pulse" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">Loading quiz challenge…</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Fetching identical questions and live standings.</p>
        </div>
      )}

      {challengeError && !challengeLoading && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/35 p-6 space-y-3">
          <div className="text-sm font-bold text-rose-900 dark:text-rose-200">Challenge Could Not Be Loaded</div>
          <p className="text-xs text-rose-700 dark:text-rose-300">{challengeError}</p>
          <button
            type="button"
            onClick={onCreateNewChallenge}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Create a Fresh Challenge Instead
          </button>
        </div>
      )}

      {activeChallenge && !challengeLoading && (
        <>
          {/* Bold Midnight Indigo Challenge Hero */}
          <section className="rounded-2xl bg-indigo-950 text-white p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-2">
                  <Flag className="h-3.5 w-3.5" />
                  <span>Head-to-Head Quiz Challenge · Hosted by {activeChallenge.creatorName}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {activeChallenge.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-indigo-200 font-mono tabular-nums">
                  <span>{subjectLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChallenge.questionCount} identical questions</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-400" />
                    {Math.round(activeChallenge.timeLimitSeconds / 60)} mins limit
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onCopyInviteLink(activeChallenge)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-700 bg-indigo-900/70 px-4 py-3 min-h-[44px] text-xs font-semibold text-white hover:bg-indigo-900 whitespace-nowrap flex-1 sm:flex-initial"
                >
                  {copiedChallengeId === activeChallenge.challengeId ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Link Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5 text-emerald-400" />
                      Share Invite Link
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onStartChallengeRace(activeChallenge)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-3 min-h-[44px] text-sm font-bold text-slate-950 transition-colors whitespace-nowrap flex-1 sm:flex-initial"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start Race Now
                </button>
              </div>
            </div>

            {!authUser && (
              <div className="rounded-xl border border-indigo-800 bg-indigo-900/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-indigo-100">
                <span>
                  You can race immediately as a guest, or sign in with Google to post your score &amp; completion time on this challenge leaderboard.
                </span>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white text-indigo-950 px-3.5 py-2 font-semibold hover:bg-indigo-50 whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign in with Google
                </button>
              </div>
            )}
          </section>

          {/* Challenge Standings Table */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  Challenge Standings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ranked by highest score first, then fastest race time.
                </p>
              </div>
              <button
                type="button"
                disabled={attemptsLoading}
                onClick={() => onRefreshStandings(activeChallenge.challengeId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${attemptsLoading ? 'animate-spin' : ''}`} />
                Refresh Standings
              </button>
            </div>

            {attemptsLoading && attempts.length === 0 ? (
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center text-xs text-slate-500">
                Loading race standings…
              </div>
            ) : attempts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 text-center space-y-2">
                <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div className="text-sm font-semibold text-slate-900 dark:text-white">No racers have finished yet</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Be the first on the board! Tap <strong>Start Race Now</strong> above and share the invite link with your friends.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {attempts.map((att, idx) => {
                  const isMe = Boolean(authUser && att.playerUid === authUser.uid);
                  const pct = Math.round((att.correctCount / Math.max(1, att.totalQuestions)) * 100);
                  return (
                    <div
                      key={att.attemptId}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                        isMe
                          ? 'border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            idx === 0
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : idx === 1
                                ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-indigo-950 dark:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
                          {att.photoURL ? (
                            <img
                              src={att.photoURL}
                              alt={att.playerName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            att.playerName.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {att.playerName} {isMe && <span className="text-xs font-semibold text-emerald-600">(You)</span>}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            Completed in {formatDuration(att.durationSeconds)}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {att.correctCount}/{att.totalQuestions}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{pct}% accuracy</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {!activeChallenge && !challengeLoading && !challengeError && myChallenges.length === 0 && (
        <section className="rounded-2xl bg-indigo-950 text-white p-6 sm:p-8 shadow-lg space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-2">
            <Trophy className="h-3.5 w-3.5" />
            <span>Quiz Challenge Arena</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Race friends on the exact same JAMB questions
          </h1>
          <p className="text-sm text-indigo-100/90 max-w-2xl leading-relaxed">
            Finish any 5–20 question CBT Drill or Topic Sprint, click <strong>Challenge Friends</strong> on your results card, and share the link. Every friend solves the same questions under the clock and ranks on live Challenge Standings.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCreateNewChallenge}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-3 min-h-[44px] text-sm font-bold text-slate-950 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              Start a Quiz to Share
            </button>
          </div>
        </section>
      )}

      {/* Recent Challenges Created By User */}
      {myChallenges.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Shared Quiz Challenges</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Re-open standings or copy invite links for friends.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myChallenges.map((ch) => (
              <div
                key={ch.challengeId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{ch.title}</div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                    {ch.questionCount} Qs · {Math.round(ch.timeLimitSeconds / 60)}m
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCopyInviteLink(ch)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {copiedChallengeId === ch.challengeId ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChallengeById(ch.challengeId)}
                    className="rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
