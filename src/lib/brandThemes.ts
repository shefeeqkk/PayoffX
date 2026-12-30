export type InstitutionId =
  | 'hdfc'
  | 'sbi'
  | 'icici'
  | 'indusind'
  | 'kudumbashree'
  | 'axis'
  | 'kotak'
  | 'federal'
  | 'canara'
  | 'bob'
  | 'pnb'
  | 'idfc'
  | 'rbl'
  | 'bajaj'
  | 'onecard'
  | 'amex'
  | 'hsbc'
  | 'loan-home'
  | 'loan-auto'
  | 'loan-edu'
  | 'loan-gold'
  | 'loan-generic'
  | 'card-generic';

export interface InstitutionTheme {
  id: InstitutionId;
  shortLabel: string;
  accentHex: string;
  secondaryHex: string;
  logoSrc?: string;
  logoShape?: 'square' | 'wide';
  tintLight: string;
  tintDark: string;
  borderLight: string;
  borderDark: string;
  cardGradient?: string;
}

const THEMES: Record<InstitutionId, InstitutionTheme> = {
  hdfc: {
    id: 'hdfc',
    shortLabel: 'HDFC Bank',
    accentHex: '#004C8F',
    secondaryHex: '#ED232A',
    logoSrc: '/logos/hdfc.svg',
    logoShape: 'wide',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,76,143,0.16) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(237,35,42,0.10) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,115,214,0.26) 0%, rgba(18,18,21,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(237,35,42,0.16) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(0,76,143,0.26)',
    borderDark: 'rgba(56,140,220,0.34)',
    cardGradient: 'linear-gradient(135deg, #001F4D 0%, #004C8F 58%, #991B22 100%)',
  },
  sbi: {
    id: 'sbi',
    shortLabel: 'SBI',
    accentHex: '#1A73E8',
    secondaryHex: '#0B4A99',
    logoSrc: '/logos/sbi.svg',
    logoShape: 'square',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(26,115,232,0.18) 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(14,165,233,0.11) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(26,115,232,0.28) 0%, rgba(18,18,21,0) 62%), radial-gradient(90% 80% at 4% 96%, rgba(56,189,248,0.14) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(26,115,232,0.28)',
    borderDark: 'rgba(56,189,248,0.34)',
    cardGradient: 'linear-gradient(135deg, #0B2D6E 0%, #1565C0 56%, #0EA5E9 100%)',
  },
  icici: {
    id: 'icici',
    shortLabel: 'ICICI Bank',
    accentHex: '#F37021',
    secondaryHex: '#9E1F2E',
    logoSrc: '/logos/icici.svg',
    logoShape: 'wide',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(243,112,33,0.18) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(158,31,46,0.12) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(243,112,33,0.26) 0%, rgba(18,18,21,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(190,45,60,0.18) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(243,112,33,0.30)',
    borderDark: 'rgba(243,112,33,0.36)',
    cardGradient: 'linear-gradient(135deg, #4A1019 0%, #9E1F2E 52%, #E66215 100%)',
  },
  indusind: {
    id: 'indusind',
    shortLabel: 'IndusInd Bank',
    accentHex: '#98272A',
    secondaryHex: '#C59B27',
    logoSrc: '/logos/indusind.svg',
    logoShape: 'wide',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(152,39,42,0.17) 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(197,155,39,0.13) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(185,55,60,0.26) 0%, rgba(18,18,21,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(217,175,55,0.14) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(152,39,42,0.28)',
    borderDark: 'rgba(220,90,95,0.34)',
    cardGradient: 'linear-gradient(135deg, #2D0D11 0%, #7C1D24 58%, #9A7418 100%)',
  },
  kudumbashree: {
    id: 'kudumbashree',
    shortLabel: 'Kudumbashree',
    accentHex: '#0F766E',
    secondaryHex: '#D97706',
    logoSrc: '/logos/kudumbashree.png',
    logoShape: 'square',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(16,185,129,0.19) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(217,119,6,0.12) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(16,185,129,0.26) 0%, rgba(18,18,21,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(245,158,11,0.14) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(15,118,110,0.28)',
    borderDark: 'rgba(52,211,153,0.34)',
    cardGradient: 'linear-gradient(135deg, #063832 0%, #0F766E 62%, #B45309 100%)',
  },
  axis: {
    id: 'axis',
    shortLabel: 'Axis Bank',
    accentHex: '#97144D',
    secondaryHex: '#D946EF',
    logoSrc: '/logos/axis.svg',
    logoShape: 'wide',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(151,20,77,0.17) 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(217,70,239,0.08) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(190,45,105,0.26) 0%, rgba(18,18,21,0) 62%), radial-gradient(90% 80% at 4% 96%, rgba(190,45,105,0.12) 0%, rgba(18,18,21,0) 55%)',
    borderLight: 'rgba(151,20,77,0.26)',
    borderDark: 'rgba(220,75,135,0.32)',
    cardGradient: 'linear-gradient(135deg, #3D0820 0%, #861143 60%, #B81F63 100%)',
  },
  kotak: {
    id: 'kotak',
    shortLabel: 'Kotak',
    accentHex: '#ED1C24',
    secondaryHex: '#003874',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(237,28,36,0.15) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(0,56,116,0.10) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(237,28,36,0.22) 0%, rgba(18,18,21,0) 58%, rgba(56,115,200,0.12) 100%)',
    borderLight: 'rgba(237,28,36,0.24)',
    borderDark: 'rgba(248,113,113,0.30)',
  },
  federal: {
    id: 'federal',
    shortLabel: 'Federal Bank',
    accentHex: '#004E9A',
    secondaryHex: '#F9B208',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,78,154,0.16) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(249,178,8,0.13) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,112,214,0.24) 0%, rgba(18,18,21,0) 58%, rgba(249,178,8,0.12) 100%)',
    borderLight: 'rgba(0,78,154,0.26)',
    borderDark: 'rgba(56,140,220,0.30)',
  },
  canara: {
    id: 'canara',
    shortLabel: 'Canara Bank',
    accentHex: '#00AEEF',
    secondaryHex: '#F7B500',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,174,239,0.16) 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 80% at 4% 96%, rgba(247,181,0,0.12) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,174,239,0.22) 0%, rgba(18,18,21,0) 60%, rgba(247,181,0,0.12) 100%)',
    borderLight: 'rgba(0,174,239,0.28)',
    borderDark: 'rgba(56,189,248,0.32)',
  },
  bob: {
    id: 'bob',
    shortLabel: 'Bank of Baroda',
    accentHex: '#F26522',
    secondaryHex: '#B4420F',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(242,101,34,0.16) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(242,101,34,0.24) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(242,101,34,0.26)',
    borderDark: 'rgba(251,146,60,0.32)',
  },
  pnb: {
    id: 'pnb',
    shortLabel: 'PNB',
    accentHex: '#A20A3A',
    secondaryHex: '#F7A81B',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(162,10,58,0.16) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(247,168,27,0.12) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(195,40,85,0.24) 0%, rgba(18,18,21,0) 58%)',
    borderLight: 'rgba(162,10,58,0.26)',
    borderDark: 'rgba(244,114,182,0.30)',
  },
  idfc: {
    id: 'idfc',
    shortLabel: 'IDFC First',
    accentHex: '#9C1D26',
    secondaryHex: '#64748B',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(156,29,38,0.16) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(190,45,55,0.24) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(156,29,38,0.26)',
    borderDark: 'rgba(248,113,113,0.30)',
  },
  rbl: {
    id: 'rbl',
    shortLabel: 'RBL Bank',
    accentHex: '#1D4ED8',
    secondaryHex: '#DC2626',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(29,78,216,0.15) 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 4% 96%, rgba(220,38,38,0.10) 0%, rgba(255,255,255,0) 55%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(59,130,246,0.24) 0%, rgba(18,18,21,0) 58%)',
    borderLight: 'rgba(29,78,216,0.24)',
    borderDark: 'rgba(96,165,250,0.30)',
  },
  bajaj: {
    id: 'bajaj',
    shortLabel: 'Bajaj Finserv',
    accentHex: '#005BAC',
    secondaryHex: '#0EA5E9',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,91,172,0.16) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,115,214,0.24) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(0,91,172,0.26)',
    borderDark: 'rgba(56,189,248,0.30)',
  },
  onecard: {
    id: 'onecard',
    shortLabel: 'OneCard',
    accentHex: '#334155',
    secondaryHex: '#6366F1',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(99,102,241,0.15) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(99,102,241,0.22) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(51,65,85,0.24)',
    borderDark: 'rgba(148,163,184,0.28)',
  },
  amex: {
    id: 'amex',
    shortLabel: 'Amex',
    accentHex: '#006FCF',
    secondaryHex: '#0284C7',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,111,207,0.16) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(0,111,207,0.24) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(0,111,207,0.26)',
    borderDark: 'rgba(56,189,248,0.30)',
  },
  hsbc: {
    id: 'hsbc',
    shortLabel: 'HSBC',
    accentHex: '#DB0011',
    secondaryHex: '#475569',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(219,0,17,0.15) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(219,0,17,0.22) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(219,0,17,0.24)',
    borderDark: 'rgba(248,113,113,0.30)',
  },
  'loan-home': {
    id: 'loan-home',
    shortLabel: 'Home Loan',
    accentHex: '#4F46E5',
    secondaryHex: '#0EA5E9',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(79,70,229,0.13) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(99,102,241,0.20) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(79,70,229,0.22)',
    borderDark: 'rgba(129,140,248,0.28)',
  },
  'loan-auto': {
    id: 'loan-auto',
    shortLabel: 'Auto Loan',
    accentHex: '#0284C7',
    secondaryHex: '#6366F1',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(2,132,199,0.13) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(14,165,233,0.20) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(2,132,199,0.22)',
    borderDark: 'rgba(56,189,248,0.28)',
  },
  'loan-edu': {
    id: 'loan-edu',
    shortLabel: 'Education',
    accentHex: '#7C3AED',
    secondaryHex: '#6366F1',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(124,58,237,0.13) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(139,92,246,0.20) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(124,58,237,0.22)',
    borderDark: 'rgba(167,139,250,0.28)',
  },
  'loan-gold': {
    id: 'loan-gold',
    shortLabel: 'Gold Loan',
    accentHex: '#B45309',
    secondaryHex: '#F59E0B',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(217,119,6,0.16) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(245,158,11,0.20) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(217,119,6,0.26)',
    borderDark: 'rgba(251,191,36,0.30)',
  },
  'loan-generic': {
    id: 'loan-generic',
    shortLabel: 'Loan',
    accentHex: '#4F46E5',
    secondaryHex: '#10B981',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(79,70,229,0.11) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(99,102,241,0.18) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(79,70,229,0.20)',
    borderDark: 'rgba(129,140,248,0.24)',
  },
  'card-generic': {
    id: 'card-generic',
    shortLabel: 'Card',
    accentHex: '#D97706',
    secondaryHex: '#6366F1',
    tintLight:
      'radial-gradient(120% 90% at 96% 8%, rgba(245,158,11,0.11) 0%, rgba(255,255,255,0) 62%)',
    tintDark:
      'radial-gradient(120% 90% at 96% 8%, rgba(245,158,11,0.16) 0%, rgba(18,18,21,0) 62%)',
    borderLight: 'rgba(217,119,6,0.20)',
    borderDark: 'rgba(251,191,36,0.24)',
  },
};

