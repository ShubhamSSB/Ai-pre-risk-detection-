import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  FileSpreadsheet,
  CandlestickChart,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import {
  exportCleanedTradesCsv,
  exportCsvReportPdf,
  exportMarketReportPdf,
  exportRiskReportPdf,
  exportSimPerformanceReportPdf,
} from '../utils/pdfReport';
import type {
  ActiveTab,
  CsvAnalysisReport,
  MarketAnalysisReport,
  RiskAssessmentReport,
  SimPerformanceReport,
  SimSessionSummary,
} from '../types';

interface ReportsViewProps {
  onOpenSavedReport: (type: 'market' | 'risk' | 'csv', id: number) => void;
  onNavigate: (tab: ActiveTab) => void;
}

interface HistoryPayload {
  market: Array<{
    id: number;
    symbol: string;
    display_name: string;
    timeframe: string;
    verdict: string;
    direction: string;
    methodology_score: number;
    created_at: string;
  }>;
  risk: Array<{
    id: number;
    symbol: string;
    direction: string;
    overall_score: number;
    risk_category: string;
    created_at: string;
  }>;
  csv: Array<{
    id: number;
    file_name: string;
    total_trades: number;
    win_rate_pct: number;
    net_pnl: number;
    overall_result: string;
    created_at: string;
  }>;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ onOpenSavedReport, onNavigate }) => {
  const [history, setHistory] = useState<HistoryPayload>({ market: [], risk: [], csv: [] });
  const [sessions, setSessions] = useState<SimSessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [histRes, simRes] = await Promise.all([
        apiRequest<HistoryPayload>('/api/history'),
        apiRequest<{ sessions: SimSessionSummary[] }>('/api/sim/sessions'),
      ]);
      setHistory(histRes);
      setSessions(simRes.sessions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports hub.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDownloadSimPdf = async (sessionId: number) => {
    const key = `sim-${sessionId}`;
    setBusyKey(key);
    setError(null);
    try {
      const res = await apiRequest<{ report: SimPerformanceReport }>(
        `/api/sim/sessions/${sessionId}/report`
      );
      exportSimPerformanceReportPdf(res.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not export simulation PDF.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadSavedPdf = async (type: 'market' | 'risk' | 'csv', id: number, mode: 'pdf' | 'csv' = 'pdf') => {
    const key = `${type}-${id}-${mode}`;
    setBusyKey(key);
    setError(null);
    try {
      const res = await apiRequest<{ type: string; report: unknown }>(`/api/history/${type}/${id}`);
      if (type === 'market') {
        exportMarketReportPdf(res.report as MarketAnalysisReport);
      } else if (type === 'risk') {
        exportRiskReportPdf(res.report as RiskAssessmentReport);
      } else if (type === 'csv') {
        if (mode === 'csv') {
          exportCleanedTradesCsv(res.report as CsvAnalysisReport);
        } else {
          exportCsvReportPdf(res.report as CsvAnalysisReport);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not export report.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400">
            <FileText className="w-4 h-4" />
            REPORT CENTER &amp; EXPORTS
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            Downloadable Financial &amp; Risk Reports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Export PDF and cleaned CSV summaries across Paper Trading sessions, AI Risk Audits, Market Analyses, and CSV Trading Logs.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/20 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* 1. Paper Trading Simulation Reports */}
      <ReportSection
        icon={<CandlestickChart className="w-4 h-4 text-sky-500" />}
        title="1. Paper Trading Performance Reports"
        subtitle="Comprehensive virtual balance, P&L, drawdown, asset breakdown, and AI recommendation PDFs"
        actionLabel="Open Paper Trading"
        onAction={() => onNavigate('paper')}
      >
        {sessions.length === 0 ? (
          <div className="p-5 text-xs text-slate-500">No paper trading sessions found.</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {sessions.map((s) => (
              <div key={s.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    Start: {s.currency} {s.startingBalance.toLocaleString()} · Available Cash: {s.currency}{' '}
                    {s.availableCash.toLocaleString()} · Status: {s.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadSimPdf(s.id)}
                  disabled={busyKey === `sim-${s.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  {busyKey === `sim-${s.id}` ? 'Generating PDF...' : 'Download Simulation PDF'}
                </button>
              </div>
            ))}
          </div>
        )}
      </ReportSection>

      {/* 2. AI Risk Detection Reports */}
      <ReportSection
        icon={<ShieldAlert className="w-4 h-4 text-orange-500" />}
        title="2. AI Risk Detection & Audit Reports"
        subtitle="Full 13-factor risk scoring, exposure analysis, and preventive rulebooks"
        actionLabel="New Risk Audit"
        onAction={() => onNavigate('risk')}
      >
        {history.risk.length === 0 ? (
          <div className="p-5 text-xs text-slate-500">No saved risk detection audits yet.</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {history.risk.slice(0, 12).map((item) => (
              <div key={item.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {item.symbol} ({item.direction}) — {item.overall_score}/100 ({item.risk_category})
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSavedReport('risk', item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                  >
                    <ExternalLink className="w-3 h-3" /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSavedPdf('risk', item.id, 'pdf')}
                    disabled={busyKey === `risk-${item.id}-pdf`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {busyKey === `risk-${item.id}-pdf` ? 'Exporting...' : 'PDF'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ReportSection>

      {/* 3. AI Market Analysis Reports */}
      <ReportSection
        icon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
        title="3. AI Financial Market Analysis Reports"
        subtitle="Technical indicators, order flow, macro & sentiment synthesis reports"
        actionLabel="New Market Analysis"
        onAction={() => onNavigate('market')}
      >
        {history.market.length === 0 ? (
          <div className="p-5 text-xs text-slate-500">No saved market analyses yet.</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {history.market.slice(0, 12).map((item) => (
              <div key={item.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {item.display_name} ({item.timeframe}) — {item.verdict} · Score {item.methodology_score}/100
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSavedReport('market', item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                  >
                    <ExternalLink className="w-3 h-3" /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSavedPdf('market', item.id, 'pdf')}
                    disabled={busyKey === `market-${item.id}-pdf`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {busyKey === `market-${item.id}-pdf` ? 'Exporting...' : 'PDF'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ReportSection>

      {/* 4. CSV Trading Performance Reports */}
      <ReportSection
        icon={<FileSpreadsheet className="w-4 h-4 text-violet-500" />}
        title="4. CSV Trading Performance Reports"
        subtitle="Cleaned trade logs, behavioural diagnostics, and performance PDFs"
        actionLabel="Upload CSV"
        onAction={() => onNavigate('csv')}
      >
        {history.csv.length === 0 ? (
          <div className="p-5 text-xs text-slate-500">No CSV trading analyses saved yet.</div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {history.csv.slice(0, 12).map((item) => (
              <div key={item.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {item.file_name} — {item.total_trades} trades · {item.win_rate_pct.toFixed(1)}% WR · Net{' '}
                    {item.net_pnl >= 0 ? '+' : ''}
                    {item.net_pnl.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {new Date(item.created_at).toLocaleString()} · {item.overall_result}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSavedReport('csv', item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                  >
                    <ExternalLink className="w-3 h-3" /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSavedPdf('csv', item.id, 'csv')}
                    disabled={busyKey === `csv-${item.id}-csv`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                  >
                    <Download className="w-3 h-3" /> Cleaned CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSavedPdf('csv', item.id, 'pdf')}
                    disabled={busyKey === `csv-${item.id}-pdf`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {busyKey === `csv-${item.id}-pdf` ? 'Exporting...' : 'PDF'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ReportSection>
    </div>
  );
};

const ReportSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
  children: React.ReactNode;
}> = ({ icon, title, subtitle, actionLabel, onAction, children }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
    <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-900/40">
      <div className="flex items-center gap-2.5">
        {icon}
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onAction}
        className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline self-start sm:self-auto"
      >
        {actionLabel}
      </button>
    </div>
    {children}
  </div>
);
