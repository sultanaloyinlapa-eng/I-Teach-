import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  FileText,
  Flag,
  Lightbulb,
  Printer,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { LessonContent, QuestionItem, SyllabusTopic, TopicProgress } from '../types';
import { SUBJECTS } from '../data/syllabus';
import { MathText } from './MathText';
import { ScienceSimulationEmbed } from './simulations/ScienceSimulations';

interface LessonViewerProps {
  topic: SyllabusTopic;
  lesson: LessonContent | null;
  loading: boolean;
  questionsLoading?: boolean;
  generatingMoreQuestions?: boolean;
  error: string | null;
  progress?: TopicProgress;
  onRetryLoad: () => void;
  onForceRegenerate?: () => void;
  onGenerateMoreQuestions?: () => void;
  onBackToSyllabus: () => void;
  onCompleteConceptCheck: (
    score: number,
    total: number,
    missedItems: Array<{ question: QuestionItem; selectedOption: 'A' | 'B' | 'C' | 'D' | null }>,
  ) => void;
  onStartTopicCBT: () => void;
  onOpenTutor: (contextSnippet: string, initialPrompt?: string, subjectName?: string) => void;
  onFlagQuestion: (questionId: string) => void;
  bookmarkedIds?: Set<string>;
  onToggleBookmark?: (question: QuestionItem) => void;
  onPrintWorksheet?: (includeAnswers: boolean) => void;
}

function speakLessonSummary(lesson: LessonContent, stop: boolean, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  if (stop) return;
  const plain = `${lesson.title}. Before you start: ${lesson.prerequisite_check}. Intuition: ${lesson.intuition_analogy}. Memory hook: ${lesson.memory_hook}`;
  const clean = plain.replace(/\$+/g, '').replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\[a-zA-Z]+/g, ' ');
  const utt = new SpeechSynthesisUtterance(clean);
  utt.rate = 0.96;
  if (onEnd) {
    utt.onend = onEnd;
    utt.onerror = onEnd;
  }
  window.speechSynthesis.speak(utt);
}

