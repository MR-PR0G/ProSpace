/**
 * ProSpace Matrix Engine v2.0 LTS
 * Bounded O(1)-occupancy collision solver, locality-preserving minimal displacement,
 * automatic red-warning rejection on impossible drops, and 60fps zero-GC drag dynamics.
 */

export class GridEngine {
    constructor() {
        this.version = '2.0.0 ProSpace Matrix Engine';
        this.BASE_CELL_SIZE = 96;
        this.BASE_GAP = 16;
        this.CELL_SIZE = 96;
        this.GAP = 16;
        this.cols = 4;
        this.rows = 4;
        this.minRows = 4;
    }

    updateMetrics() {
        const width = typeof window !== 'undefined' ? window.innerWidth : 375;
        const height = typeof window !== 'undefined' ? window.innerHeight : 667;
        const isMobile = width < 640;

        if (isMobile) {
            this.cols = 4;
            this.GAP = 12;
            const availableW = Math.max(280, width - 24);
            const calculatedCell = Math.floor((availableW - (3 * this.GAP)) / 4);
            this.CELL_SIZE = Math.max(72, Math.min(84, calculatedCell));
            const availableH = Math.max(300, height - (height < 700 ? 70 : 90));
            this.minRows = Math.max(6, Math.floor((availableH + this.GAP) / (this.CELL_SIZE + this.GAP)));
            this.rows = this.minRows;
        } else {
            const availableW = width * 0.85;
            const availableH = height - 40;
            const baseGap = 16;
            const baseCell = 96;

            let calculatedCols = Math.floor((availableW + baseGap) / (baseCell + baseGap));
            if (calculatedCols % 2 !== 0) calculatedCols--;

            this.cols = Math.max(4, calculatedCols);
            this.minRows = Math.max(4, Math.floor((availableH + baseGap) / (baseCell + baseGap)));
            this.rows = this.minRows;

            const targetGridW = this.cols * baseCell + (this.cols - 1) * baseGap;
            const targetGridH = this.rows * baseCell + (this.rows - 1) * baseGap;

            let scale = 1;
            if (targetGridW > availableW || targetGridH > availableH) {
                scale = Math.min(availableW / targetGridW, availableH / targetGridH);
            }

            this.CELL_SIZE = Math.round(baseCell * scale);
            this.GAP = Math.round(baseGap * scale);
        }

        this.rows = this.minRows;
        this.syncContainerDimensions();
    }

    syncContainerDimensions() {
        if (typeof document === 'undefined') return;
        const finalGridW = this.cols * this.CELL_SIZE + (this.cols - 1) * this.GAP;
        const finalGridH = this.rows * this.CELL_SIZE + (this.rows - 1) * this.GAP;

        const container = document.getElementById('grid-container');
        if (container) {
            container.style.width = `${finalGridW}px`;
            container.style.height = `${finalGridH}px`;
        }
    }

    calculateMaxY(widgets) {
        if (!Array.isArray(widgets) || widgets.length === 0) return 0;
        return widgets.reduce((max, w) => {
            if (w.isHidden) return max;
            return Math.max(max, (w.y || 0) + (w.h || 1));
        }, 0);
    }

    get columns() { return this.cols; }
    get rowsCount() { return this.rows; }
    get cellSize() { return this.CELL_SIZE; }
    get gap() { return this.GAP; }

    getRenderCoords(w) {
        return {
            x: Math.max(0, w.x || 0),
            y: Math.max(0, w.y || 0),
            w: Math.min(w.w || 1, this.cols),
            h: Math.max(1, w.h || 1)
        };
    }

    checkOverlap(w1, w2) {
        return (
            w1.x < (w2.x + w2.w) &&
            (w1.x + w1.w) > w2.x &&
            w1.y < (w2.y + w2.h) &&
            (w1.y + w1.h) > w2.y
        );
    }

    /* ---------------- Fast Flat Uint8Array Occupancy Helpers ---------------- */

