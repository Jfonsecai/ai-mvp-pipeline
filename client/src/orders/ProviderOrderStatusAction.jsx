// US-030 - the status action of an order card on SCR-UX-017 (COMP-UX-020 provider variant).
// SCR-UX-017 itself (the provider's order list, IF-030) belongs to US-028; that screen renders this
// component on each card and owns the toast, the status-changed alert and the reload.
// The decisions (which step, which failure message) live in orderStatus.js, which has node tests.
import { useRef, useState } from 'react';
import { advanceFailure, advanceOrderStatus, providerOrderAction } from './orderStatus.js';

/**
 * @param {{
 *   order: { id: string, status: string, product: { name: string } },
 *   features?: string[],
 *   onAdvanced: (updated: object, toast: string) => void,
 *   onStatusChanged: (message: string) => void,
 *   onError: (message: string) => void,
 * }} props
 */
export default function ProviderOrderStatusAction({ order, features = [], onAdvanced, onStatusChanged, onError }) {
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const step = providerOrderAction(order, features);
  if (!step) return null;

  async function advance() {
    // aria-disabled, not disabled: a disabled button drops keyboard focus to <body>. The ref blocks a
    // second press before React re-renders.
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    let updated;
    try {
      updated = await advanceOrderStatus(order.id, step.target);
    } catch (error) {
      const failure = advanceFailure(error);
      if (failure.kind === 'status_changed') onStatusChanged(failure.message);
      else onError(failure.message);
      return;
    } finally {
      pending.current = false;
      setBusy(false);
    }
    onAdvanced(updated, step.toast);
  }

  // No confirmation dialog: each action is one step forward (SCR-UX-017 C, P04-ASM-019).
  return <button
    className="primary-button provider-order-status-action"
    type="button"
    onClick={() => void advance()}
    aria-disabled={busy || undefined}
    aria-label={`${step.label}: ${order.product.name}`}
  >{busy ? 'Actualizando…' : step.label}</button>;
}
