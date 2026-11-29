import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  Cell,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from 'recharts';
import {
  ShieldAlert,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportRiskReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart } from './LiveCandlestickChart';
import type {
  ChartDataResponse,
  InstrumentOption,
  PublicUser,
  RiskAnalyticsOverview,
  RiskAssessmentReport,
  RiskFactorDetail,
  RiskInputPayload,
} from '../types';

interface RiskDetectionViewProps {
  user: PublicUser;
  initialReport?: RiskAssessmentReport | null;
  presetTrade?: {
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  } | null;
  onOpenSavedRisk: (id: number) => void;
}

interface RiskHistoryItem {
  id: number;
  symbol: string;
  direction: string;
  overall_score: number;
  risk_category: string;
  created_at: string;
}

function getCategoryPalette(category: string) {
  if (category === 'LOW RISK') {
    return {
      stroke: '#16A34A',
      text: 'text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-500',
      surface: 'border-emerald-300 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/20',
      shortExplanation: 'Disciplined sizing, active stop-loss, and controlled exposure.',
    };
  }
  if (category === 'MEDIUM RISK') {
    return {
      stroke: '#CA8A04',
      text: 'text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-400',
      surface: 'border-amber-300 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/20',
      shortExplanation: 'Moderate exposure — tighten stop-loss or reduce position size before entry.',
    };
  }
  if (category === 'HIGH RISK') {
    return {
      stroke: '#EA580C',
      text: 'text-orange-600 dark:text-orange-400',
      bar: 'bg-orange-500',
      surface: 'border-orange-300 dark:border-orange-900/70 bg-orange-50/70 dark:bg-orange-950/20',
      shortExplanation: 'Elevated drawdown threat — address high-severity alerts before trading.',
    };
  }
  return {
    stroke: '#DC2626',
    text: 'text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
    surface: 'border-red-300 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/20',
    shortExplanation: 'Severe capital destruction risk — do NOT execute trade without restructuring.',
  };
}

function getSeverityColor(sev: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): string {
  if (sev === 'LOW') return '#16A34A';
  if (sev === 'MEDIUM') return '#CA8A04';
  if (sev === 'HIGH') return '#EA580C';
  return '#DC2626';
}

