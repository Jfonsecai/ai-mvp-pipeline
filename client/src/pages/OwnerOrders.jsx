import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError, apiFetch } from '../api/client.js';
import { whatsappHref } from '../contactLinks.js';
import ConfirmCancelOrderDialog from '../orders/ConfirmCancelOrderDialog.jsx';

const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const statusLabels = { confirmed: 'Confirmado', in_delivery: 'En camino', closed: 'Entregado', cancelled: 'Cancelado' };

function OrderCard({ order, canCancel, onCancel }) {
  return <li className="order-list-item">
    <article className="owner-order-card" aria-labelledby={`order-${order.id}`}>
      <header className="owner-order-card-header">
        <div><h3 id={`order-${order.id}`} tabIndex={-1}>{order.product.name}</h3><p>Pedido del {date.format(new Date(order.placedAt))}</p></div>
        <span className={`owner-order-status owner-order-status-${order.status}`}>{statusLabels[order.status] ?? order.status}</span>
      </header>
      <dl className="owner-order-details">
        <div><dt>Cantidad</dt><dd>{order.quantity}</dd></div>
        <div><dt>Total</dt><dd>{money.format(order.totalCop)}</dd></div>
        <div><dt>Proveedor</dt><dd>{order.provider.name}</dd></div>
        <div><dt>Dirección de entrega</dt><dd>{order.deliveryAddress}</dd></div>
      </dl>
      <div className="owner-order-actions">
        <div className="owner-order-contact-actions">
          <Link className="button-link button-link-secondary" to={`/owner/providers/${encodeURIComponent(order.provider.id)}`} aria-label={`Ver perfil de ${order.provider.name}`}>Ver perfil</Link>
          {order.provider.contactPhone && <a className="button-link button-link-secondary" href={whatsappHref(order.provider.contactPhone)} target="_blank" rel="noopener noreferrer" aria-label={`Contactar a ${order.provider.name} por WhatsApp`}>WhatsApp <span aria-hidden="true">↗</span></a>}
        </div>
        {canCancel && order.status === 'confirmed' && <>
        <button className="button-secondary" type="button" data-cancel-order={order.id} onClick={() => onCancel(order)} aria-label={`Cancelar pedido: ${order.product.name}`}>Cancelar pedido</button>
        </>}
      </div>
    </article>
  </li>;
}

