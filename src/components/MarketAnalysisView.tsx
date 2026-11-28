import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  ShieldAlert,
  ExternalLink,
  AlertTriangle,
  Activity,
  Globe,
  Newspaper,
  BarChart3,
  CandlestickChart,
  PlayCircle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportMarketReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { MarketSimulatorPanel } from './MarketSimulatorPanel';
import type {
  AssetGroup,
  ChartDataResponse,
  InstrumentOption,
  MarketAnalysisReport,
} from '../types';

interface MarketAnalysisViewProps {
  initialReport?: MarketAnalysisReport | null;
  onSendToRiskChecker: (preset: {
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  }) => void;
}

type LayerTab = 'technical' | 'flow' | 'news' | 'macro';
type WorkspaceMode = 'analysis' | 'simulator';

const ASSET_GROUPS: AssetGroup[] = ['Forex', 'Stocks', 'Gold', 'Crypto'];

const DEFAULT_SYMBOL_BY_GROUP: Record<AssetGroup, string> = {
  Forex: 'EURUSD=X',
  Stocks: '^NSEI',
  Gold: 'GC=F',
  Crypto: 'BTC-USD',
};

export const MarketAnalysisView: React.FC<MarketAnalysisViewProps> = ({
  initialReport,
  onSendToRiskChecker,
}) => {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('analysis');
  const [activeGroup, setActiveGroup] = useState<AssetGroup>('Forex');
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState('EURUSD=X');
  const [timeframe, setTimeframe] = useState('1h');
  const [showDropdown, setShowDropdown] = useState(false);

  // Live candlestick chart state (auto-loads on asset/timeframe switch)
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [autoRefreshChart, setAutoRefreshChart] = useState(false);

  // 4-Layer AI Report state
  const [report, setReport] = useState<MarketAnalysisReport | null>(initialReport || null);
  const [activeLayer, setActiveLayer] = useState<LayerTab>('technical');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      setSelectedSymbol(initialReport.symbol);
      if (initialReport.assetGroup) setActiveGroup(initialReport.assetGroup);
      setTimeframe(initialReport.timeframe || '1d');
    }
  }, [initialReport]);

  const fetchLiveChart = useCallback(async (sym: string, tf: string) => {
    if (!sym.trim()) return;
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
    fetchLiveChart(selectedSymbol, timeframe);
  }, [selectedSymbol, timeframe, fetchLiveChart]);

  const groupInstruments = useMemo(
    () => instruments.filter((i) => i.assetGroup === activeGroup),
    [instruments, activeGroup]
  );

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return instruments;
    return instruments.filter(
      (item) =>
        item.displayName.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.assetGroup.toLowerCase().includes(q)
    );
  }, [instruments, searchQuery]);

  const selectAsset = (sym: string, group?: AssetGroup, label?: string) => {
    setSelectedSymbol(sym);
    if (group) setActiveGroup(group);
    setSearchQuery(label || '');
    setShowDropdown(false);
  };

  const runAnalysis = async (symOverride?: string, tfOverride?: string) => {
    const sym = (symOverride || selectedSymbol).trim();
    const tf = tfOverride || timeframe;
    if (!sym) return;
    setLoading(true);
    setError(null);
    setShowDropdown(false);
    try {
      const data = await apiRequest<{ report: MarketAnalysisReport }>('/api/market/analyze', {
        method: 'POST',
        body: { symbol: sym, timeframe: tf },
      });
      setReport(data.report);
      // Sync live chart directly from the fresh analysis payload
      setChartData({
        symbol: data.report.symbol,
        displayName: data.report.displayName,
        assetGroup: data.report.assetGroup || activeGroup,
        category: data.report.category,
        quoteCurrency: data.report.quoteCurrency || 'USD',
        exchange: data.report.dataSource,
        timeframe: data.report.timeframe,
        dataSource: data.report.dataSource,
        dataStatus: data.report.dataStatus,
        feedType: data.report.feedType || 'DELAYED',
        lastUpdated: data.report.lastUpdated,
        candles: data.report.candles,
        technical: data.report.technical,
        marketFlow: data.report.marketFlow,
        riskHighlights: data.report.riskHighlights || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze selected instrument.');
    } finally {
      setLoading(false);
    }
  };

  const reportMatchesActiveAsset =
    report && report.symbol.toUpperCase() === (chartData?.symbol || selectedSymbol).toUpperCase();

  const aiSignalMarkers: ChartSignalMarker[] = useMemo(() => {
    if (!reportMatchesActiveAsset || !report || !chartData || chartData.candles.length === 0) return [];
    const lastBar = chartData.candles[chartData.candles.length - 1];
    return [
      {
        timeSec: lastBar.timeSec,
        side:
          report.aiVerdict.verdict === 'LONG'
            ? 'AI_LONG'
            : report.aiVerdict.verdict === 'SHORT'
              ? 'AI_SHORT'
              : 'AI_WAIT',
        label: `AI ${report.aiVerdict.verdict} (${report.aiVerdict.methodologyScore}/100)`,
      },
    ];
  }, [reportMatchesActiveAsset, report, chartData]);

  const verdictColor =
    report?.aiVerdict.verdict === 'LONG'
      ? 'text-emerald-600 dark:text-emerald-400'
      : report?.aiVerdict.verdict === 'SHORT'
        ? 'text-red-600 dark:text-red-400'
        : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="space-y-6">
      {/* Page Title & Mode Switcher */}
      <div className="flex flex-col gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI Financial Market Analysis
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Multi-asset live candlestick charts (Forex, Stocks, Gold &amp; Crypto), 4-layer AI market intelligence, and live paper trading simulation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setWorkspaceMode('analysis')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  workspaceMode === 'analysis'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CandlestickChart className="w-3.5 h-3.5 text-sky-500" />
                Live Chart &amp; AI Analysis
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('simulator')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  workspaceMode === 'simulator'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Live Market Simulator
              </button>
            </div>

            {workspaceMode === 'analysis' && report && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onSendToRiskChecker({
                      symbol: report.symbol,
                      direction: report.aiVerdict.verdict === 'SHORT' ? 'SELL' : 'BUY',
                      entryPrice: report.aiVerdict.potentialEntry,
                      stopLoss: report.aiVerdict.potentialStopLoss,
                      takeProfit: report.aiVerdict.target1,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-500" />
                  Audit in Risk Engine
                </button>
                <button
                  type="button"
                  onClick={() => exportMarketReportPdf(report)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export PDF
                </button>
              </>
            )}
          </div>
        </div>

        {/* Universal Multi-Asset Selector (Forex | Stocks | Gold | Crypto) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            {/* Asset Class Tabs */}
            <div className="lg:col-span-5 flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {ASSET_GROUPS.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => {
                    setActiveGroup(grp);
                    const defSym = DEFAULT_SYMBOL_BY_GROUP[grp];
                    setSelectedSymbol(defSym);
                    setSearchQuery('');
                  }}
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeGroup === grp
                      ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            {/* Universal Search Dropdown */}
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery || selectedSymbol}
                onFocus={() => {
                  setSearchQuery('');
                  setShowDropdown(true);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedSymbol(e.target.value);
                  setShowDropdown(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setShowDropdown(false);
                    fetchLiveChart(searchQuery || selectedSymbol, timeframe);
                  }
                }}
                placeholder="Search Forex, NIFTY 50, RELIANCE.NS, Gold (GC=F/GOLDBEES.NS), BTC, ETH..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
              />
              {showDropdown && (
                <div className="absolute z-40 mt-1.5 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-lg">
                  {filteredInstruments.length > 0 ? (
                    filteredInstruments.map((inst) => (
                      <button
                        key={inst.symbol}
                        type="button"
                        onClick={() => selectAsset(inst.symbol, inst.assetGroup, inst.displayName)}
                        className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 text-xs border-b border-slate-100 dark:border-slate-800/60 last:border-0"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">{inst.displayName}</span>
                          <span className="ml-2 font-mono text-[11px] text-slate-500">{inst.symbol}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {inst.category} · {inst.quoteCurrency}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      Press Enter to query symbol &ldquo;{searchQuery.toUpperCase()}&rdquo; (e.g., RELIANCE.NS, BTC-USD, GC=F, EUR/USD).
                    </div>
                  )}
                </div>
              )}
            </div>

            {workspaceMode === 'analysis' ? (
              <div className="lg:col-span-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runAnalysis()}
                  className="w-full px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  {loading ? 'Analyzing 4 Layers...' : 'Run 4-Layer AI'}
                </button>
              </div>
            ) : (
              <div className="lg:col-span-2 text-right text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                Active Sim Asset: <strong className="text-slate-900 dark:text-white">{selectedSymbol}</strong>
              </div>
            )}
          </div>

          {/* Quick Asset Pills for Selected Asset Class */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
              {activeGroup} Instruments:
            </span>
            {groupInstruments.map((inst) => {
              const isSelected = selectedSymbol.toUpperCase() === inst.symbol.toUpperCase();
              return (
                <button
                  key={inst.symbol}
                  type="button"
                  onClick={() => selectAsset(inst.symbol, inst.assetGroup, inst.displayName)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={`${inst.displayName} (${inst.symbol}) · Quote: ${inst.quoteCurrency} · Exchange: ${inst.exchange}`}
                >
                  {inst.displayName}
                  <span className="ml-1 text-[10px] opacity-70">{inst.quoteCurrency}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODE B: LIVE MARKET SIMULATOR (PAPER TRADING) */}
      {workspaceMode === 'simulator' && (
        <MarketSimulatorPanel
          selectedSymbol={selectedSymbol}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          chartData={chartData}
          chartLoading={chartLoading}
          chartError={chartError}
          onRefreshChart={() => fetchLiveChart(selectedSymbol, timeframe)}
        />
      )}

      {/* MODE A: LIVE CANDLESTICK CHART + 4-LAYER AI MARKET ANALYSIS */}
      {workspaceMode === 'analysis' && (
        <div className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Always-On Interactive Live Candlestick Chart */}
          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={(tf) => setTimeframe(tf)}
            onRefresh={() => fetchLiveChart(selectedSymbol, timeframe)}
            autoRefresh={autoRefreshChart}
            onToggleAutoRefresh={setAutoRefreshChart}
            tradeOverlay={
              reportMatchesActiveAsset && report
                ? {
                    entryPrice: report.aiVerdict.potentialEntry,
                    stopLoss: report.aiVerdict.potentialStopLoss,
                    takeProfit: report.aiVerdict.target1,
                    direction: report.aiVerdict.verdict === 'SHORT' ? 'SELL' : 'BUY',
                    labelPrefix: 'AI ',
                  }
                : null
            }
            signalMarkers={aiSignalMarkers}
            height={420}
          />

          {loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center space-y-3">
              <div className="inline-block w-7 h-7 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Running 4-Layer AI Market Analysis for {chartData?.displayName || selectedSymbol}...
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Combining real OHLCV technical indicators, market flow, grounded news sentiment, and macroeconomic policy.
              </p>
            </div>
          )}

          {!loading && !report && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Generate 4-Layer AI Institutional Intelligence Report
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Run Technical, Market Flow, Grounded News Sentiment, and Central Bank Macro analysis on{' '}
                  <strong>{chartData?.displayName || selectedSymbol}</strong> to plot AI Entry, Stop-Loss, and Targets directly onto the chart above.
                </p>
              </div>
              <button
                type="button"
                onClick={() => runAnalysis(selectedSymbol, timeframe)}
                className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                Analyze {chartData?.displayName || selectedSymbol} ({timeframe})
              </button>
            </div>
          )}

          {/* Full 4-Layer AI Report */}
          {!loading && report && (
            <div className="space-y-6">
              {report.aiVerdict.aiError && (
                <div className="rounded-lg border border-amber-300 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
                  <strong>AI Layer Notice:</strong> {report.aiVerdict.aiError} Quantitative technical indicators and ATR levels below remain computed from real market candles.
                </div>
              )}

              {/* Top Verdict + Trade Levels Summary Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Combined AI Analytical Verdict · {report.displayName} ({report.timeframe})
                    </div>
                    <div className="flex items-baseline gap-4">
                      <span className={`text-4xl font-extrabold tracking-tight ${verdictColor}`}>
                        {report.aiVerdict.verdict}
                      </span>
                      <div className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        <div>{report.technical.currentPrice}</div>
                        <div
                          className={
                            report.technical.priceChangePercent >= 0
                              ? 'text-emerald-600 dark:text-emerald-400 text-xs'
                              : 'text-red-600 dark:text-red-400 text-xs'
                          }
                        >
                          {report.technical.priceChangePercent >= 0 ? '+' : ''}
                          {report.technical.priceChangePercent}%
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span>Direction: <strong className="text-slate-900 dark:text-slate-200">{report.aiVerdict.marketDirection}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Trend: <strong className="text-slate-900 dark:text-slate-200">{report.aiVerdict.trendStrength}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>News: <strong className="text-slate-900 dark:text-slate-200">{report.newsSentiment.overallSentiment}</strong></span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">AI Market Explanation</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {report.aiVerdict.explanation}
                    </p>
                  </div>

                  <div className="lg:col-span-3 space-y-2 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-6">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Weighted Confluence Score</div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {report.aiVerdict.methodologyScore}/100
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5 font-mono tabular-nums">
                      <div>Tech: {report.aiVerdict.methodologyBreakdown.technicalWeight} · Flow: {report.aiVerdict.methodologyBreakdown.flowWeight}</div>
                      <div>News: {report.aiVerdict.methodologyBreakdown.sentimentWeight} · Macro: {report.aiVerdict.methodologyBreakdown.macroWeight}</div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {report.aiVerdict.methodologyBreakdown.formulaNote}
                    </p>
                  </div>
                </div>

                {/* Potential Entry, Stop-Loss, Targets & R:R */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Potential Entry</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {report.aiVerdict.potentialEntry}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Potential Stop-Loss</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                      {report.aiVerdict.potentialStopLoss}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Target 1 (2x ATR)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {report.aiVerdict.target1}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Target 2 (3.2x ATR)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {report.aiVerdict.target2}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Risk-Reward (T1)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {report.aiVerdict.riskRewardRatio}
                    </div>
                  </div>
                </div>

                {report.aiVerdict.reasoningFactors.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Why the AI Generated This Analysis
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      {report.aiVerdict.reasoningFactors.map((factor, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sky-500 font-bold">·</span>
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Four-Layer Intelligence Tabs */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
                <div className="flex items-center gap-1 p-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto bg-slate-50/60 dark:bg-slate-900/40">
                  {[
                    { id: 'technical' as const, label: '01. Technical Analysis', icon: BarChart3 },
                    { id: 'flow' as const, label: '02. Market Flow Analysis', icon: Activity },
                    { id: 'news' as const, label: '03. News & Sentiment', icon: Newspaper },
                    { id: 'macro' as const, label: '04. Macroeconomic Analysis', icon: Globe },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveLayer(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          activeLayer === tab.id
                            ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-6">
                  {activeLayer === 'technical' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                        <MetricCell label="RSI (14)" value={report.technical.rsi14 != null ? String(report.technical.rsi14) : 'N/A'} sub={report.technical.rsiState} />
                        <MetricCell label="MACD (12,26,9)" value={report.technical.macd.crossover} sub={`Hist: ${report.technical.macd.histogram ?? 'N/A'}`} />
                        <MetricCell label="EMA 20 / EMA 50" value={`${report.technical.ema20 ?? 'N/A'} / ${report.technical.ema50 ?? 'N/A'}`} sub={`EMA 200: ${report.technical.ema200 ?? 'N/A'}`} />
                        <MetricCell label="SMA 20 / SMA 50" value={`${report.technical.sma20 ?? 'N/A'} / ${report.technical.sma50 ?? 'N/A'}`} sub={report.technical.trendDirection} />
                        <MetricCell label="Bollinger Bands" value={report.technical.bollinger.position} sub={`Width: ${report.technical.bollinger.bandwidthPct ?? 'N/A'}%`} />
                        <MetricCell label="ATR (14) Volatility" value={`${report.technical.atr14 ?? 'N/A'} (${report.technical.atrPct ?? 'N/A'}%)`} sub={`Ann. Vol: ${report.technical.annualizedVolatilityPct ?? 'N/A'}%`} />
                        <MetricCell label="VWAP" value={report.technical.vwap != null ? String(report.technical.vwap) : 'Unavailable'} sub={report.technical.vwapNote} />
                        <MetricCell label="Support / Resistance" value={`S1 ${report.technical.supportLevels[0] ?? 'N/A'} · R1 ${report.technical.resistanceLevels[0] ?? 'N/A'}`} sub={`S2 ${report.technical.supportLevels[1] ?? 'N/A'} · R2 ${report.technical.resistanceLevels[1] ?? 'N/A'}`} />
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Detected Candlestick &amp; Price Action Patterns
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
                          {report.technical.candlestickPatterns.map((p, idx) => (
                            <span key={idx}>• {p}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeLayer === 'flow' && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                            Buying Pressure: {report.marketFlow.buyingPressurePct}%
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{report.marketFlow.pressureLabel}</span>
                          <span className="text-red-600 dark:text-red-400 font-mono tabular-nums">
                            Selling Pressure: {report.marketFlow.sellingPressurePct}%
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                          <div className="bg-emerald-500 transition-all" style={{ width: `${report.marketFlow.buyingPressurePct}%` }} />
                          <div className="bg-red-500 transition-all" style={{ width: `${report.marketFlow.sellingPressurePct}%` }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Volume &amp; Unusual Activity</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {report.marketFlow.volumeAvailable
                              ? report.marketFlow.unusualVolumeDetected
                                ? 'Unusual Volume Spike Detected'
                                : 'Normal Volume Participation'
                              : 'Centralized Volume Unavailable (OTC FX)'}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.marketFlow.unusualVolumeNote}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Liquidity Profile</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {report.marketFlow.liquidityStatus}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.technical.spreadNote || 'Always confirm live broker bid-ask spreads during rollover or high-impact releases.'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Institutional Order-Flow Disclosure</div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.marketFlow.institutionalDataNote}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeLayer === 'news' && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Overall News Sentiment:{' '}
                          <strong className="text-slate-900 dark:text-white">{report.newsSentiment.overallSentiment}</strong>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {report.newsSentiment.summary}
                        </p>
                      </div>

                      {report.newsSentiment.headlines.length > 0 && (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                          {report.newsSentiment.headlines.map((item, idx) => (
                            <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-400">{item.note}</p>
                              </div>
                              <span
                                className={`text-xs font-semibold shrink-0 ${
                                  item.impact === 'Positive'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : item.impact === 'Negative'
                                      ? 'text-red-600 dark:text-red-400'
                                      : 'text-slate-500'
                                }`}
                              >
                                {item.impact}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {report.newsSentiment.newsRisks.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">News-Related Market Risks</div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                            {report.newsSentiment.newsRisks.map((risk, idx) => (
                              <li key={idx}>• {risk}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {report.newsSentiment.sources.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Grounded News Sources</div>
                          <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {report.newsSentiment.sources.map((src, idx) => (
                              <a
                                key={idx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline"
                              >
                                <span>{src.title}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeLayer === 'macro' && (
                    <div className="space-y-6">
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {report.macroAnalysis.summary}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Central Bank Stance</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.centralBankStance}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Inflation &amp; CPI Outlook</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.inflationOutlook}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Interest Rate Differentials</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.interestRateDifferential}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Global Market Trends</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.globalTrends}
                          </p>
                        </div>
                      </div>
                      {report.macroAnalysis.upcomingEvents.length > 0 && (
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Key Upcoming Economic Catalysts</div>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                            {report.macroAnalysis.upcomingEvents.map((ev, idx) => (
                              <li key={idx}>• {ev}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MetricCell: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="space-y-1">
    <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">{value}</div>
    <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{sub}</div>
  </div>
);
