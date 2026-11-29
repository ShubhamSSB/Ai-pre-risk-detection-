import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  generateCsvAiFeedback,
  generateDashboardAiInsights,
  generateMarketIntelligence,
  generateRiskAiExplanation,
} from './server/aiService.ts';
import {
  clearSessionCookie,
  createSession,
  generateResetCode,
  hashPassword,
  requireAuth,
  revokeAllUserSessions,
  revokeSession,
  setSessionCookie,
  verifyPassword,
  verifyResetCode,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { previewCsvFile, processCsvTrades } from './server/csvEngine.ts';
import { db, formatPublicUser, type UserRow } from './server/db.ts';
import {
  computeMarketStatus,
  computeTechnicalAndFlow,
  fetchChartBundle,
  fetchDashboardMarketCards,
  fetchMarketData,
  fetchWatchlistQuotes,
  INSTRUMENT_CATALOG,
  SUPPORTED_TIMEFRAMES,
} from './server/marketData.ts';
import { buildRiskAnalyticsOverview, evaluateTradeRisk } from './server/riskEngine.ts';
import {
  buildPnlAnalytics,
  buildSimPerformanceReport,
  cancelPendingSimOrder,
  closeSimPositionManually,
  createSimSession,
  evaluatePreTradeSimRisk,
  getOrCreateDefaultSimSession,
  listSimOrders,
  listUserSimSessions,
  modifySimOrder,
  placeSimOrder,
  syncAndBuildSimSnapshot,
  updateSimSessionStatus,
} from './server/simEngine.ts';
import type {
  CsvAnalysisReport,
  CsvColumnMapping,
  DashboardAnalyticsResponse,
  DashboardNotificationItem,
  MarketAnalysisReport,
  RiskAssessmentReport,
  RiskInputPayload,
} from './server/types.ts';

dotenv.config();

const PORT = 3000;
const app = express();
app.set('trust proxy', 1);

app.use(express.json({ limit: '6mb' }));
app.use(cookieParser());

// Secure CSV upload handling (in-memory buffer, max 5MB, CSV extension/MIME check only)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedMimes = ['text/csv', 'application/vnd.ms-excel', 'text/plain', 'application/csv', ''];
    if (ext !== '.csv' || !allowedMimes.includes((file.mimetype || '').toLowerCase())) {
      cb(new Error('Only valid .csv files up to 5 MB are allowed.'));
      return;
    }
    cb(null, true);
  },
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ============================================================================
// PHASE 1: AUTHENTICATION ROUTES
// ============================================================================

