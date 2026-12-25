// Unit tests for the Fluid Matrix Engine (js/grid.js).
// Run: node --test tests/grid-engine.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GridEngine } from '../js/grid.js';

const DENSITIES = ['dense', 'compact', 'standard', 'spacious'];
const GAPS = [4, 8, 16, 32];
const FRAME_SIZES = [[320, 568], [360, 700], [360, 800], [390, 844], [430, 932], [480, 900], [599, 900], [568, 320]];

function setViewport(w, h) {
    globalThis.window = { innerWidth: w, innerHeight: h };
}

function expectedFrame(w, h) {
    // Node has no DOM/safe-area insets: #app-container content box = viewport - 16px sides,
    // minus the CSS top/bottom padding (22px each on non-notched screens).
    return {
        frameW: Math.max(160, Math.floor(w - 32)),
        frameH: Math.max(160, Math.floor(h - 22 - 22))
    };
}

function makeWidgets() {
    return [
        { id: 'a', x: 0, y: 0, w: 2, h: 2 },
        { id: 'b', x: 2, y: 0, w: 2, h: 2 },
        { id: 'c', x: 0, y: 2, w: 4, h: 1 },
        { id: 'd', x: 0, y: 3, w: 2, h: 2 },
        { id: 'e', x: 2, y: 3, w: 2, h: 2 },
        { id: 'f', x: 0, y: 5, w: 1, h: 1 },
        { id: 'g', x: 1, y: 5, w: 1, h: 1 },
        { id: 'h', x: 2, y: 5, w: 1, h: 1 },
        { id: 'i', x: 3, y: 5, w: 1, h: 1 },
    ];
}

function mockDom() {
    const style = {
        _props: {},
        setProperty(k, v) { this._props[k] = v; },
        removeProperty(k) { delete this._props[k]; }
    };
    const bodyStyle = {
        _props: {},
        setProperty(k, v) { this._props[k] = v; },
        removeProperty(k) { delete this._props[k]; }
    };
    const container = {
        style,
        attrs: {},
        setAttribute(k, v) { this.attrs[k] = v; },
        getAttribute(k) { return this.attrs[k]; }
    };
    globalThis.document = {
        getElementById: (id) => (id === 'grid-container' ? container : null),
        body: {
            style: bodyStyle,
            attrs: {},
            setAttribute(k, v) { this.attrs[k] = v; },
            getAttribute(k) { return this.attrs[k]; }
        }
    };
    return container;
}

function clearDom() {
    delete globalThis.document;
}

function assertValidLayout(widgets, cols, label) {
    for (const w of widgets) {
        assert.ok(w.w > 0 && w.h > 0, `${label}: ${w.id} has positive size`);
        assert.ok(!w.isHidden, `${label}: ${w.id} must not be hidden`);
        assert.ok(w.x >= 0 && w.y >= 0 && w.x + w.w <= cols, `${label}: ${w.id} out of bounds (x=${w.x},w=${w.w},cols=${cols})`);
    }
    for (let i = 0; i < widgets.length; i++) {
        for (let j = i + 1; j < widgets.length; j++) {
            const a = widgets[i], b = widgets[j];
            const hit = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
            assert.ok(!hit, `${label}: ${a.id} overlaps ${b.id}`);
        }
    }
}

// --- Metrics formula -------------------------------------------------------

test('mobile density order: cells grow monotonically dense < compact < standard < spacious', () => {
    const g = new GridEngine();
    for (const w of [320, 360, 390, 430, 480, 599]) {
        for (const gap of GAPS) {
            let prevW = 0;
            let prevArea = 0;
            for (const d of DENSITIES) {
                const m = g.computeMetricsForDensity(d, w, 844, gap);
                assert.ok(m.cellW > prevW, `w=${w} gap=${gap} ${d}: cellW ${m.cellW} > ${prevW}`);
                const area = m.cellW * m.cellH;
                assert.ok(area > prevArea, `w=${w} gap=${gap} ${d}: cell area grows`);
                prevW = m.cellW;
                prevArea = area;
            }
        }
    }
});

