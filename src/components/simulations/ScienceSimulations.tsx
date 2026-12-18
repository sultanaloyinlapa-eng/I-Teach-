import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { SimulationId } from '../../types';

interface SimulationProps {
  simulationId: SimulationId;
}

/* ========================================================================
   1. PROJECTILE MOTION SIMULATOR (PHYSICS)
   ======================================================================== */
const ProjectileMotionSim: React.FC = () => {
  const [speed, setSpeed] = useState(30); // m/s
  const [angle, setAngle] = useState(45); // degrees
  const [showComplement, setShowComplement] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const g = 10;
  const rad = (angle * Math.PI) / 180;
  const timeOfFlight = (2 * speed * Math.sin(rad)) / g;
  const maxHeight = (speed * speed * Math.sin(rad) * Math.sin(rad)) / (2 * g);
  const range = (speed * speed * Math.sin(2 * rad)) / g;

  const compAngle = 90 - angle;
  const compRad = (compAngle * Math.PI) / 180;
  const compTime = (2 * speed * Math.sin(compRad)) / g;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      setElapsed((t) => {
        const next = t + dt * 1.4;
        if (next >= timeOfFlight) {
          setPlaying(false);
          return timeOfFlight;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, timeOfFlight]);

  useEffect(() => {
    setElapsed(0);
    setPlaying(false);
  }, [speed, angle]);

  const maxX = 260; // metres reference viewport
  const maxY = 135; // metres reference viewport
  const toSvgX = (x: number) => 36 + (x / maxX) * 440;
  const toSvgY = (y: number) => 220 - (y / maxY) * 185;

  const buildPath = (angRad: number, totalT: number) => {
    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * totalT;
      const x = speed * Math.cos(angRad) * t;
      const y = speed * Math.sin(angRad) * t - 0.5 * g * t * t;
      pts.push(`${i === 0 ? 'M' : 'L'}${toSvgX(x).toFixed(1)},${toSvgY(Math.max(0, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const curX = speed * Math.cos(rad) * elapsed;
  const curY = Math.max(0, speed * Math.sin(rad) * elapsed - 0.5 * g * elapsed * elapsed);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Interactive Lab: Projectile Motion (g = 10 m/s²)</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">Adjust launch speed &amp; angle to observe maximum height, flight time, and range.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (elapsed >= timeOfFlight) setElapsed(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-950 dark:bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : elapsed > 0 && elapsed < timeOfFlight ? 'Resume' : 'Launch'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setElapsed(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
          <svg viewBox="0 0 500 250" className="w-full h-auto" role="img" aria-label="Projectile trajectory diagram">
            {/* Grid */}
            {[50, 100, 150, 200, 250].map((m) => (
              <g key={`gx-${m}`}>
                <line x1={toSvgX(m)} y1={20} x2={toSvgX(m)} y2={220} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <text x={toSvgX(m)} y={236} textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">{m}m</text>
              </g>
            ))}
            {[30, 60, 90, 120].map((h) => (
              <g key={`gy-${h}`}>
                <line x1={36} y1={toSvgY(h)} x2={480} y2={toSvgY(h)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <text x={28} y={toSvgY(h) + 3} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">{h}m</text>
              </g>
            ))}
            {/* Ground & Axes */}
            <line x1={36} y1={220} x2={485} y2={220} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
            <line x1={36} y1={20} x2={36} y2={220} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />

            {/* Complementary angle trajectory */}
            {showComplement && angle !== 45 && (
              <path
                d={buildPath(compRad, compTime)}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.75"
                strokeDasharray="5 4"
                opacity="0.8"
              />
            )}

            {/* Main trajectory */}
            <path d={buildPath(rad, timeOfFlight)} fill="none" stroke="#059669" strokeWidth="2.5" />

            {/* Max Height marker */}
            <line
              x1={toSvgX(range / 2)}
              y1={220}
              x2={toSvgX(range / 2)}
              y2={toSvgY(maxHeight)}
              stroke="#6366F1"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <circle cx={toSvgX(range / 2)} cy={toSvgY(maxHeight)} r="3.5" fill="#6366F1" />

            {/* Projectile ball */}
            <circle cx={toSvgX(curX)} cy={toSvgY(curY)} r="6.5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
          <div className="flex flex-wrap items-center gap-4 px-2 pb-1 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-sm bg-emerald-600 inline-block" /> Selected ({angle}°)
            </span>
            {showComplement && angle !== 45 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500 inline-block" /> Complementary ({compAngle}°) — Same Range!
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Launch Speed (u)</span>
                <span className="font-mono tabular-nums">{speed} m/s</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={2}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Launch Angle (θ)</span>
                <span className="font-mono tabular-nums">{angle}°</span>
              </div>
              <input
                type="range"
                min={15}
                max={85}
                step={5}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full accent-indigo-700 dark:accent-emerald-500"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showComplement}
                onChange={(e) => setShowComplement(e.target.checked)}
                className="rounded accent-amber-500"
              />
              Show complementary angle (90° − θ) path
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Max Height H</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">{maxHeight.toFixed(1)} m</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Flight Time T</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">{timeOfFlight.toFixed(2)} s</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Range R</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{range.toFixed(1)} m</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   2. OHM'S LAW & INTERNAL RESISTANCE CIRCUIT SIMULATOR (PHYSICS)
   ======================================================================== */
const OhmsLawSim: React.FC = () => {
  const [emf, setEmf] = useState(12);
  const [extR, setExtR] = useState(4);
  const [intR, setIntR] = useState(1);

  const current = emf / (extR + intR);
  const terminalV = current * extR;
  const lostVolts = current * intR;
  const powerExt = current * current * extR;
  const glowOpacity = Math.min(1, powerExt / 36);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Interactive Lab: Ohm’s Law &amp; Internal Resistance (E = V + Ir)</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">Vary EMF, external load R, and internal resistance r to see how terminal voltage &amp; current respond.</p>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
          <svg viewBox="0 0 460 210" className="w-full h-auto" role="img" aria-label="DC Circuit diagram">
            {/* Circuit Loop */}
            <rect x="60" y="38" width="340" height="134" rx="8" fill="none" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="2.5" />

            {/* Cell + Internal Resistance Box on Left */}
            <rect x="26" y="72" width="68" height="66" rx="6" className="fill-white dark:fill-slate-900 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="1.5" strokeDasharray="4 2" />
            <line x1="48" y1="92" x2="72" y2="92" stroke="currentColor" className="text-slate-900 dark:text-white" strokeWidth="3" />
            <line x1="53" y1="103" x2="67" y2="103" stroke="currentColor" className="text-slate-900 dark:text-white" strokeWidth="2" />
            <text x="60" y="125" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono">
              E={emf}V, r={intR}Ω
            </text>

            {/* Ammeter at Top */}
            <circle cx="230" cy="38" r="18" className="fill-white dark:fill-slate-900 stroke-emerald-600" strokeWidth="2" />
            <text x="230" y="42" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[11px] font-bold font-mono">
              A
            </text>
            <text x="230" y="14" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
              I = {current.toFixed(2)} A
            </text>

            {/* Load Bulb / Resistor on Right */}
            <circle cx="400" cy="105" r="24" fill="#F59E0B" opacity={0.15 + glowOpacity * 0.65} />
            <circle cx="400" cy="105" r="16" className="fill-white dark:fill-slate-900 stroke-amber-500" strokeWidth="2" />
            <path d="M393 105 L397 99 L403 111 L407 105" fill="none" stroke="#D97706" strokeWidth="2" />
            <text x="366" y="108" textAnchor="end" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
              R = {extR}Ω
            </text>

            {/* Voltmeter across load */}
            <text x="230" y="192" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
              Terminal V = {terminalV.toFixed(2)} V · Lost Volts (Ir) = {lostVolts.toFixed(2)} V
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Cell EMF (E)</span>
                <span className="font-mono tabular-nums">{emf} V</span>
              </div>
              <input type="range" min={2} max={24} step={1} value={emf} onChange={(e) => setEmf(Number(e.target.value))} className="w-full accent-indigo-700 dark:accent-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>External Load Resistance (R)</span>
                <span className="font-mono tabular-nums">{extR} Ω</span>
              </div>
              <input type="range" min={1} max={20} step={0.5} value={extR} onChange={(e) => setExtR(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Internal Resistance (r)</span>
                <span className="font-mono tabular-nums">{intR} Ω</span>
              </div>
              <input type="range" min={0} max={5} step={0.5} value={intR} onChange={(e) => setIntR(Number(e.target.value))} className="w-full accent-amber-500" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Current I</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{current.toFixed(2)} A</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Terminal V</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">{terminalV.toFixed(2)} V</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Power I²R</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">{powerExt.toFixed(1)} W</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   3. ACID-BASE pH & INDICATOR EXPLORER (CHEMISTRY)
   ======================================================================== */
const AcidBasePhSim: React.FC = () => {
  const [ph, setPh] = useState(3.0);

  const nature = ph < 6.8 ? 'Acidic' : ph > 7.2 ? 'Alkaline (Basic)' : 'Neutral';
  const litmusColor = ph < 4.5 ? '#DC2626' : ph > 8.3 ? '#2563EB' : '#7C3AED';
  const litmusLabel = ph < 4.5 ? 'Red' : ph > 8.3 ? 'Blue' : 'Purple (Transition)';

  const methylOrangeColor = ph < 3.1 ? '#DC2626' : ph > 4.4 ? '#EAB308' : '#F97316';
  const methylOrangeLabel = ph < 3.1 ? 'Red' : ph > 4.4 ? 'Yellow' : 'Orange';

  const phenColor = ph < 8.2 ? '#E2E8F0' : ph > 10.0 ? '#DB2777' : '#F472B6';
  const phenLabel = ph < 8.2 ? 'Colourless' : ph > 10.0 ? 'Deep Pink' : 'Pale Pink';

  const exampleSubstance =
    ph <= 2 ? 'Battery acid / Stomach HCl' :
    ph <= 4.5 ? 'Lime juice / Vinegar' :
    ph < 6.8 ? 'Fresh milk / Rainwater' :
    ph <= 7.2 ? 'Pure distilled water' :
    ph <= 10 ? 'Baking soda / Seawater' :
    ph <= 12 ? 'Household ammonia / Milk of Magnesia' :
    'Caustic soda (NaOH)';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Interactive Lab: pH Scale &amp; Indicator Colours</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">Slide pH from 0 to 14 to observe how Litmus, Methyl Orange, and Phenolphthalein change.</p>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium mb-1.5">
            <span className="text-slate-700 dark:text-slate-200">Solution pH: <strong className="font-mono tabular-nums text-sm">{ph.toFixed(1)}</strong> · {nature}</span>
            <span className="text-slate-500 dark:text-slate-400">Example: {exampleSubstance}</span>
          </div>
          <input
            type="range"
            min={0}
            max={14}
            step={0.5}
            value={ph}
            onChange={(e) => setPh(Number(e.target.value))}
            className="w-full accent-indigo-700 dark:accent-emerald-500"
          />
          <div className="mt-1 h-2 w-full rounded-full bg-gradient-to-r from-red-600 via-amber-400 via-emerald-500 to-indigo-700" />
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
            <span>0 (Strong Acid)</span>
            <span>7 (Neutral)</span>
            <span>14 (Strong Base)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: 'Litmus Solution', color: litmusColor, label: litmusLabel, range: 'Red < 4.5 · Blue > 8.3' },
            { name: 'Methyl Orange', color: methylOrangeColor, label: methylOrangeLabel, range: 'Red < 3.1 · Yellow > 4.4' },
            { name: 'Phenolphthalein', color: phenColor, label: phenLabel, range: 'Colourless < 8.2 · Pink > 10' },
          ].map((ind) => (
            <div key={ind.name} className="flex items-center gap-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <div className="h-12 w-7 rounded-b-full rounded-t-sm border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-end shrink-0 bg-white dark:bg-slate-900">
                <div className="w-full h-3/4 transition-colors duration-200" style={{ backgroundColor: ind.color }} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{ind.name}</div>
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">{ind.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{ind.range}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
            <span className="text-slate-500 dark:text-slate-400">[H⁺] Concentration: </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">10⁻{ph.toFixed(1)} mol/dm³</span>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
            <span className="text-slate-500 dark:text-slate-400">pOH (14 − pH): </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{(14 - ph).toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   4. WAVE & SOUND VISUALIZER (PHYSICS)
   ======================================================================== */
const WaveMotionSim: React.FC = () => {
  const [freq, setFreq] = useState(170); // Hz
  const [amp, setAmp] = useState(32); // visual px / cm proxy
  const [phase, setPhase] = useState(0);

  const speed = 340; // m/s in air
  const wavelength = speed / freq;
  const periodMs = (1 / freq) * 1000;

  useEffect(() => {
    let raf = 0;
    const step = () => {
      setPhase((p) => (p + 0.08) % (Math.PI * 2));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const cyclesAcross = Math.max(1.2, Math.min(6, freq / 85));
  const points: string[] = [];
  for (let x = 0; x <= 440; x += 4) {
    const theta = (x / 440) * cyclesAcross * Math.PI * 2 - phase;
    const y = 90 - Math.sin(theta) * amp;
    points.push(`${x === 0 ? 'M' : 'L'}${x + 20},${y.toFixed(1)}`);
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Interactive Lab: Wave Equation (v = fλ, v = 340 m/s)</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">Notice how increasing frequency f shrinks wavelength λ while speed remains constant.</p>
      </div>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2">
          <svg viewBox="0 0 480 180" className="w-full h-auto" role="img" aria-label="Animated transverse wave">
            <line x1="20" y1="90" x2="460" y2="90" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="4 3" />
            <path d={points.join(' ')} fill="none" stroke="#059669" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-3">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>Frequency (f)</span>
              <span className="font-mono tabular-nums">{freq} Hz</span>
            </div>
            <input type="range" min={85} max={510} step={17} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full accent-emerald-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>Amplitude (A)</span>
              <span className="font-mono tabular-nums">{(amp / 8).toFixed(1)} cm</span>
            </div>
            <input type="range" min={12} max={56} step={4} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full accent-indigo-700 dark:accent-emerald-500" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Wavelength λ</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{wavelength.toFixed(2)} m</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Period T = 1/f</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">{periodMs.toFixed(2)} ms</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   5. QUADRATIC PARABOLA & DISCRIMINANT EXPLORER (MATHEMATICS)
   ======================================================================== */
const QuadraticParabolaSim: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-4);
  const [c, setC] = useState(3);

  const disc = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;

  const toX = (x: number) => 220 + x * 24;
  const toY = (y: number) => 115 - y * 11;

  const pts: string[] = [];
  for (let x = -8; x <= 8; x += 0.25) {
    const y = a * x * x + b * x + c;
    const sy = Math.max(-15, Math.min(245, toY(y)));
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${sy.toFixed(1)}`);
  }

  let rootStatus = 'No real roots (Δ < 0)';
  let rootsText = 'None in ℝ';
  if (disc > 0) {
    const r1 = (-b - Math.sqrt(disc)) / (2 * a);
    const r2 = (-b + Math.sqrt(disc)) / (2 * a);
    rootStatus = '2 distinct real roots (Δ > 0)';
    rootsText = `x = ${r1.toFixed(2)}, ${r2.toFixed(2)}`;
  } else if (disc === 0) {
    rootStatus = '2 equal real roots (Δ = 0)';
    rootsText = `x = ${vx.toFixed(2)}`;
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
          Interactive Lab: Parabola &amp; Discriminant (<span className="font-mono">y = {a}x² {b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}x {c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`}</span>)
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">Drag a, b, and c to see how Δ = b² − 4ac controls where the curve touches the x-axis.</p>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
          <svg viewBox="0 0 440 230" className="w-full h-auto" role="img" aria-label="Quadratic parabola graph">
            <line x1="20" y1="115" x2="420" y2="115" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.2" />
            <line x1="220" y1="10" x2="220" y2="220" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.2" />
            <line x1={toX(vx)} y1="10" x2={toX(vx)} y2="220" stroke="#6366F1" strokeWidth="1.2" strokeDasharray="4 4" />
            <path d={pts.join(' ')} fill="none" stroke="#059669" strokeWidth="2.5" />
            {vy >= -9 && vy <= 9 && <circle cx={toX(vx)} cy={toY(vy)} r="4.5" fill="#6366F1" />}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"><span>Coefficient a (≠ 0)</span><span className="font-mono tabular-nums">{a}</span></div>
            <input type="range" min={-3} max={3} step={1} value={a} onChange={(e) => setA(Number(e.target.value) || 1)} className="w-full accent-indigo-700 dark:accent-emerald-500" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"><span>Coefficient b</span><span className="font-mono tabular-nums">{b}</span></div>
            <input type="range" min={-8} max={8} step={1} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"><span>Constant c</span><span className="font-mono tabular-nums">{c}</span></div>
            <input type="range" min={-6} max={8} step={1} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-amber-500" />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Discriminant Δ:</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{disc} · {rootStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Real Roots:</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">{rootsText}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Vertex ({a > 0 ? 'Min' : 'Max'}):</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">({vx.toFixed(2)}, {vy.toFixed(2)})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   6. OSMOSIS & CELL TONICITY LAB (BIOLOGY)
   ======================================================================== */
const OsmosisCellSim: React.FC = () => {
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [soluteConc, setSoluteConc] = useState(0); // -100 (hypotonic) to +100 (hypertonic)

  const stateLabel =
    soluteConc < -20
      ? cellType === 'plant'
        ? 'Turgid (Water enters -> Cell wall prevents bursting)'
        : 'Haemolysis (Water rushes in -> Red blood cell bursts!)'
      : soluteConc > 20
        ? cellType === 'plant'
          ? 'Plasmolysis (Water leaves -> Cytoplasm shrinks from wall)'
          : 'Crenation (Water leaves -> Cell shrinks & wrinkles)'
        : 'Isotonic Equilibrium (Zero net water movement)';

  const innerScale = Math.max(0.65, Math.min(1.22, 1 - soluteConc / 340));

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Interactive Lab: Osmosis in Plant vs Animal Cells</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">Change outside solute concentration to see water flow and cell changes.</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setCellType('plant')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${cellType === 'plant' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
          >
            Plant Cell
          </button>
          <button
            type="button"
            onClick={() => setCellType('animal')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${cellType === 'animal' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}
          >
            Red Blood Cell
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-6 rounded-lg border border-slate-100 dark:border-slate-800 bg-sky-50/70 dark:bg-slate-950 p-3 flex justify-center">
          <svg viewBox="0 0 280 180" className="w-full max-w-[280px] h-auto" role="img" aria-label="Cell osmosis diagram">
            {cellType === 'plant' ? (
              <>
                {/* Rigid Cellulose Cell Wall */}
                <rect x="65" y="30" width="150" height="120" rx="14" fill="none" stroke="#15803D" strokeWidth="6" />
                {/* Plasma Membrane + Vacuole */}
                <g transform={`translate(140,90) scale(${Math.min(0.96, innerScale)}) translate(-140,-90)`}>
                  <rect x="72" y="37" width="136" height="106" rx="10" fill="#BBF7D0" stroke="#16A34A" strokeWidth="2" />
                  <ellipse cx="140" cy="90" rx="44" ry="30" fill="#38BDF8" opacity="0.65" />
                  <circle cx="92" cy="60" r="10" fill="#166534" opacity="0.7" />
                </g>
              </>
            ) : (
              <>
                <g transform={`translate(140,90) scale(${innerScale}) translate(-140,-90)`}>
                  <circle
                    cx="140"
                    cy="90"
                    r="52"
                    fill="#EF4444"
                    opacity={soluteConc < -45 ? 0.45 : 0.88}
                    stroke="#991B1B"
                    strokeWidth={soluteConc < -45 ? 2 : 3}
                    strokeDasharray={soluteConc < -45 ? '8 5' : 'none'}
                  />
                  <ellipse cx="140" cy="90" rx="22" ry="15" fill="#FCA5A5" opacity="0.5" />
                </g>
              </>
            )}
            {/* Direction label */}
            <text x="140" y="170" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-medium">
              {soluteConc < -20 ? 'H₂O moves INTO cell →' : soluteConc > 20 ? '← H₂O moves OUT of cell' : '⇄ Equal water movement'}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              <span>Outside Solution Tonicity</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {soluteConc < -20 ? 'Hypotonic (Pure water)' : soluteConc > 20 ? 'Hypertonic (Salty)' : 'Isotonic'}
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={10}
              value={soluteConc}
              onChange={(e) => setSoluteConc(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Distilled Water</span>
              <span>Isotonic</span>
              <span>Concentrated Salt</span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Observed Outcome</div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{stateLabel}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   7. IDEAL GAS LAW & BOYLE-CHARLES PISTON LAB (PHYSICS / CHEMISTRY)
   ======================================================================== */
const IdealGasLawSim: React.FC = () => {
  const [moles, setMoles] = useState(1.0);
  const [volume, setVolume] = useState(24); // dm^3
  const [tempK, setTempK] = useState(300); // Kelvin
  const [animateGas, setAnimateGas] = useState(true);
  const [tick, setTick] = useState(0);

  const R = 0.0821; // atm·dm^3/(mol·K)
  const pressureAtm = (moles * R * tempK) / volume;
  const pressureKpa = pressureAtm * 101.325;
  const tempC = tempK - 273;

  useEffect(() => {
    if (!animateGas) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let raf = 0;
    const step = () => {
      setTick((t) => (t + 1) % 10000);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [animateGas]);

  // Piston top moves down as volume shrinks (chamber floor at y = 186, max ceiling at y = 38)
  const fracV = (volume - 10) / 40; // 0..1
  const chamberHeight = 46 + fracV * 102; // 46..148 px
  const pistonY = 186 - chamberHeight;

  const speedScale = Math.sqrt(tempK / 300) * 0.045;
  const particleCount = Math.min(18, Math.max(5, Math.round(moles * 7)));
  const particleColor = tempK < 275 ? '#0284C7' : tempK > 420 ? '#DC2626' : '#059669';
  const thermalRegime = tempK < 275 ? 'Cool · Slower Kinetic Energy' : tempK > 420 ? 'Hot · High Kinetic Energy' : 'Ambient Thermal Motion';

  // P-V isotherm curve coordinates (right plot: x = 250..456 for V=10..50, y = 180..36 for P=0..8 atm)
  const pvX = (v: number) => 252 + ((v - 10) / 40) * 200;
  const pvY = (p: number) => 182 - Math.min(1, p / 8) * 142;

  const curvePts: string[] = [];
  for (let v = 10; v <= 50; v += 2) {
    const p = (moles * R * tempK) / v;
    curvePts.push(`${v === 10 ? 'M' : 'L'}${pvX(v).toFixed(1)},${pvY(p).toFixed(1)}`);
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Interactive Lab: Ideal Gas Piston &amp; P–V Isotherm (<span className="font-mono">PV = nRT</span>)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compress volume V, heat temperature T, or change moles n to watch pressure P and molecular motion respond.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAnimateGas((a) => !a)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {animateGas ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {animateGas ? 'Freeze Particles' : 'Animate Particles'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMoles(1.0);
              setVolume(24);
              setTempK(300);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            STP Reset
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
          <svg viewBox="0 0 480 215" className="w-full h-auto" role="img" aria-label="Gas cylinder piston and pressure-volume graph">
            {/* Cylinder Chamber */}
            <rect x="38" y="30" width="150" height="158" fill="none" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="2" />
            <rect x="40" y={pistonY} width="146" height={186 - pistonY} fill={particleColor} opacity="0.08" />

            {/* Moving Piston Head & Rod */}
            <line x1="113" y1="8" x2="113" y2={pistonY - 6} stroke="currentColor" className="text-slate-500 dark:text-slate-400" strokeWidth="5" />
            <rect x="40" y={pistonY - 8} width="146" height="10" rx="2" fill="currentColor" className="text-indigo-900 dark:text-slate-300" />

            {/* Gas Molecules inside [46..180] x [pistonY+6..180] */}
            {Array.from({ length: particleCount }, (_, i) => {
              const phaseX = tick * speedScale * (1 + (i % 3) * 0.35) + i * 1.7;
              const phaseY = tick * speedScale * (1.15 + ((i + 1) % 3) * 0.28) + i * 2.3;
              const px = 48 + (0.5 + 0.45 * Math.sin(phaseX)) * 130;
              const py = pistonY + 8 + (0.5 + 0.45 * Math.cos(phaseY)) * Math.max(18, 176 - pistonY - 10);
              return <circle key={i} cx={px} cy={py} r="3.3" fill={particleColor} />;
            })}

            <text x="113" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
              V = {volume} dm³ · {thermalRegime}
            </text>

            {/* Right Panel: P-V Isotherm Graph */}
            <line x1="252" y1="182" x2="458" y2="182" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
            <line x1="252" y1="32" x2="252" y2="182" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.5" />
            {[2, 4, 6].map((pTick) => (
              <g key={pTick}>
                <line x1="252" y1={pvY(pTick)} x2="456" y2={pvY(pTick)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <text x="247" y={pvY(pTick) + 3} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">{pTick}</text>
              </g>
            ))}
            <text x="240" y="24" textAnchor="start" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">P (atm)</text>
            <text x="355" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">Volume V (10 – 50 dm³)</text>

            <path d={curvePts.join(' ')} fill="none" stroke="#059669" strokeWidth="2.2" />
            <line x1={pvX(volume)} y1="182" x2={pvX(volume)} y2={pvY(pressureAtm)} stroke="#6366F1" strokeDasharray="3 3" strokeWidth="1.2" />
            <circle cx={pvX(volume)} cy={pvY(pressureAtm)} r="5" fill={particleColor} stroke="#FFFFFF" strokeWidth="1.8" />
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Volume (V)</span>
                <span className="font-mono tabular-nums">{volume} dm³</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={2}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Absolute Temperature (T)</span>
                <span className="font-mono tabular-nums">{tempK} K ({tempC >= 0 ? `+${tempC}` : tempC}°C)</span>
              </div>
              <input
                type="range"
                min={200}
                max={600}
                step={20}
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Gas Moles (n)</span>
                <span className="font-mono tabular-nums">{moles.toFixed(1)} mol</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.5}
                value={moles}
                onChange={(e) => setMoles(Number(e.target.value))}
                className="w-full accent-indigo-700 dark:accent-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Pressure P</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {pressureAtm.toFixed(2)} atm
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">SI Pressure</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                {pressureKpa.toFixed(0)} kPa
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">PV / T Ratio</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                {(moles * R).toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   8. THIN CONVEX LENS & RAY DIAGRAM SIMULATOR (PHYSICS OPTICS)
   ======================================================================== */
const OpticsLensSim: React.FC = () => {
  const [objectDist, setObjectDist] = useState(28); // u in cm
  const [focalLength, setFocalLength] = useState(12); // f in cm

  const atFocus = Math.abs(objectDist - focalLength) < 0.5;
  const imageDist = atFocus ? Infinity : (objectDist * focalLength) / (objectDist - focalLength);
  const mag = atFocus ? Infinity : Math.abs(imageDist / objectDist);
  const powerDiopters = 100 / focalLength;
  const isReal = !atFocus && imageDist > 0;

  let natureSummary = 'Image formed at Infinity (Parallel refracted rays)';
  if (!atFocus) {
    const sizeLabel = mag > 1.06 ? 'Magnified' : mag < 0.94 ? 'Diminished' : 'Same Size';
    natureSummary = isReal
      ? `Real · Inverted · ${sizeLabel}`
      : `Virtual · Upright · ${sizeLabel}`;
  }

  const cx = 250;
  const axisY = 110;
  const scale = 4.2; // px per cm
  const objH = 34;

  const objX = Math.max(24, cx - objectDist * scale);
  const objTopY = axisY - objH;
  const leftFX = cx - focalLength * scale;
  const left2FX = cx - 2 * focalLength * scale;
  const rightFX = cx + focalLength * scale;
  const right2FX = cx + 2 * focalLength * scale;

  const rawImgX = atFocus ? 999 : cx + imageDist * scale;
  const rawImgH = atFocus ? 0 : objH * (imageDist / objectDist); // positive when real (goes downward)
  const imgInView = !atFocus && rawImgX >= 18 && rawImgX <= 482 && Math.abs(rawImgH) <= 86;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Interactive Lab: Converging Lens Ray Diagram (<span className="font-mono">1/f = 1/u + 1/v</span>)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Slide object distance u across 2F, F, and inside F to observe real vs virtual image formation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setObjectDist(28);
            setFocalLength(12);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
          <svg viewBox="0 0 500 220" className="w-full h-auto" role="img" aria-label="Converging convex lens ray diagram">
            {/* Principal Axis */}
            <line x1="14" y1={axisY} x2="486" y2={axisY} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.2" />

            {/* Convex Lens */}
            <path d={`M ${cx} 28 Q ${cx + 16} ${axisY} ${cx} 192 Q ${cx - 16} ${axisY} ${cx} 28 Z`} fill="#0EA5E9" opacity="0.16" stroke="#0284C7" strokeWidth="2" />
            <line x1={cx} y1="26" x2={cx} y2="194" stroke="#0284C7" strokeWidth="1" strokeDasharray="3 3" />

            {/* F and 2F markers */}
            {[
              { x: left2FX, label: '2F' },
              { x: leftFX, label: 'F' },
              { x: rightFX, label: 'F′' },
              { x: right2FX, label: '2F′' },
            ]
              .filter((m) => m.x > 16 && m.x < 484)
              .map((m) => (
                <g key={m.label}>
                  <circle cx={m.x} cy={axisY} r="2.8" fill="#6366F1" />
                  <text x={m.x} y={axisY + 13} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono">
                    {m.label}
                  </text>
                </g>
              ))}

            {/* Principal Ray 1: Parallel to axis, then through F' */}
            <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke="#F59E0B" strokeWidth="1.8" />
            {!atFocus && isReal && (
              <line
                x1={cx}
                y1={objTopY}
                x2={imgInView ? rawImgX : 482}
                y2={imgInView ? axisY + rawImgH : objTopY + ((482 - cx) / (focalLength * scale)) * objH}
                stroke="#F59E0B"
                strokeWidth="1.8"
              />
            )}
            {!atFocus && !isReal && (
              <>
                <line
                  x1={cx}
                  y1={objTopY}
                  x2={480}
                  y2={objTopY + ((480 - cx) / (focalLength * scale)) * objH}
                  stroke="#F59E0B"
                  strokeWidth="1.6"
                />
                {imgInView && (
                  <line x1={cx} y1={objTopY} x2={rawImgX} y2={axisY + rawImgH} stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="4 3" />
                )}
              </>
            )}

            {/* Principal Ray 2: Straight through optical center O */}
            {!atFocus && isReal && (
              <line
                x1={objX}
                y1={objTopY}
                x2={imgInView ? rawImgX : 482}
                y2={imgInView ? axisY + rawImgH : axisY + ((482 - cx) / (objectDist * scale)) * objH}
                stroke="#6366F1"
                strokeWidth="1.8"
              />
            )}
            {!atFocus && !isReal && (
              <>
                <line
                  x1={objX}
                  y1={objTopY}
                  x2={475}
                  y2={axisY + ((475 - cx) / (objectDist * scale)) * objH}
                  stroke="#6366F1"
                  strokeWidth="1.6"
                />
                {imgInView && (
                  <line x1={objX} y1={objTopY} x2={rawImgX} y2={axisY + rawImgH} stroke="#6366F1" strokeWidth="1.4" strokeDasharray="4 3" />
                )}
              </>
            )}

            {/* Object Arrow */}
            <line x1={objX} y1={axisY} x2={objX} y2={objTopY} stroke="#4F46E5" strokeWidth="3" />
            <polygon points={`${objX},${objTopY - 5} ${objX - 4},${objTopY + 3} ${objX + 4},${objTopY + 3}`} fill="#4F46E5" />
            <text x={objX} y={objTopY - 9} textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[9px] font-semibold">
              Object
            </text>

            {/* Image Arrow */}
            {imgInView && (
              <g>
                <line
                  x1={rawImgX}
                  y1={axisY}
                  x2={rawImgX}
                  y2={axisY + rawImgH}
                  stroke="#059669"
                  strokeWidth="3"
                  strokeDasharray={isReal ? undefined : '4 3'}
                />
                <polygon
                  points={
                    isReal
                      ? `${rawImgX},${axisY + rawImgH + 5} ${rawImgX - 4},${axisY + rawImgH - 3} ${rawImgX + 4},${axisY + rawImgH - 3}`
                      : `${rawImgX},${axisY + rawImgH - 5} ${rawImgX - 4},${axisY + rawImgH + 3} ${rawImgX + 4},${axisY + rawImgH + 3}`
                  }
                  fill="#059669"
                />
                <text
                  x={rawImgX}
                  y={isReal ? axisY + rawImgH + 16 : axisY + rawImgH - 9}
                  textAnchor="middle"
                  className="fill-emerald-700 dark:fill-emerald-400 text-[9px] font-semibold"
                >
                  {isReal ? 'Real Image' : 'Virtual Image'}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Object Distance (u)</span>
                <span className="font-mono tabular-nums">{objectDist} cm</span>
              </div>
              <input
                type="range"
                min={6}
                max={50}
                step={2}
                value={objectDist}
                onChange={(e) => setObjectDist(Number(e.target.value))}
                className="w-full accent-indigo-700 dark:accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <span>Focal Length (f)</span>
                <span className="font-mono tabular-nums">{focalLength} cm</span>
              </div>
              <input
                type="range"
                min={8}
                max={20}
                step={2}
                value={focalLength}
                onChange={(e) => setFocalLength(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-2.5 text-xs">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Image Characteristics</div>
              <div className="mt-0.5 font-semibold text-slate-900 dark:text-white">{natureSummary}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Image Dist v</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {atFocus ? '∞' : `${imageDist.toFixed(1)} cm`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Magnification</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                {atFocus ? '∞' : `${mag.toFixed(2)}×`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Lens Power</div>
              <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                +{powerDiopters.toFixed(1)} D
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================
   9. COORDINATE GEOMETRY LINE, MIDPOINT & PERPENDICULAR LAB (MATHEMATICS)
   ======================================================================== */
const LinearCoordinateSim: React.FC = () => {
  const [x1, setX1] = useState(-2);
  const [y1, setY1] = useState(-1);
  const [x2, setX2] = useState(4);
  const [y2, setY2] = useState(3);

  const dx = x2 - x1;
  const dy = y2 - y1;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const isVertical = dx === 0;
  const isHorizontal = dy === 0;
  const slope = isVertical ? null : dy / dx;
  const perpSlope = isVertical ? 0 : isHorizontal ? null : -dx / dy;

  const toX = (x: number) => 190 + x * 24;
  const toY = (y: number) => 125 - y * 17;

  // Extended line AB and perpendicular bisector through M
  const buildExtendedLine = (px: number, py: number, vx: number, vy: number, len = 10) => {
    const mag = Math.hypot(vx, vy) || 1;
    const ux = vx / mag;
    const uy = vy / mag;
    return {
      xA: toX(px - ux * len),
      yA: toY(py - uy * len),
      xB: toX(px + ux * len),
      yB: toY(py + uy * len),
    };
  };

  const mainLine = buildExtendedLine(midX, midY, dx || 0, dy || 1, 10);
  const perpLine = buildExtendedLine(midX, midY, -(dy || 0), dx || 1, 8);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Interactive Lab: Gradient, Distance, Midpoint &amp; Perpendicular Bisector
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Move points A(x₁, y₁) and B(x₂, y₂) to verify m₁ · m₂ = −1 and Euclidean distance live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setX1(-2);
            setY1(-1);
            setX2(4);
            setY2(3);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
          <svg viewBox="0 0 380 250" className="w-full h-auto" role="img" aria-label="Cartesian coordinate plane with line AB and perpendicular bisector">
            {/* Grid */}
            {[-4, -2, 2, 4].map((n) => (
              <g key={`grid-${n}`}>
                <line x1={toX(n)} y1="15" x2={toX(n)} y2="235" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                <line x1="28" y1={toY(n)} x2="352" y2={toY(n)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
              </g>
            ))}
            {/* Axes */}
            <line x1="24" y1="125" x2="356" y2="125" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.3" />
            <line x1="190" y1="14" x2="190" y2="236" stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.3" />

            {/* Right Triangle Rise & Run */}
            {dx !== 0 && dy !== 0 && (
              <polyline
                points={`${toX(x1)},${toY(y1)} ${toX(x2)},${toY(y1)} ${toX(x2)},${toY(y2)}`}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
            )}

            {/* Perpendicular Bisector */}
            {(dx !== 0 || dy !== 0) && (
              <line
                x1={perpLine.xA}
                y1={perpLine.yA}
                x2={perpLine.xB}
                y2={perpLine.yB}
                stroke="#6366F1"
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
            )}

            {/* Extended Line + Highlighted Segment AB */}
            {(dx !== 0 || dy !== 0) && (
              <line x1={mainLine.xA} y1={mainLine.yA} x2={mainLine.xB} y2={mainLine.yB} stroke="#059669" strokeOpacity="0.35" strokeWidth="1.8" />
            )}
            <line x1={toX(x1)} y1={toY(y1)} x2={toX(x2)} y2={toY(y2)} stroke="#059669" strokeWidth="3" />

            {/* Points A, B, Midpoint M */}
            <circle cx={toX(midX)} cy={toY(midY)} r="4" fill="#6366F1" />
            <circle cx={toX(x1)} cy={toY(y1)} r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx={toX(x2)} cy={toY(y2)} r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />

            <text x={toX(x1) + 7} y={toY(y1) - 7} className="fill-slate-900 dark:fill-white text-[10px] font-mono font-semibold">
              A({x1},{y1})
            </text>
            <text x={toX(x2) + 7} y={toY(y2) - 7} className="fill-slate-900 dark:fill-white text-[10px] font-mono font-semibold">
              B({x2},{y2})
            </text>
            <text x={toX(midX) + 7} y={toY(midY) + 12} className="fill-indigo-700 dark:fill-indigo-300 text-[9px] font-mono font-semibold">
              M({midX.toFixed(1)},{midY.toFixed(1)})
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-0.5">
                <span>x₁</span><span className="font-mono tabular-nums">{x1}</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-0.5">
                <span>y₁</span><span className="font-mono tabular-nums">{y1}</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={y1} onChange={(e) => setY1(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-0.5">
                <span>x₂</span><span className="font-mono tabular-nums">{x2}</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="w-full accent-indigo-700 dark:accent-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200 mb-0.5">
                <span>y₂</span><span className="font-mono tabular-nums">{y2}</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={y2} onChange={(e) => setY2(Number(e.target.value))} className="w-full accent-indigo-700 dark:accent-emerald-500" />
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Gradient m:</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                {slope === null ? 'Undefined (vertical)' : slope.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Perpendicular Slope (−1/m):</span>
              <span className="font-mono tabular-nums font-semibold text-indigo-700 dark:text-indigo-300">
                {perpSlope === null ? 'Undefined (vertical)' : perpSlope.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Distance |AB|:</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{distance.toFixed(2)} units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Midpoint M:</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                ({midX.toFixed(1)}, {midY.toFixed(1)})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface SimulationCatalogItem {
  id: SimulationId;
  subjectId: 'physics' | 'chemistry' | 'mathematics' | 'biology';
  label: string;
  formulaLabel: string;
}

export const SIMULATION_CATALOG: SimulationCatalogItem[] = [
  { id: 'projectile_motion', subjectId: 'physics', label: 'Projectile Motion', formulaLabel: 'R = u²sin(2θ)/g' },
  { id: 'ohms_law', subjectId: 'physics', label: 'Ohm’s Law & EMF', formulaLabel: 'E = I(R + r)' },
  { id: 'wave_motion', subjectId: 'physics', label: 'Wave Equation', formulaLabel: 'v = fλ' },
  { id: 'optics_lens', subjectId: 'physics', label: 'Lens & Ray Diagram', formulaLabel: '1/f = 1/u + 1/v' },
  { id: 'ideal_gas_law', subjectId: 'chemistry', label: 'Ideal Gas Piston', formulaLabel: 'PV = nRT' },
  { id: 'acid_base_ph', subjectId: 'chemistry', label: 'pH & Indicators', formulaLabel: 'pH = -log[H⁺]' },
  { id: 'quadratic_parabola', subjectId: 'mathematics', label: 'Quadratic & Roots', formulaLabel: 'Δ = b² - 4ac' },
  { id: 'linear_coordinate', subjectId: 'mathematics', label: 'Coordinate Line & ⊥', formulaLabel: 'm = Δy / Δx' },
  { id: 'osmosis_cell', subjectId: 'biology', label: 'Osmosis & Tonicity', formulaLabel: 'Water Potential' },
];

export const ScienceSimulationEmbed: React.FC<SimulationProps> = ({ simulationId }) => {
  switch (simulationId) {
    case 'projectile_motion':
      return <ProjectileMotionSim />;
    case 'ohms_law':
      return <OhmsLawSim />;
    case 'acid_base_ph':
      return <AcidBasePhSim />;
    case 'wave_motion':
      return <WaveMotionSim />;
    case 'quadratic_parabola':
      return <QuadraticParabolaSim />;
    case 'osmosis_cell':
      return <OsmosisCellSim />;
    case 'ideal_gas_law':
      return <IdealGasLawSim />;
    case 'optics_lens':
      return <OpticsLensSim />;
    case 'linear_coordinate':
      return <LinearCoordinateSim />;
    default:
      return null;
  }
};

