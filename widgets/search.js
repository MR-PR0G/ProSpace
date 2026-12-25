import { BaseWidget } from './base.js';

const SEARCH_HISTORY_KEY = 'progrid_search_history';

function getSearchHistory() {
    try {
        const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveSearchHistory(query) {
    if (!query || !query.trim()) return;
    query = query.trim();
    let history = getSearchHistory().filter(item => item.toLowerCase() !== query.toLowerCase());
    history.unshift(query);
    if (history.length > 15) history = history.slice(0, 15);
    try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
        console.warn('Failed to save search history:', e);
    }
}

function escapeSearchHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function removeSearchHistoryItem(query) {
    let history = getSearchHistory().filter(item => item !== query);
    try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    } catch {}
}

function clearAllSearchHistory() {
    try {
        localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch {}
}

export const SEARCH_ENGINES = {
    google: { name: 'Google', base: 'https://www.google.com/search', param: 'q' },
    bing: { name: 'Bing', base: 'https://www.bing.com/search', param: 'q' },
    duckduckgo: { name: 'DuckDuckGo', base: 'https://duckduckgo.com/', param: 'q' },
    brave: { name: 'Brave', base: 'https://search.brave.com/search', param: 'q' },
    yandex: { name: 'Yandex', base: 'https://yandex.com/search/', param: 'text' },
    ecosia: { name: 'Ecosia', base: 'https://www.ecosia.org/search', param: 'q' }
};

export const SEARCH_TARGETS = {
    default: 'System default browser',
    safari: 'Safari',
    chrome: 'Google Chrome',
    firefox: 'Firefox',
    edge: 'Microsoft Edge',
    brave: 'Brave',
    opera: 'Opera',
    googleapp: 'Google app',
    duckduckgo: 'DuckDuckGo app',
    custom: 'Custom app / browser'
};

export function getSearchEngineConfig(engine) {
    return Object.prototype.hasOwnProperty.call(SEARCH_ENGINES, engine) ? SEARCH_ENGINES[engine] : SEARCH_ENGINES.google;
}

export function buildEngineSearchUrl(engine, query) {
    const def = getSearchEngineConfig(engine);
    return `${def.base}?${def.param}=${encodeURIComponent(String(query == null ? '' : query).trim())}`;
}

export function detectSearchPlatform(nav = (typeof navigator !== 'undefined' ? navigator : {})) {
    const ua = String(nav.userAgent || '');
    if (/Android/i.test(ua)) return 'android';
    if (/iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && Number(nav.maxTouchPoints) > 1)) return 'ios';
    return 'desktop';
}

