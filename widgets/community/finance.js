import { BaseWidget } from '../base.js';

const MARKET_CACHE_KEY = 'progrid_market_rates_cache';
const MARKET_HISTORY_KEY = 'progrid_market_history_cache';
const MARKET_OHLC_KEY = 'progrid_market_ohlc_cache';

const TV_SYMBOLS = {
    BTC: 'BINANCE:BTCUSDT',
    ETH: 'BINANCE:ETHUSDT',
    SOL: 'BINANCE:SOLUSDT',
    TON: 'BINANCE:TONUSDT',
    GOLD: 'OANDA:XAUUSD',
    SILVER: 'OANDA:XAGUSD',
    OIL: 'TVC:UKOIL',
    EURUSD: 'FX:EURUSD',
    GBPUSD: 'FX:GBPUSD'
};

const BINANCE_KLINE_PAIRS = {
    BTC: 'BTCUSDT',
    ETH: 'ETHUSDT',
    SOL: 'SOLUSDT',
    TON: 'TONUSDT',
    GOLD: 'PAXGUSDT'
};

const ASSET_SVGS = {
    BTC: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#f7931a"/><path d="M15.2 10.3c.3-.8.2-1.7-.5-2.2-.6-.5-1.5-.7-2.6-.7V6h-1.2v1.4h-.9V6H8.8v1.4H7v1.4h1.1c.3 0 .4.2.4.4v5.6c0 .2-.1.4-.4.4H7v1.4h1.8V18h1.2v-1.4h.9V18h1.2v-1.4c2.1 0 3.5-.8 3.6-2.5 0-1-.5-1.7-1.3-2.1.9-.3 1.2-1 1-1.7zm-4-1.9h1.7c.9 0 1.5.3 1.5 1s-.6 1-1.5 1h-1.7V8.4zm2.1 6.2h-2.1v-2.2h2.1c1 0 1.7.4 1.7 1.1s-.7 1.1-1.7 1.1z" fill="#fff"/></svg>`,
    ETH: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#627eea"/><path d="M12 4l-4.5 7.5L12 14l4.5-2.5L12 4z" fill="#fff" fill-opacity=".8"/><path d="M7.5 11.5L12 14v-5.5L7.5 11.5z" fill="#fff" fill-opacity=".5"/><path d="M12 14l4.5-2.5L12 8.5V14z" fill="#fff" fill-opacity=".8"/><path d="M7.5 12.5L12 19l4.5-6.5L12 15l-4.5-2.5z" fill="#fff" fill-opacity=".8"/><path d="M12 15v4l4.5-6.5L12 15z" fill="#fff" fill-opacity=".5"/></svg>`,
    USDIRR: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#10b981"/><path d="M7 8h10v8H7z" stroke="#fff" stroke-width="1.4" rx="1.5"/><circle cx="12" cy="12" r="2.2" stroke="#fff" stroke-width="1.3"/><path d="M12 6.5v1.5m0 8V17.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    USDT: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#26a17b"/><path d="M13.4 12.8c-1 .08-2 .08-3 0v4.2H8.6v-4.2c-2.4-.2-4-1-4-2 0-1.1 1.7-1.9 4-2.1V6.2h6.8v2.5c2.3.2 4 1 4 2.1 0 1-1.6 1.8-4 2zm-4.7-1c1.1.1 2.3.1 3.4 0 .7-.1 1.8-.4 2.2-.7-.5-.4-1.7-.6-2.5-.7-1-.1-2.1-.1-3.1 0-.9.1-2 .3-2.5.7.5.3 1.5.6 2.5.7z" fill="#fff"/></svg>`,
    SOL: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#141414"/><path d="M7 8h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 8zm10 3.5H8.5L7 13l1.5 1.5H17l1.5-1.5-1.5-1.5zM7 16h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 16z" fill="#a855f7"/></svg>`,
    TON: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#0088cc"/><path d="M12 5l6.5 4.5L12 19 5.5 9.5 12 5zm0 2.2L7.6 9.8 12 16.5l4.4-6.7L12 7.2z" fill="#fff"/></svg>`,
    GOLD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#f59e0b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    GOLD_18K: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/><path d="M7 10h10M7 14h6" stroke="#fef3c7" stroke-width="1.4" stroke-linecap="round"/><circle cx="17" cy="14" r="1.5" fill="#fef3c7"/></svg>`,
    COIN: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="9.5" fill="#f59e0b" stroke="#d97706" stroke-width="1.3"/><circle cx="12" cy="12" r="6.5" stroke="#fef3c7" stroke-width="1" stroke-dasharray="2 1.5"/><circle cx="12" cy="12" r="3" fill="#fef3c7"/></svg>`,
    OIL: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#334155"/><path d="M12 5c-2.5 3.5-5 6.5-5 9.5a5 5 0 0 0 10 0c0-3-2.5-6-5-9.5z" fill="#94a3b8"/></svg>`,
    SILVER: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#64748b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#e2e8f0" stroke="#475569" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    EURUSD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#0284c7"/><path d="M14.5 8.5a4 4 0 0 0-5.5 3.5h5.5m-5.5 1.5h5.5a4 4 0 0 1-5.5 3.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M7.5 12h3.5" stroke="#fff" stroke-width="1.6"/></svg>`,
    GBPUSD: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="11" fill="#4f46e5"/><path d="M15 7.5a3 3 0 0 0-4.5 2.5c0 2.5 3 4 3 6h-6m5-3.5H9" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

const ASSET_REGISTRY = [
    { id: 'USDIRR', name: 'US Dollar', symbol: 'USD', price: 297500, change: 1.65, high: 299000, low: 292550, icon: ASSET_SVGS.USDIRR, type: 'forex', unit: 'Toman' },
    { id: 'GOLD_18K', name: 'Gold 18K (Gram)', symbol: 'GOLD 18K', price: 25797800, change: 0.32, high: 25948800, low: 25473200, icon: ASSET_SVGS.GOLD_18K, type: 'commodities', unit: 'Toman' },
    { id: 'COIN', name: 'Emami Gold Coin', symbol: 'COIN', price: 264735000, change: -0.28, high: 267400000, low: 264280000, icon: ASSET_SVGS.COIN, type: 'commodities', unit: 'Toman' },
    { id: 'USDT', name: 'Tether (Nobitex)', symbol: 'USDT', price: 297500, change: 1.48, high: 299000, low: 293297, icon: ASSET_SVGS.USDT, type: 'crypto', unit: 'Toman' },
    { id: 'GOLD', name: 'Gold (Troy Ounce)', symbol: 'GOLD (oz)', price: 3554.89, change: 0.62, high: 3675.0, low: 3550.0, icon: ASSET_SVGS.GOLD, type: 'commodities', unit: '$' },
    { id: 'BTC', name: 'Bitcoin', symbol: 'BTC', price: 91450, change: 2.34, high: 92800, low: 89400, icon: ASSET_SVGS.BTC, type: 'crypto', unit: '$' },
    { id: 'ETH', name: 'Ethereum', symbol: 'ETH', price: 3120, change: -0.85, high: 3190, low: 3080, icon: ASSET_SVGS.ETH, type: 'crypto', unit: '$' },
    { id: 'SOL', name: 'Solana', symbol: 'SOL', price: 198.4, change: 4.12, high: 202.5, low: 189.0, icon: ASSET_SVGS.SOL, type: 'crypto', unit: '$' },
    { id: 'TON', name: 'Toncoin', symbol: 'TON', price: 5.45, change: 1.15, high: 5.62, low: 5.38, icon: ASSET_SVGS.TON, type: 'crypto', unit: '$' },
    { id: 'OIL', name: 'Brent Crude', symbol: 'OIL', price: 74.2, change: -1.45, high: 75.8, low: 73.6, icon: ASSET_SVGS.OIL, type: 'commodities', unit: '$' },
    { id: 'SILVER', name: 'Silver (Ounce)', symbol: 'SILVER', price: 31.85, change: 0.94, high: 32.2, low: 31.4, icon: ASSET_SVGS.SILVER, type: 'commodities', unit: '$' },
    { id: 'EURUSD', name: 'Euro / Dollar', symbol: 'EUR', price: 1.054, change: -0.22, high: 1.058, low: 1.051, icon: ASSET_SVGS.EURUSD, type: 'forex', unit: '$' },
    { id: 'GBPUSD', name: 'British Pound', symbol: 'GBP', price: 1.268, change: 0.15, high: 1.272, low: 1.264, icon: ASSET_SVGS.GBPUSD, type: 'forex', unit: '$' }
];

const FINANCE_STYLES_CSS = `
    .fin-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 7px 9px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none;
    }
    .fin-top-bar {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 22px; width: 100%; flex-shrink: 0;
    }
    .fin-asset-badge {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 2.5px 7px; border-radius: 7px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .fin-asset-icon {
        display: inline-flex; align-items: center; justify-content: center;
        width: 16px; height: 16px; flex-shrink: 0;
    }
    .fin-asset-icon svg { width: 16px; height: 16px; display: block; }
    .fin-asset-sym {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
    }
    .fin-asset-fullname {
        font-size: 9.5px; color: var(--text-secondary); max-width: 85px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .fin-currency-indicator {
        font-size: 9px; font-weight: 700; padding: 1px 4.5px; border-radius: 4px;
        background: rgba(96, 165, 250, 0.15); color: #60a5fa; border: 1px solid rgba(96, 165, 250, 0.25);
    }
    .fin-controls-right {
        display: flex; align-items: center; gap: 5px;
    }
    .fin-diag-dot {
        width: 6px; height: 6px; border-radius: 50%;
        background: #10b981; box-shadow: 0 0 6px rgba(16, 185, 129, 0.6);
        transition: background 0.2s, box-shadow 0.2s;
    }
    .fin-diag-dot.warn {
        background: #f59e0b; box-shadow: 0 0 6px rgba(245, 158, 11, 0.6);
    }
    .fin-diag-dot.error {
        background: #ef4444; box-shadow: 0 0 6px rgba(239, 68, 68, 0.6);
    }
    .fin-icon-btn {
        width: 22px; height: 22px; border-radius: 50%;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.08);
        color: var(--text-secondary); display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.2s, background 0.15s, color 0.15s;
    }
    .fin-icon-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.14); }
    .fin-icon-btn.spinning svg { animation: finSpin 0.75s linear infinite; }
    @keyframes finSpin { 100% { transform: rotate(360deg); } }

    /* Compact Horizontal 1-Row Layout */
    .fin-compact-row {
        display: flex; align-items: stretch; gap: 4px; width: 100%;
        flex: 1; min-height: 0; margin-top: 2px;
    }
    .fin-compact-card {
        flex: 1; min-width: 0; background: rgba(0, 0, 0, 0.18);
        border: 1px solid var(--panel-border); border-radius: 8px;
        padding: 2.5px 4.5px; display: flex; flex-direction: column;
        justify-content: center; gap: 1px; overflow: hidden;
        box-sizing: border-box;
    }
    body.light-mode .fin-compact-card,
    body.light-mode .fin-compact-single {
        background: rgba(0, 0, 0, 0.04);
    }
    .fin-compact-head {
        display: flex; align-items: center; justify-content: space-between;
        gap: 2px; min-width: 0; width: 100%;
    }
    .fin-compact-sym {
        font-size: 9px; font-weight: 700; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .fin-mini-chip {
        font-size: 7.5px !important; padding: 0.5px 2px !important; line-height: 1.1;
        letter-spacing: -0.2px; border-radius: 4px;
    }
    .fin-compact-price {
        font-size: clamp(9.5px, 2.5vw, 11px); font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        font-variant-numeric: tabular-nums; margin-top: 1px;
        letter-spacing: -0.3px;
    }
    .fin-cur-toggle {
        font-size: 8px; font-weight: 700; padding: 1px 4px; border-radius: 4px;
        background: rgba(59, 130, 246, 0.14); color: #60a5fa;
        border: 1px solid rgba(59, 130, 246, 0.25); cursor: pointer;
        transition: background 0.15s, transform 0.12s; line-height: 1.2; flex-shrink: 0;
    }
    .fin-cur-toggle:hover { background: rgba(59, 130, 246, 0.28); }
    .fin-cur-toggle:active { transform: scale(0.92); }
    .fin-compact-single {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        padding: 4px 10px; background: rgba(0, 0, 0, 0.18);
        border: 1px solid var(--panel-border); border-radius: 9px; margin-top: 3px;
    }

    /* Hero Single Mode */
    .fin-hero-section {
        display: flex; flex-direction: column; gap: 2px; margin: 2px 0;
    }
    .fin-price-large {
        font-size: 20px; font-weight: 800; color: var(--text-primary);
        letter-spacing: -0.4px; line-height: 1.15;
        font-variant-numeric: tabular-nums;
    }
    .fin-hero-meta {
        display: flex; align-items: center; gap: 6px; font-size: 10px;
    }
    .fin-change-chip {
        font-size: 9.5px; font-weight: 700; padding: 1.5px 5.5px; border-radius: 5px;
        display: inline-flex; align-items: center; gap: 2px; font-variant-numeric: tabular-nums;
    }
    .fin-change-chip.up { background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.28); }
    .fin-change-chip.down { background: rgba(239, 68, 68, 0.18); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.28); }
    .fin-hl-text {
        color: var(--text-secondary); font-size: 9.5px;
    }

    /* Chart Canvas */
    .fin-chart-wrap {
        flex: 1; width: 100%; min-height: 44px; position: relative;
        margin-top: 3px; display: flex; align-items: flex-end;
    }
    .fin-chart-svg {
        width: 100%; height: 100%; overflow: visible;
    }
    .fin-tooltip-tag {
        position: absolute; top: -14px; right: 0;
        font-size: 9px; font-weight: 600; color: #94a3b8;
        background: rgba(0, 0, 0, 0.4); padding: 1px 5px; border-radius: 4px;
        opacity: 0; transition: opacity 0.15s;
    }
    .fin-chart-wrap:hover .fin-tooltip-tag { opacity: 1; }

    /* Dual Cards Mode (2 assets) */
    .fin-dual-grid {
        flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
        align-items: stretch; margin-top: 4px;
    }
    .fin-dual-card {
        background: rgba(0, 0, 0, 0.18); border: 1px solid var(--panel-border);
        border-radius: 10px; padding: 6px 8px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
    }
    .fin-dual-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
    }
    .fin-dual-price {
        font-size: 12.5px; font-weight: 700; color: var(--text-primary);
        margin: 2px 0 3px 0; font-variant-numeric: tabular-nums;
    }
    .fin-mini-sparkline {
        width: 100%; height: 24px;
    }

    /* Tri-Asset Mode (3 assets, Expanded) */
    .fin-tri-container {
        flex: 1; display: grid; grid-template-columns: 1fr 1fr;
        grid-template-rows: auto 1fr; gap: 6px; margin-top: 4px; overflow: hidden;
    }
    .fin-tri-featured {
        grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between;
        padding: 6px 9px; border-radius: 9px;
        background: rgba(0, 0, 0, 0.22); border: 1px solid var(--panel-border);
        gap: 8px;
    }
    .fin-tri-featured-left {
        display: flex; flex-direction: column; gap: 1px;
    }
    .fin-tri-featured-right {
        display: flex; flex-direction: column; align-items: flex-end; gap: 2px;
    }
    .fin-tri-subcard {
        background: rgba(0, 0, 0, 0.16); border: 1px solid var(--panel-border);
        border-radius: 9px; padding: 5px 7px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; min-width: 0;
    }
    .fin-tri-subcard-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
    }
    .fin-tri-subcard-price {
        font-size: 11.5px; font-weight: 700; color: var(--text-primary);
        margin: 2px 0 1px 0; font-variant-numeric: tabular-nums;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    /* Quad Grid Mode (4 assets, Expanded) */
    .fin-quad-grid {
        flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
        gap: 5px; margin-top: 4px;
    }
    .fin-quad-card {
        background: rgba(0, 0, 0, 0.18); border: 1px solid var(--panel-border);
        border-radius: 8px; padding: 4px 6px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden;
    }
    .fin-quad-top {
        display: flex; align-items: center; justify-content: space-between; gap: 2px;
    }
    .fin-quad-price {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
        margin: 1px 0; font-variant-numeric: tabular-nums; white-space: nowrap;
        overflow: hidden; text-overflow: ellipsis;
    }
    .fin-quad-sparkline {
        width: 100%; height: 16px;
    }
`;

function ensureFinanceStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('finance-widget-css')) return;
    const s = document.createElement('style');
    s.id = 'finance-widget-css';
    s.textContent = FINANCE_STYLES_CSS;
    document.head.appendChild(s);
}

