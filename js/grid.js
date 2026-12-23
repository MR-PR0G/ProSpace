/**
 * ProSpace Matrix Engine v2.1.0 LTS
 * Smart magnetic chain displacement, locality-preserving bounded solver,
 * automatic red-warning rejection only on genuinely impossible fits, and 60fps zero-GC drag dynamics.
 */

export const GRID_DENSITY_LEVELS = ['dense', 'compact', 'standard', 'spacious'];

// Mobile Grid Scale is an engineering-grade fixed-frame square-cell matrix:
//   • The frame (content width × content height of #app-container) is IDENTICAL for every
//     density and every gap — it always fills the screen, centered, and never grows/tall.
//   • Density only picks the column count (6 / 5 / 4 / 3). The row count is derived from
//     frame + density only, never from Grid Gap.
//   • One square cell size feeds both axes (cellW === cellH) and Grid Gap only redistributes
//     the free space between cells inside the fixed matrix. At least one axis fills the
//     fixed frame exactly and the small remainder on the other axis is centered, so cells
//     can NEVER stretch into rectangles or become circles, and columns/rows/frame never change.
const MOBILE_DENSITY_COLS = {
    dense: 6,
    compact: 5,
    standard: 4,
    spacious: 3
};
let _safeProbeEl = null;
function readSafeAreaInsets() {
    if (typeof document === 'undefined' || !document.body) return { top: 0, right: 0, bottom: 0, left: 0 };
    try {
        if (!_safeProbeEl || !_safeProbeEl.isConnected) {
            _safeProbeEl = document.createElement('div');
            _safeProbeEl.id = 'prospace-safe-probe';
            _safeProbeEl.setAttribute('aria-hidden', 'true');
            _safeProbeEl.style.cssText = 'position:fixed; visibility:hidden; pointer-events:none; top:0; left:0; padding-top:env(safe-area-inset-top,0px); padding-right:env(safe-area-inset-right,0px); padding-bottom:env(safe-area-inset-bottom,0px); padding-left:env(safe-area-inset-left,0px);';
            document.body.appendChild(_safeProbeEl);
        }
        const cs = window.getComputedStyle(_safeProbeEl);
        return {
            top: parseFloat(cs.paddingTop) || 0,
            right: parseFloat(cs.paddingRight) || 0,
            bottom: parseFloat(cs.paddingBottom) || 0,
            left: parseFloat(cs.paddingLeft) || 0
        };
    } catch (_) {
        return { top: 0, right: 0, bottom: 0, left: 0 };
    }
}

function mobileFrame(width, height) {
    const safe = readSafeAreaInsets();
    // Mirrors #app-container CSS padding: 16px sides, max(22px, safe+12px) top/bottom.
    const padX = 16;
    const padTop = Math.max(22, safe.top + 12);
    const padBottom = Math.max(22, safe.bottom + 12);
    return {
        frameW: Math.max(160, Math.floor(width - padX * 2)),
        frameH: Math.max(160, Math.floor(height - padTop - padBottom))
    };
}

function roundMetric(v) {
    return Math.round(v * 1000) / 1000;
}

function solveSquareTrackGeometry(frameW, frameH, cols, rows, gap) {
    const safeCols = Math.max(1, cols);
    const safeRows = Math.max(1, rows);
    // Clamp only absurd gaps on tiny frames so square cells stay positive.
    const maxGapW = safeCols > 1 ? (frameW - safeCols * 2) / (safeCols - 1) : 64;
    const maxGapH = safeRows > 1 ? (frameH - safeRows * 2) / (safeRows - 1) : 64;
    const safeGap = roundMetric(Math.max(0, Math.min(gap, Math.max(0, Math.min(64, maxGapW, maxGapH)))));
    // Solve ONE square cell size that fits both axes with uniform inter-cell gaps.
    // At least one axis fills the fixed frame EXACTLY; the tiny leftover on the other
    // axis is centered. Cells never stretch into rectangles and the matrix (cols/rows)
    // never changes with Grid Gap.
    const widthFit = (frameW - (safeCols - 1) * safeGap) / safeCols;
    const heightFit = (frameH - (safeRows - 1) * safeGap) / safeRows;
    const rawCell = Math.max(1, Math.min(widthFit, heightFit));
    const cell = Math.floor(rawCell * 1000 + 1e-9) / 1000;
    const pitch = roundMetric(cell + safeGap);
    const trackW = roundMetric(safeCols * cell + (safeCols - 1) * safeGap);
    const trackH = roundMetric(safeRows * cell + (safeRows - 1) * safeGap);
    const offsetX = roundMetric((frameW - trackW) / 2);
    const offsetY = roundMetric((frameH - trackH) / 2);
    return {
        pitch,
        gap: safeGap,
        cellW: cell,
        cellH: cell,
        cellSize: cell,
        trackW,
        trackH,
        offsetX,
        offsetY,
        // Adaptive corner radius keeps dense / large-gap cells from collapsing into circles.
        radius: Math.max(4, Math.min(26, Math.round(cell * 0.28)))
    };
}

