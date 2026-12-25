import { BaseWidget } from './base.js';

const CHECKLIST_STYLES_CSS = `
    .checklist-root {
        width: 100%; height: 100%; display: flex; flex-direction: column;
        padding: 10px 12px; box-sizing: border-box; justify-content: space-between;
    }
    .checklist-head-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .checklist-title-wrap {
        display: flex; align-items: center; gap: 7px; font-weight: 700;
        font-size: 13.5px; color: var(--text-primary); letter-spacing: -0.2px;
        min-width: 0;
    }
    .checklist-title-text {
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .checklist-title-icon {
        width: 18px; height: 18px; border-radius: 6px;
        background: rgba(59,130,246,0.2); display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
    }
    .checklist-clear-all-btn {
        background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.25);
        color: #ef4444; border-radius: 8px; padding: 1.5px 6px; font-size: 9.5px;
        font-weight: 700; cursor: pointer; transition: background 0.15s;
    }
    .checklist-clear-all-btn:hover { background: rgba(239,68,68,0.22); }
    .checklist-badge {
        font-size: 10px; font-weight: 700; color: #60a5fa;
        background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.3);
        border-radius: 10px; padding: 1.5px 7px;
    }
    body.light-mode .checklist-badge { color: #2563eb; }
    .checklist-track {
        width: 100%; height: 3px; background: rgba(255,255,255,0.08);
        border-radius: 2px; margin-top: 6px; overflow: hidden;
    }
    body.light-mode .checklist-track { background: rgba(0,0,0,0.08); }
    .checklist-progress-bar {
        height: 100%; background: linear-gradient(90deg, #3b82f6, #60a5fa);
        border-radius: 2px; transition: width 0.25s cubic-bezier(0.25, 1, 0.5, 1);
    }
    .checklist-list-container {
        flex: 1; overflow-y: auto; padding-right: 2px; margin-bottom: 8px; min-height: 0;
    }
    .checklist-empty {
        height: 100%; min-height: 70px; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 4px;
        color: var(--text-secondary); opacity: 0.75; user-select: none;
    }
    .checklist-item {
        display: flex; align-items: center; gap: 9px; padding: 5px 6px;
        border-radius: 9px; margin-bottom: 3px; transition: background 0.14s;
    }
    .checklist-item:hover { background: rgba(255,255,255,0.04); }
    body.light-mode .checklist-item:hover { background: rgba(0,0,0,0.035); }
    .checklist-check-btn {
        width: 18px; height: 18px; min-width: 18px; border-radius: 50%;
        border: 1.6px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.05);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; padding: 0; transition: background 0.15s, border-color 0.15s;
    }
    body.light-mode .checklist-check-btn { border-color: rgba(0,0,0,0.28); }
    .checklist-check-btn.done {
        border-color: #3b82f6 !important; background: #3b82f6 !important;
    }
    .checklist-text {
        flex: 1; font-size: 12.5px; line-height: 1.35; color: var(--text-primary);
        text-align: start; word-break: break-word; transition: opacity 0.16s;
    }
    .checklist-text.done {
        text-decoration: line-through; opacity: 0.45;
    }
    .checklist-del {
        background: none; border: none; color: #ef4444; cursor: pointer;
        padding: 4px; opacity: 0.55; border-radius: 6px;
        display: flex; align-items: center; justify-content: center;
        transition: opacity 0.14s;
    }
    .checklist-del:hover { opacity: 1; }
    .checklist-input-pill {
        display: flex; align-items: center; background: rgba(0,0,0,0.26);
        border: 1px solid var(--panel-border); border-radius: 12px;
        padding: 3px 4px 3px 11px; margin-top: auto; box-sizing: border-box; width: 100%;
    }
    body.light-mode .checklist-input-pill { background: rgba(0,0,0,0.045); }
    .checklist-input {
        flex: 1; min-width: 0; background: transparent; border: none; outline: none;
        color: var(--text-primary); font-size: 12px; padding: 4px 0;
        text-align: start; font-family: inherit;
    }
    .checklist-add-btn {
        width: 26px; height: 26px; min-width: 26px; border-radius: 8px;
        border: none; background: #3b82f6; color: white;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: transform 0.12s, background 0.15s; margin-left: 6px;
    }
    .checklist-add-btn:hover { background: #2563eb; }
    .checklist-add-btn:active { transform: scale(0.94); }
`;

function ensureChecklistStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('checklist-widget-css')) return;
    const s = document.createElement('style');
    s.id = 'checklist-widget-css';
    s.textContent = CHECKLIST_STYLES_CSS;
    document.head.appendChild(s);
}

export default class ChecklistWidget extends BaseWidget {
    static getMetadata() {
        return {
            type: 'checklist',
            label: 'Tasks & Checklist',
            author: 'MR Prog',
            version: '1.6.0',
            description: 'Fast liquid-glass to-do tracker with completion progress, hide-completed mode, and instant autosave.',
            icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
            defaultW: 2, defaultH: 2,
            minW: 2, minH: 2, maxW: 4, maxH: 4,
            defaultConfig: { title: 'Tasks', hideCompleted: false, showProgress: true, tasks: [], isGlass: true, bg: '#ffffff' }
        };
    }

    render() {
        ensureChecklistStyles();
        const id = this.config.id;
        const tasks = this.config.tasks || [];
        const title = this.config.title || 'Tasks';
        const hideCompleted = !!this.config.hideCompleted;
        const showProgress = this.config.showProgress !== false;
        const totalCount = tasks.length;
        const doneCount = tasks.filter(t => t.done).length;
        const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

        const visibleTasks = tasks
            .map((t, idx) => ({ t, idx }))
            .filter(({ t }) => !hideCompleted || !t.done);

        let tasksHtml = '';
        if (visibleTasks.length === 0) {
            tasksHtml = `
                <div class="checklist-empty">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.45;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
                    <span style="font-size: 12px; font-weight: 600;">${totalCount > 0 && hideCompleted ? 'All tasks done!' : 'No tasks yet'}</span>
                    <span style="font-size: 10px; opacity: 0.65;">${totalCount > 0 && hideCompleted ? `${doneCount} completed hidden` : 'Type below to add a task'}</span>
                </div>
            `;
        } else {
            visibleTasks.forEach(({ t, idx }) => {
                const isDone = !!t.done;
                tasksHtml += `
                    <div class="checklist-item" data-index="${idx}">
                        <button type="button" class="checklist-check-btn ${isDone ? 'done' : ''}" title="${isDone ? 'Mark undone' : 'Mark done'}">
                            ${isDone ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` : ''}
                        </button>
                        <span class="checklist-text ${isDone ? 'done' : ''}" dir="auto">${this.escapeHtml(t.text)}</span>
                        <button type="button" class="checklist-del" title="Delete task">
                            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>
                `;
            });
        }

        return `
            <div class="checklist-root" id="checklist-${id}">
                <div style="margin-bottom: 6px;">
                    <div class="checklist-head-bar">
                        <span class="checklist-title-wrap">
                            <span class="checklist-title-icon">
                                <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#3b82f6" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </span>
                            <span class="checklist-title-text">${this.escapeHtml(title)}</span>
                        </span>
                        <div style="display: flex; align-items: center; gap: 5px; flex-shrink: 0;">
                            ${totalCount > 0 ? `<button type="button" class="checklist-clear-all-btn" title="Clear all tasks">Clear</button>` : ''}
                            <span class="checklist-badge">${totalCount > 0 ? `${doneCount}/${totalCount}` : '0'}</span>
                        </div>
                    </div>
                    ${(totalCount > 0 && showProgress) ? `
                        <div class="checklist-track">
                            <div class="checklist-progress-bar" style="width: ${percent}%;"></div>
                        </div>
                    ` : ''}
                </div>

                <div class="checklist-list-container">
                    ${tasksHtml}
                </div>

                <div class="checklist-input-pill">
                    <input type="text" class="checklist-input" placeholder="Add task..." dir="auto">
                    <button type="button" class="checklist-add-btn" title="Add task">
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                </div>
            </div>
        `;
    }

    escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    postRender(el) {
        const root = el.querySelector(`#checklist-${this.config.id}`);
        if (!root) return;

        const input = root.querySelector('.checklist-input');
        const addBtn = root.querySelector('.checklist-add-btn');

        const addTask = () => {
            if (!input) return;
            const val = input.value.trim();
            if (val) {
                if (!this.config.tasks) this.config.tasks = [];
                this.config.tasks.push({ text: val, done: false });
                input.value = '';
                if (navigator.vibrate) navigator.vibrate(20);

                // Targeted DOM update: append new item to list container, refresh header
                const listContainer = root.querySelector('.checklist-list-container');
                if (listContainer) {
                    const newIdx = this.config.tasks.length - 1;
                    const newEl = document.createElement('div');
                    newEl.innerHTML = buildItem(this.config.tasks[newIdx], newIdx);
                    if (newEl.firstChild) {
                        const listEl = newEl.firstChild;
                        // Attach listeners to the new item
                        const checkBtn = listEl.querySelector('.checklist-check-btn');
                        const delBtn = listEl.querySelector('.checklist-del');
                        const textSpan = listEl.querySelector('.checklist-text');
                        if (checkBtn) {
                            checkBtn.addEventListener('click', (e) => {
                                const item = e.target.closest('.checklist-item');
                                if (!item) return;
                                const idx = parseInt(item.getAttribute('data-index'), 10);
                                if (isNaN(idx) || !this.config.tasks[idx]) return;
                                const willBeDone = !this.config.tasks[idx].done;
                                this.config.tasks[idx].done = willBeDone;
                                if (navigator.vibrate) navigator.vibrate(15);
                                checkBtn.style.borderColor = willBeDone ? '#3b82f6' : 'rgba(255,255,255,0.3)';
                                checkBtn.style.background = willBeDone ? '#3b82f6' : 'rgba(255,255,255,0.05)';
                                checkBtn.innerHTML = willBeDone ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` : '';
                                if (textSpan) { textSpan.style.textDecoration = willBeDone ? 'line-through' : 'none'; textSpan.style.opacity = willBeDone ? '0.45' : '1'; }
                                refreshHeader();
                                window.updateWidgetConfigDirectly(this.config.id, { tasks: this.config.tasks }, false);
                            });
                        }
                        if (delBtn) {
                            delBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
                            delBtn.addEventListener('click', (e) => {
                                e.stopPropagation();
                                const item = e.target.closest('.checklist-item');
                                if (!item) return;
                                const idx = parseInt(item.getAttribute('data-index'), 10);
                                if (isNaN(idx) || !this.config.tasks[idx]) return;
                                this.config.tasks.splice(idx, 1);
                                if (navigator.vibrate) navigator.vibrate(25);
                                item.remove();
                                refreshHeader();
                                window.updateWidgetConfigDirectly(this.config.id, { tasks: this.config.tasks }, false);
                            });
                        }
                        // Remove empty state if present
                        const empty = listContainer.querySelector('.checklist-empty');
                        if (empty) empty.remove();
                        listContainer.appendChild(listEl);
                    }
                } else {
                    window.updateWidgetConfigDirectly(this.config.id, { tasks: this.config.tasks }, false);
                }
                refreshHeader();
                window.updateWidgetConfigDirectly(this.config.id, { tasks: this.config.tasks }, false);
            }
        };

        if (addBtn) addBtn.addEventListener('click', addTask);
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') addTask();
            });
        }

        // Helpers: build task HTML, update badge/progress without full re-render
        const buildItem = (task, globalIdx) => {
            const isDone = !!task.done;
            return `<div class="checklist-item" data-index="${globalIdx}">
                <button type="button" class="checklist-check-btn ${isDone ? 'done' : ''}" title="${isDone ? 'Mark undone' : 'Mark done'}">
                    ${isDone ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` : ''}
                </button>
                <span class="checklist-text ${isDone ? 'done' : ''}" dir="auto">${this.escapeHtml(task.text)}</span>
                <button type="button" class="checklist-del" title="Delete task">
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>`;
        };

        const buildTaskList = (tasks) => {
            const hideCompleted = !!this.config.hideCompleted;
            const visible = tasks.map((t, i) => ({ t, i })).filter(({ t }) => !hideCompleted || !t.done);
            if (!visible.length) {
                const total = tasks.length;
                return `<div class="checklist-empty">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.45;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
                    <span style="font-size: 12px; font-weight: 600;">${total > 0 && hideCompleted ? 'All tasks done!' : 'No tasks yet'}</span>
                    <span style="font-size: 10px; opacity: 0.65;">${total > 0 && hideCompleted ? total + ' completed hidden' : 'Type below to add a task'}</span>
                </div>`;
            }
            return visible.map(({ t, i }) => buildItem(t, i)).join('');
        };

        const refreshHeader = () => {
            const total = this.config.tasks.length;
            const done = this.config.tasks.filter(t => t.done).length;
            const percent = total > 0 ? Math.round((done / total) * 100) : 0;
            const badge = root.querySelector('.checklist-badge');
            if (badge) badge.textContent = total > 0 ? `${done}/${total}` : '0';
            const bar = root.querySelector('.checklist-progress-bar');
            if (bar) bar.style.width = `${percent}%`;
            const clearBtn = root.querySelector('.checklist-clear-all-btn');
            if (clearBtn) clearBtn.style.display = total > 0 ? '' : 'none';
        };

        root.querySelectorAll('.checklist-check-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const item = e.target.closest('.checklist-item');
                if (!item) return;
                const idx = parseInt(item.getAttribute('data-index'), 10);
                if (isNaN(idx) || !this.config.tasks[idx]) return;

                const willBeDone = !this.config.tasks[idx].done;
                this.config.tasks[idx].done = willBeDone;
                if (navigator.vibrate) navigator.vibrate(15);

                // Instant local DOM update
                btn.style.borderColor = willBeDone ? '#3b82f6' : 'rgba(255,255,255,0.3)';
                btn.style.background = willBeDone ? '#3b82f6' : 'rgba(255,255,255,0.05)';
                btn.innerHTML = willBeDone ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` : '';
                
                const span = item.querySelector('.checklist-text');
                if (span) {
                    span.style.textDecoration = willBeDone ? 'line-through' : 'none';
                    span.style.opacity = willBeDone ? '0.45' : '1';
                }

                // Update badge & progress bar
                const total = this.config.tasks.length;
                const done = this.config.tasks.filter(t => t.done).length;
                const badge = root.querySelector('.checklist-badge');
                if (badge) badge.textContent = `${done}/${total}`;
                const bar = root.querySelector('.checklist-progress-bar');
                if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`;

                // Silent save without destroying DOM focus
                window.updateWidgetConfigDirectly(this.config.id, { tasks: this.config.tasks }, false);
            });
        });

        const clearAllBtn = root.querySelector('.checklist-clear-all-btn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
            clearAllBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.config.tasks = [];
                if (navigator.vibrate) navigator.vibrate(25);
                const listContainer = root.querySelector('.checklist-list-container');
                if (listContainer) {
                    listContainer.innerHTML = buildTaskList([]);
                }
                refreshHeader();
                window.updateWidgetConfigDirectly(this.config.id, { tasks: [] }, false);
            });
        }

        const reindexItems = () => {
            root.querySelectorAll('.checklist-item').forEach((el, i) => {
                el.setAttribute('data-index', String(i));
            });
        };

        root.querySelectorAll('.checklist-del').forEach(btn => {
            btn.addEventListener('pointerdown', (e) => e.stopPropagation());
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const item = e.target.closest('.checklist-item');
                if (!item) return;
                const idx = parseInt(item.getAttribute('data-index'), 10);
                if (isNaN(idx) || !this.config.tasks[idx]) return;

                const nextTasks = this.config.tasks.filter((_, i) => i !== idx);
                this.config.tasks = nextTasks;
                if (navigator.vibrate) navigator.vibrate(25);
                item.remove();
                reindexItems();
                const listContainer = root.querySelector('.checklist-list-container');
                if (listContainer && nextTasks.length === 0) {
                    listContainer.innerHTML = buildTaskList([]);
                }
                refreshHeader();
                window.updateWidgetConfigDirectly(this.config.id, { tasks: nextTasks }, false);
            });
        });
    }
}

window.WidgetGlobals.register(ChecklistWidget);
