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
  category: string;
  quoteCurrency: string;
  pipSize: number;
  exchange: string;
  binanceSymbol?: string;
}

export interface BenchmarkQuote {
  symbol: string;
  displayName: string;
  shortLabel?: string;
  assetGroup?: AssetGroup;
  category: string;
  quoteCurrency?: string;
  exchange?: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volatilityPct: number | null;
  trend: 'Bullish' | 'Bearish' | 'Neutral' | 'Unavailable';
  sparkline?: number[];
  dataSource: string;
  dataStatus: string;
  feedType?: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string | null;
  error?: string;
}

export interface MarketStatusSummary {
  indianEquities: 'OPEN' | 'CLOSED';
  indianEquitiesNote: string;
  globalGoldFx: 'OPEN' | 'CLOSED';
  globalGoldFxNote: string;
  crypto: 'OPEN';
  cryptoNote: string;
  overallStatus: 'OPEN' | 'PARTIAL' | 'CLOSED';
  connectionStatus: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED';
  connectedFeeds: number;
  totalFeeds: number;
  serverTimeIso: string;
}

export interface DashboardNotificationItem {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  detail: string;
  timestamp: string;
  targetTab: ActiveTab;
}

export interface DashboardAiInsight {
  title: string;
  category: 'Performance' | 'Risk' | 'Volatility' | 'Behaviour';
  severity: 'POSITIVE' | 'INFO' | 'WARNING' | 'CRITICAL';
  evidence: string;
  recommendation: string;
}

export interface DashboardOverview {
  marketCards: BenchmarkQuote[];
  benchmarks: BenchmarkQuote[];
  marketStatus: MarketStatusSummary;
  notifications: DashboardNotificationItem[];
  marketPulse: {
    sentiment: string;
    bullishCount: number;
    bearishCount: number;
    neutralCount: number;
    averageAtrPct: number | null;
    volatilityLevel: string;
  };
  latestMarket: {
    id: number;
    symbol: string;
    display_name: string;
    timeframe: string;
    verdict: string;
    direction: string;
    methodology_score: number;
    created_at: string;
  } | null;
  latestRisk: {
    id: number;
    symbol: string;
    direction: string;
    overall_score: number;
    risk_category: string;
    created_at: string;
  } | null;
  latestCsv: {
    id: number;
    file_name: string;
    total_trades: number;
    win_rate_pct: number;
    net_pnl: number;
    overall_result: string;
    created_at: string;
  } | null;
  counts: {
    marketCount: number;
    riskCount: number;
    csvCount: number;
    paperTradesCount: number;
  };
}

export interface DashboardAnalyticsResponse {
  source: 'paper' | 'csv' | 'combined';
  sourceLabel: string;
  currency: string;
  range: string;
  hasPaperTrades: boolean;
  hasCsvTrades: boolean;
  summary: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    breakevenTrades: number;
    winRatePct: number;
    totalProfit: number;
    totalLoss: number;
    netPnl: number;
    avgProfit: number;
    avgLoss: number;
    profitFactor: number | null;
    maxDrawdown: number;
    startingCapital: number;
    currentEquity: number;
  };
  charts: {
    cumulativePnl: Array<{ date: string; label: string; cumulativePnl: number; equity: number; drawdown: number }>;
    dailyPnl: Array<{ date: string; pnl: number; trades: number }>;
    monthlyPnl: Array<{ month: string; pnl: number; trades: number }>;
    winVsLossDonut: Array<{ name: string; value: number }>;
    assetWisePerformance: Array<{ asset: string; pnl: number; trades: number; winRate: number }>;
    riskScoreHistory: Array<{ id: number; date: string; label: string; score: number; category: string; symbol: string }>;
    marketVolatility: Array<{ asset: string; volatilityPct: number; changePercent: number }>;
    tradingActivity: Array<{ date: string; trades: number; netPnl: number }>;
  };
}

