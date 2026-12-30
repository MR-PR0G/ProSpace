import { GridEngine } from './grid.js?v=0.7.73';
import { StorageEngine } from './storage.js?v=0.7.73';
import { widgetHub } from './hub.js?v=0.7.73';
import { WALLPAPER_COLLECTION, fetchDailyWallpaperBatch } from './wallpapers.js?v=0.7.73';

// Synchronously import core widgets so they register in 0ms with zero network delay
import { detectServiceIcon, buildShortcutIconHtml } from '../widgets/shortcut.js?v=0.7.73';
import '../widgets/shortcut.js?v=0.7.73';
import '../widgets/search.js?v=0.7.73';
import '../widgets/checklist.js?v=0.7.73';
import '../widgets/folder.js?v=0.7.73';
import '../widgets/clock.js?v=0.7.73';
import '../widgets/notes.js?v=0.7.73';
import '../widgets/community/finance.js?v=0.7.73';
import '../widgets/community/sessions.js?v=0.7.73';
import '../widgets/community/pomodoro.js?v=0.7.73';
import '../widgets/community/quote.js?v=0.7.73';
import '../widgets/community/weather.js?v=0.7.73';
import '../widgets/community/news.js?v=0.7.73';
import '../widgets/community/calendar.js?v=0.7.73';
import '../widgets/community/sober.js?v=0.7.73';

const APP_VERSION = '0.7.73';
const _recentErrors = [];
const _recordRuntimeError = (raw) => {
    try {
        const msg = String(raw || '').trim().slice(0, 220);
        if (!msg) return;
        const ts = new Date().toISOString().slice(11, 19);
        _recentErrors.push(`[${ts}] ${msg}`);
        if (_recentErrors.length > 5) _recentErrors.shift();
    } catch (_) {}
};
if (typeof window !== 'undefined') {
    window.addEventListener('error', (e) => {
        const src = e.filename ? `${e.filename.split('/').pop()}:${e.lineno || 0}` : 'runtime';
        _recordRuntimeError(`${src} - ${e.message || 'Unknown error'}`);
    });
    window.addEventListener('unhandledrejection', (e) => {
        const reason = e.reason?.message || e.reason || 'Unhandled rejection';
        _recordRuntimeError(`promise - ${reason}`);
    });
}
const SW_UPDATE_TIMEOUT_MS = 30000;

let state = { editMode: false, blurValue: 27, presetBg: '1', theme: 'dark', designTheme: 'dark-glass', customBg: null, gridDensity: 'standard', gridGap: 16, widgets: [] };
window.state = state;
window.appState = state;

// Low-end device detection: skip entrance/jitter animations ONLY on genuinely weak
// devices. NOTE: touch/coarse-pointer alone must NOT flag a phone — every flagship is
// coarse. Unknown deviceMemory (iOS Safari reports nothing) is not evidence either.
let isLowEndDevice = false;
try {
    const mem = navigator.deviceMemory || 0;
    const cores = navigator.hardwareConcurrency || 0;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    isLowEndDevice = saveData || (mem > 0 && mem <= 2) || (cores > 0 && cores <= 3);
} catch (_) {}
window.isLowEndDevice = isLowEndDevice;
if (isLowEndDevice && document.body) document.body.classList.add('low-end-device');

let _prospaceToastTimer = null;
window.showToast = function showToast(message, duration = 2800) {
    if (!message) return;
    let toastEl = document.getElementById('prospace-toast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'prospace-toast';
        toastEl.setAttribute('role', 'status');
        toastEl.setAttribute('aria-live', 'polite');
        document.body.appendChild(toastEl);
    }
    toastEl.textContent = String(message);
    toastEl.classList.remove('show');
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    if (_prospaceToastTimer) clearTimeout(_prospaceToastTimer);
    _prospaceToastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, duration);
};

const grid = new GridEngine();
let container, blurOverlay, ghost, deleteZone, folderOverlay, dynamicBgLayer;
let glassFrostNeededForSharpBg = false;


// Single source of truth for square-track geometry. The mobile matrix has one square
// pitch (cell + gap) and a centered offset; all DOM, drag, resize and ghost math goes
// through these helpers so Grid Gap can never shift the matrix or stretch cells.
function gridStepX() { return grid.cellW + grid.gap; }
function gridStepY() { return grid.cellH + grid.gap; }
function gridCellLeft(x) { return (grid.offsetX || 0) + x * gridStepX(); }
function gridCellTop(y) { return (grid.offsetY || 0) + y * gridStepY(); }
function gridSpanW(w) { return w * grid.cellW + (w - 1) * grid.gap; }
function gridSpanH(h) { return h * grid.cellH + (h - 1) * grid.gap; }

let initialWidgetsState = null;
let currentShapeSelection = '20px';
let currentSearchShapeSelection = 'pill';
let currentIconBgSelection = 'transparent';
let currentWidgetBgSelection = '#ffffff';
let touchStartY = 0;
let bgLongPressTimeout = null;
let potentialMergeTargetId = null;
let rAFActive = false;
let currentColumnsCount = 8;
let activeQuickMenuWidget = null;

