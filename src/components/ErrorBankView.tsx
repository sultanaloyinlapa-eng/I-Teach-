import React, { useEffect, useState } from 'react';
import { Bookmark, Bot, CheckCircle2, Play, Trash2 } from 'lucide-react';
import type { BookmarkedQuestion, ErrorBankItem, SubjectId } from '../types';
import { SUBJECTS } from '../data/syllabus';
import { MathText } from './MathText';

interface ErrorBankViewProps {
  items: ErrorBankItem[];
  bookmarks?: BookmarkedQuestion[];
  onPracticeErrors: () => void;
  onPracticeBookmarks?: () => void;
  onRemoveItem: (questionId: string) => void;
  onRemoveBookmark?: (questionId: string) => void;
  onOpenTutor: (context: string, prompt?: string, subjectName?: string) => void;
}

export const ErrorBankView: React.FC<ErrorBankViewProps> = ({
  items,
  bookmarks = [],
  onPracticeErrors,
  onPracticeBookmarks,
  onRemoveItem,
  onRemoveBookmark,
  onOpenTutor,
}) => {
  const [viewMode, setViewMode] = useState<'errors' | 'bookmarks'>('errors');
  const [filterSub, setFilterSub] = useState<'all' | SubjectId>('all');

  const activeListLength = viewMode === 'errors' ? items.length : bookmarks.length;
  const filteredErrors = filterSub === 'all' ? items : items.filter((item) => item.question.subject_id === filterSub);
  const filteredBookmarks =
    filterSub === 'all' ? bookmarks : bookmarks.filter((bm) => bm.question.subject_id === filterSub);

  const subjectsPresent = Array.from(
    new Set(
      (viewMode === 'errors' ? items.map((i) => i.question.subject_id) : bookmarks.map((b) => b.question.subject_id)),
    ),
  );

  useEffect(() => {
    const activeFilteredLen = viewMode === 'errors' ? filteredErrors.length : filteredBookmarks.length;
    if (filterSub !== 'all' && activeFilteredLen === 0 && activeListLength > 0) {
      setFilterSub('all');
    }
  }, [filterSub, viewMode, filteredErrors.length, filteredBookmarks.length, activeListLength]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {viewMode === 'errors' ? 'Error Bank (Mistake Notebook)' : 'Bookmarked Questions'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {viewMode === 'errors' ? (
              <>
                Every missed question is saved here automatically. Answer a question right <strong>twice</strong> in Error Bank drills to clear it.
              </>
            ) : (
              'Tricky calculations, high-yield rules, and questions you starred for final revision.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                setViewMode('errors');
                setFilterSub('all');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'errors'
                  ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Missed ({items.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('bookmarks');
                setFilterSub('all');
              }}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'bookmarks'
                  ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Bookmark className="h-3 w-3" />
              Bookmarked ({bookmarks.length})
            </button>
          </div>

          {viewMode === 'errors' && items.length > 0 && (
            <button
              type="button"
              onClick={onPracticeErrors}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" />
              Practice Only My Mistakes ({items.length})
            </button>
          )}
          {viewMode === 'bookmarks' && bookmarks.length > 0 && onPracticeBookmarks && (
            <button
              type="button"
              onClick={onPracticeBookmarks}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" />
              Drill Bookmarked ({bookmarks.length})
            </button>
          )}
        </div>
      </div>

      {activeListLength === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          {viewMode === 'errors' ? (
            <>
              <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">Your Error Bank is Clear</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Whenever you miss a question in a Concept Check or CBT Simulator session, I-Teach saves it here so you never make the same exam mistake twice.
              </p>
            </>
          ) : (
            <>
              <Bookmark className="h-8 w-8 text-indigo-700 dark:text-emerald-400 mx-auto" />
              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">No Bookmarked Questions Yet</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Tap <strong>Save</strong> on any question in Lesson Concept Checks, CBT exams, or test results to keep it here for quick revision.
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterSub('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filterSub === 'all'
                  ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              All ({activeListLength})
            </button>
            {subjectsPresent.map((subId) => {
              const cnt =
                viewMode === 'errors'
                  ? items.filter((i) => i.question.subject_id === subId).length
                  : bookmarks.filter((b) => b.question.subject_id === subId).length;
              return (
                <button
                  key={subId}
                  type="button"
                  onClick={() => setFilterSub(subId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    filterSub === subId
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {SUBJECTS[subId].shortName} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {viewMode === 'errors'
              ? filteredErrors.map((item) => {
                  const q = item.question;
                  return (
                    <article key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{SUBJECTS[q.subject_id].name}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{q.topic_title || q.topic_id}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono tabular-nums">Mastery Streak: {item.correct_streak}/2</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(q.id)}
                          className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600"
                          title="Remove from Error Bank"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>

                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        <MathText text={q.question_latex} />
                      </div>

                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                        Correct Option ({q.correct_option}): <MathText text={q.options[q.correct_option]} />
                      </div>

                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {q.solution_steps.map((s, idx) => (
                          <div key={idx}><MathText text={s} /></div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenTutor(
                            `Subject: ${SUBJECTS[q.subject_id].name}\nTopic: ${q.topic_title || q.topic_id}\nError Bank Question: ${q.question_latex}\nCorrect: ${q.correct_option}) ${q.options[q.correct_option]}`,
                            'Please coach me step-by-step on this question so I never miss it again.',
                            SUBJECTS[q.subject_id].name,
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        Coach Me on This Question
                      </button>
                    </article>
                  );
                })
              : filteredBookmarks.map((bm) => {
                  const q = bm.question;
                  return (
                    <article key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{SUBJECTS[q.subject_id].name}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{q.topic_title || q.topic_id}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="capitalize">{q.difficulty}</span>
                        </div>
                        {onRemoveBookmark && (
                          <button
                            type="button"
                            onClick={() => onRemoveBookmark(q.id)}
                            className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600"
                            title="Remove bookmark"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        <MathText text={q.question_latex} />
                      </div>

                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                        Correct Option ({q.correct_option}): <MathText text={q.options[q.correct_option]} />
                      </div>

                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {q.solution_steps.map((s, idx) => (
                          <div key={idx}><MathText text={s} /></div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenTutor(
                            `Subject: ${SUBJECTS[q.subject_id].name}\nTopic: ${q.topic_title || q.topic_id}\nBookmarked Question: ${q.question_latex}\nCorrect: ${q.correct_option}) ${q.options[q.correct_option]}`,
                            'Walk me through this bookmarked question and any related JAMB traps.',
                            SUBJECTS[q.subject_id].name,
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        Review with AI Tutor
                      </button>
                    </article>
                  );
                })}
          </div>
        </>
      )}
    </div>
  );
};
