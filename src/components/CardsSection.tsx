import {
  CreditCard as CreditCardIcon,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wifi,
} from 'lucide-react';
import { resolveInstitutionTheme } from '../lib/brandThemes';
import { formatINR, formatPercent } from '../lib/format';
import { computeCardMetrics } from '../lib/metrics';
import type { CreditCard, UtilizationTier } from '../lib/types';
import { InstitutionBadge } from './ui/InstitutionBrand';
import { SpotlightCard, type SpotlightTone } from './ui/SpotlightCard';

interface CardsSectionProps {
  cards: CreditCard[];
  onAdd: () => void;
  onEdit: (card: CreditCard) => void;
  onDelete: (card: CreditCard) => void;
  onUpdateAvailableLimit: (card: CreditCard) => void;
}

const TIER_STYLES: Record<
  UtilizationTier,
  { label: string; badge: string; bar: string; spot: SpotlightTone }
> = {
  healthy: {
    label: 'Healthy <30%',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    spot: 'emerald',
  },
  moderate: {
    label: 'Moderate 30–70%',
    badge:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
    bar: 'bg-amber-400',
    spot: 'amber',
  },
  high: {
    label: 'High >70%',
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
    bar: 'bg-rose-500',
    spot: 'rose',
  },
};

function EmvChip() {
  return (
    <svg
      viewBox="0 0 42 30"
      className="h-6 w-8 shrink-0 opacity-90 drop-shadow-xs"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="emvGold" x1="0" y1="0" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="40" height="28" rx="6" fill="url(#emvGold)" stroke="rgba(0,0,0,0.22)" />
      <path
        d="M14 1V29M28 1V29M1 10H14M1 20H14M28 10H41M28 20H41M14 15H28"
        stroke="rgba(120,53,15,0.45)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function CardsSection({
  cards,
  onAdd,
  onEdit,
  onDelete,
  onUpdateAvailableLimit,
}: CardsSectionProps) {
  return (
    <section aria-labelledby="credit-cards-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-400/20 dark:bg-amber-500/10">
            <CreditCardIcon className="h-4 w-4 text-amber-600 dark:text-amber-300" />
          </div>
          <div>
            <h2
              id="credit-cards-heading"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Credit Cards
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              Monitor statement dues, available limits, and utilization health
            </p>
          </div>
        </div>
        {cards.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:shadow-none dark:hover:bg-white/[0.09]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Card</span>
          </button>
        )}
      </div>

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-white/[0.12] dark:bg-[#121215]/50">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-400/20 dark:bg-amber-500/10">
            <CreditCardIcon className="h-5 w-5 text-amber-600 dark:text-amber-300/80" />
          </div>
          <h3 className="text-sm font-medium text-slate-800 dark:text-zinc-200">
            No credit cards added yet
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-zinc-500">
            Add your credit cards with sanctioned limit and current available limit to keep
            utilization in the healthy zone.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-medium text-slate-950 shadow-[0_6px_18px_rgba(245,158,11,0.22)] transition-colors hover:bg-amber-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Credit Card</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const { availableLimit, utilizationPercentage, healthTier } = computeCardMetrics(card);
            const tier = TIER_STYLES[healthTier];
            const brand = resolveInstitutionTheme(card.name, 'card');
            const faceGradient =
              brand.cardGradient ??
              `linear-gradient(135deg, #18181B 0%, ${brand.accentHex} 65%, ${brand.secondaryHex} 100%)`;

            return (
              <SpotlightCard key={card.id} tone={tier.spot} className="group flex flex-col p-4">
                {/* Physical Credit Card Face */}
                <div
                  className="relative flex aspect-[1.72/1] w-full flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-[0_12px_30px_rgba(15,23,42,0.22)] ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-[1.01] sm:p-5"
                  style={{ background: faceGradient }}
                >
                  {/* Soft metallic sheen */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(120% 80% at 15% 0%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0.18) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Top Row: Official Logo + Contactless Icon */}
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <InstitutionBadge theme={brand} kind="card" />
                    <Wifi className="h-5 w-5 rotate-90 text-white/75" aria-hidden="true" />
                  </div>

                  {/* Middle Row: EMV Chip + Current Due */}
                  <div className="relative z-10 flex items-end justify-between gap-3">
                    <EmvChip />
                    <div className="text-right">
                      <span className="block text-[9px] font-medium tracking-[0.14em] text-white/70 uppercase">
                        Current Due
                      </span>
                      <p className="font-mono text-2xl leading-tight font-semibold tracking-tight text-white tabular-nums drop-shadow-xs">
                        {formatINR(card.dueAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Row: Card Name + Utilization % */}
                  <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
                    <h3 className="truncate text-xs font-semibold tracking-wide text-white/95 uppercase">
                      {card.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs tabular-nums">
                      {formatPercent(utilizationPercentage)}
                    </span>
                  </div>
                </div>

                {/* Controls & Utilization Details Below Card Face */}
                <div className="mt-4 flex flex-1 flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${tier.badge}`}
                    >
                      {tier.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(card)}
                        aria-label={`Edit ${card.name}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(card)}
                        aria-label={`Delete ${card.name}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${tier.bar}`}
                        style={{ width: `${Math.min(100, utilizationPercentage)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400">
                      <span>
                        Available:{' '}
                        <span className="font-mono text-emerald-700 tabular-nums dark:text-emerald-300">
                          {formatINR(availableLimit)}
                        </span>
                      </span>
                      <span>
                        Limit:{' '}
                        <span className="font-mono text-slate-700 tabular-nums dark:text-zinc-300">
                          {formatINR(card.totalLimit)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateAvailableLimit(card)}
                    className="mt-auto inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200/90 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100/80 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Update Available Limit</span>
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
