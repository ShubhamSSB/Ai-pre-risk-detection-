import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RefreshCw,
  Plus,
  X,
  Check,
  Edit3,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { PnlAnalyticsPanel, type DateRangePreset } from './PnlAnalyticsPanel';
import type {
  ChartDataResponse,
  SimOrderRecord,
  SimSessionSnapshot,
  SimSessionSummary,
} from '../types';

interface MarketSimulatorPanelProps {
  selectedSymbol: string;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
  chartData: ChartDataResponse | null;
  chartLoading: boolean;
  chartError: string | null;
  onRefreshChart: () => void;
}

function fmtInrOrCcy(val: number, currency = 'INR', signed = false): string {
  const sym = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : `${currency} `;
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  return `${sign}${sym}${Math.abs(val).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MarketSimulatorPanel: React.FC<MarketSimulatorPanelProps> = ({
  selectedSymbol,
  timeframe,
  onTimeframeChange,
  chartData,
  chartLoading,
  chartError,
  onRefreshChart,
}) => {
  const [sessions, setSessions] = useState<SimSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<SimSessionSnapshot | null>(null);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  // New Session creator
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState('Paper Trading Session');
  const [newStartingBalance, setNewStartingBalance] = useState('100000');

  // Order ticket state
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState('1');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');

  // Inline edit state for open/pending order SL/TP/Limit
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editSl, setEditSl] = useState('');
  const [editTp, setEditTp] = useState('');
  const [editTrigger, setEditTrigger] = useState('');

  // Date filter for P&L Analytics
  const [pnlRange, setPnlRange] = useState<DateRangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const buildRangeQuery = useCallback(
    (r: DateRangePreset, f: string, t: string) => {
      const p = new URLSearchParams();
      p.set('range', r);
      if (r === 'custom') {
        if (f) p.set('from', f);
        if (t) p.set('to', t);
      }
      return p.toString();
    },
    []
  );

  const loadSessionsAndDefault = useCallback(async () => {
    setLoadingSnap(true);
    setError(null);
    try {
      const res = await apiRequest<{ sessions: SimSessionSummary[]; activeSessionId: number }>('/api/sim/sessions');
      setSessions(res.sessions);
      const targetId = activeSessionId || res.activeSessionId;
      setActiveSessionId(targetId);
      const q = buildRangeQuery(pnlRange, customFrom, customTo);
      const snap = await apiRequest<SimSessionSnapshot>(`/api/sim/sessions/${targetId}?${q}`);
      setSnapshot(snap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load paper trading simulation.');
    } finally {
      setLoadingSnap(false);
    }
  }, [activeSessionId, pnlRange, customFrom, customTo, buildRangeQuery]);

  useEffect(() => {
    loadSessionsAndDefault();
  }, [loadSessionsAndDefault]);

  // Pre-fill order price whenever active chart price changes (if user hasn't typed a custom price)
  useEffect(() => {
    if (chartData?.technical.currentPrice) {
      const p = chartData.technical.currentPrice;
      const dec = p < 10 ? 5 : p < 200 ? 3 : 2;
      setEntryPrice(p.toFixed(dec));
    }
  }, [selectedSymbol, chartData?.symbol]);

  const handleSyncNow = useCallback(async () => {
    if (!activeSessionId) return;
    try {
      const q = buildRangeQuery(pnlRange, customFrom, customTo);
      const snap = await apiRequest<SimSessionSnapshot>(`/api/sim/sessions/${activeSessionId}/sync?${q}`, {
        method: 'POST',
      });
      setSnapshot(snap);
      if (snap.triggeredEvents.length > 0) {
        setNotice(snap.triggeredEvents.join(' · '));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Market feed sync failed.');
    }
  }, [activeSessionId, pnlRange, customFrom, customTo, buildRangeQuery]);

  // Periodic sync when active + autoSync enabled
  useEffect(() => {
    if (!autoSync || !activeSessionId || snapshot?.session.status !== 'ACTIVE') return;
    const timer = window.setInterval(() => {
      handleSyncNow();
      onRefreshChart();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoSync, activeSessionId, snapshot?.session.status, handleSyncNow, onRefreshChart]);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const bal = Number(newStartingBalance);
    if (!Number.isFinite(bal) || bal < 1000) {
      setError('Starting virtual balance must be at least ₹1,000.');
      return;
    }
    try {
      const res = await apiRequest<{ session: SimSessionSummary; snapshot: SimSessionSnapshot }>('/api/sim/sessions', {
        method: 'POST',
        body: { name: newSessionName.trim() || 'Paper Trading Session', startingBalance: bal, currency: 'INR' },
      });
      setSessions((prev) => [res.session, ...prev]);
      setActiveSessionId(res.session.id);
      setSnapshot(res.snapshot);
      setShowNewSession(false);
      setNotice(`Created new virtual session "${res.session.name}" with ${fmtInrOrCcy(bal, 'INR')}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create simulation session.');
    }
  };

  const handleTogglePause = async () => {
    if (!snapshot) return;
    const nextStatus = snapshot.session.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/sessions/${snapshot.session.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setSnapshot(res.snapshot);
      setSessions((prev) => prev.map((s) => (s.id === res.snapshot.session.id ? res.snapshot.session : s)));
      setNotice(nextStatus === 'PAUSED' ? 'Simulation paused. Automatic SL/TP and limit triggers are suspended.' : 'Simulation resumed on live market feed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update session status.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSessionId) return;
    setError(null);
    setNotice(null);
    setSubmittingOrder(true);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot; message: string }>(
        `/api/sim/sessions/${activeSessionId}/orders`,
        {
          method: 'POST',
          body: {
            symbol: selectedSymbol,
            side,
            orderType,
            quantity: Number(quantity),
            entryPrice: entryPrice.trim() ? Number(entryPrice) : null,
            stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
            takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          },
        }
      );
      setSnapshot(res.snapshot);
      setNotice(res.message);
      setStopLoss('');
      setTakeProfit('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order placement failed.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleStartEdit = (order: SimOrderRecord) => {
    setEditingOrderId(order.id);
    setEditSl(order.stopLoss != null ? String(order.stopLoss) : '');
    setEditTp(order.takeProfit != null ? String(order.takeProfit) : '');
    setEditTrigger(
      order.orderType === 'LIMIT'
        ? String(order.limitPrice ?? '')
        : order.orderType === 'STOP'
          ? String(order.stopPrice ?? '')
          : ''
    );
  };

  const handleSaveEdit = async (order: SimOrderRecord) => {
    setError(null);
    try {
      const body: Record<string, number | null> = {
        stopLoss: editSl.trim() === '' ? null : Number(editSl),
        takeProfit: editTp.trim() === '' ? null : Number(editTp),
      };
      if (order.status === 'PENDING' && editTrigger.trim() !== '') {
        if (order.orderType === 'LIMIT') body.limitPrice = Number(editTrigger);
        if (order.orderType === 'STOP') body.stopPrice = Number(editTrigger);
      }
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${order.id}`, {
        method: 'PATCH',
        body,
      });
      setSnapshot(res.snapshot);
      setEditingOrderId(null);
      setNotice('Simulated order updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to modify order.');
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    setError(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'DELETE',
      });
      setSnapshot(res.snapshot);
      setNotice('Pending simulated order cancelled.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel order.');
    }
  };

  const handleClosePosition = async (orderId: number) => {
    setError(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot; trade: { netPnl: number } }>(
        `/api/sim/orders/${orderId}/close`,
        { method: 'POST' }
      );
      setSnapshot(res.snapshot);
      setNotice(`Simulated position closed manually (Net P&L: ${fmtInrOrCcy(res.trade.netPnl, snapshot?.session.currency || 'INR', true)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to close simulated position.');
    }
  };

  // Active asset's open position overlay & markers for the chart
  const activeAssetPosition = useMemo(() => {
    if (!snapshot) return null;
    return snapshot.openPositions.find(
      (p) => p.symbol.toUpperCase() === selectedSymbol.toUpperCase()
    ) || null;
  }, [snapshot, selectedSymbol]);

  const simSignalMarkers: ChartSignalMarker[] = useMemo(() => {
    if (!snapshot) return [];
    const list: ChartSignalMarker[] = [];
    for (const p of snapshot.openPositions) {
      if (p.symbol.toUpperCase() === selectedSymbol.toUpperCase() && p.filledAt) {
        list.push({
          timeSec: Math.floor(new Date(p.filledAt).getTime() / 1000),
          side: p.side,
          label: `SIM ${p.side} @ ${p.entryPrice}`,
        });
      }
    }
    for (const t of snapshot.completedTrades.slice(0, 10)) {
      if (t.symbol.toUpperCase() === selectedSymbol.toUpperCase()) {
        list.push({
          timeSec: Math.floor(new Date(t.closedAt).getTime() / 1000),
          side: t.side === 'BUY' ? 'SELL' : 'BUY',
          label: `EXIT (${t.closeReason})`,
        });
      }
    }
    return list;
  }, [snapshot, selectedSymbol]);

  const currentPrice = chartData?.technical.currentPrice ?? null;
  const estNotional = currentPrice && Number(quantity) > 0 ? currentPrice * Number(quantity) : 0;
  const estBrokerage = estNotional > 0 ? Math.min(20, Math.max(2, estNotional * 0.0003)) : 0;
  const estSlippage = estNotional > 0 ? estNotional * 0.00015 : 0;
  const ccy = snapshot?.session.currency || 'INR';

  return (
    <div className="space-y-6">
      {/* Paper Trading Disclosure & Session Controls */}
      <div className="rounded-xl border border-sky-300/70 dark:border-sky-900/70 bg-sky-50/60 dark:bg-sky-950/20 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900 dark:text-white">Simulated Paper Trading Environment (Virtual Money Only):</strong>{' '}
            All orders, brokerage estimates, slippage, and stop-loss / take-profit triggers execute against real market prices using virtual capital. No real funds or broker accounts are connected.
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={activeSessionId ?? ''}
            onChange={(e) => setActiveSessionId(Number(e.target.value))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({fmtInrOrCcy(s.startingBalance, s.currency)})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewSession((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            New Session
          </button>

          {snapshot && (
            <button
              type="button"
              onClick={handleTogglePause}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors ${
                snapshot.session.status === 'ACTIVE'
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {snapshot.session.status === 'ACTIVE' ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause Sim
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Resume Sim
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              handleSyncNow();
              onRefreshChart();
            }}
            disabled={loadingSnap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSnap ? 'animate-spin' : ''}`} />
            Sync Prices
          </button>
        </div>
      </div>

      {/* New Session Inline Form */}
      {showNewSession && (
        <form
          onSubmit={handleCreateSession}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-wrap items-end gap-4"
        >
          <div className="space-y-1 flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Session Name</label>
            <input
              type="text"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="space-y-1 w-48">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Starting Virtual Balance (₹ INR)
            </label>
            <input
              type="number"
              min="1000"
              step="1000"
              value={newStartingBalance}
              onChange={(e) => setNewStartingBalance(e.target.value)}
              className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
            >
              Create Virtual Account
            </button>
            <button
              type="button"
              onClick={() => setShowNewSession(false)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-600 hover:text-emerald-400">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {snapshot && !snapshot.feedConnected && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>Market Data Feed Disconnected:</strong> {snapshot.feedMessage} Simulation price triggers are safely paused until real quotes return.
          </span>
        </div>
      )}

      {/* 12-Metric Virtual Simulation Dashboard */}
      {snapshot && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <SimMetric label="Virtual Starting Balance" value={fmtInrOrCcy(snapshot.metrics.startingBalance, ccy)} />
          <SimMetric label="Available Virtual Cash" value={fmtInrOrCcy(snapshot.metrics.availableCash, ccy)} />
          <SimMetric
            label="Current Account Equity"
            value={fmtInrOrCcy(snapshot.metrics.currentEquity, ccy)}
            tone={snapshot.metrics.currentEquity >= snapshot.metrics.startingBalance ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Open Positions"
            value={`${snapshot.metrics.openPositionsCount} Open · ${snapshot.metrics.pendingOrdersCount} Pend`}
          />
          <SimMetric
            label="Realized P&L"
            value={fmtInrOrCcy(snapshot.metrics.realizedPnl, ccy, true)}
            tone={snapshot.metrics.realizedPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Unrealized P&L"
            value={fmtInrOrCcy(snapshot.metrics.unrealizedPnl, ccy, true)}
            tone={snapshot.metrics.unrealizedPnl > 0 ? 'positive' : snapshot.metrics.unrealizedPnl < 0 ? 'negative' : 'neutral'}
          />
          <SimMetric
            label="Total P&L"
            value={fmtInrOrCcy(snapshot.metrics.totalPnl, ccy, true)}
            tone={snapshot.metrics.totalPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Daily P&L"
            value={fmtInrOrCcy(snapshot.metrics.dailyPnl, ccy, true)}
            tone={snapshot.metrics.dailyPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric label="Number of Trades" value={String(snapshot.metrics.totalTrades)} />
          <SimMetric label="Winning Trades" value={String(snapshot.metrics.winningTrades)} tone="positive" />
          <SimMetric label="Losing Trades" value={String(snapshot.metrics.losingTrades)} tone="negative" />
          <SimMetric
            label="Win Rate"
            value={`${snapshot.metrics.winRatePct.toFixed(1)}%`}
            tone={snapshot.metrics.winRatePct >= 50 ? 'positive' : 'neutral'}
          />
        </div>
      )}

      {/* Live Simulation Chart + Virtual Order Ticket */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-3">
          {activeAssetPosition && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className={activeAssetPosition.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                  SIM {activeAssetPosition.side} · Qty {activeAssetPosition.quantity}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Entry {activeAssetPosition.entryPrice}
                </span>
                {activeAssetPosition.stopLoss != null && (
                  <span className="text-red-500">SL {activeAssetPosition.stopLoss}</span>
                )}
                {activeAssetPosition.takeProfit != null && (
                  <span className="text-emerald-500">TP {activeAssetPosition.takeProfit}</span>
                )}
              </div>
              <div
                className={`font-bold ${
                  (activeAssetPosition.unrealizedPnl ?? 0) >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                Live Unrealized P&amp;L: {fmtInrOrCcy(activeAssetPosition.unrealizedPnl ?? 0, ccy, true)}
              </div>
            </div>
          )}

          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={onTimeframeChange}
            onRefresh={() => {
              onRefreshChart();
              handleSyncNow();
            }}
            autoRefresh={autoSync}
            onToggleAutoRefresh={setAutoSync}
            tradeOverlay={
              activeAssetPosition
                ? {
                    entryPrice: activeAssetPosition.entryPrice,
                    stopLoss: activeAssetPosition.stopLoss,
                    takeProfit: activeAssetPosition.takeProfit,
                    direction: activeAssetPosition.side,
                    labelPrefix: 'SIM ',
                  }
                : null
            }
            signalMarkers={simSignalMarkers}
            height={420}
          />
        </div>

        {/* Virtual Order Execution Ticket */}
        <form
          onSubmit={handlePlaceOrder}
          className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Virtual Order Ticket</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {chartData?.displayName || selectedSymbol} · Paper Trade Only
              </p>
            </div>
            <div className="text-right font-mono text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                {currentPrice != null ? currentPrice.toLocaleString(undefined, { maximumFractionDigits: 5 }) : '—'}
              </div>
              <div className="text-[10px] text-slate-500">{chartData?.quoteCurrency || ''}</div>
            </div>
          </div>

          {/* BUY / SELL Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 rounded-md text-xs font-bold transition-colors ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              VIRTUAL BUY
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 rounded-md text-xs font-bold transition-colors ${
                side === 'SELL'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              VIRTUAL SELL
            </button>
          </div>

          {/* Order Type: Market / Limit / Stop */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Order Type</label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(['MARKET', 'LIMIT', 'STOP'] as const).map((ot) => (
                <button
                  key={ot}
                  type="button"
                  onClick={() => setOrderType(ot)}
                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                    orderType === ot
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {ot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Quantity / Units</label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {orderType === 'MARKET' ? 'Est. Fill Price' : orderType === 'LIMIT' ? 'Limit Price' : 'Stop Trigger Price'}
              </label>
              <input
                type="number"
                step="any"
                required={orderType !== 'MARKET'}
                disabled={orderType === 'MARKET'}
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] disabled:opacity-60 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Stop-Loss (auto trigger)</label>
              <input
                type="number"
                step="any"
                placeholder="Optional"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Take-Profit (auto trigger)</label>
              <input
                type="number"
                step="any"
                placeholder="Optional"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Transparent Estimated Cost Breakdown */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1320] p-3 space-y-1 text-[11px] font-mono">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Est. Order Value</span>
              <span className="text-slate-900 dark:text-slate-200">{estNotional.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Sim. Brokerage (0.03% cap 20)</span>
              <span className="text-slate-900 dark:text-slate-200">{estBrokerage.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Est. Market Slippage (1.5 bps)</span>
              <span className="text-slate-900 dark:text-slate-200">{estSlippage.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingOrder || snapshot?.session.status === 'PAUSED' || !currentPrice}
            className={`w-full py-2.5 rounded-lg text-xs font-bold text-white transition-colors disabled:opacity-50 ${
              side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            {submittingOrder
              ? 'Placing Simulated Order...'
              : snapshot?.session.status === 'PAUSED'
                ? 'Resume Simulation to Trade'
                : `Place Simulated ${side} ${orderType} Order`}
          </button>
        </form>
      </div>

      {/* Open Positions & Pending Orders */}
      {snapshot && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Open Positions */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Open Simulated Positions ({snapshot.openPositions.length})
              </h3>
              <span className="text-[11px] text-slate-500">Live MTM · Auto SL/TP Active</span>
            </div>
            {snapshot.openPositions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No open simulated positions. Place a virtual BUY or SELL market order to begin.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {snapshot.openPositions.map((pos) => {
                  const editing = editingOrderId === pos.id;
                  return (
                    <div key={pos.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={pos.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                            {pos.side}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{pos.displayName}</span>
                          <span className="font-mono text-slate-500">Qty {pos.quantity}</span>
                        </div>
                        <div
                          className={`font-mono font-bold ${
                            (pos.unrealizedPnl ?? 0) >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {fmtInrOrCcy(pos.unrealizedPnl ?? 0, ccy, true)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Entry {pos.entryPrice} · Live {pos.currentPrice ?? 'N/A'} · SL {pos.stopLoss ?? '—'} · TP {pos.takeProfit ?? '—'}
                        </span>
                        <div className="flex items-center gap-2 font-sans">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(pos)}
                            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                          >
                            <Edit3 className="w-3 h-3" />
                            SL/TP
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClosePosition(pos.id)}
                            className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-[11px]"
                          >
                            Close Position
                          </button>
                        </div>
                      </div>

                      {editing && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <input
                            type="number"
                            step="any"
                            placeholder="Stop-Loss"
                            value={editSl}
                            onChange={(e) => setEditSl(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Take-Profit"
                            value={editTp}
                            onChange={(e) => setEditTp(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(pos)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold"
                          >
                            <Check className="w-3 h-3" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingOrderId(null)}
                            className="text-xs text-slate-500 hover:text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Limit / Stop Orders */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Limit &amp; Stop Orders ({snapshot.pendingOrders.length})
              </h3>
              <span className="text-[11px] text-slate-500">Modifiable / Cancellable</span>
            </div>
            {snapshot.pendingOrders.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No pending limit or stop orders queued.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {snapshot.pendingOrders.map((ord) => {
                  const editing = editingOrderId === ord.id;
                  return (
                    <div key={ord.id} className="p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-500">{ord.orderType}</span>
                          <span className={ord.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                            {ord.side}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{ord.displayName}</span>
                          <span className="font-mono text-slate-500">Qty {ord.quantity}</span>
                        </div>
                        <span className="font-mono text-slate-600 dark:text-slate-300">
                          Trigger: {ord.orderType === 'LIMIT' ? ord.limitPrice : ord.stopPrice}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                        <span>SL {ord.stopLoss ?? '—'} · TP {ord.takeProfit ?? '—'} · Market {ord.currentPrice ?? 'N/A'}</span>
                        <div className="flex items-center gap-2 font-sans">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(ord)}
                            className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                          >
                            Modify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(ord.id)}
                            className="text-red-500 font-semibold hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                      {editing && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <input
                            type="number"
                            step="any"
                            placeholder="Trigger Price"
                            value={editTrigger}
                            onChange={(e) => setEditTrigger(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Stop-Loss"
                            value={editSl}
                            onChange={(e) => setEditSl(e.target.value)}
                            className="w-24 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Take-Profit"
                            value={editTp}
                            onChange={(e) => setEditTp(e.target.value)}
                            className="w-24 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(ord)}
                            className="px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingOrderId(null)}
                            className="text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completed Simulated Trade History */}
      {snapshot && snapshot.completedTrades.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Completed Simulated Trade Log ({snapshot.completedTrades.length})
            </h3>
            <span className="text-[11px] text-slate-500">Source: Simulated Paper Trades (Persisted in SQLite)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                  <th className="py-2.5 px-4">Closed</th>
                  <th className="py-2.5 px-3">Asset</th>
                  <th className="py-2.5 px-3">Side</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Entry</th>
                  <th className="py-2.5 px-3 text-right">Exit</th>
                  <th className="py-2.5 px-3 text-right">Charges + Slip</th>
                  <th className="py-2.5 px-3">Trigger</th>
                  <th className="py-2.5 px-4 text-right">Net P&amp;L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {snapshot.completedTrades.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 text-slate-500">{new Date(t.closedAt).toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900 dark:text-white">{t.displayName}</td>
                    <td className={`py-2.5 px-3 font-bold ${t.side === 'BUY' ? 'text-emerald-500' : 'text-red-500'}`}>{t.side}</td>
                    <td className="py-2.5 px-3 text-right">{t.quantity}</td>
                    <td className="py-2.5 px-3 text-right">{t.entryPrice}</td>
                    <td className="py-2.5 px-3 text-right">{t.exitPrice}</td>
                    <td className="py-2.5 px-3 text-right text-slate-500">
                      {(t.brokerageCharges + t.slippageCost).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-[11px] text-slate-500">{t.closeReason}</td>
                    <td
                      className={`py-2.5 px-4 text-right font-bold ${
                        t.netPnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {fmtInrOrCcy(t.netPnl, ccy, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Advanced P&L Analytics Dashboard (9 KPIs + 8 Charts + Date Filters) */}
      {snapshot && (
        <PnlAnalyticsPanel
          analytics={snapshot.analytics}
          range={pnlRange}
          customFrom={customFrom}
          customTo={customTo}
          onRangeChange={(r) => setPnlRange(r)}
          onCustomDateChange={(f, t) => {
            setCustomFrom(f);
            setCustomTo(t);
          }}
          title="Simulation Profit & Loss Analytics (Paper Trading)"
        />
      )}
    </div>
  );
};

const SimMetric: React.FC<{
  label: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
}> = ({ label, value, tone = 'neutral' }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-3.5 py-3 space-y-1">
    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{label}</div>
    <div
      className={`text-sm font-bold font-mono tabular-nums truncate ${
        tone === 'positive'
          ? 'text-emerald-600 dark:text-emerald-400'
          : tone === 'negative'
            ? 'text-red-600 dark:text-red-400'
            : 'text-slate-900 dark:text-white'
      }`}
    >
      {value}
    </div>
  </div>
);