app.post('/api/auth/register', (req, res) => {
  try {
    const fullName = String(req.body?.fullName ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const confirmPassword = String(req.body?.confirmPassword ?? password);

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const info = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, password_salt)
         VALUES (?, ?, ?, ?)`
      )
      .run(fullName, email, hash, salt);

    const userRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(info.lastInsertRowid) as UserRow;
    const { token, expiresAt } = createSession(userRow.id, true);
    setSessionCookie(res, token, expiresAt);

    res.status(201).json({
      token,
      user: formatPublicUser(userRow),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Registration failed.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Please provide a valid email address and password.' });
      return;
    }

    const userRow = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as UserRow | undefined;
    if (!userRow || !verifyPassword(password, userRow.password_hash, userRow.password_salt)) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const { token, expiresAt } = createSession(userRow.id, rememberMe);
    if (rememberMe) {
      setSessionCookie(res, token, expiresAt);
    } else {
      clearSessionCookie(res);
    }

    res.json({
      token,
      user: formatPublicUser(userRow),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Login failed.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    user: req.user,
  });
});

app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.sessionToken) {
    revokeSession(req.sessionToken);
  }
  clearSessionCookie(res);
  res.json({ success: true });
});

app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const userRow = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: number } | undefined;
    if (!userRow) {
      // Avoid enumerating whether account exists while being helpful
      res.json({
        message: 'If an account matches that email, a 6-digit recovery code has been issued.',
      });
      return;
    }
    const code = generateResetCode(userRow.id);
    // In local/preview environments without SMTP configured, return recovery code clearly for testing
    const hasSmtp = Boolean(process.env.SMTP_HOST);
    res.json({
      message: hasSmtp
        ? 'A 6-digit password recovery code has been sent to your email.'
        : 'Local development mode (no SMTP server configured): use the 6-digit recovery code shown below within 15 minutes.',
      devRecoveryCode: hasSmtp ? undefined : code,
    });
  } catch {
    res.status(500).json({ error: 'Could not initiate password reset.' });
  }
});

app.post('/api/auth/reset-password', (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const code = String(req.body?.code ?? '').trim();
    const newPassword = String(req.body?.newPassword ?? '');

    if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(code)) {
      res.status(400).json({ error: 'Provide a valid email and 6-digit recovery code.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const userRow = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: number } | undefined;
    if (!userRow || !verifyResetCode(userRow.id, code)) {
      res.status(400).json({ error: 'Invalid or expired recovery code.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    db.prepare(`UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?`).run(hash, salt, userRow.id);
    revokeAllUserSessions(userRow.id);

    res.json({ message: 'Password updated successfully. You may now log in with your new password.' });
  } catch {
    res.status(500).json({ error: 'Password reset failed.' });
  }
});

// ============================================================================
// PHASE 2: DASHBOARD & SETTINGS ROUTES
// ============================================================================

async function buildUserDashboardAnalytics(
  userId: number,
  source: 'paper' | 'csv' | 'combined',
  range: string,
  fromDate?: string,
  toDate?: string
): Promise<DashboardAnalyticsResponse> {
  const simSessions = db
    .prepare(`SELECT id, starting_balance, available_cash, currency FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC`)
    .all(userId) as Array<{ id: number; starting_balance: number; available_cash: number; currency: string }>;

  const simTrades = db
    .prepare(
      `SELECT display_name, net_pnl, brokerage_charges, slippage_cost, opened_at, closed_at
       FROM sim_trades WHERE user_id = ? ORDER BY closed_at ASC`
    )
    .all(userId) as Array<{
    display_name: string;
    net_pnl: number;
    brokerage_charges: number;
    slippage_cost: number;
    opened_at: string;
    closed_at: string;
  }>;

  const latestCsv = db
    .prepare(`SELECT file_name, report_json FROM csv_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
    .get(userId) as { file_name: string; report_json: string } | undefined;

  let csvTrades: Array<{ symbol: string; netPnl: number; charges: number; closedAt: string }> = [];
  if (latestCsv) {
    try {
      const parsed = JSON.parse(latestCsv.report_json) as CsvAnalysisReport;
      if (Array.isArray(parsed.stats?.cumulativeCurve) && parsed.stats.cumulativeCurve.length > 0) {
        csvTrades = parsed.stats.cumulativeCurve.map((c) => ({
          symbol: c.symbol || 'Instrument',
          netPnl: Number(c.tradePnl || 0),
          charges: 0,
          closedAt: c.date,
        }));
      }
    } catch {
      csvTrades = [];
    }
  }

  const paperTrades = simTrades.map((t) => ({
    symbol: t.display_name,
    netPnl: Number(t.net_pnl),
    charges: Number(t.brokerage_charges || 0) + Number(t.slippage_cost || 0),
    openedAt: t.opened_at,
    closedAt: t.closed_at,
  }));

  const primarySession = simSessions[0];
  const startingCapital = source === 'csv' ? 100000 : primarySession?.starting_balance ?? 100000;
  const currency = source === 'csv' ? 'USD' : primarySession?.currency || 'INR';

  let activeTrades: Array<{ symbol: string; netPnl: number; charges: number; openedAt?: string; closedAt: string }> = [];
  let sourceLabel = 'Paper Trading (Virtual Trades)';
  if (source === 'paper') {
    activeTrades = paperTrades;
    sourceLabel = 'Paper Trading (Virtual Trades)';
  } else if (source === 'csv') {
    activeTrades = csvTrades;
    sourceLabel = latestCsv ? `Uploaded CSV (${latestCsv.file_name})` : 'Uploaded CSV Trading History';
  } else {
    activeTrades = [...paperTrades, ...csvTrades];
    sourceLabel = `Combined View (Paper Trades + ${latestCsv ? latestCsv.file_name : 'CSV'})`;
  }

  const pnl = buildPnlAnalytics({
    sourceLabel,
    currency,
    startingCapital,
    unrealizedPnl: 0,
    trades: activeTrades,
    range,
    fromDate,
    toDate,
  });

  const riskRows = db
    .prepare(
      `SELECT id, symbol, overall_score, risk_category, created_at
       FROM risk_assessments WHERE user_id = ? ORDER BY id ASC LIMIT 40`
    )
    .all(userId) as Array<{
    id: number;
    symbol: string;
    overall_score: number;
    risk_category: string;
    created_at: string;
  }>;

  const marketCards = await fetchDashboardMarketCards();
  const marketVolatility = marketCards
    .filter((c) => c.volatilityPct != null)
    .map((c) => ({
      asset: c.shortLabel || c.displayName,
      volatilityPct: Number(c.volatilityPct ?? 0),
      changePercent: Number(c.changePercent ?? 0),
    }));

  const currentEquity = Number((startingCapital + pnl.netPnl).toFixed(2));

  return {
    source,
    sourceLabel,
    currency,
    range,
    hasPaperTrades: paperTrades.length > 0,
    hasCsvTrades: csvTrades.length > 0,
    summary: {
      totalTrades: pnl.totalTrades,
      winningTrades: pnl.winningTrades,
      losingTrades: pnl.losingTrades,
      breakevenTrades: pnl.breakevenTrades,
      winRatePct: pnl.winRatePct,
      totalProfit: pnl.totalProfit,
      totalLoss: pnl.totalLoss,
      netPnl: pnl.netPnl,
      avgProfit: pnl.avgProfit,
      avgLoss: pnl.avgLoss,
      profitFactor: pnl.profitFactor,
      maxDrawdown: pnl.maxDrawdown,
      startingCapital,
      currentEquity,
    },
    charts: {
      cumulativePnl: pnl.cumulativeCurve,
      dailyPnl: pnl.dailyPnlSeries,
      monthlyPnl: pnl.monthlyPnlSeries,
      winVsLossDonut: [
        { name: 'Winning Trades', value: pnl.winningTrades },
        { name: 'Losing Trades', value: pnl.losingTrades },
        ...(pnl.breakevenTrades > 0 ? [{ name: 'Breakeven', value: pnl.breakevenTrades }] : []),
      ],
      assetWisePerformance: pnl.assetWisePnl,
      riskScoreHistory: riskRows.map((r) => ({
        id: r.id,
        date: r.created_at.slice(0, 10),
        label: `${r.symbol} (${r.created_at.slice(5, 10)})`,
        score: r.overall_score,
        category: r.risk_category,
        symbol: r.symbol,
      })),
      marketVolatility,
      tradingActivity: pnl.dailyPnlSeries.map((d) => ({
        date: d.date,
        trades: d.trades,
        netPnl: d.pnl,
      })),
    },
  };
}

app.get('/api/dashboard/overview', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const forceRefresh = req.query.refresh === '1';
    const marketCards = await fetchDashboardMarketCards(forceRefresh);

    const latestMarketRow = db
      .prepare(`SELECT id, symbol, display_name, timeframe, verdict, direction, methodology_score, created_at FROM market_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
      .get(userId) as
      | {
          id: number;
          symbol: string;
          display_name: string;
          timeframe: string;
          verdict: string;
          direction: string;
          methodology_score: number;
          created_at: string;
        }
      | undefined;

    const latestRiskRow = db
      .prepare(`SELECT id, symbol, direction, overall_score, risk_category, created_at FROM risk_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
      .get(userId) as
      | {
          id: number;
          symbol: string;
          direction: string;
          overall_score: number;
          risk_category: string;
          created_at: string;
        }
      | undefined;

    const latestCsvRow = db
      .prepare(`SELECT id, file_name, total_trades, win_rate_pct, net_pnl, overall_result, created_at FROM csv_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
      .get(userId) as
      | {
          id: number;
          file_name: string;
          total_trades: number;
          win_rate_pct: number;
          net_pnl: number;
          overall_result: string;
          created_at: string;
        }
      | undefined;

    const counts = {
      marketCount: (db.prepare(`SELECT COUNT(*) as c FROM market_analyses WHERE user_id = ?`).get(userId) as { c: number }).c,
      riskCount: (db.prepare(`SELECT COUNT(*) as c FROM risk_assessments WHERE user_id = ?`).get(userId) as { c: number }).c,
      csvCount: (db.prepare(`SELECT COUNT(*) as c FROM csv_analyses WHERE user_id = ?`).get(userId) as { c: number }).c,
      paperTradesCount: (db.prepare(`SELECT COUNT(*) as c FROM sim_trades WHERE user_id = ?`).get(userId) as { c: number }).c,
    };

    const validQuotes = marketCards.filter((b) => b.price != null);
    const marketStatus = computeMarketStatus(validQuotes.length, marketCards.length);

    const bullishCount = validQuotes.filter((b) => b.trend === 'Bullish').length;
    const bearishCount = validQuotes.filter((b) => b.trend === 'Bearish').length;
    const avgVol =
      validQuotes.length > 0
        ? Number(
            (
              validQuotes.reduce((sum, b) => sum + (b.volatilityPct ?? 0), 0) /
              Math.max(1, validQuotes.filter((b) => b.volatilityPct != null).length)
            ).toFixed(2)
          )
        : null;

    const overallSentiment =
      validQuotes.length === 0
        ? 'Unavailable'
        : bullishCount > bearishCount
          ? 'Bullish'
          : bearishCount > bullishCount
            ? 'Bearish'
            : 'Neutral';

    // Real system notifications derived from user's actual risk/paper/market state
    const notifications: DashboardNotificationItem[] = [];
    const unprotectedOpen = (
      db
        .prepare(`SELECT COUNT(*) as c FROM sim_orders WHERE user_id = ? AND status = 'OPEN' AND stop_loss IS NULL`)
        .get(userId) as { c: number }
    ).c;
    if (unprotectedOpen > 0) {
      notifications.push({
        id: 'unprotected-paper-pos',
        severity: 'CRITICAL',
        title: `${unprotectedOpen} Open Paper Position(s) Missing Stop-Loss`,
        detail: 'Attach a protective Stop-Loss in Paper Trading to cap simulated drawdown.',
        timestamp: new Date().toISOString(),
        targetTab: 'paper',
      });
    }
    if (latestRiskRow && latestRiskRow.overall_score >= 61) {
      notifications.push({
        id: `risk-${latestRiskRow.id}`,
        severity: latestRiskRow.overall_score >= 81 ? 'CRITICAL' : 'WARNING',
        title: `${latestRiskRow.risk_category} (${latestRiskRow.overall_score}/100) on ${latestRiskRow.symbol}`,
        detail: 'Review preventive risk mitigation steps before opening live exposure.',
        timestamp: latestRiskRow.created_at,
        targetTab: 'risk',
      });
    }
    const highVolCard = validQuotes.find((q) => (q.volatilityPct ?? 0) >= 2.0);
    if (highVolCard) {
      notifications.push({
        id: `vol-${highVolCard.symbol}`,
        severity: 'WARNING',
        title: `Elevated Volatility on ${highVolCard.shortLabel || highVolCard.displayName}`,
        detail: `14-period ATR is ${highVolCard.volatilityPct}% (${highVolCard.dataSource}).`,
        timestamp: highVolCard.lastUpdated || new Date().toISOString(),
        targetTab: 'market',
      });
    }
    if (marketStatus.connectionStatus !== 'CONNECTED') {
      notifications.push({
        id: 'feed-degraded',
        severity: 'WARNING',
        title: `Market Data Feed ${marketStatus.connectionStatus}`,
        detail: `${marketStatus.connectedFeeds} of ${marketStatus.totalFeeds} benchmark feeds responded.`,
        timestamp: marketStatus.serverTimeIso,
        targetTab: 'dashboard',
      });
    }
    if (notifications.length === 0) {
      notifications.push({
        id: 'all-clear',
        severity: 'INFO',
        title: 'All Risk & Market Feeds Nominal',
        detail: `${marketStatus.connectedFeeds}/${marketStatus.totalFeeds} live/delayed feeds active and no unprotected positions detected.`,
        timestamp: marketStatus.serverTimeIso,
        targetTab: 'dashboard',
      });
    }

    res.json({
      marketCards,
      benchmarks: marketCards,
      marketStatus,
      notifications,
      marketPulse: {
        sentiment: overallSentiment,
        bullishCount,
        bearishCount,
        neutralCount: validQuotes.length - bullishCount - bearishCount,
        averageAtrPct: avgVol,
        volatilityLevel: avgVol == null ? 'Unavailable' : avgVol >= 0.9 ? 'Elevated' : avgVol >= 0.5 ? 'Moderate' : 'Calm',
      },
      latestMarket: latestMarketRow || null,
      latestRisk: latestRiskRow || null,
      latestCsv: latestCsvRow || null,
      counts,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load dashboard overview.' });
  }
});

app.get('/api/dashboard/analytics', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const rawSource = String(req.query.source ?? 'paper').toLowerCase();
    const source: 'paper' | 'csv' | 'combined' =
      rawSource === 'csv' ? 'csv' : rawSource === 'combined' ? 'combined' : 'paper';
    const range = String(req.query.range ?? 'all').toLowerCase();
    const fromDate = typeof req.query.from === 'string' ? req.query.from : undefined;
    const toDate = typeof req.query.to === 'string' ? req.query.to : undefined;

    const analytics = await buildUserDashboardAnalytics(req.user!.id, source, range, fromDate, toDate);
    res.json(analytics);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to compute dashboard analytics.' });
  }
});

app.post('/api/dashboard/insights', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const rawSource = String(req.body?.source ?? 'paper').toLowerCase();
    const source: 'paper' | 'csv' | 'combined' =
      rawSource === 'csv' ? 'csv' : rawSource === 'combined' ? 'combined' : 'paper';
    const range = String(req.body?.range ?? 'all').toLowerCase();

    const analytics = await buildUserDashboardAnalytics(userId, source, range);
    const riskOverview = buildRiskAnalyticsOverview(userId, undefined, source);
    const latestRisk = riskOverview.historicalRiskTrend[riskOverview.historicalRiskTrend.length - 1];
    const highestVol = [...analytics.charts.marketVolatility].sort((a, b) => b.volatilityPct - a.volatilityPct)[0] || null;
    const assets = analytics.charts.assetWisePerformance;
    const bestAsset = assets.length > 0 ? assets[0] : null;
    const worstAsset = assets.length > 0 ? assets[assets.length - 1] : null;

    const result = await generateDashboardAiInsights({
      sourceLabel: analytics.sourceLabel,
      currency: analytics.currency,
      totalTrades: analytics.summary.totalTrades,
      winRatePct: analytics.summary.winRatePct,
      netPnl: analytics.summary.netPnl,
      avgProfit: analytics.summary.avgProfit,
      avgLoss: analytics.summary.avgLoss,
      profitFactor: analytics.summary.profitFactor,
      maxDrawdown: analytics.summary.maxDrawdown,
      openExposurePct: riskOverview.paperPortfolioRisk?.currentExposurePct ?? 0,
      unprotectedPositionsCount: riskOverview.paperPortfolioRisk?.unprotectedPositionsCount ?? 0,
      latestRiskScore: latestRisk?.score ?? null,
      highestVolatilityAsset: highestVol ? { asset: highestVol.asset, volatilityPct: highestVol.volatilityPct } : null,
      bestAsset: bestAsset ? { asset: bestAsset.asset, pnl: bestAsset.pnl, trades: bestAsset.trades } : null,
      worstAsset: worstAsset ? { asset: worstAsset.asset, pnl: worstAsset.pnl, trades: worstAsset.trades } : null,
    });

    res.json({ ...result, sourceLabel: analytics.sourceLabel, generatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to generate dashboard insights.' });
  }
});

app.put('/api/settings/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const fullName = String(req.body?.fullName ?? req.user!.fullName).trim();
    const baseCurrency = String(req.body?.baseCurrency ?? req.user!.baseCurrency).trim().toUpperCase().slice(0, 6);
    const theme = req.body?.theme === 'light' ? 'light' : 'dark';
    const notifications = req.body?.notifications || req.user!.notifications;

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
      return;
    }

    db.prepare(
      `UPDATE users
       SET full_name = ?, base_currency = ?, theme = ?,
           notify_risk_alerts = ?, notify_macro_events = ?, notify_weekly_summary = ?
       WHERE id = ?`
    ).run(
      fullName,
      baseCurrency || 'USD',
      theme,
      notifications.riskAlerts ? 1 : 0,
      notifications.macroEvents ? 1 : 0,
      notifications.weeklySummary ? 1 : 0,
      userId
    );

    const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as UserRow;
    res.json({ user: formatPublicUser(updated) });
  } catch {
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

app.put('/api/settings/password', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }

    const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as UserRow;
    if (!verifyPassword(currentPassword, row.password_hash, row.password_salt)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    db.prepare(`UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?`).run(hash, salt, userId);

    res.json({ message: 'Password changed successfully.' });
  } catch {
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

// ============================================================================
// PHASE 3: MAIN FEATURE 1 — AI FINANCIAL MARKET ANALYSIS (FOREX-FIRST)
// ============================================================================

app.get('/api/market/instruments', requireAuth, (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  if (!q) {
    res.json({ instruments: INSTRUMENT_CATALOG });
    return;
  }
  const filtered = INSTRUMENT_CATALOG.filter(
    (item) =>
      item.symbol.toLowerCase().includes(q) ||
      item.displayName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
  );
  res.json({ instruments: filtered });
});

app.get('/api/market/watchlist', requireAuth, async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === '1';
    const items = await fetchWatchlistQuotes(forceRefresh);
    res.json({ items, lastSyncedAt: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ error: err instanceof Error ? err.message : 'Unable to load watchlist quotes.' });
  }
});

app.get('/api/market/quote', requireAuth, async (req, res) => {
  try {
    const symbol = String(req.query.symbol ?? 'EURUSD=X').trim();
    const timeframe = String(req.query.timeframe ?? '1d').trim();
    const raw = await fetchMarketData(symbol, timeframe);
    const { technical } = computeTechnicalAndFlow(raw);
    res.json({
      symbol: raw.symbol,
      displayName: raw.displayName,
      price: technical.currentPrice,
      atr14: technical.atr14,
      atrPct: technical.atrPct,
      dataSource: raw.dataSource,
      dataStatus: raw.dataStatus,
      lastUpdated: raw.lastUpdated,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch live market quote for this symbol.',
    });
  }
});

app.get('/api/market/chart', requireAuth, async (req, res) => {
  try {
    const symbol = String(req.query.symbol ?? 'EURUSD=X').trim();
    const timeframe = String(req.query.timeframe ?? '1d').trim();
    if (!SUPPORTED_TIMEFRAMES.includes(timeframe as (typeof SUPPORTED_TIMEFRAMES)[number])) {
      res.status(400).json({ error: 'Invalid timeframe selected.' });
      return;
    }
    const bundle = await fetchChartBundle(symbol, timeframe);
    res.json(bundle);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch market chart data for this instrument.',
    });
  }
});

app.post('/api/market/analyze', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const symbol = String(req.body?.symbol ?? 'EURUSD=X').trim();
    const timeframe = String(req.body?.timeframe ?? '1d').trim();
    if (!SUPPORTED_TIMEFRAMES.includes(timeframe as (typeof SUPPORTED_TIMEFRAMES)[number])) {
      res.status(400).json({ error: 'Invalid timeframe selected.' });
      return;
    }

    const raw = await fetchMarketData(symbol, timeframe);
    const { candles, technical, marketFlow, riskHighlights } = computeTechnicalAndFlow(raw);
    const aiLayers = await generateMarketIntelligence({
      symbol: raw.symbol,
      displayName: raw.displayName,
      category: raw.category,
      timeframe: raw.timeframe,
      dataSource: raw.dataSource,
      dataStatus: raw.dataStatus,
      lastUpdated: raw.lastUpdated,
      technical,
      marketFlow,
    });

    const report: MarketAnalysisReport = {
      symbol: raw.symbol,
      displayName: raw.displayName,
      assetGroup: raw.assetGroup,
      category: raw.category,
      quoteCurrency: raw.quoteCurrency,
      timeframe: raw.timeframe,
      dataSource: raw.dataSource,
      dataStatus: raw.dataStatus,
      feedType: raw.feedType,
      lastUpdated: raw.lastUpdated,
      candles,
      riskHighlights,
      technical,
      marketFlow,
      newsSentiment: aiLayers.newsSentiment,
      macroAnalysis: aiLayers.macroAnalysis,
      aiVerdict: aiLayers.aiVerdict,
      createdAt: new Date().toISOString(),
    };

    const insert = db
      .prepare(
        `INSERT INTO market_analyses (user_id, symbol, display_name, timeframe, verdict, direction, methodology_score, report_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        report.symbol,
        report.displayName,
        report.timeframe,
        report.aiVerdict.verdict,
        report.aiVerdict.marketDirection,
        report.aiVerdict.methodologyScore,
        JSON.stringify(report)
      );

    report.id = Number(insert.lastInsertRowid);
    res.json({ report });
  } catch (err) {
    res.status(502).json({
      error:
        err instanceof Error
          ? err.message
          : 'Market data feed failed for this symbol. Check the symbol format and try again.',
    });
  }
});

// ============================================================================
// LIVE MARKET SIMULATION / PAPER TRADING (INSIDE AI MARKET ANALYSIS)
// ============================================================================

app.get('/api/sim/sessions', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    let sessions = listUserSimSessions(req.user!.id);
    if (sessions.length === 0) {
      sessions = [getOrCreateDefaultSimSession(req.user!.id)];
    }
    res.json({ sessions, activeSessionId: sessions[0].id });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to load simulation sessions.' });
  }
});

