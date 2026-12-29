import { BaseWidget } from '../base.js';

const MARKET_CACHE_KEY = 'progrid_market_rates_cache_v2';
const LEGACY_MARKET_CACHE_KEY = 'progrid_market_rates_cache';
const MARKET_HISTORY_KEY = 'progrid_market_history_cache';
const MARKET_OHLC_KEY = 'progrid_market_ohlc_cache_v5';
const MARKET_CUSTOM_ASSETS_KEY = 'progrid_custom_market_assets';
const LIVE_REFRESH_INTERVAL_MS = 15000;

export function migrateLegacyAssetId(id) {
    const clean = String(id || '').trim().toUpperCase();
    if (clean === 'TON' || clean === 'TONCOIN' || clean === 'TONUSDT') return 'GRAM';
    return clean;
}

export const TGJU_OHLC_CONFIG = {
    USDIRR:   { slug: 'price_dollar_rl', divisor: 10, label: 'TGJU Real FX OHLC' },
    USDT:     { slug: 'crypto-tether-irr', divisor: 10, label: 'TGJU Real Tether OHLC' },
    GOLD_18K: { slug: 'geram18', divisor: 10, label: 'TGJU Real Gold 18K OHLC' },
    COIN:     { slug: 'sekee', divisor: 10, label: 'TGJU Real Emami Coin OHLC' },
    GOLD:     { slug: 'ons', divisor: 1, label: 'TGJU Real Gold (oz) OHLC' },
    SILVER:   { slug: 'silver', divisor: 1, label: 'TGJU Real Silver OHLC' },
    OIL:      { slug: 'oil', divisor: 1, label: 'TGJU Real Oil OHLC' }
};

export const CHART_TIMEFRAMES = {
    '1m':  { label: '1m',  tv: '1',   bn: '1m',  cbGran: 60,    limit: 300, inlineVisible: 40, defaultVisible: 55, cgDays: '1',   stepMs: 60 * 1000,            intraday: true,  maxAgeMs: 45000 },
    '15m': { label: '15m', tv: '15',  bn: '15m', cbGran: 900,   limit: 300, inlineVisible: 32, defaultVisible: 48, cgDays: '1',   stepMs: 15 * 60 * 1000,       intraday: true,  maxAgeMs: 120000 },
    '1H':  { label: '1H',  tv: '60',  bn: '1h',  cbGran: 3600,  limit: 300, inlineVisible: 36, defaultVisible: 48, cgDays: '7',   stepMs: 60 * 60 * 1000,       intraday: true,  maxAgeMs: 240000 },
    '4H':  { label: '4H',  tv: '240', bn: '4h',  cbGran: 21600, limit: 300, inlineVisible: 40, defaultVisible: 52, cgDays: '30',  stepMs: 4 * 60 * 60 * 1000,   intraday: true,  maxAgeMs: 420000 },
    '1D':  { label: '1D',  tv: 'D',   bn: '1d',  cbGran: 86400, limit: 365, inlineVisible: 30, defaultVisible: 45, cgDays: '90',  stepMs: 24 * 60 * 60 * 1000,  intraday: false, maxAgeMs: 600000 },
    '1W':  { label: '1W',  tv: 'W',   bn: '1w',  cbGran: 86400, limit: 156, inlineVisible: 26, defaultVisible: 42, cgDays: '365', stepMs: 7 * 24 * 60 * 60 * 1000, intraday: false, maxAgeMs: 900000, agg: 'week' },
    '1M':  { label: '1M',  tv: 'M',   bn: '1M',  cbGran: 86400, limit: 60,  inlineVisible: 18, defaultVisible: 24, cgDays: 'max', stepMs: 30 * 24 * 60 * 60 * 1000, intraday: false, maxAgeMs: 1800000, agg: 'month' },
    '3M':  { label: '3M',  tv: 'D',   bn: '1d',  cbGran: 86400, limit: 400, inlineVisible: 65, defaultVisible: 90, cgDays: '180', stepMs: 24 * 60 * 60 * 1000,  intraday: false, maxAgeMs: 900000 },
    '1Y':  { label: '1Y',  tv: 'W',   bn: '1w',  cbGran: 86400, limit: 156, inlineVisible: 44, defaultVisible: 52, cgDays: '365', stepMs: 7 * 24 * 60 * 60 * 1000, intraday: false, maxAgeMs: 1800000, agg: 'week' }
};

export const WIDGET_QUICK_RANGES = ['1m', '15m', '1H', '1D', '1W'];
export const DAILY_QUICK_RANGES  = ['1D', '1W', '1M', '3M', '1Y'];
export const MODAL_RANGES        = ['1m', '15m', '1H', '4H', '1D', '1W', '1M'];
export const DAILY_MODAL_RANGES  = ['1D', '1W', '1M', '3M', '1Y'];

const TV_SYMBOLS = {
    BTC: 'BINANCE:BTCUSDT',
    ETH: 'BINANCE:ETHUSDT',
    SOL: 'BINANCE:SOLUSDT',
    GRAM: 'BINANCE:GRAMUSDT',
    BNB: 'BINANCE:BNBUSDT',
    XRP: 'BINANCE:XRPUSDT',
    DOGE: 'BINANCE:DOGEUSDT',
    ADA: 'BINANCE:ADAUSDT',
    AVAX: 'BINANCE:AVAXUSDT',
    TRX: 'BINANCE:TRXUSDT',
    LINK: 'BINANCE:LINKUSDT',
    DOT: 'BINANCE:DOTUSDT',
    SUI: 'BINANCE:SUIUSDT',
    PEPE: 'BINANCE:PEPEUSDT',
    SHIB: 'BINANCE:SHIBUSDT',
    LTC: 'BINANCE:LTCUSDT',
    NEAR: 'BINANCE:NEARUSDT',
    ARB: 'BINANCE:ARBUSDT',
    OP: 'BINANCE:OPUSDT',
    ATOM: 'BINANCE:ATOMUSDT',
    XLM: 'BINANCE:XLMUSDT',
    ZEC: 'BINANCE:ZECUSDT',
    XMR: 'KRAKEN:XMRUSD',
    HYPE: 'BINANCE:HYPEUSDT',
    TAO: 'BINANCE:TAOUSDT',
    INJ: 'BINANCE:INJUSDT',
    RENDER: 'BINANCE:RENDERUSDT',
    APT: 'BINANCE:APTUSDT',
    BCH: 'BINANCE:BCHUSDT',
    UNI: 'BINANCE:UNIUSDT',
    AAVE: 'BINANCE:AAVEUSDT',
    FIL: 'BINANCE:FILUSDT',
    FET: 'BINANCE:FETUSDT',
    ICP: 'BINANCE:ICPUSDT',
    ALGO: 'BINANCE:ALGOUSDT',
    STX: 'BINANCE:STXUSDT',
    SEI: 'BINANCE:SEIUSDT',
    TIA: 'BINANCE:TIAUSDT',
    JUP: 'BINANCE:JUPUSDT',
    ONDO: 'BINANCE:ONDOUSDT',
    ENA: 'BINANCE:ENAUSDT',
    GOLD: 'OANDA:XAUUSD',
    SILVER: 'OANDA:XAGUSD',
    OIL: 'TVC:UKOIL',
    EURUSD: 'FX:EURUSD',
    GBPUSD: 'FX:GBPUSD',
    USDJPY: 'FX:USDJPY',
    USDCHF: 'FX:USDCHF',
    AUDUSD: 'FX:AUDUSD',
    USDCAD: 'FX:USDCAD',
    NZDUSD: 'FX:NZDUSD',
    EURGBP: 'FX:EURGBP',
    EURJPY: 'FX:EURJPY',
    GBPJPY: 'FX:GBPJPY'
};

const FOREX_PAIRS = {
    EURUSD: { base: 'EUR', quote: 'USD', dp: 4 },
    GBPUSD: { base: 'GBP', quote: 'USD', dp: 4 },
    USDJPY: { base: 'USD', quote: 'JPY', dp: 2 },
    USDCHF: { base: 'USD', quote: 'CHF', dp: 4 },
    AUDUSD: { base: 'AUD', quote: 'USD', dp: 4 },
    USDCAD: { base: 'USD', quote: 'CAD', dp: 4 },
    NZDUSD: { base: 'NZD', quote: 'USD', dp: 4 },
    EURGBP: { base: 'EUR', quote: 'GBP', dp: 4 },
    EURJPY: { base: 'EUR', quote: 'JPY', dp: 2 },
    GBPJPY: { base: 'GBP', quote: 'JPY', dp: 2 }
};

const KNOWN_FX_CODES = new Set([
    'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD',
    'CNY', 'HKD', 'SGD', 'KRW', 'INR', 'TRY', 'SEK', 'NOK',
    'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'ISK', 'BRL',
    'MXN', 'ZAR', 'THB', 'MYR', 'IDR', 'PHP', 'ILS'
]);
const FX_TWO_DP_QUOTES = new Set(['JPY', 'KRW', 'IDR', 'HUF', 'ISK']);
let _frankfurterCurrenciesCache = null;
let _frankfurterCurrenciesTs = 0;
let _frankfurterRatesCache = null;
let _frankfurterRatesTs = 0;

function getForexPairMeta(id) {
    if (!id || typeof id !== 'string') return null;
    const upper = id.toUpperCase();
    if (FOREX_PAIRS[upper]) return FOREX_PAIRS[upper];
    if (!/^[A-Z]{6}$/.test(upper)) return null;
    const base = upper.slice(0, 3);
    const quote = upper.slice(3, 6);
    if (base === quote) return null;
    const dict = _frankfurterCurrenciesCache;
    const hasBase = (dict && dict[base]) || KNOWN_FX_CODES.has(base);
    const hasQuote = (dict && dict[quote]) || KNOWN_FX_CODES.has(quote);
    if (!hasBase || !hasQuote) return null;
    return { base, quote, dp: FX_TWO_DP_QUOTES.has(quote) ? 2 : 4 };
}

async function ensureFrankfurterCurrencies() {
    if (_frankfurterCurrenciesCache && Date.now() - _frankfurterCurrenciesTs < 86400000) {
        return _frankfurterCurrenciesCache;
    }
    try {
        const res = await fetch('https://api.frankfurter.dev/v1/currencies', { signal: AbortSignal.timeout(3500) });
        if (res.ok) {
            const data = await res.json();
            if (data && typeof data === 'object' && data.USD) {
                _frankfurterCurrenciesCache = data;
                _frankfurterCurrenciesTs = Date.now();
                return data;
            }
        }
    } catch (_) {}
    return _frankfurterCurrenciesCache;
}

async function ensureFrankfurterLatestRates() {
    if (_frankfurterRatesCache && Date.now() - _frankfurterRatesTs < 300000) {
        return _frankfurterRatesCache;
    }
    try {
        const res = await fetch('https://api.frankfurter.dev/v1/latest?base=USD', { signal: AbortSignal.timeout(3500) });
        if (res.ok) {
            const data = await res.json();
            if (data && data.rates && typeof data.rates === 'object') {
                _frankfurterRatesCache = data.rates;
                _frankfurterRatesTs = Date.now();
                return data.rates;
            }
        }
    } catch (_) {}
    return _frankfurterRatesCache;
}

const BINANCE_KLINE_PAIRS = {
    BTC: 'BTCUSDT',
    ETH: 'ETHUSDT',
    SOL: 'SOLUSDT',
    GRAM: 'GRAMUSDT',
    BNB: 'BNBUSDT',
    XRP: 'XRPUSDT',
    DOGE: 'DOGEUSDT',
    ADA: 'ADAUSDT',
    AVAX: 'AVAXUSDT',
    TRX: 'TRXUSDT',
    LINK: 'LINKUSDT',
    DOT: 'DOTUSDT',
    SUI: 'SUIUSDT',
    PEPE: 'PEPEUSDT',
    SHIB: 'SHIBUSDT',
    LTC: 'LTCUSDT',
    NEAR: 'NEARUSDT',
    ARB: 'ARBUSDT',
    OP: 'OPUSDT',
    ATOM: 'ATOMUSDT',
    XLM: 'XLMUSDT',
    ZEC: 'ZECUSDT',
    XMR: '',
    KAS: '',
    HYPE: 'HYPEUSDT',
    TAO: 'TAOUSDT',
    INJ: 'INJUSDT',
    RENDER: 'RENDERUSDT',
    APT: 'APTUSDT',
    BCH: 'BCHUSDT',
    UNI: 'UNIUSDT',
    AAVE: 'AAVEUSDT',
    FIL: 'FILUSDT',
    FET: 'FETUSDT',
    ICP: 'ICPUSDT',
    ALGO: 'ALGOUSDT',
    STX: 'STXUSDT',
    SEI: 'SEIUSDT',
    TIA: 'TIAUSDT',
    JUP: 'JUPUSDT',
    ONDO: 'ONDOUSDT',
    ENA: 'ENAUSDT',
    GOLD: 'PAXGUSDT'
};

const COINGECKO_IDS = {
    BTC: 'bitcoin',
    ETH: 'ethereum',
    SOL: 'solana',
    GRAM: 'the-open-network',
    ZEC: 'zcash',
    XMR: 'monero',
    KAS: 'kaspa',
    HYPE: 'hyperliquid',
    TAO: 'bittensor',
    INJ: 'injective-protocol',
    RENDER: 'render-token',
    APT: 'aptos',
    BCH: 'bitcoin-cash',
    UNI: 'uniswap',
    AAVE: 'aave',
    FIL: 'filecoin',
    FET: 'fetch-ai',
    ICP: 'internet-computer',
    ALGO: 'algorand',
    STX: 'blockstack',
    SEI: 'sei-network',
    TIA: 'celestia',
    JUP: 'jupiter-exchange-solana',
    ONDO: 'ondo-finance',
    ENA: 'ethena',
    BNB: 'binancecoin',
    XRP: 'ripple',
    DOGE: 'dogecoin',
    ADA: 'cardano',
    AVAX: 'avalanche-2',
    TRX: 'tron',
    LINK: 'chainlink',
    DOT: 'polkadot',
    SUI: 'sui',
    PEPE: 'pepe',
    SHIB: 'shiba-inu',
    LTC: 'litecoin',
    NEAR: 'near'
};

