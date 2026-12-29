import {
  BookmarkPlus,
  CalendarRange,
  LayoutGrid,
  Pencil,
  Plus,
  Table2,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatINR } from '../lib/format';
import { mergeSnapshotsWithLive } from '../lib/metrics';
import type { CreditCard, MonthlySnapshot, TermLoan } from '../lib/types';
import { SpotlightCard } from './ui/SpotlightCard';

interface MonthDataSectionProps {
  snapshots: MonthlySnapshot[];
  loans: TermLoan[];
  cards: CreditCard[];
  onAdd: () => void;
  onEdit: (snapshot: MonthlySnapshot) => void;
  onDelete: (snapshot: MonthlySnapshot) => void;
}

export function MonthDataSection({
  snapshots,
  loans,
  cards,
  onAdd,
  onEdit,
  onDelete,
}: MonthDataSectionProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Newest month first (Live current month at top)
  const ordered = useMemo(
    () => [...mergeSnapshotsWithLive(snapshots, loans, cards)].reverse(),
    [snapshots, loans, cards]
  );

  return (
    <section aria-labelledby="month-data-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-500/10">
            <CalendarRange className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <h2
              id="month-data-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Month Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              View, add, edit, or delete monthly loan and credit card balances
            </p>
          </div>
        </div>

        {ordered.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-white/[0.08] dark:bg-black/30">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-label="Card view"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-white/[0.1] dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-white/[0.1] dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:shadow-none dark:hover:bg-white/[0.09]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Month</span>
            </button>
          </div>
        )}
      </div>

      {ordered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-white/[0.12] dark:bg-[#121215]/50">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-500/10">
            <CalendarRange className="h-5 w-5 text-emerald-600 dark:text-emerald-300/80" />
          </div>
          <h3 className="text-sm font-medium text-slate-800 dark:text-zinc-200">
            No monthly data logged yet
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-zinc-500">
            Record monthly loan and credit card balances to build your debt payoff history.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white shadow-[0_6px_18px_rgba(5,150,105,0.22)] transition-colors hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log Monthly Snapshot</span>
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ordered.map((snap) => (
            <SpotlightCard key={snap.id} tone="emerald" className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {snap.month}
                  </h3>
                  {snap.isLive && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                      Live
                    </span>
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
                        aria-label={`Edit ${snap.month}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(snap)}
                        aria-label={`Delete ${snap.month}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <span className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-500">
                  Combined Total
                </span>
                <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatINR(snap.totalDue)}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-white/[0.06]">
                <div>
                  <span className="text-[10px] font-medium text-slate-400 uppercase dark:text-zinc-500">
                    Loans
                  </span>
                  <p className="font-mono font-medium text-sky-700 tabular-nums dark:text-sky-300">
                    {formatINR(snap.loanDue ?? 0)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-medium text-slate-400 uppercase dark:text-zinc-500">
                    Cards
                  </span>
                  <p className="font-mono font-medium text-amber-700 tabular-nums dark:text-amber-300">
                    {formatINR(snap.cardDue ?? 0)}
                  </p>
                </div>
              </div>

              <div className="mt-3 text-[11px]">
                {snap.momDelta === null ? (
                  <span className="text-slate-400 dark:text-zinc-500">Baseline month</span>
                ) : (
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      snap.momDelta <= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatINR(snap.momDelta, { showSign: true })} MoM
                  </span>
                )}
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#121215]/90 dark:shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:border-white/[0.08] dark:bg-black/30 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3 text-right">Loan Due</th>
                  <th className="px-4 py-3 text-right">Card Due</th>
                  <th className="px-4 py-3 text-right">Combined</th>
                  <th className="px-4 py-3 text-right">MoM Change</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {ordered.map((snap) => (
                  <tr
                    key={snap.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span>{snap.month}</span>
                        {snap.isLive && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                            Live
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sky-700 tabular-nums dark:text-sky-300">
                      {formatINR(snap.loanDue ?? 0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-amber-700 tabular-nums dark:text-amber-300">
                      {formatINR(snap.cardDue ?? 0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatINR(snap.totalDue)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {snap.momDelta === null ? (
                        <span className="text-slate-400 dark:text-zinc-500">Baseline</span>
                      ) : (
                        <span
                          className={
                            snap.momDelta <= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {formatINR(snap.momDelta, { showSign: true })}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {snap.isLive ? (
                          <button
                            type="button"
                            onClick={onAdd}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                          >
                            <BookmarkPlus className="h-3 w-3" />
                            Save
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onEdit(snap)}
                              aria-label={`Edit ${snap.month}`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(snap)}
                              aria-label={`Delete ${snap.month}`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
