import { AlertTriangle, KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  formatINR,
  MONTH_NAMES,
  parseMonthYearParts,
  parsePositiveNumber,
} from '../lib/format';
import { getSupabaseClient } from '../lib/supabase';
import type { CreditCard, MonthlySnapshot, TermLoan } from '../lib/types';
import { Modal } from './ui/Modal';

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-indigo-400/60 dark:focus:bg-black/40 dark:focus:ring-indigo-500/25';

const LABEL_CLASS =
  'mb-1.5 block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400';

/* ── Loan Create / Edit Modal ───────────────────────────────────────── */

export function LoanFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: TermLoan | null;
  onClose: () => void;
  onSave: (data: { name: string; totalAmount: number; balanceAmount: number }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [balanceAmount, setBalanceAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setTotalAmount(initial ? String(initial.totalAmount) : '');
    setBalanceAmount(initial ? String(initial.balanceAmount) : '');
    setError(null);
  }, [open, initial]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const total = parsePositiveNumber(totalAmount);
    const balance = parsePositiveNumber(balanceAmount);

    if (!trimmed) return setError('Enter a loan account name.');
    if (!Number.isFinite(total) || total <= 0) return setError('Enter a valid principal amount.');
    if (!Number.isFinite(balance) || balance < 0) return setError('Enter a valid balance due.');

    setBusy(true);
    setError(null);
    try {
      await onSave({ name: trimmed, totalAmount: total, balanceAmount: balance });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save loan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Term Loan' : 'Add Term Loan'}
      subtitle="Saved securely and encrypted on your device"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="loan-name" className={LABEL_CLASS}>
            Account Name
          </label>
          <input
            id="loan-name"
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Loan account label"
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="loan-principal" className={LABEL_CLASS}>
              Principal (₹)
            </label>
            <input
              id="loan-principal"
              type="text"
              inputMode="numeric"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="loan-balance" className={LABEL_CLASS}>
              Balance Due (₹)
            </label>
            <input
              id="loan-balance"
              type="text"
              inputMode="numeric"
              required
              value={balanceAmount}
              onChange={(e) => setBalanceAmount(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
        </div>
        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-50"
          >
            {busy ? 'Encrypting...' : initial ? 'Save Changes' : 'Add Loan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Credit Card Create / Edit Modal ────────────────────────────────── */

export function CardFormModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: CreditCard | null;
  onClose: () => void;
  onSave: (data: { name: string; totalLimit: number; dueAmount: number }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [totalLimit, setTotalLimit] = useState('');
  const [currentLimit, setCurrentLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setTotalLimit(initial ? String(initial.totalLimit) : '');
    setCurrentLimit(
      initial ? String(Math.max(0, initial.totalLimit - initial.dueAmount)) : ''
    );
    setError(null);
  }, [open, initial]);

  const parsedTotal = parsePositiveNumber(totalLimit);
  const parsedCurrent = parsePositiveNumber(currentLimit);
  const hasPreview =
    Number.isFinite(parsedTotal) &&
    parsedTotal > 0 &&
    Number.isFinite(parsedCurrent) &&
    parsedCurrent >= 0;
  const calculatedDue = hasPreview ? Math.max(0, parsedTotal - parsedCurrent) : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const total = parsePositiveNumber(totalLimit);
    const available = parsePositiveNumber(currentLimit);

    if (!trimmed) return setError('Enter a credit card name.');
    if (!Number.isFinite(total) || total <= 0) return setError('Enter a valid total credit limit.');
    if (!Number.isFinite(available) || available < 0) {
      return setError('Enter a valid current available limit.');
    }
    if (available > total) {
      return setError('Current limit cannot exceed total limit.');
    }

    const due = Math.max(0, total - available);

    setBusy(true);
    setError(null);
    try {
      await onSave({ name: trimmed, totalLimit: total, dueAmount: due });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save card.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Credit Card' : 'Add Credit Card'}
      subtitle="Saved securely and encrypted on your device"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="card-name" className={LABEL_CLASS}>
            Card Name
          </label>
          <input
            id="card-name"
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Credit card label"
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="card-limit" className={LABEL_CLASS}>
              Total Limit (₹)
            </label>
            <input
              id="card-limit"
              type="text"
              inputMode="numeric"
              required
              value={totalLimit}
              onChange={(e) => setTotalLimit(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="card-current-limit" className={LABEL_CLASS}>
              Current Limit (₹)
            </label>
            <input
              id="card-current-limit"
              type="text"
              inputMode="numeric"
              required
              value={currentLimit}
              onChange={(e) => setCurrentLimit(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-black/30">
          <span className="text-slate-500 dark:text-zinc-400">Calculated Due (Total − Current)</span>
          <span className="font-mono text-sm font-semibold text-amber-700 tabular-nums dark:text-amber-300">
            {formatINR(calculatedDue)}
          </span>
        </div>
        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {busy ? 'Saving...' : initial ? 'Save Changes' : 'Add Card'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Monthly Snapshot Create / Edit Modal ───────────────────────────── */

export function SnapshotFormModal({
  open,
  initial,
  suggestedLoanDue,
  suggestedCardDue,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: MonthlySnapshot | null;
  suggestedLoanDue: number;
  suggestedCardDue: number;
  onClose: () => void;
  onSave: (data: {
    month: string;
    totalDue: number;
    loanDue: number;
    cardDue: number;
  }) => Promise<void>;
}) {
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);

  const [monthIndex, setMonthIndex] = useState(new Date().getMonth());
  const [year, setYear] = useState(currentYear);
  const [loanDue, setLoanDue] = useState('');
  const [cardDue, setCardDue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const parts = parseMonthYearParts(initial?.month);
    setMonthIndex(parts.monthIndex);
    setYear(parts.year);

    if (initial) {
      const hasBreakdown =
        typeof initial.loanDue === 'number' || typeof initial.cardDue === 'number';
      setLoanDue(String(hasBreakdown ? (initial.loanDue ?? 0) : initial.totalDue));
      setCardDue(String(hasBreakdown ? (initial.cardDue ?? 0) : 0));
    } else {
      setLoanDue(suggestedLoanDue > 0 ? String(suggestedLoanDue) : '0');
      setCardDue(suggestedCardDue > 0 ? String(suggestedCardDue) : '0');
    }
    setError(null);
  }, [open, initial, suggestedLoanDue, suggestedCardDue]);

  const parsedLoan = parsePositiveNumber(loanDue);
  const parsedCard = parsePositiveNumber(cardDue);
  const safeLoan = Number.isFinite(parsedLoan) ? parsedLoan : 0;
  const safeCard = Number.isFinite(parsedCard) ? parsedCard : 0;
  const combinedTotal = safeLoan + safeCard;

  const handleUseCurrent = () => {
    setLoanDue(String(Math.max(0, Math.round(suggestedLoanDue))));
    setCardDue(String(Math.max(0, Math.round(suggestedCardDue))));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedLoan) || parsedLoan < 0) {
      return setError('Enter a valid loan due amount.');
    }
    if (!Number.isFinite(parsedCard) || parsedCard < 0) {
      return setError('Enter a valid card due amount.');
    }

    const label = `${MONTH_NAMES[monthIndex]} ${year}`;
    setBusy(true);
    setError(null);
    try {
      await onSave({
        month: label,
        loanDue: parsedLoan,
        cardDue: parsedCard,
        totalDue: parsedLoan + parsedCard,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save snapshot.');
    } finally {
      setBusy(false);
    }
  };

  const ensureYearInOptions = yearOptions.includes(year)
    ? yearOptions
    : [...yearOptions, year].sort((a, b) => a - b);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Monthly Snapshot' : 'Log Monthly Snapshot'}
      subtitle="Track separate loan and card dues alongside your combined total"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="snap-month-select" className={LABEL_CLASS}>
              Month
            </label>
            <select
              id="snap-month-select"
              value={monthIndex}
              onChange={(e) => setMonthIndex(Number(e.target.value))}
              className={INPUT_CLASS}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="snap-year-select" className={LABEL_CLASS}>
              Year
            </label>
            <select
              id="snap-year-select"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            >
              {ensureYearInOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
            Balance Breakdown
          </span>
          {(suggestedLoanDue > 0 || suggestedCardDue > 0) && (
            <button
              type="button"
              onClick={handleUseCurrent}
              className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
            >
              Use Current Balances
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="snap-loan-due" className={LABEL_CLASS}>
              Loan Due (₹)
            </label>
            <input
              id="snap-loan-due"
              type="text"
              inputMode="numeric"
              required
              value={loanDue}
              onChange={(e) => setLoanDue(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="snap-card-due" className={LABEL_CLASS}>
              Card Due (₹)
            </label>
            <input
              id="snap-card-due"
              type="text"
              inputMode="numeric"
              required
              value={cardDue}
              onChange={(e) => setCardDue(e.target.value)}
              placeholder="0"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <span className="text-xs font-medium text-emerald-800 dark:text-emerald-200">
            Combined Total Due
          </span>
          <span className="font-mono text-base font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
            {formatINR(combinedTotal)}
          </span>
        </div>

        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            {busy ? 'Saving...' : initial ? 'Update Snapshot' : 'Log Snapshot'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Update Credit Card Available Limit Modal ───────────────────────── */

export function UpdateAvailableLimitModal({
  open,
  card,
  onClose,
  onConfirm,
}: {
  open: boolean;
  card: CreditCard | null;
  onClose: () => void;
  onConfirm: (availableLimit: number) => Promise<void>;
}) {
  const [rawLimit, setRawLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !card) return;
    setRawLimit(String(Math.max(0, card.totalLimit - card.dueAmount)));
    setError(null);
  }, [open, card]);

  const parsedAvailable = parsePositiveNumber(rawLimit);
  const totalLimit = card?.totalLimit ?? 0;
  const hasPreview = Number.isFinite(parsedAvailable) && parsedAvailable >= 0 && totalLimit > 0;
  const calculatedDue = hasPreview ? Math.max(0, totalLimit - Math.min(totalLimit, parsedAvailable)) : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!card) return;
    if (!Number.isFinite(parsedAvailable) || parsedAvailable < 0) {
      return setError('Enter a valid available limit.');
    }
    if (parsedAvailable > card.totalLimit) {
      return setError(`Available limit cannot exceed total limit (${formatINR(card.totalLimit)}).`);
    }

    setBusy(true);
    setError(null);
    try {
      await onConfirm(parsedAvailable);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update available limit.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update Available Limit"
      subtitle={card ? `${card.name} · Total limit ${formatINR(card.totalLimit)}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="update-avail-limit"
              className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
            >
              Available Limit (₹)
            </label>
            {card && (
              <button
                type="button"
                onClick={() => setRawLimit(String(card.totalLimit))}
                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
              >
                Full Limit (₹0 Due)
              </button>
            )}
          </div>
          <input
            id="update-avail-limit"
            type="text"
            inputMode="numeric"
            required
            autoFocus
            value={rawLimit}
            onChange={(e) => setRawLimit(e.target.value)}
            placeholder="0"
            className={`${INPUT_CLASS} font-mono text-base tabular-nums`}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-black/30">
          <span className="text-slate-500 dark:text-zinc-400">New Calculated Due</span>
          <span className="font-mono text-sm font-semibold text-amber-700 tabular-nums dark:text-amber-300">
            {formatINR(calculatedDue)}
          </span>
        </div>

        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Update Limit'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Amount Adjustment Modal (Loan Payment / Card Pay Bill / Add Spend) */

export function AmountActionModal({
  open,
  title,
  subtitle,
  amountLabel,
  submitLabel,
  accentClass,
  fillAmount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  amountLabel: string;
  submitLabel: string;
  accentClass: string;
  fillAmount?: number;
  onClose: () => void;
  onConfirm: (amount: number) => Promise<void>;
}) {
  const [rawAmount, setRawAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRawAmount('');
    setError(null);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = parsePositiveNumber(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return setError('Enter an amount greater than ₹0.');
    }

    setBusy(true);
    setError(null);
    try {
      await onConfirm(amount);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to apply update.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="action-amount" className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              {amountLabel}
            </label>
            {typeof fillAmount === 'number' && fillAmount > 0 && (
              <button
                type="button"
                onClick={() => setRawAmount(String(fillAmount))}
                className="rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300 hover:bg-emerald-500/20"
              >
                Fill Full Due ({formatINR(fillAmount)})
              </button>
            )}
          </div>
          <input
            id="action-amount"
            type="text"
            inputMode="numeric"
            required
            autoFocus
            value={rawAmount}
            onChange={(e) => setRawAmount(e.target.value)}
            placeholder="0"
            className={`${INPUT_CLASS} font-mono text-base tabular-nums`}
          />
        </div>
        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${accentClass}`}
          >
            {busy ? 'Syncing...' : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Destructive Confirmation Modal ─────────────────────────────────── */

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
          <span>{description}</span>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-medium text-white hover:bg-rose-400 disabled:opacity-50"
          >
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ── Security Settings Modal (Optional TOTP 2FA) ────────────────────── */

export function SecurityModal({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (title: string, tone: 'success' | 'error' | 'info') => void;
}) {
  const [loading, setLoading] = useState(false);
  const [factors, setFactors] = useState<Array<{ id: string; friendly_name?: string; status: string }>>([]);
  const [enrollData, setEnrollData] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadFactors = async () => {
    setLoading(true);
    setError(null);
    try {
      const sb = getSupabaseClient();
      const { data, error: err } = await sb.auth.mfa.listFactors();
      if (err) throw err;
      setFactors(data?.totp ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load MFA status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setEnrollData(null);
    setVerifyCode('');
    void loadFactors();
  }, [open]);

  const handleStartEnroll = async () => {
    setLoading(true);
    setError(null);
    try {
      const sb = getSupabaseClient();
      const { data, error: err } = await sb.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'PayoffX Authenticator',
      });
      if (err || !data) throw err ?? new Error('Unable to start 2FA enrollment.');
      setEnrollData({
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enroll TOTP factor.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEnroll = async (e: FormEvent) => {
    e.preventDefault();
    if (!enrollData) return;
    setLoading(true);
    setError(null);
    try {
      const sb = getSupabaseClient();
      const { data: challenge, error: chErr } = await sb.auth.mfa.challenge({
        factorId: enrollData.factorId,
      });
      if (chErr || !challenge) throw chErr ?? new Error('Challenge failed.');

      const { error: verErr } = await sb.auth.mfa.verify({
        factorId: enrollData.factorId,
        challengeId: challenge.id,
        code: verifyCode.trim(),
      });
      if (verErr) throw verErr;

      setEnrollData(null);
      setVerifyCode('');
      onNotify('Authenticator 2FA enabled', 'success');
      await loadFactors();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setLoading(true);
    setError(null);
    try {
      const sb = getSupabaseClient();
      const { error: err } = await sb.auth.mfa.unenroll({ factorId });
      if (err) throw err;
      onNotify('Authenticator 2FA removed', 'info');
      await loadFactors();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove 2FA factor.');
    } finally {
      setLoading(false);
    }
  };

  const verifiedFactor = factors.find((f) => f.status === 'verified');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Security & 2FA Settings"
      subtitle="Add an extra layer of protection with an authenticator app"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-black/30">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                  verifiedFactor
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400'
                }`}
              >
                {verifiedFactor ? <ShieldCheck className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Authenticator App (TOTP)
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {verifiedFactor ? 'Enabled for this account' : 'Not configured'}
                </p>
              </div>
            </div>
            {verifiedFactor ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleUnenroll(verifiedFactor.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
              >
                <ShieldOff className="h-3.5 w-3.5" />
                Disable
              </button>
            ) : (
              !enrollData && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleStartEnroll()}
                  className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-50"
                >
                  Enable 2FA
                </button>
              )
            )}
          </div>
        </div>

        {enrollData && (
          <form
            onSubmit={handleVerifyEnroll}
            className="space-y-4 rounded-xl border border-indigo-400/20 bg-indigo-500/5 p-4"
          >
            <p className="text-xs text-zinc-300">
              Scan this QR code with your authenticator app, or enter the secret key manually:
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <img
                src={enrollData.qrCode}
                alt="TOTP QR code"
                className="h-32 w-32 rounded-lg border border-white/[0.1] bg-white p-1.5"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
                  Manual Secret
                </p>
                <code className="block break-all rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-2 font-mono text-xs text-indigo-200">
                  {enrollData.secret}
                </code>
              </div>
            </div>
            <div>
              <label htmlFor="mfa-enroll-code" className={LABEL_CLASS}>
                Enter 6-digit verification code
              </label>
              <input
                id="mfa-enroll-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className={`${INPUT_CLASS} text-center font-mono text-lg tracking-[0.3em]`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEnrollData(null)}
                className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || verifyCode.length !== 6}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                Verify &amp; Activate
              </button>
            </div>
          </form>
        )}

        {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}

        <p className="text-[11px] leading-relaxed text-zinc-500">
          Your account also locks automatically after 10 minutes of inactivity to keep your
          financial details private.
        </p>
      </div>
    </Modal>
  );
}
