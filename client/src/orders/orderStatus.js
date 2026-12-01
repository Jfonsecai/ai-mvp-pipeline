// US-030 (FR-035, BR-023) - provider order status steps for SCR-UX-017 (COMP-UX-020 provider variant).
// The client offers only the next forward step, so moving back or skipping a status is impossible
// through the controls (AC-094, EDGE-023); the backend enforces the same rule (IF-031).
import { ApiError, apiFetch } from '../api/client.js';

export const ORDER_STATUS_LABELS = Object.freeze({
  confirmed: 'Confirmado',
  in_delivery: 'En camino',
  closed: 'Entregado',
  cancelled: 'Cancelado',
});

const NEXT_STEPS = Object.freeze({
  confirmed: Object.freeze({ target: 'in_delivery', label: 'Marcar como despachado', toast: 'Pedido marcado como despachado.' }),
  in_delivery: Object.freeze({ target: 'closed', label: 'Marcar como entregado', toast: 'Pedido marcado como entregado.' }),
});

/** The single forward step for an order status, or null for Entregado/Cancelado (AC-099, EDGE-026). */
export function nextOrderStep(status) {
  return Object.hasOwn(NEXT_STEPS, status) ? NEXT_STEPS[status] : null;
}

/** The step the card offers: only with the `order_status` switch on (ADR-017) and a next step. */
export function providerOrderAction(order, features = []) {
  return features.includes('order_status') ? nextOrderStep(order?.status) : null;
}

export const ORDER_STATUS_CHANGED_MESSAGE = 'Este pedido cambió de estado. Actualizamos la información.';
export const ORDER_STATUS_ERROR_MESSAGE = 'No pudimos actualizar el pedido. Revisa tu conexión e inténtalo de nuevo.';

/** Maps a failed IF-031 call to what the card reports: the COMP-UX-020 status-changed alert or MSG-NET. */
export function advanceFailure(error) {
  return error instanceof ApiError && error.code === 'ORDER_STATUS_CHANGED'
    ? { kind: 'status_changed', message: ORDER_STATUS_CHANGED_MESSAGE }
    : { kind: 'error', message: ORDER_STATUS_ERROR_MESSAGE };
}

/** IF-031: PUT /api/provider/orders/{orderId}/status. Resolves with the updated ProviderOrder. */
export function advanceOrderStatus(orderId, target, { fetchImpl } = {}) {
  return apiFetch(`/api/provider/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PUT',
    body: { status: target },
    ...(fetchImpl ? { fetchImpl } : {}),
  });
}
