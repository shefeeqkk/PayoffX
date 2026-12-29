import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Users,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createKeyCheckToken,
  deriveVaultKey,
  generateSaltBase64,
  verifyKeyCheckToken,
} from '../lib/crypto';
import {
  evaluatePasswordStrength,
  isValidUsername,
  normalizeUsername,
  usernameToInternalEmail,
} from '../lib/format';
import {
  fetchVaultProfile,
  getSupabaseClient,
  insertVaultProfile,
  isSupabaseConfigured,
} from '../lib/supabase';
import type { ThemeMode } from '../lib/theme';
import { DesignationPicker } from './ui/DesignationPicker';
import { PayoffXLogo } from './ui/PayoffXLogo';
import { SpotlightCard } from './ui/SpotlightCard';
import { ThemeToggle } from './ui/ThemeToggle';

export interface PendingJoinHousehold {
  code: string;
  passphrase: string;
  designation: string;
}

interface AuthGateProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUnlocked: (payload: {
    userId: string;
    username: string;
    cryptoKey: CryptoKey;
    isNewVault: boolean;
    pendingJoinHousehold?: PendingJoinHousehold;
  }) => void;
}

type AuthMode = 'signin' | 'signup';

const GENERIC_AUTH_ERROR = 'Invalid username or password. Please try again.';