app.post('/api/sim/sessions', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const startingBalance = Number(req.body?.startingBalance ?? 100000);
    if (!Number.isFinite(startingBalance) || startingBalance < 1000 || startingBalance > 100000000) {
      res.status(400).json({ error: 'Starting virtual balance must be between 1,000 and 100,000,000.' });
      return;
    }
    const session = createSimSession(req.user!.id, {
      name: typeof req.body?.name === 'string' ? req.body.name : undefined,
      startingBalance,
      currency: typeof req.body?.currency === 'string' ? req.body.currency : 'INR',
    });
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, session.id, { evaluateTriggers: false });
    res.status(201).json({ session, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create simulation session.' });
  }
});

app.get('/api/sim/sessions/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid session ID.' });
      return;
    }
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, id, {
      evaluateTriggers: false,
      range: typeof req.query.range === 'string' ? req.query.range : 'all',
      fromDate: typeof req.query.from === 'string' ? req.query.from : undefined,
      toDate: typeof req.query.to === 'string' ? req.query.to : undefined,
    });
    res.json(snapshot);
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Simulation session not found.' });
  }
});

app.post('/api/sim/sessions/:id/sync', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid session ID.' });
      return;
    }
    const range =
      typeof req.query.range === 'string'
        ? req.query.range
        : typeof req.body?.range === 'string'
          ? req.body.range
          : 'all';
    const fromDate =
      typeof req.query.from === 'string'
        ? req.query.from
        : typeof req.body?.fromDate === 'string'
          ? req.body.fromDate
          : undefined;
    const toDate =
      typeof req.query.to === 'string'
        ? req.query.to
        : typeof req.body?.toDate === 'string'
          ? req.body.toDate
          : undefined;
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, id, {
      evaluateTriggers: true,
      range,
      fromDate,
      toDate,
    });
    res.json(snapshot);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Simulation sync failed.' });
  }
});