function mobileRowsForFrame(frameW, frameH, cols) {
    const idealPitch = frameW / Math.max(1, cols);
    return Math.max(1, Math.round(frameH / idealPitch));
}

export class GridEngine {
    constructor() {
        this.version = '2.1.0 ProSpace Matrix Engine';
        this.BASE_CELL_SIZE = 96;
        this.BASE_GAP = 16;
        this.CELL_SIZE = 96;
        this.CELL_W = 96;
        this.CELL_H = 96;
        this.FRAME_W = null;
        this.FRAME_H = null;
        this.TRACK = 112;
        this.OFFSET_X = 0;
        this.OFFSET_Y = 0;
        this.RADIUS = 26;
        this.GAP = 16;
        this.customGap = 16;
        this.cols = 4;
        this.rows = 4;
        this.minRows = 4;
        this.density = 'standard';
    }

    setDensity(density = 'standard') {
        this.density = GRID_DENSITY_LEVELS.includes(density) ? density : 'standard';
        return this.density;
    }

    computeMetricsForDensity(density = this.density, width = (typeof window !== 'undefined' ? window.innerWidth : 375), height = (typeof window !== 'undefined' ? window.innerHeight : 667), gapOverride = null) {
        const mode = GRID_DENSITY_LEVELS.includes(density) ? density : 'standard';
        const isMobile = width < 640;
        const hasOverride = gapOverride !== null && gapOverride !== undefined && Number.isFinite(Number(gapOverride));
        const overrideGap = hasOverride ? Math.max(0, Math.min(64, Math.round(Number(gapOverride)))) : null;

        if (isMobile) {
            const { frameW, frameH } = mobileFrame(width, height);
            const cols = MOBILE_DENSITY_COLS[mode];
            const rawGap = overrideGap !== null ? overrideGap : this.BASE_GAP;
            // Rows are derived from the frame + density ONLY (never Grid Gap), so the matrix
            // shape stays fixed across XS/S/M/L gaps. One square cell size is then solved to
            // fit inside the fixed frame; cells always stay 1:1 and gaps redistribute spacing.
            const minRows = mobileRowsForFrame(frameW, frameH, cols);
            const geo = solveSquareTrackGeometry(frameW, frameH, cols, minRows, rawGap);
            return {
                mode,
                cols,
                minRows,
                cellW: geo.cellW,
                cellH: geo.cellH,
                cellSize: geo.cellW,
                gap: geo.gap,
                frameW,
                frameH,
                pitch: geo.pitch,
                trackW: geo.trackW,
                trackH: geo.trackH,
                offsetX: geo.offsetX,
                offsetY: geo.offsetY,
                radius: geo.radius
            };
        }

        const scaleMap = {
            dense: 0.78,
            compact: 0.89,
            standard: 1.0,
            spacious: 1.15
        };
        const factor = scaleMap[mode] || 1.0;

        const availableW = width * 0.85;
        const availableH = height - 40;
        let baseGap = Math.max(10, Math.round(16 * factor));
        const refGap = baseGap;
        if (overrideGap !== null) baseGap = overrideGap;
        const baseCell = Math.max(66, Math.round(96 * factor));

        // Column/row counts come from the density reference gap, so changing only the
        // custom gap never changes the column count — cells absorb the difference.
        const layoutGap = overrideGap !== null ? refGap : baseGap;
        let calculatedCols = Math.floor((availableW + layoutGap) / (baseCell + layoutGap));
        if (calculatedCols % 2 !== 0 && calculatedCols > 4) calculatedCols--;

        const cols = Math.max(4, calculatedCols);
        const minRows = Math.max(4, Math.floor((availableH + layoutGap) / (baseCell + layoutGap)));

        const targetGridW = cols * baseCell + (cols - 1) * baseGap;
        const targetGridH = minRows * baseCell + (minRows - 1) * baseGap;

        if (overrideGap !== null) {
            // Custom grid gap stays exact (XS4/S8/M16/L32) and the cell size absorbs any fit adjustment.
            // L (32px) gets a small footprint boost so the grid itself grows slightly vs M at every density.
            const isLargeGap = baseGap >= 28;
            const effAvailW = isLargeGap ? Math.floor(availableW * 1.05) : availableW;
            const effAvailH = isLargeGap ? Math.floor(availableH * 1.04) : availableH;
            const fitW = Math.floor((effAvailW - (cols - 1) * baseGap) / cols);
            const fitH = Math.floor((effAvailH - (minRows - 1) * baseGap) / minRows);
            const cellCap = baseCell + (isLargeGap ? 4 : 0);
            const cellSize = Math.max(40, Math.min(cellCap, fitW, fitH));
            return { mode, cols, minRows, cellSize, cellW: cellSize, cellH: cellSize, gap: baseGap, frameW: null, frameH: null, pitch: cellSize + baseGap, offsetX: 0, offsetY: 0, radius: Math.max(10, Math.min(26, Math.round(cellSize * 0.28))) };
        }

        let scale = 1;
        if (targetGridW > availableW || targetGridH > availableH) {
            scale = Math.min(availableW / targetGridW, availableH / targetGridH);
        }

        const cellSize = Math.round(baseCell * scale);
        const gap = Math.round(baseGap * scale);
        return { mode, cols, minRows, cellSize, cellW: cellSize, cellH: cellSize, gap, frameW: null, frameH: null, pitch: cellSize + gap, offsetX: 0, offsetY: 0, radius: Math.max(10, Math.min(26, Math.round(cellSize * 0.28))) };
    }

