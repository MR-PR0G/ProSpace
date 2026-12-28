import { BaseWidget } from '../base.js';

const WMO_CODES = {
    0: { desc: 'Clear sky', iconDay: 'sun', iconNight: 'moon', tone: 'clear' },
    1: { desc: 'Mainly clear', iconDay: 'sun-cloud', iconNight: 'moon-cloud', tone: 'clear' },
    2: { desc: 'Partly cloudy', iconDay: 'cloud-sun', iconNight: 'cloud-moon', tone: 'cloudy' },
    3: { desc: 'Overcast', iconDay: 'cloud', iconNight: 'cloud', tone: 'cloudy' },
    45: { desc: 'Fog', iconDay: 'fog', iconNight: 'fog', tone: 'fog' },
    48: { desc: 'Rime fog', iconDay: 'fog', iconNight: 'fog', tone: 'fog' },
    51: { desc: 'Light drizzle', iconDay: 'drizzle', iconNight: 'drizzle', tone: 'rain' },
    53: { desc: 'Moderate drizzle', iconDay: 'drizzle', iconNight: 'drizzle', tone: 'rain' },
    55: { desc: 'Dense drizzle', iconDay: 'drizzle', iconNight: 'drizzle', tone: 'rain' },
    61: { desc: 'Slight rain', iconDay: 'rain', iconNight: 'rain', tone: 'rain' },
    63: { desc: 'Moderate rain', iconDay: 'rain', iconNight: 'rain', tone: 'rain' },
    65: { desc: 'Heavy rain', iconDay: 'rain-heavy', iconNight: 'rain-heavy', tone: 'rain' },
    71: { desc: 'Slight snow', iconDay: 'snow', iconNight: 'snow', tone: 'snow' },
    73: { desc: 'Moderate snow', iconDay: 'snow', iconNight: 'snow', tone: 'snow' },
    75: { desc: 'Heavy snow', iconDay: 'snow-heavy', iconNight: 'snow-heavy', tone: 'snow' },
    77: { desc: 'Snow grains', iconDay: 'snow', iconNight: 'snow', tone: 'snow' },
    80: { desc: 'Light showers', iconDay: 'rain', iconNight: 'rain', tone: 'rain' },
    81: { desc: 'Moderate showers', iconDay: 'rain', iconNight: 'rain', tone: 'rain' },
    82: { desc: 'Heavy showers', iconDay: 'rain-heavy', iconNight: 'rain-heavy', tone: 'rain' },
    85: { desc: 'Snow showers', iconDay: 'snow', iconNight: 'snow', tone: 'snow' },
    86: { desc: 'Heavy snow showers', iconDay: 'snow-heavy', iconNight: 'snow-heavy', tone: 'snow' },
    95: { desc: 'Thunderstorm', iconDay: 'thunder', iconNight: 'thunder', tone: 'storm' },
    96: { desc: 'Thunderstorm + hail', iconDay: 'thunder', iconNight: 'thunder', tone: 'storm' },
    99: { desc: 'Severe thunderstorm', iconDay: 'thunder', iconNight: 'thunder', tone: 'storm' }
};

const WEATHER_SVGS = {
    'sun': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5" fill="#fef3c7"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
    'moon': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#93c5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="rgba(147, 197, 253, 0.25)"></path></svg>`,
    'cloud': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="rgba(148, 163, 184, 0.18)"></path></svg>`,
    'cloud-sun': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4" stroke="#f59e0b" fill="#fef3c7"></circle><path d="M17.5 13H17a6 6 0 1 0-7 7h7.5a4.5 4.5 0 0 0 0-9z" stroke="#94a3b8" fill="rgba(148, 163, 184, 0.22)"></path></svg>`,
    'cloud-moon': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6a5 5 0 0 0-5 5c0 .3.03.6.08.88A6 6 0 1 0 17 19h1a4 4 0 0 0 0-8h-.3" stroke="#94a3b8" fill="rgba(148, 163, 184, 0.2)"></path></svg>`,
    'sun-cloud': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4" stroke="#f59e0b" fill="#fef3c7"></circle><path d="M17.5 13H17a6 6 0 1 0-7 7h7.5a4.5 4.5 0 0 0 0-9z" stroke="#94a3b8" fill="rgba(148, 163, 184, 0.22)"></path></svg>`,
    'moon-cloud': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6a5 5 0 0 0-5 5c0 .3.03.6.08.88A6 6 0 1 0 17 19h1a4 4 0 0 0 0-8h-.3" stroke="#94a3b8" fill="rgba(148, 163, 184, 0.2)"></path></svg>`,
    'rain': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 13a4 4 0 0 0-8 0" stroke="#94a3b8"></path><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" stroke="#94a3b8"></path><line x1="8" y1="15" x2="8" y2="19"></line><line x1="12" y1="17" x2="12" y2="21"></line><line x1="16" y1="15" x2="16" y2="19"></line></svg>`,
    'rain-heavy': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" stroke="#64748b"></path><line x1="8" y1="14" x2="6" y2="20"></line><line x1="12" y1="14" x2="10" y2="20"></line><line x1="16" y1="14" x2="14" y2="20"></line></svg>`,
    'drizzle': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="#94a3b8"></path><line x1="9" y1="16" x2="9" y2="18"></line><line x1="15" y1="16" x2="15" y2="18"></line></svg>`,
    'snow': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="#94a3b8"></path><circle cx="8" cy="16" r="1" fill="#bae6fd"></circle><circle cx="12" cy="18" r="1" fill="#bae6fd"></circle><circle cx="16" cy="16" r="1" fill="#bae6fd"></circle></svg>`,
    'snow-heavy': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="#64748b"></path><line x1="8" y1="15" x2="8" y2="17"></line><line x1="12" y1="17" x2="12" y2="19"></line><line x1="16" y1="15" x2="16" y2="17"></line></svg>`,
    'thunder': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14.5A4.5 4.5 0 0 0 17 6h-1A7 7 0 1 0 5 15" stroke="#64748b"></path><polygon points="13 11 9 17 13 17 11 23 17 15 13 15 13 11" fill="#fbbf24"></polygon></svg>`,
    'fog': `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="16" x2="20" y2="16"></line><line x1="7" y1="20" x2="17" y2="20"></line></svg>`
};