app.patch('/api/sim/sessions/:id/status', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE';
    const session = updateSimSessionStatus(req.user!.id, id, status);
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, id, { evaluateTriggers: false });
    res.json({ session, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update session status.' });
  }
});

app.post('/api/sim/sessions/:id/pretrade-risk', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const sessionId = Number(req.params.id);
    const symbol = String(req.body?.symbol ?? '').trim();
    const side = req.body?.side === 'SELL' ? 'SELL' : 'BUY';
    const orderTypeRaw = String(req.body?.orderType ?? 'MARKET').toUpperCase();
    const orderType = orderTypeRaw === 'LIMIT' ? 'LIMIT' : orderTypeRaw === 'STOP' ? 'STOP' : 'MARKET';
    const quantity = Number(req.body?.quantity);
    const entryPrice = req.body?.entryPrice != null && String(req.body.entryPrice).trim() !== '' ? Number(req.body.entryPrice) : null;
    const stopLoss = req.body?.stopLoss != null && String(req.body.stopLoss).trim() !== '' ? Number(req.body.stopLoss) : null;
    const takeProfit = req.body?.takeProfit != null && String(req.body.takeProfit).trim() !== '' ? Number(req.body.takeProfit) : null;

    if (!symbol) {
      res.status(400).json({ error: 'Instrument symbol is required.' });
      return;
    }

    const check = await evaluatePreTradeSimRisk(req.user!.id, sessionId, {
      symbol,
      side,
      orderType,
      quantity,
      entryPrice,
      stopLoss,
      takeProfit,
    });
    res.json({ check });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Pre-trade risk evaluation failed.' });
  }
});

