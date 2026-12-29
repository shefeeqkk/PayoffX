import {
  Camera,
  Download,
  FileSpreadsheet,
  LogOut,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { compressAvatarFile, getInitials } from '../lib/avatar';
import type { ThemeMode } from '../lib/theme';
import type { HouseholdInfo, UserProfile } from '../lib/types';
import { Modal } from './ui/Modal';

interface ProfileModalProps {
  open: boolean;
  username: string;
  profile: UserProfile | null;
  household: HouseholdInfo | null;
  theme: ThemeMode;
  canInstallPwa: boolean;
  onClose: () => void;
  onSaveProfile: (data: { displayName: string; avatarDataUrl?: string }) => Promise<void>;
  onChangeTheme: (mode: ThemeMode) => void;
  onOpenHousehold: () => void;
  onOpenSecurity: () => void;
  onExportExcel: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onInstallPwa: () => void;
  onClearAll: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  open,
  username,
  profile,
  household,
  theme,
  canInstallPwa,
  onClose,
  onSaveProfile,
  onChangeTheme,
  onOpenHousehold,
  onOpenSecurity,
  onExportExcel,
  onExport,
  onImportFile,
  onInstallPwa,
  onClearAll,
  onSignOut,
}: ProfileModalProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setDisplayName(profile?.displayName ?? '');
    setAvatarPreview(profile?.avatarDataUrl);
    setError(null);
  }, [open, profile]);

  const handleAvatarChange = async (file: File) => {
    setError(null);
    try {
      const compressed = await compressAvatarFile(file, 160);
      setAvatarPreview(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        avatarDataUrl: avatarPreview,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = getInitials(displayName || profile?.displayName || '', username);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Profile & Settings"
      subtitle="Manage your account details, appearance, and backups"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-6">
        {/* Account Profile Card */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-black/30"
        >
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile picture"
                  className="h-16 w-16 rounded-full border border-slate-200 object-cover dark:border-white/[0.15]"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-indigo-200 bg-indigo-100 text-lg font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-indigo-200">
                  {initials}
                </div>
              )}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Upload profile photo"
                className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-white bg-indigo-600 text-white shadow-sm transition-colors hover:bg-indigo-500 dark:border-[#121215] dark:bg-indigo-500"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleAvatarChange(file);
                  e.target.value = '';
                }}
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <label
                htmlFor="profile-display-name"
                className="block text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
              >
                Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                maxLength={48}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600"
              />
              <div className="flex items-center justify-between pt-0.5">
                <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                  @{username}
                </span>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={() => setAvatarPreview(undefined)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                  >
                    <X className="h-3 w-3" />
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        {/* Appearance */}
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
            Appearance
          </p>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-black/30">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-white/10 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>

        {/* Settings & Data */}
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400">
            Account &amp; Data
          </p>
          <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-black/25">
            {canInstallPwa && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInstallPwa();
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-indigo-700 transition-colors hover:bg-indigo-50/70 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
              >
                <Smartphone className="h-4 w-4" />
                <span className="flex-1 font-medium">Install PayoffX App</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenHousehold();
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.04]"
            >
              <Users className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              <span className="flex-1">Shared Household</span>
              <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                {household ? household.name : 'Set up'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSecurity();
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.04]"
            >
              <ShieldCheck className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="flex-1">Security &amp; 2FA</span>
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-emerald-700 transition-colors hover:bg-emerald-50/70 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span className="flex-1 font-medium">Export Report (Excel .xlsx)</span>
            </button>
            <button
              type="button"
              onClick={onExport}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.04]"
            >
              <Download className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="flex-1">Export Backup (JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-white/[0.04]"
            >
              <Upload className="h-4 w-4 text-slate-400 dark:text-zinc-400" />
              <span className="flex-1">Import Backup (JSON)</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportFile(file);
                  onClose();
                }
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => {
                onClose();
                onClearAll();
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-4 w-4" />
              <span className="flex-1">Clear All Data</span>
            </button>
          </div>
        </div>

        {/* Sign Out */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSignOut();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/[0.1]"
        >
          <LogOut className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
          Sign Out
        </button>
      </div>
    </Modal>
  );
}
