import { BaseWidget } from '../base.js';

const MARKET_SESSIONS = [
    { id: 'sydney', code: 'SYD', name: 'Sydney', flag: '🇦🇺', tz: 'Australia/Sydney', openH: 8, closeH: 17, accent: '#38bdf8' },
    { id: 'tokyo', code: 'TOK', name: 'Tokyo', flag: '🇯🇵', tz: 'Asia/Tokyo', openH: 9, closeH: 18, accent: '#f59e0b' },
    { id: 'singapore', code: 'SGP', name: 'Singapore', flag: '🇸🇬', tz: 'Asia/Singapore', openH: 9, closeH: 17.5, accent: '#06b6d4' },
    { id: 'hongkong', code: 'HKG', name: 'Hong Kong', flag: '🇭🇰', tz: 'Asia/Hong_Kong', openH: 9.5, closeH: 16, accent: '#ec4899' },
    { id: 'dubai', code: 'DXB', name: 'Dubai', flag: '🇦🇪', tz: 'Asia/Dubai', openH: 9, closeH: 17, accent: '#eab308' },
    { id: 'frankfurt', code: 'FRA', name: 'Frankfurt', flag: '🇩🇪', tz: 'Europe/Berlin', openH: 8, closeH: 17, accent: '#a855f7' },
    { id: 'london', code: 'LDN', name: 'London', flag: '🇬🇧', tz: 'Europe/London', openH: 8, closeH: 17, accent: '#34d399' },
    { id: 'newyork', code: 'NYC', name: 'New York', flag: '🇺🇸', tz: 'America/New_York', openH: 8, closeH: 17, accent: '#818cf8' }
];

function getZonedParts(date, timeZone) {
    try {
        const fmt = new Intl.DateTimeFormat('en-US', {
            timeZone,
            weekday: 'short',
            hour: 'numeric',
            minute: 'numeric',
            hour12: false
        });
        const parts = fmt.formatToParts(date);
        const map = {};
        parts.forEach(p => { map[p.type] = p.value; });
        const rawH = parseInt(map.hour, 10);
        const hour = Number.isNaN(rawH) ? 0 : (rawH === 24 ? 0 : rawH);
        const minute = parseInt(map.minute, 10) || 0;
        const weekday = map.weekday || 'Mon';
        return { weekday, hour, minute, totalMins: hour * 60 + minute };
    } catch {
        const h = date.getUTCHours();
        const m = date.getUTCMinutes();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return { weekday: days[date.getUTCDay()], hour: h, minute: m, totalMins: h * 60 + m };
    }
}

function formatDuration(mins) {
    const safe = Math.max(0, Math.round(mins));
    const h = Math.floor(safe / 60);
    const m = safe % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
}

export function computeMarketSessionsStatus(now = new Date()) {
    const nyNow = getZonedParts(now, 'America/New_York');
    const isFridayClosed = nyNow.weekday === 'Fri' && nyNow.totalMins >= 17 * 60;
    const isSaturdayClosed = nyNow.weekday === 'Sat';
    const isSundayPreOpen = nyNow.weekday === 'Sun' && nyNow.totalMins < 17 * 60;
    const isForexWeekend = isFridayClosed || isSaturdayClosed || isSundayPreOpen;

    const sessions = MARKET_SESSIONS.map(s => {
        const z = getZonedParts(now, s.tz);
        const openM = s.openH * 60;
        const closeM = s.closeH * 60;
        const durationM = closeM - openM;

        const isCityWeekend = z.weekday === 'Sat' || (z.weekday === 'Sun' && s.id !== 'sydney');
        const withinHours = z.totalMins >= openM && z.totalMins < closeM;
        const isOpen = !isForexWeekend && withinHours && (z.weekday !== 'Sun' || s.id === 'sydney');

        let progress = 0;
        let subLabel = '';
        if (isForexWeekend) {
            progress = 0;
            subLabel = 'Weekend';
        } else if (isOpen) {
            const elapsed = z.totalMins - openM;
            progress = Math.max(3, Math.min(99, Math.round((elapsed / durationM) * 100)));
            subLabel = `${formatDuration(closeM - z.totalMins)} left`;
        } else {
            let minsToOpen = openM - z.totalMins;
            if (minsToOpen <= 0) minsToOpen += 24 * 60;
            if (isCityWeekend) subLabel = 'Next Week';
            else subLabel = `in ${formatDuration(minsToOpen)}`;
        }

        const timeStr = `${String(z.hour).padStart(2, '0')}:${String(z.minute).padStart(2, '0')}`;
        return {
            ...s,
            timeStr,
            weekday: z.weekday,
            isOpen,
            progress,
            subLabel
        };
    });

    const openIds = new Set(sessions.filter(s => s.isOpen).map(s => s.id));
    let overlapText = '';
    let overlapHot = false;
    if (isForexWeekend) {
        overlapText = 'Weekend Closed';
    } else if (openIds.has('london') && openIds.has('newyork')) {
        overlapText = 'LDN × NYC Overlap';
        overlapHot = true;
    } else if (openIds.has('tokyo') && openIds.has('london')) {
        overlapText = 'TOK × LDN Overlap';
        overlapHot = true;
    } else if (openIds.has('sydney') && openIds.has('tokyo')) {
        overlapText = 'SYD × TOK Overlap';
    } else if (openIds.size > 0) {
        const firstOpen = sessions.find(s => s.isOpen);
        overlapText = `${firstOpen.name} Live`;
    } else {
        overlapText = 'Low Liquidity';
    }

    return {
        isForexWeekend,
        overlapText,
        overlapHot,
        openCount: openIds.size,
        sessions
    };
}

