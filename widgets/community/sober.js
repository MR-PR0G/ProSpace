import { BaseWidget } from '../base.js';

const DAY_MS = 86400000;
const HOUR_MS = 3600000;
const MINUTE_MS = 60000;
const MAX_HABITS = 12;

const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730, 1095, 1825, 3650];
const MILESTONE_CHIPS = [1, 7, 30, 90, 365];

const SOBER_PRESETS = [
    { id: 'alcohol', name: 'Alcohol', icon: '🍷', color: '#ff9f0a' },
    { id: 'smoking', name: 'Smoking', icon: '🚭', color: '#ff375f' },
    { id: 'vaping', name: 'Vaping', icon: '💨', color: '#64d2ff' },
    { id: 'cannabis', name: 'Cannabis', icon: '🌿', color: '#30d158' },
    { id: 'porn', name: 'Pornography', icon: '🚫', color: '#5e5ce6' },
    { id: 'gambling', name: 'Gambling', icon: '🎲', color: '#bf5af2' },
    { id: 'sugar', name: 'Sugar', icon: '🍬', color: '#ff375f' },
    { id: 'caffeine', name: 'Caffeine', icon: '☕', color: '#ff9f0a' },
    { id: 'social', name: 'Social Media', icon: '📱', color: '#0a84ff' },
    { id: 'gaming', name: 'Gaming', icon: '🎮', color: '#5e5ce6' },
    { id: 'fastfood', name: 'Fast Food', icon: '🍔', color: '#40c8e0' },
    { id: 'pills', name: 'Pills', icon: '💊', color: '#ff9f0a' },
    { id: 'custom', name: 'My Habit', icon: '✨', color: '#30d158' }
];

const SOBER_COLORS = [
    '#30d158', '#0a84ff', '#40c8e0', '#64d2ff', '#5e5ce6',
    '#bf5af2', '#ff375f', '#ff9f0a', '#ffd60a', '#8e8e93'
];

const SOBER_ICONS = [
    '✨', '🍷', '🚭', '💨', '🌿', '🚫', '🎲', '🍬', '☕', '📱',
    '🎮', '🍔', '💊', '🍺', '💉', '🧠', '🏃', '❤️', '🛡️', '🌅',
    '🐣', '📵', '🎵', '🎧', '📚', '🧘', '🫁', '💧', '🥗', '🍏',
    '🥑', '🥛', '🍵', '🍜', '🍕', '🍩', '🧃', '🥤', '💤',
    '😌', '💪', '🦷', '🩺', '💸', '💼', '🛋️', '🕊️', '🧿', '🏆',
    '🔥', '💯', '🧲', '📦', '🎁', '🕯️', '🌙', '☀️', '⭐', '🌙',
    '🏠', '🚗', '🚲', '🧳', '✈️', '🏖️', '⛰️', '🏔️', '🌊', '🌴',
    '🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🦁', '🐯', '🐨', '🐸',
    '🦋', '🐝', '🐞', '🦀', '🐙', '🦑', '🦈', '🐳', '🐡', '🦐',
    '🍓', '🍉', '🍇', '🍑', '🥝', '🍍', '🥥', '🥝', '🥦', '🥬',
    '🍳', '🥪', '🌮', '🌯', '🥙', '🥗', '🥖', '🥐', '🥯', '🥞',
    '🍟', '🥨', '🧀', '🥚', '🍦', '🍧', '🍨', '🍩', '🍪', '🍫',
    '🍿', '🍯', '🥃', '🍾', '🥛', '🍺', '🍻', '🥂', '🥃', '🍷',
    '🧴', '🧼', '🧽', '🧺', '🧻', '🧦', '👕', '👖', '👗', '👠',
    '🧢', '👒', '🎩', '🧤', '🧣', '🧥', '🎒', '💼', '👛', '👜',
    '📷', '📹', '📱', '💻', '⌨️', '🖱️', '🖨️', '📡', '🔋', '🔌',
    '💻', '🖥️', '📟', '📠', '📺', '🎞️', '🎥', '📽️', '🎬', '📺',
    '🎮', '🕹️', '🎲', '🧩', '♟️', '♠️', '♥️', '♦️', '♣️', '🃏',
    '🏀', '⚽', '🏈', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒',
    '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🏹', '🎣', '🤿', '🥊',
    '🥋', '🎽', '🛹', '🛼', '🚲', '🛴', '🛺', '🚓', '🚕', '🚜',
    '🏍️', '🛵', '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑',
    '🚒', '🚐', '🚚', '🚛', '🚜', '🛺', '🏍️', '🛵', '🚲', '🛴'
];

const SOBER_I18N = {
    en: {
        brand: 'I Am Sober',
        brandShort: 'Sober',
        emptyRowTitle: 'I Am Sober',
        emptyRowSub: 'Tap to start your first streak',
        emptySub: 'Tap to start your sober journey',
        emptyStateTitle: 'Start your sobriety journey',
        emptyStateText: 'Track one or more habits, watch every sober day add up, and revisit your progress on a calendar. Everything stays on this device.',
        addFirst: '＋ Add your first streak',
        ariaEmpty: 'I Am Sober. Tap to add your first streak.',
        ariaStreak: '{name}: {days} {unit} sober. Open live timer and history.',
        freshStartToday: 'Fresh start today',
        soberSince: 'Sober since {date}',
        day: 'day',
        days: 'days',
        soberStreak: 'Sober streak',
        sober: 'sober',
        more: '+{n} more',
        tapLive: 'Tap for live timer & calendar',
        nextMilestone: 'Next milestone',
        nextMilestoneLabel: 'Next milestone · {label}',
        allReached: 'Every milestone reached',
        legend: 'Legend',
        toGo: '{days} {unit} to go',
        leftTo: '{remaining} {unit} left to {mark} mark',
        markDay: '{d}-day',
        markYear: '{n}-year',
        formatYearOne: '1 year',
        formatYears: '{n} years',
        formatDay: '{d} day',
        formatDays: '{d} days',
        liveTimer: 'Live sobriety timer',
        hrs: 'hrs',
        min: 'min',
        sec: 'sec',
        myWhy: 'My why',
        bestStreakSummary: '{n} best streak',
        soberDaysSummary: '{n} sober {unit}',
        freshStartsSummary: '{n} fresh {unit}',
        freshStart: 'fresh start',
        freshStarts: 'fresh starts',
        history: 'History',
        iSlipped: 'I Slipped',
        add: 'Add',
        soberCalendar: 'Sober Calendar',
        activeStreaks: '{n} active streak',
        activeStreaksPlural: '{n} active streaks',
        startJourney: 'Start your journey',
        editStreak: 'Edit Streak',
        newStreak: 'New Streak',
        editSub: 'Update your counter & why',
        newSub: 'Choose a habit and sober date',
        logSlip: 'Log a Slip',
        deleteStreakTitle: 'Delete Streak',
        back: 'Back',
        close: 'Close',
        startJourneyAria: 'I Am Sober — open tracker',
        addStreakLabel: 'Streak name',
        addStreakPlaceholder: 'e.g. Alcohol-free…',
        iconColorTitle: 'Choose icon & color',
        iconLabel: 'Icon',
        iconCount: '{n} options',
        colorLabel: 'Color',
        sinceLabel: 'Sober since',
        sinceHint: 'If you already have a streak, set the date and time your last use ended.',
        whyLabel: 'My why',
        optional: '(optional)',
        whyPlaceholder: 'What keeps you going?',
        deleteThisStreak: 'Delete this streak',
        cancel: 'Cancel',
        saveChanges: 'Save Changes',
        startStreak: 'Start Streak',
        nameRequired: 'Please enter a name for this streak',
        streakUpdated: 'Streak updated',
        streakLimit: 'You can track up to {n} streaks at once',
        streakStarted: 'Streak started — every second counts',
        restartedToast: '{name} restarted at 0 — a fresh start begins now',
        removedToast: '{name} removed',
        slipQuestion: 'Log a slip for {name}?',
        slipText: 'It happens — this restarts the counter at zero while keeping every past sober day saved in History.',
        slipNoteLabel: 'A note for yourself',
        slipNotePlaceholder: 'What led to this, and what helps next time?',
        keepGoing: 'Keep going',
        restartAtZero: 'Restart at 0',
        deleteQuestion: 'Delete {name}?',
        deleteText: 'This removes its live counter and all saved history from this widget. This action can’t be undone.',
        keepIt: 'Keep it',
        deleteStreakBtn: 'Delete streak',
        currentStreak: 'Current streak',
        bestStreak: 'Best streak',
        totalSoberDays: 'Total sober days',
        soberDay: 'Sober day',
        slip: 'Slip',
        today: 'Today',
        tapDayDetail: 'Tap a day to see its record.',
        slipLogged: 'Slip logged',
        noRecord: 'No record',
        slipNotes: 'Slip notes',
        previousMonth: 'Previous month',
        nextMonth: 'Next month',
        months: 'January,February,March,April,May,June,July,August,September,October,November,December',
        weekdays: 'Sun,Mon,Tue,Wed,Thu,Fri,Sat',
        currentMeta: '{n} {unit} current · {resets} {resetUnit}'
    },
    fa: {
        brand: 'من هوشیارم',
        brandShort: 'پاک',
        emptyRowTitle: 'من هوشیارم',
        emptyRowSub: 'برای شروع اولین استریک ضربه بزنید',
        emptySub: 'برای شروع سفر پاکی ضربه بزنید',
        emptyStateTitle: 'سفر پاکی را شروع کنید',
        emptyStateText: 'یک یا چند عادت را دنبال کنید، روزهای پاک را ببینید و پیشرفت خود را در تقویم مرور کنید. همه چیز روی همین دستگاه می‌ماند.',
        addFirst: '＋ افزودن اولین استریک',
        ariaEmpty: 'من هوشیارم. برای افزودن اولین استریک ضربه بزنید.',
        ariaStreak: '{name}: {days} {unit} پاک. باز کردن تایمر زنده و تاریخچه.',
        freshStartToday: 'شروع تازه از امروز',
        soberSince: 'پاک از {date}',
        day: 'روز',
        days: 'روز',
        soberStreak: 'استریک پاکی',
        sober: 'پاک',
        more: '+{n} مورد دیگر',
        tapLive: 'برای تایمر زنده و تقویم ضربه بزنید',
        nextMilestone: 'نشانه بعدی',
        nextMilestoneLabel: 'نشانه بعدی · {label}',
        allReached: 'همه نشانه‌ها رسیده شد',
        legend: 'افسانه',
        toGo: '{days} {unit} مانده',
        leftTo: '{remaining} {unit} تا نشانه {mark}',
        markDay: '{d} روزه',
        markYear: '{n} ساله',
        formatYearOne: '۱ سال',
        formatYears: '{n} سال',
        formatDay: '{d} روز',
        formatDays: '{d} روز',
        liveTimer: 'تایمر زنده پاکی',
        hrs: 'ساعت',
        min: 'دقیقه',
        sec: 'ثانیه',
        myWhy: 'چرایی من',
        bestStreakSummary: '{n} بهترین استریک',
        soberDaysSummary: '{n} روز پاک',
        freshStartsSummary: '{n} شروع تازه',
        freshStart: 'شروع تازه',
        freshStarts: 'شروع تازه',
        history: 'تاریخچه',
        iSlipped: 'لغزش کردم',
        add: 'افزودن',
        soberCalendar: 'تقویم پاکی',
        activeStreaks: '{n} استریک فعال',
        activeStreaksPlural: '{n} استریک فعال',
        startJourney: 'شروع سفر',
        editStreak: 'ویرایش استریک',
        newStreak: 'استریک جدید',
        editSub: 'شمارنده و چرایی را به‌روز کنید',
        newSub: 'عادت و تاریخ شروع را انتخاب کنید',
        logSlip: 'ثبت لغزش',
        deleteStreakTitle: 'حذف استریک',
        back: 'بازگشت',
        close: 'بستن',
        startJourneyAria: 'من هوشیارم — باز کردن ردیاب',
        addStreakLabel: 'نام استریک',
        addStreakPlaceholder: 'مثلاً ترک قند…',
        iconColorTitle: 'انتخاب ایکون و رنگ',
        iconLabel: 'ایکون',
        iconCount: '{n} گزینه',
        colorLabel: 'رنگ',
        sinceLabel: 'پاک از تاریخ',
        sinceHint: 'اگر از قبل استریک دارید، تاریخ و زمان پایان آخرین استفاده را مشخص کنید.',
        whyLabel: 'چرایی من',
        optional: '(اختیاری)',
        whyPlaceholder: 'چه چیزی شما را ادامه می‌دهد؟',
        deleteThisStreak: 'حذف این استریک',
        cancel: 'لغو',
        saveChanges: 'ذخیره تغییرات',
        startStreak: 'شروع استریک',
        nameRequired: 'لطفاً نامی برای این استریک وارد کنید',
        streakUpdated: 'استریک به‌روز شد',
        streakLimit: 'حداکثر می‌توانید {n} استریک را هم‌زمان دنبال کنید',
        streakStarted: 'استریک شروع شد — هر ثانیه مهم است',
        restartedToast: '{name} از صفر شروع شد — یک شروع تازه از همین حالا',
        removedToast: '{name} حذف شد',
        slipQuestion: 'ثبت لغزش برای {name}؟',
        slipText: 'پیش می‌آید — شمارنده از صفر شروع می‌شود اما همه روزهای پاک گذشته در تاریخچه می‌ماند.',
        slipNoteLabel: 'یادداشتی برای خودت',
        slipNotePlaceholder: 'چه چیزی باعث شد و چه چیز دفعه بعد کمک می‌کند؟',
        keepGoing: 'ادامه می‌دهم',
        restartAtZero: 'شروع از صفر',
        deleteQuestion: '{name} حذف شود؟',
        deleteText: 'شمارنده زنده و تمام تاریخچه ذخیره‌شده از این ویجت حذف می‌شود. این کار قابل بازگشت نیست.',
        keepIt: 'نگهش دار',
        deleteStreakBtn: 'حذف استریک',
        currentStreak: 'استریک فعلی',
        bestStreak: 'بهترین استریک',
        totalSoberDays: 'کل روزهای پاک',
        soberDay: 'روز پاک',
        slip: 'لغزش',
        today: 'امروز',
        tapDayDetail: 'برای دیدن روز، روی آن ضربه بزنید.',
        slipLogged: 'لغزش ثبت شد',
        noRecord: 'بدون ثبت',
        slipNotes: 'یادداشت‌های لغزش',
        previousMonth: 'ماه قبل',
        nextMonth: 'ماه بعد',
        months: 'ژانویه,فوریه,مارس,آپریل,مه,ژوئن,ژوئیه,اوت,سپتامبر,اکتبر,نوامبر,دسامبر',
        weekdays: 'یکشنبه,دوشنبه,سه‌شنبه,چهارشنبه,پنجشنبه,جمعه,شنبه',
        currentMeta: '{n} {unit} فعلی · {resets} {resetUnit}'
    }
};

function tr(lang, key, vars) {
    const dict = SOBER_I18N[lang] || SOBER_I18N.en;
    let str = dict[key] !== undefined ? dict[key] : (SOBER_I18N.en[key] !== undefined ? SOBER_I18N.en[key] : key);
    if (vars) {
        str = str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
    }
    return str;
}

function soberLocale(lang) {
    return lang === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US';
}

function soberWeekdays(lang) {
    return tr(lang, 'weekdays').split(',');
}

let activeSoberInstance = null;

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeColor(value) {
    const str = String(value || '').trim();
    return /^#[0-9a-f]{6}$/i.test(str) ? str : '#30d158';
}