    applyGap(gap) {
        const minGap = 0;
        const maxGap = 64;
        const nextGap = Math.round(Number(gap));
        if (Number.isFinite(nextGap)) {
            this.customGap = Math.max(minGap, Math.min(maxGap, nextGap));
            this.GAP = this.customGap;
        }
        this.syncContainerDimensions();
    }

    updateMetrics(density = null, gap = null) {
        if (density) this.setDensity(density);
        if (gap !== null && gap !== undefined) {
            const nextGap = Math.round(Number(gap));
            if (Number.isFinite(nextGap)) this.customGap = Math.max(0, Math.min(64, nextGap));
        }
        const m = this.computeMetricsForDensity(this.density, undefined, undefined, this.customGap);
        this.cols = m.cols;
        this.minRows = m.minRows;
        this.CELL_W = m.cellW ?? m.cellSize;
        this.CELL_H = m.cellH ?? m.cellSize;
        this.CELL_SIZE = this.CELL_W;
        this.FRAME_W = m.frameW ?? null;
        this.FRAME_H = m.frameH ?? null;
        // Effective gap (may be clamped on extreme density+gap+width combos) so every
        // position/size computation stays consistent with CELL_W/CELL_H and never overflows.
        this.GAP = m.gap;
        this.TRACK = m.pitch ?? (this.CELL_W + this.GAP);
        this.OFFSET_X = m.offsetX || 0;
        this.OFFSET_Y = m.offsetY || 0;
        this.RADIUS = m.radius || 26;
        this.rows = this.minRows;
        this.syncContainerDimensions();
    }

