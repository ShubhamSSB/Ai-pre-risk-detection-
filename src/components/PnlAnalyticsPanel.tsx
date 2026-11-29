import React from 'react';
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
import { Calendar } from 'lucide-react';
import type { PnlAnalyticsData } from '../types';

export type DateRangePreset = 'today' | '7d' | '30d' | '3m' | 'all' | 'custom';

interface PnlAnalyticsPanelProps {
  analytics: PnlAnalyticsData;
  range: DateRangePreset;
  customFrom: string;
  customTo: string;
  onRangeChange: (nextRange: DateRangePreset) => void;
  onCustomDateChange: (from: string, to: string) => void;
  title?: string;
}

const RANGE_OPTIONS: Array<{ id: DateRangePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7d' },
  { id: '30d', label: 'Last 30d' },
  { id: '3m', label: 'Last 3m' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom Range' },
];

function fmtMoney(val: number, currency: string, signed = false): string {
  const sym = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : `${currency} `;
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const abs = Math.abs(val);
  return `${sign}${sym}${abs.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const PnlAnalyticsPanel: React.FC<PnlAnalyticsPanelProps> = ({
  analytics,
  range,
  customFrom,
  customTo,
  onRangeChange,
  onCustomDateChange,
  title = 'Profit & Loss Analytics Dashboard',
}) => {
  const ccy = analytics.currency || 'INR';
  const hasTrades = analytics.totalTrades > 0 || analytics.unrealizedPnl !== 0;

  const donutColors = ['#10B981', '#EF4444'];
  const donutData =
    analytics.profitVsLossDonut.some((d) => d.value > 0)
      ? analytics.profitVsLossDonut
      : [
          { name: 'Total Profit', value: 0 },
          { name: 'Total Loss', value: 0 },
        ];

  return (
    <div className="space-y-6">
      {/* Header & Date Filter Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              Data Source: {analytics.sourceLabel}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onRangeChange(opt.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  range === opt.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {range === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            <Calendar className="w-4 h-4 text-slate-400" />
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              From
              <input
                type="date"
                value={customFrom}
                onChange={(e) => onCustomDateChange(e.target.value, customTo)}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-1 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              To
              <input
                type="date"
                value={customTo}
                onChange={(e) => onCustomDateChange(customFrom, e.target.value)}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-1 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
          </div>
        )}

        {/* 9 Required P&L Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <KpiBox label="Total Profit" value={fmtMoney(analytics.totalProfit, ccy, true)} tone="positive" />
          <KpiBox label="Total Loss" value={fmtMoney(-analytics.totalLoss, ccy, true)} tone="negative" />
          <KpiBox
            label="Net P&L"
            value={fmtMoney(analytics.netPnl, ccy, true)}
            tone={analytics.netPnl >= 0 ? 'positive' : 'negative'}
            sub={`Charges: ${fmtMoney(analytics.totalCharges, ccy)}`}
          />
          <KpiBox
            label="Realized P&L"
            value={fmtMoney(analytics.realizedPnl, ccy, true)}
            tone={analytics.realizedPnl >= 0 ? 'positive' : 'negative'}
            sub={`${analytics.totalTrades} closed trades`}
          />
          <KpiBox
            label="Unrealized P&L"
            value={fmtMoney(analytics.unrealizedPnl, ccy, true)}
            tone={analytics.unrealizedPnl > 0 ? 'positive' : analytics.unrealizedPnl < 0 ? 'negative' : 'neutral'}
            sub="Open positions MTM"
          />
          <KpiBox
            label="Daily P&L"
            value={fmtMoney(analytics.dailyPnl, ccy, true)}
            tone={analytics.dailyPnl >= 0 ? 'positive' : 'negative'}
          />
          <KpiBox
            label="Weekly P&L"
            value={fmtMoney(analytics.weeklyPnl, ccy, true)}
            tone={analytics.weeklyPnl >= 0 ? 'positive' : 'negative'}
          />
          <KpiBox
            label="Monthly P&L"
            value={fmtMoney(analytics.monthlyPnl, ccy, true)}
            tone={analytics.monthlyPnl >= 0 ? 'positive' : 'negative'}
          />
          <KpiBox
            label="Overall Return %"
            value={`${analytics.overallReturnPct >= 0 ? '+' : ''}${analytics.overallReturnPct.toFixed(2)}%`}
            tone={analytics.overallReturnPct >= 0 ? 'positive' : 'negative'}
            sub={`Win Rate ${analytics.winRatePct.toFixed(1)}% · Max DD ${fmtMoney(analytics.maxDrawdown, ccy)}`}
          />
        </div>
      </div>

      {/* 10 Interactive P&L Analytics Charts */}
      {!hasTrades ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No trades fall inside the selected date filter for <strong>{analytics.sourceLabel}</strong>. Execute and close virtual paper trades or widen the date range to populate all 10 P&amp;L analytics charts.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Cumulative P&L Line Chart */}
          <ChartPanel title="1. Cumulative P&L Line Chart" subtitle="Chronological cumulative net profit and loss">
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={analytics.cumulativeCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={22} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" strokeDasharray="3 3" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Line type="monotone" dataKey="cumulativePnl" name="Cumulative P&L" stroke="#0EA5E9" strokeWidth={2.2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 2. Daily P&L Bar Chart */}
          <ChartPanel title="2. Daily P&L Bar Chart" subtitle="Realized net P&L grouped by trading date">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={analytics.dailyPnlSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={20} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="pnl" name="Daily P&L" radius={[3, 3, 0, 0]}>
                  {analytics.dailyPnlSeries.map((entry, idx) => (
                    <Cell key={idx} fill={entry.pnl >= 0 ? '#10B981' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 3. Weekly P&L Chart */}
          <ChartPanel title="3. Weekly P&L Chart" subtitle="Aggregated realized return by ISO trading week">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={analytics.weeklyPnlSeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="pnl" name="Weekly P&L" radius={[3, 3, 0, 0]}>
                  {(analytics.weeklyPnlSeries || []).map((entry, idx) => (
                    <Cell key={idx} fill={entry.pnl >= 0 ? '#10B981' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 4. Monthly P&L Chart */}
          <ChartPanel title="4. Monthly P&L Chart" subtitle="Aggregated realized return by calendar month">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={analytics.monthlyPnlSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="pnl" name="Monthly P&L" radius={[3, 3, 0, 0]}>
                  {analytics.monthlyPnlSeries.map((entry, idx) => (
                    <Cell key={idx} fill={entry.pnl >= 0 ? '#0EA5E9' : '#F97316'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 5. Account Equity Curve */}
          <ChartPanel title="5. Account Equity Curve" subtitle="Virtual starting capital progression across executed trades">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={analytics.cumulativeCurve}>
                <defs>
                  <linearGradient id="pnlEquityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={22} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#94A3B8' }} width={62} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Area type="monotone" dataKey="equity" name="Account Equity" stroke="#10B981" strokeWidth={2} fill="url(#pnlEquityGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 6. Drawdown Chart */}
          <ChartPanel title="6. Drawdown Chart" subtitle="Peak-to-trough virtual capital decline">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={analytics.cumulativeCurve}>
                <defs>
                  <linearGradient id="pnlDdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={22} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" strokeWidth={2} fill="url(#pnlDdGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 7. Winning vs Losing Trades Donut Chart */}
          <ChartPanel title="7. Winning vs Losing Trades Donut Chart" subtitle="Gross profit captured vs gross losses incurred">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {donutData.map((_, idx) => (
                    <Cell key={idx} fill={donutColors[idx % donutColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 8. Asset-Wise P&L Comparison */}
          <ChartPanel title="8. Asset-Wise P&L Comparison" subtitle="Net realized profit or loss per financial instrument">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={analytics.assetWisePnl}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="pnl" name="Asset P&L" radius={[3, 3, 0, 0]}>
                  {analytics.assetWisePnl.map((entry, idx) => (
                    <Cell key={idx} fill={entry.pnl >= 0 ? '#10B981' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 9. Trade Duration Distribution */}
          <ChartPanel title="9. Trade Duration Distribution" subtitle="Count of completed simulated trades by holding period">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={analytics.tradeDurationBuckets || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="bucket" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="count" name="Trades" fill="#8B5CF6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 10. Win-Rate Trend */}
          <ChartPanel title="10. Win-Rate Trend (%)" subtitle="Rolling cumulative win rate progression across trades">
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={analytics.winRateTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="tradeIndex" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} />
                <ReferenceLine y={50} stroke="#64748B" strokeDasharray="3 3" />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                <Line type="monotone" dataKey="winRatePct" name="Win Rate %" stroke="#F59E0B" strokeWidth={2.2} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>
      )}
    </div>
  );
};

const KpiBox: React.FC<{
  label: string;
  value: string;
  sub?: string;
  tone?: 'positive' | 'negative' | 'neutral';
}> = ({ label, value, sub, tone = 'neutral' }) => (
  <div className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0D1320] px-3.5 py-2.5 space-y-0.5">
    <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
    <div
      className={`text-sm font-bold font-mono tabular-nums ${
        tone === 'positive'
          ? 'text-emerald-600 dark:text-emerald-400'
          : tone === 'negative'
            ? 'text-red-600 dark:text-red-400'
            : 'text-slate-900 dark:text-white'
      }`}
    >
      {value}
    </div>
    {sub && <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{sub}</div>}
  </div>
);

const ChartPanel: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-2.5">
    <div>
      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h4>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </div>
);
