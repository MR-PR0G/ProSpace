import { BaseWidget } from '../base.js';

/* ==========================================================================
   Accurate Gregorian <-> Solar Hijri (Jalali / Shamsi) Converter
   Standard astronomical/arithmetic Jalaali algorithm (leap-year accurate)
   ========================================================================== */
const JALALI_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const JALALI_MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const JALALI_WEEKDAYS_SHORT_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const GREG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const GREG_WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function jalCal(jy) {
    let bl = JALALI_BREAKS.length;
    let gy = jy + 621;
    let leapJ = -14;
    let jp = JALALI_BREAKS[0];
    let jm, jump, leap, leapG, march, n, i;

    for (i = 1; i < bl; i += 1) {
        jm = JALALI_BREAKS[i];
        jump = jm - jp;
        if (jy < jm) break;
        leapJ = leapJ + Math.floor(jump / 33) * 8 + Math.floor((jump % 33) / 4);
        jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + Math.floor(n / 33) * 8 + Math.floor(((n % 33) + 3) / 4);
    if ((jump % 33) === 4 && jump - n === 4) leapJ += 1;
    leapG = Math.floor(gy / 4) - Math.floor(((Math.floor(gy / 100) + 1) * 3) / 4) - 150;
    march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + Math.floor((jump + 4) / 33) * 33;
    leap = ((((n + 1) % 33) - 1) % 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march };
}

function g2d(gy, gm, gd) {
    let d = Math.floor(((gy + Math.floor((gm - 8) / 6) + 100100) * 1461) / 4)
        + Math.floor((153 * ((gm + 9) % 12) + 2) / 5)
        + gd - 34840408;
    d = d - Math.floor((Math.floor((gy + 100100 + Math.floor((gm - 8) / 6)) / 100) * 3) / 4) + 752;
    return d;
}

function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + Math.floor((Math.floor((4 * jdn + 183187720) / 146097) * 3) / 4) * 4 - 3908;
    const i = Math.floor(((j % 1461)) / 4) * 5 + 308;
    const gd = Math.floor(((i % 153)) / 5) + 1;
    const gm = (Math.floor(i / 153) % 12) + 1;
    const gy = Math.floor(j / 1461) - 100100 + Math.floor((8 - gm) / 6);
    return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
    const r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - Math.floor(jm / 7) * (jm - 7) + jd - 1;
}

function d2j(jdn) {
    const gy = d2g(jdn).gy;
    let jy = gy - 621;
    const r = jalCal(jy);
    const jdn1f = g2d(gy, 3, r.march);
    let k = jdn - jdn1f;
    let jm, jd;
    if (k >= 0) {
        if (k <= 185) {
            jm = 1 + Math.floor(k / 31);
            jd = (k % 31) + 1;
            return { jy, jm, jd };
        }
        k -= 186;
    } else {
        jy -= 1;
        k += 179;
        if (r.leap === 1) k += 1;
    }
    jm = 7 + Math.floor(k / 30);
    jd = (k % 30) + 1;
    return { jy, jm, jd };
}

function toJalaali(gy, gm, gd) {
    return d2j(g2d(gy, gm, gd));
}

function toGregorian(jy, jm, jd) {
    return d2g(j2d(jy, jm, jd));
}

function jalaaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return jalCal(jy).leap === 0 ? 30 : 29;
}

function formatIso(gy, gm, gd) {
    return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
}

