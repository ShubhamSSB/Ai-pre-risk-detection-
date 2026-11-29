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