function getSeverityTextClass(sev: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): string {
  if (sev === 'LOW') return 'text-emerald-600 dark:text-emerald-400';
  if (sev === 'MEDIUM') return 'text-amber-600 dark:text-amber-400';
  if (sev === 'HIGH') return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

export const RiskDetectionView: React.FC<RiskDetectionViewProps> = ({
  user,
  initialReport,
  presetTrade,
  onOpenSavedRisk,
}) => {
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [symbol, setSymbol] = useState('EURUSD=X');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [accountBalance, setAccountBalance] = useState('100000');
  const [accountCurrency, setAccountCurrency] = useState(user.baseCurrency || 'INR');
  const [entryPrice, setEntryPrice] = useState('1.0850');
  const [stopLoss, setStopLoss] = useState('1.0815');
  const [takeProfit, setTakeProfit] = useState('1.0920');
  const [lotSize, setLotSize] = useState('0.40');
  const [contractSize, setContractSize] = useState('100000');
  const [leverage, setLeverage] = useState('30');
  const [consecutiveLosses, setConsecutiveLosses] = useState('0');
  const [tradesToday, setTradesToday] = useState('1');
  const [singleAssetExposurePct, setSingleAssetExposurePct] = useState('20');
  const [emotionalState, setEmotionalState] = useState<RiskInputPayload['emotionalState']>('Calm & Disciplined');
  const [tradingSession, setTradingSession] = useState<RiskInputPayload['tradingSession']>(
    'London / NY Overlap (Peak Liquidity)'
  );
  const [highImpactNewsSoon, setHighImpactNewsSoon] = useState(false);

  // Live Risk-Analysis Chart state
  const [chartTimeframe, setChartTimeframe] = useState('1h');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  // Risk Report, Selected Interactive Factor Card & Historical Analytics
  const [report, setReport] = useState<RiskAssessmentReport | null>(initialReport || null);
  const [selectedFactorId, setSelectedFactorId] = useState<string | null>(null);
  const [history, setHistory] = useState<RiskHistoryItem[]>([]);
  const [analyticsRangeDays, setAnalyticsRangeDays] = useState<number>(0);
  const [riskSource, setRiskSource] = useState<'paper' | 'csv' | 'combined'>('paper');
  const [riskAnalytics, setRiskAnalytics] = useState<RiskAnalyticsOverview | null>(null);

  const [loading, setLoading] = useState(false);
  const [fetchingPrice, setFetchingPrice] = useState(false);
  const [priceNote, setPriceNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments))
      .catch(() => {});
  }, []);

  const loadRiskHistoryAndAnalytics = useCallback(async (days: number, source: 'paper' | 'csv' | 'combined') => {
    try {
      const qs = new URLSearchParams();
      if (days > 0) qs.set('rangeDays', String(days));
      qs.set('source', source);
      const [histRes, analyticsRes] = await Promise.all([
        apiRequest<{ items: RiskHistoryItem[] }>('/api/risk/history'),
        apiRequest<RiskAnalyticsOverview>(`/api/risk/analytics?${qs.toString()}`),
      ]);
      setHistory(histRes.items);
      setRiskAnalytics(analyticsRes);
    } catch {
      // Ignore silent fetch errors
    }
  }, []);

  useEffect(() => {
    loadRiskHistoryAndAnalytics(analyticsRangeDays, riskSource);
  }, [analyticsRangeDays, riskSource, loadRiskHistoryAndAnalytics]);

  const fetchRiskChart = useCallback(async (sym: string, tf: string) => {
    if (!sym.trim()) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const data = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(data);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to fetch market chart for risk analysis.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRiskChart(symbol, chartTimeframe);
  }, [symbol, chartTimeframe, fetchRiskChart]);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      const topRisk = [...initialReport.factors].sort((a, b) => b.score - a.score)[0];
      setSelectedFactorId(topRisk?.id || null);
      const inp = initialReport.inputs;
      if (inp) {
        setSymbol(initialReport.rawSymbol || inp.symbol);
        setDirection(inp.direction);
        setAccountBalance(String(inp.accountBalance));
        setAccountCurrency(inp.accountCurrency);
        setEntryPrice(String(inp.entryPrice));
        setStopLoss(inp.stopLoss != null ? String(inp.stopLoss) : '');
        setTakeProfit(inp.takeProfit != null ? String(inp.takeProfit) : '');
        setLotSize(String(inp.lotSize));
        setContractSize(String(inp.contractSize));
        setLeverage(String(inp.leverage));
        setConsecutiveLosses(String(inp.consecutiveLosses));
        setTradesToday(String(inp.tradesToday));
        setSingleAssetExposurePct(String(inp.singleAssetExposurePct));
        setEmotionalState(inp.emotionalState);
        setTradingSession(inp.tradingSession);
        setHighImpactNewsSoon(inp.highImpactNewsSoon);
      }
    }
  }, [initialReport]);

  useEffect(() => {
    if (presetTrade) {
      setSymbol(presetTrade.symbol);
      setDirection(presetTrade.direction);
      setEntryPrice(String(presetTrade.entryPrice));
      setStopLoss(String(presetTrade.stopLoss));
      setTakeProfit(String(presetTrade.takeProfit));
      setPriceNote('Loaded setup levels directly from AI Market Analysis.');
    }
  }, [presetTrade]);

  const fetchLatestMarketPrice = async (symOverride?: string) => {
    const targetSym = symOverride || symbol;
    setFetchingPrice(true);
    setPriceNote(null);
    try {
      const q = await apiRequest<{
        displayName: string;
        price: number;
        atr14: number | null;
        dataSource: string;
        dataStatus: string;
      }>(`/api/market/quote?symbol=${encodeURIComponent(targetSym)}&timeframe=1d`);
      const decimals = q.price < 10 ? 5 : q.price < 200 ? 3 : 2;
      const atr = q.atr14 || q.price * 0.005;
      setEntryPrice(q.price.toFixed(decimals));
      if (direction === 'BUY') {
        setStopLoss((q.price - atr * 1.2).toFixed(decimals));
        setTakeProfit((q.price + atr * 2.2).toFixed(decimals));
      } else {
        setStopLoss((q.price + atr * 1.2).toFixed(decimals));
        setTakeProfit((q.price - atr * 2.2).toFixed(decimals));
      }
      setPriceNote(`Loaded ${q.displayName} @ ${q.price} (${q.dataSource} · ${q.dataStatus})`);
    } catch (err) {
      setPriceNote(err instanceof Error ? err.message : 'Unable to fetch market quote.');
    } finally {
      setFetchingPrice(false);
    }
  };

  const applyDisciplinedPreset = () => {
    setSymbol('EURUSD=X');
    setDirection('BUY');
    setAccountBalance('100000');
    setAccountCurrency('INR');
    setEntryPrice('1.0850');
    setStopLoss('1.0820');
    setTakeProfit('1.0920');
    setLotSize('0.40');
    setContractSize('100000');
    setLeverage('20');
    setConsecutiveLosses('0');
    setTradesToday('1');
    setSingleAssetExposurePct('15');
    setEmotionalState('Calm & Disciplined');
    setTradingSession('London / NY Overlap (Peak Liquidity)');
    setHighImpactNewsSoon(false);
    setPriceNote('Preset applied: Disciplined 1.2% risk setup.');
  };

  const applyHighRiskPreset = () => {
    setSymbol('BTC-USD');
    setDirection('BUY');
    setAccountBalance('100000');
    setAccountCurrency('INR');
    setEntryPrice(chartData?.symbol === 'BTC-USD' ? String(chartData.technical.currentPrice) : '90000');
    setStopLoss('');
    setTakeProfit('');
    setLotSize('2.50');
    setContractSize('100');
    setLeverage('200');
    setConsecutiveLosses('4');
    setTradesToday('8');
    setSingleAssetExposurePct('80');
    setEmotionalState('Revenge Trading');
    setTradingSession('Off-Hours / Rollover (Low Liquidity)');
    setHighImpactNewsSoon(true);
    setPriceNote('Preset applied: High-risk overleveraged revenge trade without Stop-Loss.');
  };

  const handleAnalyzeRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload: RiskInputPayload = {
        symbol: symbol.trim(),
        direction,
        accountBalance: Number(accountBalance),
        accountCurrency: accountCurrency.trim() || 'INR',
        entryPrice: Number(entryPrice),
        stopLoss: stopLoss.trim() === '' ? null : Number(stopLoss),
        takeProfit: takeProfit.trim() === '' ? null : Number(takeProfit),
        lotSize: Number(lotSize),
        contractSize: Number(contractSize) || 100000,
        leverage: Number(leverage),
        consecutiveLosses: Number(consecutiveLosses) || 0,
        tradesToday: Number(tradesToday) || 0,
        singleAssetExposurePct: Number(singleAssetExposurePct) || 0,
        emotionalState,
        tradingSession,
        highImpactNewsSoon,
      };
      const data = await apiRequest<{ report: RiskAssessmentReport }>('/api/risk/analyze', {
        method: 'POST',
        body: payload,
      });
      setReport(data.report);
      const topRisk = [...data.report.factors].sort((a, b) => b.score - a.score)[0];
      setSelectedFactorId(topRisk?.id || null);
      loadRiskHistoryAndAnalytics(analyticsRangeDays, riskSource);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate trade risk.');
    } finally {
      setLoading(false);
    }
  };

  const palette = report ? getCategoryPalette(report.riskCategory) : null;
  const activeFactor: RiskFactorDetail | null = useMemo(() => {
    if (!report) return null;
    return report.factors.find((f) => f.id === selectedFactorId) || report.factors[0] || null;
  }, [report, selectedFactorId]);

  // Derived visualization datasets for the 10 Risk Graphs
  const factorBarData = useMemo(() => {
    if (!report) return [];
    return report.factors.map((f) => ({
      name: f.name.length > 16 ? `${f.name.slice(0, 15)}…` : f.name,
      fullName: f.name,
      score: f.score,
      maxScore: f.maxScore,
      pctOfMax: Math.round((f.score / f.maxScore) * 100),
      severity: f.severity,
    }));
  }, [report]);

  const severityDistributionData = useMemo(() => {
    if (!report) return [];
    const counts = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    for (const f of report.factors) counts[f.severity]++;
    return [
      { name: 'LOW', value: counts.LOW, color: '#16A34A' },
      { name: 'MEDIUM', value: counts.MEDIUM, color: '#CA8A04' },
      { name: 'HIGH', value: counts.HIGH, color: '#EA580C' },
      { name: 'CRITICAL', value: counts.CRITICAL, color: '#DC2626' },
    ].filter((d) => d.value > 0);
  }, [report]);

  const exposurePieData = useMemo(() => {
    if (!report) return [];
    const bal = Math.max(1, report.inputs.accountBalance);
    const riskAmt = report.tradeSummary.capitalAtRiskAmount ?? bal * 0.25;
    const margin = Math.min(bal, report.tradeSummary.marginRequired);
    const freeCapital = Math.max(0, bal - Math.max(margin, riskAmt));
    return [
      { name: 'Capital at Risk', value: Number(riskAmt.toFixed(2)), color: '#DC2626' },
      { name: 'Margin Committed', value: Number(margin.toFixed(2)), color: '#F59E0B' },
      { name: 'Protected / Free Equity', value: Number(freeCapital.toFixed(2)), color: '#10B981' },
    ];
  }, [report]);

  const volatilitySeries = useMemo(() => {
    if (!chartData?.candles) return [];
    return chartData.candles
      .filter((c) => c.atrPctBar != null)
      .slice(-60)
      .map((c) => ({ label: c.label, rangePct: c.atrPctBar! }));
  }, [chartData]);

  const contributionData = useMemo(() => {
    if (!report || report.overallScore === 0) return [];
    return report.factors
      .filter((f) => f.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((f) => ({
        name: f.name.length > 18 ? `${f.name.slice(0, 17)}…` : f.name,
        sharePct: Number(((f.score / report.overallScore) * 100).toFixed(1)),
        score: f.score,
        severity: f.severity,
      }));
  }, [report]);

  const quickMultiAssets = [
    { symbol: 'EURUSD=X', label: 'EUR/USD' },
    { symbol: 'USDINR=X', label: 'USD/INR' },
    { symbol: '^NSEI', label: 'NIFTY 50' },
    { symbol: 'RELIANCE.NS', label: 'RELIANCE' },
    { symbol: 'GC=F', label: 'Gold (GC=F)' },
    { symbol: 'BTC-USD', label: 'BTC/USD' },
    { symbol: 'ETH-USD', label: 'ETH/USD' },
  ];

  const parsedEntry = Number(entryPrice);
  const parsedSl = stopLoss.trim() ? Number(stopLoss) : null;
  const parsedTp = takeProfit.trim() ? Number(takeProfit) : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Risk Detection &amp; Prevention System
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live Risk-Analysis candlestick chart, animated 0–100 risk speedometer, interactive 5-question risk cards, 10 analytical charts, and downloadable PDF risk reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={applyDisciplinedPreset}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Disciplined Example
          </button>
          <button
            type="button"
            onClick={applyHighRiskPreset}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Critical-Risk Example
          </button>
          {report && (
            <button
              type="button"
              onClick={() => exportRiskReportPdf(report)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Generate Risk Report (PDF)
            </button>
          )}
        </div>
      </div>

      {/* Quick Multi-Asset Selector for Risk-Analysis Live Chart */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">Audit Asset:</span>
        {quickMultiAssets.map((a) => (
          <button
            key={a.symbol}
            type="button"
            onClick={() => {
              setSymbol(a.symbol);
              fetchLatestMarketPrice(a.symbol);
            }}
            className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
              symbol.toUpperCase() === a.symbol.toUpperCase()
                ? 'border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-300 font-semibold'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Feature 1C: Live Risk-Analysis Candlestick Chart */}
      <LiveCandlestickChart
        chartData={chartData}
        loading={chartLoading}
        error={chartError}
        timeframe={chartTimeframe}
        onTimeframeChange={setChartTimeframe}
        onRefresh={() => fetchRiskChart(symbol, chartTimeframe)}
        defaultViewMode="risk"
        tradeOverlay={
          Number.isFinite(parsedEntry) && parsedEntry > 0
            ? {
                entryPrice: parsedEntry,
                stopLoss: parsedSl && Number.isFinite(parsedSl) ? parsedSl : null,
                takeProfit: parsedTp && Number.isFinite(parsedTp) ? parsedTp : null,
                direction,
                labelPrefix: 'PLANNED ',
              }
            : null
        }
        height={390}
      />

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Split: Left Pre-Trade Risk Form | Right Speedometer Gauge & Visual Risk Prevention Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAnalyzeRisk}
          className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sky-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Pre-Trade Risk Parameters</h2>
            </div>
            <button
              type="button"
              onClick={() => fetchLatestMarketPrice()}
              disabled={fetchingPrice}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetchingPrice ? 'animate-spin' : ''}`} />
              Sync Live Price
            </button>
          </div>

          {priceNote && (
            <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
              {priceNote}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Asset (Forex, Stock, Gold, Crypto)
              </label>
              <input
                list="risk-assets-list"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
              <datalist id="risk-assets-list">
                {instruments.map((inst) => (
                  <option key={inst.symbol} value={inst.symbol}>
                    {inst.displayName} ({inst.assetGroup})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Direction</label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDirection('BUY')}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    direction === 'BUY' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('SELL')}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    direction === 'SELL' ? 'bg-red-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Account Balance</label>
              <input
                type="number"
                step="any"
                min="1"
                required
                value={accountBalance}
                onChange={(e) => setAccountBalance(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Currency</label>
              <select
                value={accountCurrency}
                onChange={(e) => setAccountCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Entry Price</label>
              <input
                type="number"
                step="any"
                required
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Stop-Loss</label>
              <input
                type="number"
                step="any"
                placeholder="None"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Take-Profit</label>
              <input
                type="number"
                step="any"
                placeholder="None"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Lots / Qty</label>
              <input
                type="number"
                step="any"
                min="0.001"
                required
                value={lotSize}
                onChange={(e) => setLotSize(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Units / Lot</label>
              <input
                type="number"
                step="1"
                min="1"
                required
                value={contractSize}
                onChange={(e) => setContractSize(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Leverage (1:X)</label>
              <input
                type="number"
                min="1"
                max="2000"
                required
                value={leverage}
                onChange={(e) => setLeverage(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Loss Streak</label>
              <input
                type="number"
                min="0"
                max="50"
                value={consecutiveLosses}
                onChange={(e) => setConsecutiveLosses(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Trades Today</label>
              <input
                type="number"
                min="0"
                max="100"
                value={tradesToday}
                onChange={(e) => setTradesToday(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Asset Focus %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={singleAssetExposurePct}
                onChange={(e) => setSingleAssetExposurePct(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Execution Mindset</label>
              <select
                value={emotionalState}
                onChange={(e) => setEmotionalState(e.target.value as RiskInputPayload['emotionalState'])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="Calm & Disciplined">Calm &amp; Disciplined</option>
                <option value="Anxious / Hesitant">Anxious / Hesitant</option>
                <option value="FOMO / Chasing">FOMO / Chasing</option>
                <option value="Revenge Trading">Revenge Trading</option>
                <option value="Overconfident">Overconfident</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Liquidity Session</label>
              <select
                value={tradingSession}
                onChange={(e) => setTradingSession(e.target.value as RiskInputPayload['tradingSession'])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="London / NY Overlap (Peak Liquidity)">London / NY Overlap</option>
                <option value="London Session">London Session</option>
                <option value="New York Session">New York Session</option>
                <option value="Tokyo / Asian Session">Tokyo / Asian Session</option>
                <option value="Off-Hours / Rollover (Low Liquidity)">Off-Hours / Rollover</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highImpactNewsSoon}
              onChange={(e) => setHighImpactNewsSoon(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600"
            />
            <span>High-impact macro event within 60 minutes (CPI, NFP, FOMC, RBI, ECB, BoJ)</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <ShieldAlert className="w-4 h-4" />
            {loading ? 'Running Deep AI Risk Audit...' : 'Run AI Risk Detection & Report'}
          </button>
        </form>

        {/* Right: Speedometer Risk Gauge + Visual Risk Prevention Panel */}
        <div className="xl:col-span-7 space-y-6">
          {!report && !loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center space-y-4">
              <AnimatedRiskSpeedometer score={0} category="AWAITING AUDIT" />
              <div className="max-w-md mx-auto space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Pre-Trade Risk Audit &amp; Prevention Panel Ready
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Submit your planned trade on the left (or click Disciplined / Critical-Risk Example above) to generate the live 0–100 risk speedometer, interactive 5-question risk cards, 10 visualization charts, and full downloadable PDF Risk Report.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-xs font-mono">
                <span className="text-emerald-600 dark:text-emerald-400">0–30 LOW</span>
                <span className="text-amber-600 dark:text-amber-400">31–60 MEDIUM</span>
                <span className="text-orange-600 dark:text-orange-400">61–80 HIGH</span>
                <span className="text-red-600 dark:text-red-400">81–100 CRITICAL</span>
              </div>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-10 text-center space-y-3">
              <div className="inline-block w-7 h-7 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Scoring 13 Risk Factors, Live Volatility &amp; Generating Detailed AI Risk Report...
              </div>
            </div>
          )}

          {report && palette && !loading && (
            <>
              {/* Visual Risk Prevention Prototype Panel */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/40">
                  <div className="font-mono text-xs font-bold tracking-wide text-slate-900 dark:text-white">
                    OVERALL RISK: <span className={palette.text}>{report.overallScore}/100</span> · STATUS:{' '}
                    <span className={palette.text}>{report.riskCategory}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportRiskReportPdf(report)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Generate PDF Report
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 flex flex-col items-center text-center">
                      <AnimatedRiskSpeedometer score={report.overallScore} category={report.riskCategory} />
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 max-w-[230px]">
                        {palette.shortExplanation}
                      </p>
                    </div>

                    <div className="md:col-span-7 grid grid-cols-2 gap-4">
                      <SummaryMetric
                        label="Capital at Risk"
                        value={
                          report.tradeSummary.capitalAtRiskAmount != null
                            ? `${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount.toLocaleString()}`
                            : 'Unbounded'
                        }
                        sub={
                          report.tradeSummary.capitalAtRiskPct != null
                            ? `${report.tradeSummary.capitalAtRiskPct}% of equity`
                            : 'Missing Stop-Loss'
                        }
                      />
                      <SummaryMetric
                        label="Risk-Reward Ratio"
                        value={
                          report.tradeSummary.riskRewardRatio != null
                            ? `1 : ${report.tradeSummary.riskRewardRatio}`
                            : 'Unavailable'
                        }
                        sub={
                          report.tradeSummary.potentialRewardAmount != null
                            ? `Reward: ${report.inputs.accountCurrency} ${report.tradeSummary.potentialRewardAmount.toLocaleString()}`
                            : 'Set SL & TP'
                        }
                      />
                      <SummaryMetric
                        label="Position Notional"
                        value={`${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional.toLocaleString()}`}
                        sub={`Margin: ${report.inputs.accountCurrency} ${report.tradeSummary.marginRequired.toLocaleString()}`}
                      />
                      <SummaryMetric
                        label="Live Market Volatility"
                        value={
                          report.marketVolatilityContext.atrPct != null
                            ? `ATR ${report.marketVolatilityContext.atrPct}%`
                            : 'Unavailable'
                        }
                        sub={report.marketVolatilityContext.dataStatus}
                      />
                    </div>
                  </div>

                  {/* Interactive Clickable Risk Factor Cards + 5-Question Clarity Inspector */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Interactive Risk Prevention Cards (Click Any Risk Factor to Inspect)
                      </h3>
                      <span className="text-[11px] text-slate-500">13 Transparent Factors</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                      {[...report.factors]
                        .sort((a, b) => b.score - a.score)
                        .map((f) => {
                          const selected = activeFactor?.id === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setSelectedFactorId(f.id)}
                              className={`text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                                selected
                                  ? 'border-sky-500 bg-sky-500/10'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {f.name}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                                  {f.metricValue} ·{' '}
                                  <span className={`font-bold ${getSeverityTextClass(f.severity)}`}>{f.severity}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0 font-mono text-xs font-bold text-slate-900 dark:text-white">
                                <span>{f.score}/{f.maxScore}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    {/* 5-Question Crystal-Clear Explanation Card */}
                    {activeFactor && (
                      <div className={`rounded-lg border p-4 space-y-2.5 text-xs ${palette.surface}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {activeFactor.name} ({activeFactor.score}/{activeFactor.maxScore} pts · {activeFactor.severity})
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                          <div>
                            <strong className="text-slate-900 dark:text-white block">1. What happened</strong>
                            <span>{activeFactor.whatHappened || `${activeFactor.name}: ${activeFactor.metricValue}`}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">2. Why it is risky</strong>
                            <span>{activeFactor.whyRisky || activeFactor.explanation}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">3. Supporting data</strong>
                            <span className="font-mono text-[11px]">{activeFactor.supportingData || activeFactor.metricValue}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">4. Potential financial impact</strong>
                            <span>{activeFactor.financialImpact}</span>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-300/60 dark:border-slate-700/60">
                          <strong className="text-sky-700 dark:text-sky-400 block">5. How to prevent it</strong>
                          <span className="text-slate-900 dark:text-slate-100 font-medium">{activeFactor.preventiveAction}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Feature 5C: 10 Risk Visualization Graphs (Strictly Authentic Data) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Risk Analytics Visualization Suite (10 Graphs)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All visualizations use authentic current audit metrics, live market OHLCV volatility, and saved historical data (Source:{' '}
              <strong>{riskAnalytics?.tradeMetricsSource || 'Current Audit & Live Market'}</strong>).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-[#0D1320]">
              {(
                [
                  { id: 'paper', label: 'Paper Trading Risk' },
                  { id: 'csv', label: 'CSV Trading Risk' },
                  { id: 'combined', label: 'Combined Risk' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setRiskSource(src.id)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                    riskSource === src.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[
                { days: 7, label: '7d' },
                { days: 30, label: '30d' },
                { days: 90, label: '90d' },
                { days: 0, label: 'All History' },
              ].map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setAnalyticsRangeDays(opt.days)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    analyticsRangeDays === opt.days
                      ? 'bg-slate-900 dark:bg-slate-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Paper Trading Portfolio Risk Monitor */}
        {riskAnalytics?.paperPortfolioRisk && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                  LIVE PAPER TRADING PORTFOLIO RISK MONITOR
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Session: {riskAnalytics.paperPortfolioRisk.sessionName} ({riskAnalytics.paperPortfolioRisk.currency})
                </h3>
              </div>
              <span
                className={`text-xs font-extrabold tracking-wide ${
                  getCategoryPalette(riskAnalytics.paperPortfolioRisk.riskStatus).text
                }`}
              >
                {riskAnalytics.paperPortfolioRisk.riskStatus}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
              <SummaryMetric
                label="Portfolio Exposure"
                value={`${riskAnalytics.paperPortfolioRisk.currentExposurePct}%`}
                sub={`Invested ${riskAnalytics.paperPortfolioRisk.currency} ${riskAnalytics.paperPortfolioRisk.totalInvestedCapital.toLocaleString()}`}
              />
              <SummaryMetric
                label="Top Concentration"
                value={`${riskAnalytics.paperPortfolioRisk.topAssetConcentrationPct}%`}
                sub={riskAnalytics.paperPortfolioRisk.topAssetSymbol || 'No open asset'}
              />
              <SummaryMetric
                label="Stop-Loss Coverage"
                value={`${riskAnalytics.paperPortfolioRisk.stopLossCoveragePct}%`}
                sub={`${riskAnalytics.paperPortfolioRisk.unprotectedPositionsCount} unprotected`}
              />
              <SummaryMetric
                label="Open Positions"
                value={String(riskAnalytics.paperPortfolioRisk.openPositionsCount)}
                sub="Active virtual trades"
              />
              <SummaryMetric
                label="Unrealized P&L"
                value={`${riskAnalytics.paperPortfolioRisk.unrealizedPnl >= 0 ? '+' : ''}${riskAnalytics.paperPortfolioRisk.unrealizedPnl.toFixed(2)}`}
                sub={riskAnalytics.paperPortfolioRisk.currency}
              />
              <SummaryMetric
                label="Avg Risk : Reward"
                value={
                  riskAnalytics.paperPortfolioRisk.avgRiskReward != null
                    ? `1 : ${riskAnalytics.paperPortfolioRisk.avgRiskReward}`
                    : '—'
                }
                sub="Realized trade ratio"
              />
              <SummaryMetric
                label="Max Drawdown"
                value={`${riskAnalytics.paperPortfolioRisk.currency} ${riskAnalytics.paperPortfolioRisk.maxDrawdown.toFixed(2)}`}
                sub="Historical peak-to-trough"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Risk Factor Comparison Bar Chart */}
          <RiskChartCard title="1. Risk Factor Comparison (13 Factors)" subtitle="Deterministic risk score per factor">
            {factorBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={factorBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} interval={0} angle={-25} textAnchor="end" height={58} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={32} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="score" name="Risk Points" radius={[3, 3, 0, 0]}>
                    {factorBarData.map((entry, idx) => (
                      <Cell key={idx} fill={getSeverityColor(entry.severity)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to populate all 13 risk factor scores." />
            )}
          </RiskChartCard>

          {/* 2. Risk Distribution Donut Chart */}
          <RiskChartCard title="2. Risk Severity Distribution" subtitle="Count of factors across LOW, MEDIUM, HIGH, CRITICAL">
            {severityDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={severityDistributionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3}>
                    {severityDistributionData.map((d, idx) => (
                      <Cell key={idx} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to inspect severity distribution." />
            )}
          </RiskChartCard>

          {/* 3. Capital Exposure Pie Chart */}
          <RiskChartCard title="3. Capital & Margin Exposure Allocation" subtitle="Capital at risk vs margin committed vs protected equity">
            {exposurePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={exposurePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={82} paddingAngle={2}>
                    {exposurePieData.map((d, idx) => (
                      <Cell key={idx} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to visualize capital and margin allocation." />
            )}
          </RiskChartCard>

          {/* 4. Historical Risk Score Trend Line Chart */}
          <RiskChartCard title="4. Historical Risk Score Trend" subtitle="Saved pre-trade risk scores across your account history">
            {riskAnalytics && riskAnalytics.historicalRiskTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={riskAnalytics.historicalRiskTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={18} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <ReferenceLine y={60} stroke="#EA580C" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="score" name="Risk Score" stroke="#0EA5E9" strokeWidth={2.2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No saved historical risk assessments yet. Each audit you run is automatically logged here." />
            )}
          </RiskChartCard>

          {/* 5. Drawdown Analysis Area Chart */}
          <RiskChartCard
            title="5. Drawdown Analysis Chart"
            subtitle={`Source: ${riskAnalytics?.tradeMetricsSource || 'No Trade History Yet'}`}
          >
            {riskAnalytics && riskAnalytics.drawdownSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={riskAnalytics.drawdownSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={20} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={54} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" fill="rgba(239,68,68,0.22)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No completed paper trades or uploaded CSV trade logs found yet. Drawdown is never fabricated." />
            )}
          </RiskChartCard>

          {/* 6. Live Asset Volatility Trend Chart */}
          <RiskChartCard
            title={`6. Live Market Volatility Trend (${chartData?.displayName || symbol})`}
            subtitle="Per-candle high-low range % from authentic market candles"
          >
            {volatilitySeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={volatilitySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={22} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={42} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="rangePct" name="Bar Volatility %" stroke="#F97316" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Live market candles unavailable for selected asset." />
            )}
          </RiskChartCard>

          {/* 7. Risk vs Return Scatter Plot */}
          <RiskChartCard title="7. Risk vs Expected Return (R:R) Scatter" subtitle="Risk Score (X) vs Planned Reward-to-Risk Ratio (Y)">
            {riskAnalytics && riskAnalytics.riskVsReturnScatter.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis type="number" dataKey="riskScore" name="Risk Score" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis type="number" dataKey="expectedRR" name="Expected R:R" tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} />
                  <ZAxis type="number" dataKey="capitalRiskPct" range={[50, 220]} name="Risk %" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Scatter name="Audited Trades" data={riskAnalytics.riskVsReturnScatter} fill="#0EA5E9" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Requires at least one saved risk assessment with both Stop-Loss and Take-Profit specified." />
            )}
          </RiskChartCard>

          {/* 8. Daily Profit/Loss Bar Chart */}
          <RiskChartCard
            title="8. Daily Profit / Loss Impact"
            subtitle={`Source: ${riskAnalytics?.tradeMetricsSource || 'No Trade History Yet'}`}
          >
            {riskAnalytics && riskAnalytics.dailyPnlSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={riskAnalytics.dailyPnlSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={18} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={54} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Daily P&L" radius={[3, 3, 0, 0]}>
                    {riskAnalytics.dailyPnlSeries.map((d, idx) => (
                      <Cell key={idx} fill={d.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No completed paper trades or uploaded CSV logs available for daily P&L impact yet." />
            )}
          </RiskChartCard>

          {/* 9. Asset-Wise Risk Comparison */}
          <RiskChartCard title="9. Asset-Wise Risk Comparison" subtitle="Average vs Peak historical risk score per instrument">
            {riskAnalytics && riskAnalytics.assetWiseRisk.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={riskAnalytics.assetWiseRisk}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="avgScore" name="Avg Risk Score" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="maxScore" name="Peak Risk Score" fill="#EA580C" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Audit two or more assets to compare risk concentration across instruments." />
            )}
          </RiskChartCard>

          {/* 10. Risk Contribution Breakdown */}
          <RiskChartCard title="10. Risk Score Contribution Share (%)" subtitle="Which active risk factors contribute the largest share of your total score">
            {contributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={contributionData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} width={115} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="sharePct" name="Share of Total Risk %" radius={[0, 3, 3, 0]}>
                    {contributionData.map((c, idx) => (
                      <Cell key={idx} fill={getSeverityColor(c.severity)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to inspect percentage risk contribution by factor." />
            )}
          </RiskChartCard>
        </div>
      </div>

      {/* Feature 5D: Detailed 12-Section AI Risk Report */}
      {report && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-sky-500" />
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Detailed AI Risk Report — {report.symbol} ({report.direction})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Generated {new Date(report.createdAt || Date.now()).toLocaleString()} · Score {report.overallScore}/100 ({report.riskCategory})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => exportRiskReportPdf(report)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              Download Full PDF Risk Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
            <ReportBlock
              title="1. Executive Summary"
              body={report.detailedReport?.executiveSummary || report.aiExplanation}
            />
            <ReportBlock
              title="2. Potential Financial Exposure"
              body={
                report.detailedReport?.potentialFinancialExposure ||
                `Position notional is ${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional.toLocaleString()} with ${report.tradeSummary.capitalAtRiskPct != null ? `${report.tradeSummary.capitalAtRiskPct}% equity at risk` : 'unbounded downside due to missing Stop-Loss'}.`
              }
            />
            <ReportBlock
              title="3. Maximum Drawdown Analysis"
              body={
                report.detailedReport?.maxDrawdownAnalysis ||
                `With ${report.inputs.consecutiveLosses} consecutive prior losses and leverage 1:${report.inputs.leverage}, compounding additional risk can rapidly accelerate account drawdown.`
              }
            />
            <ReportBlock
              title="4. Market Volatility Analysis"
              body={
                report.detailedReport?.volatilityAnalysis ||
                `Live ATR volatility is ${report.marketVolatilityContext.atrPct ?? 'N/A'}% (${report.marketVolatilityContext.dataStatus}). Sudden move flag: ${report.marketVolatilityContext.suddenMoveDetected ? 'Detected' : 'Normal'}.`
              }
            />
            <ReportBlock
              title="5. Trading Behaviour Analysis"
              body={
                report.detailedReport?.tradingBehaviourAnalysis ||
                `Declared emotional state: ${report.inputs.emotionalState} · Trades today: ${report.inputs.tradesToday} · Session: ${report.inputs.tradingSession}.`
              }
            />
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">6. Detected Risk Patterns</h3>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                {(report.detailedReport?.detectedRiskPatterns?.length
                  ? report.detailedReport.detectedRiskPatterns
                  : report.factors.filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH').map((f) => `${f.name}: ${f.metricValue}`)
                ).map((pat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span>{pat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">7. Preventive Recommendations</h3>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {report.preventiveRecommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">8. Suggested Improvements &amp; Rules</h3>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {(report.detailedReport?.suggestedImprovements?.length
                  ? report.detailedReport.suggestedImprovements
                  : [
                      'Cap per-trade risk strictly at 1.0%–2.0% of total account equity.',
                      'Attach hard Stop-Loss and Take-Profit orders on every entry.',
                      'Pause trading after 2 consecutive losses to prevent tilt.',
                    ]
                ).map((imp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Saved Recent Risk History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Saved Risk Assessment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                  <th className="py-2.5 px-6">Instrument</th>
                  <th className="py-2.5 px-4">Side</th>
                  <th className="py-2.5 px-4 text-right">Score</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {history.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-6 font-semibold text-slate-900 dark:text-white">{item.symbol}</td>
                    <td className="py-2.5 px-4 font-mono">{item.direction}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {item.overall_score}/100
                    </td>
                    <td className={`py-2.5 px-4 font-semibold ${getCategoryPalette(item.risk_category).text}`}>
                      {item.risk_category}
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenSavedRisk(item.id)}
                        className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                      >
                        Open Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Animated Semi-Circular Speedometer Risk Meter (0–100)
 * Segments: Green (0–30 LOW), Yellow (31–60 MEDIUM), Orange (61–80 HIGH), Red (81–100 CRITICAL)
 */
const AnimatedRiskSpeedometer: React.FC<{ score: number; category: string }> = ({ score, category }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const needleAngle = -90 + (clamped / 100) * 180;
  const scoreColor =
    clamped <= 30
      ? 'text-emerald-600 dark:text-emerald-400'
      : clamped <= 60
        ? 'text-amber-600 dark:text-amber-400'
        : clamped <= 80
          ? 'text-orange-600 dark:text-orange-400'
          : 'text-red-600 dark:text-red-400';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-56 h-32 flex items-end justify-center">
        <svg viewBox="0 0 220 120" className="w-full h-full overflow-visible" role="img" aria-label={`Risk score ${clamped} out of 100`}>
          {/* 4 Color-Coded Arc Zones along R=86 centered at (110, 104) */}
          {/* 0–30% (180° -> 126°) Green */}
          <path d="M 24 104 A 86 86 0 0 1 59.4 34.4" fill="none" stroke="#16A34A" strokeWidth="14" strokeLinecap="butt" />
          {/* 30–60% (126° -> 72°) Yellow */}
          <path d="M 59.4 34.4 A 86 86 0 0 1 136.6 22.2" fill="none" stroke="#CA8A04" strokeWidth="14" strokeLinecap="butt" />
          {/* 60–80% (72° -> 36°) Orange */}
          <path d="M 136.6 22.2 A 86 86 0 0 1 179.6 53.5" fill="none" stroke="#EA580C" strokeWidth="14" strokeLinecap="butt" />
          {/* 80–100% (36° -> 0°) Red */}
          <path d="M 179.6 53.5 A 86 86 0 0 1 196 104" fill="none" stroke="#DC2626" strokeWidth="14" strokeLinecap="butt" />

          {/* Animated Needle */}
          <g
            transform={`translate(110, 104) rotate(${needleAngle})`}
            style={{ transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          >
            <polygon points="-4,0 0,-74 4,0" className="fill-slate-900 dark:fill-white" />
            <circle cx="0" cy="0" r="7" className="fill-slate-900 dark:fill-white" />
            <circle cx="0" cy="0" r="3" fill="#0EA5E9" />
          </g>
        </svg>
      </div>
      <div className="text-center -mt-1">
        <div className={`text-3xl font-extrabold font-mono tabular-nums ${scoreColor}`}>
          {clamped}
          <span className="text-sm text-slate-400 font-normal">/100</span>
        </div>
        <div className={`text-xs font-extrabold tracking-wider ${scoreColor}`}>{category}</div>
      </div>
    </div>
  );
};

const SummaryMetric: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0D1320] p-3 space-y-0.5">
    <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white truncate">{value}</div>
    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sub}</div>
  </div>
);

const RiskChartCard: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-2.5">
    <div>
      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </div>
);

const EmptyChartNote: React.FC<{ text: string }> = ({ text }) => (
  <div className="h-[220px] flex items-center justify-center text-center px-6 text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
    {text}
  </div>
);

const ReportBlock: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <div className="space-y-1.5">
    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{body}</p>
  </div>
);
