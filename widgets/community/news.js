import { BaseWidget } from '../base.js';

const NEWS_CACHE_KEY = 'prospace_news_cache_v2';
const CACHE_TTL_MS = 10 * 60 * 1000;

const PERSIAN_CHAR_RE = /[\u0600-\u06FF]/;

const PERSIAN_TOPIC_QUERIES = {
    World: 'اخبار ایران و جهان',
    US: 'اخبار آمریکا و جهان',
    Technology: 'فناوری و هوش مصنوعی',
    Business: 'اقتصاد و بازار مالی',
    Science: 'علم و دانش',
    Sports: 'ورزش و فوتبال'
};

const PERSIAN_RSS_FEEDS = {
    World: [
        { name: 'ISNA', url: 'https://www.isna.ir/rss' },
        { name: 'Mehr News', url: 'https://www.mehrnews.com/rss' },
        { name: 'KhabarOnline', url: 'https://www.khabaronline.ir/rss' }
    ],
    US: [
        { name: 'Mehr International', url: 'https://www.mehrnews.com/rss/tp/8' },
        { name: 'ISNA World', url: 'https://www.isna.ir/rss/tp/1' },
        { name: 'KhabarOnline', url: 'https://www.khabaronline.ir/rss' }
    ],
    Technology: [
        { name: 'Zoomit', url: 'https://www.zoomit.ir/feed/' },
        { name: 'Digiato', url: 'https://digiato.com/feed' },
        { name: 'Mehr Tech', url: 'https://www.mehrnews.com/rss/tp/10' }
    ],
    Business: [
        { name: 'Mehr Economy', url: 'https://www.mehrnews.com/rss/tp/25' },
        { name: 'ISNA Economy', url: 'https://www.isna.ir/rss/tp/34' },
        { name: 'KhabarOnline', url: 'https://www.khabaronline.ir/rss' }
    ],
    Science: [
        { name: 'Zoomit', url: 'https://www.zoomit.ir/feed/' },
        { name: 'ISNA Science', url: 'https://www.isna.ir/rss/tp/5' },
        { name: 'Mehr Tech', url: 'https://www.mehrnews.com/rss/tp/10' }
    ],
    Sports: [
        { name: 'Varzesh3', url: 'https://www.varzesh3.com/rss/all' },
        { name: 'Mehr Sports', url: 'https://www.mehrnews.com/rss/tp/9' },
        { name: 'ISNA Sports', url: 'https://www.isna.ir/rss/tp/24' }
    ]
};