    _createOcc(maxRows = this.minRows) {
        return new Uint8Array(this.cols * Math.max(1, maxRows));
    }

    _canPlaceOcc(occ, x, y, w, h, maxRows = this.minRows) {
        if (x < 0 || y < 0 || x + w > this.cols || y + h > maxRows) return false;
        const cols = this.cols;
        for (let r = y; r < y + h; r++) {
            const base = r * cols;
            for (let c = x; c < x + w; c++) {
                if (occ[base + c]) return false;
            }
        }
        return true;
    }

    _markOcc(occ, x, y, w, h, val = 1, maxRows = this.minRows) {
        const cols = this.cols;
        const rEnd = Math.min(maxRows, y + h);
        const cEnd = Math.min(cols, x + w);
        for (let r = Math.max(0, y); r < rEnd; r++) {
            const base = r * cols;
            for (let c = Math.max(0, x); c < cEnd; c++) {
                occ[base + c] = val;
            }
        }
    }

    _findBestBoundedSlotOcc(occ, w, h, prefX, prefY, biasDx = 0, biasDy = 0, maxRows = this.minRows) {
        const safeW = Math.max(1, Math.min(w, this.cols));
        const safeH = Math.max(1, h);
        if (safeH > maxRows) return null;

        const maxC = this.cols - safeW;
        const maxR = maxRows - safeH;
        const pX = Math.max(0, Math.min(prefX, maxC));
        const pY = Math.max(0, Math.min(prefY, maxR));

        let bestX = -1;
        let bestY = -1;
        let bestCost = Infinity;

        for (let r = 0; r <= maxR; r++) {
            for (let c = 0; c <= maxC; c++) {
                if (!this._canPlaceOcc(occ, c, r, safeW, safeH, maxRows)) continue;

                const colDist = Math.abs(c - pX);
                const rowDist = Math.abs(r - pY);
                let cost = (colDist * 3.2) + (rowDist * 2.2);

                // Prefer staying on the same row or nudging along the push vector
                if (r === pY) cost -= 0.45;
                if (biasDx !== 0 && Math.sign(c - pX) === Math.sign(biasDx)) cost -= 0.25;
                if (biasDy !== 0 && Math.sign(r - pY) === Math.sign(biasDy)) cost -= 0.25;

                if (cost < bestCost) {
                    bestCost = cost;
                    bestX = c;
                    bestY = r;
                }
            }
        }

        if (bestX === -1) return null;
        return { x: bestX, y: bestY, cost: bestCost };
    }

    _listBoundedSlotsOcc(occ, w, h, prefX, prefY, limit = 8, maxRows = this.minRows) {
        const safeW = Math.max(1, Math.min(w, this.cols));
        const safeH = Math.max(1, h);
        if (safeH > maxRows) return [];

        const maxC = this.cols - safeW;
        const maxR = maxRows - safeH;
        const pX = Math.max(0, Math.min(prefX, maxC));
        const pY = Math.max(0, Math.min(prefY, maxR));

        const out = [];
        for (let r = 0; r <= maxR; r++) {
            for (let c = 0; c <= maxC; c++) {
                if (!this._canPlaceOcc(occ, c, r, safeW, safeH, maxRows)) continue;
                const cost = Math.abs(c - pX) * 3.2 + Math.abs(r - pY) * 2.2 + (r === pY ? -0.45 : 0);
                out.push({ x: c, y: r, cost });
            }
        }
        out.sort((a, b) => a.cost - b.cost);
        return out.slice(0, limit);
    }

    canFit(w, h, widgets, excludeId = null) {
        return this.findFirstAvailablePos(w, h, widgets, excludeId) !== null;
    }

