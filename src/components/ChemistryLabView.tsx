import React, { useMemo, useState } from 'react';
import {
  Atom,
  Bot,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Search,
  TestTube2,
  X,
  XCircle,
} from 'lucide-react';
import {
  ELEMENT_CATEGORY_META,
  PERIODIC_ELEMENTS,
  QUALITATIVE_TESTS,
  type ElementCategory,
  type PeriodicElement,
} from '../data/chemistryLab';
import { MathText } from './MathText';

interface ChemistryLabViewProps {
  onOpenTutor: (contextSnippet: string, initialPrompt?: string) => void;
}

type LabSubTab = 'periodic' | 'qualitative' | 'quiz';
type QualGroupFilter = 'all' | 'cation' | 'anion' | 'gas' | 'flame';

export const ChemistryLabView: React.FC<ChemistryLabViewProps> = ({ onOpenTutor }) => {
  const [subTab, setSubTab] = useState<LabSubTab>('periodic');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ElementCategory>('all');
  const [selectedElement, setSelectedElement] = useState<PeriodicElement>(
    PERIODIC_ELEMENTS.find((e) => e.number === 11) || PERIODIC_ELEMENTS[0],
  );

  // Qualitative guide state
  const [qualFilter, setQualFilter] = useState<QualGroupFilter>('all');
  const [qualSearch, setQualSearch] = useState('');

  // Quick identification drill state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnsweredCount, setQuizAnsweredCount] = useState(0);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PERIODIC_ELEMENTS.filter((el) => {
      if (categoryFilter !== 'all' && el.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        el.name.toLowerCase().includes(q) ||
        el.symbol.toLowerCase() === q ||
        el.symbol.toLowerCase().includes(q) ||
        String(el.number) === q ||
        el.jambHighlights.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const highlightedNumbers = useMemo(() => new Set(filteredElements.map((e) => e.number)), [filteredElements]);

  const gridPeriods = [1, 2, 3, 4];
  const heavyExtras = useMemo(() => PERIODIC_ELEMENTS.filter((e) => e.period > 4), []);

  const filteredQualTests = useMemo(() => {
    const q = qualSearch.trim().toLowerCase();
    return QUALITATIVE_TESTS.filter((item) => {
      if (qualFilter !== 'all' && item.group !== qualFilter) return false;
      if (!q) return true;
      return (
        item.species.toLowerCase().includes(q) ||
        item.observation.toLowerCase().includes(q) ||
        item.reagentOrCondition.toLowerCase().includes(q) ||
        item.jambTrap.toLowerCase().includes(q)
      );
    });
  }, [qualFilter, qualSearch]);

  // Deterministic 4-option drill built straight from QUALITATIVE_TESTS
  const currentQuizItem = QUALITATIVE_TESTS[quizIdx % QUALITATIVE_TESTS.length];
  const quizOptions = useMemo(() => {
    const sameGroup = QUALITATIVE_TESTS.filter(
      (x) => x.id !== currentQuizItem.id && x.group === currentQuizItem.group,
    );
    const others = QUALITATIVE_TESTS.filter((x) => x.id !== currentQuizItem.id && x.group !== currentQuizItem.group);
    const distractors = [...sameGroup, ...others].slice(0, 3);
    const list = [currentQuizItem, ...distractors];
    // Deterministic rotation by quizIdx so answer isn't always first
    const shift = quizIdx % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [currentQuizItem, quizIdx]);

  const handleSelectQuiz = (id: string) => {
    if (quizChoice !== null) return;
    setQuizChoice(id);
    setQuizAnsweredCount((c) => c + 1);
    if (id === currentQuizItem.id) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    setQuizChoice(null);
    setQuizIdx((i) => (i + 1) % QUALITATIVE_TESTS.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Interactive Periodic Table &amp; Qualitative Lab
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Inspect atomic configurations, valencies, and key UTME reactions—plus cation, anion, gas, and flame tests.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSubTab('periodic')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'periodic'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Atom className="h-3.5 w-3.5" />
            Periodic Table
          </button>
          <button
            type="button"
            onClick={() => setSubTab('qualitative')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'qualitative'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TestTube2 className="h-3.5 w-3.5" />
            Qualitative Tests
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'quiz'
                ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Identify the Ion Quiz
          </button>
        </div>
      </div>

      {subTab === 'periodic' ? (
        <div className="space-y-5">
          {/* Search & Category Filter */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search element by name, symbol, or atomic no. (e.g. Fe, 24, Chlorine)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-9 py-2 text-xs text-slate-900 dark:text-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {filteredElements.length} of {PERIODIC_ELEMENTS.length} highlighted
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === 'all'
                    ? 'border-indigo-900 bg-indigo-950 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                All Groups
              </button>
              {(Object.keys(ELEMENT_CATEGORY_META) as ElementCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'border-indigo-900 bg-indigo-950 text-white dark:border-emerald-500 dark:bg-emerald-600'
                      : ELEMENT_CATEGORY_META[cat].tileClass
                  }`}
                >
                  {ELEMENT_CATEGORY_META[cat].shortLabel}
                </button>
              ))}
            </div>
          </section>

          {/* Two-Zone Layout: Periodic Grid + Live Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <section className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 overflow-x-auto">
              <div className="min-w-[680px] space-y-1.5">
                {/* Group Headers */}
                <div className="grid grid-cols-18 gap-1 text-center text-[10px] font-mono tabular-nums text-slate-400">
                  {Array.from({ length: 18 }, (_, i) => (
                    <div key={i + 1}>{i + 1}</div>
                  ))}
                </div>

                {/* Periods 1-4 */}
                {gridPeriods.map((periodNum) => (
                  <div key={periodNum} className="grid grid-cols-18 gap-1">
                    {Array.from({ length: 18 }, (_, idx) => {
                      const groupNum = idx + 1;
                      const el = PERIODIC_ELEMENTS.find(
                        (item) => item.period === periodNum && item.group === groupNum,
                      );
                      if (!el) {
                        return <div key={`empty_${periodNum}_${groupNum}`} className="h-12" />;
                      }
                      const isMatch = highlightedNumbers.has(el.number);
                      const isSelected = selectedElement.number === el.number;
                      const meta = ELEMENT_CATEGORY_META[el.category];
                      return (
                        <button
                          key={el.number}
                          type="button"
                          onClick={() => setSelectedElement(el)}
                          className={`h-12 rounded-md border p-1 flex flex-col justify-between text-left transition-all ${meta.tileClass} ${
                            isSelected ? 'ring-2 ring-indigo-900 dark:ring-white scale-[1.03] z-10' : ''
                          } ${!isMatch ? 'opacity-25' : ''}`}
                          title={`${el.name} (${el.symbol}) — Z=${el.number}`}
                        >
                          <span className="text-[9px] font-mono tabular-nums leading-none opacity-80">
                            {el.number}
                          </span>
                          <span className="text-xs font-bold leading-none self-center">{el.symbol}</span>
                          <span className="text-[8px] truncate leading-none text-center opacity-80">
                            {el.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Essential Heavy UTME Elements (Ag, I, Ba, Au, Hg, Pb) */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Essential Heavy UTME Elements (Periods 5–6)
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {heavyExtras.map((el) => {
                    const isMatch = highlightedNumbers.has(el.number);
                    const isSelected = selectedElement.number === el.number;
                    const meta = ELEMENT_CATEGORY_META[el.category];
                    return (
                      <button
                        key={el.number}
                        type="button"
                        onClick={() => setSelectedElement(el)}
                        className={`rounded-lg border p-2 flex items-center justify-between transition-all ${meta.tileClass} ${
                          isSelected ? 'ring-2 ring-indigo-900 dark:ring-white' : ''
                        } ${!isMatch ? 'opacity-30' : ''}`}
                      >
                        <div>
                          <div className="text-[10px] font-mono tabular-nums opacity-75">
                            Z={el.number} · G{el.group}
                          </div>
                          <div className="text-xs font-bold">{el.name}</div>
                        </div>
                        <span className="text-base font-bold font-mono">{el.symbol}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right: Element Inspector Deck */}
            <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className={`text-xs font-semibold ${ELEMENT_CATEGORY_META[selectedElement.category].badgeClass}`}>
                    {ELEMENT_CATEGORY_META[selectedElement.category].label}
                  </div>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                    {selectedElement.name} ({selectedElement.symbol})
                  </h2>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Atomic No. {selectedElement.number} · Period {selectedElement.period} · Group {selectedElement.group}
                  </div>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-950 dark:bg-emerald-700 text-white font-bold text-lg">
                  {selectedElement.symbol}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Relative Mass</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {selectedElement.atomicMass}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Common Valency</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {selectedElement.valencies}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">State (25 °C)</div>
                  <div className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {selectedElement.stateAtRoomTemp}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Electronegativity</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {selectedElement.electronegativity}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300">Electronic Configuration</div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-slate-900 dark:text-emerald-300 space-y-0.5">
                  <div>Shells: {selectedElement.shells}</div>
                  <div>Orbitals: {selectedElement.orbitalConfig}</div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300">JAMB Exam Focus</div>
                <p className="leading-relaxed text-slate-700 dark:text-slate-300">{selectedElement.jambHighlights}</p>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300">Key Reactions</div>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                  {selectedElement.keyReactions.map((rxn, idx) => (
                    <li key={idx} className="rounded bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5">
                      {rxn}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenTutor(
                    `Chemistry Element: ${selectedElement.name} (${selectedElement.symbol}), Z=${selectedElement.number}, Config: ${selectedElement.orbitalConfig}, Valency: ${selectedElement.valencies}. ${selectedElement.jambHighlights}`,
                    `Give me 2 typical JAMB Chemistry questions about ${selectedElement.name} (${selectedElement.symbol}) and explain the answers step-by-step.`,
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
              >
                <Bot className="h-3.5 w-3.5" />
                Practice {selectedElement.name} with AI Tutor
              </button>
            </aside>
          </div>
        </div>
      ) : subTab === 'qualitative' ? (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Tests' },
                  { id: 'cation', label: 'Cations (NaOH / NH₃)' },
                  { id: 'anion', label: 'Anions' },
                  { id: 'gas', label: 'Gas Tests' },
                  { id: 'flame', label: 'Flame Colours' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setQualFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    qualFilter === tab.id
                      ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={qualSearch}
                onChange={(e) => setQualSearch(e.target.value)}
                placeholder="Search precipitate, reagent, colour..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white"
              />
              {qualSearch && (
                <button
                  type="button"
                  onClick={() => setQualSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear qualitative test search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </section>

          {filteredQualTests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching qualitative tests found
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try another ion, precipitate colour, or reagent keyword, or clear your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQualFilter('all');
                  setQualSearch('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Qualitative Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredQualTests.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{item.group} test</div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.species}</h3>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-sm font-semibold text-indigo-950 dark:text-emerald-300">
                      <MathText text={item.formulaLatex} />
                    </div>
                  </div>

                  <div className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    <div>
                      <strong className="text-slate-900 dark:text-white">Reagent: </strong>
                      <MathText text={item.reagentOrCondition} />
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Observation: </strong>
                      <MathText text={item.observation} />
                    </div>
                    <div>
                      <strong className="text-emerald-700 dark:text-emerald-400">Confirmatory: </strong>
                      <MathText text={item.confirmatoryStep} />
                    </div>
                  </div>

                  <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                    <strong>JAMB Trap: </strong>
                    <MathText text={item.jambTrap} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Interactive Qualitative Identification Quiz */
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>Lab Bench Deduction</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                Score {quizScore} / {quizAnsweredCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuizIdx(0);
                setQuizChoice(null);
                setQuizScore(0);
                setQuizAnsweredCount(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Score
            </button>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-emerald-400">
              <HelpCircle className="h-3.5 w-3.5" />
              Identify the unknown {currentQuizItem.group}:
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 space-y-1.5">
              <div>
                <strong>Test / Reagent: </strong>
                <MathText text={currentQuizItem.reagentOrCondition} />
              </div>
              <div>
                <strong>Observation: </strong>
                <MathText text={currentQuizItem.observation} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quizOptions.map((opt) => {
              const isPicked = quizChoice === opt.id;
              const isRight = opt.id === currentQuizItem.id;
              let cls =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
              if (quizChoice !== null) {
                if (isRight) {
                  cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (isPicked) {
                  cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectQuiz(opt.id)}
                  className={`rounded-lg border px-4 py-3 text-left text-xs transition-colors flex items-center justify-between gap-2 ${cls}`}
                >
                  <span>{opt.species}</span>
                  <span className="font-semibold">
                    <MathText text={opt.formulaLatex} />
                  </span>
                </button>
              );
            })}
          </div>

          {quizChoice !== null && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs space-y-2">
              <div className="font-semibold flex items-center gap-1.5">
                {quizChoice === currentQuizItem.id ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Spot on! {currentQuizItem.species}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                    <XCircle className="h-4 w-4" /> Correct ion: {currentQuizItem.species}
                  </span>
                )}
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                <MathText text={currentQuizItem.confirmatoryStep} />
              </p>
              <p className="text-amber-800 dark:text-amber-300">
                <strong>Trap Note: </strong>
                <MathText text={currentQuizItem.jambTrap} />
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="rounded-lg bg-indigo-950 dark:bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Next Unknown Specimen
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