app.get('/api/sim/sessions/:id/orders', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: 'Invalid session ID.' });
      return;
    }
    const status = typeof req.query.status === 'string' ? req.query.status : 'ALL';
    const orders = listSimOrders(req.user!.id, sessionId, status);
    res.json({ orders });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Unable to load orders.' });
  }
});

app.get('/api/sim/sessions/:id/report', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: 'Invalid session ID.' });
      return;
    }
    const report = await buildSimPerformanceReport(req.user!.id, sessionId);
    res.json({ report });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Unable to build simulation report.' });
  }
});

app.post('/api/sim/sessions/:id/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const sessionId = Number(req.params.id);
    const symbol = String(req.body?.symbol ?? '').trim();
    const side = req.body?.side === 'SELL' ? 'SELL' : 'BUY';
    const orderTypeRaw = String(req.body?.orderType ?? 'MARKET').toUpperCase();
    const orderType = orderTypeRaw === 'LIMIT' ? 'LIMIT' : orderTypeRaw === 'STOP' ? 'STOP' : 'MARKET';
    const quantity = Number(req.body?.quantity);
    const entryPrice = req.body?.entryPrice != null && String(req.body.entryPrice).trim() !== '' ? Number(req.body.entryPrice) : null;
    const stopLoss = req.body?.stopLoss != null && String(req.body.stopLoss).trim() !== '' ? Number(req.body.stopLoss) : null;
    const takeProfit = req.body?.takeProfit != null && String(req.body.takeProfit).trim() !== '' ? Number(req.body.takeProfit) : null;
    const clientOrderId = typeof req.body?.clientOrderId === 'string' ? req.body.clientOrderId : null;

    if (!symbol) {
      res.status(400).json({ error: 'Instrument symbol is required.' });
      return;
    }

    const result = await placeSimOrder(req.user!.id, sessionId, {
      symbol,
      side,
      orderType,
      quantity,
      entryPrice,
      stopLoss,
      takeProfit,
      clientOrderId,
    });
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, sessionId, { evaluateTriggers: false });
    const message = result.deduplicated
      ? `Order #${result.order.id} was already processed (duplicate submission prevented).`
      : result.order.status === 'OPEN'
        ? `Simulated ${side} ${orderType} filled on ${result.order.displayName} @ ${result.order.entryPrice} (Qty ${result.order.quantity}).`
        : `Simulated ${side} ${orderType} order queued for ${result.order.displayName} @ ${result.order.entryPrice}.`;
    res.status(result.deduplicated ? 200 : 201).json({ ...result, message, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Virtual order placement failed.' });
  }
});

