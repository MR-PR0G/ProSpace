import { BaseWidget } from '../base.js';

const TIMER_MODES = {
    focus: { label: 'Focus', defaultMin: 25, color: '#38bdf8', activeColor: '#ef4444' },
    break: { label: 'Break', defaultMin: 5, color: '#10b981', activeColor: '#10b981' },
    timer: { label: 'Timer', defaultMin: 10, color: '#a855f7', activeColor: '#f59e0b' },
    stopwatch: { label: 'Chrono', defaultMin: 0, color: '#60a5fa', activeColor: '#f59e0b' }
};

function playChimeAlert() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        [587.33, 880, 1046.5].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.14);
            gain.gain.setValueAtTime(0.14, now + idx * 0.14);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.14);
            osc.stop(now + idx * 0.14 + 0.48);
        });
    } catch {}
}

async function sendTimerNotification(title, body) {
    if (typeof window !== 'undefined' && window.showToast) {
        window.showToast(`⏱ ${title}`);
    }
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
        if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, { body, icon: './icons/icon-192.png', tag: 'prospace-timer', renotify: true });
                return;
            }
        }
        new Notification(title, { body, icon: './icons/icon-192.png', tag: 'prospace-timer' });
    } catch {}
}

export function formatDurationClock(totalSec) {
    const safe = Math.max(0, Math.floor(Number(totalSec) || 0));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hrs > 0) {
        return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const POMODORO_STYLES_CSS = `
    .pomo-m3-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 9px 11px; display: flex; flex-direction: column;
        justify-content: space-between; position: relative;
        user-select: none; overflow: hidden; gap: 5px;
    }
    .pomo-m3-box.is-compact { padding: 7px 10px; gap: 3px; }
    .pomo-m3-box.is-1x1 { padding: 7px 8px; gap: 3px; align-items: center; }

    .pomo-m3-header {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 22px; width: 100%; gap: 4px; flex-shrink: 0;
    }
    .pomo-mode-tabs {
        display: inline-flex; align-items: center; gap: 2px;
        padding: 2px; border-radius: 9px;
        background: rgba(255, 255, 255, 0.055);
        border: 1px solid rgba(255, 255, 255, 0.08);
        overflow-x: auto; scrollbar-width: none; min-width: 0;
    }
    .pomo-mode-tabs::-webkit-scrollbar { display: none; }
    body.light-mode .pomo-mode-tabs {
        background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.09);
    }
    .pomo-mode-tab {
        padding: 2.5px 6px; border-radius: 7px; border: none;
        background: transparent; color: var(--text-secondary);
        font-size: 9.5px; font-weight: 700; cursor: pointer;
        white-space: nowrap; transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, opacity 0.14s ease, transform 0.14s ease;
    }
    .pomo-mode-tab.active {
        background: rgba(56, 189, 248, 0.22); color: #38bdf8;
    }
    body.light-mode .pomo-mode-tab.active {
        background: #38bdf8; color: #fff;
    }
    .pomo-session-pill {
        font-size: 9.5px; font-weight: 700; color: var(--text-secondary);
        padding: 2px 6px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.07);
        white-space: nowrap; flex-shrink: 0;
    }
    body.light-mode .pomo-session-pill {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }

    .pomo-m3-main {
        display: flex; align-items: center; justify-content: space-between;
        gap: 6px; width: 100%; min-width: 0; flex: 1;
    }
    .pomo-m3-time-btn {
        display: inline-flex; align-items: baseline; gap: 5px;
        background: transparent; border: 1px dashed rgba(255, 255, 255, 0.14);
        border-radius: 11px; padding: 4px 8px; cursor: pointer;
        transition: background 0.15s, border-color 0.15s; min-width: 0;
    }
    body.light-mode .pomo-m3-time-btn { border-color: rgba(15, 23, 42, 0.16); }
    .pomo-m3-time-btn:hover {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(56, 189, 248, 0.45);
    }
    .pomo-m3-digits {
        font-size: 28px; font-weight: 800; color: var(--text-primary);
        letter-spacing: -0.7px; line-height: 1; font-variant-numeric: tabular-nums;
    }
    .pomo-m3-box.is-compact .pomo-m3-digits { font-size: 22px; }
    .pomo-m3-box.is-1x1 .pomo-m3-digits { font-size: 21px; }

    .pomo-m3-edit-hint { color: var(--text-secondary); opacity: 0.65; display: flex; align-items: center; }
    .pomo-m3-controls { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .pomo-m3-fab {
        width: 34px; height: 34px; border-radius: 11px; border: none;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.12s, box-shadow 0.15s;
    }
    .pomo-m3-box.is-compact .pomo-m3-fab { width: 28px; height: 28px; border-radius: 9px; }
    .pomo-m3-fab:active { transform: scale(0.92); }
    .pomo-m3-reset {
        width: 28px; height: 28px; border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.09);
        background: rgba(255, 255, 255, 0.05); color: var(--text-secondary);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: background 0.15s, color 0.15s; padding: 0;
    }
    body.light-mode .pomo-m3-reset {
        background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.1);
    }
    .pomo-m3-reset:hover { background: rgba(255, 255, 255, 0.14); color: var(--text-primary); }

    .pomo-quick-presets {
        display: flex; align-items: center; gap: 4px; width: 100%; flex-shrink: 0;
    }
    .pomo-qp-btn {
        flex: 1; padding: 3px 2px; border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.04); color: var(--text-secondary);
        font-size: 9.5px; font-weight: 700; cursor: pointer; text-align: center;
    }
    body.light-mode .pomo-qp-btn {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }
    .pomo-qp-btn:hover, .pomo-qp-btn.active {
        background: rgba(56, 189, 248, 0.18); color: #38bdf8; border-color: rgba(56, 189, 248, 0.4);
    }

    .pomo-m3-track {
        width: 100%; height: 4px; background: rgba(255, 255, 255, 0.09);
        border-radius: 999px; overflow: hidden; flex-shrink: 0;
    }
    body.light-mode .pomo-m3-track { background: rgba(15, 23, 42, 0.09); }
    .pomo-m3-fill { height: 100%; border-radius: 999px; transition: width 0.25s ease; }

    /* Custom Duration Modal Overlay */
    .pomo-m3-overlay {
        position: absolute; inset: 0;
        background: rgba(17, 21, 31, 0.97);
        border-radius: inherit; z-index: 100;
        display: none; flex-direction: column; justify-content: space-between;
        padding: 9px 11px; box-sizing: border-box;
        animation: pomoFadeIn 0.16s ease-out;
    }
    body.light-mode .pomo-m3-overlay { background: rgba(248, 250, 252, 0.98); }
    @keyframes pomoFadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
    .pomo-m3-overlay.active { display: flex; }
    .pomo-m3-dialog-top { display: flex; align-items: center; justify-content: space-between; }
    .pomo-m3-dialog-title { font-size: 11px; font-weight: 800; color: var(--text-primary); }
    .pomo-m3-close-btn {
        width: 22px; height: 22px; border-radius: 50%;
        background: rgba(255, 255, 255, 0.09); border: none;
        color: var(--text-secondary); display: flex; align-items: center;
        justify-content: center; cursor: pointer;
    }
    .pomo-exact-row {
        display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .pomo-num-in {
        width: 48px; padding: 5px 4px; border-radius: 8px; text-align: center;
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14);
        color: var(--text-primary); font-size: 15px; font-weight: 800;
        font-variant-numeric: tabular-nums; outline: none;
    }
    body.light-mode .pomo-num-in {
        background: rgba(15, 23, 42, 0.06); border-color: rgba(15, 23, 42, 0.14);
    }
    .pomo-m3-chips-row { display: flex; gap: 4px; justify-content: center; flex-wrap: wrap; }
    .pomo-m3-chip {
        padding: 3px 7px; border-radius: 6px; font-size: 10px; font-weight: 700;
        border: 1px solid rgba(255, 255, 255, 0.08); background: rgba(255, 255, 255, 0.05);
        color: var(--text-secondary); cursor: pointer;
    }
    .pomo-m3-chip:hover, .pomo-m3-chip.active {
        background: rgba(56, 189, 248, 0.2); color: #38bdf8; border-color: rgba(56, 189, 248, 0.4);
    }
    .pomo-m3-save-btn {
        width: 100%; height: 26px; border-radius: 8px; border: none;
        background: #38bdf8; color: #0f172a; font-size: 11px; font-weight: 800;
        cursor: pointer;
    }
`;

function ensurePomodoroStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('pomodoro-widget-css')) {
        const style = document.createElement('style');
        style.id = 'pomodoro-widget-css';
        style.textContent = POMODORO_STYLES_CSS;
        document.head.appendChild(style);
    }
}

