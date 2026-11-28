import Papa from 'papaparse';
import type { CsvColumnMapping, CsvDataQuality, CsvStats } from './types.ts';

export function sanitizeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function previewCsvFile(rawText: string): {
  headers: string[];
  previewRows: Record<string, string>[];
  totalRows: number;
  suggestedMapping: Partial<CsvColumnMapping>;
} {
  const parsed = Papa.parse<Record<string, string>>(rawText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const headers = (parsed.meta.fields || []).filter((h) => h.length > 0);
  if (headers.length === 0) {
    throw new Error('No column headers detected in CSV file.');
  }

  const pick = (patterns: RegExp[]): string | undefined => {
    for (const p of patterns) {
      const match = headers.find((h) => p.test(h.toLowerCase()));
      if (match) return match;
    }
    return undefined;
  };

  const suggestedMapping: Partial<CsvColumnMapping> = {
    date: pick([/^(trade[_\s]?)?date$/, /^open[_\s]?(time|date)$/, /^entry[_\s]?(time|date)$/, /date|time/]),
    exitDate: pick([/^close[_\s]?(time|date)$/, /^exit[_\s]?(time|date)$/]),
    symbol: pick([/^(pair|symbol|instrument|stock|ticker|currency[_\s]?pair)$/, /pair|symbol|stock|instrument/]),
    side: pick([/^(side|type|direction|buy\/?sell|action)$/, /buy|sell|side|direction/]),
    entryPrice: pick([/^entry[_\s]?price$/, /^open[_\s]?price$/, /^buy[_\s]?price$/, /entry/]),
    exitPrice: pick([/^exit[_\s]?price$/, /^close[_\s]?price$/, /^sell[_\s]?price$/, /exit/]),
    quantity: pick([/^(lots?|lot[_\s]?size|qty|quantity|volume|units|size)$/, /lot|qty|quantity|units/]),
    stopLoss: pick([/^(sl|stop[_\s]?loss)$/, /stop/]),
    targetPrice: pick([/^(tp|target|target[_\s]?price|take[_\s]?profit)$/, /target|take/]),
    charges: pick([/^(charges|brokerage|commission|swap|fees?|spread[_\s]?cost)$/, /commission|brokerage|charge|fee|swap/]),
    pnl: pick([/^(p&l|pnl|profit\/?loss|net[_\s]?profit|profit|realized[_\s]?pnl)$/, /profit|pnl|p&l/]),
  };

  return {
    headers,
    previewRows: parsed.data.slice(0, 8),
    totalRows: parsed.data.length,
    suggestedMapping,
  };
}

function parseNumber(val: string | undefined): number | null {
  if (val == null) return null;
  const cleaned = String(val).replace(/[$,₹€£%\s,]/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned.toLowerCase() === 'n/a' || cleaned.toLowerCase() === 'none') {
    return null;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function parseDateValue(val: string | undefined): Date | null {
  if (!val) return null;
  const s = String(val).trim();
  if (!s) return null;
  const direct = new Date(s);
  if (!Number.isNaN(direct.getTime())) return direct;
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const hr = dmy[4] ? Number(dmy[4]) : 0;
    const min = dmy[5] ? Number(dmy[5]) : 0;
    const sec = dmy[6] ? Number(dmy[6]) : 0;
    const d = new Date(year, month, day, hr, min, sec);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

interface NormalizedTrade {
  date: Date;
  dateStr: string;
  monthStr: string;
  weekday: string;
  exitDate: Date | null;
  symbol: string;
  side: 'BUY' | 'SELL' | 'UNKNOWN';
  entryPrice: number | null;
  exitPrice: number | null;
  quantity: number | null;
  stopLoss: number | null;
  targetPrice: number | null;
  charges: number;
  grossPnl: number;
  netPnl: number;
  holdingMinutes: number | null;
  rr: number | null;
}

export function processCsvTrades(
  rawText: string,
  mapping: CsvColumnMapping
): {
  dataQuality: CsvDataQuality;
  stats: CsvStats;
  sampleRows: Array<{
    date: string;
    symbol: string;
    side: string;
    entryPrice: number | null;
    exitPrice: number | null;
    quantity: number | null;
    stopLoss: number | null;
    charges: number;
    netPnl: number;
  }>;
} {
  if (!mapping.date || !mapping.symbol) {
    throw new Error('Required columns missing: Date and Symbol/Pair must be mapped.');
  }
  const hasDirectPnl = Boolean(mapping.pnl);
  const hasPriceCalc = Boolean(mapping.entryPrice && mapping.exitPrice && mapping.quantity);
  if (!hasDirectPnl && !hasPriceCalc) {
    throw new Error(
      'Required columns missing: Map either Profit/Loss OR Entry Price + Exit Price + Quantity/Lots so trade P&L can be computed accurately.'
    );
  }

  const parsed = Papa.parse<Record<string, string>>(rawText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const rows = parsed.data;
  if (rows.length === 0) {
    throw new Error('The uploaded CSV contains no data rows.');
  }

  const warnings: string[] = [];
  let duplicatesRemoved = 0;
  let invalidRowsSkipped = 0;
  let missingValuesCount = 0;
  let invalidDateRows = 0;

  const seenFingerprints = new Set<string>();
  const trades: NormalizedTrade[] = [];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (const row of rows) {
    // Count missing mapped cells
    const mappedKeys = Object.values(mapping).filter(Boolean) as string[];
    for (const k of mappedKeys) {
      if (row[k] == null || String(row[k]).trim() === '') missingValuesCount++;
    }

    const rawDate = row[mapping.date];
    const parsedDate = parseDateValue(rawDate);
    if (!parsedDate) {
      invalidDateRows++;
      invalidRowsSkipped++;
      continue;
    }

    const symbol = String(row[mapping.symbol] ?? '').trim().toUpperCase();
    if (!symbol) {
      invalidRowsSkipped++;
      continue;
    }

    const rawSide = mapping.side ? String(row[mapping.side] ?? '').trim().toUpperCase() : '';
    const side: 'BUY' | 'SELL' | 'UNKNOWN' =
      rawSide.startsWith('B') || rawSide === 'LONG'
        ? 'BUY'
        : rawSide.startsWith('S') || rawSide === 'SHORT'
          ? 'SELL'
          : 'UNKNOWN';

    const entryPrice = mapping.entryPrice ? parseNumber(row[mapping.entryPrice]) : null;
    const exitPrice = mapping.exitPrice ? parseNumber(row[mapping.exitPrice]) : null;
    const quantity = mapping.quantity ? parseNumber(row[mapping.quantity]) : null;
    const stopLoss = mapping.stopLoss ? parseNumber(row[mapping.stopLoss]) : null;
    const targetPrice = mapping.targetPrice ? parseNumber(row[mapping.targetPrice]) : null;
    const charges = mapping.charges ? Math.abs(parseNumber(row[mapping.charges]) ?? 0) : 0;
    const mappedPnl = mapping.pnl ? parseNumber(row[mapping.pnl]) : null;

    let grossPnl: number | null = mappedPnl;
    if (grossPnl == null && entryPrice != null && exitPrice != null && quantity != null) {
      const mult = side === 'SELL' ? -1 : 1;
      grossPnl = (exitPrice - entryPrice) * quantity * mult;
    }

    if (grossPnl == null || !Number.isFinite(grossPnl)) {
      invalidRowsSkipped++;
      continue;
    }

    const netPnl = mappedPnl != null ? grossPnl - charges : grossPnl - charges;

    // Duplicate detection
    const fingerprint = `${parsedDate.toISOString()}|${symbol}|${side}|${entryPrice}|${exitPrice}|${quantity}|${grossPnl}`;
    if (seenFingerprints.has(fingerprint)) {
      duplicatesRemoved++;
      continue;
    }
    seenFingerprints.add(fingerprint);

    const exitDate = mapping.exitDate ? parseDateValue(row[mapping.exitDate]) : null;
    const holdingMinutes =
      exitDate && exitDate.getTime() >= parsedDate.getTime()
        ? (exitDate.getTime() - parsedDate.getTime()) / (1000 * 60)
        : null;

    // Risk-Reward calculation where entry + stopLoss + (target or exit) exist
    let rr: number | null = null;
    if (entryPrice != null && stopLoss != null && stopLoss !== entryPrice) {
      const riskDist = Math.abs(entryPrice - stopLoss);
      if (targetPrice != null && targetPrice !== entryPrice) {
        rr = Math.abs(targetPrice - entryPrice) / riskDist;
      } else if (exitPrice != null && exitPrice !== entryPrice) {
        rr = Math.abs(exitPrice - entryPrice) / riskDist;
      }
    }

    const yyyy = parsedDate.getFullYear();
    const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(parsedDate.getDate()).padStart(2, '0');

    trades.push({
      date: parsedDate,
      dateStr: `${yyyy}-${mm}-${dd}`,
      monthStr: `${yyyy}-${mm}`,
      weekday: weekdays[parsedDate.getDay()],
      exitDate,
      symbol,
      side,
      entryPrice,
      exitPrice,
      quantity,
      stopLoss,
      targetPrice,
      charges,
      grossPnl,
      netPnl,
      holdingMinutes,
      rr,
    });
  }

  if (trades.length === 0) {
    throw new Error('No valid trade records remained after data validation. Check your date format and numeric column mappings.');
  }

  if (duplicatesRemoved > 0) warnings.push(`${duplicatesRemoved} duplicate trade row(s) were detected and removed.`);
  if (invalidDateRows > 0) warnings.push(`${invalidDateRows} row(s) had unparseable date formats and were excluded.`);
  if (invalidRowsSkipped - invalidDateRows > 0) {
    warnings.push(`${invalidRowsSkipped - invalidDateRows} row(s) were missing valid P&L or symbol values and were skipped.`);
  }
  if (!mapping.stopLoss) warnings.push('Stop-Loss column not mapped — stop-loss discipline and planned R:R metrics cannot be evaluated.');
  if (!mapping.exitDate) warnings.push('Exit Timestamp column not mapped — average holding duration is unavailable.');

  // Chronological sort
  trades.sort((a, b) => a.date.getTime() - b.date.getTime());

  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;
  let totalGrossProfit = 0;
  let totalGrossLoss = 0;
  let totalCharges = 0;
  let netPnl = 0;

  let curWinStreak = 0;
  let curLossStreak = 0;
  let maxConsecutiveWins = 0;
  let maxConsecutiveLosses = 0;

  let cumulative = 0;
  let peak = 0;
  let maxDrawdown = 0;

  const dailyMap = new Map<string, { pnl: number; trades: number }>();
  const monthlyMap = new Map<string, { pnl: number; trades: number; wins: number }>();
  const symbolMap = new Map<string, { pnl: number; trades: number; wins: number; grossProfit: number; grossLoss: number }>();
  const weekdayMap = new Map<string, { trades: number; netPnl: number }>();
  const cumulativeCurve: CsvStats['cumulativeCurve'] = [];

  for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
    weekdayMap.set(d, { trades: 0, netPnl: 0 });
  }

  let slRecordedCount = 0;
  const holdingList: number[] = [];
  const rrList: number[] = [];

  trades.forEach((t, idx) => {
    totalCharges += t.charges;
    netPnl += t.netPnl;

    if (t.netPnl > 0) {
      winningTrades++;
      totalGrossProfit += t.netPnl;
      curWinStreak++;
      curLossStreak = 0;
      if (curWinStreak > maxConsecutiveWins) maxConsecutiveWins = curWinStreak;
    } else if (t.netPnl < 0) {
      losingTrades++;
      totalGrossLoss += Math.abs(t.netPnl);
      curLossStreak++;
      curWinStreak = 0;
      if (curLossStreak > maxConsecutiveLosses) maxConsecutiveLosses = curLossStreak;
    } else {
      breakevenTrades++;
      curWinStreak = 0;
      curLossStreak = 0;
    }

    if (t.stopLoss != null) slRecordedCount++;
    if (t.holdingMinutes != null) holdingList.push(t.holdingMinutes);
    if (t.rr != null && Number.isFinite(t.rr)) rrList.push(t.rr);

    cumulative += t.netPnl;
    if (cumulative > peak) peak = cumulative;
    const dd = peak - cumulative;
    if (dd > maxDrawdown) maxDrawdown = dd;

    cumulativeCurve.push({
      index: idx + 1,
      date: t.dateStr,
      symbol: t.symbol,
      tradePnl: Number(t.netPnl.toFixed(2)),
      cumulativePnl: Number(cumulative.toFixed(2)),
      drawdown: Number((-dd).toFixed(2)),
    });

    const dEntry = dailyMap.get(t.dateStr) || { pnl: 0, trades: 0 };
    dEntry.pnl += t.netPnl;
    dEntry.trades++;
    dailyMap.set(t.dateStr, dEntry);

    const mEntry = monthlyMap.get(t.monthStr) || { pnl: 0, trades: 0, wins: 0 };
    mEntry.pnl += t.netPnl;
    mEntry.trades++;
    if (t.netPnl > 0) mEntry.wins++;
    monthlyMap.set(t.monthStr, mEntry);

    const sEntry = symbolMap.get(t.symbol) || { pnl: 0, trades: 0, wins: 0, grossProfit: 0, grossLoss: 0 };
    sEntry.pnl += t.netPnl;
    sEntry.trades++;
    if (t.netPnl > 0) {
      sEntry.wins++;
      sEntry.grossProfit += t.netPnl;
    } else if (t.netPnl < 0) {
      sEntry.grossLoss += Math.abs(t.netPnl);
    }
    symbolMap.set(t.symbol, sEntry);

    const wEntry = weekdayMap.get(t.weekday) || { trades: 0, netPnl: 0 };
    wEntry.trades++;
    wEntry.netPnl += t.netPnl;
    weekdayMap.set(t.weekday, wEntry);
  });

  const totalTrades = trades.length;
  const winRatePct = (winningTrades / totalTrades) * 100;
  const avgWin = winningTrades > 0 ? totalGrossProfit / winningTrades : 0;
  const avgLoss = losingTrades > 0 ? totalGrossLoss / losingTrades : 0;
  const profitFactor = totalGrossLoss > 0 ? totalGrossProfit / totalGrossLoss : null;
  const maxDrawdownPct = peak > 0 ? (maxDrawdown / peak) * 100 : null;

  const avgHoldingMinutes =
    holdingList.length > 0 ? holdingList.reduce((a, b) => a + b, 0) / holdingList.length : null;
  const avgRiskReward = rrList.length > 0 ? rrList.reduce((a, b) => a + b, 0) / rrList.length : null;
  const stopLossCoveragePct = mapping.stopLoss ? (slRecordedCount / totalTrades) * 100 : null;

  const dailyPerformance = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, pnl: Number(v.pnl.toFixed(2)), trades: v.trades }));

  const monthlyPerformance = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      month,
      pnl: Number(v.pnl.toFixed(2)),
      trades: v.trades,
      winRate: Number(((v.wins / v.trades) * 100).toFixed(1)),
    }));

  const symbolPerformance = Array.from(symbolMap.entries())
    .map(([symbol, v]) => ({
      symbol,
      pnl: Number(v.pnl.toFixed(2)),
      trades: v.trades,
      winRate: Number(((v.wins / v.trades) * 100).toFixed(1)),
      grossProfit: Number(v.grossProfit.toFixed(2)),
      grossLoss: Number(v.grossLoss.toFixed(2)),
    }))
    .sort((a, b) => b.pnl - a.pnl);

  const bestSymbol = symbolPerformance.length > 0
    ? {
        symbol: symbolPerformance[0].symbol,
        netPnl: symbolPerformance[0].pnl,
        trades: symbolPerformance[0].trades,
        winRate: symbolPerformance[0].winRate,
      }
    : null;

  const worstRaw = symbolPerformance[symbolPerformance.length - 1];
  const worstSymbol = worstRaw
    ? {
        symbol: worstRaw.symbol,
        netPnl: worstRaw.pnl,
        trades: worstRaw.trades,
        winRate: worstRaw.winRate,
      }
    : null;

  const activityByDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    .map((day) => {
      const v = weekdayMap.get(day)!;
      return { day, trades: v.trades, netPnl: Number(v.netPnl.toFixed(2)) };
    })
    .filter((d) => d.trades > 0 || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(d.day));

  // Strictly data-backed behavioural flags
  const detectedBehaviourFlags: string[] = [];

  if (avgLoss > avgWin * 1.25 && losingTrades >= 2 && winningTrades >= 1) {
    detectedBehaviourFlags.push(
      `Average losing trade (${avgLoss.toFixed(2)}) is ${(avgLoss / avgWin).toFixed(2)}x larger than average winning trade (${avgWin.toFixed(2)}), indicating asymmetric downside risk or cutting winners early.`
    );
  }
  if (winRatePct < 42 && totalTrades >= 5) {
    detectedBehaviourFlags.push(
      `Low win rate of ${winRatePct.toFixed(1)}% across ${totalTrades} trades.`
    );
  }
  if (maxConsecutiveLosses >= 4) {
    detectedBehaviourFlags.push(
      `Extended losing streak of ${maxConsecutiveLosses} consecutive losing trades detected.`
    );
  }
  const highFreqDays = dailyPerformance.filter((d) => d.trades >= 5);
  if (highFreqDays.length > 0) {
    const worstFreqDay = highFreqDays.sort((a, b) => b.trades - a.trades)[0];
    detectedBehaviourFlags.push(
      `Potential overtrading detected: ${highFreqDays.length} day(s) had 5+ trades (peak ${worstFreqDay.trades} trades on ${worstFreqDay.date}, P&L ${worstFreqDay.pnl.toFixed(2)}).`
    );
  }
  const problemSymbols = symbolPerformance.filter((s) => s.trades >= 3 && s.pnl < 0 && s.winRate < 45);
  if (problemSymbols.length > 0) {
    const topProb = problemSymbols[problemSymbols.length - 1];
    detectedBehaviourFlags.push(
      `Repeated losses concentrated in ${topProb.symbol} (${topProb.trades} trades, ${topProb.winRate}% win rate, net ${topProb.pnl.toFixed(2)}).`
    );
  }
  const topConcentrated = symbolPerformance.find((s) => s.trades / totalTrades >= 0.6 && totalTrades >= 5);
  if (topConcentrated) {
    detectedBehaviourFlags.push(
      `High instrument concentration: ${Math.round((topConcentrated.trades / totalTrades) * 100)}% of all trades were placed in ${topConcentrated.symbol}.`
    );
  }
  const weakWeekdays = activityByDay.filter((d) => d.trades >= 3 && d.netPnl < 0);
  if (weakWeekdays.length > 0) {
    const worstDay = [...weakWeekdays].sort((a, b) => a.netPnl - b.netPnl)[0];
    detectedBehaviourFlags.push(
      `Repeated losses on ${worstDay.day}s (${worstDay.trades} trades, net P&L ${worstDay.netPnl.toFixed(2)}).`
    );
  }
  if (stopLossCoveragePct != null && stopLossCoveragePct < 80) {
    detectedBehaviourFlags.push(
      `Missing stop-loss records: only ${stopLossCoveragePct.toFixed(0)}% of uploaded trades include a recorded Stop-Loss level.`
    );
  }
  if (totalCharges > 0 && totalGrossProfit > 0 && totalCharges / totalGrossProfit >= 0.2) {
    detectedBehaviourFlags.push(
      `High trading cost drag: brokerage/commissions (${totalCharges.toFixed(2)}) consumed ${((totalCharges / totalGrossProfit) * 100).toFixed(1)}% of gross winning profits.`
    );
  }

  return {
    dataQuality: {
      totalRawRows: rows.length,
      validTrades: totalTrades,
      duplicatesRemoved,
      invalidRowsSkipped,
      missingValuesCount,
      invalidDateRows,
      warnings,
    },
    stats: {
      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,
      winRatePct: Number(winRatePct.toFixed(1)),
      totalGrossProfit: Number(totalGrossProfit.toFixed(2)),
      totalGrossLoss: Number(totalGrossLoss.toFixed(2)),
      totalCharges: Number(totalCharges.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),
      avgWin: Number(avgWin.toFixed(2)),
      avgLoss: Number(avgLoss.toFixed(2)),
      profitFactor: profitFactor != null ? Number(profitFactor.toFixed(2)) : null,
      maxDrawdown: Number(maxDrawdown.toFixed(2)),
      maxDrawdownPct: maxDrawdownPct != null ? Number(maxDrawdownPct.toFixed(1)) : null,
      maxConsecutiveLosses,
      maxConsecutiveWins,
      avgHoldingMinutes: avgHoldingMinutes != null ? Number(avgHoldingMinutes.toFixed(1)) : null,
      holdingDurationNote:
        avgHoldingMinutes != null
          ? `Computed across ${holdingList.length} trade(s) with valid entry and exit timestamps.`
          : 'Unavailable: Exit Timestamp column was not provided or lacked valid timestamps.',
      avgRiskReward: avgRiskReward != null ? Number(avgRiskReward.toFixed(2)) : null,
      riskRewardNote:
        avgRiskReward != null
          ? `Computed from ${rrList.length} trade(s) with Entry, Stop-Loss, and Target/Exit prices.`
          : 'Unavailable: Requires Entry Price, Stop-Loss, and Target/Exit Price columns.',
      stopLossCoveragePct: stopLossCoveragePct != null ? Number(stopLossCoveragePct.toFixed(1)) : null,
      bestSymbol,
      worstSymbol,
      dailyPerformance,
      monthlyPerformance,
      symbolPerformance,
      cumulativeCurve,
      activityByDay,
      profitVsLossSummary: [
        { label: 'Gross Profit', value: Number(totalGrossProfit.toFixed(2)) },
        { label: 'Gross Loss', value: Number(totalGrossLoss.toFixed(2)) },
        { label: 'Charges', value: Number(totalCharges.toFixed(2)) },
      ],
      winVsLossSummary: [
        { label: 'Winning', count: winningTrades },
        { label: 'Losing', count: losingTrades },
        { label: 'Breakeven', count: breakevenTrades },
      ],
      detectedBehaviourFlags,
    },
    sampleRows: trades.slice(0, 50).map((t) => ({
      date: t.dateStr,
      symbol: t.symbol,
      side: t.side,
      entryPrice: t.entryPrice,
      exitPrice: t.exitPrice,
      quantity: t.quantity,
      stopLoss: t.stopLoss,
      charges: Number(t.charges.toFixed(2)),
      netPnl: Number(t.netPnl.toFixed(2)),
    })),
  };
}
