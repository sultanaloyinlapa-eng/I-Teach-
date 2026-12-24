import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Printer,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  EXAM_CONSTANTS,
  FORMULA_ENTRIES,
  type FormulaEntry,
  type FormulaSubjectId,
} from '../data/formulaSheet';
import { SUBJECTS, SYLLABUS_TOPICS } from '../data/syllabus';
import type { SimulationId, SubjectId, SyllabusTopic } from '../types';
import { MathText } from './MathText';
import { ScienceSimulationEmbed, SIMULATION_CATALOG } from './simulations/ScienceSimulations';

const FORMULA_SIM_MAP: Record<string, SimulationId> = {
  phy_f_02: 'projectile_motion',
  phy_f_14: 'ideal_gas_law',
  phy_f_15: 'wave_motion',
  phy_f_17: 'optics_lens',
  phy_f_21: 'ohms_law',
  chm_f_04: 'ideal_gas_law',
  chm_f_07: 'acid_base_ph',
  mth_f_04: 'quadratic_parabola',
  mth_f_11: 'linear_coordinate',
};

interface FormulaCheatSheetViewProps {
  userSubjects: SubjectId[];
  onOpenTopic: (topic: SyllabusTopic) => void;
  onOpenTutor: (contextSnippet: string, initialPrompt?: string) => void;
  onPrintSheet?: (subjectLabel: string, formulas: FormulaEntry[], constants: typeof EXAM_CONSTANTS) => void;
}

const BOOKMARK_STORAGE_KEY = 'iteach_bookmarked_formulas_v1';

