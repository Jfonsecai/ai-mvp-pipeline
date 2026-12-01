import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whatsappHref } from '../client/src/contactLinks.js';

test('whatsappHref normalizes Colombian contact numbers', () => {
  assert.equal(whatsappHref('300 123 4567'), 'https://wa.me/573001234567');
  assert.equal(whatsappHref('+57 300 123 4567'), 'https://wa.me/573001234567');
});
