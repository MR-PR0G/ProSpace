import { BaseWidget } from '../base.js';

const CALENDAR_STYLES_CSS = `
    .cal-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 8px 10px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none; cursor: pointer;
    }
    .cal-1x1 {
        flex: 1; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 1px;
    }
    .cal-month-tag {
        font-size: 10px; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.8px; color: #ef4444;
    }
    .cal-day-num {
        font-size: 26px; font-weight: 800; line-height: 1.05;
        color: var(--text-primary); font-variant-numeric: tabular-nums;
    }
    .cal-weekday {
        font-size: 10px; font-weight: 600; color: var(--text-secondary);
    }
    .cal-event-pill {
        margin-top: 3px; font-size: 9px; font-weight: 700;
        padding: 1.5px 6px; border-radius: 999px;
        background: rgba(59, 130, 246, 0.18); color: #60a5fa;
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    body.light-mode .cal-event-pill { color: #2563eb; }

    /* Compact Horizontal (h=1, w>=2) */
    .cal-compact-row {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        gap: 10px; min-height: 0;
    }
    .cal-compact-date {
        display: flex; align-items: center; gap: 8px; flex-shrink: 0;
    }
    .cal-compact-next {
        flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-end;
        gap: 2px;
    }
    .cal-next-title {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .cal-next-cd {
        font-size: 9.5px; font-weight: 700; color: #60a5fa;
    }

    /* Expanded (h>=2) */
    .cal-exp-head {
        display: flex; align-items: center; justify-content: space-between;
        flex-shrink: 0; margin-bottom: 4px;
    }
    .cal-exp-title {
        font-size: 12px; font-weight: 800; color: var(--text-primary);
    }
    .cal-mini-grid {
        display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px;
        text-align: center; font-size: 9.5px; flex-shrink: 0;
    }
    .cal-mini-dow {
        font-size: 8.5px; font-weight: 700; color: var(--text-secondary); opacity: 0.7;
        padding-bottom: 2px;
    }
    .cal-mini-cell {
        padding: 2px 0; border-radius: 5px; font-weight: 600;
        color: var(--text-primary); position: relative;
    }
    .cal-mini-cell.today {
        background: #3b82f6; color: #fff; font-weight: 800;
    }
    .cal-mini-cell.has-event::after {
        content: ''; position: absolute; bottom: 1px; left: 50%; transform: translateX(-50%);
        width: 3px; height: 3px; border-radius: 50%; background: #f59e0b;
    }
    .cal-events-list {
        flex: 1; display: flex; flex-direction: column; gap: 3px;
        margin-top: 5px; overflow-y: auto; min-height: 0;
    }
    .cal-ev-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 3px 6px; border-radius: 6px;
        background: rgba(0, 0, 0, 0.16); border: 1px solid var(--panel-border);
        font-size: 10px; gap: 6px;
    }
    body.light-mode .cal-ev-row { background: rgba(0, 0, 0, 0.04); }

    /* Calendar & Events Modal */
    .cal-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(6, 8, 14, 0.65);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
    }
    .cal-modal-card {
        width: 100%; max-width: 370px; max-height: 85vh; overflow-y: auto;
        background: rgba(20, 24, 34, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 20px; padding: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        color: var(--text-primary); display: flex; flex-direction: column; gap: 12px;
    }
    body.light-mode .cal-modal-card {
        background: rgba(255, 255, 255, 0.97);
        border-color: rgba(0, 0, 0, 0.12);
    }
    .cal-modal-head {
        display: flex; align-items: center; justify-content: space-between;
        font-size: 14px; font-weight: 800;
    }
    .cal-modal-close {
        background: none; border: none; color: var(--text-secondary);
        font-size: 18px; cursor: pointer; padding: 2px 6px;
    }
    .cal-form-row {
        display: flex; gap: 6px;
    }
    .cal-input {
        flex: 1; min-width: 0; padding: 8px 10px; border-radius: 10px;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14);
        color: var(--text-primary); font-size: 12px; outline: none;
    }
    body.light-mode .cal-input {
        background: rgba(0, 0, 0, 0.04); border-color: rgba(0, 0, 0, 0.12);
    }
    .cal-add-btn {
        padding: 8px 14px; border-radius: 10px; background: #3b82f6; color: #fff;
        border: none; font-size: 12px; font-weight: 700; cursor: pointer;
    }
    .cal-ev-del {
        background: none; border: none; color: #ef4444; cursor: pointer;
        font-size: 13px; font-weight: 700; padding: 0 4px;
    }
`;

