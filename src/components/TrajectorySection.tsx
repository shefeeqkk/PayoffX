import { BookmarkPlus, Pencil, Plus, Trash2, TrendingDown } from 'lucide-react';
import { useMemo, useState, type PointerEvent } from 'react';
import { formatINR } from '../lib/format';
import { mergeSnapshotsWithLive } from '../lib/metrics';
import type { ThemeMode } from '../lib/theme';
import type { CreditCard, MonthlySnapshot, TermLoan } from '../lib/types';
import { SpotlightCard } from './ui/SpotlightCard';

interface TrajectorySectionProps {
  snapshots: MonthlySnapshot[];
  loans: TermLoan[];
  cards: CreditCard[];
  theme: ThemeMode;
  showGrid?: boolean;
  onAdd: () => void;
  onEdit: (snapshot: MonthlySnapshot) => void;
  onDelete: (snapshot: MonthlySnapshot) => void;
}

interface Point {
  x: number;
  y: number;
}

const CHART_WIDTH = 900;
const CHART_HEIGHT = 285;
const PAD = { top: 24, right: 28, bottom: 38, left: 82 };

function buildMonotoneCubicPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  const n = points.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x || 1;
    slopes.push((points[i + 1].y - points[i].y) / dx);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = (p1.x - p0.x) / 3;
    const c1x = p0.x + dx;
    const c1y = p0.y + tangents[i] * dx;
    const c2x = p1.x - dx;
    const c2y = p1.y - tangents[i + 1] * dx;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function TrajectorySection({
  snapshots,
  loans,
  cards,
  theme,
  showGrid = true,
  onAdd,
  onEdit,
  onDelete,
}: TrajectorySectionProps) {
  const isDark = theme === 'dark';
  const ordered = useMemo(
    () => mergeSnapshotsWithLive(snapshots, loans, cards),
    [snapshots, loans, cards]
  );
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [showCombined, setShowCombined] = useState(true);
  const [showLoan, setShowLoan] = useState(true);
  const [showCard, setShowCard] = useState(true);

  const innerW = CHART_WIDTH - PAD.left - PAD.right;
  const innerH = CHART_HEIGHT - PAD.top - PAD.bottom;

  const {
    combinedPts,
    loanPts,
    cardPts,
    combinedLine,
    combinedArea,
    loanLine,
    cardLine,
    yTicks,
  } = useMemo(() => {
    if (ordered.length === 0) {
      return {
        combinedPts: [] as Point[],
        loanPts: [] as Point[],
        cardPts: [] as Point[],
        combinedLine: '',
        combinedArea: '',
        loanLine: '',
        cardLine: '',
        yTicks: [0],
      };
    }

    const activeMaxCandidates: number[] = [1];
    for (const s of ordered) {
      if (showCombined) activeMaxCandidates.push(Math.max(0, s.totalDue));
      if (showLoan) activeMaxCandidates.push(Math.max(0, s.loanDue ?? 0));
      if (showCard) activeMaxCandidates.push(Math.max(0, s.cardDue ?? 0));
    }
    const maxVal = Math.max(...activeMaxCandidates);
    const paddedMax = maxVal * 1.12;
    const span = paddedMax || 1;

    const toPts = (getter: (s: (typeof ordered)[number]) => number): Point[] =>
      ordered.map((s, idx) => {
        const x =
          ordered.length === 1
            ? PAD.left + innerW / 2
            : PAD.left + (idx / (ordered.length - 1)) * innerW;
        const val = Math.max(0, getter(s));
        const y = PAD.top + innerH - (val / span) * innerH;
        return { x, y };
      });

    const cPts = toPts((s) => s.totalDue);
    const lPts = toPts((s) => s.loanDue ?? 0);
    const cdPts = toPts((s) => s.cardDue ?? 0);

    const cLine = buildMonotoneCubicPath(cPts);
    const baselineY = PAD.top + innerH;
    const cArea =
      cPts.length > 1
        ? `${cLine} L ${cPts[cPts.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${cPts[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
        : '';

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(paddedMax * t));

    return {
      combinedPts: cPts,
      loanPts: lPts,
      cardPts: cdPts,
      combinedLine: cLine,
      combinedArea: cArea,
      loanLine: buildMonotoneCubicPath(lPts),
      cardLine: buildMonotoneCubicPath(cdPts),
      yTicks: ticks,
    };
  }, [ordered, innerW, innerH, showCombined, showLoan, showCard]);

  const activeIndex = hoverIndex !== null ? hoverIndex : ordered.length > 0 ? ordered.length - 1 : null;
  const activeSnap = activeIndex !== null ? ordered[activeIndex] : null;
  const activeCombinedPt = activeIndex !== null ? combinedPts[activeIndex] : null;

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (combinedPts.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * CHART_WIDTH;
    let nearestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < combinedPts.length; i++) {
      const dist = Math.abs(combinedPts[i].x - viewX);
      if (dist < minDist) {
        minDist = dist;
        nearestIdx = i;
      }
    }
    setHoverIndex(nearestIdx);
  };

  const gridStroke = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const tickFill = isDark ? '#71717A' : '#64748B';
  const activeTickFill = isDark ? '#F4F4F5' : '#0F172A';
  const crosshairStroke = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(79,70,229,0.28)';
  const pointBg = isDark ? '#09090B' : '#FFFFFF';
  const baselineStroke = isDark ? 'rgba(99,102,241,0.35)' : 'rgba(79,70,229,0.35)';
  const loanColor = isDark ? '#38BDF8' : '#0284C7';
  const cardColor = isDark ? '#FBBF24' : '#D97706';

  return (
    <section aria-labelledby="trajectory-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-500/10">
            <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <h2
              id="trajectory-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Monthly Liability Trajectory
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              Combined total trend with separate loan and credit card lines
            </p>
          </div>
        </div>
        {ordered.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:shadow-none dark:hover:bg-white/[0.09]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log Month</span>
          </button>
        )}
      </div>

      <SpotlightCard tone="emerald" className="p-4 sm:p-6">
        {ordered.length === 0 ? (
          <div className="relative overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50/60 dark:border-white/[0.1] dark:bg-transparent">
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="h-56 w-full sm:h-64"
              aria-hidden="true"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = PAD.top + innerH - t * innerH;
                return (
                  <g key={t}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={CHART_WIDTH - PAD.right}
                      y2={y}
                      stroke={gridStroke}
                      strokeDasharray={t === 0 ? undefined : '4 6'}
                    />
                    <text
                      x={PAD.left - 12}
                      y={y + 4}
                      textAnchor="end"
                      fill={tickFill}
                      fontSize="11"
                      fontFamily="ui-monospace, monospace"
                    >
                      {t === 0 ? '₹0' : '—'}
                    </text>
                  </g>
                );
              })}
              <line
                x1={PAD.left}
                y1={PAD.top + innerH}
                x2={CHART_WIDTH - PAD.right}
                y2={PAD.top + innerH}
                stroke={baselineStroke}
                strokeWidth="1.5"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/55 px-4 text-center backdrop-blur-[1px] dark:bg-[#09090B]/35">
              <p className="text-sm font-medium text-slate-800 dark:text-zinc-200">
                No monthly snapshots logged yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-zinc-500">
                Record your monthly loan and card balances to visualize your combined payoff curve.
              </p>
              <button
                type="button"
                onClick={onAdd}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white shadow-[0_6px_18px_rgba(5,150,105,0.22)] transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:shadow-[0_0_24px_rgba(16,185,129,0.28)] dark:hover:bg-emerald-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log Monthly Snapshot</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Live Scrub Readout + Legend Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-white/[0.06] dark:bg-black/30">
              {activeSnap && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300">
                    {activeSnap.month}
                  </span>
                  {activeSnap.isLive && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                      Live
                    </span>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Combined
                    </span>
                    <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatINR(activeSnap.totalDue)}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 text-xs">
                    <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
                    <span className="text-slate-500 dark:text-zinc-400">Loan</span>
                    <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-zinc-200">
                      {formatINR(activeSnap.loanDue ?? 0)}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 text-xs">
                    <span className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400" />
                    <span className="text-slate-500 dark:text-zinc-400">Card</span>
                    <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-zinc-200">
                      {formatINR(activeSnap.cardDue ?? 0)}
                    </span>
                  </div>
                  <span className="text-xs">
                    {activeSnap.momDelta === null ? (
                      <span className="text-slate-400 dark:text-zinc-500">Baseline</span>
                    ) : (
                      <span
                        className={`font-mono font-medium tabular-nums ${
                          activeSnap.momDelta <= 0
                            ? 'text-emerald-600 dark:text-emerald-300'
                            : 'text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {formatINR(activeSnap.momDelta, { showSign: true })} MoM
                      </span>
                    )}
                  </span>
                </div>
              )}

              {/* Toggle chips */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowCombined((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    showCombined
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200'
                      : 'border-slate-200 bg-white text-slate-400 dark:border-white/[0.08] dark:bg-transparent dark:text-zinc-500'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500" />
                  Combined
                </button>
                <button
                  type="button"
                  onClick={() => setShowLoan((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    showLoan
                      ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200'
                      : 'border-slate-200 bg-white text-slate-400 dark:border-white/[0.08] dark:bg-transparent dark:text-zinc-500'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
                  Loans
                </button>
                <button
                  type="button"
                  onClick={() => setShowCard((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    showCard
                      ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200'
                      : 'border-slate-200 bg-white text-slate-400 dark:border-white/[0.08] dark:bg-transparent dark:text-zinc-500'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400" />
                  Cards
                </button>
              </div>
            </div>

            {/* Unified Multi-Series SVG Spline Chart */}
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="h-60 w-full touch-none select-none sm:h-72"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoverIndex(null)}
              role="img"
              aria-label="Monthly liability trajectory chart with combined, loan, and credit card series"
            >
              <defs>
                <linearGradient id="debtAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={isDark ? '0.32' : '0.18'} />
                  <stop offset="65%" stopColor="#10B981" stopOpacity={isDark ? '0.07' : '0.04'} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="debtLineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={isDark ? '#818CF8' : '#4F46E5'} />
                  <stop offset="100%" stopColor={isDark ? '#34D399' : '#059669'} />
                </linearGradient>
              </defs>

              {yTicks.map((tick, idx) => {
                const y = PAD.top + innerH - (idx / (yTicks.length - 1)) * innerH;
                return (
                  <g key={`${tick}-${idx}`}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={CHART_WIDTH - PAD.right}
                      y2={y}
                      stroke={gridStroke}
                      strokeDasharray={idx === 0 ? undefined : '4 6'}
                    />
                    <text
                      x={PAD.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill={tickFill}
                      fontSize="11"
                      fontFamily="ui-monospace, monospace"
                    >
                      {formatINR(tick)}
                    </text>
                  </g>
                );
              })}

              {/* Combined Area & Main Line */}
              {showCombined && combinedArea && (
                <path d={combinedArea} fill="url(#debtAreaGradient)" />
              )}

              {/* Secondary Series: Loans */}
              {showLoan && loanLine && (
                <path
                  d={loanLine}
                  fill="none"
                  stroke={loanColor}
                  strokeWidth="1.75"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.85"
                />
              )}

              {/* Secondary Series: Cards */}
              {showCard && cardLine && (
                <path
                  d={cardLine}
                  fill="none"
                  stroke={cardColor}
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.85"
                />
              )}

              {/* Main Series: Combined */}
              {showCombined && combinedLine && (
                <path
                  d={combinedLine}
                  fill="none"
                  stroke="url(#debtLineGradient)"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {activeCombinedPt && (
                <line
                  x1={activeCombinedPt.x}
                  y1={PAD.top}
                  x2={activeCombinedPt.x}
                  y2={PAD.top + innerH}
                  stroke={crosshairStroke}
                  strokeDasharray="3 4"
                />
              )}

              {/* Points + X labels */}
              {ordered.map((snap, idx) => {
                const isActive = idx === activeIndex;
                const cp = combinedPts[idx];
                const lp = loanPts[idx];
                const cdp = cardPts[idx];

                return (
                  <g key={snap.id}>
                    {showLoan && (
                      <circle
                        cx={lp.x}
                        cy={lp.y}
                        r={isActive ? 4 : 2.5}
                        fill={isActive ? loanColor : pointBg}
                        stroke={loanColor}
                        strokeWidth="1.5"
                      />
                    )}
                    {showCard && (
                      <circle
                        cx={cdp.x}
                        cy={cdp.y}
                        r={isActive ? 4 : 2.5}
                        fill={isActive ? cardColor : pointBg}
                        stroke={cardColor}
                        strokeWidth="1.5"
                      />
                    )}
                    {showCombined && (
                      <>
                        {isActive && (
                          <circle
                            cx={cp.x}
                            cy={cp.y}
                            r="10"
                            fill={isDark ? 'rgba(52,211,153,0.18)' : 'rgba(5,150,105,0.14)'}
                          />
                        )}
                        <circle
                          cx={cp.x}
                          cy={cp.y}
                          r={isActive ? 5 : 3.5}
                          fill={isActive ? (isDark ? '#34D399' : '#059669') : pointBg}
                          stroke={isActive ? '#FFFFFF' : isDark ? '#818CF8' : '#4F46E5'}
                          strokeWidth="2"
                        />
                      </>
                    )}
                    <text
                      x={cp.x}
                      y={CHART_HEIGHT - 12}
                      textAnchor="middle"
                      fill={isActive ? activeTickFill : tickFill}
                      fontSize="11"
                    >
                      {snap.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </SpotlightCard>

      {/* Editable monthly snapshot grid */}
      {showGrid && ordered.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ordered.map((snap) => (
            <div
              key={snap.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs dark:border-white/[0.08] dark:bg-[#121215]/80 dark:shadow-none"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    {snap.month}
                  </p>
                  {snap.isLive && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <span className="h-1 w-1 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                      Live
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatINR(snap.totalDue)}
                </p>
                <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono text-[10px] text-slate-500 tabular-nums dark:text-zinc-400">
                  <span>L: {formatINR(snap.loanDue ?? 0)}</span>
                  <span>C: {formatINR(snap.cardDue ?? 0)}</span>
                </div>
                {snap.momDelta !== null && (
                  <p
                    className={`mt-1 font-mono text-[11px] tabular-nums ${
                      snap.momDelta <= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatINR(snap.momDelta, { showSign: true })}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {snap.isLive ? (
                  <button
                    type="button"
                    onClick={onAdd}
                    title="Save current balances as a monthly snapshot"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                  >
                    <BookmarkPlus className="h-3 w-3" />
                    Save
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(snap)}
                      aria-label={`Edit snapshot ${snap.month}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(snap)}
                      aria-label={`Delete snapshot ${snap.month}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
