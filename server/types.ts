export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  baseCurrency: string;
  theme: 'dark' | 'light';
  notifications: {
    riskAlerts: boolean;
    macroEvents: boolean;
    weeklySummary: boolean;
  };
  createdAt: string;
}

export type AssetGroup = 'Forex' | 'Stocks' | 'Gold' | 'Crypto';

export interface InstrumentOption {
  symbol: string;
  displayName: string;
  assetGroup: AssetGroup;
  category:
    | 'Forex Major'
    | 'Forex Minor'
    | 'Forex INR'
    | 'Gold Market'
    | 'Commodities & DXY'
    | 'Indian Index'
    | 'NSE Stock'
    | 'BSE Stock'
    | 'Crypto';
  quoteCurrency: string;
  pipSize: number;
  exchange: string;
  binanceSymbol?: string;
}

export interface CandlePoint {
  timeSec: number;
  timestamp: string;
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
  sma20: number | null;
  bbUpper: number | null;
  bbLower: number | null;
  vwap: number | null;
  rsi: number | null;
  macdLine: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
  atrPctBar: number | null;
  isHighVolatility: boolean;
  isSuddenMove: boolean;
  riskNote?: string;
}

export interface RiskChartHighlight {
  timeSec: number;
  timestamp: string;
  label: string;
  price: number;
  type: 'HIGH_VOLATILITY' | 'SUDDEN_MOVE' | 'RISKY_ENTRY' | 'SUPPORT_TEST' | 'RESISTANCE_TEST';
  title: string;
  explanation: string;
}

export interface TechnicalMetrics {
  currentPrice: number;
  previousClose: number;
  priceChange: number;
  priceChangePercent: number;
  high24: number;
  low24: number;
  bidPrice: number | null;
  askPrice: number | null;
  spreadNote: string;
  rsi14: number | null;
  rsiState: string;
  macd: {
    line: number | null;
    signal: number | null;
    histogram: number | null;
    crossover: string;
  };
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
  sma20: number | null;
  sma50: number | null;
  bollinger: {
    upper: number | null;
    middle: number | null;
    lower: number | null;
    bandwidthPct: number | null;
    position: string;
  };
  atr14: number | null;
  atrPct: number | null;
  annualizedVolatilityPct: number | null;
  vwap: number | null;
  vwapNote: string;
  volumeAvailable: boolean;
  latestVolume: number;
  avgVolume20: number;
  volumeRatio: number | null;
  candlestickPatterns: string[];
  trendDirection: 'Bullish' | 'Bearish' | 'Neutral';
  trendStrength: 'Strong' | 'Moderate' | 'Weak';
  supportLevels: number[];
  resistanceLevels: number[];
}

export interface MarketFlowMetrics {
  volumeAvailable: boolean;
  buyingPressurePct: number;
  sellingPressurePct: number;
  pressureLabel: string;
  volumeChangePct: number | null;
  unusualVolumeDetected: boolean;
  unusualVolumeNote: string;
  liquidityStatus: string;
  institutionalDataNote: string;
}

