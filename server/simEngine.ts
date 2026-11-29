import { generateSimReportAiRecommendations } from './aiService.ts';
import { db } from './db.ts';
import { computeTechnicalAndFlow, fetchMarketData, findInstrument } from './marketData.ts';
import type {
  PnlAnalyticsData,
  PreTradeSimRiskCheck,
  SimOrderRecord,
  SimPerformanceReport,
  SimSessionSnapshot,
  SimSessionSummary,
  SimTradeRecord,
} from './types.ts';

interface SimSessionRow {
  id: number;
  user_id: number;
  name: string;
  starting_balance: number;
  available_cash: number;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface SimOrderRow {
  id: number;
  session_id: number;
  user_id: number;
  symbol: string;
  display_name: string;
  asset_group: string;
  quote_currency: string;
  side: 'BUY' | 'SELL';
  order_type: 'MARKET' | 'LIMIT' | 'STOP';
  quantity: number;
  entry_price: number;
  execution_price: number | null;
  limit_price: number | null;
  stop_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  status: 'PENDING' | 'OPEN' | 'CLOSED' | 'CANCELLED' | 'REJECTED';
  fees: number;
  rejection_reason: string | null;
  client_order_id: string | null;
  created_at: string;
  filled_at: string | null;
}

interface SimTradeRow {
  id: number;
  session_id: number;
  user_id: number;
  order_id: number | null;
  symbol: string;
  display_name: string;
  asset_group: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entry_price: number;
  exit_price: number;
  stop_loss: number | null;
  take_profit: number | null;
  gross_pnl: number;
  brokerage_charges: number;
  slippage_cost: number;
  net_pnl: number;
  close_reason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT';
  opened_at: string;
  closed_at: string;
}

const BROKERAGE_RATE = 0.0003; // 0.03% retail brokerage & statutory transaction charge
const MAX_BROKERAGE_PER_LEG = 40; // Realistic retail flat-cap per leg
const SLIPPAGE_RATE = 0.00025; // 2.5 bps realistic slippage estimate when order book depth is unavailable

function mapSession(row: SimSessionRow): SimSessionSummary {
  return {
    id: row.id,
    name: row.name,
    startingBalance: Number(row.starting_balance),
    availableCash: Number(row.available_cash),
    currency: row.currency || 'INR',
    status: row.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrder(row: SimOrderRow): SimOrderRecord {
  const investedAmount = Number((Number(row.entry_price) * Number(row.quantity)).toFixed(2));
  return {
    id: row.id,
    sessionId: row.session_id,
    symbol: row.symbol,
    displayName: row.display_name,
    assetGroup: row.asset_group,
    quoteCurrency: row.quote_currency,
    side: row.side,
    orderType: row.order_type,
    quantity: Number(row.quantity),
    entryPrice: Number(row.entry_price),
    executionPrice: row.execution_price != null ? Number(row.execution_price) : row.status === 'OPEN' || row.status === 'CLOSED' ? Number(row.entry_price) : null,
    limitPrice: row.limit_price != null ? Number(row.limit_price) : null,
    stopPrice: row.stop_price != null ? Number(row.stop_price) : null,
    stopLoss: row.stop_loss != null ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit != null ? Number(row.take_profit) : null,
    status: row.status,
    fees: Number(row.fees ?? 0),
    rejectionReason: row.rejection_reason ?? null,
    clientOrderId: row.client_order_id ?? null,
    investedAmount,
    createdAt: row.created_at,
    filledAt: row.filled_at,
  };
}

function mapTrade(row: SimTradeRow): SimTradeRecord {
  return {
    id: row.id,
    sessionId: row.session_id,
    orderId: row.order_id,
    symbol: row.symbol,
    displayName: row.display_name,
    assetGroup: row.asset_group,
    side: row.side,
    quantity: Number(row.quantity),
    entryPrice: Number(row.entry_price),
    exitPrice: Number(row.exit_price),
    stopLoss: row.stop_loss != null ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit != null ? Number(row.take_profit) : null,
    grossPnl: Number(row.gross_pnl),
    brokerageCharges: Number(row.brokerage_charges),
    slippageCost: Number(row.slippage_cost),
    netPnl: Number(row.net_pnl),
    closeReason: row.close_reason,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
  };
}

export function listUserSimSessions(userId: number): SimSessionSummary[] {
  const rows = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 25`)
    .all(userId) as SimSessionRow[];
  return rows.map(mapSession);
}

export function createSimSession(
  userId: number,
  params: { name?: string; startingBalance?: number; currency?: string }
): SimSessionSummary {
  const startingBalance =
    params.startingBalance && Number.isFinite(params.startingBalance) && params.startingBalance >= 1000
      ? Number(params.startingBalance)
      : 100000;
  const currency = (params.currency || 'INR').trim().toUpperCase().slice(0, 6);
  const name =
    params.name?.trim().slice(0, 80) ||
    `Paper Trading Session (${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })})`;

  const info = db
    .prepare(
      `INSERT INTO sim_sessions (user_id, name, starting_balance, available_cash, currency, status)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE')`
    )
    .run(userId, name, startingBalance, startingBalance, currency);

  const sessionId = Number(info.lastInsertRowid);
  db.prepare(
    `INSERT INTO sim_pnl_snapshots (session_id, user_id, equity, realized_pnl, unrealized_pnl) VALUES (?, ?, ?, 0, 0)`
  ).run(sessionId, userId, startingBalance);

  const row = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  return mapSession(row);
}