function buildPresetSkinWidgets(presetKey = 'essential', cols = 4) {
    const isNarrow = cols <= 4;
    const clusterW = isNarrow ? cols : Math.min(6, cols);
    const startX = isNarrow ? 0 : Math.max(0, Math.floor((cols - clusterW) / 2));

    if (presetKey === 'markets') {
        const tradingFolderChildren = [
            { id: 'tr-tv', type: 'shortcut', title: 'TradingView', url: 'https://www.tradingview.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'tr-cmc', type: 'shortcut', title: 'CoinMarketCap', url: 'https://coinmarketcap.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'tr-bin', type: 'shortcut', title: 'Binance', url: 'https://www.binance.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'tr-inv', type: 'shortcut', title: 'Investing', url: 'https://www.investing.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'tr-nob', type: 'shortcut', title: 'Nobitex', url: 'https://nobitex.ir', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'tr-tgju', type: 'shortcut', title: 'TGJU', url: 'https://www.tgju.org', icon: '', shape: '20px', iconBg: 'transparent' }
        ];

        if (isNarrow) {
            return [
                { id: 'w-mk-search', type: 'search', x: 0, y: 0, w: Math.min(4, cols), h: 1, engine: 'google', placeholder: 'Search tickers, news or web...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
                { id: 'w-mk-fin-ir', type: 'finance', x: 0, y: 1, w: Math.min(4, cols), h: 2, assets: ['USDIRR', 'GOLD_18K'], primaryAsset: 'USDIRR', secondaryAsset: 'GOLD_18K', baseCurrency: 'IRT', showChart: true, isGlass: true, bg: '#ffffff' },
                { id: 'w-mk-fin-btc', type: 'finance', x: 0, y: 3, w: 2, h: 2, assets: ['BTC'], primaryAsset: 'BTC', secondaryAsset: 'BTC', baseCurrency: 'USD', showChart: true, isGlass: true, bg: '#ffffff' },
                { id: 'w-mk-sess', type: 'sessions', x: 2, y: 3, w: 2, h: 2, showOverlap: true, isGlass: true, bg: '#ffffff' },
                { id: 'w-mk-news', type: 'news', x: 0, y: 5, w: Math.min(3, cols - 1), h: 1, region: 'World', query: 'Forex OR Bitcoin OR Gold OR Crypto', lang: 'en', isGlass: true, bg: '#ffffff' },
                { id: 'w-mk-folder', type: 'folder', x: Math.min(3, cols - 1), y: 5, w: 1, h: 1, title: 'Trading', isGlass: true, bg: '#ffffff', children: tradingFolderChildren }
            ];
        }

        const halfW = Math.floor(clusterW / 2);
        return [
            { id: 'w-mk-search', type: 'search', x: startX, y: 0, w: clusterW, h: 1, engine: 'google', placeholder: 'Search tickers, news or web...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
            { id: 'w-mk-fin-ir', type: 'finance', x: startX, y: 1, w: halfW, h: 2, assets: ['USDIRR', 'GOLD_18K'], primaryAsset: 'USDIRR', secondaryAsset: 'GOLD_18K', baseCurrency: 'IRT', showChart: true, isGlass: true, bg: '#ffffff' },
            { id: 'w-mk-fin-btc', type: 'finance', x: startX + halfW, y: 1, w: clusterW - halfW, h: 2, assets: ['BTC'], primaryAsset: 'BTC', secondaryAsset: 'BTC', baseCurrency: 'USD', showChart: true, isGlass: true, bg: '#ffffff' },
            { id: 'w-mk-sess', type: 'sessions', x: startX, y: 3, w: 2, h: 2, showOverlap: true, isGlass: true, bg: '#ffffff' },
            { id: 'w-mk-news', type: 'news', x: startX + 2, y: 3, w: clusterW - 3, h: 2, region: 'World', query: 'Forex OR Bitcoin OR Gold OR Crypto', lang: 'en', isGlass: true, bg: '#ffffff' },
            { id: 'w-mk-folder', type: 'folder', x: startX + clusterW - 1, y: 3, w: 1, h: 2, title: 'Trading', isGlass: true, bg: '#ffffff', children: tradingFolderChildren }
        ];
    }

    if (presetKey === 'focus') {
        const focusFolderChildren = [
            { id: 'fc-gpt', type: 'shortcut', title: 'ChatGPT', url: 'https://chatgpt.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'fc-gem', type: 'shortcut', title: 'Gemini', url: 'https://gemini.google.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'fc-cld', type: 'shortcut', title: 'Claude', url: 'https://claude.ai', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'fc-gh', type: 'shortcut', title: 'GitHub', url: 'https://github.com', icon: '', shape: '20px', iconBg: 'transparent' },
            { id: 'fc-not', type: 'shortcut', title: 'Notion', url: 'https://www.notion.so', icon: '', shape: '20px', iconBg: 'transparent' }
        ];

        if (isNarrow) {
            return [
                { id: 'w-fc-search', type: 'search', x: 0, y: 0, w: Math.min(4, cols), h: 1, engine: 'google', placeholder: 'Search docs, code or web...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
                { id: 'w-fc-pomo', type: 'pomodoro', x: 0, y: 1, w: 2, h: 2, duration: 25, isGlass: true, bg: '#ffffff' },
                { id: 'w-fc-clock', type: 'clock', x: 2, y: 1, w: 2, h: 2, format24: true, showDate: true, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
                { id: 'w-fc-tasks', type: 'checklist', x: 0, y: 3, w: 2, h: 2, isGlass: true, bg: '#ffffff', tasks: [{ id: 1, text: 'Deep work sprint', done: false }, { id: 2, text: 'Ship milestone', done: false }] },
                { id: 'w-fc-notes', type: 'notes', x: 2, y: 3, w: 2, h: 2, text: 'Focus priorities for today...', isGlass: true, bg: '#ffffff' },
                { id: 'w-fc-quote', type: 'quote', x: 0, y: 5, w: Math.min(3, cols - 1), h: 1, category: 'science', lang: 'en', isGlass: true, bg: '#ffffff' },
                { id: 'w-fc-folder', type: 'folder', x: Math.min(3, cols - 1), y: 5, w: 1, h: 1, title: 'Focus & AI', isGlass: true, bg: '#ffffff', children: focusFolderChildren }
            ];
        }

        return [
            { id: 'w-fc-search', type: 'search', x: startX, y: 0, w: clusterW, h: 1, engine: 'google', placeholder: 'Search docs, code or web...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
            { id: 'w-fc-pomo', type: 'pomodoro', x: startX, y: 1, w: 2, h: 2, duration: 25, isGlass: true, bg: '#ffffff' },
            { id: 'w-fc-clock', type: 'clock', x: startX + 2, y: 1, w: 2, h: 2, format24: true, showDate: true, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
            { id: 'w-fc-tasks', type: 'checklist', x: startX + 4, y: 1, w: clusterW - 4, h: 2, isGlass: true, bg: '#ffffff', tasks: [{ id: 1, text: 'Deep work sprint', done: false }, { id: 2, text: 'Ship milestone', done: false }] },
            { id: 'w-fc-notes', type: 'notes', x: startX, y: 3, w: 3, h: 2, text: 'Focus priorities for today...', isGlass: true, bg: '#ffffff' },
            { id: 'w-fc-quote', type: 'quote', x: startX + 3, y: 3, w: clusterW - 4, h: 2, category: 'science', lang: 'en', isGlass: true, bg: '#ffffff' },
            { id: 'w-fc-folder', type: 'folder', x: startX + clusterW - 1, y: 3, w: 1, h: 2, title: 'Focus & AI', isGlass: true, bg: '#ffffff', children: focusFolderChildren }
        ];
    }

    // Default / Essential Skin (adaptable seamlessly to mobile 3-4 cols, tablet 5-6 cols, desktop 8+ cols)
    const googleAppsChildren = [
        { id: 'gg-drv', type: 'shortcut', title: 'Drive', url: 'https://drive.google.com', icon: '', shape: '20px', iconBg: 'transparent' },
        { id: 'gg-yt', type: 'shortcut', title: 'YouTube', url: 'https://www.youtube.com', icon: '', shape: '20px', iconBg: 'transparent' },
        { id: 'gg-map', type: 'shortcut', title: 'Maps', url: 'https://maps.google.com', icon: '', shape: '20px', iconBg: 'transparent' },
        { id: 'gg-pho', type: 'shortcut', title: 'Photos', url: 'https://photos.google.com', icon: '', shape: '20px', iconBg: 'transparent' },
        { id: 'gg-gem', type: 'shortcut', title: 'Gemini', url: 'https://gemini.google.com', icon: '', shape: '20px', iconBg: 'transparent' }
    ];

    if (isNarrow) {
        return [
            { id: 'w-clock-default', type: 'clock', x: 0, y: 0, w: 2, h: 2, format24: true, showDate: true, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
            { id: 'w-es-weather', type: 'weather', x: 2, y: 0, w: Math.max(1, cols - 2), h: 2, unit: 'C', isGlass: true, bg: '#ffffff' },
            { id: 'w-search-default', type: 'search', x: 0, y: 2, w: cols, h: 1, engine: 'google', placeholder: 'Search web, apps & bookmarks...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
            { id: 'w-es-cal', type: 'calendar', x: 0, y: 3, w: 2, h: 2, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
            { id: 'w-tasks-default', type: 'checklist', x: 2, y: 3, w: Math.max(1, cols - 2), h: 2, isGlass: true, bg: '#ffffff', tasks: [{ id: 1, text: 'Plan today', done: false }, { id: 2, text: 'Check updates', done: false }] },
            { id: 'w-es-tr', type: 'shortcut', x: 0, y: 5, w: 1, h: 1, title: 'Translate', url: 'https://translate.google.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
            { id: 'w-es-gpt', type: 'shortcut', x: 1, y: 5, w: 1, h: 1, title: 'ChatGPT', url: 'https://chatgpt.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
            { id: 'w-es-gml', type: 'shortcut', x: 2, y: 5, w: 1, h: 1, title: 'Gmail', url: 'https://mail.google.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
            { id: 'w-es-folder', type: 'folder', x: Math.min(3, cols - 1), y: 5, w: 1, h: 1, title: 'Google Apps', isGlass: true, bg: '#ffffff', children: googleAppsChildren }
        ];
    }

    return [
        { id: 'w-clock-default', type: 'clock', x: startX, y: 0, w: 2, h: 2, format24: true, showDate: true, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
        { id: 'w-es-weather', type: 'weather', x: startX + 2, y: 0, w: 2, h: 2, unit: 'C', isGlass: true, bg: '#ffffff' },
        { id: 'w-es-cal', type: 'calendar', x: startX + 4, y: 0, w: 2, h: 2, calendarType: 'persian', isGlass: true, bg: '#ffffff' },
        { id: 'w-search-default', type: 'search', x: startX, y: 2, w: 4, h: 1, engine: 'google', placeholder: 'Search web, apps & bookmarks...', searchShape: 'pill', isGlass: true, bg: '#ffffff' },
        { id: 'w-tasks-default', type: 'checklist', x: startX + 4, y: 2, w: 2, h: 2, isGlass: true, bg: '#ffffff', tasks: [{ id: 1, text: 'Plan today', done: false }, { id: 2, text: 'Check updates', done: false }] },
        { id: 'w-es-tr', type: 'shortcut', x: startX, y: 3, w: 1, h: 1, title: 'Translate', url: 'https://translate.google.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
        { id: 'w-es-gpt', type: 'shortcut', x: startX + 1, y: 3, w: 1, h: 1, title: 'ChatGPT', url: 'https://chatgpt.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
        { id: 'w-es-gml', type: 'shortcut', x: startX + 2, y: 3, w: 1, h: 1, title: 'Gmail', url: 'https://mail.google.com', icon: '', shape: '20px', iconBg: 'transparent', isGlass: true, bg: '#ffffff' },
        { id: 'w-es-folder', type: 'folder', x: startX + 3, y: 3, w: 1, h: 1, title: 'Google Apps', isGlass: true, bg: '#ffffff', children: googleAppsChildren }
    ];
}

function getCenteredDefaultWidgets(cols = 4) {
    return buildPresetSkinWidgets('essential', cols).map(w => ({
        ...w,
        idealLayout: { x: w.x, y: w.y, w: w.w, h: w.h, baseCols: cols },
        isHidden: false
    }));
}

function recenterDefaultLayout(widgets, cols) {
    const template = getCenteredDefaultWidgets(cols);
    widgets.forEach(w => {
        const match = template.find(t => t.id === w.id);
        if (match) {
            w.x = match.x;
            w.y = match.y;
            w.w = match.w;
            w.h = match.h;
            w.idealLayout = { x: match.x, y: match.y, w: match.w, h: match.h, baseCols: cols };
        }
    });
}

async function init() {
    window.__prospaceBooted = true;
    if (document.body) document.body.classList.toggle('low-end-device', !!isLowEndDevice);
    try { sessionStorage.removeItem('prospace_auto_recover'); } catch (_) {}
    container = document.getElementById('grid-container');
    blurOverlay = document.getElementById('blur-overlay');
    ghost = document.getElementById('ghost-guide');
    deleteZone = document.getElementById('delete-zone');
    folderOverlay = document.getElementById('folder-overlay-view');
    dynamicBgLayer = document.getElementById('dynamic-bg-layer');

    const loaded = StorageEngine.load();
    const hasExistingUserWorkspace = !!(loaded && Array.isArray(loaded.widgets) && loaded.widgets.length > 0);
    state.gridDensity = grid.setDensity((loaded && loaded.gridDensity) || 'standard');
    state.gridGap = normalizeGridGap(loaded && loaded.gridGap);

    grid.updateMetrics(state.gridDensity, state.gridGap);
    currentColumnsCount = grid.columns;
    
    if (loaded && loaded.widgets && loaded.widgets.length > 0) {
        state.blurValue = loaded.blurValue ?? 27;
        state.presetBg = loaded.presetBg || '1';
        state.theme = loaded.theme || 'dark';
        state.designTheme = (loaded.designTheme === 'liquid-glass') ? 'frosted-glass' : (loaded.designTheme || 'dark-glass');
        state.customBg = loaded.customBg || null;
        state.gridDensity = grid.setDensity(loaded.gridDensity || 'standard');
        state.gridGap = normalizeGridGap(loaded.gridGap, state.gridGap);
        state.widgets = (loaded.widgets || []).filter(w => w.type !== 'calculator');

        // Check if user is on the default 4-widget workspace -> center layout while preserving user data (tasks, assets, etc.)
        const defaultIds = ['w-clock-default', 'w-search-default', 'w-tasks-default', 'w-finance-default'];
        const isDefaultSetup = state.widgets.length === 4 && state.widgets.every(w => defaultIds.includes(w.id));
        if (isDefaultSetup) {
            recenterDefaultLayout(state.widgets, currentColumnsCount);
        } else {
            // Ensure finance widgets on grid reflect min width 3 and current assets
            state.widgets.forEach(w => {
                if (w.type === 'finance') {
                    if (currentColumnsCount >= 3 && (w.w < 3 || !w.w)) {
                        w.w = 3;
                    }
                    const migrateAsset = (id) => {
                        const up = String(id || '').trim().toUpperCase();
                        return (up === 'TON' || up === 'TONCOIN' || up === 'TONUSDT') ? 'GRAM' : id;
                    };
                    if (Array.isArray(w.assets)) {
                        w.assets = Array.from(new Set(w.assets.map(migrateAsset)));
                    }
                    if (w.primaryAsset) w.primaryAsset = migrateAsset(w.primaryAsset);
                    if (w.secondaryAsset) w.secondaryAsset = migrateAsset(w.secondaryAsset);
                    if (!Array.isArray(w.assets) || w.assets.length === 0) {
                        w.assets = ['USDIRR', 'GOLD_18K'];
                        w.primaryAsset = 'USDIRR';
                        w.secondaryAsset = 'GOLD_18K';
                        w.baseCurrency = 'IRT';
                    }
                }
            });
        }
    } else {
        state.blurValue = 27;
        state.presetBg = "1";
        state.theme = "dark";
        state.designTheme = "dark-glass";
        state.widgets = getCenteredDefaultWidgets(currentColumnsCount);
    }

    // Large wallpapers live in IndexedDB; resolve the placeholder before first paint.
    await StorageEngine.hydrateWallpaper(state).catch(() => {});

    // Apply global background & theme immediately - eliminate any white flash!
    applyGlobalStyles();

    state.widgets.forEach(w => {
        if (w.w > currentColumnsCount) {
            w.w = currentColumnsCount;
            w.x = 0;
        }
        if (w.x + w.w > currentColumnsCount) {
            w.x = Math.max(0, currentColumnsCount - w.w);
        }
        if (!w.idealLayout) w.idealLayout = { x: w.x, y: w.y, w: w.w, h: w.h, baseCols: currentColumnsCount };
    });

    grid.resolveAllFinalOverlaps(state.widgets);
    ensureDefaultCustomSkin(hasExistingUserWorkspace ? state.widgets : []);
    renderGrid();
    const revealAppWhenCssReady = () => {
        if (typeof window.__hideBootCurtain !== 'function') return;
        const cssEl = document.getElementById('main-app-css');
        if (window.__mainCssReady || (cssEl && cssEl.sheet)) {
            requestAnimationFrame(() => window.__hideBootCurtain());
        } else if (cssEl) {
            cssEl.addEventListener('load', () => requestAnimationFrame(() => window.__hideBootCurtain()), { once: true });
            // Safety fallback so user is never stuck forever if stylesheet reports no load event
            setTimeout(() => window.__hideBootCurtain(), 6000);
        } else {
            requestAnimationFrame(() => window.__hideBootCurtain());
        }
    };
    revealAppWhenCssReady();

    setupGlobalEvents();
    setupGlobalLongPressSensor();

    // Defer heavy drawer DOM setup until immediately after first grid paint for instant startup
    const initDeferredPanels = () => {
        setupWidgetDrawer();
        setupWallpaperGallery();
        setupAppearanceSubtabs();
        setupGradientStudio();
        setupWorkspacesUI();
        setupQuickMenuListeners();
        setupAboutModal();
    };
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => setTimeout(initDeferredPanels, 0));
    } else {
        setTimeout(initDeferredPanels, 0);
    }

    // Silent/browser version upgrade -> crisp non-blocking notification without halting launch
    try {
        const runningVer = APP_VERSION;
        const prevVer = localStorage.getItem('prospace_installed_version');
        if (prevVer && isNewerVersion(runningVer, prevVer)) {
            localStorage.setItem('prospace_installed_version', runningVer);
            setTimeout(() => showUpdateSuccessToast(`v${runningVer}`), 250);
        } else if (!prevVer) {
            localStorage.setItem('prospace_installed_version', runningVer);
        } else if (isNewerVersion(prevVer, runningVer)) {
            localStorage.setItem('prospace_installed_version', runningVer);
        }
    } catch (_) {}

    // First visit guidance banner (Clean auto-dismiss after 2.5s or on tap)
    try {
        const hasSeenTip = localStorage.getItem('progrid_edit_tip_seen');
        const tipEl = document.getElementById('first-visit-tip');
        const dismissBtn = document.getElementById('tip-dismiss-btn') || document.getElementById('first-visit-dismiss');
        if (!hasSeenTip && tipEl) {
            tipEl.style.display = 'flex';
            // Smooth entrance
            requestAnimationFrame(() => {
                tipEl.classList.add('show');
            });

            const hideTip = () => {
                tipEl.classList.remove('show');
                tipEl.classList.add('hide');
                localStorage.setItem('progrid_edit_tip_seen', '1');
                setTimeout(() => {
                    tipEl.style.display = 'none';
                }, 400);
            };

            // Auto-dismiss after 2.5 seconds
            const autoTimer = setTimeout(() => {
                hideTip();
            }, 2500);

            if (dismissBtn) {
                dismissBtn.addEventListener('click', () => {
                    clearTimeout(autoTimer);
                    hideTip();
                });
            }
        }
    } catch (e) {
        console.warn('Storage tip check err:', e);
    }

    try {
        const updatedToast = sessionStorage.getItem('progrid_updated_toast');
        if (updatedToast) {
            sessionStorage.removeItem('progrid_updated_toast');
            const targetClean = updatedToast.replace(/^v/, '');
            if (targetClean === APP_VERSION) {
                try { sessionStorage.removeItem('prospace_update_retry_guard'); } catch (_) {}
                setTimeout(() => showUpdateSuccessToast(updatedToast), 350);
            } else if (isNewerVersion(targetClean, APP_VERSION)) {
                let guard = false;
                try {
                    guard = sessionStorage.getItem('prospace_update_retry_guard') === '1';
                    sessionStorage.setItem('prospace_update_retry_guard', '1');
                } catch (_) {}
                if (!guard) {
                    setTimeout(() => launchUpdateSplashScreen(updatedToast), 450);
                } else if (window.showToast) {
                    setTimeout(() => window.showToast(`v${targetClean} is still publishing — please try again in a minute`, 3600), 400);
                }
            }
        }
    } catch (e) {}

    // Asynchronously boot community widgets in background without blocking screen
    const runLiveWidgetAutoUpdate = async (notify = true) => {
        if (!navigator.onLine) return;
        try {
            const activeTypes = (state.widgets || []).map(w => w.type).filter(Boolean);
            const { updatedCount } = await widgetHub.syncWidgetUpdates(activeTypes);
            if (updatedCount > 0) {
                renderGrid();
                renderInstalledDrawerList();
                if (activeDrawerSubtab === 'marketplace') renderMarketplaceDrawerList();
                if (notify && window.showToast) {
                    window.showToast(`Updated ${updatedCount} widget(s) to latest version`);
                }
            }
        } catch (err) {
            console.warn('Widget auto-update check notice:', err);
        }
    };

    // Boot cached community widgets on idle so first paint stays instant and jank-free
    const bootCommunityWidgets = () => {
        widgetHub.bootInstalledWidgets().then(() => {
            const hasCommunityWidget = state.widgets.some(w => !['shortcut', 'search', 'checklist', 'folder', 'clock', 'notes'].includes(w.type));
            if (hasCommunityWidget) renderGrid();
            renderInstalledDrawerList();

            const scheduleUpdate = window.requestIdleCallback
                ? (cb) => window.requestIdleCallback(cb, { timeout: 3500 })
                : (cb) => setTimeout(cb, 2500);
            scheduleUpdate(() => runLiveWidgetAutoUpdate(true));
        }).catch(e => console.error('Community widget boot notice:', e));
    };
    if (window.requestIdleCallback) {
        window.requestIdleCallback(bootCommunityWidgets, { timeout: 1200 });
    } else {
        setTimeout(bootCommunityWidgets, 450);
    }

    window.addEventListener('online', () => {
        runLiveWidgetAutoUpdate(true);
    });
}

function applyGlobalStyles() {
    const currentTheme = state.designTheme || 'dark-glass';
    document.body.classList.remove('theme-liquid-glass', 'theme-frosted-glass', 'theme-dark-glass', 'theme-material3');
    document.body.classList.add(`theme-${currentTheme}`);
    document.body.classList.toggle('light-mode', state.theme === 'light');

    const m3DarkBtn = document.getElementById('m3-tone-dark-btn');
    const m3LightBtn = document.getElementById('m3-tone-light-btn');
    if (m3DarkBtn && m3LightBtn) {
        const isLight = state.theme === 'light';
        m3DarkBtn.classList.toggle('active', !isLight);
        m3LightBtn.classList.toggle('active', isLight);
    }

    const bv = (typeof state.blurValue === 'number') ? state.blurValue : 27;
    const customIsGradient = state.presetBg === 'custom' && typeof state.customBg === 'string'
        && (state.customBg.startsWith('linear-gradient') || state.customBg.startsWith('radial-gradient'));
    // Animated/smooth gradients need no blur filter; applying one to .bg-dynamic forces a
    // full-screen re-filter on every animation frame.
    const skipBgBlur = state.presetBg === '2' || customIsGradient;
    const effectiveBgBlur = (bv > 0 && !skipBgBlur) ? (isLowEndDevice ? Math.min(bv, 12) : bv) : 0;
    // If the wallpaper itself is left sharp (low/zero blur slider on a photo),
    // glass widgets need a stronger frost of their own — otherwise busy photos show
    // straight through the translucent panels. Animated/smooth gradients (skipBgBlur)
    // stay exempt: they have no sharp detail to frost and a backdrop blur over them
    // would re-blur on every animation frame.
    glassFrostNeededForSharpBg = !skipBgBlur && effectiveBgBlur < 6;
    if (dynamicBgLayer) {
        if (effectiveBgBlur > 0) {
            // Saturation is folded into the single background filter so translucent glass
            // widgets keep their rich frosted colour on top of their own per-widget frost.
            const effSat = isLowEndDevice ? 115 : 140;
            dynamicBgLayer.style.filter = `blur(${effectiveBgBlur}px) saturate(${effSat}%)`;
            dynamicBgLayer.style.transform = 'scale(1.06)';
        } else {
            dynamicBgLayer.style.filter = 'none';
            dynamicBgLayer.style.transform = 'scale(1)';
        }
    }
    // Per-widget glass frost strength: sharp wallpapers need a stronger blur, an
    // already-blurred background only a light frost. Applied by CSS to each glass
    // wrapper's own compositor-native backdrop-filter (no shared layer, no JS loop).
    document.body.classList.toggle('glass-frost-strong', glassFrostNeededForSharpBg);
    // Animated/smooth-gradient wallpapers change behind the widgets every frame (or
    // need no blurring at all): skip per-widget frost entirely there.
    document.body.classList.toggle('glass-frost-skip', skipBgBlur);
    const slider = document.getElementById('blur-slider');
    if (slider) slider.value = state.blurValue;
    const blurValLabel = document.getElementById('blur-val-label');
    if (blurValLabel) blurValLabel.textContent = `${state.blurValue}px`;

    document.querySelectorAll('.bg-thumb').forEach(t => t.style.borderColor = 'transparent');
    let activeThumb = null;
    if (state.presetBg === 'custom' && state.customBg) {
        activeThumb = Array.from(document.querySelectorAll('.bg-thumb.custom-grad-thumb'))
            .find(t => t.getAttribute('data-custom-grad') === state.customBg) || null;
    } else {
        activeThumb = document.querySelector(`.bg-thumb[data-preset="${state.presetBg}"]:not(.custom-grad-thumb)`);
    }
    if (activeThumb) activeThumb.style.borderColor = 'var(--text-primary)';

    if (state.presetBg === 'custom') {
        const bg = state.customBg || localStorage.getItem('progrid_offline_wallpaper');
        if (dynamicBgLayer && bg) {
            dynamicBgLayer.className = 'bg-layer';
            if (bg.startsWith('linear-gradient') || bg.startsWith('radial-gradient')) {
                dynamicBgLayer.style.backgroundImage = 'none';
                dynamicBgLayer.style.background = bg;
            } else {
                const matchedWp = typeof WALLPAPER_COLLECTION !== 'undefined' ? WALLPAPER_COLLECTION.find(w => w.full === bg || w.thumb === bg) : null;
                const fallbackGrad = matchedWp && matchedWp.gradient ? matchedWp.gradient : 'radial-gradient(ellipse at 50% 20%, #1a2238 0%, #080a10 100%)';
                let resolvedBg = bg;
                if (bg.startsWith('http') && typeof navigator !== 'undefined' && navigator.onLine === false) {
                    try {
                        const savedSrc = localStorage.getItem('progrid_offline_wallpaper_url');
                        const cachedData = localStorage.getItem('progrid_offline_wallpaper');
                        if (cachedData && (!savedSrc || savedSrc === bg)) resolvedBg = cachedData;
                    } catch (_) {}
                }
                dynamicBgLayer.style.background = fallbackGrad;
                dynamicBgLayer.style.backgroundImage = `url("${resolvedBg}"), ${fallbackGrad}`;
                dynamicBgLayer.style.backgroundSize = 'cover';
                dynamicBgLayer.style.backgroundPosition = 'center center';
                dynamicBgLayer.style.backgroundRepeat = 'no-repeat';
            }
        }
    } else {
        if (dynamicBgLayer) {
            dynamicBgLayer.style.backgroundImage = 'none';
            dynamicBgLayer.className = state.presetBg === '2' ? 'bg-layer bg-dynamic' : 'bg-layer';
            dynamicBgLayer.style.background = `var(--bg-preset-${state.presetBg})`;
        }
    }
    scheduleAdaptiveGlassContrast();
}

const _lumCanvasSize = 32;
let _lumCacheKey = '';
let _lumGrid = null;
let _lumLoadingKey = '';
let _lumRaf = 0;

function parseCssColors(str) {
    const out = [];
    if (!str || typeof str !== 'string') return out;
    const re = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\s*\)|#([0-9a-fA-F]{3,6})\b/g;
    let m;
    while ((m = re.exec(str)) !== null) {
        if (m[1] !== undefined) {
            out.push([Number(m[1]), Number(m[2]), Number(m[3])]);
        } else if (m[4]) {
            const h = m[4].length === 3 ? m[4].split('').map(c => c + c).join('') : m[4];
            out.push([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
        }
    }
    return out;
}

function rgbToLuminance(r, g, b) {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function buildGradientLuminanceGrid(bgStr) {
    const colors = parseCssColors(bgStr);
    if (!colors.length) return null;
    const gridData = new Float32Array(_lumCanvasSize * _lumCanvasSize);
    for (let y = 0; y < _lumCanvasSize; y++) {
        const t = y / (_lumCanvasSize - 1);
        const pos = t * (colors.length - 1);
        const i0 = Math.floor(pos);
        const i1 = Math.min(colors.length - 1, i0 + 1);
        const frac = pos - i0;
        const r = colors[i0][0] + (colors[i1][0] - colors[i0][0]) * frac;
        const g = colors[i0][1] + (colors[i1][1] - colors[i0][1]) * frac;
        const b = colors[i0][2] + (colors[i1][2] - colors[i0][2]) * frac;
        const lum = rgbToLuminance(r, g, b);
        for (let x = 0; x < _lumCanvasSize; x++) {
            gridData[y * _lumCanvasSize + x] = lum;
        }
    }
    return gridData;
}

function updateSingleWidgetAdaptiveContrast(el, rectOverride = null) {
    if (!el || !document.body) return;
    if ((state.designTheme || 'material3') !== 'frosted-glass' || !_lumGrid) {
        el.classList.remove('glass-on-light', 'glass-on-dark');
        return;
    }
    const rect = rectOverride || el.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const x0 = Math.max(0, Math.min(_lumCanvasSize - 1, Math.floor((rect.left / vw) * _lumCanvasSize)));
    const x1 = Math.max(x0, Math.min(_lumCanvasSize - 1, Math.floor((rect.right / vw) * _lumCanvasSize)));
    const y0 = Math.max(0, Math.min(_lumCanvasSize - 1, Math.floor((rect.top / vh) * _lumCanvasSize)));
    const y1 = Math.max(y0, Math.min(_lumCanvasSize - 1, Math.floor((rect.bottom / vh) * _lumCanvasSize)));
    let sum = 0;
    let count = 0;
    for (let y = y0; y <= y1; y++) {
        const row = y * _lumCanvasSize;
        for (let x = x0; x <= x1; x++) {
            sum += _lumGrid[row + x];
            count++;
        }
    }
    const avgLum = count > 0 ? sum / count : 0.2;
    const wasLight = el.classList.contains('glass-on-light');
    const isLight = wasLight ? avgLum > 0.52 : avgLum > 0.58;
    el.classList.toggle('glass-on-light', isLight);
    el.classList.toggle('glass-on-dark', !isLight);
}

function applyContrastFromGrid(lumGrid) {
    if (!document.body || (state.designTheme || 'material3') !== 'frosted-glass') {
        document.querySelectorAll('.widget-wrapper.glass-on-light, .widget-wrapper.glass-on-dark').forEach(el => {
            el.classList.remove('glass-on-light', 'glass-on-dark');
        });
        return;
    }
    const wrappers = document.querySelectorAll('.widget-wrapper');
    wrappers.forEach(el => {
        if (!lumGrid) {
            el.classList.remove('glass-on-light', 'glass-on-dark');
            return;
        }
        updateSingleWidgetAdaptiveContrast(el);
    });
}

function updateAdaptiveGlassContrast() {
    if (typeof document === 'undefined' || !dynamicBgLayer) return;
    if ((state.designTheme || 'material3') !== 'frosted-glass') {
        applyContrastFromGrid(null);
        return;
    }
    const key = `${state.presetBg || '1'}|${state.presetBg === 'custom' ? (state.customBg || '') : ''}`;
    if (key === _lumCacheKey && _lumGrid) {
        applyContrastFromGrid(_lumGrid);
        return;
    }

    const cs = window.getComputedStyle(dynamicBgLayer);
    const bgImg = cs.backgroundImage || '';
    const urlMatch = bgImg.match(/url\((["']?)(.*?)\1\)/i);
    if (urlMatch && urlMatch[2]) {
        const src = urlMatch[2];
        if (_lumLoadingKey === key) return;
        _lumLoadingKey = key;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            if (_lumLoadingKey !== key) return;
            try {
                const c = document.createElement('canvas');
                c.width = _lumCanvasSize;
                c.height = _lumCanvasSize;
                const ctx = c.getContext('2d');
                if (!ctx) throw new Error('no-ctx');
                const vw = window.innerWidth || 1;
                const vh = window.innerHeight || 1;
                const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
                const vpRatio = vw / vh;
                let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
                if (imgRatio > vpRatio) {
                    sw = sh * vpRatio;
                    sx = (img.naturalWidth - sw) / 2;
                } else {
                    sh = sw / vpRatio;
                    sy = (img.naturalHeight - sh) / 2;
                }
                ctx.drawImage(img, sx, sy, sw, sh, 0, 0, _lumCanvasSize, _lumCanvasSize);
                const pixels = ctx.getImageData(0, 0, _lumCanvasSize, _lumCanvasSize).data;
                const gridData = new Float32Array(_lumCanvasSize * _lumCanvasSize);
                for (let i = 0; i < gridData.length; i++) {
                    const p = i * 4;
                    gridData[i] = rgbToLuminance(pixels[p], pixels[p + 1], pixels[p + 2]);
                }
                _lumCacheKey = key;
                _lumGrid = gridData;
                _lumLoadingKey = '';
                applyContrastFromGrid(_lumGrid);
            } catch (_) {
                // CORS-tainted external image: fall back cleanly to gradient/theme colors
                _lumLoadingKey = '';
                const fallback = buildGradientLuminanceGrid(bgImg || cs.backgroundColor);
                _lumCacheKey = key;
                _lumGrid = fallback;
                applyContrastFromGrid(_lumGrid);
            }
        };
        img.onerror = () => {
            if (_lumLoadingKey !== key) return;
            _lumLoadingKey = '';
            _lumCacheKey = key;
            _lumGrid = buildGradientLuminanceGrid(bgImg || cs.backgroundColor);
            applyContrastFromGrid(_lumGrid);
        };
        img.src = src;
        return;
    }

    const gradGrid = buildGradientLuminanceGrid(bgImg || cs.backgroundColor || '');
    _lumCacheKey = key;
    _lumGrid = gradGrid;
    applyContrastFromGrid(_lumGrid);
}

function scheduleAdaptiveGlassContrast() {
    if (_lumRaf) cancelAnimationFrame(_lumRaf);
    _lumRaf = requestAnimationFrame(() => {
        _lumRaf = 0;
        updateAdaptiveGlassContrast();
    });
}

function ensureGridCellVisuals() {
    if (!container || container.querySelector('.grid-cell-visual')) return;
    const frag = document.createDocumentFragment();
    for (let r = 0; r < grid.rowsCount; r++) {
        for (let c = 0; c < grid.columns; c++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell-visual';
            cell.style.width = `${grid.cellW}px`;
            cell.style.height = `${grid.cellH}px`;
            cell.style.left = `${gridCellLeft(c)}px`;
            cell.style.top = `${gridCellTop(r)}px`;
            frag.appendChild(cell);
        }
    }
    container.appendChild(frag);
}

function syncWidgetDomGeometry(w, wrapper) {
    if (!w || !wrapper) return;
    const coords = grid.getRenderCoords(w);
    const prevW = Number(wrapper.dataset.w || 0);
    const prevH = Number(wrapper.dataset.h || 0);
    w.w = coords.w;
    w.h = coords.h;
    wrapper.setAttribute('data-w', coords.w);
    wrapper.setAttribute('data-h', coords.h);
    wrapper.classList.toggle('is-h1', coords.h === 1);
    wrapper.style.width = `${gridSpanW(coords.w)}px`;
    wrapper.style.height = `${gridSpanH(coords.h)}px`;
    wrapper.style.left = `${gridCellLeft(coords.x)}px`;
    wrapper.style.top = `${gridCellTop(coords.y)}px`;
    if (prevW !== coords.w || prevH !== coords.h) {
        renderSingleWidget(w, wrapper);
    }
}

function syncAllWidgetsDomWithoutRebuild() {
    if (!container) return false;
    let needsFullRebuild = false;
    const visibleIds = new Set();
    state.widgets.forEach(w => {
        if (w.isHidden) return;
        visibleIds.add(w.id);
        const el = document.getElementById(w.id);
        if (!el || !container.contains(el)) {
            needsFullRebuild = true;
            return;
        }
        syncWidgetDomGeometry(w, el);
    });
    container.querySelectorAll('.widget-wrapper').forEach(el => {
        if (el.id && !visibleIds.has(el.id)) needsFullRebuild = true;
    });
    if (needsFullRebuild) {
        renderGrid();
        return true;
    }
    return false;
}

// Shorter than the drop/settle springs: siblings must track the pointer closely
// during an active drag instead of trailing ~300ms behind it.
const DRAG_SPRING_TRANSITION = 'transform 0.18s cubic-bezier(0.22, 1.1, 0.36, 1)';
const DROP_SPRING_TRANSITION = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
const REJECT_SPRING_TRANSITION = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';

function setSiblingShift(entry, shiftX, shiftY) {
    if (!entry) return;
    const hasShift = Math.abs(shiftX) > 0.01 || Math.abs(shiftY) > 0.01;
    if (!hasShift) {
        // Zero-shift siblings were previously marked .sibling-shifting too, which froze
        // the jiggle of EVERY widget as soon as one widget was grabbed. Only actually
        // displaced siblings pause now; everyone else keeps dancing.
        clearSiblingShift(entry);
        return;
    }
    const transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
    if (entry.style.transform === transform) {
        if (!entry.classList.contains('sibling-shifting')) entry.classList.add('sibling-shifting');
        return;
    }
    if (entry.style.transition !== DRAG_SPRING_TRANSITION) entry.style.transition = DRAG_SPRING_TRANSITION;
    entry.style.transform = transform;
    // This sibling is being displaced: pause its jiggle only for the shift; class is
    // removed shortly after its shift clears.
    if (entry._shiftTimer) { clearTimeout(entry._shiftTimer); entry._shiftTimer = null; }
    entry.classList.add('sibling-shifting');
}

function clearSiblingShift(entry) {
    if (!entry) return;
    const current = entry.style.transform;
    if (!current || current === 'translate3d(0, 0, 0)' || current === 'translate3d(0px, 0px, 0px)') {
        if (entry._shiftTimer) { clearTimeout(entry._shiftTimer); entry._shiftTimer = null; }
        entry.classList.remove('sibling-shifting');
        if (entry.style.transition === DRAG_SPRING_TRANSITION) entry.style.transition = '';
        return;
    }
    if (entry.style.transition !== DRAG_SPRING_TRANSITION) entry.style.transition = DRAG_SPRING_TRANSITION;
    entry.style.transform = 'translate3d(0, 0, 0)';
    if (entry._shiftTimer) clearTimeout(entry._shiftTimer);
    entry._shiftTimer = setTimeout(() => {
        entry._shiftTimer = null;
        entry.classList.remove('sibling-shifting');
        if (entry.style.transform === 'translate3d(0, 0, 0)') {
            entry.style.transform = '';
            if (entry.style.transition === DRAG_SPRING_TRANSITION) entry.style.transition = '';
        }
    }, 200);
}

function captureInteractionVisual(el) {
    let tx = 0, ty = 0, scale = 1;
    if (el) {
        const inline = el.style.transform;
        if (inline && inline !== 'none') {
            try {
                const matrix = new DOMMatrixReadOnly(window.getComputedStyle(el).transform || inline);
                tx = matrix.m41 || 0;
                ty = matrix.m42 || 0;
                scale = matrix.a || 1;
            } catch (_) {}
        }
    }
    return {
        tx, ty, scale,
        oldLeft: el ? parseFloat(el.style.left) || 0 : 0,
        oldTop: el ? parseFloat(el.style.top) || 0 : 0
    };
}

function resetInteractionDomStyles() {
    if (container) {
        container.querySelectorAll('.widget-wrapper').forEach(wrapper => {
            wrapper.style.transition = '';
            wrapper.style.transform = '';
            if (wrapper._shiftTimer) { clearTimeout(wrapper._shiftTimer); wrapper._shiftTimer = null; }
            wrapper.classList.remove('folder-merge-glow', 'max-limit-reached', 'sibling-shifting');
        });
    }
    if (ghost) ghost.classList.remove('active', 'max-limit-reached');
}

/**
 * Fast geometry commit for a valid move/reorder/resize.
 * Keeps every widget DOM instance alive (no renderGrid rebuild), updates cell geometry
 * in place, animates the dropped widget back into its cell with a subtle spring FLIP,
 * and leaves sibling widgets settled where they already animated during the drag.
 */
function commitGridDomLayout(activeId, previousMap, activeVisual, animateActive) {
    if (!container) return true;
    const visible = (state.widgets || []).filter(w => !w.isHidden);
    const domMap = new Map();
    for (const w of visible) {
        const el = document.getElementById(w.id);
        if (!el || !container.contains(el)) {
            renderGrid();
            return true;
        }
        domMap.set(w.id, el);
    }
    const activeEl = domMap.get(activeId) || null;
    const wrappers = Array.from(container.querySelectorAll('.widget-wrapper'));

    // Freeze transitions & clear inline transforms before geometry is mutated so
    // siblings that already reached their target don't re-animate or flicker.
    wrappers.forEach(wrapper => {
        wrapper.style.transition = 'none';
        wrapper.style.transform = '';
        if (wrapper._shiftTimer) { clearTimeout(wrapper._shiftTimer); wrapper._shiftTimer = null; }
        wrapper.classList.remove('folder-merge-glow', 'sibling-shifting');
    });

    visible.forEach(w => {
        const el = domMap.get(w.id);
        const prev = previousMap ? previousMap.get(w.id) : null;
        const coords = grid.getRenderCoords(w);
        w.w = coords.w;
        w.h = coords.h;
        el.setAttribute('data-w', coords.w);
        el.setAttribute('data-h', coords.h);
        el.classList.toggle('is-h1', coords.h === 1);
        el.style.width = `${gridSpanW(coords.w)}px`;
        el.style.height = `${gridSpanH(coords.h)}px`;
        el.style.left = `${gridCellLeft(coords.x)}px`;
        el.style.top = `${gridCellTop(coords.y)}px`;
        if (prev && (prev.w !== coords.w || prev.h !== coords.h)) {
            const inst = el._widgetInstance;
            if (inst) {
                inst.config = inst.config || {};
                inst.config.w = coords.w;
                inst.config.h = coords.h;
                if (typeof inst.onResize === 'function') {
                    try { inst.onResize(coords.w, coords.h, el); } catch (err) { console.error(err); }
                } else if (typeof inst.render === 'function') {
                    // Generic dynamic-layout fallback: tear down old listeners/timers, then
                    // re-render inner markup for new cell dimensions and rebind via postRender.
                    const host = el.querySelector('.widget-content');
                    if (host) {
                        try {
                            if (typeof inst.onDestroy === 'function') inst.onDestroy(el);
                            host.innerHTML = inst.render();
                            if (typeof inst.postRender === 'function') inst.postRender(el);
                        } catch (err) { console.error(err); }
                    }
                }
            }
        }
    });

    // Commit geometry while transitions are disabled.
    void container.offsetWidth;

    wrappers.forEach(wrapper => {
        if (wrapper !== activeEl) {
            wrapper.style.transition = '';
            wrapper.style.transform = '';
        }
    });

    if (activeEl) {
        if (animateActive && activeVisual) {
            const newLeft = parseFloat(activeEl.style.left) || 0;
            const newTop = parseFloat(activeEl.style.top) || 0;
            const startX = activeVisual.oldLeft + (activeVisual.tx || 0) - newLeft;
            const startY = activeVisual.oldTop + (activeVisual.ty || 0) - newTop;
            const startScale = activeVisual.scale || 1;
            const needsFlip = Math.abs(startX) > 0.4 || Math.abs(startY) > 0.4 || Math.abs(startScale - 1) > 0.01;
            if (needsFlip) {
                activeEl.classList.add('is-settling');
                activeEl.style.transition = 'none';
                activeEl.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(${startScale})`;
                void activeEl.offsetWidth;
                requestAnimationFrame(() => {
                    activeEl.style.transition = DROP_SPRING_TRANSITION + ', box-shadow 0.24s ease';
                    activeEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
                    let done = false;
                    const finish = () => {
                        if (done) return;
                        done = true;
                        activeEl.removeEventListener('transitionend', onEnd);
                        clearTimeout(fallbackTimer);
                        activeEl.style.transition = '';
                        activeEl.style.transform = '';
                        activeEl.classList.remove('is-settling');
                    };
                    const onEnd = (ev) => {
                        if (ev.target === activeEl && ev.propertyName === 'transform') finish();
                    };
                    activeEl.addEventListener('transitionend', onEnd);
                    const fallbackTimer = setTimeout(finish, 460);
                });
            } else {
                activeEl.style.transition = '';
                activeEl.style.transform = '';
                activeEl.classList.remove('is-settling');
            }
        } else {
            activeEl.style.transition = '';
            activeEl.style.transform = '';
            activeEl.classList.remove('is-settling');
        }
    }

    grid.syncContainerDimensions();
    updateEditModeScale();
    return false;
}

function settleRejectedInteraction(el, activeVisual, wasResizing) {
    if (!el || !container) return;
    const wrappers = Array.from(container.querySelectorAll('.widget-wrapper'));
    wrappers.forEach(wrapper => {
        if (wrapper === el) return;
        if (wrapper.style.transform) clearSiblingShift(wrapper);
        wrapper.classList.remove('folder-merge-glow');
    });

    if (wasResizing) {
        const w = state.widgets.find(item => item.id === el.id);
        if (w) {
            const coords = grid.getRenderCoords(w);
            const targetW = gridSpanW(coords.w);
            const targetH = gridSpanH(coords.h);
            el.style.transition = 'width 0.3s cubic-bezier(0.22, 1.1, 0.36, 1), height 0.3s cubic-bezier(0.22, 1.1, 0.36, 1)';
            el.style.width = `${targetW}px`;
            el.style.height = `${targetH}px`;
            el.style.transform = '';
        }
    } else {
        el.style.transition = REJECT_SPRING_TRANSITION;
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }
    el.classList.add('is-settling');

    let done = false;
    const cleanup = () => {
        if (done) return;
        done = true;
        el.removeEventListener('transitionend', onEnd);
        clearTimeout(fallbackTimer);
        el.style.transition = '';
        el.style.transform = '';
        el.classList.remove('is-settling');
        wrappers.forEach(wrapper => {
            if (wrapper !== el) {
                wrapper.style.transition = '';
                wrapper.style.transform = '';
            }
        });
    };
    const onEnd = (ev) => {
        if (ev.target === el && (ev.propertyName === 'transform' || ev.propertyName === 'width' || ev.propertyName === 'height')) cleanup();
    };
    el.addEventListener('transitionend', onEnd);
    const fallbackTimer = setTimeout(cleanup, 380);

    // Subtle red pulse after the return settles.
    setTimeout(() => {
        if (state.editMode && document.body.contains(el)) {
            el.classList.remove('shake-locked');
            void el.offsetWidth;
            el.classList.add('shake-locked');
            setTimeout(() => el.classList.remove('shake-locked'), 280);
        }
    }, 390);
}

function renderGrid() {
    if (!container) return;
    const oldCols = currentColumnsCount;
    grid.updateMetrics();
    currentColumnsCount = grid.columns;

    grid.resolveAllFinalOverlaps(state.widgets, oldCols);
    
    Array.from(container.children).forEach(child => {
        if (child.id !== 'ghost-guide' && !child.classList.contains('grid-cell-visual')) {
            if (child._widgetInstance && child._widgetInstance.onDestroy) {
                try { child._widgetInstance.onDestroy(child); } catch (e) { console.error(e); }
            }
            child.remove();
        }
    });

    document.querySelectorAll('.grid-cell-visual').forEach(c => c.remove());
    if (state.editMode) ensureGridCellVisuals();

    state.widgets.forEach(w => {
        if (w.isHidden) return;
        if (window.WidgetGlobals && window.WidgetGlobals.get(w.type)) {
            createWidgetDOM(w);
        }
    });

    const hiddenPill = document.getElementById('hidden-widgets-pill');
    const hiddenCountEl = document.getElementById('hidden-widgets-count');
    const hiddenWidgets = (state.widgets || []).filter(item => item.isHidden);
    if (hiddenPill && hiddenCountEl) {
        if (state.editMode && hiddenWidgets.length > 0) {
            hiddenCountEl.textContent = `Hidden (${hiddenWidgets.length})`;
            hiddenPill.style.display = 'inline-flex';
        } else {
            hiddenPill.style.display = 'none';
        }
    }

    updateEditModeScale();
    scheduleAdaptiveGlassContrast();
}

function hexToRgba(hex, alpha = 0.1) {
    if (!hex || !hex.startsWith('#')) return `rgba(255,255,255,${alpha})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createWidgetDOM(w) {
    const coords = grid.getRenderCoords(w);
    w.h = coords.h;
    w.w = coords.w;
    const wrapper = document.createElement('div');
    wrapper.className = 'widget-wrapper';
    wrapper.id = w.id;
    wrapper.setAttribute('data-id', w.id);
    wrapper.setAttribute('data-h', coords.h);
    wrapper.setAttribute('data-w', coords.w);
    wrapper.classList.toggle('is-h1', coords.h === 1);
    wrapper.style.width = `${gridSpanW(coords.w)}px`;
    wrapper.style.height = `${gridSpanH(coords.h)}px`;
    wrapper.style.left = `${gridCellLeft(coords.x)}px`;
    wrapper.style.top = `${gridCellTop(coords.y)}px`;
    
    const currentTheme = state.designTheme || 'dark-glass';
    const isGlass = currentTheme !== 'material3';
    const isLightMode = state.theme === 'light';
    const tint = w.bg || '#ffffff';

    if (isGlass) {
        if (currentTheme === 'dark-glass') {
            wrapper.style.background = 'linear-gradient(155deg, rgba(10, 14, 22, 0.82) 0%, rgba(10, 14, 22, 0.78) 100%)';
            wrapper.style.border = '1px solid rgba(255, 255, 255, 0.14)';
            wrapper.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.10)';
        } else if (currentTheme === 'liquid-glass') {
            wrapper.style.background = isLightMode
                ? `linear-gradient(155deg, ${hexToRgba(tint, 0.74)} 0%, ${hexToRgba(tint, 0.48)} 100%)`
                : `linear-gradient(155deg, ${hexToRgba(tint, 0.17)} 0%, ${hexToRgba(tint, 0.075)} 100%)`;
            wrapper.style.border = isLightMode ? '1px solid rgba(255, 255, 255, 0.66)' : '1px solid rgba(255, 255, 255, 0.18)';
            wrapper.style.boxShadow = isLightMode
                ? '0 10px 24px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.82)'
                : '0 12px 30px rgba(0, 0, 0, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.20)';
        } else {
            // frosted-glass (default & refined) — soft iOS-inspired translucency
            wrapper.style.background = isLightMode
                ? `linear-gradient(155deg, ${hexToRgba(tint, 0.88)} 0%, ${hexToRgba(tint, 0.62)} 100%)`
                : `linear-gradient(155deg, ${hexToRgba(tint, 0.21)} 0%, ${hexToRgba(tint, 0.12)} 52%, ${hexToRgba(tint, 0.09)} 100%)`;
            wrapper.style.border = isLightMode ? '1px solid rgba(255, 255, 255, 0.64)' : '1px solid rgba(255, 255, 255, 0.17)';
            wrapper.style.boxShadow = isLightMode
                ? '0 10px 24px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.86)'
                : '0 12px 28px rgba(0, 0, 0, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.18)';
        }
        // Per-widget backdrop-filter comes from CSS on .widget-wrapper: it lives on the
        // wrapper, so the blur moves with the widget on the compositor (no lag) and
        // frosts overlapping widgets, not just the wallpaper.
    } else {
        // Solid Material 3 surface (Dark or Light) — gently lifted surfaces
        if (isLightMode) {
            wrapper.style.background = '#ffffff';
            wrapper.style.border = '1px solid rgba(15, 23, 42, 0.06)';
            wrapper.style.boxShadow = '0 8px 22px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)';
        } else {
            wrapper.style.background = (w.bg && w.bg !== '#ffffff') ? w.bg : '#242a36';
            wrapper.style.border = '1px solid rgba(255, 255, 255, 0.07)';
            wrapper.style.boxShadow = '0 8px 22px rgba(0, 0, 0, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.06)';
        }
    }

    const content = document.createElement('div');
    content.className = 'widget-content';
    const WidgetClass = window.WidgetGlobals.get(w.type);
    let instance = null;
    if (WidgetClass) {
        instance = new WidgetClass(w);
        content.innerHTML = instance.render();
    }
    wrapper.appendChild(content);

    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'resize-handle';
    wrapper.appendChild(resizeHandle);
    wrapper._widgetInstance = instance;
    container.appendChild(wrapper);

    if (instance && instance.postRender) {
        instance.postRender(wrapper);
    }
    attachInteractionEngine(wrapper, w, instance);
}

function updateEditModeScale() {
    const scaleWrapper = document.getElementById('grid-scale-wrapper');
    const container = document.getElementById('grid-container');
    const editPanel = document.getElementById('edit-panel');
    if (!scaleWrapper || !container) return;

    if (!state.editMode) {
        if (editPanel) {
            editPanel.style.removeProperty('--edit-ws-w');
            editPanel.style.removeProperty('--edit-ws-h');
        }
        // Normal mode: if the reflowed grid is taller than the viewport, fit-scale it instead of clipping.
        const appEl = document.getElementById('app-container');
        let availW = Math.max(120, (window.innerWidth || 390) - 32);
        let availH = Math.max(120, (window.innerHeight || 667) - 40);
        if (appEl) {
            const cs = window.getComputedStyle(appEl);
            const pl = parseFloat(cs.paddingLeft) || 0;
            const pr = parseFloat(cs.paddingRight) || 0;
            const pt = parseFloat(cs.paddingTop) || 0;
            const pb = parseFloat(cs.paddingBottom) || 0;
            availW = Math.max(120, appEl.clientWidth - pl - pr);
            availH = Math.max(120, appEl.clientHeight - pt - pb);
        }
        const gridW = container.offsetWidth || 1;
        const gridH = container.offsetHeight || 1;
        const fit = Math.min(1, availW / gridW, availH / gridH);
        const fromEditScale = scaleWrapper.dataset.editScaled === '1';
        delete scaleWrapper.dataset.editScaled;
        const applyNormalScale = () => {
            if (fit < 0.999) {
                scaleWrapper.style.alignItems = 'flex-start';
                scaleWrapper.style.justifyContent = 'flex-start';
                scaleWrapper.style.transformOrigin = 'top left';
                scaleWrapper.style.width = `${Math.round(gridW * fit)}px`;
                scaleWrapper.style.height = `${Math.round(gridH * fit)}px`;
                scaleWrapper.style.transform = `scale(${fit.toFixed(4)})`;
                scaleWrapper._appliedScale = fit;
            } else {
                scaleWrapper.style.alignItems = '';
                scaleWrapper.style.justifyContent = '';
                scaleWrapper.style.width = '';
                scaleWrapper.style.height = '';
                scaleWrapper.style.transformOrigin = '';
                scaleWrapper.style.transform = '';
                scaleWrapper._appliedScale = 1;
            }
        };
        if (fromEditScale) {
            applyNormalScale();
        } else {
            // Instant geometry sync (no 0.35s transform slide while density/gap is changing)
            scaleWrapper.style.transition = 'none';
            applyNormalScale();
            requestAnimationFrame(() => { scaleWrapper.style.transition = ''; });
        }
        return;
    }

    // Edit mode: restore flow sizing; edit mode scale handles both width and height fit.
    scaleWrapper.style.alignItems = '';
    scaleWrapper.style.justifyContent = '';
    scaleWrapper.style.width = '';
    scaleWrapper.style.height = '';
    scaleWrapper.style.transformOrigin = '';
    scaleWrapper.style.transition = '';
    scaleWrapper.dataset.editScaled = '1';

    const isCollapsed = editPanel && editPanel.classList.contains('collapsed');

    const isMobile = window.innerWidth < 640;
    const topMargin = isMobile ? 44 : 50;
    const bottomMargin = isCollapsed ? 76 : (isMobile ? 295 : 290);
    const availH = Math.max(160, window.innerHeight - (topMargin + bottomMargin));
    const availW = Math.max(260, window.innerWidth - (isMobile ? 20 : 36));

    const gridW = container.offsetWidth || 1;
    const gridH = container.offsetHeight || 1;

    const scaleX = availW / gridW;
    const scaleY = availH / gridH;
    // Scale slightly more compact so user has clear breathing space and full visibility above drawer
    const maxAllowedScale = isCollapsed ? 0.95 : 0.76;
    let targetScale = Math.min(scaleX, scaleY, maxAllowedScale);
    targetScale = Math.max(0.35, Math.min(maxAllowedScale, targetScale));

    scaleWrapper.style.transform = `scale(${targetScale.toFixed(3)})`;
    scaleWrapper._appliedScale = targetScale;

    if (editPanel) {
        const renderedWsW = Math.round(gridW * targetScale);
        const renderedWsH = Math.round(gridH * targetScale);
        editPanel.style.setProperty('--edit-ws-w', `${renderedWsW}px`);
        editPanel.style.setProperty('--edit-ws-h', `${renderedWsH}px`);
    }
}

function getWrapperScale() {
    const scaleWrapper = document.getElementById('grid-scale-wrapper');
    if (!scaleWrapper) return 1;
    // updateEditModeScale() records the exact scale it applied; avoid a getComputedStyle +
    // DOMMatrix parse on every gesture start.
    if (Number.isFinite(scaleWrapper._appliedScale) && scaleWrapper._appliedScale > 0) {
        return scaleWrapper._appliedScale;
    }
    const style = window.getComputedStyle(scaleWrapper);
    const transform = style.transform || style.webkitTransform;
    if (transform && transform !== 'none') {
        const matrix = new DOMMatrixReadOnly(transform);
        return matrix.a || 1;
    }
    return 1;
}

function updateGhost(pos) {
    if (!ghost) return;
    const coords = grid.getRenderCoords(pos);
    ghost.style.width = `${gridSpanW(coords.w)}px`;
    ghost.style.height = `${gridSpanH(coords.h)}px`;
    ghost.style.left = `${gridCellLeft(coords.x)}px`;
    ghost.style.top = `${gridCellTop(coords.y)}px`;
}

function checkCollisionWithDeleteZone(clientX, clientY) {
    if (!deleteZone) return false;
    const dzRect = deleteZone.getBoundingClientRect();
    const fuzz = 22;
    return (
        clientX >= (dzRect.left - fuzz) &&
        clientX <= (dzRect.right + fuzz) &&
        clientY >= (dzRect.top - fuzz) &&
        clientY <= (dzRect.bottom + fuzz)
    );
}

function attachInteractionEngine(el, w, instance) {
    let initialPointerX = 0;
    let initialPointerY = 0;
    let startW = 0, startH = 0;
    let startLeft = 0, startTop = 0;
    let dragOffsetX = 0, dragOffsetY = 0;
    let isDragging = false;
    let isResizing = false;
    let isPointerDownOnHandle = false;
    let hasMovedPastThreshold = false;
    let pointerDownTime = 0;
    let widgetLongPressTimer = null;
    let cachedScale = 1;
    let cachedDeleteZoneRect = null;
    let cachedMergeTargets = [];
    let cachedSiblingDOMs = new Map();
    let initialWidgetsStateMap = null;
    let dragLayoutCache = new Map();
    let cachedMaxDragRows = 0;
    let lastComputedDragLayout = null;
    let lastTargetCol = -1;
    let lastTargetRow = -1;
    let lastGridW = -1;
    let lastGridH = -1;
    // Always read the newest pointer position inside rAF (see onGlobalPointerMove):
    // the event that scheduled the frame can be several frames stale on slow devices.
    let latestPointerX = 0;
    let latestPointerY = 0;

    const meta = window.WidgetGlobals.getMetadata(w.type) || { minW: 1, minH: 1, maxW: 4, maxH: 4 };
    if (w.type === 'search') {
        meta.minW = 2; meta.maxH = 1; meta.minH = 1; meta.maxW = 99;
    }
    if (w.type === 'finance') {
        meta.minW = 2; meta.minH = 1;
    }
    const minW = Math.min(meta.minW || 1, grid.columns);
    const minH = meta.minH || 1;

    // Context menu / long-press handler
    el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (state.editMode) {
            openModal(w);
        } else {
            if (navigator.vibrate) try { navigator.vibrate(50); } catch(e) {}
            showWidgetQuickMenu(w, el, { x: e.clientX, y: e.clientY });
        }
    });

    const prepareInteractionContext = (pointerId) => {
        // Metrics are kept current by renderGrid / resize / density+gap changes; no need to
        // recompute & write container styles on every gesture start.
        cachedScale = getWrapperScale() || 1;
        cachedDeleteZoneRect = deleteZone ? deleteZone.getBoundingClientRect() : null;
        initialWidgetsState = state.widgets.map(item => ({
            id: item.id, type: item.type, isHidden: !!item.isHidden,
            x: item.x, y: item.y, w: item.w, h: item.h
        }));
        initialWidgetsStateMap = new Map(initialWidgetsState.map(item => [item.id, item]));
        cachedMaxDragRows = Math.max(grid.minRows, grid.calculateMaxY(initialWidgetsState));
        dragLayoutCache.clear();
        lastComputedDragLayout = null;
        lastTargetCol = -1;
        lastTargetRow = -1;
        lastGridW = -1;
        lastGridH = -1;

        startLeft = parseFloat(el.style.left) || 0;
        startTop = parseFloat(el.style.top) || 0;

        cachedSiblingDOMs.clear();
        cachedMergeTargets = [];
        document.querySelectorAll('.widget-wrapper').forEach(otherEl => {
            if (otherEl !== el) {
                cachedSiblingDOMs.set(otherEl.id, otherEl);
                if (w.type === 'shortcut') {
                    const targetWidget = state.widgets.find(item => item.id === otherEl.id);
                    if (targetWidget && (targetWidget.type === 'shortcut' || targetWidget.type === 'folder')) {
                        cachedMergeTargets.push({ id: targetWidget.id, el: otherEl, rect: otherEl.getBoundingClientRect() });
                    }
                }
            }
        });

        if (isPointerDownOnHandle) {
            startW = el.offsetWidth;
            startH = el.offsetHeight;
        } else {
            const rect = el.getBoundingClientRect();
            el._dragStartRect = rect;
            el._lastContrastTs = 0;
            dragOffsetX = (initialPointerX - rect.left) / cachedScale;
            dragOffsetY = (initialPointerY - rect.top) / cachedScale;
        }

        if (el.setPointerCapture && pointerId !== undefined) {
            try { el.setPointerCapture(pointerId); } catch (_) {}
        }
    };

    const onGlobalPointerMove = (e) => {
        if (!state.editMode) return;
        latestPointerX = e.clientX;
        latestPointerY = e.clientY;

        const moveDist = Math.hypot(e.clientX - initialPointerX, e.clientY - initialPointerY);
        if (!isDragging && !isResizing) {
            if (moveDist > 12) {
                hasMovedPastThreshold = true;
                prepareInteractionContext(e.pointerId);
                document.body.classList.add('is-interacting');
                if (isPointerDownOnHandle) {
                    isResizing = true;
                    el.classList.add('resizing');
                } else {
                    isDragging = true;
                    el.classList.add('dragging');
                }
                if (ghost) ghost.classList.add('active');
                updateGhost(w);
            } else {
                return;
            }
        }

        if (e.cancelable) e.preventDefault();
        if (rAFActive) return;
        rAFActive = true;

        requestAnimationFrame(() => {
            rAFActive = false;
            if (!isDragging && !isResizing) return;

            const scale = cachedScale || 1;
            const stepX = grid.cellW + grid.gap;
            const stepY = grid.cellH + grid.gap;

            if (isDragging) {
                const dx = (latestPointerX - initialPointerX) / scale;
                const dy = (latestPointerY - initialPointerY) / scale;
                const targetLeft = startLeft + dx;
                const targetTop = startTop + dy;

                // GPU-composited drag movement (zero layout recalculation)
                el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.02)`;

                if (_lumGrid && el._dragStartRect && (state.designTheme || 'material3') === 'frosted-glass') {
                    const now = performance.now();
                    if (now - (el._lastContrastTs || 0) >= 50) {
                        el._lastContrastTs = now;
                        const sdx = dx * scale;
                        const sdy = dy * scale;
                        const r0 = el._dragStartRect;
                        updateSingleWidgetAdaptiveContrast(el, {
                            left: r0.left + sdx,
                            right: r0.right + sdx,
                            top: r0.top + sdy,
                            bottom: r0.bottom + sdy,
                            width: r0.width,
                            height: r0.height
                        });
                    }
                }

                let isOverDelete = false;
                if (cachedDeleteZoneRect) {
                    const fuzz = 22;
                    isOverDelete = (
                        latestPointerX >= (cachedDeleteZoneRect.left - fuzz) &&
                        latestPointerX <= (cachedDeleteZoneRect.right + fuzz) &&
                        latestPointerY >= (cachedDeleteZoneRect.top - fuzz) &&
                        latestPointerY <= (cachedDeleteZoneRect.bottom + fuzz)
                    );
                }

                if (isOverDelete) {
                    if (deleteZone && !deleteZone.classList.contains('hovered')) deleteZone.classList.add('hovered');
                    if (ghost) ghost.classList.remove('active');
                    cachedSiblingDOMs.forEach((otherDOM) => clearSiblingShift(otherDOM));
                    lastComputedDragLayout = null;
                    return;
                } else {
                    if (deleteZone && deleteZone.classList.contains('hovered')) deleteZone.classList.remove('hovered');
                    if (ghost) ghost.classList.add('active');
                }

                // Snap ghost
                let targetCol = Math.round((targetLeft - (grid.offsetX || 0)) / stepX);
                let targetRow = Math.round((targetTop - (grid.offsetY || 0)) / stepY);

                const effW = Math.max(minW, Math.min(w.w, grid.columns));
                const effH = Math.max(minH, w.h);
                const maxDragRows = cachedMaxDragRows || Math.max(grid.minRows, grid.calculateMaxY(initialWidgetsState || state.widgets));

                targetCol = Math.max(0, Math.min(targetCol, grid.columns - effW));
                targetRow = Math.max(0, Math.min(targetRow, Math.max(0, maxDragRows - effH)));

                // Shortcut merge into folder (only evaluated for shortcuts using cached rects)
                potentialMergeTargetId = null;
                if (w.type === 'shortcut' && cachedMergeTargets.length > 0) {
                    for (let i = 0; i < cachedMergeTargets.length; i++) {
                        const mt = cachedMergeTargets[i];
                        if (latestPointerX > mt.rect.left && latestPointerX < mt.rect.right && latestPointerY > mt.rect.top && latestPointerY < mt.rect.bottom) {
                            potentialMergeTargetId = mt.id;
                            mt.el.classList.add('folder-merge-glow');
                        } else {
                            mt.el.classList.remove('folder-merge-glow');
                        }
                    }
                }

                // Performance & Stability guard: Only recalculate layout & restyle siblings when the snap cell changes!
                if (!potentialMergeTargetId && targetCol === lastTargetCol && targetRow === lastTargetRow) {
                    return;
                }
                lastTargetCol = targetCol;
                lastTargetRow = targetRow;

                if (!potentialMergeTargetId && initialWidgetsState) {
                    const cacheKey = `d:${targetCol}:${targetRow}:${effW}:${effH}`;
                    let layoutRes = dragLayoutCache.get(cacheKey);
                    if (!layoutRes) {
                        layoutRes = grid.computeLiveDragLayout(w.id, targetCol, targetRow, effW, effH, initialWidgetsState);
                        dragLayoutCache.set(cacheKey, layoutRes);
                    }
                    updateGhost({ id: w.id, x: targetCol, y: targetRow, w: effW, h: effH });

                    if (layoutRes.valid) {
                        if (el.classList.contains('max-limit-reached')) el.classList.remove('max-limit-reached');
                        if (ghost) ghost.classList.remove('max-limit-reached');
                        layoutRes.widgets.forEach(lw => {
                            if (lw.id !== w.id && !lw.isHidden) {
                                const entry = cachedSiblingDOMs.get(lw.id);
                                if (entry) {
                                    const orig = initialWidgetsStateMap.get(lw.id);
                                    if (orig) {
                                        const shiftX = (lw.x - orig.x) * stepX;
                                        const shiftY = (lw.y - orig.y) * stepY;
                                        setSiblingShift(entry, shiftX, shiftY);
                                    }
                                }
                            }
                        });
                    } else {
                        // Insufficient space -> red warning frame & keep siblings anchored in place
                        if (!el.classList.contains('max-limit-reached')) el.classList.add('max-limit-reached');
                        if (ghost) ghost.classList.add('max-limit-reached');
                        cachedSiblingDOMs.forEach((otherDOM) => clearSiblingShift(otherDOM));
                    }
                    lastComputedDragLayout = layoutRes;
                } else {
                    if (el.classList.contains('max-limit-reached')) el.classList.remove('max-limit-reached');
                    if (ghost) ghost.classList.remove('max-limit-reached');
                    updateGhost({ id: w.id, x: targetCol, y: targetRow, w: effW, h: effH });
                }
            } else if (isResizing) {
                const deltaX = (latestPointerX - initialPointerX) / scale;
                const deltaY = (latestPointerY - initialPointerY) / scale;

                let rawW = startW + deltaX;
                let rawH = startH + deltaY;

                el.style.width = `${Math.max(50, rawW)}px`;
                el.style.height = `${Math.max(50, rawH)}px`;

                let maxAllowedW = w.type === 'search' ? (grid.columns - w.x) : Math.min(meta.maxW || 4, grid.columns - w.x);
                let maxAllowedH = Math.max(minH, meta.maxH || 4);

                // Inverse of n*cell+(n-1)*gap = n*step-gap. (raw-gap)/step undercounts
                // by one cell whenever cell <= ~2*gap (dense/compact or L gap), which
                // made purely vertical resizes also shrink width (e.g. calendar -> 1x1).
                let gridW = Math.max(minW, Math.min(maxAllowedW, Math.round((rawW + grid.gap) / stepX)));
                let gridH = Math.max(minH, Math.min(maxAllowedH, Math.round((rawH + grid.gap) / stepY)));
                if (w.type === 'calendar' && gridH >= 2 && gridW < 2 && grid.columns >= 2) {
                    gridW = 2;
                }

                // Check if user is attempting to resize past boundary limits -> activate red pulse
                const atWidthLimit = (rawW > (maxAllowedW * stepX - grid.gap + 2));
                const atHeightLimit = (rawH > (maxAllowedH * stepY - grid.gap + 2));
                const isAtLimit = atWidthLimit || atHeightLimit;

                if (isAtLimit) {
                    el.classList.add('max-limit-reached');
                    if (ghost) ghost.classList.add('max-limit-reached');
                } else {
                    el.classList.remove('max-limit-reached');
                    if (ghost) ghost.classList.remove('max-limit-reached');
                }

                if (gridW === lastGridW && gridH === lastGridH) {
                    return;
                }
                lastGridW = gridW;
                lastGridH = gridH;

                updateGhost({ id: w.id, x: w.x, y: w.y, w: gridW, h: gridH });

                if (initialWidgetsState) {
                    const cacheKey = `r:${w.x}:${w.y}:${gridW}:${gridH}`;
                    let layoutRes = dragLayoutCache.get(cacheKey);
                    if (!layoutRes) {
                        layoutRes = grid.computeLiveDragLayout(w.id, w.x, w.y, gridW, gridH, initialWidgetsState);
                        dragLayoutCache.set(cacheKey, layoutRes);
                    }
                    if (!layoutRes.valid) {
                        el.classList.add('max-limit-reached');
                        if (ghost) ghost.classList.add('max-limit-reached');
                        cachedSiblingDOMs.forEach((otherDOM) => clearSiblingShift(otherDOM));
                    } else {
                        if (!isAtLimit) {
                            if (el.classList.contains('max-limit-reached')) el.classList.remove('max-limit-reached');
                            if (ghost) ghost.classList.remove('max-limit-reached');
                        }
                        layoutRes.widgets.forEach(lw => {
                            if (lw.id !== w.id && !lw.isHidden) {
                                const entry = cachedSiblingDOMs.get(lw.id);
                                if (entry) {
                                    const orig = initialWidgetsStateMap.get(lw.id);
                                    if (orig) {
                                        const shiftX = (lw.x - orig.x) * stepX;
                                        const shiftY = (lw.y - orig.y) * stepY;
                                        setSiblingShift(entry, shiftX, shiftY);
                                    }
                                }
                            }
                        });
                    }
                    lastComputedDragLayout = layoutRes;
                }
            }
        });
    };

    const onGlobalPointerUp = (e) => {
        window.removeEventListener('pointermove', onGlobalPointerMove);
        window.removeEventListener('pointerup', onGlobalPointerUp);
        window.removeEventListener('pointercancel', onGlobalPointerUp);
        window.removeEventListener('blur', onGlobalPointerUp);

        if (e && e.pointerId !== undefined && el.releasePointerCapture) {
            try {
                if (!el.hasPointerCapture || el.hasPointerCapture(e.pointerId)) {
                    el.releasePointerCapture(e.pointerId);
                }
            } catch (_) {}
        }

        document.body.classList.remove('is-interacting');
        if (widgetLongPressTimer) clearTimeout(widgetLongPressTimer);
        const tappedResizeHandle = isPointerDownOnHandle;
        isPointerDownOnHandle = false;
        if (!state.editMode) return;

        const duration = Date.now() - pointerDownTime;
        const wasTap = e.type !== 'pointercancel' && !hasMovedPastThreshold && !isDragging && !isResizing && !tappedResizeHandle && duration < 450;
        const wasDragging = isDragging;
        const wasResizing = isResizing;
        const activeVisual = captureInteractionVisual(el);
        const prevMap = initialWidgetsStateMap
            ? new Map(Array.from(initialWidgetsStateMap, ([id, item]) => [id, { x: item.x, y: item.y, w: item.w, h: item.h }]))
            : new Map((initialWidgetsState || []).map(item => [item.id, { x: item.x, y: item.y, w: item.w, h: item.h }]));
        const stateWidgetMap = new Map((state.widgets || []).map(item => [item.id, item]));
        initialWidgetsStateMap = null;
        dragLayoutCache.clear();
        const overDeleteZone = !!(deleteZone && deleteZone.classList.contains('hovered'));
        const mergeTargetId = potentialMergeTargetId;
        potentialMergeTargetId = null;

        isDragging = false;
        isResizing = false;
        cachedSiblingDOMs.clear();
        cachedMergeTargets = [];
        cachedMaxDragRows = 0;
        if (deleteZone) deleteZone.classList.remove('hovered');
        if (ghost) ghost.classList.remove('active', 'max-limit-reached');
        el.classList.remove('dragging', 'resizing', 'burn-effect', 'max-limit-reached');

        if (wasTap) {
            initialWidgetsState = null;
            if (Date.now() - (window.__lastDragEndTime || 0) > 120) {
                openModal(w);
            }
            return;
        }

        window.__lastDragEndTime = Date.now();

        if (overDeleteZone) {
            resetInteractionDomStyles();
            state.widgets = state.widgets.filter(item => item.id !== w.id);
            StorageEngine.save(state);
            initialWidgetsState = null;
            renderGrid();
            return;
        }

        if (mergeTargetId) {
            const target = state.widgets.find(item => item.id === mergeTargetId);
            if (target) {
                if (target.type === 'shortcut') {
                    const targetTitle = target.title || 'Link';
                    target.type = 'folder';
                    target.w = 2; target.h = 2;
                    target.title = "Folder";
                    target.children = [
                        { id: `ch-${Date.now()}-1`, type: 'shortcut', title: targetTitle, url: target.url, icon: target.icon || '', shape: target.shape || '20px', iconBg: target.iconBg || 'transparent' },
                        { id: `ch-${Date.now()}-2`, type: 'shortcut', title: w.title || 'Link', url: w.url, icon: w.icon || '', shape: w.shape || '20px', iconBg: w.iconBg || 'transparent' }
                    ];
                } else if (target.type === 'folder') {
                    if (!target.children) target.children = [];
                    target.children.push({
                        id: `ch-${Date.now()}`, type: 'shortcut', title: w.title || 'Link', url: w.url, icon: w.icon || '', shape: w.shape || '20px', iconBg: w.iconBg || 'transparent'
                    });
                }
                state.widgets = state.widgets.filter(item => item.id !== w.id);
                grid.resolveAllFinalOverlaps(state.widgets);
                grid.captureIdealLayouts(state.widgets, grid.columns);
                StorageEngine.save(state);
                resetInteractionDomStyles();
                initialWidgetsState = null;
                renderGrid();
                return;
            }
        }

        const stepX = grid.cellW + grid.gap;
        const stepY = grid.cellH + grid.gap;
        let rejectedMove = e.type === 'pointercancel' && (wasDragging || wasResizing);
        if (wasDragging) {
            if (lastComputedDragLayout && lastComputedDragLayout.valid === false) {
                rejectedMove = true;
            } else if (lastComputedDragLayout && lastComputedDragLayout.widgets) {
                lastComputedDragLayout.widgets.forEach(lw => {
                    const target = stateWidgetMap.get(lw.id);
                    if (target) {
                        target.x = lw.x;
                        target.y = lw.y;
                        target.w = lw.w;
                        target.h = lw.h;
                    }
                });
                grid.rows = Math.max(grid.minRows, grid.calculateMaxY(state.widgets));
                grid.syncContainerDimensions();
            } else if (ghost) {
                const finalCol = Math.round((parseFloat(ghost.style.left) - (grid.offsetX || 0)) / stepX);
                const finalRow = Math.round((parseFloat(ghost.style.top) - (grid.offsetY || 0)) / stepY);
                const maxDragRows = Math.max(grid.minRows, grid.calculateMaxY(state.widgets));
                const candX = Math.max(0, Math.min(finalCol, grid.columns - w.w));
                const candY = Math.max(0, Math.min(finalRow, Math.max(0, maxDragRows - w.h)));
                const res = grid.computeLiveDragLayout(w.id, candX, candY, w.w, w.h, state.widgets);
                if (res.valid) {
                    res.widgets.forEach(lw => {
                        const target = stateWidgetMap.get(lw.id);
                        if (target) { target.x = lw.x; target.y = lw.y; target.w = lw.w; target.h = lw.h; }
                    });
                } else {
                    rejectedMove = true;
                }
            }
            lastComputedDragLayout = null;
            lastTargetCol = -1;
            lastTargetRow = -1;
        } else if (wasResizing) {
            el.classList.remove('max-limit-reached');
            if (lastComputedDragLayout && lastComputedDragLayout.valid === false) {
                rejectedMove = true;
            } else if (lastComputedDragLayout && lastComputedDragLayout.widgets) {
                lastComputedDragLayout.widgets.forEach(lw => {
                    const target = stateWidgetMap.get(lw.id);
                    if (target) {
                        target.x = lw.x;
                        target.y = lw.y;
                        target.w = lw.w;
                        target.h = lw.h;
                    }
                });
                grid.rows = Math.max(grid.minRows, grid.calculateMaxY(state.widgets));
                grid.syncContainerDimensions();
            } else if (ghost) {
                const finalW = Math.round((parseFloat(ghost.style.width) + grid.gap) / stepX);
                const finalH = Math.round((parseFloat(ghost.style.height) + grid.gap) / stepY);
                let maxAllowedW = w.type === 'search' ? (grid.columns - w.x) : Math.min(meta.maxW || 4, grid.columns - w.x);
                let maxAllowedH = Math.max(minH, meta.maxH || 4);
                const nextW = Math.max(minW, Math.min(maxAllowedW, finalW));
                const nextH = Math.max(minH, Math.min(maxAllowedH, finalH));
                const res = grid.computeLiveDragLayout(w.id, w.x, w.y, nextW, nextH, state.widgets);
                if (res.valid) {
                    res.widgets.forEach(lw => {
                        const target = stateWidgetMap.get(lw.id);
                        if (target) { target.x = lw.x; target.y = lw.y; target.w = lw.w; target.h = lw.h; }
                    });
                } else {
                    rejectedMove = true;
                }
            }
            lastComputedDragLayout = null;
            lastGridW = -1;
            lastGridH = -1;
        }

        if (rejectedMove && initialWidgetsState) {
            initialWidgetsState.forEach(orig => {
                const target = stateWidgetMap.get(orig.id);
                if (target) { target.x = orig.x; target.y = orig.y; target.w = orig.w; target.h = orig.h; }
            });
            initialWidgetsState = null;
            settleRejectedInteraction(el, activeVisual, wasResizing);
            if (window.showToast) window.showToast('Not enough space here — layout kept intact');
            if (navigator.vibrate) try { navigator.vibrate([25, 40, 25]); } catch (_) {}
            return;
        }

        initialWidgetsState = null;
        grid.resolveAllFinalOverlaps(state.widgets);
        grid.captureIdealLayouts(state.widgets, grid.columns);
        StorageEngine.save(state);

        // Commit geometry in-place with FLIP settle instead of rebuilding the whole grid.
        commitGridDomLayout(w.id, prevMap, activeVisual, wasDragging || wasResizing);
    };

    el.addEventListener('pointerdown', (e) => {
        if (e.button === 2) return;
        initialPointerX = e.clientX;
        initialPointerY = e.clientY;
        hasMovedPastThreshold = false;
        isDragging = false;
        isResizing = false;
        pointerDownTime = Date.now();

        if (!state.editMode) {
            // In normal mode, global sensor handles long-press hold anywhere
            return;
        }

        isPointerDownOnHandle = !!(e.target && e.target.classList.contains('resize-handle'));

        window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
        window.addEventListener('pointerup', onGlobalPointerUp);
        window.addEventListener('pointercancel', onGlobalPointerUp);
        window.addEventListener('blur', onGlobalPointerUp);

        e.stopPropagation();
    });
}

let suppressNextClick = false;
let globalLongPressTimer = null;
let longPressStartX = 0;
let longPressStartY = 0;
let longPressTarget = null;
let isTrackingLongPress = false;
let lastNavResumeTime = 0;

function isEdgeGestureZone(clientX, clientY) {
    const vw = window.innerWidth || document.documentElement.clientWidth || 375;
    const vh = window.innerHeight || document.documentElement.clientHeight || 667;
    return clientX <= 28 || clientX >= (vw - 28) || clientY >= (vh - 18);
}

function isInteractiveModalOrInput(target) {
    if (!target || !target.closest) return false;
    if (
        target.closest('#edit-panel') ||
        target.closest('#modal-overlay') ||
        target.closest('#about-modal') ||
        target.closest('#widget-info-modal') ||
        target.closest('#custom-gradient-modal') ||
        target.closest('#skin-backup-modal') ||
        target.closest('#folder-overlay-view') ||
        target.closest('#widget-quick-menu') ||
        target.closest('#pwa-install-modal') ||
        target.closest('#done-btn') ||
        target.closest('.search-dropdown-menu') ||
        target.closest('.search-form') ||
        target.closest('input, textarea, select, [contenteditable="true"]')
    ) {
        return true;
    }
    // Only block buttons/links that live OUTSIDE grid widgets (e.g. page controls);
    // widgets themselves use <a> and <button> (shortcuts, folders, etc.) and must still
    // support long-press to open Quick Actions / Edit Mode.
    if (!target.closest('.widget-wrapper') && target.closest('form, button, a, label, [role="button"]')) {
        return true;
    }
    return false;
}

let activeMovePointerHandler = null;
let activeMoveTouchHandler = null;

function detachLongPressMoveListeners() {
    if (activeMovePointerHandler) {
        window.removeEventListener('pointermove', activeMovePointerHandler);
        activeMovePointerHandler = null;
    }
    if (activeMoveTouchHandler) {
        window.removeEventListener('touchmove', activeMoveTouchHandler);
        activeMoveTouchHandler = null;
    }
}

function cancelGlobalLongPress() {
    if (globalLongPressTimer) {
        clearTimeout(globalLongPressTimer);
        globalLongPressTimer = null;
    }
    isTrackingLongPress = false;
    longPressTarget = null;
    detachLongPressMoveListeners();
}

function handleLongPressTrigger(clientX, clientY, target) {
    cancelGlobalLongPress();
    if (state.editMode) return;
    if (document.hidden) return;
    if (Date.now() - lastNavResumeTime < 500) return;
    if (isEdgeGestureZone(clientX, clientY)) return;
    if (isInteractiveModalOrInput(target)) return;

    suppressNextClick = true;
    setTimeout(() => {
        suppressNextClick = false;
    }, 450);

    const widgetWrapper = target ? target.closest('.widget-wrapper') : null;
    if (widgetWrapper) {
        // Holding down on a widget opens the Quick Actions Menu (Move & Resize, Edit, Info, Delete)
        const widgetId = widgetWrapper.id || widgetWrapper.getAttribute('data-id');
        const w = state.widgets.find(item => item.id === widgetId);
        if (w) {
            if (navigator.vibrate) {
                try { navigator.vibrate(50); } catch (e) {}
            }
            showWidgetQuickMenu(w, widgetWrapper, { x: clientX, y: clientY });
            return;
        }
    }

    // Holding down on background opens Edit Mode directly
    if (navigator.vibrate) {
        try { navigator.vibrate([40, 30, 40]); } catch (e) {}
    }
    window.toggleEditMode(true);
}

function setupGlobalLongPressSensor() {
    // 1. Suppress trailing click on the held widget after long-press hold release
    window.addEventListener('click', (e) => {
        if (suppressNextClick) {
            if (e.target && e.target.closest('#widget-quick-menu, #edit-panel, .modal-card')) {
                suppressNextClick = false;
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            suppressNextClick = false;
        }
    }, true);

    // 2. Core long-press start and move handlers
    const onMove = (clientX, clientY) => {
        if (!isTrackingLongPress || state.editMode) return;
        const dist = Math.hypot(clientX - longPressStartX, clientY - longPressStartY);
        if (dist > 14) {
            cancelGlobalLongPress();
        }
    };

    const onStart = (clientX, clientY, target) => {
        if (state.editMode) return;
        if (document.hidden) return;
        if (Date.now() - lastNavResumeTime < 350) return;
        if (isEdgeGestureZone(clientX, clientY)) {
            cancelGlobalLongPress();
            return;
        }
        if (isInteractiveModalOrInput(target)) {
            cancelGlobalLongPress();
            return;
        }

        longPressStartX = clientX;
        longPressStartY = clientY;
        longPressTarget = target;
        isTrackingLongPress = true;

        // Dynamically listen to moves ONLY while tracking a potential long-press hold
        if (!activeMovePointerHandler) {
            activeMovePointerHandler = (e) => {
                if (e.pointerType === 'touch') return;
                onMove(e.clientX, e.clientY);
            };
            window.addEventListener('pointermove', activeMovePointerHandler, { passive: true });
        }
        if (!activeMoveTouchHandler) {
            activeMoveTouchHandler = (e) => {
                if (e.touches && e.touches[0]) {
                    onMove(e.touches[0].clientX, e.touches[0].clientY);
                }
            };
            window.addEventListener('touchmove', activeMoveTouchHandler, { passive: true });
        }

        if (globalLongPressTimer) clearTimeout(globalLongPressTimer);
        globalLongPressTimer = setTimeout(() => {
            if (isTrackingLongPress && !state.editMode && !document.hidden) {
                handleLongPressTrigger(longPressStartX, longPressStartY, longPressTarget);
            }
        }, 400);
    };

    // Pointer events (Desktop mouse only - touch is handled cleanly by touchstart)
    window.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        onStart(e.clientX, e.clientY, e.target);
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'touch') return;
        cancelGlobalLongPress();
    }, { passive: true });
    window.addEventListener('pointercancel', cancelGlobalLongPress, { passive: true });

    // Touch events for mobile browsers (with zero touch/pointer duplicate conflicts)
    window.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
            onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
        } else {
            cancelGlobalLongPress();
        }
    }, { passive: true });

    window.addEventListener('touchend', cancelGlobalLongPress, { passive: true });
    window.addEventListener('touchcancel', cancelGlobalLongPress, { passive: true });

    // Cancel pending holds immediately on scrolls, keyboard/input focus, navigation or edge-swipe transitions
    window.addEventListener('scroll', cancelGlobalLongPress, { passive: true, capture: true });
    window.addEventListener('wheel', cancelGlobalLongPress, { passive: true });
    window.addEventListener('blur', cancelGlobalLongPress);
    window.addEventListener('pagehide', () => {
        cancelGlobalLongPress();
        suppressNextClick = false;
        window.__progridCalCleanup?.();
        if (window.StorageEngine?.flush) StorageEngine.flush();
    });
    window.addEventListener('pageshow', (e) => {
        lastNavResumeTime = Date.now();
        cancelGlobalLongPress();
        suppressNextClick = false;
        if (e && e.persisted && state.editMode) {
            window.toggleEditMode(false);
        }
    });
    // PWA standalone: intercept back button with a confirmation dialog.
    // We push a history entry on boot so the back button never goes straight to about:blank.
    let pwaExitConfirmShowing = false;
    let pwaExitConfirmListenersAttached = false;

    const showPWAExitConfirm = () => {
        pwaExitConfirmShowing = true;
        const el = document.getElementById('pwa-exit-confirm');
        if (!el) return;
        // Push a state so the dialog itself becomes a history slot (cancels the back)
        history.pushState({pwaConfirmOpen: true}, '');
        el.style.display = 'flex';
        requestAnimationFrame(() => {
            if (!pwaExitConfirmShowing) return;
            el.classList.add('active');
        });
        // Re-attach button listeners in case they were removed
        const cancelBtn = document.getElementById('pwa-exit-cancel');
        const confirmBtn = document.getElementById('pwa-exit-confirm-btn');
        if (cancelBtn) {
            cancelBtn.onclick = () => {
                pwaExitConfirmShowing = false;
                el.classList.remove('active');
                // Pop our dialog-state back (keeps us alive)
                history.back();
                setTimeout(() => { el.style.display = 'none'; el.classList.remove('active'); }, 180);
            };
        }
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                pwaExitConfirmShowing = false;
                el.classList.remove('active');
                setTimeout(() => { el.style.display = 'none'; el.classList.remove('active'); }, 180);
                // Pop our entry so the next back closes the app
                history.back();
                setTimeout(() => {
                    if (window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: minimal-ui)').matches) {
                        // PWA: close the standalone window
                        window.close();
                        setTimeout(() => {
                            // If close() failed (popup/permission), fall back to navigating away
                            location.href = 'about:blank';
                        }, 100);
                    } else {
                        // Browser tab: just stay
                        history.pushState(null, '');
                    }
                }, 80);
            };
        }
    };

    const hidePWAExitConfirm = () => {
        if (!pwaExitConfirmShowing) return;
        pwaExitConfirmShowing = false;
        const el = document.getElementById('pwa-exit-confirm');
        if (el) { el.classList.remove('active'); setTimeout(() => { el.style.display = 'none'; el.classList.remove('active'); }, 180); }
    };

    // On boot: push an initial history entry so the first back-press is intercepted
    if (window.history.pushState) {
        history.pushState(null, '');
    }

    window.addEventListener('popstate', (e) => {
        lastNavResumeTime = Date.now();
        cancelGlobalLongPress();
        suppressNextClick = false;

        // Don't show exit confirm if another state (like our dialog) is being popped
        if (e.state && e.state.pwaConfirmOpen) return;

        // Close edit mode on back
        if (state.editMode) {
            window.toggleEditMode(false);
            history.pushState(null, '');
            return;
        }

        // Close any open widget modal before showing exit confirm.
        // Use a broad scan: any fixed/absolute overlay with is-open / active / display:flex
        const openOverlay = [
            document.querySelector('.sb-modal-overlay.is-open'),
            document.getElementById('wtr-detail-modal'),
            document.querySelector('.cal-modal-overlay'),
            document.querySelector('.news-modal-overlay'),
            document.querySelector('.pomo-m3-overlay.active'),
            document.querySelector('[id$="-modal"][style*="display: flex"]'),
            document.querySelector('[class*="modal-overlay"][class*="is-open"]'),
        ].find(Boolean);
        if (openOverlay) {
            try {
                // Try widget instance close first (sober)
                if (openOverlay._widgetInstance) openOverlay._widgetInstance.closeModal(true);
                // Then brute-force close based on element type
                else if (openOverlay.id && openOverlay.id.includes('modal')) openOverlay.remove();
                else if (openOverlay.classList) {
                    if (openOverlay.classList.contains('is-open')) openOverlay.classList.remove('is-open');
                    if (openOverlay.classList.contains('active')) openOverlay.classList.remove('active');
                    setTimeout(() => { if (openOverlay.isConnected) openOverlay.remove(); }, 200);
                }
            } catch (_) {}
            history.pushState(null, '');
            return;
        }
        const folderOv = document.getElementById('folder-overlay-view');
        if (folderOv && folderOv.classList.contains('active')) {
            window.closeFolderPopup();
            history.pushState(null, '');
            return;
        }
        const aboutModal = document.getElementById('about-modal');
        if (aboutModal && aboutModal.style.display === 'flex') {
            aboutModal.style.display = 'none';
            history.pushState(null, '');
            return;
        }
        const skinBackup = document.getElementById('skin-backup-modal');
        if (skinBackup && skinBackup.style.display === 'flex') {
            skinBackup.style.display = 'none';
            history.pushState(null, '');
            return;
        }
        const skinPlus = document.getElementById('skin-plus-modal');
        if (skinPlus && skinPlus.style.display === 'flex') {
            skinPlus.style.display = 'none';
            history.pushState(null, '');
            return;
        }
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay && modalOverlay.style.display === 'flex') {
            modalOverlay.style.display = 'none';
            history.pushState(null, '');
            return;
        }
        const infoModal = document.getElementById('widget-info-modal');
        if (infoModal && infoModal.classList.contains('active')) {
            try { closeWidgetInfo(); } catch (_) { infoModal.classList.remove('active'); infoModal.style.display = 'none'; }
            history.pushState(null, '');
            return;
        }
        const quickMenu = document.getElementById('widget-quick-menu');
        if (quickMenu && quickMenu.style.display === 'flex') {
            quickMenu.style.display = 'none';
            history.pushState(null, '');
            return;
        }
        const pwaInstallModal = document.getElementById('pwa-install-modal');
        if (pwaInstallModal && pwaInstallModal.style.display === 'flex') {
            pwaInstallModal.style.display = 'none';
            history.pushState(null, '');
            return;
        }

        // Nothing open: show exit confirmation
        showPWAExitConfirm();
    });
    document.addEventListener('visibilitychange', () => {
        cancelGlobalLongPress();
        if (!document.hidden) {
            lastNavResumeTime = Date.now();
        }
    });
    document.addEventListener('focusin', cancelGlobalLongPress, true);
    document.addEventListener('submit', cancelGlobalLongPress, true);

    // Native contextmenu event (Android long-press / desktop right click)
    window.addEventListener('contextmenu', (e) => {
        if (isInteractiveModalOrInput(e.target) || isEdgeGestureZone(e.clientX, e.clientY)) return;
        if (Date.now() - lastNavResumeTime < 500 || document.hidden) return;
        e.preventDefault();
        if (state.editMode) return;
        e.stopPropagation();
        handleLongPressTrigger(e.clientX, e.clientY, e.target);
    }, true);
}

function updateColorUI(target, color) {
    document.querySelectorAll(`.color-swatch-btn[data-target="${target}"]`).forEach(b => b.classList.remove('active'));
    const pickerWrapper = document.querySelector(`.color-picker-wrapper[data-target="${target}"]`);
    if (pickerWrapper) pickerWrapper.classList.remove('active');

    const predefinedBtn = document.querySelector(`.color-swatch-btn[data-target="${target}"][data-color="${color}"]`);
    if (predefinedBtn) {
        predefinedBtn.classList.add('active');
    } else if (pickerWrapper && color !== 'transparent') {
        pickerWrapper.classList.add('active');
        pickerWrapper.querySelector('input').value = color;
    }
}

let isInputActive = false;
let activeKeyboardWrapper = null;
let lockedAppHeight = null;
let kbFocusOutTimer = null;
let kbUnlockTimer = null;
let kbReturnCleanupTimer = null;
let keyboardClosingGuardUntil = 0;
let lastStableWindowWidth = typeof window !== 'undefined' ? window.innerWidth : 375;
let baseViewportHeight = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || window.innerHeight;

function lockGridContainerForKeyboard() {
    const appEl = document.getElementById('app-container');
    if (appEl && !lockedAppHeight) {
        lockedAppHeight = `${Math.max(appEl.offsetHeight, baseViewportHeight)}px`;
        appEl.style.height = lockedAppHeight;
        appEl.style.minHeight = lockedAppHeight;
    }
    // Keep background layer completely untouched by keyboard height shifts
    const bgEl = document.getElementById('dynamic-bg-layer');
    if (bgEl && !bgEl.dataset.kbLocked) {
        bgEl.dataset.kbLocked = '1';
        bgEl.style.bottom = 'auto';
        bgEl.style.height = `${Math.max(baseViewportHeight, window.innerHeight, document.documentElement.clientHeight) + 48}px`;
    }
}

function unlockGridContainerForKeyboard() {
    const appEl = document.getElementById('app-container');
    const bgEl = document.getElementById('dynamic-bg-layer');
    if (appEl && lockedAppHeight) {
        appEl.style.height = '';
        appEl.style.minHeight = '';
        lockedAppHeight = null;
    }
    if (bgEl && bgEl.dataset.kbLocked) {
        delete bgEl.dataset.kbLocked;
        bgEl.style.bottom = '';
        bgEl.style.height = '';
    }
}

function resetKeyboardContainerScroll() {
    if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
    }
    const appEl = document.getElementById('app-container');
    if (appEl && appEl.scrollTop !== 0) appEl.scrollTop = 0;
    const scaleEl = document.getElementById('grid-scale-wrapper');
    if (scaleEl && scaleEl.scrollTop !== 0) scaleEl.scrollTop = 0;
}

function notifyKeyboardLayout(detail) {
    try {
        window.dispatchEvent(new CustomEvent('progrid:keyboardlayout', { detail }));
    } catch (e) {}
}

function updateKeyboardWidgetLift() {
    if (!activeKeyboardWrapper) return;
    resetKeyboardContainerScroll();
    const vv = window.visualViewport;
    const vh = vv ? vv.height : window.innerHeight;
    const vTop = vv ? vv.offsetTop : 0;
    const refFullHeight = Math.max(baseViewportHeight, window.innerHeight, document.documentElement.clientHeight);
    const keyboardHeight = refFullHeight - vh;
    const keyboardOpen = keyboardHeight > 90;
    document.documentElement.dataset.keyboardOpen = keyboardOpen ? '1' : '0';

    const clearLiftedSoon = () => {
        if (!activeKeyboardWrapper.classList.contains('widget-keyboard-lifted')) return;
        activeKeyboardWrapper.style.transform = 'translate3d(0, 0, 0)';
        if (kbReturnCleanupTimer) clearTimeout(kbReturnCleanupTimer);
        kbReturnCleanupTimer = setTimeout(() => {
            kbReturnCleanupTimer = null;
            if (activeKeyboardWrapper
                && activeKeyboardWrapper.classList.contains('widget-keyboard-lifted')
                && document.documentElement.dataset.keyboardOpen !== '1') {
                activeKeyboardWrapper.classList.remove('widget-keyboard-lifted');
                activeKeyboardWrapper.style.transform = '';
            }
        }, 260);
    };

    if (!keyboardOpen) {
        clearLiftedSoon();
        notifyKeyboardLayout({ keyboardOpen: false, lifted: false, vh, vTop });
        return;
    }

    if (kbReturnCleanupTimer) {
        clearTimeout(kbReturnCleanupTimer);
        kbReturnCleanupTimer = null;
    }

    const gridEl = document.getElementById('grid-container');
    const gridTop = gridEl ? gridEl.getBoundingClientRect().top : 0;
    const wrapperScale = getWrapperScale() || 1;
    const naturalTop = gridTop + activeKeyboardWrapper.offsetTop * wrapperScale;
    const naturalBottom = naturalTop + activeKeyboardWrapper.offsetHeight * wrapperScale;
    const safeVisibleBottom = vTop + vh - 14;

    if (naturalBottom > safeVisibleBottom) {
        const neededShift = -(naturalBottom - safeVisibleBottom);
        const minShift = -(naturalTop - (vTop + 12));
        const finalShift = Math.round(Math.min(0, Math.max(minShift, neededShift)) / wrapperScale);
        activeKeyboardWrapper.classList.add('widget-keyboard-lifted');
        activeKeyboardWrapper.style.transform = `translate3d(0, ${finalShift}px, 0)`;
        notifyKeyboardLayout({ keyboardOpen: true, lifted: true, vh, vTop });
        setTimeout(() => notifyKeyboardLayout({ keyboardOpen: true, lifted: true, vh, vTop }), 220);
    } else {
        clearLiftedSoon();
        notifyKeyboardLayout({ keyboardOpen: true, lifted: false, vh, vTop });
    }
}

function resetKeyboardWidgetLift() {
    document.documentElement.dataset.keyboardOpen = '0';
    if (!activeKeyboardWrapper) return;
    const wrapperToSettle = activeKeyboardWrapper;
    activeKeyboardWrapper = null;

    if (kbReturnCleanupTimer) clearTimeout(kbReturnCleanupTimer);
    if (wrapperToSettle.classList.contains('widget-keyboard-lifted')) {
        // Animate smoothly down using the same 0.2s cubic-bezier transition BEFORE removing class
        wrapperToSettle.style.transform = 'translate3d(0, 0, 0)';
        kbReturnCleanupTimer = setTimeout(() => {
            wrapperToSettle.style.transform = '';
            wrapperToSettle.classList.remove('widget-keyboard-lifted');
            kbReturnCleanupTimer = null;
        }, 230);
    } else {
        wrapperToSettle.style.transform = '';
    }
    notifyKeyboardLayout({ keyboardOpen: false, lifted: false });
}

if (window.visualViewport) {
    const onVvChange = () => {
        if (isInputActive) {
            resetKeyboardContainerScroll();
            updateKeyboardWidgetLift();
        } else {
            document.documentElement.dataset.keyboardOpen = '0';
            if (window.visualViewport.height > baseViewportHeight) {
                baseViewportHeight = window.visualViewport.height;
            }
        }
    };
    window.visualViewport.addEventListener('resize', onVvChange);
    window.visualViewport.addEventListener('scroll', onVvChange);
}

document.addEventListener('focusin', (e) => {
    if (e.target.matches('input, textarea, select')) {
        if (kbFocusOutTimer) { clearTimeout(kbFocusOutTimer); kbFocusOutTimer = null; }
        if (kbUnlockTimer) { clearTimeout(kbUnlockTimer); kbUnlockTimer = null; }
        if (kbReturnCleanupTimer) { clearTimeout(kbReturnCleanupTimer); kbReturnCleanupTimer = null; }
        isInputActive = true;
        document.documentElement.dataset.inputFocused = '1';
        const wrapper = e.target.closest('.widget-wrapper');
        if (wrapper && !e.target.closest('.modal-overlay')) {
            lockGridContainerForKeyboard();
            if (activeKeyboardWrapper && activeKeyboardWrapper !== wrapper) {
                resetKeyboardWidgetLift();
            }
            activeKeyboardWrapper = wrapper;
            resetKeyboardContainerScroll();
            [60, 140, 280, 450].forEach(delay => {
                setTimeout(() => {
                    if (!isInputActive) return;
                    resetKeyboardContainerScroll();
                    updateKeyboardWidgetLift();
                }, delay);
            });
        }
    }
});
document.addEventListener('focusout', (e) => {
    if (e.target.matches('input, textarea, select')) {
        if (kbFocusOutTimer) clearTimeout(kbFocusOutTimer);
        kbFocusOutTimer = setTimeout(() => {
            const activeEl = document.activeElement;
            if (!activeEl || !activeEl.matches('input, textarea, select')) {
                isInputActive = false;
                keyboardClosingGuardUntil = Date.now() + 650;
                document.documentElement.dataset.inputFocused = '0';
                resetKeyboardWidgetLift();
                resetKeyboardContainerScroll();
                if (kbUnlockTimer) clearTimeout(kbUnlockTimer);
                kbUnlockTimer = setTimeout(() => {
                    if (!isInputActive) {
                        requestAnimationFrame(() => {
                            resetKeyboardContainerScroll();
                            unlockGridContainerForKeyboard();
                        });
                    }
                }, 380);
            }
        }, 90);
    }
});

function setupGlobalEvents() {
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        // Prevent layout reflow when mobile soft keyboard opens or finishes sliding shut
        const widthUnchanged = Math.abs(window.innerWidth - lastStableWindowWidth) < 2;
        if (isInputActive || (widthUnchanged && Date.now() < keyboardClosingGuardUntil)) {
            return;
        }
        lastStableWindowWidth = window.innerWidth;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (isInputActive) return;
            const defaultIds = ['w-clock-default', 'w-search-default', 'w-tasks-default', 'w-finance-default'];
            const isDefaultSetup = state.widgets && state.widgets.length === 4 && state.widgets.every(w => defaultIds.includes(w.id));
            if (isDefaultSetup) {
                grid.updateMetrics();
                currentColumnsCount = grid.columns;
                recenterDefaultLayout(state.widgets, currentColumnsCount);
            }
            renderGrid();
            if (state.editMode) updateEditModeScale();
            if (typeof updateWorkspaceDensityUI === 'function') updateWorkspaceDensityUI();
            // Keyboard is closed here (input inactive + closing guard passed): refresh
            // the no-keyboard reference height so rotation/resize to a shorter viewport
            // cannot leave a stale taller baseline that overestimates keyboard height.
            baseViewportHeight = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || baseViewportHeight;
        }, 120);
    });

    const doneBtn = document.getElementById('done-btn');
    if (doneBtn) doneBtn.addEventListener('click', () => window.toggleEditMode(false));

    const hiddenPill = document.getElementById('hidden-widgets-pill');
    if (hiddenPill) {
        hiddenPill.addEventListener('click', () => {
            const hiddenList = state.widgets.filter(w => w.isHidden);
            if (hiddenList.length === 0) return;
            let restored = 0;
            hiddenList.forEach(w => {
                const pos = grid.findFirstAvailablePos(Math.min(w.w || 1, grid.columns), Math.min(w.h || 1, grid.rowsCount), state.widgets, w.id);
                if (pos) {
                    w.x = pos.x;
                    w.y = pos.y;
                    w.isHidden = false;
                    delete w._autoHiddenByViewport;
                    restored++;
                }
            });
            if (restored > 0) {
                StorageEngine.save(state);
                renderGrid();
                if (window.showToast) window.showToast(`Restored ${restored} hidden widget(s)`);
            } else if (window.showToast) {
                window.showToast(`${hiddenList.length} widget(s) hidden due to screen size. Free space or widen screen to restore.`);
            }
        });
    }

    if (folderOverlay) {
        folderOverlay.addEventListener('click', (e) => {
            if (e.target === folderOverlay) window.closeFolderPopup();
        });
    }

    const collapseBtn = document.getElementById('panel-collapse-btn');
    const expandBtn = document.getElementById('panel-expand-btn');
    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            const editPanel = document.getElementById('edit-panel');
            if (!editPanel) return;
            editPanel.classList.remove('collapsed');
            document.body.classList.remove('shelf-collapsed');
            editPanel.classList.add('expanded');
            document.body.classList.add('shelf-expanded');
        });
    }
    if (collapseBtn) {
        collapseBtn.addEventListener('click', () => {
            const editPanel = document.getElementById('edit-panel');
            if (!editPanel) return;
            if (editPanel.classList.contains('expanded')) {
                editPanel.classList.remove('expanded');
                document.body.classList.remove('shelf-expanded');
                return;
            }
            const willCollapse = !editPanel.classList.contains('collapsed');
            editPanel.classList.toggle('collapsed', willCollapse);
            document.body.classList.toggle('shelf-collapsed', willCollapse);
            collapseBtn.setAttribute('title', willCollapse ? 'Expand Shelf' : 'Collapse Shelf');
            updateEditModeScale();
        });
    }

    // Tap outside expanded edit panel on workspace returns panel to normal height
    document.addEventListener('pointerdown', (e) => {
        if (!state.editMode) return;
        const editPanel = document.getElementById('edit-panel');
        if (!editPanel || !editPanel.classList.contains('expanded')) return;
        if (e.target.closest('#edit-panel, #done-btn, #delete-zone, #hidden-widgets-pill, #modal-overlay, #about-modal, .widget-info-overlay')) {
            return;
        }
        editPanel.classList.remove('expanded');
        document.body.classList.remove('shelf-expanded');
    });

    document.querySelectorAll('.panel-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const editPanel = document.getElementById('edit-panel');
            if (editPanel && editPanel.classList.contains('collapsed')) {
                editPanel.classList.remove('collapsed');
                document.body.classList.remove('shelf-collapsed');
                if (collapseBtn) collapseBtn.setAttribute('title', 'Collapse Shelf');
                updateEditModeScale();
            }
            document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.panel-content').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');
            const targetTab = document.getElementById(`tab-${e.target.getAttribute('data-tab')}`);
            if (targetTab) targetTab.classList.add('active');
        });
    });

    document.querySelectorAll('.bg-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
            state.presetBg = thumb.getAttribute('data-preset');
            state.customBg = null;
            localStorage.removeItem('progrid_offline_wallpaper');
            const galleryContainer = document.getElementById('wallpaper-gallery-container');
            if (galleryContainer) {
                galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
            }
            applyGlobalStyles();
            StorageEngine.save(state);
        });
    });

    const customBgInput = document.getElementById('custom-bg-input');
    if (customBgInput) {
        customBgInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const rawDataUrl = ev.target.result;
                    const applyCompressed = (finalDataUrl) => {
                        state.customBg = finalDataUrl;
                        state.presetBg = 'custom';
                        StorageEngine.idbSetWallpaper(finalDataUrl).then((ok) => {
                            if (!ok) { try { localStorage.setItem(StorageEngine.WALLPAPER_KEY, finalDataUrl); } catch (_) {} }
                        }).catch(() => {});
                        const galleryContainer = document.getElementById('wallpaper-gallery-container');
                        if (galleryContainer) {
                            galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
                            const uploadCard = document.getElementById('gallery-upload-card');
                            if (uploadCard) uploadCard.classList.add('active');
                        }
                        applyGlobalStyles();
                        StorageEngine.save(state);
                        if (window.showToast) window.showToast('Custom photo applied to background');
                    };
                    if (rawDataUrl && rawDataUrl.length > 350000) {
                        const img = new Image();
                        img.onload = () => {
                            try {
                                const maxDim = 1440;
                                const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
                                const canvas = document.createElement('canvas');
                                canvas.width = Math.max(1, Math.round(img.width * ratio));
                                canvas.height = Math.max(1, Math.round(img.height * ratio));
                                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                                applyCompressed(canvas.toDataURL('image/jpeg', 0.84));
                            } catch {
                                applyCompressed(rawDataUrl);
                            }
                        };
                        img.onerror = () => applyCompressed(rawDataUrl);
                        img.src = rawDataUrl;
                    } else {
                        applyCompressed(rawDataUrl);
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }


    const slider = document.getElementById('blur-slider');
    const blurValLabel = document.getElementById('blur-val-label');
    if (slider) {
        slider.addEventListener('input', (e) => {
            state.blurValue = parseInt(e.target.value);
            if (blurValLabel) blurValLabel.textContent = `${state.blurValue}px`;
            applyGlobalStyles();
            StorageEngine.save(state);
        });
    }

    document.querySelectorAll('.color-swatch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            const color = btn.getAttribute('data-color');
            if (target === 'iconBg') currentIconBgSelection = color;
            if (target === 'widgetBg') currentWidgetBgSelection = color;
            updateColorUI(target, color);
        });
    });

    document.querySelectorAll('.color-picker-wrapper').forEach(wrapper => {
        wrapper.addEventListener('click', () => {
            const target = wrapper.getAttribute('data-target');
            const input = wrapper.querySelector('input');
            const color = input.value;
            if (target === 'iconBg') currentIconBgSelection = color;
            if (target === 'widgetBg') currentWidgetBgSelection = color;
            updateColorUI(target, color);
        });

        const input = wrapper.querySelector('input');
        input.addEventListener('input', (e) => {
            const target = wrapper.getAttribute('data-target');
            const color = e.target.value;
            if (target === 'iconBg') currentIconBgSelection = color;
            if (target === 'widgetBg') currentWidgetBgSelection = color;
            updateColorUI(target, color);
        });
    });

    const cancelBtn = document.getElementById('modal-cancel-btn');
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    const closeXBtn = document.getElementById('modal-close-x');
    if (closeXBtn) closeXBtn.addEventListener('click', closeModal);

    const modalOverlayEl = document.getElementById('modal-overlay');
    if (modalOverlayEl) {
        modalOverlayEl.addEventListener('click', (e) => {
            if (e.target === modalOverlayEl) closeModal();
        });
    }
    
    const saveBtn = document.getElementById('modal-save-btn');
    if (saveBtn) saveBtn.addEventListener('click', saveWidgetSettings);
    
    const delBtn = document.getElementById('modal-delete-btn');
    if (delBtn) delBtn.addEventListener('click', deleteCurrentWidget);

    document.querySelectorAll('.shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentShapeSelection = btn.getAttribute('data-shape');
            document.querySelectorAll('.shape-btn').forEach(b => b.classList.toggle('active', b === btn));
        });
    });

    document.querySelectorAll('.search-shape-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentSearchShapeSelection = btn.getAttribute('data-shape');
            document.querySelectorAll('.search-shape-btn').forEach(b => b.classList.toggle('active', b === btn));
        });
    });

    // PWA Install Engine & Multi-Platform Guide
    const pwaInstallBtn = document.getElementById('pwa-install-btn');
    const pwaModal = document.getElementById('pwa-install-modal');
    const pwaCloseBtn = document.getElementById('pwa-modal-close-btn');
    const pwaTriggerBtn = document.getElementById('pwa-prompt-trigger-btn');
    const pwaInstructions = document.getElementById('pwa-install-instructions');
    const pwaSubtitle = document.getElementById('pwa-install-subtitle');
    const pwaStatus = document.getElementById('pwa-install-status');

    const webBanner = document.getElementById('web-install-banner');
    const webActionBtn = document.getElementById('web-install-action-btn');
    const webDismissBtn = document.getElementById('web-install-dismiss-btn');

    const ua = navigator.userAgent || '';
    const isIOS = (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;
    const isHuawei = /HuaweiBrowser|HMSCore/i.test(ua);
    const isFirefox = /Firefox|FxiOS/i.test(ua);
    const isSamsung = /SamsungBrowser/i.test(ua);

    const isStandaloneDisplay = window.matchMedia('(display-mode: standalone)').matches
        || window.matchMedia('(display-mode: minimal-ui)').matches
        || window.matchMedia('(display-mode: fullscreen)').matches
        || window.matchMedia('(display-mode: window-controls-overlay)').matches
        || window.navigator.standalone === true;

    if (isStandaloneDisplay) {
        try { localStorage.setItem('prospace_pwa_installed', '1'); } catch (_) {}
    }
    let isStandalone = isStandaloneDisplay || (localStorage.getItem('prospace_pwa_installed') === '1');

    const markPwaInstalledUI = () => {
        isStandalone = true;
        try { localStorage.setItem('prospace_pwa_installed', '1'); } catch (_) {}
        if (webBanner) webBanner.style.display = 'none';
        if (pwaInstallBtn) {
            pwaInstallBtn.textContent = 'Installed';
            pwaInstallBtn.style.opacity = '0.6';
            pwaInstallBtn.style.pointerEvents = 'none';
            pwaInstallBtn.classList.remove('ready');
        }
    };

    const markPwaInstallableUI = () => {
        isStandalone = false;
        try { localStorage.removeItem('prospace_pwa_installed'); } catch (_) {}
        if (pwaInstallBtn) {
            pwaInstallBtn.textContent = 'Install App';
            pwaInstallBtn.style.opacity = '1';
            pwaInstallBtn.style.pointerEvents = 'auto';
            if (window.deferredPWAInstallPrompt) pwaInstallBtn.classList.add('ready');
        }
        if (pwaTriggerBtn && pwaModal && pwaModal.style.display === 'flex' && window.deferredPWAInstallPrompt) {
            pwaTriggerBtn.style.display = 'block';
            pwaTriggerBtn.disabled = false;
            pwaTriggerBtn.textContent = 'Install ProSpace Now';
            if (pwaStatus) {
                pwaStatus.style.display = 'block';
                pwaStatus.style.background = 'rgba(16, 185, 129, 0.14)';
                pwaStatus.style.border = '1px solid rgba(16, 185, 129, 0.35)';
                pwaStatus.style.color = '#34d399';
                pwaStatus.textContent = 'Direct browser install is ready. Tap above to install!';
            }
        }
    };

    const maybeShowWebBanner = () => {
        if (!webBanner || isStandalone || document.body.classList.contains('edit-mode')) return;
        const dismissedAt = localStorage.getItem('progrid_install_banner_dismissed');
        const fiveDaysMs = 5 * 24 * 60 * 60 * 1000;
        const isDismissedRecently = dismissedAt && (Date.now() - parseInt(dismissedAt, 10) < fiveDaysMs);
        if (!isDismissedRecently) {
            webBanner.style.display = 'flex';
            if (webActionBtn) {
                webActionBtn.textContent = window.deferredPWAInstallPrompt ? 'Install App' : 'Install';
            }
        }
    };

    if (isStandalone) {
        markPwaInstalledUI();
    }

    // Verify if a previously installed PWA was actually uninstalled by user
    if (!isStandaloneDisplay && navigator.getInstalledRelatedApps) {
        navigator.getInstalledRelatedApps().then(apps => {
            if (Array.isArray(apps) && apps.length === 0) {
                markPwaInstallableUI();
                setTimeout(maybeShowWebBanner, 1200);
            }
        }).catch(() => {});
    }

    window.addEventListener('appinstalled', () => {
        markPwaInstalledUI();
        if (window.showToast) window.showToast('ProSpace installed successfully!');
    });

    const renderManualInstructions = () => {
        if (!pwaInstructions) return;
        if (pwaStatus) {
            pwaStatus.style.display = 'none';
            pwaStatus.textContent = '';
        }
        if (isIOS) {
            if (pwaSubtitle) pwaSubtitle.textContent = 'Follow these simple steps in Safari to add ProSpace to your iPhone / iPad home screen:';
            pwaInstructions.innerHTML = `
                <div class="pwa-step-item">
                    <span class="pwa-step-num">1</span>
                    <span class="pwa-step-text">Tap the <strong>Share</strong> button in Safari toolbar at the bottom.</span>
                </div>
                <div class="pwa-step-item">
                    <span class="pwa-step-num">2</span>
                    <span class="pwa-step-text">Scroll down and tap <strong>Add to Home Screen</strong>.</span>
                </div>
                <div class="pwa-step-item">
                    <span class="pwa-step-num">3</span>
                    <span class="pwa-step-text">Tap <strong>Add</strong> in the top right corner to finish.</span>
                </div>
            `;
            if (pwaTriggerBtn) pwaTriggerBtn.style.display = 'none';
        } else {
            const menuStep = isHuawei
                ? 'Tap the browser menu (<strong>≡</strong> or <strong>⋮</strong>) at the bottom/top corner.'
                : isSamsung
                    ? 'Tap the menu (<strong>≡</strong>) at the bottom-right corner and choose <strong>Add page to -> Home screen</strong>.'
                    : isFirefox
                        ? 'Tap the browser menu (<strong>⋮</strong>) and choose <strong>Install</strong> or <strong>Add to Home screen</strong>.'
                        : 'Tap the browser menu (<strong>⋮</strong>) in the top-right corner.';
            if (pwaSubtitle) pwaSubtitle.textContent = 'Install ProSpace for instant offline access and native app mode:';
            pwaInstructions.innerHTML = `
                <div class="pwa-step-item">
                    <span class="pwa-step-num">1</span>
                    <span class="pwa-step-text">${menuStep}</span>
                </div>
                <div class="pwa-step-item">
                    <span class="pwa-step-num">2</span>
                    <span class="pwa-step-text">Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
                </div>
                <div class="pwa-step-item">
                    <span class="pwa-step-num">3</span>
                    <span class="pwa-step-text">Confirm installation to launch ProSpace anytime from your apps list.</span>
                </div>
            `;
            if (pwaTriggerBtn) {
                pwaTriggerBtn.style.display = 'block';
                pwaTriggerBtn.disabled = false;
                pwaTriggerBtn.textContent = window.deferredPWAInstallPrompt ? 'Install ProSpace Now' : 'Try Direct Install';
            }
        }
    };

    const triggerNativePrompt = async () => {
        if (!window.deferredPWAInstallPrompt) return 'unavailable';
        const promptEvent = window.deferredPWAInstallPrompt;
        window.deferredPWAInstallPrompt = null;
        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === 'accepted') {
                markPwaInstalledUI();
                if (pwaModal) pwaModal.style.display = 'none';
                if (window.showToast) window.showToast('Installing ProSpace to your device...');
                return 'accepted';
            }
            return 'dismissed';
        } catch (err) {
            console.warn('PWA prompt error:', err);
            return 'error';
        }
    };

    const openInstallModal = async () => {
        if (webBanner) webBanner.style.display = 'none';
        if (!pwaModal) return;

        if (window.deferredPWAInstallPrompt) {
            const res = await triggerNativePrompt();
            if (res === 'accepted') return;
        }

        renderManualInstructions();
        pwaModal.style.display = 'flex';
    };

    const closeInstallModal = () => {
        if (pwaModal) pwaModal.style.display = 'none';
    };

    if (pwaInstallBtn) pwaInstallBtn.addEventListener('click', openInstallModal);

    if (webBanner && !isStandalone) {
        setTimeout(maybeShowWebBanner, 1200);

        if (webActionBtn) {
            webActionBtn.addEventListener('click', openInstallModal);
        }

        if (webDismissBtn) {
            webDismissBtn.addEventListener('click', () => {
                webBanner.style.display = 'none';
                localStorage.setItem('progrid_install_banner_dismissed', Date.now().toString());
            });
        }
    }

    if (pwaCloseBtn) pwaCloseBtn.addEventListener('click', closeInstallModal);
    if (pwaModal) {
        pwaModal.addEventListener('click', (e) => {
            if (e.target === pwaModal) closeInstallModal();
        });
    }

    if (pwaTriggerBtn) {
        pwaTriggerBtn.addEventListener('click', async () => {
            if (window.deferredPWAInstallPrompt) {
                const outcome = await triggerNativePrompt();
                if (outcome === 'dismissed' && pwaStatus) {
                    pwaStatus.style.display = 'block';
                    pwaStatus.style.background = 'rgba(245, 158, 11, 0.14)';
                    pwaStatus.style.border = '1px solid rgba(245, 158, 11, 0.35)';
                    pwaStatus.style.color = '#fbbf24';
                    pwaStatus.textContent = 'Install prompt dismissed. You can install anytime from the browser menu (⋮ -> Install app).';
                }
                return;
            }

            // Wait briefly in case Service Worker finished registering on first load
            pwaTriggerBtn.disabled = true;
            pwaTriggerBtn.textContent = 'Checking browser support...';
            await new Promise(r => setTimeout(r, 450));

            if (window.deferredPWAInstallPrompt) {
                pwaTriggerBtn.disabled = false;
                pwaTriggerBtn.textContent = 'Install ProSpace Now';
                await triggerNativePrompt();
                return;
            }

            pwaTriggerBtn.disabled = false;
            pwaTriggerBtn.textContent = 'Try Direct Install';

            let diagMsg = "Direct popup was not provided by this browser (already installed, recently dismissed, or browser requires manual install). Use Step 1–2 above via browser menu (⋮).";
            if (!window.isSecureContext) {
                diagMsg = 'Direct app installation requires HTTPS (or localhost). Open ProSpace via its HTTPS link to install.';
            } else if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
                diagMsg = 'Offline app engine is still initializing. Refresh the page once or use browser menu (⋮ -> Add to Home screen).';
            }

            if (pwaStatus) {
                pwaStatus.style.display = 'block';
                pwaStatus.style.background = 'rgba(245, 158, 11, 0.14)';
                pwaStatus.style.border = '1px solid rgba(245, 158, 11, 0.35)';
                pwaStatus.style.color = '#fbbf24';
                pwaStatus.textContent = diagMsg;
            }
            if (window.showToast) {
                window.showToast("Use browser menu (⋮) -> 'Install app' or 'Add to Home screen'.");
            }
        });
    }

    if (window.deferredPWAInstallPrompt) {
        markPwaInstallableUI();
        setTimeout(maybeShowWebBanner, 900);
    }

    window.addEventListener('pwa-prompt-ready', () => {
        markPwaInstallableUI();
        maybeShowWebBanner();
    });

    // Export / Backup JSON Configuration
    const exportBtn = document.getElementById('export-cfg-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", `prospace-backup-${new Date().toISOString().slice(0, 10)}.json`);
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();
        });
    }

    // Shared backup apply (file import + cloud pull)
    const applyBackupData = (parsed) => {
        if (!parsed || !Array.isArray(parsed.widgets)) return false;
        state.widgets = parsed.widgets;
        state.blurValue = parsed.blurValue ?? state.blurValue;
        state.presetBg = parsed.presetBg || state.presetBg;
        state.theme = parsed.theme || state.theme;
        state.designTheme = parsed.designTheme || state.designTheme;
        state.customBg = (parsed.customBg && parsed.customBg !== '__offline_wallpaper__') ? parsed.customBg : null;
        StorageEngine.save(state);
        StorageEngine.flush();
        applyGlobalStyles();
        renderGrid();
        return true;
    };

    // Import / Restore JSON Configuration
    const importBtn = document.getElementById('import-cfg-btn');
    const importInput = document.getElementById('import-cfg-input');
    if (importBtn && importInput) {
        importBtn.addEventListener('click', () => importInput.click());
        importInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    if (applyBackupData(parsed)) {
                        if (window.showToast) window.showToast("Settings restored successfully!");
                    } else {
                        if (window.showToast) window.showToast("Invalid backup file format!");
                    }
                } catch (err) {
                    if (window.showToast) window.showToast("Error parsing JSON file!");
                }
            };
            reader.readAsText(file);
        });
    }

    // Optional cloud sync via a private GitHub Gist (token is stored on-device only).
    const GIST_TOKEN_KEY = 'prospace_gist_token';
    const GIST_ID_KEY = 'prospace_gist_id';
    const GIST_FILE = 'prospace-backup.json';
    const gistTokenInput = document.getElementById('gist-token-input');
    const gistIdInput = document.getElementById('gist-id-input');
    const gistPushBtn = document.getElementById('gist-push-btn');
    const gistPullBtn = document.getElementById('gist-pull-btn');
    const gistToast = (msg) => { if (window.showToast) window.showToast(msg); };
    const gistHeaders = (token) => ({
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    });
    if (gistTokenInput) {
        try { gistTokenInput.value = localStorage.getItem(GIST_TOKEN_KEY) || ''; } catch (_) {}
        gistTokenInput.addEventListener('change', () => {
            try { localStorage.setItem(GIST_TOKEN_KEY, gistTokenInput.value.trim()); } catch (_) {}
        });
    }
    if (gistIdInput) {
        try { gistIdInput.value = localStorage.getItem(GIST_ID_KEY) || ''; } catch (_) {}
        gistIdInput.addEventListener('change', () => {
            try { localStorage.setItem(GIST_ID_KEY, gistIdInput.value.trim()); } catch (_) {}
        });
    }
    const gistBusy = (busy) => {
        [gistPushBtn, gistPullBtn].forEach(b => { if (b) b.disabled = busy; });
    };
    if (gistPushBtn) {
        gistPushBtn.addEventListener('click', async () => {
            const token = (gistTokenInput ? gistTokenInput.value.trim() : '') || (localStorage.getItem(GIST_TOKEN_KEY) || '');
            if (!token) { gistToast('Enter a GitHub token with gist scope first'); return; }
            const gistId = gistIdInput ? gistIdInput.value.trim() : '';
            gistBusy(true);
            try {
                StorageEngine.flush();
                const content = JSON.stringify(state, null, 2);
                const body = gistId
                    ? { files: { [GIST_FILE]: { content } } }
                    : { description: 'ProSpace Workspace backup', public: false, files: { [GIST_FILE]: { content } } };
                const res = await fetch(gistId ? `https://api.github.com/gists/${encodeURIComponent(gistId)}` : 'https://api.github.com/gists', {
                    method: gistId ? 'PATCH' : 'POST',
                    headers: gistHeaders(token),
                    body: JSON.stringify(body)
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                if (data && data.id) {
                    if (gistIdInput) gistIdInput.value = data.id;
                    try {
                        localStorage.setItem(GIST_ID_KEY, data.id);
                        localStorage.setItem(GIST_TOKEN_KEY, token);
                    } catch (_) {}
                }
                gistToast('Workspace pushed to GitHub Gist');
            } catch (err) {
                gistToast(`Gist push failed: ${err.message}`);
            } finally {
                gistBusy(false);
            }
        });
    }
    if (gistPullBtn) {
        gistPullBtn.addEventListener('click', async () => {
            const token = (gistTokenInput ? gistTokenInput.value.trim() : '') || (localStorage.getItem(GIST_TOKEN_KEY) || '');
            const gistId = gistIdInput ? gistIdInput.value.trim() : '';
            if (!token) { gistToast('Enter a GitHub token with gist scope first'); return; }
            if (!gistId) { gistToast('Enter a Gist ID first (or push once to create one)'); return; }
            if (!confirm('Pulling will overwrite the current workspace. Continue?')) return;
            gistBusy(true);
            try {
                const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { headers: gistHeaders(token) });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                const file = data && data.files ? data.files[GIST_FILE] : null;
                if (!file || !file.content) throw new Error('Backup file not found in gist');
                const parsed = JSON.parse(file.content);
                if (applyBackupData(parsed)) {
                    gistToast('Workspace restored from GitHub Gist');
                } else {
                    gistToast('Invalid backup data in gist');
                }
            } catch (err) {
                gistToast(`Gist pull failed: ${err.message}`);
            } finally {
                gistBusy(false);
            }
        });
    }

    // Close Modals / Exit Edit Mode on Escape Key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const skinModal = document.getElementById('skin-backup-modal');
            const modal = document.getElementById('modal-overlay');
            const infoModal = document.getElementById('widget-info-modal');
            const qmMenu = document.getElementById('widget-quick-menu');
            if (skinModal && skinModal.style.display === 'flex') {
                closeSkinBackupModal();
            } else if (qmMenu && qmMenu.style.display === 'flex') {
                closeWidgetQuickMenu();
            } else if (infoModal && infoModal.classList.contains('active')) {
                closeWidgetInfo();
            } else if (modal && modal.style.display === 'flex') {
                closeModal();
            } else if (folderOverlay && folderOverlay.classList.contains('active')) {
                window.closeFolderPopup();
            } else if (state.editMode) {
                window.toggleEditMode(false);
            }
        }
    });
}

function renderSingleWidget(w, wrapper) {
    if (!wrapper) wrapper = document.getElementById(w.id);
    if (!wrapper) return;
    const content = wrapper.querySelector('.widget-content');
    if (!content) return;

    if (wrapper._widgetInstance && wrapper._widgetInstance.onDestroy) {
        try { wrapper._widgetInstance.onDestroy(wrapper); } catch (e) { console.error(e); }
    }

    const WidgetClass = window.WidgetGlobals ? window.WidgetGlobals.get(w.type) : null;
    if (WidgetClass) {
        const instance = new WidgetClass(w);
        wrapper._widgetInstance = instance;
        content.innerHTML = instance.render();
        if (instance.postRender) {
            instance.postRender(wrapper);
        }
    }
}
window.renderSingleWidget = renderSingleWidget;

window.updateWidgetConfigDirectly = function(id, partialConfig, shouldRender = true) {
    const w = state.widgets.find(item => item.id === id);
    if (w) {
        Object.assign(w, partialConfig);
        StorageEngine.save(state);
        if (shouldRender) {
            const wrapper = document.getElementById(id);
            const hasGeometryChange = ('x' in partialConfig) || ('y' in partialConfig) || ('w' in partialConfig) || ('h' in partialConfig);
            if (wrapper && !hasGeometryChange) {
                renderSingleWidget(w, wrapper);
            } else {
                renderGrid();
            }
        }
    }
};

window.toggleEditMode = function(forceState = null) {
    closeWidgetQuickMenu();
    closeWidgetInfo();
    const nextEditMode = forceState !== null ? !!forceState : !state.editMode;
    if (nextEditMode === state.editMode) return;
    state.editMode = nextEditMode;
    // Freeze all widget/layout transitions during the edit-mode toggle so widgets don't
    // "dance" (simultaneously animate left/top/width/height) when entering or leaving edit mode.
    document.body.classList.add('edit-mode-transitioning');
    document.body.classList.toggle('edit-mode', state.editMode);
    // Release the freeze after one frame so subsequent drags/reorders animate normally.
    requestAnimationFrame(() => {
        document.body.classList.remove('edit-mode-transitioning');
    });
    if (!state.editMode) {
        // Guides are edit-only: drop them from the DOM on exit to save memory.
        if (container) container.querySelectorAll('.grid-cell-visual').forEach(c => c.remove());
        closeModal();
        const editPanel = document.getElementById('edit-panel');
        if (editPanel) editPanel.classList.remove('collapsed', 'expanded');
        document.body.classList.remove('shelf-collapsed', 'shelf-expanded');
        const collapseBtn = document.getElementById('panel-collapse-btn');
        if (collapseBtn) collapseBtn.setAttribute('title', 'Collapse Shelf');
        grid.resolveAllFinalOverlaps(state.widgets);
        grid.captureIdealLayouts(state.widgets, grid.columns);
        // Lightweight layout sync: keep the live widget DOM intact instead of destroying &
        // re-rendering every widget (eliminates the long-press edit-mode stutter).
        syncAllWidgetsDomWithoutRebuild();
    } else {
        ensureGridCellVisuals();
        const tipEl = document.getElementById('first-visit-tip');
        if (tipEl) {
            tipEl.style.display = 'none';
            try { localStorage.setItem('progrid_edit_tip_seen', '1'); } catch (e) {}
        }
        // Defer non-critical drawer/gallery work until after the edit-mode transition starts
        const runDeferred = () => {
            syncStoreOnlineBadge();
            updateWorkspaceDensityUI();
            if (window.__ensureWallpaperGalleryRendered) window.__ensureWallpaperGalleryRendered();
        };
        if (typeof requestIdleCallback === 'function') {
            requestIdleCallback(runDeferred, { timeout: 500 });
        } else {
            setTimeout(runDeferred, 90);
        }
    }
    const hiddenPill = document.getElementById('hidden-widgets-pill');
    const hiddenCountEl = document.getElementById('hidden-widgets-count');
    const hiddenWidgets = (state.widgets || []).filter(item => item.isHidden);
    if (hiddenPill && hiddenCountEl) {
        if (state.editMode && hiddenWidgets.length > 0) {
            hiddenCountEl.textContent = `Hidden (${hiddenWidgets.length})`;
            hiddenPill.style.display = 'inline-flex';
        } else {
            hiddenPill.style.display = 'none';
        }
    }

    updateEditModeScale();
};

let currentDrawerSearch = '';
let _marketRenderCache = { query: null, at: 0 };
let _marketSearchDebounce = null;
let activeDrawerSubtab = 'installed';

function addWidgetDirectly(type) {
    const meta = window.WidgetGlobals ? window.WidgetGlobals.getMetadata(type) : null;
    if (!meta) return null;

    grid.updateMetrics();
    const effW = type === 'search' ? 2 : Math.min(meta.defaultW || 1, grid.columns);
    const effH = type === 'search' ? 1 : Math.min(meta.defaultH || 1, grid.rowsCount);

    const pos = grid.findFirstAvailablePos(effW, effH, state.widgets);
    if (!pos) {
        if (window.showToast) window.showToast("No space available on grid! Rearrange or resize existing widgets.");
        return null;
    }

    const newWidget = {
        id: `w-${Date.now()}`,
        type: type,
        x: pos.x,
        y: pos.y,
        w: effW,
        h: effH,
        ...JSON.parse(JSON.stringify(meta.defaultConfig || {}))
    };
    newWidget.idealLayout = { x: newWidget.x, y: newWidget.y, w: newWidget.w, h: newWidget.h, baseCols: grid.columns };
    
    state.widgets.push(newWidget);
    grid.resolveAllFinalOverlaps(state.widgets);
    grid.captureIdealLayouts(state.widgets, grid.columns);
    StorageEngine.save(state);
    renderGrid();

    if (navigator.vibrate) navigator.vibrate(35);
    return newWidget;
}

function getWidgetIconSvg(type) {
    if (window.WidgetGlobals) {
        const meta = window.WidgetGlobals.getMetadata(type);
        if (meta && meta.icon && typeof meta.icon === 'string' && meta.icon.includes('<svg')) {
            return meta.icon;
        }
    }
    const svgMap = {
        clock: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
        search: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
        shortcut: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
        folder: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
        notes: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
        checklist: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
        calculator: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="16" y1="14" x2="16" y2="14.01"></line><line x1="12" y1="14" x2="12" y2="14.01"></line><line x1="8" y1="14" x2="8" y2="14.01"></line><line x1="16" y1="18" x2="16" y2="18.01"></line><line x1="12" y1="18" x2="12" y2="18.01"></line><line x1="8" y1="18" x2="8" y2="18.01"></line></svg>`,
        quote: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path></svg>`,
        pomodoro: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
        finance: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
        sessions: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
    };
    return svgMap[type] || `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`;
}

const CORE_WIDGET_TYPES = ['shortcut', 'search', 'clock'];

function openModalForConfig(type) {
    const meta = window.WidgetGlobals ? window.WidgetGlobals.getMetadata(type) : null;
    if (!meta) return;
    const previewWidget = {
        id: `pending-add-${type}-${Date.now()}`,
        type: type,
        w: type === 'search' ? 2 : (meta.defaultW || 1),
        h: type === 'search' ? 1 : (meta.defaultH || 1),
        isGlass: state.designTheme !== 'material3',
        bg: '#ffffff',
        ...JSON.parse(JSON.stringify(meta.defaultConfig || {}))
    };
    openModal(previewWidget, true);
}

function configureWidgetType(type) {
    openModalForConfig(type);
}

function renderInstalledDrawerList() {
    const listEl = document.getElementById('store-installed-list');
    const badgeEl = document.getElementById('installed-count-pill');
    if (!listEl || !window.WidgetGlobals) return;

    const allMetas = window.WidgetGlobals.getAllMetadata().filter(m => {
        if (m.type === 'folder') return false;
        if (CORE_WIDGET_TYPES.includes(m.type)) return true;
        return widgetHub.isInstalled(m.type);
    });
    if (badgeEl) badgeEl.textContent = allMetas.length;

    const q = currentDrawerSearch.toLowerCase().trim();
    const filtered = allMetas.filter(m => {
        if (!q) return true;
        const name = (m.label || m.name || '').toLowerCase();
        const type = (m.type || '').toLowerCase();
        const desc = (m.description || '').toLowerCase();
        return name.includes(q) || type.includes(q) || desc.includes(q);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `
            <div style="padding: 16px; font-size: 12px; color: var(--text-secondary); text-align: center; width: 100%;">
                No installed widgets matching "${currentDrawerSearch}".
            </div>
        `;
        return;
    }

    let html = '';
    filtered.forEach(m => {
        const isCore = CORE_WIDGET_TYPES.includes(m.type);
        const author = isCore ? 'ProSpace' : (m.author || 'MR Prog');
        const rawVer = m.version || '1.5.0';
        const verStr = rawVer.startsWith('v') ? rawVer : `v${rawVer}`;
        const iconSvg = getWidgetIconSvg(m.type);
        html += `
            <div class="store-card" data-type="${m.type}">
                <div class="store-card-header">
                    <div class="store-card-icon">${iconSvg}</div>
                    <div class="store-card-meta">
                        <span class="store-card-title" title="${m.label || m.name}">${m.label || m.name}</span>
                        <span class="store-card-size">${m.defaultW || 1}×${m.defaultH || 1} · ${author} · ${verStr}</span>
                    </div>
                    <button class="store-card-info-btn" data-type="${m.type}" title="Widget details" aria-label="Widget details">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                    </button>
                </div>
                <div class="store-card-footer">
                    <div class="store-card-subactions">
                        <button class="store-config-btn" data-type="${m.type}" title="Configure widget" aria-label="Configure widget">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                            <span>Customize</span>
                        </button>
                        ${!isCore ? `
                            <button class="store-uninstall-btn" data-type="${m.type}" title="Uninstall widget from device" aria-label="Uninstall widget">
                                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        ` : ''}
                    </div>
                    <div class="store-card-actions">
                        <button class="store-add-btn" data-type="${m.type}">
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            <span>Add to Grid</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    listEl.innerHTML = html;

    listEl.querySelectorAll('.store-card').forEach(card => {
        setupStoreDrag(card);
    });

    listEl.querySelectorAll('.store-card-info-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const type = btn.getAttribute('data-type');
            const meta = window.WidgetGlobals.getMetadata(type);
            if (meta) openWidgetInfo(meta);
        });
    });

    listEl.querySelectorAll('.store-uninstall-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const type = btn.getAttribute('data-type');
            if (!type || CORE_WIDGET_TYPES.includes(type)) return;

            widgetHub.uninstallWidget(type);
            const hadInstances = state.widgets.some(w => w.type === type);
            if (hadInstances) {
                state.widgets = state.widgets.filter(w => w.type !== type);
                StorageEngine.save(state);
                renderGrid();
            }

            renderInstalledDrawerList();
            renderMarketplaceDrawerList(true);
            if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
        });
    });

    listEl.querySelectorAll('.store-config-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const type = btn.getAttribute('data-type');
            openModalForConfig(type);
        });
    });

    listEl.querySelectorAll('.store-add-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const type = btn.getAttribute('data-type');
            addWidgetDirectly(type);
        });
    });
}

function syncStoreOnlineBadge() {
    const badge = document.getElementById('store-status-pill-badge');
    if (!badge) return;
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
    badge.textContent = isOnline ? 'Online' : 'Offline';
    badge.classList.toggle('offline', !isOnline);
}

async function renderMarketplaceDrawerList(force = false) {
    const listEl = document.getElementById('store-marketplace-list');
    if (!listEl) return;

    syncStoreOnlineBadge();
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

    // Re-rendering the marketplace refetches the registry and rebuilds every card;
    // skip it when the same query was rendered moments ago (tab re-clicks, typing).
    if (!force && isOnline && _marketRenderCache.query === currentDrawerSearch
        && (Date.now() - _marketRenderCache.at) < 30000
        && listEl.querySelector('.market-card')) {
        return;
    }

    if (isOnline) {
        listEl.innerHTML = `
            <div style="padding: 14px; font-size: 12px; color: var(--text-secondary); text-align: center; width: 100%;">
                Loading verified online widgets...
            </div>
        `;
    }

    const items = await widgetHub.fetchRegistry(isOnline);
    const q = currentDrawerSearch.toLowerCase().trim();
    const filtered = items
        .filter(m => {
            if (m.isCore) return false;
            if (!q) return true;
            const name = (m.name || '').toLowerCase();
            const desc = (m.description || '').toLowerCase();
            const author = (m.author || '').toLowerCase();
            return name.includes(q) || desc.includes(q) || author.includes(q);
        })
        // Prioritize uninstalled widgets first in the Widget Store
        .sort((a, b) => Number(widgetHub.isInstalled(a.id)) - Number(widgetHub.isInstalled(b.id)));

    if (!isOnline && (!Array.isArray(items) || items.length === 0)) {
        listEl.innerHTML = `
            <div class="market-offline-notice" style="width: 100%; max-width: 100%;">
                <div style="font-size: 13px; font-weight: 700; color: #fbbf24;">You're Offline</div>
                <div style="font-size: 11px; color: var(--text-secondary); max-width: 240px;">Connect to the internet to browse and download online widgets from the Widget Store.</div>
            </div>
        `;
        return;
    }

    if (filtered.length === 0) {
        listEl.innerHTML = `
            <div style="padding: 16px; font-size: 12px; color: var(--text-secondary); text-align: center; width: 100%;">
                No ${isOnline ? 'online' : 'cached'} widgets matching "${currentDrawerSearch}".
            </div>
        `;
        return;
    }

    let html = '';
    if (!isOnline) {
        html += `
            <div class="market-offline-notice">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                    <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"></path>
                    <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"></path>
                    <path d="M10.71 5.05A16 16 0 0 1 22.58 9"></path>
                    <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"></path>
                    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
                    <line x1="12" y1="20" x2="12.01" y2="20"></line>
                </svg>
                <div>
                    <div style="font-size: 12px; font-weight: 700; color: #fbbf24;">You're Offline</div>
                    <div style="font-size: 10px; color: var(--text-secondary); line-height: 1.35; margin-top: 2px;">Showing saved offline catalog cache. Reconnect for live updates.</div>
                </div>
            </div>
        `;
    }

    filtered.forEach(item => {
        const isInstalled = widgetHub.isInstalled(item.id);
        const iconSvg = getWidgetIconSvg(item.id);
        const downloadsStr = widgetHub.getDownloads(item.id);
        const isLiked = widgetHub.isLiked(item.id);
        const likesStr = widgetHub.getLikes(item.id);
        html += `
            <div class="market-card" data-id="${item.id}">
                <div class="market-card-top">
                    <div class="store-card-icon">${iconSvg}</div>
                    <div class="market-card-info">
                        <span class="market-card-name" title="${item.name}">${item.name}</span>
                        <span class="market-card-author">By ${item.author || 'MR Prog'}</span>
                    </div>
                    <button class="store-card-info-btn market-info-btn" data-id="${item.id}" title="Widget details" aria-label="Widget details">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                    </button>
                </div>
                <div class="market-card-desc" title="${item.description}">${item.description}</div>
                <div class="market-card-footer">
                    <div class="market-card-stats-row">
                        <button type="button" class="market-like-btn ${isLiked ? 'liked' : ''}" data-id="${item.id}" title="${isLiked ? 'Liked' : 'Like'}">
                            <svg viewBox="0 0 24 24" width="11" height="11" fill="${isLiked ? '#ef4444' : 'none'}" stroke="${isLiked ? '#ef4444' : 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                            <span class="like-count">${likesStr}</span>
                        </button>
                        <span class="market-downloads-tag">
                            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="7 10 12 15 17 10"></polyline>
                                <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                            <span>${downloadsStr}</span>
                        </span>
                    </div>
                    <button class="market-install-btn ${isInstalled ? 'installed' : ''}" data-id="${item.id}">
                        ${isInstalled ? `
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            <span>Added</span>
                        ` : `
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            <span>Install</span>
                        `}
                    </button>
                </div>
            </div>
        `;
    });

    listEl.innerHTML = html;
    _marketRenderCache = { query: currentDrawerSearch, at: Date.now() };

    listEl.querySelectorAll('.market-like-btn').forEach(likeBtn => {
        likeBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        likeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = likeBtn.getAttribute('data-id');
            const res = widgetHub.toggleLike(id);
            likeBtn.classList.toggle('liked', res.liked);
            const countEl = likeBtn.querySelector('.like-count');
            const svgEl = likeBtn.querySelector('svg');
            if (countEl) countEl.textContent = res.countStr;
            if (svgEl) {
                svgEl.setAttribute('fill', res.liked ? '#ef4444' : 'none');
                svgEl.setAttribute('stroke', res.liked ? '#ef4444' : 'currentColor');
            }
            if (navigator.vibrate) navigator.vibrate(25);
        });
    });

    listEl.querySelectorAll('.market-info-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');
            const targetItem = items.find(x => x.id === id);
            if (targetItem) openWidgetInfo(targetItem);
        });
    });

    listEl.querySelectorAll('.market-install-btn:not(.installed)').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => e.stopPropagation());
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');
            const targetItem = items.find(x => x.id === id);
            if (!targetItem) return;

            if (typeof navigator !== 'undefined' && !navigator.onLine) {
                if (window.showToast) window.showToast('You are offline — reconnect to install from Widget Store');
                return;
            }

            btn.textContent = 'Installing...';
            const ok = await widgetHub.installWidget(targetItem);
            if (ok) {
                widgetHub.incrementDownload(id);
                btn.innerHTML = `
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Added</span>
                `;
                btn.classList.add('installed');
                const tagSpan = btn.closest('.market-card')?.querySelector('.market-downloads-tag span');
                if (tagSpan) tagSpan.textContent = widgetHub.getDownloads(id);
                renderInstalledDrawerList();
                if (navigator.vibrate) navigator.vibrate(30);
            } else {
                btn.textContent = 'Retry';
            }
        });
    });
}

function setupWidgetDrawer() {
    syncStoreOnlineBadge();
    const handleConnectivityChange = () => {
        syncStoreOnlineBadge();
        if (activeDrawerSubtab === 'marketplace') {
            renderMarketplaceDrawerList();
        }
    };
    window.addEventListener('online', handleConnectivityChange);
    window.addEventListener('offline', handleConnectivityChange);

    const searchInput = document.getElementById('widget-store-search');
    const searchClear = document.getElementById('widget-store-search-clear');
    const searchToggleBtn = document.getElementById('store-search-toggle-btn');
    const searchCloseBtn = document.getElementById('store-search-close-btn');
    const searchField = document.getElementById('store-search-field');
    const subnavPills = document.getElementById('store-subnav-pills');
    const installedList = document.getElementById('store-installed-list');
    const marketList = document.getElementById('store-marketplace-list');
    const pillInstalled = document.getElementById('subtab-installed-btn');
    const pillMarket = document.getElementById('subtab-marketplace-btn');

    if (searchToggleBtn && searchField && subnavPills) {
        searchToggleBtn.addEventListener('click', () => {
            subnavPills.style.display = 'none';
            searchToggleBtn.style.display = 'none';
            searchField.style.display = 'flex';
            if (searchInput) searchInput.focus();
        });
    }

    const closeSearch = () => {
        if (!searchField || !subnavPills) return;
        searchField.style.display = 'none';
        subnavPills.style.display = 'flex';
        if (searchToggleBtn) searchToggleBtn.style.display = 'flex';
        if (searchInput) {
            searchInput.value = '';
            currentDrawerSearch = '';
            if (searchClear) searchClear.style.display = 'none';
            if (activeDrawerSubtab === 'installed') {
                renderInstalledDrawerList();
            } else {
                renderMarketplaceDrawerList();
            }
        }
    };

    if (searchCloseBtn) {
        searchCloseBtn.addEventListener('click', closeSearch);
    }

    if (pillInstalled && pillMarket) {
        pillInstalled.addEventListener('click', () => {
            activeDrawerSubtab = 'installed';
            pillInstalled.classList.add('active');
            pillMarket.classList.remove('active');
            if (installedList) installedList.style.display = 'flex';
            if (marketList) marketList.style.display = 'none';
        });

        pillMarket.addEventListener('click', () => {
            activeDrawerSubtab = 'marketplace';
            pillMarket.classList.add('active');
            pillInstalled.classList.remove('active');
            if (marketList) marketList.style.display = 'flex';
            if (installedList) installedList.style.display = 'none';
            renderMarketplaceDrawerList();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentDrawerSearch = e.target.value;
            if (searchClear) searchClear.style.display = currentDrawerSearch ? 'block' : 'none';
            if (activeDrawerSubtab === 'installed') {
                renderInstalledDrawerList();
            } else {
                if (_marketSearchDebounce) clearTimeout(_marketSearchDebounce);
                _marketSearchDebounce = setTimeout(() => renderMarketplaceDrawerList(true), 180);
            }
        });
    }

    if (searchClear && searchInput) {
        searchClear.addEventListener('click', () => {
            searchInput.value = '';
            currentDrawerSearch = '';
            searchClear.style.display = 'none';
            if (activeDrawerSubtab === 'installed') {
                renderInstalledDrawerList();
            } else {
                renderMarketplaceDrawerList();
            }
        });
    }

    renderInstalledDrawerList();
}

async function compressWallpaperDataUrlIfNeeded(dataUrl, maxBytes = 480000) {
    if (!dataUrl || dataUrl.length <= maxBytes || typeof Image === 'undefined') return dataUrl;
    return new Promise((resolve) => {
        try {
            const img = new Image();
            img.onload = () => {
                try {
                    const maxW = 1440;
                    const ratio = img.width > maxW ? (maxW / img.width) : 1;
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(img.width * ratio));
                    canvas.height = Math.max(1, Math.round(img.height * ratio));
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return resolve(dataUrl);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const compressed = canvas.toDataURL('image/webp', 0.80);
                    resolve(compressed && compressed.length < dataUrl.length ? compressed : dataUrl);
                } catch {
                    resolve(dataUrl);
                }
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        } catch {
            resolve(dataUrl);
        }
    });
}

async function downloadAndCacheWallpaper(url) {
    try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) return url;
        const blob = await response.blob();
        const rawBase64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result || url);
            reader.onerror = () => resolve(url);
            reader.readAsDataURL(blob);
        });
        if (typeof rawBase64 !== 'string' || !rawBase64.startsWith('data:')) return url;
        const finalBase64 = await compressWallpaperDataUrlIfNeeded(rawBase64);
        try {
            localStorage.setItem('progrid_offline_wallpaper', finalBase64);
            localStorage.setItem('progrid_offline_wallpaper_url', url);
        } catch (e) {
            console.warn('LocalStorage wallpaper save overflow:', e);
        }
        return finalBase64;
    } catch (err) {
        console.warn('Wallpaper offline caching failed:', err);
        return url;
    }
}

let _wallpaperGalleryRendered = false;
function setupWallpaperGallery() {
    const galleryContainer = document.getElementById('wallpaper-gallery-container');
    const resetBgBtn = document.getElementById('reset-bg-btn');
    if (!galleryContainer) return;

    let dailyPage = 1;
    let isLoadingDaily = false;
    let dailyAutoCount = 0;
    const seenDailyIds = new Set();

    const getSavedSourceUrl = () => {
        try { return localStorage.getItem('progrid_offline_wallpaper_url') || ''; } catch { return ''; }
    };

    const createWpCardHtml = (wp, savedSrcUrl) => {
        const isCurrent = state.presetBg === 'custom' && (
            state.customBg === wp.full ||
            savedSrcUrl === wp.full ||
            (state.customBg && state.customBg.includes(wp.id))
        );
        const fallbackGrad = wp.gradient || 'linear-gradient(135deg, #1e293b, #0f172a)';
        const badge = wp.isDaily ? '<span class="wp-daily-badge">Daily</span>' : '';
        return `
            <div class="wallpaper-thumb-card ${isCurrent ? 'active' : ''}" data-url="${wp.full}" data-id="${wp.id}" title="${wp.name}" style="background: ${fallbackGrad};">
                <img src="${wp.thumb}" alt="${wp.name}" loading="lazy" onerror="this.style.opacity='0';" />
                ${badge}
                <span class="wp-label">${wp.name}</span>
            </div>
        `;
    };

    const bindWallpaperCardClick = (card) => {
        if (!card || card._wpBound) return;
        card._wpBound = true;
        card.addEventListener('click', () => {
            galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const url = card.getAttribute('data-url');
            state.presetBg = 'custom';
            state.customBg = url;
            try {
                localStorage.removeItem('progrid_offline_wallpaper');
                localStorage.setItem('progrid_offline_wallpaper_url', url);
            } catch (_) {}
            applyGlobalStyles();
            StorageEngine.save(state);
            if (navigator.vibrate) navigator.vibrate(25);

            downloadAndCacheWallpaper(url).then(cached => {
                if ((state.customBg === url || getSavedSourceUrl() === url) && cached && cached.startsWith('data:')) {
                    state.customBg = cached;
                    applyGlobalStyles();
                    StorageEngine.save(state);
                }
            });
        });
    };

    const updateSentinelState = (text, sub) => {
        const sentinel = document.getElementById('wp-daily-sentinel');
        if (!sentinel) return;
        const t = sentinel.querySelector('.wp-more-title');
        const s = sentinel.querySelector('.wp-more-sub');
        if (t) t.textContent = text;
        if (s) s.textContent = sub;
    };

    const loadMoreDailyWallpapers = async () => {
        if (isLoadingDaily) return;
        const sentinel = document.getElementById('wp-daily-sentinel');
        if (!sentinel) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            updateSentinelState('Offline Mode', 'Built-in & saved ready');
            return;
        }
        isLoadingDaily = true;
        updateSentinelState('Loading Daily...', 'Fetching 4 photos');
        const { items, offline, error } = await fetchDailyWallpaperBatch(dailyPage, 4, seenDailyIds);
        isLoadingDaily = false;

        if (offline) {
            updateSentinelState('Offline Mode', 'Built-in & saved ready');
            return;
        }
        if (error || !items || items.length === 0) {
            updateSentinelState('More Daily', 'Tap to retry loading');
            return;
        }

        dailyPage += 1;
        dailyAutoCount += 1;
        const savedSrcUrl = getSavedSourceUrl();
        const frag = document.createElement('div');
        frag.innerHTML = items.map(wp => createWpCardHtml(wp, savedSrcUrl)).join('');
        Array.from(frag.children).forEach(node => {
            galleryContainer.insertBefore(node, sentinel);
            bindWallpaperCardClick(node);
        });
        updateSentinelState('+4 Daily', dailyAutoCount >= 5 ? 'Tap for 4 more' : 'Scroll or tap for more');
    };

    const renderGalleryCards = () => {
        if (_wallpaperGalleryRendered) return;
        _wallpaperGalleryRendered = true;
        const savedSrcUrl = getSavedSourceUrl();
        let html = `
            <div class="wallpaper-thumb-card upload-custom-wp-card" id="gallery-upload-card" title="Upload Custom Photo / Wallpaper">
                <div class="upload-wp-content">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    <span>Upload</span>
                </div>
            </div>
        `;

        // If the user previously picked & cached a Daily API wallpaper, keep it accessible & highlighted offline too
        if (state.presetBg === 'custom' && savedSrcUrl && savedSrcUrl.includes('picsum.photos/') &&
            !WALLPAPER_COLLECTION.some(w => w.full === savedSrcUrl)) {
            const cachedOfflineThumb = (() => {
                try {
                    const c = localStorage.getItem('progrid_offline_wallpaper');
                    return c && c.startsWith('data:') ? c : savedSrcUrl;
                } catch { return savedSrcUrl; }
            })();
            const savedDailyWp = {
                id: 'daily-saved',
                name: 'Saved Daily',
                isDaily: true,
                gradient: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
                thumb: cachedOfflineThumb,
                full: savedSrcUrl
            };
            html += createWpCardHtml(savedDailyWp, savedSrcUrl);
        }

        WALLPAPER_COLLECTION.forEach(wp => {
            html += createWpCardHtml(wp, savedSrcUrl);
        });

        html += `
            <div class="wallpaper-thumb-card wp-daily-more-card" id="wp-daily-sentinel" title="Load 4 Daily Wallpapers">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 8v8M8 12h8"></path>
                </svg>
                <span class="wp-more-title" style="font-size:10px;font-weight:700;">+4 Daily</span>
                <span class="wp-more-sub">Scroll or tap for more</span>
            </div>
        `;

        galleryContainer.innerHTML = html;

        const uploadCard = document.getElementById('gallery-upload-card');
        const customBgInput = document.getElementById('custom-bg-input');
        if (uploadCard && customBgInput) {
            uploadCard.addEventListener('click', () => customBgInput.click());
        }

        galleryContainer.querySelectorAll('.wallpaper-thumb-card:not(.upload-custom-wp-card):not(.wp-daily-more-card)').forEach(bindWallpaperCardClick);

        const sentinel = document.getElementById('wp-daily-sentinel');
        if (sentinel) {
            sentinel.addEventListener('click', () => loadMoreDailyWallpapers());
            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((entries) => {
                    if (dailyAutoCount >= 5) return;
                    if (entries.some(en => en.isIntersecting)) {
                        loadMoreDailyWallpapers();
                    }
                }, { root: galleryContainer, rootMargin: '80px', threshold: 0.05 });
                io.observe(sentinel);
            }
        }
    };

    // Defer external thumbnail image fetches until Appearance tab / Edit Mode opens
    window.__ensureWallpaperGalleryRendered = renderGalleryCards;
    if (state.editMode) renderGalleryCards();

    if (resetBgBtn) {
        resetBgBtn.addEventListener('click', () => {
            galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
            localStorage.removeItem('progrid_offline_wallpaper');
            localStorage.removeItem('progrid_offline_wallpaper_url');
            localStorage.removeItem('progrid_custom_gradients');
            renderCustomGradientThumbs();
            state.presetBg = '1';
            state.customBg = null;
            applyGlobalStyles();
            StorageEngine.save(state);
            if (navigator.vibrate) navigator.vibrate(25);
            if (window.showToast) window.showToast('Background & custom colors reset to default');
        });
    }
}

const CUSTOM_GRADIENTS_KEY = 'progrid_custom_gradients';

function loadCustomGradients() {
    try {
        const raw = localStorage.getItem(CUSTOM_GRADIENTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCustomGradients(list) {
    try {
        localStorage.setItem(CUSTOM_GRADIENTS_KEY, JSON.stringify((list || []).slice(-6)));
    } catch (_) {}
}

function renderCustomGradientThumbs() {
    const presetsList = document.getElementById('bg-presets-list');
    const addBtn = document.getElementById('custom-bg-btn');
    if (!presetsList || !addBtn) return;

    presetsList.querySelectorAll('.bg-thumb.custom-grad-thumb').forEach(el => el.remove());

    const list = loadCustomGradients();
    list.forEach(item => {
        if (!item || !item.gradient) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bg-thumb custom-grad-thumb';
        btn.setAttribute('data-preset', 'custom');
        btn.setAttribute('data-custom-grad', item.gradient);
        btn.title = 'Custom Dual Gradient';
        btn.style.background = item.gradient;
        btn.addEventListener('click', () => {
            state.presetBg = 'custom';
            state.customBg = item.gradient;
            localStorage.removeItem('progrid_offline_wallpaper');
            const galleryContainer = document.getElementById('wallpaper-gallery-container');
            if (galleryContainer) {
                galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
            }
            applyGlobalStyles();
            StorageEngine.save(state);
        });
        presetsList.insertBefore(btn, addBtn);
    });
}

function setupGradientStudio() {
    const modal = document.getElementById('custom-gradient-modal');
    const openBtn = document.getElementById('custom-bg-btn');
    const closeBtn = document.getElementById('gradient-modal-close-btn');
    const cancelBtn = document.getElementById('gradient-cancel-btn');
    const applyBtn = document.getElementById('gradient-apply-btn');
    const p1 = document.getElementById('gradient-picker-1');
    const p2 = document.getElementById('gradient-picker-2');
    const hex1 = document.getElementById('gradient-hex-1');
    const hex2 = document.getElementById('gradient-hex-2');
    const swapBtn = document.getElementById('gradient-swap-btn');
    const previewBox = document.getElementById('gradient-preview-box');
    const previewLabel = document.getElementById('gradient-preview-label');
    const dirButtons = document.querySelectorAll('.gradient-dir-btn');
    const duoButtons = document.querySelectorAll('.gradient-duo-btn');

    if (!modal || !openBtn) return;

    renderCustomGradientThumbs();

    let currentDir = '135deg';

    function getGradientString() {
        const c1 = p1 ? p1.value : '#1e3a8a';
        const c2 = p2 ? p2.value : '#0f172a';
        if (currentDir === 'radial') {
            return `radial-gradient(circle at 50% 40%, ${c1} 0%, ${c2} 100%)`;
        }
        return `linear-gradient(${currentDir}, ${c1} 0%, ${c2} 100%)`;
    }

    function updatePreview() {
        const grad = getGradientString();
        if (previewBox) previewBox.style.background = grad;
        if (hex1 && p1) hex1.textContent = p1.value.toUpperCase();
        if (hex2 && p2) hex2.textContent = p2.value.toUpperCase();
        if (previewLabel) previewLabel.textContent = currentDir === 'radial' ? 'Radial Center' : `${currentDir} Linear`;
    }

    openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        modal.style.display = 'flex';
        updatePreview();
    });

    const closeModal = () => { modal.style.display = 'none'; };
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    if (p1) p1.addEventListener('input', updatePreview);
    if (p2) p2.addEventListener('input', updatePreview);

    if (swapBtn && p1 && p2) {
        swapBtn.addEventListener('click', () => {
            const temp = p1.value;
            p1.value = p2.value;
            p2.value = temp;
            updatePreview();
        });
    }

    dirButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            dirButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDir = btn.getAttribute('data-dir');
            updatePreview();
        });
    });

    duoButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (p1) p1.value = btn.getAttribute('data-c1');
            if (p2) p2.value = btn.getAttribute('data-c2');
            updatePreview();
        });
    });

    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            const grad = getGradientString();
            state.presetBg = 'custom';
            state.customBg = grad;
            localStorage.removeItem('progrid_offline_wallpaper');

            const galleryContainer = document.getElementById('wallpaper-gallery-container');
            if (galleryContainer) {
                galleryContainer.querySelectorAll('.wallpaper-thumb-card').forEach(c => c.classList.remove('active'));
            }

            const existingGrads = loadCustomGradients().filter(g => g && g.gradient !== grad);
            existingGrads.push({ id: `cg_${Date.now()}`, gradient: grad });
            saveCustomGradients(existingGrads);
            renderCustomGradientThumbs();

            applyGlobalStyles();
            StorageEngine.save(state);
            closeModal();
            if (window.showToast) window.showToast('Custom dual gradient applied to workspace');
            if (navigator.vibrate) navigator.vibrate(30);
        });
    }
}

/* ==========================================================================
   Workspaces & Skins Engine (3 Rich Starter Skins + Unlimited Custom Skins)
   ========================================================================== */
const SKINS_COLLECTION_KEY = 'prospace_skins_collection_v2';
const CUSTOM_SKIN_INIT_KEY = 'prospace_custom_skin_initialized_v1';
const DEFAULT_CUSTOM_SKIN_ID = 'skin-custom-default';

function createDefaultCustomSkinEntry(seedWidgets = []) {
    const validWidgets = Array.isArray(seedWidgets) ? JSON.parse(JSON.stringify(seedWidgets)) : [];
    const activeCount = validWidgets.filter(w => !w.isHidden).length;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return {
        id: DEFAULT_CUSTOM_SKIN_ID,
        name: 'Custom Skin',
        presetKey: null,
        accent: '#f59e0b',
        isUserSaved: true,
        date: activeCount > 0 ? dateStr : 'Empty',
        count: activeCount,
        widgets: validWidgets
    };
}

function createDefaultStarterSkins(initialCustomWidgets = []) {
    return [
        {
            id: 'skin-essential',
            name: 'Essential',
            presetKey: 'essential',
            accent: '#3b82f6',
            subtitle: 'Clock, Weather, Search, Calendar & Google Apps',
            isUserSaved: false,
            date: 'Starter'
        },
        {
            id: 'skin-markets',
            name: 'Markets',
            presetKey: 'markets',
            accent: '#10b981',
            subtitle: 'USD & Gold, Bitcoin, Forex Sessions, News & Trading',
            isUserSaved: false,
            date: 'Trading'
        },
        {
            id: 'skin-focus',
            name: 'Focus',
            presetKey: 'focus',
            accent: '#8b5cf6',
            subtitle: 'Pomodoro, Clock, Tasks, Notes, Quote & AI Tools',
            isUserSaved: false,
            date: 'Deep Work'
        },
        createDefaultCustomSkinEntry(initialCustomWidgets)
    ];
}

function ensureDefaultCustomSkin(seedWidgets = []) {
    try {
        if (localStorage.getItem(CUSTOM_SKIN_INIT_KEY) === '1') return;
        const skins = loadCustomWorkspaces();
        const hasCustomSkin = skins.some(s =>
            s && (s.id === DEFAULT_CUSTOM_SKIN_ID || (s.name || '').trim().toLowerCase() === 'custom skin')
        );
        if (!hasCustomSkin) {
            skins.push(createDefaultCustomSkinEntry(seedWidgets));
            saveCustomWorkspaces(skins);
        } else if (Array.isArray(seedWidgets) && seedWidgets.length > 0) {
            const idx = skins.findIndex(s => s && s.id === DEFAULT_CUSTOM_SKIN_ID);
            if (idx >= 0 && (!Array.isArray(skins[idx].widgets) || skins[idx].widgets.length === 0)) {
                skins[idx] = createDefaultCustomSkinEntry(seedWidgets);
                saveCustomWorkspaces(skins);
            }
        }
        localStorage.setItem(CUSTOM_SKIN_INIT_KEY, '1');
    } catch {}
}

function loadCustomWorkspaces() {
    try {
        const rawV2 = localStorage.getItem(SKINS_COLLECTION_KEY);
        if (rawV2) {
            const parsed = JSON.parse(rawV2);
            if (Array.isArray(parsed)) {
                // Remove legacy auto-migrated Custom Skin 1/2/3 slot placeholders while keeping user-created skins
                const cleaned = parsed.filter(s => {
                    if (!s || typeof s !== 'object') return false;
                    const isLegacySlot = typeof s.id === 'string' && /^skin-slot[123]-/.test(s.id);
                    const isDefaultLegacyName = /^(Custom\s*(Skin|slot)?\s*[123]|Slot\s*[123])$/i.test((s.name || '').trim());
                    return !(isLegacySlot && isDefaultLegacyName);
                });
                if (cleaned.length !== parsed.length) {
                    saveCustomWorkspaces(cleaned);
                }
                return cleaned;
            }
        }
        const starter = createDefaultStarterSkins();
        saveCustomWorkspaces(starter);
        return starter;
    } catch {
        return createDefaultStarterSkins();
    }
}

function saveCustomWorkspaces(list) {
    try {
        localStorage.setItem(SKINS_COLLECTION_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch {}
}

function getSkinWidgetsForCurrentScreen(skinObj) {
    const cols = grid ? grid.columns : 4;
    if (!skinObj) return buildPresetSkinWidgets('essential', cols);
    if (skinObj.isUserSaved && Array.isArray(skinObj.widgets)) {
        return JSON.parse(JSON.stringify(skinObj.widgets));
    }
    if (skinObj.presetKey) {
        return JSON.parse(JSON.stringify(buildPresetSkinWidgets(skinObj.presetKey, cols)));
    }
    return Array.isArray(skinObj.widgets) ? JSON.parse(JSON.stringify(skinObj.widgets)) : [];
}

function applyWorkspacePreset(skinId) {
    let targetWidgets = null;
    let name = '';

    grid.updateMetrics(state.gridDensity);

    if (skinId === 'default' || skinId === 'essential') {
        targetWidgets = buildPresetSkinWidgets('essential', grid.columns);
        name = 'Essential';
    } else {
        const skins = loadCustomWorkspaces();
        const found = skins.find(s => s.id === skinId);
        if (found) {
            targetWidgets = getSkinWidgetsForCurrentScreen(found);
            name = found.name || 'Custom Skin';
        }
    }

    if (!targetWidgets) return;

    // Ensure all community widgets required by this workspace are registered as installed
    targetWidgets.forEach(w => {
        if (!['shortcut', 'search', 'clock', 'folder'].includes(w.type)) {
            if (!widgetHub.isInstalled(w.type)) {
                widgetHub.installedIds.push(w.type);
            }
        }
    });
    widgetHub.saveInstalledIds();

    state.widgets = targetWidgets;
    state.widgets.forEach(w => {
        w.isHidden = false;
        delete w._preShrinkLayout;
        delete w._autoHiddenByViewport;
        w.idealLayout = { x: w.x, y: w.y, w: w.w, h: w.h, baseCols: grid.columns };
    });
    grid.resolveAllFinalOverlaps(state.widgets);
    grid.captureIdealLayouts(state.widgets, grid.columns);
    StorageEngine.save(state);
    renderGrid();
    renderInstalledDrawerList();
    if (activeDrawerSubtab === 'marketplace') renderMarketplaceDrawerList();

    if (window.showToast) window.showToast(`Applied '${name}' skin`);
    if (navigator.vibrate) navigator.vibrate(40);
}

function saveCurrentLayoutToSlot(skinId) {
    const skins = loadCustomWorkspaces();
    const idx = skins.findIndex(s => s.id === skinId);
    const count = (state.widgets || []).filter(w => !w.isHidden).length;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const snapshot = JSON.parse(JSON.stringify(state.widgets || []));

    if (idx >= 0) {
        skins[idx] = {
            ...skins[idx],
            isUserSaved: true,
            date: dateStr,
            count,
            widgets: snapshot
        };
        saveCustomWorkspaces(skins);
        renderCustomWorkspacesUI();
        if (window.showToast) window.showToast(`Updated '${skins[idx].name}' with current layout`);
    } else {
        const newSkin = {
            id: `skin-custom-${Date.now()}`,
            name: `Skin ${skins.length + 1}`,
            presetKey: null,
            accent: '#3b82f6',
            isUserSaved: true,
            date: dateStr,
            count,
            widgets: snapshot
        };
        skins.push(newSkin);
        saveCustomWorkspaces(skins);
        renderCustomWorkspacesUI();
        if (window.showToast) window.showToast(`Saved '${newSkin.name}'`);
    }
    if (navigator.vibrate) navigator.vibrate(35);
}

function createBlankSkinSlot() {
    const skins = loadCustomWorkspaces();
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const blankSkin = {
        id: `skin-blank-${Date.now()}`,
        name: `Blank ${skins.length + 1}`,
        presetKey: null,
        accent: '#64748b',
        isUserSaved: true,
        date: dateStr,
        count: 0,
        widgets: []
    };
    skins.push(blankSkin);
    saveCustomWorkspaces(skins);
    applyWorkspacePreset(blankSkin.id);
    renderCustomWorkspacesUI();
    if (window.showToast) window.showToast(`Created '${blankSkin.name}' — ready to add widgets`);
}

function clearCustomWorkspaceSlot(skinId) {
    let skins = loadCustomWorkspaces();
    const target = skins.find(s => s.id === skinId);
    if (!target) return;
    skins = skins.filter(s => s.id !== skinId);
    saveCustomWorkspaces(skins);
    renderCustomWorkspacesUI();
    if (window.showToast) window.showToast(`Deleted '${target.name}'`);
}

function renameCustomWorkspaceSlot(skinId) {
    const skins = loadCustomWorkspaces();
    const target = skins.find(s => s.id === skinId);
    if (!target) return;
    const newName = prompt('Enter new skin name:', target.name || 'My Skin');
    if (newName !== null && newName.trim().length > 0) {
        target.name = newName.trim().slice(0, 24);
        saveCustomWorkspaces(skins);
        renderCustomWorkspacesUI();
        if (window.showToast) window.showToast(`Renamed to '${target.name}'`);
        if (navigator.vibrate) navigator.vibrate(25);
    }
}

function renderCustomWorkspacesUI() {
    const container = document.getElementById('unified-workspaces-grid');
    if (!container) return;

    const skins = loadCustomWorkspaces();
    let html = '';

    skins.forEach((skin) => {
        const previewWidgets = skin.isUserSaved
            ? (skin.widgets || [])
            : buildPresetSkinWidgets(skin.presetKey, grid ? grid.columns : 4);
        const wCount = typeof skin.count === 'number' && skin.isUserSaved
            ? skin.count
            : previewWidgets.filter(w => !w.isHidden).length;
        const summary = skin.subtitle && !skin.isUserSaved
            ? skin.subtitle
            : (wCount === 0
                ? 'Empty blank canvas'
                : `${wCount} widget${wCount === 1 ? '' : 's'} · Saved ${skin.date || 'Custom'}`);

        html += `
            <div class="custom-workspace-slot" data-slot="${skin.id}">
                <div class="custom-slot-active-top">
                    <div class="custom-slot-name-group">
                        <span class="custom-slot-accent-dot" style="background: ${skin.accent || '#3b82f6'};"></span>
                        <span class="custom-slot-name" id="custom-slot-name-${skin.id}" title="${skin.name}">${skin.name}</span>
                        <button type="button" class="custom-slot-rename-btn" data-slot="${skin.id}" title="Rename Skin">
                            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                    </div>
                    <button type="button" class="custom-slot-backup-btn" data-slot="${skin.id}" title="Backup &amp; Restore ${skin.name}">
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                    </button>
                </div>
                <div class="custom-slot-tags" title="${summary}">${summary}</div>
                <div class="custom-slot-actions">
                    <button type="button" class="custom-slot-apply-btn" data-slot="${skin.id}">Apply</button>
                    <button type="button" class="custom-slot-overwrite-btn" data-slot="${skin.id}" title="Overwrite with current layout">
                        <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                            <polyline points="17 21 17 13 7 13 7 21"></polyline>
                        </svg>
                        <span>Save</span>
                    </button>
                    <button type="button" class="custom-slot-clear-btn" data-slot="${skin.id}" title="Delete skin">
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    });

    html += `
        <div class="custom-workspace-slot empty" id="unified-skin-plus-btn" title="New blank skin, import or store">
            <div class="custom-slot-save-icon">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
            </div>
            <span class="custom-slot-empty-title">New / Import Skin</span>
            <span style="font-size: 8.5px; color: var(--text-secondary); opacity: 0.72;">Blank, Save, File or Store</span>
        </div>
    `;

    container.innerHTML = html;

    const plusCard = document.getElementById('unified-skin-plus-btn');
    if (plusCard) {
        plusCard.addEventListener('click', () => openSkinPlusModal());
    }

    container.querySelectorAll('.custom-slot-rename-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            renameCustomWorkspaceSlot(btn.getAttribute('data-slot'));
        });
    });

    container.querySelectorAll('.custom-slot-backup-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openSkinBackupModal(btn.getAttribute('data-slot'));
        });
    });

    container.querySelectorAll('.custom-slot-apply-btn[data-slot]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            applyWorkspacePreset(btn.getAttribute('data-slot'));
        });
    });

    container.querySelectorAll('.custom-slot-overwrite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            saveCurrentLayoutToSlot(btn.getAttribute('data-slot'));
        });
    });

    container.querySelectorAll('.custom-slot-clear-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearCustomWorkspaceSlot(btn.getAttribute('data-slot'));
        });
    });
}

function openSkinPlusModal() {
    const modal = document.getElementById('skin-plus-modal');
    if (!modal) return;
    modal.style.display = 'flex';
}

function closeSkinPlusModal() {
    const modal = document.getElementById('skin-plus-modal');
    if (modal) modal.style.display = 'none';
}

function updateWorkspaceDensityUI() {
    const selector = document.getElementById('ws-density-selector');
    if (!selector) return;
    const currentDensity = state.gridDensity || 'standard';
    selector.querySelectorAll('.ws-density-btn').forEach(btn => {
        const d = btn.getAttribute('data-density');
        btn.classList.toggle('active', d === currentDensity);
    });


    const gapSelector = document.getElementById('ws-gap-selector');
    if (gapSelector) {
        const currentGap = Number(state.gridGap ?? grid.gap);
        gapSelector.querySelectorAll('.ws-gap-btn').forEach(btn => {
            btn.classList.toggle('active', Number(btn.getAttribute('data-gap')) === currentGap);
        });
    }
}

function applyGridLayoutChange() {
    if (!container) return false;
    const oldCols = currentColumnsCount;
    document.body.classList.add('grid-layout-changing');
    grid.resolveAllFinalOverlaps(state.widgets, oldCols);
    currentColumnsCount = grid.columns;
    StorageEngine.save(state);
    // Fast in-place geometry sync (falls back to full renderGrid only if widget visibility changed)
    const rebuilt = syncAllWidgetsDomWithoutRebuild();
    // Rebuild grid guides whenever the matrix changes; in normal mode remove stale ones
    // so hidden guide DOM doesn't linger in memory.
    const staleVisuals = container.querySelectorAll('.grid-cell-visual');
    if (staleVisuals.length) staleVisuals.forEach(c => c.remove());
    if (state.editMode) ensureGridCellVisuals();
    updateEditModeScale();
    requestAnimationFrame(() => {
        requestAnimationFrame(() => document.body.classList.remove('grid-layout-changing'));
    });

    const hiddenPill = document.getElementById('hidden-widgets-pill');
    const hiddenCountEl = document.getElementById('hidden-widgets-count');
    const hiddenCount = (state.widgets || []).filter(item => item.isHidden).length;
    if (hiddenPill && hiddenCountEl) {
        if (state.editMode && hiddenCount > 0) {
            hiddenCountEl.textContent = `Hidden (${hiddenCount})`;
            hiddenPill.style.display = 'inline-flex';
        } else {
            hiddenPill.style.display = 'none';
        }
    }
    return rebuilt;
}

function applyGridDensity(density) {
    const valid = ['dense', 'compact', 'standard', 'spacious'].includes(density) ? density : 'standard';
    state.gridDensity = grid.setDensity(valid);
    grid.updateMetrics(state.gridDensity, state.gridGap);
    applyGridLayoutChange();
    if (state.editMode) updateEditModeScale();
    updateWorkspaceDensityUI();
    const autoHiddenCount = (state.widgets || []).filter(w => w._autoHiddenByViewport).length;
    if (autoHiddenCount > 0 && window.showToast) {
        window.showToast(`${autoHiddenCount} widget(s) hidden at this scale — they return when space allows`);
    }
    if (navigator.vibrate) navigator.vibrate(25);
}

const GRID_GAP_OPTIONS = [4, 8, 16, 32]; // XS / S / M / L
function normalizeGridGap(gap, fallback = 16) {
    const n = gap !== null && gap !== undefined ? Number(gap) : NaN;
    if (n === 0) return 4; // legacy 0 -> XS (subtle, never sticky)
    if (n === 24) return 32; // legacy L -> new L
    return GRID_GAP_OPTIONS.includes(n) ? n : fallback;
}

function applyGridGap(gap) {
    const validGap = normalizeGridGap(gap, 16);
    grid.setDensity(state.gridDensity || 'standard');
    grid.updateMetrics(state.gridDensity, validGap);
    state.gridGap = validGap;
    applyGridLayoutChange();
    updateWorkspaceDensityUI();
    if (navigator.vibrate) navigator.vibrate(25);
}

function setupWorkspacesUI() {
    const skinsSubtabBtn = document.getElementById('ws-subtab-skins');
    const layoutSubtabBtn = document.getElementById('ws-subtab-layout');
    const skinsView = document.getElementById('ws-view-skins');
    const layoutView = document.getElementById('ws-view-layout');

    if (skinsSubtabBtn && layoutSubtabBtn) {
        skinsSubtabBtn.addEventListener('click', () => {
            skinsSubtabBtn.classList.add('active');
            layoutSubtabBtn.classList.remove('active');
            if (skinsView) skinsView.classList.add('active');
            if (layoutView) layoutView.classList.remove('active');
            renderCustomWorkspacesUI();
        });

        layoutSubtabBtn.addEventListener('click', () => {
            layoutSubtabBtn.classList.add('active');
            skinsSubtabBtn.classList.remove('active');
            if (layoutView) layoutView.classList.add('active');
            if (skinsView) skinsView.classList.remove('active');
            updateWorkspaceDensityUI();
        });
    }

    const densitySelector = document.getElementById('ws-density-selector');
    if (densitySelector) {
        densitySelector.querySelectorAll('.ws-density-btn').forEach(btn => {
            btn.addEventListener('click', () => applyGridDensity(btn.getAttribute('data-density')));
        });
    }

    const gapSelector = document.getElementById('ws-gap-selector');
    if (gapSelector) {
        gapSelector.querySelectorAll('.ws-gap-btn').forEach(btn => {
            btn.addEventListener('click', () => applyGridGap(btn.getAttribute('data-gap')));
        });
    }

    const plusModal = document.getElementById('skin-plus-modal');
    const plusCloseBtn = document.getElementById('skin-plus-close-btn');
    const plusBlankBtn = document.getElementById('skin-plus-new-blank-btn');
    const plusSaveBtn = document.getElementById('skin-plus-save-current-btn');
    const plusImportBtn = document.getElementById('skin-plus-import-json-btn');
    const plusStoreSoonBtn = document.getElementById('skin-plus-store-soon-btn');
    const backupFileInput = document.getElementById('skin-backup-file-input');

    if (plusCloseBtn) plusCloseBtn.addEventListener('click', closeSkinPlusModal);
    if (plusModal) {
        plusModal.addEventListener('click', (e) => {
            if (e.target === plusModal) closeSkinPlusModal();
        });
    }
    if (plusBlankBtn) {
        plusBlankBtn.addEventListener('click', () => {
            closeSkinPlusModal();
            createBlankSkinSlot();
        });
    }
    if (plusSaveBtn) {
        plusSaveBtn.addEventListener('click', () => {
            closeSkinPlusModal();
            saveCurrentLayoutToSlot(null);
        });
    }
    if (plusImportBtn && backupFileInput) {
        plusImportBtn.addEventListener('click', () => {
            activeBackupSlotKey = '__new_import__';
            closeSkinPlusModal();
            backupFileInput.value = '';
            backupFileInput.click();
        });
    }
    if (plusStoreSoonBtn) {
        plusStoreSoonBtn.addEventListener('click', () => {
            if (window.showToast) window.showToast('Skin Store is coming soon in future updates');
        });
    }

    renderCustomWorkspacesUI();
    updateWorkspaceDensityUI();
    setupSkinBackupModal();
}

let activeBackupSlotKey = null;

function openSkinBackupModal(skinId) {
    activeBackupSlotKey = skinId;
    const skins = loadCustomWorkspaces();
    const slotData = skins.find(s => s.id === skinId);
    if (!slotData) return;

    const modal = document.getElementById('skin-backup-modal');
    const titleEl = document.getElementById('skin-modal-slot-title');
    const subEl = document.getElementById('skin-modal-slot-sub');
    if (!modal) return;

    const resolvedWidgets = getSkinWidgetsForCurrentScreen(slotData);
    if (titleEl) titleEl.textContent = slotData.name || 'Custom Skin';
    if (subEl) subEl.textContent = `${resolvedWidgets.length} widgets • ${slotData.date || 'Custom'}`;

    modal.style.display = 'flex';
}

function closeSkinBackupModal() {
    const modal = document.getElementById('skin-backup-modal');
    if (modal) modal.style.display = 'none';
    activeBackupSlotKey = null;
}

function setupSkinBackupModal() {
    const modal = document.getElementById('skin-backup-modal');
    const closeBtn = document.getElementById('skin-backup-close-btn');
    const exportBtn = document.getElementById('skin-backup-export-btn');
    const importBtn = document.getElementById('skin-backup-import-btn');
    const fileInput = document.getElementById('skin-backup-file-input');

    if (!modal) return;

    if (closeBtn) closeBtn.onclick = closeSkinBackupModal;
    modal.onclick = (e) => {
        if (e.target === modal) closeSkinBackupModal();
    };

    if (exportBtn) {
        exportBtn.onclick = () => {
            if (!activeBackupSlotKey) return;
            const skins = loadCustomWorkspaces();
            const slotData = skins.find(s => s.id === activeBackupSlotKey);
            const exportWidgets = slotData ? getSkinWidgetsForCurrentScreen(slotData) : null;
            if (!slotData || !exportWidgets) {
                if (window.showToast) window.showToast('No widgets in this skin to backup');
                return;
            }

            const payload = {
                version: "1.0",
                prospaceVersion: APP_VERSION,
                progridVersion: APP_VERSION,
                exportedAt: new Date().toISOString(),
                skinName: slotData.name || "Custom Skin",
                widgets: exportWidgets
            };

            const safeFilename = (slotData.name || activeBackupSlotKey)
                .toLowerCase()
                .replace(/[^a-z0-9_-]/g, '-')
                .replace(/-+/g, '-') + '-skin.json';

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", safeFilename);
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();

            if (window.showToast) window.showToast(`Backup exported: ${safeFilename}`);
            if (navigator.vibrate) navigator.vibrate(35);
            closeSkinBackupModal();
        };
    }

    if (importBtn && fileInput) {
        importBtn.onclick = () => {
            fileInput.value = '';
            fileInput.click();
        };

        fileInput.onchange = (e) => {
            const file = e.target.files[0];
            if (!file || !activeBackupSlotKey) return;

            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    let importedWidgets = null;
                    let importedName = null;

                    if (Array.isArray(parsed)) {
                        importedWidgets = parsed;
                    } else if (parsed && Array.isArray(parsed.widgets)) {
                        importedWidgets = parsed.widgets;
                        importedName = parsed.skinName || null;
                    }

                    if (importedWidgets && Array.isArray(importedWidgets)) {
                        const skins = loadCustomWorkspaces();
                        const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        const existingIdx = skins.findIndex(s => s.id === activeBackupSlotKey);

                        if (existingIdx >= 0) {
                            skins[existingIdx] = {
                                ...skins[existingIdx],
                                name: importedName || skins[existingIdx].name,
                                isUserSaved: true,
                                date: dateStr,
                                count: importedWidgets.length,
                                widgets: importedWidgets
                            };
                        } else {
                            skins.push({
                                id: `skin-import-${Date.now()}`,
                                name: importedName || file.name.replace(/\.json$/i, '').slice(0, 22) || `Imported ${skins.length + 1}`,
                                presetKey: null,
                                accent: '#06b6d4',
                                isUserSaved: true,
                                date: dateStr,
                                count: importedWidgets.length,
                                widgets: importedWidgets
                            });
                        }

                        saveCustomWorkspaces(skins);
                        renderCustomWorkspacesUI();
                        if (window.showToast) window.showToast(`Skin imported (${importedWidgets.length} widgets)`);
                        if (navigator.vibrate) navigator.vibrate(40);
                        closeSkinBackupModal();
                    } else {
                        if (window.showToast) window.showToast('Invalid skin file: no widgets found');
                    }
                } catch {
                    if (window.showToast) window.showToast('Error reading JSON file');
                }
            };
            reader.readAsText(file);
        };
    }
}