export const LessonViewer: React.FC<LessonViewerProps> = ({
  topic,
  lesson,
  loading,
  questionsLoading = false,
  generatingMoreQuestions = false,
  error,
  progress,
  onRetryLoad,
  onForceRegenerate,
  onGenerateMoreQuestions,
  onBackToSyllabus,
  onCompleteConceptCheck,
  onStartTopicCBT,
  onOpenTutor,
  onFlagQuestion,
  bookmarkedIds,
  onToggleBookmark,
  onPrintWorksheet,
}) => {
  const [step3Input, setStep3Input] = useState('');
  const [step3Checked, setStep3Checked] = useState<'idle' | 'correct' | 'revealed'>('idle');
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [notesExpanded, setNotesExpanded] = useState(true);
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [includeAnswersOnPrint, setIncludeAnswersOnPrint] = useState(true);

  useEffect(() => {
    return () => {
      speakLessonSummary({} as LessonContent, true);
    };
  }, []);

  const lessonEditionKey = `${topic.topic_id}::${lesson?.memory_hook || ''}`;
  useEffect(() => {
    setStep3Input('');
    setStep3Checked('idle');
    setAnswers({});
    setSubmittedQuiz(false);
  }, [lessonEditionKey]);

  const firstQuestionId = lesson?.questions?.[0]?.id || '';
  useEffect(() => {
    setAnswers({});
    setSubmittedQuiz(false);
  }, [firstQuestionId]);

  const subject = SUBJECTS[topic.subject_id];
  const simId = lesson?.recommended_simulation || topic.recommended_simulation;
  const allQuestions = Array.isArray(lesson?.questions) ? lesson.questions : [];
  const conceptQuestions = allQuestions.filter((q) => q.is_concept_check).slice(0, 5);
  const activeQuestions = conceptQuestions.length > 0 ? conceptQuestions : allQuestions.slice(0, 5);

  const handleCheckStep3 = (expected?: string, acceptable?: string[]) => {
    const clean = step3Input.trim().toLowerCase().replace(/\s+/g, '');
    const numericInput = clean.match(/^-?\d+(?:\.\d+)?/)?.[0] || '';
    const targets = [expected || '', ...(acceptable || [])]
      .map((t) => String(t).trim().toLowerCase().replace(/\s+/g, ''))
      .filter((t) => t.length > 0);
    const isMatch =
      Boolean(clean) &&
      targets.length > 0 &&
      targets.some((t) => {
        if (clean === t || clean.includes(t)) return true;
        const targetNum = t.match(/^-?\d+(?:\.\d+)?/)?.[0];
        return Boolean(targetNum && numericInput && numericInput === targetNum && t.length <= targetNum.length + 8);
      });
    if (isMatch) {
      setStep3Checked('correct');
    } else {
      setStep3Checked('revealed');
    }
  };

  const handleSubmitCheck = () => {
    if (activeQuestions.length === 0) return;
    let score = 0;
    const missed: Array<{ question: QuestionItem; selectedOption: 'A' | 'B' | 'C' | 'D' | null }> = [];
    for (const q of activeQuestions) {
      const selectedOption = answers[q.id] || null;
      if (selectedOption === q.correct_option) {
        score += 1;
      } else {
        missed.push({ question: q, selectedOption });
      }
    }
    setSubmittedQuiz(true);
    onCompleteConceptCheck(score, activeQuestions.length, missed);
  };

  const scoreCount = activeQuestions.reduce((acc, q) => acc + (answers[q.id] === q.correct_option ? 1 : 0), 0);
  const passThreshold = Math.max(1, Math.ceil(activeQuestions.length * 0.8));

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Controls */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              speakLessonSummary({} as LessonContent, true);
              onBackToSyllabus();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Syllabus
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>{subject.name}</span>
              <span aria-hidden="true"> · </span>
              <span>Topic {topic.topic_number}</span>
              {progress?.status === 'mastered' && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">Mastered</span>
                </>
              )}
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white line-clamp-2 break-words">{topic.title}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lesson && onForceRegenerate && !loading && !questionsLoading && (
            <button
              type="button"
              onClick={onForceRegenerate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              title="Generate a fresh AI tutorial version with new examples and practice questions"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              New Tutorial Version
            </button>
          )}
          {lesson && (
            <button
              type="button"
              onClick={() => {
                const next = !isSpeaking;
                setIsSpeaking(next);
                speakLessonSummary(lesson, !next, () => setIsSpeaking(false));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5 text-amber-600" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-600" />}
              {isSpeaking ? 'Stop Audio' : 'Listen'}
            </button>
          )}
          {onPrintWorksheet && (
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => onPrintWorksheet(includeAnswersOnPrint)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                title="Save or print clean A4 PDF worksheet"
              >
                <Printer className="h-3.5 w-3.5 text-emerald-600" />
                PDF Worksheet
              </button>
              <button
                type="button"
                onClick={() => setIncludeAnswersOnPrint((v) => !v)}
                className={`border-l border-slate-200 dark:border-slate-700 px-2.5 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  includeAnswersOnPrint
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title="Toggle whether Answer Key page is included in PDF export"
              >
                {includeAnswersOnPrint ? '+ Key' : 'No Key'}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onOpenTutor(`Topic: ${topic.title}\nObjectives: ${topic.objectives.join('; ')}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap"
          >
            <Bot className="h-3.5 w-3.5" />
            Ask I-Teach Tutor
          </button>
        </div>
      </div>

      {/* JAMB Official Objectives & Subtopics */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Official JAMB Syllabus Objectives</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Candidates should be able to:</p>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {topic.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <MathText text={obj} />
              </li>
            ))}
          </ul>
        </div>

        {topic.subtopics.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Syllabus Contents &amp; Scope</div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              {topic.subtopics.map((sub, sIdx) => (
                <li key={sIdx} className="flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold" aria-hidden="true">•</span>
                  <MathText text={sub} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Instant Comprehensive Syllabus Study Notes (Always Available Offline) */}
      {topic.summary_notes && (
        <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Comprehensive Syllabus Notes &amp; Quick Revision Sheet
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Instant high-yield notes, equations, and exam traps — always available offline
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const plainText = [
                    `${subject.name} · ${topic.title}`,
                    '',
                    topic.summary_notes || '',
                    topic.key_concepts?.length ? `\nKey Takeaways:\n- ${topic.key_concepts.join('\n- ')}` : '',
                    topic.exam_focus ? `\nJAMB Focus: ${topic.exam_focus}` : '',
                  ]
                    .filter(Boolean)
                    .join('\n')
                    .replace(/\$+/g, '')
                    .replace(/\*\*/g, '');
                  if (navigator.clipboard?.writeText) {
                    void navigator.clipboard.writeText(plainText).then(() => {
                      setCopiedNotes(true);
                      window.setTimeout(() => setCopiedNotes(false), 2000);
                    });
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {copiedNotes ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedNotes ? 'Copied' : 'Copy Notes'}
              </button>
              <button
                type="button"
                onClick={() => setNotesExpanded((e) => !e)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {notesExpanded ? 'Collapse' : 'Expand'}
                {notesExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {notesExpanded && (
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              <MathText text={topic.summary_notes} />

              {topic.key_concepts && topic.key_concepts.length > 0 && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">Must-Remember Formulas &amp; Facts</div>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {topic.key_concepts.map((kc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold" aria-hidden="true">•</span>
                        <MathText text={kc} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {topic.exam_focus && (
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                  <strong>JAMB Exam Focus: </strong>
                  <MathText text={topic.exam_focus} />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Loading / Error State when AI generates lesson */}
      {loading && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <Sparkles className="h-7 w-7 text-emerald-600 dark:text-emerald-400 mx-auto animate-pulse" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">Preparing your detailed 5-Step Lesson…</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Building intuitive Nigerian analogies, full explanations, and 3-level worked examples right now (usually 3–6 seconds, then cached offline).
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-5">
          <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-200">Could not generate interactive 5-Step Lesson right now</h3>
          <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">{error}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRetryLoad}
              className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 whitespace-nowrap"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenTutor(
                  `Topic: ${topic.title}\nSubtopics: ${topic.subtopics.join('; ')}\nSummary Notes: ${topic.summary_notes || ''}`,
                  `Teach me "${topic.title}" step-by-step with a worked example and 2 JAMB practice questions.`,
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap"
            >
              <Bot className="h-3.5 w-3.5" />
              Teach Me Live with AI Tutor
            </button>
          </div>
        </div>
      )}

      {/* 5-Step Lesson Content */}
      {lesson && !loading && (
        <div className="space-y-6">
          {/* Step 1: Before You Start */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80 p-5">
            <div className="text-xs font-medium text-indigo-800 dark:text-indigo-300">01 · Before You Start (Prerequisite Check)</div>
            <div className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              <MathText text={lesson.prerequisite_check} />
            </div>
          </section>

          {/* Step 2: Simple Intuition */}
          <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <Lightbulb className="h-4 w-4" />
              <span>02 · Simple Intuition &amp; Real-Life Analogy</span>
            </div>
            <div className="mt-2 text-sm md:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
              <MathText text={lesson.intuition_analogy} />
            </div>
          </section>

          {/* Step 3: Core Concept & Interactive Simulation */}
          <section className="space-y-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">03 · Core Concepts &amp; Formulas</div>
            <div className="grid grid-cols-1 gap-4">
              {(lesson.core_sections || []).map((sec, idx) => (
                <article key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{sec.heading}</h3>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTutor(
                          `Topic: ${topic.title}\nSection: ${sec.heading}\nNotes: ${sec.explanation_markdown}`,
                          `Please break down "${sec.heading}" even more simply with an everyday Nigerian analogy and a quick practice check.`,
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-emerald-400 hover:underline"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Explain deeper
                    </button>
                  </div>
                  <div className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-2">
                    <MathText text={sec.explanation_markdown} />
                  </div>
                  {sec.key_formula_latex && (
                    <div className="mt-4 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-slate-900 dark:text-white">
                      <MathText text={sec.key_formula_latex} />
                    </div>
                  )}
                </article>
              ))}
            </div>

            {simId && <ScienceSimulationEmbed simulationId={simId} />}
          </section>

          {/* Step 4: 3-Level Worked Examples */}
          <section className="space-y-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">04 · 3-Level Worked Examples</div>
            {(lesson.worked_examples || []).map((ex, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-indigo-900 dark:text-emerald-400">{ex.level}</div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenTutor(
                        `Topic: ${topic.title}\nWorked Example (${ex.level}): ${ex.problem}\nGiven: ${ex.given}\nFormula: ${ex.formula}`,
                        'Walk me slowly through every algebra/unit step of this example.',
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 dark:text-emerald-400 hover:underline"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Break down step-by-step
                  </button>
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  <MathText text={ex.problem} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Given: </span>
                    <MathText text={ex.given} />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Formula: </span>
                    <MathText text={ex.formula} />
                  </div>
                </div>

                {'steps' in ex ? (
                  <>
                    <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {(ex.steps || []).map((s, sIdx) => (
                        <li key={sIdx} className="flex gap-2">
                          <span className="font-mono text-xs text-slate-400 mt-0.5">{sIdx + 1}.</span>
                          <MathText text={s} />
                        </li>
                      ))}
                    </ol>
                    {ex.final_answer && (
                      <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        Final Answer: <MathText text={ex.final_answer} />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-3">
                    <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {(ex.guided_steps || []).map((s, sIdx) => (
                        <li key={sIdx}>
                          <MathText text={s} />
                        </li>
                      ))}
                    </ol>
                    <div className="rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/30 p-3.5 space-y-2.5">
                      <div className="text-xs font-semibold text-indigo-950 dark:text-indigo-200">
                        <MathText text={ex.missing_step_prompt} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={step3Input}
                          onChange={(e) => {
                            setStep3Input(e.target.value);
                            if (step3Checked !== 'idle') setStep3Checked('idle');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCheckStep3(ex.expected_answer_text, ex.acceptable_answers);
                            }
                          }}
                          placeholder="Type your final answer..."
                          className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleCheckStep3(ex.expected_answer_text, ex.acceptable_answers)}
                          className="rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap"
                        >
                          Check Step 3
                        </button>
                      </div>
                      {step3Checked !== 'idle' && (
                        <div className={`text-xs pt-1 ${step3Checked === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                          <strong>
                            {step3Checked === 'correct'
                              ? 'Correct! '
                              : ex.expected_answer_text
                                ? `Expected: ${ex.expected_answer_text}. `
                                : 'Solution: '}
                          </strong>
                          <MathText text={ex.full_final_explanation} />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* Step 5: JAMB Trap Alerts, Memory Hook & Concept Check */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                <span>05 · Don’t Fall For These JAMB Traps</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-800 dark:text-slate-200">
                {(lesson.jamb_traps || []).map((trap, i) => (
                  <li key={i}>
                    <MathText text={trap} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900 dark:text-indigo-300">
                  <BookOpen className="h-4 w-4" />
                  <span>Memory Hook</span>
                </div>
                <p className="mt-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                  <MathText text={lesson.memory_hook} />
                </p>
              </div>
              <button
                type="button"
                onClick={onStartTopicCBT}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-400 px-4 py-2 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
              >
                Take Full Topic CBT Sprint
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* 5-Question Concept Check Mastery Gate */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">Concept Check Mastery Gate ({activeQuestions.length || 5} Questions)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Score at least {activeQuestions.length > 0 ? passThreshold : 4}/{activeQuestions.length || 5} to earn the Mastered mark on this topic.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {submittedQuiz && (
                  <div className={`text-sm font-semibold font-mono tabular-nums ${scoreCount >= passThreshold ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                    Score: {scoreCount} / {activeQuestions.length} {scoreCount >= passThreshold ? '· Topic Mastered!' : '· Needs Review'}
                  </div>
                )}
                {onGenerateMoreQuestions && !questionsLoading && (
                  <button
                    type="button"
                    disabled={generatingMoreQuestions}
                    onClick={onGenerateMoreQuestions}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {generatingMoreQuestions ? 'Generating New Qs…' : 'New Practice Qs'}
                  </button>
                )}
              </div>
            </div>

            {activeQuestions.length === 0 && questionsLoading && (
              <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-center space-y-1.5">
                <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mx-auto animate-pulse" />
                <div className="text-xs font-semibold text-slate-900 dark:text-white">Finalizing your 5 Concept Check &amp; 5 CBT Practice Questions…</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Keep reading Steps 1–5 above—questions will appear here automatically in a moment.</p>
              </div>
            )}

            {activeQuestions.length === 0 && !questionsLoading && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-amber-900 dark:text-amber-200">Practice questions did not finish loading yet.</p>
                <button
                  type="button"
                  onClick={onRetryLoad}
                  className="rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  Load Practice Questions
                </button>
              </div>
            )}

            <div className="space-y-6">
              {activeQuestions.map((q, qIdx) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correct_option;
                return (
                  <div key={q.id} className="space-y-2.5 pb-5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        <span className="font-mono text-xs text-slate-400 mr-2">{qIdx + 1}.</span>
                        <MathText text={q.question_latex} />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {onToggleBookmark && (
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(q)}
                            className={`text-xs inline-flex items-center gap-1 transition-colors ${
                              bookmarkedIds?.has(q.id)
                                ? 'text-indigo-800 dark:text-emerald-400 font-semibold'
                                : 'text-slate-400 hover:text-indigo-700 dark:hover:text-emerald-400'
                            }`}
                            title="Save question for revision"
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${bookmarkedIds?.has(q.id) ? 'fill-current' : ''}`} />
                            {bookmarkedIds?.has(q.id) ? 'Saved' : 'Save'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setFlaggedIds((p) => ({ ...p, [q.id]: true }));
                            onFlagQuestion(q.id);
                          }}
                          className="text-xs text-slate-400 hover:text-amber-600 inline-flex items-center gap-1"
                          title="Report question issue"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          {flaggedIds[q.id] ? 'Flagged' : ''}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                        const isPicked = chosen === optKey;
                        const isAnswer = q.correct_option === optKey;
                        let style = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (submittedQuiz) {
                          if (isAnswer) {
                            style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-medium';
                          } else if (isPicked) {
                            style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                          }
                        } else if (isPicked) {
                          style = 'border-indigo-700 dark:border-emerald-500 bg-indigo-50/70 dark:bg-emerald-950/40 text-indigo-950 dark:text-white font-medium';
                        }

                        return (
                          <button
                            key={optKey}
                            type="button"
                            disabled={submittedQuiz}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optKey }))}
                            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${style}`}
                          >
                            <span className="font-mono text-xs font-semibold mt-0.5">{optKey}.</span>
                            <MathText text={q.options[optKey]} />
                          </button>
                        );
                      })}
                    </div>

                    {submittedQuiz && (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-3 text-xs space-y-1.5">
                        <div className="flex items-center gap-1.5 font-semibold">
                          {isCorrect ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Correct ({q.correct_option})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                              <XCircle className="h-3.5 w-3.5" /> Correct Answer: {q.correct_option}
                            </span>
                          )}
                        </div>
                        <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                          {(q.solution_steps || []).map((st, sIdx) => (
                            <li key={sIdx}>
                              <MathText text={st} />
                            </li>
                          ))}
                        </ul>
                        {q.common_trap && (
                          <p className="text-amber-800 dark:text-amber-300">
                            <strong>JAMB Trap:</strong> <MathText text={q.common_trap} />
                          </p>
                        )}
                        {!isCorrect && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenTutor(
                                `Question: ${q.question_latex}\nOptions: A) ${q.options.A}, B) ${q.options.B}, C) ${q.options.C}, D) ${q.options.D}\nStudent chose: ${chosen || 'Nothing'}\nCorrect answer: ${q.correct_option}`,
                                `Why is my answer (${chosen || 'none'}) wrong and how do I solve this step-by-step?`,
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-indigo-800 dark:text-emerald-400 font-semibold hover:underline pt-1"
                          >
                            <Bot className="h-3.5 w-3.5" />
                            Ask I-Teach why {chosen || 'my guess'} was wrong
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!submittedQuiz ? (
                <button
                  type="button"
                  disabled={Object.keys(answers).length < activeQuestions.length}
                  onClick={handleSubmitCheck}
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Check My Understanding ({Object.keys(answers).length}/{activeQuestions.length})
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmittedQuiz(false);
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Retake Concept Check
                  </button>
                  {scoreCount < passThreshold && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTutor(
                          `Student scored ${scoreCount}/${activeQuestions.length} on ${topic.title}. Missed questions: ${activeQuestions
                            .filter((q) => answers[q.id] !== q.correct_option)
                            .map((q) => q.question_latex)
                            .join(' | ')}`,
                          `I scored ${scoreCount}/${activeQuestions.length} on ${topic.title}. Please re-teach the exact concepts I missed in simple steps.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Re-teach Missed Concepts with AI
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