export function getOrCreateDefaultSimSession(userId: number): SimSessionSummary {
  const existing = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1`)
    .get(userId) as SimSessionRow | undefined;
  if (existing) return mapSession(existing);
  return createSimSession(userId, {
    name: 'Primary Paper Trading Session',
    startingBalance: 100000,
    currency: 'INR',
  });
}

export function updateSimSessionStatus(
  userId: number,
  sessionId: number,
  status: 'ACTIVE' | 'PAUSED'
): SimSessionSummary {
  const row = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!row) throw new Error('Simulation session not found.');

  db.prepare(`UPDATE sim_sessions SET status = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?`).run(
    status,
    sessionId,
    userId
  );
  const updated = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  return mapSession(updated);
}

export function calcBrokerage(notional: number): number {
  return Number(Math.min(MAX_BROKERAGE_PER_LEG, Math.max(1, notional * BROKERAGE_RATE)).toFixed(2));
}

export function calcSlippage(notional: number): number {
  return Number((notional * SLIPPAGE_RATE).toFixed(2));
}

interface LiveQuoteMini {
  price: number;
  bid: number | null;
  ask: number | null;
  atrPct: number | null;
  suddenMoveDetected: boolean;
  dataSource: string;
  dataStatus: string;
}

async function fetchLivePriceForSim(symbol: string): Promise<LiveQuoteMini> {
  const raw = await fetchMarketData(symbol, '5m').catch(() => fetchMarketData(symbol, '1d'));
  const { technical, candles } = computeTechnicalAndFlow(raw);
  const lastCandle = candles[candles.length - 1];
  return {
    price: technical.currentPrice,
    bid: technical.bidPrice,
    ask: technical.askPrice,
    atrPct: technical.atrPct,
    suddenMoveDetected: Boolean(lastCandle?.isSuddenMove),
    dataSource: raw.dataSource,
    dataStatus: raw.dataStatus,
  };
}

function recordRejectedOrder(params: {
  sessionId: number;
  userId: number;
  symbol: string;
  displayName: string;
  assetGroup: string;
  quoteCurrency: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP';
  quantity: number;
  entryPrice: number;
  limitPrice: number | null;
  stopPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  reason: string;
  clientOrderId: string | null;
}): void {
  try {
    db.prepare(
      `INSERT INTO sim_orders
       (session_id, user_id, symbol, display_name, asset_group, quote_currency, side, order_type, quantity, entry_price, execution_price, limit_price, stop_price, stop_loss, take_profit, status, fees, rejection_reason, client_order_id, filled_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 'REJECTED', 0, ?, ?, NULL)`
    ).run(
      params.sessionId,
      params.userId,
      params.symbol,
      params.displayName,
      params.assetGroup,
      params.quoteCurrency,
      params.side,
      params.orderType,
      Number.isFinite(params.quantity) && params.quantity > 0 ? params.quantity : 0,
      Number.isFinite(params.entryPrice) && params.entryPrice > 0 ? params.entryPrice : 0,
      params.limitPrice,
      params.stopPrice,
      params.stopLoss,
      params.takeProfit,
      params.reason.slice(0, 260),
      params.clientOrderId
    );
  } catch {
    // Avoid masking the validation error if clientOrderId already exists
  }
}

const closeOpenOrderTx = db.transaction(
  (
    sessionId: number,
    userId: number,
    order: SimOrderRow,
    exitPrice: number,
    reason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT'
  ): SimTradeRecord => {
    const freshSession = db
      .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
      .get(sessionId, userId) as SimSessionRow;

    const freshOrder = db
      .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ? AND status = 'OPEN'`)
      .get(order.id, userId) as SimOrderRow | undefined;
    if (!freshOrder) {
      throw new Error('Position is already closed.');
    }

    const directionMult = freshOrder.side === 'BUY' ? 1 : -1;
    const grossPnl = (exitPrice - freshOrder.entry_price) * freshOrder.quantity * directionMult;
    const exitNotional = exitPrice * freshOrder.quantity;
    const brokerage = calcBrokerage(freshOrder.entry_price * freshOrder.quantity) + calcBrokerage(exitNotional);
    const slippage = calcSlippage(exitNotional);
    const totalFees = Number((brokerage + slippage).toFixed(2));
    const netPnl = grossPnl - brokerage - slippage;

    const reservedCost = freshOrder.entry_price * freshOrder.quantity;
    const newCash = Number((freshSession.available_cash + reservedCost + netPnl).toFixed(2));

    db.prepare(`UPDATE sim_orders SET status = 'CLOSED', fees = ? WHERE id = ?`).run(totalFees, freshOrder.id);
    db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      newCash,
      freshSession.id
    );

    const info = db
      .prepare(
        `INSERT INTO sim_trades
         (session_id, user_id, order_id, symbol, display_name, asset_group, side, quantity, entry_price, exit_price, stop_loss, take_profit, gross_pnl, brokerage_charges, slippage_cost, net_pnl, close_reason, opened_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        freshSession.id,
        freshSession.user_id,
        freshOrder.id,
        freshOrder.symbol,
        freshOrder.display_name,
        freshOrder.asset_group,
        freshOrder.side,
        freshOrder.quantity,
        freshOrder.entry_price,
        exitPrice,
        freshOrder.stop_loss,
        freshOrder.take_profit,
        Number(grossPnl.toFixed(2)),
        Number(brokerage.toFixed(2)),
        Number(slippage.toFixed(2)),
        Number(netPnl.toFixed(2)),
        reason,
        freshOrder.filled_at || freshOrder.created_at
      );

    // Record equity snapshot
    const lockedOpen = (
      db
        .prepare(
          `SELECT COALESCE(SUM(entry_price * quantity), 0) as locked FROM sim_orders WHERE session_id = ? AND status IN ('OPEN', 'PENDING')`
        )
        .get(freshSession.id) as { locked: number }
    ).locked;
    const realizedTotal = (
      db
        .prepare(`SELECT COALESCE(SUM(net_pnl), 0) as total FROM sim_trades WHERE session_id = ?`)
        .get(freshSession.id) as { total: number }
    ).total;
    db.prepare(
      `INSERT INTO sim_pnl_snapshots (session_id, user_id, equity, realized_pnl, unrealized_pnl) VALUES (?, ?, ?, ?, 0)`
    ).run(freshSession.id, freshSession.user_id, Number((newCash + lockedOpen).toFixed(2)), Number(realizedTotal.toFixed(2)));

    const inserted = db.prepare(`SELECT * FROM sim_trades WHERE id = ?`).get(info.lastInsertRowid) as SimTradeRow;
    return mapTrade(inserted);
  }
);

export async function evaluatePreTradeSimRisk(
  userId: number,
  sessionId: number,
  params: {
    symbol: string;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT' | 'STOP';
    quantity: number;
    entryPrice?: number | null;
    stopLoss?: number | null;
    takeProfit?: number | null;
  }
): Promise<PreTradeSimRiskCheck> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const quantity = Number(params.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive number.');
  }

  const instrument = findInstrument(params.symbol);
  const quote = await fetchLivePriceForSim(instrument.symbol);

  const estimatedPrice =
    params.orderType === 'MARKET'
      ? params.side === 'BUY'
        ? quote.ask ?? Number((quote.price * (1 + SLIPPAGE_RATE)).toFixed(6))
        : quote.bid ?? Number((quote.price * (1 - SLIPPAGE_RATE)).toFixed(6))
      : params.entryPrice && Number.isFinite(Number(params.entryPrice)) && Number(params.entryPrice) > 0
        ? Number(params.entryPrice)
        : quote.price;

  const orderValue = Number((estimatedPrice * quantity).toFixed(2));
  const estimatedFees = Number((calcBrokerage(orderValue) + calcSlippage(orderValue)).toFixed(2));

  const openOrders = db
    .prepare(`SELECT symbol, entry_price, quantity FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING')`)
    .all(sessionId, userId) as Array<{ symbol: string; entry_price: number; quantity: number }>;

  const existingLocked = openOrders.reduce((s, o) => s + o.entry_price * o.quantity, 0);
  const sameAssetLocked = openOrders
    .filter((o) => o.symbol === instrument.symbol)
    .reduce((s, o) => s + o.entry_price * o.quantity, 0);

  const currentEquity = Math.max(1, session.available_cash + existingLocked);
  const exposureAfterPct = Number((((existingLocked + orderValue) / currentEquity) * 100).toFixed(1));
  const concentrationAfterPct = Number((((sameAssetLocked + orderValue) / currentEquity) * 100).toFixed(1));

  const stopLoss = params.stopLoss && Number.isFinite(Number(params.stopLoss)) && Number(params.stopLoss) > 0 ? Number(params.stopLoss) : null;
  const takeProfit = params.takeProfit && Number.isFinite(Number(params.takeProfit)) && Number(params.takeProfit) > 0 ? Number(params.takeProfit) : null;

  let capitalAtRiskAmount: number | null = null;
  let capitalAtRiskPct: number | null = null;
  let riskRewardRatio: number | null = null;

  const detectedIssues: string[] = [];
  const recommendations: string[] = [];
  let score = 10;

  if (orderValue > session.available_cash) {
    score += 35;
    detectedIssues.push(
      `Order value (${session.currency} ${orderValue.toLocaleString()}) exceeds available virtual cash (${session.currency} ${session.available_cash.toLocaleString()}).`
    );
    recommendations.push('Reduce trade quantity to stay within available virtual cash.');
  }

  if (stopLoss == null) {
    score += 30;
    detectedIssues.push('No Stop-Loss configured — downside loss on this simulated position is uncapped.');
    recommendations.push('Set a hard Stop-Loss before placing the order (typically 1x–1.5x ATR from entry).');
  } else {
    const validSlSide = (params.side === 'BUY' && stopLoss < estimatedPrice) || (params.side === 'SELL' && stopLoss > estimatedPrice);
    if (!validSlSide) {
      score += 25;
      detectedIssues.push(
        params.side === 'BUY'
          ? 'Stop-Loss must be placed below entry price for a BUY trade.'
          : 'Stop-Loss must be placed above entry price for a SELL trade.'
      );
      recommendations.push('Adjust Stop-Loss to the protective side of your entry price.');
    } else {
      const riskPerUnit = Math.abs(estimatedPrice - stopLoss);
      capitalAtRiskAmount = Number((riskPerUnit * quantity).toFixed(2));
      capitalAtRiskPct = Number(((capitalAtRiskAmount / currentEquity) * 100).toFixed(2));

      if (capitalAtRiskPct > 5) {
        score += 28;
        detectedIssues.push(`Capital at risk is ${capitalAtRiskPct}% of equity (exceeds 5% high-risk ceiling).`);
        recommendations.push('Reduce position quantity so stop-loss risk stays within 1%–2% of equity.');
      } else if (capitalAtRiskPct > 2) {
        score += 14;
        detectedIssues.push(`Capital at risk is ${capitalAtRiskPct}% of equity (above standard 2% guideline).`);
        recommendations.push('Consider trimming quantity by 25%–50% to cap single-trade drawdown.');
      }

      if (takeProfit != null) {
        const rewardPerUnit = params.side === 'BUY' ? takeProfit - estimatedPrice : estimatedPrice - takeProfit;
        if (rewardPerUnit > 0 && riskPerUnit > 0) {
          riskRewardRatio = Number((rewardPerUnit / riskPerUnit).toFixed(2));
          if (riskRewardRatio < 1.0) {
            score += 14;
            detectedIssues.push(`Unfavorable Risk-Reward Ratio (1:${riskRewardRatio}) — risking more than expected profit.`);
            recommendations.push('Improve target or entry to achieve at least 1:1.5 to 1:2 risk-reward.');
          }
        }
      }
    }
  }

  if (exposureAfterPct > 65) {
    score += 22;
    detectedIssues.push(`Total portfolio exposure will reach ${exposureAfterPct}% of virtual equity.`);
    recommendations.push('Keep simultaneous invested capital below 50% of virtual equity.');
  } else if (exposureAfterPct > 40) {
    score += 10;
    detectedIssues.push(`Portfolio capital exposure will reach ${exposureAfterPct}% after this trade.`);
  }

  if (concentrationAfterPct > 35) {
    score += 14;
    detectedIssues.push(`Single-asset concentration in ${instrument.displayName} will reach ${concentrationAfterPct}% of equity.`);
    recommendations.push('Diversify across uncorrelated instruments and keep single-asset allocation below 30%.');
  }

  if (quote.atrPct != null && quote.atrPct >= 2.2) {
    score += 14;
    detectedIssues.push(`High live market volatility on ${instrument.displayName} (14-period ATR is ${quote.atrPct}%).`);
    recommendations.push('Widen stop-loss to avoid volatility sweeps and reduce lot size accordingly.');
  }

  if (quote.suddenMoveDetected) {
    score += 12;
    detectedIssues.push('Sudden impulsive candle detected in latest market feed — elevated reversal & slippage risk.');
    recommendations.push('Wait for consolidation or use a Limit order on pullback instead of chasing.');
  }

  const overallScore = Math.min(100, Math.max(0, Math.round(score)));
  const riskCategory: PreTradeSimRiskCheck['riskCategory'] =
    overallScore <= 30
      ? 'LOW RISK'
      : overallScore <= 60
        ? 'MEDIUM RISK'
        : overallScore <= 80
          ? 'HIGH RISK'
          : 'CRITICAL RISK';

  if (recommendations.length === 0) {
    recommendations.push('Position sizing, stop-loss placement, and volatility look disciplined.');
  }

  return {
    overallScore,
    riskCategory,
    shouldWarn: overallScore >= 45 || detectedIssues.length > 0,
    symbol: instrument.symbol,
    displayName: instrument.displayName,
    side: params.side,
    orderType: params.orderType,
    metrics: {
      estimatedPrice,
      orderValue,
      estimatedFees,
      availableCash: Number(session.available_cash.toFixed(2)),
      currentEquity: Number(currentEquity.toFixed(2)),
      capitalAtRiskAmount,
      capitalAtRiskPct,
      exposureAfterPct,
      concentrationAfterPct,
      riskRewardRatio,
      marketAtrPct: quote.atrPct,
      suddenMoveDetected: quote.suddenMoveDetected,
    },
    detectedIssues,
    recommendations,
    dataSource: quote.dataSource,
  };
}