function setupAppearanceSubtabs() {
    const subtabWallpapers = document.getElementById('app-subtab-wallpapers');
    const subtabThemes = document.getElementById('app-subtab-themes');
    const viewWallpapers = document.getElementById('appearance-view-wallpapers');
    const viewThemes = document.getElementById('appearance-view-themes');

    if (subtabWallpapers && subtabThemes && viewWallpapers && viewThemes) {
        subtabWallpapers.addEventListener('click', () => {
            subtabWallpapers.classList.add('active');
            subtabThemes.classList.remove('active');
            viewWallpapers.classList.add('active');
            viewThemes.classList.remove('active');
        });

        subtabThemes.addEventListener('click', () => {
            subtabThemes.classList.add('active');
            subtabWallpapers.classList.remove('active');
            viewThemes.classList.add('active');
            viewWallpapers.classList.remove('active');
        });
    }

    // Initialize Theme Option Cards
    let lastGlassStyle = (state.designTheme === 'frosted-glass') ? 'frosted-glass' : 'dark-glass';
    const syncGlassCardUI = () => {
        const glassCard = document.getElementById('glass-theme-card');
        const frostedBtn = document.getElementById('glass-style-frosted-btn');
        const tintedBtn = document.getElementById('glass-style-tinted-btn');
        const isGlassActive = state.designTheme === 'frosted-glass' || state.designTheme === 'dark-glass';
        const activeStyle = isGlassActive ? state.designTheme : lastGlassStyle;
        if (glassCard) {
            glassCard.setAttribute('data-theme', activeStyle);
            glassCard.classList.toggle('active', isGlassActive);
            const badge = glassCard.querySelector('.theme-card-badge');
            if (badge) badge.textContent = isGlassActive ? 'Active' : 'Select';
        }
        if (frostedBtn) frostedBtn.classList.toggle('active', activeStyle === 'frosted-glass');
        if (tintedBtn) tintedBtn.classList.toggle('active', activeStyle === 'dark-glass');
    };
    window.__syncGlassCardUI = syncGlassCardUI;

    document.querySelectorAll('.theme-option-card').forEach(card => {
        const isComingSoon = card.classList.contains('coming-soon');
        const isGlassCard = card.id === 'glass-theme-card';
        if (!isGlassCard) {
            const theme = card.getAttribute('data-theme');
            const isActive = (state.designTheme || 'dark-glass') === theme;
            card.classList.toggle('active', isActive);
            const badge = card.querySelector('.theme-card-badge');
            if (badge && !isComingSoon) badge.textContent = isActive ? 'Active' : 'Select';
        }

        card.addEventListener('click', () => {
            if (isComingSoon) return;
            if (navigator.vibrate) navigator.vibrate(25);
            const targetTheme = isGlassCard ? lastGlassStyle : card.getAttribute('data-theme');
            applyDesignTheme(targetTheme);
        });
    });

    const frostedBtn = document.getElementById('glass-style-frosted-btn');
    const tintedBtn = document.getElementById('glass-style-tinted-btn');
    if (frostedBtn && tintedBtn) {
        frostedBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            lastGlassStyle = 'frosted-glass';
            if (navigator.vibrate) navigator.vibrate(25);
            applyDesignTheme('frosted-glass');
        });
        tintedBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            lastGlassStyle = 'dark-glass';
            if (navigator.vibrate) navigator.vibrate(25);
            applyDesignTheme('dark-glass');
        });
    }
    syncGlassCardUI();

    const m3DarkBtn = document.getElementById('m3-tone-dark-btn');
    const m3LightBtn = document.getElementById('m3-tone-light-btn');

    if (m3DarkBtn && m3LightBtn) {
        m3DarkBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            state.theme = 'dark';
            document.body.classList.remove('light-mode');
            m3DarkBtn.classList.add('active');
            m3LightBtn.classList.remove('active');
            if (state.designTheme !== 'material3') {
                applyDesignTheme('material3');
            } else {
                StorageEngine.save(state);
                applyGlobalStyles();
                renderGrid();
            }
            if (navigator.vibrate) navigator.vibrate(25);
        });

        m3LightBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            state.theme = 'light';
            document.body.classList.add('light-mode');
            m3LightBtn.classList.add('active');
            m3DarkBtn.classList.remove('active');
            if (state.designTheme !== 'material3') {
                applyDesignTheme('material3');
            } else {
                StorageEngine.save(state);
                applyGlobalStyles();
                renderGrid();
            }
            if (navigator.vibrate) navigator.vibrate(25);
        });
    }
}

