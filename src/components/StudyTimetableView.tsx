import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckSquare, Sparkles, Square } from 'lucide-react';
import type { StudyTimetableResponse, SubjectId, UserProfile } from '../types';
import { SUBJECTS } from '../data/syllabus';
import { postJson, postSse } from '../utils/api';

interface StudyTimetableViewProps {
  profile: UserProfile;
  timetable: StudyTimetableResponse | null;
  checkedTasks: Record<string, boolean>;
  onSaveTimetable: (tt: StudyTimetableResponse, examDate: string, dailyHours: number) => void;
  onToggleTask: (taskKey: string) => void;
}

export const StudyTimetableView: React.FC<StudyTimetableViewProps> = ({
  profile,
  timetable,
  checkedTasks,
  onSaveTimetable,
  onToggleTask,
}) => {
  const [examDate, setExamDate] = useState(profile.target_exam_date || '2027-04-15');
  const [dailyHours, setDailyHours] = useState(profile.daily_hours || 2);
  const [weakSubjects, setWeakSubjects] = useState<SubjectId[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setExamDate(profile.target_exam_date || '2027-04-15');
    setDailyHours(profile.daily_hours || 2);
  }, [profile.target_exam_date, profile.daily_hours]);

  const toggleWeak = (subId: SubjectId) => {
    setWeakSubjects((prev) => (prev.includes(subId) ? prev.filter((s) => s !== subId) : [...prev, subId]));
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  const generatePlan = async () => {
    const safeExamDate = examDate && examDate >= todayIso ? examDate : todayIso;
    if (safeExamDate !== examDate) {
      setExamDate(safeExamDate);
    }
    setLoading(true);
    setError(null);
    const payload = {
      track_label: profile.track_label,
      subjects: profile.subjects.map((s) => SUBJECTS[s].name),
      target_exam_date: safeExamDate,
      daily_hours: dailyHours,
      weak_subjects: weakSubjects.map((s) => SUBJECTS[s].name),
    };

    try {
      let resolved: StudyTimetableResponse | null = null;
      await postSse<{ timetable: StudyTimetableResponse }>(
        '/api/timetable/stream',
        payload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'complete' && data.timetable) {
              resolved = data.timetable as StudyTimetableResponse;
            }
          },
          onJsonFallback: (data) => {
            if (data.timetable) {
              resolved = data.timetable;
            }
          },
        },
        { inactivityTimeoutMs: 45_000 },
      );

      if (!resolved) {
        const fallback = await postJson<{ timetable: StudyTimetableResponse }>('/api/timetable', payload, {
          timeoutMs: 95_000,
        });
        resolved = fallback.timetable;
      }
      onSaveTimetable(resolved, safeExamDate, dailyHours);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate timetable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">AI Study Timetable Builder</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Build a realistic 4-week JAMB Science reading plan tailored to your daily hours and weak subjects.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Target JAMB Exam Date</label>
            <input
              type="date"
              min={todayIso}
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <span>Daily Study Time</span>
              <span className="font-mono tabular-nums">{dailyHours} hrs / day</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="w-full accent-emerald-600 mt-2"
            />
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Which subjects need extra focus?</div>
          <div className="flex flex-wrap gap-2">
            {profile.subjects.map((subId) => {
              const active = weakSubjects.includes(subId);
              return (
                <button
                  key={subId}
                  type="button"
                  onClick={() => toggleWeak(subId)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {SUBJECTS[subId].name}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void generatePlan()}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {loading ? 'Building Your 4-Week Schedule…' : timetable ? 'Regenerate Study Plan' : 'Generate Study Plan'}
        </button>
      </section>

      {timetable && (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-start gap-3">
            <CalendarDays className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-800 dark:text-slate-200">{timetable.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {timetable.weeks.map((wk) => (
              <section key={wk.week_number} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Week {wk.week_number}</div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{wk.focus_theme}</h3>
                </div>

                <div className="space-y-2">
                  {wk.daily_plan.map((item, idx) => {
                    const taskKey = `w${wk.week_number}_${idx}`;
                    const done = Boolean(checkedTasks[taskKey]);
                    return (
                      <button
                        key={taskKey}
                        type="button"
                        onClick={() => onToggleTask(taskKey)}
                        className={`w-full flex items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                          done
                            ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-500 line-through'
                            : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {done ? (
                          <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold">
                            {item.day} · {item.subject} <span className="font-mono text-[11px] text-slate-500">({item.minutes}m)</span>
                          </div>
                          <div className="mt-0.5">{item.topic} — {item.activity}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
