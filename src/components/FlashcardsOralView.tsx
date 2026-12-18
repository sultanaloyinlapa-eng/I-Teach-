import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { ErrorBankItem, SubjectId } from '../types';
import {
  EMPHATIC_DRILLS,
  FLASHCARD_DECKS,
  ORAL_SOUND_CONTRASTS,
  ORAL_SOUND_QUIZ,
  STRESS_DRILL_WORDS,
  type EmphaticDrillItem,
  type FlashcardItem,
  type OralSoundQuestion,
  type StressWordItem,
} from '../data/flashcardsData';
import { SUBJECTS } from '../data/syllabus';
import { MathText } from './MathText';
import { postJson } from '../utils/api';

interface FlashcardsOralViewProps {
  userSubjects: SubjectId[];
  errorBank: ErrorBankItem[];
  initialSection?: 'flashcards' | 'oral';
  onOpenTutor: (contextSnippet: string, initialPrompt?: string) => void;
}

const MASTERED_STORAGE_KEY = 'iteach_flashcard_mastered_v1';
const CUSTOM_ORAL_STORAGE_KEY = 'iteach_oral_custom_v1';

interface CustomOralStore {
  soundQuiz: OralSoundQuestion[];
  stressWords: StressWordItem[];
  emphaticDrills: EmphaticDrillItem[];
}

