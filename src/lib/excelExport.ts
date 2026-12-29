import ExcelJS from 'exceljs';
import { formatINR } from './format';
import {
  computeCardMetrics,
  computeLoanMetrics,
  computeSummaryKPIs,
  mergeSnapshotsWithLive,
} from './metrics';
import type { CreditCard, MonthlySnapshot, SnapshotWithMoM, TermLoan } from './types';

const INR_FMT = '₹#,##,##0';
const INR_SIGNED_FMT = '+₹#,##,##0;-₹#,##,##0;₹0';
const PCT_FMT = '0.0%';

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF1E1B4B' },
};
const SUBHEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF1F5F9' },
};
const TOTAL_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFEEF2FF' },
};
const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
};

function renderTrajectoryChartBase64(ordered: SnapshotWithMoM[]): string | null {
  if (ordered.length === 0 || typeof document === 'undefined') return null;

  const width = 1200;
  const height = 460;
  const pad = { top: 64, right: 44, bottom: 56, left: 112 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Clean white card background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  // Title + Legend
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('Monthly Liability Trajectory', pad.left, 34);

  const legendItems = [
    { label: 'Combined', color: '#4F46E5', x: width - 360 },
    { label: 'Loans', color: '#0284C7', x: width - 230 },
    { label: 'Cards', color: '#D97706', x: width - 125 },
  ];
  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  for (const item of legendItems) {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(item.x, 29, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillText(item.label, item.x + 12, 34);
  }

  // Scale
  const maxVal = Math.max(
    1,
    ...ordered.map((s) => Math.max(s.totalDue, s.loanDue ?? 0, s.cardDue ?? 0))
  );
  const paddedMax = maxVal * 1.12;

  const toX = (idx: number) =>
    ordered.length === 1
      ? pad.left + innerW / 2
      : pad.left + (idx / (ordered.length - 1)) * innerW;
  const toY = (val: number) => pad.top + innerH - (Math.max(0, val) / paddedMax) * innerH;

  // Gridlines & Y-axis labels
  ctx.font = '13px ui-monospace, monospace';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const ratio = i / 4;
    const val = Math.round(paddedMax * ratio);
    const y = pad.top + innerH - ratio * innerH;
    ctx.strokeStyle = i === 0 ? '#CBD5E1' : '#E2E8F0';
    ctx.lineWidth = i === 0 ? 1.5 : 1;
    ctx.setLineDash(i === 0 ? [] : [5, 7]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.fillText(formatINR(val), pad.left - 12, y + 4);
  }
  ctx.setLineDash([]);

  // Combined gradient area
  if (ordered.length > 1) {
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + innerH);
    grad.addColorStop(0, 'rgba(79, 70, 229, 0.22)');
    grad.addColorStop(0.7, 'rgba(16, 185, 129, 0.06)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ordered.forEach((s, i) => {
      const x = toX(i);
      const y = toY(s.totalDue);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(toX(ordered.length - 1), pad.top + innerH);
    ctx.lineTo(toX(0), pad.top + innerH);
    ctx.closePath();
    ctx.fill();
  }

  const drawSeries = (
    getter: (s: SnapshotWithMoM) => number,
    color: string,
    lineWidth: number,
    dashed: boolean
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dashed ? [7, 6] : []);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ordered.forEach((s, i) => {
      const x = toX(i);
      const y = toY(getter(s));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    ordered.forEach((s, i) => {
      const x = toX(i);
      const y = toY(getter(s));
      ctx.fillStyle = s.isLive && !dashed ? '#059669' : '#FFFFFF';
      ctx.strokeStyle = s.isLive && !dashed ? '#059669' : color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, dashed ? 4 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  };

  drawSeries((s) => s.loanDue ?? 0, '#0284C7', 2.25, true);
  drawSeries((s) => s.cardDue ?? 0, '#D97706', 2.25, true);

  const lineGrad = ctx.createLinearGradient(pad.left, 0, width - pad.right, 0);
  lineGrad.addColorStop(0, '#4F46E5');
  lineGrad.addColorStop(1, '#059669');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ordered.forEach((s, i) => {
    const x = toX(i);
    const y = toY(s.totalDue);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ordered.forEach((s, i) => {
    const x = toX(i);
    const y = toY(s.totalDue);
    ctx.fillStyle = s.isLive ? '#059669' : '#FFFFFF';
    ctx.strokeStyle = s.isLive ? '#FFFFFF' : '#4F46E5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, s.isLive ? 7 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // X-axis labels
  ctx.fillStyle = '#475569';
  ctx.font = '13px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ordered.forEach((s, i) => {
    ctx.fillText(s.isLive ? `${s.month} (Live)` : s.month, toX(i), height - 22);
  });

  const dataUrl = canvas.toDataURL('image/png');
  return dataUrl.split(',')[1] ?? null;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = THIN_BORDER;
  });
}

export async function exportPayoffXExcel(params: {
  accountName: string;
  loans: TermLoan[];
  cards: CreditCard[];
  snapshots: MonthlySnapshot[];
}): Promise<void> {
  const { accountName, loans, cards, snapshots } = params;
  const kpis = computeSummaryKPIs(loans, cards, snapshots);
  const ordered = mergeSnapshotsWithLive(snapshots, loans, cards);
  const chartBase64 = renderTrajectoryChartBase64(ordered);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'PayoffX';
  wb.created = new Date();

  const chartImageId = chartBase64
    ? wb.addImage({ base64: chartBase64, extension: 'png' })
    : null;

  /* ── Sheet 1: Summary ────────────────────────────────────────────── */
  const summaryWs = wb.addWorksheet('Summary', {
    views: [{ showGridLines: false }],
  });
  summaryWs.columns = [
    { width: 28 },
    { width: 22 },
    { width: 22 },
    { width: 22 },
  ];

  const titleRow = summaryWs.addRow(['PayoffX — Personal Finance Summary']);
  summaryWs.mergeCells('A1:D1');
  titleRow.height = 30;
  titleRow.getCell(1).font = { bold: true, size: 16, color: { argb: 'FF0F172A' } };
  titleRow.getCell(1).alignment = { vertical: 'middle' };

  const metaRow = summaryWs.addRow([
    `Account: ${accountName}`,
    '',
    `Exported: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })}`,
    '',
  ]);
  metaRow.getCell(1).font = { size: 10, color: { argb: 'FF64748B' } };
  metaRow.getCell(3).font = { size: 10, color: { argb: 'FF64748B' } };
  summaryWs.addRow([]);

  const kpiHeader = summaryWs.addRow(['Metric', 'Value', 'Detail', 'Notes']);
  styleHeaderRow(kpiHeader);

  const summaryRows: Array<[string, number, string, string]> = [
    [
      'Combined Total Liability',
      kpis.combinedLiability,
      INR_FMT,
      `${kpis.loanCount} loans, ${kpis.cardCount} cards`,
    ],
    [
      'Term Loan Balance Due',
      kpis.totalLoanBalance,
      INR_FMT,
      `${formatINR(kpis.totalLoanPrincipal)} principal`,
    ],
    [
      'Term Loan Repaid %',
      kpis.loanRepaidPercent / 100,
      PCT_FMT,
      `${formatINR(kpis.totalLoanRepaid)} repaid`,
    ],
    [
      'Credit Card Total Due',
      kpis.totalCardDue,
      INR_FMT,
      `${formatINR(kpis.totalCardLimit)} limit`,
    ],
    [
      'Credit Card Utilization %',
      kpis.cardUtilizationPercent / 100,
      PCT_FMT,
      `${formatINR(kpis.totalCardAvailable)} available`,
    ],
    [
      'Net Trajectory Delta',
      kpis.netTrajectoryDelta,
      INR_SIGNED_FMT,
      kpis.hasTrajectoryDelta && kpis.earliestMonth && kpis.latestMonth
        ? `${kpis.earliestMonth} → ${kpis.latestMonth}`
        : 'Single point logged',
    ],
  ];

  for (const [label, value, fmt, note] of summaryRows) {
    const r = summaryWs.addRow([label, value, fmt === PCT_FMT ? 'Ratio' : 'INR', note]);
    r.height = 22;
    r.getCell(1).font = { bold: true, color: { argb: 'FF1E293B' } };
    r.getCell(2).numFmt = fmt;
    r.getCell(2).font = { bold: true, color: { argb: 'FF0F172A' } };
    r.getCell(3).font = { color: { argb: 'FF64748B' }, size: 10 };
    r.getCell(4).font = { color: { argb: 'FF475569' }, size: 10 };
    r.eachCell((cell) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle' };
    });
  }

  if (chartImageId !== null) {
    summaryWs.addImage(chartImageId, {
      tl: { col: 0, row: 12 },
      ext: { width: 780, height: 300 },
    });
  }

  /* ── Sheet 2: Term Loans ─────────────────────────────────────────── */
  const loansWs = wb.addWorksheet('Term Loans');
  loansWs.columns = [
    { width: 28 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 14 },
  ];
  const lh = loansWs.addRow([
    'Loan Account',
    'Original Principal',
    'Balance Due',
    'Amount Repaid',
    'Repaid %',
  ]);
  styleHeaderRow(lh);

  loans.forEach((loan, idx) => {
    const rowIdx = idx + 2;
    const { repaidAmount, repaidPercentage } = computeLoanMetrics(loan);
    const r = loansWs.addRow([
      loan.name,
      loan.totalAmount,
      loan.balanceAmount,
      { formula: `MAX(0,B${rowIdx}-C${rowIdx})`, result: repaidAmount },
      { formula: `IF(B${rowIdx}>0,D${rowIdx}/B${rowIdx},0)`, result: repaidPercentage / 100 },
    ]);
    r.height = 20;
    r.getCell(2).numFmt = INR_FMT;
    r.getCell(3).numFmt = INR_FMT;
    r.getCell(4).numFmt = INR_FMT;
    r.getCell(5).numFmt = PCT_FMT;
    if (idx % 2 === 1) {
      r.eachCell((c) => {
        c.fill = SUBHEADER_FILL;
      });
    }
    r.eachCell((c) => {
      c.border = THIN_BORDER;
    });
  });

  if (loans.length > 0) {
    const last = loans.length + 1;
    const tot = loansWs.addRow([
      'Total',
      { formula: `SUM(B2:B${last})`, result: kpis.totalLoanPrincipal },
      { formula: `SUM(C2:C${last})`, result: kpis.totalLoanBalance },
      { formula: `SUM(D2:D${last})`, result: kpis.totalLoanRepaid },
      {
        formula: `IF(B${last + 1}>0,D${last + 1}/B${last + 1},0)`,
        result: kpis.loanRepaidPercent / 100,
      },
    ]);
    tot.height = 22;
    tot.getCell(2).numFmt = INR_FMT;
    tot.getCell(3).numFmt = INR_FMT;
    tot.getCell(4).numFmt = INR_FMT;
    tot.getCell(5).numFmt = PCT_FMT;
    tot.eachCell((c) => {
      c.fill = TOTAL_FILL;
      c.font = { bold: true };
      c.border = THIN_BORDER;
    });
  }

  /* ── Sheet 3: Credit Cards ───────────────────────────────────────── */
  const cardsWs = wb.addWorksheet('Credit Cards');
  cardsWs.columns = [
    { width: 26 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 14 },
    { width: 14 },
  ];
  const ch = cardsWs.addRow([
    'Credit Card',
    'Total Limit',
    'Current Due',
    'Available Limit',
    'Utilization %',
    'Health',
  ]);
  styleHeaderRow(ch);

  cards.forEach((card, idx) => {
    const rowIdx = idx + 2;
    const { availableLimit, utilizationPercentage, healthTier } = computeCardMetrics(card);
    const tierLabel =
      healthTier === 'healthy' ? 'Healthy' : healthTier === 'moderate' ? 'Moderate' : 'High';
    const r = cardsWs.addRow([
      card.name,
      card.totalLimit,
      card.dueAmount,
      { formula: `MAX(0,B${rowIdx}-C${rowIdx})`, result: availableLimit },
      {
        formula: `IF(B${rowIdx}>0,C${rowIdx}/B${rowIdx},0)`,
        result: utilizationPercentage / 100,
      },
      tierLabel,
    ]);
    r.height = 20;
    r.getCell(2).numFmt = INR_FMT;
    r.getCell(3).numFmt = INR_FMT;
    r.getCell(4).numFmt = INR_FMT;
    r.getCell(5).numFmt = PCT_FMT;
    if (idx % 2 === 1) {
      r.eachCell((c) => {
        c.fill = SUBHEADER_FILL;
      });
    }
    r.eachCell((c) => {
      c.border = THIN_BORDER;
    });
  });

  if (cards.length > 0) {
    const last = cards.length + 1;
    const tot = cardsWs.addRow([
      'Total',
      { formula: `SUM(B2:B${last})`, result: kpis.totalCardLimit },
      { formula: `SUM(C2:C${last})`, result: kpis.totalCardDue },
      { formula: `SUM(D2:D${last})`, result: kpis.totalCardAvailable },
      {
        formula: `IF(B${last + 1}>0,C${last + 1}/B${last + 1},0)`,
        result: kpis.cardUtilizationPercent / 100,
      },
      '',
    ]);
    tot.height = 22;
    tot.getCell(2).numFmt = INR_FMT;
    tot.getCell(3).numFmt = INR_FMT;
    tot.getCell(4).numFmt = INR_FMT;
    tot.getCell(5).numFmt = PCT_FMT;
    tot.eachCell((c) => {
      c.fill = TOTAL_FILL;
      c.font = { bold: true };
      c.border = THIN_BORDER;
    });
  }

  /* ── Sheet 4: Monthly Trajectory ─────────────────────────────────── */
  const trajWs = wb.addWorksheet('Monthly Trajectory');
  trajWs.columns = [
    { width: 16 },
    { width: 18 },
    { width: 18 },
    { width: 20 },
    { width: 18 },
    { width: 12 },
  ];
  const th = trajWs.addRow([
    'Month',
    'Loan Due',
    'Card Due',
    'Combined Total Due',
    'MoM Delta',
    'Source',
  ]);
  styleHeaderRow(th);

  ordered.forEach((snap, idx) => {
    const rowIdx = idx + 2;
    const loanVal = snap.loanDue ?? 0;
    const cardVal = snap.cardDue ?? 0;
    const r = trajWs.addRow([
      snap.month,
      loanVal,
      cardVal,
      { formula: `B${rowIdx}+C${rowIdx}`, result: snap.totalDue },
      snap.momDelta === null ? null : snap.momDelta,
      snap.isLive ? 'Live' : 'Saved',
    ]);
    r.height = 20;
    r.getCell(2).numFmt = INR_FMT;
    r.getCell(3).numFmt = INR_FMT;
    r.getCell(4).numFmt = INR_FMT;
    if (snap.momDelta !== null) {
      r.getCell(5).numFmt = INR_SIGNED_FMT;
    }
    if (idx % 2 === 1) {
      r.eachCell((c) => {
        c.fill = SUBHEADER_FILL;
      });
    }
    r.eachCell((c) => {
      c.border = THIN_BORDER;
    });
  });

  if (chartImageId !== null) {
    trajWs.addImage(chartImageId, {
      tl: { col: 0, row: ordered.length + 3 },
      ext: { width: 780, height: 300 },
    });
  }

  // Trigger browser download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `payoffx-report-${new Date().toISOString().slice(0, 10)}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
