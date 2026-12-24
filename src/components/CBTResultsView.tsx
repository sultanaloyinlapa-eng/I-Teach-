import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Stethoscope,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { CBTResult, ChallengeAttempt, QuestionItem, QuizChallenge, SubjectId } from '../types';
import { SUBJECTS } from '../data/syllabus';
import { MathText } from './MathText';
import { postJson, postSse } from '../utils/api';

interface MistakeDiagnosis {
  headline_feedback: string;
  mistake_patterns: Array<{
    pattern_title: string;
    explanation: string;
    quick_fix_rule: string;
  }>;
  priority_topics: Array<{
    subject_id: string;
    topic_title: string;
    action_tip: string;
  }>;
}

interface CBTResultsViewProps {
  result: CBTResult;
  bookmarkedIds?: Set<string>;
  activeChallenge?: QuizChallenge | null;
  challengeAttempts?: ChallengeAttempt[];
  onToggleBookmark?: (question: QuestionItem) => void;
  onRetakeNew: () => void;
  onGenerateFresh?: () => void;
  onPracticeMissed: () => void;
  onOpenTopicByTitle: (subjectId: SubjectId, topicTitle: string) => void;
  onOpenTutor: (context: string, prompt?: string, subjectName?: string) => void;
  onPrintReport?: (result: CBTResult) => void;
  onCreateChallenge?: () => Promise<QuizChallenge | null>;
  onCopyChallengeLink?: (challenge: QuizChallenge) => void;
}

