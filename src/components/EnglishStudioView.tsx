import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bot,
  CheckCircle2,
  Eye,
  FileCheck2,
  Highlighter,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CLOZE_PASSAGES,
  COMPREHENSION_PASSAGES,
  NOVEL_GUIDE,
  type ClozePassage,
  type ComprehensionPassage,
  type NovelQuestion,
} from '../data/englishStudioData';
import { postJson } from '../utils/api';

interface EnglishStudioViewProps {
  initialSection?: 'comprehension' | 'cloze' | 'novel';
  onOpenTutor: (contextSnippet: string, initialPrompt?: string) => void;
}

const CUSTOM_ENGLISH_KEY = 'iteach_english_custom_v1';

interface CustomEnglishStore {
  passages: ComprehensionPassage[];
  clozes: ClozePassage[];
  novelQuiz: NovelQuestion[];
}

function loadCustomEnglish(): CustomEnglishStore {
  try {
    const raw = localStorage.getItem(CUSTOM_ENGLISH_KEY);
    if (!raw) return { passages: [], clozes: [], novelQuiz: [] };
    const parsed = JSON.parse(raw) as Partial<CustomEnglishStore>;
    return {
      passages: Array.isArray(parsed.passages) ? parsed.passages : [],
      clozes: Array.isArray(parsed.clozes) ? parsed.clozes : [],
      novelQuiz: Array.isArray(parsed.novelQuiz) ? parsed.novelQuiz : [],
    };
  } catch {
    return { passages: [], clozes: [], novelQuiz: [] };
  }
}

