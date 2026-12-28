import { BaseWidget } from '../base.js';

/* ==========================================================================
   Exact Gregorian <-> Solar Hijri (Jalali / Shamsi) Converter
   Standard arithmetic Jalaali algorithm using integer truncation (div/mod)
   Verified leap-year accurate (33-year / 2820-year breaks)
   ========================================================================== */
const JALALI_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
export const JALALI_MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const JALALI_WEEKDAYS_SHORT_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const JALALI_WEEKDAYS_LONG_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
const GREG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const GREG_WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const EVENT_CATEGORIES = {
    general: { label: 'عمومی', labelEn: 'General', color: '#38bdf8' },
    work: { label: 'کاری', labelEn: 'Work', color: '#818cf8' },
    personal: { label: 'شخصی', labelEn: 'Personal', color: '#10b981' },
    urgent: { label: 'مهم', labelEn: 'Important', color: '#f43f5e' }
};

const NOTIFIED_LOG_KEY = 'progrid_cal_notified_v1';

function div(a, b) {
    return ~~(a / b);
}

function mod(a, b) {
    return a - ~~(a / b) * b;
}

export function jalCal(jy) {
    const bl = JALALI_BREAKS.length;
    const gy = jy + 621;
    let leapJ = -14;
    let jp = JALALI_BREAKS[0];
    let jm, jump, n;

    if (jy < jp || jy >= JALALI_BREAKS[bl - 1]) {
        throw new Error(`Invalid Jalaali year ${jy}`);
    }

    for (let i = 1; i < bl; i += 1) {
        jm = JALALI_BREAKS[i];
        jump = jm - jp;
        if (jy < jm) break;
        leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
        jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;

    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    let leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;

    return { leap, gy, march };
}

function g2d(gy, gm, gd) {
    let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
        + div(153 * mod(gm + 9, 12) + 2, 5)
        + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
}

function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy, gm, gd };
}

function j2d(jy, jm, jd) {
    const r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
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
            jm = 1 + div(k, 31);
            jd = mod(k, 31) + 1;
            return { jy, jm, jd };
        }
        k -= 186;
    } else {
        jy -= 1;
        k += 179;
        if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30);
    jd = mod(k, 30) + 1;
    return { jy, jm, jd };
}

export function toJalaali(gy, gm, gd) {
    return d2j(g2d(gy, gm, gd));
}

export function toGregorian(jy, jm, jd) {
    return d2g(j2d(jy, jm, jd));
}

export function jalaaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return jalCal(jy).leap === 0 ? 30 : 29;
}

export function formatIso(gy, gm, gd) {
    return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
}

export function parseTimeToMinutes(timeStr) {
    if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) return null;
    const [h, m] = timeStr.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
}

export function eventMatchesDate(ev, targetIso, calendarType = 'gregorian') {
    if (!ev || !ev.date || !targetIso) return false;
    if (ev.date === targetIso) return true;
    const repeat = ev.repeat || 'none';
    if (repeat === 'none' || targetIso < ev.date) return false;

    const [ey, em, ed] = ev.date.split('-').map(Number);
    const [ty, tm, td] = targetIso.split('-').map(Number);

    if (repeat === 'weekly') {
        const d1 = new Date(ey, em - 1, ed);
        const d2 = new Date(ty, tm - 1, td);
        const diffDays = Math.round((d2 - d1) / 86400000);
        return diffDays >= 0 && diffDays % 7 === 0;
    }
    if (repeat === 'monthly') {
        if (calendarType === 'jalali') {
            const ej = toJalaali(ey, em, ed);
            const tj = toJalaali(ty, tm, td);
            return ej.jd === tj.jd;
        }
        return ed === td;
    }
    if (repeat === 'yearly') {
        if (calendarType === 'jalali') {
            const ej = toJalaali(ey, em, ed);
            const tj = toJalaali(ty, tm, td);
            return ej.jm === tj.jm && ej.jd === tj.jd;
        }
        return em === tm && ed === td;
    }
    return false;
}

