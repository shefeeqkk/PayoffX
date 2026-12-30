import { IndianRupee, Landmark, Pencil, Plus, Trash2 } from 'lucide-react';
import { resolveInstitutionTheme } from '../lib/brandThemes';
import { formatINR, formatPercent } from '../lib/format';
import { computeLoanMetrics } from '../lib/metrics';
import type { TermLoan } from '../lib/types';
import { InstitutionBadge, InstitutionWatermark } from './ui/InstitutionBrand';
import { SpotlightCard } from './ui/SpotlightCard';

interface LoansSectionProps {
  loans: TermLoan[];
  onAdd: () => void;
  onEdit: (loan: TermLoan) => void;
  onDelete: (loan: TermLoan) => void;
  onRecordPayment: (loan: TermLoan) => void;
}

export function LoansSection({
  loans,
  onAdd,
  onEdit,
  onDelete,
  onRecordPayment,
}: LoansSectionProps) {
  return (
    <section aria-labelledby="term-loans-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 dark:border-indigo-400/20 dark:bg-indigo-500/10">
            <Landmark className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
          </div>
          <div>
            <h2
              id="term-loans-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Term Loans
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              Track original principal, balance due, and payoff progress
            </p>
          </div>
        </div>
        {loans.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:shadow-none dark:hover:bg-white/[0.09]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Loan</span>
          </button>
        )}
      </div>

      {loans.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-white/[0.12] dark:bg-[#121215]/50">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-400/20 dark:bg-indigo-500/10">
            <Landmark className="h-5 w-5 text-indigo-600 dark:text-indigo-300/80" />
          </div>
          <h3 className="text-sm font-medium text-slate-800 dark:text-zinc-200">
            No term loans added yet
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-zinc-500">
            Add your home, auto, education, or personal loans with original principal and remaining
            balance to monitor payoff progress.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-[0_6px_18px_rgba(79,70,229,0.24)] transition-colors hover:bg-indigo-500 dark:bg-indigo-500 dark:shadow-[0_0_24px_rgba(99,102,241,0.3)] dark:hover:bg-indigo-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Term Loan</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {loans.map((loan) => {
            const { repaidAmount, repaidPercentage } = computeLoanMetrics(loan);
            const brand = resolveInstitutionTheme(loan.name, 'loan');
            return (
              <SpotlightCard key={loan.id} tone="indigo" className="group flex flex-col p-5">
                {/* Brand background tint wash + watermark */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl dark:hidden"
                  style={{ background: brand.tintLight }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 hidden rounded-2xl dark:block"
                  style={{ background: brand.tintDark }}
                  aria-hidden="true"
                />
                <InstitutionWatermark theme={brand} />

                <div className="relative z-10 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-2">
                      <div className="flex items-center gap-2">
                        <InstitutionBadge theme={brand} kind="loan" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {loan.name}
                        </h3>
                        <span className="mt-1 inline-flex rounded-full border border-indigo-200 bg-indigo-50/90 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-700 tabular-nums dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                          {formatPercent(repaidPercentage)} Paid Off
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(loan)}
                        aria-label={`Edit ${loan.name}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/80 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(loan)}
                        aria-label={`Delete ${loan.name}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-500">
                      Balance Due
                    </span>
                    <p className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatINR(loan.balanceAmount)}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08]">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${repaidPercentage}%`,
                          background: `linear-gradient(90deg, ${brand.accentHex}, #10B981)`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400">
                      <span>
                        Repaid:{' '}
                        <span className="font-mono text-emerald-700 tabular-nums dark:text-emerald-300">
                          {formatINR(repaidAmount)}
                        </span>
                      </span>
                      <span>
                        Principal:{' '}
                        <span className="font-mono text-slate-700 tabular-nums dark:text-zinc-300">
                          {formatINR(loan.totalAmount)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRecordPayment(loan)}
                    disabled={loan.balanceAmount <= 0}
                    className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-200/90 bg-white/80 px-3 py-2 text-xs font-medium text-indigo-700 backdrop-blur-xs transition-colors hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-200 dark:hover:bg-indigo-500/20"
                  >
                    <IndianRupee className="h-3.5 w-3.5" />
                    <span>{loan.balanceAmount <= 0 ? 'Loan Paid Off' : 'Record Payment'}</span>
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