    /**
     * Strict Bounded Locality-First Search.
     * Returns null when the grid has no collision-free space inside [0..cols-1] x [0..minRows-1],
     * unless options.allowOverflow === true.
     */
    findNearestAvailableSlot(w, h, preferredX, preferredY, placedWidgets, excludeId = null, options = {}) {
        const { allowOverflow = false, biasDx = 0, biasDy = 0 } = options || {};
        const maxRows = Math.max(1, this.minRows || this.rows || 4);
        const safeW = Math.max(1, Math.min(w, this.cols));
        const safeH = Math.max(1, h);
        const occ = this._createOcc(maxRows);

        for (let i = 0; i < placedWidgets.length; i++) {
            const p = placedWidgets[i];
            if (!p || p.id === excludeId || p.isHidden) continue;
            this._markOcc(occ, p.x || 0, p.y || 0, Math.min(p.w || 1, this.cols), p.h || 1, 1, maxRows);
        }

        const slot = this._findBestBoundedSlotOcc(occ, safeW, safeH, preferredX, preferredY, biasDx, biasDy, maxRows);
        if (slot) return { x: slot.x, y: slot.y };

        if (allowOverflow) {
            const prefX = Math.max(0, Math.min(preferredX, this.cols - safeW));
            return { x: prefX, y: this.calculateMaxY(placedWidgets) };
        }
        return null;
    }

    findFirstAvailablePos(w, h, widgets, excludeId = null) {
        const maxRows = Math.max(1, this.rows || this.minRows || 4);
        if (w > this.cols || h > maxRows) return null;

        const occ = this._createOcc(maxRows);
        for (let i = 0; i < widgets.length; i++) {
            const item = widgets[i];
            if (!item || item.id === excludeId || item.isHidden) continue;
            this._markOcc(occ, item.x || 0, item.y || 0, Math.min(item.w || 1, this.cols), item.h || 1, 1, maxRows);
        }

        for (let r = 0; r <= maxRows - h; r++) {
            for (let c = 0; c <= this.cols - w; c++) {
                if (this._canPlaceOcc(occ, c, r, w, h, maxRows)) {
                    return { x: c, y: r };
                }
            }
        }
        return null;
    }

    /**
     * Try placing ONLY colliding victims into free pockets without moving ANY settled neighbor.
     * Supports bounded backtracking for up to 5 victims so non-overlapping widgets stay 100% frozen.
     */
    _solveVictimsInFreePockets(victims, settled, activeWidget, origX, origY, maxRows) {
        if (victims.length === 0) return new Map();

        const occ = this._createOcc(maxRows);
        this._markOcc(occ, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, 1, maxRows);
        for (let i = 0; i < settled.length; i++) {
            const s = settled[i];
            this._markOcc(occ, s.x, s.y, s.w, s.h, 1, maxRows);
        }

        // Fast exact check: single victim swap into vacated origX, origY or nearest free gap
        if (victims.length === 1) {
            const v = victims[0];
            if (this._canPlaceOcc(occ, origX, origY, v.w, v.h, maxRows)) {
                return new Map([[v.id, { x: origX, y: origY }]]);
            }
            const best = this._findBestBoundedSlotOcc(occ, v.w, v.h, v.x, v.y, origX - activeWidget.x, origY - activeWidget.y, maxRows);
            if (!best) return null;
            return new Map([[v.id, { x: best.x, y: best.y }]]);
        }

        // Largest-area-first improves packing feasibility when multiple victims need gaps
        const ordered = [...victims].sort((a, b) => (b.w * b.h) - (a.w * a.h));
        let bestAssign = null;
        let bestCost = Infinity;
        const currentAssign = new Map();

        const backtrack = (idx, accCost) => {
            if (accCost >= bestCost) return;
            if (idx === ordered.length) {
                bestCost = accCost;
                bestAssign = new Map(currentAssign);
                return;
            }
            const v = ordered[idx];
            const candidates = this._listBoundedSlotsOcc(occ, v.w, v.h, v.x, v.y, 6, maxRows);
            for (let i = 0; i < candidates.length; i++) {
                const cand = candidates[i];
                this._markOcc(occ, cand.x, cand.y, v.w, v.h, 1, maxRows);
                currentAssign.set(v.id, { x: cand.x, y: cand.y });
                backtrack(idx + 1, accCost + cand.cost);
                currentAssign.delete(v.id);
                this._markOcc(occ, cand.x, cand.y, v.w, v.h, 0, maxRows);
            }
        };

        if (ordered.length <= 5) {
            backtrack(0, 0);
        }
        return bestAssign;
    }

