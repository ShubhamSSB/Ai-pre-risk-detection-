import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Upload,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import {
  downloadSampleForexCsv,
  exportCleanedTradesCsv,
  exportCsvReportPdf,
} from '../utils/pdfReport';
import { PnlAnalyticsPanel, type DateRangePreset } from './PnlAnalyticsPanel';
import type {
  CsvAnalysisReport,
  CsvColumnMapping,
  CsvPreviewResponse,
  PnlAnalyticsData,
} from '../types';

interface CsvAnalysisViewProps {
  initialReport?: CsvAnalysisReport | null;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function buildCsvPnlAnalytics(
  report: CsvAnalysisReport,
  range: DateRangePreset,
  customFrom: string,
  customTo: string
): PnlAnalyticsData {
  const allPoints = report.stats.cumulativeCurve || [];
  const latestDateStr = allPoints.length > 0 ? allPoints[allPoints.length - 1].date : new Date().toISOString().slice(0, 10);
  const anchorMs = new Date(`${latestDateStr}T23:59:59Z`).getTime();

  const filtered = allPoints.filter((pt) => {
    const tMs = new Date(`${pt.date}T12:00:00Z`).getTime();
    if (range === 'all') return true;
    if (range === 'today') return pt.date === latestDateStr;
    if (range === '7d') return tMs >= anchorMs - 7 * 86400 * 1000;
    if (range === '30d') return tMs >= anchorMs - 30 * 86400 * 1000;
    if (range === '3m') return tMs >= anchorMs - 90 * 86400 * 1000;
    if (range === 'custom') {
      if (customFrom && pt.date < customFrom) return false;
      if (customTo && pt.date > customTo) return false;
      return true;
    }
    return true;
  });

  let totalProfit = 0;
  let totalLoss = 0;
  let realizedPnl = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;
  let dailyPnl = 0;
  let weeklyPnl = 0;
  let monthlyPnl = 0;

  let cum = 0;
  let peak = 0;
  let maxDrawdown = 0;

  const dailyMap = new Map<string, { pnl: number; trades: number }>();
  const monthlyMap = new Map<string, { pnl: number; trades: number }>();
  const assetMap = new Map<string, { pnl: number; trades: number; wins: number }>();
  const cumulativeCurve: PnlAnalyticsData['cumulativeCurve'] = [];

  // Reference baseline for equity curve progression when no starting capital column exists in CSV
  const baseEquity = Math.max(10000, Math.round((report.stats.maxDrawdown || 0) * 4));

  for (const pt of filtered) {
    const val = pt.tradePnl;
    realizedPnl += val;
    if (val > 0) {
      totalProfit += val;
      winningTrades++;
    } else if (val < 0) {
      totalLoss += Math.abs(val);
      losingTrades++;
    } else {
      breakevenTrades++;
    }

    const ptMs = new Date(`${pt.date}T12:00:00Z`).getTime();
    if (pt.date === latestDateStr) dailyPnl += val;
    if (ptMs >= anchorMs - 7 * 86400 * 1000) weeklyPnl += val;
    if (ptMs >= anchorMs - 30 * 86400 * 1000) monthlyPnl += val;

    cum += val;
    if (cum > peak) peak = cum;
    const dd = peak - cum;
    if (dd > maxDrawdown) maxDrawdown = dd;

    cumulativeCurve.push({
      date: pt.date,
      label: `${pt.symbol} (${pt.date})`,
      cumulativePnl: Number(cum.toFixed(2)),
      equity: Number((baseEquity + cum).toFixed(2)),
      drawdown: Number((-dd).toFixed(2)),
    });

    const d = dailyMap.get(pt.date) || { pnl: 0, trades: 0 };
    d.pnl += val;
    d.trades++;
    dailyMap.set(pt.date, d);

    const month = pt.date.slice(0, 7);
    const m = monthlyMap.get(month) || { pnl: 0, trades: 0 };
    m.pnl += val;
    m.trades++;
    monthlyMap.set(month, m);

    const a = assetMap.get(pt.symbol) || { pnl: 0, trades: 0, wins: 0 };
    a.pnl += val;
    a.trades++;
    if (val > 0) a.wins++;
    assetMap.set(pt.symbol, a);
  }

  const totalTrades = filtered.length;
  const winRatePct = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
  const approxReturnPct = baseEquity > 0 ? (realizedPnl / baseEquity) * 100 : 0;
  const scaledCharges =
    allPoints.length > 0 ? (report.stats.totalCharges * totalTrades) / allPoints.length : 0;
  const avgProfit = winningTrades > 0 ? totalProfit / winningTrades : 0;
  const avgLoss = losingTrades > 0 ? totalLoss / losingTrades : 0;
  const profitFactor = totalLoss > 0 ? Number((totalProfit / totalLoss).toFixed(2)) : null;

  const weeklyMap = new Map<string, { pnl: number; trades: number }>();
  const winRateTrend: Array<{ tradeIndex: number; date: string; winRatePct: number }> = [];
  let runWins = 0;
  filtered.forEach((pt, idx) => {
    const dt = new Date(pt.date);
    if (!Number.isNaN(dt.getTime())) {
      const day = dt.getUTCDay();
      const diff = (day + 6) % 7;
      const mon = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() - diff));
      const weekKey = mon.toISOString().slice(0, 10);
      const w = weeklyMap.get(weekKey) || { pnl: 0, trades: 0 };
      w.pnl += pt.tradePnl;
      w.trades++;
      weeklyMap.set(weekKey, w);
    }
    if (pt.tradePnl > 0) runWins++;
    winRateTrend.push({
      tradeIndex: idx + 1,
      date: pt.date,
      winRatePct: Number(((runWins / (idx + 1)) * 100).toFixed(1)),
    });
  });

  return {
    sourceLabel: `Uploaded CSV Trade History (${report.fileName})`,
    currency: 'USD',
    startingCapital: baseEquity,
    totalProfit: Number(totalProfit.toFixed(2)),
    totalLoss: Number(totalLoss.toFixed(2)),
    netPnl: Number(realizedPnl.toFixed(2)),
    realizedPnl: Number(realizedPnl.toFixed(2)),
    unrealizedPnl: 0,
    dailyPnl: Number(dailyPnl.toFixed(2)),
    weeklyPnl: Number(weeklyPnl.toFixed(2)),
    monthlyPnl: Number(monthlyPnl.toFixed(2)),
    overallReturnPct: Number(approxReturnPct.toFixed(2)),
    totalTrades,
    winningTrades,
    losingTrades,
    breakevenTrades,
    winRatePct: Number(winRatePct.toFixed(1)),
    avgProfit: Number(avgProfit.toFixed(2)),
    avgLoss: Number(avgLoss.toFixed(2)),
    profitFactor,
    maxDrawdown: Number(maxDrawdown.toFixed(2)),
    totalCharges: Number(scaledCharges.toFixed(2)),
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
      { name: 'Total Profit', value: Number(totalProfit.toFixed(2)) },
      { name: 'Total Loss', value: Number(totalLoss.toFixed(2)) },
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
    tradeDurationBuckets: [],
    winRateTrend,
  };
}