test('mobile frame is fixed; square cells + centered square tracks fit inside it at every density and gap', () => {
    const g = new GridEngine();
    for (const [w, h] of FRAME_SIZES) {
        const { frameW, frameH } = expectedFrame(w, h);
        for (const d of DENSITIES) {
            for (const gap of GAPS) {
                const m = g.computeMetricsForDensity(d, w, h, gap);
                assert.equal(m.frameW, frameW, `${w}x${h} ${d} gap${gap}: frameW`);
                assert.equal(m.frameH, frameH, `${w}x${h} ${d} gap${gap}: frameH`);
                assert.equal(m.gap, gap, `${w}x${h} ${d} gap${gap}: gap exact`);
                assert.equal(m.cellW, m.cellH, `${w}x${h} ${d} gap${gap}: 1:1 square cell`);
                assert.ok(Math.abs(m.cellW + m.gap - m.pitch) < 0.002, `${w}x${h} ${d} gap${gap}: square pitch = cell + gap`);
                assert.ok(m.trackW <= frameW + 0.002, `${w}x${h} ${d} gap${gap}: tracks fit frame width`);
                assert.ok(m.trackH <= frameH + 0.002, `${w}x${h} ${d} gap${gap}: tracks fit frame height`);
                assert.ok(frameW - m.trackW < m.pitch, `${w}x${h} ${d} gap${gap}: tracks fill width`);
                assert.ok(frameH - m.trackH < m.pitch, `${w}x${h} ${d} gap${gap}: tracks fill height`);
                const fillsAxis = Math.abs(frameW - m.trackW) < 0.02 || Math.abs(frameH - m.trackH) < 0.02;
                assert.ok(fillsAxis, `${w}x${h} ${d} gap${gap}: square matrix fills the frame on at least one axis`);
                // Symmetric centered offsets (matrix centered + half-gap inset).
                const rightMargin = frameW - (m.offsetX + (m.cols - 1) * m.pitch + m.cellW);
                const bottomMargin = frameH - (m.offsetY + (m.minRows - 1) * m.pitch + m.cellH);
                assert.ok(Math.abs(m.offsetX - rightMargin) < 0.01, `${w}x${h} ${d} gap${gap}: symmetric horizontal margins`);
                assert.ok(Math.abs(m.offsetY - bottomMargin) < 0.01, `${w}x${h} ${d} gap${gap}: symmetric vertical margins`);
                assert.ok(m.cellW > 0 && m.cellH > 0, 'cells stay positive');
            }
        }
    }
});

test('grid gap NEVER changes frame size, columns, rows or 1:1 cell ratio', () => {
    const g = new GridEngine();
    for (const [w, h] of FRAME_SIZES) {
        for (const d of DENSITIES) {
            const base = g.computeMetricsForDensity(d, w, h, 16);
            let prevCellW = Infinity;
            for (const gap of GAPS) {
                const m = g.computeMetricsForDensity(d, w, h, gap);
                assert.equal(m.cols, base.cols, `${w}x${h} ${d} gap${gap}: columns invariant`);
                assert.equal(m.minRows, base.minRows, `${w}x${h} ${d} gap${gap}: rows invariant`);
                assert.equal(m.frameW, base.frameW, `${w}x${h} ${d} gap${gap}: frameW invariant`);
                assert.equal(m.frameH, base.frameH, `${w}x${h} ${d} gap${gap}: frameH invariant`);
                assert.equal(m.cellW, m.cellH, `${w}x${h} ${d} gap${gap}: cells stay 1:1 square`);
                assert.ok(Math.abs(m.cellW + m.gap - m.pitch) < 0.002, `${w}x${h} ${d} gap${gap}: square pitch = cell + gap`);
                assert.ok(m.trackW <= m.frameW + 0.01 && m.trackH <= m.frameH + 0.01, `${w}x${h} ${d} gap${gap}: matrix fits fixed frame`);
                // Gap only redistributes spacing: cell size shrinks, pitch shifts minimally.
                assert.ok(m.cellW < prevCellW, `${w}x${h} ${d}: larger gap shrinks cells (${gap})`);
                assert.ok(Math.abs(m.pitch - base.pitch) <= 10, `${w}x${h} ${d} gap${gap}: pitch stable (${m.pitch} vs ${base.pitch})`);
                prevCellW = m.cellW;
            }
        }
    }
});