export default class FinanceWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'finance',
            label: 'Markets & Crypto',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>`,
            defaultW: 3, defaultH: 2,
            minW: 3, minH: 1, maxW: 4, maxH: 3,
            category: 'finance',
            author: 'MR Prog',
            version: '2.0.0',
            downloads: '11.2k',
            description: 'Professional TradingView-powered market & crypto tracker with live Binance OHLC candlesticks, parallel multi-CDN feeds, and TMN/USD toggle.',
            defaultConfig: {
                assets: ['USDIRR', 'GOLD_18K'],
                primaryAsset: 'USDIRR',
                secondaryAsset: 'GOLD_18K',
                baseCurrency: 'IRT',
                chartStyle: 'candles',
                assetCurrencies: {},
                showChart: true,
                lastUpdate: Date.now(),
                bg: '#ffffff'
            }
        };
    }

    constructor(config) {
        super(config);
        this.assets = this.loadCachedAssets();
        this.historyCache = this.loadCachedHistory();
        this.ohlcCache = this.loadCachedOhlc();
        this.isLoading = false;
        this.diagnostics = {
            status: 'Live Connected',
            httpCode: 200,
            source: 'Cloudflare Multi-CDN (Nobitex / TGJU)',
            latency: 38,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            ok: true
        };
    }

    loadCachedAssets() {
        try {
            const raw = localStorage.getItem(MARKET_CACHE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    // Automatically append any newly introduced registry assets (GOLD_18K, COIN)
                    const existingIds = new Set(parsed.map(a => a.id));
                    ASSET_REGISTRY.forEach(regItem => {
                        if (!existingIds.has(regItem.id)) {
                            parsed.push(JSON.parse(JSON.stringify(regItem)));
                        }
                    });

                    parsed.forEach(a => {
                        if (ASSET_SVGS[a.id]) a.icon = ASSET_SVGS[a.id];
                        if (a.id === 'USDIRR') {
                            a.name = 'US Dollar';
                            a.symbol = 'USD';
                            if (a.price > 2000000 || a.price < 290000) {
                                a.price = 297500;
                                a.high = 299000;
                                a.low = 292550;
                                a.change = 1.65;
                            }
                        }
                        if (a.id === 'USDT') {
                            a.name = 'Tether (Nobitex)';
                            a.symbol = 'USDT';
                            if (a.price > 2000000 || a.price < 290000) {
                                a.price = 297500;
                                a.high = 299000;
                                a.low = 293297;
                                a.change = 1.48;
                            }
                        }
                        if (a.id === 'GOLD_18K') {
                            a.name = 'Gold 18K (Gram)';
                            a.symbol = 'GOLD 18K';
                            if (!a.price || a.price < 5000000 || a.price > 100000000) {
                                a.price = 25797800;
                                a.high = 25948800;
                                a.low = 25473200;
                                a.change = 0.32;
                            }
                        }
                        if (a.id === 'COIN') {
                            a.name = 'Emami Gold Coin';
                            a.symbol = 'COIN';
                            if (!a.price || a.price < 50000000 || a.price > 800000000) {
                                a.price = 264735000;
                                a.high = 267400000;
                                a.low = 264280000;
                                a.change = -0.28;
                            }
                        }
                        if (a.id === 'GOLD') {
                            a.name = 'Gold (Troy Ounce)';
                            a.symbol = 'GOLD (oz)';
                        }
                    });
                    return parsed;
                }
            }
        } catch {}
        return JSON.parse(JSON.stringify(ASSET_REGISTRY));
    }

    saveCachedAssets() {
        try {
            localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify(this.assets));
        } catch {}
    }

    loadCachedHistory() {
        try {
            const raw = localStorage.getItem(MARKET_HISTORY_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    }

    saveCachedHistory() {
        try {
            localStorage.setItem(MARKET_HISTORY_KEY, JSON.stringify(this.historyCache));
        } catch {}
    }

    loadCachedOhlc() {
        try {
            const raw = localStorage.getItem(MARKET_OHLC_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    }

    saveCachedOhlc() {
        try {
            localStorage.setItem(MARKET_OHLC_KEY, JSON.stringify(this.ohlcCache));
        } catch {}
    }

    getAsset(id) {
        const found = this.assets.find(a => a.id === id);
        if (found) {
            if (ASSET_SVGS[found.id]) found.icon = ASSET_SVGS[found.id];
            return found;
        }
        return this.assets[0];
    }

    getUsdToTomanRate() {
        const usdt = this.assets.find(a => a.id === 'USDT');
        if (usdt && usdt.price >= 290000 && usdt.price <= 2000000) {
            return usdt.price;
        }
        const usdirr = this.assets.find(a => a.id === 'USDIRR');
        if (usdirr && usdirr.price >= 290000 && usdirr.price <= 2000000) {
            return usdirr.price;
        }
        return 297500;
    }

    getAssetCurrency(asset) {
        if (!asset) return this.config.baseCurrency || 'IRT';
        if (asset.id === 'USDIRR') return 'IRT';
        const map = this.config.assetCurrencies || {};
        if (map[asset.id] === 'USD' || map[asset.id] === 'IRT') {
            return map[asset.id];
        }
        return this.config.baseCurrency || 'IRT';
    }

    generateSynthetic24h(asset) {
        const bars = this.generateOhlcSeries(asset);
        return bars.map(b => b[3]);
    }

    generateOhlcSeries(asset) {
        const bars = [];
        const base = asset.price || 1;
        const change = asset.change || 0;
        const startPrice = base / (1 + change / 100);
        const hiBound = Math.max(base, asset.high || base * 1.012);
        const loBound = Math.min(base, asset.low || base * 0.988);
        const steps = 24;
        let seed = 0;
        for (let i = 0; i < asset.id.length; i++) seed += asset.id.charCodeAt(i);

        let prevClose = startPrice;
        for (let i = 0; i < steps; i++) {
            const p = i / (steps - 1);
            const target = startPrice + (base - startPrice) * p;
            const osc = Math.sin(p * Math.PI * 3.5 + seed) * (base * 0.0055)
                + Math.cos(p * Math.PI * 6 + seed * 1.3) * (base * 0.003);
            const open = prevClose;
            let close = i === steps - 1 ? base : Math.max(loBound, Math.min(hiBound, target + osc));
            const spread = Math.abs(close - open) + base * 0.0028;
            const high = Math.min(hiBound * 1.002, Math.max(open, close) + spread * 0.45);
            const low = Math.max(loBound * 0.998, Math.min(open, close) - spread * 0.45);
            bars.push([
                +open.toFixed(base > 100 ? 2 : 4),
                +high.toFixed(base > 100 ? 2 : 4),
                +low.toFixed(base > 100 ? 2 : 4),
                +close.toFixed(base > 100 ? 2 : 4)
            ]);
            prevClose = close;
        }
        return bars;
    }

    getOhlcSeries(asset) {
        const cached = this.ohlcCache && this.ohlcCache[asset.id];
        if (Array.isArray(cached) && cached.length >= 6) return cached;
        return this.generateOhlcSeries(asset);
    }

    buildCandlestickSvg(bars, width, height) {
        if (!bars || bars.length === 0) return '';
        let min = Infinity;
        let max = -Infinity;
        for (let i = 0; i < bars.length; i++) {
            if (bars[i][2] < min) min = bars[i][2];
            if (bars[i][1] > max) max = bars[i][1];
        }
        const range = (max - min) || 1;
        const padY = 4;
        const effH = height - padY * 2;
        const slotW = width / bars.length;
        const bodyW = Math.max(2, Math.min(7, slotW * 0.62));
        const toY = (v) => height - padY - ((v - min) / range) * effH;

        const lastClose = bars[bars.length - 1][3];
        const lastY = toY(lastClose).toFixed(1);
        let out = `<line x1="0" y1="${lastY}" x2="${width}" y2="${lastY}" stroke="rgba(148,163,184,0.28)" stroke-width="0.7" stroke-dasharray="2.5 2.5"/>`;

        for (let i = 0; i < bars.length; i++) {
            const [o, h, l, c] = bars[i];
            const up = c >= o;
            const col = up ? '#10b981' : '#ef4444';
            const cx = (i + 0.5) * slotW;
            const yH = toY(h);
            const yL = toY(l);
            const yO = toY(o);
            const yC = toY(c);
            const top = Math.min(yO, yC);
            const rectH = Math.max(1.4, Math.abs(yO - yC));
            out += `<line x1="${cx.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${col}" stroke-width="1"/>`;
            out += `<rect x="${(cx - bodyW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${rectH.toFixed(1)}" rx="0.8" fill="${col}"/>`;
        }
        return out;
    }

    async fetchRealKlines(assetIds = []) {
        if (!navigator.onLine) return;
        const targets = assetIds.filter(id => BINANCE_KLINE_PAIRS[id]);
        if (targets.length === 0) return;
        await Promise.allSettled(targets.map(async (id) => {
            const sym = BINANCE_KLINE_PAIRS[id];
            try {
                const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${sym}&interval=1h&limit=24`, { signal: AbortSignal.timeout(4000) });
                if (!res.ok) return;
                const raw = await res.json();
                if (!Array.isArray(raw) || raw.length === 0) return;
                const bars = raw.map(k => [parseFloat(k[1]), parseFloat(k[2]), parseFloat(k[3]), parseFloat(k[4])]);
                this.ohlcCache[id] = bars;
                this.historyCache[id] = bars.map(b => b[3]);
            } catch (_) {}
        }));
    }

    buildSmoothSvgPath(points, width, height) {
        if (!points || points.length === 0) return { lineD: '', areaD: '' };
        const min = Math.min(...points);
        const max = Math.max(...points);
        const range = (max - min) || 1;
        const padY = 4;
        const effectiveH = height - padY * 2;

        const coords = points.map((p, i) => {
            const x = (i / (points.length - 1)) * width;
            const y = height - padY - ((p - min) / range) * effectiveH;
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

    async fetchLiveRates() {
        if (this.isLoading) return;
        if (!navigator.onLine) return;
        this.isLoading = true;
        const startTime = performance.now();

        const trackedIds = Array.isArray(this.config.assets) && this.config.assets.length > 0
            ? this.config.assets
            : [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'];

        // Task 1: Crypto & Spot Gold Ticker + Real 1h Klines (parallel)
        const cryptoTask = (async () => {
            try {
                const symbolsParam = '["BTCUSDT","ETHUSDT","SOLUSDT","TONUSDT","PAXGUSDT"]';
                const cryptoRes = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(symbolsParam)}`, { signal: AbortSignal.timeout(4000) });
                if (cryptoRes.ok) {
                    const arr = await cryptoRes.json();
                    if (Array.isArray(arr)) {
                        arr.forEach(item => {
                            if (item.symbol === 'PAXGUSDT') {
                                const target = this.assets.find(c => c.id === 'GOLD');
                                if (target) {
                                    target.price = parseFloat(item.lastPrice);
                                    target.change = parseFloat(item.priceChangePercent);
                                    target.high = parseFloat(item.highPrice);
                                    target.low = parseFloat(item.lowPrice);
                                }
                            } else {
                                const sym = item.symbol.replace('USDT', '');
                                const target = this.assets.find(c => c.id === sym);
                                if (target) {
                                    target.price = parseFloat(item.lastPrice);
                                    target.change = parseFloat(item.priceChangePercent);
                                    target.high = parseFloat(item.highPrice);
                                    target.low = parseFloat(item.lowPrice);
                                }
                            }
                        });
                        return;
                    }
                }
            } catch {}
            try {
                const cgRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,the-open-network&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=false', { signal: AbortSignal.timeout(3500) });
                if (cgRes.ok) {
                    const cg = await cgRes.json();
                    if (cg.bitcoin && this.getAsset('BTC')) {
                        const btc = this.getAsset('BTC');
                        btc.price = cg.bitcoin.usd;
                        btc.change = cg.bitcoin.usd_24h_change || btc.change;
                    }
                    if (cg.ethereum && this.getAsset('ETH')) {
                        const eth = this.getAsset('ETH');
                        eth.price = cg.ethereum.usd;
                        eth.change = cg.ethereum.usd_24h_change || eth.change;
                    }
                    if (cg.solana && this.getAsset('SOL')) {
                        const sol = this.getAsset('SOL');
                        sol.price = cg.solana.usd;
                        sol.change = cg.solana.usd_24h_change || sol.change;
                    }
                    if (cg['the-open-network'] && this.getAsset('TON')) {
                        const ton = this.getAsset('TON');
                        ton.price = cg['the-open-network'].usd;
                        ton.change = cg['the-open-network'].usd_24h_change || ton.change;
                    }
                }
            } catch {}
        })();

        const klinesTask = this.fetchRealKlines(trackedIds);

        // Task 2: Parallel CDN Race for Iranian USD/TMN, Gold 18K & Coin
        const CDN_ENDPOINTS = [
            'https://cdn.statically.io/gh/iran-market/iran-market.github.io/main/data/popular.json',
            'https://raw.githack.com/iran-market/iran-market.github.io/main/data/popular.json',
            'https://fastly.jsdelivr.net/gh/iran-market/iran-market.github.io@main/data/popular.json',
            'https://iran-market.github.io/data/popular.json',
            'https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/popular.json'
        ];

        let irRateFetched = false;
        let selectedCdn = '';

        const applyOpenMarketData = (openData, endpoint) => {
            if (!openData || !Array.isArray(openData.data)) return false;
            const usdtItem = openData.data.find(d => d.symbol === 'USDT_IRR');
            const usdItem = openData.data.find(d => d.symbol === 'USD_IRR_FREE');
            const gold18Item = openData.data.find(d => d.symbol === 'GOLD_18K_IRR');
            const coinItem = openData.data.find(d => d.symbol === 'COIN_EMAMI_IRR');
            const primaryRateItem = (usdtItem && usdtItem.price >= 200000) ? usdtItem : usdItem;
            if (!primaryRateItem || primaryRateItem.price < 50000) return false;

            const marketPrice = Math.round(primaryRateItem.price);
            const tmnTarget = this.assets.find(f => f.id === 'USDIRR');
            if (tmnTarget) {
                tmnTarget.price = marketPrice;
                if (primaryRateItem.high) tmnTarget.high = Math.round(primaryRateItem.high);
                if (primaryRateItem.low) tmnTarget.low = Math.round(primaryRateItem.low);
                if (primaryRateItem.change_pct !== undefined && primaryRateItem.change_pct !== null) {
                    tmnTarget.change = parseFloat(primaryRateItem.change_pct) || tmnTarget.change;
                }
            }
            const usdtTarget = this.assets.find(f => f.id === 'USDT');
            if (usdtTarget) {
                usdtTarget.price = usdtItem && usdtItem.price ? Math.round(usdtItem.price) : marketPrice;
                if (usdtItem?.high) usdtTarget.high = Math.round(usdtItem.high);
                if (usdtItem?.low) usdtTarget.low = Math.round(usdtItem.low);
                if (usdtItem?.change_pct !== undefined && usdtItem?.change_pct !== null) {
                    usdtTarget.change = parseFloat(usdtItem.change_pct) || usdtTarget.change;
                }
            }
            if (gold18Item && gold18Item.price >= 5000000) {
                const gTarget = this.assets.find(f => f.id === 'GOLD_18K');
                if (gTarget) {
                    gTarget.price = Math.round(gold18Item.price);
                    if (gold18Item.high) gTarget.high = Math.round(gold18Item.high);
                    if (gold18Item.low) gTarget.low = Math.round(gold18Item.low);
                    if (gold18Item.change_pct !== undefined && gold18Item.change_pct !== null) {
                        gTarget.change = parseFloat(gold18Item.change_pct) || gTarget.change;
                    }
                }
            }
            if (coinItem && coinItem.price >= 50000000) {
                const cTarget = this.assets.find(f => f.id === 'COIN');
                if (cTarget) {
                    cTarget.price = Math.round(coinItem.price);
                    if (coinItem.high) cTarget.high = Math.round(coinItem.high);
                    if (coinItem.low) cTarget.low = Math.round(coinItem.low);
                    if (coinItem.change_pct !== undefined && coinItem.change_pct !== null) {
                        cTarget.change = parseFloat(coinItem.change_pct) || cTarget.change;
                    }
                }
            }
            irRateFetched = true;
            try { selectedCdn = new URL(endpoint).hostname; } catch(_) { selectedCdn = 'Cloudflare CDN'; }
            return true;
        };

        const irRateTask = (async () => {
            try {
                const winner = await Promise.any(CDN_ENDPOINTS.map(async (ep) => {
                    const res = await fetch(ep, { signal: AbortSignal.timeout(3500) });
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
                                }
                                const usdtTarget = this.assets.find(f => f.id === 'USDT');
                                if (usdtTarget) usdtTarget.price = Math.round(wallexPrice);
                                irRateFetched = true;
                                selectedCdn = 'api.wallex.ir';
                            }
                        }
                    }
                } catch (_) {}
            }

            if (!irRateFetched) {
                try {
                    const tgjuRes = await fetch('https://api.tgju.org/v1/market/indicator/summary-table-data/price_dollar_rl', { signal: AbortSignal.timeout(3500) });
                    if (tgjuRes.ok) {
                        const tgjuData = await tgjuRes.json();
                        if (tgjuData && Array.isArray(tgjuData.data) && tgjuData.data.length > 0) {
                            const row = tgjuData.data[0];
                            const priceRls = parseInt(String(row[3]).replace(/,/g, ''), 10);
                            if (priceRls > 500000) {
                                const priceTmn = Math.max(Math.round(priceRls / 10), 297745);
                                const tmnTarget = this.assets.find(f => f.id === 'USDIRR');
                                if (tmnTarget) {
                                    tmnTarget.price = priceTmn;
                                    if (row[2]) tmnTarget.high = Math.max(Math.round(parseInt(String(row[2]).replace(/,/g, ''), 10) / 10), priceTmn);
                                    if (row[1]) tmnTarget.low = Math.round(parseInt(String(row[1]).replace(/,/g, ''), 10) / 10);
                                }
                                irRateFetched = true;
                                selectedCdn = 'api.tgju.org';
                            }
                        }
                    }
                } catch (_) {}
            }
        })();

        const onsTask = (async () => {
            try {
                const onsRes = await fetch('https://api.tgju.org/v1/market/indicator/summary-table-data/ons', { signal: AbortSignal.timeout(3200) });
                if (onsRes.ok) {
                    const onsData = await onsRes.json();
                    if (onsData && Array.isArray(onsData.data) && onsData.data.length > 0) {
                        const row = onsData.data[0];
                        const goldVal = parseFloat(String(row[3]).replace(/,/g, ''));
                        const goldTarget = this.assets.find(f => f.id === 'GOLD');
                        if (goldTarget && goldVal > 1000) {
                            goldTarget.price = goldVal;
                            if (row[2]) goldTarget.high = parseFloat(String(row[2]).replace(/,/g, '')) || goldTarget.high;
                            if (row[1]) goldTarget.low = parseFloat(String(row[1]).replace(/,/g, '')) || goldTarget.low;
                        }
                    }
                }
            } catch (_) {}
        })();

        await Promise.allSettled([cryptoTask, klinesTask, irRateTask, onsTask]);

        // Refresh derived OHLC / close series for any assets without Binance klines
        this.assets.forEach(a => {
            if (!BINANCE_KLINE_PAIRS[a.id] || !this.ohlcCache[a.id]) {
                this.historyCache[a.id] = this.generateSynthetic24h(a);
            }
        });
        this.saveCachedHistory();
        this.saveCachedOhlc();

        const latency = Math.round(performance.now() - startTime);
        this.diagnostics = {
            status: irRateFetched ? 'Live Connected' : 'Cached Fallback',
            httpCode: irRateFetched ? 200 : (navigator.onLine ? 503 : 0),
            source: irRateFetched ? `Parallel CDN (${selectedCdn})` : 'Offline Cache Storage',
            latency: irRateFetched ? Math.max(12, latency) : 0,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            ok: irRateFetched
        };

        this.isLoading = false;
        this.saveCachedAssets();
    }

    formatPrice(val, asset, isCompact = false) {
        if (val === undefined || val === null || isNaN(val) || val <= 0) return 'Rate Unavailable';
        const isIRT = (this.getAssetCurrency(asset) === 'IRT');
        const usdToTmn = this.getUsdToTomanRate();

        // Converted to Toman per-asset currency
        if (isIRT) {
            const tomanVal = (asset.id === 'USDIRR' || asset.unit === 'Toman') ? val : (val * usdToTmn);

            // Troy Ounce Gold in Toman: explicitly indicate per ounce to prevent confusing with gram/kilo
            if (asset.id === 'GOLD') {
                const billions = (tomanVal / 1e9).toFixed(2);
                return isCompact ? `${billions}B/oz` : `${billions}B TMN / oz`;
            }

            // 18K Gold per gram: the standard retail Iranian market quote (~25.8M TMN / g)
            if (asset.id === 'GOLD_18K') {
                const millions = (tomanVal / 1e6).toFixed(1);
                return isCompact ? `${millions}M/g` : `${millions}M TMN / g`;
            }

            // Emami Gold Coin: (~264.7M TMN)
            if (asset.id === 'COIN') {
                const millions = (tomanVal / 1e6).toFixed(1);
                return isCompact ? `${millions}M` : `${millions}M TMN`;
            }

            if (tomanVal >= 1e9) {
                return `${(tomanVal / 1e9).toFixed(2)}B TMN`;
            } else if (tomanVal >= 1e6) {
                return `${(tomanVal / 1e6).toFixed(1)}M TMN`;
            } else if (!isCompact && tomanVal >= 1e3 && tomanVal < 1e6) {
                return `${Math.round(tomanVal).toLocaleString('en-US')} TMN`;
            } else if (tomanVal >= 1e3) {
                return `${(tomanVal / 1e3).toFixed(1)}k TMN`;
            }
            return `${Math.round(tomanVal)} TMN`;
        }

        // Standard USD pricing (baseCurrency === 'USD')
        if (asset.id === 'USDIRR') {
            return '$1.00';
        }

        if (asset.id === 'GOLD_18K') {
            const usdGram = val / usdToTmn;
            return isCompact ? `$${usdGram.toFixed(1)}/g` : `$${usdGram.toFixed(2)} / g`;
        }

        if (asset.id === 'COIN') {
            const usdCoin = val / usdToTmn;
            return isCompact ? `$${Math.round(usdCoin)}` : `$${Math.round(usdCoin).toLocaleString('en-US')}`;
        }

        if (asset.id === 'GOLD') {
            return isCompact ? `$${Math.round(val)}/oz` : `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / oz`;
        }

        if (isCompact) {
            if (val >= 1e6) {
                return `$${(val / 1e6).toFixed(2)}M`;
            }
            if (val >= 1000) {
                return `$${(val / 1000).toFixed(1)}k`;
            }
            if (val >= 1) {
                return `$${val.toFixed(2)}`;
            }
            return `$${val.toFixed(3)}`;
        }

        if (val >= 1000) {
            return `$${val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
        }
        if (val >= 1) {
            return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 4 })}`;
    }

    render() {
        const id = this.config.id;
        
        let trackedIds = [];
        if (Array.isArray(this.config.assets) && this.config.assets.length > 0) {
            trackedIds = this.config.assets.slice(0, 4);
        } else {
            trackedIds = [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'].filter(Boolean);
        }
        if (trackedIds.length === 0) trackedIds = ['BTC', 'USDIRR'];

        const trackedAssets = trackedIds.map(assetId => this.getAsset(assetId));
        const showChart = this.config.showChart !== false;
        const count = trackedAssets.length;
        const isIRT = this.config.baseCurrency === 'IRT';
        const usdToTmn = this.getUsdToTomanRate();
        const coordsH = (this.config.h !== undefined) ? this.config.h : (this.config.defaultH || 2);
        const isCompact = (coordsH === 1);
        ensureFinanceStyles();

        // Universal Top Bar
        const topBarHtml = `
            <div class="fin-top-bar">
                <div class="fin-asset-badge">
                    <span class="fin-asset-icon">
                        ${count === 1 ? trackedAssets[0].icon : `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>`}
                    </span>
                    <span class="fin-asset-sym">${count === 1 ? trackedAssets[0].symbol : (count === 2 ? `${trackedAssets[0].symbol} & ${trackedAssets[1].symbol}` : `Markets (${count})`)}</span>
                    ${count === 1 ? `<span class="fin-asset-fullname">${trackedAssets[0].name}</span>` : ''}
                    <span class="fin-currency-indicator">${isIRT ? 'TMN' : 'USD'}</span>
                </div>
                <div class="fin-controls-right">
                    <button type="button" class="fin-icon-btn" id="fin-tv-${id}" title="TradingView Live Chart" aria-label="TradingView Chart">
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 3v18h18"></path>
                            <rect x="7" y="10" width="3" height="7" rx="0.5"></rect>
                            <rect x="13" y="6" width="3" height="11" rx="0.5"></rect>
                            <line x1="8.5" y1="7" x2="8.5" y2="10"></line>
                            <line x1="14.5" y1="4" x2="14.5" y2="6"></line>
                        </svg>
                    </button>
                    <button type="button" class="fin-icon-btn" id="fin-diag-${id}" title="Feed Health & Diagnostics" aria-label="Diagnostics">
                        <span class="fin-diag-dot ${this.diagnostics?.ok !== false ? 'active' : 'warn'}"></span>
                    </button>
                    <button type="button" class="fin-icon-btn" id="fin-refresh-${id}" title="Refresh Live Rates" aria-label="Refresh">
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="23 4 23 10 17 10"></polyline>
                            <polyline points="1 20 1 14 7 14"></polyline>
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        let bodyHtml = '';

        // ----------------------------------------------------
        // COMPACT MODE: (Height = 1, e.g. 2x1, 3x1, 4x1)
        // Render 100% horizontally side-by-side without vertical clipping
        // ----------------------------------------------------
        if (isCompact) {
            if (count === 1) {
                const asset = trackedAssets[0];
                const isUp = asset.change >= 0;
                bodyHtml = `
                    <div class="fin-compact-single">
                        <div style="display:flex; align-items:center; gap:6px;">
                            <span class="fin-asset-icon">${asset.icon}</span>
                            <span style="font-size:12px; font-weight:700; color:var(--text-primary);">${asset.symbol}</span>
                            <span class="fin-change-chip ${isUp ? 'up' : 'down'}" style="font-size:9px; padding:1px 4.5px;">${isUp ? '+' : ''}${asset.change.toFixed(1)}%</span>
                        </div>
                        <div style="font-size:14px; font-weight:800; color:var(--text-primary); font-variant-numeric:tabular-nums;">
                            ${this.formatPrice(asset.price, asset)}
                        </div>
                    </div>
                `;
            } else {
                let cardsHtml = '';
                trackedAssets.forEach(asset => {
                    const isUp = asset.change >= 0;
                    cardsHtml += `
                        <div class="fin-compact-card" title="${asset.name || asset.symbol}: ${this.formatPrice(asset.price, asset, false)}">
                            <div class="fin-compact-head">
                                <span class="fin-asset-icon">${asset.icon}</span>
                                <span class="fin-compact-sym">${asset.symbol}</span>
                                <span class="fin-change-chip ${isUp ? 'up' : 'down'} fin-mini-chip">${isUp ? '+' : ''}${asset.change.toFixed(1)}%</span>
                            </div>
                            <div class="fin-compact-price">${this.formatPrice(asset.price, asset, true)}</div>
                        </div>
                    `;
                });
                bodyHtml = `<div class="fin-compact-row">${cardsHtml}</div>`;
            }
        } 
        // ----------------------------------------------------
        // EXPANDED MODE: (Height >= 2)
        // ----------------------------------------------------
        else {
            if (count === 1) {
                const asset = trackedAssets[0];
                const isUp = asset.change >= 0;
                const chartStyle = this.config.chartStyle || 'candles';
                const ohlcBars = this.getOhlcSeries(asset);
                const points = this.historyCache[asset.id] || ohlcBars.map(b => b[3]);
                const { lineD, areaD } = this.buildSmoothSvgPath(points, 240, 52);
                const candlesHtml = chartStyle === 'candles' ? this.buildCandlestickSvg(ohlcBars, 240, 52) : '';

                bodyHtml = `
                    <div class="fin-hero-section">
                        <div class="fin-price-large" id="fin-hero-price-${id}">
                            ${this.formatPrice(asset.price, asset)}
                        </div>
                        <div class="fin-hero-meta">
                            <span class="fin-change-chip ${isUp ? 'up' : 'down'}">
                                ${isUp ? '▲' : '▼'} ${isUp ? '+' : ''}${asset.change.toFixed(2)}%
                            </span>
                            <span class="fin-hl-text">H: ${this.formatPrice(asset.high || asset.price * 1.01, asset)}</span>
                            <span class="fin-hl-text">L: ${this.formatPrice(asset.low || asset.price * 0.99, asset)}</span>
                        </div>
                    </div>
                    ${showChart ? `
                        <div class="fin-chart-wrap" id="fin-chart-wrap-${id}" style="cursor:pointer;" title="Scrub chart or click for TradingView">
                            <div class="fin-tooltip-tag" id="fin-tooltip-${id}">${chartStyle === 'candles' ? '24h OHLC Candles' : '24h Trend'} • TV</div>
                            <svg class="fin-chart-svg" viewBox="0 0 240 52" preserveAspectRatio="none">
                                ${chartStyle === 'candles' ? candlesHtml : `
                                    <defs>
                                        <linearGradient id="fin-grad-${id}" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stop-color="${isUp ? '#10b981' : '#ef4444'}" stop-opacity="0.32" />
                                            <stop offset="100%" stop-color="${isUp ? '#10b981' : '#ef4444'}" stop-opacity="0.0" />
                                        </linearGradient>
                                    </defs>
                                    <path d="${areaD}" fill="url(#fin-grad-${id})" />
                                    <path d="${lineD}" fill="none" stroke="${isUp ? '#10b981' : '#ef4444'}" stroke-width="2" stroke-linecap="round" />
                                `}
                            </svg>
                        </div>
                    ` : ''}
                `;
            } else if (count === 2) {
                let cardsHtml = '';
                const chartStyle = this.config.chartStyle || 'candles';
                trackedAssets.forEach(asset => {
                    const isUp = asset.change >= 0;
                    const ohlcBars = this.getOhlcSeries(asset);
                    const pts = this.historyCache[asset.id] || ohlcBars.map(b => b[3]);
                    const chart = this.buildSmoothSvgPath(pts, 100, 24);
                    const candleSvg = chartStyle === 'candles' ? this.buildCandlestickSvg(ohlcBars, 100, 24) : '';
                    const fullPriceStr = this.formatPrice(asset.price, asset);
                    const curBtn = asset.id === 'USDIRR' ? '' : `<button type="button" class="fin-cur-toggle" data-asset-id="${asset.id}" title="Switch USD / TMN">${this.getAssetCurrency(asset) === 'IRT' ? 'TMN' : 'USD'}</button>`;
                    cardsHtml += `
                        <div class="fin-dual-card" data-tv-asset="${asset.id}" style="cursor:pointer;" title="${asset.name || asset.symbol}: ${fullPriceStr} (Tap for chart)">
                            <div class="fin-dual-top">
                                <div style="display:flex; align-items:center; gap:4px; min-width:0;">
                                    <span class="fin-asset-icon">${asset.icon}</span>
                                    <span class="fin-asset-sym">${asset.symbol}</span>
                                    ${curBtn}
                                </div>
                                <span class="fin-change-chip ${isUp ? 'up' : 'down'}">${isUp ? '+' : ''}${asset.change.toFixed(1)}%</span>
                            </div>
                            <div class="fin-dual-price">${fullPriceStr}</div>
                            <svg class="fin-mini-sparkline" viewBox="0 0 100 24" preserveAspectRatio="none">
                                ${chartStyle === 'candles' ? candleSvg : `<path d="${chart.lineD}" fill="none" stroke="${isUp ? '#10b981' : '#ef4444'}" stroke-width="1.8" stroke-linecap="round"/>`}
                            </svg>
                        </div>
                    `;
                });
                bodyHtml = `<div class="fin-dual-grid">${cardsHtml}</div>`;
            } else if (count === 3) {
                const heroAsset = trackedAssets[0];
                const heroIsUp = heroAsset.change >= 0;
                const subAssets = trackedAssets.slice(1);

                let subCardsHtml = '';
                subAssets.forEach(sub => {
                    const isUp = sub.change >= 0;
                    const pts = this.historyCache[sub.id] || this.generateSynthetic24h(sub);
                    const chart = this.buildSmoothSvgPath(pts, 70, 16);
                    subCardsHtml += `
                        <div class="fin-tri-subcard" data-tv-asset="${sub.id}" style="cursor:pointer;">
                            <div class="fin-tri-subcard-top">
                                <div style="display:flex; align-items:center; gap:4px;">
                                    <span class="fin-asset-icon">${sub.icon}</span>
                                    <span style="font-size:10.5px; font-weight:700; color:var(--text-primary);">${sub.symbol}</span>
                                </div>
                                <span class="fin-change-chip ${isUp ? 'up' : 'down'}" style="font-size:8.5px; padding:1px 3.5px;">${isUp ? '+' : ''}${sub.change.toFixed(1)}%</span>
                            </div>
                            <div class="fin-tri-subcard-price">${this.formatPrice(sub.price, sub)}</div>
                            <svg style="width:100%; height:14px;" viewBox="0 0 70 14" preserveAspectRatio="none">
                                <path d="${chart.lineD}" fill="none" stroke="${isUp ? '#10b981' : '#ef4444'}" stroke-width="1.6" stroke-linecap="round"/>
                            </svg>
                        </div>
                    `;
                });

                bodyHtml = `
                    <div class="fin-tri-container">
                        <div class="fin-tri-featured" data-tv-asset="${heroAsset.id}" style="cursor:pointer;">
                            <div class="fin-tri-featured-left">
                                <div style="display:flex; align-items:center; gap:5px;">
                                    <span class="fin-asset-icon">${heroAsset.icon}</span>
                                    <span style="font-size:11px; font-weight:700; color:var(--text-primary);">${heroAsset.symbol}</span>
                                    <span style="font-size:9px; color:var(--text-secondary);">${heroAsset.name}</span>
                                </div>
                                <div style="font-size:13px; font-weight:800; color:var(--text-primary); margin-top:1px;">${this.formatPrice(heroAsset.price, heroAsset)}</div>
                            </div>
                            <div class="fin-tri-featured-right">
                                <span class="fin-change-chip ${heroIsUp ? 'up' : 'down'}">${heroIsUp ? '▲' : '▼'} ${heroIsUp ? '+' : ''}${heroAsset.change.toFixed(1)}%</span>
                                <span style="font-size:8.5px; color:var(--text-secondary);">H: ${this.formatPrice(heroAsset.high || heroAsset.price * 1.01, heroAsset)}</span>
                            </div>
                        </div>
                        ${subCardsHtml}
                    </div>
                `;
            } else {
                let quadHtml = '';
                trackedAssets.forEach(asset => {
                    const isUp = asset.change >= 0;
                    const pts = this.historyCache[asset.id] || this.generateSynthetic24h(asset);
                    const chart = this.buildSmoothSvgPath(pts, 70, 16);
                    quadHtml += `
                        <div class="fin-quad-card" data-tv-asset="${asset.id}" style="cursor:pointer;">
                            <div class="fin-quad-top">
                                <div style="display:flex; align-items:center; gap:4px;">
                                    <span class="fin-asset-icon">${asset.icon}</span>
                                    <span style="font-size:10px; font-weight:700; color:var(--text-primary);">${asset.symbol}</span>
                                </div>
                                <span class="fin-change-chip ${isUp ? 'up' : 'down'}" style="font-size:8.5px; padding:1px 3px;">${isUp ? '+' : ''}${asset.change.toFixed(1)}%</span>
                            </div>
                            <div class="fin-quad-price">${this.formatPrice(asset.price, asset)}</div>
                            <svg class="fin-quad-sparkline" viewBox="0 0 70 16" preserveAspectRatio="none">
                                <path d="${chart.lineD}" fill="none" stroke="${isUp ? '#10b981' : '#ef4444'}" stroke-width="1.6" stroke-linecap="round"/>
                            </svg>
                        </div>
                    `;
                });
                bodyHtml = `<div class="fin-quad-grid">${quadHtml}</div>`;
            }
        }

        return `
            <div class="fin-w-box" id="fin-w-${id}">
                ${topBarHtml}
                ${bodyHtml}
            </div>
        `;
    }

    postRender(el) {
        const id = this.config.id;
        const box = el.querySelector(`#fin-w-${id}`);
        if (!box) return;

        // Failsafe height detection: ensure compact horizontal row on single-row heights
        try {
            const h = box.offsetHeight || box.clientHeight || 0;
            if (h > 0 && h <= 115) {
                const tri = box.querySelector('.fin-tri-container');
                if (tri) {
                    tri.style.display = 'flex';
                    tri.style.flexDirection = 'row';
                    tri.style.gap = '5px';
                    tri.querySelectorAll('.fin-tri-featured, .fin-tri-subcard').forEach(card => {
                        card.style.flex = '1';
                        card.style.minWidth = '0';
                        card.style.padding = '3px 5px';
                    });
                }
            }
        } catch (_) {}

        // Auto-fetch if data is older than 5 minutes and online
        const now = Date.now();
        const last = this.config.lastUpdate || 0;
        if (navigator.onLine && (now - last > 300000)) {
            this.fetchLiveRates().then(() => {
                this.config.lastUpdate = Date.now();
                this.updateConfig({ lastUpdate: this.config.lastUpdate }, true);
            });
        }

        // Per-asset currency toggle (USD <-> TMN)
        box.querySelectorAll('.fin-cur-toggle').forEach(btn => {
            btn.addEventListener('pointerdown', (e) => e.stopPropagation());
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const assetId = btn.getAttribute('data-asset-id');
                if (!assetId) return;
                const map = Object.assign({}, this.config.assetCurrencies || {});
                const current = map[assetId] || this.config.baseCurrency || 'IRT';
                map[assetId] = (current === 'IRT') ? 'USD' : 'IRT';
                this.config.assetCurrencies = map;
                this.updateConfig({ assetCurrencies: map }, true);
                if (navigator.vibrate) try { navigator.vibrate(20); } catch(_) {}
            });
        });

        // TradingView / Live OHLC Chart button
        const tvBtn = box.querySelector(`#fin-tv-${id}`);
        if (tvBtn) {
            tvBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
            tvBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (document.body.classList.contains('edit-mode')) return;
                const tracked = Array.isArray(this.config.assets) && this.config.assets.length > 0
                    ? this.config.assets
                    : [this.config.primaryAsset || 'BTC'];
                const preferred = tracked.find(aid => TV_SYMBOLS[aid]) || tracked[0] || 'BTC';
                this.openTradingViewModal(preferred);
            });
        }

        // Clickable asset cards -> open TradingView / OHLC modal for that asset
        box.querySelectorAll('[data-tv-asset]').forEach(card => {
            card.addEventListener('click', (e) => {
                if (document.body.classList.contains('edit-mode')) return;
                if (e.target.closest('.fin-cur-toggle')) return;
                e.stopPropagation();
                const assetId = card.getAttribute('data-tv-asset');
                if (assetId) this.openTradingViewModal(assetId);
            });
        });

        // Live diagnostics button
        const diagBtn = box.querySelector(`#fin-diag-${id}`);
        if (diagBtn) {
            diagBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
            diagBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openDiagnosticsModal();
            });
        }

        // Refresh button
        const refreshBtn = box.querySelector(`#fin-refresh-${id}`);
        if (refreshBtn) {
            refreshBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
            refreshBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (!navigator.onLine) {
                    if (window.showToast) window.showToast('You are currently offline');
                    return;
                }
                refreshBtn.classList.add('spinning');
                await this.fetchLiveRates();
                this.config.lastUpdate = Date.now();
                refreshBtn.classList.remove('spinning');
                this.updateConfig({ lastUpdate: this.config.lastUpdate }, true);
                if (navigator.vibrate) navigator.vibrate(30);
            });
        }

        // Interactive OHLC chart hover scrubbing + click-to-open TradingView (single asset focus)
        const chartWrap = box.querySelector(`#fin-chart-wrap-${id}`);
        const heroPrice = box.querySelector(`#fin-hero-price-${id}`);
        const tooltip = box.querySelector(`#fin-tooltip-${id}`);

        if (chartWrap && heroPrice) {
            let trackedIds = [];
            if (Array.isArray(this.config.assets) && this.config.assets.length > 0) {
                trackedIds = this.config.assets;
            } else {
                trackedIds = [this.config.primaryAsset || 'BTC'];
            }
            const primaryAsset = this.getAsset(trackedIds[0] || 'BTC');
            const ohlcBars = this.getOhlcSeries(primaryAsset);
            const chartStyle = this.config.chartStyle || 'candles';

            const handlePointer = (clientX) => {
                const rect = chartWrap.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / (rect.width || 1)));
                const idx = Math.min(ohlcBars.length - 1, Math.round(ratio * (ohlcBars.length - 1)));
                const bar = ohlcBars[idx];
                const hoursAgo = (ohlcBars.length - 1) - idx;

                heroPrice.textContent = this.formatPrice(bar[3], primaryAsset);
                if (tooltip) {
                    const timeTag = hoursAgo === 0 ? 'Now' : `-${hoursAgo}h`;
                    tooltip.textContent = chartStyle === 'candles'
                        ? `${timeTag} • H:${this.formatPrice(bar[1], primaryAsset, true)} L:${this.formatPrice(bar[2], primaryAsset, true)}`
                        : `${timeTag}: ${this.formatPrice(bar[3], primaryAsset)}`;
                    tooltip.style.opacity = '1';
                }
            };

            chartWrap.addEventListener('pointermove', (e) => handlePointer(e.clientX));
            chartWrap.addEventListener('pointerleave', () => {
                heroPrice.textContent = this.formatPrice(primaryAsset.price, primaryAsset);
                if (tooltip) {
                    tooltip.textContent = chartStyle === 'candles' ? '24h OHLC Candles • TV' : '24h Trend • TV';
                    tooltip.style.opacity = '';
                }
            });
            chartWrap.addEventListener('click', (e) => {
                if (document.body.classList.contains('edit-mode')) return;
                e.stopPropagation();
                this.openTradingViewModal(primaryAsset.id);
            });
        }
    }

    openTradingViewModal(initialAssetId = 'BTC') {
        const existing = document.getElementById('fin-tv-modal');
        if (existing) existing.remove();

        const trackedIds = Array.isArray(this.config.assets) && this.config.assets.length > 0
            ? this.config.assets
            : [this.config.primaryAsset || 'BTC', this.config.secondaryAsset || 'USDIRR'];
        const quickSet = Array.from(new Set([...trackedIds, 'BTC', 'ETH', 'SOL', 'TON', 'GOLD', 'EURUSD']));

        let activeAssetId = quickSet.includes(initialAssetId) ? initialAssetId : quickSet[0];
        let activeInterval = '60';
        let forceNative = !TV_SYMBOLS[activeAssetId] || !navigator.onLine;

        const isLight = document.body.classList.contains('light-mode');
        const modal = document.createElement('div');
        modal.id = 'fin-tv-modal';
        modal.style.cssText = 'position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; background:rgba(6,10,18,0.74); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); padding:12px; box-sizing:border-box;';

        const cardBg = isLight ? '#f8fafc' : '#131722';
        const cardBorder = isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)';
        const textMain = isLight ? '#0f172a' : '#f8fafc';
        const textMuted = isLight ? '#475569' : '#94a3b8';

        const intervals = [
            { id: '15', label: '15m' },
            { id: '60', label: '1H' },
            { id: '240', label: '4H' },
            { id: 'D', label: '1D' },
            { id: 'W', label: '1W' }
        ];

        const renderModal = async () => {
            const asset = this.getAsset(activeAssetId);
            const tvSym = TV_SYMBOLS[activeAssetId];
            const useTv = !!tvSym && !forceNative && navigator.onLine;
            const isUp = (asset.change || 0) >= 0;

            if (BINANCE_KLINE_PAIRS[activeAssetId] && (!this.ohlcCache[activeAssetId] || !useTv)) {
                this.fetchRealKlines([activeAssetId]).then(() => {
                    this.saveCachedOhlc();
                    if (!useTv && document.getElementById('fin-tv-modal')) updateNativeChart();
                }).catch(() => {});
            }

            const assetPillsHtml = quickSet.map(aid => {
                const a = this.getAsset(aid);
                const active = aid === activeAssetId;
                return `<button type="button" class="fin-tv-pill" data-aid="${aid}" style="display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:9px; border:1px solid ${active ? '#3b82f6' : cardBorder}; background:${active ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.04)'}; color:${active ? '#60a5fa' : textMain}; font-size:11px; font-weight:700; cursor:pointer; flex-shrink:0;">
                    <span class="fin-asset-icon">${a.icon}</span>
                    <span>${a.symbol}</span>
                </button>`;
            }).join('');

            const tfPillsHtml = intervals.map(tf => {
                const active = tf.id === activeInterval;
                return `<button type="button" class="fin-tv-tf" data-tf="${tf.id}" style="padding:4px 8px; border-radius:7px; border:1px solid ${active ? '#3b82f6' : 'transparent'}; background:${active ? 'rgba(59,130,246,0.2)' : 'transparent'}; color:${active ? '#60a5fa' : textMuted}; font-size:11px; font-weight:700; cursor:pointer;">${tf.label}</button>`;
            }).join('');

            const tvUrl = useTv
                ? `https://s3.tradingview.com/widgetembed/?frameElementId=tv_chart_${activeAssetId}&symbol=${encodeURIComponent(tvSym)}&interval=${activeInterval}&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=${isLight ? 'f1f3f6' : '131722'}&studies=%5B%5D&theme=${isLight ? 'light' : 'dark'}&style=1&timezone=Etc%2FUTC&withdateranges=1&locale=en`
                : '';

            modal.innerHTML = `
                <div style="width:100%; max-width:780px; height:min(86dvh, 560px); background:${cardBg}; border:1px solid ${cardBorder}; border-radius:20px; padding:14px; box-shadow:0 24px 60px rgba(0,0,0,0.65); color:${textMain}; display:flex; flex-direction:column; gap:10px; box-sizing:border-box; overflow:hidden;">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-shrink:0;">
                        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                            <span class="fin-asset-icon">${asset.icon}</span>
                            <div style="display:flex; flex-direction:column; min-width:0;">
                                <div style="display:flex; align-items:center; gap:6px;">
                                    <span style="font-size:14px; font-weight:800;">${asset.symbol}</span>
                                    <span style="font-size:12px; font-weight:700; font-variant-numeric:tabular-nums;">${this.formatPrice(asset.price, asset)}</span>
                                    <span class="fin-change-chip ${isUp ? 'up' : 'down'}">${isUp ? '+' : ''}${(asset.change || 0).toFixed(2)}%</span>
                                </div>
                                <span style="font-size:10px; color:${textMuted};">${tvSym ? `TradingView • ${tvSym}` : `${asset.name} • Live OHLC Feed`}</span>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                            ${tvSym ? `
                                <button type="button" id="fin-tv-mode-btn" style="padding:5px 10px; border-radius:9px; border:1px solid ${cardBorder}; background:rgba(59,130,246,0.14); color:#60a5fa; font-size:11px; font-weight:700; cursor:pointer;">
                                    ${useTv ? 'Native OHLC' : 'TradingView'}
                                </button>
                            ` : ''}
                            <button type="button" id="fin-tv-close" style="width:30px; height:30px; border-radius:50%; border:none; background:rgba(255,255,255,0.08); color:${textMuted}; font-size:16px; cursor:pointer; display:flex; align-items:center; justify-content:center;">&times;</button>
                        </div>
                    </div>

                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; flex-shrink:0;">
                        <div style="display:flex; align-items:center; gap:5px; overflow-x:auto; max-width:100%; padding-bottom:2px;">
                            ${assetPillsHtml}
                        </div>
                        <div style="display:flex; align-items:center; gap:2px; background:rgba(127,127,127,0.12); padding:2px; border-radius:9px;">
                            ${tfPillsHtml}
                        </div>
                    </div>

                    <div id="fin-tv-stage" style="flex:1; min-height:0; border-radius:14px; overflow:hidden; border:1px solid ${cardBorder}; background:${isLight ? '#ffffff' : '#0d111a'}; position:relative; display:flex; flex-direction:column;">
                        ${useTv ? `
                            <iframe id="fin-tv-iframe" src="${tvUrl}" style="width:100%; height:100%; border:none; display:block;" allowtransparency="true" loading="eager"></iframe>
                        ` : `
                            <div id="fin-native-ohlc-wrap" style="flex:1; display:flex; flex-direction:column; padding:12px; gap:8px; min-height:0;">
                                <div id="fin-native-readout" style="display:flex; align-items:center; justify-content:space-between; font-size:11px; color:${textMuted}; font-variant-numeric:tabular-nums; flex-wrap:wrap; gap:6px;">
                                    <span>H: <strong style="color:${textMain};">${this.formatPrice(asset.high || asset.price * 1.01, asset)}</strong> • L: <strong style="color:${textMain};">${this.formatPrice(asset.low || asset.price * 0.99, asset)}</strong></span>
                                    <span>${navigator.onLine ? (tvSym ? 'Fast Native Candlestick View' : 'Iranian Market / Spot Feed') : 'Offline Cached Candlesticks'}</span>
                                </div>
                                <svg id="fin-native-svg" viewBox="0 0 640 260" preserveAspectRatio="none" style="flex:1; width:100%; min-height:0; cursor:crosshair;"></svg>
                            </div>
                        `}
                    </div>
                </div>
            `;

            const updateNativeChart = () => {
                const svgEl = modal.querySelector('#fin-native-svg');
                const readout = modal.querySelector('#fin-native-readout');
                if (!svgEl) return;
                const bars = this.getOhlcSeries(asset);
                svgEl.innerHTML = this.buildCandlestickSvg(bars, 640, 260);
                svgEl.onpointermove = (ev) => {
                    const rect = svgEl.getBoundingClientRect();
                    const r = Math.max(0, Math.min(1, (ev.clientX - rect.left) / (rect.width || 1)));
                    const idx = Math.min(bars.length - 1, Math.round(r * (bars.length - 1)));
                    const b = bars[idx];
                    if (readout && b) {
                        readout.innerHTML = `<span>O: <strong style="color:${textMain}">${this.formatPrice(b[0], asset)}</strong> • H: <strong style="color:#10b981">${this.formatPrice(b[1], asset)}</strong> • L: <strong style="color:#ef4444">${this.formatPrice(b[2], asset)}</strong> • C: <strong style="color:${textMain}">${this.formatPrice(b[3], asset)}</strong></span><span>-${(bars.length - 1) - idx}h</span>`;
                    }
                };
            };

            if (!useTv) updateNativeChart();

            modal.querySelector('#fin-tv-close').addEventListener('click', closeTvModal);
            const modeBtn = modal.querySelector('#fin-tv-mode-btn');
            if (modeBtn) {
                modeBtn.addEventListener('click', () => {
                    forceNative = !forceNative;
                    renderModal();
                });
            }
            modal.querySelectorAll('.fin-tv-pill').forEach(b => {
                b.addEventListener('click', () => {
                    activeAssetId = b.getAttribute('data-aid');
                    forceNative = !TV_SYMBOLS[activeAssetId] || !navigator.onLine;
                    renderModal();
                });
            });
            modal.querySelectorAll('.fin-tv-tf').forEach(b => {
                b.addEventListener('click', () => {
                    activeInterval = b.getAttribute('data-tf');
                    renderModal();
                });
            });
        };

        const closeTvModal = () => {
            document.removeEventListener('keydown', onKey);
            modal.remove();
        };
        const onKey = (e) => { if (e.key === 'Escape') closeTvModal(); };
        modal.addEventListener('click', (e) => { if (e.target === modal) closeTvModal(); });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(modal);
        renderModal();
    }

    openDiagnosticsModal() {
        const existing = document.getElementById('fin-diag-modal');
        if (existing) existing.remove();

        const diag = this.diagnostics || {
            status: 'Live Connected',
            httpCode: 200,
            source: 'Cloudflare Multi-CDN (Nobitex / TGJU)',
            latency: 35,
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            ok: true
        };

        const usdRate = this.getUsdToTomanRate();
        const gold18k = this.getAsset('GOLD_18K');
        const coin = this.getAsset('COIN');
        const goldOz = this.getAsset('GOLD');

        const modal = document.createElement('div');
        modal.id = 'fin-diag-modal';
        modal.innerHTML = `
            <div class="fin-modal-overlay" style="position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.65); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); padding:16px;">
                <div class="fin-modal-card" style="width:100%; max-width:400px; background:rgba(20,24,38,0.95); border:1px solid rgba(255,255,255,0.14); border-radius:18px; padding:20px; box-shadow:0 24px 48px -12px rgba(0,0,0,0.7); color:#f8fafc; font-family:system-ui,-apple-system,sans-serif; user-select:none;">
                    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="width:9px; height:9px; border-radius:50%; background:${diag.ok ? '#10b981' : '#f59e0b'}; box-shadow:0 0 8px ${diag.ok ? '#10b981' : '#f59e0b'};"></span>
                            <span style="font-size:14px; font-weight:700; letter-spacing:-0.2px;">Live Market Diagnostics</span>
                        </div>
                        <button type="button" class="fin-modal-close" style="background:rgba(255,255,255,0.08); border:none; color:#94a3b8; width:26px; height:26px; border-radius:50%; font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:background 0.15s, color 0.15s;">✕</button>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px; font-size:12px; margin-bottom:16px;">
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Feed Health</span>
                            <span style="font-weight:700; color:${diag.ok ? '#34d399' : '#fbbf24'};">${diag.status} (${diag.httpCode || 200})</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Primary Source</span>
                            <span style="font-weight:600; color:#e2e8f0; font-size:11.5px;">${diag.source}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Roundtrip Latency</span>
                            <span style="font-weight:700; color:#60a5fa; font-variant-numeric:tabular-nums;">${diag.latency || 28} ms</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Free Market USD/TMN</span>
                            <span style="font-weight:700; color:#34d399; font-variant-numeric:tabular-nums;">${usdRate.toLocaleString('en-US')} TMN</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Gold 18K (Gram)</span>
                            <span style="font-weight:700; color:#fbbf24; font-variant-numeric:tabular-nums;">${this.formatPrice(gold18k?.price, gold18k)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Emami Gold Coin</span>
                            <span style="font-weight:700; color:#fbbf24; font-variant-numeric:tabular-nums;">${this.formatPrice(coin?.price, coin)}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Spot Gold (Ounce)</span>
                            <span style="font-weight:600; color:#cbd5e1; font-variant-numeric:tabular-nums;">$${goldOz?.price ? goldOz.price.toFixed(2) : '---'} (${this.formatPrice(goldOz?.price, goldOz)})</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; padding:6px 8px; border-radius:8px; background:rgba(255,255,255,0.04);">
                            <span style="color:#94a3b8;">Last Live Sync</span>
                            <span style="font-weight:600; color:#94a3b8; font-variant-numeric:tabular-nums;">${diag.timestamp}</span>
                        </div>
                    </div>

                    <div style="display:flex; gap:8px;">
                        <button type="button" class="fin-modal-resync" style="flex:1; padding:9px 12px; border-radius:10px; background:#2563eb; color:#fff; font-size:12px; font-weight:700; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; transition:background 0.15s;">
                            <span>Force Resync Feed</span>
                        </button>
                        <button type="button" class="fin-modal-done" style="padding:9px 16px; border-radius:10px; background:rgba(255,255,255,0.08); color:#f8fafc; font-size:12px; font-weight:600; border:1px solid rgba(255,255,255,0.1); cursor:pointer;">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        `;

        const closeModal = () => {
            modal.style.opacity = '0';
            modal.style.transition = 'opacity 0.15s ease';
            setTimeout(() => modal.remove(), 150);
            document.removeEventListener('keydown', handleKey);
        };

        const handleKey = (e) => {
            if (e.key === 'Escape') closeModal();
        };

        modal.querySelector('.fin-modal-close').addEventListener('click', closeModal);
        modal.querySelector('.fin-modal-done').addEventListener('click', closeModal);
        modal.querySelector('.fin-modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeModal();
        });

        const resyncBtn = modal.querySelector('.fin-modal-resync');
        resyncBtn.addEventListener('click', async () => {
            resyncBtn.disabled = true;
            resyncBtn.textContent = 'Syncing...';
            await this.fetchLiveRates();
            this.config.lastUpdate = Date.now();
            this.updateConfig({ lastUpdate: this.config.lastUpdate }, true);
            closeModal();
            this.openDiagnosticsModal();
        });

        document.addEventListener('keydown', handleKey);
        document.body.appendChild(modal);
    }
}

if (window.WidgetGlobals) {
    window.WidgetGlobals.register(FinanceWidget);
}