app.patch('/api/sim/orders/:orderId', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const parseOpt = (v: unknown): number | null | undefined => {
      if (v === undefined) return undefined;
      if (v === null || String(v).trim() === '') return null;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : null;
    };
    const updated = modifySimOrder(req.user!.id, orderId, {
      stopLoss: parseOpt(req.body?.stopLoss),
      takeProfit: parseOpt(req.body?.takeProfit),
      limitPrice: parseOpt(req.body?.limitPrice),
      stopPrice: parseOpt(req.body?.stopPrice),
    });
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, updated.sessionId, { evaluateTriggers: false });
    res.json({ order: updated, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to modify virtual order.' });
  }
});

app.delete('/api/sim/orders/:orderId', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const result = cancelPendingSimOrder(req.user!.id, orderId);
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, result.sessionId, { evaluateTriggers: false });
    res.json({ ...result, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to cancel pending order.' });
  }
});

app.post('/api/sim/orders/:orderId/close', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const trade = await closeSimPositionManually(req.user!.id, orderId);
    const snapshot = await syncAndBuildSimSnapshot(req.user!.id, trade.sessionId, { evaluateTriggers: false });
    res.json({ trade, snapshot });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to close position.' });
  }
});

// ============================================================================
// PHASE 4: MAIN FEATURE 2 — AI RISK DETECTION & PREVENTION ENGINE
// ============================================================================