const ASSET_SVGS = {
    BTC: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#f7931a"/><path d="M15.2 10.3c.3-.8.2-1.7-.5-2.2-.6-.5-1.5-.7-2.6-.7V6h-1.2v1.4h-.9V6H8.8v1.4H7v1.4h1.1c.3 0 .4.2.4.4v5.6c0 .2-.1.4-.4.4H7v1.4h1.8V18h1.2v-1.4h.9V18h1.2v-1.4c2.1 0 3.5-.8 3.6-2.5 0-1-.5-1.7-1.3-2.1.9-.3 1.2-1 1-1.7zm-4-1.9h1.7c.9 0 1.5.3 1.5 1s-.6 1-1.5 1h-1.7V8.4zm2.1 6.2h-2.1v-2.2h2.1c1 0 1.7.4 1.7 1.1s-.7 1.1-1.7 1.1z" fill="#fff"/></svg>`,
    ETH: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#627eea"/><path d="M12 4l-4.5 7.5L12 14l4.5-2.5L12 4z" fill="#fff" fill-opacity=".8"/><path d="M7.5 11.5L12 14v-5.5L7.5 11.5z" fill="#fff" fill-opacity=".5"/><path d="M12 14l4.5-2.5L12 8.5V14z" fill="#fff" fill-opacity=".8"/><path d="M7.5 12.5L12 19l4.5-6.5L12 15l-4.5-2.5z" fill="#fff" fill-opacity=".8"/><path d="M12 15v4l4.5-6.5L12 15z" fill="#fff" fill-opacity=".5"/></svg>`,
    USDIRR: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#10b981"/><path d="M7 8h10v8H7z" stroke="#fff" stroke-width="1.4" rx="1.5"/><circle cx="12" cy="12" r="2.2" stroke="#fff" stroke-width="1.3"/><path d="M12 6.5v1.5m0 8V17.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    USDT: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#26a17b"/><path d="M13.4 12.8c-1 .08-2 .08-3 0v4.2H8.6v-4.2c-2.4-.2-4-1-4-2 0-1.1 1.7-1.9 4-2.1V6.2h6.8v2.5c2.3.2 4 1 4 2.1 0 1-1.6 1.8-4 2zm-4.7-1c1.1.1 2.3.1 3.4 0 .7-.1 1.8-.4 2.2-.7-.5-.4-1.7-.6-2.5-.7-1-.1-2.1-.1-3.1 0-.9.1-2 .3-2.5.7.5.3 1.5.6 2.5.7z" fill="#fff"/></svg>`,
    SOL: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#141414"/><path d="M7 8h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 8zm10 3.5H8.5L7 13l1.5 1.5H17l1.5-1.5-1.5-1.5zM7 16h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 16z" fill="#a855f7"/></svg>`,
    GRAM: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#0088cc"/><path d="M12 5l6.5 4.5L12 19 5.5 9.5 12 5zm0 2.2L7.6 9.8 12 16.5l4.4-6.7L12 7.2z" fill="#fff"/></svg>`,
    ZEC: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#f4b728"/><path d="M11.3 5.5h1.4v1.7h2.6v1.4l-4.2 5.8h4.3v1.6h-2.7v1.7h-1.4v-1.7H8.6v-1.4l4.2-5.8H8.7V7.2h2.6V5.5z" fill="#fff"/></svg>`,
    GOLD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#f59e0b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    GOLD_18K: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/><path d="M7 10h10M7 14h6" stroke="#fef3c7" stroke-width="1.4" stroke-linecap="round"/><circle cx="17" cy="14" r="1.5" fill="#fef3c7"/></svg>`,
    COIN: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="9.5" fill="#f59e0b" stroke="#d97706" stroke-width="1.3"/><circle cx="12" cy="12" r="6.5" stroke="#fef3c7" stroke-width="1" stroke-dasharray="2 1.5"/><circle cx="12" cy="12" r="3" fill="#fef3c7"/></svg>`,
    OIL: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#334155"/><path d="M12 5c-2.5 3.5-5 6.5-5 9.5a5 5 0 0 0 10 0c0-3-2.5-6-5-9.5z" fill="#94a3b8"/></svg>`,
    SILVER: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#64748b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#e2e8f0" stroke="#475569" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    EURUSD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#0284c7"/><path d="M14.5 8.5a4 4 0 0 0-5.5 3.5h5.5m-5.5 1.5h5.5a4 4 0 0 1-5.5 3.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M7.5 12h3.5" stroke="#fff" stroke-width="1.6"/></svg>`,
    GBPUSD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#4f46e5"/><path d="M15 7.5a3 3 0 0 0-4.5 2.5c0 2.5 3 4 3 6h-6m5-3.5H9" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

function makeCryptoBadgeSvg(sym, bgColor = '#3b82f6') {
    const clean = String(sym || '?').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4);
    const fs = clean.length >= 4 ? 6.5 : (clean.length === 3 ? 7.5 : 9);
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="${bgColor}"/><text x="12" y="12.5" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="${fs}">${clean}</text></svg>`;
}

const SYMBOL_COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899', '#06b6d4', '#f97316', '#6366f1'];
function getBadgeColorForSymbol(sym) {
    let h = 0;
    for (let i = 0; i < sym.length; i++) h = (h * 31 + sym.charCodeAt(i)) >>> 0;
    return SYMBOL_COLORS[h % SYMBOL_COLORS.length];
}

// Note: Initial price/high/low/change are 0 until real live API data arrives so stale prices are never fabricated.
const ASSET_REGISTRY = [
    { id: 'USDIRR', name: 'US Dollar', symbol: 'USD', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.USDIRR, type: 'forex', unit: 'Toman' },
    { id: 'GOLD_18K', name: 'Gold 18K (Gram)', symbol: 'GOLD 18K', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.GOLD_18K, type: 'commodities', unit: 'Toman' },
    { id: 'COIN', name: 'Emami Gold Coin', symbol: 'COIN', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.COIN, type: 'commodities', unit: 'Toman' },
    { id: 'USDT', name: 'Tether (TMN)', symbol: 'USDT', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.USDT, type: 'crypto', unit: 'Toman' },
    { id: 'GOLD', name: 'Gold (Troy Ounce)', symbol: 'GOLD (oz)', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.GOLD, type: 'commodities', unit: '$' },
    { id: 'BTC', name: 'Bitcoin', symbol: 'BTC', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.BTC, type: 'crypto', unit: '$' },
    { id: 'ETH', name: 'Ethereum', symbol: 'ETH', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.ETH, type: 'crypto', unit: '$' },
    { id: 'SOL', name: 'Solana', symbol: 'SOL', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.SOL, type: 'crypto', unit: '$' },
    { id: 'GRAM', name: 'Gram (prev. TON)', symbol: 'GRAM', keywords: ['ton', 'toncoin', 'the open network'], price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.GRAM, type: 'crypto', unit: '$' },
    { id: 'OIL', name: 'Brent Crude', symbol: 'OIL', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.OIL, type: 'commodities', unit: '$' },
    { id: 'SILVER', name: 'Silver (Ounce)', symbol: 'SILVER', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.SILVER, type: 'commodities', unit: '$' },
    { id: 'EURUSD', name: 'Euro / Dollar', symbol: 'EUR/USD', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.EURUSD, type: 'forex', unit: '' },
    { id: 'GBPUSD', name: 'British Pound', symbol: 'GBP/USD', price: 0, change: 0, high: 0, low: 0, icon: ASSET_SVGS.GBPUSD, type: 'forex', unit: '' },
    { id: 'USDJPY', name: 'USD / Japanese Yen', symbol: 'USD/JPY', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '¥' },
    { id: 'USDCHF', name: 'USD / Swiss Franc', symbol: 'USD/CHF', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '' },
    { id: 'AUDUSD', name: 'AUD / US Dollar', symbol: 'AUD/USD', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '' },
    { id: 'USDCAD', name: 'USD / Canadian Dollar', symbol: 'USD/CAD', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '' },
    { id: 'NZDUSD', name: 'NZD / US Dollar', symbol: 'NZD/USD', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '' },
    { id: 'EURGBP', name: 'Euro / British Pound', symbol: 'EUR/GBP', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '' },
    { id: 'EURJPY', name: 'Euro / Japanese Yen', symbol: 'EUR/JPY', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '¥' },
    { id: 'GBPJPY', name: 'Pound / Japanese Yen', symbol: 'GBP/JPY', price: 0, change: 0, high: 0, low: 0, type: 'forex', unit: '¥' }
];

const EXTRA_CRYPTO_CATALOG = [
    { id: 'BNB', symbol: 'BNB', name: 'BNB', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'XRP', symbol: 'XRP', name: 'Ripple (XRP)', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'DOGE', symbol: 'DOGE', name: 'Dogecoin', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ADA', symbol: 'ADA', name: 'Cardano', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'AVAX', symbol: 'AVAX', name: 'Avalanche', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'TRX', symbol: 'TRX', name: 'TRON', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'LINK', symbol: 'LINK', name: 'Chainlink', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'DOT', symbol: 'DOT', name: 'Polkadot', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'SUI', symbol: 'SUI', name: 'Sui', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'PEPE', symbol: 'PEPE', name: 'Pepe', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'SHIB', symbol: 'SHIB', name: 'Shiba Inu', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'LTC', symbol: 'LTC', name: 'Litecoin', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'NEAR', symbol: 'NEAR', name: 'NEAR Protocol', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ARB', symbol: 'ARB', name: 'Arbitrum', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'OP', symbol: 'OP', name: 'Optimism', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ATOM', symbol: 'ATOM', name: 'Cosmos', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'XLM', symbol: 'XLM', name: 'Stellar', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ZEC', symbol: 'ZEC', name: 'Zcash', keywords: ['zcash', 'zec', 'z-cash', 'privacy'], price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'XMR', symbol: 'XMR', name: 'Monero', keywords: ['monero', 'xmr', 'privacy'], price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'KAS', symbol: 'KAS', name: 'Kaspa', keywords: ['kaspa', 'kas'], price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'HYPE', symbol: 'HYPE', name: 'Hyperliquid', keywords: ['hyperliquid', 'hype'], price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'TAO', symbol: 'TAO', name: 'Bittensor', keywords: ['bittensor', 'tao'], price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'INJ', symbol: 'INJ', name: 'Injective', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'RENDER', symbol: 'RENDER', name: 'Render', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'APT', symbol: 'APT', name: 'Aptos', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'BCH', symbol: 'BCH', name: 'Bitcoin Cash', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'UNI', symbol: 'UNI', name: 'Uniswap', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'AAVE', symbol: 'AAVE', name: 'Aave', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'FIL', symbol: 'FIL', name: 'Filecoin', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'FET', symbol: 'FET', name: 'Artificial Superintelligence', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ICP', symbol: 'ICP', name: 'Internet Computer', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ALGO', symbol: 'ALGO', name: 'Algorand', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'STX', symbol: 'STX', name: 'Stacks', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'SEI', symbol: 'SEI', name: 'Sei', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'TIA', symbol: 'TIA', name: 'Celestia', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'JUP', symbol: 'JUP', name: 'Jupiter', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ONDO', symbol: 'ONDO', name: 'Ondo', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' },
    { id: 'ENA', symbol: 'ENA', name: 'Ethena', price: 0, change: 0, high: 0, low: 0, type: 'crypto', unit: '$' }
];

let _binanceAllTickersCache = null;
let _binanceAllTickersTs = 0;
let _activeBinanceSpotSet = null;
let _activeBinanceSpotTs = 0;
let _cgMarketsCache = null;
let _cgMarketsTs = 0;
let _okxTickersMap = null;
let _okxTickersTs = 0;

async function getOkxTickersMap() {
    if (_okxTickersMap && Date.now() - _okxTickersTs < 300000) return _okxTickersMap;
    try {
        const res = await fetch('https://www.okx.com/api/v5/market/tickers?instType=SPOT', { signal: AbortSignal.timeout(4000) });
        if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json?.data)) {
                const map = new Map();
                for (const tk of json.data) {
                    if (!tk?.instId?.endsWith('-USDT')) continue;
                    const last = parseFloat(tk.last || 0);
                    if (last <= 0) continue;
                    const base = tk.instId.slice(0, -5);
                    const open24 = parseFloat(tk.open24h || 0);
                    const chg = open24 > 0 ? ((last - open24) / open24) * 100 : 0;
                    map.set(base, {
                        instId: tk.instId,
                        price: last,
                        change: chg,
                        high: parseFloat(tk.high24h || last) || last,
                        low: parseFloat(tk.low24h || last) || last
                    });
                }
                if (map.size > 0) {
                    _okxTickersMap = map;
                    _okxTickersTs = Date.now();
                    return map;
                }
            }
        }
    } catch {}
    return _okxTickersMap;
}

async function getCoinGeckoMarkets() {
    if (_cgMarketsCache && Date.now() - _cgMarketsTs < 300000) return _cgMarketsCache;
    try {
        const res = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=150&page=1&price_change_percentage=24h', { signal: AbortSignal.timeout(4500) });
        if (res.ok) {
            const arr = await res.json();
            if (Array.isArray(arr) && arr.length > 0) {
                _cgMarketsCache = arr;
                _cgMarketsTs = Date.now();
                return arr;
            }
        }
    } catch {}
    return _cgMarketsCache || [];
}

async function getActiveBinanceSpotSet() {
    if (_activeBinanceSpotSet && Date.now() - _activeBinanceSpotTs < 1800000) {
        return _activeBinanceSpotSet;
    }
    for (const host of ['https://data-api.binance.vision', 'https://api.binance.com']) {
        try {
            const res = await fetch(`${host}/api/v3/exchangeInfo?permissions=SPOT`, { signal: AbortSignal.timeout(5000) });
            if (res.ok) {
                const info = await res.json();
                if (Array.isArray(info?.symbols)) {
                    const set = new Set();
                    for (let i = 0; i < info.symbols.length; i++) {
                        const s = info.symbols[i];
                        if (s && s.status === 'TRADING' && s.symbol) set.add(s.symbol);
                    }
                    if (set.size > 0) {
                        _activeBinanceSpotSet = set;
                        _activeBinanceSpotTs = Date.now();
                        return set;
                    }
                }
            }
        } catch {}
    }
    return _activeBinanceSpotSet;
}

/* ==========================================================================
   Chart Viewport, Vertical Scaling & Connection State Helpers
   ========================================================================== */
export function getConnectionStatus({ isOnline = true, isLoading = false, diag = null } = {}) {
    if (!isOnline || (diag && diag.state === 'offline')) {
        return { state: 'offline', dotClass: 'offline', label: 'Offline (Cached)' };
    }
    if (isLoading) {
        return { state: 'syncing', dotClass: 'syncing', label: 'Fetching Live Update...' };
    }
    if (diag && diag.ok === false) {
        return { state: 'offline', dotClass: 'offline', label: 'Connection Lost (Cached)' };
    }
    return { state: 'live', dotClass: 'live', label: 'Live Connected' };
}

export function computeVisibleSlice(bars, visibleCount = 44, rightOffsetBars = 0) {
    if (!Array.isArray(bars) || bars.length === 0) {
        return { slice: [], startIdx: 0, endIdx: 0, maxOffset: 0, clampedOffset: 0 };
    }
    const count = Math.max(8, Math.min(bars.length, Math.floor(visibleCount)));
    const maxOffset = Math.max(0, bars.length - count);
    const clampedOffset = Math.max(0, Math.min(maxOffset, Math.round(rightOffsetBars)));
    const endIdx = bars.length - clampedOffset;
    const startIdx = Math.max(0, endIdx - count);
    return {
        slice: bars.slice(startIdx, endIdx),
        startIdx,
        endIdx,
        maxOffset,
        clampedOffset
    };
}

export function computeYBounds(bars, padRatio = 0.06) {
    if (!Array.isArray(bars) || bars.length === 0) return { minP: 0, maxP: 1, range: 1 };
    let minP = Infinity;
    let maxP = -Infinity;
    for (let i = 0; i < bars.length; i++) {
        const b = bars[i];
        const lo = Array.isArray(b) ? b[3] : b;
        const hi = Array.isArray(b) ? b[2] : b;
        if (Number.isFinite(lo) && lo < minP) minP = lo;
        if (Number.isFinite(hi) && hi > maxP) maxP = hi;
    }
    if (!Number.isFinite(minP) || !Number.isFinite(maxP)) return { minP: 0, maxP: 1, range: 1 };
    const rawSpan = maxP - minP;
    const minSpan = Math.max(rawSpan, Math.abs(maxP) * 0.0008, 1e-8);
    const pad = minSpan * padRatio;
    const adjMin = Math.max(0, minP - pad);
    const adjMax = maxP + pad;
    return { minP: adjMin, maxP: adjMax, range: Math.max(1e-8, adjMax - adjMin) };
}

export function parseTgjuOhlcRows(rows, divisor = 10, liveAsset = null) {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const num = (v) => {
        const clean = String(v ?? '').replace(/<[^>]*>/g, '').replace(/,/g, '').trim();
        const n = parseFloat(clean);
        return Number.isFinite(n) && n > 0 ? n / divisor : 0;
    };

    const byDate = new Map();
    for (const r of rows) {
        if (!Array.isArray(r) || r.length < 7) continue;
        const rawDate = String(r[6] || '').trim().replace(/\//g, '-');
        const ts = Date.parse(`${rawDate}T12:00:00Z`);
        if (!Number.isFinite(ts)) continue;
        const o = num(r[0]);
        const lo = num(r[1]);
        const hi = num(r[2]);
        const c = num(r[3]);
        if (!c) continue;
        const open = o || c;
        const high = Math.max(hi || c, open, c);
        const low = Math.min(lo || c, open, c);
        byDate.set(ts, [ts, open, high, low, c, 0]);
    }

    const sorted = Array.from(byDate.values()).sort((a, b) => a[0] - b[0]);
    if (liveAsset && Number(liveAsset.price) > 0 && sorted.length > 0) {
        const todayIso = new Date().toISOString().slice(0, 10);
        const todayTs = Date.parse(`${todayIso}T12:00:00Z`);
        const last = sorted[sorted.length - 1];
        const liveP = Number(liveAsset.price);
        const liveHi = Math.max(liveP, Number(liveAsset.high) || liveP);
        const liveLo = Math.min(liveP, Number(liveAsset.low) || liveP);
        if (Math.abs(last[0] - todayTs) < 43200000) {
            last[2] = Math.max(last[2], liveHi);
            last[3] = Math.min(last[3], liveLo);
            last[4] = liveP;
        } else if (todayTs > last[0]) {
            sorted.push([todayTs, last[4], liveHi, liveLo, liveP, 0]);
        }
    }
    return sorted;
}

/**
 * Aggregate daily OHLCV bars into genuine weekly ('week') or monthly ('month') candles.
 */
export function aggregateOhlcBars(dailyBars, mode = 'week') {
    if (!Array.isArray(dailyBars) || dailyBars.length === 0) return [];
    if (mode !== 'week' && mode !== 'month') return dailyBars;

    const groups = new Map();
    for (let i = 0; i < dailyBars.length; i++) {
        const b = dailyBars[i];
        const ts = Number(b[0]);
        if (!Number.isFinite(ts)) continue;
        const d = new Date(ts);
        let key;
        let bucketTs;
        if (mode === 'week') {
            const dow = d.getUTCDay(); // 0=Sun..6=Sat
            const diffToMon = (dow + 6) % 7;
            const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - diffToMon, 12, 0, 0));
            key = mon.toISOString().slice(0, 10);
            bucketTs = mon.getTime();
        } else {
            const y = d.getUTCFullYear();
            const m = d.getUTCMonth();
            key = `${y}-${String(m + 1).padStart(2, '0')}`;
            bucketTs = Date.UTC(y, m, 15, 12, 0, 0);
        }

        const existing = groups.get(key);
        const o = Number(b[1]), h = Number(b[2]), l = Number(b[3]), c = Number(b[4]), v = Number(b[5] || 0);
        if (!existing) {
            groups.set(key, [bucketTs, o, h, l, c, v]);
        } else {
            existing[2] = Math.max(existing[2], h);
            existing[3] = Math.min(existing[3], l);
            existing[4] = c;
            existing[5] += v;
        }
    }
    return Array.from(groups.values()).sort((a, b) => a[0] - b[0]);
}

function loadCustomAssetsStore() {
    if (typeof localStorage === 'undefined') return [];
    try {
        const raw = localStorage.getItem(MARKET_CUSTOM_ASSETS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        let changed = false;
        const cleaned = parsed.filter(item => {
            if (!item || !item.id) return false;
            const idUp = String(item.id).toUpperCase();
            if (idUp === 'TON' || idUp === 'TONUSDT') {
                changed = true;
                return false;
            }
            return true;
        });
        if (changed) saveCustomAssetsStore(cleaned);
        return cleaned;
    } catch { return []; }
}

let _knownCatalogCache;  // module-level cache for getAllKnownCatalog()

function saveCustomAssetsStore(list) {
    _knownCatalogCache = null;
    if (typeof localStorage === 'undefined') return;
    try { localStorage.setItem(MARKET_CUSTOM_ASSETS_KEY, JSON.stringify(list)); } catch {}
}

function resolveAssetIcon(assetOrId) {
    const rawId = typeof assetOrId === 'string' ? assetOrId : (assetOrId?.id || '');
    const id = migrateLegacyAssetId(rawId);
    if (ASSET_SVGS[id]) return ASSET_SVGS[id];
    const sym = typeof assetOrId === 'string' ? id : (assetOrId?.symbol || id);
    return makeCryptoBadgeSvg(sym, getBadgeColorForSymbol(sym));
}

function getAllKnownCatalog() {
    if (_knownCatalogCache) return _knownCatalogCache;
    const custom = loadCustomAssetsStore();
    const map = new Map();
    [...ASSET_REGISTRY, ...EXTRA_CRYPTO_CATALOG, ...custom].forEach(item => {
        if (!item || !item.id) return;
        const prev = map.get(item.id) || {};
        const merged = { ...prev, ...item };
        merged.icon = resolveAssetIcon(merged);
        map.set(merged.id, merged);
    });
    _knownCatalogCache = Array.from(map.values());
    return _knownCatalogCache;
}

function upsertCustomAssetStore(coin) {
    if (!coin || !coin.id) return null;
    const cleanId = String(coin.id).toUpperCase().replace(/[^A-Z0-9_]/g, '');
    const symbol = String(coin.symbol || cleanId).toUpperCase().slice(0, 10);
    const list = loadCustomAssetsStore();
    const entry = {
        id: cleanId,
        symbol,
        name: coin.name || symbol,
        price: Number(coin.price) || 0,
        change: Number(coin.change) || 0,
        high: Number(coin.high) || Number(coin.price) || 0,
        low: Number(coin.low) || Number(coin.price) || 0,
        type: coin.type || 'crypto',
        unit: coin.unit || '$',
        binancePair: coin.binancePair || (BINANCE_KLINE_PAIRS[cleanId] || `${symbol}USDT`),
        tvSymbol: coin.tvSymbol || (TV_SYMBOLS[cleanId] || `BINANCE:${symbol}USDT`),
        cgId: coin.cgId || COINGECKO_IDS[cleanId] || ''
    };
    const idx = list.findIndex(x => x.id === cleanId);
    if (idx !== -1) list[idx] = { ...list[idx], ...entry };
    else list.push(entry);
    saveCustomAssetsStore(list);

    if (typeof localStorage !== 'undefined') {
        try {
            const raw = localStorage.getItem(MARKET_CACHE_KEY);
            const arr = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(ASSET_REGISTRY));
            if (Array.isArray(arr)) {
                const aIdx = arr.findIndex(a => a.id === cleanId);
                const withIcon = { ...entry, icon: resolveAssetIcon(entry) };
                if (aIdx !== -1) arr[aIdx] = { ...arr[aIdx], ...withIcon };
                else arr.push(withIcon);
                localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify(arr));
            }
        } catch {}
    }
    return { ...entry, icon: resolveAssetIcon(entry) };
}

async function searchCryptoMarkets(query) {
    const q = String(query || '').trim().toLowerCase();
    const catalog = getAllKnownCatalog();
    const resultsMap = new Map();

    const addResult = (item) => {
        if (!item || !item.id) return;
        const id = String(item.id).toUpperCase();
        const existing = resultsMap.get(id);
        const merged = existing ? { ...existing, ...item, id } : { ...item, id };
        merged.icon = resolveAssetIcon(merged);
        resultsMap.set(id, merged);
    };

    const isTickerLiveAndActive = (tk, activeSet) => {
        if (!tk || !tk.symbol || !tk.symbol.endsWith('USDT')) return false;
        // Never return delisted / halted / BREAK pairs like TONUSDT
        if (tk.symbol === 'TONUSDT') return false;
        if (activeSet && activeSet.size > 0 && !activeSet.has(tk.symbol)) return false;
        const bid = parseFloat(tk.bidPrice || 0);
        const ask = parseFloat(tk.askPrice || 0);
        const last = parseFloat(tk.lastPrice || 0);
        const vol = parseFloat(tk.quoteVolume || 0);
        if (last <= 0 || vol <= 250000) return false;
        if (bid === 0 && ask === 0) return false;
        return true;
    };

    catalog.forEach(item => {
        const kw = Array.isArray(item.keywords) ? item.keywords.join(' ').toLowerCase() : '';
        if (!q || item.id.toLowerCase().includes(q) || (item.symbol || '').toLowerCase().includes(q) || (item.name || '').toLowerCase().includes(q) || kw.includes(q)) {
            addResult(item);
        }
    });

    if (!q || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        return Array.from(resultsMap.values()).slice(0, 18);
    }

    // Dynamic Forex live search via Frankfurter ECB (lazy-loaded only when searching)
    try {
        const qUpper = q.toUpperCase().trim();
        const explicitPair = qUpper.match(/^([A-Z]{3})[\s/\-_]?([A-Z]{3})$/);
        const wantsForex = !!explicitPair || q.length >= 2;
        if (wantsForex) {
            const [fxCurrencies, fxRates] = await Promise.all([
                ensureFrankfurterCurrencies(),
                ensureFrankfurterLatestRates()
            ]);
            const computeFx = (base, quote) => {
                if (!fxRates) return 0;
                const bVal = base === 'USD' ? 1 : Number(fxRates[base]);
                const qVal = quote === 'USD' ? 1 : Number(fxRates[quote]);
                if (!(bVal > 0 && qVal > 0)) return 0;
                const dp = FX_TWO_DP_QUOTES.has(quote) ? 2 : 4;
                return +(qVal / bVal).toFixed(dp);
            };
            const pushFxPair = (base, quote) => {
                const pairId = `${base}${quote}`;
                if (base === quote || resultsMap.has(pairId)) return;
                const baseName = (fxCurrencies && fxCurrencies[base]) || base;
                const quoteName = (fxCurrencies && fxCurrencies[quote]) || quote;
                const live = computeFx(base, quote);
                addResult({
                    id: pairId,
                    symbol: `${base}/${quote}`,
                    name: `${baseName} / ${quoteName}`,
                    price: live,
                    change: 0,
                    high: live,
                    low: live,
                    type: 'forex',
                    unit: quote === 'JPY' ? '¥' : '',
                    tvSymbol: `FX:${pairId}`
                });
            };
            if (fxCurrencies) {
                if (explicitPair && fxCurrencies[explicitPair[1]] && fxCurrencies[explicitPair[2]]) {
                    pushFxPair(explicitPair[1], explicitPair[2]);
                } else {
                    let fxHits = 0;
                    for (const [code, name] of Object.entries(fxCurrencies)) {
                        if (code === 'USD') continue;
                        if (code.toLowerCase().includes(q) || String(name).toLowerCase().includes(q)) {
                            const rateFromUsd = computeFx('USD', code);
                            if (rateFromUsd > 0 && rateFromUsd < 1) {
                                pushFxPair(code, 'USD');
                            } else {
                                pushFxPair('USD', code);
                            }
                            fxHits++;
                            if (fxHits >= 6) break;
                        }
                    }
                }
            }
        }
    } catch (_) {}

    try {
        const activeSpotSet = await getActiveBinanceSpotSet();
        if (!_binanceAllTickersCache || Date.now() - _binanceAllTickersTs > 600000) {
            for (const host of ['https://data-api.binance.vision', 'https://api.binance.com']) {
                try {
                    const res = await fetch(`${host}/api/v3/ticker/24hr`, { signal: AbortSignal.timeout(4500) });
                    if (res.ok) {
                        const all = await res.json();
                        if (Array.isArray(all)) {
                            _binanceAllTickersCache = all.filter(t => isTickerLiveAndActive(t, activeSpotSet))
                                .sort((a, b) => parseFloat(b.quoteVolume || 0) - parseFloat(a.quoteVolume || 0));
                            _binanceAllTickersTs = Date.now();
                            break;
                        }
                    }
                } catch {}
            }
        }
        if (Array.isArray(_binanceAllTickersCache)) {
            let hits = 0;
            for (const tk of _binanceAllTickersCache) {
                if (activeSpotSet && activeSpotSet.size > 0 && !activeSpotSet.has(tk.symbol)) continue;
                const base = tk.symbol.slice(0, -4);
                if (base.toLowerCase().includes(q) || (base === 'GRAM' && (q === 'ton' || q.includes('toncoin')))) {
                    const known = catalog.find(c => c.id === base);
                    addResult({
                        id: base,
                        symbol: base,
                        name: known ? known.name : `${base} / USDT`,
                        price: parseFloat(tk.lastPrice),
                        change: parseFloat(tk.priceChangePercent),
                        high: parseFloat(tk.highPrice),
                        low: parseFloat(tk.lowPrice),
                        type: 'crypto',
                        unit: '$',
                        binancePair: tk.symbol,
                        tvSymbol: `BINANCE:${tk.symbol}`,
                        cgId: known?.cgId || COINGECKO_IDS[base] || ''
                    });
                    hits++;
                    if (hits >= 14) break;
                }
            }
        }
    } catch (_) {}

    if (resultsMap.size < 8 && q.length >= 2) {
        try {
            const cgMarkets = await getCoinGeckoMarkets();
            for (const m of cgMarkets) {
                const sym = String(m.symbol || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                if (!sym || sym === 'USDT' || sym === 'USDC') continue;
                const nameL = String(m.name || '').toLowerCase();
                const idL = String(m.id || '').toLowerCase();
                if (!sym.toLowerCase().includes(q) && !nameL.includes(q) && !idL.includes(q)) continue;
                const activeSpotSet = await getActiveBinanceSpotSet();
                const candidatePair = `${sym}USDT`;
                const hasBn = activeSpotSet ? activeSpotSet.has(candidatePair) : false;
                const okxMap = await getOkxTickersMap();
                const okxHit = okxMap ? okxMap.get(sym) : null;
                addResult({
                    id: sym,
                    symbol: sym,
                    name: m.name || sym,
                    price: Number(m.current_price) || 0,
                    change: Number(m.price_change_percentage_24h) || 0,
                    high: Number(m.high_24h) || Number(m.current_price) || 0,
                    low: Number(m.low_24h) || Number(m.current_price) || 0,
                    type: 'crypto',
                    unit: '$',
                    binancePair: hasBn ? candidatePair : '',
                    tvSymbol: hasBn ? `BINANCE:${candidatePair}` : (okxHit ? `OKX:${sym}USDT` : ''),
                    cgId: m.id
                });
            }
        } catch (_) {}
    }

    if (resultsMap.size < 8 && q.length >= 2) {
        try {
            const [activeSpotSet, okxMap, cgRes] = await Promise.all([
                getActiveBinanceSpotSet(),
                getOkxTickersMap(),
                fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(3500) })
            ]);
            if (cgRes && cgRes.ok) {
                const cgData = await cgRes.json();
                const topCoins = Array.isArray(cgData?.coins) ? cgData.coins.slice(0, 10) : [];
                let priceMap = {};
                const cgIds = topCoins.map(c => c.id).filter(Boolean);
                if (cgIds.length > 0) {
                    try {
                        const pRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(cgIds.join(','))}&vs_currencies=usd&include_24hr_change=true`, { signal: AbortSignal.timeout(3500) });
                        if (pRes.ok) priceMap = await pRes.json();
                    } catch (_) {}
                }
                topCoins.forEach(c => {
                    const sym = String(c.symbol || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
                    if (!sym) return;
                    const existing = resultsMap.get(sym);
                    if (existing && existing.price > 0) return;
                    const candidatePair = `${sym}USDT`;
                    const hasVerifiedBinance = activeSpotSet ? activeSpotSet.has(candidatePair) : false;
                    const okxHit = okxMap ? okxMap.get(sym) : null;
                    const cgP = priceMap[c.id];
                    const livePrice = Number(cgP?.usd) || (okxHit ? okxHit.price : 0);
                    const liveChg = Number(cgP?.usd_24h_change ?? (okxHit ? okxHit.change : 0)) || 0;
                    addResult({
                        id: sym,
                        symbol: sym,
                        name: c.name || sym,
                        price: livePrice,
                        change: liveChg,
                        type: 'crypto',
                        unit: '$',
                        binancePair: hasVerifiedBinance ? candidatePair : '',
                        tvSymbol: hasVerifiedBinance ? `BINANCE:${candidatePair}` : (okxHit ? `OKX:${sym}USDT` : ''),
                        cgId: c.id
                    });
                });
            }
        } catch (_) {}
    }

    const sorted = Array.from(resultsMap.values()).sort((a, b) => {
        if (!q) return 0;
        const aExact = a.symbol.toLowerCase() === q || (a.name || '').toLowerCase() === q ? 1 : 0;
        const bExact = b.symbol.toLowerCase() === q || (b.name || '').toLowerCase() === q ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        const aHasP = a.price > 0 ? 1 : 0;
        const bHasP = b.price > 0 ? 1 : 0;
        return bHasP - aHasP;
    });
    return sorted.slice(0, 18);
}

if (typeof window !== 'undefined') {
    window.ProSpaceFinance = {
        searchCoins: searchCryptoMarkets,
        upsertCustomAsset: upsertCustomAssetStore,
        getAllCatalogAssets: getAllKnownCatalog,
        getAssetIcon: resolveAssetIcon
    };
}