export async function placeSimOrder(
  userId: number,
  sessionId: number,
  params: {
    symbol: string;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT' | 'STOP';
    quantity: number;
    entryPrice?: number | null;
    stopLoss?: number | null;
    takeProfit?: number | null;
    clientOrderId?: string | null;
  }
): Promise<{ order: SimOrderRecord; quote: LiveQuoteMini; deduplicated?: boolean }> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const clientOrderId =
    typeof params.clientOrderId === 'string' && params.clientOrderId.trim().length > 0
      ? params.clientOrderId.trim().slice(0, 64)
      : null;

  // Idempotency check: prevent duplicate execution if client retries the same order ID
  if (clientOrderId) {
    const existing = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND client_order_id = ?`)
      .get(sessionId, userId, clientOrderId) as SimOrderRow | undefined;
    if (existing) {
      return {
        order: mapOrder(existing),
        quote: {
          price: existing.entry_price,
          bid: null,
          ask: null,
          atrPct: null,
          suddenMoveDetected: false,
          dataSource: 'Idempotent Order Replay',
          dataStatus: 'Existing Order Returned',
        },
        deduplicated: true,
      };
    }
  }

  const instrument = findInstrument(params.symbol);
  const quantity = Number(params.quantity);

  const rejectAndThrow = (reason: string, refPrice = 0, limitP: number | null = null, stopP: number | null = null, sl: number | null = null, tp: number | null = null): never => {
    recordRejectedOrder({
      sessionId: session.id,
      userId,
      symbol: instrument.symbol,
      displayName: instrument.displayName,
      assetGroup: instrument.assetGroup,
      quoteCurrency: instrument.quoteCurrency,
      side: params.side,
      orderType: params.orderType,
      quantity,
      entryPrice: refPrice,
      limitPrice: limitP,
      stopPrice: stopP,
      stopLoss: sl,
      takeProfit: tp,
      reason,
      clientOrderId,
    });
    throw new Error(reason);
  };

  if (session.status === 'PAUSED') {
    rejectAndThrow('Simulation session is paused. Resume the session to place virtual orders.');
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    rejectAndThrow('Quantity must be a positive number.');
  }

  let quote: LiveQuoteMini;
  try {
    quote = await fetchLivePriceForSim(instrument.symbol);
  } catch {
    rejectAndThrow(
      `Market feed is currently disconnected for ${instrument.displayName}. Simulation paused execution rather than inventing a price.`
    );
  }

  const marketFillPrice =
    params.side === 'BUY'
      ? quote!.ask ?? Number((quote!.price * (1 + SLIPPAGE_RATE)).toFixed(6))
      : quote!.bid ?? Number((quote!.price * (1 - SLIPPAGE_RATE)).toFixed(6));

  let status: 'OPEN' | 'PENDING' = 'OPEN';
  let execPrice = marketFillPrice;
  let limitPrice: number | null = null;
  let stopPrice: number | null = null;

  if (params.orderType === 'LIMIT') {
    const lp = Number(params.entryPrice);
    if (!Number.isFinite(lp) || lp <= 0) {
      rejectAndThrow('Valid limit price is required for Limit orders.', quote!.price);
    }
    limitPrice = lp;
    const immediatelyFillable =
      (params.side === 'BUY' && quote!.price <= lp) || (params.side === 'SELL' && quote!.price >= lp);
    if (immediatelyFillable) {
      execPrice = marketFillPrice;
      status = 'OPEN';
    } else {
      execPrice = lp;
      status = 'PENDING';
    }
  } else if (params.orderType === 'STOP') {
    const sp = Number(params.entryPrice);
    if (!Number.isFinite(sp) || sp <= 0) {
      rejectAndThrow('Valid trigger price is required for Stop orders.', quote!.price);
    }
    stopPrice = sp;
    const immediatelyTriggered =
      (params.side === 'BUY' && quote!.price >= sp) || (params.side === 'SELL' && quote!.price <= sp);
    if (immediatelyTriggered) {
      execPrice = marketFillPrice;
      status = 'OPEN';
    } else {
      execPrice = sp;
      status = 'PENDING';
    }
  }

  const stopLoss =
    params.stopLoss != null && Number.isFinite(Number(params.stopLoss)) && Number(params.stopLoss) > 0
      ? Number(params.stopLoss)
      : null;
  const takeProfit =
    params.takeProfit != null && Number.isFinite(Number(params.takeProfit)) && Number(params.takeProfit) > 0
      ? Number(params.takeProfit)
      : null;

  if (stopLoss != null) {
    if (params.side === 'BUY' && stopLoss >= execPrice) {
      rejectAndThrow('For a BUY order, Stop-Loss must be below the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
    if (params.side === 'SELL' && stopLoss <= execPrice) {
      rejectAndThrow('For a SELL order, Stop-Loss must be above the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
  }
  if (takeProfit != null) {
    if (params.side === 'BUY' && takeProfit <= execPrice) {
      rejectAndThrow('For a BUY order, Take-Profit must be above the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
    if (params.side === 'SELL' && takeProfit >= execPrice) {
      rejectAndThrow('For a SELL order, Take-Profit must be below the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
  }

  const requiredCapital = execPrice * quantity;
  const entryFees = status === 'OPEN' ? calcBrokerage(requiredCapital) : 0;

  // Atomic balance check, cash deduction, and order insertion inside SQLite transaction
  const insertOrderTx = db.transaction((): { row?: SimOrderRow; rejectedReason?: string } => {
    const latestSess = db
      .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
      .get(session.id, userId) as SimSessionRow;

    if (requiredCapital > latestSess.available_cash) {
      const reason = `Insufficient virtual cash. Order requires ${latestSess.currency} ${requiredCapital.toFixed(2)}, but only ${latestSess.currency} ${latestSess.available_cash.toFixed(2)} is available.`;
      recordRejectedOrder({
        sessionId: latestSess.id,
        userId,
        symbol: instrument.symbol,
        displayName: instrument.displayName,
        assetGroup: instrument.assetGroup,
        quoteCurrency: instrument.quoteCurrency,
        side: params.side,
        orderType: params.orderType,
        quantity,
        entryPrice: execPrice,
        limitPrice,
        stopPrice,
        stopLoss,
        takeProfit,
        reason,
        clientOrderId,
      });
      return { rejectedReason: reason };
    }

    const newCash = Number((latestSess.available_cash - requiredCapital).toFixed(2));
    db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      newCash,
      latestSess.id
    );

    const info = db
      .prepare(
        `INSERT INTO sim_orders
         (session_id, user_id, symbol, display_name, asset_group, quote_currency, side, order_type, quantity, entry_price, execution_price, limit_price, stop_price, stop_loss, take_profit, status, fees, rejection_reason, client_order_id, filled_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(
        latestSess.id,
        userId,
        instrument.symbol,
        instrument.displayName,
        instrument.assetGroup,
        instrument.quoteCurrency,
        params.side,
        params.orderType,
        quantity,
        execPrice,
        status === 'OPEN' ? execPrice : null,
        limitPrice,
        stopPrice,
        stopLoss,
        takeProfit,
        status,
        entryFees,
        clientOrderId,
        status === 'OPEN' ? new Date().toISOString() : null
      );

    return { row: db.prepare(`SELECT * FROM sim_orders WHERE id = ?`).get(info.lastInsertRowid) as SimOrderRow };
  });

  const txResult = insertOrderTx();
  if (txResult.rejectedReason || !txResult.row) {
    throw new Error(txResult.rejectedReason || 'Virtual order rejected.');
  }
  return { order: mapOrder(txResult.row), quote: quote! };
}