function loadMasteredMap(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(MASTERED_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function loadCustomOral(): CustomOralStore {
  try {
    const raw = localStorage.getItem(CUSTOM_ORAL_STORAGE_KEY);
    if (!raw) return { soundQuiz: [], stressWords: [], emphaticDrills: [] };
    const parsed = JSON.parse(raw) as Partial<CustomOralStore>;
    return {
      soundQuiz: Array.isArray(parsed.soundQuiz) ? parsed.soundQuiz : [],
      stressWords: Array.isArray(parsed.stressWords) ? parsed.stressWords : [],
      emphaticDrills: Array.isArray(parsed.emphaticDrills) ? parsed.emphaticDrills : [],
    };
  } catch {
    return { soundQuiz: [], stressWords: [], emphaticDrills: [] };
  }
}

export const FlashcardsOralView: React.FC<FlashcardsOralViewProps> = ({
  userSubjects,
  errorBank,
  initialSection = 'flashcards',
  onOpenTutor,
}) => {
  const [section, setSection] = useState<'flashcards' | 'oral'>(initialSection);

  // Sync if user navigates via contextual shortcut
  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // --- Flashcards State ---
  const orderedDecks = useMemo(() => {
    const inTrack = FLASHCARD_DECKS.filter((d) => userSubjects.includes(d.subjectId));
    const others = FLASHCARD_DECKS.filter((d) => !userSubjects.includes(d.subjectId));
    return [...inTrack, ...others];
  }, [userSubjects]);

  const errorBankCards: FlashcardItem[] = useMemo(
    () =>
      errorBank.map((item) => ({
        id: `eb_${item.question.id}`,
        front: item.question.question_latex,
        back: `**Correct Option ${item.question.correct_option}:** ${item.question.options[item.question.correct_option]}\n\n${item.question.solution_steps.join('\n')}`,
        tip: item.question.common_trap || `Review ${item.question.topic_title || SUBJECTS[item.question.subject_id].name}.`,
      })),
    [errorBank],
  );

  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => orderedDecks[0]?.id || 'phys_laws_units');
  const [masteredMap, setMasteredMap] = useState<Record<string, boolean>>(() => loadMasteredMap());

  // Deck round queue (holds card IDs remaining in current pass)
  const activeDeckCards = useMemo(() => {
    if (selectedDeckId === 'error_bank') return errorBankCards;
    return FLASHCARD_DECKS.find((d) => d.id === selectedDeckId)?.cards || orderedDecks[0]?.cards || [];
  }, [errorBankCards, orderedDecks, selectedDeckId]);

  const [queueIds, setQueueIds] = useState<string[]>(() => activeDeckCards.map((c) => c.id));
  const [flipped, setFlipped] = useState(false);
  const [sessionGotIt, setSessionGotIt] = useState(0);
  const [sessionAgain, setSessionAgain] = useState(0);

  // Optional 2-minute sprint timer
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(120);

  // Reset round queue cleanly when deck switches
  useEffect(() => {
    setQueueIds(activeDeckCards.map((c) => c.id));
    setFlipped(false);
    setSessionGotIt(0);
    setSessionAgain(0);
  }, [selectedDeckId, activeDeckCards]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredMap));
    } catch {
      // Ignore storage failures
    }
  }, [masteredMap]);

  useEffect(() => {
    if (!sprintRunning) return;
    const id = window.setInterval(() => {
      setSprintSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setSprintRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprintRunning]);

  const currentCard = useMemo(() => {
    if (queueIds.length === 0) return null;
    return activeDeckCards.find((c) => c.id === queueIds[0]) || null;
  }, [activeDeckCards, queueIds]);

  const handleGradeCard = useCallback(
    (known: boolean) => {
      if (!currentCard) return;
      setFlipped(false);
      if (known) {
        setSessionGotIt((n) => n + 1);
        setMasteredMap((prev) => ({ ...prev, [currentCard.id]: true }));
        setQueueIds((prev) => prev.slice(1));
      } else {
        setSessionAgain((n) => n + 1);
        setMasteredMap((prev) => {
          if (!prev[currentCard.id]) return prev;
          const next = { ...prev };
          delete next[currentCard.id];
          return next;
        });
        setQueueIds((prev) => {
          if (prev.length <= 1) return prev;
          const [head, ...rest] = prev;
          const insertAt = Math.min(3, rest.length);
          return [...rest.slice(0, insertAt), head, ...rest.slice(insertAt)];
        });
      }
    },
    [currentCard],
  );

  // Keyboard shortcuts in Flashcard mode (Space = Flip, ArrowLeft = Review Again, ArrowRight = Got It)
  useEffect(() => {
    if (section !== 'flashcards' || !currentCard) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.code === 'Space') {
        if (tag === 'BUTTON') return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleGradeCard(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleGradeCard(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [section, currentCard, handleGradeCard]);

  // --- Oral English & Web Speech API State ---
  const [oralTab, setOralTab] = useState<'contrasts' | 'stress' | 'emphatic'>('contrasts');
  const [speakingLabel, setSpeakingLabel] = useState<string | null>(null);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!speechSupported) return;
    const syncVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const speakBritish = useCallback(
    (text: string, label?: string, rate = 0.92) => {
      if (!speechSupported) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
        const gbVoice =
          voices.find((v) => v.lang.toLowerCase() === 'en-gb') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (gbVoice) utter.voice = gbVoice;
        utter.lang = 'en-GB';
        utter.rate = rate;
        setSpeakingLabel(label || text);
        utter.onend = () => setSpeakingLabel(null);
        utter.onerror = () => setSpeakingLabel(null);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingLabel(null);
      }
    },
    [speechSupported],
  );

  // Custom AI Oral Drills state
  const [customOral, setCustomOral] = useState<CustomOralStore>(() => loadCustomOral());
  const [generatingOral, setGeneratingOral] = useState<'sound' | 'stress' | 'emphatic' | null>(null);
  const [oralGenError, setOralGenError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ORAL_STORAGE_KEY, JSON.stringify(customOral));
    } catch {
      // Ignore storage errors
    }
  }, [customOral]);

  const allSoundQuiz = useMemo(
    () => [...customOral.soundQuiz, ...ORAL_SOUND_QUIZ],
    [customOral.soundQuiz],
  );
  const allStressWords = useMemo(
    () => [...customOral.stressWords, ...STRESS_DRILL_WORDS],
    [customOral.stressWords],
  );
  const allEmphaticDrills = useMemo(
    () => [...customOral.emphaticDrills, ...EMPHATIC_DRILLS],
    [customOral.emphaticDrills],
  );

  // Sound matching mini-quiz state
  const [soundQuizIdx, setSoundQuizIdx] = useState(0);
  const [soundQuizChoice, setSoundQuizChoice] = useState<number | null>(null);
  const [soundQuizScore, setSoundQuizScore] = useState(0);

  // Stress syllable drill state
  const [stressPicked, setStressPicked] = useState<Record<string, number>>({});

  // Emphatic stress quiz state
  const [emphaticIdx, setEmphaticIdx] = useState(0);
  const [emphaticChoice, setEmphaticChoice] = useState<number | null>(null);
  const [emphaticScore, setEmphaticScore] = useState(0);

  const handleGenerateOral = async (type: 'sound' | 'stress' | 'emphatic') => {
    if (generatingOral) return;
    setGeneratingOral(type);
    setOralGenError(null);
    try {
      if (type === 'sound') {
        const res = await postJson<{ items: OralSoundQuestion[] }>(
          '/api/oral/generate',
          { type: 'sound' },
          { timeoutMs: 65_000 },
        );
        if (!Array.isArray(res.items) || res.items.length === 0) throw new Error('No new items returned.');
        setCustomOral((prev) => ({
          ...prev,
          soundQuiz: [...res.items, ...prev.soundQuiz].slice(0, 20),
        }));
        setSoundQuizIdx(0);
        setSoundQuizChoice(null);
      } else if (type === 'stress') {
        const res = await postJson<{ items: StressWordItem[] }>(
          '/api/oral/generate',
          { type: 'stress' },
          { timeoutMs: 65_000 },
        );
        if (!Array.isArray(res.items) || res.items.length === 0) throw new Error('No new stress words returned.');
        setCustomOral((prev) => ({
          ...prev,
          stressWords: [...res.items, ...prev.stressWords].slice(0, 24),
        }));
      } else {
        const res = await postJson<{ items: EmphaticDrillItem[] }>(
          '/api/oral/generate',
          { type: 'emphatic' },
          { timeoutMs: 65_000 },
        );
        if (!Array.isArray(res.items) || res.items.length === 0) throw new Error('No new emphatic items returned.');
        setCustomOral((prev) => ({
          ...prev,
          emphaticDrills: [...res.items, ...prev.emphaticDrills].slice(0, 20),
        }));
        setEmphaticIdx(0);
        setEmphaticChoice(null);
      }
    } catch (err) {
      setOralGenError(err instanceof Error ? err.message : 'Unable to generate new Oral drills right now.');
    } finally {
      setGeneratingOral(null);
    }
  };

  const deckMasteredCount = activeDeckCards.filter((c) => masteredMap[c.id]).length;
  const formatClock = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      {/* Header & Top Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            2-Minute Flashcards &amp; Oral English Drills
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Active-recall sprint cards across your UTME subjects plus British English (SBE) audio pronunciation &amp; stress drills.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSection('flashcards')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              section === 'flashcards'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            2-Minute Flashcards
          </button>
          <button
            type="button"
            onClick={() => setSection('oral')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              section === 'oral'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Oral English Audio
          </button>
        </div>
      </div>

      {section === 'flashcards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Deck Selector */}
          <aside className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Choose Recall Deck</div>

            {/* Live Error Bank Deck */}
            <button
              type="button"
              onClick={() => setSelectedDeckId('error_bank')}
              className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                selectedDeckId === 'error_bank'
                  ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/35'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">My Error Bank Deck</span>
                <span className="text-[11px] font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {errorBankCards.length} cards
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Turn every missed CBT question into active-recall flashcards.
              </p>
            </button>

            {orderedDecks.map((deck) => {
              const active = selectedDeckId === deck.id;
              const mastered = deck.cards.filter((c) => masteredMap[c.id]).length;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => setSelectedDeckId(deck.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-indigo-900 dark:border-emerald-500 bg-indigo-50/50 dark:bg-emerald-950/35'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-indigo-800 dark:text-emerald-400">
                      {SUBJECTS[deck.subjectId].shortName}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {mastered}/{deck.cards.length} mastered
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">{deck.title}</div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{deck.subtitle}</p>
                </button>
              );
            })}
          </aside>

          {/* Right: Active Recall Card & Sprint Timer */}
          <section className="lg:col-span-8 space-y-4">
            {/* Sprint Bar */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono tabular-nums font-semibold ${
                    sprintSecondsLeft <= 20 && sprintRunning
                      ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {formatClock(sprintSecondsLeft)}
                </div>

                {!sprintRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (sprintSecondsLeft === 0) setSprintSecondsLeft(120);
                      setSprintRunning(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                  >
                    <Play className="h-3 w-3" />
                    {sprintSecondsLeft < 120 && sprintSecondsLeft > 0 ? 'Resume 2-Min' : 'Start 2-Min Sprint'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSprintRunning(false)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Pause
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSprintRunning(false);
                    setSprintSecondsLeft(120);
                    setQueueIds(activeDeckCards.map((c) => c.id));
                    setFlipped(false);
                    setSessionGotIt(0);
                    setSessionAgain(0);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restart Deck
                </button>
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Left: {queueIds.length} · Got It: {sessionGotIt} · Mastered: {deckMasteredCount}/{activeDeckCards.length}
              </div>
            </div>

            {/* Card Stage */}
            {activeDeckCards.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
                <Sparkles className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Your Error Bank Deck is empty!</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Any questions you miss in CBT tests or Concept Checks appear here automatically as flashcards for rapid review. Pick any subject deck on the left to sprint right now.
                </p>
              </div>
            ) : !currentCard ? (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Deck Round Complete!</h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    Got It: {sessionGotIt} · Reviewed Again: {sessionAgain} · Time Left: {formatClock(sprintSecondsLeft)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQueueIds(activeDeckCards.map((c) => c.id));
                    setFlipped(false);
                    setSessionGotIt(0);
                    setSessionAgain(0);
                    setSprintSecondsLeft(120);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Shuffle &amp; Run Another 2-Minute Round
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{flipped ? 'Answer & JAMB Tip' : 'Prompt — Recall before flipping'}</span>
                  <span className="font-mono tabular-nums">
                    {masteredMap[currentCard.id] ? 'Previously Mastered' : 'New / Due'}
                  </span>
                </div>

                {/* Clickable Flashcard Surface */}
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className={`w-full min-h-[220px] rounded-xl border p-6 text-left flex flex-col justify-between transition-colors ${
                    flipped
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/35 dark:bg-emerald-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-indigo-400'
                  }`}
                >
                  {!flipped ? (
                    <>
                      <div className="text-base md:text-lg font-semibold leading-relaxed text-slate-900 dark:text-white whitespace-pre-line">
                        <MathText text={currentCard.front} />
                      </div>
                      <div className="pt-4 text-xs font-medium text-indigo-800 dark:text-emerald-400">
                        Click card or press Space to reveal answer
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-sm md:text-base leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line">
                        <MathText text={currentCard.back} />
                      </div>
                      <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                        <strong>JAMB Tip: </strong>
                        <MathText text={currentCard.tip} />
                      </div>
                    </div>
                  )}
                </button>

                {/* Grading & Tutor Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleGradeCard(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2 text-xs font-semibold text-rose-800 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-950/70"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Review Again
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGradeCard(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Got It
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenTutor(
                        `Flashcard Prompt: ${currentCard.front}\nAnswer: ${currentCard.back}`,
                        `Explain this concept clearly with a quick JAMB example: ${currentCard.front}`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400 hover:underline"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Ask AI Tutor
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      ) : (
        /* --- Oral English Audio Drills Mode --- */
        <div className="space-y-5">
          {!speechSupported && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              Your browser does not support Web Speech audio playback, so audio buttons are disabled—you can still read IPA guides and answer all drills below.
            </div>
          )}

          {/* Oral Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'contrasts', label: 'Vowels, Consonants & Sound Match' },
                  { id: 'stress', label: 'Word Stress Tap Drill' },
                  { id: 'emphatic', label: 'Emphatic Stress MCQ' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOralTab(t.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    oralTab === t.id
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {speakingLabel && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5" />
                  Speaking “{speakingLabel}”
                </span>
              )}
              <button
                type="button"
                disabled={Boolean(generatingOral)}
                onClick={() =>
                  void handleGenerateOral(
                    oralTab === 'contrasts' ? 'sound' : oralTab === 'stress' ? 'stress' : 'emphatic',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generatingOral
                  ? 'Generating New Drills…'
                  : oralTab === 'contrasts'
                    ? 'Generate 5 Sound Qs'
                    : oralTab === 'stress'
                      ? 'Generate 6 Stress Words'
                      : 'Generate 5 Emphatic Qs'}
              </button>
            </div>
          </div>

          {oralGenError && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200">
              {oralGenError}
            </div>
          )}

          {oralTab === 'contrasts' ? (
            <div className="space-y-6">
              {/* Sound Match Mini-Quiz */}
              {(() => {
                const q = allSoundQuiz[soundQuizIdx % allSoundQuiz.length];
                return (
                  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span>JAMB Sound Matching Drill</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          Question {(soundQuizIdx % allSoundQuiz.length) + 1}/{allSoundQuiz.length} · Score {soundQuizScore}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() => speakBritish(q.promptWord, q.promptWord, 0.85)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 disabled:opacity-40"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Hear “{q.promptWord}”
                      </button>
                    </div>

                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Choose the option that has the <strong>same sound</strong> as the underlined letters in{' '}
                      <span className="font-mono font-bold text-indigo-900 dark:text-emerald-400">
                        {q.promptWord}
                      </span>{' '}
                      (<span className="font-mono text-xs text-slate-500">"{q.underlinedPart}" · {q.ipa}</span>):
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {q.options.map((word, idx) => {
                        const picked = soundQuizChoice === idx;
                        const right = idx === q.correctIndex;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (soundQuizChoice !== null) {
                          if (right) {
                            cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (picked) {
                            cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                          }
                        }
                        return (
                          <div
                            key={word}
                            className={`rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${cls}`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (soundQuizChoice !== null) return;
                                setSoundQuizChoice(idx);
                                if (idx === q.correctIndex) setSoundQuizScore((s) => s + 1);
                              }}
                              className="flex-1 text-left text-xs font-medium"
                            >
                              {String.fromCharCode(65 + idx)}. {word}
                            </button>
                            <button
                              type="button"
                              disabled={!speechSupported}
                              onClick={() => speakBritish(word, word, 0.85)}
                              aria-label={`Pronounce ${word}`}
                              className="p-1 text-slate-400 hover:text-emerald-600 disabled:opacity-30"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {soundQuizChoice !== null && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs flex flex-wrap items-center justify-between gap-3">
                        <span className="text-slate-700 dark:text-slate-300">{q.explanation}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSoundQuizChoice(null);
                            setSoundQuizIdx((i) => (i + 1) % allSoundQuiz.length);
                          }}
                          className="rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 shrink-0"
                        >
                          Next Sound Item
                        </button>
                      </div>
                    )}
                  </section>
                );
              })()}

              {/* IPA Minimal Pair Reference Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ORAL_SOUND_CONTRASTS.map((pair) => (
                  <article
                    key={pair.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{pair.title}</h3>
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() =>
                          speakBritish(`${pair.soundA.trapWord}. versus. ${pair.soundB.trapWord}`, pair.title, 0.82)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                      >
                        <Volume2 className="h-3 w-3" />
                        Compare Pair
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      {[pair.soundA, pair.soundB].map((side, sIdx) => (
                        <div key={sIdx} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                          <div className="font-mono font-bold text-indigo-900 dark:text-emerald-300">{side.ipa}</div>
                          <div className="flex flex-wrap gap-1.5">
                            {side.sampleWords.map((w) => (
                              <button
                                key={w}
                                type="button"
                                disabled={!speechSupported}
                                onClick={() => speakBritish(w, w, 0.84)}
                                className="inline-flex items-center gap-1 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] text-slate-800 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-60"
                              >
                                {w}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{pair.ruleNote}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : oralTab === 'stress' ? (
            /* Word Stress Syllable Tap Drill */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allStressWords.map((item) => {
                const pickedIdx = stressPicked[item.id];
                const answered = pickedIdx !== undefined;
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.partOfSpeech}</div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.word}</h3>
                      </div>
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() => speakBritish(item.word.replace(/\s*\(.*?\)/g, ''), item.word, 0.85)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-indigo-800 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Listen
                      </button>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tap the syllable that carries <strong>primary stress</strong>:
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.syllables.map((syl, sIdx) => {
                        const isCorrect = sIdx === item.stressedIndex;
                        const isPicked = pickedIdx === sIdx;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (answered) {
                          if (isCorrect) {
                            cls = 'border-emerald-500 bg-emerald-600 text-white font-bold';
                          } else if (isPicked) {
                            cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={`${item.id}_${sIdx}`}
                            type="button"
                            onClick={() => setStressPicked((prev) => ({ ...prev, [item.id]: sIdx }))}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-mono transition-colors ${cls}`}
                          >
                            {syl.toLowerCase()}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <p className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                        {item.ruleHint}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            /* Emphatic Stress MCQ */
            (() => {
              const item = allEmphaticDrills[emphaticIdx % allEmphaticDrills.length];
              const fullSentence = `${item.sentenceBefore}${item.stressedWord}${item.sentenceAfter}`;
              return (
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-w-2xl mx-auto space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span>Emphatic Stress</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        Question {(emphaticIdx % allEmphaticDrills.length) + 1}/{allEmphaticDrills.length} · Score {emphaticScore}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!speechSupported}
                      onClick={() => speakBritish(fullSentence, 'Emphatic sentence', 0.88)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 disabled:opacity-40"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Speak Sentence
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Choose the question to which the sentence below is the best answer (focus on the CAPITALIZED word):
                    </p>
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-base font-medium text-slate-900 dark:text-white">
                      {item.sentenceBefore}
                      <span className="font-bold text-indigo-900 dark:text-emerald-400 underline decoration-emerald-500 underline-offset-4">
                        {item.stressedWord}
                      </span>
                      {item.sentenceAfter}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {item.options.map((opt, idx) => {
                      const picked = emphaticChoice === idx;
                      const right = idx === item.correctIndex;
                      let cls =
                        'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                      if (emphaticChoice !== null) {
                        if (right) {
                          cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (picked) {
                          cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (emphaticChoice !== null) return;
                            setEmphaticChoice(idx);
                            if (idx === item.correctIndex) setEmphaticScore((s) => s + 1);
                          }}
                          className={`w-full rounded-lg border px-4 py-3 text-left text-xs transition-colors flex items-start gap-2.5 ${cls}`}
                        >
                          <span className="font-mono font-bold">{String.fromCharCode(65 + idx)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {emphaticChoice !== null && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs space-y-2.5">
                      <p className="text-slate-700 dark:text-slate-300">{item.explanation}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setEmphaticChoice(null);
                          setEmphaticIdx((i) => (i + 1) % allEmphaticDrills.length);
                        }}
                        className="rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                      >
                        Next Emphatic Stress Question
                      </button>
                    </div>
                  )}
                </section>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
};