const SUBJECT_TABS: Array<{ id: 'all' | FormulaSubjectId; label: string }> = [
  { id: 'all', label: 'All (Phy, Chem, Maths)' },
  { id: 'physics', label: 'Physics' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'mathematics', label: 'Mathematics' },
];

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const FormulaCheatSheetView: React.FC<FormulaCheatSheetViewProps> = ({
  userSubjects,
  onOpenTopic,
  onOpenTutor,
  onPrintSheet,
}) => {
  const defaultSubject = useMemo<'all' | FormulaSubjectId>(() => {
    const trackFormulas = userSubjects.filter(
      (s): s is FormulaSubjectId => s === 'physics' || s === 'chemistry' || s === 'mathematics',
    );
    if (trackFormulas.length === 1) return trackFormulas[0];
    return 'all';
  }, [userSubjects]);

  const [subjectFilter, setSubjectFilter] = useState<'all' | FormulaSubjectId>(defaultSubject);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [highYieldOnly, setHighYieldOnly] = useState(false);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showConstants, setShowConstants] = useState(true);
  const [showSandbox, setShowSandbox] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const sandboxRef = useRef<HTMLElement | null>(null);

  const visibleSims = useMemo(() => {
    const sims = SIMULATION_CATALOG.filter((s) => s.subjectId !== 'biology');
    if (subjectFilter === 'all') return sims;
    return sims.filter(
      (s) => s.subjectId === subjectFilter || (subjectFilter === 'physics' && s.id === 'ideal_gas_law'),
    );
  }, [subjectFilter]);

  const [activeSimId, setActiveSimId] = useState<SimulationId>(() => visibleSims[0]?.id || 'projectile_motion');

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [bookmarks]);

  useEffect(() => {
    setCategoryFilter('all');
  }, [subjectFilter]);

  useEffect(() => {
    if (visibleSims.length > 0 && !visibleSims.some((s) => s.id === activeSimId)) {
      setActiveSimId(visibleSims[0].id);
    }
  }, [visibleSims, activeSimId]);

  // Reset revealed memory cards whenever Recall Mode is toggled
  useEffect(() => {
    setRevealedIds({});
  }, [recallMode]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const topicMap = useMemo(() => {
    const map = new Map<string, SyllabusTopic>();
    for (const t of SYLLABUS_TOPICS) {
      map.set(t.topic_id, t);
    }
    return map;
  }, []);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const f of FORMULA_ENTRIES) {
      if (subjectFilter !== 'all' && f.subject_id !== subjectFilter) continue;
      if (!seen.has(f.category)) {
        seen.add(f.category);
        list.push(f.category);
      }
    }
    return list;
  }, [subjectFilter]);

  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FORMULA_ENTRIES.filter((entry) => {
      if (subjectFilter !== 'all' && entry.subject_id !== subjectFilter) return false;
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (highYieldOnly && !entry.high_yield) return false;
      if (bookmarkedOnly && !bookmarkSet.has(entry.id)) return false;
      if (q) {
        const hay = [
          entry.name,
          entry.category,
          entry.when_to_use,
          entry.example || '',
          SUBJECTS[entry.subject_id].name,
          ...entry.variables.map((v) => `${v.symbol} ${v.meaning} ${v.unit || ''}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjectFilter, categoryFilter, highYieldOnly, bookmarkedOnly, bookmarkSet, searchQuery]);

  const visibleConstants = useMemo(() => {
    if (subjectFilter === 'all') return EXAM_CONSTANTS;
    return EXAM_CONSTANTS.filter((c) => c.subject_id === subjectFilter);
  }, [subjectFilter]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCopyFormula = (entry: FormulaEntry) => {
    const cleanFormula = entry.formula_latex.replace(/\$\$?/g, '').trim();
    const varsText = entry.variables
      .map((v) => `${v.symbol.replace(/\$+/g, '')}: ${v.meaning}${v.unit ? ` (${v.unit.replace(/\$+/g, '')})` : ''}`)
      .join('; ');
    const copyText = `${SUBJECTS[entry.subject_id].name} — ${entry.name}\nFormula: ${cleanFormula}\nWhere: ${varsText}\nNote: ${entry.when_to_use.replace(/\$+/g, '')}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(copyText).then(() => {
        setCopiedId(entry.id);
        window.setTimeout(() => {
          setCopiedId((cur) => (cur === entry.id ? null : cur));
        }, 1600);
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>Quick Exam Revision</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">{FORMULA_ENTRIES.length} Essential Formulas</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">{bookmarks.length} Bookmarked</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white text-balance">
            JAMB Formula &amp; Constants Cheat Sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Instant formulas, SI units, exam constants, and common JAMB traps across Physics, Chemistry, and Mathematics — always available offline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onPrintSheet && (
            <button
              type="button"
              onClick={() => {
                const label =
                  SUBJECT_TABS.find((t) => t.id === subjectFilter)?.label || 'JAMB Science';
                onPrintSheet(label, filteredFormulas, visibleConstants);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5 text-emerald-600" />
              Export PDF Sheet
            </button>
          )}
          <button
            type="button"
            onClick={() => setRecallMode((r) => !r)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              recallMode
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {recallMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {recallMode ? 'Recall Test Active (Tap Cards to Reveal)' : 'Self-Test: Hide Formulas'}
          </button>
        </div>
      </div>

      {/* Subject Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {SUBJECT_TABS.map((tab) => {
          const active = subjectFilter === tab.id;
          const count =
            tab.id === 'all'
              ? FORMULA_ENTRIES.length
              : FORMULA_ENTRIES.filter((f) => f.subject_id === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubjectFilter(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Filter & Search Toolbar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search formula, symbol, unit, or topic (e.g. lens, pH, capacitor)…"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-8 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHighYieldOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                highYieldOnly
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              High-Yield Only
            </button>

            <button
              type="button"
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                bookmarkedOnly
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${bookmarkedOnly ? 'fill-emerald-600 text-emerald-600' : 'text-slate-400'}`} />
              Bookmarked ({bookmarks.length})
            </button>
          </div>
        </div>

        {/* Category Filter Chips (interactive filter buttons) */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Interactive React/SVG Formula & Variable Sandbox */}
      {visibleSims.length > 0 && (
        <section ref={sandboxRef} className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Interactive Formula &amp; Variable Sandbox
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manipulate variables dynamically with live sliders and SVG diagrams—test how each formula behaves before exam day.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSandbox((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {showSandbox ? 'Hide Sandbox' : 'Open Sandbox'}
              {showSandbox ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showSandbox && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {visibleSims.map((sim) => {
                  const active = activeSimId === sim.id;
                  return (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => setActiveSimId(sim.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-indigo-950 dark:bg-emerald-600 text-white'
                          : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{sim.label}</span>
                      <span className={`font-mono text-[11px] ${active ? 'text-emerald-200 dark:text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        {sim.formulaLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <ScienceSimulationEmbed simulationId={activeSimId} />
            </div>
          )}
        </section>
      )}

      {/* Essential JAMB Constants Reference Strip */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Essential JAMB Constants &amp; Standard Values
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Standard values used in UTME Physics, Chemistry, and Mathematics calculations
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowConstants((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {showConstants ? 'Hide Constants' : 'Show Constants'}
            {showConstants ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showConstants && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            {visibleConstants.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white truncate">{c.name}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {SUBJECTS[c.subject_id].shortName}
                  </span>
                </div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                  <MathText text={`${c.symbol_latex} $=$ ${c.value_latex}`} />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  <MathText text={c.note} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Formula Grid */}
      {filteredFormulas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <BookOpen className="h-7 w-7 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">No matching formulas found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {bookmarkedOnly && bookmarks.length === 0
              ? 'You have not bookmarked any formulas yet. Tap the star icon on any formula card to save it for quick revision.'
              : 'Try clearing your search text, topic filter, or High-Yield filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setHighYieldOnly(false);
              setBookmarkedOnly(false);
            }}
            className="mt-2 inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredFormulas.map((entry) => {
            const isBookmarked = bookmarkSet.has(entry.id);
            const isRevealed = !recallMode || Boolean(revealedIds[entry.id]);
            const linkedTopic = topicMap.get(entry.topic_id);

            return (
              <article
                key={entry.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 transition-all duration-200 ease-out hover:scale-[1.01] hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-slate-950/60 hover:border-indigo-300 dark:hover:border-emerald-500/50 motion-reduce:transform-none"
              >
                <div className="space-y-3">
                  {/* Card Header: Unboxed Metadata + Bookmark/Copy */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {SUBJECTS[entry.subject_id].shortName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.category}</span>
                        {entry.high_yield && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-700 dark:text-amber-400">High-Yield</span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">{entry.name}</h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyFormula(entry)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        title="Copy formula and units"
                        aria-label={`Copy ${entry.name}`}
                      >
                        {copiedId === entry.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(entry.id)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark formula'}
                        aria-label={isBookmarked ? `Remove bookmark for ${entry.name}` : `Bookmark ${entry.name}`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isBookmarked ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Formula Box (or Recall Mask) */}
                  {isRevealed ? (
                    <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-slate-900 dark:text-white">
                      <MathText text={entry.formula_latex} />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevealedIds((p) => ({ ...p, [entry.id]: true }))}
                      className="w-full rounded-lg border border-dashed border-emerald-400 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 px-4 py-4 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    >
                      Recall from memory, then tap to reveal formula
                    </button>
                  )}

                  {/* Variables & SI Units */}
                  {entry.variables.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {entry.variables.map((v, idx) => (
                        <div key={idx} className="flex items-baseline gap-1.5 min-w-0">
                          <span className="font-medium text-slate-900 dark:text-white shrink-0">
                            <MathText text={v.symbol} />
                          </span>
                          <span className="text-slate-400" aria-hidden="true">=</span>
                          <span className="truncate">
                            <MathText text={v.meaning} />
                            {v.unit && (
                              <span className="text-slate-500 dark:text-slate-400">
                                {' '}
                                (<MathText text={v.unit} />)
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Exam Trap / When to Use */}
                  <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">When to use: </span>
                    <MathText text={entry.when_to_use} />
                  </div>

                  {entry.example && (
                    <div className="rounded-lg border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 px-3 py-2 text-xs text-slate-800 dark:text-slate-200">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-400">Quick Check: </span>
                      <MathText text={entry.example} />
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTutor(
                          `Subject: ${SUBJECTS[entry.subject_id].name}\nFormula: ${entry.name}\nEquation: ${entry.formula_latex}\nUsage: ${entry.when_to_use}`,
                          `Explain how to apply "${entry.name}" in JAMB and give me 1 quick practice question to solve.`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 font-semibold text-indigo-800 dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Practice with AI Tutor
                    </button>

                    {FORMULA_SIM_MAP[entry.id] && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSimId(FORMULA_SIM_MAP[entry.id]);
                          setShowSandbox(true);
                          sandboxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Try Live Slider
                      </button>
                    )}
                  </div>

                  {linkedTopic && (
                    <button
                      type="button"
                      onClick={() => onOpenTopic(linkedTopic)}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
                    >
                      Open Topic Lesson
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
