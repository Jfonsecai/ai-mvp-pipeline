import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSignIn } from '../src/modules/identity/sign-up.js';

test('sign-in validator normalizes the email and requires only credentials', () => {
  assert.deepEqual(validateSignIn({ email: ' OWNER@Example.com ', password: 'password1' }), {
    value: { email: 'owner@example.com', password: 'password1' },
  });
  assert.deepEqual(validateSignIn({ email: 'bad', password: '', accountType: 'owner' }).fields, [
    { field: 'accountType', reason: 'NOT_ALLOWED' },
    { field: 'email', reason: 'INVALID_FORMAT' },
    { field: 'password', reason: 'REQUIRED' },
  ]);
  assert.deepEqual(validateSignIn({ email: 'a@example.com' }).fields, [
    { field: 'password', reason: 'REQUIRED' },
  ]);
  assert.deepEqual(validateSignIn({ email: 'a@example.com', password: 'password1', ignored: true }).fields, [
    { field: 'ignored', reason: 'NOT_ALLOWED' },
  ]);
});
