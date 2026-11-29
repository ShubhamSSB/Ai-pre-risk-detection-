import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CsvAnalysisReport, MarketAnalysisReport, RiskAssessmentReport, SimPerformanceReport } from '../types';

export function sanitizeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function downloadSampleForexCsv(): void {
  const rows = [
    ['Date', 'Exit_Date', 'Pair', 'Side', 'Entry_Price', 'Exit_Price', 'Lots', 'Stop_Loss', 'Target_Price', 'Commission', 'Profit_Loss'],
    ['2026-09-02 08:30', '2026-09-02 12:15', 'EUR/USD', 'BUY', '1.1045', '1.1095', '0.50', '1.1020', '1.1095', '3.50', '250.00'],
    ['2026-09-03 09:10', '2026-09-03 10:40', 'GBP/USD', 'SELL', '1.3140', '1.3175', '0.50', '1.3175', '1.3070', '3.50', '-175.00'],
    ['2026-09-04 13:20', '2026-09-04 15:45', 'USD/JPY', 'BUY', '145.20', '145.95', '0.40', '144.85', '146.00', '2.80', '206.00'],
    ['2026-09-05 08:05', '2026-09-05 08:40', 'GBP/JPY', 'BUY', '191.40', '190.55', '0.80', '', '192.20', '5.60', '-465.00'],
    ['2026-09-05 09:05', '2026-09-05 09:42', 'GBP/JPY', 'BUY', '190.65', '190.10', '1.00', '', '191.50', '7.00', '-380.00'],
    ['2026-09-05 10:15', '2026-09-05 11:00', 'GBP/JPY', 'SELL', '190.20', '190.75', '1.00', '', '189.40', '7.00', '-375.00'],
    ['2026-09-05 13:30', '2026-09-05 14:10', 'EUR/USD', 'BUY', '1.1080', '1.1060', '0.80', '1.1060', '1.1120', '5.60', '-160.00'],
    ['2026-09-05 14:45', '2026-09-05 15:30', 'XAU/USD', 'BUY', '2512.00', '2505.50', '0.30', '', '2525.00', '4.20', '-195.00'],
    ['2026-09-09 08:20', '2026-09-09 13:05', 'EUR/USD', 'BUY', '1.1030', '1.1078', '0.40', '1.1005', '1.1080', '2.80', '192.00'],
    ['2026-09-10 09:30', '2026-09-10 14:15', 'USD/INR', 'BUY', '83.92', '84.08', '1.00', '83.84', '84.10', '2.00', '190.00'],
    ['2026-09-11 12:10', '2026-09-11 16:00', 'AUD/USD', 'SELL', '0.6710', '0.6668', '0.50', '0.6730', '0.6665', '3.50', '210.00'],
    ['2026-09-12 08:40', '2026-09-12 09:50', 'GBP/JPY', 'SELL', '188.90', '189.65', '0.60', '', '187.80', '4.20', '-310.00'],
    ['2026-09-16 09:00', '2026-09-16 14:30', 'EUR/USD', 'BUY', '1.1110', '1.1162', '0.50', '1.1085', '1.1165', '3.50', '260.00'],
    ['2026-09-18 13:45', '2026-09-18 17:10', 'USD/JPY', 'SELL', '143.80', '142.90', '0.40', '144.25', '142.85', '2.80', '252.00'],
    ['2026-09-19 08:30', '2026-09-19 10:15', 'GBP/USD', 'BUY', '1.3260', '1.3215', '0.60', '1.3215', '1.3340', '4.20', '-270.00'],
    ['2026-09-23 09:15', '2026-09-23 13:45', 'EUR/USD', 'SELL', '1.1145', '1.1095', '0.50', '1.1170', '1.1090', '3.50', '250.00'],
    ['2026-09-25 14:00', '2026-09-25 16:30', 'USD/INR', 'BUY', '83.62', '83.76', '1.00', '83.55', '83.78', '2.00', '167.00'],
    ['2026-09-26 10:00', '2026-09-26 11:20', 'GBP/JPY', 'BUY', '193.20', '192.40', '0.70', '', '194.20', '4.90', '-388.00'],
    ['2026-10-01 08:45', '2026-10-01 14:00', 'EUR/USD', 'SELL', '1.1130', '1.1065', '0.50', '1.1160', '1.1060', '3.50', '325.00'],
    ['2026-10-03 12:30', '2026-10-03 15:10', 'USD/JPY', 'BUY', '146.40', '147.25', '0.40', '146.00', '147.30', '2.80', '231.00'],
  ];

  const csvContent = rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sample_forex_trading_history.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCleanedTradesCsv(report: CsvAnalysisReport): void {
  const headers = ['Date', 'Symbol', 'Side', 'Entry Price', 'Exit Price', 'Quantity', 'Stop Loss', 'Charges', 'Net PnL'];
  const lines = [
    headers.join(','),
    ...report.sampleRows.map((r) =>
      [
        r.date,
        r.symbol,
        r.side,
        r.entryPrice ?? '',
        r.exitPrice ?? '',
        r.quantity ?? '',
        r.stopLoss ?? '',
        r.charges,
        r.netPnl,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cleaned_${report.fileName.replace(/\.csv$/i, '')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsvReportPdf(report: CsvAnalysisReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('Veltrix FX — AI Trading Performance Report', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `File: ${report.fileName}  |  Generated: ${new Date(report.createdAt || Date.now()).toLocaleString()}`,
    margin,
    y
  );
  y += 20;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Verdict: ${report.aiFeedback.overallResult}`, margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(report.aiFeedback.performanceSummary, 515);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Total Valid Trades', String(report.stats.totalTrades), 'Win Rate', `${report.stats.winRatePct}%`],
      ['Winning / Losing', `${report.stats.winningTrades} / ${report.stats.losingTrades}`, 'Net P&L', report.stats.netPnl.toFixed(2)],
      ['Gross Profit', report.stats.totalGrossProfit.toFixed(2), 'Gross Loss', report.stats.totalGrossLoss.toFixed(2)],
      ['Average Win', report.stats.avgWin.toFixed(2), 'Average Loss', report.stats.avgLoss.toFixed(2)],
      ['Profit Factor', report.stats.profitFactor != null ? String(report.stats.profitFactor) : 'N/A', 'Max Drawdown', report.stats.maxDrawdown.toFixed(2)],
      ['Total Charges', report.stats.totalCharges.toFixed(2), 'Max Loss Streak', String(report.stats.maxConsecutiveLosses)],
      ['Best Instrument', report.stats.bestSymbol ? `${report.stats.bestSymbol.symbol} (${report.stats.bestSymbol.netPnl})` : 'N/A', 'Worst Instrument', report.stats.worstSymbol ? `${report.stats.worstSymbol.symbol} (${report.stats.worstSymbol.netPnl})` : 'N/A'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 6 },
  });

  const nextY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 180;

  const sections: Array<[string, string[]]> = [
    ['Detected Trading Mistakes', report.aiFeedback.detectedMistakes],
    ['Preventive Recommendations', report.aiFeedback.preventiveRecommendations],
    ['Strengths', report.aiFeedback.strengths],
    ['Actionable Next Steps', report.aiFeedback.actionableSuggestions],
  ];

  let curY = nextY + 20;
  for (const [title, items] of sections) {
    if (!items || items.length === 0) continue;
    if (curY > 730) {
      doc.addPage();
      curY = 48;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, curY);
    curY += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, 510);
      if (curY + wrapped.length * 13 > 780) {
        doc.addPage();
        curY = 48;
      }
      doc.text(wrapped, margin + 6, curY);
      curY += wrapped.length * 13 + 4;
    }
    curY += 8;
  }

  doc.save(`veltrix_csv_analysis_${report.fileName.replace(/\.csv$/i, '')}.pdf`);
}

function getPdfRiskRgb(score: number): [number, number, number] {
  if (score <= 30) return [22, 163, 74];
  if (score <= 60) return [202, 138, 4];
  if (score <= 80) return [234, 88, 12];
  return [220, 38, 38];
}

export function exportRiskReportPdf(report: RiskAssessmentReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = 595;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('VELTRIX FX — DETAILED AI RISK DETECTION & PREVENTION REPORT', margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Asset: ${report.symbol} (${report.direction})   |   Date: ${new Date(report.createdAt || Date.now()).toLocaleString()}   |   Data Feed: ${report.marketVolatilityContext.dataSource}`,
    margin,
    54
  );

  y = 96;

  // Visual Risk Meter Bar + Score Box
  const [r, g, b] = getPdfRiskRgb(report.overallScore);
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 74, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(r, g, b);
  doc.text(`${report.overallScore}/100`, margin + 16, y + 36);

  doc.setFontSize(11);
  doc.text(report.riskCategory, margin + 16, y + 54);

  // Segmented 0-100 risk meter bar
  const barX = margin + 145;
  const barY = y + 22;
  const barW = contentWidth - 165;
  doc.setFillColor(22, 163, 74);
  doc.rect(barX, barY, barW * 0.3, 12, 'F');
  doc.setFillColor(202, 138, 4);
  doc.rect(barX + barW * 0.3, barY, barW * 0.3, 12, 'F');
  doc.setFillColor(234, 88, 12);
  doc.rect(barX + barW * 0.6, barY, barW * 0.2, 12, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(barX + barW * 0.8, barY, barW * 0.2, 12, 'F');

  // Needle marker on bar
  const needleX = barX + (Math.min(100, Math.max(0, report.overallScore)) / 100) * barW;
  doc.setFillColor(15, 23, 42);
  doc.triangle(needleX, barY - 2, needleX - 5, barY - 10, needleX + 5, barY - 10, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('0–30 LOW', barX, barY + 24);
  doc.text('31–60 MEDIUM', barX + barW * 0.3, barY + 24);
  doc.text('61–80 HIGH', barX + barW * 0.6, barY + 24);
  doc.text('81–100 CRITICAL', barX + barW * 0.78, barY + 24);

  y += 92;

  // Section 1 & 2: Executive Summary & Trade Exposure Table
  const detail = report.detailedReport;
  const writeSection = (title: string, text: string) => {
    ensureSpace(54);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(text, contentWidth);
    ensureSpace(wrapped.length * 13 + 10);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 13 + 12;
  };

  writeSection('1. Executive Risk Summary', detail?.executiveSummary || report.aiExplanation);

  // Trade & Market Exposure Summary Table
  autoTable(doc, {
    startY: y,
    head: [['Trade Parameter', 'Value', 'Exposure / Volatility Metric', 'Value']],
    body: [
      ['Asset & Direction', `${report.symbol} (${report.direction})`, 'Capital at Risk', report.tradeSummary.capitalAtRiskAmount != null ? `${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount} (${report.tradeSummary.capitalAtRiskPct}%)` : 'Unbounded (No SL)'],
      ['Entry / SL / TP', `${report.inputs.entryPrice} / ${report.inputs.stopLoss ?? 'None'} / ${report.inputs.takeProfit ?? 'None'}`, 'Risk-Reward Ratio', report.tradeSummary.riskRewardRatio != null ? `1 : ${report.tradeSummary.riskRewardRatio}` : 'N/A'],
      ['Account Balance & Leverage', `${report.inputs.accountCurrency} ${report.inputs.accountBalance} (1:${report.inputs.leverage})`, 'Position Notional / Margin', `${report.tradeSummary.positionNotional} / ${report.tradeSummary.marginRequired}`],
      ['Mindset & Session', `${report.inputs.emotionalState} · ${report.inputs.tradingSession.split(' (')[0]}`, 'Live Market ATR / Shock', `${report.marketVolatilityContext.atrPct ?? 'N/A'}% · ${report.marketVolatilityContext.suddenMoveDetected ? 'Shock Detected' : 'Normal'}`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });
  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 110) + 18;

  // Visual Top-6 Risk Factor Horizontal Bar Chart
  const topFactors = [...report.factors].sort((a, b) => b.score - a.score).slice(0, 6);
  ensureSpace(145);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Top Risk Factor Contributions (Visual Score Chart)', margin, y);
  y += 16;

  for (const f of topFactors) {
    const pct = f.maxScore > 0 ? f.score / f.maxScore : 0;
    const [fr, fg, fb] =
      f.severity === 'CRITICAL'
        ? [220, 38, 38]
        : f.severity === 'HIGH'
          ? [234, 88, 12]
          : f.severity === 'MEDIUM'
            ? [202, 138, 4]
            : [22, 163, 74];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(f.name.slice(0, 28), margin, y + 8);
    doc.setFillColor(226, 232, 240);
    doc.rect(margin + 150, y, 280, 9, 'F');
    doc.setFillColor(fr, fg, fb);
    doc.rect(margin + 150, y, Math.max(2, 280 * pct), 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text(`${f.score}/${f.maxScore} (${f.severity})`, margin + 438, y + 8);
    y += 17;
  }
  y += 10;

  // Detailed Analytical Sections
  if (detail) {
    writeSection('3. Potential Financial Exposure', detail.potentialFinancialExposure);
    writeSection('4. Maximum Drawdown Analysis', detail.maxDrawdownAnalysis);
    writeSection('5. Market Volatility Analysis', detail.volatilityAnalysis);
    writeSection('6. Trading Behaviour Analysis', detail.tradingBehaviourAnalysis);
  } else {
    writeSection('3. AI Risk Assessment Narrative', report.aiExplanation);
  }

  const writeBulletList = (title: string, items: string[]) => {
    if (!items || items.length === 0) return;
    ensureSpace(40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, contentWidth - 10);
      ensureSpace(wrapped.length * 12 + 5);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 12 + 4;
    }
    y += 8;
  };

  if (detail?.detectedRiskPatterns?.length) {
    writeBulletList('7. Detected Risk Patterns', detail.detectedRiskPatterns);
  }
  writeBulletList('8. Prioritized Preventive Action Plan', report.preventiveRecommendations);
  if (detail?.suggestedImprovements?.length) {
    writeBulletList('9. Suggested Improvements & Risk Rules', detail.suggestedImprovements);
  }

  // Full 13-Factor Audit Table
  ensureSpace(90);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('10. Complete 13-Factor Transparent Risk Audit Table', margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [['Risk Factor', 'Score', 'Severity', 'Observed Data', 'Preventive Action']],
    body: report.factors.map((f) => [
      f.name,
      `${f.score}/${f.maxScore}`,
      f.severity,
      f.metricValue,
      f.preventiveAction,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8 },
    styles: { fontSize: 7.8, cellPadding: 4.5 },
    columnStyles: { 4: { cellWidth: 185 } },
  });

  doc.save(`veltrix_detailed_risk_report_${report.symbol.replace(/[^\w]/g, '_')}.pdf`);
}

export function exportMarketReportPdf(report: MarketAnalysisReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`Veltrix FX — AI Market Analysis: ${report.displayName}`, margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Timeframe: ${report.timeframe} | Source: ${report.dataSource} (${report.dataStatus}) | Verdict: ${report.aiVerdict.verdict}`,
    margin,
    y
  );
  y += 20;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  const lines = doc.splitTextToSize(report.aiVerdict.explanation, 515);
  doc.text(lines, margin, y);
  y += lines.length * 14 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Analytical Field', 'Value', 'Analytical Field', 'Value']],
    body: [
      ['Current Price', String(report.technical.currentPrice), 'Analytical Verdict', report.aiVerdict.verdict],
      ['Market Direction', report.aiVerdict.marketDirection, 'Methodology Score', `${report.aiVerdict.methodologyScore}/100`],
      ['Potential Entry', String(report.aiVerdict.potentialEntry), 'Potential Stop-Loss', String(report.aiVerdict.potentialStopLoss)],
      ['Target 1 / Target 2', `${report.aiVerdict.target1} / ${report.aiVerdict.target2}`, 'Risk-Reward Ratio', report.aiVerdict.riskRewardRatio],
      ['RSI(14)', `${report.technical.rsi14 ?? 'N/A'} (${report.technical.rsiState})`, 'MACD', report.technical.macd.crossover],
      ['Support Levels', report.technical.supportLevels.join(', '), 'Resistance Levels', report.technical.resistanceLevels.join(', ')],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 6 },
  });

  doc.save(`veltrix_market_analysis_${report.displayName.replace(/[^\w]/g, '_')}.pdf`);
}

export function exportSimPerformanceReportPdf(report: SimPerformanceReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = 595;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('VELTRIX FX — PAPER TRADING SIMULATION REPORT', margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Session: ${report.sessionName}  |  Virtual Capital Only (${report.currency})  |  Generated: ${new Date(report.generatedAt).toLocaleString()}`,
    margin,
    54
  );

  y = 96;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Executive Performance Summary', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(report.aiSummary, contentWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 13 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Initial Virtual Balance', `${report.currency} ${report.initialBalance.toLocaleString()}`, 'Final Account Equity', `${report.currency} ${report.finalEquity.toLocaleString()}`],
      ['Available Virtual Cash', `${report.currency} ${report.availableCash.toLocaleString()}`, 'Invested Capital', `${report.currency} ${report.totalInvestedCapital.toLocaleString()}`],
      ['Net P&L', `${report.currency} ${report.netPnl >= 0 ? '+' : ''}${report.netPnl.toFixed(2)}`, 'Overall Return %', `${report.returnPct >= 0 ? '+' : ''}${report.returnPct.toFixed(2)}%`],
      ['Realized / Unrealized P&L', `${report.realizedPnl.toFixed(2)} / ${report.unrealizedPnl.toFixed(2)}`, 'Total Closed Trades', `${report.totalTrades} (${report.winningTrades}W / ${report.losingTrades}L)`],
      ['Win Rate', `${report.winRatePct.toFixed(1)}%`, 'Profit Factor', report.profitFactor != null ? String(report.profitFactor) : 'N/A'],
      ['Average Win / Average Loss', `${report.avgWin.toFixed(2)} / ${report.avgLoss.toFixed(2)}`, 'Maximum Drawdown', `${report.currency} ${report.maxDrawdown.toFixed(2)}`],
      ['Best Trade', report.bestTrade ? `${report.bestTrade.symbol} (+${report.bestTrade.netPnl.toFixed(2)})` : 'N/A', 'Worst Trade', report.worstTrade ? `${report.worstTrade.symbol} (${report.worstTrade.netPnl.toFixed(2)})` : 'N/A'],
      ['Total Fees & Slippage', `${report.currency} ${report.totalCharges.toFixed(2)}`, 'Stop-Loss Coverage', `${report.riskAnalysis.stopLossCoveragePct}%`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 180) + 18;

  if (report.assetWisePerformance.length > 0) {
    ensureSpace(100);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('2. Asset-Wise Performance Breakdown', margin, y);
    y += 10;

    autoTable(doc, {
      startY: y,
      head: [['Instrument', 'Trades', 'Win Rate', `Net P&L (${report.currency})`]],
      body: report.assetWisePerformance.map((a) => [
        a.asset,
        String(a.trades),
        `${a.winRate}%`,
        `${a.pnl >= 0 ? '+' : ''}${a.pnl.toFixed(2)}`,
      ]),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8.5, cellPadding: 5 },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 90) + 18;
  }

  ensureSpace(80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Portfolio Risk Analysis', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const riskLines = doc.splitTextToSize(
    `${report.riskAnalysis.summary} Open Positions: ${report.riskAnalysis.openPositionsCount} (${report.riskAnalysis.unprotectedPositionsCount} without SL) | Active Exposure: ${report.riskAnalysis.currentExposurePct}% | Top Asset Concentration: ${report.riskAnalysis.topAssetConcentrationPct}%.`,
    contentWidth
  );
  doc.text(riskLines, margin, y);
  y += riskLines.length * 13 + 14;

  if (report.aiRecommendations.length > 0) {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('4. AI-Generated Improvement Recommendations', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const rec of report.aiRecommendations) {
      const wrapped = doc.splitTextToSize(`• ${rec}`, contentWidth - 10);
      ensureSpace(wrapped.length * 13 + 6);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 13 + 4;
    }
  }

  doc.save(`veltrix_paper_trading_report_${report.sessionName.replace(/[^\w]/g, '_')}.pdf`);
}