const FINANCE_STYLES_CSS = `
    .fin-w-box {
        --fin-card-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.022));
        --fin-card-border: rgba(255, 255, 255, 0.085);
        --fin-card-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.055);
        --fin-soft-bg: rgba(255, 255, 255, 0.04);
        --fin-soft-border: rgba(255, 255, 255, 0.07);
        --fin-up: #10b981;
        --fin-down: #ef4444;
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 8px; display: flex; flex-direction: column;
        gap: 6px; overflow: hidden; position: relative;
        user-select: none; -webkit-user-select: none;
        color: var(--text-primary);
    }
    body.light-mode .fin-w-box {
        --fin-card-bg: linear-gradient(180deg, rgba(15, 23, 42, 0.055), rgba(15, 23, 42, 0.02));
        --fin-card-border: rgba(15, 23, 42, 0.085);
        --fin-card-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72);
        --fin-soft-bg: rgba(15, 23, 42, 0.04);
        --fin-soft-border: rgba(15, 23, 42, 0.07);
    }
    .fin-w-box.fin-is-h1 {
        padding: 5px 6px; flex-direction: row; align-items: stretch; gap: 5px;
    }
    .fin-is-2x2 .fin-top-bar .fin-asset-sym { font-size: 9px; }
    .fin-is-2x2 .fin-top-bar .fin-asset-badge { gap: 4px; padding: 2px 5px; }
    .fin-body {
        flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px;
    }
    .fin-surface {
        background: var(--fin-card-bg);
        border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow);
    }

    /* Top bar */
    .fin-top-bar {
        display: flex; align-items: center; justify-content: space-between;
        gap: 5px; min-height: 20px; width: 100%; flex-shrink: 0;
    }
    .fin-asset-badge {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 2px 6px; border-radius: 8px;
        background: var(--fin-soft-bg);
        border: 1px solid var(--fin-soft-border);
        min-width: 0; overflow: hidden;
    }
    .fin-asset-icon {
        display: inline-flex; align-items: center; justify-content: center;
        width: 15px; height: 15px; flex-shrink: 0;
    }
    .fin-asset-icon svg { width: 15px; height: 15px; display: block; border-radius: 50%; }
    .fin-asset-sym {
        font-size: 10.5px; font-weight: 800; letter-spacing: -0.1px; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-asset-label { display: flex; align-items: center; gap: 4px; min-width: 0; flex: 1; }
    .fin-asset-fullname {
        font-size: 9px; color: var(--text-secondary); max-width: 78px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .fin-currency-indicator {
        font-size: 7.5px; font-weight: 800; letter-spacing: 0.2px; padding: 1px 4px; border-radius: 4px;
        background: rgba(56, 189, 248, 0.13); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.22);
        flex-shrink: 0;
    }
    .fin-controls-right { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }
    /* Connection Indicator Dot: Solid Green=Live, Steady Amber=Syncing (15s tick), Solid Red=Offline */
    .fin-diag-dot {
        width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
        background: #10b981; box-shadow: 0 0 6px rgba(16, 185, 129, 0.8);
        transition: background 0.25s ease, box-shadow 0.25s ease;
    }
    .fin-diag-dot.syncing { background: #f59e0b; box-shadow: 0 0 7px rgba(245, 158, 11, 0.9); }
    .fin-diag-dot.offline { background: #ef4444; box-shadow: 0 0 6px rgba(239, 68, 68, 0.85); }
    .fin-icon-btn {
        width: 20px; height: 20px; border-radius: 50%;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.09);
        color: var(--text-secondary); display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.18s ease, background 0.15s ease, color 0.15s ease;
        padding: 0; flex-shrink: 0;
    }
    body.light-mode .fin-icon-btn {
        background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.09);
    }
    .fin-icon-btn:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.13); }
    body.light-mode .fin-icon-btn:hover { background: rgba(15, 23, 42, 0.08); }
    .fin-icon-btn:active { transform: scale(0.92); }
    .fin-icon-btn.spinning svg { animation: finSpin 0.75s linear infinite; }
    @keyframes finSpin { 100% { transform: rotate(360deg); } }

    .fin-change-chip {
        font-size: 8.5px; font-weight: 700; line-height: 1.25; padding: 1.5px 4.5px; border-radius: 999px;
        display: inline-flex; align-items: center; gap: 2px; font-variant-numeric: tabular-nums;
        flex-shrink: 0; white-space: nowrap;
    }
    .fin-change-chip.up { background: rgba(16, 185, 129, 0.13); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.24); }
    .fin-change-chip.down { background: rgba(239, 68, 68, 0.13); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.24); }
    body.light-mode .fin-change-chip.up { color: #059669; background: rgba(16, 185, 129, 0.11); }
    body.light-mode .fin-change-chip.down { color: #dc2626; background: rgba(239, 68, 68, 0.10); }
    .fin-mini-chip { font-size: 7.5px !important; padding: 1px 3px !important; line-height: 1.15; }
    .fin-cur-toggle {
        font-size: 7.5px; font-weight: 800; line-height: 1.2; padding: 1px 3.5px; border-radius: 4px;
        background: rgba(56, 189, 248, 0.12); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.22);
        cursor: pointer; flex-shrink: 0;
    }

    .fin-price-large {
        font-size: 18px; font-weight: 800; color: var(--text-primary);
        letter-spacing: -0.5px; line-height: 1.1; font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .fin-w-3 .fin-price-large, .fin-w-4 .fin-price-large { font-size: 21px; }
    .fin-is-2x2 .fin-price-large { font-size: 16px; letter-spacing: -0.4px; }

    .fin-sparkline {
        width: 100%; flex: 1 1 auto; min-height: 16px; display: block; overflow: visible;
    }
    .fin-placeholder-line { stroke: rgba(148, 163, 184, 0.28); }

    /* h=1 minimal tickers */
    .fin-h1-strip, .fin-h1-grid, .fin-h1-stack { flex: 1; min-width: 0; min-height: 0; }
    .fin-h1-strip { display: flex; gap: 4px; align-items: stretch; }
    .fin-h1-grid {
        display: grid; grid-template-columns: repeat(var(--fin-cols, 2), minmax(0, 1fr));
        grid-auto-rows: minmax(0, 1fr); gap: 4px;
    }
    .fin-h1-stack { display: flex; flex-direction: column; gap: 3px; }
    .fin-h1-row {
        flex: 1; min-width: 0; min-height: 0; display: flex; align-items: center;
        justify-content: space-between; gap: 4px; padding: 1px 6px; border-radius: 8px;
        background: var(--fin-soft-bg); border: 1px solid var(--fin-soft-border);
        cursor: pointer; overflow: hidden;
    }
    .fin-h1-row-left { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .fin-h1-row-left .fin-asset-icon { width: 13px; height: 13px; }
    .fin-h1-row-left .fin-asset-icon svg { width: 13px; height: 13px; }
    .fin-h1-row-sym {
        font-size: 9px; font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-row-right { display: flex; align-items: center; gap: 3px; min-width: 0; flex-shrink: 0; }
    .fin-h1-row-price {
        font-size: 9.5px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .fin-h1-card {
        flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column;
        justify-content: center; gap: 2px; padding: 5px 6px; border-radius: 10px;
        background: var(--fin-card-bg); border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow); cursor: pointer; overflow: hidden;
    }
    .fin-h1-card-head {
        display: flex; align-items: center; justify-content: space-between; gap: 3px; min-width: 0;
    }
    .fin-h1-card-label { display: flex; align-items: center; gap: 3px; min-width: 0; flex: 1; }
    .fin-h1-card-label .fin-asset-icon { width: 13px; height: 13px; }
    .fin-h1-card-label .fin-asset-icon svg { width: 13px; height: 13px; }
    .fin-h1-card-sym {
        font-size: 9.5px; font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-card-row {
        display: flex; align-items: center; justify-content: space-between;
        gap: 2px; min-width: 0;
    }
    .fin-h1-card-price {
        flex: 1; min-width: 0; font-size: 10.5px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-card .fin-sparkline { min-height: 12px; flex: 1 1 auto; margin-top: 1px; }
    .fin-h1-grid .fin-h1-card { padding: 4px 6px; gap: 1px; }
    .fin-h1-grid .fin-h1-card-sym { font-size: 8.5px; }
    .fin-h1-grid .fin-h1-card-price { font-size: 9.5px; }
    .fin-h1-grid .fin-change-chip { font-size: 7px !important; padding: 1px 3px !important; }
    .fin-w-4 .fin-h1-strip .fin-h1-card { padding: 5px 5px; }
    .fin-w-4 .fin-h1-strip .fin-h1-card-label { gap: 2px; }
    .fin-w-4 .fin-h1-strip .fin-h1-card-label .fin-asset-icon,
    .fin-w-4 .fin-h1-strip .fin-h1-card-label .fin-asset-icon svg { width: 12px; height: 12px; }
    .fin-w-4 .fin-h1-strip .fin-h1-card-sym { font-size: 9px; }
    .fin-w-4 .fin-h1-strip .fin-h1-card-price { font-size: 9.5px; }
    .fin-w-4 .fin-h1-strip .fin-change-chip { font-size: 6.5px !important; padding: 1px 2.5px !important; }

    .fin-h1-single {
        flex: 1; min-width: 0; min-height: 0; display: flex; align-items: center;
        justify-content: space-between; gap: 6px; padding: 6px 8px; border-radius: 11px;
        background: var(--fin-card-bg); border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow); cursor: pointer; overflow: hidden;
    }
    .fin-h1-single-main { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0; flex: 1 1 auto; }
    .fin-h1-single-head { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .fin-h1-single-sym {
        font-size: 10px; font-weight: 800; color: var(--text-secondary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-single-name {
        font-size: 8.5px; color: var(--text-secondary); opacity: 0.85;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-single-price-row { display: flex; align-items: center; gap: 4px; min-width: 0; flex-wrap: nowrap; }
    .fin-h1-single-price {
        font-size: 16px; font-weight: 800; color: var(--text-primary); letter-spacing: -0.4px;
        line-height: 1.05; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-h1-single .fin-h1-sparkline {
        flex: 0 1 36%; width: 36%; max-width: 150px; min-width: 40px;
        height: 70%; min-height: 26px; align-self: center; display: block; overflow: visible;
    }
    .fin-w-2 .fin-h1-single { padding: 5px 7px; gap: 4px; }
    .fin-w-2 .fin-h1-single-price { font-size: 13px; }
    .fin-w-2 .fin-h1-single-price-row { flex-direction: column; align-items: flex-start; gap: 1px; }
    .fin-w-2 .fin-h1-single-name { display: none; }
    .fin-w-2 .fin-h1-single .fin-cur-toggle { display: none; }
    .fin-w-2 .fin-h1-single .fin-h1-sparkline { flex-basis: 32%; width: 32%; min-width: 34px; }

    .fin-h1-actions {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 3px; flex-shrink: 0;
    }
    .fin-h1-actions .fin-icon-btn { width: 18px; height: 18px; }
    .fin-h1-actions .fin-icon-btn svg { width: 9px; height: 9px; }
    .fin-h1-count-badge {
        font-size: 7.5px; font-weight: 800; line-height: 1.35; padding: 0 3px; border-radius: 5px;
        color: var(--text-secondary); background: var(--fin-soft-bg); border: 1px solid var(--fin-soft-border);
    }

    /* Single asset */
    .fin-single-wide { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; }
    .fin-single-wide.no-chart { justify-content: center; gap: 10px; }
    .fin-hero-inline {
        display: flex; align-items: center; justify-content: space-between;
        gap: 6px; flex-shrink: 0; min-height: 24px; min-width: 0;
    }
    .fin-hero-price-row {
        display: flex; align-items: baseline; gap: 6px; min-width: 0; overflow: hidden;
        flex-wrap: wrap;
    }
    .fin-hero-price-row .fin-change-chip { align-self: center; }
    .fin-single-meta { display: flex; align-items: center; gap: 4px; flex-shrink: 0; min-width: 0; }
    .fin-single-stats {
        display: none; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; flex-shrink: 0;
    }
    .fin-w-box.fin-h-3 .fin-single-stats,
    .fin-w-box.fin-h-4 .fin-single-stats,
    .fin-single-wide.no-chart .fin-single-stats { display: grid; }
    .fin-stat-pill {
        padding: 4px 6px; border-radius: 8px; min-width: 0;
        background: var(--fin-soft-bg); border: 1px solid var(--fin-soft-border);
        display: flex; flex-direction: column; gap: 1px;
    }
    .fin-stat-label {
        font-size: 7.5px; font-weight: 700; color: var(--text-secondary);
        text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap;
    }
    .fin-stat-value {
        font-size: 9.5px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-chart-wrap {
        flex: 1 1 auto; width: 100%; min-height: 54px; position: relative;
        border-radius: 11px; overflow: hidden;
        background: rgba(0, 0, 0, 0.14); border: 1px solid var(--fin-soft-border);
        cursor: grab; touch-action: none;
    }
    body.light-mode .fin-chart-wrap { background: rgba(15, 23, 42, 0.03); }
    .fin-chart-wrap.is-panning { cursor: grabbing; }
    .fin-inline-canvas { width: 100%; height: 100%; display: block; }
    .fin-inline-hud {
        position: absolute; top: 4px; left: 6px; right: 6px;
        display: flex; align-items: center; justify-content: space-between;
        pointer-events: none; font-size: 8px; font-weight: 700;
        color: var(--text-secondary); font-variant-numeric: tabular-nums;
        gap: 4px;
    }
    .fin-inline-hud span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fin-jump-live-btn {
        pointer-events: auto; background: rgba(59, 130, 246, 0.85); color: #fff;
        border: none; border-radius: 5px; padding: 1px 6px; font-size: 8px;
        font-weight: 800; cursor: pointer; display: none; flex-shrink: 0;
    }

    .fin-single-compact {
        flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 5px;
        padding: 7px 8px; border-radius: 12px; cursor: pointer; overflow: hidden;
        background: var(--fin-card-bg); border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow);
    }
    .fin-single-compact.no-chart { justify-content: center; gap: 7px; }
    .fin-single-compact-head {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        min-width: 0; flex-shrink: 0;
    }
    .fin-single-compact-sub {
        display: flex; align-items: center; justify-content: space-between; gap: 5px;
        min-width: 0; flex-shrink: 0; font-size: 8px; color: var(--text-secondary); line-height: 1.2;
    }
    .fin-single-compact-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fin-single-compact-hl { white-space: nowrap; flex-shrink: 0; font-variant-numeric: tabular-nums; }
    .fin-compact-chart { width: 100%; flex: 1 1 auto; min-height: 34px; display: block; overflow: visible; }
    .fin-is-2x2 .fin-compact-chart { min-height: 28px; }

    /* Dual */
    .fin-dual-grid {
        flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px; align-items: stretch;
    }
    .fin-dual-grid.fin-dual-stack { grid-template-columns: 1fr; grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 5px; }
    .fin-dual-card {
        min-width: 0; min-height: 0; background: var(--fin-card-bg);
        border: 1px solid var(--fin-card-border); box-shadow: var(--fin-card-shadow);
        border-radius: 12px; padding: 7px 8px; display: flex; flex-direction: column;
        justify-content: space-between; gap: 3px; overflow: hidden; position: relative; cursor: pointer;
    }
    .fin-is-2x2 .fin-dual-card { border-radius: 10px; padding: 6px; gap: 3px; }
    .fin-dual-head {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        flex-shrink: 0; min-width: 0;
    }
    .fin-dual-price-row {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        min-width: 0; flex-shrink: 0;
    }
    .fin-dual-price {
        font-size: 13px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden;
        text-overflow: ellipsis; min-width: 0;
    }
    .fin-dual-card .fin-sparkline { flex: 1 1 auto; min-height: 20px; margin-top: 1px; }
    .fin-dual-horizontal { flex-direction: row; align-items: stretch; gap: 6px; }
    .fin-dual-horizontal .fin-dual-main {
        flex: 1; min-width: 0; display: flex; flex-direction: column;
        justify-content: space-between; gap: 2px;
    }
    .fin-dual-horizontal .fin-dual-main .fin-change-chip { align-self: flex-start; }
    .fin-dual-horizontal .fin-sparkline {
        flex: 0 0 42%; width: 42%; min-width: 50px; max-width: 128px;
        height: auto; min-height: 28px; align-self: stretch; margin-top: 0;
    }
    .fin-is-2x2 .fin-dual-card .fin-asset-sym { font-size: 8.5px; max-width: 44px; }
    .fin-is-2x2 .fin-dual-card .fin-asset-icon { width: 13px; height: 13px; }
    .fin-is-2x2 .fin-dual-card .fin-asset-icon svg { width: 13px; height: 13px; }
    .fin-is-2x2 .fin-dual-price { font-size: 11px; }
    .fin-is-2x2 .fin-dual-horizontal .fin-sparkline { flex-basis: 40%; width: 40%; min-width: 44px; }
    .fin-is-2x2 .fin-dual-card .fin-change-chip { font-size: 7.5px; padding: 1px 3.5px; }
    .fin-no-chart .fin-dual-card { justify-content: center; gap: 8px; }
    .fin-no-chart .fin-dual-horizontal .fin-dual-main { justify-content: center; gap: 4px; }

    /* 3 assets */
    .fin-tri-container {
        flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: auto minmax(0, 1fr); gap: 6px; overflow: hidden;
    }
    .fin-tri-container.fin-tri-stack {
        grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr); gap: 5px;
    }
    .fin-tri-featured {
        grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between;
        padding: 7px 9px; border-radius: 12px; gap: 8px; min-width: 0; overflow: hidden; cursor: pointer;
        background: var(--fin-card-bg); border: 1px solid var(--fin-card-border); box-shadow: var(--fin-card-shadow);
    }
    .fin-tri-featured-left { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
    .fin-tri-featured-top { display: flex; align-items: center; gap: 5px; min-width: 0; }
    .fin-tri-featured-price {
        font-size: 14px; font-weight: 800; color: var(--text-primary); line-height: 1.1;
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-tri-featured-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex-shrink: 0; }
    .fin-tri-featured-hl { font-size: 8px; color: var(--text-secondary); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .fin-tri-subcard {
        min-width: 0; min-height: 0; background: var(--fin-card-bg); border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow); border-radius: 11px; padding: 6px 7px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 2px;
        overflow: hidden; cursor: pointer;
    }
    .fin-tri-subcard-top { display: flex; align-items: center; justify-content: space-between; gap: 3px; min-width: 0; }
    .fin-tri-subcard-top .fin-asset-sym { font-size: 9.5px; }
    .fin-tri-subcard-price {
        font-size: 11.5px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-tri-subcard .fin-sparkline { flex: 1 1 auto; min-height: 14px; margin-top: 1px; }
    .fin-tri-stack .fin-tri-subcard {
        display: grid; grid-template-columns: minmax(0, 1fr) 42%; grid-template-rows: auto auto;
        column-gap: 6px; row-gap: 1px; align-content: center; align-items: center; padding: 4px 6px;
    }
    .fin-tri-stack .fin-tri-subcard-top { grid-column: 1; grid-row: 1; }
    .fin-tri-stack .fin-tri-subcard-price { grid-column: 1; grid-row: 2; }
    .fin-tri-stack .fin-tri-subcard .fin-sparkline {
        grid-column: 2; grid-row: 1 / span 2; width: 100%; height: 100%; min-height: 18px; margin-top: 0;
    }
    .fin-is-2x2 .fin-tri-featured { padding: 5px 7px; gap: 5px; border-radius: 10px; }
    .fin-is-2x2 .fin-tri-featured-price { font-size: 12px; }
    .fin-is-2x2 .fin-tri-featured-hl { display: none; }
    .fin-is-2x2 .fin-tri-featured .fin-asset-fullname { display: none; }
    .fin-is-2x2 .fin-tri-subcard { padding: 5px 6px; border-radius: 9px; }
    .fin-is-2x2 .fin-tri-stack .fin-tri-subcard { padding: 4px 6px; }
    .fin-is-2x2 .fin-tri-subcard-top .fin-asset-sym { font-size: 8.5px; max-width: 54px; }
    .fin-is-2x2 .fin-tri-subcard-price { font-size: 9.5px; }
    .fin-is-2x2 .fin-tri-subcard .fin-asset-icon { width: 12px; height: 12px; }
    .fin-is-2x2 .fin-tri-subcard .fin-asset-icon svg { width: 12px; height: 12px; }
    .fin-is-2x2 .fin-tri-featured .fin-change-chip { font-size: 7.5px; padding: 1px 3px; }
    .fin-is-2x2 .fin-tri-subcard .fin-change-chip { font-size: 7px; padding: 1px 3px; }

    /* 4-6 assets */
    .fin-tile-grid {
        flex: 1; min-height: 0; display: grid;
        grid-template-columns: repeat(var(--fin-cols, 2), minmax(0, 1fr));
        grid-auto-rows: minmax(0, 1fr); gap: 5px; overflow: hidden;
    }
    .fin-tile-card {
        min-width: 0; min-height: 0; background: var(--fin-card-bg); border: 1px solid var(--fin-card-border);
        box-shadow: var(--fin-card-shadow); border-radius: 10px; padding: 6px 7px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 2px;
        overflow: hidden; cursor: pointer;
    }
    .fin-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 3px; min-width: 0; flex-shrink: 0; }
    .fin-tile-top .fin-asset-icon { width: 13px; height: 13px; }
    .fin-tile-top .fin-asset-icon svg { width: 13px; height: 13px; }
    .fin-tile-sym {
        font-size: 9px; font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-tile-price {
        font-size: 11px; font-weight: 800; color: var(--text-primary); flex-shrink: 0;
        font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden;
        text-overflow: ellipsis; min-width: 0;
    }
    .fin-tile-foot {
        display: flex; align-items: stretch; gap: 4px; flex: 1 1 auto; min-height: 10px; margin-top: 1px;
    }
    .fin-tile-foot .fin-sparkline {
        flex: 1 1 auto; width: auto; height: auto; min-width: 0; min-height: 10px;
    }
    .fin-tile-foot .fin-change-chip { align-self: center; flex-shrink: 0; }
    .fin-tile-card .fin-change-chip { font-size: 7px; padding: 1px 3px; }
    .fin-no-chart .fin-tile-card { justify-content: center; gap: 4px; }
    .fin-no-chart .fin-tile-foot { flex: 0 0 auto; justify-content: flex-start; }

    .fin-mini-list { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 4px; overflow: hidden; }
    .fin-list-row {
        flex: 1; min-height: 0; display: flex; align-items: center; justify-content: space-between;
        gap: 5px; padding: 1px 7px; border-radius: 9px; min-width: 0; overflow: hidden; cursor: pointer;
        background: var(--fin-soft-bg); border: 1px solid var(--fin-soft-border);
    }
    .fin-list-row-left { display: flex; align-items: center; gap: 4px; min-width: 0; flex: 1; }
    .fin-list-row-left .fin-asset-icon { width: 13px; height: 13px; }
    .fin-list-row-left .fin-asset-icon svg { width: 13px; height: 13px; }
    .fin-list-row-left .fin-asset-sym { font-size: 9px; }
    .fin-list-row-right { display: flex; align-items: center; gap: 4px; min-width: 0; flex-shrink: 0; }
    .fin-list-row-price {
        font-size: 9.5px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; white-space: nowrap;
    }

    @media (hover: hover) {
        .fin-h1-row:hover, .fin-h1-card:hover, .fin-h1-single:hover, .fin-dual-card:hover,
        .fin-tri-featured:hover, .fin-tri-subcard:hover, .fin-tile-card:hover, .fin-list-row:hover,
        .fin-single-compact:hover {
            border-color: rgba(96, 165, 250, 0.34);
        }
    }
    .fin-h1-row:active, .fin-h1-card:active, .fin-h1-single:active, .fin-dual-card:active,
    .fin-tri-featured:active, .fin-tri-subcard:active, .fin-tile-card:active, .fin-list-row:active,
    .fin-single-compact:active {
        transform: scale(0.985);
    }

    /* Responsive Pro Chart Modal */
    .fin-modal-card {
        width: 100%; max-width: 880px; height: min(90dvh, 640px);
        border-radius: 20px; padding: 14px; gap: 9px;
        display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden;
    }
    .fin-modal-head {
        display: flex; align-items: center; justify-content: space-between;
        gap: 8px; flex-shrink: 0; flex-wrap: nowrap; min-width: 0;
    }
    .fin-modal-head-left { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1; overflow: hidden; }
    .fin-modal-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; flex-wrap: nowrap; }
    .fin-modal-toolbar {
        display: flex; align-items: center; justify-content: space-between;
        gap: 6px; flex-wrap: nowrap; flex-shrink: 0; position: relative; min-width: 0;
    }
    .fin-modal-search-wrap { position: relative; flex: 1 1 120px; min-width: 96px; max-width: 260px; }
    #fin-tv-search {
        width: 100%; box-sizing: border-box; padding: 6px 9px; border-radius: 10px;
        font-size: 12px !important; outline: none; min-width: 0;
    }
    .fin-modal-tf-bar {
        display: flex; align-items: center; gap: 1px; background: rgba(127, 127, 127, 0.14);
        padding: 2px; border-radius: 9px; flex-shrink: 0; overflow-x: auto; scrollbar-width: none;
    }
    .fin-modal-tf-bar::-webkit-scrollbar { display: none; }
    .fin-diag-card {
        width: 100%; max-width: 380px; height: auto; max-height: 88dvh;
        overflow-y: auto; border-radius: 18px; padding: 16px 18px;
        box-sizing: border-box;
    }
    @media (max-width: 540px) {
        #fin-tv-modal { padding: 6px !important; }
        .fin-modal-card { height: min(94dvh, 660px); border-radius: 16px; padding: 10px; gap: 6px; }
        .fin-modal-actions button { padding: 4px 7px !important; font-size: 10px !important; border-radius: 8px !important; }
        #fin-tv-close { width: 26px !important; height: 26px !important; padding: 0 !important; font-size: 15px !important; }
        #fin-modal-diag-btn { width: 24px !important; height: 24px !important; padding: 0 !important; border-radius: 50% !important; }
        #fin-tv-feed-status { display: none; }
        .fin-modal-search-wrap { flex: 1 1 92px; min-width: 84px; }
        #fin-tv-search { padding: 5px 7px !important; font-size: 11px !important; }
        .fin-tv-tf { padding: 3.5px 6px !important; font-size: 10px !important; }
    }
`;

function ensureFinanceStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('finance-widget-css')) {
        const s = document.createElement('style');
        s.id = 'finance-widget-css';
        s.textContent = FINANCE_STYLES_CSS;
        document.head.appendChild(s);
    }
}

