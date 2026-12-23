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
    const container = { style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
    globalThis.document = {
        getElementById: (id) => (id === 'grid-container' ? container : null),
        body: { setAttribute() {} }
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

test('mobile frame is fixed, fills the screen exactly and is centered on its content box', () => {
    const g = new GridEngine();
    for (const [w, h] of FRAME_SIZES) {
        const { frameW, frameH } = expectedFrame(w, h);
        for (const d of DENSITIES) {
            for (const gap of GAPS) {
                const m = g.computeMetricsForDensity(d, w, h, gap);
                assert.equal(m.frameW, frameW, `${w}x${h} ${d} gap${gap}: frameW`);
                assert.equal(m.frameH, frameH, `${w}x${h} ${d} gap${gap}: frameH`);
                assert.equal(m.gap, gap, `${w}x${h} ${d} gap${gap}: gap exact`);
                const fw = m.cols * m.cellW + (m.cols - 1) * m.gap;
                const fh = m.minRows * m.cellH + (m.minRows - 1) * m.gap;
                assert.ok(Math.abs(fw - frameW) < 0.02, `${w}x${h} ${d} gap${gap}: footprint width ${fw} == ${frameW}`);
                assert.ok(Math.abs(fh - frameH) < 0.02, `${w}x${h} ${d} gap${gap}: footprint height ${fh} == ${frameH}`);
                assert.ok(m.cellW > 0 && m.cellH > 0, 'cells stay positive');
            }
        }
    }
});

test('grid gap NEVER changes frame size, columns, rows or matrix shape', () => {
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
                // Same footprint width for every gap even when recomputed from cells.
                const fw = m.cols * m.cellW + (m.cols - 1) * m.gap;
                assert.ok(Math.abs(fw - base.frameW) < 0.02, `${w}x${h} ${d} gap${gap}: footprint width unchanged`);
                assert.ok(m.cellW < prevCellW, `${w}x${h} ${d}: larger gap shrinks cells (${gap})`);
                prevCellW = m.cellW;
            }
        }
    }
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

test('density+gap round-trip restores the exact layout with no overlap/hidden and fixed frame', () => {
    for (const [W, H] of [[390, 844], [360, 800], [320, 568], [844, 390], [1280, 800]]) {
        setViewport(W, H);
        const container = mockDom();
        const g = new GridEngine();
        const ws = makeWidgets();
        g.setDensity('standard');
        g.updateMetrics('standard', 16);
        const frameAtStart = { w: g.frameWidth, h: g.frameHeight };
        let curCols = g.cols;
        g.captureIdealLayouts(ws, curCols);
        const before = JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h]));

        const change = (density, gap) => {
            const oldCols = curCols;
            g.setDensity(density);
            g.updateMetrics(density, gap);
            g.resolveAllFinalOverlaps(ws, oldCols);
            curCols = g.cols;
            assertValidLayout(ws, g.cols, `${W}x${H} -> ${density}/gap${gap}`);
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
