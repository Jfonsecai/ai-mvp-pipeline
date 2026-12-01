// SCR-UX-017 Pedidos (provider) — US-028 (IF-030; AC-072, AC-073), with the US-030 status action
// (IF-031) on each card. UX_SPEC_V2 §SCR-UX-017, COMP-UX-020 provider variant; V4 visual layer (UX_SPEC_V5 §8.6).
// "Cancelar pedido" on this screen is US-032 and is not rendered here.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import ProviderOrderStatusAction from '../orders/ProviderOrderStatusAction.jsx';
import { ORDER_STATUS_LABELS, providerOrderAction } from '../orders/orderStatus.js';

const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const IN_PROGRESS = ['confirmed', 'in_delivery'];

function ProviderOrderCard({ order, features, onAdvanced, onStatusChanged, onError }) {
  return <li className="order-list-item">
    <article className="owner-order-card" aria-labelledby={`order-${order.id}`}>
      <header className="owner-order-card-header">
        <div><h3 id={`order-${order.id}`}>{order.product.name}</h3><p>Pedido del {date.format(new Date(order.placedAt))}</p></div>
        <span className={`owner-order-status owner-order-status-${order.status}`}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
      </header>
      <dl className="owner-order-details">
        <div><dt>Cantidad</dt><dd>{order.quantity}</dd></div>
        <div><dt>Total</dt><dd>{money.format(order.totalCop)}</dd></div>
        <div><dt>Dueño</dt><dd>{order.ownerName}</dd></div>
        <div><dt>Dirección de entrega</dt><dd>{order.deliveryAddress}</dd></div>
      </dl>
      {providerOrderAction(order, features) && <div className="owner-order-actions provider-order-actions">
        <ProviderOrderStatusAction order={order} features={features} onAdvanced={onAdvanced} onStatusChanged={onStatusChanged} onError={onError} />
      </div>}
    </article>
  </li>;
}

export default function ProviderOrders({ features = [] }) {
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [alert, setAlert] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(0);

  useEffect(() => {
    let active = true;
    setState('loading');
    apiFetch('/api/provider/orders')
      .then((result) => { if (active) { setOrders(result.orders); setState('ready'); } })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const onAdvanced = (updated, message) => {
    setAlert('');
    setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3500);
  };
  // COMP-UX-020: the status already changed (for example the owner cancelled) → alert and reload.
  const onStatusChanged = (message) => { setToast(''); setAlert(message); setAttempt((value) => value + 1); };
  const onError = (message) => { setToast(''); setAlert(message); };

  const inProgress = useMemo(() => orders.filter((item) => IN_PROGRESS.includes(item.status)), [orders]);
  const finished = useMemo(() => orders.filter((item) => !IN_PROGRESS.includes(item.status)), [orders]);
  const cardProps = { features, onAdvanced, onStatusChanged, onError };

  return <main className="page-shell owner-orders-page provider-orders-page">
    <section className="owner-orders-content" aria-labelledby="provider-orders-title">
      <h1 id="provider-orders-title">Pedidos</h1>
      <p className="owner-orders-subtitle">Entrega los productos por tu cuenta y actualiza el estado aquí.</p>
      {alert && <div className="form-alert" role="alert">{alert}</div>}
      {toast && <div className="appointment-toast success-alert" role="status">{toast}</div>}
      {state === 'loading' && <p role="status">Cargando pedidos…</p>}
      {state === 'error' && <div className="form-alert" role="alert">
        No pudimos cargar los pedidos. Revisa tu conexión e inténtalo de nuevo.{' '}
        <button className="link-button" type="button" onClick={() => setAttempt((value) => value + 1)}>Reintentar</button>
      </div>}
      {state === 'ready' && orders.length === 0 && <section className="appointments-empty">
        <h2>Aún no tienes pedidos</h2>
        <p>Cuando un dueño de mascota pida uno de tus productos, aparecerá aquí.</p>
        <Link className="button-link" to="/provider/catalog">Ir al catálogo</Link>
      </section>}
      {state === 'ready' && orders.length > 0 && <>
        <section className="owner-orders-group" aria-labelledby="provider-orders-current">
          <h2 id="provider-orders-current">En curso</h2>
          {inProgress.length > 0
            ? <ul className="owner-order-list">{inProgress.map((order) => <ProviderOrderCard key={order.id} order={order} {...cardProps} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos en curso.</p>}
        </section>
        <section className="owner-orders-group" aria-labelledby="provider-orders-finished">
          <h2 id="provider-orders-finished">Finalizados</h2>
          {finished.length > 0
            ? <ul className="owner-order-list">{finished.map((order) => <ProviderOrderCard key={order.id} order={order} {...cardProps} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos finalizados.</p>}
        </section>
      </>}
    </section>
  </main>;
}
