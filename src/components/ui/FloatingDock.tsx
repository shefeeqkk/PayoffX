import { motion } from 'motion/react';
import { CreditCard, Landmark, LayoutGrid, TrendingDown } from 'lucide-react';
import type { ComponentType } from 'react';
import type { ActiveView } from '../../lib/types';

interface DockItem {
  id: ActiveView;
  label: string;
  mobileLabel: string;
  icon: ComponentType<{ className?: string }>;
  count?: number;
}

interface FloatingDockProps {
  activeView: ActiveView;
  onChange: (view: ActiveView) => void;
  loanCount: number;
  cardCount: number;
  snapshotCount: number;
}

export function FloatingDock({
  activeView,
  onChange,
  loanCount,
  cardCount,
  snapshotCount,
}: FloatingDockProps) {
  const items: DockItem[] = [
    { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: LayoutGrid },
    { id: 'loans', label: 'Term Loans', mobileLabel: 'Loans', icon: Landmark, count: loanCount },
    { id: 'cards', label: 'Credit Cards', mobileLabel: 'Cards', icon: CreditCard, count: cardCount },
    { id: 'trajectory', label: 'Trajectory', mobileLabel: 'Trend', icon: TrendingDown, count: snapshotCount },
  ];

  return (
    <>
      {/* Desktop centered pill dock */}
      <nav aria-label="Dashboard views" className="hidden justify-center md:flex">
        <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-[0_6px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#121215]/90 dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                  isActive
                    ? 'text-indigo-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDockPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
                    className="absolute inset-0 rounded-full border border-indigo-200 bg-indigo-50 dark:border-indigo-400/35 dark:bg-indigo-500/20 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-300'
                      : 'text-slate-400 dark:text-zinc-500'
                  }`}
                />
                <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200'
                        : 'bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-zinc-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile fixed bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-white/[0.08] dark:bg-[#09090B]/92"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeMobileTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
                    className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/15"
                  />
                )}
                <div className="relative z-10 flex items-center">
                  <Icon className="h-5 w-5" />
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="ml-0.5 -mt-3 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 font-mono text-[9px] font-semibold text-white tabular-nums dark:bg-indigo-500">
                      {item.count}
                    </span>
                  )}
                </div>
                <span className="relative z-10 leading-tight">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