const SESSIONS_CSS = `
    .wms-wrap {
        width: 100%; height: 100%; box-sizing: border-box;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: 10px 11px; gap: 6px; overflow: hidden; cursor: pointer;
        user-select: none;
    }
    .wms-head {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        flex-shrink: 0;
    }
    .wms-title-group {
        display: flex; align-items: center; gap: 5px; min-width: 0;
    }
    .wms-title {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .wms-badge {
        font-size: 9px; font-weight: 700; padding: 2px 7px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.08); color: var(--text-secondary);
        border: 1px solid rgba(255, 255, 255, 0.1);
        white-space: nowrap; flex-shrink: 0;
    }
    .wms-badge.hot {
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
        border-color: rgba(16, 185, 129, 0.35);
    }
    .wms-badge.closed {
        background: rgba(245, 158, 11, 0.16);
        color: #fbbf24;
        border-color: rgba(245, 158, 11, 0.3);
    }
    .wms-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px; flex: 1; min-height: 0;
    }
    .wms-grid.compact-row {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 4px;
    }
    .wms-card {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 11px; padding: 6px 8px;
        display: flex; flex-direction: column; justify-content: space-between;
        min-width: 0; position: relative; overflow: hidden;
        transition: border-color 0.2s, background 0.2s;
    }
    .wms-card.open {
        background: rgba(16, 185, 129, 0.08);
        border-color: rgba(16, 185, 129, 0.28);
    }
    .wms-card-top {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
    }
    .wms-city {
        display: flex; align-items: center; gap: 4px; min-width: 0;
        font-size: 10.5px; font-weight: 700; color: var(--text-primary);
    }
    .wms-dot {
        width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
        background: rgba(148, 163, 184, 0.45);
    }
    .wms-card.open .wms-dot {
        background: #10b981;
        box-shadow: 0 0 6px rgba(16, 185, 129, 0.85);
    }
    .wms-time {
        font-size: 12px; font-weight: 700; color: var(--text-primary);
        font-variant-numeric: tabular-nums; line-height: 1.1;
    }
    .wms-sub {
        font-size: 8.8px; color: var(--text-secondary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .wms-bar {
        width: 100%; height: 2.5px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.08); overflow: hidden; margin-top: 2px;
    }
    .wms-bar-fill {
        height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #10b981, #34d399);
    }
    /* Compact 1-row mode */
    .wms-wrap.is-compact { padding: 7px 9px; gap: 4px; }
    .wms-wrap.is-compact .wms-card { padding: 4px 5px; border-radius: 9px; align-items: center; text-align: center; }
    .wms-wrap.is-compact .wms-time { font-size: 10px; }
    .wms-wrap.is-compact .wms-city { font-size: 9.5px; }

    body.light-mode .wms-card {
        background: rgba(0, 0, 0, 0.04);
        border-color: rgba(0, 0, 0, 0.08);
    }
    body.light-mode .wms-card.open {
        background: rgba(16, 185, 129, 0.12);
        border-color: rgba(16, 185, 129, 0.35);
    }
    body.light-mode .wms-badge {
        background: rgba(0, 0, 0, 0.06);
        border-color: rgba(0, 0, 0, 0.1);
    }
    body.light-mode .wms-badge.hot {
        background: rgba(16, 185, 129, 0.16);
        color: #059669;
    }

    /* Sessions Detail Modal */
    .wms-modal-backdrop {
        position: fixed; inset: 0; z-index: 10095;
        background: rgba(0, 0, 0, 0.70);
        display: flex; align-items: center; justify-content: center;
        padding: 16px; box-sizing: border-box;
    }
    .wms-modal-card {
        width: 390px; max-width: 96vw;
        background: var(--modal-bg);
        border: 1px solid var(--panel-border);
        border-radius: 22px; padding: 18px;
        display: flex; flex-direction: column; gap: 12px;
        box-shadow: 0 24px 52px rgba(0, 0, 0, 0.55);
    }
    .wms-modal-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 12px; border-radius: 13px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .wms-modal-row.open {
        background: rgba(16, 185, 129, 0.09);
        border-color: rgba(16, 185, 129, 0.3);
    }
    body.light-mode .wms-modal-row {
        background: rgba(0, 0, 0, 0.04);
        border-color: rgba(0, 0, 0, 0.08);
    }
`;

function ensureSessionsStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('wms-widget-css')) {
        const s = document.createElement('style');
        s.id = 'wms-widget-css';
        s.textContent = SESSIONS_CSS;
        document.head.appendChild(s);
    }
}

export default class WorldMarketSessionsWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'sessions',
            label: 'World Market Sessions',
            author: 'MR Prog',
            version: '1.1.0',
            category: 'finance',
            downloads: '1.2k',
            description: 'Live DST-aware Forex trading sessions (Sydney, Tokyo, London, New York) with customizable market selection and overlap alerts.',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,
            defaultW: 2, defaultH: 2,
            minW: 2, minH: 1, maxW: 4, maxH: 3,
            defaultConfig: { selectedSessions: ['sydney', 'tokyo', 'london', 'newyork'], showOverlap: true, bg: '#ffffff' }
        };
    }

    getSelectedSessions(allSessions) {
        const chosen = Array.isArray(this.config.selectedSessions) && this.config.selectedSessions.length > 0
            ? this.config.selectedSessions
            : ['sydney', 'tokyo', 'london', 'newyork'];
        const filtered = allSessions.filter(s => chosen.includes(s.id));
        return filtered.length > 0 ? filtered : allSessions;
    }

    render() {
        ensureSessionsStyles();
        const id = this.config.id || 'sessions-default';
        const w = this.config.w || 2;
        const h = this.config.h || 2;
        const isCompact = h === 1;
        const status = computeMarketSessionsStatus(new Date());
        const shownSessions = this.getSelectedSessions(status.sessions);

        const badgeClass = status.isForexWeekend ? 'closed' : (status.overlapHot ? 'hot' : '');
        const badgeHtml = this.config.showOverlap !== false
            ? `<span class="wms-badge ${badgeClass}">${status.overlapText}</span>`
            : '';

        let cardsHtml = '';
        if (isCompact) {
            const compactCols = Math.max(1, shownSessions.length);
            cardsHtml = shownSessions.map(s => `
                <div class="wms-card ${s.isOpen ? 'open' : ''}">
                    <div class="wms-city">
                        <span class="wms-dot"></span>
                        <span>${s.code}</span>
                    </div>
                    <div class="wms-time">${s.timeStr}</div>
                </div>
            `).join('');
            return `
                <div class="wms-wrap is-compact" id="wms-wrap-${id}">
                    <div class="wms-head">
                        <span class="wms-title">Forex Sessions</span>
                        ${badgeHtml}
                    </div>
                    <div class="wms-grid compact-row" style="grid-template-columns: repeat(${compactCols}, minmax(0, 1fr));">${cardsHtml}</div>
                </div>
            `;
        }

        const denseGrid = w >= 4 && h === 2 && shownSessions.length >= 3 ? 'compact-row' : '';
        const customCols = denseGrid
            ? `grid-template-columns: repeat(${shownSessions.length}, minmax(0, 1fr));`
            : (shownSessions.length === 1 ? 'grid-template-columns: 1fr;' : (shownSessions.length === 2 ? 'grid-template-columns: repeat(2, minmax(0, 1fr));' : ''));
        cardsHtml = shownSessions.map(s => `
            <div class="wms-card ${s.isOpen ? 'open' : ''}">
                <div class="wms-card-top">
                    <span class="wms-city"><span>${s.flag}</span><span>${w >= 3 || shownSessions.length <= 2 ? s.name : s.code}</span></span>
                    <span class="wms-dot"></span>
                </div>
                <div class="wms-time">${s.timeStr}</div>
                <div class="wms-sub">${s.isOpen ? 'OPEN · ' + s.subLabel : s.subLabel}</div>
                ${s.isOpen ? `<div class="wms-bar"><div class="wms-bar-fill" style="width:${s.progress}%"></div></div>` : ''}
            </div>
        `).join('');
        return `
            <div class="wms-wrap" id="wms-wrap-${id}">
                <div class="wms-head">
                    <div class="wms-title-group">
                        <span class="wms-title">${w >= 3 ? 'Market Sessions' : 'Sessions'}</span>
                    </div>
                    ${badgeHtml}
                </div>
                <div class="wms-grid ${denseGrid}" style="${customCols}">${cardsHtml}</div>
            </div>
        `;
    }

    openDetailModal() {
        const existing = document.getElementById('wms-detail-modal');
        if (existing) existing.remove();

        const now = new Date();
        const status = computeMarketSessionsStatus(now);
        const shownSessions = this.getSelectedSessions(status.sessions);
        const utcStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC`;

        const modal = document.createElement('div');
        modal.id = 'wms-detail-modal';
        modal.className = 'wms-modal-backdrop';
        modal.innerHTML = `
            <div class="wms-modal-card">
                <div style="display:flex; align-items:center; justify-content:space-between;">
                    <div>
                        <div style="font-size:15px; font-weight:700; color:var(--text-primary);">World Forex Sessions</div>
                        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${utcStr} · ${status.overlapText}</div>
                    </div>
                    <button type="button" id="wms-modal-close" style="background:rgba(255,255,255,0.08); border:1px solid var(--panel-border); color:var(--text-primary); border-radius:10px; padding:6px 11px; font-size:12px; font-weight:600; cursor:pointer;">Close</button>
                </div>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    ${shownSessions.map(s => `
                        <div class="wms-modal-row ${s.isOpen ? 'open' : ''}">
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span style="font-size:20px;">${s.flag}</span>
                                <div>
                                    <div style="font-size:13px; font-weight:700; color:var(--text-primary);">${s.name} (${s.code})</div>
                                    <div style="font-size:10.5px; color:var(--text-secondary);">${s.weekday} ${s.timeStr} local · ${String(s.openH).padStart(2,'0')}:00–${String(s.closeH).padStart(2,'0')}:00</div>
                                </div>
                            </div>
                            <div style="text-align:right;">
                                <span style="font-size:10.5px; font-weight:700; color:${s.isOpen ? '#10b981' : 'var(--text-secondary)'};">${s.isOpen ? 'OPEN' : 'CLOSED'}</span>
                                <div style="font-size:10px; color:var(--text-secondary); margin-top:2px;">${s.subLabel}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div style="font-size:10px; color:var(--text-secondary); text-align:center; opacity:0.8;">
                    Peak Forex volume occurs during London × New York overlap (DST-adjusted automatically).
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        const closeBtn = modal.querySelector('#wms-modal-close');
        if (closeBtn) closeBtn.addEventListener('click', () => modal.remove());
    }

    postRender(wrapper) {
        this._wrapper = wrapper;
        const id = this.config.id || 'sessions-default';
        const wrap = wrapper.querySelector(`#wms-wrap-${id}`);
        if (wrap) {
            wrap.addEventListener('click', (e) => {
                if (document.body.classList.contains('edit-mode')) return;
                e.stopPropagation();
                this.openDetailModal();
            });
        }

        if (this._timer) clearInterval(this._timer);
        // Refresh time display every minute (status only changes at session boundaries, ~4h apart)
        this._timer = setInterval(() => {
            if (document.hidden || document.body.classList.contains('edit-mode')) return;
            this.refresh(wrapper);
        }, 60000);
    }

    refresh(wrapper) {
        const id = this.config.id || 'sessions-default';
        const w = this.config.w || 2;
        const h = this.config.h || 2;
        const isCompact = h === 1;
        const status = computeMarketSessionsStatus(new Date());
        const shown = this.getSelectedSessions(status.sessions);

        // Update badge
        const badge = wrapper.querySelector('.wms-badge');
        if (badge) {
            const cls = status.isForexWeekend ? 'closed' : (status.overlapHot ? 'hot' : '');
            badge.className = `wms-badge ${cls}`;
            badge.textContent = status.overlapText;
        }

        // Update each card in place
        const cards = wrapper.querySelectorAll('.wms-card');
        cards.forEach((card, i) => {
            if (i >= shown.length) return;
            const s = shown[i];
            // open/closed class
            card.classList.toggle('open', !!s.isOpen);
            // time
            const timeEl = card.querySelector('.wms-time');
            if (timeEl) timeEl.textContent = s.timeStr;
            // sub text
            const subEl = card.querySelector('.wms-sub');
            if (subEl) subEl.textContent = s.isOpen ? 'OPEN · ' + s.subLabel.replace('Closes in ', '') : s.subLabel;
            // progress bar
            const fill = card.querySelector('.wms-bar-fill');
            if (fill) {
                if (s.isOpen) {
                    fill.style.width = `${s.progress}%`;
                    if (!card.querySelector('.wms-bar')) {
                        const barWrap = document.createElement('div');
                        barWrap.className = 'wms-bar';
                        fill.style.width = `${s.progress}%`;
                        barWrap.appendChild(fill);
                        card.appendChild(barWrap);
                    }
                } else {
                    const bar = card.querySelector('.wms-bar');
                    if (bar) bar.remove();
                }
            }
        });
    }

    onDestroy() {
        if (this._timer) {
            clearInterval(this._timer);
            this._timer = null;
        }
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(WorldMarketSessionsWidget);
}
