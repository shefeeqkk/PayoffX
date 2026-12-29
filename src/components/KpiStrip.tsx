import { CreditCard, Landmark, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { formatINR } from '../lib/format';
import type { SummaryKPIs } from '../lib/types';
import { CountUp } from './ui/CountUp';
import { SpotlightCard, type SpotlightTone } from './ui/SpotlightCard';

interface KpiStripProps {
  kpis: SummaryKPIs;
}

export function KpiStrip({ kpis }: KpiStripProps) {
  const cardTone: SpotlightTone =
    kpis.cardUtilizationPercent > 70
      ? 'rose'
      : kpis.cardUtilizationPercent >= 30
        ? 'amber'
        : 'emerald';

  const cardBarColor =
    kpis.cardUtilizationPercent > 70
      ? 'bg-rose-500'
      : kpis.cardUtilizationPercent >= 30
        ? 'bg-amber-400'
        : 'bg-emerald-500 dark:bg-emerald-400';

  const deltaTone: SpotlightTone = !kpis.hasTrajectoryDelta
    ? 'neutral'
    : kpis.netTrajectoryDelta <= 0
      ? 'emerald'
      : 'rose';

  return (
    <section
      aria-label="Executive debt summary"
      className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4"
    >
      {/* 1. Combined Total Liability */}
      <SpotlightCard tone="indigo" className="p-3 sm:p-5">
        <div className="flex items-start justify-between gap-1.5">
          <span className="text-[10px] leading-tight font-medium tracking-wide text-slate-500 uppercase sm:text-xs dark:text-zinc-400">
            Combined
          </span>
          <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 sm:flex sm:h-8 sm:w-8 dark:border-indigo-400/20 dark:bg-indigo-500/10">
            <Wallet className="h-3.5 w-3.5 text-indigo-600 sm:h-4 sm:w-4 dark:text-indigo-300" />
          </div>
        </div>
        <div className="mt-1.5 truncate text-[17px] font-semibold tracking-tight text-slate-900 sm:mt-3 sm:text-2xl xl:text-3xl dark:text-white">
          <CountUp value={kpis.combinedLiability} mode="inr" />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-600 sm:mt-4 sm:gap-2.5 sm:text-xs dark:text-zinc-400">
          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono tabular-nums sm:px-2 dark:border-white/[0.06] dark:bg-white/[0.03]">
            {kpis.loanCount}L
            <span className="hidden sm:inline">
              {kpis.loanCount === 1 ? ' Loan' : ' Loans'}
            </span>
          </span>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono tabular-nums sm:px-2 dark:border-white/[0.06] dark:bg-white/[0.03]">
            {kpis.cardCount}C
            <span className="hidden sm:inline">
              {kpis.cardCount === 1 ? ' Card' : ' Cards'}
            </span>
          </span>
        </div>
      </SpotlightCard>

      {/* 2. Term Loan Balance Due */}
      <SpotlightCard tone="indigo" className="p-3 sm:p-5">
        <div className="flex items-start justify-between gap-1.5">
          <span className="text-[10px] leading-tight font-medium tracking-wide text-slate-500 uppercase sm:text-xs dark:text-zinc-400">
            Loan Balance
          </span>
          <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 sm:flex sm:h-8 sm:w-8 dark:border-sky-400/20 dark:bg-sky-500/10">
            <Landmark className="h-3.5 w-3.5 text-sky-600 sm:h-4 sm:w-4 dark:text-sky-300" />
          </div>
        </div>
        <div className="mt-1.5 truncate text-[17px] font-semibold tracking-tight text-slate-900 sm:mt-3 sm:text-2xl xl:text-3xl dark:text-white">
          <CountUp value={kpis.totalLoanBalance} mode="inr" />
        </div>
        <div className="mt-2 space-y-1 sm:mt-3.5 sm:space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[10px] text-slate-500 sm:text-[11px] dark:text-zinc-400">
            <span className="hidden truncate font-mono tabular-nums sm:inline">
              of {formatINR(kpis.totalLoanPrincipal)}
            </span>
            <span className="font-medium text-emerald-700 dark:text-emerald-300">
              <CountUp value={kpis.loanRepaidPercent} mode="percent" /> repaid
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 ease-out dark:to-emerald-400"
              style={{ width: `${Math.min(100, kpis.loanRepaidPercent)}%` }}
            />
          </div>
        </div>
      </SpotlightCard>

      {/* 3. Credit Card Utilization */}
      <SpotlightCard tone={cardTone} className="p-3 sm:p-5">
        <div className="flex items-start justify-between gap-1.5">
          <span className="text-[10px] leading-tight font-medium tracking-wide text-slate-500 uppercase sm:text-xs dark:text-zinc-400">
            Card Usage
          </span>
          <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 sm:flex sm:h-8 sm:w-8 dark:border-amber-400/20 dark:bg-amber-500/10">
            <CreditCard className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4 dark:text-amber-300" />
          </div>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-3 sm:gap-2.5">
          <span className="text-[17px] font-semibold tracking-tight text-slate-900 sm:text-2xl xl:text-3xl dark:text-white">
            <CountUp value={kpis.cardUtilizationPercent} mode="percent" />
          </span>
          <span className="truncate font-mono text-[10px] text-slate-500 tabular-nums sm:text-xs dark:text-zinc-400">
            {formatINR(kpis.totalCardDue)}
          </span>
        </div>
        <div className="mt-2 space-y-1 sm:mt-3.5 sm:space-y-1.5">
          <div className="hidden items-center justify-between text-[11px] text-slate-500 sm:flex dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {formatINR(kpis.totalCardAvailable)} avail
            </span>
            <span className="font-mono tabular-nums">
              {formatINR(kpis.totalCardLimit)} limit
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${cardBarColor}`}
              style={{ width: `${Math.min(100, kpis.cardUtilizationPercent)}%` }}
            />
          </div>
        </div>
      </SpotlightCard>

      {/* 4. Net Trajectory Delta */}
      <SpotlightCard tone={deltaTone} className="p-3 sm:p-5">
        <div className="flex items-start justify-between gap-1.5">
          <span className="text-[10px] leading-tight font-medium tracking-wide text-slate-500 uppercase sm:text-xs dark:text-zinc-400">
            Net Change
          </span>
          <div
            className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border sm:flex sm:h-8 sm:w-8 ${
              !kpis.hasTrajectoryDelta
                ? 'border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.04]'
                : kpis.netTrajectoryDelta <= 0
                  ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-500/10'
                  : 'border-rose-200 bg-rose-50 dark:border-rose-400/20 dark:bg-rose-500/10'
            }`}
          >
            {kpis.netTrajectoryDelta > 0 && kpis.hasTrajectoryDelta ? (
              <TrendingUp className="h-3.5 w-3.5 text-rose-600 sm:h-4 sm:w-4 dark:text-rose-300" />
            ) : (
              <TrendingDown
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                  kpis.hasTrajectoryDelta
                    ? 'text-emerald-600 dark:text-emerald-300'
                    : 'text-slate-400 dark:text-zinc-500'
                }`}
              />
            )}
          </div>
        </div>
        <div
          className={`mt-1.5 truncate text-[17px] font-semibold tracking-tight sm:mt-3 sm:text-2xl xl:text-3xl ${
            !kpis.hasTrajectoryDelta
              ? 'text-slate-900 dark:text-zinc-200'
              : kpis.netTrajectoryDelta <= 0
                ? 'text-emerald-600 dark:text-emerald-300'
                : 'text-rose-600 dark:text-rose-300'
          }`}
        >
          <CountUp
            value={kpis.netTrajectoryDelta}
            mode="inr"
            showSign={kpis.hasTrajectoryDelta && kpis.netTrajectoryDelta !== 0}
          />
        </div>
        <p className="mt-2 truncate text-[10px] text-slate-500 sm:mt-4 sm:text-xs dark:text-zinc-400">
          {kpis.hasTrajectoryDelta && kpis.earliestMonth && kpis.latestMonth
            ? `${kpis.earliestMonth} → ${kpis.latestMonth}`
            : 'Log 2+ months'}
        </p>
      </SpotlightCard>
    </section>
  );
}
