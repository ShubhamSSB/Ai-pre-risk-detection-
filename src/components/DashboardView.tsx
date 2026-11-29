import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  FileSpreadsheet,
  ArrowRight,
  RefreshCw,
  Clock,
  Activity,
  Sparkles,
  Calendar,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  Info,
  CandlestickChart,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { LiveCandlestickChart } from './LiveCandlestickChart';
import type {
  ActiveTab,
  AssetGroup,
  BenchmarkQuote,
  ChartDataResponse,
  DashboardAiInsight,
  DashboardAnalyticsResponse,
  DashboardOverview,
  InstrumentOption,
  PublicUser,
} from '../types';

interface DashboardViewProps {
  user: PublicUser;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSavedReport: (type: 'market' | 'risk' | 'csv', id: number) => void;
}

type SourceMode = 'paper' | 'csv' | 'combined';
type RangePreset = 'today' | '7d' | '30d' | '3m' | 'all' | 'custom';

const RANGE_OPTIONS: Array<{ id: RangePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7d' },
  { id: '30d', label: 'Last 30d' },
  { id: '3m', label: 'Last 3m' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' },
];

const ASSET_GROUPS: AssetGroup[] = ['Stocks', 'Gold', 'Crypto', 'Forex'];

function currencySymbol(ccy?: string): string {
  if (ccy === 'INR') return '₹';
  if (ccy === 'USD') return '$';
  if (ccy === 'EUR') return '€';
  if (ccy === 'GBP') return '£';
  if (ccy === 'JPY') return '¥';
  return ccy ? `${ccy} ` : '';
}

function fmtPrice(val: number | null | undefined, ccy?: string): string {
  if (val == null || !Number.isFinite(val)) return 'Unavailable';
  const sym = currencySymbol(ccy);
  const abs = Math.abs(val);
  const digits = abs < 10 ? 5 : abs < 200 ? 2 : 2;
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sym}${val.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function fmtMoney(val: number, ccy: string, signed = false): string {
  const sym = currencySymbol(ccy);
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sign}${sym}${Math.abs(val).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const MiniSparkline: React.FC<{ data?: number[]; positive: boolean }> = ({ data, positive }) => {
  if (!data || data.length < 2) {
    return <div className="h-9 w-full flex items-center text-[10px] text-slate-400">No sparkline</div>;
  }
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const w = 120;
  const h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - 3 - ((v - min) / span) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = positive ? '#10B981' : '#EF4444';
  const areaPts = `0,${h} ${pts.join(' ')} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9 overflow-visible" preserveAspectRatio="none">
      <polygon points={areaPts} fill={positive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'} />
      <polyline fill="none" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" points={pts.join(' ')} />
    </svg>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onNavigate, onOpenSavedReport }) => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Main Market Performance Chart State
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [chartCategory, setChartCategory] = useState<AssetGroup>('Stocks');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('^NSEI');
  const [chartTimeframe, setChartTimeframe] = useState<string>('1h');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [autoRefreshChart, setAutoRefreshChart] = useState(false);

  // Trading Performance Analytics State (Strict Data Source Separation)
  const [dataSource, setDataSource] = useState<SourceMode>('paper');
  const [dateRange, setDateRange] = useState<RangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // AI Insights State
  const [insights, setInsights] = useState<DashboardAiInsight[]>([]);
  const [insightsMeta, setInsightsMeta] = useState<{ generatedAt?: string; aiError?: string }>({});
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Live Clock
  const [nowText, setNowText] = useState(() =>
    new Date().toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setNowText(
        new Date().toLocaleString(undefined, {
          weekday: 'short',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    setOverviewError(null);
    try {
      const data = await apiRequest<DashboardOverview>('/api/dashboard/overview');
      setOverview(data);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to fetch market overview.');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments || []))
      .catch(() => {});
  }, [loadOverview]);

  const loadChart = useCallback(async (sym: string, tf: string) => {
    if (!sym) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const res = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(res);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to load interactive market chart.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChart(selectedSymbol, chartTimeframe);
  }, [selectedSymbol, chartTimeframe, loadChart]);

  useEffect(() => {
    if (!autoRefreshChart) return;
    const t = window.setInterval(() => {
      loadChart(selectedSymbol, chartTimeframe);
    }, 20000);
    return () => window.clearInterval(t);
  }, [autoRefreshChart, selectedSymbol, chartTimeframe, loadChart]);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const params = new URLSearchParams();
      params.set('source', dataSource);
      params.set('range', dateRange);
      if (dateRange === 'custom') {
        if (customFrom) params.set('from', customFrom);
        if (customTo) params.set('to', customTo);
      }
      const res = await apiRequest<DashboardAnalyticsResponse>(`/api/dashboard/analytics?${params.toString()}`);
      setAnalytics(res);
    } catch {
      // Keep previous state on transient error
    } finally {
      setLoadingAnalytics(false);
    }
  }, [dataSource, dateRange, customFrom, customTo]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const loadAiInsights = useCallback(async (sourceOverride?: SourceMode) => {
    setLoadingInsights(true);
    try {
      const res = await apiRequest<{
        insights: DashboardAiInsight[];
        generatedAt: string;
        aiError?: string;
      }>('/api/dashboard/insights', {
        method: 'POST',
        body: { source: sourceOverride || dataSource },
      });
      setInsights(res.insights || []);
      setInsightsMeta({ generatedAt: res.generatedAt, aiError: res.aiError });
    } catch {
      setInsights([]);
    } finally {
      setLoadingInsights(false);
    }
  }, [dataSource]);

  useEffect(() => {
    loadAiInsights(dataSource);
  }, [dataSource, loadAiInsights]);

  const categoryInstruments = useMemo(() => {
    const filtered = instruments.filter((i) => i.assetGroup === chartCategory);
    return filtered.length > 0 ? filtered : instruments;
  }, [instruments, chartCategory]);

  const handleSelectCategory = (group: AssetGroup) => {
    setChartCategory(group);
    const first = instruments.find((i) => i.assetGroup === group);
    if (first) {
      setSelectedSymbol(first.symbol);
    }
  };

  const handleClickMarketCard = (card: BenchmarkQuote) => {
    if (card.assetGroup) setChartCategory(card.assetGroup);
    setSelectedSymbol(card.symbol);
  };

  const summary = analytics?.summary;
  const ccy = analytics?.currency || user.baseCurrency || 'INR';
  const hasTrades = (summary?.totalTrades || 0) > 0;
  const winLossDonut = analytics?.charts.winVsLossDonut || [];

  return (
    <div className="space-y-6">
      {/* 1. Dashboard Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                {nowText}
              </span>
              {overview?.marketStatus && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        overview.marketStatus.indianEquities === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    NSE/BSE: {overview.marketStatus.indianEquities}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        overview.marketStatus.globalGoldFx === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    Gold/FX: {overview.marketStatus.globalGoldFx}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Crypto: 24/7
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Real-time market telemetry, separated trading performance analytics, and pre-trade AI risk intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {overview?.marketStatus && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono tabular-nums">
                <Wifi
                  className={`w-3.5 h-3.5 ${
                    overview.marketStatus.connectionStatus === 'CONNECTED'
                      ? 'text-emerald-500'
                      : overview.marketStatus.connectionStatus === 'DEGRADED'
                        ? 'text-amber-500'
                        : 'text-red-500'
                  }`}
                />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">
                  Feeds {overview.marketStatus.connectedFeeds}/{overview.marketStatus.totalFeeds}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                loadOverview();
                loadChart(selectedSymbol, chartTimeframe);
                loadAnalytics();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
              Refresh All
            </button>
            <button
              type="button"
              onClick={() => onNavigate('paper')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <CandlestickChart className="w-3.5 h-3.5" />
              Open Paper Trading
            </button>
          </div>
        </div>
      </div>

      {overviewError && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          {overviewError}
        </div>
      )}

      {/* 2. Six Market Overview Cards (NIFTY 50, BANK NIFTY, SENSEX, Gold, BTC, ETH) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Live Market Overview</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any market card to load its interactive candlestick chart below.
            </p>
          </div>
          {overview?.marketPulse && (
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              Pulse: <span className="font-bold text-slate-900 dark:text-white">{overview.marketPulse.sentiment}</span> · Avg ATR{' '}
              {overview.marketPulse.averageAtrPct != null ? `${overview.marketPulse.averageAtrPct}%` : '—'}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {loadingOverview && !overview
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] animate-pulse"
                />
              ))
            : (overview?.marketCards || []).map((card) => {
                const isUp = (card.changePercent ?? 0) >= 0;
                const isSelected = selectedSymbol === card.symbol;
                return (
                  <button
                    key={card.symbol}
                    type="button"
                    onClick={() => handleClickMarketCard(card)}
                    className={`text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-2 bg-white dark:bg-[#111827] ${
                      isSelected
                        ? 'border-sky-500 ring-1 ring-sky-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {card.shortLabel || card.displayName}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {card.exchange || card.category} · {card.quoteCurrency || 'USD'}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-bold shrink-0 ${
                          card.trend === 'Bullish'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : card.trend === 'Bearish'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {card.trend === 'Bullish' ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : card.trend === 'Bearish' ? (
                          <TrendingDown className="w-3 h-3" />
                        ) : null}
                        {card.trend}
                      </span>
                    </div>

                    <div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {fmtPrice(card.price, card.quoteCurrency)}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums font-semibold ${
                          card.changePercent == null
                            ? 'text-slate-400'
                            : isUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {card.change != null ? `${card.change >= 0 ? '+' : ''}${card.change.toFixed(2)}` : '—'}{' '}
                        ({card.changePercent != null ? `${isUp ? '+' : ''}${card.changePercent.toFixed(2)}%` : '—'})
                      </div>
                    </div>

                    <MiniSparkline data={card.sparkline} positive={isUp} />

                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="truncate">{card.feedType || 'DELAYED'}</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {card.lastUpdated ? new Date(card.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </span>
                    </div>
                  </button>
                );
              })}
        </div>
      </div>

      {/* 3. Main Interactive Market Performance Chart */}
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white mr-1">Market Chart:</span>
            {ASSET_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => handleSelectCategory(grp)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartCategory === grp
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {grp}
              </button>
            ))}

            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="ml-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            >
              {categoryInstruments.map((inst) => (
                <option key={inst.symbol} value={inst.symbol}>
                  {inst.displayName} ({inst.exchange} · {inst.quoteCurrency})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('market')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              Deep AI Market Analysis <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('paper')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Trade in Paper Simulator <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <LiveCandlestickChart
          chartData={chartData}
          loading={chartLoading}
          error={chartError}
          timeframe={chartTimeframe}
          onTimeframeChange={setChartTimeframe}
          onRefresh={() => loadChart(selectedSymbol, chartTimeframe)}
          autoRefresh={autoRefreshChart}
          onToggleAutoRefresh={setAutoRefreshChart}
          height={400}
        />
      </div>

      {/* 4. Trading Performance Summary (11 KPIs + Explicit Source Toggle + Date Filters) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              Active Dataset: {analytics?.sourceLabel || 'Paper Trading Simulator'}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Trading Performance Summary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paper Trading and Uploaded CSV datasets are strictly separated unless Combined View is explicitly chosen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Explicit Source Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-[#0D1320]">
              {(
                [
                  { id: 'paper', label: 'Paper Trading' },
                  { id: 'csv', label: 'Uploaded CSV' },
                  { id: 'combined', label: 'Combined View' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setDataSource(src.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    dataSource === src.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            {/* Date Filter */}
            <div className="flex flex-wrap items-center gap-1">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDateRange(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    dateRange === opt.id
                      ? 'bg-slate-900 dark:bg-slate-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-50 dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Custom Range:</span>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
            />
          </div>
        )}

        {/* 11 Performance KPI Cards */}
        <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 ${loadingAnalytics ? 'opacity-70' : ''}`}>
          <KpiTile label="Total Trades" value={String(summary?.totalTrades ?? 0)} />
          <KpiTile
            label="Winning Trades"
            value={String(summary?.winningTrades ?? 0)}
            tone="positive"
          />
          <KpiTile
            label="Losing Trades"
            value={String(summary?.losingTrades ?? 0)}
            tone="negative"
          />
          <KpiTile
            label="Win Rate"
            value={`${(summary?.winRatePct ?? 0).toFixed(1)}%`}
            tone={(summary?.winRatePct ?? 0) >= 50 ? 'positive' : 'neutral'}
          />
          <KpiTile
            label="Total Profit"
            value={fmtMoney(summary?.totalProfit ?? 0, ccy, true)}
            tone="positive"
          />
          <KpiTile
            label="Total Loss"
            value={fmtMoney(-(summary?.totalLoss ?? 0), ccy, true)}
            tone="negative"
          />
          <KpiTile
            label="Net P&L"
            value={fmtMoney(summary?.netPnl ?? 0, ccy, true)}
            tone={(summary?.netPnl ?? 0) > 0 ? 'positive' : (summary?.netPnl ?? 0) < 0 ? 'negative' : 'neutral'}
          />
          <KpiTile
            label="Avg Profit / Trade"
            value={fmtMoney(summary?.avgProfit ?? 0, ccy, true)}
            tone="positive"
          />
          <KpiTile
            label="Avg Loss / Trade"
            value={fmtMoney(-(summary?.avgLoss ?? 0), ccy, true)}
            tone="negative"
          />
          <KpiTile
            label="Profit Factor"
            value={summary?.profitFactor != null ? summary.profitFactor.toFixed(2) : '—'}
            tone={summary?.profitFactor != null && summary.profitFactor >= 1.2 ? 'positive' : 'neutral'}
          />
          <KpiTile
            label="Max Drawdown"
            value={fmtMoney(-(summary?.maxDrawdown ?? 0), ccy, true)}
            tone={(summary?.maxDrawdown ?? 0) > 0 ? 'negative' : 'neutral'}
          />
          <KpiTile
            label="Current Equity"
            value={fmtMoney(summary?.currentEquity ?? 0, ccy, false)}
            tone="neutral"
          />
        </div>
      </div>

      {/* 5. Ten Interactive Financial Analytics Graphs (A–J) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Interactive Financial Analytics Suite (10 Charts)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All 10 graphs reflect live market feeds, saved risk audits, and your selected trading dataset ({analytics?.sourceLabel || 'Paper Trading'}).
            </p>
          </div>
          {!hasTrades && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('paper')}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
              >
                Place Virtual Trade
              </button>
              <button
                type="button"
                onClick={() => onNavigate('csv')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 whitespace-nowrap"
              >
                Upload CSV History
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Graph A: Cumulative P&L Line Chart */}
          <ChartPanel title="A. Cumulative Profit & Loss" subtitle={`Running realized net P&L (${ccy})`}>
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <LineChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="cumulativePnl" name="Cumulative P&L" stroke="#0EA5E9" strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Complete virtual trades in Paper Trading or upload a CSV log to plot cumulative P&L." />
            )}
          </ChartPanel>

          {/* Graph B: Daily P&L Bar Chart */}
          <ChartPanel title="B. Daily Profit & Loss" subtitle="Green profit days vs red loss days">
            {analytics && analytics.charts.dailyPnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.dailyPnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Daily P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.dailyPnl.map((d, i) => (
                      <Cell key={i} fill={d.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="No daily P&L records in the selected dataset and date window." />
            )}
          </ChartPanel>

          {/* Graph C: Monthly P&L Bar Chart */}
          <ChartPanel title="C. Monthly Profit & Loss" subtitle="Monthly net performance breakdown">
            {analytics && analytics.charts.monthlyPnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.monthlyPnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Monthly P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.monthlyPnl.map((m, i) => (
                      <Cell key={i} fill={m.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Monthly P&L aggregates appear once closed trades exist." />
            )}
          </ChartPanel>

          {/* Graph D: Winning vs Losing Donut Chart */}
          <ChartPanel title="D. Winning vs Losing Trades" subtitle="Trade outcome distribution across closed trades">
            {winLossDonut.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={235}>
                <PieChart>
                  <Pie
                    data={winLossDonut}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {winLossDonut.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.name.toLowerCase().includes('win')
                            ? '#10B981'
                            : entry.name.toLowerCase().includes('los')
                              ? '#EF4444'
                              : '#64748B'
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Win/Loss ratio populates automatically after closing trades." />
            )}
          </ChartPanel>

          {/* Graph E: Asset-Wise Performance */}
          <ChartPanel title="E. Asset-Wise Performance" subtitle="Net P&L contribution per traded instrument">
            {analytics && analytics.charts.assetWisePerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.assetWisePerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Net P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.assetWisePerformance.map((a, i) => (
                      <Cell key={i} fill={a.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Trade across instruments in Paper Trading or CSV upload to compare performance." />
            )}
          </ChartPanel>

          {/* Graph F: Account Equity Curve */}
          <ChartPanel title="F. Account Equity Curve" subtitle={`Capital growth trajectory from starting balance (${ccy})`}>
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <AreaChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={64} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="equity" name="Equity" stroke="#10B981" fill="#10B981" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Equity curve tracks your virtual or uploaded account balance after each trade." />
            )}
          </ChartPanel>

          {/* Graph G: Historical Drawdown Area Chart */}
          <ChartPanel title="G. Historical Drawdown" subtitle="Peak-to-trough capital decline over time">
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <AreaChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Drawdown visualization requires at least one closed trade." />
            )}
          </ChartPanel>

          {/* Graph H: Risk Score History Line Chart */}
          <ChartPanel title="H. Risk Score History (0–100)" subtitle="Historical pre-trade AI risk scores across saved audits">
            {analytics && analytics.charts.riskScoreHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <LineChart data={analytics.charts.riskScoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <ReferenceLine y={60} stroke="#EA580C" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="score" name="Risk Score" stroke="#F59E0B" strokeWidth={2.2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[235px] flex flex-col items-center justify-center text-center px-6 gap-2.5 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Run a pre-trade audit in AI Risk Detection to track your risk score history.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('risk')}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                >
                  Run AI Risk Audit
                </button>
              </div>
            )}
          </ChartPanel>

          {/* Graph I: Market Volatility Comparison (Real ATR %) */}
          <ChartPanel title="I. Live Market Volatility (ATR %)" subtitle="Real 14-period ATR volatility across tracked benchmark markets">
            {analytics && analytics.charts.marketVolatility.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.marketVolatility}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} unit="%" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="volatilityPct" name="ATR Volatility %" radius={[3, 3, 0, 0]}>
                    {analytics.charts.marketVolatility.map((v, i) => (
                      <Cell
                        key={i}
                        fill={v.volatilityPct >= 2.5 ? '#EF4444' : v.volatilityPct >= 1.2 ? '#F59E0B' : '#0EA5E9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[235px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                Live market volatility metrics are loading from market feeds...
              </div>
            )}
          </ChartPanel>

          {/* Graph J: Trading Activity Over Time */}
          <ChartPanel title="J. Trading Activity Over Time" subtitle="Number of trades executed per trading session date">
            {analytics && analytics.charts.tradingActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.tradingActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="trades" name="Trades Executed" fill="#8B5CF6" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Trade frequency bars populate as you log paper or CSV trades." />
            )}
          </ChartPanel>
        </div>
      </div>

      {/* 6. AI Financial Insights Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-500" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Trading &amp; Risk Intelligence Insights
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grounded strictly in your current {analytics?.sourceLabel || 'Paper Trading'} metrics, risk history, and live market volatility.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadAiInsights(dataSource)}
            disabled={loadingInsights}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-60 whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingInsights ? 'animate-spin' : ''}`} />
            Regenerate Insights
          </button>
        </div>

        {insightsMeta.aiError && (
          <div className="text-[11px] text-amber-600 dark:text-amber-400">
            Deterministic quantitative insights displayed ({insightsMeta.aiError}).
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loadingInsights && insights.length === 0
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] animate-pulse"
                />
              ))
            : insights.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1320] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.severity === 'CRITICAL' || item.severity === 'WARNING' ? (
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 ${
                            item.severity === 'CRITICAL' ? 'text-red-500' : 'text-amber-500'
                          }`}
                        />
                      ) : item.severity === 'POSITIVE' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Info className="w-4 h-4 shrink-0 text-sky-500" />
                      )}
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</h3>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.evidence}</p>
                  <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    Action: {item.recommendation}
                  </div>
                </div>
              ))}
        </div>
      </div>

      {/* 7. Quick Access to Core Analytical Modules & Latest Saved Reports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ModuleQuickCard
          icon={<Activity className="w-4 h-4 text-sky-500" />}
          title="AI Market Analysis"
          count={`${overview?.counts.marketCount ?? 0} saved`}
          latestText={
            overview?.latestMarket
              ? `${overview.latestMarket.display_name} (${overview.latestMarket.timeframe}) — ${overview.latestMarket.verdict} (${overview.latestMarket.methodology_score}/100)`
              : 'No market analysis generated yet.'
          }
          primaryLabel="Open Market Analysis"
          onPrimary={() => onNavigate('market')}
          onOpenLatest={
            overview?.latestMarket ? () => onOpenSavedReport('market', overview.latestMarket!.id) : undefined
          }
        />
        <ModuleQuickCard
          icon={<ShieldAlert className="w-4 h-4 text-orange-500" />}
          title="AI Risk Detection"
          count={`${overview?.counts.riskCount ?? 0} saved`}
          latestText={
            overview?.latestRisk
              ? `${overview.latestRisk.symbol} (${overview.latestRisk.direction}) — ${overview.latestRisk.overall_score}/100 (${overview.latestRisk.risk_category})`
              : 'No pre-trade risk audit run yet.'
          }
          primaryLabel="Open Risk Detection"
          onPrimary={() => onNavigate('risk')}
          onOpenLatest={
            overview?.latestRisk ? () => onOpenSavedReport('risk', overview.latestRisk!.id) : undefined
          }
        />
        <ModuleQuickCard
          icon={<FileSpreadsheet className="w-4 h-4 text-emerald-500" />}
          title="CSV Trading Analysis"
          count={`${overview?.counts.csvCount ?? 0} uploads`}
          latestText={
            overview?.latestCsv
              ? `${overview.latestCsv.file_name} — ${overview.latestCsv.total_trades} trades (${overview.latestCsv.win_rate_pct.toFixed(1)}% WR)`
              : 'No trade history CSV uploaded yet.'
          }
          primaryLabel="Upload / Analyze CSV"
          onPrimary={() => onNavigate('csv')}
          onOpenLatest={
            overview?.latestCsv ? () => onOpenSavedReport('csv', overview.latestCsv!.id) : undefined
          }
        />
      </div>
    </div>
  );
};

const KpiTile: React.FC<{ label: string; value: string; tone?: 'positive' | 'negative' | 'neutral' }> = ({
  label,
  value,
  tone = 'neutral',
}) => {
  const toneClass =
    tone === 'positive'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'negative'
        ? 'text-red-600 dark:text-red-400'
        : 'text-slate-900 dark:text-white';
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0D1320] p-3 space-y-1">
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{label}</div>
      <div className={`text-sm font-bold font-mono tabular-nums truncate ${toneClass}`}>{value}</div>
    </div>
  );
};

const ChartPanel: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </div>
);

const EmptyAnalyticsState: React.FC<{ message: string; onNavigate: (tab: ActiveTab) => void }> = ({
  message,
  onNavigate,
}) => (
  <div className="h-[235px] flex flex-col items-center justify-center text-center px-6 gap-2.5 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">{message}</p>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onNavigate('paper')}
        className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-[11px] font-semibold text-white"
      >
        Paper Trading
      </button>
      <button
        type="button"
        onClick={() => onNavigate('csv')}
        className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
      >
        Upload CSV
      </button>
    </div>
  </div>
);

const ModuleQuickCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  count: string;
  latestText: string;
  primaryLabel: string;
  onPrimary: () => void;
  onOpenLatest?: () => void;
}> = ({ icon, title, count, latestText, primaryLabel, onPrimary, onOpenLatest }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col justify-between gap-3">
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{count}</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{latestText}</p>
    </div>
    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
      <button
        type="button"
        onClick={onPrimary}
        className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
      >
        {primaryLabel} <ArrowRight className="w-3.5 h-3.5" />
      </button>
      {onOpenLatest && (
        <button
          type="button"
          onClick={onOpenLatest}
          className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        >
          Open Latest
        </button>
      )}
    </div>
  </div>
);
