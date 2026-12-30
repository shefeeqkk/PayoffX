import { Car, Coins, CreditCard, GraduationCap, Home, Landmark } from 'lucide-react';
import type { InstitutionId, InstitutionTheme } from '../../lib/brandThemes';

function BrandMarkSvg({ id, accent, secondary }: { id: InstitutionId; accent: string; secondary: string }) {
  switch (id) {
    case 'sbi':
      // Iconic circular keyhole mark
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill={accent} />
          <circle cx="32" cy="28" r="8" fill="#FFFFFF" />
          <rect x="29" y="34" width="6" height="25" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'hdfc':
      // Bold dual blue & red geometric square frame
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="6" fill={secondary} />
          <rect x="16" y="16" width="32" height="32" fill="#FFFFFF" />
          <rect x="24" y="24" width="16" height="16" fill={accent} />
          <rect x="28" y="6" width="8" height="12" fill="#FFFFFF" />
          <rect x="28" y="46" width="8" height="12" fill="#FFFFFF" />
          <rect x="6" y="28" width="12" height="8" fill="#FFFFFF" />
          <rect x="46" y="28" width="12" height="8" fill="#FFFFFF" />
        </svg>
      );

    case 'icici':
      // Warm orange/maroon curved arc emblem
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill={secondary} />
          <path
            d="M36 14C24 14 16 24 18 38C20 48 29 52 38 48"
            stroke={accent}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="36" cy="26" r="5" fill="#FFFFFF" />
          <path d="M35 33L42 48" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'indusind':
      // Burgundy crest with twin gold arches
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill={accent} />
          <circle cx="32" cy="32" r="19" stroke={secondary} strokeWidth="2.5" />
          <path
            d="M21 36C24 25 40 25 43 36"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M25 41H39" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="20" r="3" fill={secondary} />
        </svg>
      );

    case 'kudumbashree':
      // Kerala community lotus / triple-leaf growth emblem
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill={accent} opacity="0.16" />
          <path
            d="M32 13C38 21 38 33 32 41C26 33 26 21 32 13Z"
            fill={accent}
          />
          <path
            d="M15 26C25 25 32 32 32 41C22 42 15 35 15 26Z"
            fill={secondary}
          />
          <path
            d="M49 26C39 25 32 32 32 41C42 42 49 35 49 26Z"
            fill={accent}
            opacity="0.8"
          />
          <path
            d="M16 46C24 49 40 49 48 46"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="41" r="3" fill="#FFFFFF" />
        </svg>
      );

    case 'axis':
      // Stylized geometric maroon triangle ribbon
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M32 8L54 52H41L32 33L23 52H10L32 8Z" fill={accent} />
          <path d="M32 33L46 52H34L27 42L32 33Z" fill={secondary} opacity="0.5" />
        </svg>
      );

    case 'kotak':
      // Bold dual infinity-loop emblem
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" fill={accent} />
          <circle cx="24" cy="32" r="10" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="40" cy="32" r="10" stroke={secondary} strokeWidth="5" />
          <circle cx="40" cy="32" r="10" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.85" />
        </svg>
      );

    case 'federal':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="10" width="52" height="44" rx="10" fill={accent} />
          <rect x="6" y="40" width="52" height="14" rx="4" fill={secondary} />
          <path d="M22 22H42M22 30H35" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'canara':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <path d="M12 46L32 12L52 46H12Z" fill={accent} />
          <path d="M24 46L38 24L52 46H24Z" fill={secondary} />
        </svg>
      );

    case 'bob':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="14" fill={accent} />
          <path
            d="M22 20H34C40 20 43 23 43 27C43 30 41 32 38 33C42 34 44 37 44 41C44 45 40 48 34 48H22V20Z"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'pnb':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="14" fill={accent} />
          <path d="M16 44L32 16L48 44H16Z" stroke={secondary} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="5" fill={secondary} />
        </svg>
      );

    case 'idfc':
    case 'rbl':
    case 'bajaj':
    case 'amex':
    case 'hsbc':
    case 'onecard':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="14" fill={accent} />
          <path d="M16 24H48M16 34H36" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <circle cx="44" cy="42" r="5" fill={secondary} />
        </svg>
      );

    case 'card-generic':
      // Sleek card chip + contactless wave infographic
      return (
        <svg viewBox="0 0 80 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="4" y="10" width="72" height="44" rx="10" stroke={accent} strokeWidth="3.5" />
          <rect x="14" y="24" width="16" height="12" rx="3" stroke={accent} strokeWidth="2.5" />
          <path
            d="M48 24C52 28 52 36 48 40M55 19C62 26 62 38 55 45"
            stroke={secondary}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'loan-home':
    case 'loan-auto':
    case 'loan-edu':
    case 'loan-gold':
    case 'loan-generic':
    default:
      // Geometric upward payoff pillar motif
      return (
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <rect x="10" y="34" width="10" height="20" rx="3" fill={accent} />
          <rect x="27" y="22" width="10" height="32" rx="3" fill={accent} opacity="0.85" />
          <rect x="44" y="10" width="10" height="44" rx="3" fill={secondary} />
        </svg>
      );
  }
}

export function InstitutionBadge({
  theme,
  kind,
}: {
  theme: InstitutionTheme;
  kind: 'loan' | 'card';
}) {
  const isFallback =
    theme.id === 'loan-home' ||
    theme.id === 'loan-auto' ||
    theme.id === 'loan-edu' ||
    theme.id === 'loan-gold' ||
    theme.id === 'loan-generic' ||
    theme.id === 'card-generic';

  if (isFallback) {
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
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-white/80 shadow-xs dark:bg-black/30"
        style={{ borderColor: theme.borderLight, color: theme.accentHex }}
      >
        <Icon className="h-4.5 w-4.5" />
      </div>
    );
  }

  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white p-1.5 shadow-xs dark:bg-zinc-900/90"
      style={{ borderColor: theme.borderLight }}
      title={theme.shortLabel}
    >
      <BrandMarkSvg id={theme.id} accent={theme.accentHex} secondary={theme.secondaryHex} />
    </div>
  );
}

export function InstitutionWatermark({ theme }: { theme: InstitutionTheme }) {
  return (
    <div
      className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 opacity-[0.09] transition-transform duration-500 ease-out group-hover:scale-105 dark:opacity-[0.11]"
      aria-hidden="true"
    >
      <BrandMarkSvg id={theme.id} accent={theme.accentHex} secondary={theme.secondaryHex} />
    </div>
  );
}
