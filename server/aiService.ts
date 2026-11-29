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

export async function generateDashboardAiInsights(params: {
  sourceLabel: string;
  currency: string;
  totalTrades: number;
  winRatePct: number;
  netPnl: number;
  avgProfit: number;
  avgLoss: number;
  profitFactor: number | null;
  maxDrawdown: number;
  openExposurePct: number;
  unprotectedPositionsCount: number;
  latestRiskScore: number | null;
  highestVolatilityAsset: { asset: string; volatilityPct: number } | null;
  worstAsset: { asset: string; pnl: number; trades: number } | null;
  bestAsset: { asset: string; pnl: number; trades: number } | null;
}): Promise<{
  insights: Array<{
    title: string;
    category: 'Performance' | 'Risk' | 'Volatility' | 'Behaviour';
    severity: 'POSITIVE' | 'INFO' | 'WARNING' | 'CRITICAL';
    evidence: string;
    recommendation: string;
  }>;
  aiGenerated: boolean;
  aiError?: string;
}> {
  const deterministic: Array<{
    title: string;
    category: 'Performance' | 'Risk' | 'Volatility' | 'Behaviour';
    severity: 'POSITIVE' | 'INFO' | 'WARNING' | 'CRITICAL';
    evidence: string;
    recommendation: string;
  }> = [];

  if (params.totalTrades === 0) {
    deterministic.push({
      title: 'No Verified Trading History Recorded Yet',
      category: 'Performance',
      severity: 'INFO',
      evidence: `Active data view (${params.sourceLabel}) has 0 completed trades.`,
      recommendation:
        'Execute virtual practice trades in Paper Trading or upload your broker CSV statement to unlock personalized P&L, drawdown, and behavioral AI insights.',
    });
  } else {
    if (params.avgLoss > 0 && params.avgProfit > 0 && params.avgLoss > params.avgProfit * 1.25) {
      const ratio = (params.avgLoss / params.avgProfit).toFixed(2);
      deterministic.push({
        title: `Average Loss Exceeds Average Win (${ratio}x)`,
        category: 'Risk',
        severity: 'WARNING',
        evidence: `Average loss is ${params.currency} ${params.avgLoss.toFixed(2)} vs average win ${params.currency} ${params.avgProfit.toFixed(2)} across ${params.totalTrades} trades.`,
        recommendation:
          'Tighten stop-loss discipline and target at least 1:1.5 to 1:2 risk-reward before entering new positions.',
      });
    } else if (params.netPnl > 0 && (params.profitFactor == null || params.profitFactor >= 1.3)) {
      deterministic.push({
        title: 'Positive Risk-Adjusted Expectancy',
        category: 'Performance',
        severity: 'POSITIVE',
        evidence: `Net P&L ${params.currency} +${params.netPnl.toFixed(2)} with ${params.winRatePct}% win rate${params.profitFactor != null ? ` and Profit Factor ${params.profitFactor}` : ''}.`,
        recommendation:
          'Maintain consistent position sizing and avoid increasing leverage after winning streaks.',
      });
    } else {
      deterministic.push({
        title: 'Negative Net P&L Requiring Drawdown Review',
        category: 'Performance',
        severity: 'WARNING',
        evidence: `Net P&L is ${params.currency} ${params.netPnl.toFixed(2)} with max drawdown ${params.currency} ${params.maxDrawdown.toFixed(2)} (${params.winRatePct}% win rate).`,
        recommendation:
          'Reduce position sizes by 30%–50% until win-rate stability and positive profit factor recover.',
      });
    }

    if (params.worstAsset && params.worstAsset.pnl < 0) {
      deterministic.push({
        title: `Loss Concentration in ${params.worstAsset.asset}`,
        category: 'Behaviour',
        severity: 'WARNING',
        evidence: `${params.worstAsset.asset} accounts for ${params.currency} ${params.worstAsset.pnl.toFixed(2)} across ${params.worstAsset.trades} trade(s).`,
        recommendation: `Pause trading ${params.worstAsset.asset} temporarily or audit entry/stop-loss timing on this instrument.`,
      });
    }
  }

  if (params.unprotectedPositionsCount > 0) {
    deterministic.push({
      title: `${params.unprotectedPositionsCount} Open Position(s) Missing Stop-Loss`,
      category: 'Risk',
      severity: 'CRITICAL',
      evidence: `${params.unprotectedPositionsCount} open paper trade(s) have no Stop-Loss configured while total exposure is ${params.openExposurePct.toFixed(1)}%.`,
      recommendation:
        'Attach explicit Stop-Loss levels to every open position immediately to cap worst-case drawdown.',
    });
  } else if (params.openExposurePct > 50) {
    deterministic.push({
      title: `Elevated Capital Exposure (${params.openExposurePct.toFixed(1)}%)`,
      category: 'Risk',
      severity: 'WARNING',
      evidence: `${params.openExposurePct.toFixed(1)}% of virtual account equity is currently deployed across open positions.`,
      recommendation: 'Keep total simultaneous capital exposure below 40%–50% to preserve drawdown buffer.',
    });
  }

  if (params.highestVolatilityAsset && params.highestVolatilityAsset.volatilityPct >= 1.5) {
    deterministic.push({
      title: `High Market Volatility on ${params.highestVolatilityAsset.asset}`,
      category: 'Volatility',
      severity: 'WARNING',
      evidence: `Live 14-period ATR volatility on ${params.highestVolatilityAsset.asset} is ${params.highestVolatilityAsset.volatilityPct.toFixed(2)}%.`,
      recommendation:
        'Widen stop-loss distance proportionally to ATR and scale down trade quantity during high-volatility sessions.',
    });
  }

  if (params.latestRiskScore != null && params.latestRiskScore >= 61) {
    deterministic.push({
      title: `Recent Risk Audit Scored ${params.latestRiskScore}/100`,
      category: 'Risk',
      severity: params.latestRiskScore >= 81 ? 'CRITICAL' : 'WARNING',
      evidence: `Your most recent pre-trade risk audit flagged elevated exposure (${params.latestRiskScore}/100).`,
      recommendation:
        'Re-run the Risk Detection engine with smaller size or tighter stop-loss before confirming trades.',
    });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are a quantitative trading intelligence coach generating 4 concise, data-grounded dashboard insights for a retail trader.
Cite ONLY these verified numbers — never invent figures:
- Data Source: ${params.sourceLabel} (Currency: ${params.currency})
- Total Trades: ${params.totalTrades} | Win Rate: ${params.winRatePct}% | Net P&L: ${params.netPnl}
- Avg Profit: ${params.avgProfit} | Avg Loss: ${params.avgLoss} | Profit Factor: ${params.profitFactor ?? 'N/A'} | Max Drawdown: ${params.maxDrawdown}
- Open Paper Exposure: ${params.openExposurePct}% | Positions Without Stop-Loss: ${params.unprotectedPositionsCount}
- Latest Risk Score: ${params.latestRiskScore ?? 'None'}
- Highest Live Volatility Asset: ${params.highestVolatilityAsset ? `${params.highestVolatilityAsset.asset} (${params.highestVolatilityAsset.volatilityPct}% ATR)` : 'N/A'}
- Best Asset: ${params.bestAsset ? `${params.bestAsset.asset} (${params.bestAsset.pnl})` : 'N/A'}
- Worst Asset: ${params.worstAsset ? `${params.worstAsset.asset} (${params.worstAsset.pnl})` : 'N/A'}

Return JSON with an array "insights" of 3 to 4 actionable insight objects.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING, enum: ['Performance', 'Risk', 'Volatility', 'Behaviour'] },
                  severity: { type: Type.STRING, enum: ['POSITIVE', 'INFO', 'WARNING', 'CRITICAL'] },
                  evidence: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                },
                required: ['title', 'category', 'severity', 'evidence', 'recommendation'],
              },
            },
          },
          required: ['insights'],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as {
      insights?: Array<{
        title: string;
        category: 'Performance' | 'Risk' | 'Volatility' | 'Behaviour';
        severity: 'POSITIVE' | 'INFO' | 'WARNING' | 'CRITICAL';
        evidence: string;
        recommendation: string;
      }>;
    };

    if (Array.isArray(parsed.insights) && parsed.insights.length > 0) {
      return { insights: parsed.insights.slice(0, 5), aiGenerated: true };
    }
    return { insights: deterministic.slice(0, 5), aiGenerated: false };
  } catch (err) {
    return {
      insights: deterministic.slice(0, 5),
      aiGenerated: false,
      aiError: err instanceof Error ? err.message : 'AI insights fallback active',
    };
  }
}

