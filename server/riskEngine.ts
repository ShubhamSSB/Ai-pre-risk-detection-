import { db } from './db.ts';
import { computeTechnicalAndFlow, fetchMarketData, findInstrument } from './marketData.ts';
import type { RiskAssessmentReport, RiskFactorDetail, RiskInputPayload } from './types.ts';

function classifySeverity(score: number, maxScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return 'CRITICAL';
  if (ratio >= 0.55) return 'HIGH';
  if (ratio >= 0.25) return 'MEDIUM';
  return 'LOW';
}

export function categorizeOverallScore(score: number): 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL RISK' {
  if (score <= 30) return 'LOW RISK';
  if (score <= 60) return 'MEDIUM RISK';
  if (score <= 80) return 'HIGH RISK';
  return 'CRITICAL RISK';
}

export async function evaluateTradeRisk(inputs: RiskInputPayload): Promise<Omit<RiskAssessmentReport, 'aiExplanation' | 'aiError'>> {
  const instrument = findInstrument(inputs.symbol);
  const currency = inputs.accountCurrency || 'USD';
  const balance = Math.max(inputs.accountBalance, 1);
  const entry = inputs.entryPrice;
  const sl = inputs.stopLoss;
  const tp = inputs.takeProfit;
  const lotSize = Math.max(inputs.lotSize, 0.001);
  const contractSize = Math.max(inputs.contractSize || 100000, 1);
  const leverage = Math.max(inputs.leverage, 1);

  // Fetch real market context for volatility & sudden price fluctuations
  let marketCtx = {
    dataSource: 'Public Market Feed',
    dataStatus: 'Market Context Unavailable',
    livePrice: null as number | null,
    atrPct: null as number | null,
    dailyRangePct: null as number | null,
    suddenMoveDetected: false,
    lastUpdated: null as string | null,
  };

  try {
    const raw = await fetchMarketData(instrument.symbol, '1d');
    const { technical } = computeTechnicalAndFlow(raw);
    const lastBar = raw.bars[raw.bars.length - 1];
    const dailyRangePct = lastBar && lastBar.close > 0 ? ((lastBar.high - lastBar.low) / lastBar.close) * 100 : null;
    const suddenMove =
      Math.abs(technical.priceChangePercent) >= 1.2 ||
      (dailyRangePct != null && technical.atrPct != null && dailyRangePct >= technical.atrPct * 1.5);

    marketCtx = {
      dataSource: raw.dataSource,
      dataStatus: raw.dataStatus,
      livePrice: technical.currentPrice,
      atrPct: technical.atrPct,
      dailyRangePct: dailyRangePct != null ? Number(dailyRangePct.toFixed(2)) : null,
      suddenMoveDetected: suddenMove,
      lastUpdated: raw.lastUpdated,
    };
  } catch {
    // Keep market context honestly labeled as unavailable
  }

  // Compute real position notional & risk figures
  // For Forex pairs, 1 standard lot = 100,000 units of base currency.
  // If quote is USD (e.g. EUR/USD), notional in USD = lotSize * contractSize * entry.
  // If base is USD (e.g. USD/JPY, USD/INR, USD/CHF), notional in USD = lotSize * contractSize.
  const isBaseUsd = instrument.symbol.startsWith('USD') && instrument.symbol.endsWith('=X');
  const positionNotional = isBaseUsd ? lotSize * contractSize : lotSize * contractSize * entry;
  const marginRequired = positionNotional / leverage;
  const marginUsedPct = (marginRequired / balance) * 100;

  let stopDistancePct: number | null = null;
  let capitalAtRiskAmount: number | null = null;
  let capitalAtRiskPct: number | null = null;
  let potentialRewardAmount: number | null = null;
  let riskRewardRatio: number | null = null;

  const hasValidSl = sl != null && Number.isFinite(sl) && sl > 0 && sl !== entry;
  const slWrongSide =
    hasValidSl && ((inputs.direction === 'BUY' && sl! >= entry) || (inputs.direction === 'SELL' && sl! <= entry));

  if (hasValidSl && !slWrongSide) {
    const slDiff = Math.abs(entry - sl!);
    stopDistancePct = (slDiff / entry) * 100;
    capitalAtRiskAmount = isBaseUsd
      ? (slDiff / entry) * positionNotional
      : slDiff * lotSize * contractSize;
    capitalAtRiskPct = (capitalAtRiskAmount / balance) * 100;
  }

  const hasValidTp = tp != null && Number.isFinite(tp) && tp > 0 && tp !== entry;
  const tpWrongSide =
    hasValidTp && ((inputs.direction === 'BUY' && tp! <= entry) || (inputs.direction === 'SELL' && tp! >= entry));

  if (hasValidTp && !tpWrongSide) {
    const tpDiff = Math.abs(tp! - entry);
    potentialRewardAmount = isBaseUsd
      ? (tpDiff / entry) * positionNotional
      : tpDiff * lotSize * contractSize;
    if (capitalAtRiskAmount && capitalAtRiskAmount > 0) {
      riskRewardRatio = potentialRewardAmount / capitalAtRiskAmount;
    }
  }

  const rawFactors: Array<Omit<RiskFactorDetail, 'whatHappened' | 'whyRisky' | 'supportingData'>> = [];

  // 1. Missing or Invalid Stop-Loss (Max 16 pts)
  {
    const maxScore = 16;
    let score = 0;
    let metricValue = hasValidSl && !slWrongSide ? `${stopDistancePct!.toFixed(2)}% from entry` : 'Not defined / Invalid';
    let explanation = 'A valid protective stop-loss is defined on the correct side of entry.';
    let financialImpact = capitalAtRiskAmount != null
      ? `Defined downside cap of ${currency} ${capitalAtRiskAmount.toFixed(2)} (${capitalAtRiskPct!.toFixed(2)}% of equity).`
      : 'Stop-loss defined.';
    let preventiveAction = 'Keep the stop-loss placed as a hard broker order immediately on entry.';

    if (!hasValidSl) {
      score = 16;
      explanation = 'No stop-loss is configured for this trade, leaving the account exposed to uncontrolled adverse FX moves or gap risk.';
      financialImpact = `Up to 100% of account equity (${currency} ${balance.toFixed(2)}) is at risk during flash volatility or margin call.`;
      preventiveAction = 'Define a technical stop-loss beyond invalidation structure before entering the trade.';
    } else if (slWrongSide) {
      score = 16;
      metricValue = `Wrong side (${inputs.direction} entry ${entry}, SL ${sl})`;
      explanation = `Stop-loss (${sl}) is positioned on the wrong side of your ${inputs.direction} entry (${entry}), which would immediately trigger or fail.`;
      financialImpact = 'Order will be rejected or closed immediately at market with spread loss.';
      preventiveAction = inputs.direction === 'BUY'
        ? 'Place Stop-Loss strictly below the Entry price for a BUY position.'
        : 'Place Stop-Loss strictly above the Entry price for a SELL position.';
    } else if (stopDistancePct! < 0.08 && instrument.symbol.endsWith('=X')) {
      score = 6;
      explanation = 'Stop-loss is extremely tight relative to normal interbank spreads and intraday noise.';
      financialImpact = 'High probability of premature stop-out from spread widening alone.';
      preventiveAction = 'Widen stop-loss to at least 1.0x–1.5x ATR and reduce lot size proportionally to keep risk constant.';
    }

    rawFactors.push({
      id: 'stop_loss',
      name: 'Stop-Loss Protection',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 2. Excessive Capital Exposure / Risk Per Trade (Max 15 pts)
  {
    const maxScore = 15;
    let score = 0;
    const riskPct = capitalAtRiskPct;
    let metricValue = riskPct != null ? `${riskPct.toFixed(2)}% of equity` : 'Unbounded (No SL)';
    let explanation = 'Capital at risk is within institutional retail standards (<= 1.5% per trade).';
    let financialImpact = capitalAtRiskAmount != null
      ? `Loss of ${currency} ${capitalAtRiskAmount.toFixed(2)} if stop-loss hits.`
      : 'Unbounded downside.';
    let preventiveAction = 'Maintain 1%–2% maximum risk per trade to survive normal losing streaks.';

    if (riskPct == null) {
      score = 13;
      explanation = 'Without a stop-loss, per-trade capital exposure cannot be bounded.';
      financialImpact = `Margin at stake is ${currency} ${marginRequired.toFixed(2)} (${marginUsedPct.toFixed(1)}% of balance), with full balance vulnerable.`;
      preventiveAction = 'Add a stop-loss and size the position so maximum loss never exceeds 1%–2% of capital.';
    } else if (riskPct > 5) {
      score = 15;
      explanation = `Risking ${riskPct.toFixed(2)}% on a single trade is dangerously high; just 5 consecutive losses would wipe out >25% of equity.`;
      financialImpact = `Single stop-out loses ${currency} ${capitalAtRiskAmount!.toFixed(2)} (${riskPct.toFixed(2)}% drawdown).`;
      const recommendedLots = Math.max(0.01, Number(((lotSize * 1.5) / riskPct).toFixed(2)));
      preventiveAction = `Reduce lot size from ${lotSize} to ~${recommendedLots} lots to cap risk near 1.5% of equity.`;
    } else if (riskPct > 3) {
      score = 11;
      explanation = `Risking ${riskPct.toFixed(2)}% per trade exceeds conservative retail risk limits (1%–2%).`;
      financialImpact = `Stop-out results in ${currency} ${capitalAtRiskAmount!.toFixed(2)} drawdown.`;
      preventiveAction = 'Trim position size by ~40%–50% to bring capital at risk below 2%.';
    } else if (riskPct > 2) {
      score = 6;
      explanation = `Risking ${riskPct.toFixed(2)}% is slightly elevated above the 2% discipline ceiling.`;
      financialImpact = `Stop-out loses ${currency} ${capitalAtRiskAmount!.toFixed(2)}.`;
      preventiveAction = 'Consider trimming lot size slightly so risk stays <= 2.0%.';
    }

    rawFactors.push({
      id: 'capital_exposure',
      name: 'Capital Exposure Per Trade',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 3. Excessive Position Sizing & Margin Load (Max 10 pts)
  {
    const maxScore = 10;
    const effectiveLeverage = positionNotional / balance;
    let score = 0;
    if (effectiveLeverage > 30 || marginUsedPct > 50) score = 10;
    else if (effectiveLeverage > 15 || marginUsedPct > 30) score = 7;
    else if (effectiveLeverage > 8 || marginUsedPct > 15) score = 4;
    else if (effectiveLeverage > 4) score = 2;

    rawFactors.push({
      id: 'position_sizing',
      name: 'Position Sizing & Margin Load',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${effectiveLeverage.toFixed(1)}x notional / ${marginUsedPct.toFixed(1)}% margin`,
      explanation:
        score >= 7
          ? `Notional value (${currency} ${positionNotional.toLocaleString(undefined, { maximumFractionDigits: 0 })}) is ${effectiveLeverage.toFixed(1)}x your account equity, consuming ${marginUsedPct.toFixed(1)}% margin.`
          : `Position notional (${currency} ${positionNotional.toLocaleString(undefined, { maximumFractionDigits: 0 })}) uses ${marginUsedPct.toFixed(1)}% margin (${effectiveLeverage.toFixed(1)}x effective leverage).`,
      financialImpact: `A 1% adverse move in ${instrument.displayName} equals ${currency} ${(positionNotional * 0.01).toFixed(2)} (${((positionNotional * 0.01 / balance) * 100).toFixed(1)}% of balance).`,
      preventiveAction:
        score >= 4
          ? 'Reduce lot size so effective account leverage stays under 5x–10x and free margin remains >80%.'
          : 'Position notional is well-proportioned relative to account equity.',
    });
  }

  // 4. High Leverage Exposure (Max 9 pts)
  {
    const maxScore = 9;
    let score = 0;
    if (leverage >= 200) score = 9;
    else if (leverage >= 100) score = 6;
    else if (leverage >= 50) score = 4;
    else if (leverage >= 30) score = 2;

    rawFactors.push({
      id: 'leverage',
      name: 'Account Leverage Exposure',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `1:${leverage}`,
      explanation:
        leverage >= 100
          ? `High broker leverage (1:${leverage}) dramatically accelerates margin liquidation risk if position sizes are not strictly capped.`
          : `Configured leverage of 1:${leverage} is manageable when paired with strict per-trade risk limits.`,
      financialImpact: `At 1:${leverage}, a ${(100 / leverage).toFixed(2)}% unhedged price move equals 100% of posted margin.`,
      preventiveAction:
        leverage >= 50
          ? 'Lower effective leverage below 1:30 and never size positions based on available margin.'
          : 'Continue sizing by fixed percentage stop-loss risk rather than available margin.',
    });
  }

  // 5. Risk-Reward Ratio Quality (Max 9 pts)
  {
    const maxScore = 9;
    let score = 0;
    let metricValue = riskRewardRatio != null ? `1 : ${riskRewardRatio.toFixed(2)}` : 'Not computable';
    let explanation = 'Favorable asymmetric risk-reward setup (>= 1:2).';
    let financialImpact =
      potentialRewardAmount != null && capitalAtRiskAmount != null
        ? `Potential reward ${currency} ${potentialRewardAmount.toFixed(2)} vs risk ${currency} ${capitalAtRiskAmount.toFixed(2)}.`
        : 'Cannot verify expectancy without both valid SL and TP.';
    let preventiveAction = 'Maintain at least 1:1.5 to 1:2 minimum R:R across setups.';

    if (!hasValidTp || tpWrongSide || riskRewardRatio == null) {
      score = 7;
      metricValue = tpWrongSide ? 'Target on wrong side' : 'Missing Take-Profit / SL';
      explanation = 'Take-profit or stop-loss is missing or misconfigured, making positive expectancy unverifiable.';
      preventiveAction = 'Define a realistic structural take-profit target before executing the trade.';
    } else if (riskRewardRatio < 1.0) {
      score = 9;
      explanation = `Poor Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}). You are risking more than you stand to make, requiring >${Math.round((1 / (1 + riskRewardRatio)) * 100)}% win rate just to break even.`;
      preventiveAction = 'Reconsider this trade setup; wait for a cleaner pullback entry or widen target structure to >= 1:1.5.';
    } else if (riskRewardRatio < 1.5) {
      score = 5;
      explanation = `Marginal Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}) leaves little cushion for spread, slippage, and commissions.`;
      preventiveAction = 'Look for entries that improve reward-to-risk to at least 1:1.8 or higher.';
    } else if (riskRewardRatio < 2.0) {
      score = 2;
      explanation = `Acceptable Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}), though stronger edge comes at >= 1:2.`;
      preventiveAction = 'Verify spreads and swaps do not erode net expectancy.';
    }

    rawFactors.push({
      id: 'risk_reward',
      name: 'Risk-Reward Ratio',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 6. Consecutive Trading Losses / Revenge Tilt Risk (Max 7 pts)
  {
    const maxScore = 7;
    const losses = Math.max(0, Math.floor(inputs.consecutiveLosses || 0));
    let score = 0;
    if (losses >= 5) score = 7;
    else if (losses >= 3) score = 5;
    else if (losses >= 2) score = 2;

    rawFactors.push({
      id: 'consecutive_losses',
      name: 'Consecutive Trading Losses',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${losses} consecutive loss${losses === 1 ? '' : 'es'}`,
      explanation:
        losses >= 3
          ? `${losses} straight losses significantly increase psychological pressure and revenge-trading probability.`
          : losses === 2
            ? 'Two consecutive losses detected; stay disciplined and avoid sizing up.'
            : 'No losing streak drawdown pressure currently flagged.',
      financialImpact:
        losses >= 3
          ? 'Compounding drawdown risk: sizing up after a losing streak is the #1 cause of retail account blowups.'
          : 'Controlled psychological baseline.',
      preventiveAction:
        losses >= 3
          ? 'Pause trading for the rest of the session, review your trading plan, and halve risk on the next trade.'
          : 'Stick strictly to your standard position sizing rules.',
    });
  }

  // 7. Overtrading Frequency (Max 6 pts)
  {
    const maxScore = 6;
    const trades = Math.max(0, Math.floor(inputs.tradesToday || 0));
    let score = 0;
    if (trades >= 8) score = 6;
    else if (trades >= 5) score = 4;
    else if (trades >= 3) score = 2;

    rawFactors.push({
      id: 'overtrading',
      name: 'Overtrading Activity',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${trades} trades today`,
      explanation:
        trades >= 5
          ? `Taking ${trades} trades in a single day indicates likely overtrading, decision fatigue, and rising spread/commission drag.`
          : 'Daily trade frequency is within disciplined bounds.',
      financialImpact:
        trades >= 5
          ? 'Cumulative spread & commission friction erodes edge while setup selectivity deteriorates.'
          : 'Minimal transaction-cost drag.',
      preventiveAction:
        trades >= 5
          ? 'Enforce a hard daily cap of 2–3 A+ setups and step away from charts.'
          : 'Continue filtering strictly for high-confluence setups.',
    });
  }

  // 8. Emotional Trading Pattern (Max 7 pts)
  {
    const maxScore = 7;
    const state = inputs.emotionalState;
    let score = 0;
    if (state === 'Revenge Trading') score = 7;
    else if (state === 'FOMO / Chasing') score = 6;
    else if (state === 'Overconfident') score = 4;
    else if (state === 'Anxious / Hesitant') score = 3;

    rawFactors.push({
      id: 'emotional_state',
      name: 'Emotional Trading Patterns',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: state,
      explanation:
        score >= 5
          ? `Trader reported "${state}", which strongly correlates with impulsive entries, moving stops, and rule violations.`
          : score >= 3
            ? `Trader reported "${state}", which can cause premature exits or oversized bets.`
            : 'Calm, rules-based execution mindset reported.',
      financialImpact:
        score >= 4
          ? 'Emotional execution typically reduces realized win rate and expands average loss size.'
          : 'Low behavioral slippage expected.',
      preventiveAction:
        score >= 4
          ? 'Do NOT click execute right now. Take a 30-minute cool-down break and re-verify your checklist.'
          : 'Follow pre-defined entry, SL, and TP rules mechanically.',
    });
  }

  // 9. Market Volatility (ATR %) (Max 6 pts)
  {
    const maxScore = 6;
    const atrPct = marketCtx.atrPct;
    let score = 2;
    let metricValue = atrPct != null ? `ATR ${atrPct.toFixed(2)}%` : 'ATR Unavailable';
    let explanation = 'Market volatility could not be fetched from public feed; treat with caution.';
    if (atrPct != null) {
      const isFx = instrument.symbol.endsWith('=X');
      const highThreshold = isFx ? 1.0 : 2.5;
      const medThreshold = isFx ? 0.65 : 1.5;
      if (atrPct >= highThreshold) {
        score = 6;
        explanation = `Elevated volatility detected (14-day ATR is ${atrPct.toFixed(2)}% of price), increasing stop-hunt and slippage exposure.`;
      } else if (atrPct >= medThreshold) {
        score = 3;
        explanation = `Moderate-to-active volatility (14-day ATR ${atrPct.toFixed(2)}%).`;
      } else {
        score = 1;
        explanation = `Controlled market volatility (14-day ATR ${atrPct.toFixed(2)}%).`;
      }
    }

    rawFactors.push({
      id: 'market_volatility',
      name: 'Market Volatility (ATR)',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact:
        score >= 5
          ? 'Wide price swings can trigger tight stop-losses rapidly and widen broker spreads.'
          : 'Volatility is compatible with standard structural stops.',
      preventiveAction:
        score >= 5
          ? 'Wait for volatility stabilization or reduce lot size by 30%–50% while widening stop distance.'
          : 'Align stop-loss buffer with at least 1x ATR.',
    });
  }

  // 10. Sudden Price Fluctuations (Max 4 pts)
  {
    const maxScore = 4;
    const score = marketCtx.suddenMoveDetected ? 4 : 0;
    rawFactors.push({
      id: 'sudden_fluctuations',
      name: 'Sudden Price Fluctuations',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: marketCtx.dailyRangePct != null ? `Range ${marketCtx.dailyRangePct}%` : 'Not detected / N/A',
      explanation: marketCtx.suddenMoveDetected
        ? `Abnormal price expansion detected (${marketCtx.dailyRangePct ?? 'elevated'}% range vs normal ATR), signalling potential news shock or liquidity sweep.`
        : 'No abnormal single-bar price shock detected in latest market data.',
      financialImpact: marketCtx.suddenMoveDetected
        ? 'Chasing extended candles carries severe mean-reversion and slippage risk.'
        : 'Standard price progression.',
      preventiveAction: marketCtx.suddenMoveDetected
        ? 'Avoid chasing impulsive candles; wait for consolidation or retest before entering.'
        : 'Confirm entry at planned structure rather than mid-range.',
    });
  }

  // 11. Low Liquidity / Session Spread Risk (Max 4 pts)
  {
    const maxScore = 4;
    const session = inputs.tradingSession;
    let score = 0;
    if (session.includes('Off-Hours') || session.includes('Rollover')) score = 4;
    else if (session.includes('Tokyo')) score = instrument.symbol.includes('JPY') || instrument.symbol.includes('AUD') ? 1 : 2;
    else score = 0;

    rawFactors.push({
      id: 'liquidity',
      name: 'Liquidity & Session Spread',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: session.split(' (')[0],
      explanation:
        score >= 3
          ? 'Off-hours / daily FX rollover sessions experience thin order books, wider spreads, and sudden stop-outs.'
          : 'Selected trading session provides healthy institutional FX liquidity.',
      financialImpact:
        score >= 3
          ? 'Spread widening can add 3–10x normal execution cost and trigger nearby stops.'
          : 'Competitive spreads expected.',
      preventiveAction:
        score >= 3
          ? 'Delay execution until London or New York session liquidity opens.'
          : 'Monitor live bid-ask spread before confirming market orders.',
    });
  }

  // 12. News & Macroeconomic Event Risk (Max 4 pts)
  {
    const maxScore = 4;
    const score = inputs.highImpactNewsSoon ? 4 : 0;
    rawFactors.push({
      id: 'news_risk',
      name: 'High-Impact News Risk',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: inputs.highImpactNewsSoon ? 'Red-Folder Event Imminent' : 'Clear Calendar',
      explanation: inputs.highImpactNewsSoon
        ? 'Upcoming Tier-1 macro release (CPI, NFP, FOMC, ECB, BoJ, or RBI policy) can cause instant 50–150 pip whipsaws and severe slippage.'
        : 'No imminent red-folder economic announcement flagged by trader.',
      financialImpact: inputs.highImpactNewsSoon
        ? 'Guaranteed stop fills are unavailable during major announcements; slippage can exceed planned loss.'
        : 'Standard event risk profile.',
      preventiveAction: inputs.highImpactNewsSoon
        ? 'Stay flat 30 minutes before and after high-impact central bank or inflation releases.'
        : 'Double-check the economic calendar before holding overnight.',
    });
  }

  // 13. Single-Instrument Concentration Risk (Max 3 pts)
  {
    const maxScore = 3;
    const conc = Math.max(0, Math.min(100, inputs.singleAssetExposurePct || 0));
    let score = 0;
    if (conc >= 50) score = 3;
    else if (conc >= 30) score = 2;
    else if (conc >= 20) score = 1;

    rawFactors.push({
      id: 'concentration',
      name: 'Single-Pair Concentration',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${conc.toFixed(0)}% of active risk`,
      explanation:
        conc >= 50
          ? `${conc.toFixed(0)}% of active portfolio risk is concentrated in ${instrument.displayName} (or correlated USD legs), creating correlated drawdown exposure.`
          : 'Instrument concentration is reasonably diversified.',
      financialImpact:
        conc >= 50
          ? 'One unexpected currency shock could impact multiple overlapping positions simultaneously.'
          : 'Contained pair concentration.',
      preventiveAction:
        conc >= 30
          ? 'Cap single-pair or same-currency correlated exposure below 25%–30% of active risk budget.'
          : 'Continue checking USD/JPY/EUR cross-pair correlation before stacking trades.',
    });
  }

  const factors: RiskFactorDetail[] = rawFactors.map((f) => ({
    ...f,
    whatHappened: `${f.name} measured at ${f.metricValue} (${f.score}/${f.maxScore} risk points, ${f.severity} severity).`,
    whyRisky: f.explanation,
    supportingData: `Instrument: ${instrument.displayName} (${inputs.direction}) · Observed metric: ${f.metricValue} · Market ATR: ${
      marketCtx.atrPct != null ? `${marketCtx.atrPct}%` : 'Unavailable'
    }`,
  }));

  // Total score is exact sum of all 13 transparent factor scores (max possible = 100)
  // Max scores check: 16 + 15 + 10 + 9 + 9 + 7 + 6 + 7 + 6 + 4 + 4 + 4 + 3 = 100!
  const overallScore = Math.min(100, Math.max(0, Math.round(factors.reduce((sum, f) => sum + f.score, 0))));
  const riskCategory = categorizeOverallScore(overallScore);

  const preventiveRecommendations = factors
    .filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH' || f.severity === 'MEDIUM')
    .sort((a, b) => b.score - a.score)
    .map((f) => `[${f.severity}] ${f.name}: ${f.preventiveAction}`);

  if (preventiveRecommendations.length === 0) {
    preventiveRecommendations.push(
      'Trade parameters align with disciplined retail risk management. Place hard Stop-Loss and Take-Profit orders immediately on execution.'
    );
  }

  return {
    symbol: instrument.displayName,
    rawSymbol: instrument.symbol,
    direction: inputs.direction,
    overallScore,
    riskCategory,
    marketVolatilityContext: marketCtx,
    tradeSummary: {
      positionNotional: Number(positionNotional.toFixed(2)),
      marginRequired: Number(marginRequired.toFixed(2)),
      capitalAtRiskAmount: capitalAtRiskAmount != null ? Number(capitalAtRiskAmount.toFixed(2)) : null,
      capitalAtRiskPct: capitalAtRiskPct != null ? Number(capitalAtRiskPct.toFixed(2)) : null,
      potentialRewardAmount: potentialRewardAmount != null ? Number(potentialRewardAmount.toFixed(2)) : null,
      riskRewardRatio: riskRewardRatio != null ? Number(riskRewardRatio.toFixed(2)) : null,
      stopDistancePct: stopDistancePct != null ? Number(stopDistancePct.toFixed(3)) : null,
    },
    factors,
    preventiveRecommendations,
    inputs,
  };
}

