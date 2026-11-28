import { db } from './db.ts';
import { computeTechnicalAndFlow, fetchMarketData, findInstrument } from './marketData.ts';
import type {
  PnlAnalyticsData,
  SimOrderRecord,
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
  limit_price: number | null;
  stop_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  status: 'PENDING' | 'OPEN' | 'CLOSED' | 'CANCELLED';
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
    limitPrice: row.limit_price != null ? Number(row.limit_price) : null,
    stopPrice: row.stop_price != null ? Number(row.stop_price) : null,
    stopLoss: row.stop_loss != null ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit != null ? Number(row.take_profit) : null,
    status: row.status,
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

  const row = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(info.lastInsertRowid) as SimSessionRow;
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

function calcBrokerage(notional: number): number {
  return Number(Math.min(MAX_BROKERAGE_PER_LEG, Math.max(1, notional * BROKERAGE_RATE)).toFixed(2));
}

function calcSlippage(notional: number): number {
  return Number((notional * SLIPPAGE_RATE).toFixed(2));
}

interface LiveQuoteMini {
  price: number;
  bid: number | null;
  ask: number | null;
  dataSource: string;
  dataStatus: string;
}

async function fetchLivePriceForSim(symbol: string): Promise<LiveQuoteMini> {
  const raw = await fetchMarketData(symbol, '5m').catch(() => fetchMarketData(symbol, '1d'));
  const { technical } = computeTechnicalAndFlow(raw);
  return {
    price: technical.currentPrice,
    bid: technical.bidPrice,
    ask: technical.askPrice,
    dataSource: raw.dataSource,
    dataStatus: raw.dataStatus,
  };
}

function closeOpenOrderInternal(
  session: SimSessionRow,
  order: SimOrderRow,
  exitPrice: number,
  reason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT'
): SimTradeRecord {
  const directionMult = order.side === 'BUY' ? 1 : -1;
  const grossPnl = (exitPrice - order.entry_price) * order.quantity * directionMult;
  const exitNotional = exitPrice * order.quantity;
  const brokerage = calcBrokerage(order.entry_price * order.quantity) + calcBrokerage(exitNotional);
  const slippage = calcSlippage(exitNotional);
  const netPnl = grossPnl - brokerage - slippage;

  // Release reserved margin / position cost + apply net P&L
  const reservedCost = order.entry_price * order.quantity;
  const newCash = Number((session.available_cash + reservedCost + netPnl).toFixed(2));

  db.prepare(`UPDATE sim_orders SET status = 'CLOSED' WHERE id = ?`).run(order.id);
  db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
    newCash,
    session.id
  );
  session.available_cash = newCash;

  const info = db
    .prepare(
      `INSERT INTO sim_trades
       (session_id, user_id, order_id, symbol, display_name, asset_group, side, quantity, entry_price, exit_price, stop_loss, take_profit, gross_pnl, brokerage_charges, slippage_cost, net_pnl, close_reason, opened_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      session.id,
      session.user_id,
      order.id,
      order.symbol,
      order.display_name,
      order.asset_group,
      order.side,
      order.quantity,
      order.entry_price,
      exitPrice,
      order.stop_loss,
      order.take_profit,
      Number(grossPnl.toFixed(2)),
      Number(brokerage.toFixed(2)),
      Number(slippage.toFixed(2)),
      Number(netPnl.toFixed(2)),
      reason,
      order.filled_at || order.created_at
    );

  const inserted = db.prepare(`SELECT * FROM sim_trades WHERE id = ?`).get(info.lastInsertRowid) as SimTradeRow;
  return mapTrade(inserted);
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
  }
): Promise<{ order: SimOrderRecord; quote: LiveQuoteMini }> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');
  if (session.status === 'PAUSED') {
    throw new Error('Simulation session is paused. Resume the session to place virtual orders.');
  }

  const quantity = Number(params.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive number.');
  }

  const instrument = findInstrument(params.symbol);
  let quote: LiveQuoteMini;
  try {
    quote = await fetchLivePriceForSim(instrument.symbol);
  } catch {
    throw new Error(
      `Market feed is currently disconnected for ${instrument.displayName}. Simulation paused execution rather than inventing a price.`
    );
  }

  // Use real bid/ask when available; otherwise apply realistic 2.5 bps spread on market execution
  const marketFillPrice =
    params.side === 'BUY'
      ? quote.ask ?? Number((quote.price * (1 + SLIPPAGE_RATE)).toFixed(6))
      : quote.bid ?? Number((quote.price * (1 - SLIPPAGE_RATE)).toFixed(6));

  let status: 'OPEN' | 'PENDING' = 'OPEN';
  let execPrice = marketFillPrice;
  let limitPrice: number | null = null;
  let stopPrice: number | null = null;

  if (params.orderType === 'LIMIT') {
    const lp = Number(params.entryPrice);
    if (!Number.isFinite(lp) || lp <= 0) throw new Error('Valid limit price is required for Limit orders.');
    limitPrice = lp;
    const immediatelyFillable =
      (params.side === 'BUY' && quote.price <= lp) || (params.side === 'SELL' && quote.price >= lp);
    if (immediatelyFillable) {
      execPrice = marketFillPrice;
      status = 'OPEN';
    } else {
      execPrice = lp;
      status = 'PENDING';
    }
  } else if (params.orderType === 'STOP') {
    const sp = Number(params.entryPrice);
    if (!Number.isFinite(sp) || sp <= 0) throw new Error('Valid trigger price is required for Stop orders.');
    stopPrice = sp;
    const immediatelyTriggered =
      (params.side === 'BUY' && quote.price >= sp) || (params.side === 'SELL' && quote.price <= sp);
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
      throw new Error('For a BUY order, Stop-Loss must be below the entry price.');
    }
    if (params.side === 'SELL' && stopLoss <= execPrice) {
      throw new Error('For a SELL order, Stop-Loss must be above the entry price.');
    }
  }
  if (takeProfit != null) {
    if (params.side === 'BUY' && takeProfit <= execPrice) {
      throw new Error('For a BUY order, Take-Profit must be above the entry price.');
    }
    if (params.side === 'SELL' && takeProfit >= execPrice) {
      throw new Error('For a SELL order, Take-Profit must be below the entry price.');
    }
  }

  const requiredCapital = execPrice * quantity;
  if (requiredCapital > session.available_cash) {
    throw new Error(
      `Insufficient virtual cash. Order requires ${session.currency} ${requiredCapital.toFixed(2)}, but only ${session.currency} ${session.available_cash.toFixed(2)} is available.`
    );
  }

  // Reserve virtual capital when order opens (or keep cash reserved for pending order)
  const newCash = Number((session.available_cash - requiredCapital).toFixed(2));
  db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
    newCash,
    session.id
  );

  const info = db
    .prepare(
      `INSERT INTO sim_orders
       (session_id, user_id, symbol, display_name, asset_group, quote_currency, side, order_type, quantity, entry_price, limit_price, stop_price, stop_loss, take_profit, status, filled_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      session.id,
      userId,
      instrument.symbol,
      instrument.displayName,
      instrument.assetGroup,
      instrument.quoteCurrency,
      params.side,
      params.orderType,
      quantity,
      execPrice,
      limitPrice,
      stopPrice,
      stopLoss,
      takeProfit,
      status,
      status === 'OPEN' ? new Date().toISOString() : null
    );

  const row = db.prepare(`SELECT * FROM sim_orders WHERE id = ?`).get(info.lastInsertRowid) as SimOrderRow;
  return { order: mapOrder(row), quote };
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

export function cancelPendingSimOrder(userId: number, orderId: number): { cancelled: boolean; sessionId: number } {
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
}

export async function closeSimPositionManually(userId: number, orderId: number): Promise<SimTradeRecord> {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Open position not found.');
  if (order.status !== 'OPEN') throw new Error('Position is already closed or not yet filled.');

  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(order.session_id, userId) as SimSessionRow;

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

  return closeOpenOrderInternal(session, order, exitPrice, 'MANUAL');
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
  const monthlyMap = new Map<string, { pnl: number; trades: number }>();
  const assetMap = new Map<string, { pnl: number; trades: number; wins: number }>();

  for (const t of filtered) {
    realizedPnl += t.netPnl;
    totalCharges += t.charges;
    if (t.netPnl > 0) {
      totalProfit += t.netPnl;
      winningTrades++;
    } else if (t.netPnl < 0) {
      totalLoss += Math.abs(t.netPnl);
      losingTrades++;
    } else {
      breakevenTrades++;
    }

    const d = new Date(t.closedAt);
    const dateKey = Number.isNaN(d.getTime()) ? todayStr : d.toISOString().slice(0, 10);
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

    const dm = dailyMap.get(dateKey) || { pnl: 0, trades: 0 };
    dm.pnl += t.netPnl;
    dm.trades++;
    dailyMap.set(dateKey, dm);

    const mm = monthlyMap.get(monthKey) || { pnl: 0, trades: 0 };
    mm.pnl += t.netPnl;
    mm.trades++;
    monthlyMap.set(monthKey, mm);

    const am = assetMap.get(t.symbol) || { pnl: 0, trades: 0, wins: 0 };
    am.pnl += t.netPnl;
    am.trades++;
    if (t.netPnl > 0) am.wins++;
    assetMap.set(t.symbol, am);
  }

  const netPnl = realizedPnl + params.unrealizedPnl;
  const overallReturnPct =
    params.startingCapital > 0 ? Number(((netPnl / params.startingCapital) * 100).toFixed(2)) : 0;
  const totalTrades = filtered.length;
  const winRatePct = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;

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
    maxDrawdown: Number(maxDrawdown.toFixed(2)),
    totalCharges: Number(totalCharges.toFixed(2)),
    cumulativeCurve,
    dailyPnlSeries: Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, pnl: Number(v.pnl.toFixed(2)), trades: v.trades })),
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
  let feedMessage = uniqueSymbols.length === 0 ? 'Ready for virtual orders (select any asset above).' : 'Connected to real market feed.';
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
          db.prepare(`UPDATE sim_orders SET status = 'OPEN', entry_price = ?, filled_at = datetime('now') WHERE id = ?`).run(
            q.price,
            order.id
          );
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
          const trade = closeOpenOrderInternal(session, order, order.stop_loss!, 'STOP_LOSS');
          triggeredEvents.push(`Stop-Loss triggered on ${order.display_name} (Net P&L ${trade.netPnl >= 0 ? '+' : ''}${trade.netPnl})`);
        } else if (hitTp) {
          const trade = closeOpenOrderInternal(session, order, order.take_profit!, 'TAKE_PROFIT');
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

    if (row.status === 'OPEN') {
      openCapitalLocked += row.entry_price * row.quantity;
      if (q) {
        const mult = row.side === 'BUY' ? 1 : -1;
        const uPnl = (q.price - row.entry_price) * row.quantity * mult;
        mapped.unrealizedPnl = Number(uPnl.toFixed(2));
        unrealizedPnl += uPnl;
      } else {
        mapped.unrealizedPnl = 0;
      }
      openPositions.push(mapped);
    } else {
      pendingCapitalLocked += row.entry_price * row.quantity;
      pendingOrders.push(mapped);
    }
  }

  const completedTrades = freshTrades.map(mapTrade);
  const realizedPnl = completedTrades.reduce((sum, t) => sum + t.netPnl, 0);
  const winningTrades = completedTrades.filter((t) => t.netPnl > 0).length;
  const losingTrades = completedTrades.filter((t) => t.netPnl < 0).length;
  const winRatePct =
    completedTrades.length > 0 ? Number(((winningTrades / completedTrades.length) * 100).toFixed(1)) : 0;

  const currentEquity = Number(
    (freshSession.available_cash + openCapitalLocked + pendingCapitalLocked + unrealizedPnl).toFixed(2)
  );

  const analytics = buildPnlAnalytics({
    sourceLabel: `Simulated Paper Trades · ${freshSession.name}`,
    currency: freshSession.currency,
    startingCapital: freshSession.starting_balance,
    unrealizedPnl,
    trades: completedTrades.map((t) => ({
      symbol: t.displayName,
      netPnl: t.netPnl,
      charges: t.brokerageCharges + t.slippageCost,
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
      openPositionsCount: openPositions.length,
      pendingOrdersCount: pendingOrders.length,
      realizedPnl: Number(realizedPnl.toFixed(2)),
      unrealizedPnl: Number(unrealizedPnl.toFixed(2)),
      totalPnl: Number((realizedPnl + unrealizedPnl).toFixed(2)),
      dailyPnl: analytics.dailyPnl,
      totalTrades: completedTrades.length,
      winningTrades,
      losingTrades,
      winRatePct,
    },
    openPositions,
    pendingOrders,
    completedTrades,
    analytics,
    triggeredEvents,
  };
}
