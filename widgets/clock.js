import { BaseWidget } from './base.js';

const CLOCK_STYLES_CSS = `
    .clock-w-container {
        width: 100%; height: 100%;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        padding: 8px 12px; box-sizing: border-box;
        color: var(--text-primary);
        user-select: none;
        text-align: center;
        cursor: pointer;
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
        text-shadow: 0 2px 10px rgba(0,0,0,0.3);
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
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.5px;
        background: rgba(59, 130, 246, 0.18);
        color: #60a5fa;
        border: 1px solid rgba(59, 130, 246, 0.3);
        border-radius: 6px;
        padding: 1px 5px;
        margin-left: 5px;
    }
`;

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

    render() {
        const id = this.config.id;
        const showDate = this.config.calendarType !== 'none' && this.config.showDate !== false;
        const hasTz = this.config.timezone && this.config.timezone !== 'local';
        const tzLabelMap = {
            'Asia/Tehran': 'THR',
            'UTC': 'UTC',
            'Europe/London': 'LON',
            'America/New_York': 'NYC',
            'Asia/Tokyo': 'TYO',
            'Asia/Dubai': 'DXB'
        };
        const tzShort = hasTz ? (tzLabelMap[this.config.timezone] || this.config.timezone.split('/').pop().toUpperCase()) : '';

        ensureClockStyles();

        return `
            <div class="clock-w-container" id="clock-container-${id}" title="Tap to copy time & date">
                <div class="clock-w-time-row">
                    <span class="clock-w-time" id="clock-time-${id}">--:--</span>
                    <span class="clock-w-sec" id="clock-sec-${id}" style="${this.config.showSeconds ? '' : 'display:none;'}">:00</span>
                    <span class="clock-w-ampm" id="clock-ampm-${id}"></span>
                    ${tzShort ? `<span class="clock-w-tz-pill">${tzShort}</span>` : ''}
                </div>
                ${showDate ? `<div class="clock-w-date" id="clock-date-${id}">---</div>` : ''}
            </div>
        `;
    }

    postRender(el) {
        const id = this.config.id;
        const timeEl = el.querySelector(`#clock-time-${id}`);
        const secEl = el.querySelector(`#clock-sec-${id}`);
        const ampmEl = el.querySelector(`#clock-ampm-${id}`);
        const dateEl = el.querySelector(`#clock-date-${id}`);

        // With seconds shown the widget repaints every second — keep its backdrop-filter
        // off so each tick doesn't re-blur the whole widget.
        const clockWrap = el.closest ? el.closest('.widget-wrapper') : null;
        if (clockWrap) clockWrap.classList.toggle('frost-off', !!this.config.showSeconds);

        // Cache Intl formatters per calendar type — constructed once, reused every tick
        if (!this._fmtCache) this._fmtCache = {};
        const getFmt = (key, lang, opts) => {
            if (!this._fmtCache[key]) this._fmtCache[key] = new Intl.DateTimeFormat(lang, opts);
            return this._fmtCache[key];
        };

        const update = () => {
            if (document.hidden) return; // tab hidden: skip all per-second work
            const now = new Date();
            const tz = (this.config.timezone && this.config.timezone !== 'local') ? this.config.timezone : undefined;

            let hours, minutes, seconds;
            if (tz) {
                const dtf = getFmt(`t:${tz}`, 'en-US', {
                    hour: 'numeric', minute: 'numeric', second: 'numeric',
                    hour12: false, timeZone: tz
                });
                const parts = dtf.formatToParts(now);
                parts.forEach(p => {
                    if (p.type === 'hour') hours = parseInt(p.value, 10);
                    if (p.type === 'minute') minutes = p.value.padStart(2, '0');
                    if (p.type === 'second') seconds = p.value.padStart(2, '0');
                });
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

            const timeStr = `${String(hours).padStart(2, '0')}:${minutes}`;
            if (timeEl && timeEl.textContent !== timeStr) timeEl.textContent = timeStr;
            if (secEl && this.config.showSeconds) {
                const secStr = `:${seconds}`;
                if (secEl.textContent !== secStr) secEl.textContent = secStr;
                if (secEl.style.display !== 'inline') secEl.style.display = 'inline';
            }
            if (ampmEl) {
                const ampmStr = ampm ? ` ${ampm}` : '';
                if (ampmEl.textContent !== ampmStr) ampmEl.textContent = ampmStr;
            }

            if (dateEl) {
                const cal = this.config.calendarType || 'gregorian';
                let dateStr;
                try {
                    if (cal === 'jalali') {
                        dateStr = getFmt('d:jalali', 'fa-IR', {
                            calendar: 'persian', weekday: 'short',
                            day: 'numeric', month: 'short', timeZone: tz
                        }).format(now);
                    } else if (cal === 'islamic') {
                        dateStr = getFmt('d:islamic', 'ar-SA-u-ca-islamic', {
                            weekday: 'short', day: 'numeric',
                            month: 'short', timeZone: tz
                        }).format(now);
                    } else {
                        dateStr = getFmt('d:gregorian', 'en-US', {
                            weekday: 'short', month: 'short',
                            day: 'numeric', timeZone: tz
                        }).format(now);
                    }
                } catch {
                    dateStr = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                }
                if (dateStr !== undefined && dateEl.textContent !== dateStr) dateEl.textContent = dateStr;
            }
        };

        update();
        if (this.timer) clearInterval(this.timer);

        // Aligned minute interval when seconds are hidden: tick every 60s instead of every 1s
        if (this.config.showSeconds) {
            this.timer = setInterval(update, 1000);
        } else {
            const msToNextMin = 60000 - (Date.now() % 60000);
            this.timer = setInterval(update, 60000);
            setTimeout(update, Math.max(300, msToNextMin));
        }

        const containerEl = el.querySelector(`#clock-container-${id}`);
        if (containerEl) {
            containerEl.addEventListener('click', (e) => {
                if (document.body.classList.contains('edit-mode')) return;
                const text = timeEl ? timeEl.textContent : '';
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(text.trim()).then(() => {
                        if (window.showToast) window.showToast(`Copied: ${text.trim()}`);
                    }).catch(() => {});
                }
            });
        }
    }

    onDestroy() {
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
        this._fmtCache = null;
    }
}

window.WidgetGlobals.register(ClockWidget);