    syncContainerDimensions() {
        if (typeof document === 'undefined') return;
        if (this.FRAME_W && this.FRAME_H) {
            // Fixed-screen mobile frame: capacity is exactly minRows (frame + density).
            // Content can never grow the matrix — extra widgets are auto-hidden by the
            // layout solvers instead of shrinking cells to squeeze everything in.
            const safeRows = Math.max(1, this.minRows || this.rows || 1);
            this.rows = safeRows;
            const geo = solveSquareTrackGeometry(this.FRAME_W, this.FRAME_H, this.cols, safeRows, this.GAP);
            this.CELL_W = geo.cellW;
            this.CELL_H = geo.cellH;
            this.CELL_SIZE = geo.cellW;
            this.GAP = geo.gap;
            this.TRACK = geo.pitch;
            this.OFFSET_X = geo.offsetX;
            this.OFFSET_Y = geo.offsetY;
            this.RADIUS = geo.radius;
        } else {
            this.OFFSET_X = 0;
            this.OFFSET_Y = 0;
            this.RADIUS = Math.max(10, Math.min(26, Math.round(Math.min(this.CELL_W, this.CELL_H) * 0.28)));
        }
        const finalGridW = this.FRAME_W || (this.cols * this.CELL_W + (this.cols - 1) * this.GAP);
        const finalGridH = this.FRAME_H || (this.rows * this.CELL_H + (this.rows - 1) * this.GAP);
        const cellSize = Math.min(this.CELL_W, this.CELL_H);
        const compactTier = cellSize < 38 ? 'micro' : (cellSize < 66 ? 'compact' : 'regular');

        const container = document.getElementById('grid-container');
        if (container) {
            container.style.width = `${finalGridW}px`;
            container.style.height = `${finalGridH}px`;
            container.setAttribute('data-grid-density', this.density || 'standard');
            container.setAttribute('data-grid-cols', String(this.cols));
            container.setAttribute('data-grid-rows', String(this.rows));
            container.setAttribute('data-compact-cells', cellSize < 66 ? '1' : '0');
            container.setAttribute('data-cell-tier', compactTier);
            if (container.style.setProperty) {
                container.style.setProperty('--grid-radius', `${this.RADIUS}px`);
                container.style.setProperty('--grid-cell', `${cellSize}px`);
            }
        }
        if (document.body) {
            if (document.body.style && document.body.style.setProperty) {
                document.body.style.setProperty('--grid-radius', `${this.RADIUS}px`);
                document.body.style.setProperty('--grid-cell', `${cellSize}px`);
            }
            document.body.setAttribute('data-grid-density', this.density || 'standard');
            document.body.setAttribute('data-cell-tier', compactTier);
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
    get cellSize() { return this.CELL_W; }
    get cellW() { return this.CELL_W; }
    get cellH() { return this.CELL_H; }
    get frameWidth() { return this.FRAME_W; }
    get frameHeight() { return this.FRAME_H; }
    get gap() { return this.GAP; }
    get pitch() { return this.TRACK; }
    get offsetX() { return this.OFFSET_X || 0; }
    get offsetY() { return this.OFFSET_Y || 0; }
    get cellRadius() { return this.RADIUS; }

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
            const best = this._findBestBoundedSlotOcc(occ, v.w, v.h, v.x, v.y, origX - activeWidget.x, origY - activeWidget.y, maxRows);
            const canSwapOrig = this._canPlaceOcc(occ, origX, origY, v.w, v.h, maxRows);
            if (canSwapOrig) {
                const swapCost = Math.abs(origX - v.x) * 3.2 + Math.abs(origY - v.y) * 2.2;
                if (!best || swapCost <= best.cost + 4.5) {
                    return new Map([[v.id, { x: origX, y: origY }]]);
                }
            }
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
     * Directional Magnetic Domino Solver:
     * Pushes colliding widgets along natural push waves (down, up, left/right, radial),
     * propagating minimal chain bumps strictly inside [0..cols-1] x [0..maxRows-1] while keeping
     * unrelated neighbors untouched whenever possible.
     */
    _solveMagneticChainPush(activeWidget, others, initialMap, biasDx, biasDy, maxRows) {
        const directHits = others.filter(w => this.checkOverlap(w, activeWidget));
        if (directHits.length === 0) return { resultPos: new Map(), score: 0, movedCount: 0 };

        const cols = this.cols;
        const runWave = (waveMode) => {
            const fixedOcc = this._createOcc(maxRows);
            this._markOcc(fixedOcc, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, 1, maxRows);

            const lockedIds = new Set([activeWidget.id]);
            const queue = [...directHits].sort((a, b) => (b.w * b.h) - (a.w * a.h));
            const queuedIds = new Set(queue.map(q => q.id));
            const remaining = new Map();
            others.forEach(w => {
                if (!queuedIds.has(w.id)) remaining.set(w.id, w);
            });
            const resultPos = new Map();

            let safety = 0;
            while (queue.length > 0 && safety++ < 48) {
                const item = queue.shift();
                queuedIds.delete(item.id);

                const safeW = Math.min(item.w, cols);
                const safeH = item.h;
                if (safeH > maxRows) return null;

                let prefDx = biasDx;
                let prefDy = biasDy;
                if (waveMode === 'down') {
                    prefDx = 0;
                    prefDy = 1;
                } else if (waveMode === 'up') {
                    prefDx = 0;
                    prefDy = -1;
                } else if (waveMode === 'radial') {
                    const cxA = activeWidget.x + activeWidget.w / 2;
                    const cyA = activeWidget.y + activeWidget.h / 2;
                    const cxI = item.x + item.w / 2;
                    const cyI = item.y + item.h / 2;
                    prefDx = Math.abs(cxI - cxA) >= Math.abs(cyI - cyA) ? Math.sign(cxI - cxA) : 0;
                    prefDy = Math.abs(cyI - cyA) > Math.abs(cxI - cxA) ? Math.sign(cyI - cyA) : 1;
                }

                let bestSlot = null;
                let bestBumps = null;
                let bestCost = Infinity;

                for (let r = 0; r <= maxRows - safeH; r++) {
                    for (let c = 0; c <= cols - safeW; c++) {
                        if (!this._canPlaceOcc(fixedOcc, c, r, safeW, safeH, maxRows)) continue;

                        const candBox = { x: c, y: r, w: safeW, h: safeH };
                        const bumps = [];
                        remaining.forEach(rem => {
                            if (this.checkOverlap(candBox, rem)) bumps.push(rem);
                        });

                        const dx = c - item.x;
                        const dy = r - item.y;
                        const dist = Math.abs(dx) * 2.4 + Math.abs(dy) * 2.0;
                        let cost = bumps.length * 45 + dist;
                        if (prefDx !== 0 && Math.sign(dx) === Math.sign(prefDx)) cost -= 1.2;
                        if (prefDy !== 0 && Math.sign(dy) === Math.sign(prefDy)) cost -= 1.5;

                        if (cost < bestCost) {
                            bestCost = cost;
                            bestSlot = { x: c, y: r };
                            bestBumps = bumps;
                        }
                    }
                }

                if (!bestSlot) return null;

                this._markOcc(fixedOcc, bestSlot.x, bestSlot.y, safeW, safeH, 1, maxRows);
                lockedIds.add(item.id);
                resultPos.set(item.id, bestSlot);

                for (let i = 0; i < bestBumps.length; i++) {
                    const b = bestBumps[i];
                    remaining.delete(b.id);
                    if (!lockedIds.has(b.id) && !queuedIds.has(b.id)) {
                        queue.push(b);
                        queuedIds.add(b.id);
                    }
                }
            }

            if (queue.length > 0) return null;

            let movedCount = 0;
            let totalDist = 0;
            remaining.forEach(rem => {
                resultPos.set(rem.id, { x: rem.x, y: rem.y });
            });
            resultPos.forEach((pos, wid) => {
                const orig = initialMap.get(wid);
                if (orig) {
                    const dist = Math.abs(pos.x - orig.x) + Math.abs(pos.y - orig.y);
                    if (dist > 0) {
                        movedCount += 1;
                        totalDist += dist;
                    }
                }
            });

            return { resultPos, score: movedCount * 100 + totalDist, movedCount };
        };

        const modes = ['radial', 'down', 'up', 'bias'];
        let bestWave = null;
        for (let i = 0; i < modes.length; i++) {
            const res = runWave(modes[i]);
            if (res && (!bestWave || res.score < bestWave.score)) {
                bestWave = res;
            }
        }
        return bestWave;
    }

    /**
     * Bounded Minimum-Displacement Ripple Solver:
     * Evaluates multiple smart ordering heuristics strictly inside [0..cols-1] x [0..maxRows-1],
     * letting tight multi-widget layouts coalesce open gaps cleanly while picking minimal displacement.
     */
    _solveBoundedRipple(activeWidget, others, initialMap, biasDx, biasDy, maxRows) {
        const tryOrder = (sortedOthers, preferLargerInDeferred = true) => {
            const occ = this._createOcc(maxRows);
            this._markOcc(occ, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, 1, maxRows);
            const resultPos = new Map();
            let movedCount = 0;
            let totalDist = 0;

            // Phase 1: anchor non-overlapping widgets in order at their existing coordinates if free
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

            // Phase 2: pack deferred items inside bounded bounds
            if (preferLargerInDeferred) {
                deferred.sort((a, b) => (b.w * b.h) - (a.w * a.h));
            }
            for (let i = 0; i < deferred.length; i++) {
                const item = deferred[i];
                const slot = this._findBestBoundedSlotOcc(occ, item.w, item.h, item.x, item.y, biasDx, biasDy, maxRows);
                if (!slot) return null; // Strictly reject if no bounded slot exists!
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
        const candidates = [];

        // Variant A: Keep non-overlapping neighbors frozen, relocate direct hits
        const candA = tryOrder([...settled, ...directHits]);
        if (candA) candidates.push(candA);

        // Variant B: Allow hits + immediate adjacent neighbors to nudge while pinning distant widgets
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
        const hitsDesc = [...directHits].sort((a, b) => (b.w * b.h) - (a.w * a.h));

        const candB = tryOrder([...far, ...hitsDesc, ...adj]);
        if (candB) candidates.push(candB);

        // Variant C: Give colliding victims priority placement first so split rows can coalesce cleanly
        const occHitsFirst = this._createOcc(maxRows);
        this._markOcc(occHitsFirst, activeWidget.x, activeWidget.y, activeWidget.w, activeWidget.h, 1, maxRows);
        const posC = new Map();
        let validC = true;
        let movedC = 0;
        let distC = 0;
        for (let i = 0; i < hitsDesc.length; i++) {
            const h = hitsDesc[i];
            const slot = this._findBestBoundedSlotOcc(occHitsFirst, h.w, h.h, h.x, h.y, biasDx, biasDy, maxRows);
            if (!slot) { validC = false; break; }
            this._markOcc(occHitsFirst, slot.x, slot.y, h.w, h.h, 1, maxRows);
            posC.set(h.id, { x: slot.x, y: slot.y });
            const d = Math.abs(slot.x - h.x) + Math.abs(slot.y - h.y);
            if (d > 0) { movedC++; distC += d; }
        }
        if (validC) {
            const settledDeferred = [];
            const settledSorted = [...settled].sort((a, b) => (b.w * b.h) - (a.w * a.h));
            for (let i = 0; i < settledSorted.length; i++) {
                const s = settledSorted[i];
                if (this._canPlaceOcc(occHitsFirst, s.x, s.y, s.w, s.h, maxRows)) {
                    this._markOcc(occHitsFirst, s.x, s.y, s.w, s.h, 1, maxRows);
                    posC.set(s.id, { x: s.x, y: s.y });
                } else {
                    settledDeferred.push(s);
                }
            }
            for (let i = 0; i < settledDeferred.length; i++) {
                const s = settledDeferred[i];
                const slot = this._findBestBoundedSlotOcc(occHitsFirst, s.w, s.h, s.x, s.y, biasDx, biasDy, maxRows);
                if (!slot) { validC = false; break; }
                this._markOcc(occHitsFirst, slot.x, slot.y, s.w, s.h, 1, maxRows);
                posC.set(s.id, { x: slot.x, y: slot.y });
                const d = Math.abs(slot.x - s.x) + Math.abs(slot.y - s.y);
                if (d > 0) { movedC++; distC += d; }
            }
            if (validC) {
                candidates.push({ resultPos: posC, score: movedC * 100 + distC, movedCount: movedC });
            }
        }

        // Variant D: Full largest-first compaction fallback within strict bounds
        const areaDescAll = [...others].sort((a, b) => (b.w * b.h) - (a.w * a.h));
        const candD = tryOrder(areaDescAll, true);
        if (candD) candidates.push(candD);

        if (candidates.length === 0) return null;
        candidates.sort((a, b) => a.score - b.score);
        return candidates[0];
    }

    /**
     * ProSpace Matrix v2.0.1 Live Layout Solver:
     * Returns { valid, widgets, totalRows, movedCount }.
     * Coordinates smart magnetic wave repulsion & bounded gap coalescing within [0..cols-1] x [0..maxRows-1],
     * returning valid: false ONLY when no legal non-overlapping arrangement fits inside the grid.
     */
    computeLiveDragLayout(activeId, targetX, targetY, targetW, targetH, snapshotWidgets) {
        const currentMaxY = Array.isArray(snapshotWidgets) ? this.calculateMaxY(snapshotWidgets) : 0;
        if (!Array.isArray(snapshotWidgets) || snapshotWidgets.length === 0) {
            const emptyRows = Math.max(1, this.minRows || this.rows || 4, currentMaxY);
            return { valid: true, widgets: [], totalRows: emptyRows, movedCount: 0 };
        }

        const safeW = Math.max(1, Math.min(targetW, this.cols));
        const rawH = Math.max(1, targetH);
        // Mobile fixed frame: drag capacity is exactly minRows — drops that would need
        // extra rows are rejected instead of growing/shrinking the matrix. Desktop
        // (no fixed frame) keeps the historic content-grown row budget.
        const fixedFrame = !!(this.FRAME_W && this.FRAME_H);
        const maxRows = fixedFrame
            ? Math.max(1, this.minRows || this.rows || 4)
            : Math.max(1, this.minRows || this.rows || 4, currentMaxY, Math.max(0, targetY || 0) + rawH);
        const safeH = Math.max(1, Math.min(rawH, maxRows));
        const safeX = Math.max(0, Math.min(targetX, this.cols - safeW));
        const safeY = Math.max(0, Math.min(targetY || 0, Math.max(0, maxRows - safeH)));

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

        // Strategy A: Keep all non-colliding widgets 100% frozen, move/swap ONLY direct hits into pockets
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

        // Strategy B & C: Pick the minimum-displacement legal arrangement across magnetic domino push & bounded ripple
        const biasDx = safeX - origX;
        const biasDy = safeY - origY;
        const chainRes = this._solveMagneticChainPush(activeWidget, others, initialMap, biasDx, biasDy, maxRows);
        const rippleRes = this._solveBoundedRipple(activeWidget, others, initialMap, biasDx, biasDy, maxRows);

        let chosen = null;
        if (chainRes && rippleRes) {
            chosen = chainRes.score <= rippleRes.score ? chainRes : rippleRes;
        } else {
            chosen = chainRes || rippleRes;
        }

        if (chosen) {
            chosen.resultPos.forEach((pos, wid) => {
                const target = layout.find(w => w.id === wid);
                if (target) {
                    target.x = pos.x;
                    target.y = pos.y;
                }
            });
            return { valid: true, widgets: layout, totalRows: maxRows, movedCount: chosen.movedCount };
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

        this.rows = Math.max(this.minRows, this.calculateMaxY(widgets));
        this.syncContainerDimensions();
        return true;
    }

    /**
     * Snapshot the canonical user-arranged layout for every visible widget.
     * Density/gap changes project from these snapshots instead of mutating them,
     * so switching density and switching back restores the exact same layout.
     */
    captureIdealLayouts(widgets, cols = this.cols) {
        if (!Array.isArray(widgets)) return;
        const rows = Math.max(1, this.rows || this.minRows || 4);
        widgets.forEach(w => {
            if (!w || w.isHidden) return;
            w.idealLayout = {
                x: Math.max(0, w.x || 0),
                y: Math.max(0, w.y || 0),
                w: Math.max(1, w.w || 1),
                h: Math.max(1, w.h || 1),
                baseCols: cols,
                baseRows: rows
            };
        });
    }

    /**
     * Reading-order flow search: keeps the requested position when free, otherwise
     * flows downward from the preferred row so widgets never jump above their slot.
     */
    _findFlowSlotOcc(occ, w, h, prefX, prefY, maxRows = this.minRows) {
        const safeW = Math.max(1, Math.min(w, this.cols));
        const safeH = Math.max(1, h);
        if (safeH > maxRows) return null;
        const maxC = this.cols - safeW;
        const maxR = maxRows - safeH;
        const pX = Math.max(0, Math.min(prefX, maxC));
        const pY = Math.max(0, Math.min(prefY, maxR));

        for (let r = pY; r <= maxR; r++) {
            if (r === pY) {
                for (let c = pX; c <= maxC; c++) {
                    if (this._canPlaceOcc(occ, c, r, safeW, safeH, maxRows)) return { x: c, y: r };
                }
                for (let c = 0; c < pX; c++) {
                    if (this._canPlaceOcc(occ, c, r, safeW, safeH, maxRows)) return { x: c, y: r };
                }
            } else {
                for (let c = 0; c <= maxC; c++) {
                    if (this._canPlaceOcc(occ, c, r, safeW, safeH, maxRows)) return { x: c, y: r };
                }
            }
        }
        return null;
    }

    /** Build one projection variant from canonical ideal layouts. */
    _buildProjectionCandidates(widgets, oldCols, proportionalEdges) {
        const cols = this.cols;
        const globals = typeof window !== 'undefined' ? window.WidgetGlobals : null;
        const candidates = [];

        widgets.forEach((w, index) => {
            if (!w) return;
            if (w.isHidden) {
                if (w._autoHiddenByViewport) {
                    w.isHidden = false;
                    delete w._autoHiddenByViewport;
                } else {
                    return;
                }
            }
            const fallbackCols = oldCols || cols;
            const ideal = w.idealLayout || { x: w.x || 0, y: w.y || 0, w: w.w || 1, h: w.h || 1, baseCols: fallbackCols };
            const baseCols = Math.max(1, ideal.baseCols || fallbackCols);
            const meta = globals ? globals.getMetadata(w.type) : null;
            const minW = w.type === 'search' ? 2 : (w.type === 'finance' ? Math.min((meta && meta.minW) || 2, cols) : Math.min((meta && meta.minW) || 1, cols));
            const maxW = w.type === 'search' ? cols : Math.min((meta && meta.maxW) || 4, cols);
            const maxH = Math.max(1, (meta && meta.maxH) || 4);
            let ww = Math.max(minW, Math.min(ideal.w || 1, maxW));
            let hh = Math.max(1, Math.min(ideal.h || 1, maxH));
            if (w.type === 'calendar' && hh >= 2 && ww < 2 && cols >= 2) ww = 2;
            if (w.type === 'finance' && cols >= 3 && ww < Math.min(3, maxW)) ww = Math.min(3, maxW);

            let x;
            if (proportionalEdges && baseCols !== cols) {
                // Compact projection: map both rectangle edges proportionally. When a
                // right-hand widget would not fit beside a left-hand block in a narrower
                // density (e.g. 4 -> 3), its footprint trims naturally instead of
                // overflowing into extra rows that would squeeze the square grid.
                const left = Math.round((ideal.x || 0) * cols / baseCols);
                const right = Math.round(((ideal.x || 0) + (ideal.w || 1)) * cols / baseCols);
                ww = Math.max(minW, Math.min(Math.max(1, right - left), maxW, cols));
                if (w.type === 'calendar' && hh >= 2 && ww < 2 && cols >= 2) ww = 2;
                if (w.type === 'finance' && cols >= 3 && ww < Math.min(3, maxW)) ww = Math.min(3, maxW);
                x = Math.max(0, Math.min(left, cols - ww));
            } else {
                const projectedX = baseCols === cols
                    ? (ideal.x || 0)
                    : Math.round((ideal.x || 0) * cols / baseCols);
                x = Math.max(0, Math.min(projectedX, cols - ww));
            }
            const y = Math.max(0, ideal.y || 0);
            candidates.push({ w, x, y, ww, hh, order: index, baseCols });
        });
        return candidates;
    }

    /** Pure flow placement of a projection variant; returns final slots + used rows.
     *  When bounded (mobile fixed frame), capacity is exactly minRows: candidates that
     *  cannot be placed inside the frame are returned in `hidden` for auto-hide instead
     *  of growing the matrix. Reading order (top-left first) decides priority. */
    _runProjectionCandidates(candidates, minRows, bounded = false) {
        const sorted = candidates.slice().sort((a, b) => (a.y !== b.y ? a.y - b.y : (a.x !== b.x ? a.x - b.x : a.order - b.order)));
        let maxRows = minRows;
        if (!bounded) {
            let extraRows = 0;
            sorted.forEach(c => {
                maxRows = Math.max(maxRows, c.y + c.hh);
                extraRows += c.hh;
            });
            maxRows = Math.max(minRows, maxRows + extraRows);
        }
        const occ = this._createOcc(maxRows);
        const slots = new Map();
        const hidden = [];
        let usedRows = minRows;

        sorted.forEach(c => {
            let slot = null;
            if (this._canPlaceOcc(occ, c.x, c.y, c.ww, c.hh, maxRows)) {
                slot = { x: c.x, y: c.y };
            } else {
                slot = this._findFlowSlotOcc(occ, c.ww, c.hh, c.x, c.y, maxRows);
            }
            if (!slot) {
                if (bounded) {
                    hidden.push(c);
                    return;
                }
                // Generous row budget guarantees this; keep a safe bottom slot as last resort.
                slot = { x: 0, y: Math.max(0, maxRows - c.hh) };
            }
            slots.set(c, slot);
            this._markOcc(occ, slot.x, slot.y, c.ww, c.hh, 1, maxRows);
            if (slot.y + c.hh > usedRows) usedRows = slot.y + c.hh;
        });

        return { sorted, slots, rows: usedRows, hidden };
    }

    /**
     * Re-project every widget from its canonical idealLayout into the current column count.
     * Preserves widget footprints when they fit the base row budget; if narrowing columns
     * would force extra rows (which steals square-track width from the fixed frame), it
     * retries with proportional-edge footprints so the fixed matrix stays square and
     * on-screen. Layout round-trips at the same density are exact.
     */
    projectLayoutFromIdeal(widgets, oldCols = null) {
        if (!Array.isArray(widgets) || widgets.length === 0) return;
        const minRows = Math.max(1, this.minRows || 4);
        const bounded = !!(this.FRAME_W && this.FRAME_H);
        const preserve = this._buildProjectionCandidates(widgets, oldCols, false);
        const preserveRun = this._runProjectionCandidates(preserve, minRows, bounded);

        let chosen = preserve;
        let chosenRun = preserveRun;
        const narrowed = preserve.some(c => c.baseCols > this.cols);
        if (narrowed) {
            const compact = this._buildProjectionCandidates(widgets, oldCols, true);
            const compactRun = this._runProjectionCandidates(compact, minRows, bounded);
            const fewerHidden = compactRun.hidden.length < preserveRun.hidden.length;
            const sameHiddenFewerRows = compactRun.hidden.length === preserveRun.hidden.length
                && compactRun.rows < preserveRun.rows;
            if (fewerHidden || sameHiddenFewerRows) {
                chosen = compact;
                chosenRun = compactRun;
            }
        }

        chosenRun.sorted.forEach(c => {
            const w = c.w;
            if (!w) return;
            if (chosenRun.hidden.includes(c)) {
                // No slot inside the fixed frame: auto-hide (restorable) instead of
                // growing rows. Canonical idealLayout is preserved for exact restore
                // at a roomier density; only synthesize one if none exists yet.
                if (!w.idealLayout) {
                    w.idealLayout = { x: c.x, y: c.y, w: c.ww, h: c.hh, baseCols: this.cols, baseRows: minRows };
                }
                w.w = c.ww;
                w.h = c.hh;
                w.x = c.x;
                w.y = c.y;
                w.isHidden = true;
                w._autoHiddenByViewport = true;
                return;
            }
            const slot = chosenRun.slots.get(c);
            if (!slot) return;
            w.w = c.ww;
            w.h = c.hh;
            w.x = slot.x;
            w.y = slot.y;
            w.isHidden = false;
            delete w._autoHiddenByViewport;
        });

        this.rows = bounded ? minRows : Math.max(minRows, this.calculateMaxY(widgets));
        this.syncContainerDimensions();
    }

    resolveAllFinalOverlaps(widgets, oldCols = null) {
        if (!Array.isArray(widgets) || widgets.length === 0) {
            this.rows = this.minRows;
            this.syncContainerDimensions();
            return;
        }

        // Column count changed (density / viewport): re-project from canonical ideal layouts.
        if (oldCols !== null && oldCols !== undefined && oldCols !== this.cols) {
            this.projectLayoutFromIdeal(widgets, oldCols);
        }

        const visible = widgets.filter(w => !w.isHidden);
        if (visible.length === 0) {
            this.rows = this.minRows;
            this.syncContainerDimensions();
            return;
        }

        const minRows = Math.max(1, this.minRows || 4);
        const globals = typeof window !== 'undefined' ? window.WidgetGlobals : null;

        visible.forEach(w => {
            const meta = globals ? globals.getMetadata(w.type) : null;
            const minW = w.type === 'search' ? 2 : (w.type === 'finance' ? Math.min((meta && meta.minW) || 2, this.cols) : Math.min((meta && meta.minW) || 1, this.cols));
            const maxW = w.type === 'search' ? this.cols : Math.min((meta && meta.maxW) || 4, this.cols);
            const maxH = Math.max(1, (meta && meta.maxH) || 4);
            w.w = Math.max(minW, Math.min(w.w || 1, maxW));
            w.h = Math.max(1, Math.min(w.h || 1, maxH));
            if (w.type === 'calendar' && w.h >= 2 && w.w < 2 && this.cols >= 2) {
                w.w = 2;
            }
            w.x = Math.max(0, Math.min(w.x || 0, this.cols - w.w));
            w.y = Math.max(0, w.y || 0);
        });

        visible.sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));

        // Mobile fixed frame: capacity is exactly minRows. Widgets that cannot flow
        // into a free slot inside the frame are auto-hidden (restorable) instead of
        // growing rows and shrinking every cell. Desktop keeps content-grown rows.
        const bounded = !!(this.FRAME_W && this.FRAME_H);
        let maxRows;
        if (bounded) {
            maxRows = minRows;
        } else {
            maxRows = Math.max(minRows, this.calculateMaxY(visible));
            let extraRows = 0;
            visible.forEach(w => { extraRows += w.h; });
            maxRows += extraRows;
        }
        const occ = this._createOcc(maxRows);

        for (const item of visible) {
            if (this._canPlaceOcc(occ, item.x, item.y, item.w, item.h, maxRows)) {
                this._markOcc(occ, item.x, item.y, item.w, item.h, 1, maxRows);
                item.isHidden = false;
                delete item._autoHiddenByViewport;
            } else {
                const slot = this._findFlowSlotOcc(occ, item.w, item.h, item.x, item.y, maxRows);
                if (slot) {
                    item.x = slot.x;
                    item.y = slot.y;
                    this._markOcc(occ, item.x, item.y, item.w, item.h, 1, maxRows);
                    item.isHidden = false;
                    delete item._autoHiddenByViewport;
                } else if (bounded) {
                    if (!item.idealLayout) {
                        item.idealLayout = {
                            x: Math.max(0, item.x || 0),
                            y: Math.max(0, item.y || 0),
                            w: item.w || 1,
                            h: item.h || 1,
                            baseCols: this.cols,
                            baseRows: minRows
                        };
                    }
                    item.isHidden = true;
                    item._autoHiddenByViewport = true;
                }
            }
        }

        this.rows = bounded ? minRows : Math.max(minRows, this.calculateMaxY(visible));
        this.syncContainerDimensions();
    }
}
