// Unit tests for the search dropdown keyboard placement (widgets/search.js).
// Run: node --test tests/search-placement.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeDropdownPlacement } from '../widgets/search.js';

test('keyboard open: flips upward when below cannot fit the full visible set', () => {
    const res = computeDropdownPlacement({
        rectTop: 300,
        rectBottom: 348,
        vpTop: 0,
        vpHeight: 430,
        itemCount: 15,
        hasFooter: true,
        isLifted: true,
        keyboardOpen: true,
        isFocusedMobile: true
    });
    assert.equal(res.openUpward, true);
    assert.ok(res.maxHeight <= 292, 'menu stays inside visible viewport (minus edge gap)');
    assert.ok(res.maxHeight >= 72);
});

test('keyboard open: stays below when the full visible set fits', () => {
    const res = computeDropdownPlacement({
        rectTop: 80,
        rectBottom: 128,
        vpTop: 0,
        vpHeight: 430,
        itemCount: 6,
        hasFooter: false,
        isLifted: false,
        keyboardOpen: true,
        isFocusedMobile: true
    });
    assert.equal(res.openUpward, false);
    assert.ok(res.maxHeight <= 294, 'menu height leaves room for the form gap');
});

test('no keyboard: keeps at least five rows usable below before flipping', () => {
    const res = computeDropdownPlacement({
        rectTop: 300,
        rectBottom: 348,
        vpTop: 0,
        vpHeight: 800,
        itemCount: 6,
        hasFooter: false,
        isLifted: false,
        keyboardOpen: false,
        isFocusedMobile: false
    });
    assert.equal(res.openUpward, false);
});