export interface ChartDataResponse {
  symbol: string;
  displayName: string;
  assetGroup: AssetGroup;
  category: string;
  quoteCurrency: string;
  exchange: string;
  timeframe: string;
  dataSource: string;
  dataStatus: string;
  feedType: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string;
  candles: CandlePoint[];
  technical: TechnicalMetrics;
  marketFlow: MarketFlowMetrics;
  riskHighlights: RiskChartHighlight[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MarketAnalysisReport {
  id?: number;
  symbol: string;
  displayName: string;
  assetGroup?: AssetGroup;
  category: string;
  quoteCurrency?: string;
  timeframe: string;
  dataSource: string;
  dataStatus: string;
  feedType?: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string;
  candles: CandlePoint[];
  riskHighlights?: RiskChartHighlight[];
  technical: TechnicalMetrics;
  marketFlow: MarketFlowMetrics;
  newsSentiment: {
    overallSentiment: 'Bullish' | 'Bearish' | 'Neutral' | 'Mixed';
    summary: string;
    headlines: Array<{
      title: string;
      impact: 'Positive' | 'Negative' | 'Neutral';
      note: string;
    }>;
    newsRisks: string[];
    sources: GroundingSource[];
  };
  macroAnalysis: {
    summary: string;
    centralBankStance: string;
    inflationOutlook: string;
    interestRateDifferential: string;
    globalTrends: string;
    upcomingEvents: string[];
  };
  aiVerdict: {
    verdict: 'LONG' | 'SHORT' | 'WAIT';
    marketDirection: 'Bullish' | 'Bearish' | 'Sideways';
    trendStrength: 'Strong' | 'Moderate' | 'Weak';
    methodologyScore: number;
    methodologyBreakdown: {
      technicalWeight: number;
      flowWeight: number;
      sentimentWeight: number;
      macroWeight: number;
      formulaNote: string;
    };
    potentialEntry: number;
    potentialStopLoss: number;
    target1: number;
    target2: number;
    riskRewardRatio: string;
    explanation: string;
    reasoningFactors: string[];
    aiError?: string;
  };
  createdAt?: string;
}

export interface RiskInputPayload {
  symbol: string;
  direction: 'BUY' | 'SELL';
  accountBalance: number;
  accountCurrency: string;
  entryPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  lotSize: number;
  contractSize: number;
  leverage: number;
  consecutiveLosses: number;
  tradesToday: number;
  singleAssetExposurePct: number;
  emotionalState: 'Calm & Disciplined' | 'Anxious / Hesitant' | 'FOMO / Chasing' | 'Revenge Trading' | 'Overconfident';
  highImpactNewsSoon: boolean;
  tradingSession:
    | 'London / NY Overlap (Peak Liquidity)'
    | 'London Session'
    | 'New York Session'
    | 'Tokyo / Asian Session'
    | 'Off-Hours / Rollover (Low Liquidity)';
  notes?: string;
}

export interface RiskFactorDetail {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  metricValue: string;
  explanation: string;
  financialImpact: string;
  preventiveAction: string;
  whatHappened: string;
  whyRisky: string;
  supportingData: string;
}

export interface DetailedRiskReportSections {
  executiveSummary: string;
  potentialFinancialExposure: string;
  maxDrawdownAnalysis: string;
  volatilityAnalysis: string;
  tradingBehaviourAnalysis: string;
  detectedRiskPatterns: string[];
  suggestedImprovements: string[];
}

export interface RiskAssessmentReport {
  id?: number;
  symbol: string;
  rawSymbol?: string;
  direction: 'BUY' | 'SELL';
  overallScore: number;
  riskCategory: 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL RISK';
  marketVolatilityContext: {
    dataSource: string;
    dataStatus: string;
    livePrice: number | null;
    atrPct: number | null;
    dailyRangePct: number | null;
    suddenMoveDetected: boolean;
    lastUpdated: string | null;
  };
  tradeSummary: {
    positionNotional: number;
    marginRequired: number;
    capitalAtRiskAmount: number | null;
    capitalAtRiskPct: number | null;
    potentialRewardAmount: number | null;
    riskRewardRatio: number | null;
    stopDistancePct: number | null;
  };
  factors: RiskFactorDetail[];
  preventiveRecommendations: string[];
  aiExplanation: string;
  detailedReport?: DetailedRiskReportSections;
  aiError?: string;
  inputs: RiskInputPayload;
  createdAt?: string;
}

export interface SimSessionSummary {
  id: number;
  name: string;
  startingBalance: number;
  availableCash: number;
  currency: string;
  status: 'ACTIVE' | 'PAUSED';
  createdAt: string;
  updatedAt: string;
}

export interface SimOrderRecord {
  id: number;
  sessionId: number;
  symbol: string;
  displayName: string;
  assetGroup: string;
  quoteCurrency: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP';
  quantity: number;
  entryPrice: number;
  limitPrice: number | null;
  stopPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  status: 'PENDING' | 'OPEN' | 'CLOSED' | 'CANCELLED';
  currentPrice?: number | null;
  unrealizedPnl?: number;
  dataSource?: string;
  dataStatus?: string;
  createdAt: string;
  filledAt: string | null;
}

export interface SimTradeRecord {
  id: number;
  sessionId: number;
  orderId: number | null;
  symbol: string;
  displayName: string;
  assetGroup: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  grossPnl: number;
  brokerageCharges: number;
  slippageCost: number;
  netPnl: number;
  closeReason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT';
  openedAt: string;
  closedAt: string;
}

export interface PnlAnalyticsData {
  sourceLabel: string;
  currency: string;
  startingCapital: number;
  totalProfit: number;
  totalLoss: number;
  netPnl: number;
  realizedPnl: number;
  unrealizedPnl: number;
  dailyPnl: number;
  weeklyPnl: number;
  monthlyPnl: number;
  overallReturnPct: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRatePct: number;
  maxDrawdown: number;
  totalCharges: number;
  cumulativeCurve: Array<{ date: string; label: string; cumulativePnl: number; equity: number; drawdown: number }>;
  dailyPnlSeries: Array<{ date: string; pnl: number; trades: number }>;
  monthlyPnlSeries: Array<{ month: string; pnl: number; trades: number }>;
  profitVsLossDonut: Array<{ name: string; value: number }>;
  assetWisePnl: Array<{ asset: string; pnl: number; trades: number; winRate: number }>;
  winLossDistribution: Array<{ label: string; count: number }>;
}

export interface SimSessionSnapshot {
  session: SimSessionSummary;
  feedConnected: boolean;
  feedMessage: string;
  lastSyncedAt: string;
  metrics: {
    startingBalance: number;
    availableCash: number;
    currentEquity: number;
    openPositionsCount: number;
    pendingOrdersCount: number;
    realizedPnl: number;
    unrealizedPnl: number;
    totalPnl: number;
    dailyPnl: number;
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRatePct: number;
  };
  openPositions: SimOrderRecord[];
  pendingOrders: SimOrderRecord[];
  completedTrades: SimTradeRecord[];
  analytics: PnlAnalyticsData;
  triggeredEvents: string[];
}

export interface CsvColumnMapping {
  date: string;
  exitDate?: string;
  symbol: string;
  side?: string;
  entryPrice?: string;
  exitPrice?: string;
  quantity?: string;
  stopLoss?: string;
  targetPrice?: string;
  charges?: string;
  pnl?: string;
}

export interface CsvDataQuality {
  totalRawRows: number;
  validTrades: number;
  duplicatesRemoved: number;
  invalidRowsSkipped: number;
  missingValuesCount: number;
  invalidDateRows: number;
  warnings: string[];
}

export interface CsvStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRatePct: number;
  totalGrossProfit: number;
  totalGrossLoss: number;
  totalCharges: number;
  netPnl: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number | null;
  maxDrawdown: number;
  maxDrawdownPct: number | null;
  maxConsecutiveLosses: number;
  maxConsecutiveWins: number;
  avgHoldingMinutes: number | null;
  holdingDurationNote: string;
  avgRiskReward: number | null;
  riskRewardNote: string;
  stopLossCoveragePct: number | null;
  bestSymbol: { symbol: string; netPnl: number; trades: number; winRate: number } | null;
  worstSymbol: { symbol: string; netPnl: number; trades: number; winRate: number } | null;
  dailyPerformance: Array<{ date: string; pnl: number; trades: number }>;
  monthlyPerformance: Array<{ month: string; pnl: number; trades: number; winRate: number }>;
  symbolPerformance: Array<{ symbol: string; pnl: number; trades: number; winRate: number; grossProfit: number; grossLoss: number }>;
  cumulativeCurve: Array<{ index: number; date: string; symbol: string; tradePnl: number; cumulativePnl: number; drawdown: number }>;
  activityByDay: Array<{ day: string; trades: number; netPnl: number }>;
  profitVsLossSummary: Array<{ label: string; value: number }>;
  winVsLossSummary: Array<{ label: string; count: number }>;
  detectedBehaviourFlags: string[];
}

export interface CsvAiFeedback {
  overallResult: string;
  performanceSummary: string;
  strengths: string[];
  weaknesses: string[];
  detectedMistakes: string[];
  riskFactors: string[];
  improvementAreas: string[];
  preventiveRecommendations: string[];
  actionableSuggestions: string[];
  aiError?: string;
}

export interface CsvAnalysisReport {
  id?: number;
  fileName: string;
  dataQuality: CsvDataQuality;
  stats: CsvStats;
  aiFeedback: CsvAiFeedback;
  sampleRows: Array<{
    date: string;
    symbol: string;
    side: string;
    entryPrice: number | null;
    exitPrice: number | null;
    quantity: number | null;
    stopLoss: number | null;
    charges: number;
    netPnl: number;
  }>;
  createdAt?: string;
}