function applyDesignTheme(theme) {
    if (theme === 'liquid-glass') return; // disabled until future release
    state.designTheme = theme;
    state.widgets.forEach(w => {
        w.isGlass = (theme !== 'material3');
        w.manualGlassConfig = false;
    });
    document.body.classList.remove('theme-liquid-glass', 'theme-frosted-glass', 'theme-dark-glass', 'theme-material3');
    document.body.classList.add(`theme-${theme}`);
    StorageEngine.save(state);

    document.querySelectorAll('.theme-option-card').forEach(card => {
        const cardTheme = card.getAttribute('data-theme');
        const isComingSoon = card.classList.contains('coming-soon');
        const isGlassCard = card.id === 'glass-theme-card';
        const isActive = isGlassCard
            ? (theme === 'frosted-glass' || theme === 'dark-glass')
            : (cardTheme === theme);
        card.classList.toggle('active', isActive);
        const badge = card.querySelector('.theme-card-badge');
        if (badge && !isComingSoon) {
            badge.textContent = isActive ? 'Active' : 'Select';
        }
    });
    if (window.__syncGlassCardUI) window.__syncGlassCardUI();

    renderGrid();
}

function setupStoreDrag(itemEl) {
    let type = itemEl.getAttribute('data-type');
    let meta = window.WidgetGlobals.getMetadata(type);
    if (!meta) return;

    if (type === 'search') {
        meta.defaultW = 2; meta.defaultH = 1;
    }

    let dummy = null;
    let isDraggingInitiated = false;
    let startX = 0, startY = 0;
    let effectiveW = 1, effectiveH = 1;
    let dragStepX = grid.cellW + grid.gap;
    let dragStepY = grid.cellH + grid.gap;
    let dragBounds = null;
    let dragScale = 1;
    let lastDummyLeft = -1, lastDummyTop = -1;

    itemEl.addEventListener('pointerdown', (e) => {
        if (!state.editMode) return;
        startX = e.clientX;
        startY = e.clientY;
        isDraggingInitiated = false;
    });

    itemEl.addEventListener('pointermove', (e) => {
        if (!state.editMode) return;
        // In expanded browse mode, preserve smooth vertical scrolling without accidental drag-to-grid
        if (document.getElementById('edit-panel')?.classList.contains('expanded')) return;

        // Only engage drag session when swipe gesture is directed upward towards the grid
        if (!isDraggingInitiated) {
            const diffY = startY - e.clientY;
            const diffX = Math.abs(e.clientX - startX);
            
            if (diffY > 24 && diffY > diffX * 1.2) {
                effectiveW = Math.min(meta.defaultW, grid.columns);
                effectiveH = Math.min(meta.defaultH, grid.rowsCount);
                dragStepX = grid.cellW + grid.gap;
                dragStepY = grid.cellH + grid.gap;

                if (!grid.canFit(effectiveW, effectiveH, state.widgets)) {
                    return;
                }

                try {
                    itemEl.setPointerCapture(e.pointerId);
                } catch (err) {}

                isDraggingInitiated = true;
                itemEl.style.transform = 'scale(0.94)';
                itemEl.style.opacity = '0.75';
                if (navigator.vibrate) navigator.vibrate(40);
                initialWidgetsState = JSON.parse(JSON.stringify(state.widgets));

                dragBounds = container.getBoundingClientRect();
                dragScale = getWrapperScale();
                const posX = ((e.clientX - dragBounds.left) / dragScale) - 46;
                const posY = ((e.clientY - dragBounds.top) / dragScale) - 46;

                dummy = document.createElement('div');
                dummy.className = 'widget-wrapper dragging';
                dummy.style.width = `${gridSpanW(effectiveW)}px`;
                dummy.style.height = `${gridSpanH(effectiveH)}px`;
                dummy.style.left = '0';
                dummy.style.top = '0';
                dummy.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
                lastDummyLeft = posX;
                lastDummyTop = posY;
                dummy.style.background = 'rgba(255,255,255,0.18)';
                dummy.style.pointerEvents = 'none';
                container.appendChild(dummy);
                document.body.classList.add('is-interacting');

                if (ghost) ghost.classList.add('active');
                updateGhost({ x: 0, y: 0, w: effectiveW, h: effectiveH });
            }
            return;
        }

        if (!dummy) return;
        if (rAFActive) return;
        rAFActive = true;

        requestAnimationFrame(() => {
            if (!dummy) return;
            rAFActive = false;
            
            const posX = ((e.clientX - dragBounds.left) / dragScale) - 46;
            const posY = ((e.clientY - dragBounds.top) / dragScale) - 46;
            if (Math.abs(posX - lastDummyLeft) > 0.5 || Math.abs(posY - lastDummyTop) > 0.5) {
                lastDummyLeft = posX;
                lastDummyTop = posY;
                dummy.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
            }

            if (checkCollisionWithDeleteZone(e.clientX, e.clientY)) {
                if (deleteZone) deleteZone.classList.add('hovered');
                dummy.style.background = 'rgba(239, 68, 68, 0.4)';
                if (ghost) ghost.classList.remove('active');
            } else {
                if (deleteZone) deleteZone.classList.remove('hovered');
                dummy.style.background = 'rgba(255,255,255,0.18)';
                if (ghost) ghost.classList.add('active');
            }

            let liveX = Math.round((lastDummyLeft + 46 - (grid.offsetX || 0)) / dragStepX);
            let liveY = Math.round((lastDummyTop + 46 - (grid.offsetY || 0)) / dragStepY);
            liveX = Math.max(0, Math.min(liveX, grid.columns - effectiveW));
            liveY = Math.max(0, Math.min(liveY, grid.rowsCount - effectiveH));
            updateGhost({ x: liveX, y: liveY, w: effectiveW, h: effectiveH });
        });
    });

    itemEl.addEventListener('pointerup', (e) => {
        itemEl.style.transform = '';
        itemEl.style.opacity = '';

        // If user tapped without dragging towards grid, abort without adding widget
        if (!isDraggingInitiated || !dummy) {
            try {
                if (itemEl.hasPointerCapture && itemEl.hasPointerCapture(e.pointerId)) {
                    itemEl.releasePointerCapture(e.pointerId);
                }
            } catch (err) {}
            return;
        }

        try {
            if (itemEl.hasPointerCapture && itemEl.hasPointerCapture(e.pointerId)) {
                itemEl.releasePointerCapture(e.pointerId);
            }
        } catch (err) {}
        dummy.remove();
        dummy = null;
        isDraggingInitiated = false;
        document.body.classList.remove('is-interacting');
        if (ghost) ghost.classList.remove('active');

        if (deleteZone && deleteZone.classList.contains('hovered')) {
            deleteZone.classList.remove('hovered');
            return;
        }

        let finalX = 0;
        let finalY = 0;
        if (ghost) {
            finalX = Math.round((parseFloat(ghost.style.left) - (grid.offsetX || 0)) / dragStepX);
            finalY = Math.round((parseFloat(ghost.style.top) - (grid.offsetY || 0)) / dragStepY);
        }

        if (!grid.canFit(effectiveW, effectiveH, state.widgets)) {
            if (window.showToast) window.showToast("No available space left!");
            return;
        }

        const newWidget = {
            id: `w-${Date.now()}`,
            type: type,
            x: finalX,
            y: finalY,
            w: effectiveW,
            h: effectiveH,
            ...JSON.parse(JSON.stringify(meta.defaultConfig || {}))
        };
        
        newWidget.idealLayout = { x: newWidget.x, y: newWidget.y, w: newWidget.w, h: newWidget.h, baseCols: grid.columns };
        
        state.widgets.push(newWidget);
        grid.resolveAllFinalOverlaps(state.widgets);
        grid.captureIdealLayouts(state.widgets, grid.columns);
        StorageEngine.flush();
        renderGrid();
    });

    itemEl.addEventListener('pointercancel', (e) => {
        itemEl.style.transform = '';
        itemEl.style.opacity = '';
        if (dummy) {
            dummy.remove();
            dummy = null;
        }
        isDraggingInitiated = false;
        document.body.classList.remove('is-interacting');
        if (ghost) ghost.classList.remove('active');
        try {
            if (itemEl.hasPointerCapture && itemEl.hasPointerCapture(e.pointerId)) {
                itemEl.releasePointerCapture(e.pointerId);
            }
        } catch (err) {}
    });
}

