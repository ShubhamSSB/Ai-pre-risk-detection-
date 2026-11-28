# Veltrix FX — AI Forex Market Analysis, Risk Detection & Prevention System

An AI-powered Forex and financial market analytics platform built for retail traders, featuring:

1. **AI Financial Market Analysis**: Four-layer intelligence (Technical Indicators, Market Flow, Grounded Financial News & Sentiment, Macroeconomic / Central Bank Analysis) with interactive charts and transparent data provenance.
2. **AI-Based Risk Detection & Prevention Engine**: Transparent 0–100 pre-trade risk scoring across 13 measurable Forex and behavioral risk factors with live ATR volatility context and preventive action plans.
3. **CSV File Upload & AI Trading Performance Analysis**: Broker CSV validation, manual column mapping, 8 interactive Recharts performance/drawdown visualizations, AI behavioral coaching, and downloadable PDF reports.

## Local Setup in VS Code

### Prerequisites
- Node.js 20+ (Node 22+ recommended)
- npm

### Installation & Running Locally
1. Open the project folder in VS Code and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env`.
3. Start the full-stack development server (Express API + Vite React frontend on port 3000):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser, create an account on the first screen, and begin exploring all three modules.

### Production Build
```bash
npm run build
NODE_ENV=production npm start
```

## Database Architecture
- Initializes automatically on SQLite (`./data/veltrix_fx.db`) using a PostgreSQL-compatible relational schema (`users`, `sessions`, `password_resets`, `market_analyses`, `risk_assessments`, `csv_analyses`).
- No external database setup is required to run locally.
