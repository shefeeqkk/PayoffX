import {
  Camera,
  Check,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { compressAvatarFile } from '../lib/avatar';
import type { HouseholdInfo } from '../lib/types';
import { DesignationPicker } from './ui/DesignationPicker';
import { Modal } from './ui/Modal';

interface HouseholdModalProps {
  open: boolean;
  household: HouseholdInfo | null;
  currentUserId: string;
  onClose: () => void;
  onCreate: (params: { name: string; passphrase: string }) => Promise<void>;
  onJoin: (params: { code: string; passphrase: string; designation: string }) => Promise<void>;
  onUpdateDetails: (params: { name: string; avatar_data_url?: string | null }) => Promise<void>;
  onUpdateMemberDesignation: (params: { userId: string; designation: string }) => Promise<void>;
  onRemoveMember: (userId: string, username: string) => Promise<void>;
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
  onUpdateDetails,
  onUpdateMemberDesignation,
  onRemoveMember,
  onLeave,
}: HouseholdModalProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [joinDesignation, setJoinDesignation] = useState('Spouse');

  // Owner editing household details
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState<string | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);

  // Owner editing member designation
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingDesignation, setEditingDesignation] = useState('');

  // Confirmation states
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState<{
    userId: string;
    username: string;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isOwner = household?.role === 'owner';

  useEffect(() => {
    if (!open || !household) return;
    setEditName(household.name);
    setEditAvatar(household.avatar_data_url ?? null);
    setEditingMemberId(null);
    setConfirmLeave(false);
    setConfirmRemoveMember(null);
    setError(null);
  }, [open, household]);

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

  const handleHouseholdAvatarChange = async (file: File) => {
    setError(null);
    try {
      const compressed = await compressAvatarFile(file, 160);
      setEditAvatar(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSaveDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return setError('Enter a household name.');
    setSavingDetails(true);
    setError(null);
    try {
      await onUpdateDetails({
        name: editName.trim(),
        avatar_data_url: editAvatar,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update household.');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleSaveMemberDesignation = async (userId: string) => {
    setBusy(true);
    setError(null);
    try {
      await onUpdateMemberDesignation({
        userId,
        designation: editingDesignation.trim() || 'Member',
      });
      setEditingMemberId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update designation.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (userId: string, username: string) => {
    setBusy(true);
    setError(null);
    try {
      await onRemoveMember(userId, username);
      setConfirmRemoveMember(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove member.');
    } finally {
      setBusy(false);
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
      await onJoin({
        code: code.trim().toUpperCase(),
        passphrase: passphrase.trim(),
        designation: joinDesignation.trim() || 'Member',
      });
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

  const detailsDirty =
    Boolean(household) &&
    (editName.trim() !== household?.name ||
      (editAvatar ?? null) !== (household?.avatar_data_url ?? null));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Shared Household"
      subtitle="Share live encrypted loans, cards, and monthly data across separate accounts"
      maxWidthClass="max-w-lg"
    >
      {household ? (
        <div className="space-y-5">
          {/* Household Identity (Owner can edit Name & Photo) */}
          <form
            onSubmit={handleSaveDetails}
            className="space-y-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4 dark:border-indigo-400/25 dark:bg-indigo-500/10"
          >
            <div className="flex items-center gap-3.5">
              <div className="relative shrink-0">
                {editAvatar ? (
                  <img
                    src={editAvatar}
                    alt={household.name}
                    className="h-14 w-14 rounded-2xl border border-indigo-200 object-cover dark:border-white/[0.15]"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white dark:bg-indigo-500">
                    <Users className="h-6 w-6" />
                  </div>
                )}
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      aria-label="Upload household photo"
                      className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-indigo-600 text-white shadow-sm hover:bg-indigo-500 dark:border-[#121215]"
                    >
                      <Camera className="h-3 w-3" />
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleHouseholdAvatarChange(file);
                        e.target.value = '';
                      }}
                    />
                  </>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                {isOwner ? (
                  <>
                    <input
                      type="text"
                      maxLength={40}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Household name"
                      className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.12] dark:bg-black/35 dark:text-white"
                    />
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-indigo-700 dark:text-indigo-300">
                        {household.members.length}{' '}
                        {household.members.length === 1 ? 'member' : 'members'}
                      </span>
                      {editAvatar && (
                        <button
                          type="button"
                          onClick={() => setEditAvatar(null)}
                          className="inline-flex items-center gap-0.5 text-rose-600 hover:underline dark:text-rose-400"
                        >
                          <X className="h-3 w-3" />
                          Remove photo
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {household.name}
                    </p>
                    <p className="text-xs text-indigo-700 dark:text-indigo-300">
                      {household.members.length}{' '}
                      {household.members.length === 1 ? 'member' : 'members'} connected
                    </p>
                  </>
                )}
              </div>
            </div>

            {isOwner && detailsDirty && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingDetails}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {savingDetails ? 'Saving...' : 'Save Household'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 dark:border-white/[0.1] dark:bg-black/30">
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
          </form>

          {/* Members list with Owner privileges */}
          <div className="space-y-2">
            <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
              Members
            </p>
            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-black/25">
              {household.members.map((m) => {
                const isSelf = m.user_id === currentUserId;
                const isEditing = editingMemberId === m.user_id;
                return (
                  <div key={m.user_id} className="space-y-2.5 px-3.5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-medium text-slate-800 dark:text-zinc-200">
                            @{m.username || 'member'}
                          </span>
                          {isSelf && (
                            <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                              (You)
                            </span>
                          )}
                          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                            {m.designation || (m.role === 'owner' ? 'Owner' : 'Member')}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingMemberId(null);
                              } else {
                                setEditingMemberId(m.user_id);
                                setEditingDesignation(
                                  m.designation || (m.role === 'owner' ? 'Owner' : 'Member')
                                );
                              }
                            }}
                            aria-label={`Edit designation for ${m.username}`}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {isOwner && !isSelf && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              setConfirmRemoveMember({ userId: m.user_id, username: m.username })
                            }
                            aria-label={`Remove ${m.username}`}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {confirmRemoveMember?.userId === m.user_id && (
                      <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                        <p className="font-medium">
                          Remove <strong>@{m.username}</strong> from {household.name}?
                        </p>
                        <p className="text-[11px] leading-relaxed text-rose-700/90 dark:text-rose-200/80">
                          They will lose access to all shared loans, credit cards, and monthly data
                          unless they rejoin with the invite code and passphrase.
                        </p>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveMember(null)}
                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleRemove(m.user_id, m.username)}
                            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-500 disabled:opacity-50"
                          >
                            {busy ? 'Removing...' : 'Confirm Remove'}
                          </button>
                        </div>
                      </div>
                    )}

                    {isEditing && (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-white/[0.08] dark:bg-black/30">
                        <DesignationPicker
                          label="Change Designation"
                          value={editingDesignation}
                          onChange={setEditingDesignation}
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingMemberId(null)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleSaveMemberDesignation(m.user_id)}
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}

          {confirmLeave ? (
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
              <p className="font-semibold">
                Are you sure you want to leave {household.name}?
              </p>
              <p className="leading-relaxed text-rose-800/90 dark:text-rose-200/85">
                {isOwner
                  ? 'Warning: You are the owner. Leaving removes your access to this shared household, and you will switch back to your personal space. Export a backup first if needed.'
                  : 'You will immediately lose access to all shared loans, credit cards, and monthly snapshots, and switch back to your personal space. You can rejoin later with the invite code and passphrase.'}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmLeave(false)}
                  className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleLeave()}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  {busy ? 'Leaving...' : 'Yes, Leave Household'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmLeave(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave Household
            </button>
          )}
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
                <div className="relative">
                  <input
                    id="hh-pass"
                    type={showPassphrase ? 'text' : 'password'}
                    required
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassphrase((v) => !v)}
                    aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  >
                    {showPassphrase ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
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
                <div className="relative">
                  <input
                    id="hh-join-pass"
                    type={showPassphrase ? 'text' : 'password'}
                    required
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter shared passphrase"
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassphrase((v) => !v)}
                    aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  >
                    {showPassphrase ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <DesignationPicker
                label="Your Designation"
                value={joinDesignation}
                onChange={setJoinDesignation}
              />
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
