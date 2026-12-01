# Veltrix FX — Complete Project Source Code (For Project Report)

This file contains the exact, complete source code of the entire full-stack application (Frontend + Backend + Database + AI & Risk Engines + Paper Trading + Windows Launcher).

## Table of Contents
1. `package.json` (50 lines)
2. `index.html` (21 lines)
3. `start-app.bat` (107 lines)
4. `server.ts` (1392 lines)
5. `server/types.ts` (700 lines)
6. `server/db.ts` (226 lines)
7. `server/auth.ts` (160 lines)
8. `server/marketData.ts` (1311 lines)
9. `server/aiService.ts` (818 lines)
10. `server/riskEngine.ts` (858 lines)
11. `server/csvEngine.ts` (563 lines)
12. `server/simEngine.ts` (1434 lines)
13. `src/main.tsx` (6 lines)
14. `src/index.css` (43 lines)
15. `src/types.ts` (771 lines)
16. `src/App.tsx` (242 lines)
17. `src/utils/api.ts` (56 lines)
18. `src/utils/pdfReport.ts` (542 lines)
19. `src/components/AuthScreen.tsx` (535 lines)
20. `src/components/Layout.tsx` (361 lines)
21. `src/components/DashboardView.tsx` (1177 lines)
22. `src/components/MarketAnalysisView.tsx` (827 lines)
23. `src/components/LiveCandlestickChart.tsx` (950 lines)
24. `src/components/MarketSimulatorPanel.tsx` (1028 lines)
25. `src/components/RiskDetectionView.tsx` (1545 lines)
26. `src/components/CsvAnalysisView.tsx` (726 lines)
27. `src/components/PaperTradingView.tsx` (1683 lines)
28. `src/components/PnlAnalyticsPanel.tsx` (398 lines)
29. `src/components/HistoryView.tsx` (287 lines)
30. `src/components/ReportsView.tsx` (380 lines)
31. `src/components/SettingsView.tsx` (338 lines)

---
## File: `package.json`

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "node server.ts",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^3.6.1",
    "@tailwindcss/vite": "^4.3.3",
    "@types/better-sqlite3": "^9.6.0",
    "@types/cookie-parser": "^1.4.10",
    "@types/multer": "^2.3.0",
    "@types/papaparse": "^5.5.2",
    "@vitejs/plugin-react": "^6.1.1",
    "better-sqlite3": "^13.2.0",
    "cookie-parser": "^1.4.7",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "jspdf": "^4.2.1",
    "jspdf-autotable": "^5.0.9",
    "lightweight-charts": "^5.3.0",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "multer": "^2.5.0",
    "papaparse": "^5.7.1",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "recharts": "^3.11.2",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "@types/express": "^4.17.21"
  }
}
```

---
## File: `index.html`

```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Veltrix FX — AI Forex Market Analysis &amp; Risk Prevention</title>
    <meta name="description" content="AI-powered Forex and financial market intelligence, pre-trade risk detection and prevention engine, and CSV trading performance analytics for retail traders." />
    <meta property="og:title" content="Veltrix FX — AI Forex Market Analysis &amp; Risk Prevention" />
    <meta property="og:description" content="AI-powered Forex and financial market intelligence, pre-trade risk detection and prevention engine, and CSV trading performance analytics for retail traders." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body class="bg-slate-50 dark:bg-[#0A0E17] text-slate-900 dark:text-slate-100 antialiased selection:bg-sky-500/20 selection:text-sky-600 dark:selection:text-sky-300">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---
## File: `start-app.bat`

```bat
@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
title Veltrix FX - AI Financial Market Analysis ^& Risk System

cd /d "%~dp0"

echo ============================================================================
echo   VELTRIX FX - AI Financial Market Analysis, Risk Detection ^& Paper Trading
echo ============================================================================
echo.

:: 1. Verify Node.js is installed
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in your system PATH.
    echo         Please download and install Node.js LTS from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Node.js detected: !NODE_VER!

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm was not found. Please reinstall Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: 2. Ensure .env file exists
if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env file from .env.example...
        copy /Y ".env.example" ".env" >nul
        echo [NOTE] Please add your GEMINI_API_KEY inside .env for full AI explanations.
        echo.
    ) else (
        echo [INFO] Creating default .env file...
        (
            echo GEMINI_API_KEY="MY_GEMINI_API_KEY"
            echo APP_URL="http://localhost:3000"
            echo DATABASE_PATH="./data/veltrix_fx.db"
        ) > ".env"
    )
)

findstr /C:"MY_GEMINI_API_KEY" ".env" >nul 2>&1
if not errorlevel 1 (
    echo [TIP] GEMINI_API_KEY in .env is still set to the placeholder value.
    echo       Core charts, risk engine, CSV stats, and paper trading work immediately;
    echo       set your real GEMINI_API_KEY in .env to enable Gemini AI insights.
    echo.
)

:: 3. Install dependencies if node_modules is missing
if not exist "node_modules" (
    echo [INFO] First-time setup: installing project dependencies...
    echo        This may take 1-2 minutes.
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection or Node.js version.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully.
    echo.
) else (
    echo [OK] Dependencies folder ^(node_modules^) found.
)

:: 4. Check if port 3000 is already listening
netstat -ano 2>nul | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [INFO] Port 3000 is already in use. Opening http://localhost:3000 in your browser...
    start "" "http://localhost:3000"
    echo.
    pause
    exit /b 0
)

:: 5. Open browser automatically once server starts, then run the full-stack server
echo [START] Starting Veltrix FX full-stack server on http://localhost:3000 ...
echo         Keep this window open while using the app. Press Ctrl+C to stop.
echo.

start "" /b cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"

call npm run dev

if errorlevel 1 (
    echo.
    echo [ERROR] The server stopped with an error. Review the messages above.
    echo.
    pause
    exit /b 1
)

endlocal
```

---
## File: `server.ts`

```typescript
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
```

---
## File: `server/types.ts`

```typescript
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

export interface MarketOverviewCardQuote {
  symbol: string;
  displayName: string;
  shortLabel: string;
  assetGroup: AssetGroup;
  category: string;
  quoteCurrency: string;
  exchange: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volatilityPct: number | null;
  trend: 'Bullish' | 'Bearish' | 'Neutral' | 'Unavailable';
  sparkline: number[];
  dataSource: string;
  dataStatus: string;
  feedType: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string | null;
  error?: string;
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
  targetTab: 'dashboard' | 'market' | 'risk' | 'csv' | 'paper' | 'history' | 'reports';
}

export interface DashboardAiInsight {
  title: string;
  category: 'Performance' | 'Risk' | 'Volatility' | 'Behaviour';
  severity: 'POSITIVE' | 'INFO' | 'WARNING' | 'CRITICAL';
  evidence: string;
  recommendation: string;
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
```

---
## File: `server/db.ts`

```typescript
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const configuredDbPath = process.env.DATABASE_PATH?.trim() || './data/veltrix_fx.db';
const resolvedDbPath = path.resolve(process.cwd(), configuredDbPath);
const dbDir = path.dirname(resolvedDbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(resolvedDbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// PostgreSQL-compatible relational schema initialized on SQLite
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    base_currency TEXT NOT NULL DEFAULT 'USD',
    theme TEXT NOT NULL DEFAULT 'dark',
    notify_risk_alerts INTEGER NOT NULL DEFAULT 1,
    notify_macro_events INTEGER NOT NULL DEFAULT 1,
    notify_weekly_summary INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token_hash TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    remember_me INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS market_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    symbol TEXT NOT NULL,
    display_name TEXT NOT NULL,
    timeframe TEXT NOT NULL,
    verdict TEXT NOT NULL,
    direction TEXT NOT NULL,
    methodology_score INTEGER NOT NULL,
    report_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS risk_assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    symbol TEXT NOT NULL,
    direction TEXT NOT NULL,
    overall_score INTEGER NOT NULL,
    risk_category TEXT NOT NULL,
    report_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS csv_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    file_name TEXT NOT NULL,
    total_trades INTEGER NOT NULL,
    win_rate_pct REAL NOT NULL,
    net_pnl REAL NOT NULL,
    overall_result TEXT NOT NULL,
    report_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sim_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    starting_balance REAL NOT NULL DEFAULT 100000,
    available_cash REAL NOT NULL DEFAULT 100000,
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sim_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    symbol TEXT NOT NULL,
    display_name TEXT NOT NULL,
    asset_group TEXT NOT NULL,
    quote_currency TEXT NOT NULL DEFAULT 'USD',
    side TEXT NOT NULL,
    order_type TEXT NOT NULL,
    quantity REAL NOT NULL,
    entry_price REAL NOT NULL,
    limit_price REAL,
    stop_price REAL,
    stop_loss REAL,
    take_profit REAL,
    status TEXT NOT NULL DEFAULT 'OPEN',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    filled_at TEXT,
    FOREIGN KEY (session_id) REFERENCES sim_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sim_trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    order_id INTEGER,
    symbol TEXT NOT NULL,
    display_name TEXT NOT NULL,
    asset_group TEXT NOT NULL,
    side TEXT NOT NULL,
    quantity REAL NOT NULL,
    entry_price REAL NOT NULL,
    exit_price REAL NOT NULL,
    stop_loss REAL,
    take_profit REAL,
    gross_pnl REAL NOT NULL,
    brokerage_charges REAL NOT NULL DEFAULT 0,
    slippage_cost REAL NOT NULL DEFAULT 0,
    net_pnl REAL NOT NULL,
    close_reason TEXT NOT NULL DEFAULT 'MANUAL',
    opened_at TEXT NOT NULL,
    closed_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (session_id) REFERENCES sim_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sim_pnl_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    equity REAL NOT NULL,
    realized_pnl REAL NOT NULL,
    unrealized_pnl REAL NOT NULL,
    recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (session_id) REFERENCES sim_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
  CREATE INDEX IF NOT EXISTS idx_market_user_created ON market_analyses(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_risk_user_created ON risk_assessments(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_csv_user_created ON csv_analyses(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sim_sessions_user ON sim_sessions(user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sim_orders_session ON sim_orders(session_id, status);
  CREATE INDEX IF NOT EXISTS idx_sim_trades_session ON sim_trades(session_id, closed_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sim_pnl_snapshots_session ON sim_pnl_snapshots(session_id, recorded_at DESC);
`);

// Safe additive schema migrations for pre-existing SQLite databases

const simOrderCols = new Set(
  (db.prepare(`PRAGMA table_info(sim_orders)`).all() as Array<{ name: string }>).map((c) => c.name)
);
if (!simOrderCols.has('client_order_id')) {
  db.exec(`ALTER TABLE sim_orders ADD COLUMN client_order_id TEXT`);
}
if (!simOrderCols.has('execution_price')) {
  db.exec(`ALTER TABLE sim_orders ADD COLUMN execution_price REAL`);
}
if (!simOrderCols.has('fees')) {
  db.exec(`ALTER TABLE sim_orders ADD COLUMN fees REAL NOT NULL DEFAULT 0`);
}
if (!simOrderCols.has('rejection_reason')) {
  db.exec(`ALTER TABLE sim_orders ADD COLUMN rejection_reason TEXT`);
}
db.exec(
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_sim_orders_client_id ON sim_orders(session_id, client_order_id) WHERE client_order_id IS NOT NULL`
);

export interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  base_currency: string;
  theme: string;
  notify_risk_alerts: number;
  notify_macro_events: number;
  notify_weekly_summary: number;
  created_at: string;
}

export function formatPublicUser(row: UserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    baseCurrency: row.base_currency,
    theme: (row.theme === 'light' ? 'light' : 'dark') as 'dark' | 'light',
    notifications: {
      riskAlerts: Boolean(row.notify_risk_alerts),
      macroEvents: Boolean(row.notify_macro_events),
      weeklySummary: Boolean(row.notify_weekly_summary),
    },
    createdAt: row.created_at,
  };
}
```

---
## File: `server/auth.ts`

```typescript
import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { db, formatPublicUser, type UserRow } from './db.ts';
import type { PublicUser } from './types.ts';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

export const SESSION_COOKIE_NAME = 'veltrix_session';

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
  sessionToken?: string;
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

function hashToken(rawToken: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(rawToken).digest('hex');
}

export function createSession(userId: number, rememberMe: boolean): { token: string; expiresAt: Date } {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const ttlMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs);

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, remember_me, expires_at) VALUES (?, ?, ?, ?)`
  ).run(tokenHash, userId, rememberMe ? 1 : 0, expiresAt.toISOString());

  return { token, expiresAt };
}

export function revokeSession(rawToken: string): void {
  const tokenHash = hashToken(rawToken);
  db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
}

export function revokeAllUserSessions(userId: number): void {
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(userId);
}

export function setSessionCookie(res: Response, token: string, expiresAt: Date): void {
  const cookieValue = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Expires=${expiresAt.toUTCString()}`;
  res.append('Set-Cookie', cookieValue);
}

export function clearSessionCookie(res: Response): void {
  const expired = new Date(0).toUTCString();
  res.append(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Expires=${expired}`
  );
}

export function extractTokenFromRequest(req: Request): { token: string | null; viaCookie: boolean } {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      return { token, viaCookie: false };
    }
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return { token: cookieToken.trim(), viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractTokenFromRequest(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
    return;
  }

  // CSRF check for cookie-authenticated mutating requests
  if (viaCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())) {
    const requestedWith = req.headers['x-requested-with'];
    if (requestedWith !== 'XMLHttpRequest') {
      res.status(403).json({ error: 'Invalid request origin header.' });
      return;
    }
  }

  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.*, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (UserRow & { expires_at: string }) | undefined;

  if (!row) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }

  req.user = formatPublicUser(row);
  req.sessionToken = token;
  next();
}

export function generateResetCode(userId: number): string {
  // Generate 6-digit numeric reset code
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = hashToken(`${userId}:${code}`);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  db.prepare(`UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0`).run(userId);
  db.prepare(`INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES (?, ?, ?)`).run(
    userId,
    codeHash,
    expiresAt
  );
  return code;
}

export function verifyResetCode(userId: number, code: string): boolean {
  const codeHash = hashToken(`${userId}:${code.trim()}`);
  const row = db
    .prepare(
      `SELECT id, expires_at FROM password_resets
       WHERE user_id = ? AND code_hash = ? AND used = 0
       ORDER BY id DESC LIMIT 1`
    )
    .get(userId, codeHash) as { id: number; expires_at: string } | undefined;

  if (!row) return false;
  if (new Date(row.expires_at).getTime() <= Date.now()) return false;

  db.prepare(`UPDATE password_resets SET used = 1 WHERE id = ?`).run(row.id);
  return true;
}
```

---
## File: `server/marketData.ts`

```typescript
import type {
  AssetGroup,
  CandlePoint,
  ChartDataResponse,
  InstrumentOption,
  MarketFlowMetrics,
  RiskChartHighlight,
  TechnicalMetrics,
} from './types.ts';

export const INSTRUMENT_CATALOG: InstrumentOption[] = [
  // ================= FOREX =================
  { symbol: 'EURUSD=X', displayName: 'EUR/USD', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'GBPUSD=X', displayName: 'GBP/USD', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'USDJPY=X', displayName: 'USD/JPY', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'JPY', pipSize: 0.01, exchange: 'Interbank FX' },
  { symbol: 'USDCHF=X', displayName: 'USD/CHF', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'CHF', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'AUDUSD=X', displayName: 'AUD/USD', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'USDCAD=X', displayName: 'USD/CAD', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'CAD', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'NZDUSD=X', displayName: 'NZD/USD', assetGroup: 'Forex', category: 'Forex Major', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'USDINR=X', displayName: 'USD/INR', assetGroup: 'Forex', category: 'Forex INR', quoteCurrency: 'INR', pipSize: 0.0025, exchange: 'FX / NSE Currency' },
  { symbol: 'EURINR=X', displayName: 'EUR/INR', assetGroup: 'Forex', category: 'Forex INR', quoteCurrency: 'INR', pipSize: 0.0025, exchange: 'FX / NSE Currency' },
  { symbol: 'GBPINR=X', displayName: 'GBP/INR', assetGroup: 'Forex', category: 'Forex INR', quoteCurrency: 'INR', pipSize: 0.0025, exchange: 'FX / NSE Currency' },
  { symbol: 'EURGBP=X', displayName: 'EUR/GBP', assetGroup: 'Forex', category: 'Forex Minor', quoteCurrency: 'GBP', pipSize: 0.0001, exchange: 'Interbank FX' },
  { symbol: 'EURJPY=X', displayName: 'EUR/JPY', assetGroup: 'Forex', category: 'Forex Minor', quoteCurrency: 'JPY', pipSize: 0.01, exchange: 'Interbank FX' },
  { symbol: 'GBPJPY=X', displayName: 'GBP/JPY', assetGroup: 'Forex', category: 'Forex Minor', quoteCurrency: 'JPY', pipSize: 0.01, exchange: 'Interbank FX' },
  { symbol: 'DX-Y.NYB', displayName: 'DXY (US Dollar Index)', assetGroup: 'Forex', category: 'Commodities & DXY', quoteCurrency: 'USD Index', pipSize: 0.01, exchange: 'ICE' },

  // ================= STOCKS (NSE / BSE / INDICES) =================
  { symbol: '^NSEI', displayName: 'NIFTY 50', assetGroup: 'Stocks', category: 'Indian Index', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: '^NSEBANK', displayName: 'BANK NIFTY', assetGroup: 'Stocks', category: 'Indian Index', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: '^BSESN', displayName: 'SENSEX', assetGroup: 'Stocks', category: 'Indian Index', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'BSE' },
  { symbol: 'RELIANCE.NS', displayName: 'Reliance Industries (RELIANCE)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'TCS.NS', displayName: 'Tata Consultancy Services (TCS)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'INFY.NS', displayName: 'Infosys (INFY)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'HDFCBANK.NS', displayName: 'HDFC Bank (HDFCBANK)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'ICICIBANK.NS', displayName: 'ICICI Bank (ICICIBANK)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'SBIN.NS', displayName: 'State Bank of India (SBIN)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'ITC.NS', displayName: 'ITC Limited (ITC)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'LT.NS', displayName: 'Larsen & Toubro (LT)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'WIPRO.NS', displayName: 'Wipro (WIPRO)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'TATAMOTORS.NS', displayName: 'Tata Motors (TATAMOTORS)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'BAJFINANCE.NS', displayName: 'Bajaj Finance (BAJFINANCE)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'MARUTI.NS', displayName: 'Maruti Suzuki (MARUTI)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'BHARTIARTL.NS', displayName: 'Bharti Airtel (BHARTIARTL)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'SUNPHARMA.NS', displayName: 'Sun Pharma (SUNPHARMA)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'AXISBANK.NS', displayName: 'Axis Bank (AXISBANK)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'HCLTECH.NS', displayName: 'HCL Technologies (HCLTECH)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'KOTAKBANK.NS', displayName: 'Kotak Mahindra Bank (KOTAKBANK)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'TITAN.NS', displayName: 'Titan Company (TITAN)', assetGroup: 'Stocks', category: 'NSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'NSE' },
  { symbol: 'RELIANCE.BO', displayName: 'RELIANCE (BSE)', assetGroup: 'Stocks', category: 'BSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'BSE' },
  { symbol: 'TCS.BO', displayName: 'TCS (BSE)', assetGroup: 'Stocks', category: 'BSE Stock', quoteCurrency: 'INR', pipSize: 0.05, exchange: 'BSE' },

  // ================= GOLD MARKET (Distinct Instruments & Quote Currencies) =================
  { symbol: 'GC=F', displayName: 'XAU/USD · COMEX Gold Futures (USD/oz)', assetGroup: 'Gold', category: 'Gold Market', quoteCurrency: 'USD', pipSize: 0.1, exchange: 'COMEX' },
  { symbol: 'GLD', displayName: 'Gold Spot ETF · SPDR GLD (USD)', assetGroup: 'Gold', category: 'Gold Market', quoteCurrency: 'USD', pipSize: 0.01, exchange: 'NYSE Arca' },
  { symbol: 'GOLDBEES.NS', displayName: 'India Gold Spot ETF · GOLDBEES (INR)', assetGroup: 'Gold', category: 'Gold Market', quoteCurrency: 'INR', pipSize: 0.01, exchange: 'NSE (MCX Spot Proxy)' },
  { symbol: 'PAXG-USD', displayName: 'Gold Spot Token · PAXG/USD (1 Troy oz)', assetGroup: 'Gold', category: 'Gold Market', quoteCurrency: 'USD', pipSize: 0.1, exchange: 'Binance Spot', binanceSymbol: 'PAXGUSDT' },

  // ================= CRYPTOCURRENCY (Live Binance + Yahoo Fallback) =================
  { symbol: 'BTC-USD', displayName: 'Bitcoin (BTC/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 1, exchange: 'Binance / Global Spot', binanceSymbol: 'BTCUSDT' },
  { symbol: 'ETH-USD', displayName: 'Ethereum (ETH/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 0.1, exchange: 'Binance / Global Spot', binanceSymbol: 'ETHUSDT' },
  { symbol: 'SOL-USD', displayName: 'Solana (SOL/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 0.01, exchange: 'Binance / Global Spot', binanceSymbol: 'SOLUSDT' },
  { symbol: 'XRP-USD', displayName: 'XRP (XRP/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Binance / Global Spot', binanceSymbol: 'XRPUSDT' },
  { symbol: 'BNB-USD', displayName: 'Binance Coin (BNB/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 0.1, exchange: 'Binance / Global Spot', binanceSymbol: 'BNBUSDT' },
  { symbol: 'DOGE-USD', displayName: 'Dogecoin (DOGE/USD)', assetGroup: 'Crypto', category: 'Crypto', quoteCurrency: 'USD', pipSize: 0.0001, exchange: 'Binance / Global Spot', binanceSymbol: 'DOGEUSDT' },
];

const SAFE_SYMBOL_REGEX = /^[A-Z0-9^.=_-]{1,24}$/;

export function normalizeSymbol(input: string): string {
  const cleaned = input.trim().toUpperCase();
  const slashMatch = cleaned.match(/^([A-Z]{3})\/([A-Z]{3})$/);
  if (slashMatch) {
    if (slashMatch[1] === 'XAU' && slashMatch[2] === 'USD') return 'GC=F';
    if (['BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'DOGE'].includes(slashMatch[1]) && slashMatch[2] === 'USD') {
      return `${slashMatch[1]}-USD`;
    }
    return `${slashMatch[1]}${slashMatch[2]}=X`;
  }
  const sixLetterFx = cleaned.match(/^(EUR|GBP|USD|JPY|CHF|AUD|CAD|NZD|INR)(USD|EUR|GBP|JPY|CHF|AUD|CAD|NZD|INR)$/);
  if (sixLetterFx) {
    return `${cleaned}=X`;
  }
  if (cleaned === 'NIFTY' || cleaned === 'NIFTY 50' || cleaned === 'NIFTY50') return '^NSEI';
  if (cleaned === 'BANKNIFTY' || cleaned === 'BANK NIFTY') return '^NSEBANK';
  if (cleaned === 'SENSEX') return '^BSESN';
  if (cleaned === 'DXY') return 'DX-Y.NYB';
  if (cleaned === 'XAUUSD' || cleaned === 'GOLD' || cleaned === 'XAUUSD=X' || cleaned === 'GOLD FUTURES') return 'GC=F';
  if (cleaned === 'MCX GOLD' || cleaned === 'GOLDBEES') return 'GOLDBEES.NS';
  if (cleaned === 'GOLD SPOT') return 'PAXG-USD';
  if (cleaned === 'BTC' || cleaned === 'BITCOIN') return 'BTC-USD';
  if (cleaned === 'ETH' || cleaned === 'ETHEREUM') return 'ETH-USD';
  if (cleaned === 'SOL' || cleaned === 'SOLANA') return 'SOL-USD';
  if (cleaned === 'XRP') return 'XRP-USD';
  if (cleaned === 'BNB') return 'BNB-USD';
  if (cleaned === 'DOGE' || cleaned === 'DOGECOIN') return 'DOGE-USD';
  if (cleaned === 'RELIANCE') return 'RELIANCE.NS';
  if (cleaned === 'TCS') return 'TCS.NS';
  if (cleaned === 'INFY' || cleaned === 'INFOSYS') return 'INFY.NS';
  if (cleaned === 'HDFCBANK') return 'HDFCBANK.NS';
  if (cleaned === 'ICICIBANK') return 'ICICIBANK.NS';
  if (cleaned === 'SBIN') return 'SBIN.NS';
  if (cleaned === 'ITC') return 'ITC.NS';
  if (cleaned === 'LT') return 'LT.NS';
  if (cleaned === 'WIPRO') return 'WIPRO.NS';
  if (cleaned === 'TATAMOTORS') return 'TATAMOTORS.NS';
  if (cleaned === 'BAJFINANCE') return 'BAJFINANCE.NS';
  if (cleaned === 'MARUTI') return 'MARUTI.NS';
  if (cleaned === 'BHARTIARTL' || cleaned === 'AIRTEL') return 'BHARTIARTL.NS';
  if (cleaned === 'SUNPHARMA') return 'SUNPHARMA.NS';
  if (cleaned === 'AXISBANK') return 'AXISBANK.NS';
  if (cleaned === 'HCLTECH') return 'HCLTECH.NS';
  if (cleaned === 'KOTAKBANK') return 'KOTAKBANK.NS';
  if (cleaned === 'TITAN') return 'TITAN.NS';
  return cleaned;
}

export function findInstrument(symbol: string): InstrumentOption {
  const normalized = normalizeSymbol(symbol);
  const found = INSTRUMENT_CATALOG.find(
    (item) =>
      item.symbol.toUpperCase() === normalized ||
      item.displayName.toUpperCase() === symbol.trim().toUpperCase()
  );
  if (found) return found;

  const isFx = normalized.endsWith('=X');
  const isCrypto = normalized.endsWith('-USD') && !normalized.startsWith('PAXG');
  const isGold = normalized === 'GC=F' || normalized === 'GLD' || normalized.includes('GOLD') || normalized.includes('XAU');
  const isNse = normalized.endsWith('.NS') || normalized.startsWith('^NSE');
  const isBse = normalized.endsWith('.BO') || normalized.startsWith('^BSE');

  const assetGroup: AssetGroup = isGold
    ? 'Gold'
    : isCrypto
      ? 'Crypto'
      : isFx
        ? 'Forex'
        : 'Stocks';

  return {
    symbol: normalized,
    displayName:
      isFx && normalized.length === 8
        ? `${normalized.slice(0, 3)}/${normalized.slice(3, 6)}`
        : normalized,
    assetGroup,
    category: isGold
      ? 'Gold Market'
      : isCrypto
        ? 'Crypto'
        : isNse
          ? 'NSE Stock'
          : isBse
            ? 'BSE Stock'
            : isFx
              ? 'Forex Minor'
              : 'NSE Stock',
    quoteCurrency: isNse || isBse || normalized.includes('INR') ? 'INR' : 'USD',
    pipSize: normalized.includes('JPY') ? 0.01 : isFx ? 0.0001 : 0.05,
    exchange: isNse ? 'NSE' : isBse ? 'BSE' : isCrypto ? 'Global Crypto' : 'Market Feed',
  };
}

interface RawBar {
  timeMs: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketFetchResult {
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
  bars: RawBar[];
  previousClose: number;
  bidPrice: number | null;
  askPrice: number | null;
}

export const SUPPORTED_TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1wk'] as const;

const YAHOO_TIMEFRAME_MAP: Record<string, { yahooInterval: string; yahooRange: string; resampleHours?: number }> = {
  '1m': { yahooInterval: '1m', yahooRange: '1d' },
  '5m': { yahooInterval: '5m', yahooRange: '5d' },
  '15m': { yahooInterval: '15m', yahooRange: '5d' },
  '30m': { yahooInterval: '30m', yahooRange: '1mo' },
  '1h': { yahooInterval: '60m', yahooRange: '1mo' },
  '4h': { yahooInterval: '60m', yahooRange: '3mo', resampleHours: 4 },
  '1d': { yahooInterval: '1d', yahooRange: '1y' },
  '1wk': { yahooInterval: '1wk', yahooRange: '2y' },
};

const BINANCE_INTERVAL_MAP: Record<string, string> = {
  '1m': '1m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1h': '1h',
  '4h': '4h',
  '1d': '1d',
  '1wk': '1w',
};

function resampleTo4h(bars: RawBar[]): RawBar[] {
  const result: RawBar[] = [];
  const bucketMs = 4 * 60 * 60 * 1000;
  for (const bar of bars) {
    const bucket = Math.floor(bar.timeMs / bucketMs) * bucketMs;
    const last = result[result.length - 1];
    if (!last || last.timeMs !== bucket) {
      result.push({ ...bar, timeMs: bucket });
    } else {
      last.high = Math.max(last.high, bar.high);
      last.low = Math.min(last.low, bar.low);
      last.close = bar.close;
      last.volume += bar.volume;
    }
  }
  return result;
}

async function fetchBinanceLive(instrument: InstrumentOption, timeframe: string): Promise<MarketFetchResult> {
  const pair = instrument.binanceSymbol;
  if (!pair || !/^[A-Z0-9]{4,14}$/.test(pair)) {
    throw new Error('Instrument not mapped to Binance live spot feed.');
  }
  const interval = BINANCE_INTERVAL_MAP[timeframe] || '1d';
  const klinesUrl = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${interval}&limit=220`;
  const bookUrl = `https://api.binance.com/api/v3/ticker/bookTicker?symbol=${encodeURIComponent(pair)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const [klinesRes, bookRes] = await Promise.all([
      fetch(klinesUrl, { signal: controller.signal, headers: { Accept: 'application/json' } }),
      fetch(bookUrl, { signal: controller.signal, headers: { Accept: 'application/json' } }).catch(() => null),
    ]);

    if (!klinesRes.ok) {
      throw new Error(`Binance API returned HTTP ${klinesRes.status}`);
    }

    const klines = (await klinesRes.json()) as Array<[number, string, string, string, string, string]>;
    if (!Array.isArray(klines) || klines.length < 5) {
      throw new Error(`Insufficient Binance candles for ${pair}`);
    }

    const bars: RawBar[] = klines
      .map((k) => ({
        timeMs: Number(k[0]),
        open: Number(k[1]),
        high: Number(k[2]),
        low: Number(k[3]),
        close: Number(k[4]),
        volume: Number(k[5]),
      }))
      .filter((b) => Number.isFinite(b.close) && b.close > 0);

    let bidPrice: number | null = null;
    let askPrice: number | null = null;
    if (bookRes && bookRes.ok) {
      const book = (await bookRes.json()) as { bidPrice?: string; askPrice?: string };
      if (book.bidPrice && Number.isFinite(Number(book.bidPrice))) bidPrice = Number(book.bidPrice);
      if (book.askPrice && Number.isFinite(Number(book.askPrice))) askPrice = Number(book.askPrice);
    }

    const lastBar = bars[bars.length - 1];
    const prevBar = bars[bars.length - 2];

    return {
      symbol: instrument.symbol,
      displayName: instrument.displayName,
      assetGroup: instrument.assetGroup,
      category: instrument.category,
      quoteCurrency: instrument.quoteCurrency,
      exchange: 'Binance Spot',
      timeframe,
      dataSource: 'Binance Public Live Spot API',
      dataStatus: 'Live Real-Time Market Feed',
      feedType: 'LIVE',
      lastUpdated: new Date().toISOString(),
      bars,
      previousClose: prevBar?.close ?? lastBar.open,
      bidPrice,
      askPrice,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchYahooChart(symbol: string, timeframe: string): Promise<MarketFetchResult> {
  const normalized = normalizeSymbol(symbol);
  if (!SAFE_SYMBOL_REGEX.test(normalized)) {
    throw new Error('Invalid market symbol format.');
  }

  const tf = YAHOO_TIMEFRAME_MAP[timeframe] || YAHOO_TIMEFRAME_MAP['1d'];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(normalized)}?interval=${tf.yahooInterval}&range=${tf.yahooRange}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; VeltrixFX/2.0)',
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`Market feed returned HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            symbol?: string;
            shortName?: string;
            currency?: string;
            regularMarketPrice?: number;
            chartPreviousClose?: number;
            previousClose?: number;
            regularMarketTime?: number;
          };
          timestamp?: number[];
          indicators?: {
            quote?: Array<{
              open?: Array<number | null>;
              high?: Array<number | null>;
              low?: Array<number | null>;
              close?: Array<number | null>;
              volume?: Array<number | null>;
            }>;
          };
        }>;
        error?: { description?: string };
      };
    };

    const result = payload?.chart?.result?.[0];
    if (!result || !result.timestamp || !result.indicators?.quote?.[0]) {
      throw new Error(payload?.chart?.error?.description || `No market candles returned for ${normalized}`);
    }

    const quote = result.indicators.quote[0];
    let bars: RawBar[] = [];
    for (let i = 0; i < result.timestamp.length; i++) {
      const o = quote.open?.[i];
      const h = quote.high?.[i];
      const l = quote.low?.[i];
      const c = quote.close?.[i];
      const v = quote.volume?.[i] ?? 0;
      if (o != null && h != null && l != null && c != null && Number.isFinite(c) && c > 0) {
        bars.push({
          timeMs: result.timestamp[i] * 1000,
          open: o,
          high: h,
          low: l,
          close: c,
          volume: Number.isFinite(v) ? v : 0,
        });
      }
    }

    if (tf.resampleHours === 4 && bars.length > 4) {
      bars = resampleTo4h(bars);
    }

    if (bars.length < 5) {
      throw new Error(`Insufficient candle history for ${normalized} on ${timeframe} timeframe.`);
    }

    const instrument = findInstrument(normalized);
    const lastBar = bars[bars.length - 1];
    const prevBar = bars[bars.length - 2];
    const previousClose =
      result.meta?.previousClose ?? result.meta?.chartPreviousClose ?? prevBar?.close ?? lastBar.open;
    const marketTime = result.meta?.regularMarketTime
      ? new Date(result.meta.regularMarketTime * 1000).toISOString()
      : new Date(lastBar.timeMs).toISOString();

    return {
      symbol: normalized,
      displayName: instrument.displayName || result.meta?.shortName || normalized,
      assetGroup: instrument.assetGroup,
      category: instrument.category,
      quoteCurrency: result.meta?.currency || instrument.quoteCurrency,
      exchange: instrument.exchange,
      timeframe,
      dataSource: 'Yahoo Finance Public Feed',
      dataStatus:
        timeframe === '1d' || timeframe === '1wk'
          ? 'Delayed / EOD Market Data'
          : 'Delayed Intraday Feed (~15m)',
      feedType: 'DELAYED',
      lastUpdated: marketTime,
      bars,
      previousClose,
      bidPrice: null,
      askPrice: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFrankfurterFxFallback(symbol: string, timeframe: string): Promise<MarketFetchResult> {
  const normalized = normalizeSymbol(symbol);
  if (!normalized.endsWith('=X') || normalized.length !== 8) {
    throw new Error('ECB fallback supports standard 6-letter Forex pairs only.');
  }
  const base = normalized.slice(0, 3);
  const quote = normalized.slice(3, 6);
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 220 * 24 * 60 * 60 * 1000);
  const startStr = startDate.toISOString().slice(0, 10);
  const endStr = endDate.toISOString().slice(0, 10);

  const url = `https://api.frankfurter.app/${startStr}..${endStr}?from=${encodeURIComponent(base)}&to=${encodeURIComponent(quote)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Frankfurter ECB API returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as { rates?: Record<string, Record<string, number>> };
    const entries = Object.entries(json.rates || {}).sort(([a], [b]) => a.localeCompare(b));
    if (entries.length < 5) {
      throw new Error(`No ECB historical FX rates returned for ${base}/${quote}`);
    }
    const bars: RawBar[] = [];
    for (let i = 0; i < entries.length; i++) {
      const [dateStr, rateMap] = entries[i];
      const close = rateMap[quote];
      if (!Number.isFinite(close)) continue;
      const open = i > 0 ? bars[bars.length - 1]?.close ?? close : close;
      const high = Math.max(open, close);
      const low = Math.min(open, close);
      bars.push({
        timeMs: new Date(`${dateStr}T16:00:00Z`).getTime(),
        open,
        high,
        low,
        close,
        volume: 0,
      });
    }
    const instrument = findInstrument(normalized);
    const lastBar = bars[bars.length - 1];
    const prevBar = bars[bars.length - 2];

    return {
      symbol: normalized,
      displayName: instrument.displayName,
      assetGroup: instrument.assetGroup,
      category: instrument.category,
      quoteCurrency: quote,
      exchange: 'ECB Reference',
      timeframe: '1d (ECB Daily Reference)',
      dataSource: 'European Central Bank (Frankfurter API)',
      dataStatus: 'Historical Daily Reference Rates (Intraday Unavailable)',
      feedType: 'HISTORICAL',
      lastUpdated: new Date(lastBar.timeMs).toISOString(),
      bars,
      previousClose: prevBar?.close ?? lastBar.open,
      bidPrice: null,
      askPrice: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchMarketData(symbol: string, timeframe = '1d'): Promise<MarketFetchResult> {
  const instrument = findInstrument(symbol);
  const normalized = instrument.symbol;

  // Prefer live Binance real-time feed for supported Crypto & Gold Spot Token (PAXG)
  if (instrument.binanceSymbol) {
    try {
      return await fetchBinanceLive(instrument, timeframe);
    } catch {
      // Fall through cleanly to Yahoo Finance public feed
    }
  }

  try {
    return await fetchYahooChart(normalized, timeframe);
  } catch (yahooErr) {
    if (normalized.endsWith('=X') && normalized.length === 8) {
      try {
        return await fetchFrankfurterFxFallback(normalized, timeframe);
      } catch {
        throw yahooErr;
      }
    }
    throw yahooErr;
  }
}

// Technical Indicator Mathematics
function calcSMA(values: number[], period: number): Array<number | null> {
  return values.map((_, idx) => {
    if (idx < period - 1) return null;
    let sum = 0;
    for (let j = idx - period + 1; j <= idx; j++) sum += values[j];
    return sum / period;
  });
}

function calcEMA(values: number[], period: number): Array<number | null> {
  const result: Array<number | null> = new Array(values.length).fill(null);
  if (values.length < period) return result;
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let ema = sum / period;
  result[period - 1] = ema;
  const k = 2 / (period + 1);
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    result[i] = ema;
  }
  return result;
}

function calcRSI(closes: number[], period = 14): Array<number | null> {
  const result: Array<number | null> = new Array(closes.length).fill(null);
  if (closes.length <= period) return result;
  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gainSum += diff;
    else lossSum += Math.abs(diff);
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  result[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    result[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return result;
}

function calcATRSeries(bars: RawBar[], period = 14): Array<number | null> {
  const result: Array<number | null> = new Array(bars.length).fill(null);
  if (bars.length <= period) return result;
  const trs: number[] = [bars[0].high - bars[0].low];
  for (let i = 1; i < bars.length; i++) {
    const cur = bars[i];
    const prevClose = bars[i - 1].close;
    const tr = Math.max(cur.high - cur.low, Math.abs(cur.high - prevClose), Math.abs(cur.low - prevClose));
    trs.push(tr);
  }
  let atr = trs.slice(1, period + 1).reduce((a, b) => a + b, 0) / period;
  result[period] = atr;
  for (let i = period + 1; i < bars.length; i++) {
    atr = (atr * (period - 1) + trs[i]) / period;
    result[i] = atr;
  }
  return result;
}

function detectCandlestickPatterns(bars: RawBar[]): string[] {
  const patterns: string[] = [];
  if (bars.length < 3) return patterns;
  const c1 = bars[bars.length - 3];
  const c2 = bars[bars.length - 2];
  const c3 = bars[bars.length - 1];

  const body = (b: RawBar) => Math.abs(b.close - b.open);
  const range = (b: RawBar) => Math.max(b.high - b.low, 1e-9);
  const upperWick = (b: RawBar) => b.high - Math.max(b.open, b.close);
  const lowerWick = (b: RawBar) => Math.min(b.open, b.close) - b.low;

  if (body(c3) / range(c3) < 0.12) patterns.push('Doji (Indecision candle at current close)');
  if (lowerWick(c3) > body(c3) * 2 && upperWick(c3) < body(c3) * 0.6 && body(c3) > 0) {
    patterns.push('Hammer / Pin Bar (Lower-wick rejection)');
  }
  if (upperWick(c3) > body(c3) * 2 && lowerWick(c3) < body(c3) * 0.6 && body(c3) > 0) {
    patterns.push('Shooting Star (Upper-wick supply rejection)');
  }
  if (c2.close < c2.open && c3.close > c3.open && c3.open <= c2.close && c3.close >= c2.open) {
    patterns.push('Bullish Engulfing');
  }
  if (c2.close > c2.open && c3.close < c3.open && c3.open >= c2.close && c3.close <= c2.open) {
    patterns.push('Bearish Engulfing');
  }
  if (
    c1.close < c1.open &&
    body(c2) / range(c2) < 0.3 &&
    c3.close > c3.open &&
    c3.close > (c1.open + c1.close) / 2
  ) {
    patterns.push('Morning Star (3-candle bullish reversal)');
  }
  if (
    c1.close > c1.open &&
    body(c2) / range(c2) < 0.3 &&
    c3.close < c3.open &&
    c3.close < (c1.open + c1.close) / 2
  ) {
    patterns.push('Evening Star (3-candle bearish reversal)');
  }

  if (patterns.length === 0) {
    patterns.push(c3.close >= c3.open ? 'Bullish Continuation Candle' : 'Bearish Continuation Candle');
  }
  return patterns;
}

function roundPrice(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function getPriceDecimals(symbol: string, price: number): number {
  if (symbol.includes('JPY')) return 3;
  if (symbol.endsWith('=X') && !symbol.includes('INR')) return 5;
  if (symbol.includes('INR')) return 4;
  if (price < 1) return 5;
  if (price < 10) return 4;
  return 2;
}

export function computeTechnicalAndFlow(data: MarketFetchResult): {
  candles: CandlePoint[];
  technical: TechnicalMetrics;
  marketFlow: MarketFlowMetrics;
  riskHighlights: RiskChartHighlight[];
} {
  const bars = data.bars;
  const closes = bars.map((b) => b.close);
  const decimals = getPriceDecimals(data.symbol, closes[closes.length - 1]);

  const ema20Series = calcEMA(closes, 20);
  const ema50Series = calcEMA(closes, 50);
  const ema200Series = calcEMA(closes, 200);
  const sma20Series = calcSMA(closes, 20);
  const sma50Series = calcSMA(closes, 50);
  const rsiSeries = calcRSI(closes, 14);
  const atrSeries = calcATRSeries(bars, 14);

  // Full MACD (12, 26, 9) series aligned to bars
  const ema12 = calcEMA(closes, 12);
  const ema26 = calcEMA(closes, 26);
  const macdLineSeries: Array<number | null> = new Array(bars.length).fill(null);
  const macdValidValues: number[] = [];
  const macdValidIndices: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (ema12[i] != null && ema26[i] != null) {
      const val = ema12[i]! - ema26[i]!;
      macdLineSeries[i] = val;
      macdValidValues.push(val);
      macdValidIndices.push(i);
    }
  }
  const macdSignalCompact = calcEMA(macdValidValues, 9);
  const macdSignalSeries: Array<number | null> = new Array(bars.length).fill(null);
  const macdHistSeries: Array<number | null> = new Array(bars.length).fill(null);
  for (let j = 0; j < macdValidIndices.length; j++) {
    const idx = macdValidIndices[j];
    const sig = macdSignalCompact[j];
    if (sig != null && macdLineSeries[idx] != null) {
      macdSignalSeries[idx] = sig;
      macdHistSeries[idx] = macdLineSeries[idx]! - sig;
    }
  }

  const lastIdx = bars.length - 1;
  const latestMacdLine = macdLineSeries[lastIdx];
  const latestMacdSignal = macdSignalSeries[lastIdx];
  const latestMacdHist = macdHistSeries[lastIdx];
  const prevMacdLine = lastIdx > 0 ? macdLineSeries[lastIdx - 1] : null;
  const prevMacdSignal = lastIdx > 0 ? macdSignalSeries[lastIdx - 1] : null;

  let macdCrossover = 'Neutral';
  if (latestMacdLine != null && latestMacdSignal != null) {
    if (prevMacdLine != null && prevMacdSignal != null && prevMacdLine <= prevMacdSignal && latestMacdLine > latestMacdSignal) {
      macdCrossover = 'Bullish Crossover';
    } else if (prevMacdLine != null && prevMacdSignal != null && prevMacdLine >= prevMacdSignal && latestMacdLine < latestMacdSignal) {
      macdCrossover = 'Bearish Crossover';
    } else if (latestMacdLine > latestMacdSignal) {
      macdCrossover = 'Bullish Momentum';
    } else {
      macdCrossover = 'Bearish Momentum';
    }
  }

  // Bollinger Bands (20, 2)
  const bbUpperSeries: Array<number | null> = new Array(bars.length).fill(null);
  const bbLowerSeries: Array<number | null> = new Array(bars.length).fill(null);
  for (let i = 19; i < bars.length; i++) {
    const mean = sma20Series[i]!;
    let sq = 0;
    for (let j = i - 19; j <= i; j++) {
      const diff = closes[j] - mean;
      sq += diff * diff;
    }
    const std = Math.sqrt(sq / 20);
    bbUpperSeries[i] = mean + 2 * std;
    bbLowerSeries[i] = mean - 2 * std;
  }

  // Volume & VWAP
  const totalVol = bars.reduce((sum, b) => sum + b.volume, 0);
  const volumeAvailable = totalVol > 0;
  let cumPV = 0;
  let cumV = 0;
  const vwapSeries: Array<number | null> = bars.map((b) => {
    if (!volumeAvailable) return null;
    const typical = (b.high + b.low + b.close) / 3;
    cumPV += typical * b.volume;
    cumV += b.volume;
    return cumV > 0 ? cumPV / cumV : null;
  });

  const currentPrice = closes[lastIdx];
  const prevClose = data.previousClose || closes[Math.max(0, lastIdx - 1)];
  const priceChange = currentPrice - prevClose;
  const priceChangePercent = prevClose !== 0 ? (priceChange / prevClose) * 100 : 0;

  const recent24 = bars.slice(-24);
  const high24 = Math.max(...recent24.map((b) => b.high));
  const low24 = Math.min(...recent24.map((b) => b.low));

  const latestRsi = rsiSeries[lastIdx];
  const rsiState =
    latestRsi == null
      ? 'Insufficient History'
      : latestRsi >= 70
        ? 'Overbought'
        : latestRsi <= 30
          ? 'Oversold'
          : latestRsi >= 55
            ? 'Bullish Zone'
            : latestRsi <= 45
              ? 'Bearish Zone'
              : 'Neutral';

  const latestBbUpper = bbUpperSeries[lastIdx];
  const latestBbMid = sma20Series[lastIdx];
  const latestBbLower = bbLowerSeries[lastIdx];
  const bbBandwidth =
    latestBbUpper != null && latestBbLower != null && latestBbMid
      ? ((latestBbUpper - latestBbLower) / latestBbMid) * 100
      : null;

  let bbPosition = 'Mid-Band';
  if (latestBbUpper != null && latestBbLower != null) {
    if (currentPrice >= latestBbUpper * 0.998) bbPosition = 'Upper Band Breakout / Stretched';
    else if (currentPrice <= latestBbLower * 1.002) bbPosition = 'Lower Band Test / Oversold';
    else if (latestBbMid != null && currentPrice > latestBbMid) bbPosition = 'Upper Half (Bullish Bias)';
    else bbPosition = 'Lower Half (Bearish Bias)';
  }

  const atr14 = atrSeries[lastIdx];
  const atrPct = atr14 != null && currentPrice > 0 ? (atr14 / currentPrice) * 100 : null;

  // Realized volatility from log returns
  const returns: number[] = [];
  for (let i = Math.max(1, bars.length - 30); i < bars.length; i++) {
    if (bars[i - 1].close > 0 && bars[i].close > 0) {
      returns.push(Math.log(bars[i].close / bars[i - 1].close));
    }
  }
  let annualizedVolatilityPct: number | null = null;
  if (returns.length >= 5) {
    const meanRet = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - meanRet, 2), 0) / (returns.length - 1);
    const periodsPerYear = data.timeframe === '1wk' ? 52 : data.timeframe === '1d' ? 252 : data.timeframe === '4h' ? 1512 : 252;
    annualizedVolatilityPct = Math.sqrt(variance * periodsPerYear) * 100;
  }

  // Trend assessment
  const ema20 = ema20Series[lastIdx];
  const ema50 = ema50Series[lastIdx];
  const ema200 = ema200Series[lastIdx];
  let bullSignals = 0;
  let bearSignals = 0;
  if (ema20 != null) {
    if (currentPrice > ema20) bullSignals++;
    else bearSignals++;
  }
  if (ema50 != null) {
    if (currentPrice > ema50) bullSignals++;
    else bearSignals++;
  }
  if (ema20 != null && ema50 != null) {
    if (ema20 > ema50) bullSignals++;
    else bearSignals++;
  }
  if (latestMacdHist != null) {
    if (latestMacdHist > 0) bullSignals++;
    else bearSignals++;
  }
  if (latestRsi != null) {
    if (latestRsi > 52) bullSignals++;
    else if (latestRsi < 48) bearSignals++;
  }

  const trendDirection: 'Bullish' | 'Bearish' | 'Neutral' =
    bullSignals >= bearSignals + 2 ? 'Bullish' : bearSignals >= bullSignals + 2 ? 'Bearish' : 'Neutral';
  const diffSignals = Math.abs(bullSignals - bearSignals);
  const trendStrength: 'Strong' | 'Moderate' | 'Weak' =
    diffSignals >= 4 ? 'Strong' : diffSignals >= 2 ? 'Moderate' : 'Weak';

  // Pivot Support & Resistance from recent 30 bars
  const lookback = bars.slice(-30);
  const swingHigh = Math.max(...lookback.map((b) => b.high));
  const swingLow = Math.min(...lookback.map((b) => b.low));
  const pivot = (swingHigh + swingLow + currentPrice) / 3;
  const r1 = 2 * pivot - swingLow;
  const s1 = 2 * pivot - swingHigh;
  const r2 = pivot + (swingHigh - swingLow);
  const s2 = pivot - (swingHigh - swingLow);

  const supportLevels = [
    roundPrice(Math.min(s1, currentPrice * 0.999), decimals),
    roundPrice(Math.min(s2, swingLow), decimals),
  ].sort((a, b) => b - a);
  const resistanceLevels = [
    roundPrice(Math.max(r1, currentPrice * 1.001), decimals),
    roundPrice(Math.max(r2, swingHigh), decimals),
  ].sort((a, b) => a - b);

  // Market Flow Analysis
  const flowBars = bars.slice(-14);
  let buyWeight = 0;
  let sellWeight = 0;
  for (const b of flowBars) {
    const r = Math.max(b.high - b.low, 1e-9);
    const closePos = (b.close - b.low) / r;
    const w = volumeAvailable && b.volume > 0 ? b.volume : r;
    buyWeight += closePos * w;
    sellWeight += (1 - closePos) * w;
  }
  const totalWeight = buyWeight + sellWeight || 1;
  const buyingPressurePct = Math.round((buyWeight / totalWeight) * 100);
  const sellingPressurePct = 100 - buyingPressurePct;

  const last20Vols = bars.slice(-21, -1).map((b) => b.volume).filter((v) => v > 0);
  const latestVolume = bars[lastIdx].volume;
  const avgVolume20 = last20Vols.length > 0 ? last20Vols.reduce((a, b) => a + b, 0) / last20Vols.length : 0;
  const volumeRatio = volumeAvailable && avgVolume20 > 0 ? latestVolume / avgVolume20 : null;
  const volumeChangePct = volumeRatio != null ? (volumeRatio - 1) * 100 : null;
  const unusualVolumeDetected = volumeRatio != null ? volumeRatio >= 1.6 : false;

  const isSpotFx = data.symbol.endsWith('=X');
  const marketFlow: MarketFlowMetrics = {
    volumeAvailable,
    buyingPressurePct,
    sellingPressurePct,
    pressureLabel:
      buyingPressurePct >= 58
        ? 'Net Buying Pressure'
        : sellingPressurePct >= 58
          ? 'Net Selling Pressure'
          : 'Balanced Two-Way Flow',
    volumeChangePct: volumeChangePct != null ? Number(volumeChangePct.toFixed(1)) : null,
    unusualVolumeDetected,
    unusualVolumeNote: !volumeAvailable
      ? isSpotFx
        ? 'Spot Forex trades OTC without a centralized volume tape; pressure is derived from candle close-location structure.'
        : 'Exchange volume data is unavailable in the public feed for this instrument.'
      : unusualVolumeDetected
        ? `Latest volume is ${volumeRatio!.toFixed(2)}x the 20-period average — elevated participation detected.`
        : `Latest volume is ${volumeRatio ? volumeRatio.toFixed(2) : '1.00'}x the 20-period average — normal activity.`,
    liquidityStatus:
      data.assetGroup === 'Crypto'
        ? '24/7 Exchange Order Book Liquidity (Watch weekend depth & funding swings)'
        : data.assetGroup === 'Gold'
          ? 'High Institutional Bullion / Futures Liquidity (Peak during London/NY fixes)'
          : isSpotFx
            ? data.category === 'Forex Major'
              ? 'Tier-1 Interbank FX Liquidity (Tightest spreads during London/NY overlap)'
              : 'Regional / Cross FX Liquidity (Wider spreads during rollover)'
            : volumeAvailable && avgVolume20 > 100000
              ? 'High Exchange Liquidity'
              : 'Moderate / Public Feed Liquidity',
    institutionalDataNote:
      'Level-2 interbank order book depth, dark-pool prints, and institutional COT flows require paid prime-brokerage feeds and are excluded from public retail feeds.',
  };

  // Build up to 160 chart candles with deduplicated ascending Unix seconds (required by Lightweight Charts)
  const displayBars = bars.slice(-160);
  const startOffset = bars.length - displayBars.length;
  const candles: CandlePoint[] = [];
  const riskHighlights: RiskChartHighlight[] = [];
  let lastTimeSec = 0;

  for (let idx = 0; idx < displayBars.length; idx++) {
    const b = displayBars[idx];
    const absIdx = startOffset + idx;
    let timeSec = Math.floor(b.timeMs / 1000);
    if (timeSec <= lastTimeSec) timeSec = lastTimeSec + 60;
    lastTimeSec = timeSec;

    const d = new Date(b.timeMs);
    const label =
      data.timeframe === '1d' || data.timeframe === '1wk' || data.timeframe.startsWith('1d')
        ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const localAtr = atrSeries[absIdx] ?? atr14;
    const barRange = b.high - b.low;
    const barBody = Math.abs(b.close - b.open);
    const atrPctBar = localAtr != null && b.close > 0 ? Number(((localAtr / b.close) * 100).toFixed(3)) : null;

    const isHighVolatility = localAtr != null && localAtr > 0 ? barRange >= localAtr * 1.75 : false;
    const isSuddenMove = localAtr != null && localAtr > 0 ? barBody >= localAtr * 1.35 : false;
    const rsiVal = rsiSeries[absIdx];

    let riskNote: string | undefined;
    if (isSuddenMove) {
      const pctMove = b.open > 0 ? (((b.close - b.open) / b.open) * 100).toFixed(2) : '0';
      riskNote = `Sudden ${Number(pctMove) >= 0 ? '+' : ''}${pctMove}% price impulse (${(barBody / localAtr!).toFixed(1)}x ATR) — high chasing & reversal risk.`;
      if (idx >= displayBars.length - 45) {
        riskHighlights.push({
          timeSec,
          timestamp: d.toISOString(),
          label,
          price: roundPrice(b.close, decimals),
          type: 'SUDDEN_MOVE',
          title: `Sudden Move (${Number(pctMove) >= 0 ? '+' : ''}${pctMove}%)`,
          explanation: riskNote,
        });
      }
    } else if (isHighVolatility) {
      riskNote = `High volatility expansion (${(barRange / localAtr!).toFixed(1)}x normal ATR range) — tight stop-losses face elevated sweep risk.`;
      if (idx >= displayBars.length - 45) {
        riskHighlights.push({
          timeSec,
          timestamp: d.toISOString(),
          label,
          price: roundPrice(b.high, decimals),
          type: 'HIGH_VOLATILITY',
          title: 'High Volatility Zone',
          explanation: riskNote,
        });
      }
    } else if (rsiVal != null && (rsiVal >= 72 || rsiVal <= 28) && idx >= displayBars.length - 30) {
      riskNote =
        rsiVal >= 72
          ? `Overbought RSI (${rsiVal.toFixed(1)}) — risky late-long entry zone prone to sharp pullback.`
          : `Oversold RSI (${rsiVal.toFixed(1)}) — risky late-short entry zone prone to bounce.`;
      riskHighlights.push({
        timeSec,
        timestamp: d.toISOString(),
        label,
        price: roundPrice(b.close, decimals),
        type: 'RISKY_ENTRY',
        title: rsiVal >= 72 ? 'Risky Overbought Zone' : 'Risky Oversold Zone',
        explanation: riskNote,
      });
    }

    candles.push({
      timeSec,
      timestamp: d.toISOString(),
      label,
      open: roundPrice(b.open, decimals),
      high: roundPrice(b.high, decimals),
      low: roundPrice(b.low, decimals),
      close: roundPrice(b.close, decimals),
      volume: Math.round(b.volume),
      ema20: ema20Series[absIdx] != null ? roundPrice(ema20Series[absIdx]!, decimals) : null,
      ema50: ema50Series[absIdx] != null ? roundPrice(ema50Series[absIdx]!, decimals) : null,
      ema200: ema200Series[absIdx] != null ? roundPrice(ema200Series[absIdx]!, decimals) : null,
      sma20: sma20Series[absIdx] != null ? roundPrice(sma20Series[absIdx]!, decimals) : null,
      bbUpper: bbUpperSeries[absIdx] != null ? roundPrice(bbUpperSeries[absIdx]!, decimals) : null,
      bbLower: bbLowerSeries[absIdx] != null ? roundPrice(bbLowerSeries[absIdx]!, decimals) : null,
      vwap: vwapSeries[absIdx] != null ? roundPrice(vwapSeries[absIdx]!, decimals) : null,
      rsi: rsiVal != null ? Number(rsiVal.toFixed(1)) : null,
      macdLine: macdLineSeries[absIdx] != null ? Number(macdLineSeries[absIdx]!.toFixed(decimals)) : null,
      macdSignal: macdSignalSeries[absIdx] != null ? Number(macdSignalSeries[absIdx]!.toFixed(decimals)) : null,
      macdHistogram: macdHistSeries[absIdx] != null ? Number(macdHistSeries[absIdx]!.toFixed(decimals)) : null,
      atrPctBar,
      isHighVolatility,
      isSuddenMove,
      riskNote,
    });
  }

  const technical: TechnicalMetrics = {
    currentPrice: roundPrice(currentPrice, decimals),
    previousClose: roundPrice(prevClose, decimals),
    priceChange: roundPrice(priceChange, decimals),
    priceChangePercent: Number(priceChangePercent.toFixed(2)),
    high24: roundPrice(high24, decimals),
    low24: roundPrice(low24, decimals),
    bidPrice: data.bidPrice != null ? roundPrice(data.bidPrice, decimals) : null,
    askPrice: data.askPrice != null ? roundPrice(data.askPrice, decimals) : null,
    spreadNote:
      data.bidPrice != null && data.askPrice != null
        ? `Live Top-of-Book Bid ${roundPrice(data.bidPrice, decimals)} / Ask ${roundPrice(data.askPrice, decimals)}`
        : 'Public delayed feed provides last trade/mid price only; simulator applies realistic estimated slippage.',
    rsi14: latestRsi != null ? Number(latestRsi.toFixed(1)) : null,
    rsiState,
    macd: {
      line: latestMacdLine != null ? Number(latestMacdLine.toFixed(decimals)) : null,
      signal: latestMacdSignal != null ? Number(latestMacdSignal.toFixed(decimals)) : null,
      histogram: latestMacdHist != null ? Number(latestMacdHist.toFixed(decimals)) : null,
      crossover: macdCrossover,
    },
    ema20: ema20 != null ? roundPrice(ema20, decimals) : null,
    ema50: ema50 != null ? roundPrice(ema50, decimals) : null,
    ema200: ema200 != null ? roundPrice(ema200, decimals) : null,
    sma20: sma20Series[lastIdx] != null ? roundPrice(sma20Series[lastIdx]!, decimals) : null,
    sma50: sma50Series[lastIdx] != null ? roundPrice(sma50Series[lastIdx]!, decimals) : null,
    bollinger: {
      upper: latestBbUpper != null ? roundPrice(latestBbUpper, decimals) : null,
      middle: latestBbMid != null ? roundPrice(latestBbMid, decimals) : null,
      lower: latestBbLower != null ? roundPrice(latestBbLower, decimals) : null,
      bandwidthPct: bbBandwidth != null ? Number(bbBandwidth.toFixed(2)) : null,
      position: bbPosition,
    },
    atr14: atr14 != null ? roundPrice(atr14, decimals) : null,
    atrPct: atrPct != null ? Number(atrPct.toFixed(2)) : null,
    annualizedVolatilityPct: annualizedVolatilityPct != null ? Number(annualizedVolatilityPct.toFixed(1)) : null,
    vwap: vwapSeries[lastIdx] != null ? roundPrice(vwapSeries[lastIdx]!, decimals) : null,
    vwapNote: volumeAvailable
      ? 'Cumulative session VWAP calculated from exchange OHLCV bars.'
      : 'Unavailable for decentralized Spot FX (no centralized exchange volume).',
    volumeAvailable,
    latestVolume: Math.round(latestVolume),
    avgVolume20: Math.round(avgVolume20),
    volumeRatio: volumeRatio != null ? Number(volumeRatio.toFixed(2)) : null,
    candlestickPatterns: detectCandlestickPatterns(bars),
    trendDirection,
    trendStrength,
    supportLevels,
    resistanceLevels,
  };

  return {
    candles,
    technical,
    marketFlow,
    riskHighlights: riskHighlights.slice(-10).reverse(),
  };
}

export async function fetchChartBundle(symbol: string, timeframe = '1d'): Promise<ChartDataResponse> {
  const raw = await fetchMarketData(symbol, timeframe);
  const { candles, technical, marketFlow, riskHighlights } = computeTechnicalAndFlow(raw);
  return {
    symbol: raw.symbol,
    displayName: raw.displayName,
    assetGroup: raw.assetGroup,
    category: raw.category,
    quoteCurrency: raw.quoteCurrency,
    exchange: raw.exchange,
    timeframe: raw.timeframe,
    dataSource: raw.dataSource,
    dataStatus: raw.dataStatus,
    feedType: raw.feedType,
    lastUpdated: raw.lastUpdated,
    candles,
    technical,
    marketFlow,
    riskHighlights,
  };
}

export interface BenchmarkQuote {
  symbol: string;
  displayName: string;
  shortLabel?: string;
  assetGroup: AssetGroup;
  category: string;
  quoteCurrency: string;
  exchange: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volatilityPct: number | null;
  trend: 'Bullish' | 'Bearish' | 'Neutral' | 'Unavailable';
  sparkline: number[];
  dataSource: string;
  dataStatus: string;
  feedType: 'LIVE' | 'DELAYED' | 'HISTORICAL';
  lastUpdated: string | null;
  error?: string;
}

export function computeMarketStatus(connectedFeeds: number, totalFeeds: number) {
  const now = new Date();
  const utcDay = now.getUTCDay(); // 0 Sun .. 6 Sat
  const utcHour = now.getUTCHours();
  const utcMin = now.getUTCMinutes();

  // IST = UTC + 5h30m (330 min)
  const istDate = new Date(now.getTime() + 330 * 60 * 1000);
  const istDay = istDate.getUTCDay();
  const istMinutes = istDate.getUTCHours() * 60 + istDate.getUTCMinutes();
  const indianOpen = istDay >= 1 && istDay <= 5 && istMinutes >= 9 * 60 + 15 && istMinutes <= 15 * 60 + 30;

  // Global FX / COMEX Gold: Sun 22:00 UTC through Fri 22:00 UTC
  const utcTotalMin = utcHour * 60 + utcMin;
  const globalGoldFxOpen =
    (utcDay === 0 && utcTotalMin >= 22 * 60) ||
    (utcDay >= 1 && utcDay <= 4) ||
    (utcDay === 5 && utcTotalMin < 22 * 60);

  const connectionStatus: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED' =
    totalFeeds === 0 || connectedFeeds === 0
      ? 'DISCONNECTED'
      : connectedFeeds < totalFeeds
        ? 'DEGRADED'
        : 'CONNECTED';

  return {
    indianEquities: indianOpen ? ('OPEN' as const) : ('CLOSED' as const),
    indianEquitiesNote: indianOpen ? 'NSE/BSE Live Session (09:15–15:30 IST)' : 'NSE/BSE Closed (Opens 09:15 IST Mon–Fri)',
    globalGoldFx: globalGoldFxOpen ? ('OPEN' as const) : ('CLOSED' as const),
    globalGoldFxNote: globalGoldFxOpen ? 'COMEX Gold & FX Active' : 'Weekend Close (Reopens Sun 22:00 UTC)',
    crypto: 'OPEN' as const,
    cryptoNote: '24/7 Live Crypto Spot Markets',
    overallStatus: indianOpen && globalGoldFxOpen ? ('OPEN' as const) : ('PARTIAL' as const),
    connectionStatus,
    connectedFeeds,
    totalFeeds,
    serverTimeIso: now.toISOString(),
  };
}

let cachedMarketCards: { at: number; data: BenchmarkQuote[] } | null = null;
const MARKET_CARD_DEFS: Array<{ symbol: string; shortLabel: string }> = [
  { symbol: '^NSEI', shortLabel: 'NIFTY 50' },
  { symbol: '^NSEBANK', shortLabel: 'BANK NIFTY' },
  { symbol: '^BSESN', shortLabel: 'SENSEX' },
  { symbol: 'GC=F', shortLabel: 'Gold (XAU/USD)' },
  { symbol: 'BTC-USD', shortLabel: 'Bitcoin (BTC/USD)' },
  { symbol: 'ETH-USD', shortLabel: 'Ethereum (ETH/USD)' },
];

export async function fetchDashboardMarketCards(forceRefresh = false): Promise<BenchmarkQuote[]> {
  if (!forceRefresh && cachedMarketCards && Date.now() - cachedMarketCards.at < 20000) {
    return cachedMarketCards.data;
  }

  const results = await Promise.all(
    MARKET_CARD_DEFS.map(async ({ symbol: sym, shortLabel }): Promise<BenchmarkQuote> => {
      const info = findInstrument(sym);
      try {
        const raw = await fetchMarketData(sym, '1d');
        const { technical, candles } = computeTechnicalAndFlow(raw);
        const sparkline = candles.slice(-24).map((c) => c.close);
        return {
          symbol: raw.symbol,
          displayName: shortLabel,
          shortLabel,
          assetGroup: raw.assetGroup,
          category: info.category,
          quoteCurrency: raw.quoteCurrency,
          exchange: raw.exchange,
          price: technical.currentPrice,
          change: technical.priceChange,
          changePercent: technical.priceChangePercent,
          volatilityPct: technical.atrPct,
          trend: technical.trendDirection,
          sparkline,
          dataSource: raw.dataSource,
          dataStatus: raw.dataStatus,
          feedType: raw.feedType,
          lastUpdated: raw.lastUpdated,
        };
      } catch (err) {
        return {
          symbol: info.symbol,
          displayName: shortLabel,
          shortLabel,
          assetGroup: info.assetGroup,
          category: info.category,
          quoteCurrency: info.quoteCurrency,
          exchange: info.exchange,
          price: null,
          change: null,
          changePercent: null,
          volatilityPct: null,
          trend: 'Unavailable',
          sparkline: [],
          dataSource: 'Public Market Feed',
          dataStatus: 'Feed Temporarily Unavailable',
          feedType: 'DELAYED',
          lastUpdated: null,
          error: err instanceof Error ? err.message : 'Unable to fetch quote',
        };
      }
    })
  );

  cachedMarketCards = { at: Date.now(), data: results };
  return results;
}

export async function fetchDashboardBenchmarks(): Promise<BenchmarkQuote[]> {
  return fetchDashboardMarketCards();
}

const WATCHLIST_SYMBOLS = [
  // Stocks & Indices
  '^NSEI',
  '^NSEBANK',
  '^BSESN',
  'RELIANCE.NS',
  'TCS.NS',
  'INFY.NS',
  'HDFCBANK.NS',
  'ICICIBANK.NS',
  'SBIN.NS',
  // Gold
  'GC=F',
  'GLD',
  'GOLDBEES.NS',
  'PAXG-USD',
  // Crypto
  'BTC-USD',
  'ETH-USD',
  'SOL-USD',
  'XRP-USD',
  'BNB-USD',
  'DOGE-USD',
  // Forex Majors
  'EURUSD=X',
  'GBPUSD=X',
  'USDJPY=X',
  'USDINR=X',
];

let cachedWatchlist: {
  at: number;
  items: Array<{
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
  }>;
} | null = null;

export async function fetchWatchlistQuotes(forceRefresh = false) {
  if (!forceRefresh && cachedWatchlist && Date.now() - cachedWatchlist.at < 25000) {
    return cachedWatchlist.items;
  }

  const items = await Promise.all(
    WATCHLIST_SYMBOLS.map(async (sym) => {
      const info = findInstrument(sym);
      try {
        const raw = await fetchMarketData(sym, '1d');
        const { technical } = computeTechnicalAndFlow(raw);
        return {
          symbol: raw.symbol,
          displayName: info.displayName,
          assetGroup: raw.assetGroup,
          category: info.category,
          quoteCurrency: raw.quoteCurrency,
          exchange: raw.exchange,
          price: technical.currentPrice,
          changePercent: technical.priceChangePercent,
          feedType: raw.feedType,
          lastUpdated: raw.lastUpdated,
        };
      } catch {
        return {
          symbol: info.symbol,
          displayName: info.displayName,
          assetGroup: info.assetGroup,
          category: info.category,
          quoteCurrency: info.quoteCurrency,
          exchange: info.exchange,
          price: null,
          changePercent: null,
          feedType: 'DELAYED' as const,
          lastUpdated: null,
        };
      }
    })
  );

  cachedWatchlist = { at: Date.now(), items };
  return items;
}
```

---
## File: `server/aiService.ts`

```typescript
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
```

---
## File: `server/riskEngine.ts`

```typescript
import { db } from './db.ts';
import { computeTechnicalAndFlow, fetchMarketData, findInstrument } from './marketData.ts';
import type { RiskAssessmentReport, RiskFactorDetail, RiskInputPayload } from './types.ts';

function classifySeverity(score: number, maxScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return 'CRITICAL';
  if (ratio >= 0.55) return 'HIGH';
  if (ratio >= 0.25) return 'MEDIUM';
  return 'LOW';
}

export function categorizeOverallScore(score: number): 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL RISK' {
  if (score <= 30) return 'LOW RISK';
  if (score <= 60) return 'MEDIUM RISK';
  if (score <= 80) return 'HIGH RISK';
  return 'CRITICAL RISK';
}

export async function evaluateTradeRisk(inputs: RiskInputPayload): Promise<Omit<RiskAssessmentReport, 'aiExplanation' | 'aiError'>> {
  const instrument = findInstrument(inputs.symbol);
  const currency = inputs.accountCurrency || 'USD';
  const balance = Math.max(inputs.accountBalance, 1);
  const entry = inputs.entryPrice;
  const sl = inputs.stopLoss;
  const tp = inputs.takeProfit;
  const lotSize = Math.max(inputs.lotSize, 0.001);
  const contractSize = Math.max(inputs.contractSize || 100000, 1);
  const leverage = Math.max(inputs.leverage, 1);

  // Fetch real market context for volatility & sudden price fluctuations
  let marketCtx = {
    dataSource: 'Public Market Feed',
    dataStatus: 'Market Context Unavailable',
    livePrice: null as number | null,
    atrPct: null as number | null,
    dailyRangePct: null as number | null,
    suddenMoveDetected: false,
    lastUpdated: null as string | null,
  };

  try {
    const raw = await fetchMarketData(instrument.symbol, '1d');
    const { technical } = computeTechnicalAndFlow(raw);
    const lastBar = raw.bars[raw.bars.length - 1];
    const dailyRangePct = lastBar && lastBar.close > 0 ? ((lastBar.high - lastBar.low) / lastBar.close) * 100 : null;
    const suddenMove =
      Math.abs(technical.priceChangePercent) >= 1.2 ||
      (dailyRangePct != null && technical.atrPct != null && dailyRangePct >= technical.atrPct * 1.5);

    marketCtx = {
      dataSource: raw.dataSource,
      dataStatus: raw.dataStatus,
      livePrice: technical.currentPrice,
      atrPct: technical.atrPct,
      dailyRangePct: dailyRangePct != null ? Number(dailyRangePct.toFixed(2)) : null,
      suddenMoveDetected: suddenMove,
      lastUpdated: raw.lastUpdated,
    };
  } catch {
    // Keep market context honestly labeled as unavailable
  }

  // Compute real position notional & risk figures
  // For Forex pairs, 1 standard lot = 100,000 units of base currency.
  // If quote is USD (e.g. EUR/USD), notional in USD = lotSize * contractSize * entry.
  // If base is USD (e.g. USD/JPY, USD/INR, USD/CHF), notional in USD = lotSize * contractSize.
  const isBaseUsd = instrument.symbol.startsWith('USD') && instrument.symbol.endsWith('=X');
  const positionNotional = isBaseUsd ? lotSize * contractSize : lotSize * contractSize * entry;
  const marginRequired = positionNotional / leverage;
  const marginUsedPct = (marginRequired / balance) * 100;

  let stopDistancePct: number | null = null;
  let capitalAtRiskAmount: number | null = null;
  let capitalAtRiskPct: number | null = null;
  let potentialRewardAmount: number | null = null;
  let riskRewardRatio: number | null = null;

  const hasValidSl = sl != null && Number.isFinite(sl) && sl > 0 && sl !== entry;
  const slWrongSide =
    hasValidSl && ((inputs.direction === 'BUY' && sl! >= entry) || (inputs.direction === 'SELL' && sl! <= entry));

  if (hasValidSl && !slWrongSide) {
    const slDiff = Math.abs(entry - sl!);
    stopDistancePct = (slDiff / entry) * 100;
    capitalAtRiskAmount = isBaseUsd
      ? (slDiff / entry) * positionNotional
      : slDiff * lotSize * contractSize;
    capitalAtRiskPct = (capitalAtRiskAmount / balance) * 100;
  }

  const hasValidTp = tp != null && Number.isFinite(tp) && tp > 0 && tp !== entry;
  const tpWrongSide =
    hasValidTp && ((inputs.direction === 'BUY' && tp! <= entry) || (inputs.direction === 'SELL' && tp! >= entry));

  if (hasValidTp && !tpWrongSide) {
    const tpDiff = Math.abs(tp! - entry);
    potentialRewardAmount = isBaseUsd
      ? (tpDiff / entry) * positionNotional
      : tpDiff * lotSize * contractSize;
    if (capitalAtRiskAmount && capitalAtRiskAmount > 0) {
      riskRewardRatio = potentialRewardAmount / capitalAtRiskAmount;
    }
  }

  const rawFactors: Array<Omit<RiskFactorDetail, 'whatHappened' | 'whyRisky' | 'supportingData'>> = [];

  // 1. Missing or Invalid Stop-Loss (Max 16 pts)
  {
    const maxScore = 16;
    let score = 0;
    let metricValue = hasValidSl && !slWrongSide ? `${stopDistancePct!.toFixed(2)}% from entry` : 'Not defined / Invalid';
    let explanation = 'A valid protective stop-loss is defined on the correct side of entry.';
    let financialImpact = capitalAtRiskAmount != null
      ? `Defined downside cap of ${currency} ${capitalAtRiskAmount.toFixed(2)} (${capitalAtRiskPct!.toFixed(2)}% of equity).`
      : 'Stop-loss defined.';
    let preventiveAction = 'Keep the stop-loss placed as a hard broker order immediately on entry.';

    if (!hasValidSl) {
      score = 16;
      explanation = 'No stop-loss is configured for this trade, leaving the account exposed to uncontrolled adverse FX moves or gap risk.';
      financialImpact = `Up to 100% of account equity (${currency} ${balance.toFixed(2)}) is at risk during flash volatility or margin call.`;
      preventiveAction = 'Define a technical stop-loss beyond invalidation structure before entering the trade.';
    } else if (slWrongSide) {
      score = 16;
      metricValue = `Wrong side (${inputs.direction} entry ${entry}, SL ${sl})`;
      explanation = `Stop-loss (${sl}) is positioned on the wrong side of your ${inputs.direction} entry (${entry}), which would immediately trigger or fail.`;
      financialImpact = 'Order will be rejected or closed immediately at market with spread loss.';
      preventiveAction = inputs.direction === 'BUY'
        ? 'Place Stop-Loss strictly below the Entry price for a BUY position.'
        : 'Place Stop-Loss strictly above the Entry price for a SELL position.';
    } else if (stopDistancePct! < 0.08 && instrument.symbol.endsWith('=X')) {
      score = 6;
      explanation = 'Stop-loss is extremely tight relative to normal interbank spreads and intraday noise.';
      financialImpact = 'High probability of premature stop-out from spread widening alone.';
      preventiveAction = 'Widen stop-loss to at least 1.0x–1.5x ATR and reduce lot size proportionally to keep risk constant.';
    }

    rawFactors.push({
      id: 'stop_loss',
      name: 'Stop-Loss Protection',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 2. Excessive Capital Exposure / Risk Per Trade (Max 15 pts)
  {
    const maxScore = 15;
    let score = 0;
    const riskPct = capitalAtRiskPct;
    let metricValue = riskPct != null ? `${riskPct.toFixed(2)}% of equity` : 'Unbounded (No SL)';
    let explanation = 'Capital at risk is within institutional retail standards (<= 1.5% per trade).';
    let financialImpact = capitalAtRiskAmount != null
      ? `Loss of ${currency} ${capitalAtRiskAmount.toFixed(2)} if stop-loss hits.`
      : 'Unbounded downside.';
    let preventiveAction = 'Maintain 1%–2% maximum risk per trade to survive normal losing streaks.';

    if (riskPct == null) {
      score = 13;
      explanation = 'Without a stop-loss, per-trade capital exposure cannot be bounded.';
      financialImpact = `Margin at stake is ${currency} ${marginRequired.toFixed(2)} (${marginUsedPct.toFixed(1)}% of balance), with full balance vulnerable.`;
      preventiveAction = 'Add a stop-loss and size the position so maximum loss never exceeds 1%–2% of capital.';
    } else if (riskPct > 5) {
      score = 15;
      explanation = `Risking ${riskPct.toFixed(2)}% on a single trade is dangerously high; just 5 consecutive losses would wipe out >25% of equity.`;
      financialImpact = `Single stop-out loses ${currency} ${capitalAtRiskAmount!.toFixed(2)} (${riskPct.toFixed(2)}% drawdown).`;
      const recommendedLots = Math.max(0.01, Number(((lotSize * 1.5) / riskPct).toFixed(2)));
      preventiveAction = `Reduce lot size from ${lotSize} to ~${recommendedLots} lots to cap risk near 1.5% of equity.`;
    } else if (riskPct > 3) {
      score = 11;
      explanation = `Risking ${riskPct.toFixed(2)}% per trade exceeds conservative retail risk limits (1%–2%).`;
      financialImpact = `Stop-out results in ${currency} ${capitalAtRiskAmount!.toFixed(2)} drawdown.`;
      preventiveAction = 'Trim position size by ~40%–50% to bring capital at risk below 2%.';
    } else if (riskPct > 2) {
      score = 6;
      explanation = `Risking ${riskPct.toFixed(2)}% is slightly elevated above the 2% discipline ceiling.`;
      financialImpact = `Stop-out loses ${currency} ${capitalAtRiskAmount!.toFixed(2)}.`;
      preventiveAction = 'Consider trimming lot size slightly so risk stays <= 2.0%.';
    }

    rawFactors.push({
      id: 'capital_exposure',
      name: 'Capital Exposure Per Trade',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 3. Excessive Position Sizing & Margin Load (Max 10 pts)
  {
    const maxScore = 10;
    const effectiveLeverage = positionNotional / balance;
    let score = 0;
    if (effectiveLeverage > 30 || marginUsedPct > 50) score = 10;
    else if (effectiveLeverage > 15 || marginUsedPct > 30) score = 7;
    else if (effectiveLeverage > 8 || marginUsedPct > 15) score = 4;
    else if (effectiveLeverage > 4) score = 2;

    rawFactors.push({
      id: 'position_sizing',
      name: 'Position Sizing & Margin Load',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${effectiveLeverage.toFixed(1)}x notional / ${marginUsedPct.toFixed(1)}% margin`,
      explanation:
        score >= 7
          ? `Notional value (${currency} ${positionNotional.toLocaleString(undefined, { maximumFractionDigits: 0 })}) is ${effectiveLeverage.toFixed(1)}x your account equity, consuming ${marginUsedPct.toFixed(1)}% margin.`
          : `Position notional (${currency} ${positionNotional.toLocaleString(undefined, { maximumFractionDigits: 0 })}) uses ${marginUsedPct.toFixed(1)}% margin (${effectiveLeverage.toFixed(1)}x effective leverage).`,
      financialImpact: `A 1% adverse move in ${instrument.displayName} equals ${currency} ${(positionNotional * 0.01).toFixed(2)} (${((positionNotional * 0.01 / balance) * 100).toFixed(1)}% of balance).`,
      preventiveAction:
        score >= 4
          ? 'Reduce lot size so effective account leverage stays under 5x–10x and free margin remains >80%.'
          : 'Position notional is well-proportioned relative to account equity.',
    });
  }

  // 4. High Leverage Exposure (Max 9 pts)
  {
    const maxScore = 9;
    let score = 0;
    if (leverage >= 200) score = 9;
    else if (leverage >= 100) score = 6;
    else if (leverage >= 50) score = 4;
    else if (leverage >= 30) score = 2;

    rawFactors.push({
      id: 'leverage',
      name: 'Account Leverage Exposure',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `1:${leverage}`,
      explanation:
        leverage >= 100
          ? `High broker leverage (1:${leverage}) dramatically accelerates margin liquidation risk if position sizes are not strictly capped.`
          : `Configured leverage of 1:${leverage} is manageable when paired with strict per-trade risk limits.`,
      financialImpact: `At 1:${leverage}, a ${(100 / leverage).toFixed(2)}% unhedged price move equals 100% of posted margin.`,
      preventiveAction:
        leverage >= 50
          ? 'Lower effective leverage below 1:30 and never size positions based on available margin.'
          : 'Continue sizing by fixed percentage stop-loss risk rather than available margin.',
    });
  }

  // 5. Risk-Reward Ratio Quality (Max 9 pts)
  {
    const maxScore = 9;
    let score = 0;
    let metricValue = riskRewardRatio != null ? `1 : ${riskRewardRatio.toFixed(2)}` : 'Not computable';
    let explanation = 'Favorable asymmetric risk-reward setup (>= 1:2).';
    let financialImpact =
      potentialRewardAmount != null && capitalAtRiskAmount != null
        ? `Potential reward ${currency} ${potentialRewardAmount.toFixed(2)} vs risk ${currency} ${capitalAtRiskAmount.toFixed(2)}.`
        : 'Cannot verify expectancy without both valid SL and TP.';
    let preventiveAction = 'Maintain at least 1:1.5 to 1:2 minimum R:R across setups.';

    if (!hasValidTp || tpWrongSide || riskRewardRatio == null) {
      score = 7;
      metricValue = tpWrongSide ? 'Target on wrong side' : 'Missing Take-Profit / SL';
      explanation = 'Take-profit or stop-loss is missing or misconfigured, making positive expectancy unverifiable.';
      preventiveAction = 'Define a realistic structural take-profit target before executing the trade.';
    } else if (riskRewardRatio < 1.0) {
      score = 9;
      explanation = `Poor Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}). You are risking more than you stand to make, requiring >${Math.round((1 / (1 + riskRewardRatio)) * 100)}% win rate just to break even.`;
      preventiveAction = 'Reconsider this trade setup; wait for a cleaner pullback entry or widen target structure to >= 1:1.5.';
    } else if (riskRewardRatio < 1.5) {
      score = 5;
      explanation = `Marginal Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}) leaves little cushion for spread, slippage, and commissions.`;
      preventiveAction = 'Look for entries that improve reward-to-risk to at least 1:1.8 or higher.';
    } else if (riskRewardRatio < 2.0) {
      score = 2;
      explanation = `Acceptable Risk-Reward Ratio (1:${riskRewardRatio.toFixed(2)}), though stronger edge comes at >= 1:2.`;
      preventiveAction = 'Verify spreads and swaps do not erode net expectancy.';
    }

    rawFactors.push({
      id: 'risk_reward',
      name: 'Risk-Reward Ratio',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact,
      preventiveAction,
    });
  }

  // 6. Consecutive Trading Losses / Revenge Tilt Risk (Max 7 pts)
  {
    const maxScore = 7;
    const losses = Math.max(0, Math.floor(inputs.consecutiveLosses || 0));
    let score = 0;
    if (losses >= 5) score = 7;
    else if (losses >= 3) score = 5;
    else if (losses >= 2) score = 2;

    rawFactors.push({
      id: 'consecutive_losses',
      name: 'Consecutive Trading Losses',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${losses} consecutive loss${losses === 1 ? '' : 'es'}`,
      explanation:
        losses >= 3
          ? `${losses} straight losses significantly increase psychological pressure and revenge-trading probability.`
          : losses === 2
            ? 'Two consecutive losses detected; stay disciplined and avoid sizing up.'
            : 'No losing streak drawdown pressure currently flagged.',
      financialImpact:
        losses >= 3
          ? 'Compounding drawdown risk: sizing up after a losing streak is the #1 cause of retail account blowups.'
          : 'Controlled psychological baseline.',
      preventiveAction:
        losses >= 3
          ? 'Pause trading for the rest of the session, review your trading plan, and halve risk on the next trade.'
          : 'Stick strictly to your standard position sizing rules.',
    });
  }

  // 7. Overtrading Frequency (Max 6 pts)
  {
    const maxScore = 6;
    const trades = Math.max(0, Math.floor(inputs.tradesToday || 0));
    let score = 0;
    if (trades >= 8) score = 6;
    else if (trades >= 5) score = 4;
    else if (trades >= 3) score = 2;

    rawFactors.push({
      id: 'overtrading',
      name: 'Overtrading Activity',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${trades} trades today`,
      explanation:
        trades >= 5
          ? `Taking ${trades} trades in a single day indicates likely overtrading, decision fatigue, and rising spread/commission drag.`
          : 'Daily trade frequency is within disciplined bounds.',
      financialImpact:
        trades >= 5
          ? 'Cumulative spread & commission friction erodes edge while setup selectivity deteriorates.'
          : 'Minimal transaction-cost drag.',
      preventiveAction:
        trades >= 5
          ? 'Enforce a hard daily cap of 2–3 A+ setups and step away from charts.'
          : 'Continue filtering strictly for high-confluence setups.',
    });
  }

  // 8. Emotional Trading Pattern (Max 7 pts)
  {
    const maxScore = 7;
    const state = inputs.emotionalState;
    let score = 0;
    if (state === 'Revenge Trading') score = 7;
    else if (state === 'FOMO / Chasing') score = 6;
    else if (state === 'Overconfident') score = 4;
    else if (state === 'Anxious / Hesitant') score = 3;

    rawFactors.push({
      id: 'emotional_state',
      name: 'Emotional Trading Patterns',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: state,
      explanation:
        score >= 5
          ? `Trader reported "${state}", which strongly correlates with impulsive entries, moving stops, and rule violations.`
          : score >= 3
            ? `Trader reported "${state}", which can cause premature exits or oversized bets.`
            : 'Calm, rules-based execution mindset reported.',
      financialImpact:
        score >= 4
          ? 'Emotional execution typically reduces realized win rate and expands average loss size.'
          : 'Low behavioral slippage expected.',
      preventiveAction:
        score >= 4
          ? 'Do NOT click execute right now. Take a 30-minute cool-down break and re-verify your checklist.'
          : 'Follow pre-defined entry, SL, and TP rules mechanically.',
    });
  }

  // 9. Market Volatility (ATR %) (Max 6 pts)
  {
    const maxScore = 6;
    const atrPct = marketCtx.atrPct;
    let score = 2;
    let metricValue = atrPct != null ? `ATR ${atrPct.toFixed(2)}%` : 'ATR Unavailable';
    let explanation = 'Market volatility could not be fetched from public feed; treat with caution.';
    if (atrPct != null) {
      const isFx = instrument.symbol.endsWith('=X');
      const highThreshold = isFx ? 1.0 : 2.5;
      const medThreshold = isFx ? 0.65 : 1.5;
      if (atrPct >= highThreshold) {
        score = 6;
        explanation = `Elevated volatility detected (14-day ATR is ${atrPct.toFixed(2)}% of price), increasing stop-hunt and slippage exposure.`;
      } else if (atrPct >= medThreshold) {
        score = 3;
        explanation = `Moderate-to-active volatility (14-day ATR ${atrPct.toFixed(2)}%).`;
      } else {
        score = 1;
        explanation = `Controlled market volatility (14-day ATR ${atrPct.toFixed(2)}%).`;
      }
    }

    rawFactors.push({
      id: 'market_volatility',
      name: 'Market Volatility (ATR)',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue,
      explanation,
      financialImpact:
        score >= 5
          ? 'Wide price swings can trigger tight stop-losses rapidly and widen broker spreads.'
          : 'Volatility is compatible with standard structural stops.',
      preventiveAction:
        score >= 5
          ? 'Wait for volatility stabilization or reduce lot size by 30%–50% while widening stop distance.'
          : 'Align stop-loss buffer with at least 1x ATR.',
    });
  }

  // 10. Sudden Price Fluctuations (Max 4 pts)
  {
    const maxScore = 4;
    const score = marketCtx.suddenMoveDetected ? 4 : 0;
    rawFactors.push({
      id: 'sudden_fluctuations',
      name: 'Sudden Price Fluctuations',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: marketCtx.dailyRangePct != null ? `Range ${marketCtx.dailyRangePct}%` : 'Not detected / N/A',
      explanation: marketCtx.suddenMoveDetected
        ? `Abnormal price expansion detected (${marketCtx.dailyRangePct ?? 'elevated'}% range vs normal ATR), signalling potential news shock or liquidity sweep.`
        : 'No abnormal single-bar price shock detected in latest market data.',
      financialImpact: marketCtx.suddenMoveDetected
        ? 'Chasing extended candles carries severe mean-reversion and slippage risk.'
        : 'Standard price progression.',
      preventiveAction: marketCtx.suddenMoveDetected
        ? 'Avoid chasing impulsive candles; wait for consolidation or retest before entering.'
        : 'Confirm entry at planned structure rather than mid-range.',
    });
  }

  // 11. Low Liquidity / Session Spread Risk (Max 4 pts)
  {
    const maxScore = 4;
    const session = inputs.tradingSession;
    let score = 0;
    if (session.includes('Off-Hours') || session.includes('Rollover')) score = 4;
    else if (session.includes('Tokyo')) score = instrument.symbol.includes('JPY') || instrument.symbol.includes('AUD') ? 1 : 2;
    else score = 0;

    rawFactors.push({
      id: 'liquidity',
      name: 'Liquidity & Session Spread',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: session.split(' (')[0],
      explanation:
        score >= 3
          ? 'Off-hours / daily FX rollover sessions experience thin order books, wider spreads, and sudden stop-outs.'
          : 'Selected trading session provides healthy institutional FX liquidity.',
      financialImpact:
        score >= 3
          ? 'Spread widening can add 3–10x normal execution cost and trigger nearby stops.'
          : 'Competitive spreads expected.',
      preventiveAction:
        score >= 3
          ? 'Delay execution until London or New York session liquidity opens.'
          : 'Monitor live bid-ask spread before confirming market orders.',
    });
  }

  // 12. News & Macroeconomic Event Risk (Max 4 pts)
  {
    const maxScore = 4;
    const score = inputs.highImpactNewsSoon ? 4 : 0;
    rawFactors.push({
      id: 'news_risk',
      name: 'High-Impact News Risk',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: inputs.highImpactNewsSoon ? 'Red-Folder Event Imminent' : 'Clear Calendar',
      explanation: inputs.highImpactNewsSoon
        ? 'Upcoming Tier-1 macro release (CPI, NFP, FOMC, ECB, BoJ, or RBI policy) can cause instant 50–150 pip whipsaws and severe slippage.'
        : 'No imminent red-folder economic announcement flagged by trader.',
      financialImpact: inputs.highImpactNewsSoon
        ? 'Guaranteed stop fills are unavailable during major announcements; slippage can exceed planned loss.'
        : 'Standard event risk profile.',
      preventiveAction: inputs.highImpactNewsSoon
        ? 'Stay flat 30 minutes before and after high-impact central bank or inflation releases.'
        : 'Double-check the economic calendar before holding overnight.',
    });
  }

  // 13. Single-Instrument Concentration Risk (Max 3 pts)
  {
    const maxScore = 3;
    const conc = Math.max(0, Math.min(100, inputs.singleAssetExposurePct || 0));
    let score = 0;
    if (conc >= 50) score = 3;
    else if (conc >= 30) score = 2;
    else if (conc >= 20) score = 1;

    rawFactors.push({
      id: 'concentration',
      name: 'Single-Pair Concentration',
      score,
      maxScore,
      severity: classifySeverity(score, maxScore),
      metricValue: `${conc.toFixed(0)}% of active risk`,
      explanation:
        conc >= 50
          ? `${conc.toFixed(0)}% of active portfolio risk is concentrated in ${instrument.displayName} (or correlated USD legs), creating correlated drawdown exposure.`
          : 'Instrument concentration is reasonably diversified.',
      financialImpact:
        conc >= 50
          ? 'One unexpected currency shock could impact multiple overlapping positions simultaneously.'
          : 'Contained pair concentration.',
      preventiveAction:
        conc >= 30
          ? 'Cap single-pair or same-currency correlated exposure below 25%–30% of active risk budget.'
          : 'Continue checking USD/JPY/EUR cross-pair correlation before stacking trades.',
    });
  }

  const factors: RiskFactorDetail[] = rawFactors.map((f) => ({
    ...f,
    whatHappened: `${f.name} measured at ${f.metricValue} (${f.score}/${f.maxScore} risk points, ${f.severity} severity).`,
    whyRisky: f.explanation,
    supportingData: `Instrument: ${instrument.displayName} (${inputs.direction}) · Observed metric: ${f.metricValue} · Market ATR: ${
      marketCtx.atrPct != null ? `${marketCtx.atrPct}%` : 'Unavailable'
    }`,
  }));

  // Total score is exact sum of all 13 transparent factor scores (max possible = 100)
  // Max scores check: 16 + 15 + 10 + 9 + 9 + 7 + 6 + 7 + 6 + 4 + 4 + 4 + 3 = 100!
  const overallScore = Math.min(100, Math.max(0, Math.round(factors.reduce((sum, f) => sum + f.score, 0))));
  const riskCategory = categorizeOverallScore(overallScore);

  const preventiveRecommendations = factors
    .filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH' || f.severity === 'MEDIUM')
    .sort((a, b) => b.score - a.score)
    .map((f) => `[${f.severity}] ${f.name}: ${f.preventiveAction}`);

  if (preventiveRecommendations.length === 0) {
    preventiveRecommendations.push(
      'Trade parameters align with disciplined retail risk management. Place hard Stop-Loss and Take-Profit orders immediately on execution.'
    );
  }

  return {
    symbol: instrument.displayName,
    rawSymbol: instrument.symbol,
    direction: inputs.direction,
    overallScore,
    riskCategory,
    marketVolatilityContext: marketCtx,
    tradeSummary: {
      positionNotional: Number(positionNotional.toFixed(2)),
      marginRequired: Number(marginRequired.toFixed(2)),
      capitalAtRiskAmount: capitalAtRiskAmount != null ? Number(capitalAtRiskAmount.toFixed(2)) : null,
      capitalAtRiskPct: capitalAtRiskPct != null ? Number(capitalAtRiskPct.toFixed(2)) : null,
      potentialRewardAmount: potentialRewardAmount != null ? Number(potentialRewardAmount.toFixed(2)) : null,
      riskRewardRatio: riskRewardRatio != null ? Number(riskRewardRatio.toFixed(2)) : null,
      stopDistancePct: stopDistancePct != null ? Number(stopDistancePct.toFixed(3)) : null,
    },
    factors,
    preventiveRecommendations,
    inputs,
  };
}

export function buildRiskAnalyticsOverview(
  userId: number,
  rangeDays?: number,
  source: 'csv' | 'paper' | 'combined' = 'paper'
) {
  const riskRows = db
    .prepare(
      `SELECT id, symbol, direction, overall_score, risk_category, report_json, created_at
       FROM risk_assessments
       WHERE user_id = ?
       ORDER BY id ASC LIMIT 60`
    )
    .all(userId) as Array<{
    id: number;
    symbol: string;
    direction: string;
    overall_score: number;
    risk_category: string;
    report_json: string;
    created_at: string;
  }>;

  const cutoffMs = rangeDays && rangeDays > 0 ? Date.now() - rangeDays * 24 * 60 * 60 * 1000 : 0;
  const filteredRisk = riskRows.filter((r) => !cutoffMs || new Date(r.created_at).getTime() >= cutoffMs);

  const historicalRiskTrend = filteredRisk.map((r) => ({
    id: r.id,
    date: r.created_at.slice(0, 10),
    label: `${r.symbol} (${r.created_at.slice(5, 10)})`,
    score: r.overall_score,
    category: r.risk_category,
    symbol: r.symbol,
  }));

  const assetMap = new Map<string, { sum: number; count: number; max: number }>();
  const riskVsReturnScatter: Array<{ symbol: string; riskScore: number; expectedRR: number; capitalRiskPct: number }> = [];

  for (const r of filteredRisk) {
    const agg = assetMap.get(r.symbol) || { sum: 0, count: 0, max: 0 };
    agg.sum += r.overall_score;
    agg.count++;
    if (r.overall_score > agg.max) agg.max = r.overall_score;
    assetMap.set(r.symbol, agg);

    try {
      const parsed = JSON.parse(r.report_json) as RiskAssessmentReport;
      if (parsed.tradeSummary?.riskRewardRatio != null) {
        riskVsReturnScatter.push({
          symbol: r.symbol,
          riskScore: r.overall_score,
          expectedRR: parsed.tradeSummary.riskRewardRatio,
          capitalRiskPct: parsed.tradeSummary.capitalAtRiskPct ?? 0,
        });
      }
    } catch {
      // Skip malformed historical JSON
    }
  }

  const assetWiseRisk = Array.from(assetMap.entries()).map(([asset, v]) => ({
    asset,
    avgScore: Number((v.sum / v.count).toFixed(1)),
    maxScore: v.max,
    assessments: v.count,
  }));

  // Load Paper Trading closed trades & open positions separately from Uploaded CSV
  const simTrades = db
    .prepare(
      `SELECT symbol, display_name, net_pnl, closed_at
       FROM sim_trades
       WHERE user_id = ?
       ORDER BY closed_at ASC LIMIT 250`
    )
    .all(userId) as Array<{ symbol: string; display_name: string; net_pnl: number; closed_at: string }>;

  const latestCsv = db
    .prepare(`SELECT file_name, report_json FROM csv_analyses WHERE user_id = ? ORDER BY id DESC LIMIT 1`)
    .get(userId) as { file_name: string; report_json: string } | undefined;

  const computeSeriesFromTrades = (trades: Array<{ date: string; pnl: number }>) => {
    let cum = 0;
    let peak = 0;
    const ddSeries: Array<{ label: string; drawdown: number }> = [];
    const dMap = new Map<string, number>();
    for (const t of trades) {
      cum += t.pnl;
      if (cum > peak) peak = cum;
      ddSeries.push({ label: t.date, drawdown: Number((-(peak - cum)).toFixed(2)) });
      dMap.set(t.date, (dMap.get(t.date) || 0) + t.pnl);
    }
    return {
      drawdownSeries: ddSeries,
      dailyPnlSeries: Array.from(dMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, pnl]) => ({ date, pnl: Number(pnl.toFixed(2)) })),
    };
  };

  let csvTradesFlat: Array<{ date: string; pnl: number }> = [];
  let csvFileName = '';
  if (latestCsv) {
    csvFileName = latestCsv.file_name;
    try {
      const parsedCsv = JSON.parse(latestCsv.report_json);
      const curve = Array.isArray(parsedCsv.stats?.cumulativeCurve) ? parsedCsv.stats.cumulativeCurve : [];
      csvTradesFlat = curve.map((c: { date: string; tradePnl: number }) => ({
        date: String(c.date || '').slice(0, 10),
        pnl: Number(c.tradePnl || 0),
      }));
    } catch {
      csvTradesFlat = [];
    }
  }

  const paperTradesFlat = simTrades
    .filter((t) => !cutoffMs || new Date(t.closed_at).getTime() >= cutoffMs)
    .map((t) => ({
      date: t.closed_at.slice(0, 10),
      pnl: Number(t.net_pnl),
    }));

  const csvFiltered = csvTradesFlat.filter((t) => !cutoffMs || new Date(t.date).getTime() >= cutoffMs);

  let tradeSource = 'No Trade History Yet';
  let drawdownSeries: Array<{ label: string; drawdown: number }> = [];
  let dailyPnlSeries: Array<{ date: string; pnl: number }> = [];

  if (source === 'paper') {
    tradeSource = paperTradesFlat.length > 0 ? 'Paper Trading Risk (Virtual Trades Only)' : 'Paper Trading Risk (No Closed Paper Trades Yet)';
    const built = computeSeriesFromTrades(paperTradesFlat);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  } else if (source === 'csv') {
    tradeSource = csvFiltered.length > 0 ? `CSV Trading Risk (${csvFileName})` : 'CSV Trading Risk (No Uploaded CSV Yet)';
    const built = computeSeriesFromTrades(csvFiltered);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  } else {
    const merged = [...paperTradesFlat, ...csvFiltered].sort((a, b) => a.date.localeCompare(b.date));
    tradeSource =
      merged.length > 0
        ? `Combined Trading Risk (Paper Trades + ${csvFileName || 'CSV'})`
        : 'Combined Trading Risk (No Trade History Yet)';
    const built = computeSeriesFromTrades(merged);
    drawdownSeries = built.drawdownSeries;
    dailyPnlSeries = built.dailyPnlSeries;
  }

  // Compute live Paper Portfolio Risk Metrics from latest active paper trading session
  let paperPortfolioRisk = null;
  const latestSession = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1`)
    .get(userId) as
    | { id: number; name: string; starting_balance: number; available_cash: number; currency: string }
    | undefined;

  if (latestSession) {
    const openOrders = db
      .prepare(
        `SELECT symbol, display_name, side, quantity, entry_price, stop_loss, take_profit
         FROM sim_orders
         WHERE session_id = ? AND user_id = ? AND status = 'OPEN'`
      )
      .all(latestSession.id, userId) as Array<{
      symbol: string;
      display_name: string;
      side: 'BUY' | 'SELL';
      quantity: number;
      entry_price: number;
      stop_loss: number | null;
      take_profit: number | null;
    }>;

    const sessionTrades = db
      .prepare(`SELECT net_pnl FROM sim_trades WHERE session_id = ? AND user_id = ? ORDER BY closed_at ASC`)
      .all(latestSession.id, userId) as Array<{ net_pnl: number }>;

    let totalInvested = 0;
    const perAssetInvested = new Map<string, number>();
    let unprotected = 0;
    const rrValues: number[] = [];

    for (const o of openOrders) {
      const val = o.entry_price * o.quantity;
      totalInvested += val;
      perAssetInvested.set(o.display_name, (perAssetInvested.get(o.display_name) || 0) + val);
      if (o.stop_loss == null) {
        unprotected++;
      } else if (o.take_profit != null) {
        const riskDist = Math.abs(o.entry_price - o.stop_loss);
        const rewardDist = Math.abs(o.take_profit - o.entry_price);
        if (riskDist > 0) rrValues.push(rewardDist / riskDist);
      }
    }

    const currentEquity = Math.max(1, latestSession.available_cash + totalInvested);
    const currentExposurePct = Number(((totalInvested / currentEquity) * 100).toFixed(1));
    let topAssetSymbol: string | null = null;
    let topAssetVal = 0;
    for (const [sym, val] of perAssetInvested.entries()) {
      if (val > topAssetVal) {
        topAssetVal = val;
        topAssetSymbol = sym;
      }
    }
    const topAssetConcentrationPct =
      totalInvested > 0 ? Number(((topAssetVal / totalInvested) * 100).toFixed(1)) : 0;
    const stopLossCoveragePct =
      openOrders.length > 0 ? Number((((openOrders.length - unprotected) / openOrders.length) * 100).toFixed(1)) : 100;

    let cum = 0;
    let peak = latestSession.starting_balance;
    let maxDd = 0;
    for (const t of sessionTrades) {
      cum += t.net_pnl;
      const eq = latestSession.starting_balance + cum;
      if (eq > peak) peak = eq;
      if (peak - eq > maxDd) maxDd = peak - eq;
    }

    const avgRiskReward =
      rrValues.length > 0
        ? Number((rrValues.reduce((a, b) => a + b, 0) / rrValues.length).toFixed(2))
        : null;

    let portfolioRiskScore = 15;
    if (unprotected > 0) portfolioRiskScore += 35;
    if (currentExposurePct > 70) portfolioRiskScore += 30;
    else if (currentExposurePct > 45) portfolioRiskScore += 18;
    if (topAssetConcentrationPct > 60 && openOrders.length > 0) portfolioRiskScore += 15;
    if (maxDd > latestSession.starting_balance * 0.15) portfolioRiskScore += 15;

    paperPortfolioRisk = {
      sessionName: latestSession.name,
      currency: latestSession.currency,
      currentEquity: Number(currentEquity.toFixed(2)),
      openPositionsCount: openOrders.length,
      totalInvestedCapital: Number(totalInvested.toFixed(2)),
      currentExposurePct,
      topAssetSymbol,
      topAssetConcentrationPct,
      unprotectedPositionsCount: unprotected,
      stopLossCoveragePct,
      unrealizedPnl: 0,
      avgRiskReward,
      maxDrawdown: Number(maxDd.toFixed(2)),
      riskStatus: categorizeOverallScore(Math.min(100, portfolioRiskScore)),
    };
  }

  return {
    source,
    historicalRiskTrend,
    assetWiseRisk,
    riskVsReturnScatter,
    tradeMetricsSource: tradeSource,
    drawdownSeries,
    dailyPnlSeries,
    paperPortfolioRisk,
  };
}
```

---
## File: `server/csvEngine.ts`

```typescript
import Papa from 'papaparse';
import type { CsvColumnMapping, CsvDataQuality, CsvStats } from './types.ts';

export function sanitizeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function previewCsvFile(rawText: string): {
  headers: string[];
  previewRows: Record<string, string>[];
  totalRows: number;
  suggestedMapping: Partial<CsvColumnMapping>;
} {
  const parsed = Papa.parse<Record<string, string>>(rawText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const headers = (parsed.meta.fields || []).filter((h) => h.length > 0);
  if (headers.length === 0) {
    throw new Error('No column headers detected in CSV file.');
  }

  const pick = (patterns: RegExp[]): string | undefined => {
    for (const p of patterns) {
      const match = headers.find((h) => p.test(h.toLowerCase()));
      if (match) return match;
    }
    return undefined;
  };

  const suggestedMapping: Partial<CsvColumnMapping> = {
    date: pick([/^(trade[_\s]?)?date$/, /^open[_\s]?(time|date)$/, /^entry[_\s]?(time|date)$/, /date|time/]),
    exitDate: pick([/^close[_\s]?(time|date)$/, /^exit[_\s]?(time|date)$/]),
    symbol: pick([/^(pair|symbol|instrument|stock|ticker|currency[_\s]?pair)$/, /pair|symbol|stock|instrument/]),
    side: pick([/^(side|type|direction|buy\/?sell|action)$/, /buy|sell|side|direction/]),
    entryPrice: pick([/^entry[_\s]?price$/, /^open[_\s]?price$/, /^buy[_\s]?price$/, /entry/]),
    exitPrice: pick([/^exit[_\s]?price$/, /^close[_\s]?price$/, /^sell[_\s]?price$/, /exit/]),
    quantity: pick([/^(lots?|lot[_\s]?size|qty|quantity|volume|units|size)$/, /lot|qty|quantity|units/]),
    stopLoss: pick([/^(sl|stop[_\s]?loss)$/, /stop/]),
    targetPrice: pick([/^(tp|target|target[_\s]?price|take[_\s]?profit)$/, /target|take/]),
    charges: pick([/^(charges|brokerage|commission|swap|fees?|spread[_\s]?cost)$/, /commission|brokerage|charge|fee|swap/]),
    pnl: pick([/^(p&l|pnl|profit\/?loss|net[_\s]?profit|profit|realized[_\s]?pnl)$/, /profit|pnl|p&l/]),
  };

  return {
    headers,
    previewRows: parsed.data.slice(0, 8),
    totalRows: parsed.data.length,
    suggestedMapping,
  };
}

function parseNumber(val: string | undefined): number | null {
  if (val == null) return null;
  const cleaned = String(val).replace(/[$,₹€£%\s,]/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned.toLowerCase() === 'n/a' || cleaned.toLowerCase() === 'none') {
    return null;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function parseDateValue(val: string | undefined): Date | null {
  if (!val) return null;
  const s = String(val).trim();
  if (!s) return null;
  const direct = new Date(s);
  if (!Number.isNaN(direct.getTime())) return direct;
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const hr = dmy[4] ? Number(dmy[4]) : 0;
    const min = dmy[5] ? Number(dmy[5]) : 0;
    const sec = dmy[6] ? Number(dmy[6]) : 0;
    const d = new Date(year, month, day, hr, min, sec);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

interface NormalizedTrade {
  date: Date;
  dateStr: string;
  monthStr: string;
  weekday: string;
  exitDate: Date | null;
  symbol: string;
  side: 'BUY' | 'SELL' | 'UNKNOWN';
  entryPrice: number | null;
  exitPrice: number | null;
  quantity: number | null;
  stopLoss: number | null;
  targetPrice: number | null;
  charges: number;
  grossPnl: number;
  netPnl: number;
  holdingMinutes: number | null;
  rr: number | null;
}

export function processCsvTrades(
  rawText: string,
  mapping: CsvColumnMapping
): {
  dataQuality: CsvDataQuality;
  stats: CsvStats;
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
} {
  if (!mapping.date || !mapping.symbol) {
    throw new Error('Required columns missing: Date and Symbol/Pair must be mapped.');
  }
  const hasDirectPnl = Boolean(mapping.pnl);
  const hasPriceCalc = Boolean(mapping.entryPrice && mapping.exitPrice && mapping.quantity);
  if (!hasDirectPnl && !hasPriceCalc) {
    throw new Error(
      'Required columns missing: Map either Profit/Loss OR Entry Price + Exit Price + Quantity/Lots so trade P&L can be computed accurately.'
    );
  }

  const parsed = Papa.parse<Record<string, string>>(rawText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const rows = parsed.data;
  if (rows.length === 0) {
    throw new Error('The uploaded CSV contains no data rows.');
  }

  const warnings: string[] = [];
  let duplicatesRemoved = 0;
  let invalidRowsSkipped = 0;
  let missingValuesCount = 0;
  let invalidDateRows = 0;

  const seenFingerprints = new Set<string>();
  const trades: NormalizedTrade[] = [];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (const row of rows) {
    // Count missing mapped cells
    const mappedKeys = Object.values(mapping).filter(Boolean) as string[];
    for (const k of mappedKeys) {
      if (row[k] == null || String(row[k]).trim() === '') missingValuesCount++;
    }

    const rawDate = row[mapping.date];
    const parsedDate = parseDateValue(rawDate);
    if (!parsedDate) {
      invalidDateRows++;
      invalidRowsSkipped++;
      continue;
    }

    const symbol = String(row[mapping.symbol] ?? '').trim().toUpperCase();
    if (!symbol) {
      invalidRowsSkipped++;
      continue;
    }

    const rawSide = mapping.side ? String(row[mapping.side] ?? '').trim().toUpperCase() : '';
    const side: 'BUY' | 'SELL' | 'UNKNOWN' =
      rawSide.startsWith('B') || rawSide === 'LONG'
        ? 'BUY'
        : rawSide.startsWith('S') || rawSide === 'SHORT'
          ? 'SELL'
          : 'UNKNOWN';

    const entryPrice = mapping.entryPrice ? parseNumber(row[mapping.entryPrice]) : null;
    const exitPrice = mapping.exitPrice ? parseNumber(row[mapping.exitPrice]) : null;
    const quantity = mapping.quantity ? parseNumber(row[mapping.quantity]) : null;
    const stopLoss = mapping.stopLoss ? parseNumber(row[mapping.stopLoss]) : null;
    const targetPrice = mapping.targetPrice ? parseNumber(row[mapping.targetPrice]) : null;
    const charges = mapping.charges ? Math.abs(parseNumber(row[mapping.charges]) ?? 0) : 0;
    const mappedPnl = mapping.pnl ? parseNumber(row[mapping.pnl]) : null;

    let grossPnl: number | null = mappedPnl;
    if (grossPnl == null && entryPrice != null && exitPrice != null && quantity != null) {
      const mult = side === 'SELL' ? -1 : 1;
      grossPnl = (exitPrice - entryPrice) * quantity * mult;
    }

    if (grossPnl == null || !Number.isFinite(grossPnl)) {
      invalidRowsSkipped++;
      continue;
    }

    const netPnl = mappedPnl != null ? grossPnl - charges : grossPnl - charges;

    // Duplicate detection
    const fingerprint = `${parsedDate.toISOString()}|${symbol}|${side}|${entryPrice}|${exitPrice}|${quantity}|${grossPnl}`;
    if (seenFingerprints.has(fingerprint)) {
      duplicatesRemoved++;
      continue;
    }
    seenFingerprints.add(fingerprint);

    const exitDate = mapping.exitDate ? parseDateValue(row[mapping.exitDate]) : null;
    const holdingMinutes =
      exitDate && exitDate.getTime() >= parsedDate.getTime()
        ? (exitDate.getTime() - parsedDate.getTime()) / (1000 * 60)
        : null;

    // Risk-Reward calculation where entry + stopLoss + (target or exit) exist
    let rr: number | null = null;
    if (entryPrice != null && stopLoss != null && stopLoss !== entryPrice) {
      const riskDist = Math.abs(entryPrice - stopLoss);
      if (targetPrice != null && targetPrice !== entryPrice) {
        rr = Math.abs(targetPrice - entryPrice) / riskDist;
      } else if (exitPrice != null && exitPrice !== entryPrice) {
        rr = Math.abs(exitPrice - entryPrice) / riskDist;
      }
    }

    const yyyy = parsedDate.getFullYear();
    const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(parsedDate.getDate()).padStart(2, '0');

    trades.push({
      date: parsedDate,
      dateStr: `${yyyy}-${mm}-${dd}`,
      monthStr: `${yyyy}-${mm}`,
      weekday: weekdays[parsedDate.getDay()],
      exitDate,
      symbol,
      side,
      entryPrice,
      exitPrice,
      quantity,
      stopLoss,
      targetPrice,
      charges,
      grossPnl,
      netPnl,
      holdingMinutes,
      rr,
    });
  }

  if (trades.length === 0) {
    throw new Error('No valid trade records remained after data validation. Check your date format and numeric column mappings.');
  }

  if (duplicatesRemoved > 0) warnings.push(`${duplicatesRemoved} duplicate trade row(s) were detected and removed.`);
  if (invalidDateRows > 0) warnings.push(`${invalidDateRows} row(s) had unparseable date formats and were excluded.`);
  if (invalidRowsSkipped - invalidDateRows > 0) {
    warnings.push(`${invalidRowsSkipped - invalidDateRows} row(s) were missing valid P&L or symbol values and were skipped.`);
  }
  if (!mapping.stopLoss) warnings.push('Stop-Loss column not mapped — stop-loss discipline and planned R:R metrics cannot be evaluated.');
  if (!mapping.exitDate) warnings.push('Exit Timestamp column not mapped — average holding duration is unavailable.');

  // Chronological sort
  trades.sort((a, b) => a.date.getTime() - b.date.getTime());

  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;
  let totalGrossProfit = 0;
  let totalGrossLoss = 0;
  let totalCharges = 0;
  let netPnl = 0;

  let curWinStreak = 0;
  let curLossStreak = 0;
  let maxConsecutiveWins = 0;
  let maxConsecutiveLosses = 0;

  let cumulative = 0;
  let peak = 0;
  let maxDrawdown = 0;

  const dailyMap = new Map<string, { pnl: number; trades: number }>();
  const monthlyMap = new Map<string, { pnl: number; trades: number; wins: number }>();
  const symbolMap = new Map<string, { pnl: number; trades: number; wins: number; grossProfit: number; grossLoss: number }>();
  const weekdayMap = new Map<string, { trades: number; netPnl: number }>();
  const cumulativeCurve: CsvStats['cumulativeCurve'] = [];

  for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
    weekdayMap.set(d, { trades: 0, netPnl: 0 });
  }

  let slRecordedCount = 0;
  const holdingList: number[] = [];
  const rrList: number[] = [];

  trades.forEach((t, idx) => {
    totalCharges += t.charges;
    netPnl += t.netPnl;

    if (t.netPnl > 0) {
      winningTrades++;
      totalGrossProfit += t.netPnl;
      curWinStreak++;
      curLossStreak = 0;
      if (curWinStreak > maxConsecutiveWins) maxConsecutiveWins = curWinStreak;
    } else if (t.netPnl < 0) {
      losingTrades++;
      totalGrossLoss += Math.abs(t.netPnl);
      curLossStreak++;
      curWinStreak = 0;
      if (curLossStreak > maxConsecutiveLosses) maxConsecutiveLosses = curLossStreak;
    } else {
      breakevenTrades++;
      curWinStreak = 0;
      curLossStreak = 0;
    }

    if (t.stopLoss != null) slRecordedCount++;
    if (t.holdingMinutes != null) holdingList.push(t.holdingMinutes);
    if (t.rr != null && Number.isFinite(t.rr)) rrList.push(t.rr);

    cumulative += t.netPnl;
    if (cumulative > peak) peak = cumulative;
    const dd = peak - cumulative;
    if (dd > maxDrawdown) maxDrawdown = dd;

    cumulativeCurve.push({
      index: idx + 1,
      date: t.dateStr,
      symbol: t.symbol,
      tradePnl: Number(t.netPnl.toFixed(2)),
      cumulativePnl: Number(cumulative.toFixed(2)),
      drawdown: Number((-dd).toFixed(2)),
    });

    const dEntry = dailyMap.get(t.dateStr) || { pnl: 0, trades: 0 };
    dEntry.pnl += t.netPnl;
    dEntry.trades++;
    dailyMap.set(t.dateStr, dEntry);

    const mEntry = monthlyMap.get(t.monthStr) || { pnl: 0, trades: 0, wins: 0 };
    mEntry.pnl += t.netPnl;
    mEntry.trades++;
    if (t.netPnl > 0) mEntry.wins++;
    monthlyMap.set(t.monthStr, mEntry);

    const sEntry = symbolMap.get(t.symbol) || { pnl: 0, trades: 0, wins: 0, grossProfit: 0, grossLoss: 0 };
    sEntry.pnl += t.netPnl;
    sEntry.trades++;
    if (t.netPnl > 0) {
      sEntry.wins++;
      sEntry.grossProfit += t.netPnl;
    } else if (t.netPnl < 0) {
      sEntry.grossLoss += Math.abs(t.netPnl);
    }
    symbolMap.set(t.symbol, sEntry);

    const wEntry = weekdayMap.get(t.weekday) || { trades: 0, netPnl: 0 };
    wEntry.trades++;
    wEntry.netPnl += t.netPnl;
    weekdayMap.set(t.weekday, wEntry);
  });

  const totalTrades = trades.length;
  const winRatePct = (winningTrades / totalTrades) * 100;
  const avgWin = winningTrades > 0 ? totalGrossProfit / winningTrades : 0;
  const avgLoss = losingTrades > 0 ? totalGrossLoss / losingTrades : 0;
  const profitFactor = totalGrossLoss > 0 ? totalGrossProfit / totalGrossLoss : null;
  const maxDrawdownPct = peak > 0 ? (maxDrawdown / peak) * 100 : null;

  const avgHoldingMinutes =
    holdingList.length > 0 ? holdingList.reduce((a, b) => a + b, 0) / holdingList.length : null;
  const avgRiskReward = rrList.length > 0 ? rrList.reduce((a, b) => a + b, 0) / rrList.length : null;
  const stopLossCoveragePct = mapping.stopLoss ? (slRecordedCount / totalTrades) * 100 : null;

  const dailyPerformance = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, pnl: Number(v.pnl.toFixed(2)), trades: v.trades }));

  const monthlyPerformance = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      month,
      pnl: Number(v.pnl.toFixed(2)),
      trades: v.trades,
      winRate: Number(((v.wins / v.trades) * 100).toFixed(1)),
    }));

  const symbolPerformance = Array.from(symbolMap.entries())
    .map(([symbol, v]) => ({
      symbol,
      pnl: Number(v.pnl.toFixed(2)),
      trades: v.trades,
      winRate: Number(((v.wins / v.trades) * 100).toFixed(1)),
      grossProfit: Number(v.grossProfit.toFixed(2)),
      grossLoss: Number(v.grossLoss.toFixed(2)),
    }))
    .sort((a, b) => b.pnl - a.pnl);

  const bestSymbol = symbolPerformance.length > 0
    ? {
        symbol: symbolPerformance[0].symbol,
        netPnl: symbolPerformance[0].pnl,
        trades: symbolPerformance[0].trades,
        winRate: symbolPerformance[0].winRate,
      }
    : null;

  const worstRaw = symbolPerformance[symbolPerformance.length - 1];
  const worstSymbol = worstRaw
    ? {
        symbol: worstRaw.symbol,
        netPnl: worstRaw.pnl,
        trades: worstRaw.trades,
        winRate: worstRaw.winRate,
      }
    : null;

  const activityByDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    .map((day) => {
      const v = weekdayMap.get(day)!;
      return { day, trades: v.trades, netPnl: Number(v.netPnl.toFixed(2)) };
    })
    .filter((d) => d.trades > 0 || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(d.day));

  // Strictly data-backed behavioural flags
  const detectedBehaviourFlags: string[] = [];

  if (avgLoss > avgWin * 1.25 && losingTrades >= 2 && winningTrades >= 1) {
    detectedBehaviourFlags.push(
      `Average losing trade (${avgLoss.toFixed(2)}) is ${(avgLoss / avgWin).toFixed(2)}x larger than average winning trade (${avgWin.toFixed(2)}), indicating asymmetric downside risk or cutting winners early.`
    );
  }
  if (winRatePct < 42 && totalTrades >= 5) {
    detectedBehaviourFlags.push(
      `Low win rate of ${winRatePct.toFixed(1)}% across ${totalTrades} trades.`
    );
  }
  if (maxConsecutiveLosses >= 4) {
    detectedBehaviourFlags.push(
      `Extended losing streak of ${maxConsecutiveLosses} consecutive losing trades detected.`
    );
  }
  const highFreqDays = dailyPerformance.filter((d) => d.trades >= 5);
  if (highFreqDays.length > 0) {
    const worstFreqDay = highFreqDays.sort((a, b) => b.trades - a.trades)[0];
    detectedBehaviourFlags.push(
      `Potential overtrading detected: ${highFreqDays.length} day(s) had 5+ trades (peak ${worstFreqDay.trades} trades on ${worstFreqDay.date}, P&L ${worstFreqDay.pnl.toFixed(2)}).`
    );
  }
  const problemSymbols = symbolPerformance.filter((s) => s.trades >= 3 && s.pnl < 0 && s.winRate < 45);
  if (problemSymbols.length > 0) {
    const topProb = problemSymbols[problemSymbols.length - 1];
    detectedBehaviourFlags.push(
      `Repeated losses concentrated in ${topProb.symbol} (${topProb.trades} trades, ${topProb.winRate}% win rate, net ${topProb.pnl.toFixed(2)}).`
    );
  }
  const topConcentrated = symbolPerformance.find((s) => s.trades / totalTrades >= 0.6 && totalTrades >= 5);
  if (topConcentrated) {
    detectedBehaviourFlags.push(
      `High instrument concentration: ${Math.round((topConcentrated.trades / totalTrades) * 100)}% of all trades were placed in ${topConcentrated.symbol}.`
    );
  }
  const weakWeekdays = activityByDay.filter((d) => d.trades >= 3 && d.netPnl < 0);
  if (weakWeekdays.length > 0) {
    const worstDay = [...weakWeekdays].sort((a, b) => a.netPnl - b.netPnl)[0];
    detectedBehaviourFlags.push(
      `Repeated losses on ${worstDay.day}s (${worstDay.trades} trades, net P&L ${worstDay.netPnl.toFixed(2)}).`
    );
  }
  if (stopLossCoveragePct != null && stopLossCoveragePct < 80) {
    detectedBehaviourFlags.push(
      `Missing stop-loss records: only ${stopLossCoveragePct.toFixed(0)}% of uploaded trades include a recorded Stop-Loss level.`
    );
  }
  if (totalCharges > 0 && totalGrossProfit > 0 && totalCharges / totalGrossProfit >= 0.2) {
    detectedBehaviourFlags.push(
      `High trading cost drag: brokerage/commissions (${totalCharges.toFixed(2)}) consumed ${((totalCharges / totalGrossProfit) * 100).toFixed(1)}% of gross winning profits.`
    );
  }

  return {
    dataQuality: {
      totalRawRows: rows.length,
      validTrades: totalTrades,
      duplicatesRemoved,
      invalidRowsSkipped,
      missingValuesCount,
      invalidDateRows,
      warnings,
    },
    stats: {
      totalTrades,
      winningTrades,
      losingTrades,
      breakevenTrades,
      winRatePct: Number(winRatePct.toFixed(1)),
      totalGrossProfit: Number(totalGrossProfit.toFixed(2)),
      totalGrossLoss: Number(totalGrossLoss.toFixed(2)),
      totalCharges: Number(totalCharges.toFixed(2)),
      netPnl: Number(netPnl.toFixed(2)),
      avgWin: Number(avgWin.toFixed(2)),
      avgLoss: Number(avgLoss.toFixed(2)),
      profitFactor: profitFactor != null ? Number(profitFactor.toFixed(2)) : null,
      maxDrawdown: Number(maxDrawdown.toFixed(2)),
      maxDrawdownPct: maxDrawdownPct != null ? Number(maxDrawdownPct.toFixed(1)) : null,
      maxConsecutiveLosses,
      maxConsecutiveWins,
      avgHoldingMinutes: avgHoldingMinutes != null ? Number(avgHoldingMinutes.toFixed(1)) : null,
      holdingDurationNote:
        avgHoldingMinutes != null
          ? `Computed across ${holdingList.length} trade(s) with valid entry and exit timestamps.`
          : 'Unavailable: Exit Timestamp column was not provided or lacked valid timestamps.',
      avgRiskReward: avgRiskReward != null ? Number(avgRiskReward.toFixed(2)) : null,
      riskRewardNote:
        avgRiskReward != null
          ? `Computed from ${rrList.length} trade(s) with Entry, Stop-Loss, and Target/Exit prices.`
          : 'Unavailable: Requires Entry Price, Stop-Loss, and Target/Exit Price columns.',
      stopLossCoveragePct: stopLossCoveragePct != null ? Number(stopLossCoveragePct.toFixed(1)) : null,
      bestSymbol,
      worstSymbol,
      dailyPerformance,
      monthlyPerformance,
      symbolPerformance,
      cumulativeCurve,
      activityByDay,
      profitVsLossSummary: [
        { label: 'Gross Profit', value: Number(totalGrossProfit.toFixed(2)) },
        { label: 'Gross Loss', value: Number(totalGrossLoss.toFixed(2)) },
        { label: 'Charges', value: Number(totalCharges.toFixed(2)) },
      ],
      winVsLossSummary: [
        { label: 'Winning', count: winningTrades },
        { label: 'Losing', count: losingTrades },
        { label: 'Breakeven', count: breakevenTrades },
      ],
      detectedBehaviourFlags,
    },
    sampleRows: trades.slice(0, 50).map((t) => ({
      date: t.dateStr,
      symbol: t.symbol,
      side: t.side,
      entryPrice: t.entryPrice,
      exitPrice: t.exitPrice,
      quantity: t.quantity,
      stopLoss: t.stopLoss,
      charges: Number(t.charges.toFixed(2)),
      netPnl: Number(t.netPnl.toFixed(2)),
    })),
  };
}
```

---
## File: `server/simEngine.ts`

```typescript
import { generateSimReportAiRecommendations } from './aiService.ts';
import { db } from './db.ts';
import { computeTechnicalAndFlow, fetchMarketData, findInstrument } from './marketData.ts';
import type {
  PnlAnalyticsData,
  PreTradeSimRiskCheck,
  SimOrderRecord,
  SimPerformanceReport,
  SimSessionSnapshot,
  SimSessionSummary,
  SimTradeRecord,
} from './types.ts';

interface SimSessionRow {
  id: number;
  user_id: number;
  name: string;
  starting_balance: number;
  available_cash: number;
  currency: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface SimOrderRow {
  id: number;
  session_id: number;
  user_id: number;
  symbol: string;
  display_name: string;
  asset_group: string;
  quote_currency: string;
  side: 'BUY' | 'SELL';
  order_type: 'MARKET' | 'LIMIT' | 'STOP';
  quantity: number;
  entry_price: number;
  execution_price: number | null;
  limit_price: number | null;
  stop_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  status: 'PENDING' | 'OPEN' | 'CLOSED' | 'CANCELLED' | 'REJECTED';
  fees: number;
  rejection_reason: string | null;
  client_order_id: string | null;
  created_at: string;
  filled_at: string | null;
}

interface SimTradeRow {
  id: number;
  session_id: number;
  user_id: number;
  order_id: number | null;
  symbol: string;
  display_name: string;
  asset_group: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  entry_price: number;
  exit_price: number;
  stop_loss: number | null;
  take_profit: number | null;
  gross_pnl: number;
  brokerage_charges: number;
  slippage_cost: number;
  net_pnl: number;
  close_reason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT';
  opened_at: string;
  closed_at: string;
}

const BROKERAGE_RATE = 0.0003; // 0.03% retail brokerage & statutory transaction charge
const MAX_BROKERAGE_PER_LEG = 40; // Realistic retail flat-cap per leg
const SLIPPAGE_RATE = 0.00025; // 2.5 bps realistic slippage estimate when order book depth is unavailable

function mapSession(row: SimSessionRow): SimSessionSummary {
  return {
    id: row.id,
    name: row.name,
    startingBalance: Number(row.starting_balance),
    availableCash: Number(row.available_cash),
    currency: row.currency || 'INR',
    status: row.status === 'PAUSED' ? 'PAUSED' : 'ACTIVE',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrder(row: SimOrderRow): SimOrderRecord {
  const investedAmount = Number((Number(row.entry_price) * Number(row.quantity)).toFixed(2));
  return {
    id: row.id,
    sessionId: row.session_id,
    symbol: row.symbol,
    displayName: row.display_name,
    assetGroup: row.asset_group,
    quoteCurrency: row.quote_currency,
    side: row.side,
    orderType: row.order_type,
    quantity: Number(row.quantity),
    entryPrice: Number(row.entry_price),
    executionPrice: row.execution_price != null ? Number(row.execution_price) : row.status === 'OPEN' || row.status === 'CLOSED' ? Number(row.entry_price) : null,
    limitPrice: row.limit_price != null ? Number(row.limit_price) : null,
    stopPrice: row.stop_price != null ? Number(row.stop_price) : null,
    stopLoss: row.stop_loss != null ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit != null ? Number(row.take_profit) : null,
    status: row.status,
    fees: Number(row.fees ?? 0),
    rejectionReason: row.rejection_reason ?? null,
    clientOrderId: row.client_order_id ?? null,
    investedAmount,
    createdAt: row.created_at,
    filledAt: row.filled_at,
  };
}

function mapTrade(row: SimTradeRow): SimTradeRecord {
  return {
    id: row.id,
    sessionId: row.session_id,
    orderId: row.order_id,
    symbol: row.symbol,
    displayName: row.display_name,
    assetGroup: row.asset_group,
    side: row.side,
    quantity: Number(row.quantity),
    entryPrice: Number(row.entry_price),
    exitPrice: Number(row.exit_price),
    stopLoss: row.stop_loss != null ? Number(row.stop_loss) : null,
    takeProfit: row.take_profit != null ? Number(row.take_profit) : null,
    grossPnl: Number(row.gross_pnl),
    brokerageCharges: Number(row.brokerage_charges),
    slippageCost: Number(row.slippage_cost),
    netPnl: Number(row.net_pnl),
    closeReason: row.close_reason,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
  };
}

export function listUserSimSessions(userId: number): SimSessionSummary[] {
  const rows = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 25`)
    .all(userId) as SimSessionRow[];
  return rows.map(mapSession);
}

export function createSimSession(
  userId: number,
  params: { name?: string; startingBalance?: number; currency?: string }
): SimSessionSummary {
  const startingBalance =
    params.startingBalance && Number.isFinite(params.startingBalance) && params.startingBalance >= 1000
      ? Number(params.startingBalance)
      : 100000;
  const currency = (params.currency || 'INR').trim().toUpperCase().slice(0, 6);
  const name =
    params.name?.trim().slice(0, 80) ||
    `Paper Trading Session (${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })})`;

  const info = db
    .prepare(
      `INSERT INTO sim_sessions (user_id, name, starting_balance, available_cash, currency, status)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE')`
    )
    .run(userId, name, startingBalance, startingBalance, currency);

  const sessionId = Number(info.lastInsertRowid);
  db.prepare(
    `INSERT INTO sim_pnl_snapshots (session_id, user_id, equity, realized_pnl, unrealized_pnl) VALUES (?, ?, ?, 0, 0)`
  ).run(sessionId, userId, startingBalance);

  const row = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  return mapSession(row);
}

export function getOrCreateDefaultSimSession(userId: number): SimSessionSummary {
  const existing = db
    .prepare(`SELECT * FROM sim_sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1`)
    .get(userId) as SimSessionRow | undefined;
  if (existing) return mapSession(existing);
  return createSimSession(userId, {
    name: 'Primary Paper Trading Session',
    startingBalance: 100000,
    currency: 'INR',
  });
}

export function updateSimSessionStatus(
  userId: number,
  sessionId: number,
  status: 'ACTIVE' | 'PAUSED'
): SimSessionSummary {
  const row = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!row) throw new Error('Simulation session not found.');

  db.prepare(`UPDATE sim_sessions SET status = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?`).run(
    status,
    sessionId,
    userId
  );
  const updated = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  return mapSession(updated);
}

export function calcBrokerage(notional: number): number {
  return Number(Math.min(MAX_BROKERAGE_PER_LEG, Math.max(1, notional * BROKERAGE_RATE)).toFixed(2));
}

export function calcSlippage(notional: number): number {
  return Number((notional * SLIPPAGE_RATE).toFixed(2));
}

interface LiveQuoteMini {
  price: number;
  bid: number | null;
  ask: number | null;
  atrPct: number | null;
  suddenMoveDetected: boolean;
  dataSource: string;
  dataStatus: string;
}

async function fetchLivePriceForSim(symbol: string): Promise<LiveQuoteMini> {
  const raw = await fetchMarketData(symbol, '5m').catch(() => fetchMarketData(symbol, '1d'));
  const { technical, candles } = computeTechnicalAndFlow(raw);
  const lastCandle = candles[candles.length - 1];
  return {
    price: technical.currentPrice,
    bid: technical.bidPrice,
    ask: technical.askPrice,
    atrPct: technical.atrPct,
    suddenMoveDetected: Boolean(lastCandle?.isSuddenMove),
    dataSource: raw.dataSource,
    dataStatus: raw.dataStatus,
  };
}

function recordRejectedOrder(params: {
  sessionId: number;
  userId: number;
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
  reason: string;
  clientOrderId: string | null;
}): void {
  try {
    db.prepare(
      `INSERT INTO sim_orders
       (session_id, user_id, symbol, display_name, asset_group, quote_currency, side, order_type, quantity, entry_price, execution_price, limit_price, stop_price, stop_loss, take_profit, status, fees, rejection_reason, client_order_id, filled_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 'REJECTED', 0, ?, ?, NULL)`
    ).run(
      params.sessionId,
      params.userId,
      params.symbol,
      params.displayName,
      params.assetGroup,
      params.quoteCurrency,
      params.side,
      params.orderType,
      Number.isFinite(params.quantity) && params.quantity > 0 ? params.quantity : 0,
      Number.isFinite(params.entryPrice) && params.entryPrice > 0 ? params.entryPrice : 0,
      params.limitPrice,
      params.stopPrice,
      params.stopLoss,
      params.takeProfit,
      params.reason.slice(0, 260),
      params.clientOrderId
    );
  } catch {
    // Avoid masking the validation error if clientOrderId already exists
  }
}

const closeOpenOrderTx = db.transaction(
  (
    sessionId: number,
    userId: number,
    order: SimOrderRow,
    exitPrice: number,
    reason: 'MANUAL' | 'STOP_LOSS' | 'TAKE_PROFIT'
  ): SimTradeRecord => {
    const freshSession = db
      .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
      .get(sessionId, userId) as SimSessionRow;

    const freshOrder = db
      .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ? AND status = 'OPEN'`)
      .get(order.id, userId) as SimOrderRow | undefined;
    if (!freshOrder) {
      throw new Error('Position is already closed.');
    }

    const directionMult = freshOrder.side === 'BUY' ? 1 : -1;
    const grossPnl = (exitPrice - freshOrder.entry_price) * freshOrder.quantity * directionMult;
    const exitNotional = exitPrice * freshOrder.quantity;
    const brokerage = calcBrokerage(freshOrder.entry_price * freshOrder.quantity) + calcBrokerage(exitNotional);
    const slippage = calcSlippage(exitNotional);
    const totalFees = Number((brokerage + slippage).toFixed(2));
    const netPnl = grossPnl - brokerage - slippage;

    const reservedCost = freshOrder.entry_price * freshOrder.quantity;
    const newCash = Number((freshSession.available_cash + reservedCost + netPnl).toFixed(2));

    db.prepare(`UPDATE sim_orders SET status = 'CLOSED', fees = ? WHERE id = ?`).run(totalFees, freshOrder.id);
    db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      newCash,
      freshSession.id
    );

    const info = db
      .prepare(
        `INSERT INTO sim_trades
         (session_id, user_id, order_id, symbol, display_name, asset_group, side, quantity, entry_price, exit_price, stop_loss, take_profit, gross_pnl, brokerage_charges, slippage_cost, net_pnl, close_reason, opened_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        freshSession.id,
        freshSession.user_id,
        freshOrder.id,
        freshOrder.symbol,
        freshOrder.display_name,
        freshOrder.asset_group,
        freshOrder.side,
        freshOrder.quantity,
        freshOrder.entry_price,
        exitPrice,
        freshOrder.stop_loss,
        freshOrder.take_profit,
        Number(grossPnl.toFixed(2)),
        Number(brokerage.toFixed(2)),
        Number(slippage.toFixed(2)),
        Number(netPnl.toFixed(2)),
        reason,
        freshOrder.filled_at || freshOrder.created_at
      );

    // Record equity snapshot
    const lockedOpen = (
      db
        .prepare(
          `SELECT COALESCE(SUM(entry_price * quantity), 0) as locked FROM sim_orders WHERE session_id = ? AND status IN ('OPEN', 'PENDING')`
        )
        .get(freshSession.id) as { locked: number }
    ).locked;
    const realizedTotal = (
      db
        .prepare(`SELECT COALESCE(SUM(net_pnl), 0) as total FROM sim_trades WHERE session_id = ?`)
        .get(freshSession.id) as { total: number }
    ).total;
    db.prepare(
      `INSERT INTO sim_pnl_snapshots (session_id, user_id, equity, realized_pnl, unrealized_pnl) VALUES (?, ?, ?, ?, 0)`
    ).run(freshSession.id, freshSession.user_id, Number((newCash + lockedOpen).toFixed(2)), Number(realizedTotal.toFixed(2)));

    const inserted = db.prepare(`SELECT * FROM sim_trades WHERE id = ?`).get(info.lastInsertRowid) as SimTradeRow;
    return mapTrade(inserted);
  }
);

export async function evaluatePreTradeSimRisk(
  userId: number,
  sessionId: number,
  params: {
    symbol: string;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT' | 'STOP';
    quantity: number;
    entryPrice?: number | null;
    stopLoss?: number | null;
    takeProfit?: number | null;
  }
): Promise<PreTradeSimRiskCheck> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const quantity = Number(params.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive number.');
  }

  const instrument = findInstrument(params.symbol);
  const quote = await fetchLivePriceForSim(instrument.symbol);

  const estimatedPrice =
    params.orderType === 'MARKET'
      ? params.side === 'BUY'
        ? quote.ask ?? Number((quote.price * (1 + SLIPPAGE_RATE)).toFixed(6))
        : quote.bid ?? Number((quote.price * (1 - SLIPPAGE_RATE)).toFixed(6))
      : params.entryPrice && Number.isFinite(Number(params.entryPrice)) && Number(params.entryPrice) > 0
        ? Number(params.entryPrice)
        : quote.price;

  const orderValue = Number((estimatedPrice * quantity).toFixed(2));
  const estimatedFees = Number((calcBrokerage(orderValue) + calcSlippage(orderValue)).toFixed(2));

  const openOrders = db
    .prepare(`SELECT symbol, entry_price, quantity FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING')`)
    .all(sessionId, userId) as Array<{ symbol: string; entry_price: number; quantity: number }>;

  const existingLocked = openOrders.reduce((s, o) => s + o.entry_price * o.quantity, 0);
  const sameAssetLocked = openOrders
    .filter((o) => o.symbol === instrument.symbol)
    .reduce((s, o) => s + o.entry_price * o.quantity, 0);

  const currentEquity = Math.max(1, session.available_cash + existingLocked);
  const exposureAfterPct = Number((((existingLocked + orderValue) / currentEquity) * 100).toFixed(1));
  const concentrationAfterPct = Number((((sameAssetLocked + orderValue) / currentEquity) * 100).toFixed(1));

  const stopLoss = params.stopLoss && Number.isFinite(Number(params.stopLoss)) && Number(params.stopLoss) > 0 ? Number(params.stopLoss) : null;
  const takeProfit = params.takeProfit && Number.isFinite(Number(params.takeProfit)) && Number(params.takeProfit) > 0 ? Number(params.takeProfit) : null;

  let capitalAtRiskAmount: number | null = null;
  let capitalAtRiskPct: number | null = null;
  let riskRewardRatio: number | null = null;

  const detectedIssues: string[] = [];
  const recommendations: string[] = [];
  let score = 10;

  if (orderValue > session.available_cash) {
    score += 35;
    detectedIssues.push(
      `Order value (${session.currency} ${orderValue.toLocaleString()}) exceeds available virtual cash (${session.currency} ${session.available_cash.toLocaleString()}).`
    );
    recommendations.push('Reduce trade quantity to stay within available virtual cash.');
  }

  if (stopLoss == null) {
    score += 30;
    detectedIssues.push('No Stop-Loss configured — downside loss on this simulated position is uncapped.');
    recommendations.push('Set a hard Stop-Loss before placing the order (typically 1x–1.5x ATR from entry).');
  } else {
    const validSlSide = (params.side === 'BUY' && stopLoss < estimatedPrice) || (params.side === 'SELL' && stopLoss > estimatedPrice);
    if (!validSlSide) {
      score += 25;
      detectedIssues.push(
        params.side === 'BUY'
          ? 'Stop-Loss must be placed below entry price for a BUY trade.'
          : 'Stop-Loss must be placed above entry price for a SELL trade.'
      );
      recommendations.push('Adjust Stop-Loss to the protective side of your entry price.');
    } else {
      const riskPerUnit = Math.abs(estimatedPrice - stopLoss);
      capitalAtRiskAmount = Number((riskPerUnit * quantity).toFixed(2));
      capitalAtRiskPct = Number(((capitalAtRiskAmount / currentEquity) * 100).toFixed(2));

      if (capitalAtRiskPct > 5) {
        score += 28;
        detectedIssues.push(`Capital at risk is ${capitalAtRiskPct}% of equity (exceeds 5% high-risk ceiling).`);
        recommendations.push('Reduce position quantity so stop-loss risk stays within 1%–2% of equity.');
      } else if (capitalAtRiskPct > 2) {
        score += 14;
        detectedIssues.push(`Capital at risk is ${capitalAtRiskPct}% of equity (above standard 2% guideline).`);
        recommendations.push('Consider trimming quantity by 25%–50% to cap single-trade drawdown.');
      }

      if (takeProfit != null) {
        const rewardPerUnit = params.side === 'BUY' ? takeProfit - estimatedPrice : estimatedPrice - takeProfit;
        if (rewardPerUnit > 0 && riskPerUnit > 0) {
          riskRewardRatio = Number((rewardPerUnit / riskPerUnit).toFixed(2));
          if (riskRewardRatio < 1.0) {
            score += 14;
            detectedIssues.push(`Unfavorable Risk-Reward Ratio (1:${riskRewardRatio}) — risking more than expected profit.`);
            recommendations.push('Improve target or entry to achieve at least 1:1.5 to 1:2 risk-reward.');
          }
        }
      }
    }
  }

  if (exposureAfterPct > 65) {
    score += 22;
    detectedIssues.push(`Total portfolio exposure will reach ${exposureAfterPct}% of virtual equity.`);
    recommendations.push('Keep simultaneous invested capital below 50% of virtual equity.');
  } else if (exposureAfterPct > 40) {
    score += 10;
    detectedIssues.push(`Portfolio capital exposure will reach ${exposureAfterPct}% after this trade.`);
  }

  if (concentrationAfterPct > 35) {
    score += 14;
    detectedIssues.push(`Single-asset concentration in ${instrument.displayName} will reach ${concentrationAfterPct}% of equity.`);
    recommendations.push('Diversify across uncorrelated instruments and keep single-asset allocation below 30%.');
  }

  if (quote.atrPct != null && quote.atrPct >= 2.2) {
    score += 14;
    detectedIssues.push(`High live market volatility on ${instrument.displayName} (14-period ATR is ${quote.atrPct}%).`);
    recommendations.push('Widen stop-loss to avoid volatility sweeps and reduce lot size accordingly.');
  }

  if (quote.suddenMoveDetected) {
    score += 12;
    detectedIssues.push('Sudden impulsive candle detected in latest market feed — elevated reversal & slippage risk.');
    recommendations.push('Wait for consolidation or use a Limit order on pullback instead of chasing.');
  }

  const overallScore = Math.min(100, Math.max(0, Math.round(score)));
  const riskCategory: PreTradeSimRiskCheck['riskCategory'] =
    overallScore <= 30
      ? 'LOW RISK'
      : overallScore <= 60
        ? 'MEDIUM RISK'
        : overallScore <= 80
          ? 'HIGH RISK'
          : 'CRITICAL RISK';

  if (recommendations.length === 0) {
    recommendations.push('Position sizing, stop-loss placement, and volatility look disciplined.');
  }

  return {
    overallScore,
    riskCategory,
    shouldWarn: overallScore >= 45 || detectedIssues.length > 0,
    symbol: instrument.symbol,
    displayName: instrument.displayName,
    side: params.side,
    orderType: params.orderType,
    metrics: {
      estimatedPrice,
      orderValue,
      estimatedFees,
      availableCash: Number(session.available_cash.toFixed(2)),
      currentEquity: Number(currentEquity.toFixed(2)),
      capitalAtRiskAmount,
      capitalAtRiskPct,
      exposureAfterPct,
      concentrationAfterPct,
      riskRewardRatio,
      marketAtrPct: quote.atrPct,
      suddenMoveDetected: quote.suddenMoveDetected,
    },
    detectedIssues,
    recommendations,
    dataSource: quote.dataSource,
  };
}

export async function placeSimOrder(
  userId: number,
  sessionId: number,
  params: {
    symbol: string;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT' | 'STOP';
    quantity: number;
    entryPrice?: number | null;
    stopLoss?: number | null;
    takeProfit?: number | null;
    clientOrderId?: string | null;
  }
): Promise<{ order: SimOrderRecord; quote: LiveQuoteMini; deduplicated?: boolean }> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const clientOrderId =
    typeof params.clientOrderId === 'string' && params.clientOrderId.trim().length > 0
      ? params.clientOrderId.trim().slice(0, 64)
      : null;

  // Idempotency check: prevent duplicate execution if client retries the same order ID
  if (clientOrderId) {
    const existing = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND client_order_id = ?`)
      .get(sessionId, userId, clientOrderId) as SimOrderRow | undefined;
    if (existing) {
      return {
        order: mapOrder(existing),
        quote: {
          price: existing.entry_price,
          bid: null,
          ask: null,
          atrPct: null,
          suddenMoveDetected: false,
          dataSource: 'Idempotent Order Replay',
          dataStatus: 'Existing Order Returned',
        },
        deduplicated: true,
      };
    }
  }

  const instrument = findInstrument(params.symbol);
  const quantity = Number(params.quantity);

  const rejectAndThrow = (reason: string, refPrice = 0, limitP: number | null = null, stopP: number | null = null, sl: number | null = null, tp: number | null = null): never => {
    recordRejectedOrder({
      sessionId: session.id,
      userId,
      symbol: instrument.symbol,
      displayName: instrument.displayName,
      assetGroup: instrument.assetGroup,
      quoteCurrency: instrument.quoteCurrency,
      side: params.side,
      orderType: params.orderType,
      quantity,
      entryPrice: refPrice,
      limitPrice: limitP,
      stopPrice: stopP,
      stopLoss: sl,
      takeProfit: tp,
      reason,
      clientOrderId,
    });
    throw new Error(reason);
  };

  if (session.status === 'PAUSED') {
    rejectAndThrow('Simulation session is paused. Resume the session to place virtual orders.');
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    rejectAndThrow('Quantity must be a positive number.');
  }

  let quote: LiveQuoteMini;
  try {
    quote = await fetchLivePriceForSim(instrument.symbol);
  } catch {
    rejectAndThrow(
      `Market feed is currently disconnected for ${instrument.displayName}. Simulation paused execution rather than inventing a price.`
    );
  }

  const marketFillPrice =
    params.side === 'BUY'
      ? quote!.ask ?? Number((quote!.price * (1 + SLIPPAGE_RATE)).toFixed(6))
      : quote!.bid ?? Number((quote!.price * (1 - SLIPPAGE_RATE)).toFixed(6));

  let status: 'OPEN' | 'PENDING' = 'OPEN';
  let execPrice = marketFillPrice;
  let limitPrice: number | null = null;
  let stopPrice: number | null = null;

  if (params.orderType === 'LIMIT') {
    const lp = Number(params.entryPrice);
    if (!Number.isFinite(lp) || lp <= 0) {
      rejectAndThrow('Valid limit price is required for Limit orders.', quote!.price);
    }
    limitPrice = lp;
    const immediatelyFillable =
      (params.side === 'BUY' && quote!.price <= lp) || (params.side === 'SELL' && quote!.price >= lp);
    if (immediatelyFillable) {
      execPrice = marketFillPrice;
      status = 'OPEN';
    } else {
      execPrice = lp;
      status = 'PENDING';
    }
  } else if (params.orderType === 'STOP') {
    const sp = Number(params.entryPrice);
    if (!Number.isFinite(sp) || sp <= 0) {
      rejectAndThrow('Valid trigger price is required for Stop orders.', quote!.price);
    }
    stopPrice = sp;
    const immediatelyTriggered =
      (params.side === 'BUY' && quote!.price >= sp) || (params.side === 'SELL' && quote!.price <= sp);
    if (immediatelyTriggered) {
      execPrice = marketFillPrice;
      status = 'OPEN';
    } else {
      execPrice = sp;
      status = 'PENDING';
    }
  }

  const stopLoss =
    params.stopLoss != null && Number.isFinite(Number(params.stopLoss)) && Number(params.stopLoss) > 0
      ? Number(params.stopLoss)
      : null;
  const takeProfit =
    params.takeProfit != null && Number.isFinite(Number(params.takeProfit)) && Number(params.takeProfit) > 0
      ? Number(params.takeProfit)
      : null;

  if (stopLoss != null) {
    if (params.side === 'BUY' && stopLoss >= execPrice) {
      rejectAndThrow('For a BUY order, Stop-Loss must be below the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
    if (params.side === 'SELL' && stopLoss <= execPrice) {
      rejectAndThrow('For a SELL order, Stop-Loss must be above the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
  }
  if (takeProfit != null) {
    if (params.side === 'BUY' && takeProfit <= execPrice) {
      rejectAndThrow('For a BUY order, Take-Profit must be above the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
    if (params.side === 'SELL' && takeProfit >= execPrice) {
      rejectAndThrow('For a SELL order, Take-Profit must be below the entry price.', execPrice, limitPrice, stopPrice, stopLoss, takeProfit);
    }
  }

  const requiredCapital = execPrice * quantity;
  const entryFees = status === 'OPEN' ? calcBrokerage(requiredCapital) : 0;

  // Atomic balance check, cash deduction, and order insertion inside SQLite transaction
  const insertOrderTx = db.transaction((): { row?: SimOrderRow; rejectedReason?: string } => {
    const latestSess = db
      .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
      .get(session.id, userId) as SimSessionRow;

    if (requiredCapital > latestSess.available_cash) {
      const reason = `Insufficient virtual cash. Order requires ${latestSess.currency} ${requiredCapital.toFixed(2)}, but only ${latestSess.currency} ${latestSess.available_cash.toFixed(2)} is available.`;
      recordRejectedOrder({
        sessionId: latestSess.id,
        userId,
        symbol: instrument.symbol,
        displayName: instrument.displayName,
        assetGroup: instrument.assetGroup,
        quoteCurrency: instrument.quoteCurrency,
        side: params.side,
        orderType: params.orderType,
        quantity,
        entryPrice: execPrice,
        limitPrice,
        stopPrice,
        stopLoss,
        takeProfit,
        reason,
        clientOrderId,
      });
      return { rejectedReason: reason };
    }

    const newCash = Number((latestSess.available_cash - requiredCapital).toFixed(2));
    db.prepare(`UPDATE sim_sessions SET available_cash = ?, updated_at = datetime('now') WHERE id = ?`).run(
      newCash,
      latestSess.id
    );

    const info = db
      .prepare(
        `INSERT INTO sim_orders
         (session_id, user_id, symbol, display_name, asset_group, quote_currency, side, order_type, quantity, entry_price, execution_price, limit_price, stop_price, stop_loss, take_profit, status, fees, rejection_reason, client_order_id, filled_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(
        latestSess.id,
        userId,
        instrument.symbol,
        instrument.displayName,
        instrument.assetGroup,
        instrument.quoteCurrency,
        params.side,
        params.orderType,
        quantity,
        execPrice,
        status === 'OPEN' ? execPrice : null,
        limitPrice,
        stopPrice,
        stopLoss,
        takeProfit,
        status,
        entryFees,
        clientOrderId,
        status === 'OPEN' ? new Date().toISOString() : null
      );

    return { row: db.prepare(`SELECT * FROM sim_orders WHERE id = ?`).get(info.lastInsertRowid) as SimOrderRow };
  });

  const txResult = insertOrderTx();
  if (txResult.rejectedReason || !txResult.row) {
    throw new Error(txResult.rejectedReason || 'Virtual order rejected.');
  }
  return { order: mapOrder(txResult.row), quote: quote! };
}

export function modifySimOrder(
  userId: number,
  orderId: number,
  updates: { stopLoss?: number | null; takeProfit?: number | null; limitPrice?: number | null; stopPrice?: number | null }
): SimOrderRecord {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Virtual order not found.');
  if (order.status !== 'OPEN' && order.status !== 'PENDING') {
    throw new Error('Only OPEN positions or PENDING orders can be modified.');
  }

  const nextSl = updates.stopLoss !== undefined ? updates.stopLoss : order.stop_loss;
  const nextTp = updates.takeProfit !== undefined ? updates.takeProfit : order.take_profit;
  const nextLimit = order.status === 'PENDING' && updates.limitPrice !== undefined ? updates.limitPrice : order.limit_price;
  const nextStop = order.status === 'PENDING' && updates.stopPrice !== undefined ? updates.stopPrice : order.stop_price;

  db.prepare(
    `UPDATE sim_orders SET stop_loss = ?, take_profit = ?, limit_price = ?, stop_price = ? WHERE id = ? AND user_id = ?`
  ).run(nextSl, nextTp, nextLimit, nextStop, orderId, userId);

  const updated = db.prepare(`SELECT * FROM sim_orders WHERE id = ?`).get(orderId) as SimOrderRow;
  return mapOrder(updated);
}

const cancelPendingTx = db.transaction((userId: number, orderId: number): { cancelled: boolean; sessionId: number } => {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Order not found.');
  if (order.status !== 'PENDING') {
    throw new Error('Only pending orders can be cancelled. Use Close Position for open trades.');
  }

  const refund = order.entry_price * order.quantity;
  db.prepare(`UPDATE sim_orders SET status = 'CANCELLED' WHERE id = ?`).run(order.id);
  db.prepare(
    `UPDATE sim_sessions SET available_cash = available_cash + ?, updated_at = datetime('now') WHERE id = ?`
  ).run(refund, order.session_id);

  return { cancelled: true, sessionId: order.session_id };
});

export function cancelPendingSimOrder(userId: number, orderId: number): { cancelled: boolean; sessionId: number } {
  return cancelPendingTx(userId, orderId);
}

export async function closeSimPositionManually(userId: number, orderId: number): Promise<SimTradeRecord> {
  const order = db
    .prepare(`SELECT * FROM sim_orders WHERE id = ? AND user_id = ?`)
    .get(orderId, userId) as SimOrderRow | undefined;
  if (!order) throw new Error('Open position not found.');
  if (order.status !== 'OPEN') throw new Error('Position is already closed or not yet filled.');

  let quote: LiveQuoteMini;
  try {
    quote = await fetchLivePriceForSim(order.symbol);
  } catch {
    throw new Error(`Market feed disconnected for ${order.display_name}. Cannot close without a real market quote.`);
  }

  const exitPrice =
    order.side === 'BUY'
      ? quote.bid ?? Number((quote.price * (1 - SLIPPAGE_RATE)).toFixed(6))
      : quote.ask ?? Number((quote.price * (1 + SLIPPAGE_RATE)).toFixed(6));

  return closeOpenOrderTx(order.session_id, userId, order, exitPrice, 'MANUAL');
}

export function listSimOrders(
  userId: number,
  sessionId: number,
  statusFilter?: string
): SimOrderRecord[] {
  const session = db
    .prepare(`SELECT id FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as { id: number } | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const normalized = (statusFilter || 'ALL').toUpperCase();
  let rows: SimOrderRow[];
  if (normalized === 'COMPLETED') {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'CLOSED') ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId) as SimOrderRow[];
  } else if (['PENDING', 'OPEN', 'CLOSED', 'CANCELLED', 'REJECTED'].includes(normalized)) {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status = ? ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId, normalized) as SimOrderRow[];
  } else {
    rows = db
      .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? ORDER BY id DESC LIMIT 200`)
      .all(sessionId, userId) as SimOrderRow[];
  }
  return rows.map(mapOrder);
}

function getIsoWeekKey(d: Date): string {
  const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function buildPnlAnalytics(params: {
  sourceLabel: string;
  currency: string;
  startingCapital: number;
  unrealizedPnl: number;
  trades: Array<{
    symbol: string;
    netPnl: number;
    charges: number;
    openedAt?: string;
    closedAt: string;
  }>;
  range?: string;
  fromDate?: string;
  toDate?: string;
}): PnlAnalyticsData {
  const now = new Date();
  let startCutoff: Date | null = null;
  let endCutoff: Date | null = null;

  if (params.range === 'today') {
    startCutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (params.range === '7d') {
    startCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (params.range === '30d') {
    startCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (params.range === '90d' || params.range === '3m') {
    startCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  } else if (params.range === 'custom') {
    if (params.fromDate) startCutoff = new Date(`${params.fromDate}T00:00:00`);
    if (params.toDate) endCutoff = new Date(`${params.toDate}T23:59:59`);
  }

  const filtered = params.trades
    .filter((t) => {
      const d = new Date(t.closedAt);
      if (Number.isNaN(d.getTime())) return true;
      if (startCutoff && d < startCutoff) return false;
      if (endCutoff && d > endCutoff) return false;
      return true;
    })
    .sort((a, b) => new Date(a.closedAt).getTime() - new Date(b.closedAt).getTime());

  let totalProfit = 0;
  let totalLoss = 0;
  let realizedPnl = 0;
  let totalCharges = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;

  let dailyPnl = 0;
  let weeklyPnl = 0;
  let monthlyPnl = 0;

  const todayStr = now.toISOString().slice(0, 10);
  const weekCutoff = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const monthPrefix = now.toISOString().slice(0, 7);

  let cumulative = 0;
  let peakEquity = params.startingCapital;
  let maxDrawdown = 0;

  const cumulativeCurve: PnlAnalyticsData['cumulativeCurve'] = [];
  const dailyMap = new Map<string, { pnl: number; trades: number }>();
  const weeklyMap = new Map<string, { pnl: number; trades: number }>();
  const monthlyMap = new Map<string, { pnl: number; trades: number }>();
  const assetMap = new Map<string, { pnl: number; trades: number; wins: number }>();
  const winRateTrend: PnlAnalyticsData['winRateTrend'] = [];

  const durationBuckets: Record<string, { count: number; pnlSum: number }> = {
    '< 5m': { count: 0, pnlSum: 0 },
    '5m – 30m': { count: 0, pnlSum: 0 },
    '30m – 2h': { count: 0, pnlSum: 0 },
    '2h – 1d': { count: 0, pnlSum: 0 },
    '> 1d': { count: 0, pnlSum: 0 },
  };

  let runningWins = 0;
  for (let i = 0; i < filtered.length; i++) {
    const t = filtered[i];
    realizedPnl += t.netPnl;
    totalCharges += t.charges;
    if (t.netPnl > 0) {
      totalProfit += t.netPnl;
      winningTrades++;
      runningWins++;
    } else if (t.netPnl < 0) {
      totalLoss += Math.abs(t.netPnl);
      losingTrades++;
    } else {
      breakevenTrades++;
    }

    const d = new Date(t.closedAt);
    const dateKey = Number.isNaN(d.getTime()) ? todayStr : d.toISOString().slice(0, 10);
    const weekKey = Number.isNaN(d.getTime()) ? getIsoWeekKey(now) : getIsoWeekKey(d);
    const monthKey = dateKey.slice(0, 7);

    if (dateKey === todayStr) dailyPnl += t.netPnl;
    if (!Number.isNaN(d.getTime()) && d.getTime() >= weekCutoff) weeklyPnl += t.netPnl;
    if (monthKey === monthPrefix) monthlyPnl += t.netPnl;

    cumulative += t.netPnl;
    const equity = params.startingCapital + cumulative;
    if (equity > peakEquity) peakEquity = equity;
    const dd = peakEquity - equity;
    if (dd > maxDrawdown) maxDrawdown = dd;

    cumulativeCurve.push({
      date: dateKey,
      label: dateKey,
      cumulativePnl: Number(cumulative.toFixed(2)),
      equity: Number(equity.toFixed(2)),
      drawdown: Number((-dd).toFixed(2)),
    });

    winRateTrend.push({
      tradeIndex: i + 1,
      date: dateKey,
      winRatePct: Number(((runningWins / (i + 1)) * 100).toFixed(1)),
    });

    const dm = dailyMap.get(dateKey) || { pnl: 0, trades: 0 };
    dm.pnl += t.netPnl;
    dm.trades++;
    dailyMap.set(dateKey, dm);

    const wm = weeklyMap.get(weekKey) || { pnl: 0, trades: 0 };
    wm.pnl += t.netPnl;
    wm.trades++;
    weeklyMap.set(weekKey, wm);

    const mm = monthlyMap.get(monthKey) || { pnl: 0, trades: 0 };
    mm.pnl += t.netPnl;
    mm.trades++;
    monthlyMap.set(monthKey, mm);

    const am = assetMap.get(t.symbol) || { pnl: 0, trades: 0, wins: 0 };
    am.pnl += t.netPnl;
    am.trades++;
    if (t.netPnl > 0) am.wins++;
    assetMap.set(t.symbol, am);

    if (t.openedAt) {
      const openMs = new Date(t.openedAt).getTime();
      const closeMs = d.getTime();
      if (!Number.isNaN(openMs) && !Number.isNaN(closeMs) && closeMs >= openMs) {
        const mins = (closeMs - openMs) / 60000;
        const key =
          mins < 5 ? '< 5m' : mins < 30 ? '5m – 30m' : mins < 120 ? '30m – 2h' : mins < 1440 ? '2h – 1d' : '> 1d';
        durationBuckets[key].count++;
        durationBuckets[key].pnlSum += t.netPnl;
      }
    }
  }

  const netPnl = realizedPnl + params.unrealizedPnl;
  const overallReturnPct =
    params.startingCapital > 0 ? Number(((netPnl / params.startingCapital) * 100).toFixed(2)) : 0;
  const totalTrades = filtered.length;
  const winRatePct = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;
  const avgProfit = winningTrades > 0 ? Number((totalProfit / winningTrades).toFixed(2)) : 0;
  const avgLoss = losingTrades > 0 ? Number((totalLoss / losingTrades).toFixed(2)) : 0;
  const profitFactor =
    totalLoss > 0 ? Number((totalProfit / totalLoss).toFixed(2)) : totalProfit > 0 ? Number(totalProfit.toFixed(2)) : null;

  return {
    sourceLabel: params.sourceLabel,
    currency: params.currency,
    startingCapital: Number(params.startingCapital.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    totalLoss: Number(totalLoss.toFixed(2)),
    netPnl: Number(netPnl.toFixed(2)),
    realizedPnl: Number(realizedPnl.toFixed(2)),
    unrealizedPnl: Number(params.unrealizedPnl.toFixed(2)),
    dailyPnl: Number((dailyPnl + params.unrealizedPnl).toFixed(2)),
    weeklyPnl: Number((weeklyPnl + params.unrealizedPnl).toFixed(2)),
    monthlyPnl: Number((monthlyPnl + params.unrealizedPnl).toFixed(2)),
    overallReturnPct,
    totalTrades,
    winningTrades,
    losingTrades,
    breakevenTrades,
    winRatePct,
    avgProfit,
    avgLoss,
    profitFactor,
    maxDrawdown: Number(maxDrawdown.toFixed(2)),
    totalCharges: Number(totalCharges.toFixed(2)),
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
      { name: 'Gross Profit', value: Number(totalProfit.toFixed(2)) },
      { name: 'Gross Loss', value: Number(totalLoss.toFixed(2)) },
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
    tradeDurationBuckets: Object.entries(durationBuckets).map(([bucket, v]) => ({
      bucket,
      count: v.count,
      avgPnl: v.count > 0 ? Number((v.pnlSum / v.count).toFixed(2)) : 0,
    })),
    winRateTrend,
  };
}

export async function syncAndBuildSimSnapshot(
  userId: number,
  sessionId: number,
  options: { evaluateTriggers?: boolean; range?: string; fromDate?: string; toDate?: string } = {}
): Promise<SimSessionSnapshot> {
  const session = db
    .prepare(`SELECT * FROM sim_sessions WHERE id = ? AND user_id = ?`)
    .get(sessionId, userId) as SimSessionRow | undefined;
  if (!session) throw new Error('Simulation session not found.');

  const activeOrders = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING') ORDER BY id DESC`)
    .all(sessionId, userId) as SimOrderRow[];

  const uniqueSymbols = Array.from(new Set(activeOrders.map((o) => o.symbol)));
  const priceMap = new Map<string, LiveQuoteMini>();
  let feedConnected = true;
  let feedMessage = uniqueSymbols.length === 0 ? 'Ready for virtual orders (select any asset).' : 'Connected to live/delayed market feed.';
  const triggeredEvents: string[] = [];

  if (uniqueSymbols.length > 0) {
    const settled = await Promise.allSettled(
      uniqueSymbols.map(async (sym) => ({ sym, quote: await fetchLivePriceForSim(sym) }))
    );
    let successCount = 0;
    for (const r of settled) {
      if (r.status === 'fulfilled') {
        priceMap.set(r.value.sym, r.value.quote);
        successCount++;
      }
    }
    if (successCount === 0) {
      feedConnected = false;
      feedMessage = 'Market feed temporarily disconnected — simulation paused order/SL/TP evaluation instead of inventing prices.';
    } else if (successCount < uniqueSymbols.length) {
      feedMessage = `Partially connected (${successCount}/${uniqueSymbols.length} instruments updated).`;
    }
  }

  // Evaluate pending limit/stop orders and open SL/TP triggers only when ACTIVE and feed is connected
  if (options.evaluateTriggers && session.status === 'ACTIVE' && feedConnected) {
    for (const order of activeOrders) {
      const q = priceMap.get(order.symbol);
      if (!q) continue;

      if (order.status === 'PENDING') {
        let shouldFill = false;
        if (order.order_type === 'LIMIT' && order.limit_price != null) {
          shouldFill =
            (order.side === 'BUY' && q.price <= order.limit_price) ||
            (order.side === 'SELL' && q.price >= order.limit_price);
        } else if (order.order_type === 'STOP' && order.stop_price != null) {
          shouldFill =
            (order.side === 'BUY' && q.price >= order.stop_price) ||
            (order.side === 'SELL' && q.price <= order.stop_price);
        }
        if (shouldFill) {
          const entryFee = calcBrokerage(q.price * order.quantity);
          db.prepare(
            `UPDATE sim_orders SET status = 'OPEN', entry_price = ?, execution_price = ?, fees = ?, filled_at = datetime('now') WHERE id = ?`
          ).run(q.price, q.price, entryFee, order.id);
          order.status = 'OPEN';
          order.entry_price = q.price;
          triggeredEvents.push(`${order.order_type} ${order.side} ${order.display_name} filled at ${q.price}`);
        }
      }

      if (order.status === 'OPEN') {
        const hitSl =
          order.stop_loss != null &&
          ((order.side === 'BUY' && q.price <= order.stop_loss) ||
            (order.side === 'SELL' && q.price >= order.stop_loss));
        const hitTp =
          order.take_profit != null &&
          ((order.side === 'BUY' && q.price >= order.take_profit) ||
            (order.side === 'SELL' && q.price <= order.take_profit));

        if (hitSl) {
          const trade = closeOpenOrderTx(session.id, userId, order, order.stop_loss!, 'STOP_LOSS');
          triggeredEvents.push(`Stop-Loss triggered on ${order.display_name} (Net P&L ${trade.netPnl >= 0 ? '+' : ''}${trade.netPnl})`);
        } else if (hitTp) {
          const trade = closeOpenOrderTx(session.id, userId, order, order.take_profit!, 'TAKE_PROFIT');
          triggeredEvents.push(`Take-Profit triggered on ${order.display_name} (Net P&L ${trade.netPnl >= 0 ? '+' : ''}${trade.netPnl})`);
        }
      }
    }
  }

  // Re-read fresh state from SQLite
  const freshSession = db.prepare(`SELECT * FROM sim_sessions WHERE id = ?`).get(sessionId) as SimSessionRow;
  const freshOrders = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? AND status IN ('OPEN', 'PENDING') ORDER BY id DESC`)
    .all(sessionId, userId) as SimOrderRow[];
  const allOrderRows = db
    .prepare(`SELECT * FROM sim_orders WHERE session_id = ? AND user_id = ? ORDER BY id DESC LIMIT 150`)
    .all(sessionId, userId) as SimOrderRow[];
  const freshTrades = db
    .prepare(`SELECT * FROM sim_trades WHERE session_id = ? AND user_id = ? ORDER BY closed_at DESC, id DESC`)
    .all(sessionId, userId) as SimTradeRow[];

  let unrealizedPnl = 0;
  let openCapitalLocked = 0;
  let pendingCapitalLocked = 0;

  const openPositions: SimOrderRecord[] = [];
  const pendingOrders: SimOrderRecord[] = [];

  for (const row of freshOrders) {
    const mapped = mapOrder(row);
    const q = priceMap.get(row.symbol);
    mapped.currentPrice = q?.price ?? null;
    mapped.dataSource = q?.dataSource;
    mapped.dataStatus = q?.dataStatus;

    const invested = row.entry_price * row.quantity;
    mapped.investedAmount = Number(invested.toFixed(2));

    if (row.status === 'OPEN') {
      openCapitalLocked += invested;
      if (q) {
        const mult = row.side === 'BUY' ? 1 : -1;
        const uPnl = (q.price - row.entry_price) * row.quantity * mult;
        mapped.unrealizedPnl = Number(uPnl.toFixed(2));
        mapped.pnlPct = invested > 0 ? Number(((uPnl / invested) * 100).toFixed(2)) : 0;
        unrealizedPnl += uPnl;
      } else {
        mapped.unrealizedPnl = 0;
        mapped.pnlPct = 0;
      }
      openPositions.push(mapped);
    } else {
      pendingCapitalLocked += invested;
      pendingOrders.push(mapped);
    }
  }

  const completedTrades = freshTrades.map(mapTrade);
  const realizedPnl = completedTrades.reduce((sum, t) => sum + t.netPnl, 0);
  const winningTrades = completedTrades.filter((t) => t.netPnl > 0).length;
  const losingTrades = completedTrades.filter((t) => t.netPnl < 0).length;
  const winRatePct =
    completedTrades.length > 0 ? Number(((winningTrades / completedTrades.length) * 100).toFixed(1)) : 0;

  const totalInvestedCapital = Number((openCapitalLocked + pendingCapitalLocked).toFixed(2));
  const currentEquity = Number(
    (freshSession.available_cash + openCapitalLocked + pendingCapitalLocked + unrealizedPnl).toFixed(2)
  );
  const totalPnl = Number((realizedPnl + unrealizedPnl).toFixed(2));
  const overallReturnPct =
    freshSession.starting_balance > 0
      ? Number(((totalPnl / freshSession.starting_balance) * 100).toFixed(2))
      : 0;

  const analytics = buildPnlAnalytics({
    sourceLabel: `Paper Trading · ${freshSession.name}`,
    currency: freshSession.currency,
    startingCapital: freshSession.starting_balance,
    unrealizedPnl,
    trades: completedTrades.map((t) => ({
      symbol: t.displayName,
      netPnl: t.netPnl,
      charges: t.brokerageCharges + t.slippageCost,
      openedAt: t.openedAt,
      closedAt: t.closedAt,
    })),
    range: options.range,
    fromDate: options.fromDate,
    toDate: options.toDate,
  });

  return {
    session: mapSession(freshSession),
    feedConnected,
    feedMessage,
    lastSyncedAt: new Date().toISOString(),
    metrics: {
      startingBalance: Number(freshSession.starting_balance.toFixed(2)),
      availableCash: Number(freshSession.available_cash.toFixed(2)),
      currentEquity,
      totalInvestedCapital,
      overallReturnPct,
      openPositionsCount: openPositions.length,
      pendingOrdersCount: pendingOrders.length,
      realizedPnl: Number(realizedPnl.toFixed(2)),
      unrealizedPnl: Number(unrealizedPnl.toFixed(2)),
      totalPnl,
      dailyPnl: analytics.dailyPnl,
      totalTrades: completedTrades.length,
      winningTrades,
      losingTrades,
      winRatePct,
    },
    openPositions,
    pendingOrders,
    allOrders: allOrderRows.map(mapOrder),
    completedTrades,
    analytics,
    triggeredEvents,
  };
}

export async function buildSimPerformanceReport(
  userId: number,
  sessionId: number
): Promise<SimPerformanceReport> {
  const snapshot = await syncAndBuildSimSnapshot(userId, sessionId, { evaluateTriggers: false });
  const trades = snapshot.completedTrades;
  const analytics = snapshot.analytics;

  let bestTrade: SimPerformanceReport['bestTrade'] = null;
  let worstTrade: SimPerformanceReport['worstTrade'] = null;
  for (const t of trades) {
    if (!bestTrade || t.netPnl > bestTrade.netPnl) {
      bestTrade = { symbol: t.displayName, netPnl: t.netPnl, side: t.side, closedAt: t.closedAt };
    }
    if (!worstTrade || t.netPnl < worstTrade.netPnl) {
      worstTrade = { symbol: t.displayName, netPnl: t.netPnl, side: t.side, closedAt: t.closedAt };
    }
  }

  const unprotectedOpen = snapshot.openPositions.filter((p) => p.stopLoss == null).length;
  const slProtectedTrades = trades.filter((t) => t.stopLoss != null).length;
  const totalCheckPositions = trades.length + snapshot.openPositions.length;
  const protectedTotal = slProtectedTrades + (snapshot.openPositions.length - unprotectedOpen);
  const stopLossCoveragePct =
    totalCheckPositions > 0 ? Number(((protectedTotal / totalCheckPositions) * 100).toFixed(1)) : 100;

  const currentExposurePct =
    snapshot.metrics.currentEquity > 0
      ? Number(((snapshot.metrics.totalInvestedCapital / snapshot.metrics.currentEquity) * 100).toFixed(1))
      : 0;

  const perAssetOpen = new Map<string, number>();
  for (const p of snapshot.openPositions) {
    perAssetOpen.set(p.displayName, (perAssetOpen.get(p.displayName) || 0) + (p.investedAmount || 0));
  }
  const topOpenVal = Math.max(0, ...Array.from(perAssetOpen.values()));
  const topAssetConcentrationPct =
    snapshot.metrics.totalInvestedCapital > 0
      ? Number(((topOpenVal / snapshot.metrics.totalInvestedCapital) * 100).toFixed(1))
      : 0;

  const avgRiskRow = db
    .prepare(`SELECT AVG(overall_score) as avg_score FROM risk_assessments WHERE user_id = ?`)
    .get(userId) as { avg_score: number | null };
  const avgRiskAssessmentScore = avgRiskRow?.avg_score != null ? Number(avgRiskRow.avg_score.toFixed(1)) : null;

  const riskSummary =
    unprotectedOpen > 0
      ? `${unprotectedOpen} open position(s) currently lack a Stop-Loss with ${currentExposurePct}% of equity deployed.`
      : currentExposurePct > 50
        ? `All open positions are stop-protected, but total capital exposure (${currentExposurePct}%) is elevated.`
        : `Disciplined active risk profile: ${stopLossCoveragePct}% Stop-Loss coverage and ${currentExposurePct}% capital exposure.`;

  const aiCoaching = await generateSimReportAiRecommendations({
    sessionName: snapshot.session.name,
    currency: snapshot.session.currency,
    initialBalance: snapshot.metrics.startingBalance,
    finalEquity: snapshot.metrics.currentEquity,
    netPnl: snapshot.metrics.totalPnl,
    returnPct: snapshot.metrics.overallReturnPct,
    totalTrades: snapshot.metrics.totalTrades,
    winRatePct: snapshot.metrics.winRatePct,
    profitFactor: analytics.profitFactor,
    maxDrawdown: analytics.maxDrawdown,
    avgWin: analytics.avgProfit,
    avgLoss: analytics.avgLoss,
    stopLossCoveragePct,
    currentExposurePct,
    bestTradeLabel: bestTrade ? `${bestTrade.symbol} (${bestTrade.netPnl >= 0 ? '+' : ''}${bestTrade.netPnl})` : 'None',
    worstTradeLabel: worstTrade ? `${worstTrade.symbol} (${worstTrade.netPnl})` : 'None',
  });

  return {
    sessionId: snapshot.session.id,
    sessionName: snapshot.session.name,
    currency: snapshot.session.currency,
    generatedAt: new Date().toISOString(),
    initialBalance: snapshot.metrics.startingBalance,
    availableCash: snapshot.metrics.availableCash,
    finalEquity: snapshot.metrics.currentEquity,
    totalInvestedCapital: snapshot.metrics.totalInvestedCapital,
    realizedPnl: snapshot.metrics.realizedPnl,
    unrealizedPnl: snapshot.metrics.unrealizedPnl,
    netPnl: snapshot.metrics.totalPnl,
    returnPct: snapshot.metrics.overallReturnPct,
    totalTrades: snapshot.metrics.totalTrades,
    winningTrades: snapshot.metrics.winningTrades,
    losingTrades: snapshot.metrics.losingTrades,
    breakevenTrades: analytics.breakevenTrades,
    winRatePct: snapshot.metrics.winRatePct,
    profitFactor: analytics.profitFactor,
    maxDrawdown: analytics.maxDrawdown,
    avgWin: analytics.avgProfit,
    avgLoss: analytics.avgLoss,
    totalCharges: analytics.totalCharges,
    bestTrade,
    worstTrade,
    assetWisePerformance: analytics.assetWisePnl,
    riskAnalysis: {
      openPositionsCount: snapshot.openPositions.length,
      unprotectedPositionsCount: unprotectedOpen,
      stopLossCoveragePct,
      currentExposurePct,
      topAssetConcentrationPct,
      avgRiskAssessmentScore,
      summary: riskSummary,
    },
    aiRecommendations: aiCoaching.aiRecommendations,
    aiSummary: aiCoaching.aiSummary,
    aiError: aiCoaching.aiError,
  };
}
```

---
## File: `src/main.tsx`

```tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
```

---
## File: `src/index.css`

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "DM Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}

@layer base {
  html {
    font-family: var(--font-sans);
  }

  h1, h2, h3, h4 {
    font-family: var(--font-display);
    text-wrap: balance;
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }
}

/* Custom subtle scrollbars for data tables and sidebar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.28);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.45);
}
```

---
## File: `src/types.ts`

```typescript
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
```

---
## File: `src/App.tsx`

```tsx
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { MarketAnalysisView } from './components/MarketAnalysisView';
import { RiskDetectionView } from './components/RiskDetectionView';
import { CsvAnalysisView } from './components/CsvAnalysisView';
import { PaperTradingView } from './components/PaperTradingView';
import { HistoryView } from './components/HistoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { apiRequest, setAuthToken } from './utils/api';
import type {
  ActiveTab,
  CsvAnalysisReport,
  MarketAnalysisReport,
  PublicUser,
  RiskAssessmentReport,
} from './types';

const VALID_TABS: ActiveTab[] = ['dashboard', 'market', 'risk', 'csv', 'paper', 'history', 'reports', 'settings'];

function getTabFromHash(): ActiveTab {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_TABS.includes(hash as ActiveTab)) {
    return hash as ActiveTab;
  }
  return 'dashboard';
}

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Cross-view saved report loading & Market -> Risk bridge
  const [openedMarketReport, setOpenedMarketReport] = useState<MarketAnalysisReport | null>(null);
  const [openedRiskReport, setOpenedRiskReport] = useState<RiskAssessmentReport | null>(null);
  const [openedCsvReport, setOpenedCsvReport] = useState<CsvAnalysisReport | null>(null);
  const [riskPresetFromMarket, setRiskPresetFromMarket] = useState<{
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  } | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Restore HttpOnly Remember-Me session if valid on load
  useEffect(() => {
    let active = true;
    apiRequest<{ user: PublicUser; token?: string }>('/api/auth/me')
      .then((res) => {
        if (!active) return;
        if (res.token) setAuthToken(res.token);
        setUser(res.user);
        setTheme(res.user.theme || 'dark');
        setActiveTab(getTabFromHash());
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        // Protect dashboard routes: redirect unauthenticated hash URLs cleanly back to login
        if (window.location.hash && window.location.hash !== '#/login') {
          window.history.replaceState(null, '', '#/login');
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Listen to browser hash changes while authenticated
  useEffect(() => {
    const onHashChange = () => {
      if (!user) {
        if (window.location.hash && window.location.hash !== '#/login') {
          window.history.replaceState(null, '', '#/login');
        }
        return;
      }
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#/${tab}`);
  };

  const handleAuthenticated = (loggedInUser: PublicUser) => {
    setUser(loggedInUser);
    setTheme(loggedInUser.theme || 'dark');
    navigateTo('dashboard');
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear client state regardless
    }
    setAuthToken(null);
    setUser(null);
    setOpenedMarketReport(null);
    setOpenedRiskReport(null);
    setOpenedCsvReport(null);
    window.history.replaceState(null, '', '#/login');
  };

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      apiRequest<{ user: PublicUser }>('/api/settings/profile', {
        method: 'PUT',
        body: {
          fullName: user.fullName,
          baseCurrency: user.baseCurrency,
          theme: next,
          notifications: user.notifications,
        },
      })
        .then((res) => setUser(res.user))
        .catch(() => {});
    }
  };

  const handleOpenSavedReport = async (type: 'market' | 'risk' | 'csv', id: number) => {
    try {
      const res = await apiRequest<{ type: string; report: unknown }>(`/api/history/${type}/${id}`);
      if (type === 'market') {
        setOpenedMarketReport(res.report as MarketAnalysisReport);
        navigateTo('market');
      } else if (type === 'risk') {
        setOpenedRiskReport(res.report as RiskAssessmentReport);
        navigateTo('risk');
      } else if (type === 'csv') {
        setOpenedCsvReport(res.report as CsvAnalysisReport);
        navigateTo('csv');
      }
    } catch {
      // Ignore if deleted
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0A0E17] text-slate-600 dark:text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-xs font-medium">Verifying secure session...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <Layout
      user={user}
      activeTab={activeTab}
      onNavigate={navigateTo}
      onLogout={handleLogout}
      theme={theme}
      onToggleTheme={handleToggleTheme}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          user={user}
          onNavigate={navigateTo}
          onOpenSavedReport={handleOpenSavedReport}
        />
      )}

      {activeTab === 'market' && (
        <MarketAnalysisView
          initialReport={openedMarketReport}
          onSendToRiskChecker={(preset) => {
            setRiskPresetFromMarket(preset);
            setOpenedRiskReport(null);
            navigateTo('risk');
          }}
        />
      )}

      {activeTab === 'risk' && (
        <RiskDetectionView
          user={user}
          initialReport={openedRiskReport}
          presetTrade={riskPresetFromMarket}
          onOpenSavedRisk={(id) => handleOpenSavedReport('risk', id)}
        />
      )}

      {activeTab === 'csv' && <CsvAnalysisView initialReport={openedCsvReport} />}

      {activeTab === 'paper' && <PaperTradingView user={user} />}

      {activeTab === 'history' && <HistoryView onOpenReport={handleOpenSavedReport} />}

      {activeTab === 'reports' && (
        <ReportsView onOpenSavedReport={handleOpenSavedReport} onNavigate={navigateTo} />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          user={user}
          theme={theme}
          onUserUpdated={setUser}
          onSetTheme={setTheme}
          onLogout={handleLogout}
        />
      )}
    </Layout>
  );
}
```

---
## File: `src/utils/api.ts`

```typescript
// In-memory Bearer token holder (never stored in localStorage/sessionStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    formData?: FormData;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  let fetchBody: BodyInit | undefined;
  if (options.formData) {
    fetchBody = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(options.body);
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: fetchBody,
    credentials: 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}
```

---
## File: `src/utils/pdfReport.ts`

```typescript
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CsvAnalysisReport, MarketAnalysisReport, RiskAssessmentReport, SimPerformanceReport } from '../types';

export function sanitizeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function downloadSampleForexCsv(): void {
  const rows = [
    ['Date', 'Exit_Date', 'Pair', 'Side', 'Entry_Price', 'Exit_Price', 'Lots', 'Stop_Loss', 'Target_Price', 'Commission', 'Profit_Loss'],
    ['2026-09-02 08:30', '2026-09-02 12:15', 'EUR/USD', 'BUY', '1.1045', '1.1095', '0.50', '1.1020', '1.1095', '3.50', '250.00'],
    ['2026-09-03 09:10', '2026-09-03 10:40', 'GBP/USD', 'SELL', '1.3140', '1.3175', '0.50', '1.3175', '1.3070', '3.50', '-175.00'],
    ['2026-09-04 13:20', '2026-09-04 15:45', 'USD/JPY', 'BUY', '145.20', '145.95', '0.40', '144.85', '146.00', '2.80', '206.00'],
    ['2026-09-05 08:05', '2026-09-05 08:40', 'GBP/JPY', 'BUY', '191.40', '190.55', '0.80', '', '192.20', '5.60', '-465.00'],
    ['2026-09-05 09:05', '2026-09-05 09:42', 'GBP/JPY', 'BUY', '190.65', '190.10', '1.00', '', '191.50', '7.00', '-380.00'],
    ['2026-09-05 10:15', '2026-09-05 11:00', 'GBP/JPY', 'SELL', '190.20', '190.75', '1.00', '', '189.40', '7.00', '-375.00'],
    ['2026-09-05 13:30', '2026-09-05 14:10', 'EUR/USD', 'BUY', '1.1080', '1.1060', '0.80', '1.1060', '1.1120', '5.60', '-160.00'],
    ['2026-09-05 14:45', '2026-09-05 15:30', 'XAU/USD', 'BUY', '2512.00', '2505.50', '0.30', '', '2525.00', '4.20', '-195.00'],
    ['2026-09-09 08:20', '2026-09-09 13:05', 'EUR/USD', 'BUY', '1.1030', '1.1078', '0.40', '1.1005', '1.1080', '2.80', '192.00'],
    ['2026-09-10 09:30', '2026-09-10 14:15', 'USD/INR', 'BUY', '83.92', '84.08', '1.00', '83.84', '84.10', '2.00', '190.00'],
    ['2026-09-11 12:10', '2026-09-11 16:00', 'AUD/USD', 'SELL', '0.6710', '0.6668', '0.50', '0.6730', '0.6665', '3.50', '210.00'],
    ['2026-09-12 08:40', '2026-09-12 09:50', 'GBP/JPY', 'SELL', '188.90', '189.65', '0.60', '', '187.80', '4.20', '-310.00'],
    ['2026-09-16 09:00', '2026-09-16 14:30', 'EUR/USD', 'BUY', '1.1110', '1.1162', '0.50', '1.1085', '1.1165', '3.50', '260.00'],
    ['2026-09-18 13:45', '2026-09-18 17:10', 'USD/JPY', 'SELL', '143.80', '142.90', '0.40', '144.25', '142.85', '2.80', '252.00'],
    ['2026-09-19 08:30', '2026-09-19 10:15', 'GBP/USD', 'BUY', '1.3260', '1.3215', '0.60', '1.3215', '1.3340', '4.20', '-270.00'],
    ['2026-09-23 09:15', '2026-09-23 13:45', 'EUR/USD', 'SELL', '1.1145', '1.1095', '0.50', '1.1170', '1.1090', '3.50', '250.00'],
    ['2026-09-25 14:00', '2026-09-25 16:30', 'USD/INR', 'BUY', '83.62', '83.76', '1.00', '83.55', '83.78', '2.00', '167.00'],
    ['2026-09-26 10:00', '2026-09-26 11:20', 'GBP/JPY', 'BUY', '193.20', '192.40', '0.70', '', '194.20', '4.90', '-388.00'],
    ['2026-10-01 08:45', '2026-10-01 14:00', 'EUR/USD', 'SELL', '1.1130', '1.1065', '0.50', '1.1160', '1.1060', '3.50', '325.00'],
    ['2026-10-03 12:30', '2026-10-03 15:10', 'USD/JPY', 'BUY', '146.40', '147.25', '0.40', '146.00', '147.30', '2.80', '231.00'],
  ];

  const csvContent = rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sample_forex_trading_history.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCleanedTradesCsv(report: CsvAnalysisReport): void {
  const headers = ['Date', 'Symbol', 'Side', 'Entry Price', 'Exit Price', 'Quantity', 'Stop Loss', 'Charges', 'Net PnL'];
  const lines = [
    headers.join(','),
    ...report.sampleRows.map((r) =>
      [
        r.date,
        r.symbol,
        r.side,
        r.entryPrice ?? '',
        r.exitPrice ?? '',
        r.quantity ?? '',
        r.stopLoss ?? '',
        r.charges,
        r.netPnl,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cleaned_${report.fileName.replace(/\.csv$/i, '')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsvReportPdf(report: CsvAnalysisReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('Veltrix FX — AI Trading Performance Report', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `File: ${report.fileName}  |  Generated: ${new Date(report.createdAt || Date.now()).toLocaleString()}`,
    margin,
    y
  );
  y += 20;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Verdict: ${report.aiFeedback.overallResult}`, margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(report.aiFeedback.performanceSummary, 515);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Total Valid Trades', String(report.stats.totalTrades), 'Win Rate', `${report.stats.winRatePct}%`],
      ['Winning / Losing', `${report.stats.winningTrades} / ${report.stats.losingTrades}`, 'Net P&L', report.stats.netPnl.toFixed(2)],
      ['Gross Profit', report.stats.totalGrossProfit.toFixed(2), 'Gross Loss', report.stats.totalGrossLoss.toFixed(2)],
      ['Average Win', report.stats.avgWin.toFixed(2), 'Average Loss', report.stats.avgLoss.toFixed(2)],
      ['Profit Factor', report.stats.profitFactor != null ? String(report.stats.profitFactor) : 'N/A', 'Max Drawdown', report.stats.maxDrawdown.toFixed(2)],
      ['Total Charges', report.stats.totalCharges.toFixed(2), 'Max Loss Streak', String(report.stats.maxConsecutiveLosses)],
      ['Best Instrument', report.stats.bestSymbol ? `${report.stats.bestSymbol.symbol} (${report.stats.bestSymbol.netPnl})` : 'N/A', 'Worst Instrument', report.stats.worstSymbol ? `${report.stats.worstSymbol.symbol} (${report.stats.worstSymbol.netPnl})` : 'N/A'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 6 },
  });

  const nextY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 180;

  const sections: Array<[string, string[]]> = [
    ['Detected Trading Mistakes', report.aiFeedback.detectedMistakes],
    ['Preventive Recommendations', report.aiFeedback.preventiveRecommendations],
    ['Strengths', report.aiFeedback.strengths],
    ['Actionable Next Steps', report.aiFeedback.actionableSuggestions],
  ];

  let curY = nextY + 20;
  for (const [title, items] of sections) {
    if (!items || items.length === 0) continue;
    if (curY > 730) {
      doc.addPage();
      curY = 48;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, curY);
    curY += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, 510);
      if (curY + wrapped.length * 13 > 780) {
        doc.addPage();
        curY = 48;
      }
      doc.text(wrapped, margin + 6, curY);
      curY += wrapped.length * 13 + 4;
    }
    curY += 8;
  }

  doc.save(`veltrix_csv_analysis_${report.fileName.replace(/\.csv$/i, '')}.pdf`);
}

function getPdfRiskRgb(score: number): [number, number, number] {
  if (score <= 30) return [22, 163, 74];
  if (score <= 60) return [202, 138, 4];
  if (score <= 80) return [234, 88, 12];
  return [220, 38, 38];
}

export function exportRiskReportPdf(report: RiskAssessmentReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = 595;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('VELTRIX FX — DETAILED AI RISK DETECTION & PREVENTION REPORT', margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Asset: ${report.symbol} (${report.direction})   |   Date: ${new Date(report.createdAt || Date.now()).toLocaleString()}   |   Data Feed: ${report.marketVolatilityContext.dataSource}`,
    margin,
    54
  );

  y = 96;

  // Visual Risk Meter Bar + Score Box
  const [r, g, b] = getPdfRiskRgb(report.overallScore);
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 74, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(r, g, b);
  doc.text(`${report.overallScore}/100`, margin + 16, y + 36);

  doc.setFontSize(11);
  doc.text(report.riskCategory, margin + 16, y + 54);

  // Segmented 0-100 risk meter bar
  const barX = margin + 145;
  const barY = y + 22;
  const barW = contentWidth - 165;
  doc.setFillColor(22, 163, 74);
  doc.rect(barX, barY, barW * 0.3, 12, 'F');
  doc.setFillColor(202, 138, 4);
  doc.rect(barX + barW * 0.3, barY, barW * 0.3, 12, 'F');
  doc.setFillColor(234, 88, 12);
  doc.rect(barX + barW * 0.6, barY, barW * 0.2, 12, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(barX + barW * 0.8, barY, barW * 0.2, 12, 'F');

  // Needle marker on bar
  const needleX = barX + (Math.min(100, Math.max(0, report.overallScore)) / 100) * barW;
  doc.setFillColor(15, 23, 42);
  doc.triangle(needleX, barY - 2, needleX - 5, barY - 10, needleX + 5, barY - 10, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('0–30 LOW', barX, barY + 24);
  doc.text('31–60 MEDIUM', barX + barW * 0.3, barY + 24);
  doc.text('61–80 HIGH', barX + barW * 0.6, barY + 24);
  doc.text('81–100 CRITICAL', barX + barW * 0.78, barY + 24);

  y += 92;

  // Section 1 & 2: Executive Summary & Trade Exposure Table
  const detail = report.detailedReport;
  const writeSection = (title: string, text: string) => {
    ensureSpace(54);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(text, contentWidth);
    ensureSpace(wrapped.length * 13 + 10);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 13 + 12;
  };

  writeSection('1. Executive Risk Summary', detail?.executiveSummary || report.aiExplanation);

  // Trade & Market Exposure Summary Table
  autoTable(doc, {
    startY: y,
    head: [['Trade Parameter', 'Value', 'Exposure / Volatility Metric', 'Value']],
    body: [
      ['Asset & Direction', `${report.symbol} (${report.direction})`, 'Capital at Risk', report.tradeSummary.capitalAtRiskAmount != null ? `${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount} (${report.tradeSummary.capitalAtRiskPct}%)` : 'Unbounded (No SL)'],
      ['Entry / SL / TP', `${report.inputs.entryPrice} / ${report.inputs.stopLoss ?? 'None'} / ${report.inputs.takeProfit ?? 'None'}`, 'Risk-Reward Ratio', report.tradeSummary.riskRewardRatio != null ? `1 : ${report.tradeSummary.riskRewardRatio}` : 'N/A'],
      ['Account Balance & Leverage', `${report.inputs.accountCurrency} ${report.inputs.accountBalance} (1:${report.inputs.leverage})`, 'Position Notional / Margin', `${report.tradeSummary.positionNotional} / ${report.tradeSummary.marginRequired}`],
      ['Mindset & Session', `${report.inputs.emotionalState} · ${report.inputs.tradingSession.split(' (')[0]}`, 'Live Market ATR / Shock', `${report.marketVolatilityContext.atrPct ?? 'N/A'}% · ${report.marketVolatilityContext.suddenMoveDetected ? 'Shock Detected' : 'Normal'}`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });
  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 110) + 18;

  // Visual Top-6 Risk Factor Horizontal Bar Chart
  const topFactors = [...report.factors].sort((a, b) => b.score - a.score).slice(0, 6);
  ensureSpace(145);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Top Risk Factor Contributions (Visual Score Chart)', margin, y);
  y += 16;

  for (const f of topFactors) {
    const pct = f.maxScore > 0 ? f.score / f.maxScore : 0;
    const [fr, fg, fb] =
      f.severity === 'CRITICAL'
        ? [220, 38, 38]
        : f.severity === 'HIGH'
          ? [234, 88, 12]
          : f.severity === 'MEDIUM'
            ? [202, 138, 4]
            : [22, 163, 74];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(f.name.slice(0, 28), margin, y + 8);
    doc.setFillColor(226, 232, 240);
    doc.rect(margin + 150, y, 280, 9, 'F');
    doc.setFillColor(fr, fg, fb);
    doc.rect(margin + 150, y, Math.max(2, 280 * pct), 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text(`${f.score}/${f.maxScore} (${f.severity})`, margin + 438, y + 8);
    y += 17;
  }
  y += 10;

  // Detailed Analytical Sections
  if (detail) {
    writeSection('3. Potential Financial Exposure', detail.potentialFinancialExposure);
    writeSection('4. Maximum Drawdown Analysis', detail.maxDrawdownAnalysis);
    writeSection('5. Market Volatility Analysis', detail.volatilityAnalysis);
    writeSection('6. Trading Behaviour Analysis', detail.tradingBehaviourAnalysis);
  } else {
    writeSection('3. AI Risk Assessment Narrative', report.aiExplanation);
  }

  const writeBulletList = (title: string, items: string[]) => {
    if (!items || items.length === 0) return;
    ensureSpace(40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, contentWidth - 10);
      ensureSpace(wrapped.length * 12 + 5);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 12 + 4;
    }
    y += 8;
  };

  if (detail?.detectedRiskPatterns?.length) {
    writeBulletList('7. Detected Risk Patterns', detail.detectedRiskPatterns);
  }
  writeBulletList('8. Prioritized Preventive Action Plan', report.preventiveRecommendations);
  if (detail?.suggestedImprovements?.length) {
    writeBulletList('9. Suggested Improvements & Risk Rules', detail.suggestedImprovements);
  }

  // Full 13-Factor Audit Table
  ensureSpace(90);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('10. Complete 13-Factor Transparent Risk Audit Table', margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [['Risk Factor', 'Score', 'Severity', 'Observed Data', 'Preventive Action']],
    body: report.factors.map((f) => [
      f.name,
      `${f.score}/${f.maxScore}`,
      f.severity,
      f.metricValue,
      f.preventiveAction,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8 },
    styles: { fontSize: 7.8, cellPadding: 4.5 },
    columnStyles: { 4: { cellWidth: 185 } },
  });

  doc.save(`veltrix_detailed_risk_report_${report.symbol.replace(/[^\w]/g, '_')}.pdf`);
}

export function exportMarketReportPdf(report: MarketAnalysisReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = 48;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`Veltrix FX — AI Market Analysis: ${report.displayName}`, margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Timeframe: ${report.timeframe} | Source: ${report.dataSource} (${report.dataStatus}) | Verdict: ${report.aiVerdict.verdict}`,
    margin,
    y
  );
  y += 20;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  const lines = doc.splitTextToSize(report.aiVerdict.explanation, 515);
  doc.text(lines, margin, y);
  y += lines.length * 14 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Analytical Field', 'Value', 'Analytical Field', 'Value']],
    body: [
      ['Current Price', String(report.technical.currentPrice), 'Analytical Verdict', report.aiVerdict.verdict],
      ['Market Direction', report.aiVerdict.marketDirection, 'Methodology Score', `${report.aiVerdict.methodologyScore}/100`],
      ['Potential Entry', String(report.aiVerdict.potentialEntry), 'Potential Stop-Loss', String(report.aiVerdict.potentialStopLoss)],
      ['Target 1 / Target 2', `${report.aiVerdict.target1} / ${report.aiVerdict.target2}`, 'Risk-Reward Ratio', report.aiVerdict.riskRewardRatio],
      ['RSI(14)', `${report.technical.rsi14 ?? 'N/A'} (${report.technical.rsiState})`, 'MACD', report.technical.macd.crossover],
      ['Support Levels', report.technical.supportLevels.join(', '), 'Resistance Levels', report.technical.resistanceLevels.join(', ')],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 6 },
  });

  doc.save(`veltrix_market_analysis_${report.displayName.replace(/[^\w]/g, '_')}.pdf`);
}

export function exportSimPerformanceReportPdf(report: SimPerformanceReport): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = 595;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  const ensureSpace = (needed: number) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('VELTRIX FX — PAPER TRADING SIMULATION REPORT', margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Session: ${report.sessionName}  |  Virtual Capital Only (${report.currency})  |  Generated: ${new Date(report.generatedAt).toLocaleString()}`,
    margin,
    54
  );

  y = 96;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Executive Performance Summary', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(report.aiSummary, contentWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 13 + 14;

  autoTable(doc, {
    startY: y,
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Initial Virtual Balance', `${report.currency} ${report.initialBalance.toLocaleString()}`, 'Final Account Equity', `${report.currency} ${report.finalEquity.toLocaleString()}`],
      ['Available Virtual Cash', `${report.currency} ${report.availableCash.toLocaleString()}`, 'Invested Capital', `${report.currency} ${report.totalInvestedCapital.toLocaleString()}`],
      ['Net P&L', `${report.currency} ${report.netPnl >= 0 ? '+' : ''}${report.netPnl.toFixed(2)}`, 'Overall Return %', `${report.returnPct >= 0 ? '+' : ''}${report.returnPct.toFixed(2)}%`],
      ['Realized / Unrealized P&L', `${report.realizedPnl.toFixed(2)} / ${report.unrealizedPnl.toFixed(2)}`, 'Total Closed Trades', `${report.totalTrades} (${report.winningTrades}W / ${report.losingTrades}L)`],
      ['Win Rate', `${report.winRatePct.toFixed(1)}%`, 'Profit Factor', report.profitFactor != null ? String(report.profitFactor) : 'N/A'],
      ['Average Win / Average Loss', `${report.avgWin.toFixed(2)} / ${report.avgLoss.toFixed(2)}`, 'Maximum Drawdown', `${report.currency} ${report.maxDrawdown.toFixed(2)}`],
      ['Best Trade', report.bestTrade ? `${report.bestTrade.symbol} (+${report.bestTrade.netPnl.toFixed(2)})` : 'N/A', 'Worst Trade', report.worstTrade ? `${report.worstTrade.symbol} (${report.worstTrade.netPnl.toFixed(2)})` : 'N/A'],
      ['Total Fees & Slippage', `${report.currency} ${report.totalCharges.toFixed(2)}`, 'Stop-Loss Coverage', `${report.riskAnalysis.stopLossCoveragePct}%`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 180) + 18;

  if (report.assetWisePerformance.length > 0) {
    ensureSpace(100);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('2. Asset-Wise Performance Breakdown', margin, y);
    y += 10;

    autoTable(doc, {
      startY: y,
      head: [['Instrument', 'Trades', 'Win Rate', `Net P&L (${report.currency})`]],
      body: report.assetWisePerformance.map((a) => [
        a.asset,
        String(a.trades),
        `${a.winRate}%`,
        `${a.pnl >= 0 ? '+' : ''}${a.pnl.toFixed(2)}`,
      ]),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8.5, cellPadding: 5 },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 90) + 18;
  }

  ensureSpace(80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Portfolio Risk Analysis', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const riskLines = doc.splitTextToSize(
    `${report.riskAnalysis.summary} Open Positions: ${report.riskAnalysis.openPositionsCount} (${report.riskAnalysis.unprotectedPositionsCount} without SL) | Active Exposure: ${report.riskAnalysis.currentExposurePct}% | Top Asset Concentration: ${report.riskAnalysis.topAssetConcentrationPct}%.`,
    contentWidth
  );
  doc.text(riskLines, margin, y);
  y += riskLines.length * 13 + 14;

  if (report.aiRecommendations.length > 0) {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('4. AI-Generated Improvement Recommendations', margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const rec of report.aiRecommendations) {
      const wrapped = doc.splitTextToSize(`• ${rec}`, contentWidth - 10);
      ensureSpace(wrapped.length * 13 + 6);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 13 + 4;
    }
  }

  doc.save(`veltrix_paper_trading_report_${report.sessionName.replace(/[^\w]/g, '_')}.pdf`);
}
```

---
## File: `src/components/AuthScreen.tsx`

```tsx
import React, { useState } from 'react';
import { Eye, EyeOff, ShieldAlert, TrendingUp, FileSpreadsheet, ArrowRight, KeyRound, CheckCircle2 } from 'lucide-react';
import { apiRequest, setAuthToken } from '../utils/api';
import type { PublicUser } from '../types';

interface AuthScreenProps {
  onAuthenticated: (user: PublicUser) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot/Reset password state
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [resetCode, setResetCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const resetMessages = () => {
    setError(null);
    setInfoMessage(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password, rememberMe },
      });
      setAuthToken(data.token);
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/register', {
        method: 'POST',
        body: { fullName: fullName.trim(), email: email.trim(), password, confirmPassword },
      });
      setAuthToken(data.token);
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const data = await apiRequest<{ message: string; devRecoveryCode?: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setInfoMessage(data.message);
      setDevCodeHint(data.devRecoveryCode || null);
      setResetStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const data = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: { email: email.trim(), code: resetCode.trim(), newPassword },
      });
      setInfoMessage(data.message);
      setDevCodeHint(null);
      setResetCode('');
      setNewPassword('');
      setResetStep('request');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-[#0A0E17] text-slate-900 dark:text-slate-100">
      {/* Left Institutional Visual & Platform Overview Column */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-slate-100">
        {!imgFailed ? (
          <img
            src="/src/assets/images/auth_financial_architecture_1795851415878.jpg"
            alt="Financial district dark glass architecture at twilight"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0C1526] to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/75 to-[#070B14]/45" />

        <div className="relative z-10">
          <div className="text-xl font-bold tracking-tight text-white">Veltrix FX</div>
        </div>

        <div className="relative z-10 max-w-lg space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-white leading-tight">
              Institutional Forex Intelligence &amp; Pre-Trade Risk Prevention
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Analyze currency pairs across four market layers, detect high-risk setups before capital is committed, and uncover hidden behavioral mistakes inside your trading history.
            </p>
          </div>

          <div className="divide-y divide-slate-800/80 border-t border-b border-slate-800/80">
            <div className="py-4 flex items-start gap-4">
              <ShieldAlert className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">AI Risk Detection &amp; Prevention Engine</div>
                <p className="text-xs text-slate-400 mt-1">
                  Transparent 0–100 pre-trade risk scoring across 13 measurable Forex risk factors including lot sizing, leverage, stop-loss exposure, and live ATR volatility.
                </p>
              </div>
            </div>
            <div className="py-4 flex items-start gap-4">
              <TrendingUp className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">Four-Layer AI Market Analysis</div>
                <p className="text-xs text-slate-400 mt-1">
                  Technical indicators, market flow, grounded financial news sentiment, and central bank macro analysis for major Forex pairs and benchmark indices.
                </p>
              </div>
            </div>
            <div className="py-4 flex items-start gap-4">
              <FileSpreadsheet className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">CSV Trading Performance Diagnostics</div>
                <p className="text-xs text-slate-400 mt-1">
                  Upload broker CSV logs for automated validation, equity drawdown charts, and data-backed AI coaching with downloadable PDF reports.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-400">
          <span>Forex Retail Risk Platform</span>
          <span aria-hidden="true">·</span>
          <span>Encrypted Session Security</span>
          <span aria-hidden="true">·</span>
          <span>Transparent Market Data</span>
        </div>
      </div>

      {/* Right Authentication Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Veltrix FX</div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {mode === 'login' && 'Sign in to your account'}
              {mode === 'register' && 'Create your trader account'}
              {mode === 'forgot' && 'Reset your password'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login' && 'Access your Forex analytics workspace, pre-trade risk engine, and saved reports.'}
              {mode === 'register' && 'Register to start running AI Forex analysis and protecting your trading capital.'}
              {mode === 'forgot' && 'Verify your email with a 6-digit recovery code to set a new password.'}
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="rounded-lg border border-emerald-300 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300 space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
              {devCodeHint && (
                <div className="font-mono text-xs bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800 rounded px-3 py-2">
                  Recovery Code: <strong className="text-sm tracking-widest">{devCodeHint}</strong>
                </div>
              )}
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@example.com"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setResetStep('request');
                      setMode('forgot');
                    }}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 pr-11 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600 focus:ring-sky-500"
                />
                Remember me for 30 days
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                New to Veltrix FX?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('register');
                  }}
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {/* REGISTRATION FORM */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@example.com"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password (min. 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 pr-11 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 pr-11 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('login');
                  }}
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}

          {/* FORGOT / RESET PASSWORD FORM */}
          {mode === 'forgot' && (
            <form onSubmit={resetStep === 'request' ? handleRequestReset : handleConfirmReset} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Registered email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@example.com"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>

              {resetStep === 'confirm' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="reset-code" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      6-digit recovery code
                    </label>
                    <input
                      id="reset-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="reset-new-pw" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      New password (min. 8 characters)
                    </label>
                    <input
                      id="reset-new-pw"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                {loading
                  ? 'Processing...'
                  : resetStep === 'request'
                    ? 'Issue Recovery Code'
                    : 'Confirm New Password'}
              </button>

              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('login');
                  }}
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Back to Sign In
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
```

---
## File: `src/components/Layout.tsx`

```tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  CandlestickChart,
  FileBarChart2,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldAlert,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import type { ActiveTab, DashboardNotificationItem, DashboardOverview, PublicUser } from '../types';

interface LayoutProps {
  user: PublicUser;
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'market', label: 'AI Market Analysis', icon: TrendingUp },
  { id: 'risk', label: 'AI Risk Detection', icon: ShieldAlert },
  { id: 'csv', label: 'CSV Trading Analysis', icon: FileSpreadsheet },
  { id: 'paper', label: 'Paper Trading', icon: CandlestickChart },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({
  user,
  activeTab,
  onNavigate,
  onLogout,
  theme,
  onToggleTheme,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([]);
  const [marketStatusLabel, setMarketStatusLabel] = useState<string>('Checking markets...');
  const [connectionStatus, setConnectionStatus] = useState<'CONNECTED' | 'DEGRADED' | 'DISCONNECTED'>('CONNECTED');
  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowClock(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    apiRequest<DashboardOverview>('/api/dashboard/overview')
      .then((res) => {
        if (Array.isArray(res.notifications)) setNotifications(res.notifications);
        if (res.marketStatus) {
          setMarketStatusLabel(
            res.marketStatus.indianEquities === 'OPEN'
              ? 'Markets Open'
              : res.marketStatus.globalGoldFx === 'OPEN'
                ? 'Global & Crypto Open'
                : 'Crypto 24/7 Open'
          );
          setConnectionStatus(res.marketStatus.connectionStatus);
        }
      })
      .catch(() => {
        setConnectionStatus('DEGRADED');
      });
  }, [activeTab]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentItem = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];
  const alertCount = notifications.filter((n) => n.severity === 'CRITICAL' || n.severity === 'WARNING').length;

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleNav = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A0E17] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar (Exact 9 Navigation Items including Logout) */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0D1320] sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-500 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              Veltrix FX
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              Market &amp; Risk Desk
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-500/12 text-sky-600 dark:text-sky-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 space-y-2.5">
          <button
            type="button"
            onClick={() => handleNav('settings')}
            className="w-full flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 text-left transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-sky-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {initials || 'TR'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.fullName}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-slate-200 dark:border-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#0D1320] h-full flex flex-col border-r border-slate-200 dark:border-slate-800">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Activity className="w-5 h-5 text-sky-500" />
                <span className="font-bold text-slate-900 dark:text-white">Veltrix FX</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-sky-500/12 text-sky-600 dark:text-sky-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 border border-slate-200 dark:border-slate-800"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#0A0E17]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                {currentItem.label}
              </h1>
              <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>
                  {nowClock.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })} ·{' '}
                  {nowClock.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span>·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{marketStatusLabel}</span>
                <span>·</span>
                <span
                  className={
                    connectionStatus === 'CONNECTED'
                      ? 'text-sky-600 dark:text-sky-400'
                      : connectionStatus === 'DEGRADED'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                  }
                >
                  Feed: {connectionStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Functional Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Open risk and market notifications"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {alertCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {alertCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Risk &amp; Market Notifications ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onNavigate(n.targetTab);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-1 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold ${
                              n.severity === 'CRITICAL'
                                ? 'text-red-600 dark:text-red-400'
                                : n.severity === 'WARNING'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {n.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle light or dark theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center">
                {initials || 'TR'}
              </span>
              <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
```

---
## File: `src/components/DashboardView.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import {
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  FileSpreadsheet,
  ArrowRight,
  RefreshCw,
  Clock,
  Activity,
  Sparkles,
  Calendar,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  Info,
  CandlestickChart,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { LiveCandlestickChart } from './LiveCandlestickChart';
import type {
  ActiveTab,
  AssetGroup,
  BenchmarkQuote,
  ChartDataResponse,
  DashboardAiInsight,
  DashboardAnalyticsResponse,
  DashboardOverview,
  InstrumentOption,
  PublicUser,
} from '../types';

interface DashboardViewProps {
  user: PublicUser;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSavedReport: (type: 'market' | 'risk' | 'csv', id: number) => void;
}

type SourceMode = 'paper' | 'csv' | 'combined';
type RangePreset = 'today' | '7d' | '30d' | '3m' | 'all' | 'custom';

const RANGE_OPTIONS: Array<{ id: RangePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7d' },
  { id: '30d', label: 'Last 30d' },
  { id: '3m', label: 'Last 3m' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' },
];

const ASSET_GROUPS: AssetGroup[] = ['Stocks', 'Gold', 'Crypto', 'Forex'];

function currencySymbol(ccy?: string): string {
  if (ccy === 'INR') return '₹';
  if (ccy === 'USD') return '$';
  if (ccy === 'EUR') return '€';
  if (ccy === 'GBP') return '£';
  if (ccy === 'JPY') return '¥';
  return ccy ? `${ccy} ` : '';
}

function fmtPrice(val: number | null | undefined, ccy?: string): string {
  if (val == null || !Number.isFinite(val)) return 'Unavailable';
  const sym = currencySymbol(ccy);
  const abs = Math.abs(val);
  const digits = abs < 10 ? 5 : abs < 200 ? 2 : 2;
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sym}${val.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function fmtMoney(val: number, ccy: string, signed = false): string {
  const sym = currencySymbol(ccy);
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sign}${sym}${Math.abs(val).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const MiniSparkline: React.FC<{ data?: number[]; positive: boolean }> = ({ data, positive }) => {
  if (!data || data.length < 2) {
    return <div className="h-9 w-full flex items-center text-[10px] text-slate-400">No sparkline</div>;
  }
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const w = 120;
  const h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - 3 - ((v - min) / span) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = positive ? '#10B981' : '#EF4444';
  const areaPts = `0,${h} ${pts.join(' ')} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9 overflow-visible" preserveAspectRatio="none">
      <polygon points={areaPts} fill={positive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'} />
      <polyline fill="none" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" points={pts.join(' ')} />
    </svg>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onNavigate, onOpenSavedReport }) => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Main Market Performance Chart State
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [chartCategory, setChartCategory] = useState<AssetGroup>('Stocks');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('^NSEI');
  const [chartTimeframe, setChartTimeframe] = useState<string>('1h');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [autoRefreshChart, setAutoRefreshChart] = useState(false);

  // Trading Performance Analytics State (Strict Data Source Separation)
  const [dataSource, setDataSource] = useState<SourceMode>('paper');
  const [dateRange, setDateRange] = useState<RangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // AI Insights State
  const [insights, setInsights] = useState<DashboardAiInsight[]>([]);
  const [insightsMeta, setInsightsMeta] = useState<{ generatedAt?: string; aiError?: string }>({});
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Live Clock
  const [nowText, setNowText] = useState(() =>
    new Date().toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setNowText(
        new Date().toLocaleString(undefined, {
          weekday: 'short',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    setOverviewError(null);
    try {
      const data = await apiRequest<DashboardOverview>('/api/dashboard/overview');
      setOverview(data);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to fetch market overview.');
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments || []))
      .catch(() => {});
  }, [loadOverview]);

  const loadChart = useCallback(async (sym: string, tf: string) => {
    if (!sym) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const res = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(res);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to load interactive market chart.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChart(selectedSymbol, chartTimeframe);
  }, [selectedSymbol, chartTimeframe, loadChart]);

  useEffect(() => {
    if (!autoRefreshChart) return;
    const t = window.setInterval(() => {
      loadChart(selectedSymbol, chartTimeframe);
    }, 20000);
    return () => window.clearInterval(t);
  }, [autoRefreshChart, selectedSymbol, chartTimeframe, loadChart]);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const params = new URLSearchParams();
      params.set('source', dataSource);
      params.set('range', dateRange);
      if (dateRange === 'custom') {
        if (customFrom) params.set('from', customFrom);
        if (customTo) params.set('to', customTo);
      }
      const res = await apiRequest<DashboardAnalyticsResponse>(`/api/dashboard/analytics?${params.toString()}`);
      setAnalytics(res);
    } catch {
      // Keep previous state on transient error
    } finally {
      setLoadingAnalytics(false);
    }
  }, [dataSource, dateRange, customFrom, customTo]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const loadAiInsights = useCallback(async (sourceOverride?: SourceMode) => {
    setLoadingInsights(true);
    try {
      const res = await apiRequest<{
        insights: DashboardAiInsight[];
        generatedAt: string;
        aiError?: string;
      }>('/api/dashboard/insights', {
        method: 'POST',
        body: { source: sourceOverride || dataSource },
      });
      setInsights(res.insights || []);
      setInsightsMeta({ generatedAt: res.generatedAt, aiError: res.aiError });
    } catch {
      setInsights([]);
    } finally {
      setLoadingInsights(false);
    }
  }, [dataSource]);

  useEffect(() => {
    loadAiInsights(dataSource);
  }, [dataSource, loadAiInsights]);

  const categoryInstruments = useMemo(() => {
    const filtered = instruments.filter((i) => i.assetGroup === chartCategory);
    return filtered.length > 0 ? filtered : instruments;
  }, [instruments, chartCategory]);

  const handleSelectCategory = (group: AssetGroup) => {
    setChartCategory(group);
    const first = instruments.find((i) => i.assetGroup === group);
    if (first) {
      setSelectedSymbol(first.symbol);
    }
  };

  const handleClickMarketCard = (card: BenchmarkQuote) => {
    if (card.assetGroup) setChartCategory(card.assetGroup);
    setSelectedSymbol(card.symbol);
  };

  const summary = analytics?.summary;
  const ccy = analytics?.currency || user.baseCurrency || 'INR';
  const hasTrades = (summary?.totalTrades || 0) > 0;
  const winLossDonut = analytics?.charts.winVsLossDonut || [];

  return (
    <div className="space-y-6">
      {/* 1. Dashboard Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                {nowText}
              </span>
              {overview?.marketStatus && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        overview.marketStatus.indianEquities === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    NSE/BSE: {overview.marketStatus.indianEquities}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        overview.marketStatus.globalGoldFx === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    Gold/FX: {overview.marketStatus.globalGoldFx}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Crypto: 24/7
                  </span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Real-time market telemetry, separated trading performance analytics, and pre-trade AI risk intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {overview?.marketStatus && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono tabular-nums">
                <Wifi
                  className={`w-3.5 h-3.5 ${
                    overview.marketStatus.connectionStatus === 'CONNECTED'
                      ? 'text-emerald-500'
                      : overview.marketStatus.connectionStatus === 'DEGRADED'
                        ? 'text-amber-500'
                        : 'text-red-500'
                  }`}
                />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">
                  Feeds {overview.marketStatus.connectedFeeds}/{overview.marketStatus.totalFeeds}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                loadOverview();
                loadChart(selectedSymbol, chartTimeframe);
                loadAnalytics();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
              Refresh All
            </button>
            <button
              type="button"
              onClick={() => onNavigate('paper')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <CandlestickChart className="w-3.5 h-3.5" />
              Open Paper Trading
            </button>
          </div>
        </div>
      </div>

      {overviewError && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          {overviewError}
        </div>
      )}

      {/* 2. Six Market Overview Cards (NIFTY 50, BANK NIFTY, SENSEX, Gold, BTC, ETH) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Live Market Overview</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any market card to load its interactive candlestick chart below.
            </p>
          </div>
          {overview?.marketPulse && (
            <div className="text-xs font-medium text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              Pulse: <span className="font-bold text-slate-900 dark:text-white">{overview.marketPulse.sentiment}</span> · Avg ATR{' '}
              {overview.marketPulse.averageAtrPct != null ? `${overview.marketPulse.averageAtrPct}%` : '—'}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {loadingOverview && !overview
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] animate-pulse"
                />
              ))
            : (overview?.marketCards || []).map((card) => {
                const isUp = (card.changePercent ?? 0) >= 0;
                const isSelected = selectedSymbol === card.symbol;
                return (
                  <button
                    key={card.symbol}
                    type="button"
                    onClick={() => handleClickMarketCard(card)}
                    className={`text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-2 bg-white dark:bg-[#111827] ${
                      isSelected
                        ? 'border-sky-500 ring-1 ring-sky-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {card.shortLabel || card.displayName}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {card.exchange || card.category} · {card.quoteCurrency || 'USD'}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-bold shrink-0 ${
                          card.trend === 'Bullish'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : card.trend === 'Bearish'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {card.trend === 'Bullish' ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : card.trend === 'Bearish' ? (
                          <TrendingDown className="w-3 h-3" />
                        ) : null}
                        {card.trend}
                      </span>
                    </div>

                    <div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {fmtPrice(card.price, card.quoteCurrency)}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums font-semibold ${
                          card.changePercent == null
                            ? 'text-slate-400'
                            : isUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {card.change != null ? `${card.change >= 0 ? '+' : ''}${card.change.toFixed(2)}` : '—'}{' '}
                        ({card.changePercent != null ? `${isUp ? '+' : ''}${card.changePercent.toFixed(2)}%` : '—'})
                      </div>
                    </div>

                    <MiniSparkline data={card.sparkline} positive={isUp} />

                    <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="truncate">{card.feedType || 'DELAYED'}</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {card.lastUpdated ? new Date(card.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </span>
                    </div>
                  </button>
                );
              })}
        </div>
      </div>

      {/* 3. Main Interactive Market Performance Chart */}
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white mr-1">Market Chart:</span>
            {ASSET_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => handleSelectCategory(grp)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  chartCategory === grp
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {grp}
              </button>
            ))}

            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="ml-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            >
              {categoryInstruments.map((inst) => (
                <option key={inst.symbol} value={inst.symbol}>
                  {inst.displayName} ({inst.exchange} · {inst.quoteCurrency})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('market')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              Deep AI Market Analysis <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('paper')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              Trade in Paper Simulator <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <LiveCandlestickChart
          chartData={chartData}
          loading={chartLoading}
          error={chartError}
          timeframe={chartTimeframe}
          onTimeframeChange={setChartTimeframe}
          onRefresh={() => loadChart(selectedSymbol, chartTimeframe)}
          autoRefresh={autoRefreshChart}
          onToggleAutoRefresh={setAutoRefreshChart}
          height={400}
        />
      </div>

      {/* 4. Trading Performance Summary (11 KPIs + Explicit Source Toggle + Date Filters) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              Active Dataset: {analytics?.sourceLabel || 'Paper Trading Simulator'}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              Trading Performance Summary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paper Trading and Uploaded CSV datasets are strictly separated unless Combined View is explicitly chosen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Explicit Source Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-[#0D1320]">
              {(
                [
                  { id: 'paper', label: 'Paper Trading' },
                  { id: 'csv', label: 'Uploaded CSV' },
                  { id: 'combined', label: 'Combined View' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setDataSource(src.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    dataSource === src.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            {/* Date Filter */}
            <div className="flex flex-wrap items-center gap-1">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDateRange(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    dateRange === opt.id
                      ? 'bg-slate-900 dark:bg-slate-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-50 dark:bg-[#0D1320] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Custom Range:</span>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
            />
          </div>
        )}

        {/* 11 Performance KPI Cards */}
        <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 ${loadingAnalytics ? 'opacity-70' : ''}`}>
          <KpiTile label="Total Trades" value={String(summary?.totalTrades ?? 0)} />
          <KpiTile
            label="Winning Trades"
            value={String(summary?.winningTrades ?? 0)}
            tone="positive"
          />
          <KpiTile
            label="Losing Trades"
            value={String(summary?.losingTrades ?? 0)}
            tone="negative"
          />
          <KpiTile
            label="Win Rate"
            value={`${(summary?.winRatePct ?? 0).toFixed(1)}%`}
            tone={(summary?.winRatePct ?? 0) >= 50 ? 'positive' : 'neutral'}
          />
          <KpiTile
            label="Total Profit"
            value={fmtMoney(summary?.totalProfit ?? 0, ccy, true)}
            tone="positive"
          />
          <KpiTile
            label="Total Loss"
            value={fmtMoney(-(summary?.totalLoss ?? 0), ccy, true)}
            tone="negative"
          />
          <KpiTile
            label="Net P&L"
            value={fmtMoney(summary?.netPnl ?? 0, ccy, true)}
            tone={(summary?.netPnl ?? 0) > 0 ? 'positive' : (summary?.netPnl ?? 0) < 0 ? 'negative' : 'neutral'}
          />
          <KpiTile
            label="Avg Profit / Trade"
            value={fmtMoney(summary?.avgProfit ?? 0, ccy, true)}
            tone="positive"
          />
          <KpiTile
            label="Avg Loss / Trade"
            value={fmtMoney(-(summary?.avgLoss ?? 0), ccy, true)}
            tone="negative"
          />
          <KpiTile
            label="Profit Factor"
            value={summary?.profitFactor != null ? summary.profitFactor.toFixed(2) : '—'}
            tone={summary?.profitFactor != null && summary.profitFactor >= 1.2 ? 'positive' : 'neutral'}
          />
          <KpiTile
            label="Max Drawdown"
            value={fmtMoney(-(summary?.maxDrawdown ?? 0), ccy, true)}
            tone={(summary?.maxDrawdown ?? 0) > 0 ? 'negative' : 'neutral'}
          />
          <KpiTile
            label="Current Equity"
            value={fmtMoney(summary?.currentEquity ?? 0, ccy, false)}
            tone="neutral"
          />
        </div>
      </div>

      {/* 5. Ten Interactive Financial Analytics Graphs (A–J) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Interactive Financial Analytics Suite (10 Charts)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All 10 graphs reflect live market feeds, saved risk audits, and your selected trading dataset ({analytics?.sourceLabel || 'Paper Trading'}).
            </p>
          </div>
          {!hasTrades && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('paper')}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
              >
                Place Virtual Trade
              </button>
              <button
                type="button"
                onClick={() => onNavigate('csv')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500 whitespace-nowrap"
              >
                Upload CSV History
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Graph A: Cumulative P&L Line Chart */}
          <ChartPanel title="A. Cumulative Profit & Loss" subtitle={`Running realized net P&L (${ccy})`}>
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <LineChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="cumulativePnl" name="Cumulative P&L" stroke="#0EA5E9" strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Complete virtual trades in Paper Trading or upload a CSV log to plot cumulative P&L." />
            )}
          </ChartPanel>

          {/* Graph B: Daily P&L Bar Chart */}
          <ChartPanel title="B. Daily Profit & Loss" subtitle="Green profit days vs red loss days">
            {analytics && analytics.charts.dailyPnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.dailyPnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Daily P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.dailyPnl.map((d, i) => (
                      <Cell key={i} fill={d.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="No daily P&L records in the selected dataset and date window." />
            )}
          </ChartPanel>

          {/* Graph C: Monthly P&L Bar Chart */}
          <ChartPanel title="C. Monthly Profit & Loss" subtitle="Monthly net performance breakdown">
            {analytics && analytics.charts.monthlyPnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.monthlyPnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Monthly P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.monthlyPnl.map((m, i) => (
                      <Cell key={i} fill={m.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Monthly P&L aggregates appear once closed trades exist." />
            )}
          </ChartPanel>

          {/* Graph D: Winning vs Losing Donut Chart */}
          <ChartPanel title="D. Winning vs Losing Trades" subtitle="Trade outcome distribution across closed trades">
            {winLossDonut.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={235}>
                <PieChart>
                  <Pie
                    data={winLossDonut}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {winLossDonut.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.name.toLowerCase().includes('win')
                            ? '#10B981'
                            : entry.name.toLowerCase().includes('los')
                              ? '#EF4444'
                              : '#64748B'
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Win/Loss ratio populates automatically after closing trades." />
            )}
          </ChartPanel>

          {/* Graph E: Asset-Wise Performance */}
          <ChartPanel title="E. Asset-Wise Performance" subtitle="Net P&L contribution per traded instrument">
            {analytics && analytics.charts.assetWisePerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.assetWisePerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Net P&L" radius={[3, 3, 0, 0]}>
                    {analytics.charts.assetWisePerformance.map((a, i) => (
                      <Cell key={i} fill={a.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Trade across instruments in Paper Trading or CSV upload to compare performance." />
            )}
          </ChartPanel>

          {/* Graph F: Account Equity Curve */}
          <ChartPanel title="F. Account Equity Curve" subtitle={`Capital growth trajectory from starting balance (${ccy})`}>
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <AreaChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={64} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="equity" name="Equity" stroke="#10B981" fill="#10B981" fillOpacity={0.14} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Equity curve tracks your virtual or uploaded account balance after each trade." />
            )}
          </ChartPanel>

          {/* Graph G: Historical Drawdown Area Chart */}
          <ChartPanel title="G. Historical Drawdown" subtitle="Peak-to-trough capital decline over time">
            {analytics && analytics.charts.cumulativePnl.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <AreaChart data={analytics.charts.cumulativePnl}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={58} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Drawdown visualization requires at least one closed trade." />
            )}
          </ChartPanel>

          {/* Graph H: Risk Score History Line Chart */}
          <ChartPanel title="H. Risk Score History (0–100)" subtitle="Historical pre-trade AI risk scores across saved audits">
            {analytics && analytics.charts.riskScoreHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <LineChart data={analytics.charts.riskScoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <ReferenceLine y={60} stroke="#EA580C" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="score" name="Risk Score" stroke="#F59E0B" strokeWidth={2.2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[235px] flex flex-col items-center justify-center text-center px-6 gap-2.5 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Run a pre-trade audit in AI Risk Detection to track your risk score history.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('risk')}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                >
                  Run AI Risk Audit
                </button>
              </div>
            )}
          </ChartPanel>

          {/* Graph I: Market Volatility Comparison (Real ATR %) */}
          <ChartPanel title="I. Live Market Volatility (ATR %)" subtitle="Real 14-period ATR volatility across tracked benchmark markets">
            {analytics && analytics.charts.marketVolatility.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.marketVolatility}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} unit="%" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="volatilityPct" name="ATR Volatility %" radius={[3, 3, 0, 0]}>
                    {analytics.charts.marketVolatility.map((v, i) => (
                      <Cell
                        key={i}
                        fill={v.volatilityPct >= 2.5 ? '#EF4444' : v.volatilityPct >= 1.2 ? '#F59E0B' : '#0EA5E9'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[235px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                Live market volatility metrics are loading from market feeds...
              </div>
            )}
          </ChartPanel>

          {/* Graph J: Trading Activity Over Time */}
          <ChartPanel title="J. Trading Activity Over Time" subtitle="Number of trades executed per trading session date">
            {analytics && analytics.charts.tradingActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={235}>
                <BarChart data={analytics.charts.tradingActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={14} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="trades" name="Trades Executed" fill="#8B5CF6" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyAnalyticsState onNavigate={onNavigate} message="Trade frequency bars populate as you log paper or CSV trades." />
            )}
          </ChartPanel>
        </div>
      </div>

      {/* 6. AI Financial Insights Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-500" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Trading &amp; Risk Intelligence Insights
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grounded strictly in your current {analytics?.sourceLabel || 'Paper Trading'} metrics, risk history, and live market volatility.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadAiInsights(dataSource)}
            disabled={loadingInsights}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 disabled:opacity-60 whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingInsights ? 'animate-spin' : ''}`} />
            Regenerate Insights
          </button>
        </div>

        {insightsMeta.aiError && (
          <div className="text-[11px] text-amber-600 dark:text-amber-400">
            Deterministic quantitative insights displayed ({insightsMeta.aiError}).
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loadingInsights && insights.length === 0
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] animate-pulse"
                />
              ))
            : insights.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1320] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.severity === 'CRITICAL' || item.severity === 'WARNING' ? (
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 ${
                            item.severity === 'CRITICAL' ? 'text-red-500' : 'text-amber-500'
                          }`}
                        />
                      ) : item.severity === 'POSITIVE' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Info className="w-4 h-4 shrink-0 text-sky-500" />
                      )}
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</h3>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.evidence}</p>
                  <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    Action: {item.recommendation}
                  </div>
                </div>
              ))}
        </div>
      </div>

      {/* 7. Quick Access to Core Analytical Modules & Latest Saved Reports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ModuleQuickCard
          icon={<Activity className="w-4 h-4 text-sky-500" />}
          title="AI Market Analysis"
          count={`${overview?.counts.marketCount ?? 0} saved`}
          latestText={
            overview?.latestMarket
              ? `${overview.latestMarket.display_name} (${overview.latestMarket.timeframe}) — ${overview.latestMarket.verdict} (${overview.latestMarket.methodology_score}/100)`
              : 'No market analysis generated yet.'
          }
          primaryLabel="Open Market Analysis"
          onPrimary={() => onNavigate('market')}
          onOpenLatest={
            overview?.latestMarket ? () => onOpenSavedReport('market', overview.latestMarket!.id) : undefined
          }
        />
        <ModuleQuickCard
          icon={<ShieldAlert className="w-4 h-4 text-orange-500" />}
          title="AI Risk Detection"
          count={`${overview?.counts.riskCount ?? 0} saved`}
          latestText={
            overview?.latestRisk
              ? `${overview.latestRisk.symbol} (${overview.latestRisk.direction}) — ${overview.latestRisk.overall_score}/100 (${overview.latestRisk.risk_category})`
              : 'No pre-trade risk audit run yet.'
          }
          primaryLabel="Open Risk Detection"
          onPrimary={() => onNavigate('risk')}
          onOpenLatest={
            overview?.latestRisk ? () => onOpenSavedReport('risk', overview.latestRisk!.id) : undefined
          }
        />
        <ModuleQuickCard
          icon={<FileSpreadsheet className="w-4 h-4 text-emerald-500" />}
          title="CSV Trading Analysis"
          count={`${overview?.counts.csvCount ?? 0} uploads`}
          latestText={
            overview?.latestCsv
              ? `${overview.latestCsv.file_name} — ${overview.latestCsv.total_trades} trades (${overview.latestCsv.win_rate_pct.toFixed(1)}% WR)`
              : 'No trade history CSV uploaded yet.'
          }
          primaryLabel="Upload / Analyze CSV"
          onPrimary={() => onNavigate('csv')}
          onOpenLatest={
            overview?.latestCsv ? () => onOpenSavedReport('csv', overview.latestCsv!.id) : undefined
          }
        />
      </div>
    </div>
  );
};

const KpiTile: React.FC<{ label: string; value: string; tone?: 'positive' | 'negative' | 'neutral' }> = ({
  label,
  value,
  tone = 'neutral',
}) => {
  const toneClass =
    tone === 'positive'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'negative'
        ? 'text-red-600 dark:text-red-400'
        : 'text-slate-900 dark:text-white';
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#0D1320] p-3 space-y-1">
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{label}</div>
      <div className={`text-sm font-bold font-mono tabular-nums truncate ${toneClass}`}>{value}</div>
    </div>
  );
};

const ChartPanel: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
    <div>
      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </div>
);

const EmptyAnalyticsState: React.FC<{ message: string; onNavigate: (tab: ActiveTab) => void }> = ({
  message,
  onNavigate,
}) => (
  <div className="h-[235px] flex flex-col items-center justify-center text-center px-6 gap-2.5 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">{message}</p>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onNavigate('paper')}
        className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-[11px] font-semibold text-white"
      >
        Paper Trading
      </button>
      <button
        type="button"
        onClick={() => onNavigate('csv')}
        className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
      >
        Upload CSV
      </button>
    </div>
  </div>
);

const ModuleQuickCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  count: string;
  latestText: string;
  primaryLabel: string;
  onPrimary: () => void;
  onOpenLatest?: () => void;
}> = ({ icon, title, count, latestText, primaryLabel, onPrimary, onOpenLatest }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col justify-between gap-3">
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{count}</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{latestText}</p>
    </div>
    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
      <button
        type="button"
        onClick={onPrimary}
        className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
      >
        {primaryLabel} <ArrowRight className="w-3.5 h-3.5" />
      </button>
      {onOpenLatest && (
        <button
          type="button"
          onClick={onOpenLatest}
          className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        >
          Open Latest
        </button>
      )}
    </div>
  </div>
);
```

---
## File: `src/components/MarketAnalysisView.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  ShieldAlert,
  ExternalLink,
  AlertTriangle,
  Activity,
  Globe,
  Newspaper,
  BarChart3,
  CandlestickChart,
  PlayCircle,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportMarketReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { MarketSimulatorPanel } from './MarketSimulatorPanel';
import type {
  AssetGroup,
  ChartDataResponse,
  InstrumentOption,
  MarketAnalysisReport,
} from '../types';

interface MarketAnalysisViewProps {
  initialReport?: MarketAnalysisReport | null;
  onSendToRiskChecker: (preset: {
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  }) => void;
}

type LayerTab = 'technical' | 'flow' | 'news' | 'macro';
type WorkspaceMode = 'analysis' | 'simulator';

const ASSET_GROUPS: AssetGroup[] = ['Forex', 'Stocks', 'Gold', 'Crypto'];

const DEFAULT_SYMBOL_BY_GROUP: Record<AssetGroup, string> = {
  Forex: 'EURUSD=X',
  Stocks: '^NSEI',
  Gold: 'GC=F',
  Crypto: 'BTC-USD',
};

export const MarketAnalysisView: React.FC<MarketAnalysisViewProps> = ({
  initialReport,
  onSendToRiskChecker,
}) => {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('analysis');
  const [activeGroup, setActiveGroup] = useState<AssetGroup>('Forex');
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState('EURUSD=X');
  const [timeframe, setTimeframe] = useState('1h');
  const [showDropdown, setShowDropdown] = useState(false);

  // Live candlestick chart state (auto-loads on asset/timeframe switch)
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [autoRefreshChart, setAutoRefreshChart] = useState(false);

  // 4-Layer AI Report state
  const [report, setReport] = useState<MarketAnalysisReport | null>(initialReport || null);
  const [activeLayer, setActiveLayer] = useState<LayerTab>('technical');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      setSelectedSymbol(initialReport.symbol);
      if (initialReport.assetGroup) setActiveGroup(initialReport.assetGroup);
      setTimeframe(initialReport.timeframe || '1d');
    }
  }, [initialReport]);

  const fetchLiveChart = useCallback(async (sym: string, tf: string) => {
    if (!sym.trim()) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const data = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(data);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to fetch market chart.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveChart(selectedSymbol, timeframe);
  }, [selectedSymbol, timeframe, fetchLiveChart]);

  const groupInstruments = useMemo(
    () => instruments.filter((i) => i.assetGroup === activeGroup),
    [instruments, activeGroup]
  );

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return instruments;
    return instruments.filter(
      (item) =>
        item.displayName.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.assetGroup.toLowerCase().includes(q)
    );
  }, [instruments, searchQuery]);

  const selectAsset = (sym: string, group?: AssetGroup, label?: string) => {
    setSelectedSymbol(sym);
    if (group) setActiveGroup(group);
    setSearchQuery(label || '');
    setShowDropdown(false);
  };

  const runAnalysis = async (symOverride?: string, tfOverride?: string) => {
    const sym = (symOverride || selectedSymbol).trim();
    const tf = tfOverride || timeframe;
    if (!sym) return;
    setLoading(true);
    setError(null);
    setShowDropdown(false);
    try {
      const data = await apiRequest<{ report: MarketAnalysisReport }>('/api/market/analyze', {
        method: 'POST',
        body: { symbol: sym, timeframe: tf },
      });
      setReport(data.report);
      // Sync live chart directly from the fresh analysis payload
      setChartData({
        symbol: data.report.symbol,
        displayName: data.report.displayName,
        assetGroup: data.report.assetGroup || activeGroup,
        category: data.report.category,
        quoteCurrency: data.report.quoteCurrency || 'USD',
        exchange: data.report.dataSource,
        timeframe: data.report.timeframe,
        dataSource: data.report.dataSource,
        dataStatus: data.report.dataStatus,
        feedType: data.report.feedType || 'DELAYED',
        lastUpdated: data.report.lastUpdated,
        candles: data.report.candles,
        technical: data.report.technical,
        marketFlow: data.report.marketFlow,
        riskHighlights: data.report.riskHighlights || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze selected instrument.');
    } finally {
      setLoading(false);
    }
  };

  const reportMatchesActiveAsset =
    report && report.symbol.toUpperCase() === (chartData?.symbol || selectedSymbol).toUpperCase();

  const aiSignalMarkers: ChartSignalMarker[] = useMemo(() => {
    if (!reportMatchesActiveAsset || !report || !chartData || chartData.candles.length === 0) return [];
    const lastBar = chartData.candles[chartData.candles.length - 1];
    return [
      {
        timeSec: lastBar.timeSec,
        side:
          report.aiVerdict.verdict === 'LONG'
            ? 'AI_LONG'
            : report.aiVerdict.verdict === 'SHORT'
              ? 'AI_SHORT'
              : 'AI_WAIT',
        label: `AI ${report.aiVerdict.verdict} (${report.aiVerdict.methodologyScore}/100)`,
      },
    ];
  }, [reportMatchesActiveAsset, report, chartData]);

  const verdictColor =
    report?.aiVerdict.verdict === 'LONG'
      ? 'text-emerald-600 dark:text-emerald-400'
      : report?.aiVerdict.verdict === 'SHORT'
        ? 'text-red-600 dark:text-red-400'
        : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="space-y-6">
      {/* Page Title & Mode Switcher */}
      <div className="flex flex-col gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI Financial Market Analysis
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Multi-asset live candlestick charts (Forex, Stocks, Gold &amp; Crypto), 4-layer AI market intelligence, and live paper trading simulation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setWorkspaceMode('analysis')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  workspaceMode === 'analysis'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <CandlestickChart className="w-3.5 h-3.5 text-sky-500" />
                Live Chart &amp; AI Analysis
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('simulator')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  workspaceMode === 'simulator'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Live Market Simulator
              </button>
            </div>

            {workspaceMode === 'analysis' && report && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onSendToRiskChecker({
                      symbol: report.symbol,
                      direction: report.aiVerdict.verdict === 'SHORT' ? 'SELL' : 'BUY',
                      entryPrice: report.aiVerdict.potentialEntry,
                      stopLoss: report.aiVerdict.potentialStopLoss,
                      takeProfit: report.aiVerdict.target1,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-500" />
                  Audit in Risk Engine
                </button>
                <button
                  type="button"
                  onClick={() => exportMarketReportPdf(report)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export PDF
                </button>
              </>
            )}
          </div>
        </div>

        {/* Universal Multi-Asset Selector (Forex | Stocks | Gold | Crypto) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            {/* Asset Class Tabs */}
            <div className="lg:col-span-5 flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {ASSET_GROUPS.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => {
                    setActiveGroup(grp);
                    const defSym = DEFAULT_SYMBOL_BY_GROUP[grp];
                    setSelectedSymbol(defSym);
                    setSearchQuery('');
                  }}
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeGroup === grp
                      ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            {/* Universal Search Dropdown */}
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery || selectedSymbol}
                onFocus={() => {
                  setSearchQuery('');
                  setShowDropdown(true);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedSymbol(e.target.value);
                  setShowDropdown(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setShowDropdown(false);
                    fetchLiveChart(searchQuery || selectedSymbol, timeframe);
                  }
                }}
                placeholder="Search Forex, NIFTY 50, RELIANCE.NS, Gold (GC=F/GOLDBEES.NS), BTC, ETH..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
              />
              {showDropdown && (
                <div className="absolute z-40 mt-1.5 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-lg">
                  {filteredInstruments.length > 0 ? (
                    filteredInstruments.map((inst) => (
                      <button
                        key={inst.symbol}
                        type="button"
                        onClick={() => selectAsset(inst.symbol, inst.assetGroup, inst.displayName)}
                        className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 text-xs border-b border-slate-100 dark:border-slate-800/60 last:border-0"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">{inst.displayName}</span>
                          <span className="ml-2 font-mono text-[11px] text-slate-500">{inst.symbol}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {inst.category} · {inst.quoteCurrency}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      Press Enter to query symbol &ldquo;{searchQuery.toUpperCase()}&rdquo; (e.g., RELIANCE.NS, BTC-USD, GC=F, EUR/USD).
                    </div>
                  )}
                </div>
              )}
            </div>

            {workspaceMode === 'analysis' ? (
              <div className="lg:col-span-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runAnalysis()}
                  className="w-full px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  {loading ? 'Analyzing 4 Layers...' : 'Run 4-Layer AI'}
                </button>
              </div>
            ) : (
              <div className="lg:col-span-2 text-right text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                Active Sim Asset: <strong className="text-slate-900 dark:text-white">{selectedSymbol}</strong>
              </div>
            )}
          </div>

          {/* Quick Asset Pills for Selected Asset Class */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
              {activeGroup} Instruments:
            </span>
            {groupInstruments.map((inst) => {
              const isSelected = selectedSymbol.toUpperCase() === inst.symbol.toUpperCase();
              return (
                <button
                  key={inst.symbol}
                  type="button"
                  onClick={() => selectAsset(inst.symbol, inst.assetGroup, inst.displayName)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={`${inst.displayName} (${inst.symbol}) · Quote: ${inst.quoteCurrency} · Exchange: ${inst.exchange}`}
                >
                  {inst.displayName}
                  <span className="ml-1 text-[10px] opacity-70">{inst.quoteCurrency}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODE B: LIVE MARKET SIMULATOR (PAPER TRADING) */}
      {workspaceMode === 'simulator' && (
        <MarketSimulatorPanel
          selectedSymbol={selectedSymbol}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          chartData={chartData}
          chartLoading={chartLoading}
          chartError={chartError}
          onRefreshChart={() => fetchLiveChart(selectedSymbol, timeframe)}
        />
      )}

      {/* MODE A: LIVE CANDLESTICK CHART + 4-LAYER AI MARKET ANALYSIS */}
      {workspaceMode === 'analysis' && (
        <div className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Always-On Interactive Live Candlestick Chart */}
          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={(tf) => setTimeframe(tf)}
            onRefresh={() => fetchLiveChart(selectedSymbol, timeframe)}
            autoRefresh={autoRefreshChart}
            onToggleAutoRefresh={setAutoRefreshChart}
            tradeOverlay={
              reportMatchesActiveAsset && report
                ? {
                    entryPrice: report.aiVerdict.potentialEntry,
                    stopLoss: report.aiVerdict.potentialStopLoss,
                    takeProfit: report.aiVerdict.target1,
                    direction: report.aiVerdict.verdict === 'SHORT' ? 'SELL' : 'BUY',
                    labelPrefix: 'AI ',
                  }
                : null
            }
            signalMarkers={aiSignalMarkers}
            height={420}
          />

          {loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center space-y-3">
              <div className="inline-block w-7 h-7 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Running 4-Layer AI Market Analysis for {chartData?.displayName || selectedSymbol}...
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Combining real OHLCV technical indicators, market flow, grounded news sentiment, and macroeconomic policy.
              </p>
            </div>
          )}

          {!loading && !report && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Generate 4-Layer AI Institutional Intelligence Report
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Run Technical, Market Flow, Grounded News Sentiment, and Central Bank Macro analysis on{' '}
                  <strong>{chartData?.displayName || selectedSymbol}</strong> to plot AI Entry, Stop-Loss, and Targets directly onto the chart above.
                </p>
              </div>
              <button
                type="button"
                onClick={() => runAnalysis(selectedSymbol, timeframe)}
                className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                Analyze {chartData?.displayName || selectedSymbol} ({timeframe})
              </button>
            </div>
          )}

          {/* Full 4-Layer AI Report */}
          {!loading && report && (
            <div className="space-y-6">
              {report.aiVerdict.aiError && (
                <div className="rounded-lg border border-amber-300 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
                  <strong>AI Layer Notice:</strong> {report.aiVerdict.aiError} Quantitative technical indicators and ATR levels below remain computed from real market candles.
                </div>
              )}

              {/* Top Verdict + Trade Levels Summary Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Combined AI Analytical Verdict · {report.displayName} ({report.timeframe})
                    </div>
                    <div className="flex items-baseline gap-4">
                      <span className={`text-4xl font-extrabold tracking-tight ${verdictColor}`}>
                        {report.aiVerdict.verdict}
                      </span>
                      <div className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        <div>{report.technical.currentPrice}</div>
                        <div
                          className={
                            report.technical.priceChangePercent >= 0
                              ? 'text-emerald-600 dark:text-emerald-400 text-xs'
                              : 'text-red-600 dark:text-red-400 text-xs'
                          }
                        >
                          {report.technical.priceChangePercent >= 0 ? '+' : ''}
                          {report.technical.priceChangePercent}%
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span>Direction: <strong className="text-slate-900 dark:text-slate-200">{report.aiVerdict.marketDirection}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Trend: <strong className="text-slate-900 dark:text-slate-200">{report.aiVerdict.trendStrength}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>News: <strong className="text-slate-900 dark:text-slate-200">{report.newsSentiment.overallSentiment}</strong></span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">AI Market Explanation</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {report.aiVerdict.explanation}
                    </p>
                  </div>

                  <div className="lg:col-span-3 space-y-2 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-6">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Weighted Confluence Score</div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {report.aiVerdict.methodologyScore}/100
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5 font-mono tabular-nums">
                      <div>Tech: {report.aiVerdict.methodologyBreakdown.technicalWeight} · Flow: {report.aiVerdict.methodologyBreakdown.flowWeight}</div>
                      <div>News: {report.aiVerdict.methodologyBreakdown.sentimentWeight} · Macro: {report.aiVerdict.methodologyBreakdown.macroWeight}</div>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {report.aiVerdict.methodologyBreakdown.formulaNote}
                    </p>
                  </div>
                </div>

                {/* Potential Entry, Stop-Loss, Targets & R:R */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Potential Entry</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {report.aiVerdict.potentialEntry}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Potential Stop-Loss</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                      {report.aiVerdict.potentialStopLoss}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Target 1 (2x ATR)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {report.aiVerdict.target1}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Target 2 (3.2x ATR)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {report.aiVerdict.target2}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Risk-Reward (T1)</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {report.aiVerdict.riskRewardRatio}
                    </div>
                  </div>
                </div>

                {report.aiVerdict.reasoningFactors.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Why the AI Generated This Analysis
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      {report.aiVerdict.reasoningFactors.map((factor, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sky-500 font-bold">·</span>
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Four-Layer Intelligence Tabs */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
                <div className="flex items-center gap-1 p-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto bg-slate-50/60 dark:bg-slate-900/40">
                  {[
                    { id: 'technical' as const, label: '01. Technical Analysis', icon: BarChart3 },
                    { id: 'flow' as const, label: '02. Market Flow Analysis', icon: Activity },
                    { id: 'news' as const, label: '03. News & Sentiment', icon: Newspaper },
                    { id: 'macro' as const, label: '04. Macroeconomic Analysis', icon: Globe },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveLayer(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          activeLayer === tab.id
                            ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-6">
                  {activeLayer === 'technical' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                        <MetricCell label="RSI (14)" value={report.technical.rsi14 != null ? String(report.technical.rsi14) : 'N/A'} sub={report.technical.rsiState} />
                        <MetricCell label="MACD (12,26,9)" value={report.technical.macd.crossover} sub={`Hist: ${report.technical.macd.histogram ?? 'N/A'}`} />
                        <MetricCell label="EMA 20 / EMA 50" value={`${report.technical.ema20 ?? 'N/A'} / ${report.technical.ema50 ?? 'N/A'}`} sub={`EMA 200: ${report.technical.ema200 ?? 'N/A'}`} />
                        <MetricCell label="SMA 20 / SMA 50" value={`${report.technical.sma20 ?? 'N/A'} / ${report.technical.sma50 ?? 'N/A'}`} sub={report.technical.trendDirection} />
                        <MetricCell label="Bollinger Bands" value={report.technical.bollinger.position} sub={`Width: ${report.technical.bollinger.bandwidthPct ?? 'N/A'}%`} />
                        <MetricCell label="ATR (14) Volatility" value={`${report.technical.atr14 ?? 'N/A'} (${report.technical.atrPct ?? 'N/A'}%)`} sub={`Ann. Vol: ${report.technical.annualizedVolatilityPct ?? 'N/A'}%`} />
                        <MetricCell label="VWAP" value={report.technical.vwap != null ? String(report.technical.vwap) : 'Unavailable'} sub={report.technical.vwapNote} />
                        <MetricCell label="Support / Resistance" value={`S1 ${report.technical.supportLevels[0] ?? 'N/A'} · R1 ${report.technical.resistanceLevels[0] ?? 'N/A'}`} sub={`S2 ${report.technical.supportLevels[1] ?? 'N/A'} · R2 ${report.technical.resistanceLevels[1] ?? 'N/A'}`} />
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Detected Candlestick &amp; Price Action Patterns
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
                          {report.technical.candlestickPatterns.map((p, idx) => (
                            <span key={idx}>• {p}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeLayer === 'flow' && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                            Buying Pressure: {report.marketFlow.buyingPressurePct}%
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{report.marketFlow.pressureLabel}</span>
                          <span className="text-red-600 dark:text-red-400 font-mono tabular-nums">
                            Selling Pressure: {report.marketFlow.sellingPressurePct}%
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                          <div className="bg-emerald-500 transition-all" style={{ width: `${report.marketFlow.buyingPressurePct}%` }} />
                          <div className="bg-red-500 transition-all" style={{ width: `${report.marketFlow.sellingPressurePct}%` }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Volume &amp; Unusual Activity</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {report.marketFlow.volumeAvailable
                              ? report.marketFlow.unusualVolumeDetected
                                ? 'Unusual Volume Spike Detected'
                                : 'Normal Volume Participation'
                              : 'Centralized Volume Unavailable (OTC FX)'}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.marketFlow.unusualVolumeNote}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Liquidity Profile</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {report.marketFlow.liquidityStatus}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.technical.spreadNote || 'Always confirm live broker bid-ask spreads during rollover or high-impact releases.'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Institutional Order-Flow Disclosure</div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {report.marketFlow.institutionalDataNote}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeLayer === 'news' && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Overall News Sentiment:{' '}
                          <strong className="text-slate-900 dark:text-white">{report.newsSentiment.overallSentiment}</strong>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {report.newsSentiment.summary}
                        </p>
                      </div>

                      {report.newsSentiment.headlines.length > 0 && (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                          {report.newsSentiment.headlines.map((item, idx) => (
                            <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-400">{item.note}</p>
                              </div>
                              <span
                                className={`text-xs font-semibold shrink-0 ${
                                  item.impact === 'Positive'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : item.impact === 'Negative'
                                      ? 'text-red-600 dark:text-red-400'
                                      : 'text-slate-500'
                                }`}
                              >
                                {item.impact}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {report.newsSentiment.newsRisks.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">News-Related Market Risks</div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                            {report.newsSentiment.newsRisks.map((risk, idx) => (
                              <li key={idx}>• {risk}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {report.newsSentiment.sources.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Grounded News Sources</div>
                          <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {report.newsSentiment.sources.map((src, idx) => (
                              <a
                                key={idx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline"
                              >
                                <span>{src.title}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeLayer === 'macro' && (
                    <div className="space-y-6">
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {report.macroAnalysis.summary}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Central Bank Stance</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.centralBankStance}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Inflation &amp; CPI Outlook</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.inflationOutlook}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Interest Rate Differentials</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.interestRateDifferential}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Global Market Trends</div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            {report.macroAnalysis.globalTrends}
                          </p>
                        </div>
                      </div>
                      {report.macroAnalysis.upcomingEvents.length > 0 && (
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Key Upcoming Economic Catalysts</div>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                            {report.macroAnalysis.upcomingEvents.map((ev, idx) => (
                              <li key={idx}>• {ev}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MetricCell: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="space-y-1">
    <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">{value}</div>
    <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{sub}</div>
  </div>
);
```

---
## File: `src/components/LiveCandlestickChart.tsx`

```tsx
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
```

---
## File: `src/components/MarketSimulatorPanel.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RefreshCw,
  Plus,
  X,
  Check,
  Edit3,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { PnlAnalyticsPanel, type DateRangePreset } from './PnlAnalyticsPanel';
import type {
  ChartDataResponse,
  SimOrderRecord,
  SimSessionSnapshot,
  SimSessionSummary,
} from '../types';

interface MarketSimulatorPanelProps {
  selectedSymbol: string;
  timeframe: string;
  onTimeframeChange: (tf: string) => void;
  chartData: ChartDataResponse | null;
  chartLoading: boolean;
  chartError: string | null;
  onRefreshChart: () => void;
}

function fmtInrOrCcy(val: number, currency = 'INR', signed = false): string {
  const sym = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : `${currency} `;
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  return `${sign}${sym}${Math.abs(val).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MarketSimulatorPanel: React.FC<MarketSimulatorPanelProps> = ({
  selectedSymbol,
  timeframe,
  onTimeframeChange,
  chartData,
  chartLoading,
  chartError,
  onRefreshChart,
}) => {
  const [sessions, setSessions] = useState<SimSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<SimSessionSnapshot | null>(null);
  const [loadingSnap, setLoadingSnap] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  // New Session creator
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState('Paper Trading Session');
  const [newStartingBalance, setNewStartingBalance] = useState('100000');

  // Order ticket state
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState('1');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');

  // Inline edit state for open/pending order SL/TP/Limit
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editSl, setEditSl] = useState('');
  const [editTp, setEditTp] = useState('');
  const [editTrigger, setEditTrigger] = useState('');

  // Date filter for P&L Analytics
  const [pnlRange, setPnlRange] = useState<DateRangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const buildRangeQuery = useCallback(
    (r: DateRangePreset, f: string, t: string) => {
      const p = new URLSearchParams();
      p.set('range', r);
      if (r === 'custom') {
        if (f) p.set('from', f);
        if (t) p.set('to', t);
      }
      return p.toString();
    },
    []
  );

  const loadSessionsAndDefault = useCallback(async () => {
    setLoadingSnap(true);
    setError(null);
    try {
      const res = await apiRequest<{ sessions: SimSessionSummary[]; activeSessionId: number }>('/api/sim/sessions');
      setSessions(res.sessions);
      const targetId = activeSessionId || res.activeSessionId;
      setActiveSessionId(targetId);
      const q = buildRangeQuery(pnlRange, customFrom, customTo);
      const snap = await apiRequest<SimSessionSnapshot>(`/api/sim/sessions/${targetId}?${q}`);
      setSnapshot(snap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load paper trading simulation.');
    } finally {
      setLoadingSnap(false);
    }
  }, [activeSessionId, pnlRange, customFrom, customTo, buildRangeQuery]);

  useEffect(() => {
    loadSessionsAndDefault();
  }, [loadSessionsAndDefault]);

  // Pre-fill order price whenever active chart price changes (if user hasn't typed a custom price)
  useEffect(() => {
    if (chartData?.technical.currentPrice) {
      const p = chartData.technical.currentPrice;
      const dec = p < 10 ? 5 : p < 200 ? 3 : 2;
      setEntryPrice(p.toFixed(dec));
    }
  }, [selectedSymbol, chartData?.symbol]);

  const handleSyncNow = useCallback(async () => {
    if (!activeSessionId) return;
    try {
      const q = buildRangeQuery(pnlRange, customFrom, customTo);
      const snap = await apiRequest<SimSessionSnapshot>(`/api/sim/sessions/${activeSessionId}/sync?${q}`, {
        method: 'POST',
      });
      setSnapshot(snap);
      if (snap.triggeredEvents.length > 0) {
        setNotice(snap.triggeredEvents.join(' · '));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Market feed sync failed.');
    }
  }, [activeSessionId, pnlRange, customFrom, customTo, buildRangeQuery]);

  // Periodic sync when active + autoSync enabled
  useEffect(() => {
    if (!autoSync || !activeSessionId || snapshot?.session.status !== 'ACTIVE') return;
    const timer = window.setInterval(() => {
      handleSyncNow();
      onRefreshChart();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoSync, activeSessionId, snapshot?.session.status, handleSyncNow, onRefreshChart]);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const bal = Number(newStartingBalance);
    if (!Number.isFinite(bal) || bal < 1000) {
      setError('Starting virtual balance must be at least ₹1,000.');
      return;
    }
    try {
      const res = await apiRequest<{ session: SimSessionSummary; snapshot: SimSessionSnapshot }>('/api/sim/sessions', {
        method: 'POST',
        body: { name: newSessionName.trim() || 'Paper Trading Session', startingBalance: bal, currency: 'INR' },
      });
      setSessions((prev) => [res.session, ...prev]);
      setActiveSessionId(res.session.id);
      setSnapshot(res.snapshot);
      setShowNewSession(false);
      setNotice(`Created new virtual session "${res.session.name}" with ${fmtInrOrCcy(bal, 'INR')}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create simulation session.');
    }
  };

  const handleTogglePause = async () => {
    if (!snapshot) return;
    const nextStatus = snapshot.session.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/sessions/${snapshot.session.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setSnapshot(res.snapshot);
      setSessions((prev) => prev.map((s) => (s.id === res.snapshot.session.id ? res.snapshot.session : s)));
      setNotice(nextStatus === 'PAUSED' ? 'Simulation paused. Automatic SL/TP and limit triggers are suspended.' : 'Simulation resumed on live market feed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update session status.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSessionId) return;
    setError(null);
    setNotice(null);
    setSubmittingOrder(true);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot; message: string }>(
        `/api/sim/sessions/${activeSessionId}/orders`,
        {
          method: 'POST',
          body: {
            symbol: selectedSymbol,
            side,
            orderType,
            quantity: Number(quantity),
            entryPrice: entryPrice.trim() ? Number(entryPrice) : null,
            stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
            takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          },
        }
      );
      setSnapshot(res.snapshot);
      setNotice(res.message);
      setStopLoss('');
      setTakeProfit('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order placement failed.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleStartEdit = (order: SimOrderRecord) => {
    setEditingOrderId(order.id);
    setEditSl(order.stopLoss != null ? String(order.stopLoss) : '');
    setEditTp(order.takeProfit != null ? String(order.takeProfit) : '');
    setEditTrigger(
      order.orderType === 'LIMIT'
        ? String(order.limitPrice ?? '')
        : order.orderType === 'STOP'
          ? String(order.stopPrice ?? '')
          : ''
    );
  };

  const handleSaveEdit = async (order: SimOrderRecord) => {
    setError(null);
    try {
      const body: Record<string, number | null> = {
        stopLoss: editSl.trim() === '' ? null : Number(editSl),
        takeProfit: editTp.trim() === '' ? null : Number(editTp),
      };
      if (order.status === 'PENDING' && editTrigger.trim() !== '') {
        if (order.orderType === 'LIMIT') body.limitPrice = Number(editTrigger);
        if (order.orderType === 'STOP') body.stopPrice = Number(editTrigger);
      }
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${order.id}`, {
        method: 'PATCH',
        body,
      });
      setSnapshot(res.snapshot);
      setEditingOrderId(null);
      setNotice('Simulated order updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to modify order.');
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    setError(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'DELETE',
      });
      setSnapshot(res.snapshot);
      setNotice('Pending simulated order cancelled.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel order.');
    }
  };

  const handleClosePosition = async (orderId: number) => {
    setError(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot; trade: { netPnl: number } }>(
        `/api/sim/orders/${orderId}/close`,
        { method: 'POST' }
      );
      setSnapshot(res.snapshot);
      setNotice(`Simulated position closed manually (Net P&L: ${fmtInrOrCcy(res.trade.netPnl, snapshot?.session.currency || 'INR', true)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to close simulated position.');
    }
  };

  // Active asset's open position overlay & markers for the chart
  const activeAssetPosition = useMemo(() => {
    if (!snapshot) return null;
    return snapshot.openPositions.find(
      (p) => p.symbol.toUpperCase() === selectedSymbol.toUpperCase()
    ) || null;
  }, [snapshot, selectedSymbol]);

  const simSignalMarkers: ChartSignalMarker[] = useMemo(() => {
    if (!snapshot) return [];
    const list: ChartSignalMarker[] = [];
    for (const p of snapshot.openPositions) {
      if (p.symbol.toUpperCase() === selectedSymbol.toUpperCase() && p.filledAt) {
        list.push({
          timeSec: Math.floor(new Date(p.filledAt).getTime() / 1000),
          side: p.side,
          label: `SIM ${p.side} @ ${p.entryPrice}`,
        });
      }
    }
    for (const t of snapshot.completedTrades.slice(0, 10)) {
      if (t.symbol.toUpperCase() === selectedSymbol.toUpperCase()) {
        list.push({
          timeSec: Math.floor(new Date(t.closedAt).getTime() / 1000),
          side: t.side === 'BUY' ? 'SELL' : 'BUY',
          label: `EXIT (${t.closeReason})`,
        });
      }
    }
    return list;
  }, [snapshot, selectedSymbol]);

  const currentPrice = chartData?.technical.currentPrice ?? null;
  const estNotional = currentPrice && Number(quantity) > 0 ? currentPrice * Number(quantity) : 0;
  const estBrokerage = estNotional > 0 ? Math.min(20, Math.max(2, estNotional * 0.0003)) : 0;
  const estSlippage = estNotional > 0 ? estNotional * 0.00015 : 0;
  const ccy = snapshot?.session.currency || 'INR';

  return (
    <div className="space-y-6">
      {/* Paper Trading Disclosure & Session Controls */}
      <div className="rounded-xl border border-sky-300/70 dark:border-sky-900/70 bg-sky-50/60 dark:bg-sky-950/20 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900 dark:text-white">Simulated Paper Trading Environment (Virtual Money Only):</strong>{' '}
            All orders, brokerage estimates, slippage, and stop-loss / take-profit triggers execute against real market prices using virtual capital. No real funds or broker accounts are connected.
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={activeSessionId ?? ''}
            onChange={(e) => setActiveSessionId(Number(e.target.value))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({fmtInrOrCcy(s.startingBalance, s.currency)})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewSession((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            New Session
          </button>

          {snapshot && (
            <button
              type="button"
              onClick={handleTogglePause}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors ${
                snapshot.session.status === 'ACTIVE'
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {snapshot.session.status === 'ACTIVE' ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause Sim
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Resume Sim
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              handleSyncNow();
              onRefreshChart();
            }}
            disabled={loadingSnap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSnap ? 'animate-spin' : ''}`} />
            Sync Prices
          </button>
        </div>
      </div>

      {/* New Session Inline Form */}
      {showNewSession && (
        <form
          onSubmit={handleCreateSession}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-wrap items-end gap-4"
        >
          <div className="space-y-1 flex-1 min-w-[180px]">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Session Name</label>
            <input
              type="text"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="space-y-1 w-48">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Starting Virtual Balance (₹ INR)
            </label>
            <input
              type="number"
              min="1000"
              step="1000"
              value={newStartingBalance}
              onChange={(e) => setNewStartingBalance(e.target.value)}
              className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
            >
              Create Virtual Account
            </button>
            <button
              type="button"
              onClick={() => setShowNewSession(false)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-600 hover:text-emerald-400">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {snapshot && !snapshot.feedConnected && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>Market Data Feed Disconnected:</strong> {snapshot.feedMessage} Simulation price triggers are safely paused until real quotes return.
          </span>
        </div>
      )}

      {/* 12-Metric Virtual Simulation Dashboard */}
      {snapshot && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <SimMetric label="Virtual Starting Balance" value={fmtInrOrCcy(snapshot.metrics.startingBalance, ccy)} />
          <SimMetric label="Available Virtual Cash" value={fmtInrOrCcy(snapshot.metrics.availableCash, ccy)} />
          <SimMetric
            label="Current Account Equity"
            value={fmtInrOrCcy(snapshot.metrics.currentEquity, ccy)}
            tone={snapshot.metrics.currentEquity >= snapshot.metrics.startingBalance ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Open Positions"
            value={`${snapshot.metrics.openPositionsCount} Open · ${snapshot.metrics.pendingOrdersCount} Pend`}
          />
          <SimMetric
            label="Realized P&L"
            value={fmtInrOrCcy(snapshot.metrics.realizedPnl, ccy, true)}
            tone={snapshot.metrics.realizedPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Unrealized P&L"
            value={fmtInrOrCcy(snapshot.metrics.unrealizedPnl, ccy, true)}
            tone={snapshot.metrics.unrealizedPnl > 0 ? 'positive' : snapshot.metrics.unrealizedPnl < 0 ? 'negative' : 'neutral'}
          />
          <SimMetric
            label="Total P&L"
            value={fmtInrOrCcy(snapshot.metrics.totalPnl, ccy, true)}
            tone={snapshot.metrics.totalPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric
            label="Daily P&L"
            value={fmtInrOrCcy(snapshot.metrics.dailyPnl, ccy, true)}
            tone={snapshot.metrics.dailyPnl >= 0 ? 'positive' : 'negative'}
          />
          <SimMetric label="Number of Trades" value={String(snapshot.metrics.totalTrades)} />
          <SimMetric label="Winning Trades" value={String(snapshot.metrics.winningTrades)} tone="positive" />
          <SimMetric label="Losing Trades" value={String(snapshot.metrics.losingTrades)} tone="negative" />
          <SimMetric
            label="Win Rate"
            value={`${snapshot.metrics.winRatePct.toFixed(1)}%`}
            tone={snapshot.metrics.winRatePct >= 50 ? 'positive' : 'neutral'}
          />
        </div>
      )}

      {/* Live Simulation Chart + Virtual Order Ticket */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-3">
          {activeAssetPosition && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className={activeAssetPosition.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                  SIM {activeAssetPosition.side} · Qty {activeAssetPosition.quantity}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Entry {activeAssetPosition.entryPrice}
                </span>
                {activeAssetPosition.stopLoss != null && (
                  <span className="text-red-500">SL {activeAssetPosition.stopLoss}</span>
                )}
                {activeAssetPosition.takeProfit != null && (
                  <span className="text-emerald-500">TP {activeAssetPosition.takeProfit}</span>
                )}
              </div>
              <div
                className={`font-bold ${
                  (activeAssetPosition.unrealizedPnl ?? 0) >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                Live Unrealized P&amp;L: {fmtInrOrCcy(activeAssetPosition.unrealizedPnl ?? 0, ccy, true)}
              </div>
            </div>
          )}

          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={onTimeframeChange}
            onRefresh={() => {
              onRefreshChart();
              handleSyncNow();
            }}
            autoRefresh={autoSync}
            onToggleAutoRefresh={setAutoSync}
            tradeOverlay={
              activeAssetPosition
                ? {
                    entryPrice: activeAssetPosition.entryPrice,
                    stopLoss: activeAssetPosition.stopLoss,
                    takeProfit: activeAssetPosition.takeProfit,
                    direction: activeAssetPosition.side,
                    labelPrefix: 'SIM ',
                  }
                : null
            }
            signalMarkers={simSignalMarkers}
            height={420}
          />
        </div>

        {/* Virtual Order Execution Ticket */}
        <form
          onSubmit={handlePlaceOrder}
          className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Virtual Order Ticket</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {chartData?.displayName || selectedSymbol} · Paper Trade Only
              </p>
            </div>
            <div className="text-right font-mono text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                {currentPrice != null ? currentPrice.toLocaleString(undefined, { maximumFractionDigits: 5 }) : '—'}
              </div>
              <div className="text-[10px] text-slate-500">{chartData?.quoteCurrency || ''}</div>
            </div>
          </div>

          {/* BUY / SELL Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 rounded-md text-xs font-bold transition-colors ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              VIRTUAL BUY
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 rounded-md text-xs font-bold transition-colors ${
                side === 'SELL'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              VIRTUAL SELL
            </button>
          </div>

          {/* Order Type: Market / Limit / Stop */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Order Type</label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(['MARKET', 'LIMIT', 'STOP'] as const).map((ot) => (
                <button
                  key={ot}
                  type="button"
                  onClick={() => setOrderType(ot)}
                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                    orderType === ot
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {ot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Quantity / Units</label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {orderType === 'MARKET' ? 'Est. Fill Price' : orderType === 'LIMIT' ? 'Limit Price' : 'Stop Trigger Price'}
              </label>
              <input
                type="number"
                step="any"
                required={orderType !== 'MARKET'}
                disabled={orderType === 'MARKET'}
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] disabled:opacity-60 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Stop-Loss (auto trigger)</label>
              <input
                type="number"
                step="any"
                placeholder="Optional"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Take-Profit (auto trigger)</label>
              <input
                type="number"
                step="any"
                placeholder="Optional"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Transparent Estimated Cost Breakdown */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1320] p-3 space-y-1 text-[11px] font-mono">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Est. Order Value</span>
              <span className="text-slate-900 dark:text-slate-200">{estNotional.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Sim. Brokerage (0.03% cap 20)</span>
              <span className="text-slate-900 dark:text-slate-200">{estBrokerage.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Est. Market Slippage (1.5 bps)</span>
              <span className="text-slate-900 dark:text-slate-200">{estSlippage.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingOrder || snapshot?.session.status === 'PAUSED' || !currentPrice}
            className={`w-full py-2.5 rounded-lg text-xs font-bold text-white transition-colors disabled:opacity-50 ${
              side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            {submittingOrder
              ? 'Placing Simulated Order...'
              : snapshot?.session.status === 'PAUSED'
                ? 'Resume Simulation to Trade'
                : `Place Simulated ${side} ${orderType} Order`}
          </button>
        </form>
      </div>

      {/* Open Positions & Pending Orders */}
      {snapshot && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Open Positions */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Open Simulated Positions ({snapshot.openPositions.length})
              </h3>
              <span className="text-[11px] text-slate-500">Live MTM · Auto SL/TP Active</span>
            </div>
            {snapshot.openPositions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No open simulated positions. Place a virtual BUY or SELL market order to begin.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {snapshot.openPositions.map((pos) => {
                  const editing = editingOrderId === pos.id;
                  return (
                    <div key={pos.id} className="p-4 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={pos.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                            {pos.side}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{pos.displayName}</span>
                          <span className="font-mono text-slate-500">Qty {pos.quantity}</span>
                        </div>
                        <div
                          className={`font-mono font-bold ${
                            (pos.unrealizedPnl ?? 0) >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {fmtInrOrCcy(pos.unrealizedPnl ?? 0, ccy, true)}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Entry {pos.entryPrice} · Live {pos.currentPrice ?? 'N/A'} · SL {pos.stopLoss ?? '—'} · TP {pos.takeProfit ?? '—'}
                        </span>
                        <div className="flex items-center gap-2 font-sans">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(pos)}
                            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                          >
                            <Edit3 className="w-3 h-3" />
                            SL/TP
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClosePosition(pos.id)}
                            className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold text-[11px]"
                          >
                            Close Position
                          </button>
                        </div>
                      </div>

                      {editing && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <input
                            type="number"
                            step="any"
                            placeholder="Stop-Loss"
                            value={editSl}
                            onChange={(e) => setEditSl(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Take-Profit"
                            value={editTp}
                            onChange={(e) => setEditTp(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(pos)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold"
                          >
                            <Check className="w-3 h-3" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingOrderId(null)}
                            className="text-xs text-slate-500 hover:text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Limit / Stop Orders */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Limit &amp; Stop Orders ({snapshot.pendingOrders.length})
              </h3>
              <span className="text-[11px] text-slate-500">Modifiable / Cancellable</span>
            </div>
            {snapshot.pendingOrders.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No pending limit or stop orders queued.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {snapshot.pendingOrders.map((ord) => {
                  const editing = editingOrderId === ord.id;
                  return (
                    <div key={ord.id} className="p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-500">{ord.orderType}</span>
                          <span className={ord.side === 'BUY' ? 'font-bold text-emerald-500' : 'font-bold text-red-500'}>
                            {ord.side}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{ord.displayName}</span>
                          <span className="font-mono text-slate-500">Qty {ord.quantity}</span>
                        </div>
                        <span className="font-mono text-slate-600 dark:text-slate-300">
                          Trigger: {ord.orderType === 'LIMIT' ? ord.limitPrice : ord.stopPrice}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                        <span>SL {ord.stopLoss ?? '—'} · TP {ord.takeProfit ?? '—'} · Market {ord.currentPrice ?? 'N/A'}</span>
                        <div className="flex items-center gap-2 font-sans">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(ord)}
                            className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                          >
                            Modify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(ord.id)}
                            className="text-red-500 font-semibold hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                      {editing && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <input
                            type="number"
                            step="any"
                            placeholder="Trigger Price"
                            value={editTrigger}
                            onChange={(e) => setEditTrigger(e.target.value)}
                            className="w-28 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Stop-Loss"
                            value={editSl}
                            onChange={(e) => setEditSl(e.target.value)}
                            className="w-24 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            step="any"
                            placeholder="Take-Profit"
                            value={editTp}
                            onChange={(e) => setEditTp(e.target.value)}
                            className="w-24 font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(ord)}
                            className="px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingOrderId(null)}
                            className="text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completed Simulated Trade History */}
      {snapshot && snapshot.completedTrades.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Completed Simulated Trade Log ({snapshot.completedTrades.length})
            </h3>
            <span className="text-[11px] text-slate-500">Source: Simulated Paper Trades (Persisted in SQLite)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                  <th className="py-2.5 px-4">Closed</th>
                  <th className="py-2.5 px-3">Asset</th>
                  <th className="py-2.5 px-3">Side</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Entry</th>
                  <th className="py-2.5 px-3 text-right">Exit</th>
                  <th className="py-2.5 px-3 text-right">Charges + Slip</th>
                  <th className="py-2.5 px-3">Trigger</th>
                  <th className="py-2.5 px-4 text-right">Net P&amp;L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {snapshot.completedTrades.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 text-slate-500">{new Date(t.closedAt).toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900 dark:text-white">{t.displayName}</td>
                    <td className={`py-2.5 px-3 font-bold ${t.side === 'BUY' ? 'text-emerald-500' : 'text-red-500'}`}>{t.side}</td>
                    <td className="py-2.5 px-3 text-right">{t.quantity}</td>
                    <td className="py-2.5 px-3 text-right">{t.entryPrice}</td>
                    <td className="py-2.5 px-3 text-right">{t.exitPrice}</td>
                    <td className="py-2.5 px-3 text-right text-slate-500">
                      {(t.brokerageCharges + t.slippageCost).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-[11px] text-slate-500">{t.closeReason}</td>
                    <td
                      className={`py-2.5 px-4 text-right font-bold ${
                        t.netPnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {fmtInrOrCcy(t.netPnl, ccy, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Advanced P&L Analytics Dashboard (9 KPIs + 8 Charts + Date Filters) */}
      {snapshot && (
        <PnlAnalyticsPanel
          analytics={snapshot.analytics}
          range={pnlRange}
          customFrom={customFrom}
          customTo={customTo}
          onRangeChange={(r) => setPnlRange(r)}
          onCustomDateChange={(f, t) => {
            setCustomFrom(f);
            setCustomTo(t);
          }}
          title="Simulation Profit & Loss Analytics (Paper Trading)"
        />
      )}
    </div>
  );
};

const SimMetric: React.FC<{
  label: string;
  value: string;
  tone?: 'positive' | 'negative' | 'neutral';
}> = ({ label, value, tone = 'neutral' }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-3.5 py-3 space-y-1">
    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{label}</div>
    <div
      className={`text-sm font-bold font-mono tabular-nums truncate ${
        tone === 'positive'
          ? 'text-emerald-600 dark:text-emerald-400'
          : tone === 'negative'
            ? 'text-red-600 dark:text-red-400'
            : 'text-slate-900 dark:text-white'
      }`}
    >
      {value}
    </div>
  </div>
);
```

---
## File: `src/components/RiskDetectionView.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  Cell,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend,
} from 'recharts';
import {
  ShieldAlert,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportRiskReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart } from './LiveCandlestickChart';
import type {
  ChartDataResponse,
  InstrumentOption,
  PublicUser,
  RiskAnalyticsOverview,
  RiskAssessmentReport,
  RiskFactorDetail,
  RiskInputPayload,
} from '../types';

interface RiskDetectionViewProps {
  user: PublicUser;
  initialReport?: RiskAssessmentReport | null;
  presetTrade?: {
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  } | null;
  onOpenSavedRisk: (id: number) => void;
}

interface RiskHistoryItem {
  id: number;
  symbol: string;
  direction: string;
  overall_score: number;
  risk_category: string;
  created_at: string;
}

function getCategoryPalette(category: string) {
  if (category === 'LOW RISK') {
    return {
      stroke: '#16A34A',
      text: 'text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-500',
      surface: 'border-emerald-300 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/20',
      shortExplanation: 'Disciplined sizing, active stop-loss, and controlled exposure.',
    };
  }
  if (category === 'MEDIUM RISK') {
    return {
      stroke: '#CA8A04',
      text: 'text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-400',
      surface: 'border-amber-300 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/20',
      shortExplanation: 'Moderate exposure — tighten stop-loss or reduce position size before entry.',
    };
  }
  if (category === 'HIGH RISK') {
    return {
      stroke: '#EA580C',
      text: 'text-orange-600 dark:text-orange-400',
      bar: 'bg-orange-500',
      surface: 'border-orange-300 dark:border-orange-900/70 bg-orange-50/70 dark:bg-orange-950/20',
      shortExplanation: 'Elevated drawdown threat — address high-severity alerts before trading.',
    };
  }
  return {
    stroke: '#DC2626',
    text: 'text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
    surface: 'border-red-300 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/20',
    shortExplanation: 'Severe capital destruction risk — do NOT execute trade without restructuring.',
  };
}

function getSeverityColor(sev: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): string {
  if (sev === 'LOW') return '#16A34A';
  if (sev === 'MEDIUM') return '#CA8A04';
  if (sev === 'HIGH') return '#EA580C';
  return '#DC2626';
}

function getSeverityTextClass(sev: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'): string {
  if (sev === 'LOW') return 'text-emerald-600 dark:text-emerald-400';
  if (sev === 'MEDIUM') return 'text-amber-600 dark:text-amber-400';
  if (sev === 'HIGH') return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

export const RiskDetectionView: React.FC<RiskDetectionViewProps> = ({
  user,
  initialReport,
  presetTrade,
  onOpenSavedRisk,
}) => {
  const [instruments, setInstruments] = useState<InstrumentOption[]>([]);
  const [symbol, setSymbol] = useState('EURUSD=X');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [accountBalance, setAccountBalance] = useState('100000');
  const [accountCurrency, setAccountCurrency] = useState(user.baseCurrency || 'INR');
  const [entryPrice, setEntryPrice] = useState('1.0850');
  const [stopLoss, setStopLoss] = useState('1.0815');
  const [takeProfit, setTakeProfit] = useState('1.0920');
  const [lotSize, setLotSize] = useState('0.40');
  const [contractSize, setContractSize] = useState('100000');
  const [leverage, setLeverage] = useState('30');
  const [consecutiveLosses, setConsecutiveLosses] = useState('0');
  const [tradesToday, setTradesToday] = useState('1');
  const [singleAssetExposurePct, setSingleAssetExposurePct] = useState('20');
  const [emotionalState, setEmotionalState] = useState<RiskInputPayload['emotionalState']>('Calm & Disciplined');
  const [tradingSession, setTradingSession] = useState<RiskInputPayload['tradingSession']>(
    'London / NY Overlap (Peak Liquidity)'
  );
  const [highImpactNewsSoon, setHighImpactNewsSoon] = useState(false);

  // Live Risk-Analysis Chart state
  const [chartTimeframe, setChartTimeframe] = useState('1h');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  // Risk Report, Selected Interactive Factor Card & Historical Analytics
  const [report, setReport] = useState<RiskAssessmentReport | null>(initialReport || null);
  const [selectedFactorId, setSelectedFactorId] = useState<string | null>(null);
  const [history, setHistory] = useState<RiskHistoryItem[]>([]);
  const [analyticsRangeDays, setAnalyticsRangeDays] = useState<number>(0);
  const [riskSource, setRiskSource] = useState<'paper' | 'csv' | 'combined'>('paper');
  const [riskAnalytics, setRiskAnalytics] = useState<RiskAnalyticsOverview | null>(null);

  const [loading, setLoading] = useState(false);
  const [fetchingPrice, setFetchingPrice] = useState(false);
  const [priceNote, setPriceNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ instruments: InstrumentOption[] }>('/api/market/instruments')
      .then((res) => setInstruments(res.instruments))
      .catch(() => {});
  }, []);

  const loadRiskHistoryAndAnalytics = useCallback(async (days: number, source: 'paper' | 'csv' | 'combined') => {
    try {
      const qs = new URLSearchParams();
      if (days > 0) qs.set('rangeDays', String(days));
      qs.set('source', source);
      const [histRes, analyticsRes] = await Promise.all([
        apiRequest<{ items: RiskHistoryItem[] }>('/api/risk/history'),
        apiRequest<RiskAnalyticsOverview>(`/api/risk/analytics?${qs.toString()}`),
      ]);
      setHistory(histRes.items);
      setRiskAnalytics(analyticsRes);
    } catch {
      // Ignore silent fetch errors
    }
  }, []);

  useEffect(() => {
    loadRiskHistoryAndAnalytics(analyticsRangeDays, riskSource);
  }, [analyticsRangeDays, riskSource, loadRiskHistoryAndAnalytics]);

  const fetchRiskChart = useCallback(async (sym: string, tf: string) => {
    if (!sym.trim()) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const data = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(data);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to fetch market chart for risk analysis.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRiskChart(symbol, chartTimeframe);
  }, [symbol, chartTimeframe, fetchRiskChart]);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      const topRisk = [...initialReport.factors].sort((a, b) => b.score - a.score)[0];
      setSelectedFactorId(topRisk?.id || null);
      const inp = initialReport.inputs;
      if (inp) {
        setSymbol(initialReport.rawSymbol || inp.symbol);
        setDirection(inp.direction);
        setAccountBalance(String(inp.accountBalance));
        setAccountCurrency(inp.accountCurrency);
        setEntryPrice(String(inp.entryPrice));
        setStopLoss(inp.stopLoss != null ? String(inp.stopLoss) : '');
        setTakeProfit(inp.takeProfit != null ? String(inp.takeProfit) : '');
        setLotSize(String(inp.lotSize));
        setContractSize(String(inp.contractSize));
        setLeverage(String(inp.leverage));
        setConsecutiveLosses(String(inp.consecutiveLosses));
        setTradesToday(String(inp.tradesToday));
        setSingleAssetExposurePct(String(inp.singleAssetExposurePct));
        setEmotionalState(inp.emotionalState);
        setTradingSession(inp.tradingSession);
        setHighImpactNewsSoon(inp.highImpactNewsSoon);
      }
    }
  }, [initialReport]);

  useEffect(() => {
    if (presetTrade) {
      setSymbol(presetTrade.symbol);
      setDirection(presetTrade.direction);
      setEntryPrice(String(presetTrade.entryPrice));
      setStopLoss(String(presetTrade.stopLoss));
      setTakeProfit(String(presetTrade.takeProfit));
      setPriceNote('Loaded setup levels directly from AI Market Analysis.');
    }
  }, [presetTrade]);

  const fetchLatestMarketPrice = async (symOverride?: string) => {
    const targetSym = symOverride || symbol;
    setFetchingPrice(true);
    setPriceNote(null);
    try {
      const q = await apiRequest<{
        displayName: string;
        price: number;
        atr14: number | null;
        dataSource: string;
        dataStatus: string;
      }>(`/api/market/quote?symbol=${encodeURIComponent(targetSym)}&timeframe=1d`);
      const decimals = q.price < 10 ? 5 : q.price < 200 ? 3 : 2;
      const atr = q.atr14 || q.price * 0.005;
      setEntryPrice(q.price.toFixed(decimals));
      if (direction === 'BUY') {
        setStopLoss((q.price - atr * 1.2).toFixed(decimals));
        setTakeProfit((q.price + atr * 2.2).toFixed(decimals));
      } else {
        setStopLoss((q.price + atr * 1.2).toFixed(decimals));
        setTakeProfit((q.price - atr * 2.2).toFixed(decimals));
      }
      setPriceNote(`Loaded ${q.displayName} @ ${q.price} (${q.dataSource} · ${q.dataStatus})`);
    } catch (err) {
      setPriceNote(err instanceof Error ? err.message : 'Unable to fetch market quote.');
    } finally {
      setFetchingPrice(false);
    }
  };

  const applyDisciplinedPreset = () => {
    setSymbol('EURUSD=X');
    setDirection('BUY');
    setAccountBalance('100000');
    setAccountCurrency('INR');
    setEntryPrice('1.0850');
    setStopLoss('1.0820');
    setTakeProfit('1.0920');
    setLotSize('0.40');
    setContractSize('100000');
    setLeverage('20');
    setConsecutiveLosses('0');
    setTradesToday('1');
    setSingleAssetExposurePct('15');
    setEmotionalState('Calm & Disciplined');
    setTradingSession('London / NY Overlap (Peak Liquidity)');
    setHighImpactNewsSoon(false);
    setPriceNote('Preset applied: Disciplined 1.2% risk setup.');
  };

  const applyHighRiskPreset = () => {
    setSymbol('BTC-USD');
    setDirection('BUY');
    setAccountBalance('100000');
    setAccountCurrency('INR');
    setEntryPrice(chartData?.symbol === 'BTC-USD' ? String(chartData.technical.currentPrice) : '90000');
    setStopLoss('');
    setTakeProfit('');
    setLotSize('2.50');
    setContractSize('100');
    setLeverage('200');
    setConsecutiveLosses('4');
    setTradesToday('8');
    setSingleAssetExposurePct('80');
    setEmotionalState('Revenge Trading');
    setTradingSession('Off-Hours / Rollover (Low Liquidity)');
    setHighImpactNewsSoon(true);
    setPriceNote('Preset applied: High-risk overleveraged revenge trade without Stop-Loss.');
  };

  const handleAnalyzeRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload: RiskInputPayload = {
        symbol: symbol.trim(),
        direction,
        accountBalance: Number(accountBalance),
        accountCurrency: accountCurrency.trim() || 'INR',
        entryPrice: Number(entryPrice),
        stopLoss: stopLoss.trim() === '' ? null : Number(stopLoss),
        takeProfit: takeProfit.trim() === '' ? null : Number(takeProfit),
        lotSize: Number(lotSize),
        contractSize: Number(contractSize) || 100000,
        leverage: Number(leverage),
        consecutiveLosses: Number(consecutiveLosses) || 0,
        tradesToday: Number(tradesToday) || 0,
        singleAssetExposurePct: Number(singleAssetExposurePct) || 0,
        emotionalState,
        tradingSession,
        highImpactNewsSoon,
      };
      const data = await apiRequest<{ report: RiskAssessmentReport }>('/api/risk/analyze', {
        method: 'POST',
        body: payload,
      });
      setReport(data.report);
      const topRisk = [...data.report.factors].sort((a, b) => b.score - a.score)[0];
      setSelectedFactorId(topRisk?.id || null);
      loadRiskHistoryAndAnalytics(analyticsRangeDays, riskSource);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate trade risk.');
    } finally {
      setLoading(false);
    }
  };

  const palette = report ? getCategoryPalette(report.riskCategory) : null;
  const activeFactor: RiskFactorDetail | null = useMemo(() => {
    if (!report) return null;
    return report.factors.find((f) => f.id === selectedFactorId) || report.factors[0] || null;
  }, [report, selectedFactorId]);

  // Derived visualization datasets for the 10 Risk Graphs
  const factorBarData = useMemo(() => {
    if (!report) return [];
    return report.factors.map((f) => ({
      name: f.name.length > 16 ? `${f.name.slice(0, 15)}…` : f.name,
      fullName: f.name,
      score: f.score,
      maxScore: f.maxScore,
      pctOfMax: Math.round((f.score / f.maxScore) * 100),
      severity: f.severity,
    }));
  }, [report]);

  const severityDistributionData = useMemo(() => {
    if (!report) return [];
    const counts = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    for (const f of report.factors) counts[f.severity]++;
    return [
      { name: 'LOW', value: counts.LOW, color: '#16A34A' },
      { name: 'MEDIUM', value: counts.MEDIUM, color: '#CA8A04' },
      { name: 'HIGH', value: counts.HIGH, color: '#EA580C' },
      { name: 'CRITICAL', value: counts.CRITICAL, color: '#DC2626' },
    ].filter((d) => d.value > 0);
  }, [report]);

  const exposurePieData = useMemo(() => {
    if (!report) return [];
    const bal = Math.max(1, report.inputs.accountBalance);
    const riskAmt = report.tradeSummary.capitalAtRiskAmount ?? bal * 0.25;
    const margin = Math.min(bal, report.tradeSummary.marginRequired);
    const freeCapital = Math.max(0, bal - Math.max(margin, riskAmt));
    return [
      { name: 'Capital at Risk', value: Number(riskAmt.toFixed(2)), color: '#DC2626' },
      { name: 'Margin Committed', value: Number(margin.toFixed(2)), color: '#F59E0B' },
      { name: 'Protected / Free Equity', value: Number(freeCapital.toFixed(2)), color: '#10B981' },
    ];
  }, [report]);

  const volatilitySeries = useMemo(() => {
    if (!chartData?.candles) return [];
    return chartData.candles
      .filter((c) => c.atrPctBar != null)
      .slice(-60)
      .map((c) => ({ label: c.label, rangePct: c.atrPctBar! }));
  }, [chartData]);

  const contributionData = useMemo(() => {
    if (!report || report.overallScore === 0) return [];
    return report.factors
      .filter((f) => f.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((f) => ({
        name: f.name.length > 18 ? `${f.name.slice(0, 17)}…` : f.name,
        sharePct: Number(((f.score / report.overallScore) * 100).toFixed(1)),
        score: f.score,
        severity: f.severity,
      }));
  }, [report]);

  const quickMultiAssets = [
    { symbol: 'EURUSD=X', label: 'EUR/USD' },
    { symbol: 'USDINR=X', label: 'USD/INR' },
    { symbol: '^NSEI', label: 'NIFTY 50' },
    { symbol: 'RELIANCE.NS', label: 'RELIANCE' },
    { symbol: 'GC=F', label: 'Gold (GC=F)' },
    { symbol: 'BTC-USD', label: 'BTC/USD' },
    { symbol: 'ETH-USD', label: 'ETH/USD' },
  ];

  const parsedEntry = Number(entryPrice);
  const parsedSl = stopLoss.trim() ? Number(stopLoss) : null;
  const parsedTp = takeProfit.trim() ? Number(takeProfit) : null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Risk Detection &amp; Prevention System
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live Risk-Analysis candlestick chart, animated 0–100 risk speedometer, interactive 5-question risk cards, 10 analytical charts, and downloadable PDF risk reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={applyDisciplinedPreset}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Disciplined Example
          </button>
          <button
            type="button"
            onClick={applyHighRiskPreset}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Critical-Risk Example
          </button>
          {report && (
            <button
              type="button"
              onClick={() => exportRiskReportPdf(report)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Generate Risk Report (PDF)
            </button>
          )}
        </div>
      </div>

      {/* Quick Multi-Asset Selector for Risk-Analysis Live Chart */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">Audit Asset:</span>
        {quickMultiAssets.map((a) => (
          <button
            key={a.symbol}
            type="button"
            onClick={() => {
              setSymbol(a.symbol);
              fetchLatestMarketPrice(a.symbol);
            }}
            className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
              symbol.toUpperCase() === a.symbol.toUpperCase()
                ? 'border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-300 font-semibold'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Feature 1C: Live Risk-Analysis Candlestick Chart */}
      <LiveCandlestickChart
        chartData={chartData}
        loading={chartLoading}
        error={chartError}
        timeframe={chartTimeframe}
        onTimeframeChange={setChartTimeframe}
        onRefresh={() => fetchRiskChart(symbol, chartTimeframe)}
        defaultViewMode="risk"
        tradeOverlay={
          Number.isFinite(parsedEntry) && parsedEntry > 0
            ? {
                entryPrice: parsedEntry,
                stopLoss: parsedSl && Number.isFinite(parsedSl) ? parsedSl : null,
                takeProfit: parsedTp && Number.isFinite(parsedTp) ? parsedTp : null,
                direction,
                labelPrefix: 'PLANNED ',
              }
            : null
        }
        height={390}
      />

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Split: Left Pre-Trade Risk Form | Right Speedometer Gauge & Visual Risk Prevention Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAnalyzeRisk}
          className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sky-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Pre-Trade Risk Parameters</h2>
            </div>
            <button
              type="button"
              onClick={() => fetchLatestMarketPrice()}
              disabled={fetchingPrice}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetchingPrice ? 'animate-spin' : ''}`} />
              Sync Live Price
            </button>
          </div>

          {priceNote && (
            <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
              {priceNote}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Asset (Forex, Stock, Gold, Crypto)
              </label>
              <input
                list="risk-assets-list"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
              <datalist id="risk-assets-list">
                {instruments.map((inst) => (
                  <option key={inst.symbol} value={inst.symbol}>
                    {inst.displayName} ({inst.assetGroup})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Direction</label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDirection('BUY')}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    direction === 'BUY' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('SELL')}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    direction === 'SELL' ? 'bg-red-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Account Balance</label>
              <input
                type="number"
                step="any"
                min="1"
                required
                value={accountBalance}
                onChange={(e) => setAccountBalance(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Currency</label>
              <select
                value={accountCurrency}
                onChange={(e) => setAccountCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Entry Price</label>
              <input
                type="number"
                step="any"
                required
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Stop-Loss</label>
              <input
                type="number"
                step="any"
                placeholder="None"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Take-Profit</label>
              <input
                type="number"
                step="any"
                placeholder="None"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Lots / Qty</label>
              <input
                type="number"
                step="any"
                min="0.001"
                required
                value={lotSize}
                onChange={(e) => setLotSize(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Units / Lot</label>
              <input
                type="number"
                step="1"
                min="1"
                required
                value={contractSize}
                onChange={(e) => setContractSize(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Leverage (1:X)</label>
              <input
                type="number"
                min="1"
                max="2000"
                required
                value={leverage}
                onChange={(e) => setLeverage(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Loss Streak</label>
              <input
                type="number"
                min="0"
                max="50"
                value={consecutiveLosses}
                onChange={(e) => setConsecutiveLosses(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Trades Today</label>
              <input
                type="number"
                min="0"
                max="100"
                value={tradesToday}
                onChange={(e) => setTradesToday(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Asset Focus %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={singleAssetExposurePct}
                onChange={(e) => setSingleAssetExposurePct(e.target.value)}
                className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Execution Mindset</label>
              <select
                value={emotionalState}
                onChange={(e) => setEmotionalState(e.target.value as RiskInputPayload['emotionalState'])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="Calm & Disciplined">Calm &amp; Disciplined</option>
                <option value="Anxious / Hesitant">Anxious / Hesitant</option>
                <option value="FOMO / Chasing">FOMO / Chasing</option>
                <option value="Revenge Trading">Revenge Trading</option>
                <option value="Overconfident">Overconfident</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Liquidity Session</label>
              <select
                value={tradingSession}
                onChange={(e) => setTradingSession(e.target.value as RiskInputPayload['tradingSession'])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="London / NY Overlap (Peak Liquidity)">London / NY Overlap</option>
                <option value="London Session">London Session</option>
                <option value="New York Session">New York Session</option>
                <option value="Tokyo / Asian Session">Tokyo / Asian Session</option>
                <option value="Off-Hours / Rollover (Low Liquidity)">Off-Hours / Rollover</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highImpactNewsSoon}
              onChange={(e) => setHighImpactNewsSoon(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600"
            />
            <span>High-impact macro event within 60 minutes (CPI, NFP, FOMC, RBI, ECB, BoJ)</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <ShieldAlert className="w-4 h-4" />
            {loading ? 'Running Deep AI Risk Audit...' : 'Run AI Risk Detection & Report'}
          </button>
        </form>

        {/* Right: Speedometer Risk Gauge + Visual Risk Prevention Panel */}
        <div className="xl:col-span-7 space-y-6">
          {!report && !loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 text-center space-y-4">
              <AnimatedRiskSpeedometer score={0} category="AWAITING AUDIT" />
              <div className="max-w-md mx-auto space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Pre-Trade Risk Audit &amp; Prevention Panel Ready
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Submit your planned trade on the left (or click Disciplined / Critical-Risk Example above) to generate the live 0–100 risk speedometer, interactive 5-question risk cards, 10 visualization charts, and full downloadable PDF Risk Report.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-xs font-mono">
                <span className="text-emerald-600 dark:text-emerald-400">0–30 LOW</span>
                <span className="text-amber-600 dark:text-amber-400">31–60 MEDIUM</span>
                <span className="text-orange-600 dark:text-orange-400">61–80 HIGH</span>
                <span className="text-red-600 dark:text-red-400">81–100 CRITICAL</span>
              </div>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-10 text-center space-y-3">
              <div className="inline-block w-7 h-7 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Scoring 13 Risk Factors, Live Volatility &amp; Generating Detailed AI Risk Report...
              </div>
            </div>
          )}

          {report && palette && !loading && (
            <>
              {/* Visual Risk Prevention Prototype Panel */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/40">
                  <div className="font-mono text-xs font-bold tracking-wide text-slate-900 dark:text-white">
                    OVERALL RISK: <span className={palette.text}>{report.overallScore}/100</span> · STATUS:{' '}
                    <span className={palette.text}>{report.riskCategory}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportRiskReportPdf(report)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Generate PDF Report
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 flex flex-col items-center text-center">
                      <AnimatedRiskSpeedometer score={report.overallScore} category={report.riskCategory} />
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 max-w-[230px]">
                        {palette.shortExplanation}
                      </p>
                    </div>

                    <div className="md:col-span-7 grid grid-cols-2 gap-4">
                      <SummaryMetric
                        label="Capital at Risk"
                        value={
                          report.tradeSummary.capitalAtRiskAmount != null
                            ? `${report.inputs.accountCurrency} ${report.tradeSummary.capitalAtRiskAmount.toLocaleString()}`
                            : 'Unbounded'
                        }
                        sub={
                          report.tradeSummary.capitalAtRiskPct != null
                            ? `${report.tradeSummary.capitalAtRiskPct}% of equity`
                            : 'Missing Stop-Loss'
                        }
                      />
                      <SummaryMetric
                        label="Risk-Reward Ratio"
                        value={
                          report.tradeSummary.riskRewardRatio != null
                            ? `1 : ${report.tradeSummary.riskRewardRatio}`
                            : 'Unavailable'
                        }
                        sub={
                          report.tradeSummary.potentialRewardAmount != null
                            ? `Reward: ${report.inputs.accountCurrency} ${report.tradeSummary.potentialRewardAmount.toLocaleString()}`
                            : 'Set SL & TP'
                        }
                      />
                      <SummaryMetric
                        label="Position Notional"
                        value={`${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional.toLocaleString()}`}
                        sub={`Margin: ${report.inputs.accountCurrency} ${report.tradeSummary.marginRequired.toLocaleString()}`}
                      />
                      <SummaryMetric
                        label="Live Market Volatility"
                        value={
                          report.marketVolatilityContext.atrPct != null
                            ? `ATR ${report.marketVolatilityContext.atrPct}%`
                            : 'Unavailable'
                        }
                        sub={report.marketVolatilityContext.dataStatus}
                      />
                    </div>
                  </div>

                  {/* Interactive Clickable Risk Factor Cards + 5-Question Clarity Inspector */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Interactive Risk Prevention Cards (Click Any Risk Factor to Inspect)
                      </h3>
                      <span className="text-[11px] text-slate-500">13 Transparent Factors</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                      {[...report.factors]
                        .sort((a, b) => b.score - a.score)
                        .map((f) => {
                          const selected = activeFactor?.id === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setSelectedFactorId(f.id)}
                              className={`text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                                selected
                                  ? 'border-sky-500 bg-sky-500/10'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {f.name}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                                  {f.metricValue} ·{' '}
                                  <span className={`font-bold ${getSeverityTextClass(f.severity)}`}>{f.severity}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0 font-mono text-xs font-bold text-slate-900 dark:text-white">
                                <span>{f.score}/{f.maxScore}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    {/* 5-Question Crystal-Clear Explanation Card */}
                    {activeFactor && (
                      <div className={`rounded-lg border p-4 space-y-2.5 text-xs ${palette.surface}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {activeFactor.name} ({activeFactor.score}/{activeFactor.maxScore} pts · {activeFactor.severity})
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
                          <div>
                            <strong className="text-slate-900 dark:text-white block">1. What happened</strong>
                            <span>{activeFactor.whatHappened || `${activeFactor.name}: ${activeFactor.metricValue}`}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">2. Why it is risky</strong>
                            <span>{activeFactor.whyRisky || activeFactor.explanation}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">3. Supporting data</strong>
                            <span className="font-mono text-[11px]">{activeFactor.supportingData || activeFactor.metricValue}</span>
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white block">4. Potential financial impact</strong>
                            <span>{activeFactor.financialImpact}</span>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-slate-300/60 dark:border-slate-700/60">
                          <strong className="text-sky-700 dark:text-sky-400 block">5. How to prevent it</strong>
                          <span className="text-slate-900 dark:text-slate-100 font-medium">{activeFactor.preventiveAction}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Feature 5C: 10 Risk Visualization Graphs (Strictly Authentic Data) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Risk Analytics Visualization Suite (10 Graphs)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All visualizations use authentic current audit metrics, live market OHLCV volatility, and saved historical data (Source:{' '}
              <strong>{riskAnalytics?.tradeMetricsSource || 'Current Audit & Live Market'}</strong>).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-[#0D1320]">
              {(
                [
                  { id: 'paper', label: 'Paper Trading Risk' },
                  { id: 'csv', label: 'CSV Trading Risk' },
                  { id: 'combined', label: 'Combined Risk' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setRiskSource(src.id)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap ${
                    riskSource === src.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[
                { days: 7, label: '7d' },
                { days: 30, label: '30d' },
                { days: 90, label: '90d' },
                { days: 0, label: 'All History' },
              ].map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setAnalyticsRangeDays(opt.days)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    analyticsRangeDays === opt.days
                      ? 'bg-slate-900 dark:bg-slate-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Paper Trading Portfolio Risk Monitor */}
        {riskAnalytics?.paperPortfolioRisk && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                  LIVE PAPER TRADING PORTFOLIO RISK MONITOR
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Session: {riskAnalytics.paperPortfolioRisk.sessionName} ({riskAnalytics.paperPortfolioRisk.currency})
                </h3>
              </div>
              <span
                className={`text-xs font-extrabold tracking-wide ${
                  getCategoryPalette(riskAnalytics.paperPortfolioRisk.riskStatus).text
                }`}
              >
                {riskAnalytics.paperPortfolioRisk.riskStatus}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
              <SummaryMetric
                label="Portfolio Exposure"
                value={`${riskAnalytics.paperPortfolioRisk.currentExposurePct}%`}
                sub={`Invested ${riskAnalytics.paperPortfolioRisk.currency} ${riskAnalytics.paperPortfolioRisk.totalInvestedCapital.toLocaleString()}`}
              />
              <SummaryMetric
                label="Top Concentration"
                value={`${riskAnalytics.paperPortfolioRisk.topAssetConcentrationPct}%`}
                sub={riskAnalytics.paperPortfolioRisk.topAssetSymbol || 'No open asset'}
              />
              <SummaryMetric
                label="Stop-Loss Coverage"
                value={`${riskAnalytics.paperPortfolioRisk.stopLossCoveragePct}%`}
                sub={`${riskAnalytics.paperPortfolioRisk.unprotectedPositionsCount} unprotected`}
              />
              <SummaryMetric
                label="Open Positions"
                value={String(riskAnalytics.paperPortfolioRisk.openPositionsCount)}
                sub="Active virtual trades"
              />
              <SummaryMetric
                label="Unrealized P&L"
                value={`${riskAnalytics.paperPortfolioRisk.unrealizedPnl >= 0 ? '+' : ''}${riskAnalytics.paperPortfolioRisk.unrealizedPnl.toFixed(2)}`}
                sub={riskAnalytics.paperPortfolioRisk.currency}
              />
              <SummaryMetric
                label="Avg Risk : Reward"
                value={
                  riskAnalytics.paperPortfolioRisk.avgRiskReward != null
                    ? `1 : ${riskAnalytics.paperPortfolioRisk.avgRiskReward}`
                    : '—'
                }
                sub="Realized trade ratio"
              />
              <SummaryMetric
                label="Max Drawdown"
                value={`${riskAnalytics.paperPortfolioRisk.currency} ${riskAnalytics.paperPortfolioRisk.maxDrawdown.toFixed(2)}`}
                sub="Historical peak-to-trough"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Risk Factor Comparison Bar Chart */}
          <RiskChartCard title="1. Risk Factor Comparison (13 Factors)" subtitle="Deterministic risk score per factor">
            {factorBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={factorBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} interval={0} angle={-25} textAnchor="end" height={58} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={32} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="score" name="Risk Points" radius={[3, 3, 0, 0]}>
                    {factorBarData.map((entry, idx) => (
                      <Cell key={idx} fill={getSeverityColor(entry.severity)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to populate all 13 risk factor scores." />
            )}
          </RiskChartCard>

          {/* 2. Risk Distribution Donut Chart */}
          <RiskChartCard title="2. Risk Severity Distribution" subtitle="Count of factors across LOW, MEDIUM, HIGH, CRITICAL">
            {severityDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={severityDistributionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3}>
                    {severityDistributionData.map((d, idx) => (
                      <Cell key={idx} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to inspect severity distribution." />
            )}
          </RiskChartCard>

          {/* 3. Capital Exposure Pie Chart */}
          <RiskChartCard title="3. Capital & Margin Exposure Allocation" subtitle="Capital at risk vs margin committed vs protected equity">
            {exposurePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={exposurePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={82} paddingAngle={2}>
                    {exposurePieData.map((d, idx) => (
                      <Cell key={idx} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to visualize capital and margin allocation." />
            )}
          </RiskChartCard>

          {/* 4. Historical Risk Score Trend Line Chart */}
          <RiskChartCard title="4. Historical Risk Score Trend" subtitle="Saved pre-trade risk scores across your account history">
            {riskAnalytics && riskAnalytics.historicalRiskTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={riskAnalytics.historicalRiskTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={18} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <ReferenceLine y={60} stroke="#EA580C" strokeDasharray="3 3" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="score" name="Risk Score" stroke="#0EA5E9" strokeWidth={2.2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No saved historical risk assessments yet. Each audit you run is automatically logged here." />
            )}
          </RiskChartCard>

          {/* 5. Drawdown Analysis Area Chart */}
          <RiskChartCard
            title="5. Drawdown Analysis Chart"
            subtitle={`Source: ${riskAnalytics?.tradeMetricsSource || 'No Trade History Yet'}`}
          >
            {riskAnalytics && riskAnalytics.drawdownSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={riskAnalytics.drawdownSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={20} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={54} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" fill="rgba(239,68,68,0.22)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No completed paper trades or uploaded CSV trade logs found yet. Drawdown is never fabricated." />
            )}
          </RiskChartCard>

          {/* 6. Live Asset Volatility Trend Chart */}
          <RiskChartCard
            title={`6. Live Market Volatility Trend (${chartData?.displayName || symbol})`}
            subtitle="Per-candle high-low range % from authentic market candles"
          >
            {volatilitySeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={volatilitySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={22} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={42} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Line type="monotone" dataKey="rangePct" name="Bar Volatility %" stroke="#F97316" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Live market candles unavailable for selected asset." />
            )}
          </RiskChartCard>

          {/* 7. Risk vs Return Scatter Plot */}
          <RiskChartCard title="7. Risk vs Expected Return (R:R) Scatter" subtitle="Risk Score (X) vs Planned Reward-to-Risk Ratio (Y)">
            {riskAnalytics && riskAnalytics.riskVsReturnScatter.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis type="number" dataKey="riskScore" name="Risk Score" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis type="number" dataKey="expectedRR" name="Expected R:R" tick={{ fontSize: 10, fill: '#94A3B8' }} width={40} />
                  <ZAxis type="number" dataKey="capitalRiskPct" range={[50, 220]} name="Risk %" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Scatter name="Audited Trades" data={riskAnalytics.riskVsReturnScatter} fill="#0EA5E9" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Requires at least one saved risk assessment with both Stop-Loss and Take-Profit specified." />
            )}
          </RiskChartCard>

          {/* 8. Daily Profit/Loss Bar Chart */}
          <RiskChartCard
            title="8. Daily Profit / Loss Impact"
            subtitle={`Source: ${riskAnalytics?.tradeMetricsSource || 'No Trade History Yet'}`}
          >
            {riskAnalytics && riskAnalytics.dailyPnlSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={riskAnalytics.dailyPnlSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} minTickGap={18} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={54} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="pnl" name="Daily P&L" radius={[3, 3, 0, 0]}>
                    {riskAnalytics.dailyPnlSeries.map((d, idx) => (
                      <Cell key={idx} fill={d.pnl >= 0 ? '#10B981' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="No completed paper trades or uploaded CSV logs available for daily P&L impact yet." />
            )}
          </RiskChartCard>

          {/* 9. Asset-Wise Risk Comparison */}
          <RiskChartCard title="9. Asset-Wise Risk Comparison" subtitle="Average vs Peak historical risk score per instrument">
            {riskAnalytics && riskAnalytics.assetWiseRisk.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={riskAnalytics.assetWiseRisk}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="asset" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={36} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="avgScore" name="Avg Risk Score" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="maxScore" name="Peak Risk Score" fill="#EA580C" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Audit two or more assets to compare risk concentration across instruments." />
            )}
          </RiskChartCard>

          {/* 10. Risk Contribution Breakdown */}
          <RiskChartCard title="10. Risk Score Contribution Share (%)" subtitle="Which active risk factors contribute the largest share of your total score">
            {contributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={contributionData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} width={115} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="sharePct" name="Share of Total Risk %" radius={[0, 3, 3, 0]}>
                    {contributionData.map((c, idx) => (
                      <Cell key={idx} fill={getSeverityColor(c.severity)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartNote text="Run a Pre-Trade Risk Audit above to inspect percentage risk contribution by factor." />
            )}
          </RiskChartCard>
        </div>
      </div>

      {/* Feature 5D: Detailed 12-Section AI Risk Report */}
      {report && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-sky-500" />
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Detailed AI Risk Report — {report.symbol} ({report.direction})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Generated {new Date(report.createdAt || Date.now()).toLocaleString()} · Score {report.overallScore}/100 ({report.riskCategory})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => exportRiskReportPdf(report)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5" />
              Download Full PDF Risk Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
            <ReportBlock
              title="1. Executive Summary"
              body={report.detailedReport?.executiveSummary || report.aiExplanation}
            />
            <ReportBlock
              title="2. Potential Financial Exposure"
              body={
                report.detailedReport?.potentialFinancialExposure ||
                `Position notional is ${report.inputs.accountCurrency} ${report.tradeSummary.positionNotional.toLocaleString()} with ${report.tradeSummary.capitalAtRiskPct != null ? `${report.tradeSummary.capitalAtRiskPct}% equity at risk` : 'unbounded downside due to missing Stop-Loss'}.`
              }
            />
            <ReportBlock
              title="3. Maximum Drawdown Analysis"
              body={
                report.detailedReport?.maxDrawdownAnalysis ||
                `With ${report.inputs.consecutiveLosses} consecutive prior losses and leverage 1:${report.inputs.leverage}, compounding additional risk can rapidly accelerate account drawdown.`
              }
            />
            <ReportBlock
              title="4. Market Volatility Analysis"
              body={
                report.detailedReport?.volatilityAnalysis ||
                `Live ATR volatility is ${report.marketVolatilityContext.atrPct ?? 'N/A'}% (${report.marketVolatilityContext.dataStatus}). Sudden move flag: ${report.marketVolatilityContext.suddenMoveDetected ? 'Detected' : 'Normal'}.`
              }
            />
            <ReportBlock
              title="5. Trading Behaviour Analysis"
              body={
                report.detailedReport?.tradingBehaviourAnalysis ||
                `Declared emotional state: ${report.inputs.emotionalState} · Trades today: ${report.inputs.tradesToday} · Session: ${report.inputs.tradingSession}.`
              }
            />
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">6. Detected Risk Patterns</h3>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                {(report.detailedReport?.detectedRiskPatterns?.length
                  ? report.detailedReport.detectedRiskPatterns
                  : report.factors.filter((f) => f.severity === 'CRITICAL' || f.severity === 'HIGH').map((f) => `${f.name}: ${f.metricValue}`)
                ).map((pat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span>{pat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">7. Preventive Recommendations</h3>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {report.preventiveRecommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">8. Suggested Improvements &amp; Rules</h3>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {(report.detailedReport?.suggestedImprovements?.length
                  ? report.detailedReport.suggestedImprovements
                  : [
                      'Cap per-trade risk strictly at 1.0%–2.0% of total account equity.',
                      'Attach hard Stop-Loss and Take-Profit orders on every entry.',
                      'Pause trading after 2 consecutive losses to prevent tilt.',
                    ]
                ).map((imp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Saved Recent Risk History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Saved Risk Assessment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                  <th className="py-2.5 px-6">Instrument</th>
                  <th className="py-2.5 px-4">Side</th>
                  <th className="py-2.5 px-4 text-right">Score</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {history.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-6 font-semibold text-slate-900 dark:text-white">{item.symbol}</td>
                    <td className="py-2.5 px-4 font-mono">{item.direction}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {item.overall_score}/100
                    </td>
                    <td className={`py-2.5 px-4 font-semibold ${getCategoryPalette(item.risk_category).text}`}>
                      {item.risk_category}
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenSavedRisk(item.id)}
                        className="text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                      >
                        Open Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Animated Semi-Circular Speedometer Risk Meter (0–100)
 * Segments: Green (0–30 LOW), Yellow (31–60 MEDIUM), Orange (61–80 HIGH), Red (81–100 CRITICAL)
 */
const AnimatedRiskSpeedometer: React.FC<{ score: number; category: string }> = ({ score, category }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const needleAngle = -90 + (clamped / 100) * 180;
  const scoreColor =
    clamped <= 30
      ? 'text-emerald-600 dark:text-emerald-400'
      : clamped <= 60
        ? 'text-amber-600 dark:text-amber-400'
        : clamped <= 80
          ? 'text-orange-600 dark:text-orange-400'
          : 'text-red-600 dark:text-red-400';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-56 h-32 flex items-end justify-center">
        <svg viewBox="0 0 220 120" className="w-full h-full overflow-visible" role="img" aria-label={`Risk score ${clamped} out of 100`}>
          {/* 4 Color-Coded Arc Zones along R=86 centered at (110, 104) */}
          {/* 0–30% (180° -> 126°) Green */}
          <path d="M 24 104 A 86 86 0 0 1 59.4 34.4" fill="none" stroke="#16A34A" strokeWidth="14" strokeLinecap="butt" />
          {/* 30–60% (126° -> 72°) Yellow */}
          <path d="M 59.4 34.4 A 86 86 0 0 1 136.6 22.2" fill="none" stroke="#CA8A04" strokeWidth="14" strokeLinecap="butt" />
          {/* 60–80% (72° -> 36°) Orange */}
          <path d="M 136.6 22.2 A 86 86 0 0 1 179.6 53.5" fill="none" stroke="#EA580C" strokeWidth="14" strokeLinecap="butt" />
          {/* 80–100% (36° -> 0°) Red */}
          <path d="M 179.6 53.5 A 86 86 0 0 1 196 104" fill="none" stroke="#DC2626" strokeWidth="14" strokeLinecap="butt" />

          {/* Animated Needle */}
          <g
            transform={`translate(110, 104) rotate(${needleAngle})`}
            style={{ transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          >
            <polygon points="-4,0 0,-74 4,0" className="fill-slate-900 dark:fill-white" />
            <circle cx="0" cy="0" r="7" className="fill-slate-900 dark:fill-white" />
            <circle cx="0" cy="0" r="3" fill="#0EA5E9" />
          </g>
        </svg>
      </div>
      <div className="text-center -mt-1">
        <div className={`text-3xl font-extrabold font-mono tabular-nums ${scoreColor}`}>
          {clamped}
          <span className="text-sm text-slate-400 font-normal">/100</span>
        </div>
        <div className={`text-xs font-extrabold tracking-wider ${scoreColor}`}>{category}</div>
      </div>
    </div>
  );
};

const SummaryMetric: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="rounded-lg border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0D1320] p-3 space-y-0.5">
    <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white truncate">{value}</div>
    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sub}</div>
  </div>
);

const RiskChartCard: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-2.5">
    <div>
      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    </div>
    {children}
  </div>
);

const EmptyChartNote: React.FC<{ text: string }> = ({ text }) => (
  <div className="h-[220px] flex items-center justify-center text-center px-6 text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
    {text}
  </div>
);

const ReportBlock: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <div className="space-y-1.5">
    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{body}</p>
  </div>
);
```

---
## File: `src/components/CsvAnalysisView.tsx`

```tsx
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
```

---
## File: `src/components/PaperTradingView.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Play,
  Pause,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  Download,
  FileText,
  Sliders,
  Radio,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { exportSimPerformanceReportPdf } from '../utils/pdfReport';
import { LiveCandlestickChart, type ChartSignalMarker } from './LiveCandlestickChart';
import { PnlAnalyticsPanel, type DateRangePreset } from './PnlAnalyticsPanel';
import type {
  AssetGroup,
  ChartDataResponse,
  PreTradeSimRiskCheck,
  PublicUser,
  SimOrderRecord,
  SimPerformanceReport,
  SimSessionSnapshot,
  SimSessionSummary,
  WatchlistQuoteItem,
} from '../types';

interface PaperTradingViewProps {
  user: PublicUser;
}

type WatchlistFilter = 'All' | AssetGroup;
type WorkspaceTab = 'positions' | 'orders' | 'analytics' | 'report';
type OrderStatusFilter = 'ALL' | 'COMPLETED' | 'PENDING' | 'CANCELLED' | 'REJECTED';

function ccySymbol(ccy?: string): string {
  if (ccy === 'INR') return '₹';
  if (ccy === 'USD') return '$';
  if (ccy === 'EUR') return '€';
  if (ccy === 'GBP') return '£';
  return ccy ? `${ccy} ` : '₹';
}

function fmtMoney(val: number, ccy: string, signed = false): string {
  const sym = ccySymbol(ccy);
  const sign = signed ? (val > 0 ? '+' : val < 0 ? '-' : '') : val < 0 ? '-' : '';
  const locale = ccy === 'INR' ? 'en-IN' : 'en-US';
  return `${sign}${sym}${Math.abs(val).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtPrice(val: number | null | undefined, ccy?: string): string {
  if (val == null || !Number.isFinite(val)) return '—';
  const abs = Math.abs(val);
  const digits = abs < 10 ? 5 : abs < 200 ? 2 : 2;
  return `${ccySymbol(ccy)}${val.toLocaleString(ccy === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function makeClientOrderId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const PaperTradingView: React.FC<PaperTradingViewProps> = ({ user }) => {
  // Sessions & Snapshot
  const [sessions, setSessions] = useState<SimSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<SimSessionSnapshot | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create New Session Form
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState('Virtual Trading Desk');
  const [newSessionBalance, setNewSessionBalance] = useState('100000');
  const [newSessionCurrency, setNewSessionCurrency] = useState(user.baseCurrency || 'INR');
  const [creatingSession, setCreatingSession] = useState(false);

  // Watchlist (Left Pane)
  const [watchlist, setWatchlist] = useState<WatchlistQuoteItem[]>([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [watchlistFilter, setWatchlistFilter] = useState<WatchlistFilter>('All');

  // Selected Instrument & Chart (Center Pane)
  const [selectedSymbol, setSelectedSymbol] = useState<string>('^NSEI');
  const [timeframe, setTimeframe] = useState<string>('5m');
  const [chartData, setChartData] = useState<ChartDataResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  // Order Form (Right Pane)
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState('1');
  const [limitPrice, setLimitPrice] = useState('');
  const [stopPrice, setStopPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [checkingRisk, setCheckingRisk] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Pre-Order AI Risk Modal
  const [pendingRiskCheck, setPendingRiskCheck] = useState<PreTradeSimRiskCheck | null>(null);
  const [pendingClientOrderId, setPendingClientOrderId] = useState<string | null>(null);

  // Lower Workspace Tabs
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('positions');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatusFilter>('ALL');
  const [filteredOrders, setFilteredOrders] = useState<SimOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Edit SL/TP Inline State
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editSlVal, setEditSlVal] = useState('');
  const [editTpVal, setEditTpVal] = useState('');
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);

  // P&L Analytics Date Range
  const [pnlRange, setPnlRange] = useState<DateRangePreset>('all');
  const [pnlFrom, setPnlFrom] = useState('');
  const [pnlTo, setPnlTo] = useState('');

  // Simulation Report Tab
  const [simReport, setSimReport] = useState<SimPerformanceReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Load Watchlist
  const loadWatchlist = useCallback(async () => {
    setWatchlistLoading(true);
    try {
      const res = await apiRequest<{ items: WatchlistQuoteItem[] }>('/api/market/watchlist');
      setWatchlist(res.items || []);
    } catch {
      // Keep existing list
    } finally {
      setWatchlistLoading(false);
    }
  }, []);

  // Load Sessions
  const loadSessions = useCallback(async () => {
    try {
      const res = await apiRequest<{ sessions: SimSessionSummary[] }>('/api/sim/sessions');
      setSessions(res.sessions || []);
      if (res.sessions.length > 0 && activeSessionId == null) {
        setActiveSessionId(res.sessions[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load paper trading sessions.');
    }
  }, [activeSessionId]);

  useEffect(() => {
    loadWatchlist();
    loadSessions();
  }, [loadWatchlist, loadSessions]);

  // Load Session Snapshot (sync evaluates live SL/TP/Limit triggers when active)
  const loadSnapshot = useCallback(
    async (sessionId: number, silent = false, evaluateTriggers = true) => {
      if (!silent) setSyncing(true);
      try {
        const params = new URLSearchParams();
        params.set('range', pnlRange);
        if (pnlRange === 'custom') {
          if (pnlFrom) params.set('from', pnlFrom);
          if (pnlTo) params.set('to', pnlTo);
        }
        const snap = evaluateTriggers
          ? await apiRequest<SimSessionSnapshot>(
              `/api/sim/sessions/${sessionId}/sync?${params.toString()}`,
              { method: 'POST' }
            )
          : await apiRequest<SimSessionSnapshot>(
              `/api/sim/sessions/${sessionId}?${params.toString()}`
            );
        setSnapshot(snap);
        if (snap.triggeredEvents && snap.triggeredEvents.length > 0) {
          setBannerMsg(snap.triggeredEvents.join(' · '));
        }
      } catch (err) {
        if (!silent) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to sync simulation session.');
        }
      } finally {
        if (!silent) setSyncing(false);
      }
    },
    [pnlRange, pnlFrom, pnlTo]
  );

  useEffect(() => {
    if (activeSessionId != null) {
      loadSnapshot(activeSessionId);
    }
  }, [activeSessionId, loadSnapshot]);

  // Auto-sync live prices every 12 seconds when enabled and session is ACTIVE
  useEffect(() => {
    if (!autoSync || activeSessionId == null || snapshot?.session.status === 'PAUSED') return;
    const t = window.setInterval(() => {
      loadSnapshot(activeSessionId, true);
    }, 12000);
    return () => window.clearInterval(t);
  }, [autoSync, activeSessionId, snapshot?.session.status, loadSnapshot]);

  // Load Chart Data for Selected Instrument
  const loadChart = useCallback(async (sym: string, tf: string) => {
    if (!sym) return;
    setChartLoading(true);
    setChartError(null);
    try {
      const data = await apiRequest<ChartDataResponse>(
        `/api/market/chart?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
      );
      setChartData(data);
    } catch (err) {
      setChartError(err instanceof Error ? err.message : 'Unable to fetch market chart.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChart(selectedSymbol, timeframe);
  }, [selectedSymbol, timeframe, loadChart]);

  // Load Filtered Order History when on Orders tab
  const loadOrderHistory = useCallback(async () => {
    if (activeSessionId == null) return;
    setLoadingOrders(true);
    try {
      const res = await apiRequest<{ orders: SimOrderRecord[] }>(
        `/api/sim/sessions/${activeSessionId}/orders?status=${orderStatusFilter}`
      );
      setFilteredOrders(res.orders || []);
    } catch {
      setFilteredOrders(snapshot?.allOrders || []);
    } finally {
      setLoadingOrders(false);
    }
  }, [activeSessionId, orderStatusFilter, snapshot?.allOrders]);

  useEffect(() => {
    if (workspaceTab === 'orders' && activeSessionId != null) {
      loadOrderHistory();
    }
  }, [workspaceTab, activeSessionId, orderStatusFilter, loadOrderHistory]);

  // Load Simulation Performance Report when on Report tab
  const loadSimReport = useCallback(async () => {
    if (activeSessionId == null) return;
    setLoadingReport(true);
    try {
      const res = await apiRequest<{ report: SimPerformanceReport }>(
        `/api/sim/sessions/${activeSessionId}/report`
      );
      setSimReport(res.report);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate simulation report.');
    } finally {
      setLoadingReport(false);
    }
  }, [activeSessionId]);

  useEffect(() => {
    if (workspaceTab === 'report' && activeSessionId != null) {
      loadSimReport();
    }
  }, [workspaceTab, activeSessionId, loadSimReport]);

  // Watchlist Filtered Items
  const filteredWatchlist = useMemo(() => {
    const q = watchlistSearch.trim().toLowerCase();
    return watchlist.filter((item) => {
      if (watchlistFilter !== 'All' && item.assetGroup !== watchlistFilter) return false;
      if (!q) return true;
      return (
        item.displayName.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.exchange.toLowerCase().includes(q)
      );
    });
  }, [watchlist, watchlistFilter, watchlistSearch]);

  const selectedWatchItem = useMemo(
    () => watchlist.find((w) => w.symbol === selectedSymbol) || null,
    [watchlist, selectedSymbol]
  );

  // Current Price & Live Order Preview Calculations
  const currentLivePrice = chartData?.technical.currentPrice ?? selectedWatchItem?.price ?? null;
  const qtyNum = Number(quantity) || 0;
  const effectiveOrderPrice =
    orderType === 'LIMIT'
      ? Number(limitPrice) || currentLivePrice || 0
      : orderType === 'STOP'
        ? Number(stopPrice) || currentLivePrice || 0
        : currentLivePrice || 0;
  const estimatedOrderValue = qtyNum > 0 && effectiveOrderPrice > 0 ? qtyNum * effectiveOrderPrice : 0;
  const estimatedFees = estimatedOrderValue * 0.0005; // 0.03% brokerage + 0.02% slippage estimate
  const sessionCcy = snapshot?.session.currency || user.baseCurrency || 'INR';
  const availableCash = snapshot?.metrics.availableCash ?? 0;

  // Chart Overlay (active open position on this symbol OR current form preview)
  const activeOverlay = useMemo(() => {
    const openOnSym = snapshot?.openPositions.find((p) => p.symbol === selectedSymbol);
    if (openOnSym) {
      return {
        entryPrice: openOnSym.entryPrice,
        stopLoss: openOnSym.stopLoss,
        takeProfit: openOnSym.takeProfit,
        direction: openOnSym.side,
        labelPrefix: 'OPEN ',
      };
    }
    const slNum = stopLoss.trim() ? Number(stopLoss) : null;
    const tpNum = takeProfit.trim() ? Number(takeProfit) : null;
    if (effectiveOrderPrice > 0 && (slNum || tpNum || orderType !== 'MARKET')) {
      return {
        entryPrice: effectiveOrderPrice,
        stopLoss: slNum && Number.isFinite(slNum) ? slNum : null,
        takeProfit: tpNum && Number.isFinite(tpNum) ? tpNum : null,
        direction: side,
        labelPrefix: 'PREVIEW ',
      };
    }
    return null;
  }, [snapshot?.openPositions, selectedSymbol, stopLoss, takeProfit, effectiveOrderPrice, orderType, side]);

  // Buy / Sell Execution Markers on Chart
  const chartMarkers = useMemo<ChartSignalMarker[]>(() => {
    if (!snapshot || !chartData || chartData.candles.length === 0) return [];
    const markers: ChartSignalMarker[] = [];
    const candles = chartData.candles;
    const snapToNearestCandle = (iso: string): number => {
      const ts = Math.floor(new Date(iso).getTime() / 1000);
      let nearest = candles[candles.length - 1].timeSec;
      let bestDiff = Infinity;
      for (const c of candles) {
        const diff = Math.abs(c.timeSec - ts);
        if (diff < bestDiff) {
          bestDiff = diff;
          nearest = c.timeSec;
        }
      }
      return nearest;
    };

    for (const pos of snapshot.openPositions) {
      if (pos.symbol === selectedSymbol) {
        markers.push({
          timeSec: snapToNearestCandle(pos.filledAt || pos.createdAt),
          side: pos.side,
          label: `${pos.side} ${pos.quantity}`,
        });
      }
    }
    for (const tr of snapshot.completedTrades.slice(0, 20)) {
      if (tr.symbol === selectedSymbol) {
        markers.push({
          timeSec: snapToNearestCandle(tr.closedAt),
          side: tr.side === 'BUY' ? 'SELL' : 'BUY',
          label: `EXIT ${tr.netPnl >= 0 ? '+' : ''}${tr.netPnl.toFixed(0)}`,
        });
      }
    }
    return markers;
  }, [snapshot, chartData, selectedSymbol]);

  // Actions
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSession(true);
    setErrorMsg(null);
    try {
      const created = await apiRequest<{ session: SimSessionSummary }>('/api/sim/sessions', {
        method: 'POST',
        body: {
          name: newSessionName.trim() || 'Virtual Trading Desk',
          startingBalance: Number(newSessionBalance) || 100000,
          currency: newSessionCurrency,
        },
      });
      await loadSessions();
      setActiveSessionId(created.session.id);
      setShowNewSession(false);
      setBannerMsg(`Created virtual session "${created.session.name}" with ${fmtMoney(created.session.startingBalance, created.session.currency)}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create session.');
    } finally {
      setCreatingSession(false);
    }
  };

  const handleTogglePause = async () => {
    if (!snapshot) return;
    const nextStatus = snapshot.session.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      await apiRequest(`/api/sim/sessions/${snapshot.session.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadSnapshot(snapshot.session.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update session status.');
    }
  };

  const executeVirtualOrder = async (clientOrderId: string) => {
    if (activeSessionId == null) return;
    setPlacingOrder(true);
    setErrorMsg(null);
    setBannerMsg(null);
    try {
      const targetEntryPrice =
        orderType === 'LIMIT' && limitPrice
          ? Number(limitPrice)
          : orderType === 'STOP' && stopPrice
            ? Number(stopPrice)
            : null;
      const res = await apiRequest<{
        order: SimOrderRecord;
        snapshot: SimSessionSnapshot;
        deduplicated?: boolean;
      }>(`/api/sim/sessions/${activeSessionId}/orders`, {
        method: 'POST',
        body: {
          symbol: selectedSymbol,
          side,
          orderType,
          quantity: Number(quantity),
          entryPrice: targetEntryPrice,
          stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
          takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          clientOrderId,
        },
      });
      setSnapshot(res.snapshot);
      setPendingRiskCheck(null);
      setPendingClientOrderId(null);
      setBannerMsg(
        res.order.status === 'OPEN'
          ? `Virtual ${res.order.side} filled: ${res.order.quantity} ${res.order.displayName} @ ${fmtPrice(res.order.executionPrice ?? res.order.entryPrice, res.order.quoteCurrency)}`
          : `Pending ${res.order.orderType} ${res.order.side} order queued for ${res.order.displayName}.`
      );
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Order execution rejected.');
      setPendingRiskCheck(null);
      setPendingClientOrderId(null);
      // Refresh snapshot/order history because rejected orders are logged in DB
      await loadSnapshot(activeSessionId, true, false);
      if (workspaceTab === 'orders') loadOrderHistory();
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleReviewAndPlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSessionId == null) return;
    setErrorMsg(null);
    setBannerMsg(null);

    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setErrorMsg('Enter a valid positive quantity.');
      return;
    }
    if (orderType === 'LIMIT' && (!limitPrice || Number(limitPrice) <= 0)) {
      setErrorMsg('Enter a valid Limit Price.');
      return;
    }
    if (orderType === 'STOP' && (!stopPrice || Number(stopPrice) <= 0)) {
      setErrorMsg('Enter a valid Stop Price.');
      return;
    }

    const clientOrderId = makeClientOrderId();
    const targetEntryPrice =
      orderType === 'LIMIT' && limitPrice
        ? Number(limitPrice)
        : orderType === 'STOP' && stopPrice
          ? Number(stopPrice)
          : null;
    setCheckingRisk(true);
    try {
      const res = await apiRequest<{ check: PreTradeSimRiskCheck }>(
        `/api/sim/sessions/${activeSessionId}/pretrade-risk`,
        {
          method: 'POST',
          body: {
            symbol: selectedSymbol,
            side,
            orderType,
            quantity: qtyNum,
            entryPrice: targetEntryPrice,
            stopLoss: stopLoss.trim() ? Number(stopLoss) : null,
            takeProfit: takeProfit.trim() ? Number(takeProfit) : null,
          },
        }
      );
      const check = res.check;

      if (check.shouldWarn) {
        setPendingRiskCheck(check);
        setPendingClientOrderId(clientOrderId);
      } else {
        await executeVirtualOrder(clientOrderId);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Pre-trade risk verification failed.');
    } finally {
      setCheckingRisk(false);
    }
  };

  const handleClosePosition = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}/close`, {
        method: 'POST',
      });
      setSnapshot(res.snapshot);
      setBannerMsg('Virtual position closed at live market price.');
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to close position.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'DELETE',
      });
      setSnapshot(res.snapshot);
      setBannerMsg('Pending virtual order cancelled.');
      if (workspaceTab === 'orders') loadOrderHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to cancel order.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSaveSlTp = async (orderId: number) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ snapshot: SimSessionSnapshot }>(`/api/sim/orders/${orderId}`, {
        method: 'PATCH',
        body: {
          stopLoss: editSlVal.trim() ? Number(editSlVal) : null,
          takeProfit: editTpVal.trim() ? Number(editTpVal) : null,
        },
      });
      setSnapshot(res.snapshot);
      setEditingOrderId(null);
      setBannerMsg('Stop-Loss / Take-Profit updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update SL/TP.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const m = snapshot?.metrics;

  return (
    <div className="space-y-5">
      {/* Header & Session Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              <span>VIRTUAL PAPER TRADING SIMULATOR</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">100% Virtual Capital — No Real Money</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Paper Trading Terminal &amp; Portfolio Analytics
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeSessionId ?? ''}
              onChange={(e) => setActiveSessionId(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-semibold text-slate-900 dark:text-white"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.currency} {s.startingBalance.toLocaleString()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowNewSession((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> New Session
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              disabled={!snapshot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
            >
              {snapshot?.session.status === 'PAUSED' ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-500" /> Resume
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-500" /> Pause
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => activeSessionId != null && loadSnapshot(activeSessionId)}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync Prices
            </button>

            <button
              type="button"
              onClick={() => setAutoSync((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                autoSync
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Auto 12s {autoSync ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Collapsible New Session Creator */}
        {showNewSession && (
          <form
            onSubmit={handleCreateSession}
            className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Session Name
              </label>
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Starting Virtual Balance
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={newSessionBalance}
                onChange={(e) => setNewSessionBalance(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Account Currency
              </label>
              <select
                value={newSessionCurrency}
                onChange={(e) => setNewSessionCurrency(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={creatingSession}
                className="flex-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
              >
                {creatingSession ? 'Creating...' : 'Create Virtual Account'}
              </button>
              <button
                type="button"
                onClick={() => setShowNewSession(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {bannerMsg && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bannerMsg}
            </span>
            <button type="button" onClick={() => setBannerMsg(null)} className="text-emerald-600 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/20 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </span>
            <button type="button" onClick={() => setErrorMsg(null)} className="text-red-600 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 13-Metric Paper Trading Dashboard Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
        <MetricBox label="Initial Balance" value={fmtMoney(m?.startingBalance ?? 100000, sessionCcy)} />
        <MetricBox label="Available Cash" value={fmtMoney(m?.availableCash ?? 100000, sessionCcy)} />
        <MetricBox label="Current Equity" value={fmtMoney(m?.currentEquity ?? 100000, sessionCcy)} highlight />
        <MetricBox label="Invested Capital" value={fmtMoney(m?.totalInvestedCapital ?? 0, sessionCcy)} />
        <MetricBox
          label="Realized P&L"
          value={fmtMoney(m?.realizedPnl ?? 0, sessionCcy, true)}
          tone={(m?.realizedPnl ?? 0) > 0 ? 'pos' : (m?.realizedPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Unrealized P&L"
          value={fmtMoney(m?.unrealizedPnl ?? 0, sessionCcy, true)}
          tone={(m?.unrealizedPnl ?? 0) > 0 ? 'pos' : (m?.unrealizedPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Today's P&L"
          value={fmtMoney(m?.dailyPnl ?? 0, sessionCcy, true)}
          tone={(m?.dailyPnl ?? 0) > 0 ? 'pos' : (m?.dailyPnl ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox
          label="Overall Return %"
          value={`${(m?.overallReturnPct ?? 0) >= 0 ? '+' : ''}${(m?.overallReturnPct ?? 0).toFixed(2)}%`}
          tone={(m?.overallReturnPct ?? 0) > 0 ? 'pos' : (m?.overallReturnPct ?? 0) < 0 ? 'neg' : 'flat'}
        />
        <MetricBox label="Open Positions" value={String(m?.openPositionsCount ?? 0)} />
        <MetricBox label="Pending Orders" value={String(m?.pendingOrdersCount ?? 0)} />
        <MetricBox label="Completed Trades" value={String(m?.totalTrades ?? 0)} />
        <MetricBox label="Winning Trades" value={String(m?.winningTrades ?? 0)} tone="pos" />
        <MetricBox label="Losing Trades" value={String(m?.losingTrades ?? 0)} tone="neg" />
        <MetricBox
          label="Win Rate"
          value={`${(m?.winRatePct ?? 0).toFixed(1)}%`}
          tone={(m?.winRatePct ?? 0) >= 50 ? 'pos' : 'flat'}
        />
      </div>

      {/* 3-Pane Trading Terminal (Left: Watchlist, Center: Chart, Right: Order Ticket) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Pane: Asset Watchlist */}
        <div className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white">Asset Watchlist</h2>
              <button
                type="button"
                onClick={loadWatchlist}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${watchlistLoading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={watchlistSearch}
                onChange={(e) => setWatchlistSearch(e.target.value)}
                placeholder="Search symbol or exchange..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['All', 'Stocks', 'Gold', 'Crypto', 'Forex'] as WatchlistFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWatchlistFilter(cat)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
                    watchlistFilter === cat
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[465px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {watchlistLoading && watchlist.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 text-center">Loading market watchlist...</div>
            ) : filteredWatchlist.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 text-center">No matching instruments.</div>
            ) : (
              filteredWatchlist.map((item) => {
                const isSelected = item.symbol === selectedSymbol;
                const isUp = (item.changePercent ?? 0) >= 0;
                return (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => setSelectedSymbol(item.symbol)}
                    className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/30 border-l-2 border-l-sky-500'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.displayName}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {item.exchange} · {item.quoteCurrency} · {item.feedType}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {fmtPrice(item.price, item.quoteCurrency)}
                      </div>
                      <div
                        className={`text-[10px] font-mono tabular-nums font-semibold ${
                          item.changePercent == null
                            ? 'text-slate-400'
                            : isUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {item.changePercent != null ? `${isUp ? '+' : ''}${item.changePercent.toFixed(2)}%` : '—'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center Pane: Interactive Market Chart */}
        <div className="xl:col-span-6">
          <LiveCandlestickChart
            chartData={chartData}
            loading={chartLoading}
            error={chartError}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            onRefresh={() => loadChart(selectedSymbol, timeframe)}
            tradeOverlay={activeOverlay}
            signalMarkers={chartMarkers}
            height={445}
          />
        </div>

        {/* Right Pane: Virtual Order Placement Ticket */}
        <form
          onSubmit={handleReviewAndPlaceOrder}
          className="xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3.5"
        >
          <div className="pb-2.5 border-b border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Virtual Order Ticket
            </div>
            <div className="flex items-baseline justify-between gap-2 mt-0.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {chartData?.displayName || selectedWatchItem?.displayName || selectedSymbol}
              </h2>
              <span className="text-xs font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400 shrink-0">
                {fmtPrice(currentLivePrice, chartData?.quoteCurrency || selectedWatchItem?.quoteCurrency)}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {chartData?.exchange || selectedWatchItem?.exchange || 'Market'} · Quote{' '}
              {chartData?.quoteCurrency || selectedWatchItem?.quoteCurrency || 'USD'} ·{' '}
              {chartData?.feedType || selectedWatchItem?.feedType || 'DELAYED'}
            </div>
          </div>

          {/* BUY / SELL Toggle */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              BUY / LONG
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                side === 'SELL'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              SELL / SHORT
            </button>
          </div>

          {/* Order Type */}
          <div className="grid grid-cols-3 gap-1">
            {(['MARKET', 'LIMIT', 'STOP'] as const).map((ot) => (
              <button
                key={ot}
                type="button"
                onClick={() => setOrderType(ot)}
                className={`py-1.5 rounded-md text-[11px] font-semibold ${
                  orderType === ot
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                {ot}
              </button>
            ))}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Quantity / Units
            </label>
            <input
              type="number"
              step="any"
              min="0.0001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
            />
          </div>

          {orderType === 'LIMIT' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Limit Trigger Price
              </label>
              <input
                type="number"
                step="any"
                value={limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
                placeholder={currentLivePrice != null ? String(currentLivePrice) : ''}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          )}

          {orderType === 'STOP' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Stop Trigger Price
              </label>
              <input
                type="number"
                step="any"
                value={stopPrice}
                onChange={(e) => setStopPrice(e.target.value)}
                placeholder={currentLivePrice != null ? String(currentLivePrice) : ''}
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* SL / TP Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Stop-Loss (Rec.)
              </label>
              <input
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                placeholder="Optional"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Take-Profit
              </label>
              <input
                type="number"
                step="any"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                placeholder="Optional"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1320] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Order Value Summary */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1320] p-3 space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Est. Order Value</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {fmtMoney(estimatedOrderValue, sessionCcy)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Est. Fees &amp; Slippage</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {fmtMoney(estimatedFees, sessionCcy)}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Available Virtual Cash</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  estimatedOrderValue + estimatedFees > availableCash
                    ? 'text-red-500'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {fmtMoney(availableCash, sessionCcy)}
              </span>
            </div>
          </div>

          {!stopLoss.trim() && (
            <div className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              No Stop-Loss set — AI Risk Guard will warn before execution.
            </div>
          )}

          <button
            type="submit"
            disabled={checkingRisk || placingOrder || snapshot?.session.status === 'PAUSED' || currentLivePrice == null}
            className={`w-full py-2.5 rounded-lg text-xs font-bold text-white transition-colors disabled:opacity-50 ${
              side === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            {checkingRisk
              ? 'Running Pre-Order AI Risk Check...'
              : placingOrder
                ? 'Executing Virtual Order...'
                : `Review Risk & Place Virtual ${side}`}
          </button>
        </form>
      </div>

      {/* Lower Tabbed Workspace */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'positions', label: `Open Positions (${snapshot?.openPositions.length ?? 0})` },
              { id: 'orders', label: `Order History (${snapshot?.allOrders.length ?? 0})` },
              { id: 'analytics', label: 'P&L Analytics (10 Graphs)' },
              { id: 'report', label: 'Simulation Report & PDF' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkspaceTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                workspaceTab === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Open Positions */}
        {workspaceTab === 'positions' && (
          <div className="overflow-x-auto">
            {!snapshot || snapshot.openPositions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No active open virtual positions. Select an instrument from the watchlist and place a virtual Market, Limit, or Stop order above.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                    <th className="py-2.5 px-4">Asset</th>
                    <th className="py-2.5 px-3">Side</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Entry</th>
                    <th className="py-2.5 px-3 text-right">Live Price</th>
                    <th className="py-2.5 px-3 text-right">Stop-Loss</th>
                    <th className="py-2.5 px-3 text-right">Take-Profit</th>
                    <th className="py-2.5 px-3 text-right">Invested</th>
                    <th className="py-2.5 px-3 text-right">Unrealized P&amp;L</th>
                    <th className="py-2.5 px-3 text-right">P&amp;L %</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {snapshot.openPositions.map((pos) => {
                    const isEditing = editingOrderId === pos.id;
                    const pnl = pos.unrealizedPnl ?? 0;
                    const pnlPct = pos.pnlPct ?? 0;
                    return (
                      <tr key={pos.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                          <button
                            type="button"
                            onClick={() => setSelectedSymbol(pos.symbol)}
                            className="hover:text-sky-500 text-left"
                          >
                            {pos.displayName}
                          </button>
                        </td>
                        <td
                          className={`py-2.5 px-3 font-bold ${
                            pos.side === 'BUY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {pos.side}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">{pos.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(pos.entryPrice, pos.quoteCurrency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(pos.currentPrice ?? pos.entryPrice, pos.quoteCurrency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={editSlVal}
                              onChange={(e) => setEditSlVal(e.target.value)}
                              className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-right text-xs"
                            />
                          ) : pos.stopLoss != null ? (
                            fmtPrice(pos.stopLoss, pos.quoteCurrency)
                          ) : (
                            <span className="text-amber-500">None</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={editTpVal}
                              onChange={(e) => setEditTpVal(e.target.value)}
                              className="w-20 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-right text-xs"
                            />
                          ) : pos.takeProfit != null ? (
                            fmtPrice(pos.takeProfit, pos.quoteCurrency)
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {fmtMoney(pos.investedAmount ?? pos.entryPrice * pos.quantity, sessionCcy)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums font-bold ${
                            pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {fmtMoney(pnl, sessionCcy, true)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                            pnlPct >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {pnlPct >= 0 ? '+' : ''}
                          {pnlPct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveSlTp(pos.id)}
                                disabled={busyOrderId === pos.id}
                                className="px-2 py-1 rounded bg-sky-600 text-white text-[11px] font-semibold"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOrderId(pos.id);
                                  setEditSlVal(pos.stopLoss != null ? String(pos.stopLoss) : '');
                                  setEditTpVal(pos.takeProfit != null ? String(pos.takeProfit) : '');
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:border-sky-500"
                              >
                                <Sliders className="w-3 h-3" /> SL/TP
                              </button>
                              <button
                                type="button"
                                onClick={() => handleClosePosition(pos.id)}
                                disabled={busyOrderId === pos.id}
                                className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold disabled:opacity-50"
                              >
                                {busyOrderId === pos.id ? 'Closing...' : 'Close'}
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Order History */}
        {workspaceTab === 'orders' && (
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(['ALL', 'COMPLETED', 'PENDING', 'CANCELLED', 'REJECTED'] as OrderStatusFilter[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                      orderStatusFilter === st
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={loadOrderHistory}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                Refresh Log
              </button>
            </div>

            <div className="overflow-x-auto">
              {loadingOrders ? (
                <div className="p-6 text-center text-xs text-slate-500">Loading order ledger...</div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No orders matching status filter &ldquo;{orderStatusFilter}&rdquo;.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                      <th className="py-2 px-3">Order ID</th>
                      <th className="py-2 px-3">Asset</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Side</th>
                      <th className="py-2 px-3 text-right">Qty</th>
                      <th className="py-2 px-3 text-right">Entry</th>
                      <th className="py-2 px-3 text-right">Execution</th>
                      <th className="py-2 px-3 text-right">Fees</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Date / Time</th>
                      <th className="py-2 px-3 text-right">Notes / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="py-2 px-3 font-mono text-slate-500">#{ord.id}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{ord.displayName}</td>
                        <td className="py-2 px-3 font-mono">{ord.orderType}</td>
                        <td
                          className={`py-2 px-3 font-bold ${
                            ord.side === 'BUY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {ord.side}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">{ord.quantity}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {fmtPrice(ord.entryPrice, ord.quoteCurrency)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {ord.executionPrice != null ? fmtPrice(ord.executionPrice, ord.quoteCurrency) : '—'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {fmtMoney(ord.fees ?? 0, sessionCcy)}
                        </td>
                        <td className="py-2 px-3 font-semibold">
                          <span
                            className={
                              ord.status === 'OPEN' || ord.status === 'CLOSED'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : ord.status === 'PENDING'
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : ord.status === 'REJECTED'
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-slate-500'
                            }
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-500 whitespace-nowrap">
                          {new Date(ord.createdAt).toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right">
                          {ord.status === 'PENDING' ? (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(ord.id)}
                              disabled={busyOrderId === ord.id}
                              className="px-2 py-1 rounded border border-red-300 dark:border-red-900/60 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                            >
                              Cancel Order
                            </button>
                          ) : ord.rejectionReason ? (
                            <span className="text-[11px] text-red-600 dark:text-red-400">{ord.rejectionReason}</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: P&L Analytics (10 Graphs) */}
        {workspaceTab === 'analytics' && snapshot && (
          <div className="p-4">
            <PnlAnalyticsPanel
              analytics={snapshot.analytics}
              range={pnlRange}
              customFrom={pnlFrom}
              customTo={pnlTo}
              onRangeChange={setPnlRange}
              onCustomDateChange={(f, t) => {
                setPnlFrom(f);
                setPnlTo(t);
              }}
              title={`Paper Trading P&L Analytics — ${snapshot.session.name}`}
            />
          </div>
        )}

        {/* Tab 4: Simulation Report & PDF Export */}
        {workspaceTab === 'report' && (
          <div className="p-5 space-y-5">
            {loadingReport && !simReport ? (
              <div className="py-10 text-center text-xs text-slate-500">Generating paper trading performance report...</div>
            ) : simReport ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-sky-500" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        Simulation Performance Report — {simReport.sessionName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Generated {new Date(simReport.generatedAt).toLocaleString()} · Virtual Capital ({simReport.currency})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadSimReport}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Refresh Report
                    </button>
                    <button
                      type="button"
                      onClick={() => exportSimPerformanceReportPdf(simReport)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF Report
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{simReport.aiSummary}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Initial Balance" value={fmtMoney(simReport.initialBalance, simReport.currency)} />
                  <MetricBox label="Final Equity" value={fmtMoney(simReport.finalEquity, simReport.currency)} />
                  <MetricBox
                    label="Net P&L"
                    value={fmtMoney(simReport.netPnl, simReport.currency, true)}
                    tone={simReport.netPnl >= 0 ? 'pos' : 'neg'}
                  />
                  <MetricBox
                    label="Return %"
                    value={`${simReport.returnPct >= 0 ? '+' : ''}${simReport.returnPct.toFixed(2)}%`}
                    tone={simReport.returnPct >= 0 ? 'pos' : 'neg'}
                  />
                  <MetricBox label="Win Rate" value={`${simReport.winRatePct.toFixed(1)}%`} />
                  <MetricBox
                    label="Profit Factor"
                    value={simReport.profitFactor != null ? simReport.profitFactor.toFixed(2) : '—'}
                  />
                  <MetricBox
                    label="Best Trade"
                    value={simReport.bestTrade ? `${simReport.bestTrade.symbol} (+${simReport.bestTrade.netPnl.toFixed(2)})` : '—'}
                    tone="pos"
                  />
                  <MetricBox
                    label="Worst Trade"
                    value={simReport.worstTrade ? `${simReport.worstTrade.symbol} (${simReport.worstTrade.netPnl.toFixed(2)})` : '—'}
                    tone="neg"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Portfolio Risk Analysis</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {simReport.riskAnalysis.summary}
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-500 block">Exposure</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.currentExposurePct}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">SL Coverage</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.stopLossCoveragePct}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Max Concentration</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {simReport.riskAnalysis.topAssetConcentrationPct}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">AI Recommendations</h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {simReport.aiRecommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">Select a session to generate its simulation report.</div>
            )}
          </div>
        )}
      </div>

      {/* Pre-Order AI Risk Warning Modal */}
      {pendingRiskCheck && pendingClientOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert
                  className={`w-5 h-5 ${
                    pendingRiskCheck.riskCategory === 'CRITICAL RISK'
                      ? 'text-red-500'
                      : pendingRiskCheck.riskCategory === 'HIGH RISK'
                        ? 'text-orange-500'
                        : 'text-amber-500'
                  }`}
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Pre-Order AI Risk Warning — {pendingRiskCheck.riskCategory}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {pendingRiskCheck.displayName} ({pendingRiskCheck.side} {pendingRiskCheck.orderType}) · Risk Score{' '}
                    <span className="font-mono font-bold">{pendingRiskCheck.overallScore}/100</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingRiskCheck(null);
                  setPendingClientOrderId(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1320] p-3 font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-500 block">Portfolio Exposure</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.exposureAfterPct}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Capital At Risk</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.capitalAtRiskPct != null
                      ? `${pendingRiskCheck.metrics.capitalAtRiskPct}%`
                      : 'Unbounded (No SL)'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Market ATR %</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {pendingRiskCheck.metrics.marketAtrPct != null ? `${pendingRiskCheck.metrics.marketAtrPct}%` : '—'}
                  </span>
                </div>
              </div>

              {pendingRiskCheck.detectedIssues.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">Detected Risk Flags:</div>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {pendingRiskCheck.detectedIssues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pendingRiskCheck.recommendations.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">Preventive Recommendations:</div>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                    {pendingRiskCheck.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50/70 dark:bg-[#0D1320]">
              <button
                type="button"
                onClick={() => {
                  setPendingRiskCheck(null);
                  setPendingClientOrderId(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel &amp; Adjust Order
              </button>
              <button
                type="button"
                disabled={placingOrder}
                onClick={() => executeVirtualOrder(pendingClientOrderId)}
                className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-semibold text-white disabled:opacity-50"
              >
                {placingOrder ? 'Executing...' : 'Confirm Virtual Order Anyway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricBox: React.FC<{
  label: string;
  value: string;
  tone?: 'pos' | 'neg' | 'flat';
  highlight?: boolean;
}> = ({ label, value, tone = 'flat', highlight = false }) => {
  const color =
    tone === 'pos'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'neg'
        ? 'text-red-600 dark:text-red-400'
        : 'text-slate-900 dark:text-white';
  return (
    <div
      className={`rounded-lg border p-2.5 space-y-0.5 ${
        highlight
          ? 'border-sky-500/40 bg-sky-50/40 dark:bg-sky-950/20'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
      }`}
    >
      <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">{label}</div>
      <div className={`text-xs font-bold font-mono tabular-nums truncate ${color}`}>{value}</div>
    </div>
  );
};
```

---
## File: `src/components/PnlAnalyticsPanel.tsx`

```tsx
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
```

---
## File: `src/components/HistoryView.tsx`

```tsx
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
```

---
## File: `src/components/ReportsView.tsx`

```tsx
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
```

---
## File: `src/components/SettingsView.tsx`

```tsx
import React, { useState } from 'react';
import { CheckCircle2, LogOut, Moon, Sun, KeyRound, User } from 'lucide-react';
import { apiRequest } from '../utils/api';
import type { PublicUser } from '../types';

interface SettingsViewProps {
  user: PublicUser;
  theme: 'dark' | 'light';
  onUserUpdated: (user: PublicUser) => void;
  onSetTheme: (theme: 'dark' | 'light') => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  theme,
  onUserUpdated,
  onSetTheme,
  onLogout,
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [baseCurrency, setBaseCurrency] = useState(user.baseCurrency || 'USD');
  const [riskAlerts, setRiskAlerts] = useState(user.notifications.riskAlerts);
  const [macroEvents, setMacroEvents] = useState(user.notifications.macroEvents);
  const [weeklySummary, setWeeklySummary] = useState(user.notifications.weeklySummary);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/settings/profile', {
        method: 'PUT',
        body: {
          fullName: fullName.trim(),
          baseCurrency,
          theme,
          notifications: { riskAlerts, macroEvents, weeklySummary },
        },
      });
      onUserUpdated(res.user);
      setProfileMsg('Profile, theme, and notification preferences saved.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleThemeChange = async (nextTheme: 'dark' | 'light') => {
    onSetTheme(nextTheme);
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/settings/profile', {
        method: 'PUT',
        body: {
          fullName: fullName.trim() || user.fullName,
          baseCurrency,
          theme: nextTheme,
          notifications: { riskAlerts, macroEvents, weeklySummary },
        },
      });
      onUserUpdated(res.user);
    } catch {
      // Theme already applied visually
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordErr(null);
    if (newPassword.length < 8) {
      setPasswordErr('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordErr('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/settings/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
      setPasswordMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your trader profile, display appearance, alert preferences, and account security.
        </p>
      </div>

      {/* Profile & Preferences */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <User className="w-4 h-4 text-sky-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Trader Profile &amp; Preferences</h2>
        </div>

        {profileMsg && (
          <div className="rounded-lg border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{profileMsg}</span>
          </div>
        )}
        {profileErr && (
          <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
            {profileErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Email Address</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60 px-3.5 py-2 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Default Account Base Currency
            </label>
            <select
              value={baseCurrency}
              onChange={(e) => setBaseCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="USD">USD — US Dollar</option>
              <option value="INR">INR — Indian Rupee</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Workspace Theme</label>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange('light')}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Notification Preferences</div>
          <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={riskAlerts}
              onChange={(e) => setRiskAlerts(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600"
            />
            High &amp; Critical Risk Warnings (Score &ge; 61)
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={macroEvents}
              onChange={(e) => setMacroEvents(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600"
            />
            Central Bank &amp; High-Impact Forex Macro Event Reminders
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={weeklySummary}
              onChange={(e) => setWeeklySummary(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-600"
            />
            Weekly CSV Performance &amp; Drawdown Digest
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors"
          >
            {savingProfile ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <KeyRound className="w-4 h-4 text-sky-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Change Password</h2>
        </div>

        {passwordMsg && (
          <div className="rounded-lg border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            {passwordMsg}
          </div>
        )}
        {passwordErr && (
          <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
            {passwordErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1320] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-60 text-xs font-semibold text-white transition-colors"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Sign Out Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Session Sign Out</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Revoke your current active session token and return to the login portal.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-lg border border-red-300 dark:border-red-900/70 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );
};
```
