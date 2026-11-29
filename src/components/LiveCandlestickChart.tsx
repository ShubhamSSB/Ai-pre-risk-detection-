import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  HistogramSeries,
  createSeriesMarkers,
  LineStyle,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  ShieldAlert,
  BarChart3,
  AlertTriangle,
  Radio,
} from 'lucide-react';
import type { CandlePoint, ChartDataResponse, RiskChartHighlight } from '../types';

export interface ChartTradeOverlay {
  entryPrice?: number | null;
  stopLoss?: number | null;
  takeProfit?: number | null;
  direction?: 'BUY' | 'SELL';
  labelPrefix?: string;
}

export interface ChartSignalMarker {
  timeSec: number;
  side: 'BUY' | 'SELL' | 'AI_LONG' | 'AI_SHORT' | 'AI_WAIT';
  label: string;
}

interface LiveCandlestickChartProps {
  chartData: ChartDataResponse | null;
  loading?: boolean;
  error?: string | null;
  timeframe: string;
  onTimeframeChange?: (tf: string) => void;
  onRefresh?: () => void;
  autoRefresh?: boolean;
  onToggleAutoRefresh?: (enabled: boolean) => void;
  defaultViewMode?: 'normal' | 'risk';
  tradeOverlay?: ChartTradeOverlay | null;
  signalMarkers?: ChartSignalMarker[];
  extraRiskLines?: Array<{ price: number; label: string; color: string; style?: 'dashed' | 'dotted' | 'solid' }>;
  height?: number;
}

const ALL_TIMEFRAMES = [
  { id: '1m', label: '1m' },
  { id: '5m', label: '5m' },
  { id: '15m', label: '15m' },
  { id: '30m', label: '30m' },
  { id: '1h', label: '1H' },
  { id: '4h', label: '4H' },
  { id: '1d', label: '1D' },
  { id: '1wk', label: '1W' },
];

type IndicatorKey = 'ema20' | 'ema50' | 'ema200' | 'sma20' | 'bb' | 'vwap' | 'volume' | 'rsi' | 'macd';

const INDICATOR_OPTIONS: Array<{ key: IndicatorKey; label: string; color: string }> = [
  { key: 'ema20', label: 'EMA 20', color: '#F59E0B' },
  { key: 'ema50', label: 'EMA 50', color: '#8B5CF6' },
  { key: 'ema200', label: 'EMA 200', color: '#EC4899' },
  { key: 'sma20', label: 'SMA 20', color: '#06B6D4' },
  { key: 'bb', label: 'Bollinger', color: '#64748B' },
  { key: 'vwap', label: 'VWAP', color: '#0EA5E9' },
  { key: 'volume', label: 'Volume', color: '#22C55E' },
  { key: 'rsi', label: 'RSI (14)', color: '#A855F7' },
  { key: 'macd', label: 'MACD', color: '#38BDF8' },
];

