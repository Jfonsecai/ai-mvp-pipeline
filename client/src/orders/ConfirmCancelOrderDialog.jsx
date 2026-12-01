import { useEffect, useRef } from 'react';

export default function ConfirmCancelOrderDialog({ order, busy, error, onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return <dialog
    className="confirm-dialog"
    ref={dialogRef}
    aria-labelledby="cancel-order-title"
    aria-describedby="cancel-order-description"
    onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}
    onClick={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}
  >
    <h2 id="cancel-order-title">¿Cancelar este pedido?</h2>
    <p id="cancel-order-description"><strong>{order.product.name}</strong>. El pedido quedará cancelado y no se podrá reactivar.</p>
    {error && <div className="form-alert" role="alert">{error}</div>}
    <div className="confirm-actions">
      <button className="button-secondary" type="button" onClick={onCancel} disabled={busy} autoFocus>No, volver</button>
      <button className="danger-button" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Cancelando…' : 'Sí, cancelar pedido'}</button>
    </div>
  </dialog>;
}