const WEATHER_STYLES_CSS = `
    .wtr-box {
        width: 100%; height: 100%; box-sizing: border-box;
        padding: 9px 11px; display: flex; flex-direction: column;
        justify-content: space-between; gap: 6px;
        overflow: hidden; position: relative; user-select: none;
        min-height: 0; min-width: 0; border-radius: inherit;
        container-type: inline-size;
        background: radial-gradient(120% 90% at 92% 0%, rgba(56, 189, 248, 0.12), transparent 60%);
    }
    .wtr-box.wtr-tone-clear.wtr-day {
        background: radial-gradient(120% 90% at 92% 0%, rgba(245, 158, 11, 0.15), transparent 62%);
    }
    .wtr-box.wtr-tone-clear.wtr-night {
        background: radial-gradient(120% 90% at 92% 0%, rgba(99, 102, 241, 0.16), transparent 62%);
    }
    .wtr-box.wtr-tone-rain, .wtr-box.wtr-tone-storm {
        background: radial-gradient(120% 90% at 92% 0%, rgba(59, 130, 246, 0.16), transparent 62%);
    }
    .wtr-box.wtr-size-1x1 { padding: 7px 8px; gap: 2px; }
    .wtr-box.wtr-size-row { padding: 7px 11px; gap: 4px; }
    .wtr-box.wtr-size-col { padding: 9px 8px; gap: 6px; }
    .wtr-box.wtr-size-2x2 { padding: 7px 9px; gap: 3px; }
    .wtr-box.wtr-size-2x2 .wtr-top-bar { min-height: 18px; }
    .wtr-box.wtr-size-2x2 .wtr-icon-btn { width: 20px; height: 20px; }
    .wtr-box.wtr-size-2x2 .wtr-temp-hero { font-size: clamp(20px, 14cqi, 26px); }
    .wtr-box.wtr-size-2x2 .wtr-desc-text { font-size: 10px; }
    .wtr-box.wtr-size-2x2 .wtr-hl-text { font-size: 9px; }
    .wtr-box.wtr-size-2x2 .wtr-hero-icon-wrap { width: 34px; height: 34px; border-radius: 10px; }
    .wtr-box.wtr-size-2x2 .wtr-hero-icon-wrap svg { width: 22px; height: 22px; }
    .wtr-box.wtr-size-2x2 .wtr-metric-pill { padding: 3px 4px; font-size: 9px; border-radius: 7px; }
    .wtr-box.wtr-size-2x2 .wtr-forecast-strip { gap: 3px; }
    .wtr-box.wtr-size-2x2 .wtr-forecast-day { padding: 2.5px 2px; gap: 1px; border-radius: 7px; }
    .wtr-box.wtr-size-2x2 .wtr-forecast-day svg { width: 13px !important; height: 13px !important; }
    .wtr-box.wtr-size-2x2 .wtr-day-label { font-size: 8px; }
    .wtr-box.wtr-size-2x2 .wtr-day-temp { font-size: 9.5px; }
    .wtr-box.wtr-size-2x2 .wtr-day-low { font-size: 7.5px; }

    .wtr-top-bar {
        display: flex; align-items: center; justify-content: space-between;
        min-height: 20px; width: 100%; flex-shrink: 0; gap: 6px;
    }
    .wtr-loc-group {
        display: inline-flex; align-items: center; gap: 5px;
        min-width: 0; flex: 1; overflow: hidden;
    }
    .wtr-loc-name {
        font-size: 12px; font-weight: 700; color: var(--text-primary);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        letter-spacing: -0.15px;
    }
    .wtr-pill-badge {
        font-size: 9px; font-weight: 700; padding: 1.5px 6px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.08); color: var(--text-secondary);
        border: 1px solid rgba(255, 255, 255, 0.1);
        flex-shrink: 0; line-height: 1.25; font-variant-numeric: tabular-nums;
    }
    body.light-mode .wtr-pill-badge {
        background: rgba(15, 23, 42, 0.06); border-color: rgba(15, 23, 42, 0.1);
    }
    .wtr-aqi-pill {
        border: none; padding: 1.5px 6px; border-radius: 999px;
        font-size: 8.5px; font-weight: 800; letter-spacing: 0.02em;
        flex-shrink: 0; line-height: 1.25;
    }
    .wtr-icon-btn {
        width: 22px; height: 22px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.08);
        color: var(--text-secondary); display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.2s, background 0.15s, color 0.15s;
        flex-shrink: 0; padding: 0;
    }
    body.light-mode .wtr-icon-btn {
        background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.09);
    }
    .wtr-icon-btn:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.15); }
    .wtr-icon-btn.spinning svg { animation: wtrSpin 0.75s linear infinite; }
    @keyframes wtrSpin { 100% { transform: rotate(360deg); } }

    /* 1x1 Micro Layout */
    .wtr-micro-body {
        flex: 1; display: flex; flex-direction: column;
        justify-content: space-between; align-items: flex-start; min-height: 0;
    }
    .wtr-micro-top {
        width: 100%; display: flex; align-items: center; justify-content: space-between;
    }
    .wtr-micro-temp {
        font-size: 23px; font-weight: 800; line-height: 0.95;
        letter-spacing: -0.9px; color: var(--text-primary); font-variant-numeric: tabular-nums;
    }
    .wtr-micro-city {
        font-size: 9.5px; font-weight: 700; color: var(--text-primary);
        width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .wtr-micro-sub {
        font-size: 8.5px; font-weight: 600; color: var(--text-secondary);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }

    /* 2x1..4x1 Horizontal Capsule */
    .wtr-row-layout {
        flex: 1; display: flex; align-items: center; justify-content: space-between;
        gap: 10px; min-height: 0; width: 100%; overflow: hidden;
    }
    .wtr-row-primary {
        display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1;
    }
    .wtr-row-temp {
        font-size: 24px; font-weight: 800; letter-spacing: -0.8px; line-height: 1;
        color: var(--text-primary); font-variant-numeric: tabular-nums; flex-shrink: 0;
    }
    .wtr-row-info {
        display: flex; flex-direction: column; min-width: 0; gap: 1px;
    }
    .wtr-row-chips {
        display: flex; align-items: center; gap: 5px; flex-shrink: 0;
    }
    .wtr-chip {
        display: inline-flex; align-items: center; gap: 3px;
        padding: 4px 7px; border-radius: 9px;
        background: rgba(255, 255, 255, 0.055);
        border: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 9.5px; font-weight: 600; color: var(--text-secondary);
        font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    body.light-mode .wtr-chip {
        background: rgba(15, 23, 42, 0.045); border-color: rgba(15, 23, 42, 0.09);
    }

    /* 1x2..1x4 Vertical Column Layout */
    .wtr-col-layout {
        flex: 1; display: flex; flex-direction: column; justify-content: space-between;
        gap: 6px; min-height: 0; overflow: hidden;
    }
    .wtr-col-hero {
        display: flex; flex-direction: column; align-items: center; text-align: center;
        gap: 2px; padding: 4px 0; flex-shrink: 0;
    }
    .wtr-col-stats {
        display: grid; grid-template-columns: 1fr 1fr; gap: 4px; flex-shrink: 0;
    }
    .wtr-col-stat {
        padding: 4px 5px; border-radius: 8px; text-align: center;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex; flex-direction: column; gap: 1px;
    }
    body.light-mode .wtr-col-stat {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }
    .wtr-col-days {
        display: flex; flex-direction: column; gap: 3px; flex: 1;
        justify-content: flex-end; min-height: 0; overflow: hidden;
    }
    .wtr-col-day-row {
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        padding: 4px 6px; border-radius: 8px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 9.5px; font-variant-numeric: tabular-nums;
    }
    body.light-mode .wtr-col-day-row {
        background: rgba(15, 23, 42, 0.035); border-color: rgba(15, 23, 42, 0.07);
    }

    /* 2x2 / 2x3+ Standard Card */
    .wtr-hero-row {
        display: flex; align-items: center; justify-content: space-between;
        gap: 6px; min-height: 0; min-width: 0; flex-shrink: 0; overflow: hidden;
    }
    .wtr-hero-text {
        min-width: 0; flex: 1; overflow: hidden;
    }
    .wtr-temp-hero {
        font-size: clamp(27px, 11.5cqi, 36px); font-weight: 800; color: var(--text-primary);
        line-height: 0.96; letter-spacing: -1px; font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }
    .wtr-desc-text {
        font-size: 11.5px; font-weight: 600; color: var(--text-secondary);
        margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .wtr-hl-text {
        font-size: 10.5px; font-weight: 600; color: var(--text-secondary); opacity: 0.88;
        margin-top: 1px; font-variant-numeric: tabular-nums;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .wtr-hero-icon-wrap {
        width: clamp(36px, 12cqi, 46px); height: clamp(36px, 12cqi, 46px);
        border-radius: 11px; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
        background: rgba(255, 255, 255, 0.055); border: 1px solid rgba(255, 255, 255, 0.08);
    }
    body.light-mode .wtr-hero-icon-wrap {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }

    .wtr-metrics-strip {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 3px; width: 100%; flex-shrink: 0; min-width: 0;
    }
    .wtr-metrics-strip.cols-2 {
        grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px;
    }
    .wtr-metric-pill {
        display: flex; align-items: center; justify-content: center; gap: 4px;
        padding: 4.5px 6px; border-radius: 8px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.07);
        color: var(--text-secondary); font-size: 10px; font-weight: 700;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
        min-width: 0;
    }
    body.light-mode .wtr-metric-pill {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }

    .wtr-forecast-strip {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 4px; width: 100%; margin-top: auto; flex-shrink: 0;
    }
    .wtr-forecast-day {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 2px; padding: 4px 2px; border-radius: 9px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06);
        min-width: 0;
    }
    body.light-mode .wtr-forecast-day {
        background: rgba(15, 23, 42, 0.035); border-color: rgba(15, 23, 42, 0.07);
    }
    .wtr-day-label {
        font-size: 8.5px; font-weight: 700; color: var(--text-secondary); line-height: 1;
    }
    .wtr-day-temp {
        font-size: 10px; font-weight: 800; color: var(--text-primary);
        font-variant-numeric: tabular-nums; line-height: 1;
    }
    .wtr-day-low {
        font-size: 8px; font-weight: 600; color: var(--text-secondary); opacity: 0.75;
        font-variant-numeric: tabular-nums; line-height: 1;
    }

    /* Micro hourly strip (used in 2x3+, 3x3+, 4x3+) */
    .wtr-mini-hourly {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 4px; width: 100%; flex-shrink: 0;
    }
    .wtr-mini-hour {
        display: flex; flex-direction: column; align-items: center; gap: 2px;
        padding: 4px 2px; border-radius: 8px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 8.5px; font-variant-numeric: tabular-nums;
    }
    body.light-mode .wtr-mini-hour {
        background: rgba(15, 23, 42, 0.035); border-color: rgba(15, 23, 42, 0.07);
    }

    /* Wide 3x2..4x4 Bento Dashboard */
    .wtr-wide-grid {
        flex: 1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
        gap: 9px; min-height: 0; min-width: 0; width: 100%; overflow: hidden;
    }
    .wtr-wide-left {
        display: flex; flex-direction: column; justify-content: space-between;
        min-width: 0; min-height: 0; gap: 6px; overflow: hidden;
    }
    .wtr-wide-right {
        display: flex; flex-direction: column; justify-content: space-between;
        gap: 5px; min-width: 0; min-height: 0; overflow: hidden;
    }
    .wtr-daily-list {
        display: flex; flex-direction: column; justify-content: space-between;
        gap: 3px; flex: 1; min-height: 0; min-width: 0; overflow: hidden;
    }
    .wtr-daily-row {
        display: grid; grid-template-columns: 38px 18px minmax(20px, 1fr) 48px;
        align-items: center; gap: 5px; padding: 4px 7px; border-radius: 8px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.055);
        font-size: 10.5px; font-variant-numeric: tabular-nums; min-width: 0;
    }
    body.light-mode .wtr-daily-row {
        background: rgba(15, 23, 42, 0.035); border-color: rgba(15, 23, 42, 0.07);
    }
    @container (max-width: 285px) {
        .wtr-daily-row { grid-template-columns: 34px 16px 1fr; }
        .wtr-daily-row .wtr-bar-track { display: none; }
        .wtr-wide-left .wtr-hero-icon-wrap { width: 32px !important; height: 32px !important; }
        .wtr-wide-left .wtr-hero-icon-wrap svg { width: 22px; height: 22px; }
    }
    .wtr-bar-track {
        height: 4px; border-radius: 999px; background: rgba(148, 163, 184, 0.22);
        position: relative; overflow: hidden; width: 100%;
    }
    .wtr-bar-fill {
        position: absolute; top: 0; bottom: 0; border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #f59e0b);
    }

    /* Pro Detail Modal */
    .wtr-modal-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(5, 10, 20, 0.74);
        display: flex; align-items: center; justify-content: center;
        padding: 16px;
        opacity: 0;
        will-change: opacity;
        transition: opacity 0.14s ease;
    }
    .wtr-modal-overlay.is-closing {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
    }
    .wtr-modal-overlay.is-open {
        opacity: 1;
    }
    @media (min-width: 769px) {
        .wtr-modal-overlay {
            background: rgba(5, 10, 20, 0.65);
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
        }
    }
    .wtr-modal-sheet {
        width: 100%; max-width: 470px; max-height: 90vh;
        overflow-y: auto; scrollbar-width: none;
        background: rgba(17, 22, 36, 0.97);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 24px; color: #f8fafc;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.6);
        display: flex; flex-direction: column;
        opacity: 0.75;
        transform: translate3d(0, 14px, 0) scale(0.975);
        will-change: transform, opacity;
        transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.14s ease;
    }
    .wtr-modal-overlay.is-open .wtr-modal-sheet {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
    }
    .wtr-modal-sheet::-webkit-scrollbar { display: none; }
    body.light-mode .wtr-modal-sheet {
        background: rgba(248, 250, 252, 0.97);
        border-color: rgba(15, 23, 42, 0.12);
        color: #0f172a;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
    }
    .wtr-modal-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 15px 18px 11px; border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    body.light-mode .wtr-modal-head {
        border-bottom-color: rgba(15, 23, 42, 0.08);
    }
    .wtr-modal-hero {
        margin: 14px 18px 0; padding: 16px; border-radius: 18px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        background: linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(99, 102, 241, 0.08));
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    body.light-mode .wtr-modal-hero {
        background: linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(14, 165, 233, 0.06));
        border-color: rgba(15, 23, 42, 0.09);
    }
    .wtr-modal-temp-huge {
        font-size: 46px; font-weight: 800; letter-spacing: -1.6px; line-height: 0.95;
        font-variant-numeric: tabular-nums;
    }
    .wtr-modal-grid {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px; padding: 14px 18px 0;
    }
    @media (max-width: 420px) {
        .wtr-modal-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .wtr-modal-card {
        padding: 10px 11px; border-radius: 13px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex; flex-direction: column; gap: 4px;
    }
    body.light-mode .wtr-modal-card {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }
    .wtr-modal-card-label {
        display: flex; align-items: center; gap: 5px;
        font-size: 9.5px; font-weight: 700; text-transform: uppercase;
        letter-spacing: 0.04em; color: var(--text-secondary, #94a3b8);
    }
    .wtr-modal-card-val {
        font-size: 14px; font-weight: 800; font-variant-numeric: tabular-nums;
    }
    .wtr-modal-card-sub {
        font-size: 10px; font-weight: 600; color: var(--text-secondary, #94a3b8);
    }
    .wtr-modal-section {
        padding: 14px 18px 0;
    }
    .wtr-modal-sec-title {
        font-size: 10px; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.06em; color: var(--text-secondary, #94a3b8);
        margin-bottom: 8px;
    }
    .wtr-modal-track {
        display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px;
        scrollbar-width: none;
    }
    .wtr-modal-track::-webkit-scrollbar { display: none; }
    .wtr-modal-hour-pill {
        flex-shrink: 0; min-width: 50px; padding: 8px 6px; border-radius: 12px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.07);
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        font-variant-numeric: tabular-nums;
    }
    body.light-mode .wtr-modal-hour-pill {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.08);
    }
    .wtr-modal-hour-pill.is-now {
        background: rgba(56, 189, 248, 0.16); border-color: rgba(56, 189, 248, 0.45);
    }
    .wtr-modal-daily-row {
        display: grid; grid-template-columns: 105px 24px 34px 1fr 62px;
        align-items: center; gap: 8px; padding: 8px 6px; border-radius: 10px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        font-variant-numeric: tabular-nums; font-size: 12px;
        cursor: pointer; transition: background 0.14s, border-color 0.14s;
    }
    .wtr-modal-daily-row:hover {
        background: rgba(255, 255, 255, 0.05);
    }
    body.light-mode .wtr-modal-daily-row:hover {
        background: rgba(15, 23, 42, 0.04);
    }
    .wtr-modal-daily-row.is-active {
        background: rgba(56, 189, 248, 0.14);
        border-color: rgba(56, 189, 248, 0.3);
    }
    .wtr-day-nav-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        margin: 12px 18px 0; padding: 5px 6px; border-radius: 13px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.08);
    }
    body.light-mode .wtr-day-nav-bar {
        background: rgba(15, 23, 42, 0.04); border-color: rgba(15, 23, 42, 0.09);
    }
    .wtr-day-nav-btn {
        width: 30px; height: 28px; border-radius: 9px; border: none;
        background: rgba(255, 255, 255, 0.08); color: inherit;
        display: flex; align-items: center; justify-content: center;
        font-size: 15px; font-weight: 800; cursor: pointer;
        transition: background 0.15s, opacity 0.15s;
    }
    body.light-mode .wtr-day-nav-btn {
        background: rgba(15, 23, 42, 0.07);
    }
    .wtr-day-nav-btn:hover:not(:disabled) {
        background: rgba(56, 189, 248, 0.25); color: #38bdf8;
    }
    .wtr-day-nav-btn:disabled {
        opacity: 0.32; cursor: default;
    }
    .wtr-day-nav-title {
        font-size: 12px; font-weight: 800; letter-spacing: -0.1px;
        display: flex; align-items: center; gap: 6px;
    }
    .wtr-hour-detail-bar {
        margin-top: 7px; padding: 6px 10px; border-radius: 10px;
        background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.22);
        font-size: 10.5px; font-weight: 600; display: flex; align-items: center;
        justify-content: space-between; gap: 6px; flex-wrap: wrap;
        font-variant-numeric: tabular-nums;
    }
    .wtr-modal-hour-pill { cursor: pointer; transition: transform 0.12s, background 0.14s; }
    .wtr-modal-hour-pill.is-selected {
        background: rgba(56, 189, 248, 0.24); border-color: rgba(56, 189, 248, 0.7);
    }
    body.light-mode .wtr-modal-daily-row {
        border-bottom-color: rgba(15, 23, 42, 0.07);
    }
    .wtr-modal-daily-row:last-child { border-bottom: none; }
    .wtr-modal-footer {
        margin-top: 12px; padding: 11px 18px 15px;
        display: flex; align-items: center; justify-content: space-between;
        border-top: 1px solid rgba(255, 255, 255, 0.07);
        font-size: 10.5px; color: var(--text-secondary, #94a3b8);
    }
    body.light-mode .wtr-modal-footer {
        border-top-color: rgba(15, 23, 42, 0.08);
    }
    .wtr-modal-btn {
        padding: 6px 13px; border-radius: 9px; font-size: 11px; font-weight: 700;
        background: rgba(255, 255, 255, 0.09); color: inherit;
        border: 1px solid rgba(255, 255, 255, 0.12); cursor: pointer;
    }
    body.light-mode .wtr-modal-btn {
        background: rgba(15, 23, 42, 0.07); border-color: rgba(15, 23, 42, 0.12);
    }
`;