const CALENDAR_STYLES_CSS = `
    .cal-w-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 9px 11px; display: flex; flex-direction: column;
        justify-content: space-between; overflow: hidden; position: relative;
        user-select: none; cursor: pointer; gap: 5px;
    }
    .cal-1x1 {
        flex: 1; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 2px; min-height: 0;
    }
    .cal-month-tag {
        font-size: 10.5px; font-weight: 800; letter-spacing: 0.1px; color: #f43f5e;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }
    .cal-day-num {
        font-size: 27px; font-weight: 800; line-height: 1;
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
        padding: 1.5px 7px; border-radius: 999px;
        background: rgba(56, 189, 248, 0.16); color: #38bdf8;
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        flex-shrink: 0;
    }
    body.light-mode .cal-event-pill { color: #0284c7; background: rgba(2, 132, 199, 0.12); }

    /* Compact Horizontal (h=1, w>=2) */
    .cal-compact-row {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        gap: 10px; min-height: 0; min-width: 0;
    }
    .cal-compact-date { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .cal-compact-next {
        flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-end;
        justify-content: center; gap: 2px; text-align: right;
    }
    .cal-next-title {
        font-size: 11px; font-weight: 700; color: var(--text-primary);
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .cal-next-cd { font-size: 9.5px; font-weight: 700; color: #38bdf8; white-space: nowrap; }
    body.light-mode .cal-next-cd { color: #0284c7; }

    /* Vertical Agenda Card (w=1, h>=2) */
    .cal-vert-top {
        display: flex; flex-direction: column; align-items: center; text-align: center;
        padding-bottom: 5px; border-bottom: 1px solid var(--panel-border); flex-shrink: 0; gap: 1px;
    }
    .cal-vert-list {
        flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 4px;
        overflow-y: auto; scrollbar-width: none;
    }
    .cal-vert-list::-webkit-scrollbar { display: none; }
    .cal-vert-chip {
        display: flex; flex-direction: column; gap: 1px; padding: 4px 6px;
        border-radius: 7px; background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--panel-border); flex-shrink: 0;
    }
    body.light-mode .cal-vert-chip { background: rgba(15, 23, 42, 0.04); }
    .cal-vert-day-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 3px 5px; border-radius: 6px; font-size: 9.5px; font-weight: 600;
        color: var(--text-secondary); background: rgba(255, 255, 255, 0.03);
    }
    .cal-vert-day-row.today {
        background: rgba(56, 189, 248, 0.22); color: #38bdf8; font-weight: 700;
    }

    /* Expanded Widget Grid (w>=2, h>=2) */
    .cal-exp-head {
        display: flex; align-items: center; justify-content: space-between;
        flex-shrink: 0; gap: 6px;
    }
    .cal-exp-title {
        font-size: 12px; font-weight: 800; color: var(--text-primary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cal-split-wrap {
        flex: 1; min-height: 0; display: grid;
        grid-template-columns: 1.25fr 0.9fr; gap: 10px; align-items: stretch;
    }
    .cal-split-left {
        display: flex; flex-direction: column; min-height: 0; min-width: 0; gap: 4px;
    }
    .cal-split-right {
        display: flex; flex-direction: column; min-height: 0; min-width: 0; gap: 5px;
        padding-left: 9px; border-left: 1px solid var(--panel-border);
    }
    .cal-split-today-box {
        display: flex; flex-direction: column; gap: 2px; flex-shrink: 0;
        padding-bottom: 5px; border-bottom: 1px solid var(--panel-border);
    }
    .cal-mini-grid {
        display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
        grid-template-rows: auto repeat(var(--cal-weeks, 5), minmax(0, 1fr));
        gap: 2px; text-align: center; font-size: 9.5px;
        flex: 1; min-height: 0; align-items: stretch;
    }
    .cal-w-box.cal-tall .cal-mini-grid { font-size: 10.5px; gap: 3px; }
    .cal-mini-dow {
        font-size: 8.5px; font-weight: 700; color: var(--text-secondary); opacity: 0.72;
        display: flex; align-items: center; justify-content: center;
    }
    .cal-mini-dow.holiday { color: #f43f5e; opacity: 0.9; }
    .cal-mini-cell {
        border-radius: 6px; font-weight: 600; color: var(--text-primary);
        position: relative; display: flex; align-items: center; justify-content: center;
        min-height: 0; transition: background 0.12s;
    }
    .cal-mini-cell:hover { background: rgba(255, 255, 255, 0.08); }
    body.light-mode .cal-mini-cell:hover { background: rgba(15, 23, 42, 0.06); }
    .cal-mini-cell.holiday { color: #fb7185; }
    body.light-mode .cal-mini-cell.holiday { color: #e11d48; }
    .cal-mini-cell.today {
        background: #3b82f6; color: #fff !important; font-weight: 800;
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.35);
    }
    .cal-mini-cell.has-event::after {
        content: ''; position: absolute; bottom: 1.5px; left: 50%; transform: translateX(-50%);
        width: 3.5px; height: 3.5px; border-radius: 50%; background: var(--ev-dot-color, #f59e0b);
    }
    .cal-mini-cell.today.has-event::after { background: #fde047; }
    .cal-events-list {
        flex: 0 1 auto; display: flex; flex-direction: column; gap: 3px;
        overflow-y: auto; min-height: 0; scrollbar-width: none;
    }
    .cal-events-list::-webkit-scrollbar { display: none; }
    .cal-split-right .cal-events-list { flex: 1; }
    .cal-ev-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 4px 7px; border-radius: 8px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.07);
        border-left: 3px solid var(--ev-cat-color, #38bdf8);
        font-size: 10px; gap: 6px; flex-shrink: 0;
    }
    body.light-mode .cal-ev-row {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
        border-left: 3px solid var(--ev-cat-color, #38bdf8);
    }
    .cal-empty-note {
        font-size: 9.5px; color: var(--text-secondary); opacity: 0.65;
        text-align: center; padding: 4px 2px;
    }

    /* Pro Calendar Modal App */
    .cal-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(5, 10, 20, 0.78);
        display: flex; align-items: center; justify-content: center;
        padding: 14px; animation: calModalFade 0.1s ease-out;
    }
    @keyframes calModalFade { from { opacity: 0; } to { opacity: 1; } }
    .cal-modal-card {
        width: 100%; max-width: 540px; max-height: 92vh; overflow-y: auto;
        scrollbar-width: none;
        background: rgba(17, 22, 36, 0.98);
        border: 1px solid rgba(255, 255, 255, 0.13);
        border-radius: 24px; padding: 18px;
        box-shadow: 0 24px 56px rgba(0, 0, 0, 0.65);
        color: #f8fafc; display: flex; flex-direction: column; gap: 12px;
        contain: layout style;
    }
    .cal-modal-card::-webkit-scrollbar { display: none; }
    body.light-mode .cal-modal-card {
        background: rgba(248, 250, 252, 0.98);
        border-color: rgba(15, 23, 42, 0.12);
        color: #0f172a;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.2);
    }
    .cal-modal-head {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
        flex-wrap: wrap;
    }
    .cal-modal-title {
        font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;
    }
    .cal-modal-pill-btn {
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12);
        color: inherit; border-radius: 9px; padding: 4px 10px;
        font-size: 11px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px; transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease, transform 0.15s ease;
    }
    body.light-mode .cal-modal-pill-btn {
        background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.12);
    }
    .cal-modal-pill-btn:hover { background: rgba(56, 189, 248, 0.18); border-color: rgba(56, 189, 248, 0.4); }
    .cal-modal-pill-btn.active {
        background: rgba(16, 185, 129, 0.18); border-color: rgba(16, 185, 129, 0.45); color: #10b981;
    }
    .cal-modal-close {
        background: rgba(148, 163, 184, 0.16); border: none; color: inherit;
        width: 28px; height: 28px; border-radius: 50%; font-size: 16px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
    }
    .cal-nav-bar {
        display: flex; align-items: center; justify-content: space-between;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 13px; padding: 6px 8px;
    }
    body.light-mode .cal-nav-bar {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }
    .cal-nav-btn {
        background: rgba(255, 255, 255, 0.07); border: none; color: inherit;
        width: 30px; height: 28px; border-radius: 8px; font-size: 13px; font-weight: 700;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    body.light-mode .cal-nav-btn { background: rgba(15, 23, 42, 0.06); }
    .cal-nav-btn:hover { background: rgba(56, 189, 248, 0.25); }
    .cal-nav-label-btn {
        background: transparent; border: none; color: inherit;
        font-size: 14px; font-weight: 800; cursor: pointer; padding: 4px 10px;
        border-radius: 8px; display: inline-flex; align-items: center; gap: 6px;
    }
    .cal-nav-label-btn:hover { background: rgba(255, 255, 255, 0.07); }
    .cal-month-picker {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px; padding: 10px; border-radius: 14px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.09);
    }
    body.light-mode .cal-month-picker {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.09);
    }
    .cal-mp-item {
        padding: 7px 4px; border-radius: 9px; border: 1px solid transparent;
        background: rgba(255, 255, 255, 0.04); color: inherit;
        font-size: 11px; font-weight: 700; cursor: pointer; text-align: center;
    }
    body.light-mode .cal-mp-item { background: rgba(15, 23, 42, 0.04); }
    .cal-mp-item.active { background: #3b82f6; color: #fff; }
    .cal-full-grid {
        display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px;
        text-align: center;
    }
    .cal-full-dow {
        font-size: 10.5px; font-weight: 700; color: var(--text-secondary, #94a3b8);
        padding: 3px 0;
    }
    .cal-full-dow.holiday { color: #f43f5e; }
    .cal-full-cell {
        min-height: 44px; padding: 4px 2px; border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.05);
        background: rgba(255, 255, 255, 0.03); color: inherit;
        cursor: pointer; display: flex; flex-direction: column;
        align-items: center; justify-content: space-between;
        position: relative; transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, opacity 0.14s ease, transform 0.14s ease;
    }
    body.light-mode .cal-full-cell {
        background: rgba(15, 23, 42, 0.03); border-color: rgba(15, 23, 42, 0.06);
    }
    .cal-full-cell:hover { background: rgba(56, 189, 248, 0.14); border-color: rgba(56, 189, 248, 0.3); }
    .cal-full-cell.selected {
        border-color: #38bdf8; background: rgba(56, 189, 248, 0.18);
        box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.4) inset;
    }
    .cal-full-cell.today {
        background: linear-gradient(135deg, #3b82f6, #2563eb);
        color: #ffffff; font-weight: 800; border-color: transparent;
    }
    .cal-full-cell.holiday:not(.today) .cal-cell-main { color: #fb7185; }
    body.light-mode .cal-full-cell.holiday:not(.today) .cal-cell-main { color: #e11d48; }
    .cal-cell-main { font-size: 13px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .cal-cell-sub { font-size: 8.5px; opacity: 0.55; line-height: 1; font-variant-numeric: tabular-nums; }
    .cal-cell-dots { display: flex; align-items: center; gap: 2px; min-height: 5px; }
    .cal-cell-dot { width: 4px; height: 4px; border-radius: 50%; }

    .cal-composer-box {
        padding: 9px 10px; border-radius: 14px;
        background: rgba(255, 255, 255, 0.035); border: 1px solid rgba(255, 255, 255, 0.08);
        display: flex; flex-direction: column; gap: 6px;
    }
    body.light-mode .cal-composer-box {
        background: rgba(15, 23, 42, 0.035); border-color: rgba(15, 23, 42, 0.08);
    }
    .cal-form-row { display: flex; gap: 5px; flex-wrap: nowrap; align-items: center; min-width: 0; }
    .cal-input {
        flex: 1; min-width: 0; padding: 6px 9px; border-radius: 9px;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14);
        color: inherit; font-size: 11.5px; outline: none; box-sizing: border-box;
    }
    body.light-mode .cal-input {
        background: rgba(255, 255, 255, 0.9); border-color: rgba(15, 23, 42, 0.14);
    }
    .cal-input:focus { border-color: #38bdf8; }
    .cal-cat-dots { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .cal-cat-btn {
        width: 15px; height: 15px; border-radius: 50%; border: 2px solid transparent;
        cursor: pointer; transition: transform 0.12s; padding: 0; flex-shrink: 0;
    }
    .cal-cat-btn.active { border-color: #fff; transform: scale(1.15); box-shadow: 0 0 0 1px rgba(0,0,0,0.4); }
    .cal-add-btn {
        padding: 6px 11px; border-radius: 9px; background: #3b82f6; color: #fff;
        border: none; font-size: 11px; font-weight: 700; cursor: pointer;
        white-space: nowrap; flex-shrink: 0;
    }
    .cal-add-btn:hover { background: #2563eb; }
    @media (max-width: 440px) {
        .cal-composer-box { padding: 8px; gap: 5px; }
        .cal-input { padding: 5px 7px; font-size: 11px !important; }
        .cal-cat-btn { width: 13px; height: 13px; }
        .cal-cat-dots { gap: 3px; }
        .cal-add-btn { padding: 5px 9px; font-size: 10.5px; }
    }
    .cal-tabs-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .cal-tab-group { display: inline-flex; gap: 4px; }
    .cal-tab-btn {
        padding: 4px 10px; border-radius: 8px; border: 1px solid transparent;
        background: transparent; color: var(--text-secondary, #94a3b8);
        font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .cal-tab-btn.active {
        background: rgba(56, 189, 248, 0.16); color: #38bdf8;
        border-color: rgba(56, 189, 248, 0.3);
    }
    .cal-cd-badge {
        display: inline-flex; align-items: center; flex-shrink: 0;
        padding: 2.5px 8px; border-radius: 999px; font-size: 10px; font-weight: 700;
        background: rgba(56, 189, 248, 0.14); color: #38bdf8;
        border: 1px solid rgba(56, 189, 248, 0.28); white-space: nowrap;
        font-variant-numeric: tabular-nums;
    }
    .cal-cd-badge.soon {
        background: rgba(245, 158, 11, 0.16); color: #fbbf24;
        border-color: rgba(245, 158, 11, 0.32);
    }
    body.light-mode .cal-cd-badge {
        background: rgba(2, 132, 199, 0.1); color: #0284c7;
        border-color: rgba(2, 132, 199, 0.24);
    }
    body.light-mode .cal-cd-badge.soon {
        background: rgba(217, 119, 6, 0.12); color: #b45309;
        border-color: rgba(217, 119, 6, 0.26);
    }
    .cal-ev-del {
        background: none; border: none; color: #f43f5e; cursor: pointer;
        font-size: 16px; font-weight: 700; padding: 0 5px;
    }
`;

function ensureCalendarStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('calendar-widget-css')) {
        const style = document.createElement('style');
        style.id = 'calendar-widget-css';
        style.textContent = CALENDAR_STYLES_CSS;
        document.head.appendChild(style);
    }
}

function loadNotifiedLog() {
    if (typeof localStorage === 'undefined') return {};
    try {
        const raw = localStorage.getItem(NOTIFIED_LOG_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveNotifiedLog(log) {
    if (typeof localStorage === 'undefined') return;
    try {
        const keys = Object.keys(log);
        if (keys.length > 80) {
            keys.slice(0, keys.length - 60).forEach(k => delete log[k]);
        }
        localStorage.setItem(NOTIFIED_LOG_KEY, JSON.stringify(log));
    } catch {}
}

async function dispatchSystemNotification(title, body, tag = 'prospace-cal') {
    if (typeof window !== 'undefined' && window.showToast) {
        window.showToast(`📅 ${title}${body ? ' — ' + body : ''}`);
    }

    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return false;
    }

    const opts = {
        body: body || '',
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag,
        renotify: true,
        data: { url: './' }
    };

    try {
        if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, opts);
                return true;
            }
        }
    } catch {}

    try {
        new Notification(title, opts);
        return true;
    } catch {
        return false;
    }
}

const activeCalendarInstances = new Set();