    /**
     * Bounded Minimum-Displacement Ripple Solver:
     * Only moves neighbors strictly when free pockets aren't sufficient, always staying strictly
     * inside [0..cols-1] x [0..maxRows-1] and scoring solutions to minimize global movement.
     */
    _solveBoundedRipple(activeWidget, others, initialMap, biasDx, biasDy, maxRows) {
        const tryOrder = (sortedOthers) => {
            const occ = this._createOcc(maxRows);
            this._markOcc(occ, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, 1, maxRows);
            const resultPos = new Map();
            let movedCount = 0;
            let totalDist = 0;

            // Phase 1: anchor all non-overlapping neighbors in place first if possible
            const deferred = [];
            for (let i = 0; i < sortedOthers.length; i++) {
                const item = sortedOthers[i];
                if (this._canPlaceOcc(occ, item.x, item.y, item.w, item.h, maxRows)) {
                    this._markOcc(occ, item.x, item.y, item.w, item.h, 1, maxRows);
                    resultPos.set(item.id, { x: item.x, y: item.y });
                } else {
                    deferred.push(item);
                }
            }

            // Phase 2: pack deferred items (larger items first so 2x2 / 4x1 aren't stranded by 1x1 gaps)
            deferred.sort((a, b) => (b.w * b.h) - (a.w * a.h));
            for (let i = 0; i < deferred.length; i++) {
                const item = deferred[i];
                const slot = this._findBestBoundedSlotOcc(occ, item.w, item.h, item.x, item.y, biasDx, biasDy, maxRows);
                if (!slot) return null; // Strictly reject if it doesn't fit inside bounded grid!
                this._markOcc(occ, slot.x, slot.y, item.w, item.h, 1, maxRows);
                resultPos.set(item.id, { x: slot.x, y: slot.y });
                const orig = initialMap.get(item.id);
                const dist = Math.abs(slot.x - orig.x) + Math.abs(slot.y - orig.y);
                if (dist > 0) {
                    movedCount += 1;
                    totalDist += dist;
                }
            }

            return { resultPos, score: movedCount * 100 + totalDist, movedCount };
        };

        const directHits = others.filter(w => this.checkOverlap(w, activeWidget));
        const settled = others.filter(w => !this.checkOverlap(w, activeWidget));

        // Variant A: Keep non-overlapping neighbors frozen, relocate hits
        const candA = tryOrder([...settled, ...directHits]);

        // Variant B: Allow hits + immediate adjacent neighbors to nudge cleanly if Variant A couldn't pack
        let candB = null;
        if (!candA) {
            const adj = [];
            const far = [];
            for (let i = 0; i < settled.length; i++) {
                const s = settled[i];
                const nearActive = Math.abs(s.x - activeWidget.x) <= activeWidget.w && Math.abs(s.y - activeWidget.y) <= activeWidget.h;
                if (nearActive) adj.push(s);
                else far.push(s);
            }
            far.sort((a, b) => (b.w * b.h) - (a.w * a.h));
            adj.sort((a, b) => (b.w * b.h) - (a.w * a.h));
            candB = tryOrder([...far, ...directHits, ...adj]);
        }

        if (candA && candB) return candA.score <= candB.score ? candA : candB;
        return candA || candB || null;
    }