export const CsvAnalysisView: React.FC<CsvAnalysisViewProps> = ({ initialReport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CsvPreviewResponse | null>(null);
  const [mapping, setMapping] = useState<CsvColumnMapping>({
    date: '',
    symbol: '',
  });

  const [report, setReport] = useState<CsvAnalysisReport | null>(initialReport || null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Date filter for P&L Analytics Panel
  const [pnlRange, setPnlRange] = useState<DateRangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      setPnlRange('all');
    }
  }, [initialReport]);

  const csvPnlAnalytics = useMemo(() => {
    if (!report) return null;
    return buildCsvPnlAnalytics(report, pnlRange, customFrom, customTo);
  }, [report, pnlRange, customFrom, customTo]);

  const handleFileSelected = async (file: File) => {
    setError(null);
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Invalid file format. Please upload a .csv file exported from your broker or trading journal.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('File exceeds the 5 MB upload limit.');
      return;
    }
    if (file.size === 0) {
      setError('The selected CSV file is empty.');
      return;
    }

    setSelectedFile(file);
    setLoadingPreview(true);
    setPreview(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiRequest<CsvPreviewResponse>('/api/csv/preview', {
        method: 'POST',
        formData,
      });
      setPreview(res);
      setMapping({
        date: res.suggestedMapping.date || '',
        exitDate: res.suggestedMapping.exitDate || '',
        symbol: res.suggestedMapping.symbol || '',
        side: res.suggestedMapping.side || '',
        entryPrice: res.suggestedMapping.entryPrice || '',
        exitPrice: res.suggestedMapping.exitPrice || '',
        quantity: res.suggestedMapping.quantity || '',
        stopLoss: res.suggestedMapping.stopLoss || '',
        targetPrice: res.suggestedMapping.targetPrice || '',
        charges: res.suggestedMapping.charges || '',
        pnl: res.suggestedMapping.pnl || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to preview CSV file.');
      setSelectedFile(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleRunAnalysis = async () => {
    if (!selectedFile) return;
    setError(null);

    if (!mapping.date || !mapping.symbol) {
      setError('Please map both Date and Pair/Symbol columns before analyzing.');
      return;
    }
    const hasPnl = Boolean(mapping.pnl);
    const hasPrices = Boolean(mapping.entryPrice && mapping.exitPrice && mapping.quantity);
    if (!hasPnl && !hasPrices) {
      setError(
        'Essential columns missing: map either Profit/Loss OR Entry Price + Exit Price + Quantity/Lots so trade outcomes can be calculated.'
      );
      return;
    }

    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('mapping', JSON.stringify(mapping));
      const res = await apiRequest<{ report: CsvAnalysisReport }>('/api/csv/analyze', {
        method: 'POST',
        formData,
      });
      setReport(res.report);
      setPnlRange('all');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const updateMap = (field: keyof CsvColumnMapping, value: string) => {
    setMapping((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            CSV File Upload &amp; AI Trading Performance Analysis
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Upload your trade history CSV for automated validation, advanced P&amp;L analytics with date filters, and data-backed AI coaching.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={downloadSampleForexCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download Sample CSV
          </button>
          {report && (
            <>
              <button
                type="button"
                onClick={() => exportCleanedTradesCsv(report)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Export Clean CSV
              </button>
              <button
                type="button"
                onClick={() => exportCsvReportPdf(report)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Report
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragActive
            ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/20'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFileSelected(f);
            e.target.value = '';
          }}
          className="hidden"
        />
        <div className="mx-auto w-11 h-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          {selectedFile ? `Selected: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)` : 'Drag and drop your trading history CSV here'}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Accepts .csv files up to 5 MB. Supports custom broker headers via interactive column mapping.
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loadingPreview}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
          >
            {loadingPreview ? 'Reading CSV...' : 'Browse CSV File'}
          </button>
        </div>
      </div>

      {/* Step 2: Column Mapping & Preview */}
      {preview && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Column Mapping &amp; Record Preview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {preview.fileName} · {preview.totalRows} raw rows detected · Verify column mappings explicitly before running AI analysis.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={analyzing}
              className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              {analyzing ? 'Validating & Analyzing Trades...' : 'Upload & Analyze Trades'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <MapSelect label="Date / Entry Time *" value={mapping.date} headers={preview.headers} onChange={(v) => updateMap('date', v)} />
            <MapSelect label="Pair / Stock Symbol *" value={mapping.symbol} headers={preview.headers} onChange={(v) => updateMap('symbol', v)} />
            <MapSelect label="Profit / Loss (P&L) *" value={mapping.pnl || ''} headers={preview.headers} onChange={(v) => updateMap('pnl', v)} />
            <MapSelect label="Buy / Sell Side" value={mapping.side || ''} headers={preview.headers} onChange={(v) => updateMap('side', v)} />
            <MapSelect label="Entry Price" value={mapping.entryPrice || ''} headers={preview.headers} onChange={(v) => updateMap('entryPrice', v)} />
            <MapSelect label="Exit Price" value={mapping.exitPrice || ''} headers={preview.headers} onChange={(v) => updateMap('exitPrice', v)} />
            <MapSelect label="Lots / Quantity" value={mapping.quantity || ''} headers={preview.headers} onChange={(v) => updateMap('quantity', v)} />
            <MapSelect label="Stop-Loss" value={mapping.stopLoss || ''} headers={preview.headers} onChange={(v) => updateMap('stopLoss', v)} />
            <MapSelect label="Target Price" value={mapping.targetPrice || ''} headers={preview.headers} onChange={(v) => updateMap('targetPrice', v)} />
            <MapSelect label="Brokerage / Charges" value={mapping.charges || ''} headers={preview.headers} onChange={(v) => updateMap('charges', v)} />
            <MapSelect label="Exit Timestamp (Duration)" value={mapping.exitDate || ''} headers={preview.headers} onChange={(v) => updateMap('exitDate', v)} />
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {preview.headers.map((h) => (
                    <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {preview.previewRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    {preview.headers.map((h) => (
                      <td key={h} className="py-2 px-3 font-mono whitespace-nowrap text-slate-700 dark:text-slate-300">
                        {row[h] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Step 3: Full Performance, Advanced P&L Analytics & AI Coaching Report */}
      {report && (
        <div className="space-y-6">
          {/* Data Quality Audit Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                Data Validation Summary · Uploaded CSV ({report.fileName})
              </div>
              <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {report.dataQuality.validTrades} valid of {report.dataQuality.totalRawRows} rows ·{' '}
                {report.dataQuality.duplicatesRemoved} duplicates removed ·{' '}
                {report.dataQuality.invalidRowsSkipped} skipped
              </div>
            </div>
            {report.dataQuality.warnings.length > 0 && (
              <div className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                {report.dataQuality.warnings.map((w, i) => (
                  <div key={i}>• {w}</div>
                ))}
              </div>
            )}
          </div>

          {/* AI Overall Result Banner + Core Trade Statistics */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">AI Performance Verdict · Uploaded CSV Source</div>
              <h2
                className={`text-xl font-extrabold tracking-tight ${
                  report.stats.netPnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {report.aiFeedback.overallResult}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
                {report.aiFeedback.performanceSummary}
              </p>
              {report.aiFeedback.aiError && (
                <div className="text-xs text-amber-700 dark:text-amber-300">
                  AI Service Note: {report.aiFeedback.aiError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <StatTile
                label="Profit Factor"
                value={report.stats.profitFactor != null ? String(report.stats.profitFactor) : 'N/A'}
                sub={`GP ${report.stats.totalGrossProfit.toFixed(0)} / GL ${report.stats.totalGrossLoss.toFixed(0)}`}
              />
              <StatTile
                label="Avg Win / Avg Loss"
                value={`${report.stats.avgWin.toFixed(1)} / ${report.stats.avgLoss.toFixed(1)}`}
                sub={report.stats.avgRiskReward != null ? `Avg R:R 1:${report.stats.avgRiskReward}` : 'SL/TP not mapped'}
              />
              <StatTile
                label="Max Loss Streak"
                value={`${report.stats.maxConsecutiveLosses} trades`}
                accent={report.stats.maxConsecutiveLosses >= 4 ? 'negative' : undefined}
                sub={`Max Win Streak: ${report.stats.maxConsecutiveWins}`}
              />
              <StatTile
                label="Avg Holding Time"
                value={
                  report.stats.avgHoldingMinutes != null
                    ? report.stats.avgHoldingMinutes >= 60
                      ? `${(report.stats.avgHoldingMinutes / 60).toFixed(1)}h`
                      : `${report.stats.avgHoldingMinutes.toFixed(0)}m`
                    : 'Unavailable'
                }
                sub={report.stats.stopLossCoveragePct != null ? `SL Coverage: ${report.stats.stopLossCoveragePct}%` : 'No SL column'}
              />
              <StatTile
                label="Best Instrument"
                value={report.stats.bestSymbol ? report.stats.bestSymbol.symbol : 'N/A'}
                accent="positive"
                sub={report.stats.bestSymbol ? `+${report.stats.bestSymbol.netPnl.toFixed(2)} (${report.stats.bestSymbol.winRate}% WR)` : '—'}
              />
              <StatTile
                label="Worst Instrument"
                value={report.stats.worstSymbol ? report.stats.worstSymbol.symbol : 'N/A'}
                accent="negative"
                sub={report.stats.worstSymbol ? `${report.stats.worstSymbol.netPnl.toFixed(2)} (${report.stats.worstSymbol.winRate}% WR)` : '—'}
              />
            </div>
          </div>

          {/* Advanced P&L Analytics Dashboard (9 KPIs + 8 Charts including Donut + Date Filters) */}
          {csvPnlAnalytics && (
            <PnlAnalyticsPanel
              analytics={csvPnlAnalytics}
              range={pnlRange}
              customFrom={customFrom}
              customTo={customTo}
              onRangeChange={setPnlRange}
              onCustomDateChange={(f, t) => {
                setCustomFrom(f);
                setCustomTo(t);
              }}
              title="Uploaded CSV Profit & Loss Analytics"
            />
          )}

          {/* Weekday Activity Distribution (Preserved Behavioral Insight Chart) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Trading Activity Distribution by Weekday</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Trade count per weekday across the full uploaded log to expose overtrading days
              </p>
            </div>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={report.stats.activityByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="trades" name="Trades Executed" fill="#6366F1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Structured AI Coaching Feedback Report */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                AI Trading Behaviour &amp; Prevention Feedback Report
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Every finding below is strictly grounded in your verified CSV trade statistics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FeedbackList title="Strengths" items={report.aiFeedback.strengths} tone="positive" />
              <FeedbackList title="Weaknesses" items={report.aiFeedback.weaknesses} tone="negative" />
              <FeedbackList title="Detected Trading Mistakes" items={report.aiFeedback.detectedMistakes} tone="warning" />
              <FeedbackList title="Identified Risk Factors" items={report.aiFeedback.riskFactors} tone="negative" />
              <FeedbackList title="Preventive Recommendations" items={report.aiFeedback.preventiveRecommendations} tone="neutral" />
              <FeedbackList title="Actionable Suggestions for Future Trading" items={report.aiFeedback.actionableSuggestions} tone="positive" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MapSelect: React.FC<{
  label: string;
  value: string;
  headers: string[];
  onChange: (val: string) => void;
}> = ({ label, value, headers, onChange }) => (
  <div className="space-y-1">
    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
    >
      <option value="">-- Not Mapped --</option>
      {headers.map((h) => (
        <option key={h} value={h}>
          {h}
        </option>
      ))}
    </select>
  </div>
);

const StatTile: React.FC<{
  label: string;
  value: string;
  sub: string;
  accent?: 'positive' | 'negative';
}> = ({ label, value, sub, accent }) => (
  <div className="space-y-1">
    <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    <div
      className={`text-base font-bold font-mono tabular-nums ${
        accent === 'positive'
          ? 'text-emerald-600 dark:text-emerald-400'
          : accent === 'negative'
            ? 'text-red-600 dark:text-red-400'
            : 'text-slate-900 dark:text-white'
      }`}
    >
      {value}
    </div>
    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{sub}</div>
  </div>
);

const FeedbackList: React.FC<{
  title: string;
  items: string[];
  tone: 'positive' | 'negative' | 'warning' | 'neutral';
}> = ({ title, items, tone }) => (
  <div className="space-y-2.5">
    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
    {items && items.length > 0 ? (
      <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            {tone === 'positive' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />}
            {tone === 'negative' && <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />}
            {tone === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />}
            {tone === 'neutral' && <span className="text-sky-500 font-bold">·</span>}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-xs text-slate-500 dark:text-slate-400">None flagged for this dataset.</p>
    )}
  </div>
);