const ENGLISH_RSS_FEEDS = {
    World: [
        { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
        { name: 'NYT World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' }
    ],
    US: [
        { name: 'NYT US', url: 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml' },
        { name: 'BBC US', url: 'https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml' }
    ],
    Technology: [
        { name: 'BBC Tech', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
        { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' }
    ],
    Business: [
        { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' }
    ],
    Science: [
        { name: 'BBC Science', url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml' }
    ],
    Sports: [
        { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' }
    ]
};

const NEWS_STYLES_CSS = `
    .news-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 9px 11px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none; gap: 6px;
    }
    .news-top-bar {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 24px; width: 100%; flex-shrink: 0; gap: 6px;
    }
    .news-region-pill {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 3px 9px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: var(--text-primary); font-size: 10.5px; font-weight: 700;
        cursor: pointer; transition: background 0.15s, border-color 0.15s;
        max-width: 76%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .news-region-pill:hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.25);
    }
    body.light-mode .news-region-pill {
        background: rgba(15, 23, 42, 0.06);
        border-color: rgba(15, 23, 42, 0.12);
    }
    body.light-mode .news-region-pill:hover {
        background: rgba(15, 23, 42, 0.12);
    }
    .news-lang-tag {
        font-size: 9px; font-weight: 800; letter-spacing: 0.04em;
        padding: 1px 5px; border-radius: 5px;
        background: rgba(56, 189, 248, 0.18); color: #38bdf8;
        flex-shrink: 0;
    }
    body.light-mode .news-lang-tag {
        background: rgba(2, 132, 199, 0.14); color: #0284c7;
    }
    .news-live-dot {
        width: 6px; height: 6px; border-radius: 50%;
        background: #10b981; box-shadow: 0 0 6px rgba(16, 185, 129, 0.8);
        flex-shrink: 0;
    }
    .news-live-dot.loading {
        background: #f59e0b; box-shadow: 0 0 6px rgba(245, 158, 11, 0.8);
        animation: newsPulse 1s infinite alternate;
    }
    .news-live-dot.error {
        background: #ef4444; box-shadow: none;
    }
    @keyframes newsPulse {
        0% { opacity: 0.4; transform: scale(0.8); }
        100% { opacity: 1; transform: scale(1.15); }
    }
    .news-controls {
        display: flex; align-items: center; gap: 4px; flex-shrink: 0;
    }
    .news-icon-btn {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: var(--text-secondary);
        width: 22px; height: 22px; border-radius: 7px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: all 0.15s; padding: 0;
    }
    body.light-mode .news-icon-btn {
        background: rgba(15, 23, 42, 0.06);
        border-color: rgba(15, 23, 42, 0.1);
    }
    .news-icon-btn:hover {
        background: rgba(255, 255, 255, 0.15); color: var(--text-primary);
    }
    .news-icon-btn.spinning svg {
        animation: newsSpin 0.8s linear infinite;
    }
    @keyframes newsSpin {
        100% { transform: rotate(360deg); }
    }
    .news-list {
        flex: 1; display: flex; flex-direction: column; gap: 5px;
        overflow-y: auto; padding-right: 2px;
        scrollbar-width: none; -ms-overflow-style: none;
    }
    .news-list::-webkit-scrollbar { display: none; }
    .news-item {
        display: flex; flex-direction: column; gap: 3px;
        padding: 7px 9px; border-radius: 10px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(255, 255, 255, 0.06);
        text-decoration: none; color: inherit;
        transition: background 0.15s, border-color 0.15s, transform 0.12s;
        flex-shrink: 0;
    }
    body.light-mode .news-item {
        background: rgba(15, 23, 42, 0.035);
        border-color: rgba(15, 23, 42, 0.07);
    }
    .news-item:hover {
        background: rgba(255, 255, 255, 0.09);
        border-color: rgba(255, 255, 255, 0.16);
    }
    body.light-mode .news-item:hover {
        background: rgba(15, 23, 42, 0.07);
        border-color: rgba(15, 23, 42, 0.14);
    }
    .news-item-title {
        font-size: 11.5px; font-weight: 600; line-height: 1.4;
        color: var(--text-primary);
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .news-item-meta {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 9.5px; color: var(--text-secondary); opacity: 0.82; gap: 8px;
    }
    .news-source-tag {
        font-weight: 700; color: #38bdf8;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 65%;
    }
    body.light-mode .news-source-tag {
        color: #0284c7;
    }
    .news-compact-card {
        flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 4px 2px; text-decoration: none; color: inherit; overflow: hidden;
    }
    .news-compact-title {
        font-size: 11.5px; font-weight: 600; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1;
    }
    .news-empty-state {
        flex: 1; display: flex; flex-direction: column; align-items: center;
        justify-content: center; text-align: center; gap: 4px;
        font-size: 11px; line-height: 1.45; color: var(--text-secondary);
        padding: 6px;
    }
    .news-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(0,0,0,0.62); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
    }
    .news-modal-card {
        width: 100%; max-width: 350px;
        background: var(--modal-bg, rgba(22, 24, 34, 0.96));
        border: 1px solid rgba(255,255,255,0.14);
        border-radius: 18px; padding: 16px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.55);
        display: flex; flex-direction: column; gap: 12px;
        color: var(--text-primary, #fff);
    }
    .news-modal-head {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 14px; font-weight: 700;
    }
    .news-modal-close {
        background: transparent; border: none; color: var(--text-secondary);
        font-size: 18px; cursor: pointer; padding: 2px 6px;
    }
    .news-modal-input {
        width: 100%; box-sizing: border-box;
        background: rgba(255,255,255,0.07);
        border: 1px solid rgba(255,255,255,0.14);
        border-radius: 10px; padding: 9px 11px;
        color: var(--text-primary, #fff); font-size: 13px;
        outline: none;
    }
    body.light-mode .news-modal-input {
        background: rgba(15, 23, 42, 0.05);
        border-color: rgba(15, 23, 42, 0.14);
    }
    .news-modal-input:focus { border-color: #38bdf8; }
    .news-preset-chips {
        display: flex; flex-wrap: wrap; gap: 6px;
    }
    .news-preset-chip {
        padding: 5px 10px; border-radius: 8px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.1);
        color: var(--text-secondary); font-size: 11px; font-weight: 600;
        cursor: pointer; transition: all 0.15s;
    }
    body.light-mode .news-preset-chip {
        background: rgba(15, 23, 42, 0.05);
        border-color: rgba(15, 23, 42, 0.1);
    }
    .news-preset-chip.active, .news-preset-chip:hover {
        background: rgba(56, 189, 248, 0.18);
        border-color: rgba(56, 189, 248, 0.5);
        color: #38bdf8;
    }
    body.light-mode .news-preset-chip.active {
        color: #0284c7;
    }
    .news-modal-save {
        padding: 9px; border-radius: 10px; border: none;
        background: #38bdf8; color: #09131c; font-weight: 700; font-size: 13px;
        cursor: pointer; transition: opacity 0.15s;
    }
    .news-modal-save:hover { opacity: 0.9; }
`;

function ensureNewsStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('prospace-news-widget-styles')) {
        const s = document.createElement('style');
        s.id = 'prospace-news-widget-styles';
        s.textContent = NEWS_STYLES_CSS;
        document.head.appendChild(s);
    }
}

export function decodeHtmlEntities(str = '') {
    return String(str)
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(url = '') {
    const clean = String(url).trim();
    if (/^https?:\/\//i.test(clean)) return clean;
    return '#';
}

export function parseRssXml(xmlText, fallbackSource = 'News') {
    if (!xmlText || typeof xmlText !== 'string') return [];

    const extractItemsRegex = () => {
        const items = [];
        const blocks = xmlText.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
        for (const block of blocks) {
            const getTag = (tag) => {
                const m = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
                return m ? decodeHtmlEntities(m[1]) : '';
            };
            let link = getTag('link');
            if (!link) {
                const hrefM = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
                if (hrefM) link = decodeHtmlEntities(hrefM[1]);
            }
            const rawTitle = getTag('title');
            if (!rawTitle) continue;

            let title = rawTitle;
            let source = getTag('source') || fallbackSource;
            const dashIdx = rawTitle.lastIndexOf(' - ');
            if (dashIdx > 8 && dashIdx < rawTitle.length - 3) {
                const tail = rawTitle.slice(dashIdx + 3).trim();
                if (tail.length <= 42) {
                    source = source === fallbackSource ? tail : source;
                    title = rawTitle.slice(0, dashIdx).trim();
                }
            }

            items.push({
                title,
                link: sanitizeHttpUrl(link),
                source: source || fallbackSource,
                pubDate: getTag('pubDate') || getTag('published') || getTag('updated') || '',
                summary: getTag('description') || getTag('summary') || ''
            });
        }
        return items;
    };

    if (typeof DOMParser !== 'undefined') {
        try {
            const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
            if (!doc.querySelector('parsererror')) {
                const nodes = [...doc.querySelectorAll('item, entry')];
                if (nodes.length > 0) {
                    return nodes.map(node => {
                        const rawTitle = decodeHtmlEntities(node.querySelector('title')?.textContent || '');
                        if (!rawTitle) return null;
                        const linkNode = node.querySelector('link');
                        const link = decodeHtmlEntities(
                            linkNode?.getAttribute('href') || linkNode?.textContent || ''
                        );
                        let source = decodeHtmlEntities(node.querySelector('source')?.textContent || '') || fallbackSource;
                        let title = rawTitle;
                        const dashIdx = rawTitle.lastIndexOf(' - ');
                        if (dashIdx > 8 && dashIdx < rawTitle.length - 3) {
                            const tail = rawTitle.slice(dashIdx + 3).trim();
                            if (tail.length <= 42) {
                                if (source === fallbackSource) source = tail;
                                title = rawTitle.slice(0, dashIdx).trim();
                            }
                        }
                        const pubDate = decodeHtmlEntities(
                            node.querySelector('pubDate, published, updated')?.textContent || ''
                        );
                        const summary = decodeHtmlEntities(
                            node.querySelector('description, summary')?.textContent || ''
                        );
                        return {
                            title,
                            link: sanitizeHttpUrl(link),
                            source: source || fallbackSource,
                            pubDate,
                            summary
                        };
                    }).filter(Boolean);
                }
            }
        } catch {}
    }

    return extractItemsRegex();
}

export function filterArticlesByQuery(articles, query = '') {
    const clean = String(query || '').trim().toLowerCase();
    if (!clean) return articles;
    const tokens = clean
        .split(/[\s,،+]+/)
        .map(t => t.trim())
        .filter(t => t.length >= 2);

    if (tokens.length === 0) return articles;

    return articles.filter(item => {
        const haystack = `${item.title || ''} ${item.summary || ''} ${item.source || ''}`.toLowerCase();
        if (haystack.includes(clean)) return true;
        return tokens.some(tok => haystack.includes(tok));
    });
}

export function normalizeArticles(articles, { lang = 'en', query = '', limit = 15 } = {}) {
    const seen = new Set();
    const out = [];

    for (const raw of articles) {
        if (!raw || !raw.title) continue;
        const title = decodeHtmlEntities(raw.title);
        if (!title || title.length < 4) continue;

        if (lang === 'fa' && !PERSIAN_CHAR_RE.test(title)) {
            continue;
        }

        const dedupKey = title.toLowerCase().replace(/[\s‌\u200c\p{P}]/gu, '').slice(0, 64);
        if (!dedupKey || seen.has(dedupKey)) continue;
        seen.add(dedupKey);

        out.push({
            title,
            link: sanitizeHttpUrl(raw.link),
            source: decodeHtmlEntities(raw.source || 'News') || 'News',
            pubDate: raw.pubDate || '',
            summary: decodeHtmlEntities(raw.summary || '')
        });
    }

    const queryFiltered = query ? filterArticlesByQuery(out, query) : out;

    queryFiltered.sort((a, b) => {
        const ta = a.pubDate ? Date.parse(a.pubDate) || 0 : 0;
        const tb = b.pubDate ? Date.parse(b.pubDate) || 0 : 0;
        return tb - ta;
    });

    return queryFiltered.slice(0, limit);
}

export default class NewsWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'news',
            label: 'Live News',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"></path><path d="M18 14h-8"></path><path d="M15 18h-5"></path><path d="M10 6h8v4h-8V6Z"></path></svg>`,
            defaultW: 3, defaultH: 2,
            minW: 2, minH: 1, maxW: 4, maxH: 3,
            category: 'lifestyle',
            author: 'MR Prog',
            version: '1.5.0',
            downloads: '1.0k',
            description: 'Live Persian & Global headlines with country, category, and custom topic search.',
            defaultConfig: {
                region: 'World',
                query: '',
                lang: 'en',
                lastUpdate: 0,
                bg: '#ffffff'
            }
        };
    }

    constructor(config) {
        super(config);
        this.articles = [];
        this.status = 'idle';
        this.compactIndex = 0;
        this.lastFetched = 0;
        this._loadedKey = '';
        this._fetching = false;
        this._fetchAttemptedKey = '';
        this.syncCacheWithConfig();
    }

    getEffectiveLang() {
        const explicit = this.config.lang === 'fa' ? 'fa' : 'en';
        const q = (this.config.query || '').trim();
        if (explicit === 'fa' || PERSIAN_CHAR_RE.test(q)) return 'fa';
        return 'en';
    }

    getCacheKey() {
        const lang = this.getEffectiveLang();
        const q = (this.config.query || '').trim().toLowerCase();
        const r = (this.config.region || 'World').trim().toLowerCase();
        return `${lang}::${r}::${q}`;
    }

    syncCacheWithConfig() {
        const nextKey = this.getCacheKey();
        if (this._loadedKey === nextKey) return;
        this._loadedKey = nextKey;
        this.articles = [];
        this.lastFetched = 0;
        this.loadCache();
    }

    loadCache() {
        if (typeof localStorage === 'undefined') return;
        try {
            const raw = localStorage.getItem(NEWS_CACHE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            const key = this.getCacheKey();
            const entry = parsed[key];
            if (entry && Array.isArray(entry.articles)) {
                const lang = this.getEffectiveLang();
                const q = (this.config.query || '').trim();
                const cleaned = normalizeArticles(entry.articles, { lang, query: q, limit: 15 });
                this.articles = cleaned;
                this.lastFetched = entry.ts || 0;
            }
        } catch {}
    }

    saveCache(articles) {
        if (typeof localStorage === 'undefined') return;
        try {
            const raw = localStorage.getItem(NEWS_CACHE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            const key = this.getCacheKey();
            const keys = Object.keys(parsed);
            if (keys.length > 20) {
                delete parsed[keys[0]];
            }
            parsed[key] = { ts: Date.now(), articles };
            localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(parsed));
        } catch {}
    }

    formatRelativeTime(dateStr) {
        const isFa = this.getEffectiveLang() === 'fa';
        if (!dateStr) return isFa ? 'زنده' : 'Live';
        const ts = new Date(dateStr).getTime();
        if (isNaN(ts)) return isFa ? 'زنده' : 'Live';
        const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
        if (diffMin < 60) return isFa ? `${diffMin} دقیقه پیش` : `${diffMin}m ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return isFa ? `${diffHr} ساعت پیش` : `${diffHr}h ago`;
        const diffDay = Math.floor(diffHr / 24);
        return isFa ? `${diffDay} روز پیش` : `${diffDay}d ago`;
    }

    async fetchJson(url, timeoutMs = 4500) {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: ctrl.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(tid);
        }
    }

    async fetchText(url, timeoutMs = 4500) {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: ctrl.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.text();
        } finally {
            clearTimeout(tid);
        }
    }

    async fetchRssViaProxies(rssUrl, fallbackSource = 'News') {
        const encoded = encodeURIComponent(rssUrl);
        const attempts = [
            this.fetchText(`https://api.allorigins.win/raw?url=${encoded}`, 4800)
                .then(xml => {
                    const parsed = parseRssXml(xml, fallbackSource);
                    if (!parsed.length) throw new Error('Empty XML');
                    return parsed;
                }),
            this.fetchText(`https://api.codetabs.com/v1/proxy?quest=${encoded}`, 4800)
                .then(xml => {
                    const parsed = parseRssXml(xml, fallbackSource);
                    if (!parsed.length) throw new Error('Empty XML');
                    return parsed;
                }),
            this.fetchText(`https://corsproxy.io/?url=${encoded}`, 4800)
                .then(xml => {
                    const parsed = parseRssXml(xml, fallbackSource);
                    if (!parsed.length) throw new Error('Empty XML');
                    return parsed;
                }),
            this.fetchJson(`https://api.rss2json.com/v1/api.json?rss_url=${encoded}`, 4800)
                .then(data => {
                    if (data?.status !== 'ok' || !Array.isArray(data.items) || !data.items.length) {
                        throw new Error('Empty rss2json');
                    }
                    return data.items.map(it => {
                        const rawTitle = decodeHtmlEntities(it.title || '');
                        const dashIdx = rawTitle.lastIndexOf(' - ');
                        const hasSourceTail = dashIdx > 8 && dashIdx < rawTitle.length - 3 && rawTitle.length - dashIdx <= 44;
                        return {
                            title: hasSourceTail ? rawTitle.slice(0, dashIdx).trim() : rawTitle,
                            link: sanitizeHttpUrl(it.link),
                            source: hasSourceTail ? rawTitle.slice(dashIdx + 3).trim() : (data.feed?.title || fallbackSource),
                            pubDate: it.pubDate || '',
                            summary: decodeHtmlEntities(it.description || '')
                        };
                    });
                })
        ];

        try {
            return await Promise.any(attempts);
        } catch {
            return [];
        }
    }

    async fetchLiveNews(force = false) {
        this.syncCacheWithConfig();
        const isStale = !this.lastFetched || (Date.now() - this.lastFetched > CACHE_TTL_MS);
        if (!force && this.articles.length > 0 && !isStale && this.config.lastUpdate !== 0) {
            return;
        }

        const activeKey = this.getCacheKey();
        this.status = 'loading';

        const lang = this.getEffectiveLang();
        const region = this.config.region || 'World';
        const query = (this.config.query || '').trim();

        let rawPool = [];

        if (lang === 'fa') {
            const topicQuery = query || PERSIAN_TOPIC_QUERIES[region] || PERSIAN_TOPIC_QUERIES.World;
            const gNewsFaUrl = query || region !== 'World'
                ? `https://news.google.com/rss/search?q=${encodeURIComponent(topicQuery)}&hl=fa&gl=IR&ceid=IR:fa`
                : `https://news.google.com/rss?hl=fa&gl=IR&ceid=IR:fa`;

            const faFeeds = PERSIAN_RSS_FEEDS[region] || PERSIAN_RSS_FEEDS.World;
            // Also include general Persian feeds when searching a custom topic so niche subjects match local outlets too
            const combinedFeeds = query
                ? [...faFeeds, ...PERSIAN_RSS_FEEDS.World].filter((f, idx, arr) => arr.findIndex(x => x.url === f.url) === idx)
                : faFeeds;

            const results = await Promise.allSettled([
                this.fetchRssViaProxies(gNewsFaUrl, 'Google News FA'),
                ...combinedFeeds.slice(0, 3).map(feed => this.fetchRssViaProxies(feed.url, feed.name))
            ]);

            results.forEach((r, idx) => {
                if (r.status === 'fulfilled' && Array.isArray(r.value)) {
                    const items = r.value;
                    // idx === 0 is Google News search (already query-matched); local feeds must match query if set
                    if (query && idx > 0) {
                        rawPool.push(...filterArticlesByQuery(items, query));
                    } else {
                        rawPool.push(...items);
                    }
                }
            });
        } else {
            const enPromises = [];
            if (query) {
                const gNewsEnUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
                enPromises.push(this.fetchRssViaProxies(gNewsEnUrl, 'Google News'));
                enPromises.push(
                    this.fetchJson(`https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=12`, 4500)
                        .then(hn => (hn?.hits || []).filter(h => h.title && (h.url || h.objectID)).map(h => ({
                            title: h.title,
                            link: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
                            source: h.url ? new URL(h.url).hostname.replace(/^www\./, '') : 'Hacker News',
                            pubDate: h.created_at || '',
                            summary: ''
                        })))
                        .catch(() => [])
                );
                enPromises.push(
                    this.fetchJson('https://ok.surf/api/v1/cors/news-feed', 4500)
                        .then(feed => {
                            const flat = Object.values(feed || {}).flat();
                            return filterArticlesByQuery(flat.map(it => ({
                                title: it.title,
                                link: it.link,
                                source: it.source || 'World News',
                                pubDate: '',
                                summary: ''
                            })), query);
                        })
                        .catch(() => [])
                );
            } else {
                const sauravCatMap = {
                    World: 'general',
                    US: 'general',
                    Technology: 'technology',
                    Business: 'business',
                    Science: 'science',
                    Sports: 'sports'
                };
                const cat = sauravCatMap[region] || 'general';
                const gNewsEnCat = region === 'World'
                    ? 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en'
                    : `https://news.google.com/rss/search?q=${encodeURIComponent(region)}&hl=en-US&gl=US&ceid=US:en`;
                const enFeeds = ENGLISH_RSS_FEEDS[region] || ENGLISH_RSS_FEEDS.World;

                enPromises.push(
                    this.fetchJson(`https://saurav.tech/NewsAPI/top-headlines/category/${cat}/us.json`, 4200)
                        .then(res => (res?.articles || []).map(a => ({
                            title: a.title,
                            link: a.url,
                            source: a.source?.name || region,
                            pubDate: a.publishedAt,
                            summary: a.description || ''
                        })))
                        .catch(() => [])
                );
                enPromises.push(this.fetchRssViaProxies(gNewsEnCat, 'Google News'));
                if (enFeeds[0]) {
                    enPromises.push(this.fetchRssViaProxies(enFeeds[0].url, enFeeds[0].name));
                }
            }

            const results = await Promise.allSettled(enPromises);
            results.forEach(r => {
                if (r.status === 'fulfilled' && Array.isArray(r.value)) {
                    rawPool.push(...r.value);
                }
            });

            if (rawPool.length === 0 && !query) {
                try {
                    const ok = await this.fetchJson('https://ok.surf/api/v1/cors/news-feed', 4500);
                    const flat = Object.values(ok || {}).flat();
                    rawPool.push(...flat.map(it => ({
                        title: it.title,
                        link: it.link,
                        source: it.source || 'Global News',
                        pubDate: '',
                        summary: ''
                    })));
                } catch {}
            }
        }

        // Abort applying results if user switched query/lang while fetch was in flight
        if (this.getCacheKey() !== activeKey) return;

        const cleaned = normalizeArticles(rawPool, { lang, query, limit: 16 });
        this._fetchAttemptedKey = activeKey;

        if (cleaned.length > 0) {
            this.articles = cleaned;
            this.lastFetched = Date.now();
            this.status = 'live';
            this.saveCache(cleaned);
        } else {
            this.articles = [];
            this.lastFetched = Date.now();
            this.status = query ? 'empty' : 'error';
        }
    }

    render() {
        ensureNewsStyles();
        this.syncCacheWithConfig();

        const id = this.config.id;
        const coordsH = (this.config.h !== undefined) ? this.config.h : 2;
        const isCompact = (coordsH === 1);
        const lang = this.getEffectiveLang();
        const isFa = lang === 'fa';
        const query = (this.config.query || '').trim();
        const region = this.config.region || 'World';
        const label = query || (isFa ? (PERSIAN_TOPIC_QUERIES[region] || region) : region);
        const dotClass = this.status === 'loading' ? 'loading' : ((this.status === 'error' || this.status === 'empty') ? 'error' : '');

        let bodyHtml = '';
        if (this.articles.length === 0) {
            let emptyText = isFa ? 'در حال دریافت تازه‌ترین خبرها...' : 'Loading live headlines...';
            if (this.status === 'empty') {
                emptyText = isFa
                    ? `خبری با موضوع «${escapeHtml(query)}» یافت نشد. کلیدواژه دیگری امتحان کنید.`
                    : `No headlines found for "${escapeHtml(query)}". Try broader keywords.`;
            } else if (this.status === 'error') {
                emptyText = isFa
                    ? 'دریافت فید خبری ناموفق بود. دکمه بروزرسانی را بزنید.'
                    : 'Unable to reach live feeds. Tap refresh to retry.';
            }
            bodyHtml = `<div class="news-empty-state" dir="${isFa ? 'rtl' : 'ltr'}">${emptyText}</div>`;
        } else if (isCompact) {
            const item = this.articles[this.compactIndex % this.articles.length];
            bodyHtml = `
                <a class="news-compact-card" dir="${isFa ? 'rtl' : 'ltr'}" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.title)}">
                    <span class="news-compact-title" dir="auto">${escapeHtml(item.title)}</span>
                    <span class="news-source-tag">${escapeHtml(item.source)}</span>
                </a>
            `;
        } else {
            const visibleCount = coordsH >= 3 ? 8 : 5;
            const itemsHtml = this.articles.slice(0, visibleCount).map(item => `
                <a class="news-item" dir="${isFa ? 'rtl' : 'ltr'}" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">
                    <div class="news-item-title" dir="auto">${escapeHtml(item.title)}</div>
                    <div class="news-item-meta">
                        <span class="news-source-tag" style="display:inline-flex; align-items:center; gap:4px;"><span style="width:5px; height:5px; border-radius:50%; background:#38bdf8; flex-shrink:0;"></span>${escapeHtml(item.source)}</span>
                        <span>${escapeHtml(this.formatRelativeTime(item.pubDate))}</span>
                    </div>
                </a>
            `).join('');
            bodyHtml = `<div class="news-list">${itemsHtml}</div>`;
        }

        return `
            <div class="news-w-box" id="news-box-${id}">
                <div class="news-top-bar">
                    <button type="button" class="news-region-pill" id="news-region-btn-${id}" title="Search Country, Category or Topic">
                        <span class="news-live-dot ${dotClass}"></span>
                        <span class="news-lang-tag">${isFa ? 'FA' : 'EN'}</span>
                        <span dir="auto" style="overflow:hidden; text-overflow:ellipsis;">${escapeHtml(label)}</span>
                    </button>
                    <div class="news-controls">
                        ${isCompact && this.articles.length > 1 ? `
                            <button type="button" class="news-icon-btn" id="news-next-${id}" title="Next Headline">
                                <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            </button>
                        ` : ''}
                        <button type="button" class="news-icon-btn" id="news-refresh-${id}" title="Refresh Headlines">
                            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                        </button>
                    </div>
                </div>
                ${bodyHtml}
            </div>
        `;
    }

    postRender(el) {
        const id = this.config.id;
        const regionBtn = el.querySelector(`#news-region-btn-${id}`);
        const refreshBtn = el.querySelector(`#news-refresh-${id}`);
        const nextBtn = el.querySelector(`#news-next-${id}`);

        if (regionBtn) {
            regionBtn.addEventListener('pointerdown', e => e.stopPropagation());
            regionBtn.addEventListener('click', e => {
                e.stopPropagation();
                this.openRegionModal();
            });
        }

        if (refreshBtn) {
            refreshBtn.addEventListener('pointerdown', e => e.stopPropagation());
            refreshBtn.addEventListener('click', async e => {
                e.stopPropagation();
                refreshBtn.classList.add('spinning');
                await this.fetchLiveNews(true);
                refreshBtn.classList.remove('spinning');
                this.updateConfig({ lastUpdate: Date.now() }, true);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('pointerdown', e => e.stopPropagation());
            nextBtn.addEventListener('click', e => {
                e.stopPropagation();
                this.compactIndex = (this.compactIndex + 1) % Math.max(1, this.articles.length);
                this.updateConfig({ lastUpdate: Date.now() }, true);
            });
        }

        el.querySelectorAll('a').forEach(a => {
            a.addEventListener('pointerdown', e => e.stopPropagation());
        });

        this.syncCacheWithConfig();
        const activeKey = this.getCacheKey();
        const needsConfigRefresh = this.config.lastUpdate === 0 && this._fetchAttemptedKey !== activeKey;
        const isStale = !this.lastFetched || (Date.now() - this.lastFetched > CACHE_TTL_MS);

        if ((needsConfigRefresh || this.articles.length === 0 || isStale) && !this._fetching && this._fetchAttemptedKey !== activeKey) {
            this._fetching = true;
            this.fetchLiveNews(needsConfigRefresh).finally(() => {
                this._fetching = false;
                this.updateConfig({ lastUpdate: Date.now() }, true);
            });
        }
    }

    openRegionModal() {
        const existing = document.querySelector('.news-modal-overlay');
        if (existing) existing.remove();

        const presets = ['World', 'US', 'Technology', 'Business', 'Science', 'Sports'];
        const currentRegion = this.config.region || 'World';
        const currentQuery = this.config.query || '';
        const currentLang = this.config.lang || 'en';

        const modal = document.createElement('div');
        modal.className = 'news-modal-overlay';
        modal.innerHTML = `
            <div class="news-modal-card">
                <div class="news-modal-head">
                    <span>News Feed &amp; Topic</span>
                    <button type="button" class="news-modal-close">&times;</button>
                </div>
                <div style="display:flex; gap:6px;">
                    <button type="button" class="news-preset-chip news-lang-btn ${currentLang === 'en' ? 'active' : ''}" data-lang="en" style="flex:1;">English</button>
                    <button type="button" class="news-preset-chip news-lang-btn ${currentLang === 'fa' ? 'active' : ''}" data-lang="fa" style="flex:1;">فارسی (Persian)</button>
                </div>
                <input type="text" class="news-modal-input" id="news-custom-query" dir="auto" placeholder="Topic, country or keyword (e.g. AI, Iran, اقتصاد)..." value="${escapeHtml(currentQuery)}">
                <div class="news-preset-chips">
                    ${presets.map(p => `<button type="button" class="news-preset-chip news-reg-btn ${!currentQuery && currentRegion === p ? 'active' : ''}" data-region="${p}">${p}</button>`).join('')}
                </div>
                <button type="button" class="news-modal-save">Apply &amp; Fetch News</button>
            </div>
        `;

        let selectedRegion = currentRegion;
        let selectedLang = currentLang;
        const input = modal.querySelector('#news-custom-query');
        const chips = modal.querySelectorAll('.news-reg-btn');
        const langBtns = modal.querySelectorAll('.news-lang-btn');

        langBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                selectedLang = btn.getAttribute('data-lang');
                langBtns.forEach(b => b.classList.toggle('active', b === btn));
            });
        });

        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                selectedRegion = chip.getAttribute('data-region');
                input.value = '';
                chips.forEach(c => c.classList.toggle('active', c === chip));
            });
        });

        input.addEventListener('input', () => {
            if (PERSIAN_CHAR_RE.test(input.value)) {
                selectedLang = 'fa';
                langBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-lang') === 'fa'));
            }
        });

        const close = () => modal.remove();
        modal.querySelector('.news-modal-close').addEventListener('click', close);
        modal.addEventListener('click', e => { if (e.target === modal) close(); });

        modal.querySelector('.news-modal-save').addEventListener('click', () => {
            const q = input.value.trim();
            this.config.query = q;
            this.config.region = selectedRegion;
            this.config.lang = selectedLang;
            this.articles = [];
            this.lastFetched = 0;
            this._fetchAttemptedKey = '';
            close();
            this.updateConfig({ query: q, region: selectedRegion, lang: selectedLang, lastUpdate: 0 }, true);
        });

        document.body.appendChild(modal);
        setTimeout(() => input.focus(), 50);
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(NewsWidget);
}