export function modifySimOrder(
  userId: number,
  orderId: number,
  updates: { stopLoss?: number | null; takeProfit?: number | null; limitPrice?: number | null; stopPrice?: number | null }
): SimOrderRecord {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Virtual order not found.');
  if (order.status !== 'OPEN' && order.status !== 'PENDING') {
    throw new Error('Only OPEN positions or PENDING orders can be modified.');
  }

  const nextSl = updates.stopLoss !== undefined ? updates.stopLoss : order.stop_loss;
  const nextTp = updates.takeProfit !== undefined ? updates.takeProfit : order.take_profit;
  const nextLimit = order.status === 'PENDING' && updates.limitPrice !== undefined ? updates.limitPrice : order.limit_price;
  const nextStop = order.status === 'PENDING' && updates.stopPrice !== undefined ? updates.stopPrice : order.stop_price;

  db.prepare(
    `UPDATE sim_orders SET stop_loss = ?, take_profit = ?, limit_price = ?, stop_price = ? WHERE id = ? AND user_id = ?`
  ).run(nextSl, nextTp, nextLimit, nextStop, orderId, userId);

  const updated = db.prepare(`SELECT * FROM sim_orders WHERE id = ?`).get(orderId) as SimOrderRow;
  return mapOrder(updated);
}

