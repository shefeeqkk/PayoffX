export type RecordType = 'loan' | 'card' | 'snapshot' | 'profile';

export type ActiveView = 'overview' | 'loans' | 'cards' | 'months';

export interface TermLoan {
  id: string;
  name: string;
  totalAmount: number;
  balanceAmount: number;
}

export interface CreditCard {
  id: string;
  name: string;
  totalLimit: number;
  dueAmount: number;
}

export interface MonthlySnapshot {
  id: string;
  month: string;
  totalDue: number;
  loanDue?: number;
  cardDue?: number;
}

export interface UserProfile {
  id: string;
  displayName: string;
  avatarDataUrl?: string;
}

export interface VaultProfileRow {
  user_id: string;
  username: string;
  kdf_salt: string;
  key_check_cipher: string;
  key_check_iv: string;
  created_at?: string;
}

export interface VaultRecordRow {
  id: string;
  user_id: string;
  household_id?: string | null;
  record_type: RecordType;
  ciphertext: string;
  iv: string;
  updated_at?: string;
}

export interface HouseholdInfo {
  id: string;
  name: string;
  avatar_data_url?: string | null;
  invite_code: string;
  role: 'owner' | 'member';
  members: Array<{
    user_id: string;
    username: string;
    role: 'owner' | 'member';
    designation?: string;
  }>;
}

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  app: 'PayoffX';
  currency: 'INR';
  loans: TermLoan[];
  cards: CreditCard[];
  snapshots: MonthlySnapshot[];
}

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export type UtilizationTier = 'healthy' | 'moderate' | 'high';

export interface LoanMetrics {
  repaidAmount: number;
  repaidPercentage: number;
}

export interface CardMetrics {
  availableLimit: number;
  utilizationPercentage: number;
  healthTier: UtilizationTier;
}

export interface SnapshotWithMoM extends MonthlySnapshot {
  momDelta: number | null;
  sortKey: number;
  isLive?: boolean;
}

export interface SummaryKPIs {
  combinedLiability: number;
  loanCount: number;
  cardCount: number;
  totalLoanBalance: number;
  totalLoanPrincipal: number;
  totalLoanRepaid: number;
  loanRepaidPercent: number;
  totalCardDue: number;
  totalCardLimit: number;
  totalCardAvailable: number;
  cardUtilizationPercent: number;
  netTrajectoryDelta: number;
  hasTrajectoryDelta: boolean;
  earliestMonth: string | null;
  latestMonth: string | null;
}