app.post('/api/risk/analyze', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as Partial<RiskInputPayload>;
    const accountBalance = Number(body.accountBalance);
    const entryPrice = Number(body.entryPrice);
    const lotSize = Number(body.lotSize);
    const leverage = Number(body.leverage);

    if (!body.symbol || !Number.isFinite(accountBalance) || accountBalance <= 0) {
      res.status(400).json({ error: 'Valid instrument symbol and positive account balance are required.' });
      return;
    }
    if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
      res.status(400).json({ error: 'Entry price must be a positive number.' });
      return;
    }
    if (!Number.isFinite(lotSize) || lotSize <= 0) {
      res.status(400).json({ error: 'Position / Lot size must be greater than zero.' });
      return;
    }
    if (!Number.isFinite(leverage) || leverage < 1 || leverage > 2000) {
      res.status(400).json({ error: 'Leverage must be between 1 and 2000.' });
      return;
    }

    const payload: RiskInputPayload = {
      symbol: String(body.symbol).trim(),
      direction: body.direction === 'SELL' ? 'SELL' : 'BUY',
      accountBalance,
      accountCurrency: String(body.accountCurrency || req.user!.baseCurrency || 'USD').trim().toUpperCase(),
      entryPrice,
      stopLoss: body.stopLoss != null && String(body.stopLoss).trim() !== '' && Number.isFinite(Number(body.stopLoss)) ? Number(body.stopLoss) : null,
      takeProfit: body.takeProfit != null && String(body.takeProfit).trim() !== '' && Number.isFinite(Number(body.takeProfit)) ? Number(body.takeProfit) : null,
      lotSize,
      contractSize: Number.isFinite(Number(body.contractSize)) && Number(body.contractSize) > 0 ? Number(body.contractSize) : 100000,
      leverage,
      consecutiveLosses: Math.max(0, Number(body.consecutiveLosses) || 0),
      tradesToday: Math.max(0, Number(body.tradesToday) || 0),
      singleAssetExposurePct: Math.max(0, Math.min(100, Number(body.singleAssetExposurePct) || 0)),
      emotionalState: body.emotionalState || 'Calm & Disciplined',
      highImpactNewsSoon: Boolean(body.highImpactNewsSoon),
      tradingSession: body.tradingSession || 'London / NY Overlap (Peak Liquidity)',
      notes: typeof body.notes === 'string' ? body.notes.slice(0, 500) : undefined,
    };

    const deterministic = await evaluateTradeRisk(payload);
    const { aiExplanation, detailedReport, aiError } = await generateRiskAiExplanation(deterministic);

    const report: RiskAssessmentReport = {
      ...deterministic,
      aiExplanation,
      detailedReport,
      aiError,
      createdAt: new Date().toISOString(),
    };

    const insert = db
      .prepare(
        `INSERT INTO risk_assessments (user_id, symbol, direction, overall_score, risk_category, report_json)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        report.symbol,
        report.direction,
        report.overallScore,
        report.riskCategory,
        JSON.stringify(report)
      );

    report.id = Number(insert.lastInsertRowid);
    res.json({ report });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Risk analysis failed.' });
  }
});

app.get('/api/risk/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT id, symbol, direction, overall_score, risk_category, created_at
       FROM risk_assessments
       WHERE user_id = ?
       ORDER BY id DESC LIMIT 20`
    )
    .all(req.user!.id);
  res.json({ items: rows });
});