const cancelPendingTx = db.transaction((userId: number, orderId: number): { cancelled: boolean; sessionId: number } => {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'PENDING') {
    throw new Error('Only pending orders can be cancelled. Use Close Position for open trades.');
  }

  const refund = order.entry_price * order.quantity;
  db.prepare(`UPDATE sim_orders SET status = 'CANCELLED' WHERE id = ?`).run(order.id);
  db.prepare(
    `UPDATE sim_sessions SET available_cash = available_cash + ?, updated_at = datetime('now') WHERE id = ?`
  ).run(refund, order.session_id);

  return { cancelled: true, sessionId: order.session_id };
});

export function cancelPendingSimOrder(userId: number, orderId: number): { cancelled: boolean; sessionId: number } {
  return cancelPendingTx(userId, orderId);
}

export async function closeSimPositionManually(userId: number, orderId: number): Promise<SimTradeRecord> {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Open position not found.');
  if (order.status !== 'OPEN') throw new Error('Position is already closed or not yet filled.');

  let quote: LiveQuoteMini;
  try {
    quote = await fetchLivePriceForSim(order.symbol);
  } catch {
    throw new Error(`Market feed disconnected for ${order.display_name}. Cannot close without a real market quote.`);
  }

  const exitPrice =
    order.side === 'BUY'
      ? quote.bid ?? Number((quote.price * (1 - SLIPPAGE_RATE)).toFixed(6))
      : quote.ask ?? Number((quote.price * (1 + SLIPPAGE_RATE)).toFixed(6));

  return closeOpenOrderTx(order.session_id, userId, order, exitPrice, 'MANUAL');
}