export default function OwnerOrders({ features = [] }) {
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [confirmOrder, setConfirmOrder] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelDialogError, setCancelDialogError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelToastVisible, setCancelToastVisible] = useState(false);
  // COMP-UX-022: when the dialog closes, focus returns to the button that opened it; if that button is gone
  // (the order moved on), it goes to the order's title so keyboard and screen-reader users keep their place.
  const [focusOrderId, setFocusOrderId] = useState(null);
  const focusAfterReload = useRef(null);
  const canCancel = features.includes('order_cancel_owner');
  const location = useLocation();
  const navigate = useNavigate();
  // US-027 (SCR-UX-015 C.3, P04-ASM-025): arriving right after placing an order shows the success toast once.
  const [placedToast, setPlacedToast] = useState(location.state?.orderPlaced === true);

  useEffect(() => {
    if (!placedToast) return undefined;
    navigate(location.pathname, { replace: true, state: null });
    const timer = window.setTimeout(() => setPlacedToast(false), 5000);
    return () => window.clearTimeout(timer);
  }, [placedToast]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    setState('loading');
    apiFetch('/api/owner/orders')
      .then((result) => {
        if (!active) return;
        setOrders(result.orders);
        setState('ready');
        if (focusAfterReload.current) { setFocusOrderId(focusAfterReload.current); focusAfterReload.current = null; }
      })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (!focusOrderId || confirmOrder || state === 'loading') return;
    const id = focusOrderId;
    const target = document.querySelector(`[data-cancel-order="${id}"]`) ?? document.getElementById(`order-${id}`);
    target?.focus();
    setFocusOrderId(null);
  }, [focusOrderId, confirmOrder, state]);

  function dismissDialog() {
    if (cancelBusy) return;
    if (confirmOrder) setFocusOrderId(confirmOrder.id);
    setConfirmOrder(null);
  }

  async function cancelOrder() {
    if (!confirmOrder) return;
    setCancelBusy(true);
    setCancelDialogError('');
    setCancelError('');
    try {
      const updated = await apiFetch(`/api/owner/orders/${encodeURIComponent(confirmOrder.id)}/cancel`, { method: 'POST' });
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
      setFocusOrderId(confirmOrder.id);
      setConfirmOrder(null);
      setCancelToastVisible(true);
      window.setTimeout(() => setCancelToastVisible(false), 3500);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'ORDER_STATUS_CHANGED') {
        focusAfterReload.current = confirmOrder.id; // the reload below unmounts the list, so focus waits for it
        setConfirmOrder(null);
        setCancelError('Este pedido cambió de estado. Actualizamos la información.');
        setAttempt((value) => value + 1);
      } else {
        setCancelDialogError('No pudimos cancelar el pedido. Revisa tu conexión e inténtalo de nuevo.');
      }
    } finally {
      setCancelBusy(false);
    }
  }

  const inProgress = useMemo(() => orders.filter((item) => ['confirmed', 'in_delivery'].includes(item.status)), [orders]);
  const finished = useMemo(() => orders.filter((item) => ['closed', 'cancelled'].includes(item.status)), [orders]);

  return <main className="page-shell owner-orders-page">
    <section className="owner-orders-content" aria-labelledby="owner-orders-title">
      <h1 id="owner-orders-title">Mis pedidos</h1>
      <p className="owner-orders-subtitle">El pago se acuerda directamente con el proveedor; VetCare no procesa pagos.</p>
      {placedToast && <div className="appointment-toast success-alert" role="status">Pedido realizado. El proveedor lo entregará en la dirección indicada.</div>}
      {cancelError && <div className="form-alert" role="alert">{cancelError}</div>}
      {state === 'loading' && <p role="status">Cargando tus pedidos…</p>}
      {state === 'error' && <div className="form-alert" role="alert">
        No pudimos cargar tus pedidos. Revisa tu conexión e inténtalo de nuevo.{' '}
        <button className="link-button" type="button" onClick={() => setAttempt((value) => value + 1)}>Reintentar</button>
      </div>}
      {state === 'ready' && orders.length === 0 && <section className="appointments-empty">
        <h2>Aún no tienes pedidos</h2>
        <p>Busca un producto para hacer tu primer pedido.</p>
        <Link className="button-link" to="/owner/home">Buscar productos</Link>
      </section>}
      {state === 'ready' && orders.length > 0 && <>
        {cancelToastVisible && <div className="appointment-toast success-alert" role="status">Pedido cancelado.</div>}
        <section className="owner-orders-group" aria-labelledby="owner-orders-current">
          <h2 id="owner-orders-current">En curso</h2>
          {inProgress.length > 0
            ? <ul className="owner-order-list">{inProgress.map((order) => <OrderCard key={order.id} order={order} canCancel={canCancel} onCancel={(selected) => { setCancelDialogError(''); setConfirmOrder(selected); }} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos en curso.</p>}
        </section>
        <section className="owner-orders-group" aria-labelledby="owner-orders-finished">
          <h2 id="owner-orders-finished">Finalizados</h2>
          {finished.length > 0
            ? <ul className="owner-order-list">{finished.map((order) => <OrderCard key={order.id} order={order} canCancel={false} onCancel={() => {}} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos finalizados.</p>}
        </section>
      </>}
      {confirmOrder && <ConfirmCancelOrderDialog order={confirmOrder} busy={cancelBusy} error={cancelDialogError} onConfirm={() => void cancelOrder()} onCancel={dismissDialog} />}
    </section>
  </main>;
}