test('adaptive corner radius keeps dense + large-gap cells from becoming circular', () => {
    const g = new GridEngine();
    for (const [w, h] of [[320, 568], [360, 800], [390, 844], [430, 932]]) {
        const denseL = g.computeMetricsForDensity('dense', w, h, 32);
        const standardM = g.computeMetricsForDensity('standard', w, h, 16);
        const spaciousL = g.computeMetricsForDensity('spacious', w, h, 32);
        for (const m of [denseL, standardM, spaciousL]) {
            assert.ok(m.radius >= 4 && m.radius <= 26, `${w}x${h}: radius in adaptive range`);
            assert.ok(m.radius * 2 <= m.cellW, `${w}x${h}: radius never turns a cell into a circle`);
        }
        assert.ok(denseL.radius < spaciousL.radius, `${w}x${h}: dense cells get a smaller radius than spacious cells`);
    }
});

test('live sync publishes --grid-cell, compact flag and cell tier for smart 1x1 widgets', () => {
    setViewport(390, 844);
    const container = mockDom();
    const g = new GridEngine();
    g.updateMetrics('dense', 16);

    const expectTier = (tier, compact) => {
        assert.equal(container.attrs['data-cell-tier'], tier, `${g.density}/gap${g.gap}: container tier`);
        assert.equal(document.body.attrs['data-cell-tier'], tier, `${g.density}/gap${g.gap}: body tier`);
        assert.equal(container.attrs['data-compact-cells'], compact ? '1' : '0', `${g.density}/gap${g.gap}: compact flag`);
        assert.equal(container.style._props['--grid-cell'], `${g.cellW}px`, `${g.density}/gap${g.gap}: --grid-cell`);
        assert.equal(document.body.style._props['--grid-cell'], `${g.cellW}px`, `${g.density}/gap${g.gap}: inherited --grid-cell`);
        assert.equal(container.style._props['--grid-radius'], `${g.RADIUS}px`, `${g.density}/gap${g.gap}: --grid-radius`);
    };

    expectTier('compact', true);
    assert.ok(g.cellW >= 38 && g.cellW < 66, 'dense M cell is compact tier');

    g.updateMetrics('dense', 32);
    expectTier('micro', true);
    assert.ok(g.cellW < 38, 'dense L cell reaches micro tier');

    g.updateMetrics('compact', 16);
    expectTier('compact', true);
    assert.ok(g.cellW < 66, 'compact M cell uses compact layout');

    g.updateMetrics('standard', 16);
    expectTier('regular', false);
    assert.ok(g.cellW >= 66, 'standard M cell keeps regular layout');

    g.updateMetrics('spacious', 16);
    expectTier('regular', false);
    clearDom();
});

test('spacious fixed frame auto-hides overflow instead of growing rows or shrinking cells', () => {
    setViewport(390, 844);
    mockDom();
    const g = new GridEngine();
    const ws = [];
    for (let i = 0; i < 8; i++) {
        ws.push({
            id: `w${i}`, type: 'shortcut',
            x: (i % 2) * 2, y: Math.floor(i / 2) * 2,
            w: 2, h: 2
        });
    }
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    g.captureIdealLayouts(ws, g.cols);
    const original = JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h]));

    const oldCols = g.cols;
    g.setDensity('spacious');
    g.updateMetrics('spacious', 16);
    const expectedCell = g.computeMetricsForDensity('spacious', 390, 844, 16).cellW;
    g.resolveAllFinalOverlaps(ws, oldCols);

    assert.equal(g.rows, g.minRows, 'spacious rows stay on the fixed frame capacity');
    assert.equal(g.cellW, expectedCell, 'cells never shrink to squeeze overflow widgets in');
    const visible = ws.filter(w => !w.isHidden);
    const hidden = ws.filter(w => w.isHidden);
    assert.ok(hidden.length > 0, 'overflow widget(s) auto-hide instead of stretching the grid');
    assert.ok(hidden.every(w => w._autoHiddenByViewport), 'auto-hidden widgets are restorable');
    assertValidLayout(visible, g.cols, 'spacious visible layout');
    for (const w of visible) {
        assert.ok(w.y + w.h <= g.minRows, `${w.id} fits inside fixed rows`);
    }

    // Returning to standard restores auto-hidden widgets at their exact slots.
    const spaciousCols = g.cols;
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    g.resolveAllFinalOverlaps(ws, spaciousCols);
    assert.ok(ws.every(w => !w.isHidden), 'all widgets restored at roomier density');
    assert.equal(JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h])), original, 'exact round-trip restore');
    clearDom();
});