export function buildRiskAnalyticsOverview(
  userId: number,
  rangeDays?: number,
  source: 'csv' | 'paper' | 'combined' = 'paper'
) {
  const riskRows = db
    .prepare(
      `SELECT id, symbol, direction, overall_score, risk_category, report_json, created_at
       FROM risk_assessments
       WHERE user_id = ?
       ORDER BY id ASC LIMIT 60`
    )
    .all(userId) as Array<{
    id: number;
    symbol: string;
    direction: string;
    overall_score: number;
    risk_category: string;
    report_json: string;
    created_at: string;
  }>;

  const cutoffMs = rangeDays && rangeDays > 0 ? Date.now() - rangeDays * 24 * 60 * 60 * 1000 : 0;
  const filteredRisk = riskRows.filter((r) => !cutoffMs || new Date(r.created_at).getTime() >= cutoffMs);

  const historicalRiskTrend = filteredRisk.map((r) => ({
    id: r.id,
    date: r.created_at.slice(0, 10),
    label: `${r.symbol} (${r.created_at.slice(5, 10)})`,
    score: r.overall_score,
    category: r.risk_category,
    symbol: r.symbol,
  }));

  const assetMap = new Map<string, { sum: number; count: number; max: number }>();
  const riskVsReturnScatter: Array<{ symbol: string; riskScore: number; expectedRR: number; capitalRiskPct: number }> = [];

  for (const r of filteredRisk) {
    const agg = assetMap.get(r.symbol) || { sum: 0, count: 0, max: 0 };
    agg.sum += r.overall_score;
    agg.count++;
    if (r.overall_score > agg.max) agg.max = r.overall_score;
    assetMap.set(r.symbol, agg);

    try {
      const parsed = JSON.parse(r.report_json) as RiskAssessmentReport;
      if (parsed.tradeSummary?.riskRewardRatio != null) {
        riskVsReturnScatter.push({
          symbol: r.symbol,
          riskScore: r.overall_score,
          expectedRR: parsed.tradeSummary.riskRewardRatio,
          capitalRiskPct: parsed.tradeSummary.capitalAtRiskPct ?? 0,
        });
      }
    } catch {
      // Skip malformed historical JSON
    }
  }

  const assetWiseRisk = Array.from(assetMap.entries()).map(([asset, v]) => ({
    asset,
    avgScore: Number((v.sum / v.count).toFixed(1)),
    maxScore: v.max,
    assessments: v.count,
  }));

  // Load Paper Trading closed trades & open positions separately from Uploaded CSV
  const simTrades = db
    .prepare(
      `SELECT symbol, display_name, net_pnl, closed_at
       FROM sim_trades
       WHERE user_id = ?
       ORDER BY closed_at ASC LIMIT 250`
    )
    .all(userId) as Array<{ symbol: string; display_name: string; net_pnl: number; closed_at: string }>;

  const latestCsv = db
    .prepare(`SELECT file_name, report_json FROM csv_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
    .get(userId) as { file_name: string; report_json: string } | undefined;

  const computeSeriesFromTrades = (trades: Array<{ date: string; pnl: number }>) => {
    let cum = 0;
    let peak = 0;
    const ddSeries: Array<{ label: string; drawdown: number }> = [];
    const dMap = new Map<string, number>();
    for (const t of trades) {
      cum += t.pnl;
      if (cum > peak) peak = cum;
      ddSeries.push({ label: t.date, drawdown: Number((-(peak - cum)).toFixed(2)) });
      dMap.set(t.date, (dMap.get(t.date) || 0) + t.pnl);
    }
    return {
      drawdownSeries: ddSeries,
      dailyPnlSeries: Array.from(dMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, pnl]) => ({ date, pnl: Number(pnl.toFixed(2)) })),
    };
  };

  let csvTradesFlat: Array<{ date: string; pnl: number }> = [];
  let csvFileName = '';
  if (latestCsv) {
    csvFileName = latestCsv.file_name;
    try {
      const parsedCsv = JSON.parse(latestCsv.report_json);
      const curve = Array.isArray(parsedCsv.stats?.cumulativeCurve) ? parsedCsv.stats.cumulativeCurve : [];
      csvTradesFlat = curve.map((c: { date: string; tradePnl: number }) => ({
        date: String(c.date || '').slice(0, 10),
        pnl: Number(c.tradePnl || 0),
      }));
    } catch {
      csvTradesFlat = [];
    }
  }

  const paperTradesFlat = simTrades
    .filter((t) => !cutoffMs || new Date(t.closed_at).getTime() >= cutoffMs)
    .map((t) => ({
      date: t.closed_at.slice(0, 10),
      pnl: Number(t.net_pnl),
    }));

  const csvFiltered = csvTradesFlat.filter((t) => !cutoffMs || new Date(t.date).getTime() >= cutoffMs);

  let tradeSource = 'No Trade History Yet';
  let drawdownSeries: Array<{ label: string; drawdown: number }> = [];
  let dailyPnlSeries: Array<{ date: string; pnl: number }> = [];

  if (source === 'paper') {
    tradeSource = paperTradesFlat.length > 0 ? 'Paper Trading Risk (Virtual Trades Only)' : 'Paper Trading Risk (No Closed Paper Trades Yet)';
    const built = computeSeriesFromTrades(paperTradesFlat);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  } else if (source === 'csv') {
    tradeSource = csvFiltered.length > 0 ? `CSV Trading Risk (${csvFileName})` : 'CSV Trading Risk (No Uploaded CSV Yet)';
    const built = computeSeriesFromTrades(csvFiltered);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  } else {
    const merged = [...paperTradesFlat, ...csvFiltered].sort((a, b) => a.date.localeCompare(b.date));
    tradeSource =
      merged.length > 0
        ? `Combined Trading Risk (Paper Trades + ${csvFileName || 'CSV'})`
        : 'Combined Trading Risk (No Trade History Yet)';
    const built = computeSeriesFromTrades(merged);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  }

  // Compute live Paper Portfolio Risk Metrics from latest active paper trading session
  let paperPortfolioRisk = null;
  const latestSession = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1`)
    .get(userId) as
    | { id: number; name: string; starting_balance: number; available_cash: number; currency: string }
    | undefined;

  if (latestSession) {
    const openOrders = db
      .prepare(
        `SELECT symbol, display_name, side, quantity, entry_price, stop_loss, take_profit
         FROM sim_orders
         WHERE session_id = ? AND user_id = ? AND status = 'OPEN'`
      )
      .all(latestSession.id, userId) as Array<{
      symbol: string;
      display_name: string;
      side: 'BUY' | 'SELL';
      quantity: number;
      entry_price: number;
      stop_loss: number | null;
      take_profit: number | null;
    }>;

    const sessionTrades = db
      .prepare(`SELECT net_pnl FROM sim_trades WHERE session_id = ? AND user_id = ? ORDER BY closed_at ASC`)
      .all(latestSession.id, userId) as Array<{ net_pnl: number }>;

    let totalInvested = 0;
    const perAssetInvested = new Map<string, number>();
    let unprotected = 0;
    const rrValues: number[] = [];

    for (const o of openOrders) {
      const val = o.entry_price * o.quantity;
      totalInvested += val;
      perAssetInvested.set(o.display_name, (perAssetInvested.get(o.display_name) || 0) + val);
      if (o.stop_loss == null) {
        unprotected++;
      } else if (o.take_profit != null) {
        const riskDist = Math.abs(o.entry_price - o.stop_loss);
        const rewardDist = Math.abs(o.take_profit - o.entry_price);
        if (riskDist > 0) rrValues.push(rewardDist / riskDist);
      }
    }

    const currentEquity = Math.max(1, latestSession.available_cash + totalInvested);
    const currentExposurePct = Number(((totalInvested / currentEquity) * 100).toFixed(1));
    let topAssetSymbol: string | null = null;
    let topAssetVal = 0;
    for (const [sym, val] of perAssetInvested.entries()) {
      if (val > topAssetVal) {
        topAssetVal = val;
        topAssetSymbol = sym;
      }
    }
    const topAssetConcentrationPct =
      totalInvested > 0 ? Number(((topAssetVal / totalInvested) * 100).toFixed(1)) : 0;
    const stopLossCoveragePct =
      openOrders.length > 0 ? Number((((openOrders.length - unprotected) / openOrders.length) * 100).toFixed(1)) : 100;

    let cum = 0;
    let peak = latestSession.starting_balance;
    let maxDd = 0;
    for (const t of sessionTrades) {
      cum += t.net_pnl;
      const eq = latestSession.starting_balance + cum;
      if (eq > peak) peak = eq;
      if (peak - eq > maxDd) maxDd = peak - eq;
    }

    const avgRiskReward =
      rrValues.length > 0
        ? Number((rrValues.reduce((a, b) => a + b, 0) / rrValues.length).toFixed(2))
        : null;

    let portfolioRiskScore = 15;
    if (unprotected > 0) portfolioRiskScore += 35;
    if (currentExposurePct > 70) portfolioRiskScore += 30;
    else if (currentExposurePct > 45) portfolioRiskScore += 18;
    if (topAssetConcentrationPct > 60 && openOrders.length > 0) portfolioRiskScore += 15;
    if (maxDd > latestSession.starting_balance * 0.15) portfolioRiskScore += 15;

    paperPortfolioRisk = {
      sessionName: latestSession.name,
      currency: latestSession.currency,
      currentEquity: Number(currentEquity.toFixed(2)),
      openPositionsCount: openOrders.length,
      totalInvestedCapital: Number(totalInvested.toFixed(2)),
      currentExposurePct,
      topAssetSymbol,
      topAssetConcentrationPct,
      unprotectedPositionsCount: unprotected,
      stopLossCoveragePct,
      unrealizedPnl: 0,
      avgRiskReward,
      maxDrawdown: Number(maxDd.toFixed(2)),
      riskStatus: categorizeOverallScore(Math.min(100, portfolioRiskScore)),
    };
  }

  return {
    source,
    historicalRiskTrend,
    assetWiseRisk,
    riskVsReturnScatter,
    tradeMetricsSource: tradeSource,
    drawdownSeries,
    dailyPnlSeries,
    paperPortfolioRisk,
  };
}