function hexToRgba(hex, alpha = 0.15) {
    const c = safeColor(hex);
    const r = parseInt(c.slice(1, 3), 16);
    const g = parseInt(c.slice(3, 5), 16);
    const b = parseInt(c.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function pad2(n) {
    return String(n).padStart(2, '0');
}

function formatNumber(n, lang = 'en') {
    return Number(n || 0).toLocaleString(soberLocale(lang));
}

function dateKeyFromDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function dateKeyFromTs(ts) {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? '' : dateKeyFromDate(d);
}

function parseDateKey(key) {
    const [y, m, d] = String(key || '').split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

function addDaysDate(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
}

function formatDateTime(ts, lang = 'en') {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';
    const date = d.toLocaleDateString(soberLocale(lang), { month: 'short', day: 'numeric', year: 'numeric' });
    const time = d.toLocaleTimeString(soberLocale(lang), { hour: 'numeric', minute: '2-digit' });
    return `${date} · ${time}`;
}

function formatShortDate(ts, lang = 'en') {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(soberLocale(lang), { month: 'short', day: 'numeric', year: 'numeric' });
}

function toDateInputValue(ts) {
    const d = new Date(ts);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function toTimeInputValue(ts) {
    const d = new Date(ts);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function splitElapsed(ms) {
    const total = Math.max(0, Math.floor(ms));
    const days = Math.floor(total / DAY_MS);
    const hours = Math.floor((total % DAY_MS) / HOUR_MS);
    const minutes = Math.floor((total % HOUR_MS) / MINUTE_MS);
    const seconds = Math.floor((total % MINUTE_MS) / 1000);
    return { days, hours, minutes, seconds };
}

function formatMilestone(days, lang = 'en') {
    if (days >= 365 && days % 365 === 0) {
        const years = days / 365;
        return years === 1 ? tr(lang, 'formatYearOne') : tr(lang, 'formatYears', { n: years });
    }
    return days === 1 ? tr(lang, 'formatDay', { d: days }) : tr(lang, 'formatDays', { d: days });
}

function formatMilestoneMark(days, lang = 'en') {
    if (days >= 365 && days % 365 === 0) {
        return tr(lang, 'markYear', { n: days / 365 });
    }
    return tr(lang, 'markDay', { d: days });
}

function getMilestoneInfo(elapsedMs, lang = 'en') {
    const totalMs = Math.max(0, elapsedMs);
    let prevDays = 0;
    let nextDays = null;
    for (const m of MILESTONES) {
        if (totalMs >= m * DAY_MS) prevDays = m;
        else { nextDays = m; break; }
    }
    if (nextDays === null) {
        return {
            prevDays, nextDays: null, progress: 1, remainingDays: 0,
            nextLabel: tr(lang, 'legend'), remainingLabel: tr(lang, 'allReached')
        };
    }
    const range = (nextDays - prevDays) * DAY_MS;
    const progress = Math.max(0, Math.min(1, (totalMs - prevDays * DAY_MS) / range));
    const remainingDays = Math.max(1, Math.ceil((nextDays * DAY_MS - totalMs) / DAY_MS));
    return {
        prevDays, nextDays, progress, remainingDays,
        nextLabel: formatMilestone(nextDays, lang),
        remainingLabel: tr(lang, 'leftTo', {
            remaining: remainingDays,
            unit: remainingDays === 1 ? tr(lang, 'day') : tr(lang, 'days'),
            mark: formatMilestoneMark(nextDays, lang)
        })
    };
}

function normalizeHabit(raw, index = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const now = Date.now();
    let startAt = Number(raw.startAt);
    if (!Number.isFinite(startAt) || startAt <= 0) startAt = now;
    if (startAt > now + 60000) startAt = now;
    const relapses = Array.isArray(raw.relapses)
        ? raw.relapses
            .filter(r => r && Number.isFinite(Number(r.at)) && Number.isFinite(Number(r.prevStart)))
            .map(r => ({
                at: Math.max(0, Number(r.at)),
                prevStart: Math.max(0, Number(r.prevStart)),
                note: String(r.note || '').trim().slice(0, 180)
            }))
            .filter(r => r.at > 0 && r.prevStart > 0)
            .sort((a, b) => a.at - b.at)
        : [];
    return {
        id: String(raw.id || `sb-legacy-${index}`).slice(0, 64),
        name: String(raw.name || 'My Streak').trim().slice(0, 40) || 'My Streak',
        icon: String(raw.icon || '✨').slice(0, 4) || '✨',
        color: safeColor(raw.color),
        startAt,
        reason: String(raw.reason || '').trim().slice(0, 160),
        relapses
    };
}

function buildHistory(habit, now = Date.now()) {
    const resets = [...(habit.relapses || [])]
        .filter(r => r && r.at > r.prevStart)
        .sort((a, b) => a.at - b.at);
    const soberDays = new Set();
    const relapseMap = new Map();

    const addIntervalDays = (start, end) => {
        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return;
        const s = new Date(start);
        const e = new Date(end);
        let cur = new Date(s.getFullYear(), s.getMonth(), s.getDate());
        const last = new Date(e.getFullYear(), e.getMonth(), e.getDate());
        let guard = 0;
        while (cur <= last && guard < 45000) {
            soberDays.add(dateKeyFromDate(cur));
            cur = addDaysDate(cur, 1);
            guard++;
        }
    };

    const intervals = [];
    for (const r of resets) {
        intervals.push({ start: r.prevStart, end: r.at });
        const rk = dateKeyFromTs(r.at);
        if (rk) {
            const prev = relapseMap.get(rk);
            relapseMap.set(rk, {
                at: r.at,
                note: r.note || (prev && prev.note) || '',
                count: (prev ? prev.count : 0) + 1
            });
        }
    }
    const currentStart = Math.min(habit.startAt, now);
    intervals.push({ start: currentStart, end: now });

    for (const iv of intervals) addIntervalDays(iv.start, iv.end);
    for (const key of relapseMap.keys()) soberDays.delete(key);

    let bestMs = 0;
    for (const iv of intervals) {
        const dur = Math.max(0, iv.end - iv.start);
        if (dur > bestMs) bestMs = dur;
    }
    const currentMs = Math.max(0, now - habit.startAt);

    return {
        soberDays,
        relapseMap,
        stats: {
            current: Math.floor(currentMs / DAY_MS),
            best: Math.floor(bestMs / DAY_MS),
            totalDays: soberDays.size,
            resets: resets.length
        }
    };
}

const SOBER_STYLES_CSS = `
    .sb-box {
        --sb-accent: #30d158;
        --sb-soft: rgba(48, 209, 88, 0.10);
        --sb-soft-2: rgba(48, 209, 88, 0.16);
        --sb-line: rgba(48, 209, 88, 0.30);
        --sb-glow: rgba(48, 209, 88, 0.08);
        --sb-panel: #1c1c1f;
        --sb-surface: rgba(255, 255, 255, 0.05);
        --sb-surface-2: rgba(255, 255, 255, 0.085);
        --sb-border: rgba(255, 255, 255, 0.085);
        --sb-input-bg: rgba(255, 255, 255, 0.045);
        --sb-text: #f5f5f7;
        --sb-muted: #98989f;
        --sb-danger: #ff453a;
        --sb-danger-soft: rgba(255, 69, 58, 0.11);
        --sb-danger-line: rgba(255, 69, 58, 0.25);
        --sb-blue: #0a84ff;
        width: 100%; height: 100%; box-sizing: border-box;
        position: relative; overflow: hidden; isolation: isolate;
        border-radius: inherit; cursor: pointer; user-select: none;
        -webkit-tap-highlight-color: transparent;
        container-type: size;
        padding: 12px 13px;
        display: flex; flex-direction: column;
        color: var(--text-primary, #f5f5f7);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
        -webkit-font-smoothing: antialiased;
        background:
            radial-gradient(120% 100% at 100% 0%, var(--sb-soft) 0%, transparent 58%),
            linear-gradient(180deg, rgba(255, 255, 255, 0.035), rgba(255, 255, 255, 0.008));
    }
    body.light-mode .sb-box {
        --sb-muted: #6b7280;
        --sb-surface: rgba(15, 23, 42, 0.04);
        --sb-surface-2: rgba(15, 23, 42, 0.065);
        --sb-border: rgba(15, 23, 42, 0.085);
        background:
            radial-gradient(120% 100% at 100% 0%, var(--sb-soft) 0%, transparent 60%),
            linear-gradient(180deg, rgba(255, 255, 255, 0.58), rgba(255, 255, 255, 0.30));
    }
    .sb-box:focus-visible { outline: 2px solid var(--sb-accent); outline-offset: -4px; border-radius: inherit; }
    .sb-icon-chip {
        width: 34px; height: 34px; border-radius: 10px; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 18px; line-height: 1; box-sizing: border-box;
        background: var(--sb-soft);
        border: 1px solid var(--sb-line);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
    }
    .sb-progress-track {
        height: 4px; border-radius: 999px; overflow: hidden;
        background: rgba(255, 255, 255, 0.10);
    }
    .sb-progress-fill {
        height: 100%; border-radius: 999px; min-width: 0;
        background: var(--sb-accent);
        transition: width 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .sb-progress-fill[style*="width: 0%"] { min-width: 0; background: transparent; }
    .sb-progress-fill[style*="width: 100%"] { background: var(--sb-accent); }

    /* 1x1 micro card */
    .sb-box.sb-layout-micro { padding: 7px 8px; }
    .sb-layout-micro .sb-micro {
        width: 100%; height: 100%; display: flex; flex-direction: column;
        justify-content: space-between; align-items: stretch; min-width: 0; gap: 1px;
    }
    .sb-micro-top { display: flex; align-items: center; justify-content: space-between; gap: 3px; min-width: 0; min-height: 20px; }
    .sb-micro .sb-icon-chip { width: 22px; height: 22px; border-radius: 8px; font-size: 12.5px; }
    .sb-more-badge {
        font-size: 7.5px; font-weight: 800; line-height: 1;
        padding: 3px 4px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.09); color: var(--text-secondary, #a9b2c3);
        border: 1px solid rgba(255, 255, 255, 0.07);
    }
    .sb-micro-days {
        display: flex; align-items: baseline; justify-content: center; gap: 2px;
        min-width: 0; width: 100%; overflow: hidden;
    }
    .sb-micro-num {
        font-size: 31px; font-weight: 800; line-height: 0.9; letter-spacing: -0.06em;
        font-variant-numeric: tabular-nums; color: var(--text-primary, #fff);
        white-space: nowrap;
    }
    .sb-micro-unit {
        font-size: 7.5px; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.04em; color: var(--text-secondary, #a9b2c3);
        white-space: nowrap; flex: 0 0 auto;
    }
    .sb-micro.is-3num .sb-micro-num { font-size: 24px; letter-spacing: -0.065em; }
    .sb-micro.is-3num .sb-micro-unit { font-size: 6.5px; letter-spacing: 0.02em; }
    .sb-micro.is-wide-num .sb-micro-num { font-size: 20px; letter-spacing: -0.07em; }
    .sb-micro.is-wide-num .sb-micro-unit { display: none; }
    .sb-micro.is-xwide-num .sb-micro-num { font-size: 16px; letter-spacing: -0.065em; }
    .sb-micro.is-tiny-num .sb-micro-num { font-size: 11.5px; letter-spacing: -0.04em; }
    .sb-micro-name {
        font-size: 9px; font-weight: 700; line-height: 1.1; color: var(--text-primary, #fff);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: 0.82;
        text-align: center; max-width: 100%;
    }
    @container (min-width: 86px) and (min-height: 84px) {
        .sb-layout-micro .sb-micro .sb-icon-chip { width: 24px; height: 24px; font-size: 14px; }
        .sb-layout-micro .sb-micro-num { font-size: 35px; }
        .sb-layout-micro .sb-micro.is-3num .sb-micro-num { font-size: 27px; }
        .sb-layout-micro .sb-micro.is-wide-num .sb-micro-num { font-size: 22px; }
        .sb-layout-micro .sb-micro.is-xwide-num .sb-micro-num { font-size: 18px; }
    }

    /* horizontal h=1 row */
    .sb-row { width: 100%; height: 100%; display: flex; align-items: center; gap: 8px; min-width: 0; }
    .sb-row-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .sb-row-name {
        font-size: 13px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15;
        color: var(--text-primary, #fff); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .sb-row-sub {
        display: block; min-width: 0;
        font-size: 9px; font-weight: 600; line-height: 1.1; color: var(--text-secondary, #a9b2c3);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .sb-row-day { display: flex; align-items: baseline; gap: 3px; flex: 0 0 auto; }
    .sb-row-num {
        font-size: 28px; font-weight: 800; line-height: 0.9; letter-spacing: -0.05em;
        font-variant-numeric: tabular-nums; color: var(--text-primary, #fff);
    }
    .sb-row-unit {
        font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
        color: var(--text-secondary, #a9b2c3);
    }
    .sb-row .sb-icon-chip { width: 30px; height: 30px; border-radius: 10px; font-size: 16px; }
    .sb-layout-row.sb-w2 .sb-row { gap: 7px; }
    .sb-layout-row.sb-w2 .sb-row-day { flex-direction: column; align-items: flex-end; gap: 1px; }
    .sb-layout-row.sb-w2 .sb-row-num { font-size: 25px; }
    .sb-layout-row.sb-w2 .sb-row-unit { font-size: 7px; letter-spacing: 0.04em; }
    .sb-row.is-long-num .sb-row-num { font-size: 23px; letter-spacing: -0.06em; }
    .sb-row.is-xlong-num .sb-row-num { font-size: 20px; letter-spacing: -0.065em; }

    /* vertical narrow column w=1 */
    .sb-col { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 4px; min-width: 0; text-align: center; }
    .sb-col-head { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; width: 100%; }
    .sb-col .sb-icon-chip { width: 27px; height: 27px; border-radius: 9px; font-size: 14px; }
    .sb-col-name {
        font-size: 9.5px; font-weight: 800; line-height: 1.1; color: var(--text-primary, #fff);
        max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .sb-col-hero { display: flex; flex-direction: column; align-items: center; min-width: 0; }
    .sb-col-num {
        font-size: 32px; font-weight: 800; line-height: 0.92; letter-spacing: -0.05em;
        font-variant-numeric: tabular-nums; color: var(--text-primary, #fff);
        max-width: 100%; white-space: nowrap;
    }
    .sb-col-num.is-wide-num { font-size: 24px; letter-spacing: -0.06em; }
    .sb-col-num.is-xwide-num { font-size: 18px; letter-spacing: -0.055em; }
    .sb-col-unit { font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: var(--text-secondary, #a9b2c3); margin-top: 2px; }
    .sb-col-sober { font-size: 8.5px; font-weight: 700; color: var(--sb-accent); letter-spacing: 0.02em; }
    .sb-col-progress { width: 100%; display: flex; flex-direction: column; gap: 3px; }
    .sb-col-progress .sb-progress-track { height: 4px; }
    .sb-col-next { font-size: 7.5px; font-weight: 700; color: var(--text-secondary, #a9b2c3); line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-col-reason { font-size: 8px; line-height: 1.3; color: var(--text-secondary, #a9b2c3); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .sb-col-others { width: 100%; display: flex; flex-direction: column; gap: 3px; padding-top: 4px; border-top: 1px solid rgba(255, 255, 255, 0.08); }
    .sb-col-other { display: flex; align-items: center; gap: 3px; min-width: 0; font-size: 7.5px; }
    .sb-col-other-dot { width: 4px; height: 4px; border-radius: 50%; flex: 0 0 auto; }
    .sb-col-other-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-secondary, #a9b2c3); text-align: left; }
    .sb-col-other-days { font-weight: 800; color: var(--text-primary, #fff); font-variant-numeric: tabular-nums; }
    .sb-col-more {
        font-size: 7.5px; font-weight: 700; line-height: 1.1; color: var(--text-secondary, #a9b2c3);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;
    }

    /* standard grid w>=2 h>=2 */
    .sb-grid { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; min-width: 0; }
    .sb-grid-head { display: flex; align-items: center; justify-content: space-between; gap: 7px; min-width: 0; }
    .sb-grid-id { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }
    .sb-grid .sb-icon-chip { width: 31px; height: 31px; border-radius: 10px; font-size: 16px; }
    .sb-grid-names { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 auto; }
    .sb-name { font-size: 13px; font-weight: 800; line-height: 1.15; letter-spacing: -0.02em; color: var(--text-primary, #fff); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-since { font-size: 8.5px; font-weight: 600; line-height: 1.1; color: var(--text-secondary, #a9b2c3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-grid-head-right { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .sb-sober-pill {
        display: inline-flex; align-items: center; gap: 4px;
        font-size: 7px; font-weight: 700; letter-spacing: 0.10em; text-transform: uppercase;
        padding: 3px 6px; border-radius: 999px;
        color: var(--sb-muted);
        background: transparent;
        border: 1px solid var(--sb-border);
        white-space: nowrap;
    }
    .sb-sober-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--sb-accent); }
    .sb-grid-hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; min-width: 0; flex: 1 1 auto; }
    .sb-hero-days { display: flex; align-items: baseline; gap: 5px; min-width: 0; }
    .sb-hero-num {
        font-size: 54px; font-weight: 800; line-height: 0.84; letter-spacing: -0.06em;
        font-variant-numeric: tabular-nums; color: var(--text-primary, #fff);
    }
    .sb-rich .sb-hero-num { font-size: 64px; }
    .sb-w3.sb-h2 .sb-hero-num { font-size: 46px; }
    .sb-w4.sb-h2 .sb-hero-num { font-size: 54px; }
    .sb-w4.sb-h4 .sb-hero-num { font-size: 92px; }
    .sb-w4.sb-h3 .sb-hero-num, .sb-w3.sb-h4 .sb-hero-num { font-size: 78px; }
    .sb-h2.sb-rich .sb-grid { gap: 4px; }
    .sb-h2.sb-rich .sb-ms-chips { display: none; }
    .sb-h2.sb-rich .sb-hero-side { padding: 4px 7px; border-radius: 10px; }
    .sb-h2.sb-rich .sb-other-chip { padding: 3px 4px; }
    .sb-h2.sb-rich .sb-others { gap: 4px; }
    .sb-hero-days.is-wide-num .sb-hero-num { font-size: 42px; }
    .sb-hero-days.is-xwide-num .sb-hero-num { font-size: 31px; letter-spacing: -0.055em; }
    .sb-hero-unit { font-size: 12px; font-weight: 700; letter-spacing: 0.02em; color: var(--text-secondary, #a9b2c3); }
    .sb-hero-side {
        display: none; flex-direction: column; align-items: flex-end; gap: 1px; text-align: right;
        padding: 6px 9px; border-radius: 10px; background: transparent;
        border: 1px solid var(--sb-border); min-width: 88px; max-width: 42%;
    }
    .sb-rich .sb-hero-side { display: flex; }
    .sb-side-label { font-size: 7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--sb-muted); }
    .sb-side-value { font-size: 12px; font-weight: 700; color: var(--text-primary, #fff); line-height: 1.15; white-space: nowrap; }
    .sb-side-sub { font-size: 8px; font-weight: 600; color: var(--sb-muted); line-height: 1.1; white-space: nowrap; }
    .sb-grid-progress { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .sb-progress-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 8px; font-weight: 700; color: var(--text-secondary, #a9b2c3); line-height: 1.1; min-width: 0; }
    .sb-progress-meta span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sb-progress-meta span:last-child { flex: 0 0 auto; color: var(--sb-accent); font-variant-numeric: tabular-nums; }
    .sb-ms-chips { display: none; align-items: center; justify-content: space-between; gap: 3px; margin-top: 1px; }
    .sb-rich .sb-ms-chips { display: flex; }
    .sb-ms-chip {
        flex: 1 1 0; min-width: 0; text-align: center; padding: 2px 0; border-radius: 0;
        font-size: 7px; font-weight: 600; letter-spacing: 0.03em; line-height: 1.2;
        color: var(--sb-muted); background: transparent; border: 0; opacity: 0.62;
    }
    .sb-ms-chip.is-reached { color: var(--sb-text); background: transparent; border-color: transparent; opacity: 1; font-weight: 700; }
    .sb-grid-hint { font-size: 8.5px; font-weight: 600; color: var(--text-secondary, #a9b2c3); opacity: 0.82; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1; }
    .sb-grid-reason {
        font-size: 9px; color: var(--text-secondary, #a9b2c3); line-height: 1.3;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .sb-others { display: flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; }
    .sb-other-chip {
        flex: 1 1 0; min-width: 0; display: flex; align-items: center; gap: 3px;
        padding: 4px 5px; border-radius: 7px; background: rgba(255, 255, 255, 0.045);
        border: 0; font-size: 8px; line-height: 1;
    }
    .sb-other-dot { width: 5px; height: 5px; border-radius: 50%; flex: 0 0 auto; }
    .sb-other-icon { font-size: 9px; flex: 0 0 auto; }
    .sb-other-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-secondary, #a9b2c3); font-weight: 600; }
    .sb-other-days { flex: 0 0 auto; font-weight: 800; color: var(--text-primary, #fff); font-variant-numeric: tabular-nums; }
    .sb-other-more { font-size: 8px; font-weight: 800; color: var(--text-secondary, #a9b2c3); flex: 0 0 auto; }

    /* empty state */
    .sb-empty { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 5px; min-width: 0; }
    .sb-empty-icon { font-size: 25px; line-height: 1; }
    .sb-empty-title { font-size: 12px; font-weight: 800; color: var(--text-primary, #fff); line-height: 1.15; }
    .sb-empty-sub { font-size: 8.5px; font-weight: 600; color: var(--text-secondary, #a9b2c3); line-height: 1.25; }
    .sb-empty-plus {
        display: inline-flex; align-items: center; justify-content: center;
        width: 22px; height: 22px; margin-top: 2px; border-radius: 50%;
        background: var(--sb-soft); color: var(--sb-accent); border: 1px solid var(--sb-line);
        font-size: 14px; font-weight: 600; line-height: 1;
    }
    .sb-empty-micro { gap: 3px; justify-content: center; }
    .sb-empty-micro .sb-empty-icon { font-size: 19px; }
    .sb-empty-micro .sb-empty-title { font-size: 9.5px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-empty-micro .sb-empty-plus { width: 17px; height: 17px; font-size: 12px; margin-top: 0; }
    .sb-empty-row { flex-direction: row; justify-content: flex-start; text-align: left; gap: 9px; }
    .sb-empty-copy { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .sb-empty-row .sb-empty-plus { margin: 0 0 0 auto; flex: 0 0 auto; }

    body.light-mode .sb-box .sb-icon-chip { border-color: var(--sb-line); background: var(--sb-soft); box-shadow: none; }
    body.light-mode .sb-box .sb-progress-track { background: rgba(15, 23, 42, 0.09); }
    body.light-mode .sb-box .sb-more-badge { background: rgba(15, 23, 42, 0.05); border-color: rgba(15, 23, 42, 0.06); color: #6b7280; }
    body.light-mode .sb-box .sb-col-others { border-top-color: rgba(15, 23, 42, 0.07); }
    body.light-mode .sb-box .sb-other-chip { background: rgba(15, 23, 42, 0.035); }
    body.light-mode .sb-box .sb-ms-chip { background: transparent; }

    /* Popup modal */
    .sb-modal-overlay {
        --sb-panel: rgba(28, 28, 31, 0.92);
        --sb-surface: rgba(255, 255, 255, 0.05);
        --sb-surface-2: rgba(255, 255, 255, 0.085);
        --sb-border: rgba(255, 255, 255, 0.085);
        --sb-input-bg: rgba(255, 255, 255, 0.045);
        --sb-text: #f5f5f7;
        --sb-muted: #98989f;
        --sb-danger: #ff453a;
        --sb-danger-soft: rgba(255, 69, 58, 0.11);
        --sb-danger-line: rgba(255, 69, 58, 0.25);
        --sb-blue: #0a84ff;
        --sb-accent: #30d158;
        --sb-soft: rgba(48, 209, 88, 0.10);
        --sb-soft-2: rgba(48, 209, 88, 0.16);
        --sb-line: rgba(48, 209, 88, 0.30);
        --sb-glow: rgba(48, 209, 88, 0.08);
        position: fixed; inset: 0; z-index: 10020;
        display: flex; align-items: center; justify-content: center;
        padding: 14px; box-sizing: border-box;
        background: rgba(0, 0, 0, 0.56);
        -webkit-backdrop-filter: blur(20px) saturate(130%);
        backdrop-filter: blur(20px) saturate(130%);
        color: var(--sb-text);
        color-scheme: dark;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
        -webkit-font-smoothing: antialiased;
        opacity: 0; transition: opacity 0.14s ease;
    }
    .sb-modal-overlay.is-open { opacity: 1; }
    /* Closing: stop re-blurring the fullscreen backdrop while the sheet fades */
    .sb-modal-overlay.is-closing {
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
    }
    .sb-modal-sheet {
        width: 100%; max-width: 448px; max-height: min(92dvh, 820px);
        display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
        background: var(--sb-panel);
        border: 1px solid var(--sb-border);
        border-radius: 26px;
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.52);
        opacity: 1; transform: translateY(10px) scale(0.99);
        transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.14s ease;
    }
    .sb-modal-overlay.is-open .sb-modal-sheet { opacity: 1; transform: none; }
    body.light-mode .sb-modal-overlay {
        --sb-panel: rgba(255, 255, 255, 0.82);
        --sb-surface: rgba(15, 23, 42, 0.03);
        --sb-surface-2: rgba(15, 23, 42, 0.05);
        --sb-border: rgba(15, 23, 42, 0.10);
        --sb-input-bg: rgba(15, 23, 42, 0.04);
        --sb-text: #1d1d1f;
        --sb-muted: #6e6e73;
        --sb-danger: #d70015;
        --sb-danger-soft: rgba(255, 59, 48, 0.08);
        --sb-danger-line: rgba(255, 59, 48, 0.22);
        --sb-blue: #0071e3;
        background: rgba(0, 0, 0, 0.28);
        color-scheme: light;
    }
    body.light-mode .sb-modal-sheet {
        background: var(--sb-panel);
        border-color: var(--sb-border);
        box-shadow: 0 28px 72px rgba(15, 23, 42, 0.16);
    }
    .sb-modal-head {
        display: flex; align-items: center; gap: 10px; flex: 0 0 auto;
        padding: 14px 16px 12px; border-bottom: 1px solid var(--sb-border);
    }
    .sb-brand-icon {
        width: 32px; height: 32px; border-radius: 10px; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center; font-size: 18px;
        background: var(--sb-soft); border: 1px solid var(--sb-line);
    }
    .sb-modal-title-wrap { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    .sb-modal-title { font-size: 14.5px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.2; color: var(--sb-text); }
    .sb-modal-subtitle { font-size: 9.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-icon-btn {
        width: 30px; height: 30px; border-radius: 50%; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid var(--sb-border); background: transparent;
        color: var(--sb-text); font-size: 19px; line-height: 1; font-weight: 400;
        cursor: pointer; padding: 0; transition: transform 0.12s ease, background 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-icon-btn:hover { background: var(--sb-surface); }
    .sb-icon-btn:active { transform: scale(0.93); }
    .sb-icon-btn svg { width: 15px; height: 15px; display: block; }
    .sb-modal-body { padding: 14px 16px 16px; overflow-y: auto; overflow-x: hidden; flex: 1 1 auto; scrollbar-width: none; overscroll-behavior: contain; }
    .sb-modal-body::-webkit-scrollbar { display: none; }

    /* Main popup content */
    .sb-habit-tabs {
        display: flex; align-items: center; gap: 4px; overflow-x: auto; overflow-y: hidden;
        padding: 0 0 2px; margin: 0 -1px 12px; scrollbar-width: none; -webkit-overflow-scrolling: touch;
    }
    .sb-habit-tabs::-webkit-scrollbar { display: none; }
    .sb-habit-tab {
        flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px;
        padding: 6px 10px; border-radius: 9px; border: 1px solid transparent;
        background: transparent; color: var(--sb-muted); font-family: inherit;
        font-size: 10.5px; font-weight: 600; line-height: 1; cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-habit-tab:active { transform: scale(0.97); }
    .sb-habit-tab.is-active { background: var(--sb-surface); border-color: var(--sb-border); color: var(--sb-text); font-weight: 700; }
    .sb-tab-icon { font-size: 12px; line-height: 1; }
    .sb-tab-name { max-width: 92px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-tab-days { font-size: 8.5px; font-weight: 700; color: var(--sb-muted); font-variant-numeric: tabular-nums; }
    .sb-habit-tab.is-active .sb-tab-days { color: var(--sb-accent); }
    .sb-add-tab { border: 1px dashed var(--sb-border); color: var(--sb-muted); background: transparent; }
    .sb-add-tab .sb-tab-plus { color: var(--sb-accent); font-size: 13px; line-height: 0.8; font-weight: 600; }

    .sb-hero {
        position: relative; overflow: hidden; box-sizing: border-box;
        padding: 14px; border-radius: 20px;
        background: var(--sb-surface);
        border: 1px solid var(--sb-border);
    }
    .sb-hero-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .sb-hero-identity { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .sb-hero-icon {
        width: 34px; height: 34px; border-radius: 10px; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center; font-size: 19px; line-height: 1;
        background: var(--sb-soft);
        border: 1px solid var(--sb-line);
    }
    .sb-hero-names { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .sb-hero-name { font-size: 14.5px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.15; color: var(--sb-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-hero-since { font-size: 9.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-hero-edit {
        width: 30px; height: 30px; border-radius: 50%; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid var(--sb-border); background: transparent;
        color: var(--sb-text); cursor: pointer; padding: 0;
        transition: background 0.15s ease, transform 0.12s ease;
    }
    .sb-hero-edit:hover { background: var(--sb-surface-2); }
    .sb-hero-edit:active { transform: scale(0.93); }
    .sb-hero-edit svg { width: 13px; height: 13px; display: block; }
    .sb-live-wrap { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
    .sb-live-days { display: inline-flex; align-items: baseline; gap: 5px; min-width: 0; }
    .sb-live-days-num {
        font-size: clamp(36px, 9.5vw, 46px); font-weight: 800; line-height: 0.88;
        letter-spacing: -0.05em; font-variant-numeric: tabular-nums; color: var(--sb-text);
    }
    .sb-live-days-label { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--sb-accent); }
    .sb-live-clock {
        display: inline-flex; align-items: center; gap: 2px;
        padding: 6px 8px; border-radius: 11px;
        background: var(--sb-input-bg); border: 1px solid var(--sb-border);
    }
    .sb-live-unit { display: inline-flex; flex-direction: column; align-items: center; min-width: 27px; line-height: 1; }
    .sb-live-num { font-size: 16px; font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--sb-text); }
    .sb-live-unit small { font-size: 6.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--sb-muted); margin-top: 2px; }
    .sb-live-sep { font-size: 14px; font-weight: 600; color: var(--sb-muted); opacity: 0.45; margin-top: -8px; }
    .sb-reason {
        margin-top: 12px; padding: 1px 0 1px 10px; border: 0;
        border-left: 2px solid var(--sb-line); border-radius: 0;
        background: transparent; display: flex; flex-direction: column; gap: 3px;
    }
    .sb-reason-label { font-size: 7.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em; color: var(--sb-muted); }
    .sb-reason-text { font-size: 11px; font-weight: 500; color: var(--sb-text); line-height: 1.45; overflow-wrap: anywhere; }

    .sb-milestone-card {
        margin-top: 10px; padding: 10px 12px; border-radius: 14px;
        background: var(--sb-surface);
        border: 1px solid var(--sb-border);
        display: flex; flex-direction: column; gap: 6px;
    }
    .sb-milestone-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .sb-milestone-label { font-size: 10px; font-weight: 700; letter-spacing: 0.01em; color: var(--sb-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-milestone-pct { font-size: 10px; font-weight: 700; color: var(--sb-muted); font-variant-numeric: tabular-nums; flex: 0 0 auto; }
    .sb-milestone-bottom { font-size: 9px; font-weight: 500; color: var(--sb-muted); line-height: 1.25; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sb-summary-line {
        display: flex; align-items: center; justify-content: center; flex-wrap: wrap;
        gap: 2px 7px; margin-top: 10px; font-size: 9.5px; font-weight: 500;
        color: var(--sb-muted); line-height: 1.3;
    }
    .sb-summary-line strong { font-size: 10.5px; font-weight: 700; color: var(--sb-text); font-variant-numeric: tabular-nums; margin-right: 2px; }
    .sb-summary-sep { opacity: 0.35; font-weight: 600; }
    .sb-stat {
        padding: 10px 9px; border-radius: 12px;
        background: var(--sb-surface);
        border: 1px solid var(--sb-border); display: flex; flex-direction: column; gap: 3px; min-width: 0;
    }
    .sb-stat-value { font-size: 16px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.1; color: var(--sb-text); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-stat-label { font-size: 7.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--sb-muted); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* Frosted-glass contrast: soft dark halo keeps secondary text readable over bright wallpapers */
    body:not(.light-mode) .sb-other-name, body:not(.light-mode) .sb-other-days,
    body:not(.light-mode) .sb-col-other-name, body:not(.light-mode) .sb-col-other-days,
    body:not(.light-mode) .sb-tab-name, body:not(.light-mode) .sb-tab-days,
    body:not(.light-mode) .sb-hero-since, body:not(.light-mode) .sb-side-sub,
    body:not(.light-mode) .sb-stat-label, body:not(.light-mode) .sb-milestone-bottom,
    body:not(.light-mode) .sb-modal-subtitle {
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.38);
    }
    .sb-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .sb-action-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 11px 8px; border-radius: 12px; border: 1px solid var(--sb-border);
        background: var(--sb-surface); color: var(--sb-text); font-family: inherit;
        font-size: 11.5px; font-weight: 700; cursor: pointer; line-height: 1;
        transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-action-btn:hover { background: var(--sb-surface-2); }
    .sb-action-btn:active { transform: scale(0.97); }
    .sb-action-btn svg { width: 15px; height: 15px; flex: 0 0 auto; }
    .sb-action-history { background: var(--sb-surface); border-color: var(--sb-border); }
    .sb-action-history svg { color: var(--sb-accent); }
    .sb-action-reset { color: var(--sb-danger); background: var(--sb-danger-soft); border-color: var(--sb-danger-line); }
    .sb-action-reset:hover { background: var(--sb-danger-soft); filter: brightness(1.06); }

    .sb-empty-state { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 26px 18px 22px; gap: 8px; }
    .sb-empty-art {
        width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
        font-size: 28px; background: var(--sb-soft); border: 1px solid var(--sb-line);
    }
    .sb-empty-title-lg { font-size: 16.5px; font-weight: 700; letter-spacing: -0.015em; color: var(--sb-text); }
    .sb-empty-text { font-size: 11.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.5; max-width: 300px; }
    .sb-empty-state .sb-btn { margin-top: 6px; }

    /* Shared buttons / forms / confirms */
    .sb-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 10px 16px; border-radius: 11px; border: 1px solid transparent;
        font-family: inherit; font-size: 12px; font-weight: 700; line-height: 1.1;
        cursor: pointer; transition: transform 0.12s ease, filter 0.15s ease, background 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-btn:active { transform: scale(0.97); }
    .sb-btn-primary { background: var(--sb-blue); color: #fff; }
    .sb-btn-primary:hover { filter: brightness(1.06); }
    .sb-btn-danger { background: var(--sb-danger); color: #fff; }
    .sb-btn-danger:hover { filter: brightness(1.06); }
    .sb-btn-ghost { background: var(--sb-surface); border-color: var(--sb-border); color: var(--sb-text); }
    .sb-btn-ghost:hover { background: var(--sb-surface-2); }
    .sb-btn-soft-danger { background: var(--sb-danger-soft); border-color: var(--sb-danger-line); color: var(--sb-danger); }
    .sb-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; margin-bottom: 12px; }
    .sb-label { font-size: 8.5px; font-weight: 600; letter-spacing: 0.075em; text-transform: uppercase; color: var(--sb-muted); line-height: 1.2; }
    .sb-label span { font-weight: 500; text-transform: none; letter-spacing: 0; opacity: 0.8; }
    .sb-input {
        width: 100%; box-sizing: border-box; padding: 10px 11px;
        background: var(--sb-input-bg); border: 1px solid var(--sb-border);
        border-radius: 10px; color: var(--sb-text); font-family: inherit; font-size: 13px;
        font-weight: 500; line-height: 1.25; outline: none;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .sb-input::placeholder { color: var(--sb-muted); opacity: 0.65; font-weight: 400; }
    .sb-input:focus { border-color: var(--sb-line); box-shadow: 0 0 0 3px var(--sb-soft); }
    .sb-textarea { resize: none; min-height: 62px; line-height: 1.4; }
    .sb-select { appearance: none; -webkit-appearance: none; padding-right: 30px; background-image: linear-gradient(45deg, transparent 50%, var(--sb-muted) 50%), linear-gradient(135deg, var(--sb-muted) 50%, transparent 50%); background-position: calc(100% - 16px) 50%, calc(100% - 11px) 50%; background-size: 5px 5px, 5px 5px; background-repeat: no-repeat; }
    .sb-date-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .sb-hint { font-size: 9.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.35; }
    .sb-form { display: flex; flex-direction: column; }
    .sb-label-optional { text-transform: none; letter-spacing: 0; opacity: 0.85; font-weight: 500; }
    .sb-habit-row { display: flex; align-items: stretch; gap: 8px; }
    .sb-habit-input { flex: 1 1 auto; min-width: 0; }
    .sb-icon-picker-btn {
        flex: 0 0 auto; width: 42px; height: 42px; padding: 0;
        border-radius: 12px; border: 1px solid var(--sb-border);
        background: var(--sb-surface); color: var(--sb-muted);
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.12s ease, background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-icon-picker-btn:hover { background: var(--sb-surface-2); color: var(--sb-text); }
    .sb-icon-picker-btn:active { transform: scale(0.94); }
    .sb-icon-picker-btn[aria-expanded="true"] { color: var(--sb-text); border-color: var(--sb-line); background: var(--sb-soft); }
    .sb-icon-picker-panel {
        display: flex; flex-direction: column; gap: 10px;
        margin: -2px 0 10px; padding: 14px 14px 10px;
        border: 1px solid var(--sb-border); border-radius: 18px;
        background: var(--sb-surface-2);
        box-sizing: border-box;
        animation: sb-pop-in 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
    @keyframes sb-pop-in { from { opacity: 0; transform: translateY(-8px) scale(0.97); } to { opacity: 1; transform: none; } }
    .sb-icon-search-row { display: flex; align-items: center; gap: 8px; position: relative; margin-bottom: 4px; }
    .sb-icon-search-icon { position: absolute; left: 12px; color: var(--sb-muted); pointer-events: none; }
    .sb-icon-search { padding-left: 34px; height: 40px; font-size: 13px; flex: 1; min-width: 0; }
    .sb-icon-clear-btn {
        flex: 0 0 auto; width: 30px; height: 30px; padding: 0;
        border-radius: 50%; border: 1px solid var(--sb-border);
        background: var(--sb-surface); color: var(--sb-muted);
        font-size: 15px; line-height: 1; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
    }
    .sb-icon-clear-btn:hover { color: var(--sb-text); background: var(--sb-surface-2); }
    .sb-icon-group-tabs { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
    .sb-icon-group-tabs::-webkit-scrollbar { display: none; }
    .sb-icon-group-tab {
        flex: 0 0 auto; padding: 6px 12px; border-radius: 999px;
        border: 1px solid var(--sb-border); background: transparent;
        color: var(--sb-muted); font-family: inherit;
        font-size: 10px; font-weight: 700; cursor: pointer;
        white-space: nowrap; transition: all 0.15s ease;
    }
    .sb-icon-group-tab:hover { color: var(--sb-text); background: var(--sb-surface-2); }
    .sb-icon-group-tab.is-active { background: var(--sb-soft); border-color: var(--sb-line); color: var(--sb-text); }
    .sb-icon-picker { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px; }
    .sb-icon-picker-scrollable {
        max-height: 260px; overflow-y: auto; overscroll-behavior: contain;
        padding: 8px; border-radius: 14px;
        background: var(--sb-input-bg);
        scrollbar-width: thin; scrollbar-color: var(--sb-line) transparent;
    }
    .sb-icon-picker-scrollable::-webkit-scrollbar { width: 7px; }
    .sb-icon-picker-scrollable::-webkit-scrollbar-thumb { background: var(--sb-line); border-radius: 999px; }
    .sb-icon-empty { font-size: 11px; font-weight: 500; color: var(--sb-muted); text-align: center; padding: 14px 8px; line-height: 1.5; }
    .sb-icon-picker { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px; }
    .sb-icon-opt {
        height: 42px; padding: 0; border-radius: 12px; border: 1px solid transparent;
        background: var(--sb-surface); font-size: 20px; line-height: 1; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-icon-opt:active { transform: scale(0.92); }
    .sb-icon-opt.is-active { background: var(--sb-soft); border-color: var(--sb-line); }
    .sb-color-row { display: flex; flex-wrap: wrap; gap: 9px; padding: 3px 2px; }
    .sb-color-opt {
        width: 25px; height: 25px; border-radius: 50%; padding: 0; cursor: pointer;
        border: 2px solid transparent; background-clip: padding-box;
        transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
        -webkit-tap-highlight-color: transparent;
    }
    .sb-color-opt:active { transform: scale(0.9); }
    .sb-color-opt.is-active { border-color: var(--sb-text); box-shadow: 0 0 0 2px var(--sb-surface-2); }
    body.light-mode .sb-color-opt.is-active { border-color: #111827; }
    .sb-form-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 4px; }
    .sb-delete-link {
        align-self: flex-start; margin: 0 0 12px; padding: 6px 0; border: none; background: none;
        color: var(--sb-danger); font-family: inherit; font-size: 11px; font-weight: 700; cursor: pointer;
        text-decoration: underline; text-underline-offset: 3px; opacity: 0.9;
    }
    .sb-confirm { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 12px 4px 6px; gap: 8px; }
    .sb-confirm-icon {
        width: 48px; height: 48px; border-radius: 15px; display: flex; align-items: center; justify-content: center;
        background: var(--sb-danger-soft); border: 1px solid var(--sb-danger-line); color: var(--sb-danger); font-size: 22px; line-height: 1;
    }
    .sb-confirm-title { font-size: 16.5px; font-weight: 700; letter-spacing: -0.015em; color: var(--sb-text); line-height: 1.25; }
    .sb-confirm-text { font-size: 11.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.5; max-width: 330px; }
    .sb-confirm .sb-field { width: 100%; text-align: left; margin: 8px 0 2px; }
    .sb-confirm-actions { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }

    /* History calendar */
    .sb-history-habit { display: flex; align-items: center; gap: 9px; margin-bottom: 12px; }
    .sb-history-icon {
        width: 32px; height: 32px; border-radius: 9px; flex: 0 0 auto;
        display: inline-flex; align-items: center; justify-content: center; font-size: 17px;
        background: var(--sb-soft); border: 1px solid var(--sb-line);
    }
    .sb-history-name { font-size: 13px; font-weight: 700; letter-spacing: -0.01em; color: var(--sb-text); line-height: 1.2; }
    .sb-history-meta { font-size: 9.5px; font-weight: 500; color: var(--sb-muted); line-height: 1.3; margin-top: 1px; }
    .sb-cal-nav { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 1px 0 6px; border-radius: 0; background: transparent; border: 0; }
    .sb-cal-nav-btn {
        width: 28px; height: 28px; border-radius: 8px; border: 1px solid transparent;
        background: transparent; color: var(--sb-text); font-size: 17px; line-height: 1; font-weight: 500;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0;
        transition: transform 0.12s ease, background 0.15s ease;
    }
    .sb-cal-nav-btn:hover:not(:disabled) { background: var(--sb-surface); }
    .sb-cal-nav-btn:active:not(:disabled) { transform: scale(0.92); }
    .sb-cal-nav-btn:disabled { opacity: 0.3; cursor: default; }
    .sb-cal-month { font-size: 12.5px; font-weight: 700; letter-spacing: -0.01em; color: var(--sb-text); }
    .sb-cal-dow { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 8px 2px 5px; text-align: center; font-size: 7.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--sb-muted); }
    .sb-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
    .sb-cal-day {
        position: relative; height: 36px; border-radius: 9px; padding: 0;
        display: flex; align-items: center; justify-content: center;
        border: 1px solid transparent; background: transparent; color: var(--sb-text);
        font-family: inherit; font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums;
        cursor: pointer; transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
        -webkit-tap-highlight-color: transparent;
    }
    button.sb-cal-day:hover { background: var(--sb-surface); }
    button.sb-cal-day:active { transform: scale(0.94); }
    .sb-cal-day.is-outside { opacity: 0.20; pointer-events: none; }
    .sb-cal-day.is-future { opacity: 0.30; pointer-events: none; }
    .sb-cal-day.is-sober { background: var(--sb-soft); border-color: transparent; font-weight: 600; }
    .sb-cal-day.is-relapse { background: var(--sb-danger-soft); border-color: transparent; color: var(--sb-danger); font-weight: 600; }
    .sb-cal-day.is-today { box-shadow: inset 0 0 0 1.5px var(--sb-accent); z-index: 1; }
    .sb-cal-day.is-relapse.is-today { box-shadow: inset 0 0 0 1.5px var(--sb-danger); }
    .sb-cal-day.is-selected { outline: 1.5px solid var(--sb-text); outline-offset: 1px; z-index: 2; }
    .sb-cal-legend { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 12px; margin-top: 10px; font-size: 8.5px; font-weight: 500; color: var(--sb-muted); }
    .sb-cal-legend-item { display: inline-flex; align-items: center; gap: 4px; }
    .sb-legend-dot { width: 7px; height: 7px; border-radius: 2px; display: inline-block; }
    .sb-legend-dot.is-sober { background: var(--sb-accent); }
    .sb-legend-dot.is-relapse { background: var(--sb-danger); }
    .sb-legend-dot.is-today { background: transparent; border: 1.5px solid var(--sb-accent); width: 6px; height: 6px; border-radius: 50%; }
    .sb-cal-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
    .sb-day-detail {
        margin-top: 9px; padding: 9px 11px; border-radius: 10px;
        background: var(--sb-surface); border: 1px solid var(--sb-border);
        font-size: 10px; font-weight: 500; line-height: 1.45; color: var(--sb-muted);
        min-height: 34px; box-sizing: border-box;
    }
    .sb-day-detail strong { color: var(--sb-text); font-weight: 700; }
    .sb-detail-note { color: var(--sb-text); opacity: 0.85; }
    .sb-detail-check { color: var(--sb-accent); font-weight: 700; }
    .sb-history-notes { display: flex; flex-direction: column; gap: 7px; margin-top: 9px; }
    .sb-note-card {
        display: flex; flex-direction: column; gap: 5px; min-width: 0;
        padding: 10px 12px; border-radius: 12px;
        background: var(--sb-surface);
        border: 1px solid var(--sb-border); box-sizing: border-box;
    }
    .sb-note-card.is-why { border-left: 2px solid var(--sb-accent); }
    .sb-note-label {
        font-size: 7.5px; font-weight: 600; letter-spacing: 0.09em; line-height: 1.2;
        text-transform: uppercase; color: var(--sb-muted);
    }
    .sb-note-why {
        font-size: 11px; font-weight: 500; line-height: 1.5;
        color: var(--sb-text); overflow-wrap: anywhere;
    }
    .sb-slip-notes { display: flex; flex-direction: column; gap: 7px; }
    .sb-slip-note-row {
        display: grid; grid-template-columns: auto minmax(0, 1fr);
        align-items: baseline; gap: 8px; min-width: 0;
    }
    .sb-slip-note-date {
        font-size: 8.5px; font-weight: 500; line-height: 1.4; color: var(--sb-muted);
        white-space: nowrap; font-variant-numeric: tabular-nums;
    }
    .sb-slip-note-text {
        font-size: 10.5px; font-weight: 500; line-height: 1.45;
        color: var(--sb-text); overflow-wrap: anywhere;
    }

    @keyframes sbPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.82); } }
    @media (max-width: 600px) {
        .sb-modal-overlay { padding: 12px; align-items: center; justify-content: center; }
        .sb-modal-sheet { max-width: 100%; max-height: 92dvh; border-radius: 22px; }
    }
    @media (max-width: 360px) {
        .sb-hero { padding: 12px; }
        .sb-live-days-num { font-size: 36px; }
        .sb-live-clock { padding: 5px 6px; }
        .sb-live-unit { min-width: 23px; }
        .sb-live-num { font-size: 16px; }
        .sb-icon-picker { grid-template-columns: repeat(8, minmax(0, 1fr)); }
        .sb-action-btn { font-size: 10.5px; gap: 4px; padding: 9px 4px; }
    }
    @media (prefers-reduced-motion: reduce) {
        .sb-modal-overlay, .sb-modal-sheet, .sb-progress-fill,
        .sb-habit-tab, .sb-action-btn, .sb-btn, .sb-icon-opt, .sb-color-opt, .sb-cal-day { transition: none !important; animation: none !important; }
    }

    /* =========================================================
       v0.7.27 Minimal Material 3 + Web Skin refresh
       Clean, vivid, high-contrast surfaces; uncluttered popup;
       single-row horizontally scrollable emoji strip.
       ========================================================= */
    .sb-box {
        padding: 14px 15px;
        background:
            radial-gradient(110% 90% at 100% 0%, var(--sb-soft) 0%, transparent 55%),
            linear-gradient(160deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.015));
    }
    body.light-mode .sb-box {
        background:
            radial-gradient(110% 90% at 100% 0%, var(--sb-soft) 0%, transparent 58%),
            linear-gradient(160deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.42));
    }
    .sb-box .sb-icon-chip,
    .sb-hero-icon,
    .sb-brand-icon,
    .sb-history-icon {
        border-radius: 12px;
        background: var(--sb-soft-2);
        border: 1px solid var(--sb-line);
        box-shadow: none;
    }
    .sb-box .sb-progress-track { height: 5px; background: rgba(255, 255, 255, 0.09); }
    body.light-mode .sb-box .sb-progress-track { background: rgba(15, 23, 42, 0.08); }
    .sb-progress-fill { transition: width 0.35s ease; }
    .sb-box .sb-live-days-num,
    .sb-box .sb-hero-num,
    .sb-box .sb-micro-num,
    .sb-box .sb-row-num,
    .sb-box .sb-col-num { letter-spacing: -0.055em; }

    /* Popup surface — clean solid M3 sheet */
    .sb-modal-overlay {
        --sb-panel: #17181b;
        --sb-surface: rgba(255, 255, 255, 0.065);
        --sb-surface-2: rgba(255, 255, 255, 0.11);
        --sb-border: rgba(255, 255, 255, 0.085);
        --sb-input-bg: rgba(255, 255, 255, 0.07);
        --sb-text: #f4f5f7;
        --sb-muted: #9ba1ab;
        --sb-danger: #ff5a52;
        --sb-danger-soft: rgba(255, 90, 82, 0.13);
        --sb-danger-line: rgba(255, 90, 82, 0.26);
        --sb-blue: #30d158;
        background: rgba(8, 9, 12, 0.62);
        -webkit-backdrop-filter: blur(10px) saturate(115%);
        backdrop-filter: blur(10px) saturate(115%);
    }
    body.light-mode .sb-modal-overlay {
        --sb-panel: #ffffff;
        --sb-surface: #f4f6f8;
        --sb-surface-2: #e9edf1;
        --sb-border: rgba(15, 23, 42, 0.075);
        --sb-input-bg: #f4f6f8;
        --sb-text: #111827;
        --sb-muted: #667085;
        --sb-danger: #dc2626;
        --sb-danger-soft: rgba(220, 38, 38, 0.08);
        --sb-danger-line: rgba(220, 38, 38, 0.22);
        --sb-blue: #16a34a;
        background: rgba(15, 23, 42, 0.34);
    }
    .sb-modal-sheet {
        background: var(--sb-panel);
        border: 1px solid var(--sb-border);
        border-radius: 28px;
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.45);
    }
    .sb-modal-head {
        padding: 18px 20px 14px;
        border-bottom: 1px solid var(--sb-border);
    }
    .sb-modal-title { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; }
    .sb-modal-subtitle { font-size: 10.5px; margin-top: 2px; }
    .sb-brand-icon { width: 36px; height: 36px; border-radius: 13px; font-size: 19px; }
    .sb-icon-btn { width: 34px; height: 34px; border-color: transparent; background: var(--sb-surface); }
    .sb-icon-btn:hover { background: var(--sb-surface-2); }
    .sb-modal-body { padding: 16px 18px 20px; }

    /* Habit switcher — compact M3 pills */
    .sb-habit-tabs { gap: 6px; margin-bottom: 14px; padding-bottom: 3px; }
    .sb-habit-tab {
        padding: 8px 12px; border-radius: 999px;
        background: transparent; color: var(--sb-muted);
        font-size: 11px; font-weight: 650;
    }
    .sb-habit-tab.is-active {
        background: var(--sb-surface-2);
        border-color: transparent;
        color: var(--sb-text);
        font-weight: 750;
    }
    .sb-add-tab { background: var(--sb-surface); border-color: transparent; }
    .sb-tab-days { font-size: 9px; opacity: 0.72; }
    .sb-habit-tab.is-active .sb-tab-days { color: var(--sb-accent); opacity: 1; }

    /* Main hero — flat clean surface, no visual noise */
    .sb-hero {
        padding: 18px 16px 16px;
        border-radius: 24px;
        background: var(--sb-surface);
        border-color: var(--sb-border);
    }
    .sb-hero-head { gap: 12px; }
    .sb-hero-identity { gap: 11px; }
    .sb-hero-icon { width: 40px; height: 40px; font-size: 21px; }
    .sb-hero-name { font-size: 16px; font-weight: 800; }
    .sb-hero-since { font-size: 10.5px; }
    .sb-hero-edit { width: 36px; height: 36px; border-color: transparent; background: var(--sb-surface-2); }
    .sb-hero-edit svg { width: 15px; height: 15px; }
    .sb-live-wrap { margin-top: 16px; gap: 12px; align-items: center; }
    .sb-live-days-num { font-size: clamp(44px, 11vw, 56px); font-weight: 850; }
    .sb-live-days-label { font-size: 11px; font-weight: 800; letter-spacing: 0.04em; }
    .sb-live-clock {
        padding: 9px 11px; gap: 4px; border-radius: 14px;
        background: var(--sb-input-bg); border-color: transparent;
    }
    .sb-live-unit { min-width: 30px; }
    .sb-live-num { font-size: 17px; font-weight: 800; }
    .sb-live-unit small { font-size: 7px; margin-top: 3px; }
    .sb-reason {
        margin-top: 14px; padding: 10px 12px;
        border: 0; border-radius: 14px;
        background: var(--sb-input-bg);
    }
    .sb-reason-label { color: var(--sb-accent); font-weight: 800; }
    .sb-reason-text { font-size: 11.5px; }

    /* Inline goal block (replaces separate milestone card) */
    .sb-goal {
        margin-top: 16px; padding-top: 14px;
        border-top: 1px solid var(--sb-border);
        display: flex; flex-direction: column; gap: 8px;
    }
    .sb-goal-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .sb-goal-label { font-size: 11px; font-weight: 700; color: var(--sb-text); letter-spacing: 0.005em; }
    .sb-goal-pct { font-size: 11px; font-weight: 800; color: var(--sb-accent); font-variant-numeric: tabular-nums; }
    .sb-goal .sb-progress-track { height: 6px; }
    .sb-goal-sub { font-size: 10px; font-weight: 500; color: var(--sb-muted); line-height: 1.35; }
    .sb-summary-line {
        justify-content: flex-start; gap: 0; margin-top: 13px;
        font-size: 10.5px; color: var(--sb-muted);
    }
    .sb-summary-line strong { font-size: 11.5px; font-weight: 800; color: var(--sb-text); }
    .sb-actions { gap: 10px; margin-top: 14px; }
    .sb-action-btn {
        padding: 13px 10px; border-radius: 16px;
        font-size: 12px; font-weight: 750; gap: 7px;
        background: var(--sb-surface);
        border: 1px solid transparent;
    }
    .sb-action-history { background: var(--sb-surface); border-color: transparent; }
    .sb-action-history svg { color: var(--sb-accent); }
    .sb-action-reset { background: var(--sb-danger-soft); border-color: transparent; color: var(--sb-danger); }

    /* Buttons & fields — M3 shapes, crisp contrast */
    .sb-btn { padding: 12px 18px; border-radius: 999px; font-size: 12.5px; font-weight: 800; }
    .sb-btn-primary { background: var(--sb-accent); color: #07130a; }
    body.light-mode .sb-btn-primary { color: #04140a; }
    .sb-btn-danger { background: var(--sb-danger); color: #fff; }
    .sb-btn-ghost { background: var(--sb-surface); border-color: transparent; }
    .sb-type, .sb-label { font-size: 9px; font-weight: 750; letter-spacing: 0.07em; color: var(--sb-muted); }
    .sb-input {
        padding: 12px 13px; border-radius: 14px; font-size: 13.5px;
        background: var(--sb-input-bg); border-color: transparent;
    }
    .sb-input:focus { border-color: var(--sb-accent); box-shadow: 0 0 0 3px var(--sb-soft-2); }
    .sb-textarea { min-height: 70px; }
    .sb-hint { font-size: 10px; }
    .sb-icon-picker-btn { width: 46px; height: 46px; border-radius: 14px; border-color: transparent; background: var(--sb-input-bg); color: var(--sb-text); }
    .sb-icon-picker-btn[aria-expanded="true"] { background: var(--sb-soft-2); border-color: var(--sb-line); }
    .sb-icon-picker-preview { font-size: 22px; line-height: 1; }
    .sb-icon-picker-panel {
        margin: -2px 0 14px; padding: 14px;
        border: 1px solid var(--sb-border); border-radius: 20px;
        background: var(--sb-surface); box-shadow: none; gap: 12px;
    }
    .sb-icon-picker-panel[hidden] { display: none !important; }
    .sb-icon-picker-panel .sb-field { margin-bottom: 0; gap: 8px; }

    /* Single-line emoji strip (right/left horizontally scrollable) */
    .sb-icon-picker.sb-icon-strip {
        display: flex; flex-wrap: nowrap; align-items: center; gap: 6px;
        width: 100%; max-height: 46px; height: 46px;
        overflow-x: auto; overflow-y: hidden;
        padding: 2px 1px;
        border-radius: 12px;
        scrollbar-width: none; -webkit-overflow-scrolling: touch;
        overscroll-behavior-x: contain; touch-action: pan-x;
        scroll-snap-type: x proximity;
    }
    .sb-icon-picker.sb-icon-strip::-webkit-scrollbar { display: none; }
    .sb-icon-opt {
        flex: 0 0 auto; width: 40px; height: 40px;
        border-radius: 50%; font-size: 21px;
        background: var(--sb-input-bg); border: 1.5px solid transparent;
        scroll-snap-align: center;
    }
    .sb-icon-opt.is-active { background: var(--sb-soft-2); border-color: var(--sb-accent); }
    .sb-color-row {
        flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden;
        gap: 9px; padding: 3px 2px; scrollbar-width: none;
        touch-action: pan-x; overscroll-behavior-x: contain;
    }
    .sb-color-row::-webkit-scrollbar { display: none; }
    .sb-color-opt { flex: 0 0 auto; width: 27px; height: 27px; }
    .sb-color-opt.is-active { border-color: var(--sb-text); box-shadow: 0 0 0 2px var(--sb-panel); }
    .sb-form-actions { gap: 9px; }
    .sb-delete-link { margin-top: 0; }

    /* History & confirm polish */
    .sb-stat, .sb-day-detail, .sb-note-card { border-color: var(--sb-border); background: var(--sb-surface); }
    .sb-stat { border-radius: 16px; padding: 12px 10px; }
    .sb-stat-value { font-size: 18px; font-weight: 800; color: var(--sb-text); }
    .sb-cal-day { border-radius: 50%; height: 38px; }
    .sb-cal-day.is-sober { background: var(--sb-soft-2); }
    .sb-confirm-title { font-size: 18px; }
    .sb-empty-art { border-radius: 20px; background: var(--sb-soft-2); border-color: var(--sb-line); }
    .sb-empty-state .sb-btn-primary { background: var(--sb-accent); color: #07130a; }
`;

function ensureSoberStyles() {
    if (document.getElementById('sober-widget-styles')) return;
    const style = document.createElement('style');
    style.id = 'sober-widget-styles';
    style.textContent = SOBER_STYLES_CSS;
    document.head.appendChild(style);
}

export default class SoberWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'sober',
            label: 'I Am Sober',
            icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>',
            defaultW: 2,
            defaultH: 2,
            minW: 1,
            minH: 1,
            maxW: 4,
            maxH: 4,
            category: 'lifestyle',
            author: 'MR Prog',
            version: '1.0.0',
            downloads: '16',
            description: 'Minimal multi-streak sobriety tracker with elapsed-day cards, live popup timer, milestones, slip notes, and sober-day history.',
            defaultConfig: { habits: [], activeHabitId: null, bg: '#ffffff', language: 'en' }
        };
    }

    getLang() {
        return this.config && this.config.language === 'fa' ? 'fa' : 'en';
    }

    t(key, vars) {
        return tr(this.getLang(), key, vars);
    }

    getHabits() {
        const raw = Array.isArray(this.config.habits) ? this.config.habits : [];
        const seen = new Set();
        const list = [];
        raw.forEach((item, index) => {
            const habit = normalizeHabit(item, index);
            if (!habit) return;
            let id = habit.id;
            if (seen.has(id)) id = `${id}-${index}`;
            habit.id = id;
            seen.add(id);
            list.push(habit);
        });
        return list;
    }

    getActiveHabit(habits) {
        if (!habits || !habits.length) return null;
        return habits.find(h => h.id === this.config.activeHabitId) || habits[0];
    }

    buildAccentVars(color) {
        const c = safeColor(color);
        return `--sb-accent:${c};--sb-soft:${hexToRgba(c, 0.10)};--sb-soft-2:${hexToRgba(c, 0.16)};--sb-line:${hexToRgba(c, 0.30)};--sb-glow:${hexToRgba(c, 0.08)};`;
    }

    getLayoutClass(w, h) {
        const wc = `sb-w${Math.min(4, w)}`;
        const hc = `sb-h${Math.min(4, h)}`;
        if (w <= 1 && h <= 1) return `sb-layout-micro ${wc} ${hc}`;
        if (h === 1 && w >= 2) return `sb-layout-row ${wc} ${hc}`;
        if (w === 1 && h >= 2) return `sb-layout-col ${wc} ${hc}`;
        return `sb-layout-grid ${w >= 3 || h >= 3 ? 'sb-rich' : ''} ${wc} ${hc}`;
    }

    getAriaLabel(active) {
        if (!active) return this.t('ariaEmpty');
        const days = Math.floor(Math.max(0, Date.now() - active.startAt) / DAY_MS);
        return this.t('ariaStreak', {
            name: active.name,
            days,
            unit: days === 1 ? this.t('day') : this.t('days')
        });
    }

    render() {
        ensureSoberStyles();
        const id = this.config.id || 'sober';
        const w = Math.max(1, Math.min(4, Number(this.config.w) || 2));
        const h = Math.max(1, Math.min(4, Number(this.config.h) || 2));
        const habits = this.getHabits();
        const active = this.getActiveHabit(habits);
        const layout = this.getLayoutClass(w, h);
        return `<div class="sb-box ${layout}" id="sb-box-${escapeHtml(id)}" data-sb-id="${escapeHtml(id)}" data-lang="${this.getLang()}" dir="${this.getLang() === 'fa' ? 'rtl' : 'ltr'}" tabindex="0" role="button" aria-label="${escapeHtml(this.getAriaLabel(active))}" style="${this.buildAccentVars(active ? active.color : '#30d158')}">${this.getBoxInner(habits, active, w, h)}</div>`;
    }

    renderEmptyCard(w, h) {
        if (h === 1 && w >= 2) {
            return `
                <div class="sb-empty sb-empty-row">
                    <span class="sb-empty-icon">🌱</span>
                    <div class="sb-empty-copy">
                        <span class="sb-empty-title">${escapeHtml(this.t('emptyRowTitle'))}</span>
                        <span class="sb-empty-sub">${escapeHtml(this.t('emptyRowSub'))}</span>
                    </div>
                    <span class="sb-empty-plus">+</span>
                </div>`;
        }
        if (w <= 1 && h <= 1) {
            return `
                <div class="sb-empty sb-empty-micro">
                    <span class="sb-empty-icon">🌱</span>
                    <span class="sb-empty-title">${escapeHtml(this.t('brandShort'))}</span>
                    <span class="sb-empty-plus">+</span>
                </div>`;
        }
        return `
            <div class="sb-empty">
                <span class="sb-empty-icon">🌱</span>
                <span class="sb-empty-title">${escapeHtml(this.t('brand'))}</span>
                <span class="sb-empty-sub">${escapeHtml(this.t('emptySub'))}</span>
                <span class="sb-empty-plus">+</span>
            </div>`;
    }

    getBoxInner(habits, active, w, h) {
        if (!habits.length || !active) return this.renderEmptyCard(w, h);
        const lang = this.getLang();
        const now = Date.now();
        const elapsed = Math.max(0, now - active.startAt);
        const days = Math.floor(elapsed / DAY_MS);
        const next = getMilestoneInfo(elapsed, lang);
        const layout = this.getLayoutClass(w, h);
        const unitLabel = days === 1 ? this.t('day') : this.t('days');

        if (w <= 1 && h <= 1) {
            const numStr = formatNumber(days, lang);
            const len = numStr.length;
            const numClass = len >= 7 ? 'is-tiny-num' : len >= 5 ? 'is-xwide-num' : len >= 4 ? 'is-wide-num' : len === 3 ? 'is-3num' : '';
            const othersCount = habits.length - 1;
            return `
                <div class="sb-micro ${numClass}">
                    <div class="sb-micro-top">
                        <span class="sb-icon-chip">${escapeHtml(active.icon)}</span>
                        ${othersCount > 0 ? `<span class="sb-more-badge">+${othersCount}</span>` : ''}
                    </div>
                    <div class="sb-micro-days">
                        <span class="sb-micro-num">${numStr}</span>
                        <span class="sb-micro-unit">${escapeHtml(unitLabel)}</span>
                    </div>
                    <div class="sb-micro-name">${escapeHtml(active.name)}</div>
                </div>`;
        }

        if (h === 1 && w >= 2) {
            const status = days === 0 ? this.t('freshStartToday') : this.t('soberStreak');
            const rowNum = formatNumber(days, lang);
            const numLenClass = rowNum.length >= 5 ? 'is-xlong-num' : rowNum.length === 4 ? 'is-long-num' : '';
            return `
                <div class="sb-row ${numLenClass}">
                    <span class="sb-icon-chip">${escapeHtml(active.icon)}</span>
                    <div class="sb-row-info">
                        <span class="sb-row-name">${escapeHtml(active.name)}</span>
                        <span class="sb-row-sub">${escapeHtml(status)}</span>
                    </div>
                    <div class="sb-row-day">
                        <span class="sb-row-num">${rowNum}</span>
                        <span class="sb-row-unit">${escapeHtml(unitLabel)}</span>
                    </div>
                </div>`;
        }

        if (w === 1 && h >= 2) {
            const colNum = formatNumber(days, lang);
            const colNumClass = colNum.length >= 6 ? 'is-xwide-num' : colNum.length >= 4 ? 'is-wide-num' : '';
            const others = habits.filter(habit => habit.id !== active.id);
            let extra = '';
            if (h >= 3 && others.length > 0) {
                const shown = others.slice(0, h >= 4 ? 3 : 2);
                extra = `<div class="sb-col-others">${shown.map(habit => {
                    const otherDays = Math.floor(Math.max(0, now - habit.startAt) / DAY_MS);
                    return `<div class="sb-col-other"><span class="sb-col-other-dot" style="background:${habit.color}"></span><span class="sb-col-other-name" dir="auto">${escapeHtml(habit.name)}</span><span class="sb-col-other-days">${formatNumber(otherDays, lang)}${lang === 'fa' ? ' روز' : 'd'}</span></div>`;
                }).join('')}</div>`;
            } else if (others.length > 0) {
                extra = `<span class="sb-col-more">${escapeHtml(this.t('more', { n: others.length }))}</span>`;
            } else if (h >= 3) {
                extra = `<div class="sb-col-reason">${escapeHtml(active.reason || this.t('tapLive'))}</div>`;
            }
            return `
                <div class="sb-col">
                    <div class="sb-col-head">
                        <span class="sb-icon-chip">${escapeHtml(active.icon)}</span>
                        <span class="sb-col-name">${escapeHtml(active.name)}</span>
                    </div>
                    <div class="sb-col-hero">
                        <span class="sb-col-num ${colNumClass}">${colNum}</span>
                        <span class="sb-col-unit">${escapeHtml(unitLabel)}</span>
                        <span class="sb-col-sober">${escapeHtml(this.t('sober'))}</span>
                    </div>
                    <div class="sb-col-progress">
                        <div class="sb-progress-track"><div class="sb-progress-fill" style="width:${Math.round(next.progress * 100)}%"></div></div>
                        <span class="sb-col-next">${next.nextDays ? `${next.remainingDays}d · ${escapeHtml(next.nextLabel)}` : escapeHtml(this.t('legend'))}</span>
                    </div>
                    ${h >= 2 && active.reason && others.length > 0 ? `<div class="sb-col-reason">${escapeHtml(active.reason)}</div>` : ''}
                    ${extra}
                </div>`;
        }

        // Standard grid (w>=2, h>=2)
        const rich = w >= 3 || h >= 3;
        const showSide = w >= 3;
        const others = habits.filter(habit => habit.id !== active.id);
        const showOthers = others.length > 0 && rich;
        const numStr = formatNumber(days, lang);
        const heroNumClass = numStr.length >= 7 ? 'is-wide-num is-xwide-num' : numStr.length > 4 ? 'is-wide-num' : '';
        const heroSide = showSide ? `
            <div class="sb-hero-side">
                <span class="sb-side-label">${escapeHtml(this.t('nextMilestone'))}</span>
                <span class="sb-side-value">${next.nextDays ? escapeHtml(next.nextLabel) : escapeHtml(this.t('legend'))}</span>
                <span class="sb-side-sub">${next.nextDays ? escapeHtml(this.t('toGo', { days: next.remainingDays, unit: next.remainingDays === 1 ? this.t('day') : this.t('days') })) : escapeHtml(this.t('allReached'))}</span>
            </div>` : '';
        const chips = rich ? `<div class="sb-ms-chips">${MILESTONE_CHIPS.map(d => `<span class="sb-ms-chip ${elapsed >= d * DAY_MS ? 'is-reached' : ''}">${d === 365 ? '1y' : `${d}d`}</span>`).join('')}</div>` : '';
        let footer = '';
        if (showOthers) {
            const limit = w >= 4 || h >= 4 ? 4 : 3;
            const shown = others.slice(0, limit);
            footer = `<div class="sb-others">${shown.map(habit => {
                const otherDays = Math.floor(Math.max(0, now - habit.startAt) / DAY_MS);
                return `<div class="sb-other-chip"><span class="sb-other-dot" style="background:${habit.color}"></span><span class="sb-other-icon">${escapeHtml(habit.icon)}</span><span class="sb-other-name" dir="auto">${escapeHtml(habit.name)}</span><span class="sb-other-days">${formatNumber(otherDays, lang)}${lang === 'fa' ? ' روز' : 'd'}</span></div>`;
            }).join('')}${others.length > shown.length ? `<span class="sb-other-more">+${others.length - shown.length}</span>` : ''}</div>`;
        } else if (active.reason && h >= 3) {
            footer = `<div class="sb-grid-reason">${escapeHtml(active.reason)}</div>`;
        } else {
            footer = `<div class="sb-grid-hint">${escapeHtml(this.t('tapLive'))}</div>`;
        }
        return `
            <div class="sb-grid ${rich ? 'sb-rich' : ''}" dir="${lang === 'fa' ? 'rtl' : 'ltr'}">
                <div class="sb-grid-head">
                    <div class="sb-grid-id">
                        <span class="sb-icon-chip">${escapeHtml(active.icon)}</span>
                        <div class="sb-grid-names">
                            <span class="sb-name">${escapeHtml(active.name)}</span>
                            <span class="sb-since">${days === 0 ? escapeHtml(this.t('freshStartToday')) : escapeHtml(this.t('soberSince', { date: formatShortDate(active.startAt, lang) }))}</span>
                        </div>
                    </div>
                    ${w >= 3 ? `<div class="sb-grid-head-right"><span class="sb-sober-pill"><span class="sb-sober-dot"></span>${escapeHtml(this.t('sober'))}</span></div>` : ''}
                </div>
                <div class="sb-grid-hero">
                    <div class="sb-hero-days ${heroNumClass}">
                        <span class="sb-hero-num">${numStr}</span>
                        <span class="sb-hero-unit">${escapeHtml(unitLabel)}</span>
                    </div>
                    ${heroSide}
                </div>
                <div class="sb-grid-progress">
                    <div class="sb-progress-track"><div class="sb-progress-fill" style="width:${Math.round(next.progress * 100)}%"></div></div>
                    <div class="sb-progress-meta">
                        <span>${next.nextDays ? escapeHtml(next.remainingLabel) : escapeHtml(this.t('allReached'))}</span>
                        <span>${Math.round(next.progress * 100)}%</span>
                    </div>
                    ${chips}
                </div>
                ${footer}
            </div>`;
    }

    postRender(el) {
        const box = el && el.querySelector ? el.querySelector('.sb-box') : null;
        if (!box) return;
        this._el = el;
        this._box = box;
        this._downPos = null;
        box.addEventListener('pointerdown', (e) => {
            this._downPos = { x: e.clientX, y: e.clientY };
        });
        box.addEventListener('click', (e) => {
            if (document.body.classList.contains('edit-mode') || window.isEditMode) return;
            if (this._downPos) {
                const dx = e.clientX - this._downPos.x;
                const dy = e.clientY - this._downPos.y;
                if (Math.hypot(dx, dy) > 8) return;
            }
            this.openModal();
        });
        box.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !document.body.classList.contains('edit-mode')) {
                e.preventDefault();
                this.openModal();
            }
        });
        this.scheduleDayRollover();
    }

    onResize(w, h, el) {
        const box = (el && el.querySelector && el.querySelector('.sb-box')) || this._box;
        if (!box) return;
        const width = Math.max(1, Math.min(4, Number(w) || 2));
        const height = Math.max(1, Math.min(4, Number(h) || 2));
        const habits = this.getHabits();
        const active = this.getActiveHabit(habits);
        box.className = `sb-box ${this.getLayoutClass(width, height)}`;
        box.setAttribute('style', this.buildAccentVars(active ? active.color : '#30d158'));
        box.setAttribute('data-lang', this.getLang());
        box.setAttribute('dir', this.getLang() === 'fa' ? 'rtl' : 'ltr');
        box.setAttribute('aria-label', this.getAriaLabel(active));
        box.innerHTML = this.getBoxInner(habits, active, width, height);
        this._box = box;
    }

    refreshCard() {
        const wrapper = this.config.id ? document.getElementById(this.config.id) : null;
        const box = (wrapper && wrapper.querySelector && wrapper.querySelector('.sb-box')) || this._box;
        if (!box) return;
        const w = Math.max(1, Math.min(4, Number(this.config.w) || 2));
        const h = Math.max(1, Math.min(4, Number(this.config.h) || 2));
        const habits = this.getHabits();
        const active = this.getActiveHabit(habits);
        box.className = `sb-box ${this.getLayoutClass(w, h)}`;
        box.setAttribute('style', this.buildAccentVars(active ? active.color : '#30d158'));
        box.setAttribute('data-lang', this.getLang());
        box.setAttribute('dir', this.getLang() === 'fa' ? 'rtl' : 'ltr');
        box.setAttribute('aria-label', this.getAriaLabel(active));
        box.innerHTML = this.getBoxInner(habits, active, w, h);
        this._box = box;
    }

    scheduleDayRollover() {
        if (this._dayTimer) clearTimeout(this._dayTimer);
        const now = new Date();
        const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
        const delay = Math.max(1500, Math.min(DAY_MS * 2, next.getTime() - now.getTime() + 1200));
        this._dayTimer = setTimeout(() => {
            this.refreshCard();
            this.scheduleDayRollover();
        }, delay);
    }

    onDestroy() {
        this.closeModal(true);
        if (this._dayTimer) clearTimeout(this._dayTimer);
        this._dayTimer = null;
        this.clearLiveTimer();
    }

    clearLiveTimer() {
        if (this._liveTimer) clearTimeout(this._liveTimer);
        this._liveTimer = null;
    }

    openModal() {
        if (document.body.classList.contains('edit-mode')) return;
        if (activeSoberInstance && activeSoberInstance !== this) activeSoberInstance.closeModal(true);
        document.querySelectorAll('.sb-modal-overlay').forEach(el => el.remove());
        this._view = 'main';
        this._formMode = 'add';
        this._formEditId = null;
        const now = new Date();
        this._selectedDayKey = dateKeyFromDate(now);
        this._calYear = now.getFullYear();
        this._calMonth = now.getMonth();

        const overlay = document.createElement('div');
        overlay.className = 'sb-modal-overlay';
        overlay.id = 'sb-modal-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'I Am Sober');
        this._modal = overlay;
        this._bindModalEvents(overlay);
        document.body.appendChild(overlay);
        this.renderModal();
        requestAnimationFrame(() => {
            if (this._modal === overlay && overlay.isConnected) overlay.classList.add('is-open');
        });
        setTimeout(() => {
            if (this._modal === overlay && overlay.isConnected) overlay.classList.add('is-open');
        }, 100);
        activeSoberInstance = this;
        if (this._modal) this._modal._widgetInstance = this;
    }

    closeModal(immediate = false) {
        this.clearLiveTimer();
        if (this._keyHandler) {
            window.removeEventListener('keydown', this._keyHandler, true);
            this._keyHandler = null;
        }
        if (activeSoberInstance === this) activeSoberInstance = null;
        if (this._modal) this._modal._widgetInstance = null;
        const modal = this._modal;
        this._modal = null;
        if (!modal) return;
        modal.classList.add('is-closing');
        modal.classList.remove('is-open');
        if (immediate || !modal.isConnected) {
            modal.remove();
            return;
        }
        setTimeout(() => { if (modal.isConnected) modal.remove(); }, 200);
    }

    _bindModalEvents(overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeModal();
                return;
            }
            const actionEl = e.target.closest ? e.target.closest('[data-action]') : null;
            if (!actionEl || !overlay.contains(actionEl)) return;
            this.handleAction(actionEl.getAttribute('data-action'), actionEl, e);
        });
        overlay.addEventListener('submit', (e) => {
            if (e.target && e.target.id === 'sb-form') {
                e.preventDefault();
                this.saveForm();
            }
        });
        this._keyHandler = (e) => {
            if (e.key === 'Escape' && this._modal && this._modal.isConnected) {
                e.preventDefault();
                e.stopPropagation();
                this.closeModal();
            }
        };
        window.addEventListener('keydown', this._keyHandler, true);
    }

    renderModal() {
        const overlay = this._modal;
        if (!overlay) return;
        const habits = this.getHabits();
        const active = this.getActiveHabit(habits);
        overlay.setAttribute('style', this.buildAccentVars(active ? active.color : '#30d158'));
        overlay.innerHTML = this.buildModalShell(habits, active);
        if (this._view === 'main') this.startLiveTimer();
        else this.clearLiveTimer();
    }

    buildModalShell(habits, active) {
        const dir = this.getLang() === 'fa' ? 'rtl' : 'ltr';
        return `<div class="sb-modal-sheet" dir="${dir}" data-lang="${this.getLang()}" role="document">${this.buildModalHeader(habits, active)}<div class="sb-modal-body">${this.buildModalBody(habits, active)}</div></div>`;
    }

    buildModalHeader(habits, active) {
        const view = this._view || 'main';
        let title = this.t('brand');
        let subtitle = habits.length
            ? (habits.length === 1 ? this.t('activeStreaks', { n: habits.length }) : this.t('activeStreaksPlural', { n: habits.length }))
            : this.t('startJourney');
        if (view === 'history') {
            title = this.t('soberCalendar');
            subtitle = active ? `${active.icon} ${active.name}` : '';
        } else if (view === 'form') {
            title = this._formMode === 'edit' ? this.t('editStreak') : this.t('newStreak');
            subtitle = this._formMode === 'edit' ? this.t('editSub') : this.t('newSub');
        } else if (view === 'confirm-reset') {
            title = this.t('logSlip');
            subtitle = active ? active.name : '';
        } else if (view === 'confirm-delete') {
            title = this.t('deleteStreakTitle');
            subtitle = active ? active.name : '';
        }
        const left = view !== 'main'
            ? `<button type="button" class="sb-icon-btn" data-action="back" aria-label="${escapeHtml(this.t('back'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>`
            : `<div class="sb-brand-icon">🌱</div>`;
        return `
            <div class="sb-modal-head">
                ${left}
                <div class="sb-modal-title-wrap">
                    <div class="sb-modal-title">${escapeHtml(title)}</div>
                    <div class="sb-modal-subtitle">${escapeHtml(subtitle)}</div>
                </div>
                <button type="button" class="sb-icon-btn sb-close-btn" data-action="close" aria-label="${escapeHtml(this.t('close'))}">×</button>
            </div>`;
    }

    buildModalBody(habits, active) {
        switch (this._view) {
            case 'history': return active ? this.buildHistoryBody(habits, active) : this.buildMainBody(habits, active);
            case 'form': return this.buildFormBody(active);
            case 'confirm-reset': return active ? this.buildResetConfirm(active) : this.buildMainBody(habits, active);
            case 'confirm-delete': return this.buildDeleteConfirm(habits, active);
            default: return this.buildMainBody(habits, active);
        }
    }

    handleAction(action, el) {
        if (!action) return;
        if (action === 'close') { this.closeModal(); return; }
        if (action === 'back') {
            if (this._view === 'confirm-delete') this._view = 'form';
            else this._view = 'main';
            this.renderModal();
            return;
        }
        if (action === 'select-habit') {
            const id = el.getAttribute('data-id');
            if (!id) return;
            this.updateConfig({ activeHabitId: id }, false);
            this.refreshCard();
            this._view = 'main';
            this.renderModal();
            return;
        }
        if (action === 'open-add') {
            this._view = 'form';
            this._formMode = 'add';
            this._formEditId = null;
            this.renderModal();
            return;
        }
        if (action === 'open-edit') {
            const habits = this.getHabits();
            const active = this.getActiveHabit(habits);
            if (!active) return;
            this._view = 'form';
            this._formMode = 'edit';
            this._formEditId = active.id;
            this.renderModal();
            return;
        }
        if (action === 'open-history') {
            const habits = this.getHabits();
            const active = this.getActiveHabit(habits);
            if (!active) return;
            const now = new Date();
            this._view = 'history';
            this._calYear = now.getFullYear();
            this._calMonth = now.getMonth();
            this._selectedDayKey = dateKeyFromDate(now);
            this.renderModal();
            return;
        }
        if (action === 'ask-reset') {
            if (!this.getActiveHabit(this.getHabits())) return;
            this._view = 'confirm-reset';
            this.renderModal();
            return;
        }
        if (action === 'cancel-reset') { this._view = 'main'; this.renderModal(); return; }
        if (action === 'confirm-reset') {
            const noteEl = this._modal ? this._modal.querySelector('#sb-reset-note') : null;
            this.resetActiveHabit(noteEl ? noteEl.value : '');
            return;
        }
        if (action === 'cal-prev' || action === 'cal-next') {
            this.navigateCalendar(action === 'cal-next' ? 1 : -1);
            return;
        }
        if (action === 'pick-day') {
            const key = el.getAttribute('data-key');
            if (!key) return;
            this._selectedDayKey = key;
            this.renderModal();
            return;
        }
        if (action === 'pick-icon') {
            const modal = this._modal;
            if (!modal) return;
            const icon = el.getAttribute('data-icon');
            this.setFormPreviewIcon(icon);
            modal.querySelectorAll('.sb-icon-opt').forEach(btn => btn.classList.toggle('is-active', btn === el));
            const nameEl = modal.querySelector('#sb-form-name');
            if (nameEl && !nameEl.value.trim()) nameEl.focus();
            return;
        }
        if (action === 'toggle-icon-picker') {
            const modal = this._modal;
            if (!modal) return;
            const panel = modal.querySelector('#sb-icon-picker-panel');
            const btn = el.closest('[data-action="toggle-icon-picker"]');
            if (!panel || !btn) return;
            const open = panel.hidden;
            panel.hidden = !open;
            btn.setAttribute('aria-expanded', String(open));
            return;
        }
        if (action === 'pick-color') {
            const modal = this._modal;
            if (!modal) return;
            modal.querySelectorAll('.sb-color-opt').forEach(btn => btn.classList.toggle('is-active', btn === el));
            return;
        }
        if (action === 'cancel-form') {
            this._view = 'main';
            this._formMode = 'add';
            this._formEditId = null;
            this.renderModal();
            return;
        }
        if (action === 'ask-delete') {
            this._view = 'confirm-delete';
            this.renderModal();
            return;
        }
        if (action === 'cancel-delete') {
            this._view = 'form';
            this._formMode = 'edit';
            this.renderModal();
            return;
        }
        if (action === 'confirm-delete') {
            if (this._formEditId) this.deleteHabit(this._formEditId);
            return;
        }
    }

    setFormPreviewIcon(icon) {
        this._formPreviewIcon = icon;
        const preview = this._modal ? this._modal.querySelector('.sb-icon-picker-preview') : null;
        if (preview) preview.textContent = icon;
    }

    buildMainBody(habits, active) {
        const lang = this.getLang();
        if (!habits.length) {
            return `
                <div class="sb-empty-state">
                    <div class="sb-empty-art">🌱</div>
                    <div class="sb-empty-title-lg">${escapeHtml(this.t('emptyStateTitle'))}</div>
                    <div class="sb-empty-text">${escapeHtml(this.t('emptyStateText'))}</div>
                    <button type="button" class="sb-btn sb-btn-primary" data-action="open-add">${escapeHtml(this.t('addFirst'))}</button>
                </div>`;
        }
        const now = Date.now();
        const activeHabit = active || habits[0];
        const elapsed = Math.max(0, now - activeHabit.startAt);
        const parts = splitElapsed(elapsed);
        const next = getMilestoneInfo(elapsed, lang);
        const history = buildHistory(activeHabit, now);
        const stats = history.stats;
        const dayUnit = parts.days === 1 ? this.t('day') : this.t('days');

        const tabs = habits.map(habit => {
            const d = Math.floor(Math.max(0, now - habit.startAt) / DAY_MS);
            return `<button type="button" class="sb-habit-tab ${habit.id === activeHabit.id ? 'is-active' : ''}" data-action="select-habit" data-id="${escapeHtml(habit.id)}">
                <span class="sb-tab-icon">${escapeHtml(habit.icon)}</span>
                <span class="sb-tab-name" dir="auto">${escapeHtml(habit.name)}</span>
                <span class="sb-tab-days">${formatNumber(d, lang)}${lang === 'fa' ? ' روز' : 'd'}</span>
            </button>`;
        }).join('');
        const addTab = habits.length < MAX_HABITS
            ? `<button type="button" class="sb-habit-tab sb-add-tab" data-action="open-add"><span class="sb-tab-plus">＋</span><span>${escapeHtml(this.t('add'))}</span></button>`
            : '';

        const progressPct = Math.round(next.progress * 100);
        const reasonHtml = activeHabit.reason
            ? `<div class="sb-reason"><span class="sb-reason-label">${escapeHtml(this.t('myWhy'))}</span><span class="sb-reason-text">“${escapeHtml(activeHabit.reason)}”</span></div>`
            : '';
        const summaryParts = [];
        if (stats.best > 0) {
            summaryParts.push(`<span><strong>${formatNumber(stats.best, lang)}</strong> ${escapeHtml(this.t('bestStreak'))}</span>`);
        }

        return `
            <div class="sb-habit-tabs" role="tablist">${tabs}${addTab}</div>
            <section class="sb-hero">
                <div class="sb-hero-head">
                    <div class="sb-hero-identity">
                        <span class="sb-hero-icon">${escapeHtml(activeHabit.icon)}</span>
                        <div class="sb-hero-names">
                            <div class="sb-hero-name">${escapeHtml(activeHabit.name)}</div>
                            <div class="sb-hero-since">${escapeHtml(this.t('soberSince', { date: formatDateTime(activeHabit.startAt, lang) }))}</div>
                        </div>
                    </div>
                    <button type="button" class="sb-hero-edit" data-action="open-edit" aria-label="${escapeHtml(this.t('editStreak'))}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                    </button>
                </div>
                <div class="sb-live-wrap">
                    <div class="sb-live-days">
                        <span class="sb-live-days-num" id="sb-live-d">${formatNumber(parts.days, lang)}</span>
                        <span class="sb-live-days-label" id="sb-live-d-label">${escapeHtml(dayUnit)}</span>
                    </div>
                    <div class="sb-live-clock" aria-label="${escapeHtml(this.t('liveTimer'))}">
                        <span class="sb-live-unit"><span class="sb-live-num" id="sb-live-h">${pad2(parts.hours)}</span><small>${escapeHtml(this.t('hrs'))}</small></span>
                        <span class="sb-live-sep">:</span>
                        <span class="sb-live-unit"><span class="sb-live-num" id="sb-live-m">${pad2(parts.minutes)}</span><small>${escapeHtml(this.t('min'))}</small></span>
                        <span class="sb-live-sep">:</span>
                        <span class="sb-live-unit"><span class="sb-live-num" id="sb-live-s">${pad2(parts.seconds)}</span><small>${escapeHtml(this.t('sec'))}</small></span>
                    </div>
                </div>
                <div class="sb-goal">
                    <div class="sb-goal-top">
                        <span class="sb-goal-label">${next.nextDays ? escapeHtml(this.t('nextMilestoneLabel', { label: next.nextLabel })) : escapeHtml(this.t('allReached'))}</span>
                        <span class="sb-goal-pct" id="sb-live-pct">${progressPct}%</span>
                    </div>
                    <div class="sb-progress-track"><div class="sb-progress-fill" id="sb-live-progress" style="width:${progressPct}%"></div></div>
                    <div class="sb-goal-sub" id="sb-live-remaining">${escapeHtml(next.nextDays ? next.remainingLabel : this.t('allReached'))}</div>
                </div>
                ${reasonHtml}
                ${summaryParts.length ? `<div class="sb-summary-line">${summaryParts.join('')}</div>` : ''}
            </section>
            <div class="sb-actions">
                <button type="button" class="sb-action-btn sb-action-history" data-action="open-history">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                    <span>${escapeHtml(this.t('history'))}</span>
                </button>
                <button type="button" class="sb-action-btn sb-action-reset" data-action="ask-reset">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
                    <span>${escapeHtml(this.t('iSlipped'))}</span>
                </button>
            </div>`;
    }

    startLiveTimer() {
        this.clearLiveTimer();
        if (this._view !== 'main' || !this._modal) return;
        const modal = this._modal;
        const nodes = {
            days: modal.querySelector('#sb-live-d'),
            label: modal.querySelector('#sb-live-d-label'),
            hours: modal.querySelector('#sb-live-h'),
            minutes: modal.querySelector('#sb-live-m'),
            seconds: modal.querySelector('#sb-live-s'),
            pct: modal.querySelector('#sb-live-pct'),
            remaining: modal.querySelector('#sb-live-remaining'),
            fill: modal.querySelector('#sb-live-progress')
        };
        let lastPct = -1;
        const setText = (node, text) => {
            if (node && node.textContent !== text) node.textContent = text;
        };
        const tick = () => {
            if (this._modal !== modal || !modal.isConnected || this._view !== 'main') {
                this.clearLiveTimer();
                return;
            }
            const raw = Array.isArray(this.config.habits) ? this.config.habits : [];
            const habit = raw.find(h => h && h.id === this.config.activeHabitId) || raw[0];
            if (!habit) return;
            const startAt = Number.isFinite(Number(habit.startAt)) ? Number(habit.startAt) : Date.now();
            const now = Date.now();
            const elapsed = Math.max(0, now - startAt);
            const parts = splitElapsed(elapsed);
            const next = getMilestoneInfo(elapsed, this.getLang());
            setText(nodes.days, formatNumber(parts.days, this.getLang()));
            setText(nodes.label, parts.days === 1 ? this.t('day') : this.t('days'));
            setText(nodes.hours, pad2(parts.hours));
            setText(nodes.minutes, pad2(parts.minutes));
            setText(nodes.seconds, pad2(parts.seconds));
            const pct = Math.round(next.progress * 100);
            if (pct !== lastPct) {
                lastPct = pct;
                setText(nodes.pct, `${pct}%`);
                setText(nodes.remaining, next.nextDays ? next.remainingLabel : this.t('allReached'));
                if (nodes.fill) nodes.fill.style.width = `${pct}%`;
            }
            this._liveTimer = setTimeout(tick, 1000 - (Date.now() % 1000) + 18);
        };
        tick();
    }

    resetActiveHabit(note) {
        const habits = this.getHabits();
        const active = this.getActiveHabit(habits);
        if (!active) return;
        const now = Date.now();
        const updated = habits.map(habit => {
            if (habit.id !== active.id) return habit;
            return {
                ...habit,
                startAt: now,
                relapses: [
                    ...habit.relapses,
                    { at: now, prevStart: habit.startAt, note: String(note || '').trim().slice(0, 180) }
                ]
            };
        });
        this.updateConfig({ habits: updated, activeHabitId: active.id }, false);
        this.refreshCard();
        this._view = 'main';
        this.renderModal();
        if (window.showToast) window.showToast(this.t('restartedToast', { name: active.name }));
    }

    deleteHabit(id) {
        const habits = this.getHabits();
        const index = habits.findIndex(h => h.id === id);
        if (index === -1) return;
        const removed = habits[index];
        habits.splice(index, 1);
        const nextActive = this.config.activeHabitId === id ? (habits[0] ? habits[0].id : null) : this.config.activeHabitId;
        this.updateConfig({ habits, activeHabitId: nextActive }, false);
        this.refreshCard();
        this._view = 'main';
        this._formMode = 'add';
        this._formEditId = null;
        this.renderModal();
        if (window.showToast) window.showToast(this.t('removedToast', { name: removed.name }));
    }

    buildResetConfirm(active) {
        return `
            <div class="sb-confirm">
                <div class="sb-confirm-icon">
                    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
                </div>
                <div class="sb-confirm-title">${escapeHtml(this.t('slipQuestion', { name: active.name }))}</div>
                <div class="sb-confirm-text">${escapeHtml(this.t('slipText'))}</div>
                <div class="sb-field">
                    <label class="sb-label" for="sb-reset-note">${escapeHtml(this.t('slipNoteLabel'))} <span>${escapeHtml(this.t('optional'))}</span></label>
                    <textarea id="sb-reset-note" class="sb-input sb-textarea" maxlength="180" placeholder="${escapeHtml(this.t('slipNotePlaceholder'))}"></textarea>
                </div>
                <div class="sb-confirm-actions">
                    <button type="button" class="sb-btn sb-btn-ghost" data-action="cancel-reset">${escapeHtml(this.t('keepGoing'))}</button>
                    <button type="button" class="sb-btn sb-btn-danger" data-action="confirm-reset">${escapeHtml(this.t('restartAtZero'))}</button>
                </div>
            </div>`;
    }

    buildDeleteConfirm(habits, active) {
        const target = habits.find(h => h.id === this._formEditId) || active;
        const name = target ? target.name : '';
        return `
            <div class="sb-confirm">
                <div class="sb-confirm-icon">
                    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                </div>
                <div class="sb-confirm-title">${escapeHtml(this.t('deleteQuestion', { name }))}</div>
                <div class="sb-confirm-text">${escapeHtml(this.t('deleteText'))}</div>
                <div class="sb-confirm-actions">
                    <button type="button" class="sb-btn sb-btn-ghost" data-action="cancel-delete">${escapeHtml(this.t('keepIt'))}</button>
                    <button type="button" class="sb-btn sb-btn-danger" data-action="confirm-delete">${escapeHtml(this.t('deleteStreakBtn'))}</button>
                </div>
            </div>`;
    }

    navigateCalendar(delta) {
        const now = new Date();
        let year = Number(this._calYear) || now.getFullYear();
        let month = Number(this._calMonth);
        if (!Number.isFinite(month)) month = now.getMonth();
        month += delta;
        if (month < 0) { month = 11; year--; }
        if (month > 11) { month = 0; year++; }
        if (year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth())) return;
        this._calYear = year;
        this._calMonth = month;
        this._selectedDayKey = (year === now.getFullYear() && month === now.getMonth())
            ? dateKeyFromDate(now)
            : null;
        this.renderModal();
    }

    buildHistoryBody(habits, active) {
        const lang = this.getLang();
        const locale = soberLocale(lang);
        const nowMs = Date.now();
        const now = new Date(nowMs);
        const history = buildHistory(active, nowMs);
        const stats = history.stats;
        const year = Number.isFinite(this._calYear) ? this._calYear : now.getFullYear();
        const month = Number.isFinite(this._calMonth) ? this._calMonth : now.getMonth();
        const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
        const monthLabel = new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });
        const first = new Date(year, month, 1);
        const gridStart = addDaysDate(first, -first.getDay());
        const todayKey = dateKeyFromDate(now);
        const dow = soberWeekdays(lang);
        const currentUnit = stats.current === 1 ? this.t('day') : this.t('days');
        const resetUnit = stats.resets === 1 ? this.t('freshStart') : this.t('freshStarts');

        let cells = '';
        for (let i = 0; i < 42; i++) {
            const d = addDaysDate(gridStart, i);
            const key = dateKeyFromDate(d);
            const inMonth = d.getMonth() === month;
            const future = key > todayKey;
            const isRelapse = inMonth && history.relapseMap.has(key);
            const isSober = inMonth && history.soberDays.has(key);
            const classes = ['sb-cal-day'];
            if (!inMonth) {
                classes.push('is-outside');
                cells += `<span class="${classes.join(' ')}" aria-hidden="true">${d.getDate()}</span>`;
                continue;
            }
            if (future) classes.push('is-future');
            if (isRelapse) classes.push('is-relapse');
            else if (isSober) classes.push('is-sober');
            if (key === todayKey) classes.push('is-today');
            if (key === this._selectedDayKey) classes.push('is-selected');
            const dateLong = d.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
            const stateLabel = isRelapse ? this.t('slip') : isSober ? this.t('soberDay') : this.t('noRecord');
            const label = `${dateLong}, ${stateLabel}`;
            if (future) {
                cells += `<span class="${classes.join(' ')}" aria-label="${escapeHtml(label)}">${d.getDate()}</span>`;
            } else {
                cells += `<button type="button" class="${classes.join(' ')}" data-action="pick-day" data-key="${key}" aria-label="${escapeHtml(label)}" ${key === this._selectedDayKey ? 'aria-pressed="true"' : ''}>${d.getDate()}</button>`;
            }
        }

        let detail = escapeHtml(this.t('tapDayDetail'));
        if (this._selectedDayKey) {
            const selDate = parseDateKey(this._selectedDayKey);
            const dateLabel = Number.isNaN(selDate.getTime())
                ? this._selectedDayKey
                : selDate.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
            if (history.relapseMap.has(this._selectedDayKey)) {
                const r = history.relapseMap.get(this._selectedDayKey);
                const timeStr = r.at ? ` · ${new Date(r.at).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}` : '';
                const noteStr = r.note ? `<br><span class="sb-detail-note">“${escapeHtml(r.note)}”</span>` : '';
                detail = `<strong>${escapeHtml(dateLabel)}</strong> · ${escapeHtml(this.t('slipLogged'))}${escapeHtml(timeStr)}${noteStr}`;
            } else if (history.soberDays.has(this._selectedDayKey)) {
                detail = `<strong>${escapeHtml(dateLabel)}</strong> · ${escapeHtml(this.t('soberDay'))} <span class="sb-detail-check">✓</span>`;
            } else {
                detail = `<strong>${escapeHtml(dateLabel)}</strong> · ${escapeHtml(this.t('noRecord'))}`;
            }
        }

        const whyText = String(active.reason || '').trim();
        const slipNotes = (Array.isArray(active.relapses) ? active.relapses : [])
            .map(r => ({ at: Number(r.at) || 0, note: String(r.note || '').trim() }))
            .filter(r => r.at > 0 && r.note)
            .sort((a, b) => b.at - a.at);
        let notesHtml = '';
        if (whyText || slipNotes.length) {
            const whyBlock = whyText
                ? `<div class="sb-note-card is-why"><span class="sb-note-label">${escapeHtml(this.t('myWhy'))}</span><div class="sb-note-why">${escapeHtml(whyText)}</div></div>`
                : '';
            const slipBlock = slipNotes.length
                ? `<div class="sb-note-card is-slips"><span class="sb-note-label">${escapeHtml(this.t('slipNotes'))}</span><div class="sb-slip-notes">${slipNotes.map(n => {
                    const dateStr = new Date(n.at).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
                    return `<div class="sb-slip-note-row"><span class="sb-slip-note-date">${escapeHtml(dateStr)}</span><span class="sb-slip-note-text">${escapeHtml(n.note)}</span></div>`;
                }).join('')}</div></div>`
                : '';
            notesHtml = `<div class="sb-history-notes">${whyBlock}${slipBlock}</div>`;
        }

        return `
            <div class="sb-history-habit">
                <span class="sb-history-icon">${escapeHtml(active.icon)}</span>
                <div>
                    <div class="sb-history-name">${escapeHtml(active.name)}</div>
                    <div class="sb-history-meta">${escapeHtml(this.t('currentMeta', { n: formatNumber(stats.current, lang), unit: currentUnit, resets: formatNumber(stats.resets, lang), resetUnit }))}</div>
                </div>
            </div>
            <div class="sb-cal-nav">
                <button type="button" class="sb-cal-nav-btn" data-action="cal-prev" aria-label="${escapeHtml(this.t('previousMonth'))}">‹</button>
                <div class="sb-cal-month">${escapeHtml(monthLabel)}</div>
                <button type="button" class="sb-cal-nav-btn" data-action="cal-next" aria-label="${escapeHtml(this.t('nextMonth'))}" ${isCurrentMonth ? 'disabled' : ''}>›</button>
            </div>
            <div class="sb-cal-dow">${dow.map(day => `<span>${escapeHtml(day)}</span>`).join('')}</div>
            <div class="sb-cal-grid">${cells}</div>
            <div class="sb-cal-legend">
                <span class="sb-cal-legend-item"><i class="sb-legend-dot is-sober"></i>${escapeHtml(this.t('soberDay'))}</span>
                <span class="sb-cal-legend-item"><i class="sb-legend-dot is-relapse"></i>${escapeHtml(this.t('slip'))}</span>
                <span class="sb-cal-legend-item"><i class="sb-legend-dot is-today"></i>${escapeHtml(this.t('today'))}</span>
            </div>
            <div class="sb-cal-stats">
                <div class="sb-stat"><span class="sb-stat-value">${formatNumber(stats.current, lang)}</span><span class="sb-stat-label">${escapeHtml(this.t('currentStreak'))}</span></div>
                <div class="sb-stat"><span class="sb-stat-value">${formatNumber(stats.best, lang)}</span><span class="sb-stat-label">${escapeHtml(this.t('bestStreak'))}</span></div>
                <div class="sb-stat"><span class="sb-stat-value">${formatNumber(stats.totalDays, lang)}</span><span class="sb-stat-label">${escapeHtml(this.t('totalSoberDays'))}</span></div>
            </div>
            <div class="sb-day-detail">${detail}</div>
            ${notesHtml}`;
    }

    buildFormBody(active) {
        const habits = this.getHabits();
        const editing = this._formMode === 'edit';
        const editHabit = editing ? (habits.find(h => h.id === this._formEditId) || active) : null;
        const now = Date.now();
        const startAt = editHabit ? editHabit.startAt : now;
        const name = editHabit ? editHabit.name : '';
        const icon = editHabit ? editHabit.icon : '✨';
        const color = editHabit ? editHabit.color : '#30d158';
        const reason = editHabit ? editHabit.reason : '';
        const todayDate = toDateInputValue(now);
        const colors = SOBER_COLORS.includes(color) ? SOBER_COLORS : [color, ...SOBER_COLORS];
        const iconLabel = this.t('iconLabel');
        const iconButtons = SOBER_ICONS.map(ic => `<button type="button" class="sb-icon-opt ${ic === icon ? 'is-active' : ''}" data-action="pick-icon" data-icon="${escapeHtml(ic)}" aria-label="${escapeHtml(iconLabel)} ${escapeHtml(ic)}">${escapeHtml(ic)}</button>`).join('');
        const colorButtons = colors.map(c => `<button type="button" class="sb-color-opt ${c === color ? 'is-active' : ''}" data-action="pick-color" data-color="${c}" aria-label="${escapeHtml(this.t('colorLabel'))} ${c}" style="background-color:${c}"></button>`).join('');

        return `
            <form class="sb-form" id="sb-form" autocomplete="off">
                <div class="sb-field sb-field-habit">
                    <label class="sb-label" for="sb-form-name">${escapeHtml(this.t('addStreakLabel'))}</label>
                    <div class="sb-habit-row">
                        <input class="sb-input sb-habit-input" id="sb-form-name" type="text" dir="auto" maxlength="40" placeholder="${escapeHtml(this.t('addStreakPlaceholder'))}" value="${escapeHtml(name)}" required>
                        <button type="button" class="sb-icon-picker-btn" data-action="toggle-icon-picker" aria-expanded="false" aria-controls="sb-icon-picker-panel" title="${escapeHtml(this.t('iconColorTitle'))}" aria-label="${escapeHtml(this.t('iconColorTitle'))}">
                            <span class="sb-icon-picker-preview">${escapeHtml(icon)}</span>
                        </button>
                    </div>
                </div>
                <div class="sb-icon-picker-panel" id="sb-icon-picker-panel" hidden>
                    <div class="sb-field">
                        <label class="sb-label">${escapeHtml(iconLabel)} <span class="sb-label-optional">${escapeHtml(this.t('iconCount', { n: SOBER_ICONS.length }))}</span></label>
                        <div class="sb-icon-picker sb-icon-strip" id="sb-icon-picker" role="listbox" aria-label="${escapeHtml(iconLabel)}">${iconButtons}</div>
                    </div>
                    <div class="sb-field">
                        <label class="sb-label">${escapeHtml(this.t('colorLabel'))}</label>
                        <div class="sb-color-row">${colorButtons}</div>
                    </div>
                </div>
                <div class="sb-field">
                    <label class="sb-label" for="sb-form-date">${escapeHtml(this.t('sinceLabel'))}</label>
                    <div class="sb-date-row">
                        <input class="sb-input" id="sb-form-date" type="date" value="${toDateInputValue(startAt)}" max="${todayDate}">
                        <input class="sb-input" id="sb-form-time" type="time" value="${toTimeInputValue(startAt)}">
                    </div>
                    <div class="sb-hint">${escapeHtml(this.t('sinceHint'))}</div>
                </div>
                <div class="sb-field">
                    <label class="sb-label" for="sb-form-reason">${escapeHtml(this.t('whyLabel'))} <span>${escapeHtml(this.t('optional'))}</span></label>
                    <textarea class="sb-input sb-textarea" id="sb-form-reason" maxlength="140" rows="2" placeholder="${escapeHtml(this.t('whyPlaceholder'))}">${escapeHtml(reason)}</textarea>
                </div>
                ${editing ? `<button type="button" class="sb-delete-link" data-action="ask-delete">${escapeHtml(this.t('deleteThisStreak'))}</button>` : ''}
                <div class="sb-form-actions">
                    <button type="button" class="sb-btn sb-btn-ghost" data-action="cancel-form">${escapeHtml(this.t('cancel'))}</button>
                    <button type="submit" class="sb-btn sb-btn-primary">${escapeHtml(editing ? this.t('saveChanges') : this.t('startStreak'))}</button>
                </div>
            </form>`;
    }

    saveForm() {
        const overlay = this._modal;
        if (!overlay) return;
        const nameEl = overlay.querySelector('#sb-form-name');
        const name = (nameEl ? nameEl.value : '').trim().slice(0, 40);
        if (!name) {
            if (nameEl) nameEl.focus();
            if (window.showToast) window.showToast(this.t('nameRequired'));
            return;
        }
        const iconEl = overlay.querySelector('.sb-icon-opt.is-active');
        const icon = (iconEl && iconEl.getAttribute('data-icon')) || '✨';
        const colorEl = overlay.querySelector('.sb-color-opt.is-active');
        const color = safeColor((colorEl && colorEl.getAttribute('data-color')) || '#30d158');
        const dateVal = overlay.querySelector('#sb-form-date') ? overlay.querySelector('#sb-form-date').value : '';
        const timeVal = overlay.querySelector('#sb-form-time') ? overlay.querySelector('#sb-form-time').value : '00:00';
        let startAt = Date.now();
        if (dateVal) {
            const [y, m, d] = dateVal.split('-').map(Number);
            const [hh, mm] = (timeVal || '00:00').split(':').map(Number);
            if (y && m && d) {
                const picked = new Date(y, m - 1, d, Number.isFinite(hh) ? hh : 0, Number.isFinite(mm) ? mm : 0, 0, 0);
                if (!Number.isNaN(picked.getTime())) startAt = Math.min(picked.getTime(), Date.now());
            }
        }
        const reasonEl = overlay.querySelector('#sb-form-reason');
        const reason = (reasonEl ? reasonEl.value : '').trim().slice(0, 160);
        const habits = this.getHabits();

        if (this._formMode === 'edit') {
            const id = this._formEditId;
            const index = habits.findIndex(h => h.id === id);
            if (index === -1) {
                this._view = 'main';
                this.renderModal();
                return;
            }
            habits[index] = {
                ...habits[index],
                name,
                icon: String(icon).slice(0, 4) || '✨',
                color,
                startAt,
                reason
            };
            this.updateConfig({ habits, activeHabitId: id }, false);
            this.refreshCard();
            this._view = 'main';
            this._formMode = 'add';
            this._formEditId = null;
            this.renderModal();
            if (window.showToast) window.showToast(this.t('streakUpdated'));
            return;
        }

        if (habits.length >= MAX_HABITS) {
            if (window.showToast) window.showToast(this.t('streakLimit', { n: MAX_HABITS }));
            return;
        }
        const newHabit = {
            id: `sb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            name,
            icon: String(icon).slice(0, 4) || '✨',
            color,
            startAt,
            reason,
            relapses: []
        };
        habits.push(newHabit);
        this.updateConfig({ habits, activeHabitId: newHabit.id }, false);
        this.refreshCard();
        this._view = 'main';
        this._formMode = 'add';
        this._formEditId = null;
        this.renderModal();
        if (window.showToast) window.showToast(this.t('streakStarted'));
    }
}

if (typeof window !== 'undefined' && window.WidgetGlobals) {
    window.WidgetGlobals.register(SoberWidget);
}