export const CBTResultsView: React.FC<CBTResultsViewProps> = ({
  result,
  bookmarkedIds,
  activeChallenge,
  challengeAttempts = [],
  onToggleBookmark,
  onRetakeNew,
  onGenerateFresh,
  onPracticeMissed,
  onOpenTopicByTitle,
  onOpenTutor,
  onPrintReport,
  onCreateChallenge,
  onCopyChallengeLink,
}) => {
  const [diagnosis, setDiagnosis] = useState<MistakeDiagnosis | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [creatingChallenge, setCreatingChallenge] = useState(false);
  const [sharedChallenge, setSharedChallenge] = useState<QuizChallenge | null>(activeChallenge || null);
  const [challengeShareError, setChallengeShareError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setSharedChallenge(activeChallenge || null);
    setChallengeShareError(null);
    setCopiedLink(false);
  }, [result.id, activeChallenge]);

  const accuracyPct = result.total_questions > 0 ? Math.round((result.correct_count / result.total_questions) * 100) : 0;

  // Automatic Weak-Topic Auto-Repair clustering from missed questions
  const weakTopics = useMemo(() => {
    const map = new Map<string, { subjectId: SubjectId; topicTitle: string; missCount: number }>();
    for (const m of result.missed_questions) {
      const subId = m.question.subject_id;
      const title = (m.question.topic_title || m.question.topic_id || SUBJECTS[subId]?.name || 'Core Topic').trim();
      const key = `${subId}::${title.toLowerCase()}`;
      const cur = map.get(key);
      if (cur) {
        cur.missCount += 1;
      } else {
        map.set(key, { subjectId: subId, topicTitle: title, missCount: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.missCount - a.missCount).slice(0, 3);
  }, [result.missed_questions]);

  const weakestTopic = weakTopics[0] || null;

  const runMistakeDoctor = async () => {
    if (result.missed_questions.length === 0) return;
    setLoadingDoc(true);
    setDocError(null);
    const payload = {
      subject_summary: result.subject_breakdown,
      missed_items: result.missed_questions.map((m) => ({
        subject_id: m.question.subject_id,
        topic_id: m.question.topic_id,
        topic_title: m.question.topic_title,
        question_latex: m.question.question_latex,
        selected_option: m.selected_option,
        correct_option: m.question.correct_option,
        common_trap: m.question.common_trap,
      })),
    };

    try {
      let resolved: MistakeDiagnosis | null = null;
      await postSse<{ diagnosis: MistakeDiagnosis }>(
        '/api/mistake-doctor/stream',
        payload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'complete' && data.diagnosis) {
              resolved = data.diagnosis as MistakeDiagnosis;
            }
          },
          onJsonFallback: (data) => {
            if (data.diagnosis) {
              resolved = data.diagnosis;
            }
          },
        },
        { inactivityTimeoutMs: 45_000 },
      );

      if (!resolved) {
        const fallback = await postJson<{ diagnosis: MistakeDiagnosis }>('/api/mistake-doctor', payload, {
          timeoutMs: 95_000,
        });
        resolved = fallback.diagnosis;
      }
      setDiagnosis(resolved);
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Unable to reach AI Mistake Doctor.');
    } finally {
      setLoadingDoc(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Score Summary Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>Test Complete</span>
              <span aria-hidden="true"> · </span>
              <span className="capitalize">{result.mode.replace('_', ' ')}</span>
              {result.duration_seconds > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {Math.floor(result.duration_seconds / 60)}m {result.duration_seconds % 60}s
                  </span>
                </>
              )}
              {typeof result.avg_seconds_per_question === 'number' && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      result.avg_seconds_per_question <= 40
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {result.avg_seconds_per_question}s / Q (JAMB target ≤40s)
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1 text-2xl md:text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {result.scaled_utme_score !== undefined
                ? `${result.scaled_utme_score} / 400 UTME Score`
                : `${result.correct_count} / ${result.total_questions} (${accuracyPct}%)`}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {accuracyPct >= 75
                ? 'Strong command! Keep sharpening your speed on tough calculation items.'
                : accuracyPct >= 50
                  ? 'Solid foundation—run the AI Mistake Doctor below to fix the patterns costing you marks.'
                  : 'Every missed question has been saved to your Error Bank. Let’s diagnose and re-teach them.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {result.missed_questions.length > 0 && (
              <button
                type="button"
                onClick={onPracticeMissed}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Re-test Missed ({result.missed_questions.length})
              </button>
            )}
            {onCreateChallenge && !activeChallenge && result.total_questions >= 1 && (
              <button
                type="button"
                disabled={creatingChallenge}
                onClick={async () => {
                  setCreatingChallenge(true);
                  setChallengeShareError(null);
                  try {
                    const ch = await onCreateChallenge();
                    if (ch) {
                      setSharedChallenge(ch);
                      setCopiedLink(true);
                      window.setTimeout(() => setCopiedLink(false), 2500);
                    }
                  } catch (err) {
                    setChallengeShareError(err instanceof Error ? err.message : 'Sign in with Google to share challenges.');
                  } finally {
                    setCreatingChallenge(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-2.5 text-xs font-semibold text-indigo-950 dark:text-emerald-300 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/60 disabled:opacity-50 whitespace-nowrap"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
                {creatingChallenge ? 'Creating Link…' : copiedLink ? 'Challenge Copied!' : 'Challenge Friends'}
              </button>
            )}
            {onPrintReport && (
              <button
                type="button"
                onClick={() => onPrintReport(result)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5 text-emerald-600" />
                Export PDF Report
              </button>
            )}
            {onGenerateFresh && result.mode !== 'error_bank' && !activeChallenge && (
              <button
                type="button"
                onClick={onGenerateFresh}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate Fresh Questions
              </button>
            )}
            <button
              type="button"
              onClick={onRetakeNew}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              New CBT Session
            </button>
          </div>
        </div>

        {(sharedChallenge || challengeShareError) && (
          <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            {challengeShareError ? (
              <span className="text-rose-700 dark:text-rose-300 font-medium">{challengeShareError}</span>
            ) : sharedChallenge ? (
              <>
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-amber-500" />
                    Friend Challenge Ready: {sharedChallenge.title}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    Share this link so friends race the same {sharedChallenge.questionCount} questions under the same clock.
                  </div>
                </div>
                {onCopyChallengeLink && (
                  <button
                    type="button"
                    onClick={() => {
                      onCopyChallengeLink(sharedChallenge);
                      setCopiedLink(true);
                      window.setTimeout(() => setCopiedLink(false), 2200);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                    {copiedLink ? 'Link Copied' : 'Copy Invite Link'}
                  </button>
                )}
              </>
            ) : null}
          </div>
        )}

        {activeChallenge && challengeAttempts.length > 0 && (
          <div className="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/25 p-4 space-y-2.5">
            <div className="text-xs font-bold text-indigo-950 dark:text-white flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-amber-500" />
              Challenge Race Standings ({challengeAttempts.length} {challengeAttempts.length === 1 ? 'racer' : 'racers'})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {challengeAttempts.slice(0, 6).map((att, idx) => (
                <div
                  key={att.attemptId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                    <span className="font-mono text-slate-400 mr-1.5">#{idx + 1}</span>
                    {att.playerName}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {att.correctCount}/{att.totalQuestions} · {att.durationSeconds}s
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Subject Breakdown Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {result.subject_breakdown.map((sub) => {
            const pct = sub.total > 0 ? Math.round((sub.correct / sub.total) * 100) : 0;
            return (
              <div key={sub.subject_id} className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
                  <span>{sub.subject_name}</span>
                  <span className="font-mono tabular-nums">{sub.scaled_100}/100</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <span>
                    {sub.correct} of {sub.total} correct ({pct}%)
                  </span>
                  {typeof sub.avg_seconds === 'number' && (
                    <span className={sub.avg_seconds <= 40 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                      {sub.avg_seconds}s/Q
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weak-Topic Auto-Repair Loop */}
      {weakestTopic && (
        <section className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Weak-Topic Auto-Repair
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {weakestTopic.topicTitle} ({SUBJECTS[weakestTopic.subjectId]?.shortName})
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                  You missed <strong className="font-mono tabular-nums">{weakestTopic.missCount}</strong>{' '}
                  {weakestTopic.missCount === 1 ? 'question' : 'questions'} here. Jump straight into its 5-Step Lesson to lock in the core rule and formulas.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenTopicByTitle(weakestTopic.subjectId, weakestTopic.topicTitle)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
            >
              Fix My Weakest Topic
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {weakTopics.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-amber-200/70 dark:border-amber-900/60 text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Also revise:</span>
              {weakTopics.slice(1).map((wt) => (
                <button
                  key={`${wt.subjectId}_${wt.topicTitle}`}
                  type="button"
                  onClick={() => onOpenTopicByTitle(wt.subjectId, wt.topicTitle)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-emerald-600"
                >
                  <span>{wt.topicTitle}</span>
                  <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">({wt.missCount})</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* AI Mistake Doctor */}
      {result.missed_questions.length > 0 && (
        <section className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-300">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">AI Mistake Doctor</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Diagnoses ONLY your {result.missed_questions.length} missed questions into a fast recovery plan.</p>
              </div>
            </div>
            {!diagnosis && (
              <button
                type="button"
                disabled={loadingDoc}
                onClick={runMistakeDoctor}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {loadingDoc ? 'Analyzing Mistakes…' : 'Diagnose My Mistakes'}
              </button>
            )}
          </div>

          {docError && (
            <div className="mt-4 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-800 dark:text-rose-200">
              {docError}
            </div>
          )}

          {diagnosis && (
            <div className="mt-5 space-y-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                <MathText text={diagnosis.headline_feedback} />
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {diagnosis.mistake_patterns.map((pat, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-1.5">
                    <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-300">Pattern {idx + 1}: {pat.pattern_title}</div>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300"><MathText text={pat.explanation} /></p>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 pt-1">
                      Quick Fix: <MathText text={pat.quick_fix_rule} />
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">Priority Topics to Revise Next</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {diagnosis.priority_topics.map((pt, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{pt.topic_title}</div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5"><MathText text={pt.action_tip} /></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenTopicByTitle((pt.subject_id as SubjectId) || result.subject_breakdown[0].subject_id, pt.topic_title)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
                      >
                        Revise <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Detailed Solution Review for Missed Questions */}
      {result.missed_questions.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Missed Questions Review ({result.missed_questions.length})</h3>
          <div className="space-y-4">
            {result.missed_questions.map(({ question: q, selected_option }, idx) => (
              <div key={q.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    <span>{q.topic_title || q.subject_id}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{q.difficulty}</span>
                  </div>
                  {onToggleBookmark && (
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        bookmarkedIds?.has(q.id)
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-emerald-950/50 text-indigo-900 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${bookmarkedIds?.has(q.id) ? 'fill-current' : ''}`} />
                      {bookmarkedIds?.has(q.id) ? 'Saved' : 'Save for Revision'}
                    </button>
                  )}
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  <span className="font-mono text-xs text-slate-400 mr-2">{idx + 1}.</span>
                  <MathText text={q.question_latex} />
                </div>

                <div className="flex flex-wrap gap-4 text-xs pt-1">
                  <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-medium">
                    <XCircle className="h-3.5 w-3.5" />
                    Your answer: {selected_option ? `${selected_option}) ` : 'Unanswered'}
                    {selected_option && <MathText text={q.options[selected_option]} />}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Correct: {q.correct_option}) <MathText text={q.options[q.correct_option]} />
                  </span>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  {q.solution_steps.map((s, sIdx) => (
                    <div key={sIdx}><MathText text={s} /></div>
                  ))}
                  {q.common_trap && (
                    <div className="text-amber-800 dark:text-amber-300 pt-1">
                      <strong>Trap:</strong> <MathText text={q.common_trap} />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      `Subject: ${SUBJECTS[q.subject_id]?.name || q.subject_id}\nTopic: ${q.topic_title || q.topic_id}\nQuestion: ${q.question_latex}\nStudent picked: ${selected_option || 'Nothing'}\nCorrect: ${q.correct_option}) ${q.options[q.correct_option]}`,
                      `Explain clearly why option ${q.correct_option} is right and why ${selected_option || 'skipping'} lost marks.`,
                      SUBJECTS[q.subject_id]?.name,
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask I-Teach why my choice was wrong
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
