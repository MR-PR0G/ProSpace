export class StorageEngine {
    static STORAGE_KEY = 'dashboard_liquid_v4';
    static APPEARANCE_KEY = 'prospace_appearance_lock_v1';
    static WALLPAPER_KEY = 'progrid_offline_wallpaper';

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
        const inlineBg = (rawBg && rawBg.length > 350000) ? '__offline_wallpaper__' : rawBg;
        if (rawBg && rawBg.length > 350000) {
            this._safeSet(this.WALLPAPER_KEY, rawBg);
        }
        const appearance = {
            blurValue: typeof state.blurValue === 'number' ? state.blurValue : 27,
            presetBg: state.presetBg || '1',
            theme: state.theme || 'dark',
            designTheme: state.designTheme || 'frosted-glass',
            customBg: inlineBg,
            gridDensity: state.gridDensity || 'standard',
            gridGap: (() => {
                const g = state.gridGap === null || state.gridGap === undefined ? NaN : Number(state.gridGap);
                return [0, 8, 16, 24].includes(g) ? g : 16;
            })()
        };
        this._safeSet(this.APPEARANCE_KEY, JSON.stringify(appearance));
        return appearance;
    }

    static save(state) {
        const appearance = this.saveAppearance(state);
        const payload = {
            ...appearance,
            widgets: state.widgets || []
        };
        if (!this._safeSet(this.STORAGE_KEY, JSON.stringify(payload))) {
            // If storage quota is tight, offload large inline wallpaper string so state & theme still persist reliably
            if (payload.customBg && payload.customBg.startsWith('data:')) {
                this._safeSet(this.WALLPAPER_KEY, payload.customBg);
                payload.customBg = '__offline_wallpaper__';
                this._safeSet(this.STORAGE_KEY, JSON.stringify(payload));
            }
        }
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

        if (data && data.customBg === '__offline_wallpaper__') {
            try {
                data.customBg = localStorage.getItem(this.WALLPAPER_KEY) || null;
            } catch {
                data.customBg = null;
            }
        }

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