function formatPrice(val: number | null | undefined): string {
  if (val == null || !Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  if (abs < 10) return val.toFixed(5);
  if (abs < 200) return val.toFixed(3);
  return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const LiveCandlestickChart: React.FC<LiveCandlestickChartProps> = ({
  chartData,
  loading = false,
  error = null,
  timeframe,
  onTimeframeChange,
  onRefresh,
  autoRefresh = false,
  onToggleAutoRefresh,
  defaultViewMode = 'normal',
  tradeOverlay = null,
  signalMarkers = [],
  extraRiskLines = [],
  height = 410,
}) => {
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const rsiContainerRef = useRef<HTMLDivElement>(null);
  const macdContainerRef = useRef<HTMLDivElement>(null);
  const mainChartRef = useRef<IChartApi | null>(null);

  const [viewMode, setViewMode] = useState<'normal' | 'risk'>(defaultViewMode);
  const [chartStyle, setChartStyle] = useState<'candlestick' | 'line' | 'area'>('candlestick');
  const [selectedHighlight, setSelectedHighlight] = useState<RiskChartHighlight | null>(null);
  const [hoveredCandle, setHoveredCandle] = useState<CandlePoint | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true
  );

  const [indicators, setIndicators] = useState<Record<IndicatorKey, boolean>>({
    ema20: true,
    ema50: true,
    ema200: false,
    sma20: false,
    bb: false,
    vwap: false,
    volume: true,
    rsi: false,
    macd: false,
  });

  useEffect(() => {
    setViewMode(defaultViewMode);
  }, [defaultViewMode]);

  // Observe Tailwind dark class changes on <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Optional live polling refresh
  useEffect(() => {
    if (!autoRefresh || !onRefresh) return;
    const id = window.setInterval(() => {
      onRefresh();
    }, 12000);
    return () => window.clearInterval(id);
  }, [autoRefresh, onRefresh]);

  const candles = useMemo(() => {
    if (!chartData?.candles) return [];
    const seen = new Set<number>();
    const out: CandlePoint[] = [];
    for (const c of chartData.candles) {
      if (!Number.isFinite(c.timeSec) || seen.has(c.timeSec)) continue;
      seen.add(c.timeSec);
      out.push(c);
    }
    return out.sort((a, b) => a.timeSec - b.timeSec);
  }, [chartData]);

  const candleByTime = useMemo(() => {
    const map = new Map<number, CandlePoint>();
    for (const c of candles) map.set(c.timeSec, c);
    return map;
  }, [candles]);

  const latestCandle = candles.length > 0 ? candles[candles.length - 1] : null;
  const activeReadout = hoveredCandle || latestCandle;

  // Build and manage Lightweight Charts v5 instances
  useEffect(() => {
    const container = mainContainerRef.current;
    if (!container || candles.length === 0) return;

    const bgColor = isDark ? '#0B111E' : '#FFFFFF';
    const textColor = isDark ? '#94A3B8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(148, 163, 184, 0.18)';
    const borderColor = isDark ? '#1E293B' : '#E2E8F0';

    const chart = createChart(container, {
      width: container.clientWidth,
      height,
      layout: {
        background: { color: bgColor },
        textColor,
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: gridColor },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor,
        scaleMargins: {
          top: 0.08,
          bottom: indicators.volume && chartData?.technical.volumeAvailable ? 0.22 : 0.08,
        },
      },
      timeScale: {
        borderColor,
        timeVisible: ['1m', '5m', '15m', '30m', '1h', '4h'].includes(timeframe),
        secondsVisible: false,
      },
    });

    mainChartRef.current = chart;

    let primarySeries: ISeriesApi<'Candlestick'> | ISeriesApi<'Line'> | ISeriesApi<'Area'>;
    if (chartStyle === 'line') {
      const s = chart.addSeries(LineSeries, {
        color: '#0EA5E9',
        lineWidth: 2,
      });
      s.setData(candles.map((c) => ({ time: c.timeSec as UTCTimestamp, value: c.close })));
      primarySeries = s;
    } else if (chartStyle === 'area') {
      const s = chart.addSeries(AreaSeries, {
        lineColor: '#0EA5E9',
        topColor: 'rgba(14, 165, 233, 0.34)',
        bottomColor: 'rgba(14, 165, 233, 0.02)',
        lineWidth: 2,
      });
      s.setData(candles.map((c) => ({ time: c.timeSec as UTCTimestamp, value: c.close })));
      primarySeries = s;
    } else {
      const s = chart.addSeries(CandlestickSeries, {
        upColor: '#10B981',
        downColor: '#EF4444',
        borderVisible: false,
        wickUpColor: '#10B981',
        wickDownColor: '#EF4444',
      });
      s.setData(
        candles.map((c) => ({
          time: c.timeSec as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
      primarySeries = s;
    }
    const candleSeries = primarySeries;

    // Volume histogram overlay on bottom scale
    if (indicators.volume && chartData?.technical.volumeAvailable) {
      const volSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: 'volume',
      });
      chart.priceScale('volume').applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 },
      });
      volSeries.setData(
        candles.map((c) => ({
          time: c.timeSec as UTCTimestamp,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(16, 185, 129, 0.32)' : 'rgba(239, 68, 68, 0.32)',
        }))
      );
    }

    const addLineOverlay = (
      selector: (c: CandlePoint) => number | null,
      color: string,
      lineWidth: 1 | 2 = 1,
      lineStyle: LineStyle = LineStyle.Solid
    ) => {
      const pts = candles
        .map((c) => {
          const val = selector(c);
          return val != null && Number.isFinite(val) ? { time: c.timeSec as UTCTimestamp, value: val } : null;
        })
        .filter((x): x is { time: UTCTimestamp; value: number } => x !== null);
      if (pts.length === 0) return;
      const s = chart.addSeries(LineSeries, {
        color,
        lineWidth,
        lineStyle,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      s.setData(pts);
    };

    if (indicators.ema20) addLineOverlay((c) => c.ema20, '#F59E0B', 2);
    if (indicators.ema50) addLineOverlay((c) => c.ema50, '#8B5CF6', 2);
    if (indicators.ema200) addLineOverlay((c) => c.ema200, '#EC4899', 2);
    if (indicators.sma20) addLineOverlay((c) => c.sma20, '#06B6D4', 1, LineStyle.Dotted);
    if (indicators.bb) {
      addLineOverlay((c) => c.bbUpper, '#64748B', 1, LineStyle.Dashed);
      addLineOverlay((c) => c.bbLower, '#64748B', 1, LineStyle.Dashed);
    }
    if (indicators.vwap) addLineOverlay((c) => c.vwap, '#0EA5E9', 2, LineStyle.Dashed);

    // Price lines: Entry, Stop-Loss, Take-Profit
    if (tradeOverlay?.entryPrice && Number.isFinite(tradeOverlay.entryPrice)) {
      candleSeries.createPriceLine({
        price: tradeOverlay.entryPrice,
        color: '#0EA5E9',
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        axisLabelVisible: true,
        title: `${tradeOverlay.labelPrefix || ''}ENTRY ${tradeOverlay.direction || ''}`.trim(),
      });
    }
    if (tradeOverlay?.stopLoss && Number.isFinite(tradeOverlay.stopLoss)) {
      candleSeries.createPriceLine({
        price: tradeOverlay.stopLoss,
        color: '#EF4444',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `${tradeOverlay.labelPrefix || ''}STOP-LOSS`.trim(),
      });
    }
    if (tradeOverlay?.takeProfit && Number.isFinite(tradeOverlay.takeProfit)) {
      candleSeries.createPriceLine({
        price: tradeOverlay.takeProfit,
        color: '#10B981',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `${tradeOverlay.labelPrefix || ''}TAKE-PROFIT`.trim(),
      });
    }

    // Risk-Analysis Chart View Overlays: Support/Resistance + Drawdown Warning + Extra Risk Lines
    if (viewMode === 'risk' && chartData) {
      const s1 = chartData.technical.supportLevels[0];
      const s2 = chartData.technical.supportLevels[1];
      const r1 = chartData.technical.resistanceLevels[0];
      const r2 = chartData.technical.resistanceLevels[1];

      if (s1) {
        candleSeries.createPriceLine({
          price: s1,
          color: '#10B981',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: true,
          title: 'SUPPORT S1',
        });
      }
      if (s2) {
        candleSeries.createPriceLine({
          price: s2,
          color: '#059669',
          lineWidth: 1,
          lineStyle: LineStyle.Dotted,
          axisLabelVisible: true,
          title: 'DRAWDOWN SUPPORT S2',
        });
      }
      if (r1) {
        candleSeries.createPriceLine({
          price: r1,
          color: '#F97316',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: true,
          title: 'RESISTANCE R1',
        });
      }
      if (r2) {
        candleSeries.createPriceLine({
          price: r2,
          color: '#DC2626',
          lineWidth: 1,
          lineStyle: LineStyle.Dotted,
          axisLabelVisible: true,
          title: 'RISKY CEILING R2',
        });
      }
      for (const rl of extraRiskLines) {
        if (!Number.isFinite(rl.price)) continue;
        candleSeries.createPriceLine({
          price: rl.price,
          color: rl.color,
          lineWidth: 1,
          lineStyle:
            rl.style === 'solid'
              ? LineStyle.Solid
              : rl.style === 'dotted'
                ? LineStyle.Dotted
                : LineStyle.Dashed,
          axisLabelVisible: true,
          title: rl.label,
        });
      }
    }

    // Build series markers (Buy/Sell, AI signals, and Risk Highlight markers in Risk View)
    const markers: SeriesMarker<Time>[] = [];
    const validTimes = new Set(candles.map((c) => c.timeSec));
    const snapToNearestCandleTime = (ts: number): number | null => {
      if (validTimes.has(ts)) return ts;
      if (candles.length === 0) return null;
      let best = candles[candles.length - 1].timeSec;
      let bestDiff = Math.abs(best - ts);
      for (const c of candles) {
        const d = Math.abs(c.timeSec - ts);
        if (d < bestDiff) {
          bestDiff = d;
          best = c.timeSec;
        }
      }
      return best;
    };

    for (const sm of signalMarkers) {
      const snapped = snapToNearestCandleTime(sm.timeSec);
      if (snapped == null) continue;
      if (sm.side === 'BUY' || sm.side === 'AI_LONG') {
        markers.push({
          time: snapped as UTCTimestamp,
          position: 'belowBar',
          color: '#10B981',
          shape: 'arrowUp',
          text: sm.label,
        });
      } else if (sm.side === 'SELL' || sm.side === 'AI_SHORT') {
        markers.push({
          time: snapped as UTCTimestamp,
          position: 'aboveBar',
          color: '#EF4444',
          shape: 'arrowDown',
          text: sm.label,
        });
      } else {
        markers.push({
          time: snapped as UTCTimestamp,
          position: 'aboveBar',
          color: '#F59E0B',
          shape: 'circle',
          text: sm.label,
        });
      }
    }

    if (viewMode === 'risk' && chartData?.riskHighlights) {
      for (const rh of chartData.riskHighlights) {
        const snapped = snapToNearestCandleTime(rh.timeSec);
        if (snapped == null) continue;
        const color =
          rh.type === 'SUDDEN_MOVE'
            ? '#EF4444'
            : rh.type === 'HIGH_VOLATILITY'
              ? '#F97316'
              : rh.type === 'RISKY_ENTRY'
                ? '#EAB308'
                : '#38BDF8';
        markers.push({
          time: snapped as UTCTimestamp,
          position: rh.type === 'SUPPORT_TEST' ? 'belowBar' : 'aboveBar',
          color,
          shape: 'circle',
          text:
            rh.type === 'SUDDEN_MOVE'
              ? 'SHOCK'
              : rh.type === 'HIGH_VOLATILITY'
                ? 'VOL'
                : rh.type === 'RISKY_ENTRY'
                  ? 'RISKY'
                  : rh.type === 'RESISTANCE_TEST'
                    ? 'RES'
                    : 'SUP',
        });
      }
    }

    if (markers.length > 0) {
      markers.sort((a, b) => Number(a.time) - Number(b.time));
      createSeriesMarkers(candleSeries, markers);
    }

    // Crosshair hover readout
    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        setHoveredCandle(null);
        return;
      }
      const match = candleByTime.get(Number(param.time));
      setHoveredCandle(match || null);
    });

    chart.timeScale().fitContent();

    // Optional RSI Sub-Pane
    let rsiChart: IChartApi | null = null;
    if (indicators.rsi && rsiContainerRef.current) {
      rsiChart = createChart(rsiContainerRef.current, {
        width: rsiContainerRef.current.clientWidth,
        height: 115,
        layout: { background: { color: bgColor }, textColor, fontSize: 10 },
        grid: { vertLines: { color: gridColor }, horzLines: { color: gridColor } },
        rightPriceScale: { borderColor },
        timeScale: { borderColor, visible: !indicators.macd },
      });
      const rsiSeries = rsiChart.addSeries(LineSeries, {
        color: '#A855F7',
        lineWidth: 2,
        priceLineVisible: false,
      });
      const rsiData = candles
        .filter((c) => c.rsi != null)
        .map((c) => ({ time: c.timeSec as UTCTimestamp, value: c.rsi! }));
      rsiSeries.setData(rsiData);
      rsiSeries.createPriceLine({ price: 70, color: '#EF4444', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: '70 OB' });
      rsiSeries.createPriceLine({ price: 30, color: '#10B981', lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: '30 OS' });
      rsiChart.timeScale().fitContent();
    }

    // Optional MACD Sub-Pane
    let macdChart: IChartApi | null = null;
    if (indicators.macd && macdContainerRef.current) {
      macdChart = createChart(macdContainerRef.current, {
        width: macdContainerRef.current.clientWidth,
        height: 120,
        layout: { background: { color: bgColor }, textColor, fontSize: 10 },
        grid: { vertLines: { color: gridColor }, horzLines: { color: gridColor } },
        rightPriceScale: { borderColor },
        timeScale: { borderColor, visible: true },
      });
      const histSeries = macdChart.addSeries(HistogramSeries, { priceLineVisible: false });
      histSeries.setData(
        candles
          .filter((c) => c.macdHistogram != null)
          .map((c) => ({
            time: c.timeSec as UTCTimestamp,
            value: c.macdHistogram!,
            color: (c.macdHistogram || 0) >= 0 ? 'rgba(16,185,129,0.55)' : 'rgba(239,68,68,0.55)',
          }))
      );
      const macdLineSeries = macdChart.addSeries(LineSeries, { color: '#38BDF8', lineWidth: 2, priceLineVisible: false });
      macdLineSeries.setData(
        candles
          .filter((c) => c.macdLine != null)
          .map((c) => ({ time: c.timeSec as UTCTimestamp, value: c.macdLine! }))
      );
      const sigLineSeries: ISeriesApi<'Line'> = macdChart.addSeries(LineSeries, { color: '#F59E0B', lineWidth: 1, priceLineVisible: false });
      sigLineSeries.setData(
        candles
          .filter((c) => c.macdSignal != null)
          .map((c) => ({ time: c.timeSec as UTCTimestamp, value: c.macdSignal! }))
      );
      macdChart.timeScale().fitContent();
    }

    // Sync time scales across main + sub-panes
    const syncRange = () => {
      const range = chart.timeScale().getVisibleLogicalRange();
      if (!range) return;
      if (rsiChart) rsiChart.timeScale().setVisibleLogicalRange(range);
      if (macdChart) macdChart.timeScale().setVisibleLogicalRange(range);
    };
    chart.timeScale().subscribeVisibleLogicalRangeChange(syncRange);

    const resizeObserver = new ResizeObserver(() => {
      if (mainContainerRef.current) {
        chart.applyOptions({ width: mainContainerRef.current.clientWidth });
      }
      if (rsiChart && rsiContainerRef.current) {
        rsiChart.applyOptions({ width: rsiContainerRef.current.clientWidth });
      }
      if (macdChart && macdContainerRef.current) {
        macdChart.applyOptions({ width: macdContainerRef.current.clientWidth });
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      rsiChart?.remove();
      macdChart?.remove();
      mainChartRef.current = null;
    };
  }, [candles, chartData, isDark, indicators, viewMode, chartStyle, timeframe, tradeOverlay, signalMarkers, extraRiskLines, height, candleByTime]);

  const handleZoom = (factor: number) => {
    const chart = mainChartRef.current;
    if (!chart) return;
    const range = chart.timeScale().getVisibleLogicalRange();
    if (!range) return;
    const center = (range.from + range.to) / 2;
    const halfSpan = Math.max(8, ((range.to - range.from) / 2) * factor);
    chart.timeScale().setVisibleLogicalRange({
      from: center - halfSpan,
      to: center + halfSpan,
    });
  };

  const handleFitContent = () => {
    mainChartRef.current?.timeScale().fitContent();
  };

  const toggleIndicator = (key: IndicatorKey) => {
    setIndicators((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const feedLabelColor =
    chartData?.feedType === 'LIVE'
      ? 'text-emerald-600 dark:text-emerald-400'
      : chartData?.feedType === 'DELAYED'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-slate-500 dark:text-slate-400';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
      {/* Top Toolbar: Instrument Info + Feed Status + View Mode Toggle */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {chartData?.displayName || 'Market Chart'}
            </span>
            {chartData?.quoteCurrency && (
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                ({chartData.quoteCurrency} · {chartData.exchange})
              </span>
            )}
          </div>
          {chartData && (
            <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {formatPrice(chartData.technical.currentPrice)}
              </span>
              <span
                className={
                  chartData.technical.priceChangePercent >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }
              >
                {chartData.technical.priceChangePercent >= 0 ? '+' : ''}
                {chartData.technical.priceChangePercent}%
              </span>
              <span className="text-slate-400">·</span>
              <span className={`font-semibold ${feedLabelColor}`}>
                {chartData.feedType} ({chartData.dataSource})
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chart Style Switcher: Candlestick / Line / Area */}
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900">
            {(
              [
                { id: 'candlestick', label: 'Candles' },
                { id: 'line', label: 'Line' },
                { id: 'area', label: 'Area' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChartStyle(opt.id)}
                className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartStyle === opt.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Normal Chart vs Risk-Analysis Chart View Toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('normal')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'normal'
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Normal View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('risk')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'risk'
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Risk View
            </button>
          </div>

          {onToggleAutoRefresh && (
            <button
              type="button"
              onClick={() => onToggleAutoRefresh(!autoRefresh)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                autoRefresh
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Toggle automatic market feed refresh every 12 seconds"
            >
              <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse' : ''}`} />
              {autoRefresh ? 'Auto-Sync ON' : 'Auto-Sync'}
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Refresh market candles"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Second Toolbar: 8 Timeframes + Technical Indicator Toggles + Zoom Controls */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 overflow-x-auto">
          {ALL_TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              disabled={!onTimeframeChange}
              onClick={() => onTimeframeChange?.(tf.id)}
              className={`px-2 py-1 rounded font-mono font-semibold transition-colors whitespace-nowrap ${
                timeframe === tf.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {INDICATOR_OPTIONS.map((ind) => {
            const active = indicators[ind.key];
            return (
              <button
                key={ind.key}
                type="button"
                onClick={() => toggleIndicator(ind.key)}
                className={`px-2 py-1 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-sky-500/60 bg-sky-500/10 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                  style={{ backgroundColor: active ? ind.color : '#64748B' }}
                />
                {ind.label}
              </button>
            );
          })}

          <div className="flex items-center gap-1 pl-2 ml-1 border-l border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleZoom(0.75)}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.35)}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFitContent}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              title="Reset / Fit Chart"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live OHLCV Crosshair Readout Bar */}
      {activeReadout && (
        <div className="px-4 py-1.5 border-b border-slate-100 dark:border-slate-800/70 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400 bg-white dark:bg-[#0B111E]">
          <span className="text-slate-500">{activeReadout.label}</span>
          <span>O <strong className="text-slate-900 dark:text-slate-100">{formatPrice(activeReadout.open)}</strong></span>
          <span>H <strong className="text-emerald-600 dark:text-emerald-400">{formatPrice(activeReadout.high)}</strong></span>
          <span>L <strong className="text-red-600 dark:text-red-400">{formatPrice(activeReadout.low)}</strong></span>
          <span>C <strong className="text-slate-900 dark:text-slate-100">{formatPrice(activeReadout.close)}</strong></span>
          {activeReadout.volume > 0 && (
            <span>Vol <strong className="text-slate-800 dark:text-slate-200">{activeReadout.volume.toLocaleString()}</strong></span>
          )}
          {activeReadout.rsi != null && (
            <span>RSI <strong className="text-purple-500">{activeReadout.rsi}</strong></span>
          )}
          {activeReadout.atrPctBar != null && (
            <span>Range <strong className="text-amber-500">{activeReadout.atrPctBar}%</strong></span>
          )}
          {activeReadout.riskNote && (
            <span className="text-orange-600 dark:text-orange-400 font-sans font-medium">
              {activeReadout.riskNote}
            </span>
          )}
        </div>
      )}

      {/* Main Chart Canvas Area */}
      {error ? (
        <div className="p-8 text-center space-y-2 text-sm text-red-600 dark:text-red-400">
          <AlertTriangle className="w-6 h-6 mx-auto" />
          <div className="font-semibold">Market Feed Unavailable</div>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">{error}</p>
        </div>
      ) : loading && candles.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 text-xs text-slate-500" style={{ height }}>
          <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading authentic OHLCV candles...</span>
        </div>
      ) : candles.length === 0 ? (
        <div className="flex items-center justify-center text-xs text-slate-500" style={{ height }}>
          Select an asset to load its interactive candlestick chart.
        </div>
      ) : (
        <div className="relative bg-white dark:bg-[#0B111E]">
          <div ref={mainContainerRef} className="w-full" />
          {indicators.rsi && (
            <div className="border-t border-slate-200 dark:border-slate-800 relative">
              <div className="absolute left-3 top-1 z-10 text-[10px] font-mono font-semibold text-purple-500 pointer-events-none">
                RSI (14) · Overbought 70 / Oversold 30
              </div>
              <div ref={rsiContainerRef} className="w-full" />
            </div>
          )}
          {indicators.macd && (
            <div className="border-t border-slate-200 dark:border-slate-800 relative">
              <div className="absolute left-3 top-1 z-10 text-[10px] font-mono font-semibold text-sky-500 pointer-events-none">
                MACD (12, 26, 9) · Line (Sky) / Signal (Amber)
              </div>
              <div ref={macdContainerRef} className="w-full" />
            </div>
          )}
        </div>
      )}

      {/* Risk-Analysis View Interactive Zone Explanations */}
      {viewMode === 'risk' && chartData && (
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-orange-50/40 dark:bg-orange-950/15 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-orange-700 dark:text-orange-400">
              <ShieldAlert className="w-4 h-4" />
              <span>AI Risk-Analysis Chart Overlays ({chartData.riskHighlights.length} zones detected)</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              S1 {formatPrice(chartData.technical.supportLevels[0])} · R1 {formatPrice(chartData.technical.resistanceLevels[0])} · ATR {chartData.technical.atrPct ?? 'N/A'}%
            </span>
          </div>

          {chartData.riskHighlights.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-2">
                {chartData.riskHighlights.slice(0, 8).map((rh, idx) => {
                  const active = selectedHighlight?.timeSec === rh.timeSec && selectedHighlight?.type === rh.type;
                  return (
                    <button
                      key={`${rh.timeSec}-${rh.type}-${idx}`}
                      type="button"
                      onClick={() => setSelectedHighlight(active ? null : rh)}
                      className={`text-left px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                        active
                          ? 'border-orange-500 bg-orange-500/15 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:border-orange-400'
                      }`}
                    >
                      <span className="font-semibold">{rh.title}</span>
                      <span className="ml-2 font-mono text-[11px] text-slate-500">
                        {rh.label} @ {formatPrice(rh.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedHighlight ? (
                <div className="rounded-lg border border-orange-300 dark:border-orange-900/70 bg-white dark:bg-[#111827] p-3 text-xs space-y-1">
                  <div className="font-bold text-orange-700 dark:text-orange-400">
                    {selectedHighlight.title} · {selectedHighlight.label} ({formatPrice(selectedHighlight.price)})
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedHighlight.explanation}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click any highlighted risk zone above to inspect why the candle or price level carries elevated volatility, whipsaw, or stop-out risk.
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              No abnormal single-candle volatility shocks or sudden price spikes detected in the currently loaded candle window. Support/Resistance and Stop-Loss reference lines remain plotted on the chart.
            </p>
          )}
        </div>
      )}

      {/* Transparent Feed Footer */}
      {chartData && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Data Source: <strong className="text-slate-700 dark:text-slate-300">{chartData.dataSource}</strong> · {chartData.dataStatus}
          </span>
          <span className="font-mono tabular-nums">
            {candles.length} bars · Updated {new Date(chartData.lastUpdated).toLocaleTimeString()}
          </span>
        </div>
      )}
    </div>
  );
};