export function listSimOrders(
  userId: number,
  sessionId: number,
  statusFilter?: string
): SimOrderRecord[] {
  const session = db
    .prepare(`SELECT id FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as { id: number } | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const normalized = (statusFilter || 'ALL').toUpperCase();
  let rows: SimOrderRow[];
  if (normalized === 'COMPLETED') {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'CLOSED') ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId) as SimOrderRow[];
  } else if (['PENDING', 'OPEN', 'CLOSED', 'CANCELLED', 'REJECTED'].includes(normalized)) {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status = ? ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId, normalized) as SimOrderRow[];
  } else {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId) as SimOrderRow[];
  }
  return rows.map(mapOrder);
}

function getIsoWeekKey(d: Date): string {
  const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function buildPnlAnalytics(params: {
  sourceLabel: string;
  currency: string;
  startingCapital: number;
  unrealizedPnl: number;
  trades: Array<{
    symbol: string;
    netPnl: number;
    charges: number;
    openedAt?: string;
    closedAt: string;
  }>;
  range?: string;
  fromDate?: string;
  toDate?: string;
}): PnlAnalyticsData {
  const now = new Date();
  let startCutoff: Date | null = null;
  let endCutoff: Date | null = null;

  if (params.range === 'today') {
    startCutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (params.range === '7d') {
    startCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (params.range === '30d') {
    startCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (params.range === '90d' || params.range === '3m') {
    startCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  } else if (params.range === 'custom') {
    if (params.fromDate) startCutoff = new Date(`${params.fromDate}T00:00:00`);
    if (params.toDate) endCutoff = new Date(`${params.toDate}T23:59:59`);
  }

  const filtered = params.trades
    .filter((t) => {
      const d = new Date(t.closedAt);
      if (Number.isNaN(d.getTime())) return true;
      if (startCutoff && d < startCutoff) return false;
      if (endCutoff && d > endCutoff) return false;
      return true;
    })
    .sort((a, b) => new Date(a.closedAt).getTime() - new Date(b.closedAt).getTime());

  let totalProfit = 0;
  let totalLoss = 0;
  let realizedPnl = 0;
  let totalCharges = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;

  let dailyPnl = 0;
  let weeklyPnl = 0;
  let monthlyPnl = 0;

  const todayStr = now.toISOString().slice(0, 10);
  const weekCutoff = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const monthPrefix = now.toISOString().slice(0, 7);

  let cumulative = 0;
  let peakEquity = params.startingCapital;
  let maxDrawdown = 0;

  const cumulativeCurve: PnlAnalyticsData['cumulativeCurve'] = [];
  const dailyMap = new Map<string, { pnl: number; trades: number }>();
  const weeklyMap = new Map<string, { pnl: number; trades: number }>();
  const monthlyMap = new Map<string, { pnl: number; trades: number }>();
  const assetMap = new Map<string, { pnl: number; trades: number; wins: number }>();
  const winRateTrend: PnlAnalyticsData['winRateTrend'] = [];

  const durationBuckets: Record<string, { count: number; pnlSum: number }> = {
    '< 5m': { count: 0, pnlSum: 0 },
    '5m – 30m': { count: 0, pnlSum: 0 },
    '30m – 2h': { count: 0, pnlSum: 0 },
    '2h – 1d': { count: 0, pnlSum: 0 },
    '> 1d': { count: 0, pnlSum: 0 },
  };

  let runningWins = 0;
  for (let i = 0; i < filtered.length; i++) {
    const t = filtered[i];
    realizedPnl += t.netPnl;
    totalCharges += t.charges;
    if (t.netPnl > 0) {
      totalProfit += t.netPnl;
      winningTrades++;
      runningWins++;
    } else if (t.netPnl < 0) {
      totalLoss += Math.abs(t.netPnl);
      losingTrades++;
    } else {
      breakevenTrades++;
    }

    const d = new Date(t.closedAt);
    const dateKey = Number.isNaN(d.getTime()) ? todayStr : d.toISOString().slice(0, 10);
    const weekKey = Number.isNaN(d.getTime()) ? getIsoWeekKey(now) : getIsoWeekKey(d);
    const monthKey = dateKey.slice(0, 7);

    if (dateKey === todayStr) dailyPnl += t.netPnl;
    if (!Number.isNaN(d.getTime()) && d.getTime() >= weekCutoff) weeklyPnl += t.netPnl;
    if (monthKey === monthPrefix) monthlyPnl += t.netPnl;

    cumulative += t.netPnl;
    const equity = params.startingCapital + cumulative;
    if (equity > peakEquity) peakEquity = equity;
    const dd = peakEquity - equity;
    if (dd > maxDrawdown) maxDrawdown = dd;

    cumulativeCurve.push({
      date: dateKey,
      label: dateKey,
      cumulativePnl: Number(cumulative.toFixed(2)),
      equity: Number(equity.toFixed(2)),
      drawdown: Number((-dd).toFixed(2)),
    });

    winRateTrend.push({
      tradeIndex: i + 1,
      date: dateKey,
      winRatePct: Number(((runningWins / (i + 1)) * 100).toFixed(1)),
    });

    const dm = dailyMap.get(dateKey) || { pnl: 0, trades: 0 };
    dm.pnl += t.netPnl;
    dm.trades++;
    dailyMap.set(dateKey, dm);

    const wm = weeklyMap.get(weekKey) || { pnl: 0, trades: 0 };
    wm.pnl += t.netPnl;
    wm.trades++;
    weeklyMap.set(weekKey, wm);

    const mm = monthlyMap.get(monthKey) || { pnl: 0, trades: 0 };
    mm.pnl += t.netPnl;
    mm.trades++;
    monthlyMap.set(monthKey, mm);

    const am = assetMap.get(t.symbol) || { pnl: 0, trades: 0, wins: 0 };
    am.pnl += t.netPnl;
    am.trades++;
    if (t.netPnl > 0) am.wins++;
    assetMap.set(t.symbol, am);

    if (t.openedAt) {
      const openMs = new Date(t.openedAt).getTime();
      const closeMs = d.getTime();
      if (!Number.isNaN(openMs) && !Number.isNaN(closeMs) && closeMs >= openMs) {
        const mins = (closeMs - openMs) / 60000;
        const key =
          mins < 5 ? '< 5m' : mins < 30 ? '5m – 30m' : mins < 120 ? '30m – 2h' : mins < 1440 ? '2h – 1d' : '> 1d';
        durationBuckets[key].count++;
        durationBuckets[key].pnlSum += t.netPnl;
      }
    }
  }

  const netPnl = realizedPnl + params.unrealizedPnl;
  const overallReturnPct =
    params.startingCapital > 0 ? Number(((netPnl / params.startingCapital) * 100).toFixed(2)) : 0;
  const totalTrades = filtered.length;
  const winRatePct = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;
  const avgProfit = winningTrades > 0 ? Number((totalProfit / winningTrades).toFixed(2)) : 0;
  const avgLoss = losingTrades > 0 ? Number((totalLoss / losingTrades).toFixed(2)) : 0;
  const profitFactor =
    totalLoss > 0 ? Number((totalProfit / totalLoss).toFixed(2)) : totalProfit > 0 ? Number(totalProfit.toFixed(2)) : null;

  return {
    sourceLabel: params.sourceLabel,
    currency: params.currency,
    startingCapital: Number(params.startingCapital.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    totalLoss: Number(totalLoss.toFixed(2)),
    netPnl: Number(netPnl.toFixed(2)),
    realizedPnl: Number(realizedPnl.toFixed(2)),
    unrealizedPnl: Number(params.unrealizedPnl.toFixed(2)),
    dailyPnl: Number((dailyPnl + params.unrealizedPnl).toFixed(2)),
    weeklyPnl: Number((weeklyPnl + params.unrealizedPnl).toFixed(2)),
    monthlyPnl: Number((monthlyPnl + params.unrealizedPnl).toFixed(2)),
    overallReturnPct,
    totalTrades,
    winningTrades,
    losingTrades,
    breakevenTrades,
    winRatePct,
    avgProfit,
    avgLoss,
    profitFactor,
    maxDrawdown: Number(maxDrawdown.toFixed(2)),
    totalCharges: Number(totalCharges.toFixed(2)),
    cumulativeCurve,
    dailyPnlSeries: Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, pnl: Number(v.pnl.toFixed(2)), trades: v.trades })),
    weeklyPnlSeries: Array.from(weeklyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, v]) => ({ week, pnl: Number(v.pnl.toFixed(2)), trades: v.trades })),
    monthlyPnlSeries: Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, pnl: Number(v.pnl.toFixed(2)), trades: v.trades })),
    profitVsLossDonut: [
      { name: 'Gross Profit', value: Number(totalProfit.toFixed(2)) },
      { name: 'Gross Loss', value: Number(totalLoss.toFixed(2)) },
    ],
    assetWisePnl: Array.from(assetMap.entries())
      .map(([asset, v]) => ({
        asset,
        pnl: Number(v.pnl.toFixed(2)),
        trades: v.trades,
        winRate: Number(((v.wins / v.trades) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.pnl - a.pnl),
    winLossDistribution: [
      { label: 'Winning', count: winningTrades },
      { label: 'Losing', count: losingTrades },
      { label: 'Breakeven', count: breakevenTrades },
    ],
    tradeDurationBuckets: Object.entries(durationBuckets).map(([bucket, v]) => ({
      bucket,
      count: v.count,
      avgPnl: v.count > 0 ? Number((v.pnlSum / v.count).toFixed(2)) : 0,
    })),
    winRateTrend,
  };
}

export async function syncAndBuildSimSnapshot(
  userId: number,
  sessionId: number,
  options: { evaluateTriggers?: boolean; range?: string; fromDate?: string; toDate?: string } = {}
): Promise<SimSessionSnapshot> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const activeOrders = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING') ORDER BY id DESC`)
    .all(sessionId, userId) as SimOrderRow[];

  const uniqueSymbols = Array.from(new Set(activeOrders.map((o) => o.symbol)));
  const priceMap = new Map<string, LiveQuoteMini>();
  let feedConnected = true;
  let feedMessage = uniqueSymbols.length === 0 ? 'Ready for virtual orders (select any asset).' : 'Connected to live/delayed market feed.';
  const triggeredEvents: string[] = [];

  if (uniqueSymbols.length > 0) {
    const settled = await Promise.allSettled(
      uniqueSymbols.map(async (sym) => ({ sym, quote: await fetchLivePriceForSim(sym) }))
    );
    let successCount = 0;
    for (const r of settled) {
      if (r.status === 'fulfilled') {
        priceMap.set(r.value.sym, r.value.quote);
        successCount++;
      }
    }
    if (successCount === 0) {
      feedConnected = false;
      feedMessage = 'Market feed temporarily disconnected — simulation paused order/SL/TP evaluation instead of inventing prices.';
    } else if (successCount < uniqueSymbols.length) {
      feedMessage = `Partially connected (${successCount}/${uniqueSymbols.length} instruments updated).`;
    }
  }

  // Evaluate pending limit/stop orders and open SL/TP triggers only when ACTIVE and feed is connected
  if (options.evaluateTriggers && session.status === 'ACTIVE' && feedConnected) {
    for (const order of activeOrders) {
      const q = priceMap.get(order.symbol);
      if (!q) continue;

      if (order.status === 'PENDING') {
        let shouldFill = false;
        if (order.order_type === 'LIMIT' && order.limit_price != null) {
          shouldFill =
            (order.side === 'BUY' && q.price <= order.limit_price) ||
            (order.side === 'SELL' && q.price >= order.limit_price);
        } else if (order.order_type === 'STOP' && order.stop_price != null) {
          shouldFill =
            (order.side === 'BUY' && q.price >= order.stop_price) ||
            (order.side === 'SELL' && q.price <= order.stop_price);
        }
        if (shouldFill) {
          const entryFee = calcBrokerage(q.price * order.quantity);
          db.prepare(
            `UPDATE sim_orders SET status = 'OPEN', entry_price = ?, execution_price = ?, fees = ?, filled_at = datetime('now') WHERE id = ?`
          ).run(q.price, q.price, entryFee, order.id);
          order.status = 'OPEN';
          order.entry_price = q.price;
          triggeredEvents.push(`${order.order_type} ${order.side} ${order.display_name} filled at ${q.price}`);
        }
      }

      if (order.status === 'OPEN') {
        const hitSl =
          order.stop_loss != null &&
          ((order.side === 'BUY' && q.price <= order.stop_loss) ||
            (order.side === 'SELL' && q.price >= order.stop_loss));
        const hitTp =
          order.take_profit != null &&
          ((order.side === 'BUY' && q.price >= order.take_profit) ||
            (order.side === 'SELL' && q.price <= order.take_profit));

        if (hitSl) {
          const trade = closeOpenOrderTx(session.id, userId, order, order.stop_loss!, 'STOP_LOSS');
          triggeredEvents.push(`Stop-Loss triggered on ${order.display_name} (Net P&L ${trade.netPnl >= 0 ? '+' : ''}${trade.netPnl})`);
        } else if (hitTp) {
          const trade = closeOpenOrderTx(session.id, userId, order, order.take_profit!, 'TAKE_PROFIT');
          triggeredEvents.push(`Take-Profit triggered on ${order.display_name} (Net P&L ${trade.netPnl >= 0 ? '+' : ''}${trade.netPnl})`);
        }
      }
    }
  }

  // Re-read fresh state from SQLite
  const freshSession = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  const freshOrders = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING') ORDER BY id DESC`)
    .all(sessionId, userId) as SimOrderRow[];
  const allOrderRows = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? ORDER BY id DESC LIMIT 150`)
    .all(sessionId, userId) as SimOrderRow[];
  const freshTrades = db
    .prepare(`SELECT * FROM sim_trades WHERE session_id = ? AND user_id = ? ORDER BY closed_at DESC, id DESC`)
    .all(sessionId, userId) as SimTradeRow[];

  let unrealizedPnl = 0;
  let openCapitalLocked = 0;
  let pendingCapitalLocked = 0;

  const openPositions: SimOrderRecord[] = [];
  const pendingOrders: SimOrderRecord[] = [];

  for (const row of freshOrders) {
    const mapped = mapOrder(row);
    const q = priceMap.get(row.symbol);
    mapped.currentPrice = q?.price ?? null;
    mapped.dataSource = q?.dataSource;
    mapped.dataStatus = q?.dataStatus;

    const invested = row.entry_price * row.quantity;
    mapped.investedAmount = Number(invested.toFixed(2));

    if (row.status === 'OPEN') {
      openCapitalLocked += invested;
      if (q) {
        const mult = row.side === 'BUY' ? 1 : -1;
        const uPnl = (q.price - row.entry_price) * row.quantity * mult;
        mapped.unrealizedPnl = Number(uPnl.toFixed(2));
        mapped.pnlPct = invested > 0 ? Number(((uPnl / invested) * 100).toFixed(2)) : 0;
        unrealizedPnl += uPnl;
      } else {
        mapped.unrealizedPnl = 0;
        mapped.pnlPct = 0;
      }
      openPositions.push(mapped);
    } else {
      pendingCapitalLocked += invested;
      pendingOrders.push(mapped);
    }
  }

  const completedTrades = freshTrades.map(mapTrade);
  const realizedPnl = completedTrades.reduce((sum, t) => sum + t.netPnl, 0);
  const winningTrades = completedTrades.filter((t) => t.netPnl > 0).length;
  const losingTrades = completedTrades.filter((t) => t.netPnl < 0).length;
  const winRatePct =
    completedTrades.length > 0 ? Number(((winningTrades / completedTrades.length) * 100).toFixed(1)) : 0;

  const totalInvestedCapital = Number((openCapitalLocked + pendingCapitalLocked).toFixed(2));
  const currentEquity = Number(
    (freshSession.available_cash + openCapitalLocked + pendingCapitalLocked + unrealizedPnl).toFixed(2)
  );
  const totalPnl = Number((realizedPnl + unrealizedPnl).toFixed(2));
  const overallReturnPct =
    freshSession.starting_balance > 0
      ? Number(((totalPnl / freshSession.starting_balance) * 100).toFixed(2))
      : 0;

  const analytics = buildPnlAnalytics({
    sourceLabel: `Paper Trading · ${freshSession.name}`,
    currency: freshSession.currency,
    startingCapital: freshSession.starting_balance,
    unrealizedPnl,
    trades: completedTrades.map((t) => ({
      symbol: t.displayName,
      netPnl: t.netPnl,
      charges: t.brokerageCharges + t.slippageCost,
      openedAt: t.openedAt,
      closedAt: t.closedAt,
    })),
    range: options.range,
    fromDate: options.fromDate,
    toDate: options.toDate,
  });

  return {
    session: mapSession(freshSession),
    feedConnected,
    feedMessage,
    lastSyncedAt: new Date().toISOString(),
    metrics: {
      startingBalance: Number(freshSession.starting_balance.toFixed(2)),
      availableCash: Number(freshSession.available_cash.toFixed(2)),
      currentEquity,
      totalInvestedCapital,
      overallReturnPct,
      openPositionsCount: openPositions.length,
      pendingOrdersCount: pendingOrders.length,
      realizedPnl: Number(realizedPnl.toFixed(2)),
      unrealizedPnl: Number(unrealizedPnl.toFixed(2)),
      totalPnl,
      dailyPnl: analytics.dailyPnl,
      totalTrades: completedTrades.length,
      winningTrades,
      losingTrades,
      winRatePct,
    },
    openPositions,
    pendingOrders,
    allOrders: allOrderRows.map(mapOrder),
    completedTrades,
    analytics,
    triggeredEvents,
  };
}

export async function buildSimPerformanceReport(
  userId: number,
  sessionId: number
): Promise<SimPerformanceReport> {
  const snapshot = await syncAndBuildSimSnapshot(userId, sessionId, { evaluateTriggers: false });
  const trades = snapshot.completedTrades;
  const analytics = snapshot.analytics;

  let bestTrade: SimPerformanceReport['bestTrade'] = null;
  let worstTrade: SimPerformanceReport['worstTrade'] = null;
  for (const t of trades) {
    if (!bestTrade || t.netPnl > bestTrade.netPnl) {
      bestTrade = { symbol: t.displayName, netPnl: t.netPnl, side: t.side, closedAt: t.closedAt };
    }
    if (!worstTrade || t.netPnl < worstTrade.netPnl) {
      worstTrade = { symbol: t.displayName, netPnl: t.netPnl, side: t.side, closedAt: t.closedAt };
    }
  }

  const unprotectedOpen = snapshot.openPositions.filter((p) => p.stopLoss == null).length;
  const slProtectedTrades = trades.filter((t) => t.stopLoss != null).length;
  const totalCheckPositions = trades.length + snapshot.openPositions.length;
  const protectedTotal = slProtectedTrades + (snapshot.openPositions.length - unprotectedOpen);
  const stopLossCoveragePct =
    totalCheckPositions > 0 ? Number(((protectedTotal / totalCheckPositions) * 100).toFixed(1)) : 100;

  const currentExposurePct =
    snapshot.metrics.currentEquity > 0
      ? Number(((snapshot.metrics.totalInvestedCapital / snapshot.metrics.currentEquity) * 100).toFixed(1))
      : 0;

  const perAssetOpen = new Map<string, number>();
  for (const p of snapshot.openPositions) {
    perAssetOpen.set(p.displayName, (perAssetOpen.get(p.displayName) || 0) + (p.investedAmount || 0));
  }
  const topOpenVal = Math.max(0, ...Array.from(perAssetOpen.values()));
  const topAssetConcentrationPct =
    snapshot.metrics.totalInvestedCapital > 0
      ? Number(((topOpenVal / snapshot.metrics.totalInvestedCapital) * 100).toFixed(1))
      : 0;

  const avgRiskRow = db
    .prepare(`SELECT AVG(overall_score) as avg_score FROM risk_assessments WHERE user_id = ?`)
    .get(userId) as { avg_score: number | null };
  const avgRiskAssessmentScore = avgRiskRow?.avg_score != null ? Number(avgRiskRow.avg_score.toFixed(1)) : null;

  const riskSummary =
    unprotectedOpen > 0
      ? `${unprotectedOpen} open position(s) currently lack a Stop-Loss with ${currentExposurePct}% of equity deployed.`
      : currentExposurePct > 50
        ? `All open positions are stop-protected, but total capital exposure (${currentExposurePct}%) is elevated.`
        : `Disciplined active risk profile: ${stopLossCoveragePct}% Stop-Loss coverage and ${currentExposurePct}% capital exposure.`;

  const aiCoaching = await generateSimReportAiRecommendations({
    sessionName: snapshot.session.name,
    currency: snapshot.session.currency,
    initialBalance: snapshot.metrics.startingBalance,
    finalEquity: snapshot.metrics.currentEquity,
    netPnl: snapshot.metrics.totalPnl,
    returnPct: snapshot.metrics.overallReturnPct,
    totalTrades: snapshot.metrics.totalTrades,
    winRatePct: snapshot.metrics.winRatePct,
    profitFactor: analytics.profitFactor,
    maxDrawdown: analytics.maxDrawdown,
    avgWin: analytics.avgProfit,
    avgLoss: analytics.avgLoss,
    stopLossCoveragePct,
    currentExposurePct,
    bestTradeLabel: bestTrade ? `${bestTrade.symbol} (${bestTrade.netPnl >= 0 ? '+' : ''}${bestTrade.netPnl})` : 'None',
    worstTradeLabel: worstTrade ? `${worstTrade.symbol} (${worstTrade.netPnl})` : 'None',
  });

  return {
    sessionId: snapshot.session.id,
    sessionName: snapshot.session.name,
    currency: snapshot.session.currency,
    generatedAt: new Date().toISOString(),
    initialBalance: snapshot.metrics.startingBalance,
    availableCash: snapshot.metrics.availableCash,
    finalEquity: snapshot.metrics.currentEquity,
    totalInvestedCapital: snapshot.metrics.totalInvestedCapital,
    realizedPnl: snapshot.metrics.realizedPnl,
    unrealizedPnl: snapshot.metrics.unrealizedPnl,
    netPnl: snapshot.metrics.totalPnl,
    returnPct: snapshot.metrics.overallReturnPct,
    totalTrades: snapshot.metrics.totalTrades,
    winningTrades: snapshot.metrics.winningTrades,
    losingTrades: snapshot.metrics.losingTrades,
    breakevenTrades: analytics.breakevenTrades,
    winRatePct: snapshot.metrics.winRatePct,
    profitFactor: analytics.profitFactor,
    maxDrawdown: analytics.maxDrawdown,
    avgWin: analytics.avgProfit,
    avgLoss: analytics.avgLoss,
    totalCharges: analytics.totalCharges,
    bestTrade,
    worstTrade,
    assetWisePerformance: analytics.assetWisePnl,
    riskAnalysis: {
      openPositionsCount: snapshot.openPositions.length,
      unprotectedPositionsCount: unprotectedOpen,
      stopLossCoveragePct,
      currentExposurePct,
      topAssetConcentrationPct,
      avgRiskAssessmentScore,
      summary: riskSummary,
    },
    aiRecommendations: aiCoaching.aiRecommendations,
    aiSummary: aiCoaching.aiSummary,
    aiError: aiCoaching.aiError,
  };
}