let lastFolderPopupSourceId = null;
let folderOpenRaf = null;
let folderOpenFallbackTimer = null;
let folderCloseTimer = null;
let folderSettleTimer = null;

window.openFolderPopup = function(folderId) {
    const folderConfig = state.widgets.find(w => w.id === folderId);
    if (!folderConfig) return;

    const titleEl = document.getElementById('folder-popup-title');
    const gridEl = document.getElementById('folder-popup-grid');
    const card = document.getElementById('folder-popup-card');
    if (!titleEl || !gridEl) return;

    lastFolderPopupSourceId = folderId;
    if (folderOpenRaf) { cancelAnimationFrame(folderOpenRaf); folderOpenRaf = null; }
    if (folderOpenFallbackTimer) { clearTimeout(folderOpenFallbackTimer); folderOpenFallbackTimer = null; }
    if (folderCloseTimer) { clearTimeout(folderCloseTimer); folderCloseTimer = null; }
    if (folderSettleTimer) { clearTimeout(folderSettleTimer); folderSettleTimer = null; }

    titleEl.innerText = folderConfig.title || "Folder";
    gridEl.innerHTML = "";

    if (folderConfig.children) {
        folderConfig.children.forEach((ch, childIndex) => {
            const item = document.createElement('div');
            item.className = "folder-expanded-item";
            item.style.cursor = "pointer";
            item.style.setProperty('--i', String(childIndex));
            
            const iconBg = ch.iconBg || 'transparent';
            const shape = ch.shape || '20px';
            const iconHtml = buildShortcutIconHtml(ch, { fallbackFontSize: '18px' });
            
            item.innerHTML = `
                <div class="folder-expanded-icon-box" style="border-radius:${shape}; background:${iconBg};">${iconHtml}</div>
                <span class="folder-expanded-label">${ch.title}</span>
            `;

            let pressTimer = null;
            let isDragging = false;
            let dummy = null;
            let startX, startY;

            item.addEventListener('pointerdown', (e) => {
                e.stopPropagation();
                item.setPointerCapture(e.pointerId);
                startX = e.clientX;
                startY = e.clientY;

                pressTimer = setTimeout(() => {
                    isDragging = true;
                    if (!state.editMode) window.toggleEditMode(true);
                    if (folderOverlay) folderOverlay.style.display = 'none';

                    const parentFolder = state.widgets.find(w => w.id === folderConfig.id);
                    if (parentFolder) {
                        parentFolder.children = parentFolder.children.filter(c => c.id !== ch.id);
                        StorageEngine.save(state);
                        renderGrid();
                    }

                    dummy = document.createElement('div');
                    dummy.className = 'widget-wrapper dragging';
                    dummy.style.width = `${grid.cellW}px`;
                    dummy.style.height = `${grid.cellH}px`;
                    dummy.style.left = `${e.clientX - 46}px`;
                    dummy.style.top = `${e.clientY - 46}px`;
                    dummy.style.background = 'rgba(255,255,255,0.15)';
                    dummy.style.pointerEvents = 'none';
                    container.appendChild(dummy);

                    if (ghost) ghost.classList.add('active');
                    updateGhost({ x: 0, y: 0, w: 1, h: 1 });
                }, 400);
            });

            item.addEventListener('pointermove', (e) => {
                if (!isDragging) {
                    if (pressTimer && (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10)) {
                        clearTimeout(pressTimer);
                        pressTimer = null;
                    }
                    return;
                }

                if (rAFActive) return;
                rAFActive = true;

                requestAnimationFrame(() => {
                    rAFActive = false;
                    if (!dummy) return;
                    
                    const containerBounds = container.getBoundingClientRect();
                    const scale = getWrapperScale();
                    const posX = ((e.clientX - containerBounds.left) / scale) - (grid.cellW / 2);
                    const posY = ((e.clientY - containerBounds.top) / scale) - (grid.cellH / 2);
                    dummy.style.left = `${posX}px`;
                    dummy.style.top = `${posY}px`;

                    if (checkCollisionWithDeleteZone(e.clientX, e.clientY)) {
                        if (deleteZone) deleteZone.classList.add('hovered');
                        dummy.style.background = 'rgba(239, 68, 68, 0.4)';
                        if (ghost) ghost.classList.remove('active');
                    } else {
                        if (deleteZone) deleteZone.classList.remove('hovered');
                        dummy.style.background = 'rgba(255,255,255,0.15)';
                        if (ghost) ghost.classList.add('active');
                    }

                    let liveX = Math.round((posX - (grid.offsetX || 0)) / (grid.cellW + grid.gap));
                    let liveY = Math.round((posY - (grid.offsetY || 0)) / (grid.cellH + grid.gap));
                    liveX = Math.max(0, Math.min(liveX, grid.columns - 1));
                    liveY = Math.max(0, Math.min(liveY, grid.rowsCount - 1));
                    updateGhost({ x: liveX, y: liveY, w: 1, h: 1 });
                });
            });

            item.addEventListener('pointerup', (e) => {
                clearTimeout(pressTimer);
                item.releasePointerCapture(e.pointerId);

                if (!isDragging) {
                    if (!state.editMode && ch.url) {
                        window.open(ch.url, '_blank');
                    }
                    return;
                }

                isDragging = false;
                if (dummy) dummy.remove();
                if (ghost) ghost.classList.remove('active');

                if (deleteZone && deleteZone.classList.contains('hovered')) {
                    deleteZone.classList.remove('hovered');
                    return;
                }

                let finalX = 0;
                let finalY = 0;
                if (ghost) {
                    finalX = Math.round((parseFloat(ghost.style.left) - (grid.offsetX || 0)) / (grid.cellW + grid.gap));
                    finalY = Math.round((parseFloat(ghost.style.top) - (grid.offsetY || 0)) / (grid.cellH + grid.gap));
                }

                ch.x = finalX;
                ch.y = finalY;
                ch.w = 1;
                ch.h = 1;
                ch.idealLayout = { x: finalX, y: finalY, w: 1, h: 1, baseCols: grid.columns };

                state.widgets.push(ch);
                grid.resolveAllFinalOverlaps(state.widgets);
                grid.captureIdealLayouts(state.widgets, grid.columns);
                StorageEngine.save(state);
                renderGrid();
            });

            gridEl.appendChild(item);
        });
    }
    if (folderOverlay) {
        if (folderCloseTimer) { clearTimeout(folderCloseTimer); folderCloseTimer = null; }
        if (folderOpenRaf) { cancelAnimationFrame(folderOpenRaf); folderOpenRaf = null; }
        if (folderOpenFallbackTimer) { clearTimeout(folderOpenFallbackTimer); folderOpenFallbackTimer = null; }
        if (folderSettleTimer) { clearTimeout(folderSettleTimer); folderSettleTimer = null; }

        const sourceEl = document.getElementById(folderId);
        const sourceRect = sourceEl ? sourceEl.getBoundingClientRect() : null;

        folderOverlay.classList.remove('active', 'is-closing');
        folderOverlay.style.display = 'flex';
        if (card) {
            card.style.transition = 'none';
            card.style.willChange = 'transform, opacity';
            card.style.transform = 'none';
            card.style.opacity = '0';
            card.style.transformOrigin = 'center center';
            const targetRect = card.getBoundingClientRect();
            const fromX = sourceRect ? (sourceRect.left + sourceRect.width / 2) - (targetRect.left + targetRect.width / 2) : 0;
            const fromY = sourceRect ? (sourceRect.top + sourceRect.height / 2) - (targetRect.top + targetRect.height / 2) : 24;
            const fromSX = sourceRect && targetRect.width > 0 ? Math.min(1, Math.max(0.18, sourceRect.width / targetRect.width)) : 0.78;
            const fromSY = sourceRect && targetRect.height > 0 ? Math.min(1, Math.max(0.18, sourceRect.height / targetRect.height)) : 0.78;
            card.style.transform = `translate3d(${fromX.toFixed(2)}px, ${fromY.toFixed(2)}px, 0) scale(${fromSX.toFixed(3)}, ${fromSY.toFixed(3)})`;
            void card.offsetWidth;

            let folderActivated = false;
            const activateFolderPopup = () => {
                if (folderActivated) return;
                folderActivated = true;
                if (folderOpenFallbackTimer) { clearTimeout(folderOpenFallbackTimer); folderOpenFallbackTimer = null; }
                folderOpenRaf = null;
                if (folderOverlay.style.display === 'none' || folderOverlay.classList.contains('is-closing')) return;
                folderOverlay.classList.add('active');
                card.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.14s ease';
                card.style.opacity = '1';
                card.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
                folderSettleTimer = setTimeout(() => {
                    folderSettleTimer = null;
                    if (folderOverlay.classList.contains('active')) {
                        card.style.transition = '';
                        card.style.transform = '';
                        card.style.opacity = '';
                        card.style.willChange = '';
                    }
                }, 240);
            };
            folderOpenRaf = requestAnimationFrame(activateFolderPopup);
            folderOpenFallbackTimer = setTimeout(activateFolderPopup, 60);
        } else {
            requestAnimationFrame(() => folderOverlay.classList.add('active'));
        }
    }
};

