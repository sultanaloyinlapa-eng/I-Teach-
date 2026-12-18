import React, { useEffect, useState } from 'react';
import { Flame, LogIn, Trophy, UserCog, Users, Zap } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CBTResult, UserProfile } from '../types';
import {
  resolveStudentDisplayName,
  subscribeToLeaderboard,
  upsertLeaderboardEntry,
  type LeaderboardEntry,
} from '../services/leaderboardService';

interface PeerLeaderboardViewProps {
  authUser: User | null;
  profile: UserProfile;
  cbtResults: CBTResult[];
  onEditProfile?: () => void;
  onSignIn?: () => void;
}

export const PeerLeaderboardView: React.FC<PeerLeaderboardViewProps> = ({
  authUser,
  profile,
  cbtResults,
  onEditProfile,
  onSignIn,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [sortMetric, setSortMetric] = useState<'score' | 'streak'>('score');

  useEffect(() => {
    if (authUser) {
      void upsertLeaderboardEntry(
        authUser.uid,
        profile,
        cbtResults,
        authUser.displayName,
        authUser.email,
        authUser.photoURL,
      ).catch((err) => {
        console.warn('Leaderboard sync skipped:', err);
      });
    }

    setLoading(true);
    setFeedError(null);
    const unsubscribe = subscribeToLeaderboard(
      (liveEntries) => {
        setEntries(liveEntries);
        setLoading(false);
      },
      (msg) => {
        setFeedError(msg);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [authUser, profile, cbtResults]);

  const sortedEntries = [...entries].sort((a, b) => {
    if (sortMetric === 'streak') {
      if (b.streakDays !== a.streakDays) return b.streakDays - a.streakDays;
      return b.bestUtmeScore - a.bestUtmeScore;
    }
    if (b.bestUtmeScore !== a.bestUtmeScore) return b.bestUtmeScore - a.bestUtmeScore;
    return b.streakDays - a.streakDays;
  });

  const localDisplayName = resolveStudentDisplayName(profile, authUser?.displayName, authUser?.email);

  return (
    <section
      aria-label="Student Peer Leaderboard"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500 shrink-0" />
            I-Teach Student Leaderboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real student standings comparing verified study streaks and CBT UTME scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onEditProfile && (
            <button
              type="button"
              onClick={onEditProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <UserCog className="h-3.5 w-3.5 text-indigo-700 dark:text-emerald-400" />
              Edit Profile Name
            </button>
          )}

          {/* Sort metric toggle */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSortMetric('score')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                sortMetric === 'score'
                  ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Top UTME
            </button>
            <button
              type="button"
              onClick={() => setSortMetric('streak')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                sortMetric === 'streak'
                  ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streaks
            </button>
          </div>
        </div>
      </div>

      {!authUser && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>
            Showing as <strong className="text-slate-900 dark:text-white">{localDisplayName}</strong> locally. Sign in with Google to appear on the live peer leaderboard.
          </span>
          {onSignIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5" />
              Join Standings
            </button>
          )}
        </div>
      )}

      {/* Leaderboard List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Loading live student standings…
          </div>
        ) : feedError ? (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-5 text-center text-xs text-amber-900 dark:text-amber-200">
            {feedError}
          </div>
        ) : sortedEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 text-center space-y-2">
            <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              No student entries on the board yet
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Real students appear automatically as soon as they sign in, set their student name, and complete CBT practice sessions.
            </p>
          </div>
        ) : (
          sortedEntries.map((entry, idx) => {
            const isCurrentUser = Boolean(authUser && entry.uid === authUser.uid);
            const rank = idx + 1;
            const cleanName = (isCurrentUser ? localDisplayName : entry.displayName) || 'I-Teach Scholar';
            return (
              <div
                key={entry.uid}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                  isCurrentUser
                    ? 'border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {/* Rank & Student Info */}
                <div className="flex flex-1 items-center gap-3 min-w-0">
                  <div className="w-7 text-center font-bold font-mono tabular-nums text-sm shrink-0">
                    {rank === 1 ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                        1
                      </span>
                    ) : rank === 2 ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        2
                      </span>
                    ) : rank === 3 ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-700/20 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                        3
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">#{rank}</span>
                    )}
                  </div>

                  <div className="w-9 h-9 rounded-full bg-indigo-950 dark:bg-emerald-900/60 text-white font-bold flex items-center justify-center text-xs shrink-0 overflow-hidden border border-slate-200 dark:border-slate-700">
                    {entry.photoURL ? (
                      <img
                        src={entry.photoURL}
                        alt={cleanName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      cleanName.slice(0, 2).toUpperCase()
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{cleanName}</span>
                      {isCurrentUser && (
                        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          (You)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {entry.trackLabel}
                      {entry.targetUniversity ? ` · ${entry.targetUniversity}` : ''}
                    </div>
                  </div>
                </div>

                {/* Metrics: Score & Streak */}
                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white flex items-center justify-end gap-1">
                      <Zap className="h-3.5 w-3.5 text-indigo-700 dark:text-emerald-400 shrink-0" />
                      {entry.bestUtmeScore > 0 ? (
                        <>
                          {entry.bestUtmeScore} <span className="text-[10px] font-normal text-slate-500">/400</span>
                        </>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 font-normal">No CBT yet</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {entry.questionsAnswered} solved
                    </div>
                  </div>

                  <div className="min-w-[60px] text-right">
                    <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/50 px-2.5 py-1 text-xs font-bold font-mono tabular-nums text-amber-800 dark:text-amber-300">
                      <Flame className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      {entry.streakDays}d
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Live scores &amp; streaks from real I-Teach students.
        </span>
        <span className="hidden sm:inline font-mono">2027 UTME Cohort</span>
      </div>
    </section>
  );
};
