// Unit tests for the Fluid Matrix Engine (js/grid.js).
// Run: node --test tests/grid-engine.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GridEngine } from '../js/grid.js';

function setViewport(w, h) {
    globalThis.window = { innerWidth: w, innerHeight: h };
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

test('mobile density order: cell grows dense < compact < standard < spacious', () => {
    const g = new GridEngine();
    for (const w of [320, 360, 390, 430, 480]) {
        const cell = {};
        for (const d of ['dense', 'compact', 'standard', 'spacious']) {
            cell[d] = g.computeMetricsForDensity(d, w, 844, 16).cellSize;
        }
        assert.ok(cell.dense < cell.compact, `w=${w} dense<compact`);
        assert.ok(cell.compact < cell.standard, `w=${w} compact<standard`);
        assert.ok(cell.standard < cell.spacious, `w=${w} standard<spacious (Large must enlarge)`);
    }
});

test('mobile gap is never clamped and footprint never exceeds content width', () => {
    const g = new GridEngine();
    for (const w of [320, 360, 390, 430, 599]) {
        const availW = Math.max(280, w - 32);
        for (const d of ['dense', 'compact', 'standard', 'spacious']) {
            for (const gap of [4, 8, 16, 32]) {
                const m = g.computeMetricsForDensity(d, w, 844, gap);
                assert.equal(m.gap, gap, `w=${w} ${d} gap=${gap} must stay exact`);
                const fw = m.cols * m.cellSize + (m.cols - 1) * m.gap;
                assert.ok(fw <= availW, `w=${w} ${d} gap=${gap} footprint ${fw} <= ${availW}`);
            }
        }
    }
});

test('changing gap never changes column count (except physically impossible combos)', () => {
    const g = new GridEngine();
    for (const w of [360, 390, 480, 599]) {
        const availW = Math.max(280, w - 32);
        for (const d of ['dense', 'compact', 'standard', 'spacious']) {
            const base = g.computeMetricsForDensity(d, w, 844, 16).cols;
            for (const gap of [4, 8, 32]) {
                const cols = g.computeMetricsForDensity(d, w, 844, gap).cols;
                if (cols === base) continue;
                // Only allowed when keeping `base` columns at this gap is physically
                // impossible (cell would drop below the 32px absolute floor) — then a
                // virtual column is dropped instead of clamping the gap.
                const cellAtBase = Math.floor((availW - (base - 1) * gap) / base);
                assert.ok(cellAtBase < 32, `w=${w} ${d} gap=${gap}: cols ${base}->${cols} unjustified (cell would be ${cellAtBase})`);
            }
        }
    }
});

test('one screenful of rows fits the height budget (no fit-scale shrink needed)', () => {
    const g = new GridEngine();
    for (const [w, h] of [[320, 568], [360, 700], [390, 844], [430, 600]]) {
        const availH = Math.max(300, h - (h < 700 ? 70 : 90));
        for (const d of ['dense', 'compact', 'standard', 'spacious']) {
            const m = g.computeMetricsForDensity(d, w, h, 16);
            const gh = m.minRows * m.cellSize + (m.minRows - 1) * m.gap;
            assert.ok(gh <= availH, `${w}x${h} ${d}: gridH ${gh} <= availH ${availH}`);
        }
    }
});

// --- Layout resolution -----------------------------------------------------

test('density+gap round-trip restores the exact layout with no overlap/hidden', () => {
    for (const [W, H] of [[390, 844], [360, 800], [320, 700], [844, 390], [1280, 800]]) {
        setViewport(W, H);
        const g = new GridEngine();
        const ws = makeWidgets();
        g.setDensity('standard');
        g.updateMetrics('standard', 16);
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
        };

        for (const d of ['dense', 'compact', 'spacious', 'standard']) change(d, 16);
        for (const gap of [4, 8, 32, 16]) change('standard', gap);
        change('standard', 16);

        assert.equal(JSON.stringify(ws.map(w => [w.id, w.x, w.y, w.w, w.h])), before, `${W}x${H} exact round-trip`);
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
    // The search is bounded by the current row count: the default layout fills rows 0-5.
    assert.equal(g.findFirstAvailablePos(1, 1, ws), null, 'fully packed rows have no slot');
    // Freeing one cell makes exactly that slot available.
    const withHole = ws.filter(w => w.id !== 'i');
    assert.deepEqual(g.findFirstAvailablePos(1, 1, withHole), { x: 3, y: 5 });
    const full = [{ id: 'x', x: 0, y: 0, w: g.cols, h: 40 }];
    assert.equal(g.findFirstAvailablePos(1, 1, full), null, 'no slot in a full grid');
});
