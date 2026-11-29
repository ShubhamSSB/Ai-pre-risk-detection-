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