function ensureWeatherStyles() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('progrid-weather-styles')) {
        const s = document.createElement('style');
        s.id = 'progrid-weather-styles';
        s.textContent = WEATHER_STYLES_CSS;
        document.head.appendChild(s);
    }
}

export function degToCompass(deg = 0) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const num = Number(deg);
    if (!Number.isFinite(num)) return 'N';
    return dirs[Math.round((((num % 360) + 360) % 360) / 45) % 8];
}

export function getUvLevel(uv = 0) {
    const val = Number(uv) || 0;
    if (val < 3) return { label: 'Low', color: '#10b981' };
    if (val < 6) return { label: 'Moderate', color: '#f59e0b' };
    if (val < 8) return { label: 'High', color: '#f97316' };
    if (val < 11) return { label: 'Very High', color: '#ef4444' };
    return { label: 'Extreme', color: '#a855f7' };
}

export function getAqiLevel(aqi) {
    const val = Number(aqi);
    if (!Number.isFinite(val) || val <= 0) return { label: 'Fair', color: '#10b981', val: '--' };
    if (val <= 50) return { label: 'Good', color: '#10b981', val: Math.round(val) };
    if (val <= 100) return { label: 'Moderate', color: '#f59e0b', val: Math.round(val) };
    if (val <= 150) return { label: 'Sensitive', color: '#f97316', val: Math.round(val) };
    if (val <= 200) return { label: 'Unhealthy', color: '#ef4444', val: Math.round(val) };
    return { label: 'Hazardous', color: '#a855f7', val: Math.round(val) };
}

export function formatClockTime(isoString = '') {
    if (!isoString || typeof isoString !== 'string' || !isoString.includes('T')) return '--:--';
    return isoString.split('T')[1].slice(0, 5);
}