export default class FinanceWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'finance',
            label: 'Markets & Crypto',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>`,
            defaultW: 3, defaultH: 2,
            minW: 2, minH: 1, maxW: 4, maxH: 4,
            category: 'finance',
            author: 'MR Prog',
            version: '3.7.0',
            downloads: '11.2k',
            description: 'Elegant dimension-aware Markets & Crypto widget with minimalist h=1 tickers, compact 2x2 charts, adaptive multi-asset tiles and a full scrollable terminal.',
            defaultConfig: {
                assets: ['USDIRR', 'GOLD_18K'],
                primaryAsset: 'USDIRR',
                secondaryAsset: 'GOLD_18K',
                baseCurrency: 'IRT',
                chartStyle: 'candles',
                chartRange: '1D',
                assetCurrencies: {},
                showChart: true,
                lastUpdate: Date.now(),
                bg: '#ffffff'
            }
        };
    }

    constructor(config) {
        super(config);
        // Migrate legacy TON -> GRAM in saved widget configs
        if (Array.isArray(this.config.assets)) {
            this.config.assets = Array.from(new Set(this.config.assets.map(migrateLegacyAssetId).filter(Boolean)));
        }
        if (this.config.primaryAsset) this.config.primaryAsset = migrateLegacyAssetId(this.config.primaryAsset);
        if (this.config.secondaryAsset) this.config.secondaryAsset = migrateLegacyAssetId(this.config.secondaryAsset);
        this.assets = this.loadCachedAssets();
        this.historyCache = this.loadCachedHistory();
        this.ohlcMeta = {};
        this._ohlcFetchedAt = {};
        const loadedOhlc = this.loadCachedOhlc();
        this.ohlcCache = loadedOhlc.data;
        Object.assign(this._ohlcFetchedAt, loadedOhlc.fetchedAt);
        this._pendingKlines = new Map();
        this.isLoading = false;
        this._lastKlinesSyncTs = 0;
        this.inlineScrollOffset = 0;
        const initTf = CHART_TIMEFRAMES[this.config.chartRange];
        this.inlineVisibleBars = initTf?.inlineVisible || 34;
        this.inlineHoverIdx = -1;
        this._liveTimer = null;
        this._netListenersBound = false;
        const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
        this.diagnostics = {
            state: online ? 'live' : 'offline',
            status: online ? 'Live Connected' : 'Offline (Cached)',
            httpCode: online ? 200 : 0,
            source: 'TradingView / Binance Spot + CDN',
            latency: 38,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            ok: online
        };
    }

    loadCachedAssets() {
        const base = typeof structuredClone === 'function'
            ? structuredClone(ASSET_REGISTRY)
            : JSON.parse(JSON.stringify(ASSET_REGISTRY));
        const byId = new Map(base.map(a => [a.id, a]));
        if (typeof localStorage !== 'undefined') {
            try {
                localStorage.removeItem(LEGACY_MARKET_CACHE_KEY);
                const raw = localStorage.getItem(MARKET_CACHE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        parsed.forEach(item => {
                            if (!item || !item.id || item.id === 'TON') return;
                            const id = migrateLegacyAssetId(item.id);
                            if (item.realUpdatedAt && Number(item.price) > 0) {
                                const prev = byId.get(id) || {};
                                byId.set(id, { ...prev, ...item, id });
                            }
                        });
                    }
                }
            } catch {}
        }

        [...EXTRA_CRYPTO_CATALOG, ...loadCustomAssetsStore()].forEach(regItem => {
            if (!regItem || !regItem.id) return;
            const id = migrateLegacyAssetId(regItem.id);
            if (!byId.has(id)) {
                byId.set(id, { ...regItem, id });
            }
        });

        const list = Array.from(byId.values());
        list.forEach(a => {
            a.icon = resolveAssetIcon(a);
            if (a.id === 'USDIRR') {
                a.name = 'US Dollar'; a.symbol = 'USD';
                if (a.price && (a.price < 50000 || a.price > 5000000)) {
                    a.price = 0; a.high = 0; a.low = 0; a.change = 0;
                }
            } else if (a.id === 'USDT') {
                a.name = 'Tether (TMN)'; a.symbol = 'USDT';
                if (a.price && (a.price < 50000 || a.price > 5000000)) {
                    a.price = 0; a.high = 0; a.low = 0; a.change = 0;
                }
            } else if (a.id === 'GOLD_18K') {
                a.name = 'Gold 18K (Gram)'; a.symbol = 'GOLD 18K';
                if (a.price && (a.price < 500000 || a.price > 200000000)) {
                    a.price = 0; a.high = 0; a.low = 0; a.change = 0;
                }
            } else if (a.id === 'COIN') {
                a.name = 'Emami Gold Coin'; a.symbol = 'COIN';
                if (a.price && (a.price < 5000000 || a.price > 1500000000)) {
                    a.price = 0; a.high = 0; a.low = 0; a.change = 0;
                }
            } else if (a.id === 'GOLD') {
                a.name = 'Gold (Troy Ounce)'; a.symbol = 'GOLD (oz)';
            } else if (a.id === 'GRAM') {
                a.name = 'Gram (prev. TON)'; a.symbol = 'GRAM';
            }
        });
        return list;
    }

    saveCachedAssets() {
        if (typeof localStorage === 'undefined') return;
        try {
            const realOnly = (this.assets || []).filter(a => a && Number(a.price) > 0 && a.realUpdatedAt);
            if (realOnly.length > 0) {
                localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify(realOnly));
            }
        } catch {}
    }

    loadCachedHistory() {
        if (typeof localStorage === 'undefined') return {};
        try {
            const raw = localStorage.getItem(MARKET_HISTORY_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch { return {}; }
    }

    saveCachedHistory() {
        if (typeof localStorage === 'undefined') return;
        try { localStorage.setItem(MARKET_HISTORY_KEY, JSON.stringify(this.historyCache)); } catch {}
    }

    loadCachedOhlc() {
        if (typeof localStorage === 'undefined') return { data: {}, fetchedAt: {} };
        try {
            const raw = localStorage.getItem(MARKET_OHLC_KEY);
            if (!raw) return { data: {}, fetchedAt: {} };
            const parsed = JSON.parse(raw);
            const rawData = (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object')
                ? parsed.data
                : ((parsed && typeof parsed === 'object') ? parsed : {});
            const rawTs = (parsed && parsed.fetchedAt && typeof parsed.fetchedAt === 'object') ? parsed.fetchedAt : {};
            const data = {};
            const fetchedAt = {};
            Object.keys(rawData).forEach(k => {
                if (k.startsWith('TON_')) return;
                data[k] = rawData[k];
                if (rawTs[k]) fetchedAt[k] = rawTs[k];
            });
            return { data, fetchedAt };
        } catch { return { data: {}, fetchedAt: {} }; }
    }

    saveCachedOhlc() {
        if (typeof localStorage === 'undefined') return;
        try {
            const cache = this.ohlcCache || {};
            const tsMap = this._ohlcFetchedAt || {};
            // Prioritize _1D base series and most recently updated keys so tracked offline history is preserved
            const keys = Object.keys(cache).filter(k => Array.isArray(cache[k]) && cache[k].length > 0);
            keys.sort((a, b) => {
                const aBase = a.endsWith('_1D') ? 1 : 0;
                const bBase = b.endsWith('_1D') ? 1 : 0;
                if (aBase !== bBase) return bBase - aBase;
                return (tsMap[b] || 0) - (tsMap[a] || 0);
            });
            const compactData = {};
            const compactTs = {};
            keys.slice(0, 16).forEach(k => {
                const arr = cache[k];
                const cap = k.endsWith('_1D') || k.endsWith('_3M') || k.endsWith('_1Y') ? 360 : 180;
                compactData[k] = arr.length > cap ? arr.slice(-cap) : arr;
                if (tsMap[k]) compactTs[k] = tsMap[k];
            });
            localStorage.setItem(MARKET_OHLC_KEY, JSON.stringify({ data: compactData, fetchedAt: compactTs }));
        } catch {}
    }

    getAsset(id) {
        let found = this.assets.find(a => a.id === id);
        if (!found) {
            const fromCatalog = getAllKnownCatalog().find(a => a.id === id);
            if (fromCatalog) {
                found = { ...fromCatalog, icon: resolveAssetIcon(fromCatalog) };
                this.assets.push(found);
            } else {
                const fxMeta = getForexPairMeta(id);
                if (fxMeta) {
                    const pairId = `${fxMeta.base}${fxMeta.quote}`;
                    found = {
                        id: pairId,
                        name: `${fxMeta.base} / ${fxMeta.quote}`,
                        symbol: `${fxMeta.base}/${fxMeta.quote}`,
                        price: 0, change: 0, high: 0, low: 0,
                        type: 'forex',
                        unit: fxMeta.quote === 'JPY' ? '¥' : '',
                        tvSymbol: `FX:${pairId}`
                    };
                    found.icon = resolveAssetIcon(found);
                    this.assets.push(found);
                }
            }
        }
        if (found) {
            found.icon = resolveAssetIcon(found);
            return found;
        }
        return this.assets[0];
    }

    getBinancePair(asset) {
        if (!asset) return null;
        if (asset.id === 'USDIRR' || asset.id === 'USDT' || asset.id === 'GOLD_18K' || asset.id === 'COIN' || asset.id === 'OIL' || asset.id === 'SILVER' || getForexPairMeta(asset.id)) {
            return null;
        }
        if (Object.prototype.hasOwnProperty.call(BINANCE_KLINE_PAIRS, asset.id)) {
            return BINANCE_KLINE_PAIRS[asset.id] || null;
        }
        if (asset.binancePair !== undefined) return asset.binancePair || null;
        if (asset.type === 'crypto') {
            const sym = String(asset.symbol || asset.id).replace(/[^A-Z0-9]/gi, '').toUpperCase();
            return sym ? `${sym}USDT` : null;
        }
        return null;
    }

    supportsIntradayOhlc(asset) {
        if (!asset) return false;
        return !!this.getBinancePair(asset) || !!(asset.cgId || COINGECKO_IDS[asset.id]);
    }

    getSupportedRanges(asset, isModal = false) {
        if (this.supportsIntradayOhlc(asset)) {
            return isModal ? MODAL_RANGES : WIDGET_QUICK_RANGES;
        }
        return isModal ? DAILY_MODAL_RANGES : DAILY_QUICK_RANGES;
    }

    resolveValidRange(asset, tfKey, isModal = false) {
        const supported = this.getSupportedRanges(asset, isModal);
        if (supported.includes(tfKey)) return tfKey;
        return supported.includes('1D') ? '1D' : supported[0];
    }

    getTvSymbol(asset) {
        if (!asset) return null;
        if (TV_SYMBOLS[asset.id]) return TV_SYMBOLS[asset.id];
        if (asset.tvSymbol !== undefined) return asset.tvSymbol || null;
        const pair = this.getBinancePair(asset);
        return pair ? `BINANCE:${pair}` : null;
    }

    getUsdToTomanRate() {
        const usdt = this.assets.find(a => a.id === 'USDT');
        if (usdt && usdt.price >= 50000 && usdt.price <= 5000000) return usdt.price;
        const usdirr = this.assets.find(a => a.id === 'USDIRR');
        if (usdirr && usdirr.price >= 50000 && usdirr.price <= 5000000) return usdirr.price;
        return 0;
    }

    isIranianMarketAsset(asset) {
        if (!asset) return false;
        return asset.id === 'USDIRR' || asset.id === 'USDT' || asset.id === 'GOLD_18K' || asset.id === 'COIN';
    }

    getInlineChartTimeframe(asset) {
        return this.supportsIntradayOhlc(asset) ? '1H' : '1D';
    }

    getAssetCurrency(asset) {
        if (!asset) return 'USD';
        if (!this.isIranianMarketAsset(asset)) return 'USD';
        if (asset.id === 'USDIRR') return 'IRT';
        const map = this.config.assetCurrencies || {};
        if (map[asset.id] === 'USD' || map[asset.id] === 'IRT') return map[asset.id];
        return 'IRT';
    }

    generateSynthetic24h(asset) {
        return this.generateOhlcSeries(asset, '1D').map(b => b[4]);
    }

    generateOhlcSeries(asset, tfKey = '1D') {
        const tf = CHART_TIMEFRAMES[tfKey] || CHART_TIMEFRAMES['1D'];
        const bars = [];
        const base = asset.price || 1;
        const change = asset.change || 0;
        const multMap = { '15m': 0.5, '1D': 1, '1H': 1.1, '4H': 1.8, '1W': 2.6, '1M': 4.8, '3M': 7.5, '1Y': 12 };
        const tfScale = multMap[tfKey] || 1.2;
        const startPrice = base / (1 + (change * Math.min(3.5, tfScale * 0.45)) / 100);
        const hiBound = Math.max(base, asset.high || base * 1.015);
        const loBound = Math.min(base, asset.low || base * 0.985);
        const steps = tf.limit;
        const nowMs = Date.now();
        let seed = tfKey.charCodeAt(0) + (tfKey.charCodeAt(1) || 0);
        for (let i = 0; i < asset.id.length; i++) seed += asset.id.charCodeAt(i);

        let prevClose = startPrice;
        for (let i = 0; i < steps; i++) {
            const p = i / (steps - 1);
            const target = startPrice + (base - startPrice) * p;
            const osc = Math.sin(p * Math.PI * 6 + seed) * (base * 0.007 * Math.sqrt(tfScale))
                + Math.cos(p * Math.PI * 11 + seed * 1.3) * (base * 0.004 * Math.sqrt(tfScale));
            const open = prevClose;
            let close = i === steps - 1 ? base : (target + osc);
            if (tfKey === '1D' && i > steps - 48) {
                close = Math.max(loBound * 0.996, Math.min(hiBound * 1.004, close));
            }
            const spread = Math.abs(close - open) + base * 0.0025 * Math.sqrt(tfScale);
            const high = Math.max(open, close) + spread * 0.45;
            const low = Math.max(1e-8, Math.min(open, close) - spread * 0.45);
            const tMs = nowMs - ((steps - 1 - i) * tf.stepMs);
            const vol = Math.round((1000 + Math.abs(Math.sin(i + seed)) * 3500) * (1 + Math.abs(close - open) / (base * 0.01)));
            const dp = base > 100 ? 2 : (base >= 1 ? 4 : 7);
            bars.push([tMs, +open.toFixed(dp), +high.toFixed(dp), +low.toFixed(dp), +close.toFixed(dp), vol]);
            prevClose = close;
        }
        return bars;
    }

    getOhlcSeries(asset, tfKey = '1D') {
        const effKey = this.resolveValidRange(asset, tfKey, true);
        const key = `${asset.id}_${effKey}`;
        const cached = this.ohlcCache && this.ohlcCache[key];
        if (Array.isArray(cached) && cached.length >= 6) {
            return cached.map(b => b.length >= 6 ? b : [Date.now(), b[0], b[1], b[2], b[3], 0]);
        }
        const dailyKey = `${asset.id}_1D`;
        const tf = CHART_TIMEFRAMES[effKey];
        if (tf?.agg && Array.isArray(this.ohlcCache?.[dailyKey]) && this.ohlcCache[dailyKey].length >= 6) {
            return aggregateOhlcBars(this.ohlcCache[dailyKey], tf.agg);
        }
        return [];
    }

    async fetchKlinesForTimeframe(assetId, tfKey = '1D', force = false) {
        const asset = this.getAsset(assetId);
        const effKey = this.resolveValidRange(asset, tfKey, true);
        const tf = CHART_TIMEFRAMES[effKey] || CHART_TIMEFRAMES['1D'];
        const key = `${assetId}_${effKey}`;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            return this.getOhlcSeries(asset, effKey);
        }

        const fetchedAt = this._ohlcFetchedAt?.[key] || 0;
        const maxAge = tf.maxAgeMs || 180000;
        if (!force && Array.isArray(this.ohlcCache?.[key]) && this.ohlcCache[key].length >= 12 && (Date.now() - fetchedAt < maxAge)) {
            return this.ohlcCache[key];
        }

        if (this._pendingKlines?.has(key)) {
            return this._pendingKlines.get(key);
        }

        const task = (async () => {
            const finishBars = (bars, sourceLabel) => {
                this.ohlcCache[key] = bars;
                this.ohlcMeta[key] = { source: sourceLabel, isReal: true };
                this._ohlcFetchedAt[key] = Date.now();
                const lastBar = bars[bars.length - 1];
                if (lastBar && lastBar[4] > 0) {
                    asset.price = lastBar[4];
                    this.historyCache[assetId] = bars.slice(-48).map(b => b[4]);
                }
                this.saveCachedOhlc();
                return bars;
            };

            // 1. Real Crypto & Spot Gold OHLCV: Binance Vision (geo-unrestricted) -> Binance Spot -> Coinbase Exchange
            const bnPair = this.getBinancePair(asset);
            if (bnPair) {
                const binanceHosts = [
                    'https://data-api.binance.vision',
                    'https://api.binance.com'
                ];
                for (const host of binanceHosts) {
                    try {
                        const res = await fetch(
                            `${host}/api/v3/klines?symbol=${bnPair}&interval=${tf.bn}&limit=${tf.limit}`,
                            { signal: AbortSignal.timeout(4200) }
                        );
                        if (res.ok) {
                            const raw = await res.json();
                            if (Array.isArray(raw) && raw.length > 0) {
                                const bars = raw.map(k => [
                                    Number(k[0]),
                                    parseFloat(k[1]),
                                    parseFloat(k[2]),
                                    parseFloat(k[3]),
                                    parseFloat(k[4]),
                                    parseFloat(k[5] || 0)
                                ]);
                                return finishBars(bars, `Binance Spot ${tf.label} OHLCV`);
                            }
                        }
                    } catch (_) {}
                }

                // OKX Spot real OHLCV fallback (covers coins not on Binance)
                const cryptoSym = asset.type === 'crypto' && asset.id !== 'USDT'
                    ? String(asset.symbol || asset.id).replace(/[^A-Z0-9]/gi, '').toUpperCase()
                    : '';
                if (cryptoSym) {
                    const okxBarMap = { '1m': '1m', '15m': '15m', '1H': '1H', '4H': '4H', '1D': '1D', '1W': '1W', '1M': '1M' };
                    const okxBar = okxBarMap[effKey];
                    if (okxBar) {
                        try {
                            const res = await fetch(
                                `https://www.okx.com/api/v5/market/candles?instId=${encodeURIComponent(cryptoSym)}-USDT&bar=${okxBar}&limit=${Math.min(100, tf.limit || 100)}`,
                                { signal: AbortSignal.timeout(4000) }
                            );
                            if (res.ok) {
                                const json = await res.json();
                                if (Array.isArray(json?.data) && json.data.length > 0) {
                                    const bars = json.data
                                        .map(k => [Number(k[0]), parseFloat(k[1]), parseFloat(k[2]), parseFloat(k[3]), parseFloat(k[4]), parseFloat(k[5] || 0)])
                                        .sort((a, b) => a[0] - b[0]);
                                    if (bars.length >= 8) return finishBars(bars, `OKX Real ${tf.label} OHLCV`);
                                }
                            }
                        } catch (_) {}
                    }
                }
            }

            // 1b. Coinbase Exchange real multi-granularity fallback (also for non-Binance coins)
            const cbSym = asset.type === 'crypto' && asset.id !== 'USDT' && asset.id !== 'GOLD'
                ? String(asset.symbol || asset.id).replace(/[^A-Z0-9]/gi, '').toUpperCase()
                : '';
            if (cbSym && tf.cbGran) {
                try {
                    const res = await fetch(
                        `https://api.exchange.coinbase.com/products/${encodeURIComponent(cbSym)}-USD/candles?granularity=${tf.cbGran}`,
                        { signal: AbortSignal.timeout(4500) }
                    );
                    if (res.ok) {
                        const raw = await res.json();
                        if (Array.isArray(raw) && raw.length > 0) {
                            let bars = raw
                                .map(k => [Number(k[0]) * 1000, Number(k[3]), Number(k[2]), Number(k[1]), Number(k[4]), Number(k[5] || 0)])
                                .sort((a, b) => a[0] - b[0]);
                            if (tf.agg) bars = aggregateOhlcBars(bars, tf.agg);
                            if (bars.length >= 8) {
                                return finishBars(bars, `Coinbase Real ${tf.label} OHLCV`);
                            }
                        }
                    }
                } catch (_) {}
            }

            // 1c. Kraken Spot OHLC fallback (e.g. XMR/USD, ZEC/USD)
            if (asset.id === 'XMR' || (asset.type === 'crypto' && !bnPair)) {
                const kPair = asset.id === 'XMR' ? 'XMRUSD' : `${cbSym}USD`;
                const kIntMap = { '1m': 1, '15m': 15, '1H': 60, '4H': 240, '1D': 1440, '1W': 10080, '1M': 21600 };
                const kInt = kIntMap[effKey] || 1440;
                try {
                    const res = await fetch(`https://api.kraken.com/0/public/OHLC?pair=${encodeURIComponent(kPair)}&interval=${kInt}`, { signal: AbortSignal.timeout(4000) });
                    if (res.ok) {
                        const json = await res.json();
                        const keys = Object.keys(json?.result || {}).filter(k => k !== 'last');
                        if (keys.length > 0 && Array.isArray(json.result[keys[0]])) {
                            const bars = json.result[keys[0]].slice(-200).map(k => [
                                Number(k[0]) * 1000, parseFloat(k[1]), parseFloat(k[2]), parseFloat(k[3]), parseFloat(k[4]), parseFloat(k[6] || 0)
                            ]);
                            if (bars.length >= 8) return finishBars(bars, `Kraken Real ${tf.label} OHLCV`);
                        }
                    }
                } catch (_) {}
            }

            // 2. TGJU Real Historical OHLC (USD/TMN, Gold 18K, Emami Coin, Tether, Silver, Oil) — supports deep 720-day scroll + Weekly/Monthly aggregation
            const tgjuCfg = TGJU_OHLC_CONFIG[assetId];
            if (tgjuCfg) {
                try {
                    const reqLen = (effKey === '1W' || effKey === '1M' || effKey === '1Y') ? 720 : Math.max(365, tf.limit || 365);
                    const res = await fetch(
                        `https://api.tgju.org/v1/market/indicator/summary-table-data/${tgjuCfg.slug}?length=${reqLen}`,
                        { signal: AbortSignal.timeout(5500) }
                    );
                    if (res.ok) {
                        const json = await res.json();
                        const dailyBars = parseTgjuOhlcRows(json?.data, tgjuCfg.divisor, asset);
                        if (dailyBars.length >= 6) {
                            this.ohlcCache[`${assetId}_1D`] = dailyBars;
                            this._ohlcFetchedAt[`${assetId}_1D`] = Date.now();
                            const finalBars = tf.agg ? aggregateOhlcBars(dailyBars, tf.agg) : dailyBars;
                            const modeLbl = tf.agg === 'week' ? 'Weekly Aggregated' : (tf.agg === 'month' ? 'Monthly Aggregated' : 'Daily OHLC');
                            return finishBars(finalBars, `${tgjuCfg.label} (${modeLbl})`);
                        }
                    }
                } catch (_) {}
            }

            // 3. Real ECB Daily FX History (all Forex pairs via frankfurter.dev) with Weekly/Monthly aggregation
            const fxMeta = getForexPairMeta(assetId);
            if (fxMeta) {
                try {
                    const daysBack = (effKey === '1M' || effKey === '1Y') ? 720 : 365;
                    const startDate = new Date(Date.now() - daysBack * 86400000).toISOString().slice(0, 10);
                    const res = await fetch(
                        `https://api.frankfurter.dev/v1/${startDate}..?base=${fxMeta.base}&symbols=${fxMeta.quote}`,
                        { signal: AbortSignal.timeout(5000) }
                    );
                    if (res.ok) {
                        const fx = await res.json();
                        const entries = Object.entries(fx?.rates || {}).sort((a, b) => a[0].localeCompare(b[0]));
                        if (entries.length >= 6) {
                            const dailyBars = entries.map(([dt, obj], idx) => {
                                const c = Number(obj?.[fxMeta.quote]);
                                const o = idx > 0 ? Number(entries[idx - 1][1]?.[fxMeta.quote] || c) : c;
                                return [Date.parse(`${dt}T12:00:00Z`), o, Math.max(o, c), Math.min(o, c), c, 0];
                            });
                            this.ohlcCache[`${assetId}_1D`] = dailyBars;
                            this._ohlcFetchedAt[`${assetId}_1D`] = Date.now();
                            const finalBars = tf.agg ? aggregateOhlcBars(dailyBars, tf.agg) : dailyBars;
                            return finishBars(finalBars, `ECB Real ${effKey} FX`);
                        }
                    }
                } catch (_) {}
            }

            // 4. CoinGecko OHLC fallback for non-Binance/Coinbase coins
            const cgId = asset.cgId || COINGECKO_IDS[assetId];
            if (cgId) {
                try {
                    const res = await fetch(
                        `https://api.coingecko.com/api/v3/coins/${cgId}/ohlc?vs_currency=usd&days=${tf.cgDays}`,
                        { signal: AbortSignal.timeout(4800) }
                    );
                    if (res.ok) {
                        const raw = await res.json();
                        if (Array.isArray(raw) && raw.length > 0) {
                            const bars = raw.map(k => [Number(k[0]), k[1], k[2], k[3], k[4], 0]);
                            return finishBars(bars, `CoinGecko Real ${tf.label} OHLC`);
                        }
                    }
                } catch (_) {}
            }

            // Preserve existing cached historical data instead of fabricating synthetic waves
            const existingCached = this.ohlcCache?.[key];
            if (Array.isArray(existingCached) && existingCached.length >= 6) {
                this.ohlcMeta[key] = { source: 'Offline Cached History', isReal: true };
                return existingCached;
            }
            if (tf.agg && Array.isArray(this.ohlcCache?.[`${assetId}_1D`]) && this.ohlcCache[`${assetId}_1D`].length >= 6) {
                const aggBars = aggregateOhlcBars(this.ohlcCache[`${assetId}_1D`], tf.agg);
                this.ohlcMeta[key] = { source: 'Offline Cached History', isReal: true };
                return aggBars;
            }

            this.ohlcMeta[key] = { source: 'Waiting for Live Market Data', isReal: false };
            return [];
        })();

        this._pendingKlines.set(key, task);
        try {
            return await task;
        } finally {
            this._pendingKlines.delete(key);
        }
    }

    // Tight-bounded crisp sparkline for 2x2/multi-asset subcards
    buildSmoothSvgPath(points, width, height) {
        if (!points || points.length === 0) return { lineD: '', areaD: '' };
        const min = Math.min(...points);
        const max = Math.max(...points);
        const rawSpan = max - min;
        const pad = Math.max(rawSpan * 0.05, Math.abs(max) * 0.0005, 1e-8);
        const effMin = min - pad;
        const range = (max + pad - effMin) || 1;
        const padY = 2;
        const effectiveH = height - padY * 2;

        const coords = points.map((p, i) => {
            const x = points.length === 1 ? width / 2 : (i / (points.length - 1)) * width;
            const y = height - padY - ((p - effMin) / range) * effectiveH;
            return [x, y];
        });

        let lineD = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
        for (let i = 0; i < coords.length - 1; i++) {
            const p0 = coords[i === 0 ? 0 : i - 1];
            const p1 = coords[i];
            const p2 = coords[i + 1];
            const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];
            const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
            const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
            const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
            const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
            lineD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
        }
        const areaD = `${lineD} L ${width} ${height} L 0 ${height} Z`;
        return { lineD, areaD };
    }

    buildCandlestickSvg(bars, width, height, visibleCount = 34) {
        if (!bars || bars.length === 0) return '';
        const slice = bars.slice(-Math.max(10, visibleCount));
        const { minP, range } = computeYBounds(slice, 0.05);
        const padY = 2;
        const effH = height - padY * 2;
        const slotW = width / slice.length;
        const bodyW = Math.max(2, Math.min(6.5, slotW * 0.66));
        const toY = (v) => height - padY - ((v - minP) / range) * effH;

        const lastClose = slice[slice.length - 1][4];
        const lastY = toY(lastClose).toFixed(1);
        let out = `<line x1="0" y1="${lastY}" x2="${width}" y2="${lastY}" stroke="rgba(96,165,250,0.35)" stroke-width="0.7" stroke-dasharray="2.5 2.5"/>`;

        for (let i = 0; i < slice.length; i++) {
            const [, o, h, l, c] = slice[i];
            const up = c >= o;
            const col = up ? '#10b981' : '#ef4444';
            const cx = (i + 0.5) * slotW;
            const yH = toY(h);
            const yL = toY(l);
            const yO = toY(o);
            const yC = toY(c);
            const top = Math.min(yO, yC);
            const rectH = Math.max(1.6, Math.abs(yO - yC));
            out += `<line x1="${cx.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${col}" stroke-width="1"/>`;
            out += `<rect x="${(cx - bodyW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${rectH.toFixed(1)}" rx="0.8" fill="${col}"/>`;
        }
        return out;
    }

    getUiConnectionStatus() {
        const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
        return getConnectionStatus({
            isOnline: online,
            isLoading: this.isLoading,
            diag: this.diagnostics
        });
    }

    updateConnectionDotDom(boxEl = null) {
        const st = this.getUiConnectionStatus();
        const root = boxEl || (typeof document !== 'undefined' ? document.getElementById(`fin-w-${this.config.id}`) : null);
        if (root) {
            const dot = root.querySelector(`#fin-diag-dot-${this.config.id}`);
            const btn = root.querySelector(`#fin-diag-${this.config.id}`);
            if (dot) dot.className = `fin-diag-dot ${st.dotClass}`;
            if (btn) btn.title = `${st.label} — Tap for Feed Diagnostics`;
        }
        if (typeof document !== 'undefined') {
            const modalDot = document.getElementById('fin-modal-diag-dot');
            const modalBtn = document.getElementById('fin-modal-diag-btn');
            if (modalDot) modalDot.className = `fin-diag-dot ${st.dotClass}`;
            if (modalBtn) modalBtn.title = `${st.label} — Tap for Feed Diagnostics`;
        }
    }

    async fetchLiveRates(activeBox = null) {
        if (this.isLoading) return;
        const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
        if (!isOnline) {
            this.diagnostics = {
                state: 'offline',
                status: 'Offline (Cached)',
                httpCode: 0,
                source: 'Offline Cache Storage',
                latency: 0,
                timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                ok: false
            };
            this.updateConnectionDotDom(activeBox);
            return;
        }

        this.isLoading = true;
        this.updateConnectionDotDom(activeBox);
        const startTime = performance.now();

        const trackedIds = Array.isArray(this.config.assets) && this.config.assets.length > 0
            ? this.config.assets
            : [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'];
        const activeRange = CHART_TIMEFRAMES[this.config.chartRange] ? this.config.chartRange : '1D';

        const binancePairsMap = {};
        const pairSet = new Set(Object.values(BINANCE_KLINE_PAIRS));
        Object.entries(BINANCE_KLINE_PAIRS).forEach(([id, pair]) => {
            binancePairsMap[pair] = id;
        });
        trackedIds.forEach(aid => {
            const a = this.getAsset(aid);
            const p = this.getBinancePair(a);
            if (p) {
                pairSet.add(p);
                binancePairsMap[p] = aid;
            }
        });

        let cryptoFetched = false;
        let irRateFetched = false;
        let fxCommFetched = false;
        let frankfurterOk = false;
        let selectedCdn = '';

        const cryptoTask = (async () => {
            const symbolsParam = JSON.stringify(Array.from(pairSet));
            const nowTs = Date.now();
            const updatedCryptoIds = new Set();
            for (const host of ['https://data-api.binance.vision', 'https://api.binance.com']) {
                try {
                    const cryptoRes = await fetch(`${host}/api/v3/ticker/24hr?symbols=${encodeURIComponent(symbolsParam)}`, { signal: AbortSignal.timeout(4200) });
                    if (cryptoRes.ok) {
                        const arr = await cryptoRes.json();
                        if (Array.isArray(arr) && arr.length > 0) {
                            arr.forEach(item => {
                                const last = parseFloat(item.lastPrice);
                                const bid = parseFloat(item.bidPrice || 0);
                                const ask = parseFloat(item.askPrice || 0);
                                // Ignore delisted / frozen BREAK pairs (empty order book & 0 price)
                                if (!Number.isFinite(last) || last <= 0 || (bid === 0 && ask === 0)) return;
                                const assetId = binancePairsMap[item.symbol] || item.symbol.replace('USDT', '');
                                const target = this.getAsset(assetId);
                                if (target) {
                                    target.price = last;
                                    target.change = parseFloat(item.priceChangePercent) || 0;
                                    target.high = parseFloat(item.highPrice) || last;
                                    target.low = parseFloat(item.lowPrice) || last;
                                    target.realUpdatedAt = nowTs;
                                    updatedCryptoIds.add(assetId);
                                    cryptoFetched = true;
                                }
                            });
                            if (cryptoFetched) break;
                        }
                    }
                } catch {}
            }

            // Fetch CoinGecko for any tracked crypto assets not updated by Binance (e.g. XMR, KAS, custom coins)
            const missingCgIds = trackedIds
                .filter(aid => aid !== 'USDT' && !updatedCryptoIds.has(aid))
                .map(aid => {
                    const a = this.getAsset(aid);
                    return a?.type === 'crypto' ? (a.cgId || COINGECKO_IDS[aid]) : null;
                })
                .filter(Boolean);

            if (!cryptoFetched || missingCgIds.length > 0) {
                try {
                    const cgList = Array.from(new Set(
                        !cryptoFetched ? [...Object.values(COINGECKO_IDS), ...missingCgIds] : missingCgIds
                    ));
                    const cgRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(cgList.join(','))}&vs_currencies=usd&include_24hr_change=true`, { signal: AbortSignal.timeout(4200) });
                    if (cgRes.ok) {
                        const cg = await cgRes.json();
                        const ts = Date.now();
                        Object.keys(cg).forEach(cgKey => {
                            const match = this.assets.find(a => (a.cgId || COINGECKO_IDS[a.id]) === cgKey);
                            if (match && cg[cgKey]?.usd > 0) {
                                match.price = cg[cgKey].usd;
                                if (cg[cgKey].usd_24h_change !== undefined) match.change = cg[cgKey].usd_24h_change;
                                match.realUpdatedAt = ts;
                                updatedCryptoIds.add(match.id);
                                cryptoFetched = true;
                            }
                        });
                    }
                } catch {}
            }

            // Kraken Spot fallback for privacy/non-Binance coins like XMR if still missing
            if (trackedIds.includes('XMR') && !updatedCryptoIds.has('XMR')) {
                try {
                    const kRes = await fetch('https://api.kraken.com/0/public/Ticker?pair=XMRUSD', { signal: AbortSignal.timeout(3500) });
                    if (kRes.ok) {
                        const kData = await kRes.json();
                        const tk = kData?.result?.XXMRZUSD;
                        const last = parseFloat(tk?.c?.[0] || 0);
                        const open = parseFloat(tk?.o || 0);
                        if (last > 0) {
                            const xmr = this.getAsset('XMR');
                            if (xmr) {
                                xmr.price = last;
                                xmr.high = parseFloat(tk?.h?.[1] || last) || last;
                                xmr.low = parseFloat(tk?.l?.[1] || last) || last;
                                if (open > 0) xmr.change = ((last - open) / open) * 100;
                                xmr.realUpdatedAt = Date.now();
                                cryptoFetched = true;
                            }
                        }
                    }
                } catch {}
            }
        })();

        const fxTask = (async () => {
            const trackedFxIds = trackedIds.filter(id => !!getForexPairMeta(id));
            if (trackedFxIds.length === 0) return;
            try {
                const fxRes = await fetch('https://api.frankfurter.dev/v1/latest?base=USD', { signal: AbortSignal.timeout(3500) });
                if (fxRes.ok) {
                    const fx = await fxRes.json();
                    const r = fx?.rates;
                    if (!r) return;
                    _frankfurterRatesCache = r;
                    _frankfurterRatesTs = Date.now();
                    const ts = Date.now();
                    const getRate = (base, quote) => {
                        const bVal = base === 'USD' ? 1 : Number(r[base]);
                        const qVal = quote === 'USD' ? 1 : Number(r[quote]);
                        if (!(bVal > 0 && qVal > 0)) return 0;
                        return qVal / bVal;
                    };
                    const idsToUpdate = new Set([...Object.keys(FOREX_PAIRS), ...trackedFxIds]);
                    idsToUpdate.forEach((pairId) => {
                        const meta = getForexPairMeta(pairId);
                        if (!meta) return;
                        const val = getRate(meta.base, meta.quote);
                        if (val > 0) {
                            const target = this.getAsset(pairId);
                            if (target) {
                                target.price = +val.toFixed(meta.dp);
                                target.realUpdatedAt = ts;
                                fxCommFetched = true;
                                frankfurterOk = true;
                            }
                        }
                    });
                }
            } catch {}
        })();

        // Fetch historical OHLC on initial load, cache miss, or every 3 minutes + ensure _1D & inline timeframe cache are populated
        const needFullKlines = !this._lastKlinesSyncTs
            || (Date.now() - this._lastKlinesSyncTs > 180000)
            || trackedIds.some(aid => {
                const effR = this.getInlineChartTimeframe(this.getAsset(aid));
                return !Array.isArray(this.ohlcCache?.[`${aid}_${effR}`]) || this.ohlcCache[`${aid}_${effR}`].length < 6;
            });
        const needBase1dIds = trackedIds.filter(aid => !Array.isArray(this.ohlcCache?.[`${aid}_1D`]) || this.ohlcCache[`${aid}_1D`].length < 6);
        const inlineTfTasks = needFullKlines
            ? trackedIds.map(aid => this.fetchKlinesForTimeframe(aid, this.getInlineChartTimeframe(this.getAsset(aid))))
            : [];
        const klinesTask = needFullKlines
            ? Promise.allSettled([
                ...inlineTfTasks,
                ...needBase1dIds.filter(aid => this.getInlineChartTimeframe(this.getAsset(aid)) !== '1D').map(aid => this.fetchKlinesForTimeframe(aid, '1D'))
            ]).then(() => { this._lastKlinesSyncTs = Date.now(); })
            : Promise.resolve();

        const CDN_ENDPOINTS = [
            'https://cdn.statically.io/gh/iran-market/iran-market.github.io/main/data/popular.json',
            'https://raw.githack.com/iran-market/iran-market.github.io/main/data/popular.json',
            'https://fastly.jsdelivr.net/gh/iran-market/iran-market.github.io@main/data/popular.json',
            'https://iran-market.github.io/data/popular.json',
            'https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/popular.json'
        ];

        const applyOpenMarketData = (openData, endpoint) => {
            if (!openData || !Array.isArray(openData.data)) return false;
            const usdtItem = openData.data.find(d => d.symbol === 'USDT_IRR');
            const usdItem = openData.data.find(d => d.symbol === 'USD_IRR_FREE');
            const gold18Item = openData.data.find(d => d.symbol === 'GOLD_18K_IRR');
            const coinItem = openData.data.find(d => d.symbol === 'COIN_EMAMI_IRR');
            const primaryRateItem = (usdtItem && usdtItem.price >= 200000) ? usdtItem : usdItem;
            if (!primaryRateItem || primaryRateItem.price < 50000) return false;

            const marketPrice = Math.round(primaryRateItem.price);
            const ts = Date.now();
            const tmnTarget = this.assets.find(f => f.id === 'USDIRR');
            if (tmnTarget) {
                tmnTarget.price = marketPrice;
                if (primaryRateItem.high) tmnTarget.high = Math.round(primaryRateItem.high);
                if (primaryRateItem.low) tmnTarget.low = Math.round(primaryRateItem.low);
                if (primaryRateItem.change_pct !== undefined && primaryRateItem.change_pct !== null) {
                    tmnTarget.change = parseFloat(primaryRateItem.change_pct) || tmnTarget.change;
                }
                tmnTarget.realUpdatedAt = ts;
            }
            const usdtTarget = this.assets.find(f => f.id === 'USDT');
            if (usdtTarget) {
                usdtTarget.price = usdtItem?.price ? Math.round(usdtItem.price) : marketPrice;
                if (usdtItem?.high) usdtTarget.high = Math.round(usdtItem.high);
                if (usdtItem?.low) usdtTarget.low = Math.round(usdtItem.low);
                if (usdtItem?.change_pct !== undefined && usdtItem.change_pct !== null) {
                    usdtTarget.change = parseFloat(usdtItem.change_pct) || usdtTarget.change;
                }
                usdtTarget.realUpdatedAt = ts;
            }
            if (gold18Item && gold18Item.price >= 500000) {
                const gTarget = this.assets.find(f => f.id === 'GOLD_18K');
                if (gTarget) {
                    gTarget.price = Math.round(gold18Item.price);
                    if (gold18Item.high) gTarget.high = Math.round(gold18Item.high);
                    if (gold18Item.low) gTarget.low = Math.round(gold18Item.low);
                    if (gold18Item.change_pct !== undefined && gold18Item.change_pct !== null) {
                        gTarget.change = parseFloat(gold18Item.change_pct) || gTarget.change;
                    }
                    gTarget.realUpdatedAt = ts;
                }
            }
            if (coinItem && coinItem.price >= 5000000) {
                const cTarget = this.assets.find(f => f.id === 'COIN');
                if (cTarget) {
                    cTarget.price = Math.round(coinItem.price);
                    if (coinItem.high) cTarget.high = Math.round(coinItem.high);
                    if (coinItem.low) cTarget.low = Math.round(coinItem.low);
                    if (coinItem.change_pct !== undefined && coinItem.change_pct !== null) {
                        cTarget.change = parseFloat(coinItem.change_pct) || cTarget.change;
                    }
                    cTarget.realUpdatedAt = ts;
                }
            }
            irRateFetched = true;
            try { selectedCdn = new URL(endpoint).hostname; } catch(_) { selectedCdn = 'Cloudflare CDN'; }
            return true;
        };

        const irRateTask = (async () => {
            try {
                const winner = await Promise.any(CDN_ENDPOINTS.map(async (ep) => {
                    const res = await fetch(ep, { signal: AbortSignal.timeout(2200) });
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    const data = await res.json();
                    if (!data || !Array.isArray(data.data)) throw new Error('Invalid');
                    return { data, ep };
                }));
                applyOpenMarketData(winner.data, winner.ep);
            } catch (_) {}

            if (!irRateFetched) {
                try {
                    const wallexRes = await fetch('https://api.wallex.ir/v1/markets', { signal: AbortSignal.timeout(3200) });
                    if (wallexRes.ok) {
                        const wallexData = await wallexRes.json();
                        const usdtSymbol = wallexData?.result?.symbols?.USDTTMN;
                        if (usdtSymbol?.stats?.lastPrice) {
                            const wallexPrice = parseFloat(usdtSymbol.stats.lastPrice);
                            if (wallexPrice >= 50000) {
                                const tmnTarget = this.assets.find(f => f.id === 'USDIRR');
                                if (tmnTarget) {
                                    tmnTarget.price = Math.round(wallexPrice);
                                    if (usdtSymbol.stats['24h_high']) tmnTarget.high = Math.round(parseFloat(usdtSymbol.stats['24h_high']));
                                    if (usdtSymbol.stats['24h_low']) tmnTarget.low = Math.round(parseFloat(usdtSymbol.stats['24h_low']));
                                    if (usdtSymbol.stats['24h_ch']) tmnTarget.change = parseFloat(usdtSymbol.stats['24h_ch']) || tmnTarget.change;
                                    tmnTarget.realUpdatedAt = Date.now();
                                }
                                const usdtTarget = this.assets.find(f => f.id === 'USDT');
                                if (usdtTarget) {
                                    usdtTarget.price = Math.round(wallexPrice);
                                    usdtTarget.realUpdatedAt = Date.now();
                                }
                                irRateFetched = true;
                                selectedCdn = 'api.wallex.ir';
                            }
                        }
                    }
                } catch (_) {}
            }

            if (!irRateFetched) {
                try {
                    const nbRes = await fetch('https://api.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls', { signal: AbortSignal.timeout(3200) });
                    if (nbRes.ok) {
                        const nbData = await nbRes.json();
                        const stat = nbData?.stats?.['usdt-rls'];
                        const tomanPrice = stat?.latest ? Math.round(parseFloat(stat.latest) / 10) : 0;
                        if (tomanPrice >= 50000) {
                            const tmnTarget = this.assets.find(f => f.id === 'USDIRR');
                            const usdtTarget = this.assets.find(f => f.id === 'USDT');
                            if (tmnTarget) { tmnTarget.price = tomanPrice; tmnTarget.realUpdatedAt = Date.now(); }
                            if (usdtTarget) { usdtTarget.price = tomanPrice; usdtTarget.realUpdatedAt = Date.now(); }
                            irRateFetched = true;
                            selectedCdn = 'api.nobitex.ir';
                        }
                    }
                } catch (_) {}
            }
        })();

        const onsTask = (async () => {
            const commJobs = [['GOLD', 'ons', 1000]];
            if (trackedIds.includes('SILVER')) commJobs.push(['SILVER', 'silver', 5]);
            if (trackedIds.includes('OIL')) commJobs.push(['OIL', 'oil', 10]);
            await Promise.allSettled(commJobs.map(async ([assetId, slug, minVal]) => {
                try {
                    const res = await fetch(`https://api.tgju.org/v1/market/indicator/summary-table-data/${slug}?length=2`, { signal: AbortSignal.timeout(3200) });
                    if (!res.ok) return;
                    const data = await res.json();
                    if (data && Array.isArray(data.data) && data.data.length > 0) {
                        const row = data.data[0];
                        const val = parseFloat(String(row[3]).replace(/,/g, ''));
                        const target = this.assets.find(f => f.id === assetId);
                        if (target && val > minVal) {
                            target.price = val;
                            if (row[2]) target.high = parseFloat(String(row[2]).replace(/,/g, '')) || target.high;
                            if (row[1]) target.low = parseFloat(String(row[1]).replace(/,/g, '')) || target.low;
                            const pctRaw = String(row[5] || '');
                            const pctNum = parseFloat(pctRaw.replace(/<[^>]*>/g, '').replace(/[%,]/g, '').trim());
                            if (Number.isFinite(pctNum)) {
                                target.change = pctRaw.includes('class="low"') ? -Math.abs(pctNum) : pctNum;
                            }
                            target.realUpdatedAt = Date.now();
                            fxCommFetched = true;
                        }
                    }
                } catch (_) {}
            }));
        })();

        await Promise.race([
            Promise.allSettled([cryptoTask, klinesTask, irRateTask, onsTask, fxTask]),
            new Promise(r => setTimeout(r, 3400))
        ]);

        // Brief ~950ms steady amber indicator on 15s sync tick, then settle cleanly to solid Green (or Red if offline)
        const elapsedMs = performance.now() - startTime;
        if (elapsedMs < 950 && typeof window !== 'undefined') {
            await new Promise(r => setTimeout(r, 950 - elapsedMs));
        }

        this.assets.forEach(a => {
            const kKey = `${a.id}_${activeRange}`;
            const cachedBars = this.ohlcCache?.[kKey];
            if (Array.isArray(cachedBars) && cachedBars.length > 0 && a.price > 0) {
                const lastB = cachedBars[cachedBars.length - 1];
                lastB[2] = Math.max(lastB[2], a.price);
                lastB[3] = Math.min(lastB[3], a.price);
                lastB[4] = a.price;
            }
        });
        this.saveCachedHistory();
        this.saveCachedOhlc();

        const latency = Math.round(performance.now() - startTime);
        const anyOk = cryptoFetched || irRateFetched || fxCommFetched;
        const connState = anyOk ? 'live' : 'offline';
        const feedSources = [];
        if (cryptoFetched) feedSources.push('Binance');
        if (frankfurterOk) feedSources.push('Frankfurter ECB');
        if (irRateFetched) feedSources.push(selectedCdn || 'TGJU');
        if (feedSources.length === 0 && fxCommFetched) feedSources.push('Spot APIs');

        this.diagnostics = {
            state: connState,
            status: connState === 'live' ? 'Live Connected' : 'Offline (Cached)',
            httpCode: anyOk ? 200 : 0,
            source: anyOk ? feedSources.join(' + ') : 'Offline Cache Storage',
            latency: anyOk ? Math.max(12, latency) : 0,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            ok: anyOk
        };

        this.isLoading = false;
        this.saveCachedAssets();
        this.updateConnectionDotDom(activeBox);
    }

    formatPrice(val, asset, isCompact = false) {
        if (val === undefined || val === null || isNaN(val) || val <= 0) return '—';
        const isIRT = (this.getAssetCurrency(asset) === 'IRT');
        const usdToTmn = this.getUsdToTomanRate();

        if (isIRT) {
            if (asset.id !== 'USDIRR' && asset.unit !== 'Toman' && usdToTmn <= 0) return '—';
            const tomanVal = (asset.id === 'USDIRR' || asset.unit === 'Toman') ? val : (val * usdToTmn);
            if (asset.id === 'GOLD') {
                const billions = (tomanVal / 1e9).toFixed(2);
                return isCompact ? `${billions}B/oz` : `${billions}B TMN / oz`;
            }
            if (asset.id === 'GOLD_18K') {
                const millions = (tomanVal / 1e6).toFixed(1);
                return isCompact ? `${millions}M/g` : `${millions}M TMN / g`;
            }
            if (asset.id === 'COIN') {
                const millions = (tomanVal / 1e6).toFixed(1);
                return isCompact ? `${millions}M` : `${millions}M TMN`;
            }
            if (tomanVal >= 1e9) return `${(tomanVal / 1e9).toFixed(2)}B TMN`;
            if (tomanVal >= 1e6) return `${(tomanVal / 1e6).toFixed(1)}M TMN`;
            if (!isCompact && tomanVal >= 1e3 && tomanVal < 1e6) return `${Math.round(tomanVal).toLocaleString('en-US')} TMN`;
            if (tomanVal >= 1e3) return `${(tomanVal / 1e3).toFixed(1)}k TMN`;
            return `${Math.round(tomanVal)} TMN`;
        }

        if (asset.id === 'USDIRR') return '$1.00';
        if (asset.id === 'GOLD_18K') {
            if (usdToTmn <= 0) return '—';
            const usdGram = val / usdToTmn;
            return isCompact ? `$${usdGram.toFixed(1)}/g` : `$${usdGram.toFixed(2)} / g`;
        }
        if (asset.id === 'COIN') {
            if (usdToTmn <= 0) return '—';
            const usdCoin = val / usdToTmn;
            return isCompact ? `$${Math.round(usdCoin)}` : `$${Math.round(usdCoin).toLocaleString('en-US')}`;
        }
        if (asset.id === 'GOLD') {
            return isCompact ? `$${Math.round(val)}/oz` : `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / oz`;
        }

        if (isCompact) {
            if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
            if (val >= 1000) return `$${(val / 1000).toFixed(1)}k`;
            if (val >= 1) return `$${val.toFixed(2)}`;
            if (val >= 0.01) return `$${val.toFixed(3)}`;
            return `$${val.toFixed(6)}`;
        }

        if (val >= 1000) return `$${val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
        if (val >= 1) return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (val >= 0.001) return `$${val.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 4 })}`;
        return `$${val.toFixed(7)}`;
    }

    drawInlineCanvas(box, asset) {
        const id = this.config.id;
        const canvas = box.querySelector(`#fin-inline-canvas-${id}`);
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 20) return;

        const dpr = Math.min(1.5, window.devicePixelRatio || 1);
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
        }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const tfKey = this.getInlineChartTimeframe(asset);
        const tfSpec = CHART_TIMEFRAMES[tfKey] || CHART_TIMEFRAMES['1D'];
        if (this._inlineRangeKey !== tfKey) {
            this._inlineRangeKey = tfKey;
            this.inlineVisibleBars = tfSpec.inlineVisible || 34;
        }
        const allBars = this.getOhlcSeries(asset, tfKey);
        const isLight = typeof document !== 'undefined' && document.body.classList.contains('light-mode');
        if (!allBars.length) {
            ctx.font = '600 10.5px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
            const offlineMsg = (typeof navigator !== 'undefined' && navigator.onLine === false)
                ? 'Offline — Waiting for market sync'
                : 'Loading real market candles...';
            ctx.fillText(offlineMsg, w / 2, h / 2);
            return;
        }
        const effVisible = Math.max(10, Math.min(this.inlineVisibleBars, allBars.length > 18 ? allBars.length - 6 : allBars.length));
        const { slice, clampedOffset } = computeVisibleSlice(allBars, effVisible, this.inlineScrollOffset);
        this.inlineScrollOffset = clampedOffset;
        if (!slice.length) return;
        const rightAxisW = Math.min(62, Math.max(46, Math.round(w * 0.16)));
        const plotW = w - rightAxisW;
        const topPad = 14;
        const bottomPad = 14;
        const plotH = Math.max(20, h - topPad - bottomPad);

        const { minP, maxP, range } = computeYBounds(slice, 0.06);
        const toY = (val) => topPad + ((maxP - val) / range) * plotH;
        const slotW = plotW / slice.length;
        const bodyW = Math.max(2, Math.min(9, slotW * 0.64));
        const chartStyle = this.config.chartStyle || 'candles';
        const isUpOverall = slice[slice.length - 1][4] >= slice[0][1];

        // Minimal Horizontal Grid & High/Mid/Low Right Price Labels
        ctx.font = '600 8.5px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let g = 0; g <= 2; g++) {
            const ratio = g / 2;
            const y = Math.round(topPad + ratio * plotH) + 0.5;
            const pVal = maxP - ratio * range;
            ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.07)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(plotW, y);
            ctx.stroke();
            ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
            ctx.fillText(this.formatPrice(pVal, asset, true), plotW + 4, y);
        }

        if (chartStyle === 'line') {
            const col = isUpOverall ? '#10b981' : '#ef4444';
            const grad = ctx.createLinearGradient(0, topPad, 0, topPad + plotH);
            grad.addColorStop(0, isUpOverall ? 'rgba(16,185,129,0.32)' : 'rgba(239,68,68,0.32)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.beginPath();
            slice.forEach((b, i) => {
                const x = (i + 0.5) * slotW;
                const y = toY(b[4]);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = col;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.lineTo((slice.length - 0.5) * slotW, topPad + plotH);
            ctx.lineTo(0.5 * slotW, topPad + plotH);
            ctx.closePath();
            ctx.fillStyle = grad;
            ctx.fill();
        } else {
            slice.forEach((b, i) => {
                const [, o, hi, lo, c] = b;
                const up = c >= o;
                const col = up ? '#10b981' : '#ef4444';
                const cx = Math.round((i + 0.5) * slotW) + 0.5;
                const yH = toY(hi);
                const yL = toY(lo);
                const yO = toY(o);
                const yC = toY(c);
                ctx.strokeStyle = col;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(cx, yH);
                ctx.lineTo(cx, yL);
                ctx.stroke();
                ctx.fillStyle = col;
                ctx.fillRect(cx - bodyW / 2, Math.min(yO, yC), bodyW, Math.max(1.6, Math.abs(yO - yC)));
            });
        }

        // Bottom X-axis time marks
        ctx.font = '600 8px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = isLight ? '#64748b' : '#94a3b8';
        const stepLbl = Math.max(4, Math.floor(slice.length / 4));
        for (let i = 0; i < slice.length; i += stepLbl) {
            const x = (i + 0.5) * slotW;
            const dt = new Date(slice[i][0]);
            let lbl;
            if (tfKey === '1M') {
                lbl = dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            } else if (tfKey === '1D' || tfKey === '1W' || tfKey === '3M' || tfKey === '1Y') {
                lbl = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            } else {
                lbl = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
            }
            ctx.fillText(lbl, Math.max(16, Math.min(plotW - 16, x)), h - 2);
        }

        // Hover crosshair
        if (this.inlineHoverIdx >= 0 && this.inlineHoverIdx < slice.length) {
            const b = slice[this.inlineHoverIdx];
            const hx = Math.round((this.inlineHoverIdx + 0.5) * slotW) + 0.5;
            const hy = Math.round(toY(b[4])) + 0.5;
            ctx.save();
            ctx.setLineDash([2.5, 2.5]);
            ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.5)' : 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            ctx.moveTo(hx, topPad);
            ctx.lineTo(hx, topPad + plotH);
            ctx.moveTo(0, hy);
            ctx.lineTo(plotW, hy);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(plotW + 2, hy - 7, rightAxisW - 3, 14);
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.font = '700 8px system-ui, sans-serif';
            ctx.fillText(this.formatPrice(b[4], asset, true), plotW + 4, hy);
        }

        const hudTextEl = box.querySelector(`#fin-inline-hud-text-${id}`);
        const jumpBtn = box.querySelector(`#fin-jump-live-${id}`);
        const heroPriceEl = box.querySelector(`#fin-hero-price-${id}`);
        if (jumpBtn) jumpBtn.style.display = clampedOffset > 0 ? 'inline-block' : 'none';

        const targetB = (this.inlineHoverIdx >= 0 && this.inlineHoverIdx < slice.length) ? slice[this.inlineHoverIdx] : slice[slice.length - 1];
        if (targetB && hudTextEl) {
            const dt = new Date(targetB[0]);
            const tStr = (tfKey === '1D' || tfKey === '1W' || tfKey === '1M' || tfKey === '3M' || tfKey === '1Y')
                ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })
                : `${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
            if (this.inlineHoverIdx >= 0) {
                hudTextEl.textContent = `${tStr} • O:${this.formatPrice(targetB[1], asset, true)} H:${this.formatPrice(targetB[2], asset, true)} L:${this.formatPrice(targetB[3], asset, true)} C:${this.formatPrice(targetB[4], asset, true)}`;
                if (heroPriceEl) heroPriceEl.textContent = this.formatPrice(targetB[4], asset);
            } else {
                const rangeStr = clampedOffset > 0 ? `${tfKey} • History (-${clampedOffset})` : `${tfKey} • Drag to scroll`;
                hudTextEl.textContent = `${rangeStr} • H:${this.formatPrice(maxP, asset, true)} L:${this.formatPrice(minP, asset, true)}`;
                if (heroPriceEl) heroPriceEl.textContent = this.formatPrice(asset.price, asset);
            }
        }
    }

    buildMiniChartSvg(asset, id, suffix, opts = {}) {
        const width = opts.width || 140;
        const height = opts.height || 56;
        const className = opts.className || 'fin-sparkline';
        const tf = opts.tfKey || this.getInlineChartTimeframe(asset);
        const tfSpec = CHART_TIMEFRAMES[tf] || CHART_TIMEFRAMES['1D'];
        const bars = this.getOhlcSeries(asset, tf);
        const maxBars = opts.bars || Math.min(44, tfSpec.inlineVisible || 34);
        const placeholder = `<svg class="${className}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"><line class="fin-placeholder-line" x1="${(width * 0.06).toFixed(1)}" y1="${(height / 2).toFixed(1)}" x2="${(width * 0.94).toFixed(1)}" y2="${(height / 2).toFixed(1)}" stroke="rgba(148,163,184,0.28)" stroke-width="1.2" stroke-dasharray="4 4"/></svg>`;
        if (!bars || bars.length === 0) return placeholder;

        const chartStyle = opts.chartStyle || this.config.chartStyle || 'candles';
        if (opts.allowCandles && chartStyle === 'candles') {
            const candleSvg = this.buildCandlestickSvg(bars, width, height, maxBars);
            if (candleSvg) {
                return `<svg class="${className}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${candleSvg}</svg>`;
            }
        }

        const isUp = (asset.change || 0) >= 0;
        const color = isUp ? '#10b981' : '#ef4444';
        const pts = bars.slice(-maxBars).map(b => b[4]);
        if (pts.length < 2) return placeholder;
        const { lineD, areaD } = this.buildSmoothSvgPath(pts, width, height);
        if (!lineD) return placeholder;
        const gradId = `fin-g-${id}-${suffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
        return `<svg class="${className}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${color}" stop-opacity="0.30"/>
                    <stop offset="100%" stop-color="${color}" stop-opacity="0.015"/>
                </linearGradient>
            </defs>
            <path d="${areaD}" fill="url(#${gradId})"/>
            <path d="${lineD}" fill="none" stroke="${color}" stroke-width="${opts.strokeWidth || 1.8}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>`;
    }

    render() {
        const id = this.config.id;
        let trackedIds = [];
        if (Array.isArray(this.config.assets) && this.config.assets.length > 0) {
            trackedIds = this.config.assets.slice(0, 6);
        } else {
            trackedIds = [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'].filter(Boolean);
        }
        trackedIds = Array.from(new Set(trackedIds.filter(Boolean)));
        if (trackedIds.length === 0) trackedIds = ['BTC'];

        const trackedAssets = trackedIds.map(assetId => this.getAsset(assetId)).filter(Boolean);
        const showChart = this.config.showChart !== false;
        const count = trackedAssets.length;
        const coordsW = (this.config.w !== undefined) ? this.config.w : (this.config.defaultW || 3);
        const coordsH = (this.config.h !== undefined) ? this.config.h : (this.config.defaultH || 2);
        const sizeW = Math.max(2, Math.min(4, Number(coordsW) || 3));
        const sizeH = Math.max(1, Math.min(4, Number(coordsH) || 2));
        const isCompact = sizeH === 1;
        const isNarrow = !isCompact && sizeW <= 2;
        const hasAnyIRT = trackedAssets.some(a => this.getAssetCurrency(a) === 'IRT');
        const conn = this.getUiConnectionStatus();
        ensureFinanceStyles();

        const getCurBtn = (asset, extraClass = '') => {
            if (!(this.isIranianMarketAsset(asset) && asset.id !== 'USDIRR')) return '';
            return `<button type="button" class="fin-cur-toggle ${extraClass}" data-asset-id="${asset.id}" title="Switch USD / TMN">${this.getAssetCurrency(asset) === 'IRT' ? 'TMN' : 'USD'}</button>`;
        };
        const getChangeChip = (asset, opts = {}) => {
            const isUp = (asset.change || 0) >= 0;
            const dp = opts.dp !== undefined ? opts.dp : 1;
            const cls = `fin-change-chip ${isUp ? 'up' : 'down'}${opts.mini ? ' fin-mini-chip' : ''}`;
            return `<span class="${cls}" data-live-asset-chg="${asset.id}" data-chg-dp="${dp}">${isUp ? '+' : ''}${(asset.change || 0).toFixed(dp)}%</span>`;
        };

        const refreshBtnHtml = isNarrow ? '' : `
            <button type="button" class="fin-icon-btn" id="fin-refresh-${id}" title="Refresh Live Rates" aria-label="Refresh">
                <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <polyline points="1 20 1 14 7 14"></polyline>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
            </button>
        `;
        const badgeSymbol = count === 1
            ? trackedAssets[0].symbol
            : (count === 2 ? `${trackedAssets[0].symbol} · ${trackedAssets[1].symbol}` : `Markets · ${count}`);
        const topBarHtml = isCompact ? '' : `
            <div class="fin-top-bar">
                <div class="fin-asset-badge">
                    <span class="fin-asset-icon">
                        ${count === 1 ? trackedAssets[0].icon : `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>`}
                    </span>
                    <span class="fin-asset-sym">${badgeSymbol}</span>
                    ${(count === 1 && !isNarrow) ? `<span class="fin-asset-fullname">${trackedAssets[0].name}</span>` : ''}
                </div>
                <div class="fin-controls-right">
                    <button type="button" class="fin-icon-btn" id="fin-tv-${id}" title="Open Full Pro Terminal & TradingView" aria-label="TradingView Chart">
                        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 3v18h18"></path>
                            <rect x="7" y="10" width="3" height="7" rx="0.5"></rect>
                            <rect x="13" y="6" width="3" height="11" rx="0.5"></rect>
                            <line x1="8.5" y1="7" x2="8.5" y2="10"></line>
                            <line x1="14.5" y1="4" x2="14.5" y2="6"></line>
                        </svg>
                    </button>
                    ${refreshBtnHtml}
                    <button type="button" class="fin-icon-btn" id="fin-diag-${id}" title="${conn.label} — Tap for Feed Diagnostics" aria-label="Connection Status">
                        <span class="fin-diag-dot ${conn.dotClass}" id="fin-diag-dot-${id}"></span>
                    </button>
                </div>
            </div>
        `;

        let bodyHtml = '';

        if (isCompact) {
            const actionsHtml = `
                <div class="fin-h1-actions">
                    <button type="button" class="fin-icon-btn" id="fin-diag-${id}" title="${conn.label} — Tap for Feed Diagnostics" aria-label="Connection Status">
                        <span class="fin-diag-dot ${conn.dotClass}" id="fin-diag-dot-${id}"></span>
                    </button>
                    <button type="button" class="fin-icon-btn" id="fin-tv-${id}" title="Open Pro Terminal" aria-label="Chart">
                        <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
                    </button>
                    ${count > 3 && sizeW <= 2 ? `<span class="fin-h1-count-badge" title="${count} tracked assets">+${count - 3}</span>` : ''}
                </div>
            `;

            if (count === 1) {
                const asset = trackedAssets[0];
                const sparkHtml = showChart
                    ? this.buildMiniChartSvg(asset, id, `h1s-${asset.id}`, { width: 120, height: 44, className: 'fin-h1-sparkline', bars: 30, strokeWidth: 1.8 })
                    : '';
                bodyHtml = `
                    <div class="fin-h1-single" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset, false)}">
                        <div class="fin-h1-single-main">
                            <div class="fin-h1-single-head">
                                <span class="fin-asset-icon">${asset.icon}</span>
                                <span class="fin-h1-single-sym">${asset.symbol}</span>
                                <span class="fin-h1-single-name">${asset.name || ''}</span>
                                ${getCurBtn(asset)}
                            </div>
                            <div class="fin-h1-single-price-row">
                                <span class="fin-h1-single-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</span>
                                ${getChangeChip(asset, { dp: 2, mini: true })}
                            </div>
                        </div>
                        ${sparkHtml}
                    </div>
                    ${actionsHtml}
                `;
            } else if (sizeW <= 2) {
                const rows = trackedAssets.slice(0, Math.min(count, 3)).map(asset => `
                    <div class="fin-h1-row" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset, false)}">
                        <div class="fin-h1-row-left">
                            <span class="fin-asset-icon">${asset.icon}</span>
                            <span class="fin-h1-row-sym">${asset.symbol}</span>
                        </div>
                        <div class="fin-h1-row-right">
                            <span class="fin-h1-row-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</span>
                            ${getChangeChip(asset, { mini: true })}
                        </div>
                    </div>
                `).join('');
                bodyHtml = `<div class="fin-h1-stack">${rows}</div>${actionsHtml}`;
            } else {
                const maxHorizontal = sizeW >= 4 ? 4 : 3;
                if (count <= maxHorizontal) {
                    const cards = trackedAssets.map(asset => {
                        const sparkHtml = showChart
                            ? this.buildMiniChartSvg(asset, id, `h1c-${asset.id}`, { width: 120, height: 36, className: 'fin-sparkline', bars: 26, strokeWidth: 1.7 })
                            : '';
                        return `
                            <div class="fin-h1-card" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset, false)}">
                                <div class="fin-h1-card-head">
                                    <div class="fin-h1-card-label">
                                        <span class="fin-asset-icon">${asset.icon}</span>
                                        <span class="fin-h1-card-sym">${asset.symbol}</span>
                                    </div>
                                </div>
                                <div class="fin-h1-card-row">
                                    <div class="fin-h1-card-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</div>
                                    ${getChangeChip(asset, { mini: true })}
                                </div>
                                ${sparkHtml}
                            </div>
                        `;
                    }).join('');
                    bodyHtml = `<div class="fin-h1-strip">${cards}</div>${actionsHtml}`;
                } else {
                    const cols = count <= 4 ? 2 : 3;
                    const cards = trackedAssets.map(asset => `
                        <div class="fin-h1-card" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset, false)}">
                            <div class="fin-h1-card-head">
                                <div class="fin-h1-card-label">
                                    <span class="fin-asset-icon">${asset.icon}</span>
                                    <span class="fin-h1-card-sym">${asset.symbol}</span>
                                </div>
                            </div>
                            <div class="fin-h1-card-row">
                                <div class="fin-h1-card-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</div>
                                ${getChangeChip(asset, { mini: true })}
                            </div>
                        </div>
                    `).join('');
                    bodyHtml = `<div class="fin-h1-grid" style="--fin-cols:${cols};">${cards}</div>${actionsHtml}`;
                }
            }
        } else {
            if (count === 1) {
                const asset = trackedAssets[0];
                const isUp = (asset.change || 0) >= 0;
                const priceStr = this.formatPrice(asset.price, asset);
                const highVal = asset.high || asset.price * 1.01;
                const lowVal = asset.low || asset.price * 0.99;
                const rangePct = lowVal > 0 ? Math.max(0, ((highVal - lowVal) / lowVal) * 100) : 0;
                const statsHtml = `
                    <div class="fin-single-stats">
                        <div class="fin-stat-pill"><span class="fin-stat-label">24h High</span><span class="fin-stat-value">${this.formatPrice(highVal, asset, true)}</span></div>
                        <div class="fin-stat-pill"><span class="fin-stat-label">24h Low</span><span class="fin-stat-value">${this.formatPrice(lowVal, asset, true)}</span></div>
                        <div class="fin-stat-pill"><span class="fin-stat-label">Range</span><span class="fin-stat-value">${rangePct.toFixed(1)}%</span></div>
                    </div>
                `;

                if (isNarrow) {
                    const chartHtml = showChart
                        ? this.buildMiniChartSvg(asset, id, `single-${asset.id}`, { width: 180, height: 72, className: 'fin-compact-chart', bars: 40, allowCandles: true, strokeWidth: 2 })
                        : '';
                    bodyHtml = `
                        <div class="fin-single-compact${showChart ? '' : ' no-chart'}" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${priceStr}">
                            <div class="fin-single-compact-head">
                                <div class="fin-hero-price-row">
                                    <span class="fin-price-large" id="fin-hero-price-${id}">${priceStr}</span>
                                    <span class="fin-change-chip ${isUp ? 'up' : 'down'}" id="fin-hero-chg-${id}">${isUp ? '▲' : '▼'} ${isUp ? '+' : ''}${(asset.change || 0).toFixed(2)}%</span>
                                </div>
                                ${getCurBtn(asset) ? `<div class="fin-single-meta">${getCurBtn(asset)}</div>` : ''}
                            </div>
                            <div class="fin-single-compact-sub">
                                <span class="fin-single-compact-name">${asset.name || asset.symbol}</span>
                                <span class="fin-single-compact-hl">H ${this.formatPrice(highVal, asset, true)} · L ${this.formatPrice(lowVal, asset, true)}</span>
                            </div>
                            ${chartHtml}
                        </div>
                    `;
                } else {
                    const inlineTf = this.getInlineChartTimeframe(asset);
                    const chartHtml = showChart ? `
                        <div class="fin-chart-wrap" id="fin-chart-wrap-${id}" title="Drag horizontally to scroll history • Tap to open Pro Terminal">
                            <canvas class="fin-inline-canvas" id="fin-inline-canvas-${id}"></canvas>
                            <div class="fin-inline-hud">
                                <span id="fin-inline-hud-text-${id}">${inlineTf} • Drag to scroll</span>
                                <button type="button" class="fin-jump-live-btn" id="fin-jump-live-${id}">Live &rsaquo;|</button>
                            </div>
                        </div>
                    ` : '';
                    bodyHtml = `
                        <div class="fin-single-wide${showChart ? '' : ' no-chart'}">
                            <div class="fin-hero-inline" data-tv-asset="${asset.id}" style="cursor:pointer;">
                                <div class="fin-hero-price-row">
                                    <span class="fin-price-large" id="fin-hero-price-${id}">${priceStr}</span>
                                    <span class="fin-change-chip ${isUp ? 'up' : 'down'}" id="fin-hero-chg-${id}">${isUp ? '▲' : '▼'} ${isUp ? '+' : ''}${(asset.change || 0).toFixed(2)}%</span>
                                </div>
                                <div class="fin-single-meta">${getCurBtn(asset)}</div>
                            </div>
                            ${statsHtml}
                            ${chartHtml}
                        </div>
                    `;
                }
            } else if (count === 2) {
                if (isNarrow) {
                    const cards = trackedAssets.map(asset => {
                        const sparkHtml = showChart
                            ? this.buildMiniChartSvg(asset, id, `dualh-${asset.id}`, { width: 120, height: 48, className: 'fin-sparkline fin-dual-hspark', bars: 34, allowCandles: true, strokeWidth: 1.9 })
                            : '';
                        return `
                            <div class="fin-dual-card fin-dual-horizontal" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset)}">
                                <div class="fin-dual-main">
                                    <div class="fin-dual-head">
                                        <div class="fin-asset-label">
                                            <span class="fin-asset-icon">${asset.icon}</span>
                                            <span class="fin-asset-sym">${asset.symbol}</span>
                                        </div>
                                    </div>
                                    <div class="fin-dual-price-row">
                                        <span class="fin-dual-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</span>
                                        ${getCurBtn(asset, 'fin-dual-cur')}
                                    </div>
                                    ${getChangeChip(asset, { mini: true })}
                                </div>
                                ${sparkHtml}
                            </div>
                        `;
                    }).join('');
                    bodyHtml = `<div class="fin-dual-grid fin-dual-stack">${cards}</div>`;
                } else {
                    const cards = trackedAssets.map(asset => {
                        const sparkHtml = showChart
                            ? this.buildMiniChartSvg(asset, id, `dual-${asset.id}`, { width: 140, height: 56, className: 'fin-sparkline', bars: 38, allowCandles: true, strokeWidth: 2 })
                            : '';
                        return `
                            <div class="fin-dual-card" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset)}">
                                <div class="fin-dual-head">
                                    <div class="fin-asset-label">
                                        <span class="fin-asset-icon">${asset.icon}</span>
                                        <span class="fin-asset-sym">${asset.symbol}</span>
                                    </div>
                                    ${getChangeChip(asset, { mini: false })}
                                </div>
                                <div class="fin-dual-price-row">
                                    <span class="fin-dual-price" data-live-asset-price="${asset.id}">${this.formatPrice(asset.price, asset)}</span>
                                    ${getCurBtn(asset, 'fin-dual-cur')}
                                </div>
                                ${sparkHtml}
                            </div>
                        `;
                    }).join('');
                    bodyHtml = `<div class="fin-dual-grid">${cards}</div>`;
                }
            } else if (count === 3) {
                const heroAsset = trackedAssets[0];
                const subCardsHtml = trackedAssets.slice(1).map(sub => {
                    const priceCompact = isNarrow;
                    const sparkHtml = showChart
                        ? this.buildMiniChartSvg(sub, id, `tri-${sub.id}`, { width: 120, height: 40, className: 'fin-sparkline', bars: 32, strokeWidth: 1.8 })
                        : '';
                    return `
                        <div class="fin-tri-subcard" data-tv-asset="${sub.id}" title="${sub.name || sub.symbol}: ${this.formatPrice(sub.price, sub)}">
                            <div class="fin-tri-subcard-top">
                                <div class="fin-asset-label">
                                    <span class="fin-asset-icon">${sub.icon}</span>
                                    <span class="fin-asset-sym">${sub.symbol}</span>
                                </div>
                                ${getChangeChip(sub, { mini: true })}
                            </div>
                            <div class="fin-tri-subcard-price" data-live-asset-price="${sub.id}"${priceCompact ? ' data-price-compact="1"' : ''}>${this.formatPrice(sub.price, sub, priceCompact)}</div>
                            ${sparkHtml}
                        </div>
                    `;
                }).join('');
                bodyHtml = `
                    <div class="fin-tri-container${isNarrow ? ' fin-tri-stack' : ''}">
                        <div class="fin-tri-featured" data-tv-asset="${heroAsset.id}" title="${heroAsset.name || heroAsset.symbol}: ${this.formatPrice(heroAsset.price, heroAsset)}">
                            <div class="fin-tri-featured-left">
                                <div class="fin-tri-featured-top">
                                    <span class="fin-asset-icon">${heroAsset.icon}</span>
                                    <span class="fin-asset-sym">${heroAsset.symbol}</span>
                                    ${!isNarrow ? `<span class="fin-asset-fullname">${heroAsset.name || ''}</span>` : ''}
                                    ${!isNarrow ? getCurBtn(heroAsset) : ''}
                                </div>
                                <div class="fin-tri-featured-price" data-live-asset-price="${heroAsset.id}">${this.formatPrice(heroAsset.price, heroAsset)}</div>
                            </div>
                            <div class="fin-tri-featured-right">
                                ${getChangeChip(heroAsset)}
                                <span class="fin-tri-featured-hl">H ${this.formatPrice(heroAsset.high || heroAsset.price * 1.01, heroAsset, true)}</span>
                            </div>
                        </div>
                        ${subCardsHtml}
                    </div>
                `;
            } else {
                const denseList = isNarrow && sizeH <= 2 && count >= 5;
                if (denseList) {
                    const rows = trackedAssets.map(asset => `
                        <div class="fin-list-row" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset)}">
                            <div class="fin-list-row-left">
                                <span class="fin-asset-icon">${asset.icon}</span>
                                <span class="fin-asset-sym">${asset.symbol}</span>
                            </div>
                            <div class="fin-list-row-right">
                                <span class="fin-list-row-price" data-live-asset-price="${asset.id}" data-price-compact="1">${this.formatPrice(asset.price, asset, true)}</span>
                                ${getChangeChip(asset, { mini: true })}
                            </div>
                        </div>
                    `).join('');
                    bodyHtml = `<div class="fin-mini-list">${rows}</div>`;
                } else {
                    const cols = (sizeW >= 3 && count >= 5) ? 3 : 2;
                    const priceCompact = isNarrow || cols >= 3;
                    const tiles = trackedAssets.map(asset => {
                        const sparkHtml = showChart
                            ? this.buildMiniChartSvg(asset, id, `tile-${asset.id}`, { width: 100, height: 34, className: 'fin-sparkline', bars: 26, strokeWidth: 1.7 })
                            : '';
                        return `
                            <div class="fin-tile-card" data-tv-asset="${asset.id}" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset)}">
                                <div class="fin-tile-top">
                                    <div class="fin-asset-label">
                                        <span class="fin-asset-icon">${asset.icon}</span>
                                        <span class="fin-tile-sym">${asset.symbol}</span>
                                    </div>
                                </div>
                                <div class="fin-tile-price" data-live-asset-price="${asset.id}"${priceCompact ? ' data-price-compact="1"' : ''}>${this.formatPrice(asset.price, asset, priceCompact)}</div>
                                <div class="fin-tile-foot">
                                    ${sparkHtml}
                                    ${getChangeChip(asset, { mini: true })}
                                </div>
                            </div>
                        `;
                    }).join('');
                    bodyHtml = `<div class="fin-tile-grid" style="--fin-cols:${cols};">${tiles}</div>`;
                }
            }
        }

        return `
            <div class="fin-w-box fin-w-${sizeW} fin-h-${sizeH} fin-count-${count}${isCompact ? ' fin-is-h1' : ''}${isNarrow ? ' fin-is-2x2' : ''}${showChart ? '' : ' fin-no-chart'}" id="fin-w-${id}">
                ${topBarHtml}
                ${isCompact ? bodyHtml : `<div class="fin-body">${bodyHtml}</div>`}
            </div>
        `;
    }

    patchLiveDom(box) {
        if (!box) return;
        const id = this.config.id;
        const trackedIds = Array.isArray(this.config.assets) && this.config.assets.length > 0
            ? this.config.assets
            : [this.config.primaryAsset || 'BTC'];

        const primaryAsset = this.getAsset(trackedIds[0]);
        const heroPriceEl = box.querySelector(`#fin-hero-price-${id}`);
        const heroChgEl = box.querySelector(`#fin-hero-chg-${id}`);
        if (heroPriceEl && this.inlineHoverIdx < 0) {
            heroPriceEl.textContent = this.formatPrice(primaryAsset.price, primaryAsset);
        }
        if (heroChgEl) {
            const isUp = (primaryAsset.change || 0) >= 0;
            heroChgEl.className = `fin-change-chip ${isUp ? 'up' : 'down'}`;
            heroChgEl.textContent = `${isUp ? '▲' : '▼'} ${isUp ? '+' : ''}${(primaryAsset.change || 0).toFixed(2)}%`;
        }

        box.querySelectorAll('[data-live-asset-price]').forEach(el => {
            const aid = el.getAttribute('data-live-asset-price');
            const asset = this.getAsset(aid);
            if (asset) {
                const compactAttr = el.getAttribute('data-price-compact');
                const isMini = compactAttr === '1' || compactAttr === 'true' || el.classList.contains('fin-compact-price') || el.closest('.fin-h1-item, .fin-h1-row, .fin-h1-card, .fin-h1-single') !== null;
                el.textContent = this.formatPrice(asset.price, asset, isMini);
            }
        });

        box.querySelectorAll('[data-live-asset-chg]').forEach(el => {
            const aid = el.getAttribute('data-live-asset-chg');
            const asset = this.getAsset(aid);
            if (asset) {
                const isUp = (asset.change || 0) >= 0;
                const dp = Number(el.getAttribute('data-chg-dp') || 1);
                if (el.classList.contains('fin-mini-chip')) {
                    el.className = `fin-change-chip ${isUp ? 'up' : 'down'} fin-mini-chip`;
                } else {
                    el.className = `fin-change-chip ${isUp ? 'up' : 'down'}`;
                }
                el.textContent = `${isUp ? '+' : ''}${(asset.change || 0).toFixed(dp)}%`;
            }
        });

        this.updateConnectionDotDom(box);
        if (trackedIds.length === 1 && box.querySelector(`#fin-inline-canvas-${id}`)) {
            this.drawInlineCanvas(box, primaryAsset);
        } else if (box.querySelector('.fin-placeholder-line')) {
            const hasNewSeries = trackedIds.some(aid => {
                const a = this.getAsset(aid);
                return this.getOhlcSeries(a, this.getInlineChartTimeframe(a)).length >= 6;
            });
            if (hasNewSeries && box.parentElement) {
                const host = box.parentElement;
                host.innerHTML = this.render();
                this.postRender(host);
            }
        }
    }

    ensureBackgroundSync(box) {
        if (typeof window === 'undefined') return;

        if (!this._netListenersBound) {
            this._netListenersBound = true;
            this._onOnline = () => {
                const curBox = document.getElementById(`fin-w-${this.config.id}`);
                if (!curBox) return;
                this.fetchLiveRates(curBox).then(() => this.patchLiveDom(document.getElementById(`fin-w-${this.config.id}`)));
            };
            this._onOffline = () => {
                this.diagnostics = { ...this.diagnostics, state: 'offline', status: 'Offline (Cached)', httpCode: 0, ok: false };
                this.updateConnectionDotDom(document.getElementById(`fin-w-${this.config.id}`));
            };
            window.addEventListener('online', this._onOnline);
            window.addEventListener('offline', this._onOffline);
        }

        if (this._liveTimer) clearInterval(this._liveTimer);
        // Pause timer when page is hidden; resume when visible
        if (!this._visPauseBound) {
            this._visPauseBound = true;
            this._onVisPause = () => {
                if (document.visibilityState === 'hidden') {
                    if (this._liveTimer) { clearInterval(this._liveTimer); this._liveTimer = null; }
                } else {
                    // Restart live timer on resume
                    const id = this.config.id;
                    const curBox = document.getElementById(`fin-w-${id}`);
                    if (!curBox) return;
                    if (this._liveTimer) clearInterval(this._liveTimer);
                    this._liveTimer = setInterval(() => {
                        const box = document.getElementById(`fin-w-${id}`);
                        if (!box) { clearInterval(this._liveTimer); this._liveTimer = null; return; }
                        if (document.visibilityState === 'hidden') return;
                        if (document.body.classList.contains('edit-mode')) return;
                        if (navigator.onLine === false) return;
                        if (this.isLoading) return;
                        this.fetchLiveRates(box).then(() => {
                            this.config.lastUpdate = Date.now();
                            this.patchLiveDom(document.getElementById(`fin-w-${id}`));
                        });
                    }, LIVE_REFRESH_INTERVAL_MS);
                }
            };
            document.addEventListener('visibilitychange', this._onVisPause);
        }
        this._liveTimer = setInterval(() => {
            const curBox = document.getElementById(`fin-w-${this.config.id}`);
            if (!curBox) {
                clearInterval(this._liveTimer);
                this._liveTimer = null;
                return;
            }
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            if (typeof document !== 'undefined' && document.body.classList.contains('edit-mode')) return;
            if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                this.diagnostics = { ...this.diagnostics, state: 'offline', ok: false };
                this.updateConnectionDotDom(curBox);
                return;
            }
            if (this.isLoading) return;
            this.fetchLiveRates(curBox).then(() => {
                this.config.lastUpdate = Date.now();
                this.patchLiveDom(document.getElementById(`fin-w-${this.config.id}`));
            });
        }, LIVE_REFRESH_INTERVAL_MS);

        if (typeof this._liveTimer?.unref === 'function') this._liveTimer.unref();
    }

    onDestroy() {
        if (this._liveTimer) {
            clearInterval(this._liveTimer);
            this._liveTimer = null;
        }
        if (typeof window !== 'undefined') {
            if (this._onOnline) window.removeEventListener('online', this._onOnline);
            if (this._onOffline) window.removeEventListener('offline', this._onOffline);
        }
        this._onOnline = null;
        this._onOffline = null;
        this._netListenersBound = false;
        if (this._visPauseBound && this._onVisPause) {
            document.removeEventListener('visibilitychange', this._onVisPause);
            this._visPauseBound = false;
        }
    }

    postRender(el) {
        const id = this.config.id;
        const box = el.querySelector(`#fin-w-${id}`);
        if (!box) return;

        // Sync right away if stale (>15s), then maintain clean 15s polling
        const now = Date.now();
        const last = this.config.lastUpdate || 0;
        if (navigator.onLine && (now - last > LIVE_REFRESH_INTERVAL_MS) && !this.isLoading) {
            this.fetchLiveRates(box).then(() => {
                this.config.lastUpdate = Date.now();
                this.patchLiveDom(document.getElementById(`fin-w-${id}`));
            });
        }
        this.ensureBackgroundSync(box);

        box.querySelectorAll('.fin-cur-toggle').forEach(btn => {
            btn.addEventListener('pointerdown', e => e.stopPropagation());
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const assetId = btn.getAttribute('data-asset-id');
                if (!assetId) return;
                const map = Object.assign({}, this.config.assetCurrencies || {});
                const current = map[assetId] || this.config.baseCurrency || 'IRT';
                map[assetId] = (current === 'IRT') ? 'USD' : 'IRT';
                this.config.assetCurrencies = map;
                this.updateConfig({ assetCurrencies: map }, true);
            });
        });

        box.querySelectorAll('.fin-range-btn').forEach(btn => {
            btn.addEventListener('pointerdown', e => e.stopPropagation());
            btn.addEventListener('click', async e => {
                e.stopPropagation();
                const rk = btn.getAttribute('data-range');
                if (!rk || !CHART_TIMEFRAMES[rk]) return;
                this.config.chartRange = rk;
                this._inlineRangeKey = rk;
                this.inlineVisibleBars = CHART_TIMEFRAMES[rk]?.inlineVisible || 34;
                this.inlineScrollOffset = 0;
                this.inlineHoverIdx = -1;
                box.querySelectorAll('.fin-range-btn').forEach(b => b.classList.toggle('active', b === btn));
                const tracked = Array.isArray(this.config.assets) && this.config.assets.length > 0
                    ? this.config.assets
                    : [this.config.primaryAsset || 'BTC'];
                const asset = this.getAsset(tracked[0]);
                this.drawInlineCanvas(box, asset);
                if (navigator.onLine) {
                    this.isLoading = true;
                    this.updateConnectionDotDom(box);
                    await Promise.allSettled(tracked.map(tId => this.fetchKlinesForTimeframe(tId, rk)));
                    this.isLoading = false;
                    this.updateConnectionDotDom(box);
                }
                if (tracked.length > 1) {
                    this.updateConfig({ chartRange: rk }, true);
                } else {
                    this.drawInlineCanvas(box, asset);
                    this.updateConfig({ chartRange: rk }, false);
                }
            });
        });

        const jumpLiveBtn = box.querySelector(`#fin-jump-live-${id}`);
        if (jumpLiveBtn) {
            jumpLiveBtn.addEventListener('pointerdown', e => e.stopPropagation());
            jumpLiveBtn.addEventListener('click', e => {
                e.stopPropagation();
                this.inlineScrollOffset = 0;
                const aid = (Array.isArray(this.config.assets) && this.config.assets[0]) || this.config.primaryAsset || 'BTC';
                this.drawInlineCanvas(box, this.getAsset(aid));
            });
        }

        const tvBtn = box.querySelector(`#fin-tv-${id}`);
        if (tvBtn) {
            tvBtn.addEventListener('pointerdown', e => e.stopPropagation());
            tvBtn.addEventListener('click', e => {
                e.stopPropagation();
                if (document.body.classList.contains('edit-mode')) return;
                const tracked = Array.isArray(this.config.assets) && this.config.assets.length > 0
                    ? this.config.assets
                    : [this.config.primaryAsset || 'BTC'];
                this.openTradingViewModal(tracked[0] || 'BTC');
            });
        }

        box.querySelectorAll('[data-tv-asset]').forEach(card => {
            card.addEventListener('click', e => {
                if (document.body.classList.contains('edit-mode')) return;
                if (e.target.closest('.fin-cur-toggle')) return;
                e.stopPropagation();
                const assetId = card.getAttribute('data-tv-asset');
                if (assetId) this.openTradingViewModal(assetId);
            });
        });

        const diagBtn = box.querySelector(`#fin-diag-${id}`);
        if (diagBtn) {
            diagBtn.addEventListener('pointerdown', e => e.stopPropagation());
            diagBtn.addEventListener('click', e => {
                e.stopPropagation();
                this.openDiagnosticsModal();
            });
        }

        const refreshBtn = box.querySelector(`#fin-refresh-${id}`);
        if (refreshBtn) {
            refreshBtn.addEventListener('pointerdown', e => e.stopPropagation());
            refreshBtn.addEventListener('click', async e => {
                e.stopPropagation();
                if (!navigator.onLine) {
                    if (window.showToast) window.showToast('Offline — showing cached data');
                    return;
                }
                refreshBtn.classList.add('spinning');
                await this.fetchLiveRates(box);
                this.config.lastUpdate = Date.now();
                refreshBtn.classList.remove('spinning');
                this.patchLiveDom(box);
                if (navigator.vibrate) try { navigator.vibrate(25); } catch {}
            });
        }

        // Scrollable + Hover-Inspectable Inline Chart Canvas
        const chartWrap = box.querySelector(`#fin-chart-wrap-${id}`);
        const canvas = box.querySelector(`#fin-inline-canvas-${id}`);
        if (chartWrap && canvas) {
            const aid = (Array.isArray(this.config.assets) && this.config.assets[0]) || this.config.primaryAsset || 'BTC';
            const primaryAsset = this.getAsset(aid);

            requestAnimationFrame(() => this.drawInlineCanvas(box, primaryAsset));

            let didDrag = false;
            let dragStartX = 0;
            let dragStartOffset = 0;

            chartWrap.addEventListener('pointerdown', e => {
                if (document.body.classList.contains('edit-mode') || e.target.closest(`#fin-jump-live-${id}`)) return;
                e.stopPropagation();
                didDrag = false;
                dragStartX = e.clientX;
                dragStartOffset = this.inlineScrollOffset;
                chartWrap.classList.add('is-panning');
                chartWrap.setPointerCapture?.(e.pointerId);

                const onMove = (ev) => {
                    const dx = ev.clientX - dragStartX;
                    if (Math.abs(dx) > 4) didDrag = true;
                    if (didDrag) {
                        const rect = canvas.getBoundingClientRect();
                        const pxPerBar = Math.max(4, (rect.width - 52) / Math.max(10, this.inlineVisibleBars));
                        const deltaBars = Math.round(dx / pxPerBar);
                        this.inlineScrollOffset = dragStartOffset + deltaBars;
                        this.inlineHoverIdx = -1;
                        this.drawInlineCanvas(box, primaryAsset);
                    }
                };
                const onUp = (ev) => {
                    chartWrap.classList.remove('is-panning');
                    chartWrap.releasePointerCapture?.(ev.pointerId);
                    window.removeEventListener('pointermove', onMove);
                    window.removeEventListener('pointerup', onUp);
                    window.removeEventListener('pointercancel', onUp);
                };
                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
                window.addEventListener('pointercancel', onUp);
            });

            chartWrap.addEventListener('pointermove', e => {
                if (chartWrap.classList.contains('is-panning')) return;
                const rect = canvas.getBoundingClientRect();
                const rightAxisW = Math.min(62, Math.max(46, Math.round(rect.width * 0.16)));
                const plotW = Math.max(20, rect.width - rightAxisW);
                const x = Math.max(0, Math.min(plotW - 1, e.clientX - rect.left));
                const tfK = this.resolveValidRange(primaryAsset, this.config.chartRange, false);
                const allB = this.getOhlcSeries(primaryAsset, tfK);
                const effVis = Math.max(10, Math.min(this.inlineVisibleBars, allB.length > 18 ? allB.length - 6 : allB.length));
                const sliceLen = Math.max(1, Math.min(allB.length, effVis));
                const idx = Math.min(sliceLen - 1, Math.floor((x / plotW) * sliceLen));
                if (idx !== this.inlineHoverIdx) {
                    this.inlineHoverIdx = idx;
                    this.drawInlineCanvas(box, primaryAsset);
                }
            });

            chartWrap.addEventListener('pointerleave', () => {
                this.inlineHoverIdx = -1;
                this.drawInlineCanvas(box, primaryAsset);
            });

            chartWrap.addEventListener('wheel', e => {
                if (document.body.classList.contains('edit-mode')) return;
                e.preventDefault();
                e.stopPropagation();
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                    this.inlineScrollOffset -= Math.sign(e.deltaX) * 3;
                } else if (e.ctrlKey || e.metaKey) {
                    this.inlineVisibleBars = Math.max(16, Math.min(120, this.inlineVisibleBars + Math.sign(e.deltaY) * 6));
                } else {
                    // Standard mouse wheel scrolls backward/forward in history
                    this.inlineScrollOffset += Math.sign(e.deltaY) * 4;
                }
                this.drawInlineCanvas(box, primaryAsset);
            }, { passive: false });

            chartWrap.addEventListener('click', e => {
                if (document.body.classList.contains('edit-mode') || didDrag || e.target.closest(`#fin-jump-live-${id}`)) return;
                e.stopPropagation();
                this.openTradingViewModal(primaryAsset.id);
            });
        }
    }

    openTradingViewModal(initialAssetId = 'BTC') {
        const existing = document.getElementById('fin-tv-modal');
        if (existing) existing.remove();

        const getTrackedIds = () => Array.isArray(this.config.assets) && this.config.assets.length > 0
            ? this.config.assets
            : [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'];

        let activeAssetId = initialAssetId || getTrackedIds()[0] || 'BTC';
        let activeTfKey = this.resolveValidRange(this.getAsset(activeAssetId), this.config.chartRange || '1D', true);
        let chartEngine = 'ohlc';
        let activeWs = null;
        let pollTimer = null;
        let activeBars = [];
        let hoverIndex = -1;
        let modalVisibleCount = CHART_TIMEFRAMES[activeTfKey]?.defaultVisible || 48;
        let modalScrollOffset = 0;
        let searchDebounce = null;

        const isLight = document.body.classList.contains('light-mode');
        const cardBg = isLight ? '#f8fafc' : '#131722';
        const cardBorder = isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)';
        const textMain = isLight ? '#0f172a' : '#f8fafc';
        const textMuted = isLight ? '#475569' : '#94a3b8';

        const modal = document.createElement('div');
        modal.id = 'fin-tv-modal';
        modal.style.cssText = 'position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; background:rgba(6,10,18,0.78); padding:12px; box-sizing:border-box;';

        const stopRealtime = () => {
            if (activeWs) {
                try { activeWs.close(); } catch (_) {}
                activeWs = null;
            }
            if (pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
            }
        };

        const computeEma = (bars, period = 9) => {
            if (!bars || bars.length === 0) return [];
            const k = 2 / (period + 1);
            const res = [bars[0][4]];
            for (let i = 1; i < bars.length; i++) res.push(bars[i][4] * k + res[i - 1] * (1 - k));
            return res;
        };

        const formatAxisTime = (tsMs, tfKey) => {
            const d = new Date(tsMs);
            if (tfKey === '1M') {
                return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            }
            if (tfKey === '1D' || tfKey === '1W' || tfKey === '3M' || tfKey === '1Y') {
                return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
            if (tfKey === '1H' || tfKey === '4H') {
                return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${String(d.getHours()).padStart(2, '0')}h`;
            }
            return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        };

        const formatFullTime = (tsMs, tfKey) => {
            const d = new Date(tsMs);
            if (tfKey === '1M') {
                return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            }
            const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
            if (tfKey === '1D' || tfKey === '1W' || tfKey === '3M' || tfKey === '1Y') {
                return tfKey === '1W' ? `Wk ${datePart}` : datePart;
            }
            return `${datePart} ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
        };

        const syncScrollbarUi = (totalLen, visLen, offset) => {
            const track = modal.querySelector('#fin-pro-scroll-track');
            const thumb = modal.querySelector('#fin-pro-scroll-thumb');
            const posLbl = modal.querySelector('#fin-pro-scroll-pos');
            if (!track || !thumb || totalLen <= 0) return;
            const maxOff = Math.max(0, totalLen - visLen);
            const widthPct = Math.max(12, Math.min(100, (visLen / totalLen) * 100));
            const leftPct = maxOff > 0
                ? ((maxOff - offset) / maxOff) * (100 - widthPct)
                : 0;
            thumb.style.width = `${widthPct.toFixed(1)}%`;
            thumb.style.left = `${leftPct.toFixed(1)}%`;
            thumb.style.opacity = maxOff > 0 ? '1' : '0.45';
            if (posLbl) {
                posLbl.textContent = maxOff > 0
                    ? (offset > 0 ? `-${offset} / ${totalLen} bars` : `Live • ${totalLen} bars`)
                    : `${totalLen} bars`;
            }
        };

        const drawProCanvas = () => {
            const canvas = modal.querySelector('#fin-pro-canvas');
            const readout = modal.querySelector('#fin-pro-hud');
            const jumpBtn = modal.querySelector('#fin-pro-jump-live');
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            if (rect.width < 20 || rect.height < 20) return;

            const dpr = Math.min(1.5, window.devicePixelRatio || 1);
            const w = Math.floor(rect.width);
            const h = Math.floor(rect.height);
            if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
                canvas.width = w * dpr;
                canvas.height = h * dpr;
            }
            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            if (!activeBars || activeBars.length === 0) {
                ctx.font = '600 12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = textMuted;
                const msg = (typeof navigator !== 'undefined' && navigator.onLine === false)
                    ? 'Offline — No cached history for this timeframe yet'
                    : 'Loading real market candles...';
                ctx.fillText(msg, w / 2, h / 2);
                if (readout) readout.innerHTML = `<span>${msg}</span>`;
                return;
            }

            const maxVis = activeBars.length > 24 ? activeBars.length - 6 : activeBars.length;
            modalVisibleCount = Math.max(12, Math.min(maxVis, modalVisibleCount));
            const { slice, startIdx, clampedOffset } = computeVisibleSlice(activeBars, modalVisibleCount, modalScrollOffset);
            modalScrollOffset = clampedOffset;
            if (jumpBtn) jumpBtn.style.display = clampedOffset > 0 ? 'inline-flex' : 'none';
            syncScrollbarUi(activeBars.length, slice.length, clampedOffset);
            if (!slice.length) return;

            const asset = this.getAsset(activeAssetId);
            const rightAxisW = Math.min(82, Math.max(58, Math.round(w * 0.14)));
            const bottomAxisH = 22;
            const plotW = w - rightAxisW;
            const plotH = h - bottomAxisH;
            const priceAreaTop = 8;
            const priceAreaH = plotH * 0.78;
            const volAreaTop = priceAreaTop + priceAreaH + 6;
            const volAreaH = Math.max(12, plotH - volAreaTop - 4);

            const { minP, maxP, range: pRange } = computeYBounds(slice, 0.06);
            let maxV = 0;
            slice.forEach(b => { if ((b[5] || 0) > maxV) maxV = b[5] || 0; });
            const toY = (val) => priceAreaTop + ((maxP - val) / pRange) * priceAreaH;
            const slotW = plotW / slice.length;
            const bodyW = Math.max(2, Math.min(12, slotW * 0.65));

            ctx.font = '600 10px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            for (let g = 0; g <= 4; g++) {
                const ratio = g / 4;
                const y = Math.round(priceAreaTop + ratio * priceAreaH) + 0.5;
                const priceVal = maxP - ratio * pRange;
                ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(plotW, y);
                ctx.stroke();

                ctx.fillStyle = textMuted;
                ctx.fillText(this.formatPrice(priceVal, asset, true), plotW + 6, y);
            }

            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            const labelEvery = Math.max(4, Math.floor(slice.length / 5));
            for (let i = 0; i < slice.length; i += labelEvery) {
                const x = (i + 0.5) * slotW;
                ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
                ctx.beginPath();
                ctx.moveTo(Math.round(x) + 0.5, 0);
                ctx.lineTo(Math.round(x) + 0.5, plotH);
                ctx.stroke();
                ctx.fillStyle = textMuted;
                ctx.fillText(formatAxisTime(slice[i][0], activeTfKey), x, plotH + 5);
            }

            if (maxV > 0) {
                slice.forEach((b, i) => {
                    const up = b[4] >= b[1];
                    const vh = Math.max(1, ((b[5] || 0) / maxV) * volAreaH);
                    const vx = i * slotW + (slotW - bodyW) / 2;
                    ctx.fillStyle = up ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.28)';
                    ctx.fillRect(vx, volAreaTop + volAreaH - vh, bodyW, vh);
                });
            }

            const fullEma = computeEma(activeBars, 9);
            const emaSlice = fullEma.slice(startIdx, startIdx + slice.length);
            if (emaSlice.length > 1) {
                ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                emaSlice.forEach((ev, i) => {
                    const x = (i + 0.5) * slotW;
                    const y = toY(ev);
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.stroke();
            }

            slice.forEach((b, i) => {
                const [, o, hi, lo, c] = b;
                const up = c >= o;
                const col = up ? '#10b981' : '#ef4444';
                const cx = Math.round((i + 0.5) * slotW) + 0.5;
                ctx.strokeStyle = col;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(cx, toY(hi));
                ctx.lineTo(cx, toY(lo));
                ctx.stroke();
                ctx.fillStyle = col;
                const yO = toY(o);
                const yC = toY(c);
                ctx.fillRect(cx - bodyW / 2, Math.min(yO, yC), bodyW, Math.max(1.5, Math.abs(yO - yC)));
            });

            const liveBar = activeBars[activeBars.length - 1];
            const lastY = Math.round(toY(liveBar[4])) + 0.5;
            if (lastY >= priceAreaTop && lastY <= priceAreaTop + priceAreaH) {
                const liveCol = liveBar[4] >= liveBar[1] ? '#10b981' : '#ef4444';
                ctx.save();
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = liveCol;
                ctx.beginPath();
                ctx.moveTo(0, lastY);
                ctx.lineTo(plotW, lastY);
                ctx.stroke();
                ctx.restore();

                ctx.fillStyle = liveCol;
                ctx.fillRect(plotW + 2, lastY - 9, rightAxisW - 4, 18);
                ctx.fillStyle = '#fff';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.font = '700 9.5px system-ui, sans-serif';
                ctx.fillText(this.formatPrice(liveBar[4], asset, true), plotW + 5, lastY);
            }

            const activeIdx = (hoverIndex >= 0 && hoverIndex < slice.length) ? hoverIndex : slice.length - 1;
            const targetBar = slice[activeIdx];
            if (hoverIndex >= 0 && hoverIndex < slice.length) {
                const hx = Math.round((hoverIndex + 0.5) * slotW) + 0.5;
                const hy = Math.round(toY(targetBar[4])) + 0.5;
                ctx.save();
                ctx.setLineDash([3, 3]);
                ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.45)';
                ctx.beginPath();
                ctx.moveTo(hx, 0);
                ctx.lineTo(hx, plotH);
                ctx.moveTo(0, hy);
                ctx.lineTo(plotW, hy);
                ctx.stroke();
                ctx.restore();

                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(plotW + 2, hy - 9, rightAxisW - 4, 18);
                ctx.fillStyle = '#fff';
                ctx.fillText(this.formatPrice(targetBar[4], asset, true), plotW + 5, hy);

                const timeText = formatAxisTime(targetBar[0], activeTfKey);
                const pillW = Math.max(46, timeText.length * 6.5 + 10);
                const pillX = Math.max(2, Math.min(plotW - pillW - 2, hx - pillW / 2));
                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(pillX, plotH + 2, pillW, 18);
                ctx.fillStyle = '#fff';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(timeText, pillX + pillW / 2, plotH + 11);
            }

            if (readout && targetBar) {
                const pctBar = targetBar[1] ? (((targetBar[4] - targetBar[1]) / targetBar[1]) * 100) : 0;
                const pctCol = pctBar >= 0 ? '#10b981' : '#ef4444';
                const volStr = targetBar[5] > 0 ? ` • V: ${targetBar[5] >= 1000 ? (targetBar[5] / 1000).toFixed(1) + 'k' : targetBar[5].toFixed(1)}` : '';
                readout.innerHTML = `
                    <span><strong style="color:${textMain};">${formatFullTime(targetBar[0], activeTfKey)}</strong>${clampedOffset > 0 ? ` <em style="color:#60a5fa;">(-${clampedOffset} bars)</em>` : ''}</span>
                    <span>O:<strong style="color:${textMain}">${this.formatPrice(targetBar[1], asset)}</strong> H:<strong style="color:#10b981">${this.formatPrice(targetBar[2], asset)}</strong> L:<strong style="color:#ef4444">${this.formatPrice(targetBar[3], asset)}</strong> C:<strong style="color:${textMain}">${this.formatPrice(targetBar[4], asset)}</strong> (<strong style="color:${pctCol}">${pctBar >= 0 ? '+' : ''}${pctBar.toFixed(2)}%</strong>)${volStr}</span>
                `;
            }
        };

        const syncLiveHeaderPrice = () => {
            const asset = this.getAsset(activeAssetId);
            const pEl = modal.querySelector('#fin-tv-live-price');
            const cEl = modal.querySelector('#fin-tv-live-chg');
            if (pEl) pEl.textContent = this.formatPrice(asset.price, asset);
            if (cEl) {
                const isUp = (asset.change || 0) >= 0;
                cEl.className = `fin-change-chip ${isUp ? 'up' : 'down'}`;
                cEl.textContent = `${isUp ? '+' : ''}${(asset.change || 0).toFixed(2)}%`;
            }
        };

        const startRealtimeFeed = async () => {
            stopRealtime();
            const asset = this.getAsset(activeAssetId);
            activeTfKey = this.resolveValidRange(asset, activeTfKey, true);
            const tf = CHART_TIMEFRAMES[activeTfKey] || CHART_TIMEFRAMES['1D'];
            const statusTag = modal.querySelector('#fin-tv-feed-status');
            modalVisibleCount = tf.defaultVisible || 48;
            modalScrollOffset = 0;

            if (chartEngine === 'ohlc') {
                // Draw cached series immediately so UI never flashes blank while updating
                activeBars = this.getOhlcSeries(asset, activeTfKey);
                drawProCanvas();
                if (statusTag) statusTag.textContent = `Loading ${activeTfKey} real data...`;
                activeBars = await this.fetchKlinesForTimeframe(activeAssetId, activeTfKey);
                syncLiveHeaderPrice();
                drawProCanvas();

                const bnPair = this.getBinancePair(asset);
                if (bnPair && navigator.onLine) {
                    const bindWs = (wsUrl) => {
                        try {
                            const ws = new WebSocket(wsUrl);
                            activeWs = ws;
                            ws.onopen = () => {
                                if (statusTag) statusTag.textContent = `LIVE • ${bnPair} (${tf.label} candles • Drag/Scroll history)`;
                            };
                            let lastWsDrawTs = 0;
                            ws.onmessage = (ev) => {
                                try {
                                    const msg = JSON.parse(ev.data);
                                    const k = msg?.k;
                                    if (!k) return;
                                    const bar = [Number(k.t), parseFloat(k.o), parseFloat(k.h), parseFloat(k.l), parseFloat(k.c), parseFloat(k.v || 0)];
                                    if (!Number.isFinite(bar[0]) || !Number.isFinite(bar[4]) || bar[4] <= 0) return;
                                    const lastIdx = activeBars.length - 1;
                                    if (lastIdx >= 0) {
                                        const lastTs = activeBars[lastIdx][0];
                                        if (bar[0] < lastTs) return;
                                        if (bar[0] === lastTs) {
                                            activeBars[lastIdx] = bar;
                                        } else {
                                            activeBars.push(bar);
                                            if (activeBars.length > tf.limit) activeBars.shift();
                                        }
                                    } else {
                                        activeBars.push(bar);
                                    }
                                    asset.price = bar[4];
                                    this.ohlcCache[`${activeAssetId}_${activeTfKey}`] = activeBars;
                                    syncLiveHeaderPrice();
                                    const now = performance.now();
                                    if (now - lastWsDrawTs >= 250 || k.x) {
                                        lastWsDrawTs = now;
                                        drawProCanvas();
                                    }
                                } catch (_) {}
                            };
                            ws.onerror = () => {
                                if (wsUrl.includes('data-stream.binance.vision')) {
                                    try { ws.close(); } catch (_) {}
                                    if (statusTag) statusTag.textContent = `REST • ${tf.label} Candles (15s auto-sync)`;
                                }
                            };
                        } catch (_) {}
                    };
                    bindWs(`wss://data-stream.binance.vision:443/ws/${bnPair.toLowerCase()}@kline_${tf.bn}`);
                } else if (statusTag) {
                    const meta = this.ohlcMeta[`${activeAssetId}_${activeTfKey}`];
                    statusTag.textContent = meta?.source
                        ? `${meta.source} • Drag or Scrollbar to inspect history`
                        : (navigator.onLine ? `${asset.name} • ${tf.label}` : `Offline Cached • ${tf.label}`);
                }

                pollTimer = setInterval(async () => {
                    if (!document.getElementById('fin-tv-modal')) { stopRealtime(); return; }
                    if (activeWs && activeWs.readyState === 1) return;
                    if (!navigator.onLine) return;
                    const prevLen = activeBars.length;
                    const prevLast = prevLen ? activeBars[prevLen - 1] : null;
                    const nextBars = await this.fetchKlinesForTimeframe(activeAssetId, activeTfKey);
                    const nextLast = nextBars.length ? nextBars[nextBars.length - 1] : null;
                    activeBars = nextBars;
                    syncLiveHeaderPrice();
                    if (!prevLast || !nextLast || nextBars.length !== prevLen || prevLast[0] !== nextLast[0] || prevLast[4] !== nextLast[4]) {
                        drawProCanvas();
                    }
                }, LIVE_REFRESH_INTERVAL_MS);
            } else {
                if (statusTag) statusTag.textContent = `TradingView Real-Time • ${this.getTvSymbol(asset)} (${tf.label})`;
            }
        };

        const renderModal = () => {
            const asset = this.getAsset(activeAssetId);
            activeTfKey = this.resolveValidRange(asset, activeTfKey, true);
            const tvSym = this.getTvSymbol(asset);
            const canUseTv = !!tvSym && navigator.onLine;
            if (chartEngine === 'tv' && !canUseTv) chartEngine = 'ohlc';
            const useTv = chartEngine === 'tv';
            const isUp = (asset.change || 0) >= 0;
            const tfObj = CHART_TIMEFRAMES[activeTfKey] || CHART_TIMEFRAMES['1D'];
            const trackedIds = getTrackedIds();
            const isTracked = trackedIds.includes(activeAssetId);
            const quickSet = Array.from(new Set([...trackedIds, 'BTC', 'ETH', 'SOL', 'GRAM', 'ZEC', 'BNB', 'XRP', 'GOLD']));
            const isIRT = this.getAssetCurrency(asset) === 'IRT';
            const canToggleCur = this.isIranianMarketAsset(asset) && asset.id !== 'USDIRR';
            const modalConn = this.getUiConnectionStatus();

            const assetPillsHtml = quickSet.map(aid => {
                const a = this.getAsset(aid);
                const active = aid === activeAssetId;
                return `<button type="button" class="fin-tv-pill" data-aid="${aid}" style="display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:9px; border:1px solid ${active ? '#3b82f6' : cardBorder}; background:${active ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.04)'}; color:${active ? '#60a5fa' : textMain}; font-size:11px; font-weight:700; cursor:pointer; flex-shrink:0;">
                    <span class="fin-asset-icon">${a.icon}</span>
                    <span>${a.symbol}</span>
                </button>`;
            }).join('');

            const supportedModalRanges = this.getSupportedRanges(asset, true);
            const tfPillsHtml = supportedModalRanges.map(k => {
                const active = k === activeTfKey;
                return `<button type="button" class="fin-tv-tf" data-tf="${k}" style="padding:4px 9px; border-radius:7px; border:1px solid ${active ? '#3b82f6' : 'transparent'}; background:${active ? 'rgba(59,130,246,0.22)' : 'transparent'}; color:${active ? '#60a5fa' : textMuted}; font-size:11px; font-weight:700; cursor:pointer;">${k}</button>`;
            }).join('');

            const tvPayload = useTv ? encodeURIComponent(JSON.stringify({
                autosize: true,
                symbol: tvSym,
                interval: tfObj.tv,
                timezone: 'Etc/UTC',
                theme: isLight ? 'light' : 'dark',
                style: '1',
                locale: 'en',
                allow_symbol_change: true,
                support_host: 'https://www.tradingview.com'
            })) : '';
            const tvUrl = useTv
                ? `https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#${tvPayload}`
                : '';

            modal.innerHTML = `
                <div class="fin-modal-card" style="background:${cardBg}; border:1px solid ${cardBorder}; box-shadow:0 24px 60px rgba(0,0,0,0.65); color:${textMain};">
                    <div class="fin-modal-head">
                        <div class="fin-modal-head-left">
                            <span class="fin-asset-icon">${asset.icon}</span>
                            <div style="display:flex; flex-direction:column; min-width:0; overflow:hidden;">
                                <div style="display:flex; align-items:center; gap:5px; flex-wrap:nowrap; min-width:0;">
                                    <span style="font-size:13.5px; font-weight:800; white-space:nowrap;">${asset.symbol}</span>
                                    <span id="fin-tv-live-price" style="font-size:12px; font-weight:800; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.formatPrice(asset.price, asset)}</span>
                                    <span id="fin-tv-live-chg" class="fin-change-chip ${isUp ? 'up' : 'down'}">${isUp ? '+' : ''}${(asset.change || 0).toFixed(2)}%</span>
                                </div>
                                <span id="fin-tv-feed-status" style="font-size:10px; color:${textMuted}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${useTv ? `TradingView Real-Time • ${tvSym} (${activeTfKey})` : `Pro Scrollable OHLC • ${activeTfKey}`}</span>
                            </div>
                        </div>

                        <div class="fin-modal-actions">
                            ${!useTv ? `<button type="button" id="fin-pro-jump-live" style="display:none; padding:5px 9px; border-radius:9px; border:1px solid rgba(59,130,246,0.45); background:rgba(59,130,246,0.22); color:#60a5fa; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;">Live &rsaquo;|</button>` : ''}
                            ${!isTracked ? `<button type="button" id="fin-tv-pin-btn" style="padding:5px 9px; border-radius:9px; border:1px solid rgba(16,185,129,0.4); background:rgba(16,185,129,0.16); color:#34d399; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;">+ Add</button>` : ''}
                            ${canToggleCur ? `<button type="button" id="fin-tv-cur-btn" style="padding:5px 8px; border-radius:9px; border:1px solid ${cardBorder}; background:rgba(255,255,255,0.06); color:${textMain}; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;">${isIRT ? 'TMN' : 'USD'}</button>` : ''}
                            ${canUseTv ? `<button type="button" id="fin-tv-mode-btn" style="padding:5px 9px; border-radius:9px; border:1px solid ${cardBorder}; background:rgba(59,130,246,0.16); color:#60a5fa; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;">${useTv ? 'OHLC' : 'TV'}</button>` : ''}
                            <button type="button" class="fin-icon-btn" id="fin-modal-diag-btn" title="${modalConn.label} — Tap for Feed Diagnostics" aria-label="Connection Status" style="width:28px; height:28px; flex-shrink:0;">
                                <span class="fin-diag-dot ${modalConn.dotClass}" id="fin-modal-diag-dot"></span>
                            </button>
                            <button type="button" id="fin-tv-close" style="width:28px; height:28px; border-radius:50%; border:none; background:rgba(255,255,255,0.08); color:${textMuted}; font-size:16px; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0;">&times;</button>
                        </div>
                    </div>

                    <div class="fin-modal-toolbar">
                        <div class="fin-modal-search-wrap">
                            <input type="text" id="fin-tv-search" placeholder="Search coin..." autocomplete="off" style="border:1px solid ${cardBorder}; background:${isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)'}; color:${textMain};">
                            <div id="fin-tv-search-drop" style="display:none; position:absolute; top:calc(100% + 4px); left:0; right:0; max-height:220px; overflow-y:auto; background:${cardBg}; border:1px solid ${cardBorder}; border-radius:12px; box-shadow:0 14px 36px rgba(0,0,0,0.55); z-index:20; padding:4px;"></div>
                        </div>

                        <div class="fin-modal-tf-bar">
                            ${tfPillsHtml}
                        </div>
                    </div>

                    <div style="display:flex; align-items:center; gap:5px; overflow-x:auto; flex-shrink:0; padding-bottom:2px;">
                        ${assetPillsHtml}
                    </div>

                    <div id="fin-tv-stage" style="flex:1; min-height:0; border-radius:14px; overflow:hidden; border:1px solid ${cardBorder}; background:${isLight ? '#ffffff' : '#0b0f17'}; position:relative; display:flex; flex-direction:column;">
                        ${useTv ? `
                            <iframe id="fin-tv-iframe" src="${tvUrl}" style="width:100%; height:100%; border:none; display:block;" allowtransparency="true" loading="eager"></iframe>
                        ` : `
                            <div style="flex:1; display:flex; flex-direction:column; padding:10px 12px 8px; gap:6px; min-height:0;">
                                <div id="fin-pro-hud" style="display:flex; align-items:center; justify-content:space-between; font-size:10.5px; color:${textMuted}; font-variant-numeric:tabular-nums; flex-wrap:wrap; gap:6px; min-height:16px;">
                                    <span>Loading ${activeTfKey} real-time OHLCV...</span>
                                </div>
                                <div style="flex:1; min-height:0; position:relative; width:100%;">
                                    <canvas id="fin-pro-canvas" style="width:100%; height:100%; display:block; cursor:grab; touch-action:none;"></canvas>
                                </div>
                                <div style="display:flex; align-items:center; gap:7px; flex-shrink:0; padding-top:2px;">
                                    <button type="button" id="fin-pan-left" title="Scroll Older History" style="padding:2px 7px; border-radius:6px; border:1px solid ${cardBorder}; background:rgba(255,255,255,0.05); color:${textMain}; font-size:11px; font-weight:700; cursor:pointer;">&lsaquo;</button>
                                    <div id="fin-pro-scroll-track" title="Drag or click timeline to scroll history" style="flex:1; height:10px; border-radius:999px; background:rgba(148,163,184,0.16); position:relative; cursor:pointer; touch-action:none; overflow:hidden;">
                                        <div id="fin-pro-scroll-thumb" style="position:absolute; top:1px; bottom:1px; right:0; width:35%; min-width:22px; border-radius:999px; background:#3b82f6; cursor:grab; transition:background 0.15s;"></div>
                                    </div>
                                    <button type="button" id="fin-pan-right" title="Scroll Newer" style="padding:2px 7px; border-radius:6px; border:1px solid ${cardBorder}; background:rgba(255,255,255,0.05); color:${textMain}; font-size:11px; font-weight:700; cursor:pointer;">&rsaquo;</button>
                                    <button type="button" id="fin-zoom-in" title="Zoom In (Fewer Candles)" style="padding:2px 7px; border-radius:6px; border:1px solid ${cardBorder}; background:rgba(255,255,255,0.05); color:${textMain}; font-size:11px; font-weight:700; cursor:pointer;">+</button>
                                    <button type="button" id="fin-zoom-out" title="Zoom Out (More Candles)" style="padding:2px 7px; border-radius:6px; border:1px solid ${cardBorder}; background:rgba(255,255,255,0.05); color:${textMain}; font-size:11px; font-weight:700; cursor:pointer;">-</button>
                                    <span id="fin-pro-scroll-pos" style="font-size:9.5px; color:${textMuted}; white-space:nowrap; font-variant-numeric:tabular-nums;">Live</span>
                                </div>
                            </div>
                        `}
                    </div>
                </div>
            `;

            modal.querySelector('#fin-tv-close').addEventListener('click', closeTvModal);
            modal.querySelector('#fin-modal-diag-btn')?.addEventListener('click', () => this.openDiagnosticsModal());

            const jumpLive = modal.querySelector('#fin-pro-jump-live');
            if (jumpLive) {
                jumpLive.addEventListener('click', () => {
                    modalScrollOffset = 0;
                    drawProCanvas();
                });
            }

            const curToggle = modal.querySelector('#fin-tv-cur-btn');
            if (curToggle) {
                curToggle.addEventListener('click', () => {
                    const map = Object.assign({}, this.config.assetCurrencies || {});
                    const cur = map[activeAssetId] || this.config.baseCurrency || 'IRT';
                    map[activeAssetId] = cur === 'IRT' ? 'USD' : 'IRT';
                    this.config.assetCurrencies = map;
                    this.updateConfig({ assetCurrencies: map }, true);
                    syncLiveHeaderPrice();
                    if (!useTv) drawProCanvas();
                    renderModal();
                });
            }

            const pinBtn = modal.querySelector('#fin-tv-pin-btn');
            if (pinBtn) {
                pinBtn.addEventListener('click', () => {
                    const next = Array.from(new Set([...getTrackedIds(), activeAssetId])).slice(0, 6);
                    this.config.assets = next;
                    this.updateConfig({ assets: next }, true);
                    if (window.showToast) window.showToast(`Added ${asset.symbol} to widget`);
                    renderModal();
                });
            }

            const modeBtn = modal.querySelector('#fin-tv-mode-btn');
            if (modeBtn) {
                modeBtn.addEventListener('click', () => {
                    chartEngine = chartEngine === 'tv' ? 'ohlc' : 'tv';
                    renderModal();
                });
            }

            modal.querySelectorAll('.fin-tv-pill').forEach(b => {
                b.addEventListener('click', () => {
                    activeAssetId = b.getAttribute('data-aid');
                    hoverIndex = -1;
                    modalScrollOffset = 0;
                    if (!this.getTvSymbol(this.getAsset(activeAssetId))) chartEngine = 'ohlc';
                    renderModal();
                });
            });

            modal.querySelectorAll('.fin-tv-tf').forEach(b => {
                b.addEventListener('click', () => {
                    activeTfKey = b.getAttribute('data-tf');
                    hoverIndex = -1;
                    modalScrollOffset = 0;
                    renderModal();
                });
            });

            const searchIn = modal.querySelector('#fin-tv-search');
            const searchDrop = modal.querySelector('#fin-tv-search-drop');
            if (searchIn && searchDrop) {
                searchIn.addEventListener('input', () => {
                    clearTimeout(searchDebounce);
                    const q = searchIn.value.trim();
                    if (!q) { searchDrop.style.display = 'none'; return; }
                    searchDebounce = setTimeout(async () => {
                        const hits = await searchCryptoMarkets(q);
                        if (!hits.length) {
                            searchDrop.innerHTML = `<div style="padding:10px; font-size:11.5px; color:${textMuted}; text-align:center;">No coins matching "${q}"</div>`;
                            searchDrop.style.display = 'block';
                            return;
                        }
                        searchDrop.innerHTML = hits.map(item => {
                            const chgUp = (item.change || 0) >= 0;
                            const priceTxt = item.price > 0 ? `$${item.price >= 1 ? item.price.toLocaleString('en-US', { maximumFractionDigits: 2 }) : item.price.toFixed(6)}` : 'Live';
                            return `
                                <div class="fin-tv-search-row" data-hit-id="${item.id}" style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 8px; border-radius:8px; cursor:pointer;">
                                    <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                                        <span class="fin-asset-icon">${item.icon}</span>
                                        <div style="display:flex; flex-direction:column; min-width:0;">
                                            <span style="font-size:12px; font-weight:700; color:${textMain};">${item.symbol}</span>
                                            <span style="font-size:10px; color:${textMuted}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</span>
                                        </div>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                                        <span style="font-size:11px; font-weight:700; font-variant-numeric:tabular-nums; color:${textMain};">${priceTxt}</span>
                                        ${item.price > 0 ? `<span style="font-size:10px; font-weight:700; color:${chgUp ? '#10b981' : '#ef4444'};">${chgUp ? '+' : ''}${Number(item.change || 0).toFixed(1)}%</span>` : ''}
                                    </div>
                                </div>
                            `;
                        }).join('');
                        searchDrop.style.display = 'block';

                        searchDrop.querySelectorAll('.fin-tv-search-row').forEach(row => {
                            row.addEventListener('click', () => {
                                const hitId = row.getAttribute('data-hit-id');
                                const chosen = hits.find(h => h.id === hitId);
                                if (chosen) {
                                    upsertCustomAssetStore(chosen);
                                    this.assets = this.loadCachedAssets();
                                    activeAssetId = chosen.id;
                                    hoverIndex = -1;
                                    modalScrollOffset = 0;
                                    searchDrop.style.display = 'none';
                                    searchIn.value = '';
                                    renderModal();
                                }
                            });
                        });
                    }, 180);
                });
                modal.addEventListener('click', ev => {
                    if (!searchIn.contains(ev.target) && !searchDrop.contains(ev.target)) {
                        searchDrop.style.display = 'none';
                    }
                });
            }

            // Full Drag-to-Scroll History + Wheel Zoom/Pan + Crosshair on Pro Canvas
            const canvas = modal.querySelector('#fin-pro-canvas');
            if (canvas) {
                let isDragging = false;
                let dragStartX = 0;
                let dragStartOffset = 0;

                canvas.addEventListener('pointerdown', ev => {
                    isDragging = true;
                    dragStartX = ev.clientX;
                    dragStartOffset = modalScrollOffset;
                    canvas.style.cursor = 'grabbing';
                    canvas.setPointerCapture?.(ev.pointerId);
                });

                canvas.addEventListener('pointermove', ev => {
                    if (!activeBars.length) return;
                    const rect = canvas.getBoundingClientRect();
                    const rightAxisW = Math.min(82, Math.max(58, Math.round(rect.width * 0.14)));
                    const plotW = Math.max(20, rect.width - rightAxisW);

                    if (isDragging) {
                        const effVis = Math.max(10, Math.min(activeBars.length, modalVisibleCount));
                        const pxPerBar = Math.max(4, plotW / effVis);
                        const deltaBars = Math.round((ev.clientX - dragStartX) / pxPerBar);
                        modalScrollOffset = dragStartOffset + deltaBars;
                        hoverIndex = -1;
                        drawProCanvas();
                        return;
                    }

                    const x = Math.max(0, Math.min(plotW - 1, ev.clientX - rect.left));
                    const effVis = Math.max(1, Math.min(activeBars.length, modalVisibleCount));
                    const idx = Math.min(effVis - 1, Math.floor((x / plotW) * effVis));
                    if (idx !== hoverIndex) {
                        hoverIndex = idx;
                        drawProCanvas();
                    }
                });

                const endDrag = (ev) => {
                    isDragging = false;
                    canvas.style.cursor = 'grab';
                    if (ev?.pointerId !== undefined) canvas.releasePointerCapture?.(ev.pointerId);
                };
                canvas.addEventListener('pointerup', endDrag);
                canvas.addEventListener('pointercancel', endDrag);
                canvas.addEventListener('pointerleave', () => {
                    isDragging = false;
                    canvas.style.cursor = 'grab';
                    hoverIndex = -1;
                    drawProCanvas();
                });

                canvas.addEventListener('wheel', ev => {
                    ev.preventDefault();
                    if (!activeBars.length) return;
                    if (ev.ctrlKey || ev.metaKey) {
                        const maxVis = activeBars.length > 24 ? activeBars.length - 6 : activeBars.length;
                        modalVisibleCount = Math.max(12, Math.min(maxVis, modalVisibleCount + Math.sign(ev.deltaY) * 6));
                    } else if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) {
                        modalScrollOffset -= Math.sign(ev.deltaX) * 4;
                    } else {
                        // Standard mouse wheel scrolls history backward/forward smoothly
                        modalScrollOffset += Math.sign(ev.deltaY) * 5;
                    }
                    drawProCanvas();
                }, { passive: false });
            }

            // Interactive Timeline Scrollbar + Pan & Zoom buttons
            modal.querySelector('#fin-pan-left')?.addEventListener('click', () => { modalScrollOffset += 8; drawProCanvas(); });
            modal.querySelector('#fin-pan-right')?.addEventListener('click', () => { modalScrollOffset = Math.max(0, modalScrollOffset - 8); drawProCanvas(); });
            modal.querySelector('#fin-zoom-in')?.addEventListener('click', () => {
                modalVisibleCount = Math.max(12, modalVisibleCount - 8);
                drawProCanvas();
            });
            modal.querySelector('#fin-zoom-out')?.addEventListener('click', () => {
                const maxVis = activeBars.length > 24 ? activeBars.length - 6 : activeBars.length;
                modalVisibleCount = Math.min(maxVis, modalVisibleCount + 8);
                drawProCanvas();
            });

            const scrollTrack = modal.querySelector('#fin-pro-scroll-track');
            if (scrollTrack) {
                const scrubToPointer = (clientX) => {
                    if (!activeBars.length) return;
                    const rect = scrollTrack.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
                    const maxOff = Math.max(0, activeBars.length - modalVisibleCount);
                    modalScrollOffset = Math.round((1 - ratio) * maxOff);
                    drawProCanvas();
                };
                scrollTrack.addEventListener('pointerdown', ev => {
                    ev.stopPropagation();
                    scrollTrack.setPointerCapture?.(ev.pointerId);
                    scrubToPointer(ev.clientX);
                    const onMove = (mEv) => scrubToPointer(mEv.clientX);
                    const onUp = (uEv) => {
                        scrollTrack.releasePointerCapture?.(uEv.pointerId);
                        window.removeEventListener('pointermove', onMove);
                        window.removeEventListener('pointerup', onUp);
                        window.removeEventListener('pointercancel', onUp);
                    };
                    window.addEventListener('pointermove', onMove);
                    window.addEventListener('pointerup', onUp);
                    window.addEventListener('pointercancel', onUp);
                });
            }

            startRealtimeFeed();
        };

        const closeTvModal = () => {
            stopRealtime();
            document.removeEventListener('keydown', onKey);
            modal.remove();
        };
        const onKey = (e) => {
            if (e.key === 'Escape') closeTvModal();
            if (e.key === 'ArrowLeft') { modalScrollOffset += 8; drawProCanvas(); }
            if (e.key === 'ArrowRight') { modalScrollOffset = Math.max(0, modalScrollOffset - 8); drawProCanvas(); }
        };
        modal.addEventListener('click', e => { if (e.target === modal) closeTvModal(); });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(modal);
        renderModal();
    }

    openDiagnosticsModal() {
        const existing = document.getElementById('fin-diag-modal');
        if (existing) existing.remove();

        const diag = this.diagnostics || {};
        const st = this.getUiConnectionStatus();
        const dotColor = st.state === 'live' ? '#10b981' : (st.state === 'syncing' ? '#f59e0b' : '#ef4444');
        const onlineText = (typeof navigator === 'undefined' || navigator.onLine !== false) ? 'Online' : 'Offline';
        const isLight = typeof document !== 'undefined' && document.body.classList.contains('light-mode');
        const sheetBg = isLight ? 'rgba(248,250,252,0.98)' : 'rgba(20,24,38,0.96)';
        const sheetBorder = isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.14)';
        const txtMain = isLight ? '#0f172a' : '#f8fafc';
        const txtMuted = isLight ? '#64748b' : '#94a3b8';
        const rowBg = isLight ? 'rgba(15,23,42,0.04)' : 'rgba(255,255,255,0.04)';

        const modal = document.createElement('div');
        modal.id = 'fin-diag-modal';
        modal.innerHTML = `
            <div class="fin-modal-overlay" style="position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.70); padding:16px;">
                <div class="fin-diag-card" style="background:${sheetBg}; border:1px solid ${sheetBorder}; box-shadow:0 24px 48px -12px rgba(0,0,0,0.7); color:${txtMain}; font-family:system-ui,-apple-system,sans-serif; user-select:none;">
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; border-bottom:1px solid ${sheetBorder}; padding-bottom:10px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="width:9px; height:9px; border-radius:50%; background:${dotColor}; box-shadow:0 0 8px ${dotColor};"></span>
                            <span style="font-size:14px; font-weight:700; letter-spacing:-0.2px;">Feed Connection Diagnostics</span>
                        </div>
                        <button type="button" class="fin-modal-close" style="background:${rowBg}; border:none; color:${txtMuted}; width:26px; height:26px; border-radius:50%; font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center;">✕</button>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px; font-size:12px; margin-bottom:16px;">
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Connection Status</span>
                            <span style="font-weight:700; color:${dotColor};">${st.label}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Network / HTTP</span>
                            <span style="font-weight:700; color:${txtMain};">${onlineText} (HTTP ${diag.httpCode || 0})</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Primary Feed Source</span>
                            <span style="font-weight:600; color:${txtMain}; font-size:11.5px;">${diag.source || 'Offline Cache'}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Roundtrip Latency</span>
                            <span style="font-weight:700; color:#60a5fa; font-variant-numeric:tabular-nums;">${diag.latency || 0} ms</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Auto-Refresh Interval</span>
                            <span style="font-weight:600; color:${txtMain};">Every 15 seconds (Active Tab)</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:7px 10px; border-radius:9px; background:${rowBg};">
                            <span style="color:${txtMuted};">Last Live Sync</span>
                            <span style="font-weight:600; color:${txtMuted}; font-variant-numeric:tabular-nums;">${diag.timestamp || '--:--'}</span>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button type="button" class="fin-modal-resync" style="flex:1; padding:9px 12px; border-radius:10px; background:#2563eb; color:#fff; font-size:12px; font-weight:700; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">Force Resync Feed</button>
                        <button type="button" class="fin-modal-done" style="padding:9px 16px; border-radius:10px; background:${rowBg}; color:${txtMain}; font-size:12px; font-weight:600; border:1px solid ${sheetBorder}; cursor:pointer;">Close</button>
                    </div>
                </div>
            </div>
        `;

        const closeModal = () => {
            document.removeEventListener('keydown', handleKey);
            modal.remove();
        };
        const handleKey = (e) => { if (e.key === 'Escape') closeModal(); };
        modal.querySelector('.fin-modal-close').addEventListener('click', closeModal);
        modal.querySelector('.fin-modal-done').addEventListener('click', closeModal);
        modal.querySelector('.fin-modal-overlay').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });
        const resyncBtn = modal.querySelector('.fin-modal-resync');
        resyncBtn.addEventListener('click', async () => {
            resyncBtn.disabled = true;
            resyncBtn.textContent = 'Syncing...';
            await this.fetchLiveRates(document.getElementById(`fin-w-${this.config.id}`));
            this.config.lastUpdate = Date.now();
            this.patchLiveDom(document.getElementById(`fin-w-${this.config.id}`));
            closeModal();
            this.openDiagnosticsModal();
        });
        document.addEventListener('keydown', handleKey);
        document.body.appendChild(modal);
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(FinanceWidget);
}
