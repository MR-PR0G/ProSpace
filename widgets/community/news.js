import { BaseWidget } from '../base.js';

const NEWS_CACHE_KEY = 'prospace_news_cache_v1';

const NEWS_STYLES_CSS = `
    .news-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 8px 10px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none;
    }
    .news-top-bar {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 22px; width: 100%; flex-shrink: 0; gap: 6px;
    }
    .news-region-pill {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 2.5px 8px; border-radius: 7px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: var(--text-primary); font-size: 10.5px; font-weight: 700;
        cursor: pointer; transition: background 0.15s, border-color 0.15s;
        max-width: 72%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .news-region-pill:hover {
        background: rgba(59, 130, 246, 0.18);
        border-color: rgba(59, 130, 246, 0.4);
    }
    body.light-mode .news-region-pill {
        background: rgba(0, 0, 0, 0.05);
        border-color: rgba(0, 0, 0, 0.1);
    }
    .news-live-dot {
        width: 6px; height: 6px; border-radius: 50%;
        background: #10b981; box-shadow: 0 0 6px rgba(16, 185, 129, 0.7);
        flex-shrink: 0;
    }
    .news-live-dot.loading {
        background: #f59e0b; box-shadow: 0 0 6px rgba(245, 158, 11, 0.7);
    }
    .news-live-dot.error {
        background: #ef4444; box-shadow: 0 0 6px rgba(239, 68, 68, 0.7);
    }
    .news-controls {
        display: flex; align-items: center; gap: 4px; flex-shrink: 0;
    }
    .news-icon-btn {
        width: 22px; height: 22px; border-radius: 50%;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.08);
        color: var(--text-secondary); display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.15s, background 0.15s, color 0.15s;
        padding: 0;
    }
    .news-icon-btn:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.14); }
    .news-icon-btn.spinning svg { animation: newsSpin 0.75s linear infinite; }
    @keyframes newsSpin { 100% { transform: rotate(360deg); } }
    body.light-mode .news-icon-btn {
        background: rgba(0, 0, 0, 0.05); border-color: rgba(0, 0, 0, 0.08);
    }

    /* Compact 1-Row Mode */
    .news-compact-card {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        gap: 8px; padding: 4px 8px; margin-top: 3px;
        background: rgba(0, 0, 0, 0.16); border: 1px solid var(--panel-border);
        border-radius: 9px; text-decoration: none; color: var(--text-primary);
        min-height: 0; overflow: hidden;
    }
    body.light-mode .news-compact-card { background: rgba(0, 0, 0, 0.04); }
    .news-compact-title {
        font-size: 11px; font-weight: 600; line-height: 1.25;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        overflow: hidden; text-overflow: ellipsis; flex: 1;
    }

    /* Expanded List Mode */
    .news-list {
        flex: 1; display: flex; flex-direction: column; gap: 5px;
        margin-top: 6px; overflow-y: auto; overflow-x: hidden;
        padding-right: 2px; min-height: 0;
    }
    .news-list::-webkit-scrollbar { width: 3px; }
    .news-list::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 3px; }
    .news-item {
        display: flex; flex-direction: column; gap: 2px;
        padding: 6px 8px; border-radius: 9px;
        background: rgba(0, 0, 0, 0.16); border: 1px solid var(--panel-border);
        text-decoration: none; color: var(--text-primary);
        transition: background 0.15s, border-color 0.15s, transform 0.12s;
        flex-shrink: 0;
    }
    .news-item:hover {
        background: rgba(59, 130, 246, 0.12);
        border-color: rgba(59, 130, 246, 0.35);
    }
    body.light-mode .news-item { background: rgba(0, 0, 0, 0.035); }
    body.light-mode .news-item:hover { background: rgba(59, 130, 246, 0.08); }
    .news-item-title {
        font-size: 11.5px; font-weight: 600; line-height: 1.3;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        overflow: hidden; text-overflow: ellipsis;
        direction: auto; unicode-bidi: plaintext;
    }
    .news-item-meta {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 9.5px; color: var(--text-secondary); opacity: 0.85;
    }
    .news-source-tag {
        font-weight: 700; color: #60a5fa;
        max-width: 65%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    body.light-mode .news-source-tag { color: #2563eb; }

    /* News Search & Region Modal */
    .news-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(6, 8, 14, 0.65);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px; animation: newsFadeIn 0.16s ease-out;
    }
    @keyframes newsFadeIn { from { opacity: 0; } to { opacity: 1; } }
    .news-modal-card {
        width: 100%; max-width: 360px;
        background: rgba(20, 24, 34, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 20px; padding: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        color: var(--text-primary); display: flex; flex-direction: column; gap: 12px;
    }
    body.light-mode .news-modal-card {
        background: rgba(255, 255, 255, 0.97);
        border-color: rgba(0, 0, 0, 0.12);
    }
    .news-modal-head {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 14px; font-weight: 700;
    }
    .news-modal-close {
        background: none; border: none; color: var(--text-secondary);
        font-size: 18px; cursor: pointer; padding: 2px 6px; border-radius: 6px;
    }
    .news-modal-close:hover { background: rgba(255, 255, 255, 0.1); color: var(--text-primary); }
    .news-modal-input {
        width: 100%; box-sizing: border-box;
        padding: 10px 12px; border-radius: 12px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: var(--text-primary); font-size: 13px; outline: none;
    }
    .news-modal-input:focus { border-color: #3b82f6; }
    body.light-mode .news-modal-input {
        background: rgba(0, 0, 0, 0.04); border-color: rgba(0, 0, 0, 0.12);
    }
    .news-preset-chips {
        display: flex; flex-wrap: wrap; gap: 6px;
    }
    .news-preset-chip {
        padding: 5px 10px; border-radius: 999px; font-size: 11px; font-weight: 600;
        background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.1);
        color: var(--text-secondary); cursor: pointer; transition: all 0.15s;
    }
    .news-preset-chip:hover, .news-preset-chip.active {
        background: rgba(59, 130, 246, 0.22);
        border-color: #3b82f6; color: #60a5fa;
    }
    body.light-mode .news-preset-chip {
        background: rgba(0, 0, 0, 0.05); border-color: rgba(0, 0, 0, 0.1);
    }
    .news-modal-save {
        width: 100%; padding: 10px; border-radius: 12px;
        background: #3b82f6; color: #fff; border: none;
        font-size: 13px; font-weight: 700; cursor: pointer;
    }
    .news-modal-save:hover { background: #2563eb; }
`;

