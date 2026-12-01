// Catalog card actions (COMP-UX-007): the tertiary "Eliminar" link-button must be as tall as the other controls
// (size-control-height, 44 px), not just one line of text (24 px, measured at 375 px in the US-015 validation).
// Source-level guard; the client has no browser test runner and the height was measured in a real browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read } from './helpers.js';

const css = read('client/src/design-system/global.css').replace(/\r\n/g, '\n');
const identityCss = read('client/src/design-system/identity.css').replace(/\r\n/g, '\n');

test('the link-buttons in the catalog card actions keep the control height', () => {
  const match = css.match(/\.catalog-item-actions \.link-button\s*\{([^}]*)\}/);
  assert.ok(match, 'missing rule .catalog-item-actions .link-button');
  assert.match(match[1], /min-height:\s*var\(--size-control-height\)/);
});

test('the "Eliminar" action uses the error color token', () => {
  const match = css.match(/\.danger-link\s*\{([^}]*)\}/);
  assert.ok(match, 'missing rule .danger-link');
  assert.match(match[1], /color:\s*var\(--color-error\)/);
});

test('catalog detail columns adapt to the card width', () => {
  assert.match(identityCss, /\.catalog-item \.catalog-details\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*9rem\),\s*1fr\)\)/);
});

test('catalog edit and delete actions share control sizing and alignment', () => {
  const match = identityCss.match(/\.catalog-item-actions > \.result-action\s*\{([^}]*)\}/);
  assert.ok(match, 'missing shared catalog action rule');
  assert.match(match[1], /min-height:\s*var\(--size-control-height\)/);
  assert.match(match[1], /align-items:\s*center/);
  assert.match(match[1], /padding:\s*var\(--spacing-2\)\s+var\(--spacing-4\)/);
});
