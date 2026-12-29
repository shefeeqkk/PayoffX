import { getCurrentMonthLabel, parseMonthLabel } from './format';
import type {
  CardMetrics,
  CreditCard,
  LoanMetrics,
  MonthlySnapshot,
  SnapshotWithMoM,
  SummaryKPIs,
  TermLoan,
  UtilizationTier,
} from './types';

export function computeLoanMetrics(loan: TermLoan): LoanMetrics {
  const total = Math.max(0, loan.totalAmount);
  const balance = Math.max(0, loan.balanceAmount);
  const repaidAmount = Math.max(0, total - balance);
  const repaidPercentage = total > 0 ? Math.min(100, (repaidAmount / total) * 100) : 0;
  return { repaidAmount, repaidPercentage };
}

export function getUtilizationTier(percentage: number): UtilizationTier {
  if (percentage > 70) return 'high';
  if (percentage >= 30) return 'moderate';
  return 'healthy';
}

export function computeCardMetrics(card: CreditCard): CardMetrics {
  const limit = Math.max(0, card.totalLimit);
  const due = Math.max(0, card.dueAmount);
  const availableLimit = Math.max(0, limit - due);
  const utilizationPercentage = limit > 0 ? (due / limit) * 100 : 0;
  const healthTier = getUtilizationTier(utilizationPercentage);
  return { availableLimit, utilizationPercentage, healthTier };
}

export function computeSnapshotsWithMoM(snapshots: MonthlySnapshot[]): SnapshotWithMoM[] {
  const sorted = [...snapshots]
    .map((s) => ({ ...s, sortKey: parseMonthLabel(s.month) }))
    .sort((a, b) => a.sortKey - b.sortKey || a.month.localeCompare(b.month));

  return sorted.map((snap, idx) => ({
    ...snap,
    momDelta: idx === 0 ? null : snap.totalDue - sorted[idx - 1].totalDue,
  }));
}

export function mergeSnapshotsWithLive(
  snapshots: MonthlySnapshot[],
  loans: TermLoan[],
  cards: CreditCard[],
  referenceDate = new Date()
): SnapshotWithMoM[] {
  const hasAccounts = loans.length > 0 || cards.length > 0;
  const currentMonth = getCurrentMonthLabel(referenceDate);
  const currentSortKey = parseMonthLabel(currentMonth);

  const hasCurrentManual = snapshots.some(
    (s) => parseMonthLabel(s.month) === currentSortKey
  );

  const combined: Array<MonthlySnapshot & { isLive?: boolean }> = [...snapshots];

  if (hasAccounts && !hasCurrentManual) {
    const loanDue = loans.reduce((sum, l) => sum + Math.max(0, l.balanceAmount), 0);
    const cardDue = cards.reduce((sum, c) => sum + Math.max(0, c.dueAmount), 0);
    combined.push({
      id: '__live_current__',
      month: currentMonth,
      loanDue,
      cardDue,
      totalDue: loanDue + cardDue,
      isLive: true,
    });
  }

  const sorted = combined
    .map((s) => ({ ...s, sortKey: parseMonthLabel(s.month) }))
    .sort((a, b) => a.sortKey - b.sortKey || a.month.localeCompare(b.month));

  return sorted.map((snap, idx) => ({
    ...snap,
    momDelta: idx === 0 ? null : snap.totalDue - sorted[idx - 1].totalDue,
  }));
}

export interface AutoSaveCandidate {
  month: string;
  loanDue: number;
  cardDue: number;
  totalDue: number;
}

/**
 * Determines if a month-end snapshot should be auto-saved client-side.
 * - On the last day of the month: saves the current month if missing.
 * - In a new month: saves the previous month if missing (never overwrites existing).
 * Returns null if the user has no loans or cards.
 */
export function getAutoSaveSnapshotCandidate(
  snapshots: MonthlySnapshot[],
  loans: TermLoan[],
  cards: CreditCard[],
  referenceDate = new Date()
): AutoSaveCandidate | null {
  if (loans.length === 0 && cards.length === 0) return null;

  const tomorrow = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + 1
  );
  const isLastDayOfMonth = tomorrow.getMonth() !== referenceDate.getMonth();

  const targetDate = isLastDayOfMonth
    ? new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1)
    : new Date(referenceDate.getFullYear(), referenceDate.getMonth() - 1, 1);

  const targetMonth = getCurrentMonthLabel(targetDate);
  const targetSortKey = parseMonthLabel(targetMonth);

  const alreadyExists = snapshots.some(
    (s) => parseMonthLabel(s.month) === targetSortKey
  );
  if (alreadyExists) return null;

  // On non-month-end days, only backfill previous month if the user has at least 1 saved snapshot
  // (avoids unexpectedly inventing a past month for a brand-new account added mid-month).
  if (!isLastDayOfMonth && snapshots.length === 0) return null;

  const loanDue = loans.reduce((sum, l) => sum + Math.max(0, l.balanceAmount), 0);
  const cardDue = cards.reduce((sum, c) => sum + Math.max(0, c.dueAmount), 0);

  return {
    month: targetMonth,
    loanDue,
    cardDue,
    totalDue: loanDue + cardDue,
  };
}

export function computeSummaryKPIs(
  loans: TermLoan[],
  cards: CreditCard[],
  snapshots: MonthlySnapshot[]
): SummaryKPIs {
  const totalLoanBalance = loans.reduce((sum, l) => sum + Math.max(0, l.balanceAmount), 0);
  const totalLoanPrincipal = loans.reduce((sum, l) => sum + Math.max(0, l.totalAmount), 0);
  const totalLoanRepaid = Math.max(0, totalLoanPrincipal - totalLoanBalance);
  const loanRepaidPercent =
    totalLoanPrincipal > 0 ? Math.min(100, (totalLoanRepaid / totalLoanPrincipal) * 100) : 0;

  const totalCardDue = cards.reduce((sum, c) => sum + Math.max(0, c.dueAmount), 0);
  const totalCardLimit = cards.reduce((sum, c) => sum + Math.max(0, c.totalLimit), 0);
  const totalCardAvailable = Math.max(0, totalCardLimit - totalCardDue);
  const cardUtilizationPercent =
    totalCardLimit > 0 ? (totalCardDue / totalCardLimit) * 100 : 0;

  const combinedLiability = totalLoanBalance + totalCardDue;

  const sortedSnapshots = mergeSnapshotsWithLive(snapshots, loans, cards);
  const hasTrajectoryDelta = sortedSnapshots.length >= 2;
  const earliestMonth = sortedSnapshots.length > 0 ? sortedSnapshots[0].month : null;
  const latestMonth =
    sortedSnapshots.length > 0 ? sortedSnapshots[sortedSnapshots.length - 1].month : null;
  const netTrajectoryDelta = hasTrajectoryDelta
    ? sortedSnapshots[sortedSnapshots.length - 1].totalDue - sortedSnapshots[0].totalDue
    : 0;

  return {
    combinedLiability,
    loanCount: loans.length,
    cardCount: cards.length,
    totalLoanBalance,
    totalLoanPrincipal,
    totalLoanRepaid,
    loanRepaidPercent,
    totalCardDue,
    totalCardLimit,
    totalCardAvailable,
    cardUtilizationPercent,
    netTrajectoryDelta,
    hasTrajectoryDelta,
    earliestMonth,
    latestMonth,
  };
}
