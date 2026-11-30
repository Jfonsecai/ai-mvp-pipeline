import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client.js';

const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });
const statusLabels = { confirmed: 'Confirmado', in_delivery: 'En camino', closed: 'Entregado', cancelled: 'Cancelado' };

function OrderCard({ order }) {
  return <li className="order-list-item">
    <article className="owner-order-card" aria-labelledby={`order-${order.id}`}>
      <header className="owner-order-card-header">
        <div><h3 id={`order-${order.id}`}>{order.product.name}</h3><p>Pedido del {date.format(new Date(order.placedAt))}</p></div>
        <span className={`owner-order-status owner-order-status-${order.status}`}>{statusLabels[order.status] ?? order.status}</span>
      </header>
      <dl className="owner-order-details">
        <div><dt>Cantidad</dt><dd>{order.quantity}</dd></div>
        <div><dt>Total</dt><dd>{money.format(order.totalCop)}</dd></div>
        <div><dt>Proveedor</dt><dd>{order.provider.name}</dd></div>
        <div><dt>Dirección de entrega</dt><dd>{order.deliveryAddress}</dd></div>
      </dl>
    </article>
  </li>;
}

export default function OwnerOrders() {
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState('loading');
    apiFetch('/api/owner/orders')
      .then((result) => { if (active) { setOrders(result.orders); setState('ready'); } })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [attempt]);

  const inProgress = useMemo(() => orders.filter((item) => ['confirmed', 'in_delivery'].includes(item.status)), [orders]);
  const finished = useMemo(() => orders.filter((item) => ['closed', 'cancelled'].includes(item.status)), [orders]);

  return <main className="page-shell owner-orders-page">
    <section className="owner-orders-content" aria-labelledby="owner-orders-title">
      <h1 id="owner-orders-title">Mis pedidos</h1>
      <p className="owner-orders-subtitle">El pago se acuerda directamente con el proveedor; VetCare no procesa pagos.</p>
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
        <section className="owner-orders-group" aria-labelledby="owner-orders-current">
          <h2 id="owner-orders-current">En curso</h2>
          {inProgress.length > 0
            ? <ul className="owner-order-list">{inProgress.map((order) => <OrderCard key={order.id} order={order} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos en curso.</p>}
        </section>
        <section className="owner-orders-group" aria-labelledby="owner-orders-finished">
          <h2 id="owner-orders-finished">Finalizados</h2>
          {finished.length > 0
            ? <ul className="owner-order-list">{finished.map((order) => <OrderCard key={order.id} order={order} />)}</ul>
            : <p className="owner-orders-empty-group">No tienes pedidos finalizados.</p>}
        </section>
      </>}
    </section>
  </main>;
}