export interface WatchlistQuoteItem {
  symbol: string;
  displayName: string;
  assetGroup: AssetGroup;
  category: string;
  quoteCurrency: string;
  exchange: string;
  price: number | null;
  changePercent: number | null;
  feedType: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string | null;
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
  bidPrice?: number | null;
  askPrice?: number | null;
  spreadNote?: string;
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
    headlines: Array<{ title: string; impact: 'Positive' | 'Negative' | 'Neutral'; note: string }>;
    newsRisks: string[];
    sources: Array<{ title: string; uri: string }>;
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
  whatHappened?: string;
  whyRisky?: string;
  supportingData?: string;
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

export interface PaperPortfolioRiskMetrics {
  sessionName: string;
  currency: string;
  currentEquity: number;
  openPositionsCount: number;
  totalInvestedCapital: number;
  currentExposurePct: number;
  topAssetSymbol: string | null;
  topAssetConcentrationPct: number;
  unprotectedPositionsCount: number;
  stopLossCoveragePct: number;
  unrealizedPnl: number;
  avgRiskReward: number | null;
  maxDrawdown: number;
  riskStatus: 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL RISK';
}

export interface RiskAnalyticsOverview {
  source: 'csv' | 'paper' | 'combined';
  historicalRiskTrend: Array<{
    id: number;
    date: string;
    label: string;
    score: number;
    category: string;
    symbol: string;
  }>;
  assetWiseRisk: Array<{
    asset: string;
    avgScore: number;
    maxScore: number;
    assessments: number;
  }>;
  riskVsReturnScatter: Array<{
    symbol: string;
    riskScore: number;
    expectedRR: number;
    capitalRiskPct: number;
  }>;
  tradeMetricsSource: string;
  drawdownSeries: Array<{ label: string; drawdown: number }>;
  dailyPnlSeries: Array<{ date: string; pnl: number }>;
  paperPortfolioRisk: PaperPortfolioRiskMetrics | null;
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
  executionPrice: number | null;
  limitPrice: number | null;
  stopPrice: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  status: 'PENDING' | 'OPEN' | 'CLOSED' | 'CANCELLED' | 'REJECTED';
  fees: number;
  rejectionReason: string | null;
  clientOrderId?: string | null;
  investedAmount?: number;
  currentPrice?: number | null;
  unrealizedPnl?: number;
  pnlPct?: number;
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
  avgProfit: number;
  avgLoss: number;
  profitFactor: number | null;
  maxDrawdown: number;
  totalCharges: number;
  cumulativeCurve: Array<{ date: string; label: string; cumulativePnl: number; equity: number; drawdown: number }>;
  dailyPnlSeries: Array<{ date: string; pnl: number; trades: number }>;
  weeklyPnlSeries: Array<{ week: string; pnl: number; trades: number }>;
  monthlyPnlSeries: Array<{ month: string; pnl: number; trades: number }>;
  profitVsLossDonut: Array<{ name: string; value: number }>;
  assetWisePnl: Array<{ asset: string; pnl: number; trades: number; winRate: number }>;
  winLossDistribution: Array<{ label: string; count: number }>;
  tradeDurationBuckets: Array<{ bucket: string; count: number; avgPnl: number }>;
  winRateTrend: Array<{ tradeIndex: number; date: string; winRatePct: number }>;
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
    totalInvestedCapital: number;
    overallReturnPct: number;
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
  allOrders: SimOrderRecord[];
  completedTrades: SimTradeRecord[];
  analytics: PnlAnalyticsData;
  triggeredEvents: string[];
}

export interface PreTradeSimRiskCheck {
  overallScore: number;
  riskCategory: 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL RISK';
  shouldWarn: boolean;
  symbol: string;
  displayName: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP';
  metrics: {
    estimatedPrice: number;
    orderValue: number;
    estimatedFees: number;
    availableCash: number;
    currentEquity: number;
    capitalAtRiskAmount: number | null;
    capitalAtRiskPct: number | null;
    exposureAfterPct: number;
    concentrationAfterPct: number;
    riskRewardRatio: number | null;
    marketAtrPct: number | null;
    suddenMoveDetected: boolean;
  };
  detectedIssues: string[];
  recommendations: string[];
  dataSource: string;
}

export interface SimPerformanceReport {
  sessionId: number;
  sessionName: string;
  currency: string;
  generatedAt: string;
  initialBalance: number;
  availableCash: number;
  finalEquity: number;
  totalInvestedCapital: number;
  realizedPnl: number;
  unrealizedPnl: number;
  netPnl: number;
  returnPct: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  winRatePct: number;
  profitFactor: number | null;
  maxDrawdown: number;
  avgWin: number;
  avgLoss: number;
  totalCharges: number;
  bestTrade: { symbol: string; netPnl: number; side: string; closedAt: string } | null;
  worstTrade: { symbol: string; netPnl: number; side: string; closedAt: string } | null;
  assetWisePerformance: Array<{ asset: string; pnl: number; trades: number; winRate: number }>;
  riskAnalysis: {
    openPositionsCount: number;
    unprotectedPositionsCount: number;
    stopLossCoveragePct: number;
    currentExposurePct: number;
    topAssetConcentrationPct: number;
    avgRiskAssessmentScore: number | null;
    summary: string;
  };
  aiRecommendations: string[];
  aiSummary: string;
  aiError?: string;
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

export interface CsvPreviewResponse {
  fileName: string;
  fileSize: number;
  headers: string[];
  previewRows: Record<string, string>[];
  totalRows: number;
  suggestedMapping: Partial<CsvColumnMapping>;
}

export interface CsvAnalysisReport {
  id?: number;
  fileName: string;
  dataQuality: {
    totalRawRows: number;
    validTrades: number;
    duplicatesRemoved: number;
    invalidRowsSkipped: number;
    missingValuesCount: number;
    invalidDateRows: number;
    warnings: string[];
  };
  stats: {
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
  };
  aiFeedback: {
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
  };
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

export type ActiveTab =
  | 'dashboard'
  | 'market'
  | 'risk'
  | 'csv'
  | 'paper'
  | 'history'
  | 'reports'
  | 'settings';