window.closeFolderPopup = function() {
    if (!folderOverlay || folderOverlay.style.display === 'none') return;
    if (folderOverlay.classList.contains('is-closing') && folderCloseTimer) return;
    if (folderOpenRaf) { cancelAnimationFrame(folderOpenRaf); folderOpenRaf = null; }
    if (folderOpenFallbackTimer) { clearTimeout(folderOpenFallbackTimer); folderOpenFallbackTimer = null; }
    if (folderSettleTimer) { clearTimeout(folderSettleTimer); folderSettleTimer = null; }
    if (folderCloseTimer) { clearTimeout(folderCloseTimer); folderCloseTimer = null; }
    const card = document.getElementById('folder-popup-card');
    const sourceEl = lastFolderPopupSourceId ? document.getElementById(lastFolderPopupSourceId) : null;
    const sourceRect = sourceEl && sourceEl.isConnected ? sourceEl.getBoundingClientRect() : null;

    folderOverlay.classList.add('is-closing');
    folderOverlay.classList.remove('active');

    if (card) {
        card.style.willChange = 'transform, opacity';
        const cardRect = card.getBoundingClientRect();
        if (sourceRect && cardRect.width > 0 && cardRect.height > 0) {
            const toX = (sourceRect.left + sourceRect.width / 2) - (cardRect.left + cardRect.width / 2);
            const toY = (sourceRect.top + sourceRect.height / 2) - (cardRect.top + cardRect.height / 2);
            const toSX = Math.min(1, Math.max(0.18, sourceRect.width / cardRect.width));
            const toSY = Math.min(1, Math.max(0.18, sourceRect.height / cardRect.height));
            card.style.transition = 'transform 0.16s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.12s ease';
            card.style.transform = `translate3d(${toX.toFixed(2)}px, ${toY.toFixed(2)}px, 0) scale(${toSX.toFixed(3)}, ${toSY.toFixed(3)})`;
            card.style.opacity = '0';
        } else {
            card.style.transition = 'transform 0.15s ease, opacity 0.11s ease';
            card.style.transform = 'scale(0.9)';
            card.style.opacity = '0';
        }
    }

    folderCloseTimer = setTimeout(() => {
        folderCloseTimer = null;
        folderOverlay.style.display = 'none';
        folderOverlay.classList.remove('is-closing', 'active');
        if (card) {
            card.style.transition = '';
            card.style.transform = '';
            card.style.opacity = '';
            card.style.willChange = '';
        }
    }, 175);
};

