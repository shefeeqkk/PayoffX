import { Car, Coins, CreditCard, GraduationCap, Home, Landmark } from 'lucide-react';
import type { InstitutionTheme } from '../../lib/brandThemes';

export function InstitutionBadge({
  theme,
  kind,
}: {
  theme: InstitutionTheme;
  kind: 'loan' | 'card';
}) {
  if (theme.logoSrc) {
    if (theme.logoShape === 'wide') {
      return (
        <div
          className="inline-flex h-8 max-w-[116px] shrink-0 items-center justify-center rounded-lg border bg-white px-2.5 py-1 shadow-xs"
          style={{ borderColor: theme.borderLight }}
        >
          <img
            src={theme.logoSrc}
            alt={theme.shortLabel}
            className="h-4 w-auto max-w-full object-contain"
            loading="lazy"
          />
        </div>
      );
    }

    return (
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-white p-1.5 shadow-xs"
        style={{ borderColor: theme.borderLight }}
        title={theme.shortLabel}
      >
        <img
          src={theme.logoSrc}
          alt={theme.shortLabel}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  // Clean fallback infographic icons for unmatched banks / categories
  const Icon =
    theme.id === 'loan-home'
      ? Home
      : theme.id === 'loan-auto'
        ? Car
        : theme.id === 'loan-edu'
          ? GraduationCap
          : theme.id === 'loan-gold'
            ? Coins
            : kind === 'card'
              ? CreditCard
              : Landmark;

  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-white/90 shadow-xs dark:bg-black/35"
      style={{ borderColor: theme.borderLight, color: theme.accentHex }}
    >
      <Icon className="h-4.5 w-4.5" />
    </div>
  );
}

/**
 * Subtle aligned watermark placed in the clean open right-middle area
 * (above the progress bar & action button so it never overlaps text or buttons).
 */
export function InstitutionWatermark({ theme }: { theme: InstitutionTheme }) {
  if (!theme.logoSrc) return null;

  return (
    <div
      className="pointer-events-none absolute top-[62px] right-5 flex h-16 w-24 items-center justify-end opacity-[0.09] transition-transform duration-500 ease-out group-hover:scale-105 dark:opacity-[0.14]"
      aria-hidden="true"
    >
      <img
        src={theme.logoSrc}
        alt=""
        className={
          theme.logoShape === 'square'
            ? 'h-16 w-16 object-contain grayscale-[20%]'
            : 'max-h-10 w-24 object-contain grayscale-[15%]'
        }
      />
    </div>
  );
}