export function buildSearchDestination({ engine = 'google', query = '', target = 'default', customTemplate = '', platform = 'desktop' } = {}) {
    const q = String(query == null ? '' : query).trim();
    const safeTarget = Object.prototype.hasOwnProperty.call(SEARCH_TARGETS, target) ? target : 'default';
    const engineUrl = buildEngineSearchUrl(engine, q);
    const encodedQuery = encodeURIComponent(q);
    const label = SEARCH_TARGETS[safeTarget];

    // Default browser and Safari use a normal https search URL. On iPhone/iPad
    // this opens the system default browser (Safari unless the user changed it).
    if (safeTarget === 'default' || safeTarget === 'safari') {
        return { url: engineUrl, mode: 'browser', nativeForm: true, label };
    }

    if (safeTarget === 'custom') {
        const tpl = String(customTemplate || '').trim().slice(0, 500);
        if (!tpl) return { url: engineUrl, mode: 'browser', nativeForm: true, label };
        const hasPlaceholder = /\{(query|url)\}/i.test(tpl);
        let url = tpl
            .replace(/\{query\}/gi, encodedQuery)
            .replace(/\{url\}/gi, encodeURIComponent(engineUrl));
        if (!hasPlaceholder) url += encodedQuery;
        return { url, mode: /^https?:/i.test(url) ? 'browser' : 'app', nativeForm: false, label };
    }

    if (platform === 'ios') {
        let schemeUrl = engineUrl;
        if (safeTarget === 'chrome') {
            schemeUrl = engineUrl.replace(/^https:\/\//i, 'googlechromes://').replace(/^http:\/\//i, 'googlechrome://');
        } else if (safeTarget === 'firefox') {
            schemeUrl = `firefox://open-url?url=${encodeURIComponent(engineUrl)}`;
        } else if (safeTarget === 'edge') {
            schemeUrl = `microsoft-edge-${engineUrl}`;
        } else if (safeTarget === 'brave') {
            schemeUrl = `brave://open-url?url=${encodeURIComponent(engineUrl)}`;
        } else if (safeTarget === 'opera') {
            schemeUrl = `touch-${engineUrl}`;
        } else if (safeTarget === 'duckduckgo') {
            schemeUrl = `ddgQuickLink://${engineUrl.replace(/^https?:\/\//i, '')}`;
        } else if (safeTarget === 'googleapp') {
            schemeUrl = `googleapp://search?q=${encodedQuery}`;
        }
        return { url: schemeUrl, mode: 'app', nativeForm: false, label };
    }

    if (platform === 'android') {
        const packages = {
            chrome: 'com.android.chrome',
            firefox: 'org.mozilla.firefox',
            edge: 'com.microsoft.emmx',
            brave: 'com.brave.browser',
            opera: 'com.opera.browser',
            duckduckgo: 'com.duckduckgo.mobile.android',
            googleapp: 'com.google.android.googlequicksearchbox'
        };
        const pkg = packages[safeTarget];
        if (pkg) {
            const targetUrl = safeTarget === 'googleapp'
                ? `https://www.google.com/search?q=${encodedQuery}`
                : engineUrl;
            const u = new URL(targetUrl);
            const scheme = u.protocol.replace(':', '');
            const intentUrl = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${scheme};package=${pkg};S.browser_fallback_url=${encodeURIComponent(engineUrl)};end`;
            return { url: intentUrl, mode: 'app', nativeForm: false, label };
        }
    }

    // Desktop (and any unsupported platform) falls back to the normal search URL.
    return { url: engineUrl, mode: 'browser', nativeForm: true, label };
}

let activeJsonpScript = null;
let jsonpTimeout = null;

function fetchGoogleSuggestions(query, callback) {
    if (activeJsonpScript) {
        activeJsonpScript.remove();
        activeJsonpScript = null;
    }
    if (jsonpTimeout) {
        clearTimeout(jsonpTimeout);
        jsonpTimeout = null;
    }

    const callbackName = '__progridSuggestCB';
    window[callbackName] = (data) => {
        if (jsonpTimeout) {
            clearTimeout(jsonpTimeout);
            jsonpTimeout = null;
        }
        if (activeJsonpScript) {
            activeJsonpScript.remove();
            activeJsonpScript = null;
        }
        if (data && Array.isArray(data[1])) {
            const results = data[1].slice(0, 10);
            callback(results);
        } else {
            callback([]);
        }
    };

    const script = document.createElement('script');
    script.src = `https://suggestqueries.google.com/complete/search?client=chrome&jsonp=${callbackName}&q=${encodeURIComponent(query)}`;
    script.async = true;
    script.onerror = () => {
        if (jsonpTimeout) {
            clearTimeout(jsonpTimeout);
            jsonpTimeout = null;
        }
        if (script.parentNode) script.remove();
        activeJsonpScript = null;
        callback([]);
    };
    activeJsonpScript = script;
    document.head.appendChild(script);

    jsonpTimeout = setTimeout(() => {
        if (activeJsonpScript && activeJsonpScript.parentNode) {
            activeJsonpScript.remove();
            activeJsonpScript = null;
        }
        callback([]);
    }, 2000);
}

const SEARCH_INTERNAL_CSS = `
    .search-widget-container {
        width: 100%; height: 100%;
        display: flex; align-items: center; justify-content: center;
        padding: 8px 12px; box-sizing: border-box;
        position: relative;
    }
    .search-form {
        width: 100%; height: 48px;
        display: flex; align-items: center;
        padding: 0 6px 0 14px;
        gap: 8px;
        box-sizing: border-box;
        transition: border-color 0.2s, box-shadow 0.2s, background 0.2s, border-radius 0.2s;
    }

    /* -------------------------------------------------------------------------
       4 Distinct Aesthetic Styles
       1. shape-pill: Capsule Classic (Default)
       2. shape-spotlight: Cyber Glow & Neon
       3. shape-minimal: Clean Floating Zen
       4. shape-prism: Liquid Chromatic Squircle
       ------------------------------------------------------------------------- */

    /* 1. Capsule Pill (Default) */
    .search-form.shape-pill {
        border-radius: 28px;
        background: rgba(255, 255, 255, 0.10);
        border: 1px solid rgba(255, 255, 255, 0.17);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.10);
    }
    .search-form.shape-pill:focus-within {
        border-color: rgba(10, 132, 255, 0.75);
        background: rgba(255, 255, 255, 0.14);
        box-shadow: 0 0 0 3px rgba(10, 132, 255, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }
    .search-form.shape-pill .search-submit-btn {
        border-radius: 50%;
        background: #0a84ff;
        box-shadow: 0 3px 10px rgba(10, 132, 255, 0.28);
    }
    .search-form.shape-pill .search-submit-btn:hover { background: #0071e3; }

    /* 2. Cyber Glow & Spotlight */
    .search-form.shape-spotlight {
        border-radius: 14px;
        border: 1.5px solid rgba(56, 189, 248, 0.65);
        background: rgba(10, 16, 28, 0.82);
        box-shadow: 0 0 16px rgba(56, 189, 248, 0.24), inset 0 1px 1px rgba(255, 255, 255, 0.12);
    }
    .search-form.shape-spotlight:focus-within {
        border-color: #38bdf8;
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.48), inset 0 1px 2px rgba(255, 255, 255, 0.22);
        background: rgba(14, 22, 38, 0.94);
    }
    .search-form.shape-spotlight .search-leading-icon {
        color: #38bdf8;
        opacity: 1;
    }
    .search-form.shape-spotlight .search-submit-btn {
        border-radius: 10px;
        background: linear-gradient(135deg, #0284c7, #38bdf8);
        box-shadow: 0 2px 10px rgba(56, 189, 248, 0.45);
    }
    .search-form.shape-spotlight .search-submit-btn:hover {
        background: linear-gradient(135deg, #0369a1, #0284c7);
    }

    /* 3. Clean Floating Zen (Minimal) */
    .search-form.shape-minimal {
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.09);
        background: rgba(0, 0, 0, 0.22);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .search-form.shape-minimal:focus-within {
        border-color: rgba(255, 255, 255, 0.24);
        background: rgba(0, 0, 0, 0.38);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    }
    .search-form.shape-minimal .search-submit-btn {
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
        box-shadow: none;
    }
    .search-form.shape-minimal .search-submit-btn:hover {
        background: rgba(255, 255, 255, 0.18);
    }

    /* 4. Liquid Chromatic Squircle (Prism) */
    .search-form.shape-prism {
        border-radius: 18px;
        border: 1.5px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.08);
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.32), inset 0 -1px 2px rgba(0, 0, 0, 0.25), 0 6px 18px rgba(0, 0, 0, 0.28);
    }
    .search-form.shape-prism:focus-within {
        border-color: rgba(167, 139, 250, 0.85);
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.45), 0 0 20px rgba(167, 139, 250, 0.38);
        background: rgba(255, 255, 255, 0.12);
    }
    .search-form.shape-prism .search-leading-icon {
        color: #c084fc;
        opacity: 1;
    }
    .search-form.shape-prism .search-submit-btn {
        border-radius: 12px;
        background: linear-gradient(135deg, #6366f1, #a855f7);
        box-shadow: 0 3px 12px rgba(139, 92, 246, 0.45);
    }
    .search-form.shape-prism .search-submit-btn:hover {
        background: linear-gradient(135deg, #4f46e5, #9333ea);
    }

    /* -------------------------------------------------------------------------
       Light Mode Universal Adaptation
       ------------------------------------------------------------------------- */
    body.light-mode .search-form.shape-pill {
        background: rgba(0, 0, 0, 0.05);
        border: 1px solid rgba(0, 0, 0, 0.1);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
    }
    body.light-mode .search-form.shape-pill:focus-within {
        background: rgba(255, 255, 255, 0.95);
        border-color: #3b82f6;
        box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
    }

    body.light-mode .search-form.shape-spotlight {
        background: rgba(240, 249, 255, 0.94);
        border: 1.5px solid rgba(2, 132, 199, 0.65);
        box-shadow: 0 0 14px rgba(2, 132, 199, 0.18);
    }
    body.light-mode .search-form.shape-spotlight:focus-within {
        border-color: #0284c7;
        box-shadow: 0 0 20px rgba(2, 132, 199, 0.32);
        background: #ffffff;
    }
    body.light-mode .search-form.shape-spotlight .search-leading-icon {
        color: #0284c7;
    }

    body.light-mode .search-form.shape-minimal {
        background: rgba(0, 0, 0, 0.035);
        border: 1px solid rgba(0, 0, 0, 0.07);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
    }
    body.light-mode .search-form.shape-minimal:focus-within {
        background: rgba(255, 255, 255, 0.95);
        border-color: rgba(0, 0, 0, 0.16);
        box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06);
    }
    body.light-mode .search-form.shape-minimal .search-submit-btn {
        background: rgba(0, 0, 0, 0.06);
        color: var(--text-primary);
    }
    body.light-mode .search-form.shape-minimal .search-submit-btn:hover {
        background: rgba(0, 0, 0, 0.12);
    }

    body.light-mode .search-form.shape-prism {
        background: rgba(255, 255, 255, 0.78);
        border: 1.5px solid rgba(255, 255, 255, 0.9);
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.9), 0 8px 24px -4px rgba(99, 102, 241, 0.15);
    }
    body.light-mode .search-form.shape-prism:focus-within {
        background: #ffffff;
        border-color: #8b5cf6;
        box-shadow: 0 0 18px rgba(139, 92, 246, 0.3);
    }
    body.light-mode .search-form.shape-prism .search-leading-icon {
        color: #7c3aed;
    }

    /* -------------------------------------------------------------------------
       Material Design 3 Adaptive Tones (Preserves chosen layout & geometry)
       ------------------------------------------------------------------------- */
    body.theme-material3 .search-form {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
    }

    /* M3 Dark Mode */
    body.theme-material3 .search-form.shape-pill {
        background: #282a32 !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25) !important;
    }
    body.theme-material3 .search-form.shape-pill:focus-within {
        background: #32353f !important;
        border-color: #a8c7fa !important;
        box-shadow: 0 4px 16px rgba(168, 199, 250, 0.25) !important;
    }
    body.theme-material3 .search-form.shape-pill .search-submit-btn {
        background: #a8c7fa !important;
        color: #042e6f !important;
    }

    body.theme-material3 .search-form.shape-spotlight {
        background: #19202c !important;
        border: 1.5px solid #78d9ff !important;
        box-shadow: 0 0 16px rgba(120, 217, 255, 0.22) !important;
    }
    body.theme-material3 .search-form.shape-spotlight:focus-within {
        background: #202a3a !important;
        border-color: #a5e5ff !important;
        box-shadow: 0 0 22px rgba(120, 217, 255, 0.4) !important;
    }
    body.theme-material3 .search-form.shape-spotlight .search-submit-btn {
        background: #78d9ff !important;
        color: #003549 !important;
    }

    body.theme-material3 .search-form.shape-minimal {
        background: #202229 !important;
        border: 1px solid rgba(255, 255, 255, 0.06) !important;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2) !important;
    }
    body.theme-material3 .search-form.shape-minimal:focus-within {
        background: #282a32 !important;
        border-color: rgba(255, 255, 255, 0.18) !important;
    }
    body.theme-material3 .search-form.shape-minimal .search-submit-btn {
        background: rgba(255, 255, 255, 0.08) !important;
        color: #e3e2e6 !important;
    }

    body.theme-material3 .search-form.shape-prism {
        background: #292435 !important;
        border: 1.5px solid #d0bcff !important;
        box-shadow: 0 4px 16px rgba(208, 188, 255, 0.18) !important;
    }
    body.theme-material3 .search-form.shape-prism:focus-within {
        background: #342e44 !important;
        border-color: #e8ddff !important;
        box-shadow: 0 0 20px rgba(208, 188, 255, 0.35) !important;
    }
    body.theme-material3 .search-form.shape-prism .search-submit-btn {
        background: #d0bcff !important;
        color: #381e72 !important;
    }

    /* M3 Light Mode */
    body.theme-material3.light-mode .search-form.shape-pill {
        background: #eaedf6 !important;
        border: 1px solid rgba(0, 0, 0, 0.08) !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
    }
    body.theme-material3.light-mode .search-form.shape-pill:focus-within {
        background: #ffffff !important;
        border-color: #0b57d0 !important;
        box-shadow: 0 4px 16px rgba(11, 87, 208, 0.2) !important;
    }
    body.theme-material3.light-mode .search-form.shape-pill .search-submit-btn {
        background: #0b57d0 !important;
        color: #ffffff !important;
    }

    body.theme-material3.light-mode .search-form.shape-spotlight {
        background: #e1f0ff !important;
        border: 1.5px solid #00668b !important;
        box-shadow: 0 0 14px rgba(0, 102, 139, 0.16) !important;
    }
    body.theme-material3.light-mode .search-form.shape-spotlight:focus-within {
        background: #ffffff !important;
        border-color: #004d6a !important;
        box-shadow: 0 0 20px rgba(0, 102, 139, 0.3) !important;
    }
    body.theme-material3.light-mode .search-form.shape-spotlight .search-submit-btn {
        background: #00668b !important;
        color: #ffffff !important;
    }

    body.theme-material3.light-mode .search-form.shape-minimal {
        background: #f0f2f8 !important;
        border: 1px solid rgba(0, 0, 0, 0.06) !important;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03) !important;
    }
    body.theme-material3.light-mode .search-form.shape-minimal:focus-within {
        background: #ffffff !important;
        border-color: rgba(0, 0, 0, 0.15) !important;
    }
    body.theme-material3.light-mode .search-form.shape-minimal .search-submit-btn {
        background: rgba(0, 0, 0, 0.06) !important;
        color: #191c20 !important;
    }

    body.theme-material3.light-mode .search-form.shape-prism {
        background: #f6eeff !important;
        border: 1.5px solid #6750a4 !important;
        box-shadow: 0 4px 14px rgba(103, 80, 164, 0.14) !important;
    }
    body.theme-material3.light-mode .search-form.shape-prism:focus-within {
        background: #ffffff !important;
        border-color: #4f378b !important;
        box-shadow: 0 0 18px rgba(103, 80, 164, 0.28) !important;
    }
    body.theme-material3.light-mode .search-form.shape-prism .search-submit-btn {
        background: #6750a4 !important;
        color: #ffffff !important;
    }

    body.theme-material3.light-mode .search-input-field {
        color: #191c20 !important;
    }
    body.theme-material3.light-mode .search-input-field::placeholder {
        color: #74777f !important;
    }

    /* Common Fields & Controls */
    .search-leading-icon {
        width: 18px; height: 18px;
        color: var(--text-secondary);
        opacity: 0.8;
        flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
    }
    .search-input-field {
        flex: 1; height: 100%;
        background: none; border: none;
        color: var(--text-primary);
        font-size: 15px;
        font-weight: 500;
        outline: none;
        padding: 0 4px;
        min-width: 0;
        text-align: start;
        direction: auto;
        unicode-bidi: plaintext;
    }
    .search-input-field::placeholder {
        color: var(--text-secondary);
        opacity: 0.65;
        font-size: 13.5px;
    }
    .search-clear-btn {
        width: 22px; height: 22px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        font-size: 10px;
        line-height: 1;
        flex-shrink: 0;
        padding: 0;
        transition: background 0.15s, color 0.15s;
    }
    .search-clear-btn:hover {
        background: rgba(255, 255, 255, 0.22);
        color: var(--text-primary);
    }
    body.light-mode .search-clear-btn {
        background: rgba(0, 0, 0, 0.08);
    }
    body.light-mode .search-clear-btn:hover {
        background: rgba(0, 0, 0, 0.15);
    }

    .search-submit-btn {
        width: 34px; height: 34px;
        background: #3b82f6;
        border: none;
        color: white; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        border-radius: 50%;
        transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
        flex-shrink: 0; padding: 0;
    }
    .search-submit-btn:active { transform: scale(0.92); }
    .search-submit-btn svg { width: 15px; height: 15px; stroke: currentColor; }

    /* Live Suggestions & History Dropdown */
    .search-dropdown-menu {
        position: absolute;
        top: calc(50% + 30px);
        left: 4px;
        right: 4px;
        background: rgba(13, 16, 26, 0.97);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 16px;
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.3);
        max-height: 280px;
        overflow-y: auto;
        overflow-x: hidden;
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        z-index: 9999;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 2px;
        animation: searchDropFade 0.16s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .search-dropdown-menu.open-upward {
        top: auto;
        bottom: calc(50% + 30px);
        box-shadow: 0 -18px 42px rgba(0, 0, 0, 0.62), 0 -2px 8px rgba(0, 0, 0, 0.28);
        animation: searchDropFadeUp 0.16s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes searchDropFadeUp {
        from { opacity: 0; transform: translateY(6px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .search-dropdown-menu::-webkit-scrollbar {
        width: 5px;
    }
    .search-dropdown-menu::-webkit-scrollbar-track {
        background: transparent;
    }
    .search-dropdown-menu::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
    }
    .search-dropdown-menu::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.35);
    }
    @keyframes searchDropFade {
        from { opacity: 0; transform: translateY(-6px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }

    body.light-mode .search-dropdown-menu {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid rgba(0, 0, 0, 0.12);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.12);
    }

    .search-suggest-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px;
        border-radius: 10px;
        cursor: pointer;
        color: var(--text-primary);
        font-size: 13.5px;
        transition: background 0.12s, color 0.12s;
        user-select: none;
        text-decoration: none;
    }
    .search-suggest-item:hover, .search-suggest-item.selected {
        background: rgba(59, 130, 246, 0.2);
        color: #60a5fa;
    }
    body.light-mode .search-suggest-item:hover, body.light-mode .search-suggest-item.selected {
        background: rgba(59, 130, 246, 0.1);
        color: #2563eb;
    }

    .suggest-left {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        min-width: 0;
    }
    .suggest-icon {
        width: 15px;
        height: 15px;
        opacity: 0.65;
        flex-shrink: 0;
    }
    .suggest-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
    }
    .suggest-del-btn {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: none;
        border: none;
        color: var(--text-secondary);
        opacity: 0.5;
        cursor: pointer;
        font-size: 11px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: opacity 0.15s, background 0.15s;
    }
    .suggest-del-btn:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.15);
        color: var(--text-primary);
    }
    body.light-mode .suggest-del-btn:hover {
        background: rgba(0, 0, 0, 0.1);
    }

    .suggest-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px 2px 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 11px;
        color: var(--text-secondary);
        margin-top: 2px;
    }
    body.light-mode .suggest-footer {
        border-top-color: rgba(0, 0, 0, 0.08);
    }
    .suggest-clear-history-btn {
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        font-size: 11px;
        text-decoration: underline;
        opacity: 0.7;
        transition: opacity 0.15s, color 0.15s;
    }
    .suggest-clear-history-btn:hover {
        opacity: 1;
        color: #ef4444;
    }

    /* Focus & Edit Mode Safety */
    .widget-wrapper.search-focused {
        z-index: 950 !important;
        overflow: visible !important;
    }
    .widget-wrapper.search-focused .widget-content {
        overflow: visible !important;
        contain: none !important;
    }
    body.edit-mode .search-dropdown-menu { display: none !important; }
    body.edit-mode .search-input-field { pointer-events: none; }
`;

function ensureSearchStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('search-internal-w-css')) {
        const styleEl = document.createElement('style');
        styleEl.id = 'search-internal-w-css';
        styleEl.textContent = SEARCH_INTERNAL_CSS;
        document.head.appendChild(styleEl);
    }
}

export function computeDropdownPlacement({
    rectTop = 0,
    rectBottom = 60,
    vpTop = 0,
    vpHeight = 800,
    itemCount = 6,
    hasFooter = false,
    isLifted = false,
    keyboardOpen = false,
    isFocusedMobile = false
} = {}) {
    const vpBottom = vpTop + vpHeight;
    const edge = 8;
    const spaceAbove = Math.max(0, rectTop - vpTop - edge);
    const spaceBelow = Math.max(0, vpBottom - rectBottom - edge);

    // Keep the suggestions below the bar whenever the first 5–6 options fit in the
    // currently visible viewport (keyboard included). Only flip upward when the
    // lower area genuinely cannot show those first options. With the soft keyboard
    // open (or the bar lifted above it), require room for the full visible set below
    // before staying underneath — otherwise the list would slide under the keyboard.
    const rowH = 36;
    const pad = 12;
    const footerH = hasFooter ? 28 : 0;
    const visibleRows = Math.max(1, Math.min(itemCount || 1, 6));
    const fullNeeded = pad + visibleRows * rowH + footerH;
    const minimumUseful = pad + Math.min(itemCount || 1, 5) * rowH + footerH;
    // The dropdown is offset from the form edge (top/bottom: 50% + 30px in CSS), so
    // reserve that gap instead of letting the menu spill past the visible viewport.
    const edgeGap = 8;
    const keyboardAware = keyboardOpen || isLifted || isFocusedMobile;
    const fitsBelow = keyboardAware
        ? spaceBelow >= fullNeeded + edgeGap
        : spaceBelow >= Math.min(minimumUseful, fullNeeded) + edgeGap;

    const openUpward = !fitsBelow && spaceAbove > spaceBelow && spaceAbove >= 96;

    const availableSpace = Math.max(0, (openUpward ? spaceAbove : spaceBelow) - edgeGap);
    const maxHeight = Math.max(72, Math.min(280, Math.floor(availableSpace)));
    return { openUpward, maxHeight };
}

export default class SearchWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'search',
            label: 'Search Bar',
            author: 'ProSpace',
            version: '1.8.0',
            description: 'Multi-engine web search with live Google autocomplete, search history, RTL support, 4 aesthetic layouts, and choice of target browser/app (including custom URL schemes).',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
            defaultW: 3, defaultH: 1,
            minW: 2, minH: 1, maxW: 8, maxH: 1,
            defaultConfig: { engine: 'google', placeholder: 'Search...', searchShape: 'pill', showSuggestions: true, openInNewTab: true, searchTarget: 'default', searchCustomUrl: '', bg: '#ffffff' }
        };
    }

    render() {
        const id = this.config.id || 'search-default';
        const engine = this.config.engine || 'google';
        const engineDef = getSearchEngineConfig(engine);
        const engineName = engineDef.name;
        const shape = this.config.searchShape || 'pill';
        const target = Object.prototype.hasOwnProperty.call(SEARCH_TARGETS, this.config.searchTarget)
            ? this.config.searchTarget
            : 'default';
        const targetName = SEARCH_TARGETS[target];

        const placeholder = this.config.placeholder && this.config.placeholder !== 'Search...'
            ? this.config.placeholder
            : `Search with ${engineName}...`;

        ensureSearchStyles();

        const targetAttr = this.config.openInNewTab === false ? '_self' : '_blank';

        return `
            <div class="search-widget-container" id="container-${id}">
                <form class="search-form shape-${shape}" id="form-${id}" action="${engineDef.base}" method="get" target="${targetAttr}" autocomplete="off" data-search-engine="${engine}" data-search-target="${target}">
                    <span class="search-leading-icon" title="${engineName} · ${targetName}">
                        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                    </span>
                    <input type="text" name="${engineDef.param}" id="input-${id}" class="search-input-field" placeholder="${escapeSearchHtml(placeholder)}" required autocomplete="off" spellcheck="false" dir="auto">
                    <button type="button" id="clear-${id}" class="search-clear-btn" aria-label="Clear query" style="display: none;" title="Clear">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    <button type="submit" class="search-submit-btn" aria-label="Search" title="Search">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                    </button>
                </form>
                <div class="search-dropdown-menu" id="dropdown-${id}" style="display: none;"></div>
            </div>
        `;
    }

    postRender(wrapper) {
        const id = this.config.id || 'search-default';
        const form = wrapper.querySelector(`#form-${id}`);
        const input = wrapper.querySelector(`#input-${id}`);
        const clearBtn = wrapper.querySelector(`#clear-${id}`);
        const dropdown = wrapper.querySelector(`#dropdown-${id}`);

        if (!form || !input || !dropdown) return;

        const showSuggestionsEnabled = this.config.showSuggestions !== false;
        const target = Object.prototype.hasOwnProperty.call(SEARCH_TARGETS, this.config.searchTarget)
            ? this.config.searchTarget
            : 'default';
        const customTemplate = this.config.searchCustomUrl || '';
        const platform = detectSearchPlatform();
        const openInNewTab = this.config.openInNewTab !== false;
        let activeIndex = -1;
        let debounceTimer = null;

        const openDestination = (url, targetLabel) => {
            if (!url) return;
            if (!/^https?:/i.test(url)) {
                // App schemes / Android intents need a top-level hand-off.
                window.location.href = url;
                return;
            }
            if (!openInNewTab) {
                window.location.href = url;
                return;
            }
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            link.remove();
        };

        const resolveDestination = (query) => buildSearchDestination({
            engine: this.config.engine || 'google',
            query,
            target,
            customTemplate,
            platform
        });

        const executeSearch = (query) => {
            if (!query || !query.trim()) return;
            input.value = query;
            saveSearchHistory(query);
            dropdown.style.display = 'none';
            wrapper.classList.remove('search-focused');
            const dest = resolveDestination(query);
            if (dest.nativeForm) {
                // Native form submission preserves the selected engine's query parameter
                // and lets iOS/Android handle external browser hand-off reliably.
                HTMLFormElement.prototype.submit.call(form);
            } else {
                openDestination(dest.url, dest.label);
            }
        };

        let focusRepositionTimers = [];
        const clearFocusRepositionTimers = () => {
            focusRepositionTimers.forEach(t => clearTimeout(t));
            focusRepositionTimers = [];
        };

        const repositionDropdown = () => {
            if (typeof window === 'undefined' || dropdown.style.display === 'none') return;
            const rect = form.getBoundingClientRect();
            const vv = window.visualViewport;
            const isLifted = wrapper.classList.contains('widget-keyboard-lifted') || !!(wrapper.closest && wrapper.closest('.widget-keyboard-lifted'));
            const keyboardOpen = document.documentElement.dataset.keyboardOpen === '1';
            const isTouchLayout = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 768;
            const isFocusedMobile = isTouchLayout && document.activeElement === input;
            const itemCount = Number(dropdown.dataset.itemCount || 6);
            const hasFooter = dropdown.dataset.hasFooter === '1';

            const { openUpward, maxHeight } = computeDropdownPlacement({
                rectTop: rect.top,
                rectBottom: rect.bottom,
                vpTop: vv ? vv.offsetTop : 0,
                vpHeight: vv ? vv.height : window.innerHeight,
                itemCount,
                hasFooter,
                isLifted,
                keyboardOpen,
                isFocusedMobile
            });
            dropdown.classList.toggle('open-upward', openUpward);
            dropdown.style.maxHeight = `${maxHeight}px`;
        };

        const renderDropdown = (items, isHistory = false) => {
            activeIndex = -1;
            if (!items || items.length === 0) {
                dropdown.style.display = 'none';
                dropdown.classList.remove('open-upward');
                wrapper.classList.remove('search-focused');
                return;
            }

            let html = '';
            items.forEach((item, index) => {
                const iconSvg = isHistory
                    ? `<svg class="suggest-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
                    : `<svg class="suggest-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;

                const delBtnHtml = isHistory
                    ? `<button type="button" class="suggest-del-btn" data-query="${encodeURIComponent(item)}" title="Remove from history"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>`
                    : '';

                html += `
                    <div class="search-suggest-item" data-index="${index}" data-text="${encodeURIComponent(item)}" dir="auto">
                        <div class="suggest-left">
                            ${iconSvg}
                            <span class="suggest-text" dir="auto">${escapeSearchHtml(item)}</span>
                        </div>
                        ${delBtnHtml}
                    </div>
                `;
            });

            if (isHistory) {
                html += `
                    <div class="suggest-footer">
                        <span>Recent Searches</span>
                        <button type="button" class="suggest-clear-history-btn">Clear All</button>
                    </div>
                `;
            }

            dropdown.innerHTML = html;
            dropdown.dataset.itemCount = String(items.length);
            dropdown.dataset.hasFooter = isHistory ? '1' : '0';
            dropdown.style.display = 'flex';
            wrapper.classList.add('search-focused');
            repositionDropdown();

            // Item clicks (click preserves smooth touch scrolling without accidental triggers)
            dropdown.querySelectorAll('.search-suggest-item').forEach(el => {
                el.addEventListener('mousedown', (e) => e.preventDefault());
                el.addEventListener('click', (e) => {
                    if (e.target.closest('.suggest-del-btn')) return;
                    const text = decodeURIComponent(el.getAttribute('data-text'));
                    executeSearch(text);
                });
            });

            // Single item deletion
            dropdown.querySelectorAll('.suggest-del-btn').forEach(btn => {
                btn.addEventListener('mousedown', (e) => e.preventDefault());
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const query = decodeURIComponent(btn.getAttribute('data-query'));
                    removeSearchHistoryItem(query);
                    showRelevantDropdown();
                });
            });

            // Clear all history
            const clearAllBtn = dropdown.querySelector('.suggest-clear-history-btn');
            if (clearAllBtn) {
                clearAllBtn.addEventListener('mousedown', (e) => e.preventDefault());
                clearAllBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    clearAllSearchHistory();
                    dropdown.style.display = 'none';
                    wrapper.classList.remove('search-focused');
                });
            }
        };

        const showRelevantDropdown = () => {
            if (document.body.classList.contains('edit-mode')) return;
            if (!showSuggestionsEnabled) return;

            const q = input.value.trim();
            if (!q) {
                const history = getSearchHistory();
                if (history.length > 0) {
                    renderDropdown(history.slice(0, 15), true);
                } else {
                    dropdown.style.display = 'none';
                    wrapper.classList.remove('search-focused');
                }
                return;
            }

            const matchedHistory = getSearchHistory().filter(h => h.toLowerCase().includes(q.toLowerCase()) && h.toLowerCase() !== q.toLowerCase());
            if (matchedHistory.length > 0) {
                renderDropdown(matchedHistory.slice(0, 6), false);
            }

            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                fetchGoogleSuggestions(q, (suggestions) => {
                    if (input.value.trim() !== q) return;
                    const combined = Array.from(new Set([...matchedHistory.slice(0, 4), ...suggestions])).slice(0, 10);
                    if (combined.length > 0) {
                        renderDropdown(combined, false);
                    } else if (matchedHistory.length === 0) {
                        dropdown.style.display = 'none';
                        wrapper.classList.remove('search-focused');
                    }
                });
            }, 180);
        };

        const updateSelection = () => {
            const items = dropdown.querySelectorAll('.search-suggest-item');
            items.forEach((item, idx) => {
                if (idx === activeIndex) {
                    item.classList.add('selected');
                    item.scrollIntoView({ block: 'nearest' });
                    input.value = decodeURIComponent(item.getAttribute('data-text'));
                } else {
                    item.classList.remove('selected');
                }
            });
        };

        input.addEventListener('input', () => {
            if (clearBtn) clearBtn.style.display = input.value.length > 0 ? 'flex' : 'none';
            showRelevantDropdown();
        });

        let blurCloseTimer = null;
        input.addEventListener('focus', () => {
            if (blurCloseTimer) { clearTimeout(blurCloseTimer); blurCloseTimer = null; }
            if (clearBtn) clearBtn.style.display = input.value.length > 0 ? 'flex' : 'none';
            showRelevantDropdown();
            clearFocusRepositionTimers();
            [40, 120, 240, 420].forEach(ms => {
                focusRepositionTimers.push(setTimeout(repositionDropdown, ms));
            });
        });

        input.addEventListener('blur', () => {
            clearFocusRepositionTimers();
            if (blurCloseTimer) clearTimeout(blurCloseTimer);
            blurCloseTimer = setTimeout(() => {
                blurCloseTimer = null;
                if (!wrapper.contains(document.activeElement)) {
                    dropdown.style.display = 'none';
                    wrapper.classList.remove('search-focused');
                }
            }, 180);
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', (e) => {
                e.preventDefault();
                input.value = '';
                clearBtn.style.display = 'none';
                input.focus();
                showRelevantDropdown();
            });
        }

        input.addEventListener('keydown', (e) => {
            if (dropdown.style.display === 'none') return;
            const items = dropdown.querySelectorAll('.search-suggest-item');
            if (items.length === 0) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                activeIndex = (activeIndex + 1) % items.length;
                updateSelection();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                activeIndex = (activeIndex - 1 + items.length) % items.length;
                updateSelection();
            } else if (e.key === 'Enter') {
                if (activeIndex >= 0 && items[activeIndex]) {
                    e.preventDefault();
                    const text = decodeURIComponent(items[activeIndex].getAttribute('data-text'));
                    executeSearch(text);
                } else {
                    saveSearchHistory(input.value);
                    dropdown.style.display = 'none';
                    wrapper.classList.remove('search-focused');
                }
            } else if (e.key === 'Escape') {
                dropdown.style.display = 'none';
                wrapper.classList.remove('search-focused');
            }
        });

        form.addEventListener('submit', (e) => {
            const query = input.value;
            saveSearchHistory(query);
            dropdown.style.display = 'none';
            wrapper.classList.remove('search-focused');
            if (!query || !query.trim()) return;
            const dest = resolveDestination(query);
            if (!dest.nativeForm) {
                e.preventDefault();
                openDestination(dest.url, dest.label);
            }
        });

        dropdown.addEventListener('pointerdown', (e) => e.stopPropagation());
        dropdown.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
        dropdown.addEventListener('touchmove', (e) => e.stopPropagation(), { passive: true });

        const clickOutsideHandler = (e) => {
            if (!wrapper.contains(e.target)) {
                dropdown.style.display = 'none';
                wrapper.classList.remove('search-focused');
            }
        };
        document.addEventListener('mousedown', clickOutsideHandler);
        document.addEventListener('touchstart', clickOutsideHandler, { passive: true });
        if (typeof window !== 'undefined') {
            window.addEventListener('resize', repositionDropdown);
            window.addEventListener('progrid:keyboardlayout', repositionDropdown);
            if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', repositionDropdown);
                window.visualViewport.addEventListener('scroll', repositionDropdown);
            }
        }

        this._cleanupFn = () => {
            clearFocusRepositionTimers();
            document.removeEventListener('mousedown', clickOutsideHandler);
            document.removeEventListener('touchstart', clickOutsideHandler);
            if (typeof window !== 'undefined') {
                window.removeEventListener('resize', repositionDropdown);
                window.removeEventListener('progrid:keyboardlayout', repositionDropdown);
                if (window.visualViewport) {
                    window.visualViewport.removeEventListener('resize', repositionDropdown);
                    window.visualViewport.removeEventListener('scroll', repositionDropdown);
                }
            }
            if (debounceTimer) clearTimeout(debounceTimer);
        };
    }

    onDestroy() {
        if (this._cleanupFn) {
            this._cleanupFn();
            this._cleanupFn = null;
        }
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(SearchWidget);
}
