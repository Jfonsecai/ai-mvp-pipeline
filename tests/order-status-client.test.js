// US-030 — client status steps for SCR-UX-017 (client/src/orders/orderStatus.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceFailure,
  advanceOrderStatus,
  cancelOrderFailure,
  cancelProviderOrder,
  nextOrderStep,
  ORDER_CANCELLED_MESSAGE,
  ORDER_STATUS_LABELS,
  providerOrderAction,
  providerOrderCanCancel,
} from '../client/src/orders/orderStatus.js';
import { ApiError } from '../client/src/api/client.js';

test('US-030 the client offers only the next forward step (AC-094, EDGE-023, EDGE-026)', () => {
  assert.deepEqual({ ...nextOrderStep('confirmed') }, { target: 'in_delivery', label: 'Marcar como despachado', toast: 'Pedido marcado como despachado.' });
  assert.deepEqual({ ...nextOrderStep('in_delivery') }, { target: 'closed', label: 'Marcar como entregado', toast: 'Pedido marcado como entregado.' });
  for (const status of ['closed', 'cancelled', 'unknown', 'toString', '__proto__', undefined]) assert.equal(nextOrderStep(status), null, String(status));
});

test('US-030 status labels follow UX_SPEC_V2 (BR-023, P04-ASM-018)', () => {
  assert.deepEqual({ ...ORDER_STATUS_LABELS }, { confirmed: 'Confirmado', in_delivery: 'En camino', closed: 'Entregado', cancelled: 'Cancelado' });
});

test('US-030 advanceOrderStatus sends PUT IF-031 with the target status', async () => {
  let seen;
  const updated = await advanceOrderStatus('a/b', 'closed', {
    fetchImpl: async (path, init) => { seen = { path, init }; return { ok: true, status: 200, json: async () => ({ id: 'x', status: 'closed' }) }; },
  });
  assert.deepEqual(updated, { id: 'x', status: 'closed' });
  assert.equal(seen.path, '/api/provider/orders/a%2Fb/status');
  assert.equal(seen.init.method, 'PUT');
  assert.equal(seen.init.body, JSON.stringify({ status: 'closed' }));
});

test('US-030 advanceOrderStatus surfaces ORDER_STATUS_CHANGED as an ApiError', async () => {
  await assert.rejects(
    advanceOrderStatus('x', 'in_delivery', { fetchImpl: async () => ({ ok: false, status: 409, json: async () => ({ code: 'ORDER_STATUS_CHANGED' }) }) }),
    (error) => error instanceof ApiError && error.code === 'ORDER_STATUS_CHANGED' && error.status === 409,
  );
});

test('US-030 the card offers the action only with the order_status switch on (ADR-017)', () => {
  const order = { id: 'x', status: 'confirmed', product: { name: 'Arena' } };
  assert.equal(providerOrderAction(order, []), null);
  assert.equal(providerOrderAction(order, ['orders']), null);
  assert.equal(providerOrderAction(order, ['orders', 'order_status']).target, 'in_delivery');
  assert.equal(providerOrderAction({ ...order, status: 'in_delivery' }, ['order_status']).target, 'closed');
  assert.equal(providerOrderAction({ ...order, status: 'cancelled' }, ['order_status']), null);
  assert.equal(providerOrderAction(order), null);
});

test('US-030 a failed advance reports the status-changed alert or MSG-NET (COMP-UX-020)', () => {
  assert.deepEqual(advanceFailure(new ApiError('ORDER_STATUS_CHANGED', 409)), { kind: 'status_changed', message: 'Este pedido cambió de estado. Actualizamos la información.' });
  for (const error of [new ApiError('UNEXPECTED', 0), new ApiError('NOT_FOUND', 404), new Error('ORDER_STATUS_CHANGED'), { code: 'ORDER_STATUS_CHANGED' }]) {
    assert.deepEqual(advanceFailure(error), { kind: 'error', message: 'No pudimos actualizar el pedido. Revisa tu conexión e inténtalo de nuevo.' });
  }
});

test('US-032 the card allows cancellation only for confirmed orders with its feature switch', () => {
  const order = { id: 'x', status: 'confirmed', product: { name: 'Arena' } };
  assert.equal(providerOrderCanCancel(order, []), false);
  assert.equal(providerOrderCanCancel(order, ['orders']), false);
  assert.equal(providerOrderCanCancel(order, ['order_cancel_provider']), true);
  for (const status of ['in_delivery', 'closed', 'cancelled']) {
    assert.equal(providerOrderCanCancel({ ...order, status }, ['order_cancel_provider']), false, status);
  }
});

test('US-032 cancelProviderOrder sends POST IF-032 and returns the cancelled order', async () => {
  let seen;
  const updated = await cancelProviderOrder('a/b', {
    fetchImpl: async (path, init) => { seen = { path, init }; return { ok: true, status: 200, json: async () => ({ id: 'x', status: 'cancelled' }) }; },
  });
  assert.deepEqual(updated, { id: 'x', status: 'cancelled' });
  assert.equal(seen.path, '/api/provider/orders/a%2Fb/cancel');
  assert.equal(seen.init.method, 'POST');
  assert.equal(seen.init.body, undefined);
  assert.equal(ORDER_CANCELLED_MESSAGE, 'Pedido cancelado.');
});

test('US-032 cancelProviderOrder surfaces ORDER_STATUS_CHANGED and uses the COMP-UX-020 failure copy', async () => {
  await assert.rejects(
    cancelProviderOrder('x', { fetchImpl: async () => ({ ok: false, status: 409, json: async () => ({ code: 'ORDER_STATUS_CHANGED' }) }) }),
    (error) => error instanceof ApiError && error.code === 'ORDER_STATUS_CHANGED' && error.status === 409,
  );
  assert.deepEqual(cancelOrderFailure(new ApiError('ORDER_STATUS_CHANGED', 409)), {
    kind: 'status_changed',
    message: 'Este pedido cambió de estado. Actualizamos la información.',
  });
  assert.deepEqual(cancelOrderFailure(new ApiError('UNEXPECTED', 500)), {
    kind: 'error',
    message: 'No pudimos cancelar el pedido. Revisa tu conexión e inténtalo de nuevo.',
  });
});
