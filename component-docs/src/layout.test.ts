import { test } from 'node:test';
import assert from 'node:assert';
import { docWidths } from './layout.ts';

test('a doc frame without variant previews stays at the minimum width', () => {
  assert.deepStrictEqual(docWidths([], false), { contentW: 512, docW: 560 }); // a single component, however wide
  assert.deepStrictEqual(docWidths([300, 1600], false), { contentW: 512, docW: 560 }); // a set with previews off
});

test('a doc frame with variant previews widens to the widest variant', () => {
  assert.deepStrictEqual(docWidths([300, 700], true), { contentW: 700, docW: 748 });
  assert.deepStrictEqual(docWidths([120, 300], true), { contentW: 512, docW: 560 });
});