test('density changes only matrix density + cell size; grid frame is identical at every scale', () => {
    const g = new GridEngine();
    for (const [w, h] of FRAME_SIZES) {
        const frames = [];
        const cols = [];
        for (const d of DENSITIES) {
            const m = g.computeMetricsForDensity(d, w, h, 16);
            frames.push(`${m.frameW}x${m.frameH}`);
            cols.push(m.cols);
        }
        assert.equal(new Set(frames).size, 1, `${w}x${h}: all densities share one fixed frame`);
        assert.deepEqual(cols, [6, 5, 4, 3], `${w}x${h}: deterministic column counts`);
    }
});

// --- Layout resolution -----------------------------------------------------

test('density+gap round-trip restores the exact layout with fixed frame (overflow auto-hides at spacious)', () => {
    for (const [W, H] of [[390, 844], [360, 800], [320, 568], [844, 390], [1280, 800]]) {
        setViewport(W, H);
        const container = mockDom();
        const g = new GridEngine();
        const ws = makeWidgets();
        g.setDensity('standard');
        g.updateMetrics('standard', 16);
        const frameAtStart = { w: g.frameWidth, h: g.frameHeight };
        let curCols = g.cols;
        g.resolveAllFinalOverlaps(ws, curCols);
        g.captureIdealLayouts(ws, curCols);
        const before = JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h]));

        const change = (density, gap) => {
            const oldCols = curCols;
            g.setDensity(density);
            g.updateMetrics(density, gap);
            g.resolveAllFinalOverlaps(ws, oldCols);
            curCols = g.cols;
            // Visible widgets must always be valid; on mobile the fixed frame may
            // legitimately auto-hide overflow at spacious instead of growing rows.
            const visibleNow = ws.filter(w => !w.isHidden);
            const hiddenNow = ws.filter(w => w.isHidden);
            assertValidLayout(visibleNow, g.cols, `${W}x${H} -> ${density}/gap${gap}`);
            for (const hw of hiddenNow) {
                assert.ok(hw._autoHiddenByViewport, `${W}x${H} -> ${density}/gap${gap}: ${hw.id} hidden is auto-restorable`);
            }
            if (W < 640) {
                assert.equal(g.rows, g.minRows, `${W}x${H} -> ${density}/gap${gap}: rows stay on fixed capacity`);
            }
            if (W < 640) {
                // Outer grid container always matches the fixed viewport frame regardless of
                // density/gap/widgets — it never stretches taller or gets fit-scaled down.
                assert.equal(g.frameWidth, frameAtStart.w, `${W}x${H}: frameW fixed`);
                assert.equal(g.frameHeight, frameAtStart.h, `${W}x${H}: frameH fixed`);
                assert.equal(container.style.width, `${g.frameWidth}px`, `${W}x${H}: container width fixed`);
                assert.equal(container.style.height, `${g.frameHeight}px`, `${W}x${H}: container height fixed`);
            }
        };

        for (const d of DENSITIES) change(d, 16);
        for (const gap of GAPS) change('standard', gap);
        for (const d of DENSITIES) change(d, 32);
        change('standard', 16);

        assert.equal(JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h])), before, `${W}x${H} exact round-trip`);
        clearDom();
    }
});

test('changing Grid Gap keeps container, columns and rows identical in the live engine', () => {
    const sizes = [[390, 844], [360, 800], [430, 932], [568, 320]];
    for (const [W, H] of sizes) {
        setViewport(W, H);
        const container = mockDom();
        const g = new GridEngine();
        const ws = makeWidgets();
        g.setDensity('standard');
        g.updateMetrics('standard', 16);
        g.captureIdealLayouts(ws, g.cols);
        g.resolveAllFinalOverlaps(ws);
        const snap = {
            w: container.style.width,
            h: container.style.height,
            cols: g.cols,
            rows: g.rows,
            pitch: g.pitch,
            layout: JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h]))
        };
        for (const gap of GAPS) {
            const oldCols = g.cols;
            g.updateMetrics('standard', gap);
            g.resolveAllFinalOverlaps(ws, oldCols);
            assert.equal(container.style.width, snap.w, `${W}x${H} gap${gap}: container width unchanged`);
            assert.equal(container.style.height, snap.h, `${W}x${H} gap${gap}: container height unchanged`);
            assert.equal(g.cols, snap.cols, `${W}x${H} gap${gap}: columns unchanged`);
            assert.equal(g.rows, snap.rows, `${W}x${H} gap${gap}: rows unchanged`);
            assert.equal(g.cellW, g.cellH, `${W}x${H} gap${gap}: cells remain 1:1 square`);
            assert.ok(Math.abs(g.pitch - snap.pitch) <= 10, `${W}x${H} gap${gap}: square pitch stays stable`);
            assert.equal(JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h])), snap.layout, `${W}x${H} gap${gap}: layout unchanged`);
        }
        clearDom();
    }
});

