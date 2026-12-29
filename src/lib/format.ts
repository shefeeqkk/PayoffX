const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const USERNAME_REGEX = /^[a-z0-9._-]{3,24}$/;

export function formatINR(value: number, options?: { showSign?: boolean }): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const formatted = inrFormatter.format(Math.abs(safe));
  if (safe < 0) return `-${formatted}`;
  if (options?.showSign && safe > 0) return `+${formatted}`;
  return formatted;
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe === 0) return '0%';
  if (safe >= 100) return `${Math.round(safe)}%`;
  return `${safe.toFixed(1).replace(/\.0$/, '')}%`;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

export function usernameToInternalEmail(username: string): string {
  return `${normalizeUsername(username)}@vault.internal`;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  meetsMinimum: boolean;
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    numberOrSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const length = password.length >= 12;
  const upper = /[A-Z]/.test(password);
  const lower = /[a-z]/.test(password);
  const numberOrSymbol = /[\d[^A-Za-z0-9]]/.test(password) || /[^A-Za-z]/.test(password);

  let rawScore = 0;
  if (length) rawScore += 1;
  if (upper && lower) rawScore += 1;
  if (numberOrSymbol) rawScore += 1;
  if (password.length >= 16) rawScore += 1;

  const score = Math.min(4, rawScore) as 0 | 1 | 2 | 3 | 4;
  const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];
  return {
    score,
    label: password.length === 0 ? 'Enter password' : labels[score],
    meetsMinimum: length,
    checks: {
      length,
      upper,
      lower,
      numberOrSymbol,
    },
  };
}

export function getCurrentMonthLabel(date = new Date()): string {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function parseMonthYearParts(
  label?: string,
  fallbackDate = new Date()
): { monthIndex: number; year: number } {
  if (label) {
    const cleaned = label.trim();
    const shortMatch = cleaned.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
    if (shortMatch) {
      const monPrefix = shortMatch[1].slice(0, 3).toLowerCase();
      const idx = MONTH_NAMES.findIndex((m) => m.toLowerCase() === monPrefix);
      const yr = Number(shortMatch[2]);
      if (idx >= 0 && Number.isFinite(yr)) {
        return { monthIndex: idx, year: yr };
      }
    }
  }
  return { monthIndex: fallbackDate.getMonth(), year: fallbackDate.getFullYear() };
}

export function parseMonthLabel(label: string): number {
  const cleaned = label.trim();
  const shortMatch = cleaned.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
  if (shortMatch) {
    const monPrefix = shortMatch[1].slice(0, 3).toLowerCase();
    const monthIndex = MONTH_NAMES.findIndex((m) => m.toLowerCase() === monPrefix);
    const year = Number(shortMatch[2]);
    if (monthIndex >= 0 && Number.isFinite(year)) {
      return year * 12 + monthIndex;
    }
  }
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    if (month >= 0 && month <= 11 && Number.isFinite(year)) {
      return year * 12 + month;
    }
  }
  const parsed = Date.parse(cleaned);
  if (Number.isFinite(parsed)) {
    const d = new Date(parsed);
    return d.getFullYear() * 12 + d.getMonth();
  }
  return Number.MAX_SAFE_INTEGER;
}

export function parsePositiveNumber(raw: string): number {
  const cleaned = raw.replace(/[₹,\s]/g, '');
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return NaN;
  return Math.round(num);
}