const CALENDAR_STYLES_CSS = `
    .cal-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 8px 10px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none; cursor: pointer; gap: 4px;
    }
    .cal-1x1 {
        flex: 1; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 1px;
        min-height: 0;
    }
    .cal-month-tag {
        font-size: 10px; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.5px; color: #ef4444;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }
    .cal-day-num {
        font-size: 26px; font-weight: 800; line-height: 1.05;
        color: var(--text-primary); font-variant-numeric: tabular-nums;
    }
    .cal-weekday {
        font-size: 10px; font-weight: 600; color: var(--text-secondary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }
    .cal-subdate {
        font-size: 9px; font-weight: 600; color: var(--text-secondary); opacity: 0.78;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }
    .cal-event-pill {
        margin-top: 2px; font-size: 9px; font-weight: 700;
        padding: 1.5px 6px; border-radius: 999px;
        background: rgba(59, 130, 246, 0.18); color: #60a5fa;
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        flex-shrink: 0;
    }
    body.light-mode .cal-event-pill { color: #2563eb; }

    /* Compact Horizontal (h=1, w>=2) */
    .cal-compact-row {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        gap: 10px; min-height: 0; min-width: 0;
    }
    .cal-compact-date {
        display: flex; align-items: center; gap: 8px; flex-shrink: 0;
    }
    .cal-compact-next {
        flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-end;
        justify-content: center; gap: 2px; text-align: right;
    }
    .cal-next-title {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .cal-next-cd {
        font-size: 9.5px; font-weight: 700; color: #60a5fa; white-space: nowrap;
    }
    body.light-mode .cal-next-cd { color: #2563eb; }

    /* Vertical Agenda Card (w=1, h>=2) */
    .cal-vert-top {
        display: flex; flex-direction: column; align-items: center; text-align: center;
        padding-bottom: 5px; border-bottom: 1px solid var(--panel-border); flex-shrink: 0; gap: 1px;
    }
    .cal-vert-list {
        flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 4px;
        overflow-y: auto; justify-content: flex-start;
    }
    .cal-vert-chip {
        display: flex; flex-direction: column; gap: 1px; padding: 4px 6px;
        border-radius: 7px; background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--panel-border); flex-shrink: 0;
    }
    body.light-mode .cal-vert-chip { background: rgba(0, 0, 0, 0.04); }
    .cal-vert-day-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 3px 5px; border-radius: 6px; font-size: 9.5px; font-weight: 600;
        color: var(--text-secondary); background: rgba(255, 255, 255, 0.03);
    }
    .cal-vert-day-row.today {
        background: rgba(59, 130, 246, 0.22); color: #60a5fa; font-weight: 700;
    }

    /* Expanded Widget Grid (w>=2, h>=2) */
    .cal-exp-head {
        display: flex; align-items: center; justify-content: space-between;
        flex-shrink: 0; gap: 6px;
    }
    .cal-exp-title {
        font-size: 11.5px; font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cal-split-wrap {
        flex: 1; min-height: 0; display: grid;
        grid-template-columns: 1.25fr 0.85fr; gap: 10px; align-items: stretch;
    }
    .cal-split-left {
        display: flex; flex-direction: column; min-height: 0; min-width: 0; gap: 4px;
    }
    .cal-split-right {
        display: flex; flex-direction: column; min-height: 0; min-width: 0; gap: 5px;
        padding-left: 9px; border-left: 1px solid var(--panel-border);
    }
    .cal-split-today-box {
        display: flex; flex-direction: column; gap: 1px; flex-shrink: 0;
        padding-bottom: 4px; border-bottom: 1px solid var(--panel-border);
    }
    .cal-mini-grid {
        display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
        grid-template-rows: auto repeat(var(--cal-weeks, 5), minmax(0, 1fr));
        gap: 2px; text-align: center; font-size: 9.5px;
        flex: 1; min-height: 0; align-items: stretch;
    }
    .cal-w-box.cal-tall .cal-mini-grid {
        font-size: 10.5px; gap: 3px;
    }
    .cal-mini-dow {
        font-size: 8.5px; font-weight: 700; color: var(--text-secondary); opacity: 0.72;
        display: flex; align-items: center; justify-content: center;
    }
    .cal-mini-cell {
        border-radius: 6px; font-weight: 600;
        color: var(--text-primary); position: relative;
        display: flex; align-items: center; justify-content: center;
        min-height: 0; transition: background 0.12s;
    }
    .cal-mini-cell:hover { background: rgba(255, 255, 255, 0.08); }
    .cal-mini-cell.today {
        background: #3b82f6; color: #fff; font-weight: 800;
    }
    .cal-mini-cell.has-event::after {
        content: ''; position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%);
        width: 3.5px; height: 3.5px; border-radius: 50%; background: #f59e0b;
    }
    .cal-mini-cell.today.has-event::after { background: #fde047; }
    .cal-events-list {
        flex: 0 1 auto; display: flex; flex-direction: column; gap: 3px;
        overflow-y: auto; min-height: 0;
    }
    .cal-split-right .cal-events-list {
        flex: 1;
    }
    .cal-ev-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 3.5px 6px; border-radius: 7px;
        background: rgba(0, 0, 0, 0.16); border: 1px solid var(--panel-border);
        font-size: 10px; gap: 6px; flex-shrink: 0;
    }
    body.light-mode .cal-ev-row { background: rgba(0, 0, 0, 0.04); }
    .cal-empty-note {
        font-size: 9.5px; color: var(--text-secondary); opacity: 0.65;
        text-align: center; padding: 4px 2px;
    }

    /* Full Calendar App Modal */
    .cal-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(6, 8, 14, 0.7);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center;
        padding: 14px; animation: calModalFade 0.18s ease-out;
    }
    @keyframes calModalFade { from { opacity: 0; } to { opacity: 1; } }
    .cal-modal-card {
        width: 100%; max-width: 420px; max-height: 90vh; overflow-y: auto;
        background: rgba(18, 22, 32, 0.97);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 22px; padding: 18px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
        color: var(--text-primary); display: flex; flex-direction: column; gap: 12px;
    }
    body.light-mode .cal-modal-card {
        background: rgba(255, 255, 255, 0.98);
        border-color: rgba(0, 0, 0, 0.12);
    }
    .cal-modal-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .cal-modal-title {
        font-size: 15px; font-weight: 800; display: flex; align-items: center; gap: 6px;
    }
    .cal-modal-close {
        background: rgba(255,255,255,0.08); border: none; color: var(--text-secondary);
        width: 28px; height: 28px; border-radius: 50%; font-size: 17px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
    }
    .cal-modal-close:hover { background: rgba(255,255,255,0.16); color: var(--text-primary); }
    .cal-nav-bar {
        display: flex; align-items: center; justify-content: space-between;
        background: rgba(255, 255, 255, 0.04); border: 1px solid var(--panel-border);
        border-radius: 12px; padding: 6px 8px;
    }
    body.light-mode .cal-nav-bar { background: rgba(0, 0, 0, 0.035); }
    .cal-nav-btn {
        background: rgba(255, 255, 255, 0.07); border: none; color: var(--text-primary);
        width: 28px; height: 28px; border-radius: 8px; font-size: 13px; font-weight: 700;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .cal-nav-btn:hover { background: rgba(59, 130, 246, 0.25); }
    .cal-nav-label {
        font-size: 13.5px; font-weight: 800; text-align: center;
    }
    .cal-full-grid {
        display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;
        text-align: center;
    }
    .cal-full-dow {
        font-size: 10.5px; font-weight: 700; color: var(--text-secondary);
        padding: 4px 0;
    }
    .cal-full-cell {
        height: 36px; border-radius: 10px; border: 1px solid transparent;
        background: rgba(255, 255, 255, 0.03); color: var(--text-primary);
        font-size: 12.5px; font-weight: 600; cursor: pointer;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        position: relative; transition: background 0.14s, border-color 0.14s;
    }
    body.light-mode .cal-full-cell { background: rgba(0, 0, 0, 0.03); }
    .cal-full-cell:hover { background: rgba(59, 130, 246, 0.16); }
    .cal-full-cell.selected {
        border-color: #3b82f6; background: rgba(59, 130, 246, 0.22);
    }
    .cal-full-cell.today {
        background: #3b82f6; color: #ffffff; font-weight: 800;
    }
    .cal-full-cell.has-event::after {
        content: ''; width: 4px; height: 4px; border-radius: 50%;
        background: #f59e0b; position: absolute; bottom: 4px;
    }
    .cal-full-cell.today.has-event::after { background: #fde047; }
    .cal-form-row {
        display: flex; gap: 6px; flex-wrap: wrap;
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
    .cal-add-btn:hover { background: #2563eb; }
    .cal-ev-del {
        background: none; border: none; color: #ef4444; cursor: pointer;
        font-size: 15px; font-weight: 700; padding: 0 5px;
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
            minW: 1, minH: 1, maxW: 4, maxH: 4,
            category: 'productivity',
            author: 'MR Prog',
            version: '2.1.0',
            downloads: '1.2k',
            description: 'Full Solar Hijri (Shamsi) & Gregorian calendar app with day/month/year navigation, events, and reminders.',
            defaultConfig: {
                events: [],
                calendarType: 'gregorian',
                remindersEnabled: true,
                bg: '#ffffff'
            }
        };
    }

    getUpcomingEvents() {
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        const todayStr = formatIso(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
        return events
            .filter(e => e.date >= todayStr)
            .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    }

    getDaysLeftLabel(dateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(dateStr + 'T00:00:00');
        const diff = Math.round((target - today) / 86400000);
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Tomorrow';
        if (diff < 0) return `${Math.abs(diff)}d ago`;
        return `In ${diff}d`;
    }

    getTodayInfo() {
        const now = new Date();
        const gy = now.getFullYear();
        const gm = now.getMonth() + 1;
        const gd = now.getDate();
        const isJalali = this.config.calendarType === 'jalali';

        if (isJalali) {
            const j = toJalaali(gy, gm, gd);
            const weekday = new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(now);
            const weekdayLong = new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(now);
            const gregShort = `${now.toLocaleDateString('en-US', { month: 'short' })} ${gd}`;
            return {
                isJalali: true,
                year: j.jy,
                month: j.jm,
                day: j.jd,
                monthShort: JALALI_MONTHS_FA[j.jm - 1],
                monthLong: `${JALALI_MONTHS_FA[j.jm - 1]} ${j.jy}`,
                weekday,
                weekdayLong,
                secondaryShort: gregShort,
                todayIso: formatIso(gy, gm, gd)
            };
        }
        const j = toJalaali(gy, gm, gd);
        return {
            isJalali: false,
            year: gy,
            month: gm,
            day: gd,
            monthShort: now.toLocaleDateString('en-US', { month: 'short' }),
            monthLong: `${GREG_MONTHS[gm - 1]} ${gy}`,
            weekday: now.toLocaleDateString('en-US', { weekday: 'short' }),
            weekdayLong: now.toLocaleDateString('en-US', { weekday: 'long' }),
            secondaryShort: `${j.jd} ${JALALI_MONTHS_FA[j.jm - 1]}`,
            todayIso: formatIso(gy, gm, gd)
        };
    }

    buildMonthCells(year, month, isJalali) {
        const eventSet = new Set((this.config.events || []).map(e => e.date));
        const now = new Date();
        const todayIso = formatIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const cells = [];

        if (isJalali) {
            const totalDays = jalaaliMonthLength(year, month);
            const firstG = toGregorian(year, month, 1);
            const firstDow = new Date(firstG.gy, firstG.gm - 1, firstG.gd).getDay();
            const startOffset = (firstDow + 1) % 7; // Saturday = 0
            for (let i = 0; i < startOffset; i++) cells.push(null);
            for (let d = 1; d <= totalDays; d++) {
                const g = toGregorian(year, month, d);
                const iso = formatIso(g.gy, g.gm, g.gd);
                cells.push({
                    day: d,
                    iso,
                    isToday: iso === todayIso,
                    hasEvent: eventSet.has(iso)
                });
            }
        } else {
            const totalDays = new Date(year, month, 0).getDate();
            const startOffset = new Date(year, month - 1, 1).getDay(); // Sunday = 0
            for (let i = 0; i < startOffset; i++) cells.push(null);
            for (let d = 1; d <= totalDays; d++) {
                const iso = formatIso(year, month, d);
                cells.push({
                    day: d,
                    iso,
                    isToday: iso === todayIso,
                    hasEvent: eventSet.has(iso)
                });
            }
        }
        return cells;
    }

    escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch]));
    }

    buildUpcomingDaysPreview(count = 4, isJalali = false) {
        const eventSet = new Set((this.config.events || []).map(e => e.date));
        const days = [];
        const base = new Date();
        for (let i = 0; i < count; i++) {
            const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
            const iso = formatIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
            let dayNum = d.getDate();
            let wd = d.toLocaleDateString('en-US', { weekday: 'short' });
            if (isJalali) {
                dayNum = toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate()).jd;
                wd = new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(d);
            }
            days.push({ iso, dayNum, wd, isToday: i === 0, hasEvent: eventSet.has(iso) });
        }
        return days;
    }

    render() {
        ensureCalendarStyles();
        const id = this.config.id;
        const w = this.config.w || 2;
        const h = this.config.h || 2;
        const info = this.getTodayInfo();
        const upcoming = this.getUpcomingEvents();
        const nextEv = upcoming[0];

        if (w === 1 && h === 1) {
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-1x1">
                        <span class="cal-month-tag">${info.monthShort}</span>
                        <span class="cal-day-num">${info.day}</span>
                        <span class="cal-weekday">${info.weekday}</span>
                        ${nextEv ? `<span class="cal-event-pill">${this.getDaysLeftLabel(nextEv.date)}</span>` : ''}
                    </div>
                </div>
            `;
        }

        if (h === 1) {
            const rightEvents = upcoming.slice(0, w >= 3 ? 2 : 1);
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-compact-row">
                        <div class="cal-compact-date">
                            <span class="cal-day-num" style="font-size:${w >= 3 ? 24 : 22}px;">${info.day}</span>
                            <div style="display:flex; flex-direction:column; min-width:0;">
                                <span class="cal-month-tag">${info.monthShort}</span>
                                <span class="cal-weekday">${w >= 3 ? info.weekdayLong : info.weekday}</span>
                            </div>
                        </div>
                        <div class="cal-compact-next">
                            ${rightEvents.length > 0 ? rightEvents.map(ev => `
                                <div style="display:flex; align-items:center; justify-content:flex-end; gap:5px; max-width:100%; min-width:0;">
                                    <span class="cal-next-title">${this.escapeHtml(ev.title)}</span>
                                    <span class="cal-next-cd">${this.getDaysLeftLabel(ev.date)}</span>
                                </div>
                            `).join('') : `
                                <span class="cal-next-title">${info.monthLong}</span>
                                <span class="cal-subdate">${info.secondaryShort}</span>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }

        // Tall narrow column (1x2, 1x3, 1x4): vertical Day + Events/Agenda
        if (w === 1) {
            const maxEvents = h >= 4 ? 6 : (h === 3 ? 4 : 2);
            const vertEvents = upcoming.slice(0, maxEvents);
            const dayPreview = vertEvents.length === 0
                ? this.buildUpcomingDaysPreview(h >= 3 ? 4 : 3, info.isJalali)
                : [];
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-vert-top">
                        <span class="cal-month-tag">${info.monthShort}</span>
                        <span class="cal-day-num" style="font-size:${h >= 3 ? 28 : 24}px;">${info.day}</span>
                        <span class="cal-weekday">${info.weekday}</span>
                        ${h >= 3 ? `<span class="cal-subdate">${info.secondaryShort}</span>` : ''}
                    </div>
                    <div class="cal-vert-list">
                        ${vertEvents.length > 0 ? vertEvents.map(ev => `
                            <div class="cal-vert-chip">
                                <span style="font-size:10px; font-weight:700; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.escapeHtml(ev.title)}</span>
                                <span class="cal-next-cd" style="font-size:8.5px;">${this.getDaysLeftLabel(ev.date)}${ev.time ? ' • ' + ev.time : ''}</span>
                            </div>
                        `).join('') : dayPreview.map(d => `
                            <div class="cal-vert-day-row ${d.isToday ? 'today' : ''}" data-iso="${d.iso}">
                                <span>${d.wd}</span>
                                <span>${d.dayNum}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        const dows = info.isJalali ? JALALI_WEEKDAYS_SHORT_FA : GREG_WEEKDAYS_SHORT;
        const cells = this.buildMonthCells(info.year, info.month, info.isJalali);
        const weekCount = Math.max(4, Math.ceil(cells.length / 7));
        const cellsHtml = dows.map(d => `<div class="cal-mini-dow">${d}</div>`).join('') +
            cells.map(c => c ? `<div class="cal-mini-cell ${c.isToday ? 'today' : ''} ${c.hasEvent ? 'has-event' : ''}" data-iso="${c.iso}">${c.day}</div>` : `<div></div>`).join('');

        // Wide split view (3x2, 4x2, 3x3, 4x3, 4x4)
        if (w >= 3) {
            const maxSplitEvents = h >= 4 ? 7 : (h === 3 ? 5 : 3);
            const splitEvents = upcoming.slice(0, maxSplitEvents);
            return `
                <div class="cal-w-box ${h >= 3 ? 'cal-tall' : ''}" id="cal-box-${id}">
                    <div class="cal-split-wrap">
                        <div class="cal-split-left">
                            <div class="cal-exp-head">
                                <span class="cal-exp-title">${info.monthLong}</span>
                            </div>
                            <div class="cal-mini-grid" style="--cal-weeks:${weekCount};" ${info.isJalali ? 'dir="rtl"' : ''}>${cellsHtml}</div>
                        </div>
                        <div class="cal-split-right">
                            <div class="cal-split-today-box">
                                <div style="display:flex; align-items:baseline; justify-content:space-between; gap:4px;">
                                    <span class="cal-day-num" style="font-size:${h >= 3 ? 24 : 20}px;">${info.day}</span>
                                    <span class="cal-weekday">${info.weekdayLong}</span>
                                </div>
                                <span class="cal-subdate">${info.secondaryShort}</span>
                            </div>
                            <div class="cal-events-list">
                                ${splitEvents.length > 0 ? splitEvents.map(ev => `
                                    <div class="cal-ev-row">
                                        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${this.escapeHtml(ev.title)}</span>
                                        <span class="cal-next-cd" style="flex-shrink:0;">${this.getDaysLeftLabel(ev.date)}</span>
                                    </div>
                                `).join('') : `<div class="cal-empty-note">No upcoming events</div>`}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // Standard 2-col view (2x2, 2x3, 2x4)
        const showFooterList = h >= 3 || upcoming.length > 0;
        const maxBottomEvents = h >= 4 ? 4 : (h === 3 ? 2 : 1);
        const bottomEvents = upcoming.slice(0, maxBottomEvents);
        return `
            <div class="cal-w-box ${h >= 3 ? 'cal-tall' : ''}" id="cal-box-${id}">
                <div class="cal-exp-head">
                    <span class="cal-exp-title">${info.monthLong}</span>
                    <span class="cal-event-pill" style="margin:0;">${upcoming.length > 0 ? `${upcoming.length} upcoming` : info.secondaryShort}</span>
                </div>
                <div class="cal-mini-grid" style="--cal-weeks:${weekCount};" ${info.isJalali ? 'dir="rtl"' : ''}>${cellsHtml}</div>
                ${showFooterList ? `
                    <div class="cal-events-list" style="max-height:${h >= 4 ? 112 : (h === 3 ? 64 : 26)}px;">
                        ${bottomEvents.length > 0 ? bottomEvents.map(ev => `
                            <div class="cal-ev-row">
                                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${this.escapeHtml(ev.title)}</span>
                                <span class="cal-next-cd" style="flex-shrink:0;">${this.getDaysLeftLabel(ev.date)}</span>
                            </div>
                        `).join('') : `<div class="cal-empty-note">No upcoming events</div>`}
                    </div>
                ` : ''}
            </div>
        `;
    }

    postRender(el) {
        const box = el.querySelector('.cal-w-box');
        if (box) {
            box.addEventListener('click', e => {
                if (document.body.classList.contains('edit-mode')) return;
                e.stopPropagation();
                const cell = e.target.closest('[data-iso]');
                const targetIso = cell ? cell.getAttribute('data-iso') : null;
                this.openCalendarModal(targetIso);
            });
        }
        this.checkDueReminders();
    }

    checkDueReminders() {
        if (this.config.remindersEnabled === false) return;
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        if (events.length === 0) return;
        const now = new Date();
        const todayIso = formatIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const nowHm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const due = events.filter(ev => ev.date === todayIso && ev.time && ev.time === nowHm && !ev._notified);
        if (due.length > 0) {
            due.forEach(ev => {
                ev._notified = true;
                if (window.showToast) window.showToast(`📅 Reminder: ${ev.title} (${ev.time})`);
            });
            this.updateConfig({ events }, false);
        }
    }

    openCalendarModal(initialSelectedIso = null) {
        const existing = document.querySelector('.cal-modal-overlay');
        if (existing) existing.remove();

        const events = Array.isArray(this.config.events) ? [...this.config.events] : [];
        let info = this.getTodayInfo();
        let viewYear = info.year;
        let viewMonth = info.month;
        let selectedIso = initialSelectedIso || info.todayIso;

        const modal = document.createElement('div');
        modal.className = 'cal-modal-overlay';

        const renderModalContent = () => {
            const isJalali = this.config.calendarType === 'jalali';
            const monthLabel = isJalali ? `${JALALI_MONTHS_FA[viewMonth - 1]} ${viewYear}` : `${GREG_MONTHS[viewMonth - 1]} ${viewYear}`;
            const dows = isJalali ? JALALI_WEEKDAYS_SHORT_FA : GREG_WEEKDAYS_SHORT;
            const cells = this.buildMonthCells(viewYear, viewMonth, isJalali);

            const dayEvents = events
                .filter(e => e.date === selectedIso)
                .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
            const displayEvents = dayEvents.length > 0
                ? dayEvents
                : [...events].filter(e => e.date >= info.todayIso).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));

            const [selGy, selGm, selGd] = selectedIso.split('-').map(Number);
            const selJ = toJalaali(selGy, selGm, selGd);
            const dualDateLabel = isJalali
                ? `${selJ.jd} ${JALALI_MONTHS_FA[selJ.jm - 1]} ${selJ.jy} • ${GREG_MONTHS[selGm - 1].slice(0, 3)} ${selGd}, ${selGy}`
                : `${GREG_MONTHS[selGm - 1].slice(0, 3)} ${selGd}, ${selGy} • ${selJ.jd} ${JALALI_MONTHS_FA[selJ.jm - 1]} ${selJ.jy}`;

            modal.innerHTML = `
                <div class="cal-modal-card">
                    <div class="cal-modal-head">
                        <div style="display:flex; flex-direction:column; gap:2px;">
                            <div class="cal-modal-title">
                                <span>Calendar</span>
                                <button type="button" id="cal-jump-today" style="background:rgba(59,130,246,0.16); border:1px solid rgba(59,130,246,0.35); color:#60a5fa; border-radius:8px; padding:2px 8px; font-size:10.5px; font-weight:700; cursor:pointer;">Today</button>
                            </div>
                            <span style="font-size:10.5px; color:var(--text-secondary);">${dualDateLabel}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <button type="button" id="cal-toggle-type" style="background:rgba(255,255,255,0.08); border:1px solid var(--panel-border); color:var(--text-primary); border-radius:8px; padding:4px 9px; font-size:11px; font-weight:700; cursor:pointer;">${isJalali ? 'هجری شمسی' : 'Gregorian'}</button>
                            <button type="button" class="cal-modal-close">&times;</button>
                        </div>
                    </div>

                    <div class="cal-nav-bar">
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="cal-nav-btn" id="cal-prev-year" title="Previous Year">&laquo;</button>
                            <button type="button" class="cal-nav-btn" id="cal-prev-month" title="Previous Month">&lsaquo;</button>
                        </div>
                        <span class="cal-nav-label">${monthLabel}</span>
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="cal-nav-btn" id="cal-next-month" title="Next Month">&rsaquo;</button>
                            <button type="button" class="cal-nav-btn" id="cal-next-year" title="Next Year">&raquo;</button>
                        </div>
                    </div>

                    <div class="cal-full-grid" ${isJalali ? 'dir="rtl"' : ''}>
                        ${dows.map(d => `<div class="cal-full-dow">${d}</div>`).join('')}
                        ${cells.map(c => c ? `
                            <button type="button" class="cal-full-cell ${c.isToday ? 'today' : ''} ${c.iso === selectedIso ? 'selected' : ''} ${c.hasEvent ? 'has-event' : ''}" data-iso="${c.iso}">
                                <span>${c.day}</span>
                            </button>
                        ` : `<div></div>`).join('')}
                    </div>

                    <div class="cal-form-row">
                        <input type="text" class="cal-input" id="cal-ev-title" dir="auto" placeholder="Add event on ${selectedIso}..." style="min-width:135px;">
                        <input type="time" class="cal-input" id="cal-ev-time" value="09:00" style="max-width:95px;">
                        <button type="button" class="cal-add-btn" id="cal-ev-add">Add</button>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:6px; max-height:160px; overflow-y:auto;">
                        <div style="font-size:11px; font-weight:700; color:var(--text-secondary);">
                            ${dayEvents.length > 0 ? `Events on ${selectedIso}` : 'Upcoming Events'}
                        </div>
                        ${displayEvents.length > 0 ? displayEvents.map(ev => `
                            <div class="cal-ev-row" style="padding:7px 10px; font-size:12px;">
                                <div style="display:flex; flex-direction:column; gap:2px; min-width:0;">
                                    <span style="font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${this.escapeHtml(ev.title)}</span>
                                    <span style="font-size:10px; color:var(--text-secondary);">${ev.date}${ev.time ? ' • ' + ev.time : ''} • ${this.getDaysLeftLabel(ev.date)}</span>
                                </div>
                                <button type="button" class="cal-ev-del" data-id="${ev.id}">&times;</button>
                            </div>
                        `).join('') : `<div style="text-align:center; padding:10px; font-size:11.5px; color:var(--text-secondary);">No events scheduled. Tap any day to add one!</div>`}
                    </div>
                </div>
            `;

            modal.querySelector('.cal-modal-close').addEventListener('click', () => modal.remove());
            modal.querySelector('#cal-jump-today').addEventListener('click', () => {
                info = this.getTodayInfo();
                viewYear = info.year;
                viewMonth = info.month;
                selectedIso = info.todayIso;
                renderModalContent();
            });
            modal.querySelector('#cal-toggle-type').addEventListener('click', () => {
                const nextType = this.config.calendarType === 'jalali' ? 'gregorian' : 'jalali';
                this.config.calendarType = nextType;
                this.updateConfig({ calendarType: nextType }, true);
                info = this.getTodayInfo();
                viewYear = info.year;
                viewMonth = info.month;
                renderModalContent();
            });
            modal.querySelector('#cal-prev-year').addEventListener('click', () => { viewYear -= 1; renderModalContent(); });
            modal.querySelector('#cal-next-year').addEventListener('click', () => { viewYear += 1; renderModalContent(); });
            modal.querySelector('#cal-prev-month').addEventListener('click', () => {
                viewMonth -= 1;
                if (viewMonth < 1) { viewMonth = 12; viewYear -= 1; }
                renderModalContent();
            });
            modal.querySelector('#cal-next-month').addEventListener('click', () => {
                viewMonth += 1;
                if (viewMonth > 12) { viewMonth = 1; viewYear += 1; }
                renderModalContent();
            });
            modal.querySelectorAll('.cal-full-cell').forEach(cellBtn => {
                cellBtn.addEventListener('click', () => {
                    selectedIso = cellBtn.getAttribute('data-iso');
                    renderModalContent();
                });
            });
            modal.querySelector('#cal-ev-add').addEventListener('click', () => {
                const title = modal.querySelector('#cal-ev-title').value.trim();
                const time = modal.querySelector('#cal-ev-time').value;
                if (!title) return;
                events.push({ id: Date.now(), title, date: selectedIso, time });
                this.updateConfig({ events }, true);
                renderModalContent();
            });
            modal.querySelectorAll('.cal-ev-del').forEach(btn => {
                btn.addEventListener('click', () => {
                    const targetId = parseInt(btn.getAttribute('data-id'), 10);
                    const idx = events.findIndex(e => e.id === targetId);
                    if (idx !== -1) events.splice(idx, 1);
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