function ensureGlobalReminderLoop() {
    if (typeof window === 'undefined') return;
    if (window.__progridCalReminderLoop) return;
    const tick = () => {
        activeCalendarInstances.forEach(inst => {
            try { inst.checkDueReminders(); } catch {}
        });
    };
    window.__progridCalReminderLoop = setInterval(tick, 20000);
    if (typeof window.__progridCalReminderLoop?.unref === 'function') {
        window.__progridCalReminderLoop.unref();
    }

    if (typeof document !== 'undefined') {
        window.__progridCalVisHandler = () => {
            if (document.visibilityState === 'visible') {
                activeCalendarInstances.forEach(inst => {
                    try { inst.checkDueReminders(); } catch {}
                });
            }
        };
        document.addEventListener('visibilitychange', window.__progridCalVisHandler);
    }

    // Expose cleanup for app.js beforeunload / pagehide
    window.__progridCalCleanup = () => {
        if (window.__progridCalReminderLoop) {
            clearInterval(window.__progridCalReminderLoop);
            window.__progridCalReminderLoop = null;
        }
        if (window.__progridCalVisHandler) {
            document.removeEventListener('visibilitychange', window.__progridCalVisHandler);
            window.__progridCalVisHandler = null;
        }
        activeCalendarInstances.clear();
    };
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
            version: '2.2.7',
            downloads: '1.2k',
            description: 'Accurate Solar Hijri (Shamsi) & Gregorian calendar app with dual-date grid, recurring events, and smart same-day & timed notifications.',
            defaultConfig: {
                events: [],
                calendarType: 'gregorian',
                remindersEnabled: true,
                bg: '#ffffff'
            }
        };
    }

    constructor(config) {
        super(config);
        activeCalendarInstances.add(this);
        ensureGlobalReminderLoop();
    }

    getTodayDateObj() {
        return new Date();
    }

    formatIsoForDisplay(iso) {
        const [gy, gm, gd] = iso.split('-').map(Number);
        if (this.config.calendarType === 'jalali') {
            const j = toJalaali(gy, gm, gd);
            return `${j.jd} ${JALALI_MONTHS_FA[j.jm - 1]} ${j.jy}`;
        }
        return `${GREG_MONTHS[gm - 1].slice(0, 3)} ${gd}, ${gy}`;
    }

    getUpcomingEvents(sourceEvents = null, options = {}) {
        const { includeToday = true, anchorIso = null } = options || {};
        const events = Array.isArray(sourceEvents)
            ? sourceEvents
            : (Array.isArray(this.config.events) ? this.config.events : []);
        if (events.length === 0) return [];
        const calType = this.config.calendarType || 'gregorian';
        let baseDate = this.getTodayDateObj();
        if (anchorIso && /^\d{4}-\d{2}-\d{2}$/.test(anchorIso)) {
            const [ay, am, ad] = anchorIso.split('-').map(Number);
            baseDate = new Date(ay, am - 1, ad);
        }
        const expanded = [];
        const seenKeys = new Set();
        const startOffset = includeToday ? 0 : 1;

        for (let offset = startOffset; offset < 60; offset++) {
            const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset);
            const iso = formatIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
            for (const ev of events) {
                if (eventMatchesDate(ev, iso, calType)) {
                    const uniq = `${ev.id}::${iso}`;
                    if (!seenKeys.has(uniq)) {
                        seenKeys.add(uniq);
                        expanded.push({ ...ev, occurrenceDate: iso });
                    }
                }
            }
        }

        const cutoff = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 59);
        const cutoffIso = formatIso(cutoff.getFullYear(), cutoff.getMonth() + 1, cutoff.getDate());
        const futureOneOff = events
            .filter(ev => (ev.repeat || 'none') === 'none' && ev.date && ev.date > cutoffIso)
            .map(ev => ({ ...ev, occurrenceDate: ev.date }));

        const merged = [...expanded, ...futureOneOff];
        merged.sort((a, b) => (a.occurrenceDate + (a.time || '')).localeCompare(b.occurrenceDate + (b.time || '')));
        return merged;
    }

    getDaysDiff(targetIso, anchorIso = null) {
        if (!targetIso || typeof targetIso !== 'string') return 0;
        const [ty, tm, td] = targetIso.split('-').map(Number);
        if (!ty || !tm || !td) return 0;
        let ay, am, ad;
        if (anchorIso && typeof anchorIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(anchorIso)) {
            [ay, am, ad] = anchorIso.split('-').map(Number);
        } else {
            const now = this.getTodayDateObj();
            ay = now.getFullYear();
            am = now.getMonth() + 1;
            ad = now.getDate();
        }
        return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(ay, am - 1, ad)) / 86400000);
    }

    getDaysLeftLabel(dateStr, anchorIso = null) {
        const isJalali = this.config.calendarType === 'jalali';
        const diff = this.getDaysDiff(dateStr, anchorIso);
        const now = this.getTodayDateObj();
        const todayIso = formatIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const anchoredToToday = !anchorIso || anchorIso === todayIso;
        if (diff === 0) return isJalali ? 'امروز' : 'Today';
        if (diff === 1 && anchoredToToday) return isJalali ? 'فردا' : 'Tomorrow';
        if (diff < 0) return isJalali ? `${Math.abs(diff)} روز پیش` : `${Math.abs(diff)}d ago`;
        return isJalali ? `${diff} روز دیگر` : `In ${diff}d`;
    }

    getTodayInfo() {
        const now = this.getTodayDateObj();
        const gy = now.getFullYear();
        const gm = now.getMonth() + 1;
        const gd = now.getDate();
        const isJalali = this.config.calendarType === 'jalali';
        const j = toJalaali(gy, gm, gd);
        const dow = now.getDay();

        if (isJalali) {
            const weekdayLong = JALALI_WEEKDAYS_LONG_FA[dow];
            const gregShort = `${GREG_MONTHS[gm - 1].slice(0, 3)} ${gd}`;
            return {
                isJalali: true,
                year: j.jy,
                month: j.jm,
                day: j.jd,
                monthShort: JALALI_MONTHS_FA[j.jm - 1],
                monthLong: `${JALALI_MONTHS_FA[j.jm - 1]} ${j.jy}`,
                weekday: weekdayLong,
                weekdayLong,
                secondaryShort: gregShort,
                todayIso: formatIso(gy, gm, gd)
            };
        }
        return {
            isJalali: false,
            year: gy,
            month: gm,
            day: gd,
            monthShort: GREG_MONTHS[gm - 1].slice(0, 3),
            monthLong: `${GREG_MONTHS[gm - 1]} ${gy}`,
            weekday: now.toLocaleDateString('en-US', { weekday: 'short' }),
            weekdayLong: now.toLocaleDateString('en-US', { weekday: 'long' }),
            secondaryShort: `${j.jd} ${JALALI_MONTHS_FA[j.jm - 1]} ${j.jy}`,
            todayIso: formatIso(gy, gm, gd)
        };
    }

    buildMonthCells(year, month, isJalali) {
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        const calType = isJalali ? 'jalali' : 'gregorian';
        const now = this.getTodayDateObj();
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
                const dow = new Date(g.gy, g.gm - 1, g.gd).getDay();
                const dayEvents = events.filter(ev => eventMatchesDate(ev, iso, calType));
                cells.push({
                    day: d,
                    subDay: `${g.gd} ${GREG_MONTHS[g.gm - 1].slice(0, 3)}`,
                    iso,
                    isToday: iso === todayIso,
                    isHoliday: dow === 5, // Friday
                    dayEvents,
                    hasEvent: dayEvents.length > 0
                });
            }
        } else {
            const totalDays = new Date(year, month, 0).getDate();
            const startOffset = new Date(year, month - 1, 1).getDay(); // Sunday = 0
            for (let i = 0; i < startOffset; i++) cells.push(null);
            for (let d = 1; d <= totalDays; d++) {
                const iso = formatIso(year, month, d);
                const dow = new Date(year, month - 1, d).getDay();
                const dayEvents = events.filter(ev => eventMatchesDate(ev, iso, calType));
                cells.push({
                    day: d,
                    subDay: '',
                    iso,
                    isToday: iso === todayIso,
                    isHoliday: dow === 0 || dow === 6,
                    dayEvents,
                    hasEvent: dayEvents.length > 0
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
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        const calType = isJalali ? 'jalali' : 'gregorian';
        const days = [];
        const base = this.getTodayDateObj();
        for (let i = 0; i < count; i++) {
            const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
            const iso = formatIso(d.getFullYear(), d.getMonth() + 1, d.getDate());
            let dayNum = d.getDate();
            let wd = d.toLocaleDateString('en-US', { weekday: 'short' });
            if (isJalali) {
                dayNum = toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate()).jd;
                wd = JALALI_WEEKDAYS_LONG_FA[d.getDay()];
            }
            const hasEvent = events.some(ev => eventMatchesDate(ev, iso, calType));
            days.push({ iso, dayNum, wd, isToday: i === 0, hasEvent });
        }
        return days;
    }

    getCategoryColor(cat) {
        return (EVENT_CATEGORIES[cat] || EVENT_CATEGORIES.general).color;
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
                        <span class="cal-month-tag" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthShort} ${info.year}</span>
                        <span class="cal-day-num">${info.day}</span>
                        <span class="cal-weekday">${info.weekday}</span>
                        ${nextEv ? `<span class="cal-event-pill">${this.getDaysLeftLabel(nextEv.occurrenceDate)}</span>` : ''}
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
                                <span class="cal-month-tag" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthLong}</span>
                                <span class="cal-weekday">${w >= 3 ? info.weekdayLong : info.weekday}</span>
                            </div>
                        </div>
                        <div class="cal-compact-next">
                            ${rightEvents.length > 0 ? rightEvents.map(ev => `
                                <div style="display:flex; align-items:center; justify-content:flex-end; gap:5px; max-width:100%; min-width:0;">
                                    <span class="cal-next-title" dir="auto">${this.escapeHtml(ev.title)}</span>
                                    <span class="cal-next-cd">${this.getDaysLeftLabel(ev.occurrenceDate)}</span>
                                </div>
                            `).join('') : `
                                <span class="cal-next-title" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthLong}</span>
                                <span class="cal-subdate">${info.secondaryShort}</span>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }

        // Tall narrow column (1x2, 1x3, 1x4)
        if (w === 1) {
            const maxEvents = h >= 4 ? 6 : (h === 3 ? 4 : 2);
            const vertEvents = upcoming.slice(0, maxEvents);
            const dayPreview = vertEvents.length === 0
                ? this.buildUpcomingDaysPreview(h >= 3 ? 4 : 3, info.isJalali)
                : [];
            return `
                <div class="cal-w-box" id="cal-box-${id}">
                    <div class="cal-vert-top">
                        <span class="cal-month-tag" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthLong}</span>
                        <span class="cal-day-num" style="font-size:${h >= 3 ? 28 : 24}px;">${info.day}</span>
                        <span class="cal-weekday">${info.weekday}</span>
                        ${h >= 3 ? `<span class="cal-subdate">${info.secondaryShort}</span>` : ''}
                    </div>
                    <div class="cal-vert-list">
                        ${vertEvents.length > 0 ? vertEvents.map(ev => `
                            <div class="cal-vert-chip" style="border-left:2.5px solid ${this.getCategoryColor(ev.category)};">
                                <span dir="auto" style="font-size:10px; font-weight:700; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${this.escapeHtml(ev.title)}</span>
                                <span class="cal-next-cd" style="font-size:8.5px;">${this.getDaysLeftLabel(ev.occurrenceDate)}${ev.time ? ' • ' + ev.time : ''}</span>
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
        const cellsHtml = dows.map((d, idx) => {
            const isFriCol = info.isJalali ? idx === 6 : (idx === 0 || idx === 6);
            return `<div class="cal-mini-dow ${isFriCol ? 'holiday' : ''}">${d}</div>`;
        }).join('') +
            cells.map(c => {
                if (!c) return '<div></div>';
                const dotColor = c.dayEvents[0] ? this.getCategoryColor(c.dayEvents[0].category) : '#f59e0b';
                return `<div class="cal-mini-cell ${c.isToday ? 'today' : ''} ${c.isHoliday ? 'holiday' : ''} ${c.hasEvent ? 'has-event' : ''}" style="--ev-dot-color:${dotColor};" data-iso="${c.iso}">${c.day}</div>`;
            }).join('');

        // Wide split view (3x2, 4x2, 3x3, 4x3, 4x4)
        if (w >= 3) {
            const maxSplitEvents = h >= 4 ? 7 : (h === 3 ? 5 : 3);
            const splitEvents = upcoming.slice(0, maxSplitEvents);
            return `
                <div class="cal-w-box ${h >= 3 ? 'cal-tall' : ''}" id="cal-box-${id}">
                    <div class="cal-split-wrap">
                        <div class="cal-split-left">
                            <div class="cal-exp-head">
                                <span class="cal-exp-title" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthLong}</span>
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
                                    <div class="cal-ev-row" style="--ev-cat-color:${this.getCategoryColor(ev.category)};">
                                        <span dir="auto" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${this.escapeHtml(ev.title)}</span>
                                        <span class="cal-next-cd" style="flex-shrink:0;">${this.getDaysLeftLabel(ev.occurrenceDate)}</span>
                                    </div>
                                `).join('') : `<div class="cal-empty-note">${info.isJalali ? 'رویدادی ثبت نشده' : 'No upcoming events'}</div>`}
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
                    <span class="cal-exp-title" dir="${info.isJalali ? 'rtl' : 'ltr'}">${info.monthLong}</span>
                    <span class="cal-subdate">${info.year}</span>
                </div>
                <div class="cal-mini-grid" style="--cal-weeks:${weekCount};" ${info.isJalali ? 'dir="rtl"' : ''}>${cellsHtml}</div>
                ${showFooterList ? `
                    <div class="cal-events-list" style="max-height:${h >= 4 ? 112 : (h === 3 ? 64 : 26)}px;">
                        ${bottomEvents.length > 0 ? bottomEvents.map(ev => `
                            <div class="cal-ev-row" style="--ev-cat-color:${this.getCategoryColor(ev.category)};">
                                <span dir="auto" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${this.escapeHtml(ev.title)}</span>
                                <span class="cal-next-cd" style="flex-shrink:0;">${this.getDaysLeftLabel(ev.occurrenceDate)}</span>
                            </div>
                        `).join('') : `<div class="cal-empty-note">${info.isJalali ? 'رویدادی ثبت نشده' : 'No upcoming events'}</div>`}
                    </div>
                ` : ''}
            </div>
        `;
    }

    onDestroy() {
        activeCalendarInstances.delete(this);
    }

    postRender(el) {
        activeCalendarInstances.add(this);
        const box = el.querySelector('.cal-w-box');
        if (box) {
            box.addEventListener('click', e => {
                if (document.body.classList.contains('edit-mode') || window.isEditMode) return;
                e.stopPropagation();
                const cell = e.target.closest('[data-iso]');
                const targetIso = cell ? cell.getAttribute('data-iso') : null;
                this.openCalendarModal(targetIso);
            });
        }
        this.checkDueReminders();
    }

    async checkDueReminders() {
        if (this.config.remindersEnabled === false) return { digestSent: false, timedSent: 0 };
        const events = Array.isArray(this.config.events) ? this.config.events : [];
        if (events.length === 0) return { digestSent: false, timedSent: 0 };

        const calType = this.config.calendarType || 'gregorian';
        const now = this.getTodayDateObj();
        const todayIso = formatIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const nowMin = now.getHours() * 60 + now.getMinutes();

        const todayEvents = events.filter(ev => eventMatchesDate(ev, todayIso, calType));
        if (todayEvents.length === 0) return { digestSent: false, timedSent: 0 };

        const log = loadNotifiedLog();
        let changed = false;
        let digestSent = false;
        let timedSent = 0;

        // 1. Same-day schedule digest (fires once per day as soon as user uses ProSpace that day)
        const digestKey = `digest:${this.config.id}:${todayIso}`;
        if (!log[digestKey]) {
            log[digestKey] = Date.now();
            changed = true;
            digestSent = true;
            const summaryTitle = calType === 'jalali'
                ? `یادآور امروز (${todayEvents.length} رویداد)`
                : `Today's Schedule (${todayEvents.length} event${todayEvents.length > 1 ? 's' : ''})`;
            const preview = todayEvents
                .slice(0, 3)
                .map(ev => `${ev.title}${ev.time ? ` (${ev.time})` : ''}`)
                .join(' • ');
            await dispatchSystemNotification(summaryTitle, preview, `cal-digest-${todayIso}`);
        }

        // 2. Timed event alarms (honors remindBefore lead minutes + 2-minute catch-up window)
        for (const ev of todayEvents) {
            const evMin = parseTimeToMinutes(ev.time);
            if (evMin === null) continue;
            const leadMin = Number(ev.remindBefore) || 0;
            const triggerMin = evMin - leadMin;
            if (nowMin >= triggerMin && nowMin <= triggerMin + 2) {
                const evKey = `timed:${ev.id}:${todayIso}:${leadMin}`;
                if (!log[evKey]) {
                    log[evKey] = Date.now();
                    changed = true;
                    timedSent += 1;
                    const title = calType === 'jalali'
                        ? `یادآور: ${ev.title}`
                        : `Reminder: ${ev.title}`;
                    const body = leadMin > 0
                        ? (calType === 'jalali' ? `${leadMin} دقیقه تا ساعت ${ev.time}` : `Starts in ${leadMin}m at ${ev.time}`)
                        : (calType === 'jalali' ? `زمان رویداد: ${ev.time}` : `Scheduled now (${ev.time})`);
                    await dispatchSystemNotification(title, body, `cal-ev-${ev.id}-${todayIso}`);
                }
            }
        }

        if (changed) saveNotifiedLog(log);
        return { digestSent, timedSent };
    }

    openCalendarModal(initialSelectedIso = null) {
        const existing = document.querySelector('.cal-modal-overlay');
        if (existing) existing.remove();

        const events = Array.isArray(this.config.events) ? [...this.config.events] : [];
        let info = this.getTodayInfo();
        let selectedIso = initialSelectedIso || info.todayIso;

        const initG = selectedIso.split('-').map(Number);
        let viewYear = info.isJalali ? toJalaali(initG[0], initG[1], initG[2]).jy : initG[0];
        let viewMonth = info.isJalali ? toJalaali(initG[0], initG[1], initG[2]).jm : initG[1];

        let showMonthPicker = false;
        let activeTab = 'day'; // 'day' | 'upcoming'
        let selectedCategory = 'general';

        const modal = document.createElement('div');
        modal.className = 'cal-modal-overlay';

        const addHandler = () => {
            const titleInput = modal.querySelector('#cal-ev-title');
            const title = titleInput?.value.trim();
            const time = modal.querySelector('#cal-ev-time')?.value || '';
            const remindBefore = parseInt(modal.querySelector('#cal-ev-remind')?.value || '0', 10);
            const repeat = modal.querySelector('#cal-ev-repeat')?.value || 'none';
            if (!title) return;
            events.push({
                id: Date.now(),
                title,
                date: selectedIso,
                time,
                remindBefore,
                category: selectedCategory,
                repeat
            });
            this.config.events = [...events];
            this.updateConfig({ events: this.config.events }, true);
            this.checkDueReminders();
            activeTab = 'day';
            renderModalContent();
        };

        const renderModalContent = () => {
            const isJalali = this.config.calendarType === 'jalali';
            const monthNames = isJalali ? JALALI_MONTHS_FA : GREG_MONTHS;
            const monthLabel = `${monthNames[viewMonth - 1]} ${viewYear}`;
            const dows = isJalali ? JALALI_WEEKDAYS_SHORT_FA : GREG_WEEKDAYS_SHORT;
            const cells = this.buildMonthCells(viewYear, viewMonth, isJalali);

            const calType = isJalali ? 'jalali' : 'gregorian';
            const dayEvents = events
                .filter(e => eventMatchesDate(e, selectedIso, calType))
                .map(e => ({ ...e, occurrenceDate: selectedIso }))
                .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

            const upcomingEvents = this.getUpcomingEvents(events, { includeToday: false, anchorIso: selectedIso });
            const listEvents = activeTab === 'day' ? dayEvents : upcomingEvents;

            const [selGy, selGm, selGd] = selectedIso.split('-').map(Number);
            const selJ = toJalaali(selGy, selGm, selGd);
            const selDow = new Date(selGy, selGm - 1, selGd).getDay();
            const dualDateLabel = isJalali
                ? `${JALALI_WEEKDAYS_LONG_FA[selDow]}، ${selJ.jd} ${JALALI_MONTHS_FA[selJ.jm - 1]} ${selJ.jy} • ${GREG_MONTHS[selGm - 1].slice(0, 3)} ${selGd}, ${selGy}`
                : `${GREG_MONTHS[selGm - 1].slice(0, 3)} ${selGd}, ${selGy} • ${selJ.jd} ${JALALI_MONTHS_FA[selJ.jm - 1]} ${selJ.jy}`;

            const notifSupported = typeof Notification !== 'undefined';
            const notifGranted = notifSupported && Notification.permission === 'granted' && this.config.remindersEnabled !== false;
            const notifLabel = !notifSupported
                ? 'Toast Alerts'
                : (notifGranted
                    ? (isJalali ? 'اعلان فعال' : 'Notifs On')
                    : (isJalali ? 'فعال‌سازی اعلان' : 'Enable Notifs'));

            modal.innerHTML = `
                <div class="cal-modal-card">
                    <div class="cal-modal-head">
                        <div style="display:flex; flex-direction:column; gap:3px; min-width:0;">
                            <div class="cal-modal-title">
                                <span>${isJalali ? 'تقویم هوشمند' : 'Calendar Pro'}</span>
                                <button type="button" class="cal-modal-pill-btn" id="cal-jump-today">${isJalali ? 'امروز' : 'Today'}</button>
                            </div>
                            <span dir="auto" style="font-size:11px; color:var(--text-secondary, #94a3b8);">${dualDateLabel}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                            <button type="button" class="cal-modal-pill-btn ${notifGranted ? 'active' : ''}" id="cal-enable-notif" title="Enable / Test Calendar Notifications">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                                <span>${notifLabel}</span>
                            </button>
                            <button type="button" class="cal-modal-pill-btn" id="cal-toggle-type">${isJalali ? 'هجری شمسی' : 'Gregorian'}</button>
                            <button type="button" class="cal-modal-close">&times;</button>
                        </div>
                    </div>

                    <div class="cal-nav-bar">
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="cal-nav-btn" id="cal-prev-year" title="Previous Year">&laquo;</button>
                            <button type="button" class="cal-nav-btn" id="cal-prev-month" title="Previous Month">&lsaquo;</button>
                        </div>
                        <button type="button" class="cal-nav-label-btn" id="cal-toggle-month-picker" title="Quick jump to Month & Year">
                            <span>${monthLabel}</span>
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="cal-nav-btn" id="cal-next-month" title="Next Month">&rsaquo;</button>
                            <button type="button" class="cal-nav-btn" id="cal-next-year" title="Next Year">&raquo;</button>
                        </div>
                    </div>

                    ${showMonthPicker ? `
                        <div class="cal-month-picker" ${isJalali ? 'dir="rtl"' : ''}>
                            ${monthNames.map((mName, idx) => `
                                <button type="button" class="cal-mp-item ${viewMonth === idx + 1 ? 'active' : ''}" data-month="${idx + 1}">${isJalali ? mName : mName.slice(0, 3)}</button>
                            `).join('')}
                        </div>
                    ` : ''}

                    <div class="cal-full-grid" ${isJalali ? 'dir="rtl"' : ''}>
                        ${dows.map((d, idx) => {
                            const isFri = isJalali ? idx === 6 : (idx === 0 || idx === 6);
                            return `<div class="cal-full-dow ${isFri ? 'holiday' : ''}">${d}</div>`;
                        }).join('')}
                        ${cells.map(c => c ? `
                            <button type="button" class="cal-full-cell ${c.isToday ? 'today' : ''} ${c.isHoliday ? 'holiday' : ''} ${c.iso === selectedIso ? 'selected' : ''}" data-iso="${c.iso}">
                                <span class="cal-cell-main">${c.day}</span>
                                ${c.subDay ? `<span class="cal-cell-sub">${c.subDay}</span>` : ''}
                                <span class="cal-cell-dots">
                                    ${c.dayEvents.slice(0, 3).map(ev => `<span class="cal-cell-dot" style="background:${c.isToday ? '#fde047' : this.getCategoryColor(ev.category)};"></span>`).join('')}
                                </span>
                            </button>
                        ` : '<div></div>').join('')}
                    </div>

                    <div class="cal-composer-box">
                        <div class="cal-form-row">
                            <input type="text" class="cal-input" id="cal-ev-title" dir="auto" placeholder="${isJalali ? `افزودن یادآور برای ${selJ.jd} ${JALALI_MONTHS_FA[selJ.jm - 1]}...` : `Add event on ${selectedIso}...`}">
                            <input type="time" class="cal-input" id="cal-ev-time" value="09:00" style="width:76px; flex:0 0 76px; padding-left:4px; padding-right:4px;">
                        </div>
                        <div class="cal-form-row" style="justify-content:space-between;">
                            <div style="display:flex; align-items:center; gap:4px; flex:1; min-width:0; overflow:hidden;">
                                <select class="cal-input" id="cal-ev-remind" style="padding:4px 5px; font-size:10.5px; flex:0 1 auto; max-width:96px;">
                                    <option value="0">${isJalali ? 'سر ساعت' : 'At time'}</option>
                                    <option value="10">${isJalali ? '۱۰د قبل' : '10m before'}</option>
                                    <option value="30">${isJalali ? '۳۰د قبل' : '30m before'}</option>
                                    <option value="60">${isJalali ? '۱س قبل' : '1h before'}</option>
                                </select>
                                <select class="cal-input" id="cal-ev-repeat" style="padding:4px 5px; font-size:10.5px; flex:0 0 auto;">
                                    <option value="none">${isJalali ? 'یک‌بار' : 'Once'}</option>
                                    <option value="weekly">${isJalali ? 'هفتگی' : 'Weekly'}</option>
                                    <option value="monthly">${isJalali ? 'ماهانه' : 'Monthly'}</option>
                                    <option value="yearly">${isJalali ? 'سالانه' : 'Yearly'}</option>
                                </select>
                                <div class="cal-cat-dots" title="Category Color">
                                    ${Object.entries(EVENT_CATEGORIES).map(([key, cat]) => `
                                        <button type="button" class="cal-cat-btn ${selectedCategory === key ? 'active' : ''}" data-cat="${key}" style="background:${cat.color};" title="${isJalali ? cat.label : cat.labelEn}"></button>
                                    `).join('')}
                                </div>
                            </div>
                            <button type="button" class="cal-add-btn" id="cal-ev-add">${isJalali ? '+ ثبت' : '+ Add'}</button>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:7px; max-height:175px; overflow-y:auto;">
                        <div class="cal-tabs-row">
                            <div class="cal-tab-group">
                                <button type="button" class="cal-tab-btn ${activeTab === 'day' ? 'active' : ''}" data-tab="day">
                                    ${isJalali ? `رویدادهای روز (${dayEvents.length})` : `Selected Day (${dayEvents.length})`}
                                </button>
                                <button type="button" class="cal-tab-btn ${activeTab === 'upcoming' ? 'active' : ''}" data-tab="upcoming">
                                    ${isJalali ? `آینده (${upcomingEvents.length})` : `Upcoming (${upcomingEvents.length})`}
                                </button>
                            </div>
                        </div>
                        ${listEvents.length > 0 ? listEvents.map(ev => {
                            const evDate = ev.occurrenceDate || ev.date;
                            const nowObj = this.getTodayDateObj();
                            const todayIso = formatIso(nowObj.getFullYear(), nowObj.getMonth() + 1, nowObj.getDate());
                            const refIso = activeTab === 'upcoming' ? selectedIso : todayIso;
                            const diffDays = this.getDaysDiff(evDate, refIso);
                            const anchoredToToday = refIso === todayIso;
                            let cdText;
                            if (diffDays === 1 && anchoredToToday) {
                                cdText = isJalali ? 'فردا (۱ روز دیگر)' : 'Tomorrow (1d)';
                            } else {
                                cdText = this.getDaysLeftLabel(evDate, refIso);
                                if (activeTab === 'upcoming' && !anchoredToToday && evDate === todayIso) {
                                    cdText = isJalali ? `${cdText} • امروز` : `${cdText} • Today`;
                                }
                            }
                            const isSoon = (anchoredToToday && diffDays <= 1 && diffDays >= 0) || evDate === todayIso;
                            return `
                            <div class="cal-ev-row" ${isJalali ? 'dir="rtl"' : 'dir="ltr"'} style="--ev-cat-color:${this.getCategoryColor(ev.category)}; padding:8px 10px; font-size:12px;">
                                <div style="display:flex; flex-direction:column; gap:2px; min-width:0; flex:1;">
                                    <span dir="auto" style="font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${this.escapeHtml(ev.title)}</span>
                                    <span dir="${isJalali ? 'rtl' : 'ltr'}" style="font-size:10px; color:var(--text-secondary, #94a3b8);">
                                        ${this.formatIsoForDisplay(evDate)}${ev.time ? ` • <bdi dir="ltr">${ev.time}</bdi>` : ''}${ev.repeat && ev.repeat !== 'none' ? ` • ↻ ${ev.repeat}` : ''}
                                    </span>
                                </div>
                                <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                                    <span class="cal-cd-badge ${isSoon ? 'soon' : ''}">${cdText}</span>
                                    <button type="button" class="cal-ev-del" data-id="${ev.id}" title="Delete">&times;</button>
                                </div>
                            </div>
                        `;
                        }).join('') : `<div style="text-align:center; padding:12px; font-size:11.5px; color:var(--text-secondary, #94a3b8);">${activeTab === 'upcoming' ? (isJalali ? 'رویدادی در آینده ثبت نشده است.' : 'No upcoming events scheduled.') : (isJalali ? 'برای این تاریخ رویدادی ثبت نشده است.' : 'No events scheduled here yet.')}</div>`}
                    </div>
                </div>
            `;

        };

        modal.addEventListener('keydown', e => {
            if (e.key === 'Enter' && e.target?.id === 'cal-ev-title') {
                e.preventDefault();
                addHandler();
            }
        });

        modal.addEventListener('click', async e => {
            if (e.target === modal || e.target.closest('.cal-modal-close')) {
                modal.remove();
                return;
            }
            const t = e.target;
            if (t.closest('#cal-jump-today')) {
                info = this.getTodayInfo();
                viewYear = info.year;
                viewMonth = info.month;
                selectedIso = info.todayIso;
                showMonthPicker = false;
                renderModalContent();
                return;
            }
            if (t.closest('#cal-toggle-type')) {
                const nextType = this.config.calendarType === 'jalali' ? 'gregorian' : 'jalali';
                this.config.calendarType = nextType;
                this.updateConfig({ calendarType: nextType }, true);
                info = this.getTodayInfo();
                const [sy, sm, sd] = selectedIso.split('-').map(Number);
                if (nextType === 'jalali') {
                    const j = toJalaali(sy, sm, sd);
                    viewYear = j.jy;
                    viewMonth = j.jm;
                } else {
                    viewYear = sy;
                    viewMonth = sm;
                }
                showMonthPicker = false;
                renderModalContent();
                return;
            }
            if (t.closest('#cal-enable-notif')) {
                const isJalali = this.config.calendarType === 'jalali';
                this.config.remindersEnabled = true;
                this.updateConfig({ remindersEnabled: true }, true);
                if (typeof Notification !== 'undefined') {
                    const perm = Notification.permission === 'granted'
                        ? 'granted'
                        : await Notification.requestPermission();
                    if (perm === 'granted') {
                        await dispatchSystemNotification(
                            isJalali ? 'یادآور تقویم فعال شد' : 'Calendar Reminders Active',
                            isJalali ? 'رویدادهای روز به صورت خودکار یادآوری می‌شوند.' : 'Same-day & timed event alerts are now enabled.',
                            'cal-test-ok'
                        );
                    } else if (window.showToast) {
                        window.showToast(isJalali ? 'مجوز اعلان مرورگر داده نشد (اعلان درون‌برنامه فعال است)' : 'Browser permission denied — in-app toast alerts stay active');
                    }
                }
                renderModalContent();
                return;
            }
            if (t.closest('#cal-toggle-month-picker')) {
                showMonthPicker = !showMonthPicker;
                renderModalContent();
                return;
            }
            const mpBtn = t.closest('.cal-mp-item');
            if (mpBtn) {
                viewMonth = parseInt(mpBtn.getAttribute('data-month'), 10);
                showMonthPicker = false;
                renderModalContent();
                return;
            }
            if (t.closest('#cal-prev-year')) { viewYear -= 1; renderModalContent(); return; }
            if (t.closest('#cal-next-year')) { viewYear += 1; renderModalContent(); return; }
            if (t.closest('#cal-prev-month')) {
                viewMonth -= 1;
                if (viewMonth < 1) { viewMonth = 12; viewYear -= 1; }
                renderModalContent();
                return;
            }
            if (t.closest('#cal-next-month')) {
                viewMonth += 1;
                if (viewMonth > 12) { viewMonth = 1; viewYear += 1; }
                renderModalContent();
                return;
            }
            const cellBtn = t.closest('.cal-full-cell');
            if (cellBtn) {
                selectedIso = cellBtn.getAttribute('data-iso');
                activeTab = 'day';
                renderModalContent();
                return;
            }
            const catBtn = t.closest('.cal-cat-btn');
            if (catBtn) {
                selectedCategory = catBtn.getAttribute('data-cat') || 'general';
                modal.querySelectorAll('.cal-cat-btn').forEach(b => b.classList.toggle('active', b === catBtn));
                return;
            }
            const tabBtn = t.closest('.cal-tab-btn');
            if (tabBtn) {
                activeTab = tabBtn.getAttribute('data-tab') || 'day';
                renderModalContent();
                return;
            }
            if (t.closest('#cal-ev-add')) {
                addHandler();
                return;
            }
            const delBtn = t.closest('.cal-ev-del');
            if (delBtn) {
                const targetId = parseInt(delBtn.getAttribute('data-id'), 10);
                const idx = events.findIndex(ev => ev.id === targetId);
                if (idx !== -1) events.splice(idx, 1);
                this.config.events = [...events];
                this.updateConfig({ events: this.config.events }, true);
                renderModalContent();
            }
        });

        renderModalContent();
        document.body.appendChild(modal);
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(CalendarWidget);
}
