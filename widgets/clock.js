import { BaseWidget } from './base.js';

const CLOCK_STYLES_CSS = `
    .clock-w-container {
        width: 100%; height: 100%;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        padding: 8px 10px; box-sizing: border-box;
        color: var(--text-primary);
        user-select: none;
        text-align: center;
        cursor: pointer;
        transition: opacity 0.16s ease, transform 0.16s ease;
        overflow: hidden;
    }
    .clock-w-container.clock-swap {
        opacity: 0.25;
        transform: scale(0.96);
    }
    .clock-w-time-row {
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: 3px;
    }
    .clock-w-time {
        font-size: 28px;
        font-weight: 700;
        letter-spacing: -0.5px;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 2px 10px rgba(0,0,0,0.28);
    }
    .clock-w-date-big {
        font-size: 16px;
        font-weight: 700;
        letter-spacing: -0.2px;
        line-height: 1.25;
    }
    .clock-w-date-sub {
        font-size: 10.5px;
        font-weight: 600;
        opacity: 0.72;
        margin-top: 2px;
    }
    .clock-w-sec {
        font-size: 14px;
        font-weight: 600;
        opacity: 0.65;
        font-variant-numeric: tabular-nums;
        margin-left: 2px;
    }
    .clock-w-date {
        font-size: 11px;
        font-weight: 500;
        opacity: 0.8;
        margin-top: 4px;
        text-transform: capitalize;
        letter-spacing: 0.2px;
    }
    .clock-w-ampm {
        font-size: 11px;
        font-weight: 700;
        margin-left: 4px;
        opacity: 0.7;
        text-transform: uppercase;
    }
    .clock-w-tz-pill {
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.5px;
        background: rgba(59, 130, 246, 0.18);
        color: #60a5fa;
        border: 1px solid rgba(59, 130, 246, 0.3);
        border-radius: 6px;
        padding: 1px 5px;
        margin-left: 4px;
        white-space: nowrap;
    }
    .clock-w-world-grid {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-rows: minmax(0, 1fr);
        gap: 6px;
        align-items: stretch;
        justify-items: stretch;
        box-sizing: border-box;
    }
    .clock-w-world-item {
        width: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4px 2px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-sizing: border-box;
    }
    .clock-w-world-label {
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.45px;
        opacity: 0.72;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
    }
    .clock-w-world-time {
        font-size: 16px;
        font-weight: 700;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
        margin-top: 1px;
    }
    .clock-w-world-sub {
        font-size: 8.5px;
        font-weight: 600;
        opacity: 0.6;
        margin-top: 1px;
        white-space: nowrap;
    }
    .clock-w-mode-dots {
        display: flex;
        gap: 3px;
        margin-top: 5px;
        opacity: 0.55;
    }
    .clock-w-mode-dot {
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: currentColor;
        opacity: 0.35;
    }
    .clock-w-mode-dot.active {
        opacity: 1;
    }
`;

const TZ_LABEL_MAP = {
    'local': 'LOCAL',
    'Asia/Tehran': 'THR',
    'UTC': 'UTC',
    'Europe/London': 'LON',
    'Europe/Paris': 'PAR',
    'Europe/Berlin': 'BER',
    'Europe/Istanbul': 'IST',
    'America/New_York': 'NYC',
    'America/Los_Angeles': 'LAX',
    'America/Chicago': 'CHI',
    'America/Toronto': 'TOR',
    'Asia/Tokyo': 'TYO',
    'Asia/Dubai': 'DXB',
    'Asia/Singapore': 'SIN',
    'Asia/Hong_Kong': 'HKG',
    'Asia/Shanghai': 'SHA',
    'Australia/Sydney': 'SYD'
};

function getTzShortLabel(tz) {
    if (!tz || tz === 'local') return 'LOC';
    if (TZ_LABEL_MAP[tz]) return TZ_LABEL_MAP[tz];
    const city = String(tz).split('/').pop().replace(/_/g, ' ');
    return city.slice(0, 3).toUpperCase();
}

function ensureClockStyles() {
    if (document.getElementById('clock-widget-css')) return;
    const style = document.createElement('style');
    style.id = 'clock-widget-css';
    style.textContent = CLOCK_STYLES_CSS;
    document.head.appendChild(style);
}