app.get('/api/risk/analytics', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const rawDays = req.query.rangeDays ?? req.query.days;
    const days = rawDays ? Number(rawDays) : undefined;
    const rawSource = String(req.query.source ?? 'paper').toLowerCase();
    const source: 'csv' | 'paper' | 'combined' =
      rawSource === 'csv' ? 'csv' : rawSource === 'combined' ? 'combined' : 'paper';
    const analytics = buildRiskAnalyticsOverview(req.user!.id, Number.isFinite(days) ? days : undefined, source);
    res.json(analytics);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to build risk analytics.' });
  }
});

// ============================================================================
// PHASE 5: MAIN FEATURE 3 — CSV UPLOAD & AI TRADING ANALYSIS
// ============================================================================

app.post('/api/csv/preview', requireAuth, (req: AuthenticatedRequest, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Invalid CSV upload.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'Please select a .csv file to upload.' });
      return;
    }
    try {
      const csvText = req.file.buffer.toString('utf-8');
      const preview = previewCsvFile(csvText);
      res.json({
        fileName: path.basename(req.file.originalname),
        fileSize: req.file.size,
        ...preview,
      });
    } catch (parseErr) {
      res.status(400).json({ error: parseErr instanceof Error ? parseErr.message : 'Failed to parse CSV file.' });
    }
  });
});

app.post('/api/csv/analyze', requireAuth, (req: AuthenticatedRequest, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Invalid CSV upload.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No CSV file received.' });
      return;
    }

    try {
      const mappingStr = String(req.body?.mapping ?? '{}');
      const mapping = JSON.parse(mappingStr) as CsvColumnMapping;
      const csvText = req.file.buffer.toString('utf-8');
      const fileName = path.basename(req.file.originalname).replace(/[^\w.\-\s()]/g, '_');

      const { dataQuality, stats, sampleRows } = processCsvTrades(csvText, mapping);
      const aiFeedback = await generateCsvAiFeedback(fileName, dataQuality, stats);

      const report: CsvAnalysisReport = {
        fileName,
        dataQuality,
        stats,
        aiFeedback,
        sampleRows,
        createdAt: new Date().toISOString(),
      };

      const insert = db
        .prepare(
          `INSERT INTO csv_analyses (user_id, file_name, total_trades, win_rate_pct, net_pnl, overall_result, report_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          req.user!.id,
          report.fileName,
          report.stats.totalTrades,
          report.stats.winRatePct,
          report.stats.netPnl,
          report.aiFeedback.overallResult,
          JSON.stringify(report)
        );

      report.id = Number(insert.lastInsertRowid);
      res.json({ report });
    } catch (procErr) {
      res.status(400).json({
        error: procErr instanceof Error ? procErr.message : 'CSV trading analysis failed.',
      });
    }
  });
});

// ============================================================================
// PHASE 6: USER-SPECIFIC ANALYSIS HISTORY (VIEW & DELETE WITH OWNERSHIP CHECKS)
// ============================================================================

app.get('/api/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;

  const market = db
    .prepare(
      `SELECT id, symbol, display_name, timeframe, verdict, direction, methodology_score, created_at
       FROM market_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 50`
    )
    .all(userId);

  const risk = db
    .prepare(
      `SELECT id, symbol, direction, overall_score, risk_category, created_at
       FROM risk_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 50`
    )
    .all(userId);

  const csv = db
    .prepare(
      `SELECT id, file_name, total_trades, win_rate_pct, net_pnl, overall_result, created_at
       FROM csv_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 50`
    )
    .all(userId);

  res.json({ market, risk, csv });
});

app.get('/api/history/:type/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const type = String(req.params.type);
  const id = Number(req.params.id);
  const userId = req.user!.id;

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid record ID.' });
    return;
  }

  let table = '';
  if (type === 'market') table = 'market_analyses';
  else if (type === 'risk') table = 'risk_assessments';
  else if (type === 'csv') table = 'csv_analyses';
  else {
    res.status(400).json({ error: 'Invalid history type.' });
    return;
  }

  const row = db
    .prepare(`SELECT id, report_json, created_at FROM ${table} WHERE id = ? AND user_id = ?`)
    .get(id, userId) as { id: number; report_json: string; created_at: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Report not found or access denied.' });
    return;
  }

  const report = JSON.parse(row.report_json);
  report.id = row.id;
  report.createdAt = report.createdAt || row.created_at;
  res.json({ type, report });
});

app.delete('/api/history/:type/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const type = String(req.params.type);
  const id = Number(req.params.id);
  const userId = req.user!.id;

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid record ID.' });
    return;
  }

  let table = '';
  if (type === 'market') table = 'market_analyses';
  else if (type === 'risk') table = 'risk_assessments';
  else if (type === 'csv') table = 'csv_analyses';
  else {
    res.status(400).json({ error: 'Invalid history type.' });
    return;
  }

  const result = db.prepare(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`).run(id, userId);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Record not found or already deleted.' });
    return;
  }

  res.json({ deleted: true });
});

// ============================================================================
// SERVER BOOTSTRAP (DEV VITE MIDDLEWARE + PROD STATIC DIST)
// ============================================================================

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Veltrix FX server running on http://localhost:${PORT}`);
  });
}

startServer();
