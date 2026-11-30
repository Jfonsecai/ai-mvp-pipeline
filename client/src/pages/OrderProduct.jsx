import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch, ApiError } from '../api/client.js';

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

export default function OrderProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [context, setContext] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch(`/api/products/${productId}/order-context`).then((data) => {
      if (active) setContext(data);
    }).catch(() => {
      if (active) setError('No encontramos este producto o los pedidos no están disponibles.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 99) { setError('Ingresa una cantidad entre 1 y 99.'); return; }
    if (!address.trim()) { setError('La dirección de entrega es obligatoria.'); return; }
    setSaving(true);
    try {
      await apiFetch('/api/owner/orders', { method: 'POST', body: { productId, quantity: count, deliveryAddress: address } });
      navigate('/owner/home', { replace: true, state: { orderPlaced: true } });
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'PRODUCT_UNAVAILABLE') setError('Este producto ya no está disponible.');
      else if (cause instanceof ApiError && cause.code === 'VALIDATION_FAILED') setError('Revisa la cantidad y la dirección de entrega.');
      else setError('No pudimos registrar el pedido. Inténtalo de nuevo.');
    } finally { setSaving(false); }
  }

  if (loading) return <main className="page-shell"><p role="status">Cargando producto…</p></main>;
  if (!context) return <main className="page-shell"><section className="form-card"><h1>No disponible</h1><p role="alert">{error}</p><Link className="button-link" to="/owner/home">Volver a buscar</Link></section></main>;
  const total = Number(quantity) * context.product.priceCop;
  return <main className="page-shell">
    <section className="form-card" aria-labelledby="order-title">
      <Link to="/owner/home">← Volver a buscar</Link>
      <h1 id="order-title">Pedir producto</h1>
      <h2>{context.product.name}</h2>
      <p>{context.provider.name} · {cop.format(context.product.priceCop)} por unidad</p>
      {!context.product.available && <div className="warning-alert" role="status">Este producto no está disponible para pedidos.</div>}
      <form onSubmit={submit} noValidate>
        <label className="field-label" htmlFor="order-quantity">Cantidad (1 a 99)</label>
        <input id="order-quantity" type="number" min="1" max="99" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} disabled={!context.product.available} />
        <label className="field-label" htmlFor="delivery-address">Dirección de entrega</label>
        <input id="delivery-address" type="text" maxLength="300" autoComplete="street-address" required value={address} onChange={(event) => setAddress(event.target.value)} disabled={!context.product.available} />
        <p aria-live="polite"><strong>Total: {Number.isInteger(total) ? cop.format(total) : '—'}</strong></p>
        <p>El pago se coordina directamente con el proveedor.</p>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <button className="primary-button" type="submit" disabled={saving || !context.product.available}>{saving ? 'Registrando…' : 'Confirmar pedido'}</button>
      </form>
    </section>
  </main>;
}