export default class ClockWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'clock',
            label: 'Clock & Date',
            author: 'ProSpace',
            version: '1.5.1',
            description: 'Precision digital clock with 12/24h format, worldwide timezones, and Gregorian, Jalali & Hijri calendars.',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
            defaultW: 2,
            defaultH: 1,
            minW: 1,
            minH: 1,
            maxW: 4,
            maxH: 2,
            defaultConfig: {
                format24: true,
                showDate: true,
                calendarType: 'gregorian',
                timezone: 'local',
                showSeconds: false,
                isGlass: true,
                bg: '#ffffff'
            }
        };
    }

    getTimezonesList() {
        const primary = this.config.timezone || 'local';
        const extras = Array.isArray(this.config.timezones) ? this.config.timezones : [];
        const unique = [];
        [primary, ...extras].forEach(tz => {
            if (!tz || typeof tz !== 'string') return;
            if (!unique.includes(tz)) unique.push(tz);
        });
        return unique.slice(0, 4);
    }

    render() {
        const id = this.config.id;
        ensureClockStyles();
        return `
            <div class="clock-w-container" id="clock-container-${id}" title="Tap to switch view">
                <div class="clock-w-body" id="clock-body-${id}" style="width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center;"></div>
            </div>
        `;
    }

    postRender(el) {
        const id = this.config.id;
        const containerEl = el.querySelector(`#clock-container-${id}`);
        const bodyEl = el.querySelector(`#clock-body-${id}`);
        if (!containerEl || !bodyEl) return;

        // With seconds shown the widget repaints every second — keep its backdrop-filter
        // off so each tick doesn't re-blur the whole widget.
        const clockWrap = el.closest ? el.closest('.widget-wrapper') : null;
        if (clockWrap) clockWrap.classList.toggle('frost-off', !!this.config.showSeconds);

        // Cache Intl formatters per calendar/timezone — constructed once, reused every tick
        if (!this._fmtCache) this._fmtCache = {};
        const getFmt = (key, lang, opts) => {
            if (!this._fmtCache[key]) this._fmtCache[key] = new Intl.DateTimeFormat(lang, opts);
            return this._fmtCache[key];
        };

        const tzList = this.getTimezonesList();
        const isCompact1x1 = (Number(this.config.w) || 1) <= 1 && (Number(this.config.h) || 1) <= 1;
        const showWorldGrid = !isCompact1x1 && tzList.length > 1;
        const showDateSetting = this.config.calendarType !== 'none' && this.config.showDate !== false;
        const cal = this.config.calendarType || 'gregorian';

        // View modes:
        // - Single / 1x1: cycle [time, date, ...extraTimezones]
        // - Multi-tz grid (>1x1): cycle [worldTimes, worldDates]
        if (typeof this._viewIdx !== 'number') this._viewIdx = 0;

        const formatTimeParts = (now, tz) => {
            const effTz = (tz && tz !== 'local') ? tz : undefined;
            let hours, minutes, seconds;
            if (effTz) {
                try {
                    const dtf = getFmt(`t:${effTz}`, 'en-US', {
                        hour: 'numeric', minute: 'numeric', second: 'numeric',
                        hour12: false, timeZone: effTz
                    });
                    dtf.formatToParts(now).forEach(p => {
                        if (p.type === 'hour') hours = parseInt(p.value, 10) % 24;
                        if (p.type === 'minute') minutes = p.value.padStart(2, '0');
                        if (p.type === 'second') seconds = p.value.padStart(2, '0');
                    });
                } catch {
                    hours = now.getHours();
                    minutes = String(now.getMinutes()).padStart(2, '0');
                    seconds = String(now.getSeconds()).padStart(2, '0');
                }
            } else {
                hours = now.getHours();
                minutes = String(now.getMinutes()).padStart(2, '0');
                seconds = String(now.getSeconds()).padStart(2, '0');
            }
            let ampm = '';
            if (!this.config.format24) {
                ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12 || 12;
            }
            return { hh: String(hours).padStart(2, '0'), mm: minutes, ss: seconds, ampm };
        };

        const formatDateStr = (now, tz, full = false) => {
            const effTz = (tz && tz !== 'local') ? tz : undefined;
            const key = `d:${cal}:${effTz || 'loc'}:${full ? 'f' : 's'}`;
            try {
                if (cal === 'jalali') {
                    return getFmt(key, 'fa-IR', {
                        calendar: 'persian', weekday: full ? 'long' : 'short',
                        day: 'numeric', month: full ? 'long' : 'short',
                        ...(full ? { year: 'numeric' } : {}), timeZone: effTz
                    }).format(now);
                }
                if (cal === 'islamic') {
                    return getFmt(key, 'ar-SA-u-ca-islamic', {
                        weekday: full ? 'long' : 'short', day: 'numeric',
                        month: full ? 'long' : 'short',
                        ...(full ? { year: 'numeric' } : {}), timeZone: effTz
                    }).format(now);
                }
                return getFmt(key, 'en-US', {
                    weekday: full ? 'long' : 'short',
                    month: full ? 'long' : 'short',
                    day: 'numeric',
                    ...(full ? { year: 'numeric' } : {}), timeZone: effTz
                }).format(now);
            } catch {
                return now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
            }
        };

        const getTotalModes = () => {
            if (showWorldGrid) return showDateSetting ? 2 : 1;
            const extraTzCount = isCompact1x1 ? Math.max(0, tzList.length - 1) : 0;
            return 1 + (showDateSetting ? 1 : 0) + extraTzCount;
        };

        const update = () => {
            if (document.hidden) return;
            const now = new Date();
            const totalModes = getTotalModes();
            const modeIdx = this._viewIdx % totalModes;
            const dotsHtml = totalModes > 1
                ? `<div class="clock-w-mode-dots">${Array.from({ length: totalModes }, (_, i) => `<span class="clock-w-mode-dot${i === modeIdx ? ' active' : ''}"></span>`).join('')}</div>`
                : '';

            if (showWorldGrid) {
                const showDatesInGrid = (modeIdx === 1 && showDateSetting);
                const cards = tzList.map(tz => {
                    const tp = formatTimeParts(now, tz);
                    const sub = showDatesInGrid
                        ? formatDateStr(now, tz, false)
                        : (tp.ampm || (this.config.showSeconds ? `:${tp.ss}` : formatDateStr(now, tz, false).split(',')[0]));
                    return `
                        <div class="clock-w-world-item">
                            <span class="clock-w-world-label">${getTzShortLabel(tz)}</span>
                            <span class="clock-w-world-time">${showDatesInGrid ? formatDateStr(now, tz, false).split(',')[1]?.trim() || `${tp.hh}:${tp.mm}` : `${tp.hh}:${tp.mm}`}</span>
                            <span class="clock-w-world-sub">${sub}</span>
                        </div>
                    `;
                }).join('');
                bodyEl.innerHTML = `<div class="clock-w-world-grid">${cards}</div>${dotsHtml}`;
                return;
            }

            // Single clock or 1x1 smart cycling mode
            let activeTz = tzList[0] || 'local';
            const isDateFace = showDateSetting && modeIdx === 1;
            if (isCompact1x1 && modeIdx > (showDateSetting ? 1 : 0)) {
                const extraIdx = modeIdx - (showDateSetting ? 1 : 0);
                activeTz = tzList[extraIdx] || tzList[0] || 'local';
            }

            if (isDateFace) {
                const fullDate = formatDateStr(now, activeTz, true);
                const shortTime = formatTimeParts(now, activeTz);
                bodyEl.innerHTML = `
                    <div class="clock-w-date-big">${fullDate}</div>
                    <div class="clock-w-date-sub">${shortTime.hh}:${shortTime.mm}${shortTime.ampm ? ` ${shortTime.ampm}` : ''}${activeTz !== 'local' ? ` · ${getTzShortLabel(activeTz)}` : ''}</div>
                    ${dotsHtml}
                `;
                return;
            }

            const tp = formatTimeParts(now, activeTz);
            const hasTz = activeTz && activeTz !== 'local';
            const tzPill = hasTz ? `<span class="clock-w-tz-pill">${getTzShortLabel(activeTz)}</span>` : '';
            const secHtml = this.config.showSeconds ? `<span class="clock-w-sec">:${tp.ss}</span>` : '';
            const ampmHtml = tp.ampm ? `<span class="clock-w-ampm">${tp.ampm}</span>` : '';
            const dateRow = (showDateSetting && !isCompact1x1) ? `<div class="clock-w-date">${formatDateStr(now, activeTz, false)}</div>` : '';
            bodyEl.innerHTML = `
                <div class="clock-w-time-row">
                    <span class="clock-w-time">${tp.hh}:${tp.mm}</span>${secHtml}${ampmHtml}${tzPill}
                </div>
                ${dateRow}
                ${dotsHtml}
            `;
        };

        update();
        if (this.timer) clearInterval(this.timer);
        if (this._minTimeout) clearTimeout(this._minTimeout);

        if (this.config.showSeconds) {
            this.timer = setInterval(update, 1000);
        } else {
            const msToNextMin = 60000 - (Date.now() % 60000);
            this.timer = setInterval(update, 60000);
            this._minTimeout = setTimeout(update, Math.max(300, msToNextMin));
        }

        containerEl.addEventListener('click', () => {
            if (document.body.classList.contains('edit-mode')) return;
            if (getTotalModes() <= 1) return;
            this._viewIdx = (this._viewIdx + 1) % getTotalModes();
            containerEl.classList.add('clock-swap');
            setTimeout(() => {
                update();
                containerEl.classList.remove('clock-swap');
            }, 110);
        });
    }

    onDestroy() {
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
        if (this._minTimeout) { clearTimeout(this._minTimeout); this._minTimeout = null; }
        this._fmtCache = null;
    }
}

window.WidgetGlobals.register(ClockWidget);