const MATCHERS: Array<{ pattern: RegExp; id: InstitutionId }> = [
  { pattern: /\bhdfc\b/i, id: 'hdfc' },
  { pattern: /\b(sbi|state\s*bank)\b/i, id: 'sbi' },
  { pattern: /\bicici\b/i, id: 'icici' },
  { pattern: /\bindus\s*ind\b/i, id: 'indusind' },
  { pattern: /kudumba\s*shree|kudumba/i, id: 'kudumbashree' },
  { pattern: /\baxis\b/i, id: 'axis' },
  { pattern: /\bkotak\b/i, id: 'kotak' },
  { pattern: /\bfederal\b/i, id: 'federal' },
  { pattern: /\bcanara\b/i, id: 'canara' },
  { pattern: /\b(bob|baroda)\b/i, id: 'bob' },
  { pattern: /\b(pnb|punjab\s*national)\b/i, id: 'pnb' },
  { pattern: /\bidfc\b/i, id: 'idfc' },
  { pattern: /\brbl\b/i, id: 'rbl' },
  { pattern: /\bbajaj\b/i, id: 'bajaj' },
  { pattern: /\bone\s*card\b/i, id: 'onecard' },
  { pattern: /\b(amex|american\s*express)\b/i, id: 'amex' },
  { pattern: /\bhsbc\b/i, id: 'hsbc' },
];

export function resolveInstitutionTheme(name: string, kind: 'loan' | 'card'): InstitutionTheme {
  const cleaned = name.trim();
  for (const m of MATCHERS) {
    if (m.pattern.test(cleaned)) {
      return THEMES[m.id];
    }
  }

  if (kind === 'loan') {
    if (/\b(home|house|housing|mortgage|flat|property)\b/i.test(cleaned)) {
      return THEMES['loan-home'];
    }
    if (/\b(car|auto|vehicle|bike|scooter|ev)\b/i.test(cleaned)) {
      return THEMES['loan-auto'];
    }
    if (/\b(edu|education|study|college|student|school)\b/i.test(cleaned)) {
      return THEMES['loan-edu'];
    }
    if (/\b(gold|jewel)\b/i.test(cleaned)) {
      return THEMES['loan-gold'];
    }
    return THEMES['loan-generic'];
  }

  return THEMES['card-generic'];
}
