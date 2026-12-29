import { Check, Copy, LogOut, UserPlus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { HouseholdInfo } from '../lib/types';
import { Modal } from './ui/Modal';

interface HouseholdModalProps {
  open: boolean;
  household: HouseholdInfo | null;
  currentUserId: string;
  onClose: () => void;
  onCreate: (params: { name: string; passphrase: string }) => Promise<void>;
  onJoin: (params: { code: string; passphrase: string }) => Promise<void>;
  onLeave: () => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600';

const LABEL_CLASS =
  'mb-1.5 block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400';

export function HouseholdModal({
  open,
  household,
  currentUserId,
  onClose,
  onCreate,
  onJoin,
  onLeave,
}: HouseholdModalProps) {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    if (!household) return;
    try {
      await navigator.clipboard.writeText(household.invite_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Enter a household name.');
    if (passphrase.trim().length < 8) {
      return setError('Passphrase must be at least 8 characters.');
    }
    setBusy(true);
    setError(null);
    try {
      await onCreate({ name: name.trim(), passphrase: passphrase.trim() });
      setName('');
      setPassphrase('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create household.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return setError('Enter the invite code.');
    if (!passphrase.trim()) return setError('Enter the shared passphrase.');
    setBusy(true);
    setError(null);
    try {
      await onJoin({ code: code.trim().toUpperCase(), passphrase: passphrase.trim() });
      setCode('');
      setPassphrase('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid invite code or passphrase.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    setBusy(true);
    setError(null);
    try {
      await onLeave();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to leave household.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Shared Household"
      subtitle="Share live encrypted loans, cards, and monthly data across separate accounts"
      maxWidthClass="max-w-md"
    >
      {household ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4 dark:border-indigo-400/25 dark:bg-indigo-500/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white dark:bg-indigo-500">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {household.name}
                </p>
                <p className="text-xs text-indigo-700 dark:text-indigo-300">
                  {household.members.length}{' '}
                  {household.members.length === 1 ? 'member' : 'members'} connected
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 dark:border-white/[0.1] dark:bg-black/30">
              <div>
                <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
                  Invite Code
                </p>
                <p className="font-mono text-sm font-semibold tracking-wider text-slate-900 dark:text-white">
                  {household.invite_code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-zinc-200"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-400">
              Share this invite code and the passphrase you chose so your partner can join from{' '}
              <strong>Profile → Shared Household → Join</strong>.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
              Members
            </p>
            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-black/25">
              {household.members.map((m) => (
                <div
                  key={m.user_id}
                  className="flex items-center justify-between px-3.5 py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800 dark:text-zinc-200">
                    @{m.username || 'member'}
                    {m.user_id === currentUserId && (
                      <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-zinc-500">
                        (You)
                      </span>
                    )}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 capitalize dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-300">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleLeave()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            {busy ? 'Leaving...' : 'Leave Household'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-black/35">
            {(['create', 'join'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setError(null);
                }}
                className={`rounded-lg py-2 text-xs font-medium transition-colors ${
                  tab === t
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-white/[0.1] dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
                }`}
              >
                {t === 'create' ? 'Create Household' : 'Join with Code'}
              </button>
            ))}
          </div>

          {tab === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label htmlFor="hh-name" className={LABEL_CLASS}>
                  Household Name
                </label>
                <input
                  id="hh-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Home"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="hh-pass" className={LABEL_CLASS}>
                  Shared Invite Passphrase
                </label>
                <input
                  id="hh-pass"
                  type="password"
                  required
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={INPUT_CLASS}
                />
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-zinc-500">
                  Your partner needs both the generated invite code and this passphrase to join.
                  Your existing loans, cards, and monthly data will sync into the shared space.
                </p>
              </div>
              {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                <Users className="h-4 w-4" />
                {busy ? 'Creating...' : 'Create Shared Household'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label htmlFor="hh-code" className={LABEL_CLASS}>
                  Invite Code
                </label>
                <input
                  id="hh-code"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="PX-XXXX"
                  className={`${INPUT_CLASS} font-mono tracking-wider uppercase`}
                />
              </div>
              <div>
                <label htmlFor="hh-join-pass" className={LABEL_CLASS}>
                  Shared Passphrase
                </label>
                <input
                  id="hh-join-pass"
                  type="password"
                  required
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter shared passphrase"
                  className={INPUT_CLASS}
                />
              </div>
              {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
                {busy ? 'Joining...' : 'Join Household'}
              </button>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
