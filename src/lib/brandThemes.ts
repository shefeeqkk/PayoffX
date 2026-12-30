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
  tintLight: string;
  tintDark: string;
  borderLight: string;
  borderDark: string;
}

const THEMES: Record<InstitutionId, InstitutionTheme> = {
  hdfc: {
    id: 'hdfc',
    shortLabel: 'HDFC',
    accentHex: '#004C8F',
    secondaryHex: '#ED232A',
    tintLight:
      'linear-gradient(135deg, rgba(0,76,143,0.085) 0%, rgba(255,255,255,0) 58%, rgba(237,35,42,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(0,115,214,0.18) 0%, rgba(18,18,21,0) 58%, rgba(237,35,42,0.12) 100%)',
    borderLight: 'rgba(0,76,143,0.22)',
    borderDark: 'rgba(56,140,220,0.28)',
  },
  sbi: {
    id: 'sbi',
    shortLabel: 'SBI',
    accentHex: '#1A73E8',
    secondaryHex: '#0B4A99',
    tintLight:
      'linear-gradient(135deg, rgba(26,115,232,0.09) 0%, rgba(255,255,255,0) 60%, rgba(14,165,233,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(26,115,232,0.20) 0%, rgba(18,18,21,0) 62%, rgba(56,189,248,0.10) 100%)',
    borderLight: 'rgba(26,115,232,0.24)',
    borderDark: 'rgba(56,189,248,0.28)',
  },
  icici: {
    id: 'icici',
    shortLabel: 'ICICI',
    accentHex: '#F37021',
    secondaryHex: '#9E1F2E',
    tintLight:
      'linear-gradient(135deg, rgba(243,112,33,0.09) 0%, rgba(255,255,255,0) 58%, rgba(158,31,46,0.07) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(243,112,33,0.18) 0%, rgba(18,18,21,0) 58%, rgba(190,45,60,0.14) 100%)',
    borderLight: 'rgba(243,112,33,0.26)',
    borderDark: 'rgba(243,112,33,0.32)',
  },
  indusind: {
    id: 'indusind',
    shortLabel: 'INDUSIND',
    accentHex: '#98272A',
    secondaryHex: '#C59B27',
    tintLight:
      'linear-gradient(135deg, rgba(152,39,42,0.09) 0%, rgba(255,255,255,0) 60%, rgba(197,155,39,0.07) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(185,55,60,0.20) 0%, rgba(18,18,21,0) 60%, rgba(217,175,55,0.10) 100%)',
    borderLight: 'rgba(152,39,42,0.24)',
    borderDark: 'rgba(220,90,95,0.28)',
  },
  kudumbashree: {
    id: 'kudumbashree',
    shortLabel: 'KUDUMBASHREE',
    accentHex: '#0F766E',
    secondaryHex: '#D97706',
    tintLight:
      'linear-gradient(135deg, rgba(16,185,129,0.10) 0%, rgba(255,255,255,0) 58%, rgba(217,119,6,0.08) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(16,185,129,0.19) 0%, rgba(18,18,21,0) 58%, rgba(245,158,11,0.11) 100%)',
    borderLight: 'rgba(15,118,110,0.24)',
    borderDark: 'rgba(52,211,153,0.28)',
  },
  axis: {
    id: 'axis',
    shortLabel: 'AXIS',
    accentHex: '#97144D',
    secondaryHex: '#D946EF',
    tintLight:
      'linear-gradient(135deg, rgba(151,20,77,0.09) 0%, rgba(255,255,255,0) 60%, rgba(151,20,77,0.04) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(190,45,105,0.20) 0%, rgba(18,18,21,0) 62%, rgba(190,45,105,0.08) 100%)',
    borderLight: 'rgba(151,20,77,0.24)',
    borderDark: 'rgba(220,75,135,0.28)',
  },
  kotak: {
    id: 'kotak',
    shortLabel: 'KOTAK',
    accentHex: '#ED1C24',
    secondaryHex: '#003874',
    tintLight:
      'linear-gradient(135deg, rgba(237,28,36,0.08) 0%, rgba(255,255,255,0) 58%, rgba(0,56,116,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(237,28,36,0.17) 0%, rgba(18,18,21,0) 58%, rgba(56,115,200,0.12) 100%)',
    borderLight: 'rgba(237,28,36,0.22)',
    borderDark: 'rgba(248,113,113,0.28)',
  },
  federal: {
    id: 'federal',
    shortLabel: 'FEDERAL',
    accentHex: '#004E9A',
    secondaryHex: '#F9B208',
    tintLight:
      'linear-gradient(135deg, rgba(0,78,154,0.09) 0%, rgba(255,255,255,0) 58%, rgba(249,178,8,0.09) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(0,112,214,0.18) 0%, rgba(18,18,21,0) 58%, rgba(249,178,8,0.11) 100%)',
    borderLight: 'rgba(0,78,154,0.24)',
    borderDark: 'rgba(56,140,220,0.28)',
  },
  canara: {
    id: 'canara',
    shortLabel: 'CANARA',
    accentHex: '#00AEEF',
    secondaryHex: '#F7B500',
    tintLight:
      'linear-gradient(135deg, rgba(0,174,239,0.09) 0%, rgba(255,255,255,0) 60%, rgba(247,181,0,0.08) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(0,174,239,0.18) 0%, rgba(18,18,21,0) 60%, rgba(247,181,0,0.10) 100%)',
    borderLight: 'rgba(0,174,239,0.26)',
    borderDark: 'rgba(56,189,248,0.28)',
  },
  bob: {
    id: 'bob',
    shortLabel: 'BOB',
    accentHex: '#F26522',
    secondaryHex: '#B4420F',
    tintLight:
      'linear-gradient(135deg, rgba(242,101,34,0.09) 0%, rgba(255,255,255,0) 62%, rgba(242,101,34,0.04) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(242,101,34,0.19) 0%, rgba(18,18,21,0) 62%, rgba(242,101,34,0.08) 100%)',
    borderLight: 'rgba(242,101,34,0.25)',
    borderDark: 'rgba(251,146,60,0.28)',
  },
  pnb: {
    id: 'pnb',
    shortLabel: 'PNB',
    accentHex: '#A20A3A',
    secondaryHex: '#F7A81B',
    tintLight:
      'linear-gradient(135deg, rgba(162,10,58,0.09) 0%, rgba(255,255,255,0) 58%, rgba(247,168,27,0.08) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(195,40,85,0.20) 0%, rgba(18,18,21,0) 58%, rgba(247,168,27,0.11) 100%)',
    borderLight: 'rgba(162,10,58,0.24)',
    borderDark: 'rgba(244,114,182,0.28)',
  },
  idfc: {
    id: 'idfc',
    shortLabel: 'IDFC',
    accentHex: '#9C1D26',
    secondaryHex: '#64748B',
    tintLight:
      'linear-gradient(135deg, rgba(156,29,38,0.09) 0%, rgba(255,255,255,0) 62%, rgba(100,116,139,0.05) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(190,45,55,0.20) 0%, rgba(18,18,21,0) 62%, rgba(148,163,184,0.08) 100%)',
    borderLight: 'rgba(156,29,38,0.24)',
    borderDark: 'rgba(248,113,113,0.26)',
  },
  rbl: {
    id: 'rbl',
    shortLabel: 'RBL',
    accentHex: '#1D4ED8',
    secondaryHex: '#DC2626',
    tintLight:
      'linear-gradient(135deg, rgba(29,78,216,0.08) 0%, rgba(255,255,255,0) 58%, rgba(220,38,38,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(59,130,246,0.18) 0%, rgba(18,18,21,0) 58%, rgba(220,38,38,0.12) 100%)',
    borderLight: 'rgba(29,78,216,0.22)',
    borderDark: 'rgba(96,165,250,0.28)',
  },
  bajaj: {
    id: 'bajaj',
    shortLabel: 'BAJAJ',
    accentHex: '#005BAC',
    secondaryHex: '#0EA5E9',
    tintLight:
      'linear-gradient(135deg, rgba(0,91,172,0.09) 0%, rgba(255,255,255,0) 62%, rgba(14,165,233,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(0,115,214,0.20) 0%, rgba(18,18,21,0) 62%, rgba(56,189,248,0.10) 100%)',
    borderLight: 'rgba(0,91,172,0.24)',
    borderDark: 'rgba(56,189,248,0.28)',
  },
  onecard: {
    id: 'onecard',
    shortLabel: 'ONE',
    accentHex: '#334155',
    secondaryHex: '#6366F1',
    tintLight:
      'linear-gradient(135deg, rgba(51,65,85,0.08) 0%, rgba(255,255,255,0) 58%, rgba(99,102,241,0.07) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(148,163,184,0.14) 0%, rgba(18,18,21,0) 58%, rgba(99,102,241,0.16) 100%)',
    borderLight: 'rgba(51,65,85,0.22)',
    borderDark: 'rgba(148,163,184,0.26)',
  },
  amex: {
    id: 'amex',
    shortLabel: 'AMEX',
    accentHex: '#006FCF',
    secondaryHex: '#0284C7',
    tintLight:
      'linear-gradient(135deg, rgba(0,111,207,0.09) 0%, rgba(255,255,255,0) 62%, rgba(14,165,233,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(0,111,207,0.20) 0%, rgba(18,18,21,0) 62%, rgba(56,189,248,0.10) 100%)',
    borderLight: 'rgba(0,111,207,0.24)',
    borderDark: 'rgba(56,189,248,0.28)',
  },
  hsbc: {
    id: 'hsbc',
    shortLabel: 'HSBC',
    accentHex: '#DB0011',
    secondaryHex: '#475569',
    tintLight:
      'linear-gradient(135deg, rgba(219,0,17,0.08) 0%, rgba(255,255,255,0) 62%, rgba(71,85,105,0.05) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(219,0,17,0.18) 0%, rgba(18,18,21,0) 62%, rgba(148,163,184,0.08) 100%)',
    borderLight: 'rgba(219,0,17,0.22)',
    borderDark: 'rgba(248,113,113,0.28)',
  },
  'loan-home': {
    id: 'loan-home',
    shortLabel: 'HOME',
    accentHex: '#4F46E5',
    secondaryHex: '#0EA5E9',
    tintLight:
      'linear-gradient(135deg, rgba(79,70,229,0.07) 0%, rgba(255,255,255,0) 62%, rgba(14,165,233,0.05) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(99,102,241,0.16) 0%, rgba(18,18,21,0) 62%, rgba(56,189,248,0.08) 100%)',
    borderLight: 'rgba(79,70,229,0.20)',
    borderDark: 'rgba(129,140,248,0.25)',
  },
  'loan-auto': {
    id: 'loan-auto',
    shortLabel: 'AUTO',
    accentHex: '#0284C7',
    secondaryHex: '#6366F1',
    tintLight:
      'linear-gradient(135deg, rgba(2,132,199,0.07) 0%, rgba(255,255,255,0) 62%, rgba(99,102,241,0.05) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(14,165,233,0.16) 0%, rgba(18,18,21,0) 62%, rgba(99,102,241,0.08) 100%)',
    borderLight: 'rgba(2,132,199,0.20)',
    borderDark: 'rgba(56,189,248,0.25)',
  },
  'loan-edu': {
    id: 'loan-edu',
    shortLabel: 'EDU',
    accentHex: '#7C3AED',
    secondaryHex: '#6366F1',
    tintLight:
      'linear-gradient(135deg, rgba(124,58,237,0.07) 0%, rgba(255,255,255,0) 62%, rgba(99,102,241,0.05) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(139,92,246,0.16) 0%, rgba(18,18,21,0) 62%, rgba(99,102,241,0.08) 100%)',
    borderLight: 'rgba(124,58,237,0.20)',
    borderDark: 'rgba(167,139,250,0.25)',
  },
  'loan-gold': {
    id: 'loan-gold',
    shortLabel: 'GOLD',
    accentHex: '#B45309',
    secondaryHex: '#F59E0B',
    tintLight:
      'linear-gradient(135deg, rgba(217,119,6,0.09) 0%, rgba(255,255,255,0) 62%, rgba(245,158,11,0.06) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(245,158,11,0.16) 0%, rgba(18,18,21,0) 62%, rgba(251,191,36,0.08) 100%)',
    borderLight: 'rgba(217,119,6,0.24)',
    borderDark: 'rgba(251,191,36,0.26)',
  },
  'loan-generic': {
    id: 'loan-generic',
    shortLabel: 'LOAN',
    accentHex: '#4F46E5',
    secondaryHex: '#10B981',
    tintLight:
      'linear-gradient(135deg, rgba(79,70,229,0.06) 0%, rgba(255,255,255,0) 62%, rgba(16,185,129,0.04) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(99,102,241,0.14) 0%, rgba(18,18,21,0) 62%, rgba(16,185,129,0.07) 100%)',
    borderLight: 'rgba(79,70,229,0.18)',
    borderDark: 'rgba(129,140,248,0.22)',
  },
  'card-generic': {
    id: 'card-generic',
    shortLabel: 'CARD',
    accentHex: '#D97706',
    secondaryHex: '#6366F1',
    tintLight:
      'linear-gradient(135deg, rgba(245,158,11,0.06) 0%, rgba(255,255,255,0) 62%, rgba(99,102,241,0.04) 100%)',
    tintDark:
      'linear-gradient(135deg, rgba(245,158,11,0.13) 0%, rgba(18,18,21,0) 62%, rgba(99,102,241,0.07) 100%)',
    borderLight: 'rgba(217,119,6,0.18)',
    borderDark: 'rgba(251,191,36,0.22)',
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
