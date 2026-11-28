import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  TrendingUp,
  FileSpreadsheet,
  ArrowRight,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import type { ActiveTab, DashboardOverview, PublicUser } from '../types';

interface DashboardViewProps {
  user: PublicUser;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSavedReport: (type: 'market' | 'risk' | 'csv', id: number) => void;
}

function getRiskColorClasses(category: string): string {
  if (category === 'LOW RISK') return 'text-emerald-600 dark:text-emerald-400';
  if (category === 'MEDIUM RISK') return 'text-amber-600 dark:text-amber-400';
  if (category === 'HIGH RISK') return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onNavigate, onOpenSavedReport }) => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<DashboardOverview>('/api/dashboard/overview');
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const firstName = user.fullName.split(' ')[0] || user.fullName;
  const forexBenchmarks = overview?.benchmarks.filter((b) => !b.category.includes('Indian')) || [];
  const indianBenchmarks = overview?.benchmarks.filter((b) => b.category.includes('Indian')) || [];

  return (
    <div className="space-y-8">
      {/* Welcome & Refresh Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Forex market intelligence, pre-trade risk detection, and trading history diagnostics in one focused workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Market Feed
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Primary Focal Anchor: AI Risk Detection & Prevention + Market Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Core Protection Engine</span>
              <span aria-hidden="true">·</span>
              <span>Pre-Trade Risk Audit</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              AI Risk Detection &amp; Prevention System
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              Evaluate every Forex position before entering the market. Our transparent 0–100 scoring engine checks 13 measurable risk factors—position sizing, leverage, stop-loss exposure, risk-reward ratio, live ATR volatility, and behavioral tilt—to prevent catastrophic drawdowns.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Latest Risk Status</div>
              {overview?.latestRisk ? (
                <div className={`mt-1 text-lg font-bold font-mono tabular-nums ${getRiskColorClasses(overview.latestRisk.risk_category)}`}>
                  {overview.latestRisk.overall_score}/100 · {overview.latestRisk.risk_category}
                </div>
              ) : (
                <div className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">No assessment yet</div>
              )}
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Last Checked Pair</div>
              <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {overview?.latestRisk ? `${overview.latestRisk.symbol} (${overview.latestRisk.direction})` : 'Ready to audit'}
              </div>
            </div>
            <div className="flex sm:justify-end items-end gap-2">
              {overview?.latestRisk && (
                <button
                  type="button"
                  onClick={() => onOpenSavedReport('risk', overview.latestRisk!.id)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Open Last
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('risk')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap"
              >
                Evaluate Trade Risk
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Market Sentiment & Volatility Summary */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Aggregate Benchmark Pulse · Real Public Feed
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Market Sentiment &amp; Volatility
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3 py-2">
              <div className="h-8 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-12 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">Current Sentiment</div>
                <div
                  className={`text-2xl font-bold ${
                    overview?.marketPulse.sentiment === 'Bullish'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : overview?.marketPulse.sentiment === 'Bearish'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {overview?.marketPulse.sentiment || 'Unavailable'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {overview?.marketPulse.bullishCount ?? 0} Bullish · {overview?.marketPulse.bearishCount ?? 0} Bearish
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">Volatility Overview</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {overview?.marketPulse.volatilityLevel || 'Unavailable'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Avg 14d ATR: {overview?.marketPulse.averageAtrPct != null ? `${overview.marketPulse.averageAtrPct}%` : 'N/A'}
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Saved Reports: <strong className="text-slate-900 dark:text-slate-200 font-mono tabular-nums">
                {(overview?.counts.marketCount ?? 0) + (overview?.counts.riskCount ?? 0) + (overview?.counts.csvCount ?? 0)}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              View Analysis History
            </button>
          </div>
        </div>
      </div>

      {/* Forex & Macro Benchmarks Table + Indian Indices (NIFTY 50 & SENSEX) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Multi-Asset Benchmarks — Forex, Gold, Crypto &amp; Indian Indices (NIFTY 50 · SENSEX)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Source: Binance Live Spot API (Crypto), Yahoo Finance (Stocks/Indices/Gold/FX), &amp; ECB Frankfurter. Prices are never fabricated.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('market')}
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline self-start sm:self-auto whitespace-nowrap"
          >
            Open Full AI Market Analysis
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-900/40">
                <th className="py-3 px-6">Instrument</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Last Price</th>
                <th className="py-3 px-4 text-right">Change</th>
                <th className="py-3 px-4 text-right">14d ATR %</th>
                <th className="py-3 px-4">Trend</th>
                <th className="py-3 px-6 text-right">Data Source &amp; Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-sm">
              {loading
                ? Array.from({ length: 7 }).map((_, idx) => (
                    <tr key={idx}>
                      <td colSpan={7} className="py-3.5 px-6">
                        <div className="h-4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                      </td>
                    </tr>
                  ))
                : [...forexBenchmarks, ...indianBenchmarks].map((quote) => {
                    const isUp = (quote.changePercent ?? 0) > 0;
                    const isDown = (quote.changePercent ?? 0) < 0;
                    return (
                      <tr
                        key={quote.symbol}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-6 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {quote.displayName}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {quote.category}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                          {quote.price != null ? quote.price.toLocaleString(undefined, { maximumFractionDigits: 5 }) : 'Unavailable'}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                            quote.changePercent == null
                              ? 'text-slate-400'
                              : isUp
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : isDown
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-slate-500'
                          }`}
                        >
                          {quote.changePercent != null ? (
                            <span className="inline-flex items-center justify-end gap-1">
                              {isUp ? (
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              ) : isDown ? (
                                <ArrowDownRight className="w-3.5 h-3.5" />
                              ) : (
                                <Minus className="w-3.5 h-3.5" />
                              )}
                              {isUp ? '+' : ''}
                              {quote.changePercent.toFixed(2)}%
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                          {quote.volatilityPct != null ? `${quote.volatilityPct.toFixed(2)}%` : '—'}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                          <span
                            className={
                              quote.trend === 'Bullish'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : quote.trend === 'Bearish'
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {quote.trend}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-right text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          <span>{quote.dataStatus}</span>
                          {quote.lastUpdated && (
                            <span className="ml-2 font-mono tabular-nums">
                              · {new Date(quote.lastUpdated).toLocaleDateString()}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Three Main Platform Modules Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Module 1: Latest AI Market Analysis */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Feature 01 · 4-Layer Intelligence</span>
              <TrendingUp className="w-4 h-4 text-sky-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">AI Financial Market Analysis</h3>
            {overview?.latestMarket ? (
              <div className="space-y-1 pt-1">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {overview.latestMarket.display_name} ({overview.latestMarket.timeframe})
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Verdict: <strong className="text-slate-900 dark:text-white">{overview.latestMarket.verdict}</strong> · Score {overview.latestMarket.methodology_score}/100 · {overview.latestMarket.direction}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Run Technical, Market Flow, Grounded News, and Central Bank Macro analysis on EUR/USD, GBP/USD, USD/INR, NIFTY 50, and more.
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('market')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              Analyze Market <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {overview?.latestMarket && (
              <button
                type="button"
                onClick={() => onOpenSavedReport('market', overview.latestMarket!.id)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white ml-auto"
              >
                Open Latest
              </button>
            )}
          </div>
        </div>

        {/* Module 2: Risk Detection */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Feature 02 · Capital Protection</span>
              <ShieldAlert className="w-4 h-4 text-sky-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">AI Risk Detection &amp; Prevention</h3>
            {overview?.latestRisk ? (
              <div className="space-y-1 pt-1">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {overview.latestRisk.symbol} ({overview.latestRisk.direction})
                </div>
                <div className={`text-xs font-mono tabular-nums font-semibold ${getRiskColorClasses(overview.latestRisk.risk_category)}`}>
                  {overview.latestRisk.overall_score}/100 · {overview.latestRisk.risk_category}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Score position sizing, leverage, stop-loss placement, consecutive loss tilt, and news risk before executing a Forex trade.
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('risk')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              Launch Risk Engine <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {overview?.latestRisk && (
              <button
                type="button"
                onClick={() => onOpenSavedReport('risk', overview.latestRisk!.id)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white ml-auto"
              >
                Open Latest
              </button>
            )}
          </div>
        </div>

        {/* Module 3: CSV Trading Performance */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Feature 03 · Post-Trade Audit</span>
              <FileSpreadsheet className="w-4 h-4 text-sky-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">CSV Trading Performance Analysis</h3>
            {overview?.latestCsv ? (
              <div className="space-y-1 pt-1">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {overview.latestCsv.file_name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {overview.latestCsv.total_trades} trades · WR {overview.latestCsv.win_rate_pct}% · Net{' '}
                  <span className={overview.latestCsv.net_pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                    {overview.latestCsv.net_pnl >= 0 ? '+' : ''}
                    {overview.latestCsv.net_pnl.toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Upload your Forex broker CSV log for automated cleaning, 8 interactive charts, behavioural flaw detection, and PDF coaching reports.
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('csv')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              Upload Trade CSV <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {overview?.latestCsv && (
              <button
                type="button"
                onClick={() => onOpenSavedReport('csv', overview.latestCsv!.id)}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white ml-auto"
              >
                Open Latest
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