    /**
     * ProSpace Matrix v2.0 Live Layout Solver:
     * Returns { valid, widgets, totalRows, movedCount }.
     * Never ejects widgets off-screen: if target placement cannot legally coexist within
     * [0..cols-1] x [0..minRows-1], returns valid: false with original coordinates untouched.
     */
    computeLiveDragLayout(activeId, targetX, targetY, targetW, targetH, snapshotWidgets) {
        const maxRows = Math.max(1, this.minRows || this.rows || 4);
        if (!Array.isArray(snapshotWidgets) || snapshotWidgets.length === 0) {
            return { valid: true, widgets: [], totalRows: maxRows, movedCount: 0 };
        }

        const safeW = Math.max(1, Math.min(targetW, this.cols));
        const safeH = Math.max(1, Math.min(targetH, maxRows));
        const safeX = Math.max(0, Math.min(targetX, this.cols - safeW));
        const safeY = Math.max(0, Math.min(targetY, Math.max(0, maxRows - safeH)));

        const layout = snapshotWidgets.map(w => ({
            id: w.id,
            type: w.type,
            isHidden: !!w.isHidden,
            x: Math.max(0, Math.min(w.x || 0, this.cols - Math.min(w.w || 1, this.cols))),
            y: Math.max(0, w.y || 0),
            w: Math.max(1, Math.min(w.w || 1, this.cols)),
            h: Math.max(1, w.h || 1)
        }));

        const initialMap = new Map();
        layout.forEach(w => initialMap.set(w.id, { x: w.x, y: w.y, w: w.w, h: w.h }));

        const activeWidget = layout.find(w => w.id === activeId);
        if (!activeWidget) {
            return { valid: false, widgets: layout, totalRows: maxRows, movedCount: 0 };
        }

        const origX = activeWidget.x;
        const origY = activeWidget.y;
        const origW = activeWidget.w;
        const origH = activeWidget.h;

        if (targetW > this.cols || targetH > maxRows) {
            return { valid: false, widgets: layout, totalRows: maxRows, movedCount: 0 };
        }

        activeWidget.x = safeX;
        activeWidget.y = safeY;
        activeWidget.w = safeW;
        activeWidget.h = safeH;

        const others = layout.filter(w => w.id !== activeId && !w.isHidden);
        const collisions = others.filter(w => this.checkOverlap(w, activeWidget));

        // Zero collisions -> immediate valid snap
        if (collisions.length === 0) {
            return { valid: true, widgets: layout, totalRows: maxRows, movedCount: 0 };
        }

        // Strategy A & B: Repel/swap ONLY colliding widgets into free pockets while keeping all non-colliding widgets frozen
        const settled = others.filter(w => !this.checkOverlap(w, activeWidget));
        const pocketAssign = this._solveVictimsInFreePockets(collisions, settled, activeWidget, origX, origY, maxRows);
        if (pocketAssign) {
            pocketAssign.forEach((pos, wid) => {
                const target = layout.find(w => w.id === wid);
                if (target) {
                    target.x = pos.x;
                    target.y = pos.y;
                }
            });
            return { valid: true, widgets: layout, totalRows: maxRows, movedCount: pocketAssign.size };
        }

        // Strategy C: Minimum bounded ripple strictly within [0..cols-1] x [0..maxRows-1]
        const biasDx = safeX - origX;
        const biasDy = safeY - origY;
        const ripple = this._solveBoundedRipple(activeWidget, others, initialMap, biasDx, biasDy, maxRows);
        if (ripple) {
            ripple.resultPos.forEach((pos, wid) => {
                const target = layout.find(w => w.id === wid);
                if (target) {
                    target.x = pos.x;
                    target.y = pos.y;
                }
            });
            return { valid: true, widgets: layout, totalRows: maxRows, movedCount: ripple.movedCount };
        }

        // No legal bounded arrangement exists -> reject drop cleanly & preserve original coordinates
        activeWidget.x = origX;
        activeWidget.y = origY;
        activeWidget.w = origW;
        activeWidget.h = origH;
        return { valid: false, widgets: layout, totalRows: maxRows, movedCount: 0 };
    }

    omniMagnetPush(activeWidget, widgets) {
        const activeId = activeWidget.id;
        const res = this.computeLiveDragLayout(activeId, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, widgets);
        if (!res.valid) return false;

        res.widgets.forEach(resolved => {
            const target = widgets.find(w => w.id === resolved.id);
            if (target) {
                target.x = resolved.x;
                target.y = resolved.y;
                target.w = resolved.w;
                target.h = resolved.h;
            }
        });

        this.rows = this.minRows;
        this.syncContainerDimensions();
        return true;
    }

