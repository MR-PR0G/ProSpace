export class BaseWidget {
    constructor(config) {
        this.config = config || {};
    }

    /**
     * Render widget inner HTML markup.
     * @returns {string} HTML markup string
     */
    render() {
        return '';
    }

    /**
     * Post-mount lifecycle hook: initialize DOM listeners, timers, and animations.
     * @param {HTMLElement} el
     */
    postRender(el) {}

    // NOTE: no default onResize — the grid engine checks for an override and
    // otherwise falls back to re-rendering with the new cell dimensions.
    // A no-op default here would silently block live resize for every widget.

    /**
     * Teardown lifecycle hook: dispose timers, listeners, and resources upon destruction or re-render.
     * @param {HTMLElement} el
     */
    onDestroy(el) {}

    /**
     * Persist partial configuration changes to storage and global application state.
     * @param {Object} partialConfig
     * @param {boolean} [shouldRender=true]
     */
    updateConfig(partialConfig, shouldRender = true) {
        if (this.config && this.config.id && window.updateWidgetConfigDirectly) {
            window.updateWidgetConfigDirectly(this.config.id, partialConfig, shouldRender);
        }
    }
}
