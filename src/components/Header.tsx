import { CalendarPlus, CreditCard, Landmark } from 'lucide-react';
import { getInitials } from '../lib/avatar';
import type { UserProfile } from '../lib/types';
import { PayoffXLogo } from './ui/PayoffXLogo';

interface HeaderProps {
  username: string;
  profile: UserProfile | null;
  syncing: boolean;
  onAddLoan: () => void;
  onAddCard: () => void;
  onAddSnapshot: () => void;
  onOpenProfile: () => void;
}

export function Header({
  username,
  profile,
  syncing,
  onAddLoan,
  onAddCard,
  onAddSnapshot,
  onOpenProfile,
}: HeaderProps) {
  const displayName = profile?.displayName?.trim() || username;
  const initials = getInitials(profile?.displayName || '', username);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#09090B]/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand identity */}
        <div className="flex min-w-0 items-center gap-3">
          <PayoffXLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                PayoffX
              </h1>
              {syncing && (
                <span
                  className="h-2 w-2 rounded-full bg-sky-500 animate-pulse"
                  title="Syncing changes..."
                />
              )}
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-zinc-500">
              Personal finance &amp; debt tracker
            </p>
          </div>
        </div>

        {/* Right Controls: Quick-Add (desktop only) + Profile Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={onAddLoan}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
            >
              <Landmark className="h-3.5 w-3.5" />
              <span>Add Loan</span>
            </button>
            <button
              type="button"
              onClick={onAddCard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Add Card</span>
            </button>
            <button
              type="button"
              onClick={onAddSnapshot}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Log Month</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile and settings"
            className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-3 text-left shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:shadow-none dark:hover:bg-white/[0.09]"
          >
            {profile?.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt={displayName}
                className="h-7 w-7 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200">
                {initials}
              </div>
            )}
            <span className="max-w-[110px] truncate text-xs font-medium text-slate-700 group-hover:text-slate-900 dark:text-zinc-200 dark:group-hover:text-white">
              {displayName}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