export async function generateSimReportAiRecommendations(params: {
  sessionName: string;
  currency: string;
  initialBalance: number;
  finalEquity: number;
  netPnl: number;
  returnPct: number;
  totalTrades: number;
  winRatePct: number;
  profitFactor: number | null;
  maxDrawdown: number;
  avgWin: number;
  avgLoss: number;
  stopLossCoveragePct: number;
  currentExposurePct: number;
  bestTradeLabel: string;
  worstTradeLabel: string;
}): Promise<{ aiSummary: string; aiRecommendations: string[]; aiError?: string }> {
  const fallbackSummary =
    params.totalTrades === 0
      ? `Simulation "${params.sessionName}" currently holds ${params.currency} ${params.finalEquity.toFixed(2)} virtual equity with 0 closed trades. Execute and close simulated trades to build full expectancy metrics.`
      : `Across ${params.totalTrades} simulated trades in "${params.sessionName}", net P&L is ${params.currency} ${params.netPnl.toFixed(2)} (${params.returnPct >= 0 ? '+' : ''}${params.returnPct}%), with a ${params.winRatePct}% win rate, average win ${params.avgWin.toFixed(2)}, average loss ${params.avgLoss.toFixed(2)}, and max drawdown ${params.maxDrawdown.toFixed(2)}.`;

  const fallbackRecs: string[] = [];
  if (params.stopLossCoveragePct < 100 && params.totalTrades > 0) {
    fallbackRecs.push(
      `Only ${params.stopLossCoveragePct}% of positions had Stop-Loss protection. Attach a hard Stop-Loss on 100% of simulated trades.`
    );
  }
  if (params.avgLoss > params.avgWin && params.avgWin > 0) {
    fallbackRecs.push(
      `Average loss (${params.avgLoss.toFixed(2)}) exceeds average win (${params.avgWin.toFixed(2)}). Enforce at least a 1:1.5 risk-to-reward target before entry.`
    );
  }
  if (params.currentExposurePct > 50) {
    fallbackRecs.push(
      `Active capital exposure (${params.currentExposurePct.toFixed(1)}%) is elevated. Cap deployed virtual capital below 40% to reduce drawdown risk.`
    );
  }
  if (fallbackRecs.length < 3) {
    fallbackRecs.push(
      'Limit per-trade risk to 1%–2% of virtual equity and review asset-wise P&L before repeating losing setups.',
      'Use Limit orders near technical support/resistance instead of chasing extended market candles.'
    );
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are a trading performance coach reviewing a retail trader's Paper Trading simulation report.
Base every statement strictly on these verified simulation figures:
- Session: ${params.sessionName} (${params.currency})
- Initial Balance: ${params.initialBalance} | Final Equity: ${params.finalEquity} | Net P&L: ${params.netPnl} (${params.returnPct}%)
- Closed Trades: ${params.totalTrades} | Win Rate: ${params.winRatePct}% | Profit Factor: ${params.profitFactor ?? 'N/A'}
- Avg Win: ${params.avgWin} | Avg Loss: ${params.avgLoss} | Max Drawdown: ${params.maxDrawdown}
- Stop-Loss Coverage: ${params.stopLossCoveragePct}% | Current Exposure: ${params.currentExposurePct}%
- Best Trade: ${params.bestTradeLabel} | Worst Trade: ${params.worstTradeLabel}

Return JSON with a 2-3 sentence "aiSummary" and 4 specific "aiRecommendations" strings.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiSummary: { type: Type.STRING },
            aiRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['aiSummary', 'aiRecommendations'],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as {
      aiSummary?: string;
      aiRecommendations?: string[];
    };
    return {
      aiSummary: parsed.aiSummary || fallbackSummary,
      aiRecommendations:
        Array.isArray(parsed.aiRecommendations) && parsed.aiRecommendations.length > 0
          ? parsed.aiRecommendations.slice(0, 6)
          : fallbackRecs,
    };
  } catch (err) {
    return {
      aiSummary: fallbackSummary,
      aiRecommendations: fallbackRecs,
      aiError: err instanceof Error ? err.message : 'AI coaching unavailable',
    };
  }
}
