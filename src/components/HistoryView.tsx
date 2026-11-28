import React, { useEffect, useState } from 'react';
import { Trash2, ExternalLink, Search, TrendingUp, ShieldAlert, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../utils/api';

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

interface HistoryViewProps {
  onOpenReport: (type: 'market' | 'risk' | 'csv', id: number) => void;
}

type HistoryFilter = 'all' | 'market' | 'risk' | 'csv';

export const HistoryView: React.FC<HistoryViewProps> = ({ onOpenReport }) => {
  const [data, setData] = useState<HistoryPayload>({ market: [], risk: [], csv: [] });
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<HistoryPayload>('/api/history');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analysis history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (type: 'market' | 'risk' | 'csv', id: number) => {
    const key = `${type}-${id}`;
    setDeletingKey(key);
    setError(null);
    try {
      await apiRequest(`/api/history/${type}/${id}`, { method: 'DELETE' });
      setData((prev) => ({
        ...prev,
        [type]: prev[type].filter((row) => row.id !== id),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete record.');
    } finally {
      setDeletingKey(null);
    }
  };

  type UnifiedRow = {
    type: 'market' | 'risk' | 'csv';
    id: number;
    title: string;
    summary: string;
    outcome: string;
    outcomeTone: 'positive' | 'negative' | 'warning' | 'neutral';
    createdAt: string;
  };

  const rows: UnifiedRow[] = [
    ...data.market.map((m) => ({
      type: 'market' as const,
      id: m.id,
      title: `${m.display_name} (${m.timeframe})`,
      summary: `AI Market Analysis · ${m.direction} · Confluence ${m.methodology_score}/100`,
      outcome: m.verdict,
      outcomeTone: (m.verdict === 'LONG' ? 'positive' : m.verdict === 'SHORT' ? 'negative' : 'warning') as
        | 'positive'
        | 'negative'
        | 'warning',
      createdAt: m.created_at,
    })),
    ...data.risk.map((r) => ({
      type: 'risk' as const,
      id: r.id,
      title: `${r.symbol} (${r.direction})`,
      summary: `Pre-Trade Risk Audit · Score ${r.overall_score}/100`,
      outcome: r.risk_category,
      outcomeTone: (r.risk_category === 'LOW RISK'
        ? 'positive'
        : r.risk_category === 'MEDIUM RISK'
          ? 'warning'
          : 'negative') as 'positive' | 'negative' | 'warning',
      createdAt: r.created_at,
    })),
    ...data.csv.map((c) => ({
      type: 'csv' as const,
      id: c.id,
      title: c.file_name,
      summary: `CSV Performance · ${c.total_trades} trades · WR ${c.win_rate_pct}% · Net ${c.net_pnl >= 0 ? '+' : ''}${c.net_pnl.toFixed(2)}`,
      outcome: c.overall_result,
      outcomeTone: (c.net_pnl >= 0 ? 'positive' : 'negative') as 'positive' | 'negative',
      createdAt: c.created_at,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const q = search.trim().toLowerCase();
  const visibleRows = rows.filter((r) => {
    if (filter !== 'all' && r.type !== filter) return false;
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q) ||
      r.outcome.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analysis History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Private archive of your market analyses, pre-trade risk assessments, and uploaded CSV trading reports.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start overflow-x-auto">
            {[
              { id: 'all' as const, label: `All (${rows.length})` },
              { id: 'market' as const, label: `Market (${data.market.length})` },
              { id: 'risk' as const, label: `Risk (${data.risk.length})` },
              { id: 'csv' as const, label: `CSV (${data.csv.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by pair, verdict, or file..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading saved analyses...</div>
        ) : visibleRows.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">No saved analyses found</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run an AI Market Analysis, Pre-Trade Risk Assessment, or CSV Upload to populate your private history.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/60 dark:bg-slate-900/40">
                  <th className="py-3 px-6">Module</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Summary</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4 text-right">Date</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {visibleRows.map((row) => {
                  const key = `${row.type}-${row.id}`;
                  return (
                    <tr key={key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-6 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {row.type === 'market' && <TrendingUp className="w-3.5 h-3.5 text-sky-500" />}
                          {row.type === 'risk' && <ShieldAlert className="w-3.5 h-3.5 text-sky-500" />}
                          {row.type === 'csv' && <FileSpreadsheet className="w-3.5 h-3.5 text-sky-500" />}
                          {row.type === 'market' ? 'Market' : row.type === 'risk' ? 'Risk' : 'CSV'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {row.title}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {row.summary}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold whitespace-nowrap">
                        <span
                          className={
                            row.outcomeTone === 'positive'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : row.outcomeTone === 'negative'
                                ? 'text-red-600 dark:text-red-400'
                                : row.outcomeTone === 'warning'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-600 dark:text-slate-300'
                          }
                        >
                          {row.outcome}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(row.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenReport(row.type, row.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            Open
                            <ExternalLink className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingKey === key}
                            onClick={() => handleDelete(row.type, row.id)}
                            aria-label={`Delete ${row.title}`}
                            className="p-1.5 text-slate-400 hover:text-red-500 disabled:opacity-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