export function findCurrentHourIndex(times = [], utcOffsetSeconds = 0) {
    if (!Array.isArray(times) || times.length === 0) return 0;
    const localIso = new Date(Date.now() + (Number(utcOffsetSeconds) || 0) * 1000).toISOString().slice(0, 13);
    const idx = times.findIndex(t => typeof t === 'string' && t.startsWith(localIso));
    return idx >= 0 ? idx : 0;
}

export function computeTempBarRange(dayMin, dayMax, globalMin, globalMax) {
    const span = Math.max(1, globalMax - globalMin);
    const leftPct = Math.max(0, Math.min(92, ((dayMin - globalMin) / span) * 100));
    const rightPct = Math.max(leftPct + 8, Math.min(100, ((dayMax - globalMin) / span) * 100));
    return { leftPct: Math.round(leftPct), widthPct: Math.max(8, Math.round(rightPct - leftPct)) };
}

export default class WeatherWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'weather',
            label: 'Live Weather',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
            defaultW: 2,
            defaultH: 2,
            minW: 1,
            minH: 1,
            maxW: 4,
            maxH: 4,
            category: 'lifestyle',
            author: 'MR Prog',
            version: '2.1.1',
            downloads: '42',
            description: 'Minimal Open-Meteo & Air Quality dashboard adaptive across every 1x1 to 4x4 grid size with full telemetry popup.',
            defaultConfig: {
                city: 'Tehran',
                country: 'Iran',
                countryCode: 'IR',
                lat: 35.6892,
                lon: 51.3890,
                unit: 'C',
                showForecast: true,
                lastUpdate: 0,
                bg: '#ffffff'
            }
        };
    }

    constructor(config) {
        super(config);
        this.cacheKey = `progrid_weather_cache_${this.config.id}`;
        this.cachedData = this.loadCachedWeather();
        this.isLoading = false;
    }

    getBaselineWeather() {
        return {
            meta: {
                lat: this.config.lat ?? 35.6892,
                lon: this.config.lon ?? 51.3890,
                unit: this.config.unit || 'C'
            },
            utc_offset_seconds: 12600,
            current: {
                temperature_2m: 19.5,
                apparent_temperature: 19.0,
                relative_humidity_2m: 38,
                wind_speed_10m: 12.4,
                wind_direction_10m: 315,
                surface_pressure: 1016,
                cloud_cover: 20,
                uv_index: 4.2,
                precipitation: 0.0,
                weather_code: 1,
                is_day: 1
            },
            airQuality: { us_aqi: 44, pm2_5: 10.6, pm10: 19.2 },
            daily: {
                time: [0, 1, 2, 3, 4, 5, 6].map(offset => {
                    const d = new Date();
                    d.setDate(d.getDate() + offset);
                    return d.toISOString().slice(0, 10);
                }),
                weather_code: [1, 2, 0, 1, 61, 2, 0],
                temperature_2m_max: [22, 21, 23, 20, 17, 19, 21],
                temperature_2m_min: [12, 11, 13, 11, 9, 10, 11],
                precipitation_probability_max: [0, 10, 0, 5, 65, 20, 0],
                sunrise: ['2026-01-01T06:24', '2026-01-02T06:24'],
                sunset: ['2026-01-01T17:42', '2026-01-02T17:43'],
                uv_index_max: [5.4, 5.1, 6.0, 4.8, 3.2, 5.5, 5.9]
            },
            timestamp: 0
        };
    }

    loadCachedWeather() {
        if (typeof localStorage !== 'undefined') {
            try {
                const raw = localStorage.getItem(this.cacheKey);
                if (raw) return JSON.parse(raw);
            } catch {}
        }
        return this.getBaselineWeather();
    }

    saveCachedWeather(data) {
        if (typeof localStorage === 'undefined') return;
        try {
            localStorage.setItem(this.cacheKey, JSON.stringify(data));
        } catch {}
    }

    doesCacheMatchConfig() {
        const meta = this.cachedData?.meta;
        if (!meta) return false;
        const lat = Number(this.config.lat ?? 35.6892);
        const lon = Number(this.config.lon ?? 51.3890);
        const unit = this.config.unit || 'C';
        return Math.abs(Number(meta.lat) - lat) < 0.02
            && Math.abs(Number(meta.lon) - lon) < 0.02
            && meta.unit === unit;
    }

    getWeatherInfo(code, isDay = 1) {
        const item = WMO_CODES[code] || { desc: 'Fair', iconDay: 'sun-cloud', iconNight: 'moon-cloud', tone: 'clear' };
        const iconKey = isDay ? item.iconDay : item.iconNight;
        const svg = WEATHER_SVGS[iconKey] || WEATHER_SVGS['cloud-sun'];
        return { desc: item.desc, tone: item.tone || 'clear', iconSvg: svg };
    }

    async fetchLiveWeather() {
        if (this.isLoading) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
        this.isLoading = true;

        const lat = this.config.lat !== undefined ? this.config.lat : 35.6892;
        const lon = this.config.lon !== undefined ? this.config.lon : 51.3890;
        const unit = this.config.unit || 'C';
        const tempUnit = unit === 'F' ? 'fahrenheit' : 'celsius';
        const windUnit = unit === 'F' ? 'mph' : 'kmh';

        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
            + `&forecast_days=7`
            + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover,uv_index`
            + `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,precipitation_probability,wind_speed_10m,uv_index`
            + `&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max,wind_speed_10m_max,wind_direction_10m_dominant`
            + `&timezone=auto&temperature_unit=${tempUnit}&wind_speed_unit=${windUnit}`;

        const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10&timezone=auto`;

        try {
            const fetchWithTimeout = (url, ms) => {
                const c = new AbortController();
                const t = setTimeout(() => c.abort(), ms);
                return fetch(url, { signal: c.signal })
                    .then(r => r.ok ? r.json() : null)
                    .finally(() => clearTimeout(t));
            };
            const [forecastRes, aqiRes] = await Promise.allSettled([
                fetchWithTimeout(forecastUrl, 4500),
                fetchWithTimeout(aqiUrl, 3200)
            ]);

            const forecastData = forecastRes.status === 'fulfilled' ? forecastRes.value : null;
            const aqiData = aqiRes.status === 'fulfilled' ? aqiRes.value : null;

            if (forecastData && forecastData.current) {
                this.cachedData = {
                    meta: { lat: Number(lat), lon: Number(lon), unit },
                    utc_offset_seconds: forecastData.utc_offset_seconds ?? 0,
                    current: forecastData.current,
                    daily: forecastData.daily || {},
                    hourly: forecastData.hourly || {},
                    airQuality: aqiData?.current || this.cachedData?.airQuality || null,
                    timestamp: Date.now()
                };
                this.saveCachedWeather(this.cachedData);
                if (!document.body.classList.contains('is-interacting')) {
                    this.updateConfig({ lastUpdate: Date.now() }, true);
                }
            }
        } catch (err) {
            console.warn('[WeatherWidget] Network sync bypassed:', err.message);
        } finally {
            this.isLoading = false;
        }
    }

    scaleSvg(svg, size) {
        return svg.replace(/width="\d+"\s+height="\d+"/, `width="${size}" height="${size}"`);
    }

    renderRefreshBtn(id, small = false) {
        const s = small ? 10 : 12;
        return `
            <button type="button" class="wtr-icon-btn" id="wtr-refresh-${id}" title="Refresh Weather" ${small ? 'style="width:18px; height:18px;"' : ''}>
                <svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
            </button>
        `;
    }

    getTelemetrySnapshot() {
        const data = this.cachedData || this.loadCachedWeather();
        const current = data.current || {};
        const daily = data.daily || {};
        const hourly = data.hourly || null;
        const aqi = data.airQuality || {};

        const unitSymbol = this.config.unit === 'F' ? '°F' : '°C';
        const windUnitLabel = this.config.unit === 'F' ? 'mph' : 'km/h';
        const temp = current.temperature_2m !== undefined ? Math.round(current.temperature_2m) : '--';
        const feelsLike = current.apparent_temperature !== undefined ? Math.round(current.apparent_temperature) : temp;
        const humidity = current.relative_humidity_2m ?? 0;
        const wind = Math.round(current.wind_speed_10m ?? 0);
        const windDir = degToCompass(current.wind_direction_10m ?? 0);
        const precip = current.precipitation !== undefined ? Number(current.precipitation).toFixed(1) : '0.0';
        const pressure = current.surface_pressure ? Math.round(current.surface_pressure) : 1016;
        const clouds = current.cloud_cover !== undefined ? Math.round(current.cloud_cover) : 0;
        const uvVal = current.uv_index !== undefined ? Number(current.uv_index).toFixed(1) : '0.0';
        const uvMeta = getUvLevel(uvVal);
        const aqiMeta = getAqiLevel(aqi.us_aqi);
        const pm25 = aqi.pm2_5 !== undefined ? Number(aqi.pm2_5).toFixed(1) : '--';
        const isDay = current.is_day !== undefined ? current.is_day : 1;
        const weatherInfo = this.getWeatherInfo(current.weather_code ?? 0, isDay);

        const highToday = (daily.temperature_2m_max?.[0] !== undefined) ? Math.round(daily.temperature_2m_max[0]) : temp;
        const lowToday = (daily.temperature_2m_min?.[0] !== undefined) ? Math.round(daily.temperature_2m_min[0]) : temp;
        const sunrise = formatClockTime(daily.sunrise?.[0]);
        const sunset = formatClockTime(daily.sunset?.[0]);
        const rainProbToday = daily.precipitation_probability_max?.[0] ?? 0;

        return {
            data, current, daily, hourly, aqi,
            unitSymbol, windUnitLabel, temp, feelsLike, humidity, wind, windDir,
            precip, pressure, clouds, uvVal, uvMeta, aqiMeta, pm25,
            isDay, weatherInfo, highToday, lowToday, sunrise, sunset, rainProbToday,
            utcOffset: data.utc_offset_seconds ?? 0
        };
    }

    renderDailyStrip(snap, count = 4) {
        const { daily, temp } = snap;
        if (!Array.isArray(daily.time) || !daily.time.length) return '';
        let html = '<div class="wtr-forecast-strip">';
        for (let i = 0; i < Math.min(count, daily.time.length); i++) {
            const d = new Date(daily.time[i] + 'T00:00:00');
            const dayName = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
            const info = this.getWeatherInfo(daily.weather_code?.[i] ?? 0, 1);
            const maxT = Math.round(daily.temperature_2m_max?.[i] ?? temp);
            const minT = Math.round(daily.temperature_2m_min?.[i] ?? temp);
            html += `
                <div class="wtr-forecast-day">
                    <span class="wtr-day-label">${dayName}</span>
                    <div style="width:15px; height:15px; display:flex; align-items:center; justify-content:center;">
                        ${this.scaleSvg(info.iconSvg, 14)}
                    </div>
                    <span class="wtr-day-temp">${maxT}°</span>
                    <span class="wtr-day-low">${minT}°</span>
                </div>
            `;
        }
        return html + '</div>';
    }

    renderMiniHourly(snap, count = 5) {
        const { hourly, temp, utcOffset } = snap;
        const items = [];
        if (hourly && Array.isArray(hourly.time) && hourly.time.length) {
            const start = findCurrentHourIndex(hourly.time, utcOffset);
            for (let i = start; i < Math.min(hourly.time.length, start + count); i++) {
                const hr = parseInt(hourly.time[i].split('T')[1].split(':')[0], 10);
                const label = i === start ? 'Now' : `${String(hr).padStart(2, '0')}h`;
                const info = this.getWeatherInfo(hourly.weather_code?.[i] ?? 0, (hr >= 6 && hr < 18) ? 1 : 0);
                const t = Math.round(hourly.temperature_2m?.[i] ?? temp);
                items.push({ label, iconSvg: info.iconSvg, t, isNow: i === start });
            }
        } else {
            for (let h = 0; h < count; h++) {
                const d = new Date(Date.now() + h * 3600000);
                const label = h === 0 ? 'Now' : `${String(d.getHours()).padStart(2, '0')}h`;
                items.push({ label, iconSvg: snap.weatherInfo.iconSvg, t: temp, isNow: h === 0 });
            }
        }
        return `
            <div class="wtr-mini-hourly" style="grid-template-columns: repeat(${items.length}, minmax(0, 1fr));">
                ${items.map(it => `
                    <div class="wtr-mini-hour" style="${it.isNow ? 'background:rgba(56,189,248,0.14); border-color:rgba(56,189,248,0.3);' : ''}">
                        <span style="color:${it.isNow ? '#38bdf8' : 'var(--text-secondary)'}; font-weight:700;">${it.label}</span>
                        ${this.scaleSvg(it.iconSvg, 14)}
                        <span style="color:var(--text-primary); font-weight:800;">${it.t}°</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderDailyRows(snap, count = 5) {
        const { daily, temp } = snap;
        const times = Array.isArray(daily.time) ? daily.time.slice(0, count) : [];
        if (!times.length) return '';
        const allMax = times.map((_, i) => Math.round(daily.temperature_2m_max?.[i] ?? temp));
        const allMin = times.map((_, i) => Math.round(daily.temperature_2m_min?.[i] ?? temp));
        const globalMax = Math.max(...allMax);
        const globalMin = Math.min(...allMin);

        return `<div class="wtr-daily-list">
            ${times.map((dateStr, i) => {
                const d = new Date(dateStr + 'T00:00:00');
                const dayName = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
                const info = this.getWeatherInfo(daily.weather_code?.[i] ?? 0, 1);
                const maxT = allMax[i];
                const minT = allMin[i];
                const bar = computeTempBarRange(minT, maxT, globalMin, globalMax);
                return `
                    <div class="wtr-daily-row">
                        <span style="font-weight:700; color:var(--text-primary);">${dayName}</span>
                        <div style="display:flex; align-items:center; justify-content:center;">${this.scaleSvg(info.iconSvg, 15)}</div>
                        <div class="wtr-bar-track"><div class="wtr-bar-fill" style="left:${bar.leftPct}%; width:${bar.widthPct}%;"></div></div>
                        <span style="text-align:right; color:var(--text-primary); font-weight:700;">${maxT}° <span style="opacity:0.6; font-weight:600;">${minT}°</span></span>
                    </div>
                `;
            }).join('')}
        </div>`;
    }

    renderNoForecastCards(snap) {
        return `
            <div class="wtr-forecast-strip" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
                <div class="wtr-forecast-day">
                    <span class="wtr-day-label">Sun</span>
                    <span class="wtr-day-temp">${snap.sunrise}</span>
                    <span class="wtr-day-low">↗ ${snap.sunset}</span>
                </div>
                <div class="wtr-forecast-day">
                    <span class="wtr-day-label">Press</span>
                    <span class="wtr-day-temp">${snap.pressure}</span>
                    <span class="wtr-day-low">hPa</span>
                </div>
                <div class="wtr-forecast-day">
                    <span class="wtr-day-label">AQI</span>
                    <span class="wtr-day-temp" style="color:${snap.aqiMeta.color};">${snap.aqiMeta.val}</span>
                    <span class="wtr-day-low">${snap.aqiMeta.label}</span>
                </div>
            </div>
        `;
    }

    render() {
        ensureWeatherStyles();
        const id = this.config.id;
        const w = Number(this.config.w ?? 2);
        const h = Number(this.config.h ?? 2);
        const city = this.config.city || 'Tehran';
        const showForecast = this.config.showForecast !== false;
        const snap = this.getTelemetrySnapshot();
        const toneClass = `wtr-tone-${snap.weatherInfo.tone} ${snap.isDay ? 'wtr-day' : 'wtr-night'}`;

        // 1. Micro 1x1 Tile
        if (w === 1 && h === 1) {
            return `
                <div class="wtr-box wtr-size-1x1 ${toneClass}" id="wtr-box-${id}">
                    <div class="wtr-micro-body">
                        <div class="wtr-micro-top">
                            ${this.scaleSvg(snap.weatherInfo.iconSvg, 22)}
                            <span class="wtr-pill-badge" style="font-size:8px; padding:1px 4px;">${snap.highToday}°/${snap.lowToday}°</span>
                        </div>
                        <div class="wtr-micro-temp">${snap.temp}°</div>
                        <div style="width:100%;">
                            <div class="wtr-micro-city">${city}</div>
                            <div class="wtr-micro-sub">${snap.weatherInfo.desc}</div>
                        </div>
                    </div>
                </div>
            `;
        }

        // 2. Horizontal Row Strip (2x1, 3x1, 4x1)
        if (h === 1) {
            return `
                <div class="wtr-box wtr-size-row ${toneClass}" id="wtr-box-${id}">
                    <div class="wtr-row-layout">
                        <div class="wtr-row-primary">
                            ${this.scaleSvg(snap.weatherInfo.iconSvg, 28)}
                            <span class="wtr-row-temp">${snap.temp}°</span>
                            <div class="wtr-row-info">
                                <span class="wtr-loc-name">${city}</span>
                                <span style="font-size:9.5px; font-weight:600; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${snap.weatherInfo.desc}</span>
                            </div>
                        </div>
                        <div class="wtr-row-chips">
                            <span class="wtr-chip">H ${snap.highToday}° L ${snap.lowToday}°</span>
                            ${w >= 3 ? `<span class="wtr-chip">💧 ${snap.humidity}%</span>` : ''}
                            ${w >= 3 ? `<span class="wtr-chip">💨 ${snap.wind} ${snap.windUnitLabel}</span>` : ''}
                            ${w >= 4 ? `<span class="wtr-chip" style="color:${snap.aqiMeta.color};">AQI ${snap.aqiMeta.val}</span>` : ''}
                            ${this.renderRefreshBtn(id, true)}
                        </div>
                    </div>
                </div>
            `;
        }

        // 3. Vertical Narrow Column (1x2, 1x3, 1x4)
        if (w === 1) {
            const dayCount = h === 2 ? 2 : (h === 3 ? 3 : 4);
            return `
                <div class="wtr-box wtr-size-col ${toneClass}" id="wtr-box-${id}">
                    <div class="wtr-top-bar" style="min-height:16px;">
                        <span class="wtr-loc-name" style="font-size:10px;">${city}</span>
                        ${this.renderRefreshBtn(id, true)}
                    </div>
                    <div class="wtr-col-layout">
                        <div class="wtr-col-hero">
                            ${this.scaleSvg(snap.weatherInfo.iconSvg, 28)}
                            <div class="wtr-temp-hero" style="font-size:24px; margin-top:2px;">${snap.temp}°</div>
                            <span style="font-size:9px; font-weight:600; color:var(--text-secondary); max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${snap.weatherInfo.desc}</span>
                        </div>
                        ${h >= 3 ? `
                            <div class="wtr-col-stats">
                                <div class="wtr-col-stat"><span class="wtr-day-label">Humid</span><span class="wtr-day-temp">${snap.humidity}%</span></div>
                                <div class="wtr-col-stat"><span class="wtr-day-label">Wind</span><span class="wtr-day-temp">${snap.wind}</span></div>
                            </div>
                        ` : ''}
                        <div class="wtr-col-days">
                            ${showForecast && Array.isArray(snap.daily.time) ? snap.daily.time.slice(0, dayCount).map((dateStr, i) => {
                                const d = new Date(dateStr + 'T00:00:00');
                                const dayName = i === 0 ? 'Now' : d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
                                const info = this.getWeatherInfo(snap.daily.weather_code?.[i] ?? 0, 1);
                                const maxT = Math.round(snap.daily.temperature_2m_max?.[i] ?? snap.temp);
                                return `
                                    <div class="wtr-col-day-row">
                                        <span style="color:var(--text-secondary); font-weight:700;">${dayName}</span>
                                        ${this.scaleSvg(info.iconSvg, 13)}
                                        <span style="color:var(--text-primary); font-weight:800;">${maxT}°</span>
                                    </div>
                                `;
                            }).join('') : `
                                <div class="wtr-col-day-row"><span style="color:var(--text-secondary);">H/L</span><span style="font-weight:800;">${snap.highToday}°/${snap.lowToday}°</span></div>
                                <div class="wtr-col-day-row"><span style="color:var(--text-secondary);">UV</span><span style="font-weight:800; color:${snap.uvMeta.color};">${snap.uvVal}</span></div>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }

        // 4. Wide Bento Dashboard (3x2, 4x2, 3x3, 4x3, 4x4)
        if (w >= 3) {
            const rowCount = h >= 3 ? 6 : 4;
            return `
                <div class="wtr-box ${toneClass}" id="wtr-box-${id}">
                    <div class="wtr-top-bar">
                        <div class="wtr-loc-group">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                            <span class="wtr-loc-name">${city}</span>
                            <span class="wtr-aqi-pill" style="background:${snap.aqiMeta.color}22; color:${snap.aqiMeta.color};">AQI ${snap.aqiMeta.val}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:5px;">
                            <span class="wtr-pill-badge">UV ${snap.uvVal}</span>
                            ${this.renderRefreshBtn(id)}
                        </div>
                    </div>
                    <div class="wtr-wide-grid">
                        <div class="wtr-wide-left">
                            <div class="wtr-hero-row">
                                <div class="wtr-hero-text">
                                    <div class="wtr-temp-hero">${snap.temp}${snap.unitSymbol}</div>
                                    <div class="wtr-desc-text">${snap.weatherInfo.desc}</div>
                                    <div class="wtr-hl-text">Feels ${snap.feelsLike}° · ${snap.highToday}°/${snap.lowToday}°</div>
                                </div>
                                <div class="wtr-hero-icon-wrap">
                                    ${this.scaleSvg(snap.weatherInfo.iconSvg, 28)}
                                </div>
                            </div>
                            <div class="wtr-metrics-strip ${w === 3 ? 'cols-2' : ''}">
                                <div class="wtr-metric-pill" title="Humidity"><span>💧 ${snap.humidity}%</span></div>
                                <div class="wtr-metric-pill" title="Wind"><span>💨 ${snap.wind} ${snap.windDir}</span></div>
                                ${w >= 4 ? `<div class="wtr-metric-pill" title="Pressure"><span>⏱ ${snap.pressure}</span></div>` : ''}
                            </div>
                            ${h >= 3 ? this.renderMiniHourly(snap, 4) : ''}
                        </div>
                        <div class="wtr-wide-right">
                            ${showForecast
                                ? this.renderDailyRows(snap, rowCount)
                                : `${this.renderMiniHourly(snap, 5)}${this.renderNoForecastCards(snap)}`
                            }
                        </div>
                    </div>
                </div>
            `;
        }

        // 5. Standard 2x2 / 2x3 / 2x4 Card
        const sizeCls = (w === 2 && h === 2) ? 'wtr-size-2x2' : '';
        return `
            <div class="wtr-box ${toneClass} ${sizeCls}" id="wtr-box-${id}">
                <div class="wtr-top-bar">
                    <div class="wtr-loc-group">
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        <span class="wtr-loc-name">${city}</span>
                        <span class="wtr-pill-badge">${snap.unitSymbol}</span>
                    </div>
                    ${this.renderRefreshBtn(id, true)}
                </div>

                <div class="wtr-hero-row">
                    <div style="min-width:0; flex:1;">
                        <div class="wtr-temp-hero">${snap.temp}°</div>
                        <div class="wtr-desc-text">${snap.weatherInfo.desc}</div>
                        <div class="wtr-hl-text">H ${snap.highToday}° · L ${snap.lowToday}° · Feels ${snap.feelsLike}°</div>
                    </div>
                    <div class="wtr-hero-icon-wrap">
                        ${this.scaleSvg(snap.weatherInfo.iconSvg, 30)}
                    </div>
                </div>

                <div class="wtr-metrics-strip">
                    <div class="wtr-metric-pill" title="Humidity"><span>💧 ${snap.humidity}%</span></div>
                    <div class="wtr-metric-pill" title="Wind"><span>💨 ${snap.wind}</span></div>
                    <div class="wtr-metric-pill" title="Air Quality"><span style="color:${snap.aqiMeta.color};">AQI ${snap.aqiMeta.val}</span></div>
                </div>

                ${h >= 3 ? this.renderMiniHourly(snap, 4) : ''}

                ${showForecast
                    ? (h >= 3 ? this.renderDailyRows(snap, h >= 4 ? 5 : 4) : this.renderDailyStrip(snap, 4))
                    : this.renderNoForecastCards(snap)
                }
            </div>
        `;
    }

    onDestroy() {
        if (typeof window !== 'undefined' && this._onOnline) {
            window.removeEventListener('online', this._onOnline);
        }
        this._onOnline = null;
        this._onlineSyncBound = false;
    }

    postRender(el) {
        const id = this.config.id;
        const box = el.querySelector(`#wtr-box-${id}`);
        if (!box) return;

        const now = Date.now();
        const last = this.config.lastUpdate || 0;
        const missingFull7d = !Array.isArray(this.cachedData?.hourly?.wind_speed_10m);
        const needsSync = (now - last > 600000) || last === 0 || !this.doesCacheMatchConfig() || missingFull7d;
        if (typeof navigator !== 'undefined' && navigator.onLine !== false && needsSync && !this.isLoading) {
            this.fetchLiveWeather();
        }

        if (typeof window !== 'undefined' && !this._onlineSyncBound) {
            this._onlineSyncBound = true;
            this._onOnline = () => {
                if (!this.isLoading) {
                    this.fetchLiveWeather();
                }
            };
            window.addEventListener('online', this._onOnline);
        }

        box.style.cursor = 'pointer';
        let pointerDownPos = null;
        box.addEventListener('pointerdown', (e) => {
            pointerDownPos = { x: e.clientX, y: e.clientY };
        });
        box.addEventListener('click', (e) => {
            if (e.target.closest(`#wtr-refresh-${id}`)) return;
            if (document.body.classList.contains('edit-mode') || window.isEditMode) return;
            if (pointerDownPos) {
                const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
                if (dist > 8) return;
            }
            this.openDetailModal();
        });

        const refreshBtn = box.querySelector(`#wtr-refresh-${id}`);
        if (refreshBtn) {
            refreshBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
            refreshBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (!navigator.onLine) {
                    if (window.showToast) window.showToast('Offline: showing cached forecast');
                    return;
                }
                refreshBtn.classList.add('spinning');
                await this.fetchLiveWeather();
                refreshBtn.classList.remove('spinning');
                if (window.showToast) window.showToast(`Updated weather for ${this.config.city || 'location'}`);
                if (navigator.vibrate) navigator.vibrate(25);
            });
        }
    }

    buildModalHtml(selectedDayIdx = 0, selectedHourIdx = null) {
        const city = this.config.city || 'Tehran';
        const country = this.config.country || this.config.countryCode || 'Iran';
        const latStr = Number(this.config.lat ?? 35.6892).toFixed(2);
        const lonStr = Number(this.config.lon ?? 51.3890).toFixed(2);
        const snap = this.getTelemetrySnapshot();

        const dayCount = Array.isArray(snap.daily.time) ? Math.min(7, snap.daily.time.length) : 1;
        const dayIdx = Math.max(0, Math.min(dayCount - 1, Number(selectedDayIdx) || 0));
        const isToday = dayIdx === 0;
        const targetDateStr = snap.daily.time?.[dayIdx] || new Date().toISOString().slice(0, 10);
        const targetDateObj = new Date(targetDateStr + 'T00:00:00');
        const dayFullLabel = isToday
            ? `Today · ${targetDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`
            : targetDateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

        // Compute hourly slots for the chosen day (up to 24h for future days, or all remaining/today hours for Day 0)
        const dayHours = [];
        if (snap.hourly && Array.isArray(snap.hourly.time) && snap.hourly.time.length > 0) {
            const currentGlobalHourIdx = findCurrentHourIndex(snap.hourly.time, snap.utcOffset);
            for (let i = 0; i < snap.hourly.time.length; i++) {
                const tStr = snap.hourly.time[i];
                if (!tStr || !tStr.startsWith(targetDateStr)) continue;
                if (isToday && i < currentGlobalHourIdx) continue;
                const hourNum = parseInt(tStr.split('T')[1].split(':')[0], 10);
                const isNow = isToday && i === currentGlobalHourIdx;
                dayHours.push({
                    globalIdx: i,
                    hourNum,
                    isNow,
                    label: isNow ? 'Now' : `${String(hourNum).padStart(2, '0')}:00`,
                    temp: Math.round(snap.hourly.temperature_2m?.[i] ?? snap.temp),
                    feels: Math.round(snap.hourly.apparent_temperature?.[i] ?? snap.hourly.temperature_2m?.[i] ?? snap.feelsLike),
                    humidity: Math.round(snap.hourly.relative_humidity_2m?.[i] ?? snap.humidity),
                    wind: Math.round(snap.hourly.wind_speed_10m?.[i] ?? snap.wind),
                    uv: Number(snap.hourly.uv_index?.[i] ?? 0).toFixed(1),
                    prob: snap.hourly.precipitation_probability?.[i] ?? 0,
                    code: snap.hourly.weather_code?.[i] ?? 0
                });
            }
            // Also append early next morning hours if Today has < 8 hours left before midnight
            if (isToday && dayHours.length < 8) {
                for (let i = currentGlobalHourIdx + dayHours.length; i < Math.min(snap.hourly.time.length, currentGlobalHourIdx + 12); i++) {
                    const tStr = snap.hourly.time[i];
                    const hourNum = parseInt(tStr.split('T')[1].split(':')[0], 10);
                    dayHours.push({
                        globalIdx: i,
                        hourNum,
                        isNow: false,
                        label: `${String(hourNum).padStart(2, '0')}:00`,
                        temp: Math.round(snap.hourly.temperature_2m?.[i] ?? snap.temp),
                        feels: Math.round(snap.hourly.apparent_temperature?.[i] ?? snap.hourly.temperature_2m?.[i] ?? snap.feelsLike),
                        humidity: Math.round(snap.hourly.relative_humidity_2m?.[i] ?? snap.humidity),
                        wind: Math.round(snap.hourly.wind_speed_10m?.[i] ?? snap.wind),
                        uv: Number(snap.hourly.uv_index?.[i] ?? 0).toFixed(1),
                        prob: snap.hourly.precipitation_probability?.[i] ?? 0,
                        code: snap.hourly.weather_code?.[i] ?? 0
                    });
                }
            }
        }

        const activeHourIdx = (selectedHourIdx !== null && dayHours.some(h => h.globalIdx === selectedHourIdx))
            ? selectedHourIdx
            : (dayHours[0]?.globalIdx ?? null);
        const activeHourObj = dayHours.find(h => h.globalIdx === activeHourIdx) || null;

        let hourlyPills = '';
        if (dayHours.length > 0) {
            hourlyPills = dayHours.map(h => {
                const info = this.getWeatherInfo(h.code, (h.hourNum >= 6 && h.hourNum < 18) ? 1 : 0);
                const isSel = h.globalIdx === activeHourIdx;
                return `
                    <button type="button" class="wtr-modal-hour-pill ${h.isNow ? 'is-now' : ''} ${isSel ? 'is-selected' : ''}" data-hour-idx="${h.globalIdx}" style="color:inherit;">
                        <span style="font-size:10px; font-weight:700; color:${h.isNow || isSel ? '#38bdf8' : 'var(--text-secondary, #94a3b8)'};">${h.label}</span>
                        ${this.scaleSvg(info.iconSvg, 20)}
                        <span style="font-size:12px; font-weight:800;">${h.temp}°</span>
                        <span style="font-size:9px; color:${h.prob >= 20 ? '#38bdf8' : 'var(--text-secondary, #94a3b8)'}; opacity:${h.prob >= 20 ? 1 : 0.7};">${h.prob > 0 ? `💧${h.prob}%` : `${h.wind}${snap.windUnitLabel[0]}`}</span>
                    </button>
                `;
            }).join('');
        } else {
            hourlyPills = `<div style="font-size:11px; color:var(--text-secondary); padding:8px 0;">Full 7-day hourly cache syncs automatically when online.</div>`;
        }

        // Compute Day-specific Telemetry Metrics (works offline across all 7 days)
        const dMax = Math.round(snap.daily.temperature_2m_max?.[dayIdx] ?? snap.highToday);
        const dMin = Math.round(snap.daily.temperature_2m_min?.[dayIdx] ?? snap.lowToday);
        const dCode = isToday ? (snap.current.weather_code ?? 0) : (snap.daily.weather_code?.[dayIdx] ?? 0);
        const dInfo = this.getWeatherInfo(dCode, isToday ? snap.isDay : 1);
        const dHeroTemp = isToday ? snap.temp : dMax;
        const dFeels = isToday
            ? snap.feelsLike
            : Math.round(snap.daily.apparent_temperature_max?.[dayIdx] ?? dMax);
        const dUvVal = isToday ? snap.uvVal : Number(snap.daily.uv_index_max?.[dayIdx] ?? snap.uvVal).toFixed(1);
        const dUvMeta = getUvLevel(dUvVal);
        const dWind = isToday ? snap.wind : Math.round(snap.daily.wind_speed_10m_max?.[dayIdx] ?? snap.wind);
        const dWindDir = isToday ? snap.windDir : degToCompass(snap.daily.wind_direction_10m_dominant?.[dayIdx] ?? 0);
        const dSunrise = formatClockTime(snap.daily.sunrise?.[dayIdx]) || snap.sunrise;
        const dSunset = formatClockTime(snap.daily.sunset?.[dayIdx]) || snap.sunset;
        const dRainProb = snap.daily.precipitation_probability_max?.[dayIdx] ?? snap.rainProbToday;
        const dPrecip = isToday
            ? snap.precip
            : Number(snap.daily.precipitation_sum?.[dayIdx] ?? 0).toFixed(1);
        const dAvgHumid = dayHours.length > 0
            ? Math.round(dayHours.reduce((acc, cur) => acc + cur.humidity, 0) / dayHours.length)
            : snap.humidity;

        // 7-Day Extended Forecast rows (each clickable to inspect that day!)
        let dailyItems = '';
        if (Array.isArray(snap.daily.time) && snap.daily.time.length > 0) {
            const count = Math.min(7, snap.daily.time.length);
            const maxArr = snap.daily.time.slice(0, count).map((_, i) => Math.round(snap.daily.temperature_2m_max?.[i] ?? snap.temp));
            const minArr = snap.daily.time.slice(0, count).map((_, i) => Math.round(snap.daily.temperature_2m_min?.[i] ?? snap.temp));
            const globalMax = Math.max(...maxArr);
            const globalMin = Math.min(...minArr);

            for (let i = 0; i < count; i++) {
                const dayDate = new Date(snap.daily.time[i] + 'T00:00:00');
                const dayName = i === 0 ? 'Today' : dayDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                const rowInfo = this.getWeatherInfo(snap.daily.weather_code?.[i] ?? 0, 1);
                const maxT = maxArr[i];
                const minT = minArr[i];
                const prob = snap.daily.precipitation_probability_max?.[i] ?? 0;
                const bar = computeTempBarRange(minT, maxT, globalMin, globalMax);

                dailyItems += `
                    <div class="wtr-modal-daily-row ${i === dayIdx ? 'is-active' : ''}" data-day-idx="${i}">
                        <span style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${dayName}</span>
                        <div style="display:flex; align-items:center; justify-content:center;">${this.scaleSvg(rowInfo.iconSvg, 19)}</div>
                        <span style="font-size:10px; font-weight:700; color:#38bdf8; text-align:right;">${prob >= 15 ? `${prob}%` : ''}</span>
                        <div class="wtr-bar-track" style="height:5px;"><div class="wtr-bar-fill" style="left:${bar.leftPct}%; width:${bar.widthPct}%;"></div></div>
                        <span style="text-align:right; font-weight:800;">${maxT}° <span style="opacity:0.55; font-weight:600;">${minT}°</span></span>
                    </div>
                `;
            }
        }

        const updatedTime = snap.data.timestamp
            ? new Date(snap.data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : 'Cached';
        const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;

        return `
            <div class="wtr-modal-overlay">
                <div class="wtr-modal-sheet">
                    <div class="wtr-modal-head">
                        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                            <div style="min-width:0;">
                                <div style="font-size:14px; font-weight:800; letter-spacing:-0.2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${city}, ${country}</div>
                                <div style="font-size:10px; color:var(--text-secondary, #94a3b8); font-family:monospace;">${latStr}°, ${lonStr}° · ${isOnline ? `Synced ${updatedTime}` : `Offline Cache (${updatedTime})`}</div>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <button type="button" class="wtr-modal-btn" id="wtr-modal-sync-btn" title="Refresh 7-Day Forecast">Sync</button>
                            <button type="button" class="wtr-modal-close" style="background:rgba(148,163,184,0.16); border:none; color:inherit; width:28px; height:28px; border-radius:50%; font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center;">✕</button>
                        </div>
                    </div>

                    <!-- Unified Prev / Next 7-Day Switcher -->
                    <div class="wtr-day-nav-bar">
                        <button type="button" class="wtr-day-nav-btn" id="wtr-day-prev" ${dayIdx <= 0 ? 'disabled' : ''} title="Previous Day">&lsaquo;</button>
                        <div class="wtr-day-nav-title">
                            <span>${dayFullLabel}</span>
                            <span class="wtr-pill-badge" style="font-size:9px;">Day ${dayIdx + 1} / ${dayCount}</span>
                        </div>
                        <button type="button" class="wtr-day-nav-btn" id="wtr-day-next" ${dayIdx >= dayCount - 1 ? 'disabled' : ''} title="Next Day">&rsaquo;</button>
                    </div>

                    <div class="wtr-modal-hero">
                        <div>
                            <div class="wtr-modal-temp-huge">${dHeroTemp}${snap.unitSymbol}</div>
                            <div style="font-size:14px; font-weight:700; margin-top:4px;">${dInfo.desc}</div>
                            <div style="font-size:11.5px; color:var(--text-secondary, #94a3b8); margin-top:2px;">
                                Feels ${dFeels}${snap.unitSymbol} · High ${dMax}° · Low ${dMin}°
                            </div>
                            ${isToday ? `
                                <div style="margin-top:8px; display:inline-flex; align-items:center; gap:6px;">
                                    <span class="wtr-aqi-pill" style="background:${snap.aqiMeta.color}24; color:${snap.aqiMeta.color}; padding:3px 8px; font-size:10px;">
                                        US AQI ${snap.aqiMeta.val} · ${snap.aqiMeta.label}
                                    </span>
                                    <span style="font-size:10px; color:var(--text-secondary, #94a3b8);">PM2.5: ${snap.pm25} µg/m³</span>
                                </div>
                            ` : `<div style="margin-top:7px; font-size:10.5px; color:#38bdf8; font-weight:700;">Offline 7-Day Hourly Forecast Ready</div>`}
                        </div>
                        <div class="wtr-hero-icon-wrap" style="width:62px; height:62px; border-radius:16px;">
                            ${this.scaleSvg(dInfo.iconSvg, 46)}
                        </div>
                    </div>

                    <div class="wtr-modal-grid">
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">${isToday ? 'UV Index' : 'Max UV'}</div>
                            <div class="wtr-modal-card-val">${dUvVal}</div>
                            <div class="wtr-modal-card-sub" style="color:${dUvMeta.color}; font-weight:700;">${dUvMeta.label}</div>
                        </div>
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">${isToday ? 'Wind' : 'Peak Wind'}</div>
                            <div class="wtr-modal-card-val">${dWind} ${snap.windUnitLabel}</div>
                            <div class="wtr-modal-card-sub">Direction: ${dWindDir}</div>
                        </div>
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">${isToday ? 'Humidity' : 'Avg Humid'}</div>
                            <div class="wtr-modal-card-val">${dAvgHumid}%</div>
                            <div class="wtr-modal-card-sub">${isToday ? `Clouds: ${snap.clouds}%` : 'Hourly Average'}</div>
                        </div>
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">Sunrise &amp; Sunset</div>
                            <div class="wtr-modal-card-val" style="font-size:12.5px;">${dSunrise} / ${dSunset}</div>
                            <div class="wtr-modal-card-sub">Local Daylight</div>
                        </div>
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">Pressure</div>
                            <div class="wtr-modal-card-val">${snap.pressure} hPa</div>
                            <div class="wtr-modal-card-sub">Surface Level</div>
                        </div>
                        <div class="wtr-modal-card">
                            <div class="wtr-modal-card-label">Precipitation</div>
                            <div class="wtr-modal-card-val">${dPrecip} mm</div>
                            <div class="wtr-modal-card-sub">Chance: ${dRainProb}%</div>
                        </div>
                    </div>

                    <div class="wtr-modal-section">
                        <div class="wtr-modal-sec-title">${isToday ? 'Today Hourly Breakdown' : `${targetDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} Hourly Breakdown`}</div>
                        <div class="wtr-modal-track">${hourlyPills}</div>
                        ${activeHourObj ? `
                            <div class="wtr-hour-detail-bar">
                                <span><strong>${activeHourObj.label}</strong> · ${activeHourObj.temp}${snap.unitSymbol} (Feels ${activeHourObj.feels}°)</span>
                                <span>💧 ${activeHourObj.humidity}% · 💨 ${activeHourObj.wind} ${snap.windUnitLabel} · UV ${activeHourObj.uv}</span>
                            </div>
                        ` : ''}
                    </div>

                    <div class="wtr-modal-section">
                        <div class="wtr-modal-sec-title">7-Day Forecast (Tap any day to inspect)</div>
                        <div style="display:flex; flex-direction:column;">${dailyItems}</div>
                    </div>

                    <div class="wtr-modal-footer">
                        <span>Open-Meteo · High-Resolution Model</span>
                        <button type="button" class="wtr-modal-btn wtr-modal-done">Close</button>
                    </div>
                </div>
            </div>
        `;
    }

    openDetailModal() {
        const existing = document.getElementById('wtr-detail-modal');
        if (existing) existing.remove();

        let selectedDayIdx = 0;
        let selectedHourIdx = null;
        let isClosing = false;
        let closeTimer = null;

        const modal = document.createElement('div');
        modal.id = 'wtr-detail-modal';

        const updateView = () => {
            const sheet = modal.querySelector('.wtr-modal-sheet');
            if (!sheet) return;
            const prevScroll = sheet.scrollTop;
            const prevTrack = sheet.querySelector('.wtr-modal-track');
            const prevTrackScroll = prevTrack ? prevTrack.scrollLeft : 0;

            const tmp = document.createElement('div');
            tmp.innerHTML = this.buildModalHtml(selectedDayIdx, selectedHourIdx);
            const nextSheet = tmp.querySelector('.wtr-modal-sheet');
            if (!nextSheet) return;
            sheet.innerHTML = nextSheet.innerHTML;
            sheet.scrollTop = prevScroll;
            const newTrack = sheet.querySelector('.wtr-modal-track');
            if (newTrack) newTrack.scrollLeft = prevTrackScroll;
        };

        const closeModal = () => {
            if (isClosing) return;
            isClosing = true;
            const overlay = modal.querySelector('.wtr-modal-overlay');
            if (overlay) { overlay.classList.add('is-closing'); overlay.classList.remove('is-open'); }
            document.removeEventListener('keydown', handleKey);
            if (closeTimer) clearTimeout(closeTimer);
            closeTimer = setTimeout(() => modal.remove(), 200);
        };

        const stepDay = (delta) => {
            const maxD = Math.min(6, (this.cachedData?.daily?.time?.length || 7) - 1);
            const next = Math.max(0, Math.min(maxD, selectedDayIdx + delta));
            if (next === selectedDayIdx) return;
            selectedDayIdx = next;
            selectedHourIdx = null;
            updateView();
        };

        const handleKey = (e) => {
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowLeft') stepDay(-1);
            if (e.key === 'ArrowRight') stepDay(1);
        };
        document.addEventListener('keydown', handleKey);

        const onSheetClick = async (e) => {
            if (e.target.closest('.wtr-modal-close, .wtr-modal-done')) {
                closeModal();
                return;
            }
            if (e.target.closest('#wtr-day-prev')) {
                stepDay(-1);
                return;
            }
            if (e.target.closest('#wtr-day-next')) {
                stepDay(1);
                return;
            }
            const dayRow = e.target.closest('.wtr-modal-daily-row[data-day-idx]');
            if (dayRow) {
                selectedDayIdx = parseInt(dayRow.getAttribute('data-day-idx'), 10) || 0;
                selectedHourIdx = null;
                updateView();
                return;
            }
            const hourBtn = e.target.closest('.wtr-modal-hour-pill[data-hour-idx]');
            if (hourBtn) {
                selectedHourIdx = parseInt(hourBtn.getAttribute('data-hour-idx'), 10);
                updateView();
                return;
            }
            const syncBtn = e.target.closest('#wtr-modal-sync-btn');
            if (syncBtn) {
                if (syncBtn.disabled) return;
                syncBtn.textContent = 'Syncing...';
                syncBtn.disabled = true;
                await this.fetchLiveWeather();
                if (document.getElementById('wtr-detail-modal') && !isClosing) updateView();
            }
        };

        // Build & mount once, then animate only opacity/transform on the next frame.
        modal.innerHTML = this.buildModalHtml(selectedDayIdx, selectedHourIdx);
        document.body.appendChild(modal);
        const overlay = modal.querySelector('.wtr-modal-overlay');
        const sheet = modal.querySelector('.wtr-modal-sheet');
        if (sheet) sheet.addEventListener('click', onSheetClick);
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeModal();
            });
            requestAnimationFrame(() => {
                if (!isClosing) overlay.classList.add('is-open');
            });
            setTimeout(() => {
                if (!isClosing && overlay.isConnected) overlay.classList.add('is-open');
            }, 100);
        }

        // Background-refresh silently when opening popup online if older than 5m
        const ageMs = Date.now() - (this.cachedData?.timestamp || 0);
        if (typeof navigator !== 'undefined' && navigator.onLine !== false && ageMs > 300000 && !this.isLoading) {
            this.fetchLiveWeather().then(() => {
                if (document.getElementById('wtr-detail-modal') && !isClosing) updateView();
            });
        }
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(WeatherWidget);
}