function ensureCalendarStyles() {
    if (document.getElementById('calendar-widget-css')) return;
    const style = document.createElement('style');
    style.id = 'calendar-widget-css';
    style.textContent = CALENDAR_STYLES_CSS;
    document.head.appendChild(style);
}

export default class CalendarWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'calendar',
            label: 'Calendar & Events',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
            defaultW: 2, defaultH: 2,
            minW: 1, minH: 1, maxW: 4, maxH: 3,
            category: 'productivity',
            author: 'MR Prog',
            version: '1.0.0',
            downloads: '1.0k',
            description: 'Responsive smart calendar with monthly overview, custom events, and live countdowns.',
            defaultConfig: {
                events: [],
                calendarType: 'gregorian',
                bg: '#ffffff'
            }
        };
    }

    getUpcomingEvents() {
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        const todayStr = new Date().toISOString().slice(0, 10);
        return events
            .filter(e => e.date >= todayStr)
            .sort((a, b) => a.date.localeCompare(b.date));
    }

    getDaysLeftLabel(dateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(dateStr + 'T00:00:00');
        const diff = Math.round((target - today) / 86400000);
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Tomorrow';
        return `In ${diff}d`;
    }

    getDateParts(now = new Date()) {
        const isJalali = this.config.calendarType === 'jalali';
        if (isJalali) {
            const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
            });
            const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
            return {
                monthShort: parts.month ? parts.month.slice(0, 3) : 'Shamsi',
                monthLong: `${parts.month || ''} ${parts.year || ''}`,
                weekday: parts.weekday || '',
                dayNum: parts.day || now.getDate()
            };
        }
        return {
            monthShort: now.toLocaleDateString('en-US', { month: 'short' }),
            monthLong: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            weekday: now.toLocaleDateString('en-US', { weekday: 'short' }),
            dayNum: now.getDate()
        };
    }

    render() {
        ensureCalendarStyles();
        const id = this.config.id;
        const w = this.config.w || 2;
        const h = this.config.h || 2;
        const now = new Date();
        const { monthShort, monthLong, weekday, dayNum } = this.getDateParts(now);
        const upcoming = this.getUpcomingEvents();
        const nextEv = upcoming[0];

        if (w === 1 && h === 1) {
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-1x1">
                        <span class="cal-month-tag">${monthShort}</span>
                        <span class="cal-day-num">${dayNum}</span>
                        <span class="cal-weekday">${weekday}</span>
                        ${nextEv ? `<span class="cal-event-pill">${this.getDaysLeftLabel(nextEv.date)}</span>` : ''}
                    </div>
                </div>
            `;
        }

        if (h === 1) {
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-compact-row">
                        <div class="cal-compact-date">
                            <span class="cal-day-num" style="font-size:22px;">${dayNum}</span>
                            <div style="display:flex; flex-direction:column;">
                                <span class="cal-month-tag">${monthShort}</span>
                                <span class="cal-weekday">${weekday}</span>
                            </div>
                        </div>
                        <div class="cal-compact-next">
                            ${nextEv ? `
                                <span class="cal-next-title">${nextEv.title}</span>
                                <span class="cal-next-cd">${this.getDaysLeftLabel(nextEv.date)}</span>
                            ` : `<span class="cal-weekday">Tap to add event</span>`}
                        </div>
                    </div>
                </div>
            `;
        }

        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const eventDays = new Set(
            (this.config.events || [])
                .filter(e => e.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
                .map(e => parseInt(e.date.slice(8, 10), 10))
        );

        let cellsHtml = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="cal-mini-dow">${d}</div>`).join('');
        for (let i = 0; i < firstDay; i++) cellsHtml += `<div></div>`;
        for (let d = 1; d <= daysInMonth; d++) {
            const isToday = d === dayNum;
            const hasEv = eventDays.has(d);
            cellsHtml += `<div class="cal-mini-cell ${isToday ? 'today' : ''} ${hasEv ? 'has-event' : ''}">${d}</div>`;
        }

        return `
            <div class="cal-w-box" id="cal-box-${id}">
                <div class="cal-exp-head">
                    <span class="cal-exp-title">${monthLong}</span>
                    <span class="cal-event-pill" style="margin:0;">${upcoming.length} upcoming</span>
                </div>
                <div class="cal-mini-grid">${cellsHtml}</div>
                <div class="cal-events-list">
                    ${upcoming.length > 0 ? upcoming.slice(0, 2).map(ev => `
                        <div class="cal-ev-row">
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${ev.title}</span>
                            <span class="cal-next-cd" style="flex-shrink:0;">${this.getDaysLeftLabel(ev.date)}</span>
                        </div>
                    `).join('') : `<div class="cal-weekday" style="text-align:center; padding:4px 0;">Tap to view calendar & add events</div>`}
                </div>
            </div>
        `;
    }

    postRender(el) {
        const box = el.querySelector('.cal-w-box');
        if (box) {
            box.addEventListener('click', e => {
                if (document.body.classList.contains('edit-mode')) return;
                e.stopPropagation();
                this.openCalendarModal();
            });
        }
    }

    openCalendarModal() {
        const existing = document.querySelector('.cal-modal-overlay');
        if (existing) existing.remove();

        const events = Array.isArray(this.config.events) ? [...this.config.events] : [];
        const todayStr = new Date().toISOString().slice(0, 10);

        const modal = document.createElement('div');
        modal.className = 'cal-modal-overlay';

        const renderModalContent = () => {
            const sorted = [...events].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
            const isJalali = this.config.calendarType === 'jalali';
            modal.innerHTML = `
                <div class="cal-modal-card">
                    <div class="cal-modal-head">
                        <span>Calendar & Events</span>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <button type="button" id="cal-toggle-type" style="background:rgba(59,130,246,0.16); border:1px solid rgba(59,130,246,0.35); color:#60a5fa; border-radius:8px; padding:3px 8px; font-size:10.5px; font-weight:700; cursor:pointer;">${isJalali ? 'شمسی (Jalali)' : 'Gregorian'}</button>
                            <button type="button" class="cal-modal-close">&times;</button>
                        </div>
                    </div>
                    <div class="cal-form-row" style="flex-wrap:wrap;">
                        <input type="text" class="cal-input" id="cal-ev-title" dir="auto" placeholder="Event title..." style="min-width:140px;">
                        <input type="date" class="cal-input" id="cal-ev-date" value="${todayStr}" style="max-width:125px;">
                        <input type="time" class="cal-input" id="cal-ev-time" value="09:00" style="max-width:95px;">
                        <button type="button" class="cal-add-btn" id="cal-ev-add">Add</button>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;">
                        ${sorted.length > 0 ? sorted.map((ev, idx) => `
                            <div class="cal-ev-row" style="padding:7px 10px; font-size:12px;">
                                <div style="display:flex; flex-direction:column; gap:2px; min-width:0;">
                                    <span style="font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${ev.title}</span>
                                    <span style="font-size:10px; color:var(--text-secondary);">${ev.date}${ev.time ? ' • ' + ev.time : ''} • ${this.getDaysLeftLabel(ev.date)}</span>
                                </div>
                                <button type="button" class="cal-ev-del" data-idx="${idx}">&times;</button>
                            </div>
                        `).join('') : `<div style="text-align:center; padding:14px; font-size:12px; color:var(--text-secondary);">No events yet. Add one above!</div>`}
                    </div>
                </div>
            `;

            modal.querySelector('.cal-modal-close').addEventListener('click', () => modal.remove());
            modal.querySelector('#cal-toggle-type').addEventListener('click', () => {
                const nextType = this.config.calendarType === 'jalali' ? 'gregorian' : 'jalali';
                this.config.calendarType = nextType;
                this.updateConfig({ calendarType: nextType }, true);
                renderModalContent();
            });
            modal.querySelector('#cal-ev-add').addEventListener('click', () => {
                const title = modal.querySelector('#cal-ev-title').value.trim();
                const date = modal.querySelector('#cal-ev-date').value;
                const time = modal.querySelector('#cal-ev-time').value;
                if (!title || !date) return;
                events.push({ id: Date.now(), title, date, time });
                this.updateConfig({ events }, true);
                renderModalContent();
            });
            modal.querySelectorAll('.cal-ev-del').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = parseInt(btn.getAttribute('data-idx'), 10);
                    const target = sorted[idx];
                    const realIdx = events.findIndex(e => e === target);
                    if (realIdx !== -1) events.splice(realIdx, 1);
                    this.updateConfig({ events }, true);
                    renderModalContent();
                });
            });
        };

        modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
        renderModalContent();
        document.body.appendChild(modal);
    }
}

if (window.WidgetGlobals) {
    window.WidgetGlobals.register(CalendarWidget);
}
