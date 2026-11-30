// ADR-013 / CR-012: tokens.css holds the 68 base tokens and must equal UX_SPEC (V2) section 4; global.css
// uses only those tokens. CR-012 as amended on 2026-11-29 (ARCHITECTURE_V4 §19.1): identity.css, the V4
// visual layer, may use raw values, but its palette (`--vc-*` in :root) must equal the table in UX_SPEC_V4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UX_SPEC_PATH, read } from './helpers.js';

function specTokens() {
  const section = read(UX_SPEC_PATH).replace(/\r\n/g, '\n');
  const body = section.slice(section.indexOf('## 4. Design Tokens'), section.indexOf('## 5. Shared Component Library'));
  const tokens = new Map();
  for (const match of body.matchAll(/^\| `([a-z0-9-]+)` \| (.+?) \| .+ \|$/gm)) {
    tokens.set(match[1], match[2].replace(/\s*\(\d+px\)$/, ''));
  }
  return tokens;
}

function cssTokens() {
  const css = read('client/src/design-system/tokens.css');
  return new Map([...css.matchAll(/^\s+--([a-z0-9-]+): (.+);$/gm)].map((m) => [m[1], m[2]]));
}

test('tokens.css defines exactly the 68 tokens of UX_SPEC section 4, with the same values', () => {
  const spec = specTokens();
  const css = cssTokens();
  assert.equal(spec.size, 68);
  assert.deepEqual([...css.keys()].sort(), [...spec.keys()].sort());
  for (const [name, value] of spec) assert.equal(css.get(name), value, `token ${name}`);
});

test('base styles use only tokens (no raw colors or sizes) - CR-012', () => {
  const global = read('client/src/design-system/global.css');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(global), 'no hex colors');
  const declarations = global
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@media[^{]+\{/g, '');
  assert.ok(!/\b\d+(\.\d+)?(px|rem|em)\b/.test(declarations), 'no raw lengths outside media-query breakpoints');
});

test('identity.css palette equals the UX_SPEC_V4 table - CR-012 as amended 2026-11-29', () => {
  const spec = read('artifacts/04_ux/UX_SPEC_V4.md').replace(/\r\n/g, '\n');
  const start = spec.indexOf('## Decisión 2026-11-29 — tokens y capa visual (CR-012)');
  assert.ok(start >= 0, 'UX_SPEC_V4 section present');
  const end = spec.indexOf('\n## ', start + 1);
  const section = spec.slice(start, end === -1 ? undefined : end);
  const documented = new Map([...section.matchAll(/^\| `--(vc-[a-z0-9-]+)` \| `([^`]+)` \|/gm)].map((m) => [m[1], m[2]]));
  const root = read('client/src/design-system/identity.css').match(/:root\s*\{([^}]*)\}/)[1];
  const defined = new Map([...root.matchAll(/--(vc-[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  assert.equal(documented.size, 16);
  assert.deepEqual([...defined.keys()].sort(), [...documented.keys()].sort());
  for (const [name, value] of documented) assert.equal(defined.get(name).toLowerCase(), value.toLowerCase(), `--${name}`);
});

test('identity.css only references custom properties that are defined', () => {
  const identity = read('client/src/design-system/identity.css');
  const defined = new Set([...`${read('client/src/design-system/tokens.css')}\n${identity}`.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const undefinedRefs = [...new Set([...identity.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]))].filter((name) => !defined.has(name));
  assert.deepEqual(undefinedRefs, []);
});
