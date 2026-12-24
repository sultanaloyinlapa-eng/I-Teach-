import React from 'react';
import type { FormulaEntry, ExamConstant } from '../data/formulaSheet';
import { SUBJECTS } from '../data/syllabus';
import type { CBTResult, LessonContent, SyllabusTopic } from '../types';
import { MathText } from './MathText';

export type PrintJob =
  | {
      kind: 'lesson_worksheet';
      topic: SyllabusTopic;
      lesson: LessonContent | null;
      includeAnswers: boolean;
    }
  | {
      kind: 'cbt_report';
      result: CBTResult;
      studentName: string;
      trackLabel: string;
    }
  | {
      kind: 'formula_sheet';
      subjectLabel: string;
      formulas: FormulaEntry[];
      constants: ExamConstant[];
    };

export const PrintableSheet: React.FC<{ job: PrintJob | null }> = ({ job }) => {
  if (!job) return null;

  const printedDate = new Date().toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="hidden print:block bg-white text-slate-900 text-[12px] leading-relaxed">
      {/* Shared Printable Header */}
      <header className="flex items-start justify-between border-b-2 border-indigo-950 pb-3 mb-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
            I-Teach · Nigerian JAMB UTME Study Worksheet &amp; Report
          </div>
          <h1 className="text-xl font-bold text-slate-950 mt-0.5">
            {job.kind === 'lesson_worksheet'
              ? `${SUBJECTS[job.topic.subject_id].name}: ${job.topic.title}`
              : job.kind === 'cbt_report'
                ? 'CBT Diagnostic Performance Report'
                : `JAMB Formula & Constants Sheet (${job.subjectLabel})`}
          </h1>
        </div>
        <div className="text-right text-[10px] font-mono text-slate-600">
          <div>Generated {printedDate}</div>
          <div>Topic / Mode Printable PDF</div>
        </div>
      </header>

      {job.kind === 'lesson_worksheet' && (
        <div className="space-y-5">
          {/* Objectives & Summary */}
          <section className="print-avoid-break border border-slate-300 rounded-lg p-3.5">
            <h2 className="text-sm font-bold text-indigo-950 mb-1.5">1. Syllabus Objectives &amp; Scope</h2>
            <ul className="list-disc pl-5 space-y-1">
              {job.topic.objectives.map((obj, idx) => (
                <li key={idx}>
                  <MathText text={obj} />
                </li>
              ))}
            </ul>
            {job.topic.summary_notes && (
              <div className="mt-3 pt-2.5 border-t border-slate-200">
                <div className="font-semibold text-slate-900 mb-1">Quick Revision Summary</div>
                <MathText text={job.topic.summary_notes} />
              </div>
            )}
          </section>

          {/* Lesson Core Notes & Worked Examples */}
          {job.lesson && (
            <>
              <section className="space-y-2.5">
                <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1">
                  2. Core Concepts &amp; Key Formulas
                </h2>
                {job.lesson.core_sections.map((sec, idx) => (
                  <div key={idx} className="print-avoid-break border border-slate-200 rounded-lg p-3 space-y-1.5">
                    <div className="font-bold text-slate-950">{sec.heading}</div>
                    <div>
                      <MathText text={sec.explanation_markdown} />
                    </div>
                    {sec.key_formula_latex && (
                      <div className="bg-slate-50 border border-slate-200 rounded px-3 py-1.5 font-mono">
                        <MathText text={sec.key_formula_latex} />
                      </div>
                    )}
                  </div>
                ))}
              </section>

              {job.lesson.worked_examples.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1">
                    3. Worked Examples &amp; JAMB Traps
                  </h2>
                  {job.lesson.worked_examples.map((ex, idx) => (
                    <div key={idx} className="print-avoid-break border border-slate-200 rounded-lg p-3 space-y-1">
                      <div className="text-[11px] font-bold text-emerald-800">{ex.level}</div>
                      <div className="font-medium">
                        <MathText text={ex.problem} />
                      </div>
                      <div className="text-[11px] text-slate-700">
                        <strong>Given:</strong> <MathText text={ex.given} /> · <strong>Formula:</strong>{' '}
                        <MathText text={ex.formula} />
                      </div>
                      {'steps' in ex && ex.steps && (
                        <ol className="list-decimal pl-5 space-y-0.5 text-[11px]">
                          {ex.steps.map((s, sIdx) => (
                            <li key={sIdx}>
                              <MathText text={s} />
                            </li>
                          ))}
                        </ol>
                      )}
                      {'final_answer' in ex && ex.final_answer && (
                        <div className="font-semibold text-slate-950">
                          Final Answer: <MathText text={ex.final_answer} />
                        </div>
                      )}
                    </div>
                  ))}
                  {job.lesson.jamb_traps.length > 0 && (
                    <div className="print-avoid-break border border-amber-400 bg-amber-50/40 rounded-lg p-3">
                      <div className="font-bold text-amber-950 mb-1">Common JAMB Exam Traps</div>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {job.lesson.jamb_traps.map((trap, i) => (
                          <li key={i}>
                            <MathText text={trap} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {/* Practice Worksheet Questions */}
              {job.lesson.questions.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1">
                    4. Practice Worksheet ({job.lesson.questions.length} Questions)
                  </h2>
                  {job.lesson.questions.map((q, idx) => (
                    <div key={q.id} className="print-avoid-break border-b border-slate-200 pb-2.5 space-y-1.5">
                      <div className="font-medium">
                        <span className="font-mono font-bold mr-1.5">{idx + 1}.</span>
                        <MathText text={q.question_latex} />
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-4 text-[11px]">
                        {(['A', 'B', 'C', 'D'] as const).map((k) => (
                          <div key={k}>
                            <strong className="font-mono">{k}.</strong> <MathText text={q.options[k]} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {/* Optional Answer Key Page */}
              {job.includeAnswers && job.lesson.questions.length > 0 && (
                <section className="print-page-break space-y-2.5">
                  <h2 className="text-sm font-bold text-indigo-950 border-b-2 border-indigo-950 pb-1">
                    Answer Key &amp; Step-by-Step Solutions
                  </h2>
                  {job.lesson.questions.map((q, idx) => (
                    <div key={q.id} className="print-avoid-break border border-slate-200 rounded p-2.5 space-y-1 text-[11px]">
                      <div className="font-bold text-emerald-800">
                        Q{idx + 1}. Answer: {q.correct_option}
                      </div>
                      {q.solution_steps.map((s, sIdx) => (
                        <div key={sIdx}>
                          <MathText text={s} />
                        </div>
                      ))}
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
        </div>
      )}

      {job.kind === 'cbt_report' && (
        <div className="space-y-5">
          <section className="print-avoid-break border border-slate-300 rounded-lg p-4 grid grid-cols-3 gap-4">
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Candidate</div>
              <div className="font-bold text-sm">{job.studentName}</div>
              <div className="text-[11px] text-slate-600">{job.trackLabel}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Score</div>
              <div className="font-bold text-lg font-mono">
                {job.result.scaled_utme_score !== undefined
                  ? `${job.result.scaled_utme_score} / 400 UTME`
                  : `${job.result.correct_count} / ${job.result.total_questions} (${Math.round(
                      (job.result.correct_count / Math.max(1, job.result.total_questions)) * 100,
                    )}%)`}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Pacing &amp; Mode</div>
              <div className="font-mono font-semibold capitalize">
                {job.result.mode.replace('_', ' ')}
                {typeof job.result.avg_seconds_per_question === 'number'
                  ? ` · ${job.result.avg_seconds_per_question}s/Q`
                  : ''}
              </div>
              <div className="text-[11px] text-slate-600">
                Duration: {Math.floor(job.result.duration_seconds / 60)}m {job.result.duration_seconds % 60}s
              </div>
            </div>
          </section>

          <section className="print-avoid-break">
            <h2 className="text-sm font-bold text-indigo-950 mb-2">Subject-by-Subject Performance</h2>
            <table className="w-full border-collapse border border-slate-300 text-left text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-1.5">Subject</th>
                  <th className="border border-slate-300 px-3 py-1.5">Correct / Total</th>
                  <th className="border border-slate-300 px-3 py-1.5">Scaled / 100</th>
                  <th className="border border-slate-300 px-3 py-1.5">Avg Pace</th>
                </tr>
              </thead>
              <tbody>
                {job.result.subject_breakdown.map((sub) => (
                  <tr key={sub.subject_id}>
                    <td className="border border-slate-300 px-3 py-1.5 font-semibold">{sub.subject_name}</td>
                    <td className="border border-slate-300 px-3 py-1.5 font-mono">
                      {sub.correct} / {sub.total}
                    </td>
                    <td className="border border-slate-300 px-3 py-1.5 font-mono">{sub.scaled_100}/100</td>
                    <td className="border border-slate-300 px-3 py-1.5 font-mono">
                      {typeof sub.avg_seconds === 'number' ? `${sub.avg_seconds}s/Q` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {job.result.missed_questions.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1">
                Missed Questions &amp; Step-by-Step Corrections ({job.result.missed_questions.length})
              </h2>
              {job.result.missed_questions.map(({ question: q, selected_option }, idx) => (
                <div key={q.id} className="print-avoid-break border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="text-[10px] font-mono text-slate-500">
                    {SUBJECTS[q.subject_id]?.shortName} · {q.topic_title || q.topic_id}
                  </div>
                  <div className="font-medium">
                    <span className="font-mono font-bold mr-1">{idx + 1}.</span>
                    <MathText text={q.question_latex} />
                  </div>
                  <div className="text-[11px] flex gap-4">
                    <span className="text-rose-700">Your choice: {selected_option || 'Skipped'}</span>
                    <span className="text-emerald-800 font-bold">
                      Correct: {q.correct_option}) <MathText text={q.options[q.correct_option]} />
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 space-y-0.5 pt-1">
                    {q.solution_steps.map((s, sIdx) => (
                      <div key={sIdx}>
                        <MathText text={s} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      {job.kind === 'formula_sheet' && (
        <div className="space-y-5">
          {job.constants.length > 0 && (
            <section className="print-avoid-break">
              <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1 mb-2">
                Essential JAMB Constants
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {job.constants.map((c) => (
                  <div key={c.id} className="border border-slate-200 rounded p-2 text-[11px]">
                    <div className="font-bold">{c.name}</div>
                    <div className="font-mono text-emerald-800">
                      <MathText text={`${c.symbol_latex} $=$ ${c.value_latex}`} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-indigo-950 border-b border-slate-300 pb-1">
              Formulas ({job.formulas.length})
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {job.formulas.map((f) => (
                <div key={f.id} className="print-avoid-break border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="text-[10px] font-mono text-slate-500">
                    {SUBJECTS[f.subject_id].shortName} · {f.category}
                  </div>
                  <div className="font-bold text-slate-950">{f.name}</div>
                  <div className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
                    <MathText text={f.formula_latex} />
                  </div>
                  <div className="text-[11px] text-slate-700">
                    <strong>Use when:</strong> <MathText text={f.when_to_use} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
