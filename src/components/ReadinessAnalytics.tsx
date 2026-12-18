import React, { useMemo, useState } from 'react';
import { Clock, Play, Target, TrendingUp } from 'lucide-react';
import type { CBTResult, SubjectId, UserProfile } from '../types';
import { getTopicsForSubject, SUBJECTS } from '../data/syllabus';

interface ReadinessAnalyticsProps {
  profile: UserProfile;
  cbtResults: CBTResult[];
  masteredBySubject: Record<SubjectId, { mastered: number; total: number }>;
  onLaunchCBT: () => void;
}

export const ReadinessAnalytics: React.FC<ReadinessAnalyticsProps> = ({
  profile,
  cbtResults,
  masteredBySubject,
  onLaunchCBT,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // Per-subject CBT accuracy & time-per-question pacing
  const subjectMetrics = useMemo(() => {
    return profile.subjects.map((subId) => {
      const breakdowns = cbtResults.flatMap((r) =>
        r.subject_breakdown
          .filter((b) => b.subject_id === subId)
          .map((b) => ({
            ...b,
            fallbackPace:
              typeof b.avg_seconds === 'number'
                ? b.avg_seconds
                : typeof r.avg_seconds_per_question === 'number'
                  ? r.avg_seconds_per_question
                  : r.duration_seconds > 0 && r.total_questions > 0
                    ? Math.max(1, Math.round(r.duration_seconds / r.total_questions))
                    : null,
          })),
      );

      const avgAccuracy =
        breakdowns.length > 0
          ? Math.round(breakdowns.reduce((s, b) => s + b.scaled_100, 0) / breakdowns.length)
          : null;

      const pacedItems = breakdowns.filter((b) => typeof b.fallbackPace === 'number');
      const avgPaceSec =
        pacedItems.length > 0
          ? Math.round(pacedItems.reduce((s, b) => s + (b.fallbackPace || 0), 0) / pacedItems.length)
          : null;

      const prog = masteredBySubject[subId] || {
        mastered: 0,
        total: getTopicsForSubject(subId).length || 1,
      };
      const syllabusPct = prog.total > 0 ? Math.round((prog.mastered / prog.total) * 100) : 0;

      // Estimated /100 subject readiness (blends CBT score when available with syllabus mastery)
      const projected100 =
        avgAccuracy !== null
          ? Math.round(avgAccuracy * 0.8 + syllabusPct * 0.2)
          : syllabusPct > 0
            ? Math.min(85, 35 + Math.round(syllabusPct * 0.5))
            : null;

      return {
        subjectId: subId,
        name: SUBJECTS[subId].name,
        shortName: SUBJECTS[subId].shortName,
        avgAccuracy,
        avgPaceSec,
        syllabusPct,
        projected100,
        testCount: breakdowns.length,
      };
    });
  }, [cbtResults, masteredBySubject, profile.subjects]);

  // Projected /400 score
  const latestFullMock = useMemo(() => cbtResults.find((r) => r.mode === 'full_utme' && typeof r.scaled_utme_score === 'number'), [cbtResults]);

  const projectedUtme400 = useMemo(() => {
    const valid = subjectMetrics.filter((m) => m.projected100 !== null);
    if (valid.length === 0) return null;
    if (valid.length === 4) {
      return valid.reduce((s, m) => s + (m.projected100 || 0), 0);
    }
    const mean = valid.reduce((s, m) => s + (m.projected100 || 0), 0) / valid.length;
    return Math.round(mean * 4);
  }, [subjectMetrics]);

  // Overall pacing across timed sessions
  const overallAvgPace = useMemo(() => {
    const paced = cbtResults.filter(
      (r) =>
        typeof r.avg_seconds_per_question === 'number' ||
        (r.mode !== 'study' && r.duration_seconds > 0 && r.total_questions > 0),
    );
    if (paced.length === 0) return null;
    const sum = paced.reduce(
      (acc, r) =>
        acc +
        (typeof r.avg_seconds_per_question === 'number'
          ? r.avg_seconds_per_question
          : Math.max(1, Math.round(r.duration_seconds / r.total_questions))),
      0,
    );
    return Math.round(sum / paced.length);
  }, [cbtResults]);

  // Chronological trend points (up to last 10 sessions, oldest -> newest)
  const trendPoints = useMemo(() => {
    const recent = cbtResults.slice(0, 10).reverse();
    return recent.map((r, idx) => {
      const pct =
        typeof r.scaled_utme_score === 'number'
          ? Math.round((r.scaled_utme_score / 400) * 100)
          : r.total_questions > 0
            ? Math.round((r.correct_count / r.total_questions) * 100)
            : 0;
      const pace =
        typeof r.avg_seconds_per_question === 'number'
          ? r.avg_seconds_per_question
          : r.duration_seconds > 0 && r.total_questions > 0
            ? Math.round(r.duration_seconds / r.total_questions)
            : null;
      return {
        id: r.id,
        label: `T${idx + 1}`,
        modeLabel: r.mode.replace('_', ' '),
        pct,
        utmeEquiv: Math.round(pct * 4),
        pace,
        dateLabel: (r.created_at || '').slice(5, 10) || '—',
      };
    });
  }, [cbtResults]);

  // SVG chart coordinates (viewBox 440 x 140)
  const chartW = 440;
  const chartH = 140;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const coords = trendPoints.map((pt, i) => {
    const x =
      trendPoints.length === 1
        ? padL + plotW / 2
        : padL + (i / (trendPoints.length - 1)) * plotW;
    const y = padT + (1 - Math.min(100, Math.max(0, pt.pct)) / 100) * plotH;
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const activePoint =
    selectedIdx !== null && coords[selectedIdx]
      ? coords[selectedIdx]
      : coords.length > 0
        ? coords[coords.length - 1]
        : null;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Readiness Score &amp; Speed Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Projected /400 UTME score from your CBT sessions and syllabus mastery, benchmarked against JAMB’s 40s/question pace.
          </p>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Projected UTME Score</span>
            <Target className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {projectedUtme400 !== null ? `${projectedUtme400} / 400` : '— / 400'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {latestFullMock?.scaled_utme_score !== undefined
              ? `Latest full mock: ${latestFullMock.scaled_utme_score}/400`
              : 'Take a CBT drill or master topics to project'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Average Speed / Question</span>
            <Clock className="h-3.5 w-3.5 text-indigo-700 dark:text-emerald-400" />
          </div>
          <div
            className={`mt-1 text-2xl font-bold font-mono tabular-nums ${
              overallAvgPace === null
                ? 'text-slate-900 dark:text-white'
                : overallAvgPace <= 40
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {overallAvgPace !== null ? `${overallAvgPace}s / Q` : '— s / Q'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            JAMB benchmark: ≤40s (180 Qs in 120 mins)
          </div>
        </div>

        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Completed CBT Sessions</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {cbtResults.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {cbtResults.length > 0
              ? `Last accuracy: ${Math.round((cbtResults[0].correct_count / Math.max(1, cbtResults[0].total_questions)) * 100)}%`
              : 'Ready for your first diagnostic test'}
          </div>
        </div>
      </div>

      {/* Trend Chart + Per-Subject Pacing Split */}
      {trendPoints.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Unlock your score trend &amp; time-per-question curve
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Complete a quick 12-minute Topic Sprint or Single-Subject Drill to start tracking your accuracy and speed across all 4 subjects.
            </p>
          </div>
          <button
            type="button"
            onClick={onLaunchCBT}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            Launch First CBT Drill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* SVG Score Trend */}
          <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Recent CBT Accuracy Trend (%)
              </span>
              {activePoint && (
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {activePoint.label} ({activePoint.modeLabel}): {activePoint.pct}% (~{activePoint.utmeEquiv}/400)
                  {activePoint.pace !== null ? ` · ${activePoint.pace}s/Q` : ''}
                </span>
              )}
            </div>

            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-36 overflow-visible"
              role="img"
              aria-label="CBT accuracy trend chart"
            >
              {/* Grid lines at 25, 50, 75, 100 */}
              {[25, 50, 75, 100].map((val) => {
                const y = padT + (1 - val / 100) * plotH;
                return (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeDasharray={val === 75 ? '3 3' : undefined}
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-400 text-[9px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Connecting line */}
              {coords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {/* Data nodes */}
              {coords.map((pt, i) => {
                const isSelected = activePoint?.id === pt.id;
                return (
                  <g
                    key={pt.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setSelectedIdx(i)}
                    onClick={() => setSelectedIdx(i)}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 5.5 : 4}
                      fill={isSelected ? '#1e1b4b' : '#059669'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.x}
                      y={chartH - 5}
                      textAnchor="middle"
                      className="fill-slate-400 text-[9px] font-mono"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Per-Subject Accuracy & Pacing Breakdown */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Subject Accuracy &amp; Speed Breakdown
            </div>
            {subjectMetrics.map((m) => (
              <div
                key={m.subjectId}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">{m.shortName}</span>
                  <div className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
                    <span>{m.avgAccuracy !== null ? `CBT ${m.avgAccuracy}%` : `Syllabus ${m.syllabusPct}%`}</span>
                    {m.avgPaceSec !== null && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className={m.avgPaceSec <= 40 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                          {m.avgPaceSec}s/Q
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${m.avgAccuracy !== null ? m.avgAccuracy : m.syllabusPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