export function AuthGate({ theme, onToggleTheme, onUnlocked }: AuthGateProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [usernameInput, setUsernameInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Optional join household during Create Account
  const [joinOpen, setJoinOpen] = useState(false);
  const [hhCode, setHhCode] = useState('');
  const [hhPassphrase, setHhPassphrase] = useState('');
  const [showHhPassphrase, setShowHhPassphrase] = useState(false);
  const [hhDesignation, setHhDesignation] = useState('Spouse');

  // Optional TOTP MFA challenge state
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [pendingUsername, setPendingUsername] = useState<string | null>(null);
  const [pendingPassword, setPendingPassword] = useState<string>('');

  const strength = evaluatePasswordStrength(password);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setPassword('');
    setConfirmPassword('');
    setJoinOpen(false);
    setHhCode('');
    setHhPassphrase('');
    setMfaRequired(false);
    setMfaCode('');
  };

  const completeProfileUnlock = async (
    userId: string,
    rawUsername: string,
    rawPassword: string
  ) => {
    const profile = await fetchVaultProfile(userId);
    if (!profile) {
      await getSupabaseClient().auth.signOut();
      setErrorMsg(GENERIC_AUTH_ERROR);
      return;
    }

    const derivedKey = await deriveVaultKey(rawPassword, profile.kdf_salt);
    const valid = await verifyKeyCheckToken(
      derivedKey,
      profile.key_check_cipher,
      profile.key_check_iv
    );

    if (!valid) {
      await getSupabaseClient().auth.signOut();
      setErrorMsg(GENERIC_AUTH_ERROR);
      return;
    }

    setPassword('');
    setPendingPassword('');
    onUnlocked({
      userId,
      username: profile.username || rawUsername,
      cryptoKey: derivedKey,
      isNewVault: false,
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg('Service is temporarily unavailable. Please try again later.');
      return;
    }

    const normalized = normalizeUsername(usernameInput);
    if (!isValidUsername(normalized)) {
      setErrorMsg(
        mode === 'signup'
          ? 'Username must be 3–24 lowercase letters, numbers, dots, underscores, or hyphens.'
          : GENERIC_AUTH_ERROR
      );
      return;
    }

    const email = usernameToInternalEmail(normalized);
    const sb = getSupabaseClient();

    if (mode === 'signup') {
      if (!strength.meetsMinimum) {
        setErrorMsg('Password must be at least 12 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error || !data.user) {
          setErrorMsg(
            error?.message?.toLowerCase().includes('already')
              ? 'An account with this username already exists. Try another username.'
              : error?.message ?? 'Unable to create account. Please try again.'
          );
          return;
        }

        if (!data.session) {
          setErrorMsg(
            'Email confirmation is enabled in your project settings. Disable "Confirm email" to continue.'
          );
          return;
        }

        const kdfSalt = generateSaltBase64();
        const cryptoKey = await deriveVaultKey(password, kdfSalt);
        const { key_check_cipher, key_check_iv } = await createKeyCheckToken(cryptoKey);

        await insertVaultProfile({
          user_id: data.user.id,
          username: normalized,
          kdf_salt: kdfSalt,
          key_check_cipher,
          key_check_iv,
        });

        setPassword('');
        setConfirmPassword('');
        const pendingJoin =
          joinOpen && hhCode.trim() && hhPassphrase.trim()
            ? {
                code: hhCode.trim().toUpperCase(),
                passphrase: hhPassphrase.trim(),
                designation: hhDesignation.trim() || 'Member',
              }
            : undefined;
        onUnlocked({
          userId: data.user.id,
          username: normalized,
          cryptoKey,
          isNewVault: true,
          pendingJoinHousehold: pendingJoin,
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to create your account.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Sign In mode
    setSubmitting(true);
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setErrorMsg(GENERIC_AUTH_ERROR);
        return;
      }

      // Check if user has a verified TOTP factor requiring step-up verification
      const { data: aalData } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData && aalData.nextLevel === 'aal2' && aalData.currentLevel !== 'aal2') {
        const { data: factors } = await sb.auth.mfa.listFactors();
        const totpFactor = factors?.totp?.find((f) => f.status === 'verified');
        if (totpFactor) {
          setMfaFactorId(totpFactor.id);
          setPendingUserId(data.user.id);
          setPendingUsername(normalized);
          setPendingPassword(password);
          setMfaRequired(true);
          return;
        }
      }

      await completeProfileUnlock(data.user.id, normalized, password);
    } catch {
      setErrorMsg(GENERIC_AUTH_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfaSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!mfaFactorId || !pendingUserId || !pendingUsername) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const sb = getSupabaseClient();
      const { data: challenge, error: chErr } = await sb.auth.mfa.challenge({
        factorId: mfaFactorId,
      });
      if (chErr || !challenge) {
        setErrorMsg('Unable to start authenticator challenge.');
        return;
      }

      const { error: verErr } = await sb.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });
      if (verErr) {
        setErrorMsg('Invalid verification code. Please try again.');
        return;
      }

      await completeProfileUnlock(pendingUserId, pendingUsername, pendingPassword);
    } catch {
      setErrorMsg('Verification failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const strengthBarColor =
    strength.score <= 1
      ? 'bg-rose-500'
      : strength.score === 2
        ? 'bg-amber-400'
        : strength.score === 3
          ? 'bg-sky-400'
          : 'bg-emerald-400';

  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="fixed top-4 right-4 z-20 sm:top-6 sm:right-6">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        {/* Brand header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center">
            <PayoffXLogo className="h-14 w-14 rounded-2xl shadow-[0_8px_32px_rgba(99,102,241,0.2)]" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            PayoffX
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400">
            Track loans, credit cards, and payoff progress in one place.
          </p>
        </div>

        <SpotlightCard tone="indigo" className="p-6 sm:p-7">
          {!mfaRequired ? (
            <>
              {/* Mode switcher */}
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-black/35">
                {(['signin', 'signup'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => switchMode(tab)}
                      className={`relative rounded-lg py-2 text-sm font-medium transition-colors ${
                        active
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="authModePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg border border-slate-200/80 bg-white shadow-xs dark:border-white/[0.1] dark:bg-white/[0.08] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === 'signin' ? 'Sign In' : 'Create Account'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="vault-username"
                    className="mb-1.5 block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
                  >
                    Username
                  </label>
                  <input
                    id="vault-username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="lowercase letters, numbers, . _ -"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-indigo-400/60 dark:focus:bg-black/40 dark:focus:ring-indigo-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vault-password"
                    className="mb-1.5 block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="vault-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Minimum 12 characters' : 'Enter your password'}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-indigo-400/60 dark:focus:bg-black/40 dark:focus:ring-indigo-500/25"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {mode === 'signup' && password.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-zinc-500">Password strength</span>
                        <span className="font-medium text-slate-700 dark:text-zinc-300">
                          {strength.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((segment) => (
                          <div
                            key={segment}
                            className={`h-1 rounded-full transition-colors duration-200 ${
                              strength.score >= segment
                                ? strengthBarColor
                                : 'bg-slate-200 dark:bg-white/[0.08]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {mode === 'signup' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div>
                        <label
                          htmlFor="vault-confirm-password"
                          className="mb-1.5 block text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
                        >
                          Confirm Password
                        </label>
                        <input
                          id="vault-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter your password"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-indigo-400/60 dark:focus:bg-black/40 dark:focus:ring-indigo-500/25"
                        />
                      </div>

                      {/* Optional Join Household */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-white/[0.08] dark:bg-black/25">
                        <button
                          type="button"
                          onClick={() => setJoinOpen((v) => !v)}
                          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 dark:text-zinc-200"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Users className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                            Join a household?{' '}
                            <span className="font-normal text-slate-400 dark:text-zinc-500">
                              (Optional)
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-400 transition-transform ${
                              joinOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {joinOpen && (
                          <div className="space-y-3 border-t border-slate-200 px-3.5 py-3 dark:border-white/[0.08]">
                            <div>
                              <label
                                htmlFor="signup-hh-code"
                                className="mb-1 block text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
                              >
                                Invite Code
                              </label>
                              <input
                                id="signup-hh-code"
                                type="text"
                                value={hhCode}
                                onChange={(e) => setHhCode(e.target.value.toUpperCase())}
                                placeholder="PX-XXXX"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs tracking-wider text-slate-900 uppercase placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="signup-hh-pass"
                                className="mb-1 block text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-zinc-400"
                              >
                                Shared Passphrase
                              </label>
                              <div className="relative">
                                <input
                                  id="signup-hh-pass"
                                  type={showHhPassphrase ? 'text' : 'password'}
                                  value={hhPassphrase}
                                  onChange={(e) => setHhPassphrase(e.target.value)}
                                  placeholder="Enter shared passphrase"
                                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowHhPassphrase((v) => !v)}
                                  aria-label={showHhPassphrase ? 'Hide passphrase' : 'Show passphrase'}
                                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                                >
                                  {showHhPassphrase ? (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <DesignationPicker
                              label="Your Designation"
                              value={hhDesignation}
                              onChange={setHhDesignation}
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !isSupabaseConfigured}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_rgba(79,70,229,0.28)] transition-all hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:shadow-[0_0_24px_rgba(99,102,241,0.35)] dark:hover:bg-indigo-400"
                >
                  {submitting ? (
                    <span>Unlocking your account...</span>
                  ) : (
                    <>
                      <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {mode === 'signup' && (
                <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-zinc-400">
                  Your data is encrypted using your password before it leaves this device. PayoffX
                  cannot recover a forgotten password—keep it safe and export backups regularly.
                </p>
              )}
            </>
          ) : (
            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-400/25 dark:bg-indigo-500/15">
                  <KeyRound className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Authenticator Check
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Enter the 6-digit TOTP code for{' '}
                    <span className="font-medium text-slate-800 dark:text-zinc-200">
                      {pendingUsername}
                    </span>
                  </p>
                </div>
              </div>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                autoFocus
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-xl tracking-[0.35em] text-slate-900 placeholder:text-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.1] dark:bg-black/40 dark:text-white dark:placeholder:text-zinc-600 dark:focus:border-indigo-400/60 dark:focus:ring-indigo-500/25"
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.07]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || mfaCode.length !== 6}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  {submitting ? 'Verifying...' : 'Verify & Sign In'}
                </button>
              </div>
            </form>
          )}
        </SpotlightCard>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-zinc-500">
          <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-500/80" />
          <span>End-to-end encrypted · Private by design</span>
        </div>
      </motion.div>
    </div>
  );
}
