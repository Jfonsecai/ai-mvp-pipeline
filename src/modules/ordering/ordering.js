// COMP-012 Ordering — US-027 (IF-027/IF-028), US-029 (IF-029), US-031 (IF-032 owner cancel).
import { Router } from 'express';
import { Outcome } from '../../shared/outcomes.js';
import { isUuid } from '../../shared/ids.js';
import { withTransaction } from '../../shared/transaction.js';

const FIELDS = new Set(['productId', 'quantity', 'deliveryAddress']);
const invalid = (fields) => new Outcome('VALIDATION_FAILED', { fields });

export function validatePlaceOrder(input) {
  const fields = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { fields: [{ field: 'form', reason: 'REQUIRED' }] };
  for (const key of Object.keys(input)) if (!FIELDS.has(key)) fields.push({ field: key, reason: 'NOT_ALLOWED' });
  if (typeof input.productId !== 'string' || !isUuid(input.productId)) fields.push({ field: 'productId', reason: input.productId == null || input.productId === '' ? 'REQUIRED' : 'INVALID_FORMAT' });
  if (typeof input.quantity !== 'number' || !Number.isInteger(input.quantity)) fields.push({ field: 'quantity', reason: input.quantity == null ? 'REQUIRED' : 'INVALID_FORMAT' });
  else if (input.quantity < 1 || input.quantity > 99) fields.push({ field: 'quantity', reason: 'OUT_OF_RANGE' });
  let deliveryAddress;
  if (typeof input.deliveryAddress !== 'string') fields.push({ field: 'deliveryAddress', reason: input.deliveryAddress == null ? 'REQUIRED' : 'INVALID_FORMAT' });
  else {
    deliveryAddress = input.deliveryAddress.trim();
    if (!deliveryAddress) fields.push({ field: 'deliveryAddress', reason: 'REQUIRED' });
    else if ([...deliveryAddress].length > 300) fields.push({ field: 'deliveryAddress', reason: 'TOO_LONG' });
  }
  return fields.length ? { fields } : { value: { productId: input.productId.toLowerCase(), quantity: input.quantity, deliveryAddress } };
}

function order(row) {
  return {
    id: row.id,
    product: { id: row.product_id, name: row.product_name },
    provider: { id: row.provider_id, name: row.provider_name, type: row.provider_type },
    quantity: Number(row.quantity),
    unitPriceCop: Number(row.unit_price_cop),
    totalCop: Number(row.total_cop),
    deliveryAddress: row.delivery_address,
    status: row.status,
    placedAt: new Date(row.placed_at).toISOString(),
  };
}

export function createOrderingRouter({ db, guard, clock }) {
  const router = Router();
  router.get('/owner/orders', guard({ role: 'owner', feature: 'orders' }), async (req, res) => {
    const result = await db.query(
      `SELECT po.id, po.product_id, o.name AS product_name,
              po.provider_id, p.provider_type, p.public_name AS provider_name,
              po.quantity, po.unit_price_cop, po.total_cop, po.delivery_address,
              po.status, po.placed_at
         FROM product_order po
         JOIN offering o ON o.id = po.product_id AND o.provider_id = po.provider_id
         JOIN provider_profile p ON p.provider_id = po.provider_id
        WHERE po.owner_id = $1
        ORDER BY po.placed_at DESC, po.id DESC`,
      [req.session.accountId],
    );
    res.json({ orders: result.rows.map(order) });
  });

  router.get('/products/:productId/order-context', guard({ role: 'owner', feature: 'orders' }), async (req, res) => {
    if (!isUuid(req.params.productId)) throw new Outcome('NOT_FOUND');
    const result = await db.query(
      `SELECT o.id, o.name, o.species, o.price_cop, o.available, p.provider_id,
              p.provider_type, p.public_name AS provider_name
         FROM offering o JOIN provider_profile p ON p.provider_id = o.provider_id
        WHERE o.id = $1 AND o.kind = 'product' AND o.removed_at IS NULL`,
      [req.params.productId.toLowerCase()],
    );
    const row = result.rows[0];
    if (!row) throw new Outcome('NOT_FOUND');
    res.json({ product: { id: row.id, name: row.name, species: row.species, priceCop: Number(row.price_cop), available: row.available }, provider: { id: row.provider_id, name: row.provider_name, type: row.provider_type } });
  });

  router.post('/owner/orders', guard({ role: 'owner', feature: 'orders' }), async (req, res) => {
    const validation = validatePlaceOrder(req.body);
    if (validation.fields) throw invalid(validation.fields);
    const created = await withTransaction(db, async (client) => {
      const found = await client.query(
        `SELECT o.id, o.name, p.provider_id, o.price_cop, o.available, o.removed_at,
                p.provider_type, p.public_name AS provider_name
           FROM offering o JOIN provider_profile p ON p.provider_id = o.provider_id
          WHERE o.id = $1 AND o.kind = 'product' FOR SHARE OF o`,
        [validation.value.productId],
      );
      const product = found.rows[0];
      if (!product || product.removed_at || !product.available) throw new Outcome('PRODUCT_UNAVAILABLE');
      const result = await client.query(
        `INSERT INTO product_order (owner_id, product_id, provider_id, quantity, unit_price_cop, delivery_address)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, product_id, provider_id, quantity, unit_price_cop, total_cop, delivery_address, status, placed_at`,
        [req.session.accountId, product.id, product.provider_id, validation.value.quantity, product.price_cop, validation.value.deliveryAddress],
      );
      return order({ ...result.rows[0], product_name: product.name, provider_name: product.provider_name, provider_type: product.provider_type });
    });
    res.status(201).json(created);
  });

  router.post('/owner/orders/:orderId/cancel', guard({ role: 'owner', feature: 'order_cancel_owner' }), async (req, res) => {
    if (!isUuid(req.params.orderId)) throw new Outcome('NOT_FOUND');
    const cancelled = await withTransaction(db, async (client) => {
      const found = await client.query(
        `SELECT po.id, po.product_id, o.name AS product_name, po.provider_id,
                pp.provider_type, pp.public_name AS provider_name, po.quantity,
                po.unit_price_cop, po.total_cop, po.delivery_address, po.status, po.placed_at
           FROM product_order po
           JOIN offering o ON o.id = po.product_id AND o.provider_id = po.provider_id AND o.kind = 'product'
           JOIN provider_profile pp ON pp.provider_id = po.provider_id
          WHERE po.id = $1 AND po.owner_id = $2
          FOR UPDATE OF po`,
        [req.params.orderId.toLowerCase(), req.session.accountId],
      );
      const current = found.rows[0];
      if (!current) throw new Outcome('NOT_FOUND');
      if (current.status !== 'confirmed') throw new Outcome('ORDER_STATUS_CHANGED');

      const updated = await client.query(
        `UPDATE product_order
            SET status = 'cancelled', status_changed_at = $3
          WHERE id = $1 AND owner_id = $2 AND status = 'confirmed'
          RETURNING status`,
        [current.id, req.session.accountId, clock.now()],
      );
      if (!updated.rows.length) throw new Outcome('ORDER_STATUS_CHANGED');
      return order({ ...current, status: updated.rows[0].status });
    });
    res.json(cancelled);
  });

  return router;
}
