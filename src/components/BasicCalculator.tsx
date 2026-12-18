import React, { useState } from 'react';
import { Delete, X } from 'lucide-react';

interface BasicCalculatorProps {
  onClose: () => void;
}

export const BasicCalculator: React.FC<BasicCalculatorProps> = ({ onClose }) => {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingNext, setWaitingNext] = useState(false);

  const inputDigit = (d: string) => {
    if (waitingNext || display === 'Error') {
      setDisplay(d === '.' ? '0.' : d);
      setWaitingNext(false);
      return;
    }
    if (d === '.' && display.includes('.')) return;
    if (display === '0' && d !== '.') {
      setDisplay(d);
    } else if (display.length < 12) {
      setDisplay(display + d);
    }
  };

  const compute = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const formatNum = (val: number): string => {
    if (!Number.isFinite(val)) return 'Error';
    const rounded = Math.round(val * 1e9) / 1e9;
    return String(rounded).slice(0, 12);
  };

  const handleOp = (nextOp: string) => {
    if (display === 'Error') return;
    const current = Number(display);
    if (!Number.isFinite(current)) return;
    if (stored === null) {
      setStored(current);
    } else if (operator && !waitingNext) {
      const res = compute(stored, current, operator);
      if (!Number.isFinite(res)) {
        setDisplay('Error');
        setStored(null);
        setOperator(null);
        setWaitingNext(true);
        return;
      }
      setStored(res);
      setDisplay(formatNum(res));
    }
    setOperator(nextOp);
    setWaitingNext(true);
  };

  const handleEquals = () => {
    if (stored === null || !operator || display === 'Error') return;
    const res = compute(stored, Number(display), operator);
    setDisplay(formatNum(res));
    setStored(null);
    setOperator(null);
    setWaitingNext(true);
  };

  const handleSqrt = () => {
    if (display === 'Error') return;
    const val = Number(display);
    if (!Number.isFinite(val) || val < 0) {
      setDisplay('Error');
      setStored(null);
      setOperator(null);
      setWaitingNext(true);
      return;
    }
    setDisplay(formatNum(Math.sqrt(val)));
    setWaitingNext(true);
  };

  const handleSign = () => {
    if (display === '0' || display === 'Error') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : `-${display}`);
  };

  const handleBackspace = () => {
    if (waitingNext || display === 'Error') return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  };

  const handleClear = () => {
    setDisplay('0');
    setStored(null);
    setOperator(null);
    setWaitingNext(false);
  };

  return (
    <div
      role="dialog"
      aria-label="JAMB Basic 4-Function Calculator"
      className="fixed bottom-4 right-4 z-50 w-72 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between bg-indigo-950 px-3.5 py-2.5 text-white">
        <span className="text-xs font-semibold">JAMB Basic Calculator</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 hover:bg-white/10"
          aria-label="Close calculator"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-right">
          <div className="h-3.5 text-[10px] font-mono text-slate-400">
            {stored !== null && operator ? `${formatNum(stored)} ${operator}` : ''}
          </div>
          <div className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-white truncate">
            {display}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 font-mono text-sm">
          <button type="button" onClick={handleClear} className="rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 py-2.5 font-semibold hover:opacity-90">C</button>
          <button type="button" onClick={handleBackspace} className="rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 py-2.5 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Backspace"><Delete className="h-4 w-4" /></button>
          <button type="button" onClick={handleSqrt} className="rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 py-2.5 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700">√</button>
          <button type="button" onClick={() => handleOp('÷')} className="rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 py-2.5 font-semibold hover:opacity-90">÷</button>

          {['7', '8', '9'].map((n) => (
            <button key={n} type="button" onClick={() => inputDigit(n)} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">{n}</button>
          ))}
          <button type="button" onClick={() => handleOp('×')} className="rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 py-2.5 font-semibold hover:opacity-90">×</button>

          {['4', '5', '6'].map((n) => (
            <button key={n} type="button" onClick={() => inputDigit(n)} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">{n}</button>
          ))}
          <button type="button" onClick={() => handleOp('-')} className="rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 py-2.5 font-semibold hover:opacity-90">−</button>

          {['1', '2', '3'].map((n) => (
            <button key={n} type="button" onClick={() => inputDigit(n)} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">{n}</button>
          ))}
          <button type="button" onClick={() => handleOp('+')} className="rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 py-2.5 font-semibold hover:opacity-90">+</button>

          <button type="button" onClick={handleSign} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">±</button>
          <button type="button" onClick={() => inputDigit('0')} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">0</button>
          <button type="button" onClick={() => inputDigit('.')} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-2.5 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">.</button>
          <button type="button" onClick={handleEquals} className="rounded-lg bg-emerald-600 text-white py-2.5 font-semibold hover:bg-emerald-700">=</button>
        </div>
      </div>
    </div>
  );
};
