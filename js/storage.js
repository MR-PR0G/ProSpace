export class StorageEngine {
    static STORAGE_KEY = 'dashboard_liquid_v4';
    static APPEARANCE_KEY = 'prospace_appearance_lock_v1';
    static WALLPAPER_KEY = 'progrid_offline_wallpaper';

    static _debounceTimer = null;
    static _pendingState = null;

    // --- IndexedDB blob store for large wallpaper data (localStorage is capped ~5MB and
    // shared across ALL keys; a single 4K base64 image could evict the whole workspace).
    static _idbPromise = null;
    static _idbOpen() {
        if (this._idbPromise) return this._idbPromise;
        this._idbPromise = new Promise((resolve) => {
            try {
                if (typeof indexedDB === 'undefined') { resolve(null); return; }
                const req = indexedDB.open('prospace-store', 1);
                req.onupgradeneeded = () => { req.result.createObjectStore('kv'); };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => resolve(null);
            } catch { resolve(null); }
        });
        return this._idbPromise;
    }

    static async idbSetWallpaper(dataUrl) {
        const db = await this._idbOpen();
        if (!db) return false;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction('kv', 'readwrite');
                tx.objectStore('kv').put(dataUrl, 'wallpaper');
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch { resolve(false); }
        });
    }

    static async idbGetWallpaper() {
        const db = await this._idbOpen();
        if (!db) return null;
        return new Promise((resolve) => {
            try {
                const req = db.transaction('kv', 'readonly').objectStore('kv').get('wallpaper');
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch { resolve(null); }
        });
    }

    // Resolve the '__offline_wallpaper__' placeholder from IndexedDB (preferred) or the
    // legacy localStorage copy, migrating legacy data into IDB and freeing local quota.
    static async hydrateWallpaper(state) {
        if (!state || state.customBg !== '__offline_wallpaper__') return;
        const fromIdb = await this.idbGetWallpaper();
        if (fromIdb) {
            state.customBg = fromIdb;
            try { localStorage.removeItem(this.WALLPAPER_KEY); } catch {}
            return;
        }
        try {
            const legacy = localStorage.getItem(this.WALLPAPER_KEY);
            if (legacy) {
                state.customBg = legacy;
                if (await this.idbSetWallpaper(legacy)) {
                    try { localStorage.removeItem(this.WALLPAPER_KEY); } catch {}
                }
            } else {
                state.customBg = null;
            }
        } catch { state.customBg = null; }
    }

    static _doSave(state) {
        const appearance = this.saveAppearance(state);
        const payload = { ...appearance, widgets: state.widgets || [] };
        if (!this._safeSet(this.STORAGE_KEY, JSON.stringify(payload))) {
            // Free disposable cache keys so user widgets/theme/settings never get dropped by quota.
            try {
                Object.keys(localStorage).forEach(k => {
                    if (k.startsWith('prospace_fin_ohlc') || k.startsWith('prospace_fin_hist') || k.startsWith('prospace_weather_')) {
                        localStorage.removeItem(k);
                    }
                });
            } catch {}
            if (payload.customBg && payload.customBg.startsWith('data:')) {
                this.idbSetWallpaper(payload.customBg).catch(() => {});
                payload.customBg = '__offline_wallpaper__';
                try { localStorage.removeItem(this.WALLPAPER_KEY); } catch {}
            }
            this._safeSet(this.STORAGE_KEY, JSON.stringify(payload));
        }
    }

    static save(state) {
        // Debounced save: coalesce rapid config updates (widget config changes, gap/density, etc.)
        this._pendingState = state;
        if (this._debounceTimer) return;
        this._debounceTimer = setTimeout(() => {
            this._debounceTimer = null;
            if (this._pendingState) this._doSave(this._pendingState);
            this._pendingState = null;
        }, 350);
    }

    static flush() {
        // Immediate synchronous save — use for critical moments (drag-end, beforeunload, pagehide)
        if (this._debounceTimer) { clearTimeout(this._debounceTimer); this._debounceTimer = null; }
        if (this._pendingState) { this._doSave(this._pendingState); this._pendingState = null; }
    }

    static _safeSet(key, val) {
        try {
            localStorage.setItem(key, val);
            return true;
        } catch (e) {
            return false;
        }
    }

    static saveAppearance(state) {
        const rawBg = state.customBg || null;
        const isLargeBlob = !!(rawBg && rawBg.startsWith('data:') && rawBg.length > 200000);
        const inlineBg = isLargeBlob ? '__offline_wallpaper__' : rawBg;
        if (isLargeBlob) {
            // Primary home: IndexedDB (no 5MB localStorage pressure). Legacy key kept
            // only as a fallback when IDB is unavailable; hydrateWallpaper migrates it.
            this.idbSetWallpaper(rawBg).then((ok) => {
                if (!ok) this._safeSet(this.WALLPAPER_KEY, rawBg);
            }).catch(() => this._safeSet(this.WALLPAPER_KEY, rawBg));
        }
        const appearance = {
            blurValue: typeof state.blurValue === 'number' ? state.blurValue : 27,
            presetBg: state.presetBg || '1',
            theme: state.theme || 'dark',
            designTheme: state.designTheme || 'dark-glass',
            customBg: inlineBg,
            gridDensity: state.gridDensity || 'standard',
            gridGap: (() => {
                const g = state.gridGap === null || state.gridGap === undefined ? NaN : Number(state.gridGap);
                // 0 = legacy, 24 = legacy-L → treated as valid (normalize handles in app.js map)
                return [0, 4, 8, 16, 24, 32].includes(g) ? g : 16;
            })()
        };
        this._safeSet(this.APPEARANCE_KEY, JSON.stringify(appearance));
        return appearance;
    }

    static loadAppearanceFallback() {
        try {
            const raw = localStorage.getItem(this.APPEARANCE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    static load() {
        let data = null;
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) data = JSON.parse(raw);
        } catch (e) {
            data = null;
        }

        const appLock = this.loadAppearanceFallback();
        if (!data && appLock) {
            data = { ...appLock, widgets: [] };
        } else if (data && appLock) {
            if (!data.theme) data.theme = appLock.theme;
            if (!data.designTheme) data.designTheme = appLock.designTheme;
            if (!data.presetBg) data.presetBg = appLock.presetBg;
            if (typeof data.blurValue !== 'number') data.blurValue = appLock.blurValue;
            if (!data.gridDensity) data.gridDensity = appLock.gridDensity;
            if (data.gridGap === undefined && appLock.gridGap !== undefined) data.gridGap = appLock.gridGap;
            if (!data.customBg && appLock.customBg) data.customBg = appLock.customBg;
        }

        // Preserve '__offline_wallpaper__' placeholder so async hydrateWallpaper()
        // can resolve it from IndexedDB (with legacy localStorage fallback).

        if (data && Array.isArray(data.widgets)) {
            data.widgets.forEach(w => {
                if (w.type === 'shortcut' && (!w.icon || w.icon.startsWith('http') || w.icon.includes('/') || w.icon === '🔗' || w.icon === '🌐')) {
                    w.icon = '';
                }
            });
        }
        return data;
    }
}
