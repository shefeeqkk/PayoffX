import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthGate, type PendingJoinHousehold } from './components/AuthGate';
import { CardsSection } from './components/CardsSection';
import { Header } from './components/Header';
import { HouseholdModal } from './components/HouseholdModal';
import { KpiStrip } from './components/KpiStrip';
import { LoansSection } from './components/LoansSection';
import { MonthDataSection } from './components/MonthDataSection';
import { ProfileModal } from './components/ProfileModal';
import { TrajectorySection } from './components/TrajectorySection';
import { FloatingDock, MobileBottomNav } from './components/ui/FloatingDock';
import { ToastContainer } from './components/ui/ToastContainer';
import {
  AmountActionModal,
  CardFormModal,
  ConfirmModal,
  LoanFormModal,
  SecurityModal,
  SnapshotFormModal,
} from './components/VaultModals';
import {
  decryptJson,
  deriveVaultKey,
  encryptJson,
  generateHouseholdKeyRaw,
  generateSaltBase64,
  importHouseholdKey,
} from './lib/crypto';
import { formatINR } from './lib/format';
import { computeSummaryKPIs, getAutoSaveSnapshotCandidate, mergeSnapshotsWithLive } from './lib/metrics';
import {
  createHouseholdRecord,
  deleteAllUserRecords,
  deleteEncryptedRecord,
  fetchEncryptedRecords,
  fetchHouseholdInfo,
  fetchMyHouseholdMembership,
  getSupabaseClient,
  isSupabaseConfigured,
  joinHouseholdMember,
  leaveHouseholdMember,
  lookupHouseholdByCode,
  updateHouseholdDetails,
  updateMemberDesignation,
  upsertEncryptedRecord,
} from './lib/supabase';
import { applyTheme, getInitialTheme, type ThemeMode } from './lib/theme';
import type {
  ActiveView,
  CreditCard,
  ExportBundle,
  HouseholdInfo,
  MonthlySnapshot,
  RecordType,
  TermLoan,
  ToastMessage,
  ToastTone,
  UserProfile,
} from './lib/types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const AUTO_LOCK_MS = 10 * 60 * 1000; // 10 minutes

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);
  // Volatile memory-only authentication & key state
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string>('');
  const [cryptoKey, setCryptoKey] = useState<CryptoKey | null>(null);
  const [household, setHousehold] = useState<HouseholdInfo | null>(null);
  const [householdKey, setHouseholdKey] = useState<CryptoKey | null>(null);

  // Active key for shared financial records (householdKey when joined, else personal cryptoKey)
  const dataKey = householdKey ?? cryptoKey;
  const activeHouseholdId = household?.id ?? null;

  // Decrypted in-memory collections — strictly empty by default (zero mock data)
  const [loans, setLoans] = useState<TermLoan[]>([]);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [snapshots, setSnapshots] = useState<MonthlySnapshot[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Modal state
  const [profileOpen, setProfileOpen] = useState(false);
  const [householdOpen, setHouseholdOpen] = useState(false);
  const [loanModal, setLoanModal] = useState<{ open: boolean; initial: TermLoan | null }>({
    open: false,
    initial: null,
  });
  const [cardModal, setCardModal] = useState<{ open: boolean; initial: CreditCard | null }>({
    open: false,
    initial: null,
  });
  const [snapshotModal, setSnapshotModal] = useState<{
    open: boolean;
    initial: MonthlySnapshot | null;
  }>({ open: false, initial: null });
  const [loanPayTarget, setLoanPayTarget] = useState<TermLoan | null>(null);
  const [cardPayTarget, setCardPayTarget] = useState<CreditCard | null>(null);
  const [cardSpendTarget, setCardSpendTarget] = useState<CreditCard | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: RecordType;
    id: string;
    label: string;
  } | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);

  const inactivityTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((title: string, tone: ToastTone = 'success', description?: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, title, tone, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const lockVault = useCallback(
    async (reason: 'manual' | 'timeout' = 'manual') => {
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      // Purge volatile key and decrypted financial records immediately
      setCryptoKey(null);
      setHousehold(null);
      setHouseholdKey(null);
      setUserId(null);
      setUsername('');
      setLoans([]);
      setCards([]);
      setSnapshots([]);
      setUserProfile(null);
      setActiveView('overview');
      setProfileOpen(false);
      setHouseholdOpen(false);
      setLoanModal({ open: false, initial: null });
      setCardModal({ open: false, initial: null });
      setSnapshotModal({ open: false, initial: null });
      setLoanPayTarget(null);
      setCardPayTarget(null);
      setCardSpendTarget(null);
      setDeleteTarget(null);
      setClearAllOpen(false);
      setSecurityOpen(false);

      if (isSupabaseConfigured) {
        try {
          await getSupabaseClient().auth.signOut();
        } catch {
          // Ignore network errors while wiping local memory
        }
      }

      if (reason === 'timeout') {
        pushToast('Signed out', 'warning', 'Signed out after 10 minutes of inactivity.');
      } else {
        pushToast('Signed out', 'info', 'Your session has been cleared from this device.');
      }
    },
    [pushToast]
  );

  // 10-minute inactivity auto-lock listener
  useEffect(() => {
    if (!cryptoKey) return;

    const resetTimer = () => {
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
      }
      inactivityTimerRef.current = window.setTimeout(() => {
        void lockVault('timeout');
      }, AUTO_LOCK_MS);
    };

    const events = ['mousemove', 'keydown', 'pointerdown', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    };
  }, [cryptoKey, lockVault]);

  const loadVaultData = useCallback(
    async (
      uid: string,
      personalKey: CryptoKey,
      sharedKey: CryptoKey | null,
      hhId: string | null
    ) => {
      const rows = await fetchEncryptedRecords(uid, hhId);
      const loadedLoans: TermLoan[] = [];
      const loadedCards: CreditCard[] = [];
      const loadedSnapshots: MonthlySnapshot[] = [];
      let loadedProfile: UserProfile | null = null;

      for (const row of rows) {
        if (row.record_type === 'profile') {
          if (row.user_id !== uid) continue;
          const data = await decryptJson<UserProfile>(personalKey, row.ciphertext, row.iv);
          loadedProfile = { ...data, id: row.id };
          continue;
        }
        const keyToUse = row.household_id && sharedKey ? sharedKey : personalKey;
        try {
          if (row.record_type === 'loan') {
            const data = await decryptJson<TermLoan>(keyToUse, row.ciphertext, row.iv);
            loadedLoans.push({ ...data, id: row.id });
          } else if (row.record_type === 'card') {
            const data = await decryptJson<CreditCard>(keyToUse, row.ciphertext, row.iv);
            loadedCards.push({ ...data, id: row.id });
          } else if (row.record_type === 'snapshot') {
            const data = await decryptJson<MonthlySnapshot>(keyToUse, row.ciphertext, row.iv);
            loadedSnapshots.push({ ...data, id: row.id });
          }
        } catch {
          // Skip unreadable records from a mismatched key gracefully
        }
      }

      setLoans(loadedLoans);
      setCards(loadedCards);
      setSnapshots(loadedSnapshots);
      setUserProfile(loadedProfile);
      return {
        count: loadedLoans.length + loadedCards.length + loadedSnapshots.length,
        loans: loadedLoans,
        cards: loadedCards,
        snapshots: loadedSnapshots,
      };
    },
    []
  );

  const handleUnlocked = useCallback(
    async (payload: {
      userId: string;
      username: string;
      cryptoKey: CryptoKey;
      isNewVault: boolean;
      pendingJoinHousehold?: PendingJoinHousehold;
    }) => {
      setUserId(payload.userId);
      setUsername(payload.username);
      setCryptoKey(payload.cryptoKey);

      if (payload.isNewVault) {
        setLoans([]);
        setCards([]);
        setSnapshots([]);
        setUserProfile(null);
        setHousehold(null);
        setHouseholdKey(null);

        if (payload.pendingJoinHousehold) {
          setSyncing(true);
          try {
            const target = await lookupHouseholdByCode(payload.pendingJoinHousehold.code);
            if (!target) throw new Error('Invite code not found.');
            const inviteDeriveKey = await deriveVaultKey(
              payload.pendingJoinHousehold.passphrase,
              target.invite_salt
            );
            const unwrapped = await decryptJson<{ key: string }>(
              inviteDeriveKey,
              target.invite_wrapped_key,
              target.invite_iv
            );
            const newHhKey = await importHouseholdKey(unwrapped.key);
            const memberWrap = await encryptJson(payload.cryptoKey, { key: unwrapped.key });
            await joinHouseholdMember({
              household_id: target.id,
              user_id: payload.userId,
              username: payload.username,
              designation: payload.pendingJoinHousehold.designation,
              wrapped_key: memberWrap.ciphertext,
              wrapped_key_iv: memberWrap.iv,
            });
            setHouseholdKey(newHhKey);
            const info = await fetchHouseholdInfo(target.id, 'member');
            setHousehold(info);
            await loadVaultData(payload.userId, payload.cryptoKey, newHhKey, target.id);
            pushToast('Account created & joined', 'success', `Connected to ${target.name}.`);
            return;
          } catch (err) {
            pushToast(
              'Account created (household join failed)',
              'warning',
              err instanceof Error ? err.message : 'Check invite code in Profile → Shared Household.'
            );
            return;
          } finally {
            setSyncing(false);
          }
        }

        pushToast('Account created', 'success', 'Ready for your first record.');
        return;
      }

      setSyncing(true);
      try {
        let resolvedHh: HouseholdInfo | null = null;
        let resolvedHhKey: CryptoKey | null = null;

        const membership = await fetchMyHouseholdMembership(payload.userId);
        if (membership) {
          try {
            const wrapped = await decryptJson<{ key: string }>(
              payload.cryptoKey,
              membership.wrapped_key,
              membership.wrapped_key_iv
            );
            resolvedHhKey = await importHouseholdKey(wrapped.key);
            resolvedHh = await fetchHouseholdInfo(membership.household_id, membership.role);
          } catch {
            // Fall back to personal key if household unwrap fails
          }
        }

        setHousehold(resolvedHh);
        setHouseholdKey(resolvedHhKey);

        const loaded = await loadVaultData(
          payload.userId,
          payload.cryptoKey,
          resolvedHhKey,
          resolvedHh?.id ?? null
        );
        pushToast('Signed in', 'success', `${loaded.count} records loaded.`);

        // Client-side month-end auto-save (never overwrites manual snapshots)
        const candidate = getAutoSaveSnapshotCandidate(
          loaded.snapshots,
          loaded.loans,
          loaded.cards
        );
        if (candidate) {
          const autoRecord: MonthlySnapshot = {
            id: crypto.randomUUID(),
            month: candidate.month,
            loanDue: candidate.loanDue,
            cardDue: candidate.cardDue,
            totalDue: candidate.totalDue,
          };
          const keyForSave = resolvedHhKey ?? payload.cryptoKey;
          const { ciphertext, iv } = await encryptJson(keyForSave, autoRecord);
          await upsertEncryptedRecord({
            id: autoRecord.id,
            user_id: payload.userId,
            household_id: resolvedHh?.id ?? null,
            record_type: 'snapshot',
            ciphertext,
            iv,
          });
          setSnapshots((prev) => [...prev, autoRecord]);
          pushToast(
            `Auto-saved ${candidate.month}`,
            'info',
            `Month-end snapshot recorded (${formatINR(candidate.totalDue)}).`
          );
        }
      } catch (err) {
        pushToast(
          'Decryption warning',
          'error',
          err instanceof Error ? err.message : 'Unable to load records.'
        );
      } finally {
        setSyncing(false);
      }
    },
    [loadVaultData, pushToast]
  );

  const persistEncryptedRecord = useCallback(
    async <T extends { id: string }>(type: RecordType, record: T) => {
      if (!cryptoKey || !userId) throw new Error('Please sign in to save changes.');
      const isPersonal = type === 'profile';
      const keyToUse = isPersonal ? cryptoKey : dataKey;
      if (!keyToUse) throw new Error('Please sign in to save changes.');

      setSyncing(true);
      try {
        const { ciphertext, iv } = await encryptJson(keyToUse, record);
        await upsertEncryptedRecord({
          id: record.id,
          user_id: userId,
          household_id: isPersonal ? null : activeHouseholdId,
          record_type: type,
          ciphertext,
          iv,
        });
      } finally {
        setSyncing(false);
      }
    },
    [cryptoKey, dataKey, userId, activeHouseholdId]
  );

  // Loan handlers
  const handleSaveLoan = async (data: {
    name: string;
    totalAmount: number;
    balanceAmount: number;
  }) => {
    const existing = loanModal.initial;
    const record: TermLoan = existing ? { ...existing, ...data } : { id: crypto.randomUUID(), ...data };
    await persistEncryptedRecord('loan', record);
    setLoans((prev) =>
      existing ? prev.map((l) => (l.id === record.id ? record : l)) : [...prev, record]
    );
    pushToast(existing ? 'Loan updated' : 'Loan added', 'success', 'Saved securely to your account.');
  };

  const handleLoanPayment = async (amount: number) => {
    if (!loanPayTarget) return;
    const updated: TermLoan = {
      ...loanPayTarget,
      balanceAmount: Math.max(0, loanPayTarget.balanceAmount - amount),
    };
    await persistEncryptedRecord('loan', updated);
    setLoans((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    pushToast('Payment recorded', 'success', `${formatINR(amount)} deducted from ${updated.name}.`);
  };

  // Card handlers
  const handleSaveCard = async (data: {
    name: string;
    totalLimit: number;
    dueAmount: number;
  }) => {
    const existing = cardModal.initial;
    const record: CreditCard = existing
      ? { ...existing, ...data }
      : { id: crypto.randomUUID(), ...data };
    await persistEncryptedRecord('card', record);
    setCards((prev) =>
      existing ? prev.map((c) => (c.id === record.id ? record : c)) : [...prev, record]
    );
    pushToast(existing ? 'Card updated' : 'Card added', 'success', 'Saved securely to your account.');
  };

  const handleCardPayBill = async (amount: number) => {
    if (!cardPayTarget) return;
    const updated: CreditCard = {
      ...cardPayTarget,
      dueAmount: Math.max(0, cardPayTarget.dueAmount - amount),
    };
    await persistEncryptedRecord('card', updated);
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    pushToast('Bill payment recorded', 'success', `${formatINR(amount)} paid on ${updated.name}.`);
  };

  const handleCardAddSpend = async (amount: number) => {
    if (!cardSpendTarget) return;
    const updated: CreditCard = {
      ...cardSpendTarget,
      dueAmount: Math.max(0, cardSpendTarget.dueAmount + amount),
    };
    await persistEncryptedRecord('card', updated);
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    pushToast('Spend logged', 'info', `${formatINR(amount)} added to ${updated.name}.`);
  };

  // Snapshot handlers
  const handleSaveSnapshot = async (data: {
    month: string;
    totalDue: number;
    loanDue: number;
    cardDue: number;
  }) => {
    const existing = snapshotModal.initial;
    const record: MonthlySnapshot = existing
      ? { ...existing, ...data }
      : { id: crypto.randomUUID(), ...data };
    await persistEncryptedRecord('snapshot', record);
    setSnapshots((prev) =>
      existing ? prev.map((s) => (s.id === record.id ? record : s)) : [...prev, record]
    );
    pushToast(existing ? 'Snapshot updated' : 'Snapshot logged', 'success', record.month);
  };

  // Profile handler
  const handleSaveProfile = async (data: { displayName: string; avatarDataUrl?: string }) => {
    const record: UserProfile = {
      id: userProfile?.id ?? crypto.randomUUID(),
      displayName: data.displayName,
      avatarDataUrl: data.avatarDataUrl,
    };
    await persistEncryptedRecord('profile', record);
    setUserProfile(record);
    pushToast('Profile updated', 'success', 'Saved securely to your account.');
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      pushToast('App installed', 'success', 'PayoffX added to your home screen.');
    }
  };

  // Shared Household handlers
  const handleCreateHousehold = async (params: { name: string; passphrase: string }) => {
    if (!cryptoKey || !userId) throw new Error('Please sign in first.');
    setSyncing(true);
    try {
      const rawHhKey = await generateHouseholdKeyRaw();
      const newHhKey = await importHouseholdKey(rawHhKey);
      const ownerWrap = await encryptJson(cryptoKey, { key: rawHhKey });

      const inviteSalt = generateSaltBase64();
      const inviteDeriveKey = await deriveVaultKey(params.passphrase, inviteSalt);
      const inviteWrap = await encryptJson(inviteDeriveKey, { key: rawHhKey });

      const codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const bytes = new Uint8Array(4);
      crypto.getRandomValues(bytes);
      const inviteCode = `PX-${Array.from(bytes, (b) => codeChars[b % codeChars.length]).join('')}`;

      const hhId = await createHouseholdRecord({
        name: params.name,
        invite_code: inviteCode,
        invite_salt: inviteSalt,
        invite_wrapped_key: inviteWrap.ciphertext,
        invite_iv: inviteWrap.iv,
        created_by: userId,
        username,
        owner_wrapped_key: ownerWrap.ciphertext,
        owner_wrapped_key_iv: ownerWrap.iv,
      });

      // Re-encrypt existing loans, cards & snapshots under shared household key
      for (const l of loans) {
        const { ciphertext, iv } = await encryptJson(newHhKey, l);
        await upsertEncryptedRecord({
          id: l.id,
          user_id: userId,
          household_id: hhId,
          record_type: 'loan',
          ciphertext,
          iv,
        });
      }
      for (const c of cards) {
        const { ciphertext, iv } = await encryptJson(newHhKey, c);
        await upsertEncryptedRecord({
          id: c.id,
          user_id: userId,
          household_id: hhId,
          record_type: 'card',
          ciphertext,
          iv,
        });
      }
      for (const s of snapshots) {
        const { ciphertext, iv } = await encryptJson(newHhKey, s);
        await upsertEncryptedRecord({
          id: s.id,
          user_id: userId,
          household_id: hhId,
          record_type: 'snapshot',
          ciphertext,
          iv,
        });
      }

      setHouseholdKey(newHhKey);
      const info = await fetchHouseholdInfo(hhId, 'owner');
      setHousehold(info);
      pushToast('Household created', 'success', `Invite code: ${inviteCode}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleJoinHousehold = async (params: {
    code: string;
    passphrase: string;
    designation: string;
  }) => {
    if (!cryptoKey || !userId) throw new Error('Please sign in first.');
    setSyncing(true);
    try {
      const target = await lookupHouseholdByCode(params.code);
      if (!target) throw new Error('Invite code not found.');

      const inviteDeriveKey = await deriveVaultKey(params.passphrase, target.invite_salt);
      let rawHhKey: string;
      try {
        const unwrapped = await decryptJson<{ key: string }>(
          inviteDeriveKey,
          target.invite_wrapped_key,
          target.invite_iv
        );
        rawHhKey = unwrapped.key;
      } catch {
        throw new Error('Incorrect passphrase for this invite code.');
      }

      const newHhKey = await importHouseholdKey(rawHhKey);
      const memberWrap = await encryptJson(cryptoKey, { key: rawHhKey });

      await joinHouseholdMember({
        household_id: target.id,
        user_id: userId,
        username,
        designation: params.designation,
        wrapped_key: memberWrap.ciphertext,
        wrapped_key_iv: memberWrap.iv,
      });

      // Migrate any existing personal records into the shared household
      for (const l of loans) {
        const { ciphertext, iv } = await encryptJson(newHhKey, l);
        await upsertEncryptedRecord({
          id: l.id,
          user_id: userId,
          household_id: target.id,
          record_type: 'loan',
          ciphertext,
          iv,
        });
      }
      for (const c of cards) {
        const { ciphertext, iv } = await encryptJson(newHhKey, c);
        await upsertEncryptedRecord({
          id: c.id,
          user_id: userId,
          household_id: target.id,
          record_type: 'card',
          ciphertext,
          iv,
        });
      }
      for (const s of snapshots) {
        const { ciphertext, iv } = await encryptJson(newHhKey, s);
        await upsertEncryptedRecord({
          id: s.id,
          user_id: userId,
          household_id: target.id,
          record_type: 'snapshot',
          ciphertext,
          iv,
        });
      }

      setHouseholdKey(newHhKey);
      const info = await fetchHouseholdInfo(target.id, 'member');
      setHousehold(info);
      await loadVaultData(userId, cryptoKey, newHhKey, target.id);
      pushToast('Joined household', 'success', `Connected to ${target.name}.`);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateHouseholdDetails = async (params: {
    name: string;
    avatar_data_url?: string | null;
  }) => {
    if (!household) return;
    setSyncing(true);
    try {
      await updateHouseholdDetails({
        householdId: household.id,
        name: params.name,
        avatar_data_url: params.avatar_data_url,
      });
      const info = await fetchHouseholdInfo(household.id, household.role);
      setHousehold(info);
      pushToast('Household updated', 'success', params.name);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateMemberDesignation = async (params: {
    userId: string;
    designation: string;
  }) => {
    if (!household) return;
    setSyncing(true);
    try {
      await updateMemberDesignation({
        householdId: household.id,
        userId: params.userId,
        designation: params.designation,
      });
      const info = await fetchHouseholdInfo(household.id, household.role);
      setHousehold(info);
      pushToast('Designation updated', 'success', params.designation);
    } finally {
      setSyncing(false);
    }
  };

  const handleRemoveHouseholdMember = async (memberUserId: string, memberUsername: string) => {
    if (!household) return;
    setSyncing(true);
    try {
      await leaveHouseholdMember(household.id, memberUserId);
      const info = await fetchHouseholdInfo(household.id, household.role);
      setHousehold(info);
      pushToast('Member removed', 'info', `@${memberUsername} removed from household.`);
    } finally {
      setSyncing(false);
    }
  };

  const handleLeaveHousehold = async () => {
    if (!household || !userId || !cryptoKey) return;
    setSyncing(true);
    try {
      const isSoleMember = household.members.length <= 1;

      // If sole member is leaving, migrate records back to personal key before deleting household
      if (isSoleMember) {
        for (const l of loans) {
          const { ciphertext, iv } = await encryptJson(cryptoKey, l);
          await upsertEncryptedRecord({
            id: l.id,
            user_id: userId,
            household_id: null,
            record_type: 'loan',
            ciphertext,
            iv,
          });
        }
        for (const c of cards) {
          const { ciphertext, iv } = await encryptJson(cryptoKey, c);
          await upsertEncryptedRecord({
            id: c.id,
            user_id: userId,
            household_id: null,
            record_type: 'card',
            ciphertext,
            iv,
          });
        }
        for (const s of snapshots) {
          const { ciphertext, iv } = await encryptJson(cryptoKey, s);
          await upsertEncryptedRecord({
            id: s.id,
            user_id: userId,
            household_id: null,
            record_type: 'snapshot',
            ciphertext,
            iv,
          });
        }
      }

      await leaveHouseholdMember(household.id, userId);
      setHousehold(null);
      setHouseholdKey(null);
      await loadVaultData(userId, cryptoKey, null, null);
      pushToast(
        'Left household',
        'info',
        isSoleMember
          ? 'Empty household deleted and data moved back to your personal account.'
          : 'Switched back to your personal space.'
      );
    } finally {
      setSyncing(false);
    }
  };

  // Delete single record
  const handleConfirmDelete = async () => {
    if (!deleteTarget || !userId) return;
    setSyncing(true);
    try {
      await deleteEncryptedRecord(deleteTarget.id, userId, activeHouseholdId);
      if (deleteTarget.type === 'loan') {
        setLoans((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      } else if (deleteTarget.type === 'card') {
        setCards((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      } else {
        setSnapshots((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      }
      pushToast('Record deleted', 'info', deleteTarget.label);
    } catch (err) {
      pushToast('Delete failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setSyncing(false);
    }
  };

  // Clear all data
  const handleClearAll = async () => {
    if (!userId) return;
    setSyncing(true);
    try {
      await deleteAllUserRecords(userId, activeHouseholdId);
      setLoans([]);
      setCards([]);
      setSnapshots([]);
      setUserProfile(null);
      pushToast('All data cleared', 'warning', 'Your accounts have been reset to ₹0.');
    } catch (err) {
      pushToast('Clear failed', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setSyncing(false);
    }
  };

  // Export Excel report with tables, formulas & embedded chart
  const handleExportExcel = async () => {
    try {
      const { exportPayoffXExcel } = await import('./lib/excelExport');
      await exportPayoffXExcel({
        accountName: userProfile?.displayName?.trim() || username,
        loans,
        cards,
        snapshots,
      });
      pushToast('Excel report exported', 'success', 'Downloaded .xlsx with tables and chart.');
    } catch (err) {
      pushToast(
        'Export failed',
        'error',
        err instanceof Error ? err.message : 'Unable to generate Excel report.'
      );
    }
  };

  // Export decrypted JSON backup
  const handleExport = () => {
    const bundle: ExportBundle = {
      version: 1,
      exportedAt: new Date().toISOString(),
      app: 'PayoffX',
      currency: 'INR',
      loans,
      cards,
      snapshots,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payoffx-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup exported', 'success', 'Keep this plaintext JSON file secure.');
  };

  // Import JSON backup and encrypt each record into Supabase
  const handleImportFile = async (file: File) => {
    if (!cryptoKey || !userId) return;
    setSyncing(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ExportBundle>;
      const inLoans = Array.isArray(parsed.loans) ? parsed.loans : [];
      const inCards = Array.isArray(parsed.cards) ? parsed.cards : [];
      const inSnaps = Array.isArray(parsed.snapshots) ? parsed.snapshots : [];

      const keyToUse = dataKey ?? cryptoKey;
      const normalizedLoans: TermLoan[] = [];
      for (const l of inLoans) {
        if (!l || typeof l.name !== 'string') continue;
        const rec: TermLoan = {
          id: crypto.randomUUID(),
          name: l.name.trim(),
          totalAmount: Math.max(0, Number(l.totalAmount) || 0),
          balanceAmount: Math.max(0, Number(l.balanceAmount) || 0),
        };
        const { ciphertext, iv } = await encryptJson(keyToUse, rec);
        await upsertEncryptedRecord({
          id: rec.id,
          user_id: userId,
          household_id: activeHouseholdId,
          record_type: 'loan',
          ciphertext,
          iv,
        });
        normalizedLoans.push(rec);
      }

      const normalizedCards: CreditCard[] = [];
      for (const c of inCards) {
        if (!c || typeof c.name !== 'string') continue;
        const rec: CreditCard = {
          id: crypto.randomUUID(),
          name: c.name.trim(),
          totalLimit: Math.max(0, Number(c.totalLimit) || 0),
          dueAmount: Math.max(0, Number(c.dueAmount) || 0),
        };
        const { ciphertext, iv } = await encryptJson(keyToUse, rec);
        await upsertEncryptedRecord({
          id: rec.id,
          user_id: userId,
          household_id: activeHouseholdId,
          record_type: 'card',
          ciphertext,
          iv,
        });
        normalizedCards.push(rec);
      }

      const normalizedSnaps: MonthlySnapshot[] = [];
      for (const s of inSnaps) {
        if (!s || typeof s.month !== 'string') continue;
        const loanVal = typeof s.loanDue === 'number' ? Math.max(0, s.loanDue) : undefined;
        const cardVal = typeof s.cardDue === 'number' ? Math.max(0, s.cardDue) : undefined;
        const totalVal =
          loanVal !== undefined || cardVal !== undefined
            ? (loanVal ?? 0) + (cardVal ?? 0)
            : Math.max(0, Number(s.totalDue) || 0);
        const rec: MonthlySnapshot = {
          id: crypto.randomUUID(),
          month: s.month.trim(),
          totalDue: totalVal,
          loanDue: loanVal,
          cardDue: cardVal,
        };
        const { ciphertext, iv } = await encryptJson(keyToUse, rec);
        await upsertEncryptedRecord({
          id: rec.id,
          user_id: userId,
          household_id: activeHouseholdId,
          record_type: 'snapshot',
          ciphertext,
          iv,
        });
        normalizedSnaps.push(rec);
      }

      setLoans((prev) => [...prev, ...normalizedLoans]);
      setCards((prev) => [...prev, ...normalizedCards]);
      setSnapshots((prev) => [...prev, ...normalizedSnaps]);

      pushToast(
        'Backup imported & encrypted',
        'success',
        `${normalizedLoans.length} loans, ${normalizedCards.length} cards, ${normalizedSnaps.length} snapshots.`
      );
    } catch (err) {
      pushToast(
        'Import failed',
        'error',
        err instanceof Error ? err.message : 'Invalid backup JSON file.'
      );
    } finally {
      setSyncing(false);
    }
  };

  const kpis = useMemo(() => computeSummaryKPIs(loans, cards, snapshots), [loans, cards, snapshots]);
  const monthCount = useMemo(
    () => mergeSnapshotsWithLive(snapshots, loans, cards).length,
    [snapshots, loans, cards]
  );

  const isUnlocked = Boolean(cryptoKey && userId);

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#09090B] dark:text-zinc-100">
      <div className="vault-ambient-bg" aria-hidden="true" />

      {!isUnlocked ? (
        <AuthGate theme={theme} onToggleTheme={toggleTheme} onUnlocked={handleUnlocked} />
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header
            username={username}
            profile={userProfile}
            syncing={syncing}
            onAddLoan={() => setLoanModal({ open: true, initial: null })}
            onAddCard={() => setCardModal({ open: true, initial: null })}
            onAddSnapshot={() => setSnapshotModal({ open: true, initial: null })}
            onOpenProfile={() => setProfileOpen(true)}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3.5 pt-4 pb-24 sm:space-y-7 sm:px-6 sm:py-8 md:pb-10 lg:px-8">
            <FloatingDock
              activeView={activeView}
              onChange={setActiveView}
              loanCount={loans.length}
              cardCount={cards.length}
              monthCount={monthCount}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5 sm:space-y-7"
              >
                {activeView === 'overview' && (
                  <>
                    <KpiStrip kpis={kpis} />
                    <TrajectorySection
                      snapshots={snapshots}
                      loans={loans}
                      cards={cards}
                      theme={theme}
                      showGrid={false}
                      onAdd={() => setSnapshotModal({ open: true, initial: null })}
                      onEdit={(snap) => setSnapshotModal({ open: true, initial: snap })}
                      onDelete={(snap) =>
                        setDeleteTarget({ type: 'snapshot', id: snap.id, label: snap.month })
                      }
                    />
                  </>
                )}

                {activeView === 'loans' && (
                  <LoansSection
                    loans={loans}
                    onAdd={() => setLoanModal({ open: true, initial: null })}
                    onEdit={(loan) => setLoanModal({ open: true, initial: loan })}
                    onDelete={(loan) =>
                      setDeleteTarget({ type: 'loan', id: loan.id, label: loan.name })
                    }
                    onRecordPayment={(loan) => setLoanPayTarget(loan)}
                  />
                )}

                {activeView === 'cards' && (
                  <CardsSection
                    cards={cards}
                    onAdd={() => setCardModal({ open: true, initial: null })}
                    onEdit={(card) => setCardModal({ open: true, initial: card })}
                    onDelete={(card) =>
                      setDeleteTarget({ type: 'card', id: card.id, label: card.name })
                    }
                    onPayBill={(card) => setCardPayTarget(card)}
                    onAddSpend={(card) => setCardSpendTarget(card)}
                  />
                )}

                {activeView === 'months' && (
                  <MonthDataSection
                    snapshots={snapshots}
                    loans={loans}
                    cards={cards}
                    onAdd={() => setSnapshotModal({ open: true, initial: null })}
                    onEdit={(snap) => setSnapshotModal({ open: true, initial: snap })}
                    onDelete={(snap) =>
                      setDeleteTarget({ type: 'snapshot', id: snap.id, label: snap.month })
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="hidden border-t border-slate-200/80 py-5 text-center text-[11px] text-slate-500 md:block dark:border-white/[0.06] dark:text-zinc-600">
            PayoffX · Private Personal Finance
          </footer>

          <ProfileModal
            open={profileOpen}
            username={username}
            profile={userProfile}
            household={household}
            theme={theme}
            canInstallPwa={Boolean(installPrompt)}
            onClose={() => setProfileOpen(false)}
            onSaveProfile={handleSaveProfile}
            onChangeTheme={setTheme}
            onOpenHousehold={() => setHouseholdOpen(true)}
            onOpenSecurity={() => setSecurityOpen(true)}
            onExportExcel={() => void handleExportExcel()}
            onExport={handleExport}
            onImportFile={(file) => void handleImportFile(file)}
            onInstallPwa={() => void handleInstallPwa()}
            onClearAll={() => setClearAllOpen(true)}
            onSignOut={() => void lockVault('manual')}
          />

          <HouseholdModal
            open={householdOpen}
            household={household}
            currentUserId={userId ?? ''}
            onClose={() => setHouseholdOpen(false)}
            onCreate={handleCreateHousehold}
            onJoin={handleJoinHousehold}
            onUpdateDetails={handleUpdateHouseholdDetails}
            onUpdateMemberDesignation={handleUpdateMemberDesignation}
            onRemoveMember={handleRemoveHouseholdMember}
            onLeave={handleLeaveHousehold}
          />

          {/* Modals */}
          <LoanFormModal
            open={loanModal.open}
            initial={loanModal.initial}
            onClose={() => setLoanModal({ open: false, initial: null })}
            onSave={handleSaveLoan}
          />

          <CardFormModal
            open={cardModal.open}
            initial={cardModal.initial}
            onClose={() => setCardModal({ open: false, initial: null })}
            onSave={handleSaveCard}
          />

          <SnapshotFormModal
            open={snapshotModal.open}
            initial={snapshotModal.initial}
            suggestedLoanDue={kpis.totalLoanBalance}
            suggestedCardDue={kpis.totalCardDue}
            onClose={() => setSnapshotModal({ open: false, initial: null })}
            onSave={handleSaveSnapshot}
          />

          <AmountActionModal
            open={Boolean(loanPayTarget)}
            title="Record Loan Payment"
            subtitle={
              loanPayTarget
                ? `${loanPayTarget.name} · Current balance ${formatINR(loanPayTarget.balanceAmount)}`
                : ''
            }
            amountLabel="Payment Amount (₹)"
            submitLabel="Apply Payment"
            accentClass="bg-indigo-500 text-white hover:bg-indigo-400"
            fillAmount={loanPayTarget?.balanceAmount}
            onClose={() => setLoanPayTarget(null)}
            onConfirm={handleLoanPayment}
          />

          <AmountActionModal
            open={Boolean(cardPayTarget)}
            title="Pay Credit Card Bill"
            subtitle={
              cardPayTarget
                ? `${cardPayTarget.name} · Current due ${formatINR(cardPayTarget.dueAmount)}`
                : ''
            }
            amountLabel="Bill Payment (₹)"
            submitLabel="Record Payment"
            accentClass="bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
            fillAmount={cardPayTarget?.dueAmount}
            onClose={() => setCardPayTarget(null)}
            onConfirm={handleCardPayBill}
          />

          <AmountActionModal
            open={Boolean(cardSpendTarget)}
            title="Add Credit Card Spend"
            subtitle={
              cardSpendTarget
                ? `${cardSpendTarget.name} · Current due ${formatINR(cardSpendTarget.dueAmount)}`
                : ''
            }
            amountLabel="Spend Amount (₹)"
            submitLabel="Add Spend"
            accentClass="bg-amber-500 text-zinc-950 hover:bg-amber-400"
            onClose={() => setCardSpendTarget(null)}
            onConfirm={handleCardAddSpend}
          />

          <ConfirmModal
            open={Boolean(deleteTarget)}
            title="Delete Record"
            description={`Permanently delete "${deleteTarget?.label ?? ''}" from your account?`}
            confirmLabel="Delete"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
          />

          <ConfirmModal
            open={clearAllOpen}
            title="Clear All Data"
            description="This will permanently delete every loan, credit card, and monthly snapshot from your account and reset all balances to ₹0. Export a backup first if you want a copy."
            confirmLabel="Clear Everything"
            onClose={() => setClearAllOpen(false)}
            onConfirm={handleClearAll}
          />

          <SecurityModal
            open={securityOpen}
            onClose={() => setSecurityOpen(false)}
            onNotify={(title, tone) => pushToast(title, tone)}
          />
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {isUnlocked && (
        <MobileBottomNav
          activeView={activeView}
          onChange={setActiveView}
          loanCount={loans.length}
          cardCount={cards.length}
          monthCount={monthCount}
        />
      )}
    </div>
  );
}