test('resolveAllFinalOverlaps repairs a deliberately overlapped layout', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    ws[1].x = 0; ws[1].y = 0; // b collides with a
    ws[2].x = 9;              // c out of bounds
    g.resolveAllFinalOverlaps(ws, g.cols);
    assertValidLayout(ws, g.cols, 'repaired layout');
});

test('narrowing to spacious keeps the square grid on the base rows (no width-stealing row growth)', () => {
    setViewport(390, 844);
    mockDom();
    const g = new GridEngine();
    const ws = makeWidgets();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    g.captureIdealLayouts(ws, g.cols);
    g.resolveAllFinalOverlaps(ws);
    const baseline = JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h]));

    const oldCols = g.cols;
    g.setDensity('spacious');
    g.updateMetrics('spacious', 16);
    g.resolveAllFinalOverlaps(ws, oldCols);
    assertValidLayout(ws, g.cols, 'spacious compact projection');
    assert.equal(g.cols, 3);
    assert.ok(g.rows <= g.minRows, `spacious rows (${g.rows}) stay on base rows (${g.minRows})`);
    assert.equal(g.cellW, g.cellH, 'spacious cells stay square 1:1');
    assert.equal(g.pitch, g.cellW + g.gap, 'spacious track pitch stays uniform');

    // Returning to standard restores the exact canonical layout.
    const spaciousCols = g.cols;
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    g.resolveAllFinalOverlaps(ws, spaciousCols);
    assert.equal(JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h])), baseline, 'round-trip back to standard');
    clearDom();
});

// --- Live drag solver (collision cascade / swap) ---------------------------

test('computeLiveDragLayout: dropping onto a victim swaps without overlap', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    // Drag 'a' (2x2 at 0,0) onto 'b' (2x2 at 2,0)
    const res = g.computeLiveDragLayout('a', 2, 0, 2, 2, ws);
    assert.equal(res.valid, true, 'drop must be accepted');
    assertValidLayout(res.widgets, g.cols, 'drag swap result');
    const a = res.widgets.find(w => w.id === 'a');
    assert.deepEqual([a.x, a.y], [2, 0], 'active widget lands on target');
});

test('computeLiveDragLayout: free-space drop moves nobody else', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    const snap = JSON.parse(JSON.stringify(ws));
    const res = g.computeLiveDragLayout('i', 3, 6, 1, 1, ws);
    assert.equal(res.valid, true);
    assert.equal(res.movedCount, 0);
    const moved = res.widgets.filter(w => {
        const o = snap.find(s => s.id === w.id);
        return o.x !== w.x || o.y !== w.y;
    });
    assert.deepEqual(moved.map(w => w.id), ['i'], 'only the dragged widget moves');
});

test('computeLiveDragLayout: impossible target width is rejected cleanly', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    const res = g.computeLiveDragLayout('a', 0, 0, g.cols + 1, 2, ws);
    assert.equal(res.valid, false);
});

test('omniMagnetPush applies a legal cascade to the live widgets', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    const active = ws.find(w => w.id === 'a');
    active.x = 2; active.y = 0; // place active onto b, then let the engine cascade
    const ok = g.omniMagnetPush(active, ws);
    assert.equal(ok, true);
    assertValidLayout(ws, g.cols, 'omniMagnetPush result');
});

test('findFirstAvailablePos finds the first free slot and null when full', () => {
    setViewport(390, 844);
    const g = new GridEngine();
    g.setDensity('standard');
    g.updateMetrics('standard', 16);
    const ws = makeWidgets();
    // Default layout fills rows 0-5; the fixed screen frame gives more rows below.
    assert.deepEqual(g.findFirstAvailablePos(1, 1, ws), { x: 0, y: 6 });
    // Freeing one cell makes exactly that slot available first.
    const withHole = ws.filter(w => w.id !== 'i');
    assert.deepEqual(g.findFirstAvailablePos(1, 1, withHole), { x: 3, y: 5 });
    // A widget covering the whole frame leaves no slot.
    const full = [{ id: 'x', x: 0, y: 0, w: g.cols, h: g.minRows }];
    assert.equal(g.findFirstAvailablePos(1, 1, full), null, 'no slot in a full grid');
});