const FINANCE_ASSET_ICONS = {
    'BTC': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#f7931a"/><path d="M15.2 10.3c.3-.8.2-1.7-.5-2.2-.6-.5-1.5-.7-2.6-.7V6h-1.2v1.4h-.9V6H8.8v1.4H7v1.4h1.1c.3 0 .4.2.4.4v5.6c0 .2-.1.4-.4.4H7v1.4h1.8V18h1.2v-1.4h.9V18h1.2v-1.4c2.1 0 3.5-.8 3.6-2.5 0-1-.5-1.7-1.3-2.1.9-.3 1.2-1 1-1.7zm-4-1.9h1.7c.9 0 1.5.3 1.5 1s-.6 1-1.5 1h-1.7V8.4zm2.1 6.2h-2.1v-2.2h2.1c1 0 1.7.4 1.7 1.1s-.7 1.1-1.7 1.1z" fill="#fff"/></svg>`,
    'USDIRR': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#10b981"/><path d="M7 8h10v8H7z" stroke="#fff" stroke-width="1.4" rx="1.5"/><circle cx="12" cy="12" r="2.2" stroke="#fff" stroke-width="1.3"/><path d="M12 6.5v1.5m0 8V17.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    'ETH': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#627eea"/><path d="M12 4l-4.5 7.5L12 14l4.5-2.5L12 4z" fill="#fff" fill-opacity=".8"/><path d="M7.5 11.5L12 14v-5.5L7.5 11.5z" fill="#fff" fill-opacity=".5"/><path d="M12 14l4.5-2.5L12 8.5V14z" fill="#fff" fill-opacity=".8"/><path d="M7.5 12.5L12 19l4.5-6.5L12 15l-4.5-2.5z" fill="#fff" fill-opacity=".8"/><path d="M12 15v4l4.5-6.5L12 15z" fill="#fff" fill-opacity=".5"/></svg>`,
    'SOL': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#141414"/><path d="M7 8h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 8zm10 3.5H8.5L7 13l1.5 1.5H17l1.5-1.5-1.5-1.5zM7 16h8.5l1.5 1.5-1.5 1.5H7l-1.5-1.5L7 16z" fill="#a855f7"/></svg>`,
    'GRAM': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#0088cc"/><path d="M12 5l6.5 4.5L12 19 5.5 9.5 12 5zm0 2.2L7.6 9.8 12 16.5l4.4-6.7L12 7.2z" fill="#fff"/></svg>`,
    'ZEC': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#f4b728"/><path d="M11.3 5.5h1.4v1.7h2.6v1.4l-4.2 5.8h4.3v1.6h-2.7v1.7h-1.4v-1.7H8.6v-1.4l4.2-5.8H8.7V7.2h2.6V5.5z" fill="#fff"/></svg>`,
    'GOLD': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#f59e0b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    'OIL': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#334155"/><path d="M12 5c-2.5 3.5-5 6.5-5 9.5a5 5 0 0 0 10 0c0-3-2.5-6-5-9.5z" fill="#94a3b8"/></svg>`,
    'SILVER': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#64748b"/><path d="M6 14.5l2.5-5h7L18 14.5H6z" fill="#e2e8f0" stroke="#475569" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    'EURUSD': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#0284c7"/><path d="M14.5 8.5a4 4 0 0 0-5.5 3.5h5.5m-5.5 1.5h5.5a4 4 0 0 1-5.5 3.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M7.5 12h3.5" stroke="#fff" stroke-width="1.6"/></svg>`,
    'GBPUSD': `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#4f46e5"/><path d="M15 7.5a3 3 0 0 0-4.5 2.5c0 2.5 3 4 3 6h-6m5-3.5H9" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

const FINANCE_ASSET_INFO = {
    'USDIRR': { name: 'US Dollar', symbol: 'USD', icon: FINANCE_ASSET_ICONS.USDIRR },
    'USDT': { name: 'Tether TMN', symbol: 'USDT', icon: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="12" r="11" fill="#26a17b"/></svg>` },
    'GOLD_18K': { name: 'Gold 18K', symbol: 'GOLD 18K', icon: FINANCE_ASSET_ICONS.GOLD },
    'COIN': { name: 'Emami Coin', symbol: 'COIN', icon: FINANCE_ASSET_ICONS.GOLD },
    'GOLD': { name: 'Gold (Ounce)', symbol: 'GOLD', icon: FINANCE_ASSET_ICONS.GOLD },
    'BTC': { name: 'Bitcoin', symbol: 'BTC', icon: FINANCE_ASSET_ICONS.BTC },
    'ETH': { name: 'Ethereum', symbol: 'ETH', icon: FINANCE_ASSET_ICONS.ETH },
    'SOL': { name: 'Solana', symbol: 'SOL', icon: FINANCE_ASSET_ICONS.SOL },
    'GRAM': { name: 'Gram (TON)', symbol: 'GRAM', icon: FINANCE_ASSET_ICONS.GRAM },
    'ZEC': { name: 'Zcash', symbol: 'ZEC', icon: FINANCE_ASSET_ICONS.ZEC },
    'OIL': { name: 'Brent Crude', symbol: 'OIL', icon: FINANCE_ASSET_ICONS.OIL },
    'SILVER': { name: 'Silver (Ounce)', symbol: 'SILVER', icon: FINANCE_ASSET_ICONS.SILVER },
    'EURUSD': { name: 'Euro / Dollar', symbol: 'EUR/USD', icon: FINANCE_ASSET_ICONS.EURUSD },
    'GBPUSD': { name: 'British Pound', symbol: 'GBP/USD', icon: FINANCE_ASSET_ICONS.GBPUSD },
    'USDJPY': { name: 'USD / Yen', symbol: 'USD/JPY', icon: FINANCE_ASSET_ICONS.EURUSD },
    'USDCHF': { name: 'USD / Franc', symbol: 'USD/CHF', icon: FINANCE_ASSET_ICONS.EURUSD },
    'AUDUSD': { name: 'AUD / Dollar', symbol: 'AUD/USD', icon: FINANCE_ASSET_ICONS.EURUSD },
    'USDCAD': { name: 'USD / CAD', symbol: 'USD/CAD', icon: FINANCE_ASSET_ICONS.EURUSD },
    'NZDUSD': { name: 'NZD / Dollar', symbol: 'NZD/USD', icon: FINANCE_ASSET_ICONS.EURUSD },
    'EURGBP': { name: 'EUR / GBP', symbol: 'EUR/GBP', icon: FINANCE_ASSET_ICONS.GBPUSD },
    'EURJPY': { name: 'EUR / JPY', symbol: 'EUR/JPY', icon: FINANCE_ASSET_ICONS.EURUSD },
    'GBPJPY': { name: 'GBP / JPY', symbol: 'GBP/JPY', icon: FINANCE_ASSET_ICONS.GBPUSD }
};

let currentFinanceAssets = ['USDIRR', 'GOLD'];

function renderFinanceAssetChips() {
    const chipsContainer = document.getElementById('finance-asset-chips');
    const countEl = document.getElementById('finance-asset-count');
    const hiddenInput = document.getElementById('edit-finance-assets');
    const addBtn = document.getElementById('edit-finance-add-btn');
    const addSelect = document.getElementById('edit-finance-add-select');
    if (!chipsContainer || !hiddenInput) return;

    hiddenInput.value = JSON.stringify(currentFinanceAssets);
    if (countEl) countEl.textContent = `${currentFinanceAssets.length} / 6`;

    const catalog = (window.ProSpaceFinance && window.ProSpaceFinance.getAllCatalogAssets)
        ? window.ProSpaceFinance.getAllCatalogAssets()
        : [];

    chipsContainer.innerHTML = '';
    currentFinanceAssets.forEach((assetId, index) => {
        const catFound = catalog.find(c => c.id === assetId);
        const info = FINANCE_ASSET_INFO[assetId] || (catFound
            ? { name: catFound.name, symbol: catFound.symbol, icon: catFound.icon }
            : {
                name: assetId,
                symbol: assetId,
                icon: (window.ProSpaceFinance && window.ProSpaceFinance.getAssetIcon)
                    ? window.ProSpaceFinance.getAssetIcon(assetId)
                    : '📈'
            });
        const chip = document.createElement('div');
        chip.className = 'finance-chip';
        chip.innerHTML = `
            <span class="finance-chip-icon">${info.icon}</span>
            <span class="finance-chip-name">${info.symbol}</span>
            ${currentFinanceAssets.length > 1 ? `
                <button type="button" class="finance-chip-remove" title="Remove ${info.symbol}">
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            ` : ''}
        `;
        const removeBtn = chip.querySelector('.finance-chip-remove');
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (currentFinanceAssets.length > 1) {
                    currentFinanceAssets.splice(index, 1);
                    renderFinanceAssetChips();
                }
            });
        }
        chipsContainer.appendChild(chip);
    });

    const isFull = currentFinanceAssets.length >= 6;
    if (addBtn) addBtn.disabled = isFull;
    if (addSelect) addSelect.disabled = isFull;
}

let financeSearchDebounce = null;
function setupFinanceSearch() {
    const searchInput = document.getElementById('edit-finance-search');
    const resultsBox = document.getElementById('edit-finance-search-results');
    if (!searchInput || !resultsBox) return;
    searchInput.value = '';
    resultsBox.style.display = 'none';

    searchInput.oninput = () => {
        clearTimeout(financeSearchDebounce);
        const q = searchInput.value.trim();
        if (!q) {
            resultsBox.style.display = 'none';
            return;
        }
        financeSearchDebounce = setTimeout(async () => {
            if (!window.ProSpaceFinance || !window.ProSpaceFinance.searchCoins) return;
            const hits = await window.ProSpaceFinance.searchCoins(q);
            if (!hits.length) {
                resultsBox.innerHTML = `<div style="padding: 8px; font-size: 11.5px; color: var(--text-secondary); text-align: center;">No matching coins found</div>`;
                resultsBox.style.display = 'block';
                return;
            }
            resultsBox.innerHTML = hits.map(item => {
                const already = currentFinanceAssets.includes(item.id);
                const priceTxt = item.price > 0 ? `$${item.price >= 1 ? item.price.toLocaleString('en-US', { maximumFractionDigits: 2 }) : item.price.toFixed(5)}` : '';
                const chgUp = (item.change || 0) >= 0;
                return `
                    <div class="fin-cfg-hit" data-hit-id="${item.id}" style="display:flex; align-items:center; justify-content:space-between; padding:7px 8px; border-radius:8px; cursor:pointer; gap:8px;">
                        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                            <span class="finance-chip-icon">${item.icon}</span>
                            <div style="display:flex; flex-direction:column; min-width:0;">
                                <span style="font-size:12px; font-weight:700; color:var(--text-primary);">${item.symbol}</span>
                                <span style="font-size:10px; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</span>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                            ${priceTxt ? `<span style="font-size:11px; font-weight:600; color:var(--text-primary); font-variant-numeric:tabular-nums;">${priceTxt}</span>` : ''}
                            ${item.price > 0 ? `<span style="font-size:10px; font-weight:700; color:${chgUp ? '#10b981' : '#ef4444'};">${chgUp ? '+' : ''}${Number(item.change || 0).toFixed(1)}%</span>` : ''}
                            <span style="font-size:10px; font-weight:700; color:${already ? '#34d399' : '#60a5fa'};">${already ? 'Added' : '+ Add'}</span>
                        </div>
                    </div>
                `;
            }).join('');
            resultsBox.style.display = 'block';

            resultsBox.querySelectorAll('.fin-cfg-hit').forEach(row => {
                row.addEventListener('click', () => {
                    const hitId = row.getAttribute('data-hit-id');
                    const chosen = hits.find(h => h.id === hitId);
                    if (!chosen) return;
                    if (currentFinanceAssets.length >= 6) {
                        if (window.showToast) window.showToast('Max 6 tracked assets reached');
                        return;
                    }
                    if (window.ProSpaceFinance?.upsertCustomAsset) {
                        window.ProSpaceFinance.upsertCustomAsset(chosen);
                    }
                    if (!currentFinanceAssets.includes(chosen.id)) {
                        currentFinanceAssets.push(chosen.id);
                        renderFinanceAssetChips();
                    }
                    resultsBox.style.display = 'none';
                    searchInput.value = '';
                });
            });
        }, 180);
    };
}

let weatherSearchDebounce = null;
function setupWeatherSearch() {
    const searchInput = document.getElementById('edit-weather-city-search');
    const dropdown = document.getElementById('edit-weather-city-dropdown');
    const spinner = document.getElementById('edit-weather-search-spinner');
    if (!searchInput || !dropdown) return;

    searchInput.oninput = () => {
        clearTimeout(weatherSearchDebounce);
        const q = searchInput.value.trim();
        if (q.length < 2) {
            dropdown.style.display = 'none';
            dropdown.innerHTML = '';
            if (spinner) spinner.style.display = 'none';
            return;
        }

        if (spinner) spinner.style.display = 'block';
        weatherSearchDebounce = setTimeout(async () => {
            try {
                const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
                if (res.ok) {
                    const data = await res.json();
                    renderWeatherSearchResults(data.results || []);
                } else {
                    dropdown.style.display = 'none';
                }
            } catch (err) {
                console.warn('Geocoding search error:', err);
                dropdown.style.display = 'none';
            } finally {
                if (spinner) spinner.style.display = 'none';
            }
        }, 320);
    };

    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });
}

function renderWeatherSearchResults(results) {
    const dropdown = document.getElementById('edit-weather-city-dropdown');
    if (!dropdown) return;

    if (!results || results.length === 0) {
        dropdown.innerHTML = `<div style="padding: 10px 12px; font-size: 12px; color: var(--text-secondary); text-align: center;">No locations found</div>`;
        dropdown.style.display = 'block';
        return;
    }

    dropdown.innerHTML = results.map((item, idx) => {
        const admin = [item.admin1, item.country].filter(Boolean).join(', ');
        return `
            <div class="weather-search-result-item" data-idx="${idx}" style="padding: 8px 10px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; transition: background 0.15s ease;">
                <div style="display: flex; flex-direction: column; overflow: hidden; text-align: left;">
                    <span style="font-size: 13px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.name}</span>
                    <span style="font-size: 11px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${admin}</span>
                </div>
                <span style="font-size: 10.5px; opacity: 0.6; font-family: monospace; flex-shrink: 0;">${Number(item.latitude).toFixed(2)}°, ${Number(item.longitude).toFixed(2)}°</span>
            </div>
        `;
    }).join('');

    dropdown.querySelectorAll('.weather-search-result-item').forEach(el => {
        el.onmouseenter = () => el.style.background = 'rgba(255, 255, 255, 0.08)';
        el.onmouseleave = () => el.style.background = 'transparent';
        el.onclick = () => {
            const idx = parseInt(el.getAttribute('data-idx'));
            const item = results[idx];
            if (!item) return;

            document.getElementById('edit-weather-city').value = item.name;
            document.getElementById('edit-weather-country').value = item.country || '';
            document.getElementById('edit-weather-country-code').value = item.country_code || '';
            document.getElementById('edit-weather-lat').value = item.latitude;
            document.getElementById('edit-weather-lon').value = item.longitude;

            const label = document.getElementById('edit-weather-city-label');
            const coords = document.getElementById('edit-weather-coords-label');
            if (label) label.textContent = `${item.name}, ${item.country || ''}`;
            if (coords) coords.textContent = `${Number(item.latitude).toFixed(2)}°, ${Number(item.longitude).toFixed(2)}°`;

            dropdown.style.display = 'none';
            const searchInput = document.getElementById('edit-weather-city-search');
            if (searchInput) searchInput.value = '';
        };
    });

    dropdown.style.display = 'block';
}

function openModal(w, isPreAdd = false) {
    if (!isPreAdd && Date.now() - (window.__lastDropTimestamp || 0) < 450) return;
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    
    document.getElementById('edit-w-id').value = w.id;

    const modalTitle = document.getElementById('modal-header-title');
    const modalSubtitle = document.getElementById('modal-widget-subtitle');
    const modalIconBox = document.getElementById('modal-widget-icon');
    const saveBtn = document.getElementById('modal-save-btn');
    const deleteBtn = document.getElementById('modal-delete-btn');
    const meta = window.WidgetGlobals ? window.WidgetGlobals.getMetadata(w.type) : null;
    const friendlyLabel = (meta && meta.label) ? meta.label : (w.type.charAt(0).toUpperCase() + w.type.slice(1));

    if (modalTitle) {
        modalTitle.textContent = isPreAdd ? `Configure & Add ${friendlyLabel}` : `Configure ${friendlyLabel}`;
    }
    if (modalSubtitle) {
        modalSubtitle.textContent = isPreAdd ? 'Customize before adding to workspace' : `${w.w || 1}×${w.h || 1} widget • Settings & Style`;
    }
    if (modalIconBox) {
        modalIconBox.innerHTML = getWidgetIconSvg(w.type);
    }
    if (saveBtn) {
        saveBtn.innerHTML = isPreAdd ? `
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add to Grid</span>
        ` : '<span>Save Changes</span>';
    }
    if (deleteBtn) {
        deleteBtn.style.display = isPreAdd ? 'none' : 'inline-flex';
    }
    
    const allSectionClasses = [
        '.id-shortcut-only', '.id-search-only', '.id-folder-only',
        '.id-clock-only', '.id-finance-only', '.id-quote-only',
        '.id-weather-only', '.id-news-only', '.id-calendar-only',
        '.id-checklist-only', '.id-notes-only', '.id-pomodoro-only',
        '.id-sessions-only', '.id-sober-only'
    ];
    allSectionClasses.forEach(cls => {
        document.querySelectorAll(cls).forEach(el => { el.style.display = 'none'; });
    });

    if (w.type === 'shortcut') {
        document.querySelectorAll('.id-shortcut-only').forEach(el => el.style.display = 'flex');
        const titleInput = document.getElementById('edit-w-title');
        const urlInput = document.getElementById('edit-w-url');
        const iconUrlInput = document.getElementById('edit-w-icon-url');
        const iconLetterInput = document.getElementById('edit-w-icon');

        titleInput.value = w.title || '';
        urlInput.value = w.url || '';
        if (iconUrlInput) iconUrlInput.value = w.iconUrl || '';
        if (iconLetterInput) iconLetterInput.value = w.icon !== undefined ? w.icon : '';
        
        currentShapeSelection = w.shape || '20px';
        document.querySelectorAll('.shape-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-shape') === currentShapeSelection));
        
        currentIconBgSelection = w.iconBg || 'transparent';
        updateColorUI('iconBg', currentIconBgSelection);

        urlInput.oninput = () => {
            const val = urlInput.value.toLowerCase().trim();
            if (!titleInput.value || titleInput.value === 'Link' || titleInput.value === 'Google') {
                if (val.includes('mail.google.com') || val.includes('gmail.com')) titleInput.value = 'Gmail';
                else if (val.includes('youtube.com') || val.includes('youtu.be')) titleInput.value = 'YouTube';
                else if (val.includes('github.com')) titleInput.value = 'GitHub';
                else if (val.includes('telegram.org') || val.includes('t.me')) titleInput.value = 'Telegram';
                else if (val.includes('twitter.com') || val.includes('x.com')) titleInput.value = 'X';
                else if (val.includes('instagram.com')) titleInput.value = 'Instagram';
                else if (val.includes('chatgpt.com') || val.includes('openai.com')) titleInput.value = 'ChatGPT';
                else if (val.includes('whatsapp.com')) titleInput.value = 'WhatsApp';
                else if (val.includes('spotify.com')) titleInput.value = 'Spotify';
                else if (val.includes('discord.com')) titleInput.value = 'Discord';
                else if (val.includes('reddit.com')) titleInput.value = 'Reddit';
                else if (val.includes('linkedin.com')) titleInput.value = 'LinkedIn';
            }
        };
    } else if (w.type === 'folder') {
        document.querySelectorAll('.id-folder-only').forEach(el => el.style.display = 'flex');
        document.getElementById('edit-folder-title').value = w.title || '';
    } else if (w.type === 'search') {
        document.querySelectorAll('.id-search-only').forEach(el => el.style.display = 'flex');
        document.getElementById('edit-search-engine').value = w.engine || 'google';
        document.getElementById('edit-search-placeholder').value = w.placeholder || '';
        document.getElementById('edit-search-suggestions').checked = w.showSuggestions !== false;
        const newTabCheck = document.getElementById('edit-search-newtab');
        if (newTabCheck) newTabCheck.checked = w.openInNewTab !== false;
        const targetSel = document.getElementById('edit-search-target');
        const customWrap = document.getElementById('edit-search-custom-wrap');
        const customInput = document.getElementById('edit-search-custom-url');
        if (targetSel) {
            const knownTargets = ['default','safari','chrome','firefox','edge','brave','opera','googleapp','duckduckgo','custom'];
            targetSel.value = knownTargets.includes(w.searchTarget) ? w.searchTarget : 'default';
        }
        if (customInput) customInput.value = w.searchCustomUrl || '';
        if (targetSel && customWrap) {
            const syncCustom = () => { customWrap.style.display = targetSel.value === 'custom' ? 'flex' : 'none'; };
            targetSel.onchange = syncCustom;
            syncCustom();
        }

        currentSearchShapeSelection = w.searchShape || 'pill';
        document.querySelectorAll('.search-shape-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-shape') === currentSearchShapeSelection));
    } else if (w.type === 'clock') {
        document.querySelectorAll('.id-clock-only').forEach(el => {
            el.style.display = el.classList.contains('glass-toggle-switch') ? 'inline-block' : 'flex';
        });
        const calSelect = document.getElementById('edit-clock-calendar');
        if (calSelect) calSelect.value = w.calendarType || (w.showDate === false ? 'none' : 'gregorian');
        const tzSelect = document.getElementById('edit-clock-timezone');
        if (tzSelect) tzSelect.value = w.timezone || 'local';
        const worldWrap = document.getElementById('edit-clock-world-tzs');
        if (worldWrap) {
            const presets = [
                ['Asia/Tehran', 'Tehran'],
                ['UTC', 'UTC'],
                ['Europe/London', 'London'],
                ['Europe/Berlin', 'Berlin'],
                ['Europe/Istanbul', 'Istanbul'],
                ['America/New_York', 'New York'],
                ['America/Los_Angeles', 'LA'],
                ['Asia/Dubai', 'Dubai'],
                ['Asia/Tokyo', 'Tokyo'],
                ['Asia/Singapore', 'Singapore'],
                ['Australia/Sydney', 'Sydney']
            ];
            const selected = new Set(Array.isArray(w.timezones) ? w.timezones : []);
            worldWrap.innerHTML = presets.map(([tz, label]) => {
                const isOn = selected.has(tz);
                return `<button type="button" class="clock-tz-chip${isOn ? ' active' : ''}" data-tz="${tz}" style="padding:4px 8px; border-radius:8px; font-size:10.5px; font-weight:600; border:1px solid ${isOn ? '#3b82f6' : 'rgba(255,255,255,0.14)'}; background:${isOn ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.05)'}; color:${isOn ? '#93c5fd' : 'var(--text-secondary)'}; cursor:pointer;">${label}</button>`;
            }).join('');
            worldWrap.querySelectorAll('.clock-tz-chip').forEach(btn => {
                btn.addEventListener('click', () => {
                    const activeCount = worldWrap.querySelectorAll('.clock-tz-chip.active').length;
                    const willActivate = !btn.classList.contains('active');
                    if (willActivate && activeCount >= 3) return;
                    btn.classList.toggle('active', willActivate);
                    btn.style.borderColor = willActivate ? '#3b82f6' : 'rgba(255,255,255,0.14)';
                    btn.style.background = willActivate ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.05)';
                    btn.style.color = willActivate ? '#93c5fd' : 'var(--text-secondary)';
                });
            });
        }
        const h24Check = document.getElementById('edit-clock-24h');
        if (h24Check) h24Check.checked = w.format24 !== false;
        const secCheck = document.getElementById('edit-clock-seconds');
        if (secCheck) secCheck.checked = !!w.showSeconds;
    } else if (w.type === 'finance') {
        document.querySelectorAll('.id-finance-only').forEach(el => {
            el.style.display = el.classList.contains('glass-toggle-switch') ? 'inline-block' : 'flex';
        });

        if (Array.isArray(w.assets) && w.assets.length > 0) {
            currentFinanceAssets = [...w.assets.slice(0, 6)];
        } else {
            currentFinanceAssets = [w.primaryAsset || 'USDIRR', w.secondaryAsset || 'GOLD'].filter(Boolean);
        }
        if (currentFinanceAssets.length === 0) currentFinanceAssets = ['USDIRR', 'GOLD'];

        renderFinanceAssetChips();
        setupFinanceSearch();

        const addBtn = document.getElementById('edit-finance-add-btn');
        const addSelect = document.getElementById('edit-finance-add-select');
        if (addBtn && addSelect) {
            addBtn.onclick = (e) => {
                e.preventDefault();
                const sel = addSelect.value;
                if (currentFinanceAssets.length < 6 && !currentFinanceAssets.includes(sel)) {
                    currentFinanceAssets.push(sel);
                    renderFinanceAssetChips();
                }
            };
        }

        const chartToggle = document.getElementById('edit-finance-chart');
        if (chartToggle) chartToggle.checked = w.showChart !== false;
        const styleSelect = document.getElementById('edit-finance-chart-style');
        if (styleSelect) styleSelect.value = w.chartStyle || 'candles';
        const curSelect = document.getElementById('edit-finance-currency');
        if (curSelect) curSelect.value = w.baseCurrency || 'IRT';
    } else if (w.type === 'quote') {
        document.querySelectorAll('.id-quote-only').forEach(el => {
            el.style.display = el.classList.contains('cfg-section-card') ? 'flex' : 'block';
        });
        const catSelect = document.getElementById('edit-quote-category');
        if (catSelect) catSelect.value = w.category || 'all';
        const langSelect = document.getElementById('edit-quote-lang');
        if (langSelect) langSelect.value = w.language || 'all';
        const themeSelect = document.getElementById('edit-quote-theme');
        if (themeSelect) themeSelect.value = w.quoteTheme || 'default';
    } else if (w.type === 'weather') {
        document.querySelectorAll('.id-weather-only').forEach(el => {
            el.style.display = el.classList.contains('glass-toggle-switch') ? 'inline-block' : 'flex';
        });
        const cityIn = document.getElementById('edit-weather-city');
        const countryIn = document.getElementById('edit-weather-country');
        const countryCodeIn = document.getElementById('edit-weather-country-code');
        const latIn = document.getElementById('edit-weather-lat');
        const lonIn = document.getElementById('edit-weather-lon');
        const label = document.getElementById('edit-weather-city-label');
        const coords = document.getElementById('edit-weather-coords-label');
        const unitSelect = document.getElementById('edit-weather-unit');
        const forecastCheck = document.getElementById('edit-weather-forecast');
        const searchInput = document.getElementById('edit-weather-city-search');

        if (cityIn) cityIn.value = w.city || 'Tehran';
        if (countryIn) countryIn.value = w.country || 'Iran';
        if (countryCodeIn) countryCodeIn.value = w.countryCode || 'IR';
        if (latIn) latIn.value = w.lat !== undefined ? w.lat : 35.6892;
        if (lonIn) lonIn.value = w.lon !== undefined ? w.lon : 51.3890;
        if (label) label.textContent = `${w.city || 'Tehran'}, ${w.country || 'Iran'}`;
        if (coords) coords.textContent = `${Number(w.lat || 35.6892).toFixed(2)}°, ${Number(w.lon || 51.3890).toFixed(2)}°`;
        if (unitSelect) unitSelect.value = w.unit || 'C';
        if (forecastCheck) forecastCheck.checked = w.showForecast !== false;
        if (searchInput) searchInput.value = '';

        setupWeatherSearch();
    } else if (w.type === 'news') {
        document.querySelectorAll('.id-news-only').forEach(el => el.style.display = 'flex');
        const langSel = document.getElementById('edit-news-lang');
        const regSel = document.getElementById('edit-news-region');
        const qIn = document.getElementById('edit-news-query');
        if (langSel) langSel.value = w.lang || 'en';
        if (regSel) regSel.value = w.region || 'World';
        if (qIn) qIn.value = w.query || '';
    } else if (w.type === 'calendar') {
        document.querySelectorAll('.id-calendar-only').forEach(el => el.style.display = 'flex');
        const calSel = document.getElementById('edit-calendar-type');
        const remCheck = document.getElementById('edit-calendar-reminders');
        if (calSel) calSel.value = w.calendarType || 'gregorian';
        if (remCheck) remCheck.checked = w.remindersEnabled !== false;
    } else if (w.type === 'checklist') {
        document.querySelectorAll('.id-checklist-only').forEach(el => el.style.display = 'flex');
        const titleIn = document.getElementById('edit-checklist-title');
        const hideDoneCheck = document.getElementById('edit-checklist-hide-done');
        const progCheck = document.getElementById('edit-checklist-progress');
        const clearDoneBtn = document.getElementById('edit-checklist-clear-done-btn');
        if (titleIn) titleIn.value = w.title || 'Tasks';
        if (hideDoneCheck) hideDoneCheck.checked = !!w.hideCompleted;
        if (progCheck) progCheck.checked = w.showProgress !== false;
        if (clearDoneBtn) {
            const doneCount = Array.isArray(w.tasks) ? w.tasks.filter(t => t.done).length : 0;
            clearDoneBtn.style.display = (!isPreAdd && doneCount > 0) ? 'inline-flex' : 'none';
            clearDoneBtn.textContent = `Clear Completed (${doneCount})`;
            clearDoneBtn.onclick = () => {
                if (Array.isArray(w.tasks)) {
                    w.tasks = w.tasks.filter(t => !t.done);
                    StorageEngine.save(state);
                    renderGrid();
                    clearDoneBtn.style.display = 'none';
                    if (window.showToast) window.showToast(`Cleared ${doneCount} completed task(s)`);
                }
            };
        }
    } else if (w.type === 'notes') {
        document.querySelectorAll('.id-notes-only').forEach(el => el.style.display = 'flex');
        const titleIn = document.getElementById('edit-notes-active-title');
        const sizeSel = document.getElementById('edit-notes-fontsize');
        const metaCheck = document.getElementById('edit-notes-meta');
        const notesArr = Array.isArray(w.notes) && w.notes.length > 0 ? w.notes : [{ title: 'Note 1', content: '' }];
        const activeIdx = Math.max(0, Math.min(notesArr.length - 1, Number(w.activeNoteIndex) || 0));
        if (titleIn) titleIn.value = notesArr[activeIdx].title || `Note ${activeIdx + 1}`;
        if (sizeSel) sizeSel.value = w.fontSize || 'normal';
        if (metaCheck) metaCheck.checked = w.showMeta !== false;
    } else if (w.type === 'pomodoro') {
        document.querySelectorAll('.id-pomodoro-only').forEach(el => el.style.display = 'flex');
        const labelIn = document.getElementById('edit-pomodoro-label');
        const minIn = document.getElementById('edit-pomodoro-minutes');
        const soundCheck = document.getElementById('edit-pomodoro-sound');
        const curMin = w.targetMinutes || 25;
        if (labelIn) labelIn.value = w.label || 'Focus';
        if (minIn) minIn.value = curMin;
        if (soundCheck) soundCheck.checked = w.soundEnabled !== false;
        const presetBtns = document.querySelectorAll('#edit-pomodoro-presets [data-pomo-min]');
        const syncPomoChips = (val) => {
            presetBtns.forEach(b => b.classList.toggle('active', parseInt(b.getAttribute('data-pomo-min'), 10) === val));
        };
        syncPomoChips(curMin);
        presetBtns.forEach(btn => {
            btn.onclick = () => {
                const m = parseInt(btn.getAttribute('data-pomo-min'), 10);
                if (minIn && m) {
                    minIn.value = m;
                    syncPomoChips(m);
                }
            };
        });
        if (minIn) {
            minIn.oninput = () => syncPomoChips(parseInt(minIn.value, 10));
        }
    } else if (w.type === 'sessions') {
        document.querySelectorAll('.id-sessions-only').forEach(el => el.style.display = 'flex');
        const activeIds = Array.isArray(w.selectedSessions) && w.selectedSessions.length > 0
            ? w.selectedSessions
            : ['sydney', 'tokyo', 'london', 'newyork'];
        document.querySelectorAll('#edit-sessions-grid input[type="checkbox"]').forEach(cb => {
            cb.checked = activeIds.includes(cb.getAttribute('data-session-id'));
        });
        const overlapCheck = document.getElementById('edit-sessions-overlap');
        if (overlapCheck) overlapCheck.checked = w.showOverlap !== false;
    } else if (w.type === 'sober') {
        document.querySelectorAll('.id-sober-only').forEach(el => el.style.display = 'flex');
        const soberLang = document.getElementById('edit-sober-language');
        if (soberLang) soberLang.value = w.language || 'en';
    }
    
    currentWidgetBgSelection = w.bg || '#ffffff';
    updateColorUI('widgetBg', currentWidgetBgSelection);
    if (overlay._closeTimer) { clearTimeout(overlay._closeTimer); overlay._closeTimer = null; }
    overlay.classList.remove('is-closing');
    overlay.style.display = 'flex';
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay || overlay.style.display === 'none') return;
    if (overlay.classList.contains('is-closing') && overlay._closeTimer) return;
    if (overlay._closeTimer) clearTimeout(overlay._closeTimer);
    overlay.classList.add('is-closing');
    overlay._closeTimer = setTimeout(() => {
        overlay._closeTimer = null;
        overlay.style.display = 'none';
        overlay.classList.remove('is-closing');
    }, 150);
}