export default class PomodoroWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'pomodoro',
            label: 'Timer & Focus Suite',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
            defaultW: 2, defaultH: 2,
            minW: 1, minH: 1, maxW: 3, maxH: 2,
            category: 'productivity',
            author: 'MR Prog',
            version: '2.0.0',
            downloads: '7.4k',
            description: 'Drift-free countdown timer, Pomodoro Focus & Break modes, and precision Stopwatch with custom MM:SS input and completion notifications.',
            defaultConfig: {
                mode: 'focus',
                label: 'Focus',
                targetMinutes: 25,
                customSeconds: 1500,
                soundEnabled: true,
                timeLeft: 1500,
                swElapsedSec: 0,
                isRunning: false,
                endTimeMs: 0,
                swStartMs: 0,
                sessionsToday: 0,
                sessionsDate: '',
                bg: '#ffffff'
            }
        };
    }

    getTodayDateStr() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    getActiveMode() {
        const m = this.config.mode;
        return TIMER_MODES[m] ? m : 'focus';
    }

    computeCurrentDisplaySec() {
        const mode = this.getActiveMode();
        if (mode === 'stopwatch') {
            if (this.config.isRunning && this.config.swStartMs) {
                return Math.max(0, Math.floor((Date.now() - this.config.swStartMs) / 1000));
            }
            return Math.max(0, Math.floor(this.config.swElapsedSec || 0));
        }
        if (this.config.isRunning && this.config.endTimeMs) {
            return Math.max(0, Math.ceil((this.config.endTimeMs - Date.now()) / 1000));
        }
        const total = this.config.customSeconds || ((this.config.targetMinutes || 25) * 60);
        return this.config.timeLeft !== undefined ? Math.max(0, this.config.timeLeft) : total;
    }

    render() {
        ensurePomodoroStyles();
        const id = this.config.id;
        const w = Number(this.config.w ?? 2);
        const h = Number(this.config.h ?? 2);
        const mode = this.getActiveMode();
        const modeMeta = TIMER_MODES[mode];
        const isStopwatch = mode === 'stopwatch';
        const isRunning = !!this.config.isRunning;
        const soundOn = this.config.soundEnabled !== false;

        const todayKey = this.getTodayDateStr();
        const sessions = (this.config.sessionsDate === todayKey) ? (this.config.sessionsToday || 0) : 0;

        const targetSec = this.config.customSeconds || ((this.config.targetMinutes || modeMeta.defaultMin || 25) * 60);
        const curSec = this.computeCurrentDisplaySec();
        const timeStr = formatDurationClock(curSec);
        const percent = isStopwatch
            ? ((curSec % 60) / 60) * 100
            : Math.min(100, Math.max(0, Math.round(((targetSec - curSec) / Math.max(1, targetSec)) * 100)));

        const accent = isRunning ? modeMeta.activeColor : modeMeta.color;

        if (w === 1 && h === 1) {
            return `
                <div class="pomo-m3-box is-1x1" id="pomo-${id}">
                    <span class="pomo-session-pill" style="font-size:8.5px; color:${accent};">${modeMeta.label}</span>
                    <button type="button" class="pomo-m3-time-btn" id="pomo-time-btn-${id}" style="padding:2px 5px; border:none;">
                        <span class="pomo-m3-digits" id="pomo-time-${id}">${timeStr}</span>
                    </button>
                    <div class="pomo-m3-controls">
                        <button type="button" class="pomo-m3-fab" id="pomo-toggle-${id}" style="width:26px; height:26px; border-radius:8px; background:${accent}; color:#fff;">
                            ${isRunning ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>` : `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>`}
                        </button>
                        <button type="button" class="pomo-m3-reset" id="pomo-reset-${id}" style="width:24px; height:24px;">
                            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>
                        </button>
                    </div>
                </div>
            `;
        }

        const isCompact = (h === 1);
        const curMinInput = Math.floor(targetSec / 60);
        const curSecInput = targetSec % 60;

        return `
            <div class="pomo-m3-box ${isCompact ? 'is-compact' : ''}" id="pomo-${id}">
                <div class="pomo-m3-header">
                    <div class="pomo-mode-tabs">
                        ${Object.entries(TIMER_MODES).map(([k, mObj]) => `
                            <button type="button" class="pomo-mode-tab ${mode === k ? 'active' : ''}" data-mode="${k}">${mObj.label}</button>
                        `).join('')}
                    </div>
                    <div style="display:flex; align-items:center; gap:4px;">
                        ${!isCompact ? `<span class="pomo-session-pill" title="Completed today">✓ ${sessions}</span>` : ''}
                        <button type="button" class="pomo-m3-reset" id="pomo-sound-${id}" style="width:22px; height:22px; border-radius:7px;" title="${soundOn ? 'Sound On' : 'Muted'}">
                            ${soundOn
                                ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`
                                : `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`}
                        </button>
                    </div>
                </div>

                <div class="pomo-m3-main">
                    <button type="button" class="pomo-m3-time-btn" id="pomo-time-btn-${id}" title="${isStopwatch ? 'Stopwatch Mode' : 'Tap to set exact MM:SS'}">
                        <span class="pomo-m3-digits" id="pomo-time-${id}">${timeStr}</span>
                        ${!isStopwatch ? `
                            <span class="pomo-m3-edit-hint">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                            </span>
                        ` : ''}
                    </button>

                    <div class="pomo-m3-controls">
                        <button type="button" class="pomo-m3-fab" id="pomo-toggle-${id}" style="background:${accent}; box-shadow:0 4px 12px ${accent}44; color:#fff;" title="${isRunning ? 'Pause' : 'Start'}">
                            ${isRunning
                                ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`
                                : `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>`}
                        </button>
                        <button type="button" class="pomo-m3-reset" id="pomo-reset-${id}" title="Reset">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>
                        </button>
                    </div>
                </div>

                ${!isCompact && !isStopwatch ? `
                    <div class="pomo-quick-presets">
                        ${[1, 5, 10, 25, 45].map(pm => `
                            <button type="button" class="pomo-qp-btn ${targetSec === pm * 60 ? 'active' : ''}" data-qp-min="${pm}">${pm}m</button>
                        `).join('')}
                    </div>
                ` : ''}

                <div class="pomo-m3-track">
                    <div class="pomo-m3-fill" id="pomo-fill-${id}" style="width:${percent}%; background:${accent};"></div>
                </div>

                <div class="pomo-m3-overlay" id="pomo-modal-${id}">
                    <div class="pomo-m3-dialog-top">
                        <span class="pomo-m3-dialog-title">Custom Timer (MM : SS)</span>
                        <button type="button" class="pomo-m3-close-btn" id="pomo-modal-close-${id}">&times;</button>
                    </div>
                    <div class="pomo-exact-row">
                        <input type="number" class="pomo-num-in" id="pomo-in-min-${id}" min="0" max="180" value="${curMinInput}">
                        <span style="font-weight:800; color:var(--text-secondary);">:</span>
                        <input type="number" class="pomo-num-in" id="pomo-in-sec-${id}" min="0" max="59" value="${curSecInput}">
                    </div>
                    <div class="pomo-m3-chips-row">
                        ${[1, 3, 5, 10, 15, 25, 45].map(m => `<button type="button" class="pomo-m3-chip" data-m="${m}">${m}m</button>`).join('')}
                    </div>
                    <button type="button" class="pomo-m3-save-btn" id="pomo-modal-save-${id}">Apply Timer</button>
                </div>
            </div>
        `;
    }

    postRender(el) {
        const id = this.config.id;
        const box = el.querySelector(`#pomo-${id}`);
        if (!box) return;

        // While running, the 500ms tick repaints this widget — keep its backdrop-filter
        // off so each tick doesn't re-blur the whole widget.
        const pomoWrap = box.closest('.widget-wrapper');
        if (pomoWrap) pomoWrap.classList.toggle('frost-off', !!this.config.isRunning);

        const timeEl = box.querySelector(`#pomo-time-${id}`);
        const toggleBtn = box.querySelector(`#pomo-toggle-${id}`);
        const resetBtn = box.querySelector(`#pomo-reset-${id}`);
        const fillEl = box.querySelector(`#pomo-fill-${id}`);
        const timeBtn = box.querySelector(`#pomo-time-btn-${id}`);
        const soundBtn = box.querySelector(`#pomo-sound-${id}`);
        const modal = box.querySelector(`#pomo-modal-${id}`);
        const modalClose = box.querySelector(`#pomo-modal-close-${id}`);
        const modalSave = box.querySelector(`#pomo-modal-save-${id}`);
        const inMin = box.querySelector(`#pomo-in-min-${id}`);
        const inSec = box.querySelector(`#pomo-in-sec-${id}`);

        if (this._interval) clearInterval(this._interval);

        let lastPomoP = -1;
        const updateProgressAndDigits = () => {
            const mode = this.getActiveMode();
            const isSw = mode === 'stopwatch';
            const sec = this.computeCurrentDisplaySec();
            if (timeEl) timeEl.textContent = formatDurationClock(sec);
            const targetSec = this.config.customSeconds || ((this.config.targetMinutes || 25) * 60);
            const p = isSw
                ? ((sec % 60) / 60) * 100
                : Math.min(100, Math.max(0, Math.round(((targetSec - sec) / Math.max(1, targetSec)) * 100)));
            if (fillEl && p !== lastPomoP) { fillEl.style.width = `${p}%`; lastPomoP = p; }
            return sec;
        };

        const tick = () => {
            const mode = this.getActiveMode();
            if (mode === 'stopwatch') {
                this.config.swElapsedSec = updateProgressAndDigits();
                return;
            }
            const rem = updateProgressAndDigits();
            this.config.timeLeft = rem;
            if (rem <= 0) {
                this.config.isRunning = false;
                this.config.endTimeMs = 0;
                this.config.timeLeft = 0;
                if (this._interval) { clearInterval(this._interval); this._interval = null; }

                const todayKey = this.getTodayDateStr();
                const prevCount = (this.config.sessionsDate === todayKey) ? (this.config.sessionsToday || 0) : 0;
                this.config.sessionsDate = todayKey;
                this.config.sessionsToday = mode === 'break' ? prevCount : prevCount + 1;

                if (this.config.soundEnabled !== false) playChimeAlert();
                sendTimerNotification(`${TIMER_MODES[mode].label} Complete!`, 'Time is up — great session.');
                if (navigator.vibrate) try { navigator.vibrate([150, 100, 150]); } catch {}

                this.updateConfig({
                    isRunning: false,
                    endTimeMs: 0,
                    timeLeft: 0,
                    sessionsDate: this.config.sessionsDate,
                    sessionsToday: this.config.sessionsToday
                }, true);
            }
        };

        if (this.config.isRunning) {
            tick();
            this._interval = setInterval(tick, 500);
            if (typeof this._interval?.unref === 'function') this._interval.unref();
        }

        // Mode switcher (Focus / Break / Timer / Chrono)
        box.querySelectorAll('.pomo-mode-tab').forEach(btn => {
            btn.addEventListener('pointerdown', e => e.stopPropagation());
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const nextMode = btn.getAttribute('data-mode');
                if (!nextMode || !TIMER_MODES[nextMode]) return;
                if (this._interval) { clearInterval(this._interval); this._interval = null; }
                const defMin = TIMER_MODES[nextMode].defaultMin;
                const defSec = defMin * 60;
                this.updateConfig({
                    mode: nextMode,
                    label: TIMER_MODES[nextMode].label,
                    targetMinutes: defMin || this.config.targetMinutes || 25,
                    customSeconds: defSec,
                    timeLeft: defSec,
                    swElapsedSec: 0,
                    isRunning: false,
                    endTimeMs: 0,
                    swStartMs: 0
                }, true);
            });
        });

        // Quick 1m / 5m / 10m / 25m / 45m presets
        box.querySelectorAll('.pomo-qp-btn').forEach(btn => {
            btn.addEventListener('pointerdown', e => e.stopPropagation());
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const mins = parseInt(btn.getAttribute('data-qp-min'), 10);
                if (!mins) return;
                if (this._interval) { clearInterval(this._interval); this._interval = null; }
                const secs = mins * 60;
                this.updateConfig({
                    targetMinutes: mins,
                    customSeconds: secs,
                    timeLeft: secs,
                    isRunning: false,
                    endTimeMs: 0
                }, true);
            });
        });

        // Sound Mute Toggle
        if (soundBtn) {
            soundBtn.addEventListener('pointerdown', e => e.stopPropagation());
            soundBtn.addEventListener('click', e => {
                e.stopPropagation();
                const next = this.config.soundEnabled === false;
                this.updateConfig({ soundEnabled: next }, true);
            });
        }

        // Play / Pause Toggle
        if (toggleBtn) {
            toggleBtn.addEventListener('pointerdown', e => e.stopPropagation());
            toggleBtn.addEventListener('click', e => {
                e.stopPropagation();
                const mode = this.getActiveMode();
                const nextRun = !this.config.isRunning;

                if (mode === 'stopwatch') {
                    if (nextRun) {
                        const baseMs = (this.config.swElapsedSec || 0) * 1000;
                        this.updateConfig({ isRunning: true, swStartMs: Date.now() - baseMs }, true);
                    } else {
                        const elapsed = this.computeCurrentDisplaySec();
                        this.updateConfig({ isRunning: false, swElapsedSec: elapsed, swStartMs: 0 }, true);
                    }
                    return;
                }

                if (nextRun) {
                    let cur = this.computeCurrentDisplaySec();
                    if (cur <= 0) cur = this.config.customSeconds || ((this.config.targetMinutes || 25) * 60);
                    this.updateConfig({
                        isRunning: true,
                        timeLeft: cur,
                        endTimeMs: Date.now() + cur * 1000
                    }, true);
                } else {
                    const rem = this.computeCurrentDisplaySec();
                    this.updateConfig({
                        isRunning: false,
                        timeLeft: rem,
                        endTimeMs: 0
                    }, true);
                }
            });
        }

        // Reset
        if (resetBtn) {
            resetBtn.addEventListener('pointerdown', e => e.stopPropagation());
            resetBtn.addEventListener('click', e => {
                e.stopPropagation();
                if (this._interval) { clearInterval(this._interval); this._interval = null; }
                const mode = this.getActiveMode();
                if (mode === 'stopwatch') {
                    this.updateConfig({ isRunning: false, swElapsedSec: 0, swStartMs: 0 }, true);
                    return;
                }
                const secs = this.config.customSeconds || ((this.config.targetMinutes || 25) * 60);
                this.updateConfig({ isRunning: false, timeLeft: secs, endTimeMs: 0 }, true);
            });
        }

        // Custom MM:SS modal
        if (timeBtn && modal) {
            timeBtn.addEventListener('pointerdown', e => e.stopPropagation());
            timeBtn.addEventListener('click', e => {
                e.stopPropagation();
                if (this.getActiveMode() === 'stopwatch') return;
                modal.classList.add('active');
            });
        }
        if (modal) {
            modal.addEventListener('pointerdown', e => e.stopPropagation());
            modal.addEventListener('click', e => e.stopPropagation());
        }
        modalClose?.addEventListener('click', () => modal.classList.remove('active'));
        box.querySelectorAll('.pomo-m3-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const m = parseInt(chip.getAttribute('data-m'), 10) || 0;
                if (inMin) inMin.value = String(m);
                if (inSec) inSec.value = '0';
            });
        });
        modalSave?.addEventListener('click', () => {
            const mins = Math.max(0, Math.min(180, parseInt(inMin?.value || '0', 10) || 0));
            const secs = Math.max(0, Math.min(59, parseInt(inSec?.value || '0', 10) || 0));
            const total = Math.max(5, mins * 60 + secs);
            modal.classList.remove('active');
            this.updateConfig({
                targetMinutes: Math.max(1, Math.round(total / 60)),
                customSeconds: total,
                timeLeft: total,
                isRunning: false,
                endTimeMs: 0
            }, true);
        });
    }

    onDestroy() {
        if (this._interval) {
            clearInterval(this._interval);
            this._interval = null;
        }
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(PomodoroWidget);
}