    resolveAllFinalOverlaps(widgets, oldCols = null) {
        if (!Array.isArray(widgets) || widgets.length === 0) return;

        // Capture pre-shrink coordinates before clamping so widening restores exact positions cleanly
        if (oldCols && oldCols !== this.cols) {
            if (this.cols < oldCols) {
                widgets.forEach(w => {
                    if (!w.isHidden && !w._preShrinkLayout) {
                        w._preShrinkLayout = { x: w.x || 0, y: w.y || 0, w: w.w || 1, h: w.h || 1, cols: oldCols };
                    }
                });
            } else if (this.cols > oldCols) {
                widgets.forEach(w => {
                    if (w._autoHiddenByViewport) {
                        w.isHidden = false;
                        delete w._autoHiddenByViewport;
                    }
                    if (w._preShrinkLayout && this.cols >= w._preShrinkLayout.cols) {
                        w.x = w._preShrinkLayout.x;
                        w.y = w._preShrinkLayout.y;
                        w.w = w._preShrinkLayout.w;
                        w.h = w._preShrinkLayout.h;
                        delete w._preShrinkLayout;
                    } else if (!w.isHidden) {
                        const shiftX = Math.floor((this.cols - oldCols) / 2);
                        w.x = Math.max(0, Math.min((w.x || 0) + shiftX, Math.max(0, this.cols - (w.w || 1))));
                    }
                });
            }
            if (this.cols < oldCols) {
                const shiftX = Math.floor((this.cols - oldCols) / 2);
                if (shiftX !== 0) {
                    widgets.forEach(w => {
                        if (!w.isHidden) {
                            w.x = Math.max(0, Math.min((w.x || 0) + shiftX, Math.max(0, this.cols - (w.w || 1))));
                        }
                    });
                }
            }
        }

        const visible = widgets.filter(w => !w.isHidden);
        if (visible.length === 0) return;

        const maxRows = Math.max(1, this.minRows || 4);
        const globals = typeof window !== 'undefined' ? window.WidgetGlobals : null;

        visible.forEach(w => {
            const meta = globals ? globals.getMetadata(w.type) : null;
            const minW = w.type === 'search' ? 2 : (w.type === 'finance' ? Math.min((meta && meta.minW) || 2, this.cols) : Math.min((meta && meta.minW) || 1, this.cols));
            const maxW = w.type === 'search' ? this.cols : Math.min((meta && meta.maxW) || 4, this.cols);
            const maxH = Math.min((meta && meta.maxH) || 4, maxRows);
            w.w = Math.max(minW, Math.min(w.w || 1, maxW));
            w.h = Math.max(1, Math.min(w.h || 1, maxH));
            if (w.type === 'calendar' && w.h >= 2 && w.w < 2 && this.cols >= 2) {
                w.w = 2;
            }
            w.x = Math.max(0, Math.min(w.x || 0, this.cols - w.w));
            w.y = Math.max(0, Math.min(w.y || 0, Math.max(0, maxRows - w.h)));
        });

        visible.sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));

        const occ = this._createOcc(maxRows);
        for (const item of visible) {
            if (this._canPlaceOcc(occ, item.x, item.y, item.w, item.h, maxRows)) {
                this._markOcc(occ, item.x, item.y, item.w, item.h, 1, maxRows);
            } else {
                const slot = this._findBestBoundedSlotOcc(occ, item.w, item.h, item.x, item.y, 0, 0, maxRows);
                if (slot) {
                    item.x = slot.x;
                    item.y = slot.y;
                    this._markOcc(occ, item.x, item.y, item.w, item.h, 1, maxRows);
                } else {
                    item.isHidden = true;
                    item._autoHiddenByViewport = true;
                }
            }
        }

        this.rows = maxRows;
        this.syncContainerDimensions();
    }
}
