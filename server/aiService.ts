import { GoogleGenAI, Type } from '@google/genai';
import { getPriceDecimals } from './marketData.ts';
import type {
  CsvAiFeedback,
  CsvDataQuality,
  CsvStats,
  GroundingSource,
  MarketAnalysisReport,
  MarketFlowMetrics,
  RiskAssessmentReport,
  TechnicalMetrics,
} from './types.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets (or .env locally) to enable AI explanations and live news grounding.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractJsonObject<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('AI response did not contain a valid JSON structure.');
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
}

function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(val * f) / f;
}

export async function generateMarketIntelligence(params: {
  symbol: string;
  displayName: string;
  category: string;
  timeframe: string;
  dataSource: string;
  dataStatus: string;
  lastUpdated: string;
  technical: TechnicalMetrics;
  marketFlow: MarketFlowMetrics;
}): Promise<Pick<MarketAnalysisReport, 'newsSentiment' | 'macroAnalysis' | 'aiVerdict'>> {
  const { technical, marketFlow, displayName, symbol, category, timeframe } = params;
  const decimals = getPriceDecimals(symbol, technical.currentPrice);
  const atr = technical.atr14 || technical.currentPrice * 0.005;

  // Compute deterministic trade levels grounded in real ATR & S/R
  const bullishBias = technical.trendDirection === 'Bullish';
  const bearishBias = technical.trendDirection === 'Bearish';

  let defaultVerdict: 'LONG' | 'SHORT' | 'WAIT' = 'WAIT';
  if (bullishBias && (technical.rsi14 == null || technical.rsi14 < 70)) defaultVerdict = 'LONG';
  else if (bearishBias && (technical.rsi14 == null || technical.rsi14 > 30)) defaultVerdict = 'SHORT';

  const calcLevels = (verdict: 'LONG' | 'SHORT' | 'WAIT') => {
    const entry = technical.currentPrice;
    if (verdict === 'SHORT') {
      const sl = roundTo(entry + atr * 1.35, decimals);
      const t1 = roundTo(entry - atr * 2.0, decimals);
      const t2 = roundTo(entry - atr * 3.2, decimals);
      const rr = ((entry - t1) / Math.max(sl - entry, 1e-9)).toFixed(2);
      return { entry, sl, t1, t2, rr: `1 : ${rr}` };
    }
    const sl = roundTo(entry - atr * 1.35, decimals);
    const t1 = roundTo(entry + atr * 2.0, decimals);
    const t2 = roundTo(entry + atr * 3.2, decimals);
    const rr = ((t1 - entry) / Math.max(entry - sl, 1e-9)).toFixed(2);
    return { entry, sl, t1, t2, rr: `1 : ${rr}` };
  };

  // Transparent deterministic base methodology weighting
  const techScore =
    technical.trendDirection === 'Neutral'
      ? 50
      : technical.trendStrength === 'Strong'
        ? 84
        : technical.trendStrength === 'Moderate'
          ? 68
          : 55;
  const flowScore =
    marketFlow.buyingPressurePct >= 58 || marketFlow.sellingPressurePct >= 58 ? 72 : 52;

  try {
    const ai = getGeminiClient();

    const prompt = `You are a senior institutional Forex and financial markets analyst.
Analyze ${displayName} (${symbol}, category: ${category}) on the ${timeframe} timeframe.

REAL COMPUTED TECHNICAL INDICATORS (Source: ${params.dataSource}, Last Updated: ${params.lastUpdated}):
- Current Price: ${technical.currentPrice} (Change: ${technical.priceChangePercent}%)
- Trend Direction: ${technical.trendDirection} (${technical.trendStrength})
- RSI(14): ${technical.rsi14 ?? 'N/A'} (${technical.rsiState})
- MACD(12,26,9): Line=${technical.macd.line ?? 'N/A'}, Signal=${technical.macd.signal ?? 'N/A'}, Crossover=${technical.macd.crossover}
- EMA20=${technical.ema20 ?? 'N/A'}, EMA50=${technical.ema50 ?? 'N/A'}, EMA200=${technical.ema200 ?? 'N/A'}
- Bollinger Bands: Upper=${technical.bollinger.upper ?? 'N/A'}, Mid=${technical.bollinger.middle ?? 'N/A'}, Lower=${technical.bollinger.lower ?? 'N/A'} (${technical.bollinger.position})
- ATR(14): ${technical.atr14 ?? 'N/A'} (${technical.atrPct ?? 'N/A'}%)
- Candlestick Patterns: ${technical.candlestickPatterns.join(', ')}
- Support Levels: ${technical.supportLevels.join(', ')} | Resistance Levels: ${technical.resistanceLevels.join(', ')}
- Market Flow: Buying ${marketFlow.buyingPressurePct}% vs Selling ${marketFlow.sellingPressurePct}% (${marketFlow.pressureLabel}). Volume Available: ${marketFlow.volumeAvailable}.

Use Google Search to retrieve the latest real financial news, central bank policy updates (Federal Reserve, ECB, BoJ, BoE, RBI where relevant), inflation/CPI, interest rate differentials, and geopolitical macro risks specifically impacting ${displayName}.

Return ONLY a valid JSON object (no markdown commentary outside JSON) with this exact structure:
{
  "newsSentiment": {
    "overallSentiment": "Bullish" | "Bearish" | "Neutral" | "Mixed",
    "summary": "2-3 sentence factual synthesis of latest news affecting this instrument.",
    "headlines": [
      { "title": "concise factual news headline", "impact": "Positive" | "Negative" | "Neutral", "note": "1 sentence market impact" }
    ],
    "newsRisks": ["specific near-term news catalyst or risk"]
  },
  "macroAnalysis": {
    "summary": "2-3 sentence macroeconomic synthesis.",
    "centralBankStance": "Current Fed/ECB/BoJ/BoE/RBI policy stance relevant to this instrument.",
    "inflationOutlook": "Latest CPI / inflation trend affecting this currency or index.",
    "interestRateDifferential": "Yield / rate differential impact on carry and directional flow.",
    "globalTrends": "Risk-on/risk-off, DXY dollar strength, bond yields, or global equity spillover.",
    "upcomingEvents": ["Upcoming macro event 1", "Upcoming macro event 2", "Upcoming macro event 3"]
  },
  "verdict": "LONG" | "SHORT" | "WAIT",
  "marketDirection": "Bullish" | "Bearish" | "Sideways",
  "sentimentAlignmentScore": 0-100,
  "macroAlignmentScore": 0-100,
  "explanation": "4-5 sentence clear retail-trader explanation synthesizing Technicals, Market Flow, News, and Macro to explain WHY this verdict was reached.",
  "reasoningFactors": ["Concrete reason 1", "Concrete reason 2", "Concrete reason 3", "Concrete reason 4"]
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response.text || '';
    const parsed = extractJsonObject<{
      newsSentiment: {
        overallSentiment: 'Bullish' | 'Bearish' | 'Neutral' | 'Mixed';
        summary: string;
        headlines: Array<{ title: string; impact: 'Positive' | 'Negative' | 'Neutral'; note: string }>;
        newsRisks: string[];
      };
      macroAnalysis: {
        summary: string;
        centralBankStance: string;
        inflationOutlook: string;
        interestRateDifferential: string;
        globalTrends: string;
        upcomingEvents: string[];
      };
      verdict: 'LONG' | 'SHORT' | 'WAIT';
      marketDirection: 'Bullish' | 'Bearish' | 'Sideways';
      sentimentAlignmentScore?: number;
      macroAlignmentScore?: number;
      explanation: string;
      reasoningFactors: string[];
    }>(rawText);

    // Extract verified Google Search grounding sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = [];
    const seenUris = new Set<string>();
    for (const chunk of groundingChunks) {
      const uri = chunk.web?.uri;
      const title = chunk.web?.title;
      if (uri && title && !seenUris.has(uri) && /^https?:\/\//i.test(uri)) {
        seenUris.add(uri);
        sources.push({ title, uri });
      }
    }

    const finalVerdict: 'LONG' | 'SHORT' | 'WAIT' =
      parsed.verdict === 'LONG' || parsed.verdict === 'SHORT' || parsed.verdict === 'WAIT'
        ? parsed.verdict
        : defaultVerdict;

    const sentScore = Math.max(0, Math.min(100, Math.round(parsed.sentimentAlignmentScore ?? 58)));
    const macroScore = Math.max(0, Math.min(100, Math.round(parsed.macroAlignmentScore ?? 60)));

    // Transparent weighted methodology score: 40% Technical + 20% Market Flow + 20% News Sentiment + 20% Macro
    const methodologyScore = Math.round(techScore * 0.4 + flowScore * 0.2 + sentScore * 0.2 + macroScore * 0.2);
    const levels = calcLevels(finalVerdict);

    return {
      newsSentiment: {
        overallSentiment: parsed.newsSentiment?.overallSentiment || 'Neutral',
        summary: parsed.newsSentiment?.summary || 'Latest news synthesis retrieved via live search grounding.',
        headlines: Array.isArray(parsed.newsSentiment?.headlines) ? parsed.newsSentiment.headlines.slice(0, 5) : [],
        newsRisks: Array.isArray(parsed.newsSentiment?.newsRisks) ? parsed.newsSentiment.newsRisks.slice(0, 4) : [],
        sources: sources.slice(0, 8),
      },
      macroAnalysis: {
        summary: parsed.macroAnalysis?.summary || 'Macroeconomic backdrop evaluated.',
        centralBankStance: parsed.macroAnalysis?.centralBankStance || 'Monitoring central bank policy guidance.',
        inflationOutlook: parsed.macroAnalysis?.inflationOutlook || 'Tracking latest CPI releases.',
        interestRateDifferential: parsed.macroAnalysis?.interestRateDifferential || 'Rate differentials remain a primary FX driver.',
        globalTrends: parsed.macroAnalysis?.globalTrends || 'Monitoring DXY and global yield curves.',
        upcomingEvents: Array.isArray(parsed.macroAnalysis?.upcomingEvents)
          ? parsed.macroAnalysis.upcomingEvents.slice(0, 5)
          : [],
      },
      aiVerdict: {
        verdict: finalVerdict,
        marketDirection:
          parsed.marketDirection ||
          (technical.trendDirection === 'Bullish'
            ? 'Bullish'
            : technical.trendDirection === 'Bearish'
              ? 'Bearish'
              : 'Sideways'),
        trendStrength: technical.trendStrength,
        methodologyScore,
        methodologyBreakdown: {
          technicalWeight: Math.round(techScore * 0.4),
          flowWeight: Math.round(flowScore * 0.2),
          sentimentWeight: Math.round(sentScore * 0.2),
          macroWeight: Math.round(macroScore * 0.2),
          formulaNote: 'Weighted 4-layer confluence: Technical (40%) + Market Flow (20%) + News Sentiment (20%) + Macro (20%).',
        },
        potentialEntry: levels.entry,
        potentialStopLoss: levels.sl,
        target1: levels.t1,
        target2: levels.t2,
        riskRewardRatio: levels.rr,
        explanation: parsed.explanation || 'Analysis synthesized from real market indicators and grounded news.',
        reasoningFactors: Array.isArray(parsed.reasoningFactors) ? parsed.reasoningFactors.slice(0, 6) : [],
      },
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'AI service unavailable';
    const levels = calcLevels(defaultVerdict);
    const methodologyScore = Math.round(techScore * 0.65 + flowScore * 0.35);

    return {
      newsSentiment: {
        overallSentiment: 'Neutral',
        summary: 'AI news grounding could not be completed. See error notice below.',
        headlines: [],
        newsRisks: ['Live AI news grounding unavailable — verify economic calendar manually before trading.'],
        sources: [],
      },
      macroAnalysis: {
        summary: 'AI macroeconomic synthesis could not be completed.',
        centralBankStance: 'Unavailable while Gemini AI service is unreachable.',
        inflationOutlook: 'Unavailable',
        interestRateDifferential: 'Unavailable',
        globalTrends: 'Unavailable',
        upcomingEvents: [],
      },
      aiVerdict: {
        verdict: defaultVerdict,
        marketDirection:
          technical.trendDirection === 'Bullish'
            ? 'Bullish'
            : technical.trendDirection === 'Bearish'
              ? 'Bearish'
              : 'Sideways',
        trendStrength: technical.trendStrength,
        methodologyScore,
        methodologyBreakdown: {
          technicalWeight: Math.round(techScore * 0.65),
          flowWeight: Math.round(flowScore * 0.35),
          sentimentWeight: 0,
          macroWeight: 0,
          formulaNote: 'Quantitative Technical + Market Flow score only (AI News/Macro layer unavailable).',
        },
        potentialEntry: levels.entry,
        potentialStopLoss: levels.sl,
        target1: levels.t1,
        target2: levels.t2,
        riskRewardRatio: levels.rr,
        explanation:
          'Quantitative technical indicators and ATR-based trade levels were calculated from real market candles, but the AI explanation layer returned an error.',
        reasoningFactors: [
          `Price trend is ${technical.trendDirection} (${technical.trendStrength})`,
          `RSI(14) at ${technical.rsi14 ?? 'N/A'} (${technical.rsiState})`,
          `MACD status: ${technical.macd.crossover}`,
        ],
        aiError: errMsg,
      },
    };
  }
}

export async function generateRiskAiExplanation(
  report: Omit<RiskAssessmentReport, 'aiExplanation' | 'aiError' | 'detailedReport'>
): Promise<{
  aiExplanation: string;
  detailedReport: NonNullable<RiskAssessmentReport['detailedReport']>;
  aiError?: string;
}> {
  const fallbackDetailed: NonNullable<RiskAssessmentReport['detailedReport']> = {
    executiveSummary: `Overall risk score is ${report.overallScore}/100 (${report.riskCategory}) for ${report.symbol} (${report.direction}).`,
    potentialFinancialExposure:
      report.tradeSummary.capitalAtRiskAmount != null
        ? `Defined stop-loss exposure is ${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount} (${report.tradeSummary.capitalAtRiskPct}% of equity) on notional ${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional}.`
        : `Downside exposure is unbounded because no valid Stop-Loss is configured on notional ${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional}.`,
    maxDrawdownAnalysis: `With ${report.inputs.consecutiveLosses} prior consecutive losses and ${report.tradeSummary.capitalAtRiskPct ?? 'unbounded'}% risk per trade, a 3-loss sequence risks compounding equity drawdown.`,
    volatilityAnalysis:
      report.marketVolatilityContext.atrPct != null
        ? `14-period ATR volatility is ${report.marketVolatilityContext.atrPct}% (${report.marketVolatilityContext.dataStatus}). Sudden move flag: ${report.marketVolatilityContext.suddenMoveDetected ? 'Active' : 'Normal'}.`
        : 'Live volatility feed was unavailable for this assessment.',
    tradingBehaviourAnalysis: `Reported mindset: ${report.inputs.emotionalState} with ${report.inputs.tradesToday} trade(s) taken today and ${report.inputs.consecutiveLosses} consecutive losses.`,
    detectedRiskPatterns: report.factors
      .filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH')
      .map((f) => `${f.name} (${f.score}/${f.maxScore}): ${f.explanation}`),
    suggestedImprovements: report.preventiveRecommendations.slice(0, 5),
  };

  try {
    const ai = getGeminiClient();
    const topFactors = [...report.factors]
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((f) => `- ${f.name}: ${f.score}/${f.maxScore} (${f.severity}) — ${f.metricValue}. ${f.explanation}`)
      .join('\n');

    const prompt = `You are a senior institutional financial risk manager auditing a retail trader's planned trade.
Return structured JSON grounded strictly in these verified inputs:

Instrument: ${report.symbol} (${report.direction})
Overall Risk Score: ${report.overallScore}/100 (${report.riskCategory})
Account Balance: ${report.inputs.accountCurrency} ${report.inputs.accountBalance}
Position Notional: ${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional} | Leverage: 1:${report.inputs.leverage}
Capital at Risk: ${report.tradeSummary.capitalAtRiskAmount != null ? `${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount} (${report.tradeSummary.capitalAtRiskPct}%)` : 'UNBOUNDED (No valid Stop-Loss)'}
Risk-Reward Ratio: ${report.tradeSummary.riskRewardRatio != null ? `1:${report.tradeSummary.riskRewardRatio}` : 'Not defined'}
Real Market ATR Volatility: ${report.marketVolatilityContext.atrPct != null ? `${report.marketVolatilityContext.atrPct}%` : 'Unavailable'}
Consecutive Losses: ${report.inputs.consecutiveLosses} | Trades Today: ${report.inputs.tradesToday} | Emotional State: ${report.inputs.emotionalState} | Session: ${report.inputs.tradingSession}

Highest-Scoring Risk Factors:
${topFactors}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiExplanation: {
              type: Type.STRING,
              description: 'Plain-English 2-paragraph Risk Assessment & Prevention Brief (130-180 words) citing exact numbers.',
            },
            executiveSummary: { type: Type.STRING },
            potentialFinancialExposure: { type: Type.STRING },
            maxDrawdownAnalysis: { type: Type.STRING },
            volatilityAnalysis: { type: Type.STRING },
            tradingBehaviourAnalysis: { type: Type.STRING },
            detectedRiskPatterns: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'aiExplanation',
            'executiveSummary',
            'potentialFinancialExposure',
            'maxDrawdownAnalysis',
            'volatilityAnalysis',
            'tradingBehaviourAnalysis',
            'detectedRiskPatterns',
            'suggestedImprovements',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as {
      aiExplanation: string;
      executiveSummary: string;
      potentialFinancialExposure: string;
      maxDrawdownAnalysis: string;
      volatilityAnalysis: string;
      tradingBehaviourAnalysis: string;
      detectedRiskPatterns: string[];
      suggestedImprovements: string[];
    };

    return {
      aiExplanation: parsed.aiExplanation || fallbackDetailed.executiveSummary,
      detailedReport: {
        executiveSummary: parsed.executiveSummary || fallbackDetailed.executiveSummary,
        potentialFinancialExposure: parsed.potentialFinancialExposure || fallbackDetailed.potentialFinancialExposure,
        maxDrawdownAnalysis: parsed.maxDrawdownAnalysis || fallbackDetailed.maxDrawdownAnalysis,
        volatilityAnalysis: parsed.volatilityAnalysis || fallbackDetailed.volatilityAnalysis,
        tradingBehaviourAnalysis: parsed.tradingBehaviourAnalysis || fallbackDetailed.tradingBehaviourAnalysis,
        detectedRiskPatterns:
          Array.isArray(parsed.detectedRiskPatterns) && parsed.detectedRiskPatterns.length > 0
            ? parsed.detectedRiskPatterns
            : fallbackDetailed.detectedRiskPatterns,
        suggestedImprovements:
          Array.isArray(parsed.suggestedImprovements) && parsed.suggestedImprovements.length > 0
            ? parsed.suggestedImprovements
            : fallbackDetailed.suggestedImprovements,
      },
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'AI explanation unavailable';
    return {
      aiExplanation: `Deterministic Risk Score: ${report.overallScore}/100 (${report.riskCategory}). Review the factor-by-factor breakdown and preventive actions below before executing this ${report.symbol} position.`,
      detailedReport: fallbackDetailed,
      aiError: errMsg,
    };
  }
}

export async function generateCsvAiFeedback(
  fileName: string,
  dataQuality: CsvDataQuality,
  stats: CsvStats
): Promise<CsvAiFeedback> {
  try {
    const ai = getGeminiClient();

    const prompt = `You are a quantitative trading performance coach analyzing a retail Forex/financial trader's verified CSV trade history ("${fileName}").
Base EVERY statement strictly on the calculated statistics below. Do NOT invent metrics that are unavailable.

CALCULATED STATISTICS:
- Valid Trades: ${stats.totalTrades} (${stats.winningTrades} wins, ${stats.losingTrades} losses, ${stats.breakevenTrades} breakeven)
- Win Rate: ${stats.winRatePct}%
- Net P&L: ${stats.netPnl} (Gross Profit: ${stats.totalGrossProfit}, Gross Loss: ${stats.totalGrossLoss}, Charges/Brokerage: ${stats.totalCharges})
- Avg Win: ${stats.avgWin} | Avg Loss: ${stats.avgLoss} | Profit Factor: ${stats.profitFactor ?? 'N/A'}
- Max Drawdown: ${stats.maxDrawdown} (${stats.maxDrawdownPct != null ? `${stats.maxDrawdownPct}%` : 'N/A'})
- Max Consecutive Wins: ${stats.maxConsecutiveWins} | Max Consecutive Losses: ${stats.maxConsecutiveLosses}
- Avg Risk-Reward: ${stats.avgRiskReward ?? 'Unavailable'} (${stats.riskRewardNote})
- Avg Holding Duration: ${stats.avgHoldingMinutes != null ? `${stats.avgHoldingMinutes} mins` : 'Unavailable'}
- Stop-Loss Coverage: ${stats.stopLossCoveragePct != null ? `${stats.stopLossCoveragePct}%` : 'Column not provided'}
- Best Instrument: ${stats.bestSymbol ? `${stats.bestSymbol.symbol} (Net ${stats.bestSymbol.netPnl}, WR ${stats.bestSymbol.winRate}%, ${stats.bestSymbol.trades} trades)` : 'N/A'}
- Worst Instrument: ${stats.worstSymbol ? `${stats.worstSymbol.symbol} (Net ${stats.worstSymbol.netPnl}, WR ${stats.worstSymbol.winRate}%, ${stats.worstSymbol.trades} trades)` : 'N/A'}
- Data Quality Notes: ${dataQuality.warnings.join(' | ') || 'Clean dataset'}
- Detected Data-Backed Behaviour Flags: ${stats.detectedBehaviourFlags.join(' | ') || 'None flagged'}

Generate a structured JSON coaching report citing these exact numbers.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallResult: {
              type: Type.STRING,
              description: 'Short verdict headline, e.g., LOSS-MAKING TRADING PATTERN, CONSISTENT PROFITABLE PATTERN, or INCONSISTENT / HIGH-RISK PATTERN.',
            },
            performanceSummary: {
              type: Type.STRING,
              description: '3-4 sentence quantitative summary citing exact net P&L, win rate, profit factor, and drawdown.',
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            detectedMistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
            riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            preventiveRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionableSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'overallResult',
            'performanceSummary',
            'strengths',
            'weaknesses',
            'detectedMistakes',
            'riskFactors',
            'improvementAreas',
            'preventiveRecommendations',
            'actionableSuggestions',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as CsvAiFeedback;
    return parsed;
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'AI feedback generation failed';
    const overallResult =
      stats.netPnl > 0 && (stats.profitFactor == null || stats.profitFactor >= 1.3)
        ? 'PROFITABLE TRADING PATTERN'
        : stats.netPnl < 0
          ? 'LOSS-MAKING TRADING PATTERN'
          : 'BREAKEVEN / INCONSISTENT PATTERN';

    return {
      overallResult,
      performanceSummary: `Across ${stats.totalTrades} validated trades, net P&L is ${stats.netPnl.toFixed(2)} with a ${stats.winRatePct}% win rate, average win of ${stats.avgWin.toFixed(2)}, average loss of ${stats.avgLoss.toFixed(2)}, and maximum drawdown of ${stats.maxDrawdown.toFixed(2)}.`,
      strengths: stats.bestSymbol
        ? [`Strongest performance in ${stats.bestSymbol.symbol} (Net ${stats.bestSymbol.netPnl.toFixed(2)}, ${stats.bestSymbol.winRate}% win rate).`]
        : ['Dataset validated and ready for performance review.'],
      weaknesses:
        stats.detectedBehaviourFlags.length > 0
          ? stats.detectedBehaviourFlags
          : ['Review risk-to-reward consistency across losing sessions.'],
      detectedMistakes: stats.detectedBehaviourFlags,
      riskFactors: [
        `Max drawdown reached ${stats.maxDrawdown.toFixed(2)} with up to ${stats.maxConsecutiveLosses} consecutive losses.`,
      ],
      improvementAreas: ['Enforce consistent stop-loss sizing and daily trade caps.'],
      preventiveRecommendations: [
        'Cap per-trade risk at 1%–2% of capital.',
        'Avoid adding positions after 2–3 consecutive losses.',
      ],
      actionableSuggestions: [
        'Audit worst-performing instruments and days before next week’s Forex sessions.',
      ],
      aiError: errMsg,
    };
  }
}