export const EnglishStudioView: React.FC<EnglishStudioViewProps> = ({
  initialSection = 'comprehension',
  onOpenTutor,
}) => {
  const [studioTab, setStudioTab] = useState<'comprehension' | 'cloze' | 'novel'>(initialSection);
  const [customStore, setCustomStore] = useState<CustomEnglishStore>(() => loadCustomEnglish());
  const [genFocus, setGenFocus] = useState('');
  const [generatingType, setGeneratingType] = useState<'comprehension' | 'cloze' | 'novel' | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    setStudioTab(initialSection);
  }, [initialSection]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ENGLISH_KEY, JSON.stringify(customStore));
    } catch {
      // Ignore storage quota errors
    }
  }, [customStore]);

  // --- Comprehension State ---
  const allPassages = useMemo(
    () => [...customStore.passages, ...COMPREHENSION_PASSAGES],
    [customStore.passages],
  );
  const [passageIdx, setPassageIdx] = useState(0);
  const [compAnswers, setCompAnswers] = useState<Record<string, number>>({});
  const [compSubmitted, setCompSubmitted] = useState<Record<string, boolean>>({});
  const [userHighlightedParas, setUserHighlightedParas] = useState<Record<string, boolean>>({});
  const [evidenceSpotPara, setEvidenceSpotPara] = useState<number | null>(null);

  const activePassage = allPassages[passageIdx] || allPassages[0];
  const isPassageSubmitted = Boolean(compSubmitted[activePassage.id]);
  const passageScore = useMemo(
    () =>
      activePassage.questions.reduce(
        (sum, q) => sum + (compAnswers[q.id] === q.correctIndex ? 1 : 0),
        0,
      ),
    [activePassage, compAnswers],
  );

  // --- Cloze State ---
  const allClozes = useMemo(
    () => [...customStore.clozes, ...CLOZE_PASSAGES],
    [customStore.clozes],
  );
  const [clozeIdx, setClozeIdx] = useState(0);
  const [activeGapNum, setActiveGapNum] = useState(1);
  const [clozeAnswers, setClozeAnswers] = useState<Record<string, Record<number, number>>>({});
  const [clozeChecked, setClozeChecked] = useState<Record<string, boolean>>({});

  const activeCloze = allClozes[clozeIdx] || allClozes[0];
  const activeClozeAnswers = clozeAnswers[activeCloze.id] || {};
  const isClozeChecked = Boolean(clozeChecked[activeCloze.id]);
  const currentGapObj = activeCloze.gaps.find((g) => g.gapNumber === activeGapNum) || activeCloze.gaps[0];
  const clozeScore = useMemo(
    () =>
      activeCloze.gaps.reduce(
        (sum, g) => sum + (activeClozeAnswers[g.gapNumber] === g.correctIndex ? 1 : 0),
        0,
      ),
    [activeCloze, activeClozeAnswers],
  );

  // Split templateText cleanly into text chunks and {{n}} tokens
  const clozeSegments = useMemo(() => {
    return activeCloze.templateText.split(/(\{\{\d+\}\})/g);
  }, [activeCloze.templateText]);

  // --- Novel Quiz State ---
  const allNovelQuestions = useMemo(
    () => [...customStore.novelQuiz, ...NOVEL_GUIDE.quiz],
    [customStore.novelQuiz],
  );
  const [novelView, setNovelView] = useState<'guide' | 'quiz'>('guide');
  const [novelAnswers, setNovelAnswers] = useState<Record<string, number>>({});
  const [novelChecked, setNovelChecked] = useState(false);

  const novelScore = useMemo(
    () => allNovelQuestions.reduce((s, q) => s + (novelAnswers[q.id] === q.correctIndex ? 1 : 0), 0),
    [allNovelQuestions, novelAnswers],
  );

  const handleGenerateEnglish = async (type: 'comprehension' | 'cloze' | 'novel') => {
    if (generatingType) return;
    setGeneratingType(type);
    setGenError(null);
    try {
      if (type === 'comprehension') {
        const res = await postJson<{ passage: ComprehensionPassage }>(
          '/api/english/generate',
          { type: 'comprehension', focus: genFocus },
          { timeoutMs: 75_000 },
        );
        if (!res.passage) throw new Error('Could not generate passage.');
        setCustomStore((prev) => ({
          ...prev,
          passages: [res.passage, ...prev.passages].slice(0, 8),
        }));
        setPassageIdx(0);
        setEvidenceSpotPara(null);
      } else if (type === 'cloze') {
        const res = await postJson<{ cloze: ClozePassage }>(
          '/api/english/generate',
          { type: 'cloze', focus: genFocus },
          { timeoutMs: 75_000 },
        );
        if (!res.cloze) throw new Error('Could not generate cloze passage.');
        setCustomStore((prev) => ({
          ...prev,
          clozes: [res.cloze, ...prev.clozes].slice(0, 8),
        }));
        setClozeIdx(0);
        setActiveGapNum(1);
      } else {
        const res = await postJson<{ questions: NovelQuestion[] }>(
          '/api/english/generate',
          { type: 'novel', focus: genFocus },
          { timeoutMs: 75_000 },
        );
        if (!Array.isArray(res.questions) || res.questions.length === 0) {
          throw new Error('Could not generate novel quiz questions.');
        }
        setCustomStore((prev) => ({
          ...prev,
          novelQuiz: [...res.questions, ...prev.novelQuiz].slice(0, 15),
        }));
        setNovelChecked(false);
        setNovelView('quiz');
      }
      setGenFocus('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate English practice right now.');
    } finally {
      setGeneratingType(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Use of English Comprehension &amp; Novel Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Practice JAMB Section A (25 marks): split-screen Comprehension with evidence highlighting, 10-gap Cloze register drills, and <em>{NOVEL_GUIDE.title}</em>.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setStudioTab('comprehension')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              studioTab === 'comprehension'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Highlighter className="h-3.5 w-3.5" />
            Comprehension
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('cloze')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              studioTab === 'cloze'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Cloze (10 Gaps)
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('novel')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              studioTab === 'novel'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Approved Novel
          </button>
        </div>
      </div>

      {genError && (
        <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
          {genError}
        </div>
      )}

      {studioTab === 'comprehension' ? (
        <div className="space-y-4">
          {/* Passage Picker + AI Generator */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {allPassages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPassageIdx(idx);
                    setEvidenceSpotPara(null);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    passageIdx === idx
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}. {p.title}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={genFocus}
                onChange={(e) => setGenFocus(e.target.value)}
                placeholder="Theme (optional, e.g. AI in agriculture)"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                disabled={Boolean(generatingType)}
                onClick={() => void handleGenerateEnglish('comprehension')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generatingType === 'comprehension' ? 'Generating Passage…' : 'Generate Fresh Passage'}
              </button>
            </div>
          </div>

          {/* Split-Pane Studio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Sticky Passage Pane */}
            <section className="lg:col-span-6 lg:sticky lg:top-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    {activePassage.discourseType} · {activePassage.wordCountLabel}
                  </div>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{activePassage.title}</h2>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click a paragraph to highlight
                </span>
              </div>

              <div className="space-y-3">
                {activePassage.paragraphs.map((para, pIdx) => {
                  const key = `${activePassage.id}_${pIdx}`;
                  const userLit = Boolean(userHighlightedParas[key]);
                  const evidenceLit = evidenceSpotPara === pIdx;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setUserHighlightedParas((prev) => ({
                          ...prev,
                          [key]: !prev[key],
                        }))
                      }
                      className={`w-full text-left rounded-lg border p-3.5 text-sm leading-relaxed transition-colors ${
                        evidenceLit
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-900 dark:text-white'
                          : userLit
                            ? 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-slate-900 dark:text-slate-100'
                            : 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold text-indigo-800 dark:text-emerald-400 mr-2">
                        [{pIdx + 1}]
                      </span>
                      {para}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right Questions Pane */}
            <section className="lg:col-span-6 space-y-4">
              {activePassage.questions.map((q, qIdx) => {
                const chosen = compAnswers[q.id];
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      <span className="font-mono text-xs text-slate-400 mr-2">{qIdx + 1}.</span>
                      {q.question}
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isRight = q.correctIndex === oIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (isPassageSubmitted) {
                          if (isRight) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (isPicked) {
                            cls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                          }
                        } else if (isPicked) {
                          cls =
                            'border-indigo-700 dark:border-emerald-500 bg-indigo-50/70 dark:bg-emerald-950/40 text-indigo-950 dark:text-white font-medium';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isPassageSubmitted}
                            onClick={() => setCompAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                            className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors flex items-start gap-2 ${cls}`}
                          >
                            <span className="font-mono font-bold shrink-0">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isPassageSubmitted && (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {chosen === q.correctIndex ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                              <XCircle className="h-3.5 w-3.5" /> Answer: {String.fromCharCode(65 + q.correctIndex)}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setEvidenceSpotPara(q.evidenceParagraph)}
                            className="inline-flex items-center gap-1 text-indigo-800 dark:text-emerald-400 font-semibold hover:underline"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Spotlight Paragraph [{q.evidenceParagraph + 1}]
                          </button>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">{q.explanation}</p>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Action Bar */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
                {!isPassageSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setCompSubmitted((prev) => ({ ...prev, [activePassage.id]: true }))}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Check Comprehension Answers (5)
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      Score: {passageScore} / {activePassage.questions.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCompSubmitted((prev) => ({ ...prev, [activePassage.id]: false }));
                        setEvidenceSpotPara(null);
                        setCompAnswers((prev) => {
                          const next = { ...prev };
                          for (const q of activePassage.questions) delete next[q.id];
                          return next;
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Passage
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor(
                      `JAMB Comprehension Passage: ${activePassage.title}\n\n${activePassage.paragraphs.join('\n\n')}`,
                      `Break down the tone, main idea, and any tricky clause-function questions in "${activePassage.title}".`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Discuss Passage with AI Tutor
                </button>
              </div>
            </section>
          </div>
        </div>
      ) : studioTab === 'cloze' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {allClozes.map((cp, idx) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => {
                    setClozeIdx(idx);
                    setActiveGapNum(1);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    clozeIdx === idx
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}. {cp.title}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={genFocus}
                onChange={(e) => setGenFocus(e.target.value)}
                placeholder="Register (e.g. Law, Banking, Tech)"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                disabled={Boolean(generatingType)}
                onClick={() => void handleGenerateEnglish('cloze')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generatingType === 'cloze' ? 'Generating 10-Gap Cloze…' : 'Generate Fresh Cloze (10 Gaps)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Inline Cloze Passage */}
            <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6 space-y-4">
              <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {activeCloze.register}
                </div>
                <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{activeCloze.title}</h2>
              </div>

              <div className="text-sm leading-loose text-slate-800 dark:text-slate-200">
                {clozeSegments.map((seg, idx) => {
                  const match = seg.match(/^\{\{(\d+)\}\}$/);
                  if (!match) return <span key={idx}>{seg}</span>;
                  const gapNum = Number(match[1]);
                  const gapObj = activeCloze.gaps.find((g) => g.gapNumber === gapNum);
                  const chosenOptIdx = activeClozeAnswers[gapNum];
                  const chosenWord = chosenOptIdx !== undefined && gapObj ? gapObj.options[chosenOptIdx] : null;
                  const isActive = activeGapNum === gapNum;

                  let chipCls =
                    'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200';
                  if (isClozeChecked && gapObj) {
                    if (chosenOptIdx === gapObj.correctIndex) {
                      chipCls =
                        'border-emerald-500 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else {
                      chipCls =
                        'border-rose-500 bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 font-semibold';
                    }
                  } else if (chosenWord) {
                    chipCls =
                      'border-indigo-500 bg-indigo-50 dark:bg-emerald-950/50 text-indigo-950 dark:text-emerald-200 font-semibold';
                  }
                  if (isActive) {
                    chipCls += ' ring-2 ring-indigo-600 dark:ring-white';
                  }

                  return (
                    <button
                      key={`gap_${gapNum}`}
                      type="button"
                      onClick={() => setActiveGapNum(gapNum)}
                      className={`mx-1 inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-mono transition-all ${chipCls}`}
                    >
                      <span>{gapNum}:</span>
                      <span>{chosenWord || '___'}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                {!isClozeChecked ? (
                  <button
                    type="button"
                    onClick={() => setClozeChecked((prev) => ({ ...prev, [activeCloze.id]: true }))}
                    className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Grade All 10 Gaps
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      Cloze Score: {clozeScore} / {activeCloze.gaps.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setClozeChecked((prev) => ({ ...prev, [activeCloze.id]: false }));
                        setClozeAnswers((prev) => ({ ...prev, [activeCloze.id]: {} }));
                        setActiveGapNum(1);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Cloze
                    </button>
                  </div>
                )}

                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Filled: {Object.keys(activeClozeAnswers).length}/10
                </span>
              </div>
            </section>

            {/* Right: Active Gap Option Selector */}
            <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  Gap {currentGapObj.gapNumber} of 10
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeGapNum <= 1}
                    onClick={() => setActiveGapNum((g) => Math.max(1, g - 1))}
                    className="rounded border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={activeGapNum >= 10}
                    onClick={() => setActiveGapNum((g) => Math.min(10, g + 1))}
                    className="rounded border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {currentGapObj.options.map((word, oIdx) => {
                  const chosen = activeClozeAnswers[currentGapObj.gapNumber];
                  const isPicked = chosen === oIdx;
                  const isRight = oIdx === currentGapObj.correctIndex;
                  let cls =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                  if (isClozeChecked) {
                    if (isRight) {
                      cls =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isPicked) {
                      cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                    }
                  } else if (isPicked) {
                    cls =
                      'border-indigo-700 dark:border-emerald-500 bg-indigo-50/70 dark:bg-emerald-950/40 text-indigo-950 dark:text-white font-semibold';
                  }

                  return (
                    <button
                      key={word}
                      type="button"
                      disabled={isClozeChecked}
                      onClick={() => {
                        setClozeAnswers((prev) => ({
                          ...prev,
                          [activeCloze.id]: {
                            ...(prev[activeCloze.id] || {}),
                            [currentGapObj.gapNumber]: oIdx,
                          },
                        }));
                        if (currentGapObj.gapNumber < 10) {
                          setActiveGapNum(currentGapObj.gapNumber + 1);
                        }
                      }}
                      className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs transition-colors flex items-center gap-2.5 ${cls}`}
                    >
                      <span className="font-mono font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                      <span>{word}</span>
                    </button>
                  );
                })}
              </div>

              {isClozeChecked && (
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Correct Option {String.fromCharCode(65 + currentGapObj.correctIndex)}:{' '}
                    {currentGapObj.options[currentGapObj.correctIndex]}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{currentGapObj.explanation}</p>
                </div>
              )}

              {/* Quick 1-10 Gap Jumper */}
              <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {activeCloze.gaps.map((g) => {
                  const filled = activeClozeAnswers[g.gapNumber] !== undefined;
                  const active = g.gapNumber === activeGapNum;
                  return (
                    <button
                      key={g.gapNumber}
                      type="button"
                      onClick={() => setActiveGapNum(g.gapNumber)}
                      className={`h-8 rounded border text-xs font-mono tabular-nums ${
                        active
                          ? 'border-indigo-900 bg-indigo-950 text-white dark:border-emerald-500 dark:bg-emerald-600'
                          : filled
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {g.gapNumber}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      ) : (
        /* --- Approved Reading Text Studio: Wounds to Wings --- */
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                JAMB Approved Reading Text · Worth 5 UTME Questions
              </div>
              <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                {NOVEL_GUIDE.title} — {NOVEL_GUIDE.author}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{NOVEL_GUIDE.setting}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setNovelView('guide')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    novelView === 'guide'
                      ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Study Guide &amp; Characters
                </button>
                <button
                  type="button"
                  onClick={() => setNovelView('quiz')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    novelView === 'quiz'
                      ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Novel Quiz ({allNovelQuestions.length} Qs)
                </button>
              </div>

              <button
                type="button"
                disabled={Boolean(generatingType)}
                onClick={() => void handleGenerateEnglish('novel')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generatingType === 'novel' ? 'Generating Novel Qs…' : 'Generate 5 New Novel Qs'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenTutor(
                    `JAMB Novel: ${NOVEL_GUIDE.title} by ${NOVEL_GUIDE.author}. ${NOVEL_GUIDE.overview}`,
                    `Give me 5 quick character-and-plot memory checks on "${NOVEL_GUIDE.title}" by ${NOVEL_GUIDE.author}.`,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                <Bot className="h-3.5 w-3.5" />
                Quiz Me with AI
              </button>
            </div>
          </div>

          {novelView === 'guide' ? (
            <div className="space-y-6">
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Synopsis &amp; Core Conflict</h3>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{NOVEL_GUIDE.overview}</p>
              </section>

              {/* Plot Arc */}
              <section className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Plot Progression (Chapters 1–11)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {NOVEL_GUIDE.plotArc.map((p) => (
                    <article
                      key={p.stage}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
                    >
                      <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">{p.chapters}</div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{p.stage}</h4>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{p.summary}</p>
                    </article>
                  ))}
                </div>
              </section>

              {/* Characters */}
              <section className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Key Characters &amp; Roles</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {NOVEL_GUIDE.characters.map((ch) => (
                    <div
                      key={ch.name}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1"
                    >
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{ch.name}</div>
                      <div className="text-xs font-medium text-indigo-800 dark:text-emerald-400">{ch.role}</div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 pt-1">{ch.traits}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Themes & Devices */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Major JAMB Themes</h3>
                  <ul className="space-y-2.5 text-xs">
                    {NOVEL_GUIDE.themes.map((th) => (
                      <li key={th.title} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{th.title}</div>
                        <div className="mt-0.5 text-slate-600 dark:text-slate-300">{th.note}</div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Literary Devices &amp; Exam Alerts</h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {NOVEL_GUIDE.devices.map((dev, i) => (
                      <li key={i} className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{dev}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          ) : (
            /* Novel Quiz */
            <div className="space-y-4">
              {allNovelQuestions.map((q, idx) => {
                const chosen = novelAnswers[q.id];
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      <span className="font-mono text-xs text-slate-400 mr-2">{idx + 1}.</span>
                      {q.question}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isRight = oIdx === q.correctIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (novelChecked) {
                          if (isRight) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (isPicked) {
                            cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                          }
                        } else if (isPicked) {
                          cls =
                            'border-indigo-700 dark:border-emerald-500 bg-indigo-50/70 dark:bg-emerald-950/40 text-indigo-950 dark:text-white font-semibold';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={novelChecked}
                            onClick={() => setNovelAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors flex items-start gap-2 ${cls}`}
                          >
                            <span className="font-mono font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {novelChecked && (
                      <div className="text-xs text-slate-700 dark:text-slate-300 rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                        <strong className="text-emerald-700 dark:text-emerald-400">Explanation: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </article>
                );
              })}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
                {!novelChecked ? (
                  <button
                    type="button"
                    onClick={() => setNovelChecked(true)}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Score Novel Quiz ({allNovelQuestions.length} Questions)
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      Novel Mastery: {novelScore} / {allNovelQuestions.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNovelChecked(false);
                        setNovelAnswers({});
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retake Quiz
                    </button>
                  </div>
                )}

                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Answered {Object.keys(novelAnswers).length} / {allNovelQuestions.length}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
