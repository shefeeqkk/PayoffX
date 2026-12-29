import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  formatINR,
  formatPercent,
  isValidUsername,
  normalizeUsername,
  usernameToInternalEmail,
} from '../format';
import {
  computeCardMetrics,
  computeLoanMetrics,
  computeSnapshotsWithMoM,
  computeSummaryKPIs,
  getAutoSaveSnapshotCandidate,
  mergeSnapshotsWithLive,
} from '../metrics';

describe('format helpers', () => {
  it('formats INR using Indian numbering placement', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(125000)).toBe('₹1,25,000');
    expect(formatINR(1234567)).toBe('₹12,34,567');
    expect(formatINR(-45000)).toBe('-₹45,000');
    expect(formatINR(25000, { showSign: true })).toBe('+₹25,000');
  });

  it('formats percentages cleanly', () => {
    expect(formatPercent(0)).toBe('0%');
    expect(formatPercent(30)).toBe('30%');
    expect(formatPercent(33.33)).toBe('33.3%');
    expect(formatPercent(100)).toBe('100%');
  });

  it('validates and maps usernames to synthetic internal email', () => {
    expect(normalizeUsername('  Alice_99  ')).toBe('alice_99');
    expect(isValidUsername('alice_99')).toBe(true);
    expect(isValidUsername('ab')).toBe(false);
    expect(isValidUsername('bad user!')).toBe(false);
    expect(usernameToInternalEmail('Alice_99')).toBe('alice_99@vault.internal');
  });

  it('enforces minimum 12-character password length', () => {
    expect(evaluatePasswordStrength('short1A!').meetsMinimum).toBe(false);
    expect(evaluatePasswordStrength('LongStrongPass!9').meetsMinimum).toBe(true);
  });
});

describe('metric selectors', () => {
  it('returns zeroed KPIs for empty arrays (zero-mock initial state)', () => {
    const kpis = computeSummaryKPIs([], [], []);
    expect(kpis.combinedLiability).toBe(0);
    expect(kpis.loanCount).toBe(0);
    expect(kpis.cardCount).toBe(0);
    expect(kpis.totalLoanBalance).toBe(0);
    expect(kpis.loanRepaidPercent).toBe(0);
    expect(kpis.totalCardDue).toBe(0);
    expect(kpis.cardUtilizationPercent).toBe(0);
    expect(kpis.hasTrajectoryDelta).toBe(false);
    expect(kpis.netTrajectoryDelta).toBe(0);
  });

  it('computes loan repayment and card utilization health tiers', () => {
    expect(
      computeLoanMetrics({ id: '1', name: 'L', totalAmount: 100000, balanceAmount: 40000 })
    ).toEqual({ repaidAmount: 60000, repaidPercentage: 60 });

    expect(
      computeCardMetrics({ id: '1', name: 'C1', totalLimit: 100000, dueAmount: 20000 }).healthTier
    ).toBe('healthy');
    expect(
      computeCardMetrics({ id: '2', name: 'C2', totalLimit: 100000, dueAmount: 50000 }).healthTier
    ).toBe('moderate');
    expect(
      computeCardMetrics({ id: '3', name: 'C3', totalLimit: 100000, dueAmount: 80000 }).healthTier
    ).toBe('high');
  });

  it('sorts snapshots chronologically and computes MoM deltas', () => {
    const snaps = computeSnapshotsWithMoM([
      { id: '2', month: 'Nov 2026', totalDue: 180000 },
      { id: '1', month: 'Oct 2026', totalDue: 200000 },
      { id: '3', month: 'Dec 2026', totalDue: 165000 },
    ]);

    expect(snaps.map((s) => s.month)).toEqual(['Oct 2026', 'Nov 2026', 'Dec 2026']);
    expect(snaps[0].momDelta).toBeNull();
    expect(snaps[1].momDelta).toBe(-20000);
    expect(snaps[2].momDelta).toBe(-15000);
  });

  it('appends live current-month point from loans & cards unless overridden by manual snapshot', () => {
    const loans = [{ id: 'l1', name: 'L', totalAmount: 500000, balanceAmount: 400000 }];
    const cards = [{ id: 'c1', name: 'C', totalLimit: 100000, dueAmount: 25000 }];
    const refDate = new Date('2026-12-29T12:00:00Z');

    // No manual snapshots -> live Dec 2026 point appears
    const liveOnly = mergeSnapshotsWithLive([], loans, cards, refDate);
    expect(liveOnly).toHaveLength(1);
    expect(liveOnly[0].month).toBe('Dec 2026');
    expect(liveOnly[0].isLive).toBe(true);
    expect(liveOnly[0].totalDue).toBe(425000);
    expect(liveOnly[0].loanDue).toBe(400000);
    expect(liveOnly[0].cardDue).toBe(25000);

    // Past manual snapshot + live current -> computes MoM delta to today
    const withPast = mergeSnapshotsWithLive(
      [{ id: 's1', month: 'Nov 2026', totalDue: 460000, loanDue: 420000, cardDue: 40000 }],
      loans,
      cards,
      refDate
    );
    expect(withPast).toHaveLength(2);
    expect(withPast[1].isLive).toBe(true);
    expect(withPast[1].momDelta).toBe(-35000);

    // Manual snapshot for current month overrides live point
    const overridden = mergeSnapshotsWithLive(
      [{ id: 's2', month: 'Dec 2026', totalDue: 410000, loanDue: 390000, cardDue: 20000 }],
      loans,
      cards,
      refDate
    );
    expect(overridden).toHaveLength(1);
    expect(overridden[0].isLive).toBeUndefined();
    expect(overridden[0].totalDue).toBe(410000);
  });

  it('auto-saves month-end snapshot without overwriting manual entries', () => {
    const loans = [{ id: 'l1', name: 'L', totalAmount: 500000, balanceAmount: 400000 }];
    const cards = [{ id: 'c1', name: 'C', totalLimit: 100000, dueAmount: 25000 }];

    // Empty account -> never auto-saves
    expect(getAutoSaveSnapshotCandidate([], [], [], new Date('2026-12-31T12:00:00Z'))).toBeNull();

    // Last day of month with no snapshot -> auto-saves Dec 2026
    const lastDay = getAutoSaveSnapshotCandidate([], loans, cards, new Date('2026-12-31T12:00:00Z'));
    expect(lastDay).toEqual({
      month: 'Dec 2026',
      loanDue: 400000,
      cardDue: 25000,
      totalDue: 425000,
    });

    // Last day of month with existing Dec 2026 snapshot -> does NOT overwrite
    expect(
      getAutoSaveSnapshotCandidate(
        [{ id: 's1', month: 'Dec 2026', totalDue: 410000 }],
        loans,
        cards,
        new Date('2026-12-31T12:00:00Z')
      )
    ).toBeNull();

    // Mid-month new account with 0 snapshots -> does NOT invent past month
    expect(getAutoSaveSnapshotCandidate([], loans, cards, new Date('2027-01-05T12:00:00Z'))).toBeNull();

    // New month with prior history -> auto-saves previous month (Dec 2026) if missing
    const newMonth = getAutoSaveSnapshotCandidate(
      [{ id: 's1', month: 'Nov 2026', totalDue: 460000 }],
      loans,
      cards,
      new Date('2027-01-02T12:00:00Z')
    );
    expect(newMonth?.month).toBe('Dec 2026');
    expect(newMonth?.totalDue).toBe(425000);
  });
});