function ensureNewsStyles() {
    if (document.getElementById('news-widget-css')) return;
    const style = document.createElement('style');
    style.id = 'news-widget-css';
    style.textContent = NEWS_STYLES_CSS;
    document.head.appendChild(style);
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
            version: '1.0.0',
            downloads: '1.0k',
            description: 'Live world headlines with country, region, and custom topic search.',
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
        this.loadCache();
    }

    getCacheKey() {
        const lang = this.config.lang || 'en';
        const q = (this.config.query || '').trim().toLowerCase();
        const r = (this.config.region || 'World').trim().toLowerCase();
        return `${lang}::${r}::${q}`;
    }

    loadCache() {
        try {
            const raw = localStorage.getItem(NEWS_CACHE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            const entry = parsed[this.getCacheKey()];
            if (entry && Array.isArray(entry.articles)) {
                this.articles = entry.articles;
                this.lastFetched = entry.ts || 0;
            }
        } catch {}
    }

    saveCache(articles) {
        try {
            const raw = localStorage.getItem(NEWS_CACHE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            parsed[this.getCacheKey()] = { ts: Date.now(), articles };
            localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(parsed));
        } catch {}
    }

    formatRelativeTime(dateStr) {
        if (!dateStr) return 'Live';
        const ts = new Date(dateStr).getTime();
        if (isNaN(ts)) return 'Live';
        const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHr = Math.floor(diffMin / 60);
        if (diffHr < 24) return `${diffHr}h ago`;
        return `${Math.floor(diffHr / 24)}d ago`;
    }

    async fetchLiveNews(force = false) {
        const isStale = !this.lastFetched || (Date.now() - this.lastFetched > 10 * 60 * 1000);
        if (!force && this.articles.length > 0 && !isStale) return;

        this.status = 'loading';
        const query = (this.config.query || '').trim();
        const region = (this.config.region || 'World').trim();
        const lang = this.config.lang || 'en';
        let fetched = [];

        // 1. If English & no custom query, try fast static-CDN NewsAPI (saurav.tech)
        if (lang === 'en' && !query) {
            try {
                const catMap = {
                    World: ['general', 'us'], US: ['general', 'us'], UK: ['general', 'gb'],
                    Technology: ['technology', 'us'], Business: ['business', 'us'],
                    Science: ['science', 'us'], Sports: ['sports', 'us'],
                    Health: ['health', 'us'], Entertainment: ['entertainment', 'us']
                };
                const [cat, country] = catMap[region] || ['general', 'us'];
                const res = await fetch(`https://saurav.tech/NewsAPI/top-headlines/category/${cat}/${country}.json`, {
                    signal: AbortSignal.timeout(4500)
                });
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data.articles) && data.articles.length > 0) {
                        fetched = data.articles.slice(0, 8).map(item => ({
                            title: (item.title || '').replace(/\s+-\s+[^-]+$/, ''),
                            source: (item.source && item.source.name) || region,
                            link: item.url || '#',
                            pubDate: item.publishedAt || ''
                        }));
                    }
                }
            } catch {}
        }

        // 2. Custom query, Persian (fa), or fallback: Google News RSS via rss2json
        if (fetched.length === 0) {
            try {
                const defaultTerm = lang === 'fa' ? (region !== 'World' ? region : 'اخبار ایران و جهان') : (region !== 'World' ? region : 'world news');
                const searchTerm = query || defaultTerm;
                const hl = lang === 'fa' ? 'fa' : 'en-US';
                const gl = lang === 'fa' ? 'IR' : 'US';
                const ceid = lang === 'fa' ? 'IR:fa' : 'US:en';
                const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(searchTerm)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
                const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`, {
                    signal: AbortSignal.timeout(4500)
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
                        fetched = data.items.slice(0, 8).map(item => ({
                            title: (item.title || '').replace(/\s+-\s+[^-]+$/, ''),
                            source: item.author || (item.title.match(/\s+-\s+([^-]+)$/)?.[1]) || 'Google News',
                            link: item.link || '#',
                            pubDate: item.pubDate || ''
                        }));
                    }
                }
            } catch {}
        }

        // 3. Fallback to ok.surf CORS-enabled live news feed
        if (fetched.length === 0) {
            try {
                const res = await fetch('https://ok.surf/api/v1/cors/news-feed', {
                    signal: AbortSignal.timeout(4500)
                });
                if (res.ok) {
                    const data = await res.json();
                    const catMap = {
                        World: 'World', US: 'US', Technology: 'Technology',
                        Business: 'Business', Science: 'Science',
                        Health: 'Health', Sports: 'Sports', Entertainment: 'Entertainment'
                    };
                    const key = catMap[region] || 'World';
                    const list = Array.isArray(data[key]) ? data[key] : (data.World || []);
                    fetched = list.slice(0, 8).map(item => ({
                        title: item.title || 'Headline',
                        source: item.source || key,
                        link: item.link || '#',
                        pubDate: ''
                    }));
                }
            } catch {}
        }

        // 4. Final fallback for custom topic search: Hacker News Algolia API
        if (fetched.length === 0 && query) {
            try {
                const res = await fetch(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=8`, {
                    signal: AbortSignal.timeout(4000)
                });
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data.hits) && data.hits.length > 0) {
                        fetched = data.hits.filter(h => h.title && h.url).slice(0, 8).map(h => ({
                            title: h.title,
                            source: 'Hacker News',
                            link: h.url,
                            pubDate: h.created_at || ''
                        }));
                    }
                }
            } catch {}
        }

        if (fetched.length > 0) {
            this.articles = fetched;
            this.lastFetched = Date.now();
            this.status = 'ok';
            this.saveCache(fetched);
        } else {
            this.status = 'error';
        }
    }

    render() {
        ensureNewsStyles();
        const id = this.config.id;
        const coordsH = (this.config.h !== undefined) ? this.config.h : 2;
        const isCompact = (coordsH === 1);
        const label = (this.config.query || '').trim() || this.config.region || 'World';
        const dotClass = this.status === 'loading' ? 'loading' : (this.status === 'error' ? 'error' : '');

        let bodyHtml = '';
        if (this.articles.length === 0) {
            bodyHtml = `
                <div style="flex:1; display:flex; align-items:center; justify-content:center; font-size:11px; color:var(--text-secondary);">
                    ${this.status === 'error' ? 'Unable to load live feed. Tap refresh.' : 'Loading live headlines...'}
                </div>
            `;
        } else if (isCompact) {
            const item = this.articles[this.compactIndex % this.articles.length];
            bodyHtml = `
                <a class="news-compact-card" href="${item.link}" target="_blank" rel="noopener noreferrer" title="${item.title}">
                    <span class="news-compact-title">${item.title}</span>
                    <span class="news-source-tag">${item.source}</span>
                </a>
            `;
        } else {
            const itemsHtml = this.articles.slice(0, 6).map(item => `
                <a class="news-item" href="${item.link}" target="_blank" rel="noopener noreferrer">
                    <div class="news-item-title" dir="auto">${item.title}</div>
                    <div class="news-item-meta">
                        <span class="news-source-tag" style="display:inline-flex; align-items:center; gap:4px;"><span style="width:5px; height:5px; border-radius:50%; background:#3b82f6; flex-shrink:0;"></span>${item.source}</span>
                        <span>${this.formatRelativeTime(item.pubDate)}</span>
                    </div>
                </a>
            `).join('');
            bodyHtml = `<div class="news-list">${itemsHtml}</div>`;
        }

        return `
            <div class="news-w-box" id="news-box-${id}">
                <div class="news-top-bar">
                    <button type="button" class="news-region-pill" id="news-region-btn-${id}" title="Search Country, Region or Topic">
                        <span class="news-live-dot ${dotClass}"></span>
                        <span>${label}</span>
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

        const isStale = !this.lastFetched || (Date.now() - this.lastFetched > 10 * 60 * 1000);
        if ((this.articles.length === 0 || isStale) && !this._fetching) {
            this._fetching = true;
            this.fetchLiveNews(false).finally(() => {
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
                    <span>News Region & Topic</span>
                    <button type="button" class="news-modal-close">&times;</button>
                </div>
                <div style="display:flex; gap:6px;">
                    <button type="button" class="news-preset-chip news-lang-btn ${currentLang === 'en' ? 'active' : ''}" data-lang="en" style="flex:1;">English</button>
                    <button type="button" class="news-preset-chip news-lang-btn ${currentLang === 'fa' ? 'active' : ''}" data-lang="fa" style="flex:1;">فارسی (Persian)</button>
                </div>
                <input type="text" class="news-modal-input" id="news-custom-query" dir="auto" placeholder="Search country, city, or topic (e.g. Iran, AI, اقتصاد)..." value="${currentQuery}">
                <div class="news-preset-chips">
                    ${presets.map(p => `<button type="button" class="news-preset-chip news-reg-btn ${!currentQuery && currentRegion === p ? 'active' : ''}" data-region="${p}">${p}</button>`).join('')}
                </div>
                <button type="button" class="news-modal-save">Apply & Fetch News</button>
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

        const close = () => modal.remove();
        modal.querySelector('.news-modal-close').addEventListener('click', close);
        modal.addEventListener('click', e => { if (e.target === modal) close(); });

        modal.querySelector('.news-modal-save').addEventListener('click', async () => {
            const q = input.value.trim();
            this.config.query = q;
            this.config.region = selectedRegion;
            this.config.lang = selectedLang;
            this.articles = [];
            this.lastFetched = 0;
            close();
            this.updateConfig({ query: q, region: selectedRegion, lang: selectedLang, lastUpdate: Date.now() }, true);
        });

        document.body.appendChild(modal);
        setTimeout(() => input.focus(), 50);
    }
}

if (window.WidgetGlobals) {
    window.WidgetGlobals.register(NewsWidget);
}