function applyModalFieldsToWidget(targetWidget, type) {
    if (type === 'shortcut') {
        targetWidget.title = document.getElementById('edit-w-title').value || 'Link';
        targetWidget.url = document.getElementById('edit-w-url').value || 'https://google.com';
        const iconUrlInput = document.getElementById('edit-w-icon-url');
        if (iconUrlInput) targetWidget.iconUrl = iconUrlInput.value.trim();
        targetWidget.icon = document.getElementById('edit-w-icon').value;
        targetWidget.shape = currentShapeSelection;
        targetWidget.iconBg = currentIconBgSelection;
    } else if (type === 'folder') {
        targetWidget.title = document.getElementById('edit-folder-title').value || 'Folder';
    } else if (type === 'search') {
        targetWidget.engine = document.getElementById('edit-search-engine').value;
        targetWidget.placeholder = document.getElementById('edit-search-placeholder').value;
        targetWidget.searchShape = currentSearchShapeSelection || 'pill';
        targetWidget.showSuggestions = document.getElementById('edit-search-suggestions').checked;
        const newTabCheck = document.getElementById('edit-search-newtab');
        if (newTabCheck) targetWidget.openInNewTab = newTabCheck.checked;
        const targetSel = document.getElementById('edit-search-target');
        const customInput = document.getElementById('edit-search-custom-url');
        const validTargets = ['default','safari','chrome','firefox','edge','brave','opera','googleapp','duckduckgo','custom'];
        const chosenTarget = targetSel ? targetSel.value : 'default';
        targetWidget.searchTarget = validTargets.includes(chosenTarget) ? chosenTarget : 'default';
        targetWidget.searchCustomUrl = customInput ? customInput.value.trim().slice(0, 500) : '';
    } else if (type === 'clock') {
        const cal = document.getElementById('edit-clock-calendar').value;
        targetWidget.calendarType = cal;
        targetWidget.showDate = cal !== 'none';
        targetWidget.timezone = document.getElementById('edit-clock-timezone').value;
        const worldWrapSave = document.getElementById('edit-clock-world-tzs');
        if (worldWrapSave) {
            targetWidget.timezones = Array.from(worldWrapSave.querySelectorAll('.clock-tz-chip.active'))
                .map(b => b.getAttribute('data-tz'))
                .filter(Boolean)
                .slice(0, 3);
        }
        targetWidget.format24 = document.getElementById('edit-clock-24h').checked;
        targetWidget.showSeconds = document.getElementById('edit-clock-seconds').checked;
    } else if (type === 'finance') {
        const rawAssets = JSON.parse(document.getElementById('edit-finance-assets').value || '["USDIRR","GOLD"]');
        targetWidget.assets = Array.isArray(rawAssets) && rawAssets.length > 0 ? rawAssets.slice(0, 6) : ['USDIRR', 'GOLD'];
        targetWidget.primaryAsset = targetWidget.assets[0];
        targetWidget.secondaryAsset = targetWidget.assets[1] || 'GOLD';
        targetWidget.viewMode = targetWidget.assets.length === 1 ? 'single' : (targetWidget.assets.length === 2 ? 'dual' : 'grid');
        targetWidget.showChart = document.getElementById('edit-finance-chart').checked;
        targetWidget.lastUpdate = 0;
        const styleSelect = document.getElementById('edit-finance-chart-style');
        if (styleSelect) targetWidget.chartStyle = styleSelect.value || 'candles';
        const curSelect = document.getElementById('edit-finance-currency');
        targetWidget.baseCurrency = curSelect ? curSelect.value : 'IRT';
    } else if (type === 'quote') {
        const cat = document.getElementById('edit-quote-category');
        if (cat) targetWidget.category = cat.value;
        const lang = document.getElementById('edit-quote-lang');
        if (lang) targetWidget.language = lang.value;
        const theme = document.getElementById('edit-quote-theme');
        if (theme) targetWidget.quoteTheme = theme.value;
    } else if (type === 'weather') {
        targetWidget.city = document.getElementById('edit-weather-city').value || 'Tehran';
        targetWidget.country = document.getElementById('edit-weather-country').value || 'Iran';
        targetWidget.countryCode = document.getElementById('edit-weather-country-code').value || 'IR';
        targetWidget.lat = parseFloat(document.getElementById('edit-weather-lat').value) || 35.6892;
        targetWidget.lon = parseFloat(document.getElementById('edit-weather-lon').value) || 51.3890;
        targetWidget.unit = document.getElementById('edit-weather-unit').value || 'C';
        targetWidget.showForecast = document.getElementById('edit-weather-forecast').checked;
        targetWidget.lastUpdate = 0;
    } else if (type === 'news') {
        targetWidget.lang = document.getElementById('edit-news-lang')?.value || 'en';
        targetWidget.region = document.getElementById('edit-news-region')?.value || 'World';
        targetWidget.query = document.getElementById('edit-news-query')?.value.trim() || '';
        targetWidget.lastUpdate = 0;
    } else if (type === 'calendar') {
        targetWidget.calendarType = document.getElementById('edit-calendar-type')?.value || 'gregorian';
        const remCheck = document.getElementById('edit-calendar-reminders');
        if (remCheck) targetWidget.remindersEnabled = remCheck.checked;
    } else if (type === 'checklist') {
        targetWidget.title = document.getElementById('edit-checklist-title')?.value.trim() || 'Tasks';
        targetWidget.hideCompleted = !!document.getElementById('edit-checklist-hide-done')?.checked;
        const progCheck = document.getElementById('edit-checklist-progress');
        targetWidget.showProgress = progCheck ? progCheck.checked : true;
    } else if (type === 'notes') {
        const sizeSel = document.getElementById('edit-notes-fontsize');
        const metaCheck = document.getElementById('edit-notes-meta');
        const titleIn = document.getElementById('edit-notes-active-title');
        targetWidget.fontSize = sizeSel ? sizeSel.value : 'normal';
        targetWidget.showMeta = metaCheck ? metaCheck.checked : true;
        if (!Array.isArray(targetWidget.notes) || targetWidget.notes.length === 0) {
            targetWidget.notes = [{ id: '1', title: 'Note 1', content: targetWidget.content || '' }];
        }
        const activeIdx = Math.max(0, Math.min(targetWidget.notes.length - 1, Number(targetWidget.activeNoteIndex) || 0));
        if (titleIn && titleIn.value.trim()) {
            targetWidget.notes[activeIdx].title = titleIn.value.trim().slice(0, 24);
        }
    } else if (type === 'pomodoro') {
        const labelIn = document.getElementById('edit-pomodoro-label');
        const minIn = document.getElementById('edit-pomodoro-minutes');
        const soundCheck = document.getElementById('edit-pomodoro-sound');
        targetWidget.label = (labelIn && labelIn.value.trim()) ? labelIn.value.trim().slice(0, 24) : 'Focus';
        const nextMin = Math.max(1, Math.min(180, parseInt(minIn?.value, 10) || 25));
        if (nextMin !== targetWidget.targetMinutes || !targetWidget.isRunning) {
            targetWidget.targetMinutes = nextMin;
            targetWidget.timeLeft = nextMin * 60;
            targetWidget.isRunning = false;
        }
        targetWidget.soundEnabled = soundCheck ? soundCheck.checked : true;
    } else if (type === 'sessions') {
        const picked = Array.from(document.querySelectorAll('#edit-sessions-grid input[type="checkbox"]'))
            .filter(cb => cb.checked)
            .map(cb => cb.getAttribute('data-session-id'))
            .filter(Boolean);
        targetWidget.selectedSessions = picked.length > 0 ? picked : ['london', 'newyork'];
        const overlapCheck = document.getElementById('edit-sessions-overlap');
        targetWidget.showOverlap = overlapCheck ? overlapCheck.checked : true;
    } else if (type === 'sober') {
        const langSel = document.getElementById('edit-sober-language');
        targetWidget.language = langSel && langSel.value === 'fa' ? 'fa' : 'en';
    }
}

function saveWidgetSettings() {
    const id = document.getElementById('edit-w-id').value;
    const isPreAdd = id.startsWith('pending-add-');

    if (isPreAdd) {
        const type = id.split('-')[2];
        const meta = window.WidgetGlobals ? window.WidgetGlobals.getMetadata(type) : null;
        if (!meta) {
            closeModal();
            return;
        }

        grid.updateMetrics();
        const effW = type === 'search' ? 2 : Math.min(meta.defaultW || 1, grid.columns);
        const effH = type === 'search' ? 1 : Math.min(meta.defaultH || 1, grid.rowsCount);

        const pos = grid.findFirstAvailablePos(effW, effH, state.widgets);
        if (!pos) {
            if (window.showToast) window.showToast("No space available on grid! Rearrange or resize existing widgets.");
            return;
        }

        const newWidget = {
            id: `w-${Date.now()}`,
            type: type,
            x: pos.x,
            y: pos.y,
            w: effW,
            h: effH,
            ...JSON.parse(JSON.stringify(meta.defaultConfig || {})),
            isGlass: state.designTheme !== 'material3',
            manualGlassConfig: true,
            bg: currentWidgetBgSelection
        };

        applyModalFieldsToWidget(newWidget, type);

        newWidget.idealLayout = { x: newWidget.x, y: newWidget.y, w: newWidget.w, h: newWidget.h, baseCols: grid.columns };
        state.widgets.push(newWidget);
        grid.resolveAllFinalOverlaps(state.widgets);
        grid.captureIdealLayouts(state.widgets, grid.columns);
        StorageEngine.save(state);
        StorageEngine.flush();
        renderGrid();
        if (navigator.vibrate) navigator.vibrate(35);
        closeModal();
        return;
    }

    const w = state.widgets.find(item => item.id === id);
    if (w) {
        w.isGlass = state.designTheme !== 'material3';
        w.manualGlassConfig = true;
        w.bg = currentWidgetBgSelection;
        applyModalFieldsToWidget(w, w.type);

        w.idealLayout = { x: w.x, y: w.y, w: w.w, h: w.h, baseCols: grid.columns };
        grid.resolveAllFinalOverlaps(state.widgets);
        grid.captureIdealLayouts(state.widgets, grid.columns);
        StorageEngine.save(state);
        StorageEngine.flush();
        renderGrid();
    }
    closeModal();
}

function deleteCurrentWidget() {
    const id = document.getElementById('edit-w-id').value;
    state.widgets = state.widgets.filter(item => item.id !== id);
    StorageEngine.save(state);
    StorageEngine.flush();
    renderGrid();
    closeModal();
}

const widgetDescriptions = {
    sober: 'Track multiple sobriety streaks with a live popup timer, milestones, slip tracking & saved history.',
    shortcut: 'Direct launcher for your favorite web link with custom icon styling and fast access.',
    folder: 'Smart container organizing multiple bookmarks into an expandable grid collection.',
    search: 'Integrated multi-engine search bar with instant query switching (Google, Bing, DuckDuckGo).',
    clock: 'Aesthetic digital clock with live seconds, dynamic greeting, and system time synchronization.',
    notes: 'Quick scratchpad for thoughts, memos, and checklists with instant local autosave.',
    checklist: 'Interactive daily tasks checklist to prioritize and manage everyday todos.',
    pomodoro: 'Engineered focus sessions and countdown timer with chime notification.',
    finance: 'Interactive financial tracker with 24h hourly charts, single/dual currency focus, and Iranian Toman rates.',
    quote: 'Daily motivational wisdom to keep you inspired while working in your new tab.'
};

function showWidgetQuickMenu(w, el, touchPos = null) {
    activeQuickMenuWidget = w;
    const menu = document.getElementById('widget-quick-menu');
    if (!menu || !el) return;

    const rect = el.getBoundingClientRect();
    menu.style.visibility = 'hidden';
    menu.style.display = 'flex';
    const menuWidth = menu.offsetWidth || 170;
    const menuHeight = menu.offsetHeight || 160;

    // Position snugly 5px above widget; if tight on top, place 5px below
    let top = rect.top - menuHeight - 5;
    if (top < 12) {
        top = rect.bottom + 5;
    }
    if (top + menuHeight > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - menuHeight - 12);
    }

    let anchorX = (touchPos && touchPos.x) ? touchPos.x : (rect.left + rect.width / 2);
    let left = anchorX - (menuWidth / 2);
    left = Math.max(10, Math.min(window.innerWidth - menuWidth - 10, left));

    menu.style.top = `${Math.round(top)}px`;
    menu.style.left = `${Math.round(left)}px`;
    menu.style.visibility = 'visible';
}

function closeWidgetQuickMenu() {
    const menu = document.getElementById('widget-quick-menu');
    if (menu) menu.style.display = 'none';
    activeQuickMenuWidget = null;
}

function openWidgetInfo(wOrMeta) {
    if (!wOrMeta) return;
    const modal = document.getElementById('widget-info-modal');
    if (!modal) return;

    let meta = null;
    let title = '';
    let type = '';
    let w = 1, h = 1;
    let author = 'ProSpace';
    let version = '1.0.0';
    let desc = '';

    if (wOrMeta.type && window.WidgetGlobals) {
        meta = window.WidgetGlobals.getMetadata(wOrMeta.type);
    }
    if (!meta && wOrMeta.id && window.WidgetGlobals) {
        meta = window.WidgetGlobals.getMetadata(wOrMeta.id);
    }
    if (!meta) {
        meta = wOrMeta;
    }

    type = wOrMeta.type || (meta && meta.type) || (meta && meta.id) || 'widget';
    title = wOrMeta.title || (meta && (meta.label || meta.name)) || type;
    w = wOrMeta.w || (meta && (meta.defaultW || meta.w)) || 1;
    h = wOrMeta.h || (meta && (meta.defaultH || meta.h)) || 1;
    const isCore = CORE_WIDGET_TYPES.includes(type);
    author = (meta && meta.author) || wOrMeta.author || (isCore ? 'ProSpace' : 'MR Prog');
    version = (meta && meta.version) || wOrMeta.version || '1.5.0';
    if (!version.startsWith('v')) version = `v${version}`;
    desc = (meta && meta.description) || widgetDescriptions[type] || 'Modular ProSpace fluid widget component.';

    const iconEl = document.getElementById('info-w-icon');
    const labelEl = document.getElementById('info-w-label');
    const typeEl = document.getElementById('info-w-type');
    const sizeEl = document.getElementById('info-w-size');
    const descEl = document.getElementById('info-w-desc');
    const authorEl = document.getElementById('info-w-author');
    const versionEl = document.getElementById('info-w-version');
    const downloadsEl = document.getElementById('info-w-downloads');
    const actionBtn = document.getElementById('info-action-btn');

    if (iconEl) iconEl.innerHTML = getWidgetIconSvg(type);
    if (labelEl) labelEl.textContent = title;
    if (typeEl) typeEl.textContent = `${type} widget`;
    if (sizeEl) sizeEl.textContent = `${w} × ${h}`;
    if (descEl) descEl.textContent = desc;
    if (authorEl) authorEl.textContent = author;
    if (versionEl) versionEl.textContent = version;
    if (downloadsEl) downloadsEl.textContent = widgetHub.getDownloads(type);

    if (actionBtn) {
        const isInstalled = isCore || widgetHub.isInstalled(type);
        if (isInstalled) {
            actionBtn.textContent = 'Add to Grid';
            actionBtn.style.background = '#3b82f6';
            actionBtn.onclick = () => {
                closeWidgetInfo();
                addWidgetDirectly(type);
            };
        } else {
            actionBtn.textContent = 'Install Widget';
            actionBtn.style.background = '#10b981';
            actionBtn.onclick = async () => {
                actionBtn.textContent = 'Installing...';
                const items = await widgetHub.fetchRegistry();
                const target = items.find(x => x.id === type) || meta;
                const ok = await widgetHub.installWidget(target);
                if (ok) {
                    renderInstalledDrawerList();
                    renderMarketplaceDrawerList();
                    if (downloadsEl) downloadsEl.textContent = widgetHub.getDownloads(type);
                    actionBtn.textContent = 'Add to Grid';
                    actionBtn.style.background = '#3b82f6';
                    actionBtn.onclick = () => {
                        closeWidgetInfo();
                        addWidgetDirectly(type);
                    };
                } else {
                    actionBtn.textContent = 'Retry Install';
                }
            };
        }
    }

    modal.classList.remove('is-closing');
    modal.style.display = 'flex';
    requestAnimationFrame(() => {
        if (!modal.classList.contains('is-closing')) modal.classList.add('active');
    });
    setTimeout(() => {
        if (!modal.classList.contains('is-closing') && modal.style.display === 'flex') modal.classList.add('active');
    }, 100);
}

function closeWidgetInfo() {
    const modal = document.getElementById('widget-info-modal');
    if (!modal) return;
    if (modal.classList.contains('is-closing')) return;
    modal.classList.add('is-closing');
    modal.classList.remove('active');
    setTimeout(() => {
        modal.style.display = 'none';
        modal.classList.remove('is-closing');
    }, 180);
}

function isNewerVersion(remote, current) {
    if (!remote || !current) return false;
    const r = remote.replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
    const c = current.replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(r.length, c.length); i++) {
        const rv = r[i] || 0;
        const cv = c[i] || 0;
        if (rv > cv) return true;
        if (rv < cv) return false;
    }
    return false;
}

function showPostUpgradeSplash(fromVer, toVer) {
    const splash = document.getElementById('update-splash-screen');
    const stepEl = document.getElementById('update-splash-step');
    const fillEl = document.getElementById('update-splash-bar-progress');
    const verEl = document.getElementById('update-splash-ver');
    if (!splash) return;

    if (verEl) verEl.textContent = `Updated to v${toVer}`;
    if (stepEl) stepEl.textContent = `Upgraded from v${fromVer} • Optimizing workspace...`;
    if (fillEl) fillEl.style.width = '40%';

    splash.style.display = 'flex';
    void splash.offsetWidth;
    splash.classList.add('active');

    setTimeout(() => {
        if (fillEl) fillEl.style.width = '100%';
        if (stepEl) stepEl.textContent = `ProSpace v${toVer} is ready`;
    }, 450);

    setTimeout(() => {
        splash.classList.remove('active');
        setTimeout(() => {
            splash.style.display = 'none';
            showUpdateSuccessToast(`v${toVer}`);
        }, 350);
    }, 1050);
}

function hideUpdateSplash() {
    const splash = document.getElementById('update-splash-screen');
    window.__prospaceUpdating = false;
    if (!splash) return;
    splash.classList.add('is-closing');
    splash.classList.remove('active');
    setTimeout(() => {
        splash.style.display = 'none';
        splash.classList.remove('is-closing');
    }, 200);
}

function waitForServiceWorkerState(worker, wantedStates, timeoutMs) {
    return new Promise(resolve => {
        if (!worker) return resolve(false);
        if (wantedStates.includes(worker.state)) return resolve(true);
        if (worker.state === 'redundant') return resolve(false);
        let settled = false;
        let timer = null;
        const onState = () => {
            if (wantedStates.includes(worker.state)) finish(true);
            else if (worker.state === 'redundant') finish(false);
        };
        const finish = (ok) => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            worker.removeEventListener('statechange', onState);
            resolve(ok);
        };
        worker.addEventListener('statechange', onState);
        timer = setTimeout(() => finish(false), timeoutMs);
    });
}

async function applyServiceWorkerUpdate() {
    if (!('serviceWorker' in navigator)) return { ok: true };

    const sw = navigator.serviceWorker;
    let reg = null;
    try {
        reg = await sw.getRegistration();
        if (!reg) {
            reg = await sw.register(`sw.js?v=${APP_VERSION}`, { updateViaCache: 'none' });
        }
    } catch (_) {
        return { ok: false, reason: 'registration' };
    }

    const oldController = sw.controller;
    let controllerChanged = false;
    let resolveController = null;
    const controllerPromise = new Promise(resolve => { resolveController = resolve; });
    const onControllerChange = () => {
        controllerChanged = true;
        if (resolveController) resolveController(true);
    };
    if (oldController) {
        sw.addEventListener('controllerchange', onControllerChange, { once: true });
    } else {
        resolveController(true);
    }
    const cleanup = () => sw.removeEventListener('controllerchange', onControllerChange);

    // Poll for the installing/waiting worker: reg.update() can resolve before the
    // new worker is visible on slow devices, which previously produced a false
    // "no installable update on the server" result.
    const waitForCandidate = async (timeoutMs) => {
        const t0 = Date.now();
        while (Date.now() - t0 < timeoutMs) {
            const c = reg.installing || reg.waiting;
            if (c) return c;
            if (controllerChanged) return null;
            await new Promise(r => setTimeout(r, 200));
        }
        return reg.installing || reg.waiting || null;
    };

    const tryUpdate = async ({ forceFreshScript = false } = {}) => {
        try {
            if (forceFreshScript) {
                // A brand-new script URL guarantees a fresh network fetch of sw.js,
                // bypassing any stale HTTP/SW-script cache on the device.
                reg = await sw.register(`sw.js?v=${Date.now()}`, { updateViaCache: 'none' });
            } else {
                await Promise.race([
                    reg.update(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('update-timeout')), 10000))
                ]);
            }
        } catch (_) { /* fall through to polling */ }
        return waitForCandidate(8000);
    };

    let candidate = await tryUpdate();
    if (!candidate && !controllerChanged) {
        candidate = await tryUpdate({ forceFreshScript: true });
    }

    if (!candidate && !controllerChanged) {
        cleanup();
        return { ok: false, reason: 'no-update' };
    }

    if (candidate) {
        if (candidate.state === 'installing') {
            const installed = await waitForServiceWorkerState(candidate, ['installed', 'activated'], SW_UPDATE_TIMEOUT_MS);
            if (!installed) {
                // One retry with a fresh script fetch covers transient precache failures.
                const retry = await tryUpdate({ forceFreshScript: true });
                if (!retry || retry.state === 'redundant') {
                    cleanup();
                    return { ok: false, reason: 'precache' };
                }
                candidate = retry;
                if (candidate.state === 'installing') {
                    const ok2 = await waitForServiceWorkerState(candidate, ['installed', 'activated'], SW_UPDATE_TIMEOUT_MS);
                    if (!ok2) { cleanup(); return { ok: false, reason: 'precache' }; }
                }
            }
        }
        try { candidate.postMessage({ type: 'SKIP_WAITING' }); } catch (_) {}
        if (reg.waiting && reg.waiting !== candidate) {
            try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (_) {}
        }
        await waitForServiceWorkerState(candidate, ['activated'], 9000);
    }

    if (oldController) {
        const changed = await Promise.race([
            controllerPromise,
            new Promise(r => setTimeout(() => r(controllerChanged), 8000))
        ]);
        if (!changed && !controllerChanged) {
            cleanup();
            return { ok: false, reason: 'activate-timeout' };
        }
    }

    cleanup();
    return { ok: true };
}

function launchUpdateSplashScreen(targetVer = `v${APP_VERSION}`) {
    const formattedVer = targetVer.startsWith('v') ? targetVer : `v${targetVer}`;
    const splash = document.getElementById('update-splash-screen');
    const stepEl = document.getElementById('update-splash-step');
    const fillEl = document.getElementById('update-splash-bar-progress');
    const verEl = document.getElementById('update-splash-ver');
    const actionsEl = document.getElementById('update-splash-actions');

    window.__prospaceUpdating = true;
    try { sessionStorage.removeItem('progrid_updated_toast'); } catch (_) {}

    if (verEl) verEl.textContent = `Upgrading to ${formattedVer}`;
    if (actionsEl) actionsEl.style.display = 'none';
    if (fillEl) {
        fillEl.style.width = '0%';
        fillEl.style.background = '';
    }
    if (splash) {
        splash.style.display = 'flex';
        void splash.offsetWidth;
        splash.classList.add('active');
    }

    const setStep = (text, percent) => {
        if (stepEl) {
            stepEl.style.opacity = '0';
            setTimeout(() => {
                stepEl.textContent = text;
                stepEl.style.opacity = '1';
            }, 80);
        }
        if (fillEl) fillEl.style.width = `${percent}%`;
    };

    setStep('Preparing update package...', 18);

    const retryBtn = document.getElementById('update-splash-retry');
    const dismissBtn = document.getElementById('update-splash-dismiss');
    if (retryBtn) retryBtn.onclick = () => launchUpdateSplashScreen(formattedVer);
    if (dismissBtn) dismissBtn.onclick = hideUpdateSplash;

    setTimeout(async () => {
        setStep(`Downloading ${formattedVer} package...`, 34);
        const result = await applyServiceWorkerUpdate();

        if (!result.ok) {
            const messages = {
                network: 'Connection lost. Your current version is safe.',
                precache: 'Package download was interrupted. Your current version is safe.',
                timeout: 'The update took too long. Your current version is safe.',
                'activate-timeout': 'The new engine could not activate. Your current version is safe.',
                'no-update': 'No installable update was found on the server yet.',
                registration: 'Update engine is unavailable. Your current version is safe.'
            };
            if (stepEl) {
                stepEl.style.opacity = '1';
                stepEl.textContent = messages[result.reason] || 'Update could not finish. Your current version is safe.';
            }
            if (verEl) verEl.textContent = `Still running v${APP_VERSION}`;
            if (fillEl) {
                fillEl.style.width = '100%';
                fillEl.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
            }
            if (actionsEl) actionsEl.style.display = 'flex';
            window.__prospaceUpdating = false;
            return;
        }

        setStep(`Installing ${formattedVer} engine...`, 82);
        setTimeout(() => {
            setStep('Restarting ProSpace Workspace...', 100);
            try { sessionStorage.setItem('progrid_updated_toast', formattedVer); } catch (_) {}
            setTimeout(() => {
                const url = new URL(window.location.href);
                url.searchParams.set('v', APP_VERSION);
                url.searchParams.set('t', String(Date.now()));
                window.location.replace(url.toString());
            }, 240);
        }, 260);
    }, 120);
}

function showUpdateSuccessToast(verStr) {
    const toast = document.getElementById('update-success-toast');
    const textEl = document.getElementById('update-toast-text');
    if (!toast) return;

    if (textEl) {
        textEl.textContent = `ProSpace updated to ${verStr} successfully!`;
    }

    toast.classList.add('active');
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3800);
}

function setupAboutModal() {
    const aboutBtn = document.getElementById('panel-about-btn');
    const aboutModal = document.getElementById('about-modal');
    const closeBtn = document.getElementById('about-close-btn');
    const checkUpdateBtn = document.getElementById('about-check-update-btn');
    const reportBugBtn = document.getElementById('about-report-bug-btn');
    const softRepairBtn = document.getElementById('about-soft-repair-btn');

    if (reportBugBtn) {
        reportBugBtn.addEventListener('click', () => {
            const title = `[Bug] v${APP_VERSION} - `;
            const errBlock = _recentErrors.length > 0
                ? `\n\n### Recent Errors\n\`\`\`\n${_recentErrors.join('\n')}\n\`\`\``
                : '';
            const body = [
                '### Describe the bug',
                '',
                '',
                '### Steps to reproduce',
                '1. ',
                '',
                '### Diagnostics',
                `- **Version:** v${APP_VERSION}`,
                `- **Theme:** ${state.designTheme || 'dark-glass'} (${state.theme || 'dark'})`,
                `- **Viewport:** ${window.innerWidth}×${window.innerHeight}`,
                `- **Online:** ${navigator.onLine !== false ? 'Yes' : 'No'}`,
                `- **Browser:** ${navigator.userAgent}`
            ].join('\n') + errBlock;
            const url = `https://github.com/MR-PR0G/ProSpace/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        });
    }

    if (softRepairBtn) {
        softRepairBtn.addEventListener('click', async () => {
            if (navigator.vibrate) navigator.vibrate(25);
            try {
                // Clear transient UI states without touching user widgets or settings
                document.body.classList.remove('dragging', 'is-resizing', 'is-scrolling', 'edit-mode');
                document.querySelectorAll('.fin-modal-overlay, #fin-diag-modal, .folder-modal-overlay').forEach(el => el.remove());
                if (typeof caches !== 'undefined') {
                    const keys = await caches.keys();
                    await Promise.all(keys.filter(k => k.startsWith('prospace-cache-')).map(k => caches.delete(k)));
                }
                if (navigator.serviceWorker?.getRegistrations) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map(r => r.update().catch(() => {})));
                }
            } catch (_) {}
            if (typeof showToast === 'function') showToast('Cache cleared & UI repaired — reloading...');
            setTimeout(() => window.location.reload(), 380);
        });
    }
    const updateDot = document.getElementById('update-indicator-dot');
    const updateTitle = document.getElementById('update-status-title');
    const updateSub = document.getElementById('update-status-sub');
    const btnLabel = document.getElementById('update-btn-label');

    let updateCheckToken = 0;
    let updateCheckTimeout = null;
    let isChecking = false;
    let lastUpdateCheckAt = 0;

    const applyUpdateState = (state, title, sub, label, targetVer = null) => {
        if (updateDot) updateDot.className = state === 'found' ? 'update-indicator-dot update-found' : 'update-indicator-dot';
        if (updateTitle) updateTitle.textContent = title;
        if (updateSub) updateSub.textContent = sub;
        if (btnLabel) btnLabel.textContent = label;
        checkUpdateBtn.setAttribute('data-update-state', state);
        checkUpdateBtn.classList.toggle('is-update', state === 'found');
        if (targetVer) checkUpdateBtn.setAttribute('data-target-ver', targetVer);
        else checkUpdateBtn.removeAttribute('data-target-ver');
    };

    const runUpdateCheck = async (silent) => {
        const token = ++updateCheckToken;
        isChecking = true;
        lastUpdateCheckAt = Date.now();
        if (!silent) {
            checkUpdateBtn.classList.add('spin');
            applyUpdateState('checking', 'Checking for updates...', 'Querying repository & cache verification...', 'Checking...');
        }

        let remoteVersion = null;
        let deployedVersion = null;
        const currentVersion = APP_VERSION;

        try {
            if (!navigator.onLine) {
                applyUpdateState('idle', 'No Internet Connection', `You are offline. Running v${currentVersion} locally.`, 'Check Updates');
                return;
            }

            const [cdnRes, gitMainRes, releaseRes, localNetRes] = await Promise.allSettled([
                fetch(`https://cdn.jsdelivr.net/gh/MR-PR0G/ProSpace@main/manifest.json?t=${Date.now()}`, {
                    cache: 'no-store', signal: AbortSignal.timeout(6000)
                }),
                fetch(`https://raw.githubusercontent.com/MR-PR0G/ProSpace/main/manifest.json?t=${Date.now()}`, {
                    cache: 'no-store', signal: AbortSignal.timeout(6000)
                }),
                fetch('https://api.github.com/repos/MR-PR0G/ProSpace/releases/latest', {
                    headers: { 'Accept': 'application/vnd.github.v3+json' }, signal: AbortSignal.timeout(6000)
                }),
                fetch(`./manifest.json?t=${Date.now()}`, {
                    cache: 'no-store', signal: AbortSignal.timeout(5000)
                })
            ]);

            if (token !== updateCheckToken) return;

            // Same-origin manifest = the version GitHub Pages can actually install right now.
            if (localNetRes.status === 'fulfilled' && localNetRes.value && localNetRes.value.ok) {
                try {
                    const deployedData = await localNetRes.value.json();
                    if (deployedData?.version) deployedVersion = deployedData.version;
                } catch (_) {}
            }

            // Repo manifests describe the newest published source version.
            for (const resObj of [cdnRes, gitMainRes]) {
                if (resObj.status === 'fulfilled' && resObj.value && resObj.value.ok) {
                    try {
                        const gitData = await resObj.value.json();
                        if (gitData?.version && (!remoteVersion || isNewerVersion(gitData.version, remoteVersion))) {
                            remoteVersion = gitData.version;
                        }
                    } catch (_) {}
                }
            }

            if (releaseRes.status === 'fulfilled' && releaseRes.value && releaseRes.value.ok) {
                try {
                    const relData = await releaseRes.value.json();
                    if (relData?.tag_name) {
                        const relVer = relData.tag_name.replace(/^v/, '');
                        if (!remoteVersion || isNewerVersion(relVer, remoteVersion)) {
                            remoteVersion = relVer;
                        }
                    }
                } catch (_) {}
            }

            if (token !== updateCheckToken) return;

            if (!remoteVersion && !deployedVersion) {
                applyUpdateState('idle', 'Connection Timeout (Offline)', `Could not reach GitHub. Running standalone v${currentVersion}.`, 'Retry Check');
                return;
            }

            // Only offer what is already deployed to this origin. This prevents the old
            // "update reloads into the same cached app" loop while Pages is still publishing.
            if (deployedVersion && isNewerVersion(deployedVersion, currentVersion)) {
                applyUpdateState('found', `New Update v${deployedVersion} Available!`, 'A verified release is ready. Click to upgrade automatically.', `Update to v${deployedVersion}`, `v${deployedVersion}`);
            } else if (remoteVersion && isNewerVersion(remoteVersion, currentVersion)) {
                applyUpdateState('checking', `v${remoteVersion} is publishing...`, 'GitHub Pages is deploying this release. Try again in a minute.', 'Check Again');
            } else {
                const latest = deployedVersion || currentVersion;
                applyUpdateState('idle', 'System Up to Date', `ProSpace v${latest} is the latest verified release.`, 'Check Updates');
            }
        } catch (err) {
            console.warn('Update check error:', err);
            applyUpdateState('idle', 'Up to Date (Offline)', `Running standalone v${APP_VERSION} release.`, 'Check Updates');
        } finally {
            isChecking = false;
            checkUpdateBtn.classList.remove('spin');
        }
    };

    const bootUpdateCheck = (force = false) => {
        if (!force && lastUpdateCheckAt && (Date.now() - lastUpdateCheckAt) < 60000) return;
        if (updateCheckTimeout) clearTimeout(updateCheckTimeout);
        updateCheckTimeout = setTimeout(() => runUpdateCheck(true), 900);
    };

    if (checkUpdateBtn) {
        checkUpdateBtn.addEventListener('click', async () => {
            if (isChecking) return;

            // Only launch splash screen if an actual new update was found and verified
            if (checkUpdateBtn.getAttribute('data-action') === 'apply-update' || checkUpdateBtn.getAttribute('data-update-state') === 'found') {
                const targetVer = checkUpdateBtn.getAttribute('data-target-ver') || `v${APP_VERSION}`;
                aboutModal.style.display = 'none';
                launchUpdateSplashScreen(targetVer);
                return;
            }

            await runUpdateCheck(false);
        });
    }

    // Auto-check on load so a released update surfaces without any interaction
    bootUpdateCheck();

    if (aboutBtn) {
        aboutBtn.addEventListener('click', () => {
            const verBadge = document.getElementById('about-app-version');
            if (verBadge) verBadge.textContent = `v${APP_VERSION}`;
            const subTitle = document.getElementById('update-status-sub');
            if (subTitle && !subTitle.textContent.includes(`v${APP_VERSION}`)) {
                subTitle.textContent = `Running official v${APP_VERSION} release`;
            }
            bootUpdateCheck();
            aboutModal.style.display = 'flex';
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            aboutModal.style.display = 'none';
        });
    }

    aboutModal.addEventListener('click', (e) => {
        if (e.target === aboutModal) aboutModal.style.display = 'none';
    });
}

function setupQuickMenuListeners() {
    const qmEdit = document.getElementById('qm-edit-btn');
    const qmInfo = document.getElementById('qm-info-btn');
    const qmLayout = document.getElementById('qm-layout-btn');
    const qmDelete = document.getElementById('qm-delete-btn');
    const qmMenu = document.getElementById('widget-quick-menu');

    if (qmEdit) {
        qmEdit.addEventListener('click', () => {
            if (activeQuickMenuWidget) {
                const target = activeQuickMenuWidget;
                closeWidgetQuickMenu();
                openModal(target);
            }
        });
    }

    if (qmInfo) {
        qmInfo.addEventListener('click', () => {
            if (activeQuickMenuWidget) {
                const target = activeQuickMenuWidget;
                closeWidgetQuickMenu();
                openWidgetInfo(target);
            }
        });
    }

    if (qmLayout) {
        qmLayout.addEventListener('click', () => {
            closeWidgetQuickMenu();
            window.toggleEditMode(true);
            const editPanel = document.getElementById('edit-panel');
            const collapseBtn = document.getElementById('panel-collapse-btn');
            if (editPanel) editPanel.classList.add('collapsed');
            if (editPanel) editPanel.classList.remove('expanded');
            document.body.classList.remove('shelf-expanded');
            document.body.classList.add('shelf-collapsed');
            if (collapseBtn) collapseBtn.setAttribute('title', 'Expand Shelf');
            updateEditModeScale();
        });
    }

    if (qmDelete) {
        qmDelete.addEventListener('click', () => {
            if (activeQuickMenuWidget) {
                const targetId = activeQuickMenuWidget.id;
                closeWidgetQuickMenu();
                state.widgets = state.widgets.filter(item => item.id !== targetId);
                StorageEngine.save(state);
                renderGrid();
            }
        });
    }

    window.addEventListener('pointerdown', (e) => {
        if (qmMenu && qmMenu.style.display === 'flex' && !qmMenu.contains(e.target)) {
            closeWidgetQuickMenu();
        }
    });

    const infoCloseBtn = document.getElementById('info-close-btn');
    const infoModal = document.getElementById('widget-info-modal');
    if (infoCloseBtn) {
        infoCloseBtn.addEventListener('click', closeWidgetInfo);
    }
    if (infoModal) {
        infoModal.addEventListener('click', (e) => {
            if (e.target === infoModal) closeWidgetInfo();
        });
    }
}

window.addEventListener('beforeunload', () => { StorageEngine.flush?.(); });
window.addEventListener('pagehide', () => { StorageEngine.flush?.(); });
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') StorageEngine.flush?.();
});

function showTopUpdateBanner(remoteVer) {
    if (window.__prospaceUpdating || document.getElementById('pwa-update-banner')) return;
    if (!remoteVer || !isNewerVersion(remoteVer, APP_VERSION)) return;
    const banner = document.createElement('div');
    banner.id = 'pwa-update-banner';
    banner.setAttribute('role', 'status');
    banner.style.cssText = 'position:fixed;left:50%;top:max(14px,env(safe-area-inset-top,14px));transform:translate(-50%,-24px);opacity:0;z-index:9998;display:flex;align-items:center;gap:10px;padding:7px 10px 7px 14px;border-radius:999px;background:rgba(15,23,42,0.92);border:1px solid rgba(96,165,250,0.42);color:#f8fafc;font-size:12px;font-weight:600;box-shadow:0 12px 32px rgba(0,0,0,0.42);transition:transform 0.22s cubic-bezier(0.16,1,0.3,1),opacity 0.18s ease;white-space:nowrap;';
    banner.innerHTML = `<span>Update v${remoteVer} ready</span>`
        + '<button type="button" id="pwa-update-now-btn" style="border:none;border-radius:999px;padding:5px 11px;background:#2563eb;color:#fff;font-size:11.5px;font-weight:700;cursor:pointer;">Update</button>'
        + '<button type="button" id="pwa-update-dismiss-btn" aria-label="Dismiss" style="border:none;background:transparent;color:rgba(248,250,252,0.65);font-size:15px;line-height:1;padding:2px 4px;cursor:pointer;">&times;</button>';
    document.body.appendChild(banner);
    requestAnimationFrame(() => {
        banner.style.transform = 'translate(-50%,0)';
        banner.style.opacity = '1';
    });
    const dismiss = () => {
        banner.style.transform = 'translate(-50%,-24px)';
        banner.style.opacity = '0';
        setTimeout(() => banner.remove(), 200);
    };
    banner.querySelector('#pwa-update-dismiss-btn')?.addEventListener('click', dismiss);
    banner.querySelector('#pwa-update-now-btn')?.addEventListener('click', () => {
        dismiss();
        launchUpdateSplashScreen(`v${remoteVer}`);
    });
}

window.addEventListener('load', () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    setTimeout(async () => {
        try {
            const res = await fetch(`./manifest.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
            if (!res.ok) return;
            const data = await res.json();
            const remoteVer = String(data?.version || '').replace(/^v/, '').trim();
            if (remoteVer && isNewerVersion(remoteVer, APP_VERSION)) {
                showTopUpdateBanner(remoteVer);
            }
        } catch (_) {}
    }, 1500);
}, { once: true });

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Global lock against mobile virtual keyboard viewport scrolling (guarded during drag)
window.addEventListener('scroll', () => {
    if (window.scrollY === 0 && window.scrollX === 0) return;
    if (document.body.classList.contains('is-interacting')) return;
    window.scrollTo(0, 0);
}, { passive: true });

