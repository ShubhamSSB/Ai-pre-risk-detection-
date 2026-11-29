import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Play,
  Pause,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  Download,
  FileText,
  Sliders,
  Radio,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportSimPerformanceReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { PnlAnalyticsPanel, type DateRangePreset } from './PnlAnalyticsPanel';
import type {
  AssetGroup,
  ChartDataResponse,
  PreTradeSimRiskCheck,
  PublicUser,
  SimOrderRecord,
  SimPerformanceReport,
  SimSessionSnapshot,
  SimSessionSummary,
  WatchlistQuoteItem,
} from '../types';

interface PaperTradingViewProps {
  user: PublicUser;
}

type WatchlistFilter = 'All' | AssetGroup;
type WorkspaceTab = 'positions' | 'orders' | 'analytics' | 'report';
type OrderStatusFilter = 'ALL' | 'COMPLETED' | 'PENDING' | 'CANCELLED' | 'REJECTED';

function ccySymbol(ccy?: string): string {
  if (ccy === 'INR') return '₹';
  if (ccy === 'USD') return '$';
  if (ccy === 'EUR') return '€';
  if (ccy === 'GBP') return '£';
  return ccy ? `${ccy} ` : '₹';
}

function fmtMoney(val: number, ccy: string, signed = false): string {
  const sym = ccySymbol(ccy);
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sign}${sym}${Math.abs(val).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtPrice(val: number | null | undefined, ccy?: string): string {
  if (val == null || !Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  const digits = abs < 10 ? 5 : abs < 200 ? 2 : 2;
  return `${ccySymbol(ccy)}${val.toLocaleString(ccy === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function makeClientOrderId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const PaperTradingView: React.FC<PaperTradingViewProps> = ({ user }) => {
  // Sessions & Snapshot
  const [sessions, setSessions] = useState<SimSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<SimSessionSnapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create New Session Form
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState('Virtual Trading Desk');
  const [newSessionBalance, setNewSessionBalance] = useState('100000');
  const [newSessionCurrency, setNewSessionCurrency] = useState(user.baseCurrency || 'INR');
  const [creatingSession, setCreatingSession] = useState(false);

  // Watchlist (Left Pane)
  const [watchlist, setWatchlist] = useState<WatchlistQuoteItem[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [watchlistFilter, setWatchlistFilter] = useState<WatchlistFilter>('All');

  // Selected Instrument & Chart (Center Pane)
  const [selectedSymbol, setSelectedSymbol] = useState<string>('^NSEI');
  const [timeframe, setTimeframe] = useState<string>('5m');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  // Order Form (Right Pane)
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState('1');
  const [limitPrice, setLimitPrice] = useState('');
  const [stopPrice, setStopPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [checkingRisk, setCheckingRisk] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Pre-Order AI Risk Modal
  const [pendingRiskCheck, setPendingRiskCheck] = useState<PreTradeSimRiskCheck | null>(null);
  const [pendingClientOrderId, setPendingClientOrderId] = useState<string | null>(null);

  // Lower Workspace Tabs
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('positions');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatusFilter>('ALL');
  const [filteredOrders, setFilteredOrders] = useState<SimOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Edit SL/TP Inline State
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editSlVal, setEditSlVal] = useState('');
  const [editTpVal, setEditTpVal] = useState('');
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);

  // P&L Analytics Date Range
  const [pnlRange, setPnlRange] = useState<DateRangePreset>('all');
  const [pnlFrom, setPnlFrom] = useState('');
  const [pnlTo, setPnlTo] = useState('');

  // Simulation Report Tab
  const [simReport, setSimReport] = useState<SimPerformanceReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Load Watchlist
  const loadWatchlist = useCallback(async () => {
    setWatchlistLoading(true);
    try {
      const res = await apiRequest<{ items: WatchlistQuoteItem[] }>('/api/market/watchlist');
      setWatchlist(res.items || []);
    } catch {
      // Keep existing list
    } finally {
      setWatchlistLoading(false);
    }
  }, []);

  // Load Sessions
  const loadSessions = useCallback(async () => {
    try {
      const res = await apiRequest<{ sessions: SimSessionSummary[] }>('/api/sim/sessions');
      setSessions(res.sessions || []);
      if (res.sessions.length > 0 && activeSessionId == null) {
        setActiveSessionId(res.sessions[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load paper trading sessions.');
    }
  }, [activeSessionId]);

  useEffect(() => {
    loadWatchlist();
    loadSessions();
  }, [loadWatchlist, loadSessions]);

  // Load Session Snapshot (sync evaluates live SL/TP/Limit triggers when active)
  const loadSnapshot = useCallback(
    async (sessionId: number, silent = false, evaluateTriggers = true) => {
      if (!silent) setSyncing(true);
      try {
        const params = new URLSearchParams();
        params.set('range', pnlRange);
        if (pnlRange === 'custom') {
          if (pnlFrom) params.set('from', pnlFrom);
          if (pnlTo) params.set('to', pnlTo);
        }
        const snap = evaluateTriggers
          ? await apiRequest<SimSessionSnapshot>(
              `/api/sim/sessions/${sessionId}/sync?${params.toString()}`,
              { method: 'POST' }
            )
          : await apiRequest<SimSessionSnapshot>(
              `/api/sim/sessions/${sessionId}?${params.toString()}`
            );
        setSnapshot(snap);
        if (snap.triggeredEvents && snap.triggeredEvents.length > 0) {
          setBannerMsg(snap.triggeredEvents.join(' · '));
        }
      } catch (err) {
        if (!silent) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to sync simulation session.');
        }
      } finally {
        if (!silent) setSyncing(false);
      }
    },
    [pnlRange, pnlFrom, pnlTo]
  );

  useEffect(() => {
    if (activeSessionId != null) {
      loadSnapshot(activeSessionId);
    }
  }, [activeSessionId, loadSnapshot]);

  // Auto-sync live prices every 12 seconds when enabled and session is ACTIVE
  useEffect(() => {
    if (!autoSync || activeSessionId == null || snapshot?.session.status === 'PAUSED') return;
    const t = window.setInterval(() => {
      loadSnapshot(activeSessionId, true);
    }, 12000);
    return () => window.clearInterval(t);
  }, [autoSync, activeSessionId, snapshot?.session.status, loadSnapshot]);

  // Load Chart Data for Selected Instrument
  const loadChart = useCallback(async (sym: string, tf: string) => {
    if (!sym) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const data = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(data);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to fetch market chart.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChart(selectedSymbol, timeframe);
  }, [selectedSymbol, timeframe, loadChart]);

  // Load Filtered Order History when on Orders tab
  const loadOrderHistory = useCallback(async () => {
    if (activeSessionId == null) return;
    setLoadingOrders(true);
    try {
      const res = await apiRequest<{ orders: SimOrderRecord[] }>(
        `/api/sim/sessions/${activeSessionId}/orders?status=${orderStatusFilter}`
      );
      setFilteredOrders(res.orders || []);
    } catch {
      setFilteredOrders(snapshot?.allOrders || []);
    } finally {
      setLoadingOrders(false);
    }
  }, [activeSessionId, orderStatusFilter, snapshot?.allOrders]);

  useEffect(() => {
    if (workspaceTab === 'orders' && activeSessionId != null) {
      loadOrderHistory();
    }
  }, [workspaceTab, activeSessionId, orderStatusFilter, loadOrderHistory]);

  // Load Simulation Performance Report when on Report tab
  const loadSimReport = useCallback(async () => {
    if (activeSessionId == null) return;
    setLoadingReport(true);
    try {
      const res = await apiRequest<{ report: SimPerformanceReport }>(
        `/api/sim/sessions/${activeSessionId}/report`
      );
      setSimReport(res.report);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate simulation report.');
    } finally {
      setLoadingReport(false);
    }
  }, [activeSessionId]);

  useEffect(() => {
    if (workspaceTab === 'report' && activeSessionId != null) {
      loadSimReport();
    }
  }, [workspaceTab, activeSessionId, loadSimReport]);

  // Watchlist Filtered Items
  const filteredWatchlist = useMemo(() => {
    const q = watchlistSearch.trim().toLowerCase();
    return watchlist.filter((item) => {
      if (watchlistFilter !== 'All' && item.assetGroup !== watchlistFilter) return false;
      if (!q) return true;
      return (
        item.displayName.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.exchange.toLowerCase().includes(q)
      );
    });
  }, [watchlist, watchlistFilter, watchlistSearch]);

  const selectedWatchItem = useMemo(
    () => watchlist.find((w) => w.symbol === selectedSymbol) || null,
    [watchlist, selectedSymbol]
  );

  // Current Price & Live Order Preview Calculations
  const currentLivePrice = chartData?.technical.currentPrice ?? selectedWatchItem?.price ?? null;
  const qtyNum = Number(quantity) || 0;
  const effectiveOrderPrice =
    orderType === 'LIMIT'
      ? Number(limitPrice) || currentLivePrice || 0
      : orderType === 'STOP'
        ? Number(stopPrice) || currentLivePrice || 0
        : currentLivePrice || 0;
  const estimatedOrderValue = qtyNum > 0 && effectiveOrderPrice > 0 ? qtyNum * effectiveOrderPrice : 0;
  const estimatedFees = estimatedOrderValue * 0.0005; // 0.03% brokerage + 0.02% slippage estimate
  const sessionCcy = snapshot?.session.currency || user.baseCurrency || 'INR';
  const availableCash = snapshot?.metrics.availableCash ?? 0;

  // Chart Overlay (active open position on this symbol OR current form preview)
  const activeOverlay = useMemo(() => {
    const openOnSym = snapshot?.openPositions.find((p) => p.symbol === selectedSymbol);
    if (openOnSym) {
      return {
        entryPrice: openOnSym.entryPrice,
        stopLoss: openOnSym.stopLoss,
        takeProfit: openOnSym.takeProfit,
        direction: openOnSym.side,
        labelPrefix: 'OPEN ',
      };
    }
    const slNum = stopLoss.trim() ? Number(stopLoss) : null;
    const tpNum = takeProfit.trim() ? Number(takeProfit) : null;
    if (effectiveOrderPrice > 0 && (slNum || tpNum || orderType !== 'MARKET')) {
      return {
        entryPrice: effectiveOrderPrice,
        stopLoss: slNum && Number.isFinite(slNum) ? slNum : null,
        takeProfit: tpNum && Number.isFinite(tpNum) ? tpNum : null,
        direction: side,
        labelPrefix: 'PREVIEW ',
      };
    }
    return null;
  }, [snapshot?.openPositions, selectedSymbol, stopLoss, takeProfit, effectiveOrderPrice, orderType, side]);

  // Buy / Sell Execution Markers on Chart
  const chartMarkers = useMemo<ChartSignalMarker[]>(() => {
    if (!snapshot || !chartData || chartData.candles.length === 0) return [];
    const markers: ChartSignalMarker[] = [];
    const candles = chartData.candles;
    const snapToNearestCandle = (iso: string): number => {
      const ts = Math.floor(new Date(iso).getTime() / 1000);
      let nearest = candles[candles.length - 1].timeSec;
      let bestDiff = Infinity;
      for (const c of candles) {
        const diff = Math.abs(c.timeSec - ts);
        if (diff < bestDiff) {
          bestDiff = diff;
          nearest = c.timeSec;
        }
      }
      return nearest;
    };

    for (const pos of snapshot.openPositions) {
      if (pos.symbol === selectedSymbol) {
        markers.push({
          timeSec: snapToNearestCandle(pos.filledAt || pos.createdAt),
          side: pos.side,
          label: `${pos.side} ${pos.quantity}`,
        });
      }
    }
    for (const tr of snapshot.completedTrades.slice(0, 20)) {
      if (tr.symbol === selectedSymbol) {
        markers.push({
          timeSec: snapToNearestCandle(tr.closedAt),
          side: tr.side === 'BUY' ? 'SELL' : 'BUY',
          label: `EXIT ${tr.netPnl >= 0 ? '+' : ''}${tr.netPnl.toFixed(0)}`,
        });
      }
    }
    return markers;
  }, [snapshot, chartData, selectedSymbol]);

  // Actions
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSession(true);
    setErrorMsg(null);
    try {
      const created = await apiRequest<{ session: SimSessionSummary }>('/api/sim/sessions', {
        method: 'POST',
        body: {
          name: newSessionName.trim() || 'Virtual Trading Desk',
          startingBalance: Number(newSessionBalance) || 100000,
          currency: newSessionCurrency,
        },
      });
      await loadSessions();
      setActiveSessionId(created.session.id);
      setShowNewSession(false);
      setBannerMsg(`Created virtual session "${created.session.name}" with ${fmtMoney(created.session.startingBalance, created.session.currency)}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create session.');
    } finally {
      setCreatingSession(false);
    }
  };

  const handleTogglePause = async () => {
    if (!snapshot) return;
    const nextStatus = snapshot.session.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      await apiRequest(`/api/sim/sessions/${snapshot.session.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadSnapshot(snapshot.session.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update session status.');
    }
  };

  const executeVirtualOrder = async (clientOrderId: string) => {
    if (activeSessionId == null) return;
    setPlacingOrder(true);
    setErrorMsg(null);
    setBannerMsg(null);
    try {
      const targetEntryPrice =
        orderType === 'LIMIT' && limitPrice
          ? Number(limitPrice)
          : orderType === 'STOP' && stopPrice
            ? Number(stopPrice)
            : null;
      const res = await apiRequest<{
        order: SimOrderRecord;
        snapshot: SimSessionSnapshot;
        deduplicated?: boolean;
      }>(`/api/sim/sessions/${activeSessionId}/orders`, {
        method: 'POST',
        body: {
          symbol: selectedSymbol,
          side,
          orderType,
          quantity: Number(quantity),
          entryPrice: targetEntryPrice,
          stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
          takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          clientOrderId,
        },
      });
      setSnapshot(res.snapshot);
      setPendingRiskCheck(null);
      setPendingClientOrderId(null);
      setBannerMsg(
        res.order.status === 'OPEN'
          ? `Virtual ${res.order.side} filled: ${res.order.quantity} ${res.order.displayName} @ ${fmtPrice(res.order.executionPrice ?? res.order.entryPrice, res.order.quoteCurrency)}`
          : `Pending ${res.order.orderType} ${res.order.side} order queued for ${res.order.displayName}.`
      );
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Order execution rejected.');
      setPendingRiskCheck(null);
      setPendingClientOrderId(null);
      // Refresh snapshot/order history because rejected orders are logged in DB
      await loadSnapshot(activeSessionId, true, false);
      if (workspaceTab === 'orders') loadOrderHistory();
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleReviewAndPlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSessionId == null) return;
    setErrorMsg(null);
    setBannerMsg(null);

    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setErrorMsg('Enter a valid positive quantity.');
      return;
    }
    if (orderType === 'LIMIT' && (!limitPrice || Number(limitPrice) <= 0)) {
      setErrorMsg('Enter a valid Limit Price.');
      return;
    }
    if (orderType === 'STOP' && (!stopPrice || Number(stopPrice) <= 0)) {
      setErrorMsg('Enter a valid Stop Price.');
      return;
    }

    const clientOrderId = makeClientOrderId();
    const targetEntryPrice =
      orderType === 'LIMIT' && limitPrice
        ? Number(limitPrice)
        : orderType === 'STOP' && stopPrice
          ? Number(stopPrice)
          : null;
    setCheckingRisk(true);
    try {
      const res = await apiRequest<{ check: PreTradeSimRiskCheck }>(
        `/api/sim/sessions/${activeSessionId}/pretrade-risk`,
        {
          method: 'POST',
          body: {
            symbol: selectedSymbol,
            side,
            orderType,
            quantity: qtyNum,
            entryPrice: targetEntryPrice,
            stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
            takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          },
        }
      );
      const check = res.check;

      if (check.shouldWarn) {
        setPendingRiskCheck(check);
        setPendingClientOrderId(clientOrderId);
      } else {
        await executeVirtualOrder(clientOrderId);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Pre-trade risk verification failed.');
    } finally {
      setCheckingRisk(false);
    }
  };

  const handleClosePosition = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}/close`, {
        method: 'POST',
      });
      setSnapshot(res.snapshot);
      setBannerMsg('Virtual position closed at live market price.');
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to close position.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'DELETE',
      });
      setSnapshot(res.snapshot);
      setBannerMsg('Pending virtual order cancelled.');
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to cancel order.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSaveSlTp = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'PATCH',
        body: {
          stopLoss: editSlVal.trim() ? Number(editSlVal) : null,
          takeProfit: editTpVal.trim() ? Number(editTpVal) : null,
        },
      });
      setSnapshot(res.snapshot);
      setEditingOrderId(null);
      setBannerMsg('Stop-Loss / Take-Profit updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update SL/TP.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const m = snapshot?.metrics;

  return (
    <div className="space-y-5">
      {/* Header & Session Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              <span>VIRTUAL PAPER TRADING SIMULATOR</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">100% Virtual Capital — No Real Money</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Paper Trading Terminal &amp; Portfolio Analytics
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeSessionId ?? ''}
              onChange={(e) => setActiveSessionId(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-semibold text-slate-900 dark:text-white"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.currency} {s.startingBalance.toLocaleString()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowNewSession((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> New Session
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              disabled={!snapshot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
            >
              {snapshot?.session.status === 'PAUSED' ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-500" /> Resume
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-500" /> Pause
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => activeSessionId != null && loadSnapshot(activeSessionId)}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync Prices
            </button>

            <button
              type="button"
              onClick={() => setAutoSync((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                autoSync
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Auto 12s {autoSync ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Collapsible New Session Creator */}
        {showNewSession && (
          <form
            onSubmit={handleCreateSession}
            className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Session Name
              </label>
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Starting Virtual Balance
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={newSessionBalance}
                onChange={(e) => setNewSessionBalance(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Account Currency
              </label>
              <select
                value={newSessionCurrency}
                onChange={(e) => setNewSessionCurrency(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={creatingSession}
                className="flex-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
              >
                {creatingSession ? 'Creating...' : 'Create Virtual Account'}
              </button>
              <button
                type="button"
                onClick={() => setShowNewSession(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {bannerMsg && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bannerMsg}
            </span>
            <button type="button" onClick={() => setBannerMsg(null)} className="text-emerald-600 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/20 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </span>
            <button type="button" onClick={() => setErrorMsg(null)} className="text-red-600 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 13-Metric Paper Trading Dashboard Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
        <MetricBox label="Initial Balance" value={fmtMoney(m?.startingBalance ?? 100000, sessionCcy)} />
        <MetricBox label="Available Cash" value={fmtMoney(m?.availableCash ?? 100000, sessionCcy)} />
        <MetricBox label="Current Equity" value={fmtMoney(m?.currentEquity ?? 100000, sessionCcy)} highlight />
        <MetricBox label="Invested Capital" value={fmtMoney(m?.totalInvestedCapital ?? 0, sessionCcy)} />
        <MetricBox
          label="Realized P&L"
          value={fmtMoney(m?.realizedPnl ?? 0, sessionCcy, true)}
          tone={(m?.realizedPnl ?? 0) > 0 ? 'pos' : (m?.realizedPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Unrealized P&L"
          value={fmtMoney(m?.unrealizedPnl ?? 0, sessionCcy, true)}
          tone={(m?.unrealizedPnl ?? 0) > 0 ? 'pos' : (m?.unrealizedPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Today's P&L"
          value={fmtMoney(m?.dailyPnl ?? 0, sessionCcy, true)}
          tone={(m?.dailyPnl ?? 0) > 0 ? 'pos' : (m?.dailyPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Overall Return %"
          value={`${(m?.overallReturnPct ?? 0) >= 0 ? '+' : ''}${(m?.overallReturnPct ?? 0).toFixed(2)}%`}
          tone={(m?.overallReturnPct ?? 0) > 0 ? 'pos' : (m?.overallReturnPct ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox label="Open Positions" value={String(m?.openPositionsCount ?? 0)} />
        <MetricBox label="Pending Orders" value={String(m?.pendingOrdersCount ?? 0)} />
        <MetricBox label="Completed Trades" value={String(m?.totalTrades ?? 0)} />
        <MetricBox label="Winning Trades" value={String(m?.winningTrades ?? 0)} tone="pos" />
        <MetricBox label="Losing Trades" value={String(m?.losingTrades ?? 0)} tone="neg" />
        <MetricBox
          label="Win Rate"
          value={`${(m?.winRatePct ?? 0).toFixed(1)}%`}
          tone={(m?.winRatePct ?? 0) >= 50 ? 'pos' : 'flat'}
        />
      </div>

      {/* 3-Pane Trading Terminal (Left: Watchlist, Center: Chart, Right: Order Ticket) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Pane: Asset Watchlist */}
        <div className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white">Asset Watchlist</h2>
              <button
                type="button"
                onClick={loadWatchlist}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${watchlistLoading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={watchlistSearch}
                onChange={(e) => setWatchlistSearch(e.target.value)}
                placeholder="Search symbol or exchange..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['All', 'Stocks', 'Gold', 'Crypto', 'Forex'] as WatchlistFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWatchlistFilter(cat)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
                    watchlistFilter === cat
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[465px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {watchlistLoading && watchlist.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 text-center">Loading market watchlist...</div>
            ) : filteredWatchlist.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 text-center">No matching instruments.</div>
            ) : (
              filteredWatchlist.map((item) => {
                const isSelected = item.symbol === selectedSymbol;
                const isUp = (item.changePercent ?? 0) >= 0;
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => setSelectedSymbol(item.symbol)}
                    className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/30 border-l-2 border-l-sky-500'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.displayName}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {item.exchange} · {item.quoteCurrency} · {item.feedType}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {fmtPrice(item.price, item.quoteCurrency)}
                      </div>
                      <div
                        className={`text-[10px] font-mono tabular-nums font-semibold ${
                          item.changePercent == null
                            ? 'text-slate-400'
                            : isUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {item.changePercent != null ? `${isUp ? '+' : ''}${item.changePercent.toFixed(2)}%` : '—'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center Pane: Interactive Market Chart */}
        <div className="xl:col-span-6">
          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            onRefresh={() => loadChart(selectedSymbol, timeframe)}
            tradeOverlay={activeOverlay}
            signalMarkers={chartMarkers}
            height={445}
          />
        </div>

        {/* Right Pane: Virtual Order Placement Ticket */}
        <form
          onSubmit={handleReviewAndPlaceOrder}
          className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3.5"
        >
          <div className="pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Virtual Order Ticket
            </div>
            <div className="flex items-baseline justify-between gap-2 mt-0.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {chartData?.displayName || selectedWatchItem?.displayName || selectedSymbol}
              </h2>
              <span className="text-xs font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400 shrink-0">
                {fmtPrice(currentLivePrice, chartData?.quoteCurrency || selectedWatchItem?.quoteCurrency)}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {chartData?.exchange || selectedWatchItem?.exchange || 'Market'} · Quote{' '}
              {chartData?.quoteCurrency || selectedWatchItem?.quoteCurrency || 'USD'} ·{' '}
              {chartData?.feedType || selectedWatchItem?.feedType || 'DELAYED'}
            </div>
          </div>

          {/* BUY / SELL Toggle */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              BUY / LONG
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                side === 'SELL'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              SELL / SHORT
            </button>
          </div>

          {/* Order Type */}
          <div className="grid grid-cols-3 gap-1">
            {(['MARKET', 'LIMIT', 'STOP'] as const).map((ot) => (
              <button
                key={ot}
                type="button"
                onClick={() => setOrderType(ot)}
                className={`py-1.5 rounded-md text-[11px] font-semibold ${
                  orderType === ot
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                {ot}
              </button>
            ))}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Quantity / Units
            </label>
            <input
              type="number"
              step="any"
              min="0.0001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
            />
          </div>

          {orderType === 'LIMIT' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Limit Trigger Price
              </label>
              <input
                type="number"
                step="any"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                placeholder={currentLivePrice != null ? String(currentLivePrice) : ''}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          )}

          {orderType === 'STOP' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Stop Trigger Price
              </label>
              <input
                type="number"
                step="any"
                value={stopPrice}
                onChange={(e) => setStopPrice(e.target.value)}
                placeholder={currentLivePrice != null ? String(currentLivePrice) : ''}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* SL / TP Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Stop-Loss (Rec.)
              </label>
              <input
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                placeholder="Optional"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Take-Profit
              </label>
              <input
                type="number"
                step="any"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                placeholder="Optional"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Order Value Summary */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1320] p-3 space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Est. Order Value</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {fmtMoney(estimatedOrderValue, sessionCcy)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Est. Fees &amp; Slippage</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {fmtMoney(estimatedFees, sessionCcy)}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Available Virtual Cash</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  estimatedOrderValue + estimatedFees > availableCash
                    ? 'text-red-500'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {fmtMoney(availableCash, sessionCcy)}
              </span>
            </div>
          </div>

          {!stopLoss.trim() && (
            <div className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              No Stop-Loss set — AI Risk Guard will warn before execution.
            </div>
          )}

          <button
            type="submit"
            disabled={checkingRisk || placingOrder || snapshot?.session.status === 'PAUSED' || currentLivePrice == null}
            className={`w-full py-2.5 rounded-lg text-xs font-bold text-white transition-colors disabled:opacity-50 ${
              side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            {checkingRisk
              ? 'Running Pre-Order AI Risk Check...'
              : placingOrder
                ? 'Executing Virtual Order...'
                : `Review Risk & Place Virtual ${side}`}
          </button>
        </form>
      </div>

      {/* Lower Tabbed Workspace */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'positions', label: `Open Positions (${snapshot?.openPositions.length ?? 0})` },
              { id: 'orders', label: `Order History (${snapshot?.allOrders.length ?? 0})` },
              { id: 'analytics', label: 'P&L Analytics (10 Graphs)' },
              { id: 'report', label: 'Simulation Report & PDF' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkspaceTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                workspaceTab === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Open Positions */}
        {workspaceTab === 'positions' && (
          <div className="overflow-x-auto">
            {!snapshot || snapshot.openPositions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No active open virtual positions. Select an instrument from the watchlist and place a virtual Market, Limit, or Stop order above.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                    <th className="py-2.5 px-4">Asset</th>
                    <th className="py-2.5 px-3">Side</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Entry</th>
                    <th className="py-2.5 px-3 text-right">Live Price</th>
                    <th className="py-2.5 px-3 text-right">Stop-Loss</th>
                    <th className="py-2.5 px-3 text-right">Take-Profit</th>
                    <th className="py-2.5 px-3 text-right">Invested</th>
                    <th className="py-2.5 px-3 text-right">Unrealized P&amp;L</th>
                    <th className="py-2.5 px-3 text-right">P&amp;L %</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {snapshot.openPositions.map((pos) => {
                    const isEditing = editingOrderId === pos.id;
                    const pnl = pos.unrealizedPnl ?? 0;
                    const pnlPct = pos.pnlPct ?? 0;
                    return (
                      <tr key={pos.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                          <button
                            type="button"
                            onClick={() => setSelectedSymbol(pos.symbol)}
                            className="hover:text-sky-500 text-left"
                          >
                            {pos.displayName}
                          </button>
                        </td>
                        <td
                          className={`py-2.5 px-3 font-bold ${
                            pos.side === 'BUY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {pos.side}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">{pos.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(pos.entryPrice, pos.quoteCurrency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(pos.currentPrice ?? pos.entryPrice, pos.quoteCurrency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={editSlVal}
                              onChange={(e) => setEditSlVal(e.target.value)}
                              className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-right text-xs"
                            />
                          ) : pos.stopLoss != null ? (
                            fmtPrice(pos.stopLoss, pos.quoteCurrency)
                          ) : (
                            <span className="text-amber-500">None</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={editTpVal}
                              onChange={(e) => setEditTpVal(e.target.value)}
                              className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-right text-xs"
                            />
                          ) : pos.takeProfit != null ? (
                            fmtPrice(pos.takeProfit, pos.quoteCurrency)
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtMoney(pos.investedAmount ?? pos.entryPrice * pos.quantity, sessionCcy)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums font-bold ${
                            pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {fmtMoney(pnl, sessionCcy, true)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                            pnlPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {pnlPct >= 0 ? '+' : ''}
                          {pnlPct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveSlTp(pos.id)}
                                disabled={busyOrderId === pos.id}
                                className="px-2 py-1 rounded bg-sky-600 text-white text-[11px] font-semibold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOrderId(pos.id);
                                  setEditSlVal(pos.stopLoss != null ? String(pos.stopLoss) : '');
                                  setEditTpVal(pos.takeProfit != null ? String(pos.takeProfit) : '');
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                              >
                                <Sliders className="w-3 h-3" /> SL/TP
                              </button>
                              <button
                                type="button"
                                onClick={() => handleClosePosition(pos.id)}
                                disabled={busyOrderId === pos.id}
                                className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold disabled:opacity-50"
                              >
                                {busyOrderId === pos.id ? 'Closing...' : 'Close'}
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Order History */}
        {workspaceTab === 'orders' && (
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(['ALL', 'COMPLETED', 'PENDING', 'CANCELLED', 'REJECTED'] as OrderStatusFilter[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                      orderStatusFilter === st
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={loadOrderHistory}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                Refresh Log
              </button>
            </div>

            <div className="overflow-x-auto">
              {loadingOrders ? (
                <div className="p-6 text-center text-xs text-slate-500">Loading order ledger...</div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No orders matching status filter &ldquo;{orderStatusFilter}&rdquo;.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                      <th className="py-2 px-3">Order ID</th>
                      <th className="py-2 px-3">Asset</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Side</th>
                      <th className="py-2 px-3 text-right">Qty</th>
                      <th className="py-2 px-3 text-right">Entry</th>
                      <th className="py-2 px-3 text-right">Execution</th>
                      <th className="py-2 px-3 text-right">Fees</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Date / Time</th>
                      <th className="py-2 px-3 text-right">Notes / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="py-2 px-3 font-mono text-slate-500">#{ord.id}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{ord.displayName}</td>
                        <td className="py-2 px-3 font-mono">{ord.orderType}</td>
                        <td
                          className={`py-2 px-3 font-bold ${
                            ord.side === 'BUY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {ord.side}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">{ord.quantity}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(ord.entryPrice, ord.quoteCurrency)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {ord.executionPrice != null ? fmtPrice(ord.executionPrice, ord.quoteCurrency) : '—'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {fmtMoney(ord.fees ?? 0, sessionCcy)}
                        </td>
                        <td className="py-2 px-3 font-semibold">
                          <span
                            className={
                              ord.status === 'OPEN' || ord.status === 'CLOSED'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : ord.status === 'PENDING'
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : ord.status === 'REJECTED'
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-slate-500'
                            }
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-500 whitespace-nowrap">
                          {new Date(ord.createdAt).toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right">
                          {ord.status === 'PENDING' ? (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(ord.id)}
                              disabled={busyOrderId === ord.id}
                              className="px-2 py-1 rounded border border-red-300 dark:border-red-900/60 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                            >
                              Cancel Order
                            </button>
                          ) : ord.rejectionReason ? (
                            <span className="text-[11px] text-red-600 dark:text-red-400">{ord.rejectionReason}</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: P&L Analytics (10 Graphs) */}
        {workspaceTab === 'analytics' && snapshot && (
          <div className="p-4">
            <PnlAnalyticsPanel
              analytics={snapshot.analytics}
              range={pnlRange}
              customFrom={pnlFrom}
              customTo={pnlTo}
              onRangeChange={setPnlRange}
              onCustomDateChange={(f, t) => {
                setPnlFrom(f);
                setPnlTo(t);
              }}
              title={`Paper Trading P&L Analytics — ${snapshot.session.name}`}
            />
          </div>
        )}

        {/* Tab 4: Simulation Report & PDF Export */}
        {workspaceTab === 'report' && (
          <div className="p-5 space-y-5">
            {loadingReport && !simReport ? (
              <div className="py-10 text-center text-xs text-slate-500">Generating paper trading performance report...</div>
            ) : simReport ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-sky-500" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Simulation Performance Report — {simReport.sessionName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Generated {new Date(simReport.generatedAt).toLocaleString()} · Virtual Capital ({simReport.currency})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadSimReport}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Refresh Report
                    </button>
                    <button
                      type="button"
                      onClick={() => exportSimPerformanceReportPdf(simReport)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF Report
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{simReport.aiSummary}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Initial Balance" value={fmtMoney(simReport.initialBalance, simReport.currency)} />
                  <MetricBox label="Final Equity" value={fmtMoney(simReport.finalEquity, simReport.currency)} />
                  <MetricBox
                    label="Net P&L"
                    value={fmtMoney(simReport.netPnl, simReport.currency, true)}
                    tone={simReport.netPnl >= 0 ? 'pos' : 'neg'}
                  />
                  <MetricBox
                    label="Return %"
                    value={`${simReport.returnPct >= 0 ? '+' : ''}${simReport.returnPct.toFixed(2)}%`}
                    tone={simReport.returnPct >= 0 ? 'pos' : 'neg'}
                  />
                  <MetricBox label="Win Rate" value={`${simReport.winRatePct.toFixed(1)}%`} />
                  <MetricBox
                    label="Profit Factor"
                    value={simReport.profitFactor != null ? simReport.profitFactor.toFixed(2) : '—'}
                  />
                  <MetricBox
                    label="Best Trade"
                    value={simReport.bestTrade ? `${simReport.bestTrade.symbol} (+${simReport.bestTrade.netPnl.toFixed(2)})` : '—'}
                    tone="pos"
                  />
                  <MetricBox
                    label="Worst Trade"
                    value={simReport.worstTrade ? `${simReport.worstTrade.symbol} (${simReport.worstTrade.netPnl.toFixed(2)})` : '—'}
                    tone="neg"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Portfolio Risk Analysis</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {simReport.riskAnalysis.summary}
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-500 block">Exposure</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.currentExposurePct}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">SL Coverage</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.stopLossCoveragePct}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Max Concentration</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.topAssetConcentrationPct}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">AI Recommendations</h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {simReport.aiRecommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">Select a session to generate its simulation report.</div>
            )}
          </div>
        )}
      </div>

      {/* Pre-Order AI Risk Warning Modal */}
      {pendingRiskCheck && pendingClientOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert
                  className={`w-5 h-5 ${
                    pendingRiskCheck.riskCategory === 'CRITICAL RISK'
                      ? 'text-red-500'
                      : pendingRiskCheck.riskCategory === 'HIGH RISK'
                        ? 'text-orange-500'
                        : 'text-amber-500'
                  }`}
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Pre-Order AI Risk Warning — {pendingRiskCheck.riskCategory}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {pendingRiskCheck.displayName} ({pendingRiskCheck.side} {pendingRiskCheck.orderType}) · Risk Score{' '}
                    <span className="font-mono font-bold">{pendingRiskCheck.overallScore}/100</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingRiskCheck(null);
                  setPendingClientOrderId(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] p-3 font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-500 block">Portfolio Exposure</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.exposureAfterPct}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Capital At Risk</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.capitalAtRiskPct != null
                      ? `${pendingRiskCheck.metrics.capitalAtRiskPct}%`
                      : 'Unbounded (No SL)'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Market ATR %</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.marketAtrPct != null ? `${pendingRiskCheck.metrics.marketAtrPct}%` : '—'}
                  </span>
                </div>
              </div>

              {pendingRiskCheck.detectedIssues.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">Detected Risk Flags:</div>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {pendingRiskCheck.detectedIssues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pendingRiskCheck.recommendations.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">Preventive Recommendations:</div>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                    {pendingRiskCheck.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50/70 dark:bg-[#0D1320]">
              <button
                type="button"
                onClick={() => {
                  setPendingRiskCheck(null);
                  setPendingClientOrderId(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel &amp; Adjust Order
              </button>
              <button
                type="button"
                disabled={placingOrder}
                onClick={() => executeVirtualOrder(pendingClientOrderId)}
                className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white disabled:opacity-50"
              >
                {placingOrder ? 'Executing...' : 'Confirm Virtual Order Anyway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricBox: React.FC<{
  label: string;
  value: string;
  tone?: 'pos' | 'neg' | 'flat';
  highlight?: boolean;
}> = ({ label, value, tone = 'flat', highlight = false }) => {
  const color =
    tone === 'pos'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'neg'
        ? 'text-red-600 dark:text-red-400'
        : 'text-slate-900 dark:text-white';
  return (
    <div
      className={`rounded-lg border p-2.5 space-y-0.5 ${
        highlight
          ? 'border-sky-500/40 bg-sky-50/40 dark:bg-sky-950/20'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
      }`}
    >
      <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">{label}</div>
      <div className={`text-xs font-bold font-mono tabular-nums truncate ${color}`}>{value}</div>
    </div>
  );
};
