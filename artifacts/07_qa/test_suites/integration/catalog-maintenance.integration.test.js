// P07.1 (iteration 2) — Updating and removing services and products (US-011, US-012, US-014,
// US-015), black-box over HTTP with the real application and PostgreSQL. Expected behavior comes
// from REQUIREMENTS_V4.md v4.3 (AC-030 to AC-037, AC-083, AC-085; BR-006, BR-007, BR-030, BR-034,
// BR-035; EDGE-012, EDGE-019) and API_SPEC_V2.yaml (IF-036, IF-037; P04-ASM-036).
//
// Fixed clock: Monday 2026-10-12 10:00 Bogota. Test ids: TEST-CM-nnn.
import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, DEFAULT_NOW, SKIP } from '../support/harness.js';

let h;
before(async () => {
  if (!SKIP) h = await createHarness({ config: { SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' } });
});
after(async () => { if (h) await h.close(); });
beforeEach(() => { if (h) h.clock.set(DEFAULT_NOW); });

const BOGOTA = (date, hour) => `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`;
const fieldsOf = (response) => (response.body?.fields ?? []).map((entry) => entry.field).sort();
const updateService = (provider, id, body) => h.request('PUT', `/api/provider/services/${id}`, { session: provider, body });
const updateProduct = (provider, id, body) => h.request('PUT', `/api/provider/products/${id}`, { session: provider, body });
const remove = (provider, id) => h.request('DELETE', `/api/provider/offerings/${id}`, { session: provider });

/** Where an offering is visible: own catalog, public profile and search (AC-030, AC-032, AC-035, AC-037). */
async function visibility(provider, owner, { id, kind }, query) {
  const list = kind === 'service' ? 'services' : 'products';
  const catalog = (await h.request('GET', '/api/provider/offerings', { session: provider })).body[list];
  const profile = (await h.request('GET', `/api/providers/${provider.id}`, { session: owner })).body[list];
  const search = (await h.request('GET', `/api/search?q=${encodeURIComponent(query)}`, { session: owner })).body.results;
  return {
    catalog: catalog.find((o) => o.id === id),
    profile: profile.find((o) => o.id === id),
    search: search.find((o) => o.id === id),
  };
}

describe('US-011 update a service (AC-030, AC-031; BR-006, BR-007)', { skip: SKIP }, () => {
  test('TEST-CM-001 AC-030: new name, price, species and modality appear in the catalog, on the profile and in search', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner = await h.signUpOwner();
    const service = await h.publishService(clinic, { name: 'Baño básico', priceCop: 30000, species: 'dog', modality: 'clinic' });
    const response = await updateService(clinic, service.id, { name: 'Baño medicado', priceCop: 42000, species: 'cat', modality: 'both' });
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.id, service.id);
    assert.deepEqual([response.body.name, response.body.priceCop, response.body.species, response.body.modality], ['Baño medicado', 42000, 'cat', 'both']);

    const seen = await visibility(clinic, owner, { id: service.id, kind: 'service' }, 'medicado');
    for (const [where, item] of Object.entries(seen)) {
      assert.ok(item, `${where} shows the service`);
      assert.equal(item.name, 'Baño medicado', where);
      assert.equal(item.priceCop, 42000, where);
    }
    assert.equal(seen.search.species, 'cat');
    assert.equal(seen.search.modality, 'both');
    const old = (await h.request('GET', '/api/search?q=b%C3%A1sico', { session: owner })).body.results;
    assert.equal(old.some((r) => r.id === service.id), false, 'the old name is no longer found');
  });

  test('TEST-CM-002 BR-006 BR-007: the same validation as publishing applies; a refused update changes nothing', async () => {
    const clinic = await h.setupProvider('clinic');
    const vet = await h.setupProvider('independent');
    const clinicService = await h.publishService(clinic, { name: 'Consulta', priceCop: 50000, species: 'dog', modality: 'clinic' });
    const vetService = await h.publishService(vet, { name: 'Visita', priceCop: 70000, species: 'dog' });
    const base = { name: 'Consulta', priceCop: 50000, species: 'dog', modality: 'clinic' };
    const cases = [
      ['no species', { ...base, species: undefined }, 'species'],
      ['two species', { ...base, species: 'both' }, 'species'],
      ['no price', { ...base, priceCop: undefined }, 'priceCop'],
      ['zero price', { ...base, priceCop: 0 }, 'priceCop'],
      ['empty name', { ...base, name: '  ' }, 'name'],
      ['clinic without modality', { ...base, modality: undefined }, 'modality'],
      ['unknown modality', { ...base, modality: 'online' }, 'modality'],
    ];
    for (const [label, body, field] of cases) {
      const response = await updateService(clinic, clinicService.id, body);
      assert.equal(response.status, 422, label);
      assert.ok(fieldsOf(response).includes(field), `${label}: ${response.text}`);
    }
    const atClinic = await updateService(vet, vetService.id, { name: 'Visita', priceCop: 70000, species: 'dog', modality: 'clinic' });
    assert.equal(atClinic.status, 422, 'an independent veterinarian offers services only at home (BR-007, AC-107)');
    const catalog = (await h.request('GET', '/api/provider/offerings', { session: clinic })).body.services;
    assert.deepEqual(catalog.map((s) => [s.name, s.priceCop, s.species, s.modality]), [['Consulta', 50000, 'dog', 'clinic']]);
  });

  test('TEST-CM-003 AC-031: a provider cannot change another provider\'s service, a product, or a removed service', async () => {
    const mine = await h.setupProvider('clinic');
    const theirs = await h.setupProvider('clinic');
    const theirService = await h.publishService(theirs, { name: 'Ajena' });
    const myProduct = await h.publishProduct(mine, { name: 'Producto propio' });
    const myRemoved = await h.publishService(mine, { name: 'Retirado' });
    await remove(mine, myRemoved.id);
    const body = { name: 'Hackeado', priceCop: 1000, species: 'dog', modality: 'clinic' };
    for (const id of [theirService.id, myProduct.id, myRemoved.id, '00000000-0000-4000-8000-000000000000']) {
      const response = await updateService(mine, id, body);
      assert.equal(response.status, 404, id);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
    const theirCatalog = (await h.request('GET', '/api/provider/offerings', { session: theirs })).body.services;
    assert.equal(theirCatalog[0].name, 'Ajena');
  });

  test('TEST-CM-004 P04-ASM-036: updating a service leaves its booked appointments scheduled at the same time', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner = await h.signUpOwner();
    const service = await h.publishService(clinic, { modality: 'clinic' });
    const booked = await h.book(owner, { serviceId: service.id, petId: owner.petId, startsAt: BOGOTA('2026-10-13', 9) });
    assert.equal(booked.status, 201, booked.text);
    await updateService(clinic, service.id, { name: 'Consulta renovada', priceCop: 65000, species: 'dog', modality: 'both' });
    const list = (await h.request('GET', '/api/owner/appointments', { session: owner })).body.appointments;
    const appointment = list.find((a) => a.id === booked.body.id);
    assert.equal(appointment.status, 'scheduled');
    assert.equal(appointment.startsAt, BOGOTA('2026-10-13', 9));
    assert.equal(appointment.modality, 'clinic');
  });
});

describe('US-012 remove a service (AC-032, AC-083; BR-034, BR-035; EDGE-012)', { skip: SKIP }, () => {
  test('TEST-CM-010 AC-032: a removed service disappears from the catalog, the profile and search, and cannot be booked', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner = await h.signUpOwner();
    const service = await h.publishService(clinic, { name: 'Desparasitación interna' });
    const removed = await remove(clinic, service.id);
    assert.equal(removed.status, 200, removed.text);
    assert.deepEqual(removed.body, { removed: true, cancelledAppointments: 0 });
    assert.deepEqual(await visibility(clinic, owner, { id: service.id, kind: 'service' }, 'desparasitación'), { catalog: undefined, profile: undefined, search: undefined });

    const ctx = await h.context(owner, service.id);
    assert.equal(ctx.status, 404, 'no booking context for a removed service');
    const book = await h.book(owner, { serviceId: service.id, petId: owner.petId, startsAt: BOGOTA('2026-10-13', 9) });
    assert.equal(book.status, 404, book.text);
    assert.equal((await remove(clinic, service.id)).status, 404, 'removing twice is NOT_FOUND');
  });

  test('TEST-CM-011 AC-083 BR-034 BR-035 EDGE-012: upcoming appointments of the removed service are cancelled and shown cancelled to both; past ones and other services are kept', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner1 = await h.signUpOwner();
    const owner2 = await h.signUpOwner();
    const service = await h.publishService(clinic, { name: 'Que se retira' });
    const otherService = await h.publishService(clinic, { name: 'Que se queda' });
    const past = await h.book(owner1, { serviceId: service.id, petId: owner1.petId, startsAt: BOGOTA('2026-10-12', 11) });
    const up1 = await h.book(owner1, { serviceId: service.id, petId: owner1.petId, startsAt: BOGOTA('2026-10-13', 9) });
    const up2 = await h.book(owner2, { serviceId: service.id, petId: owner2.petId, startsAt: BOGOTA('2026-10-14', 9) });
    const other = await h.book(owner2, { serviceId: otherService.id, petId: owner2.petId, startsAt: BOGOTA('2026-10-14', 10) });
    for (const r of [past, up1, up2, other]) assert.equal(r.status, 201, r.text);

    h.clock.set('2026-10-12T17:00:00Z'); // 12:00 Bogota: the 11:00 appointment has taken place
    const removed = await remove(clinic, service.id);
    assert.deepEqual(removed.body, { removed: true, cancelledAppointments: 2 });

    const status = async (session, path, id) => (await h.request('GET', path, { session })).body.appointments.find((a) => a.id === id)?.status;
    assert.equal(await status(owner1, '/api/owner/appointments', up1.body.id), 'cancelled');
    assert.equal(await status(owner2, '/api/owner/appointments', up2.body.id), 'cancelled');
    assert.equal(await status(owner1, '/api/owner/appointments', past.body.id), 'scheduled');
    assert.equal(await status(owner2, '/api/owner/appointments', other.body.id), 'scheduled');
    for (const id of [up1.body.id, up2.body.id]) assert.equal(await status(clinic, '/api/provider/appointments', id), 'cancelled');
    const ownerView = (await h.request('GET', '/api/owner/appointments', { session: owner1 })).body.appointments.find((a) => a.id === up1.body.id);
    assert.equal(ownerView.service.name, 'Que se retira', 'the cancelled appointment keeps the service name (BR-035)');
  });

  test('TEST-CM-012 AC-031 AC-036: a provider cannot remove another provider\'s offering', async () => {
    const mine = await h.setupProvider('clinic');
    const theirs = await h.setupProvider('clinic');
    const service = await h.publishService(theirs);
    const product = await h.publishProduct(theirs);
    for (const id of [service.id, product.id, 'not-a-uuid']) {
      const response = await remove(mine, id);
      assert.equal(response.status, 404, id);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
    const catalog = (await h.request('GET', '/api/provider/offerings', { session: theirs })).body;
    assert.equal(catalog.services.length + catalog.products.length, 2);
  });
});

describe('US-014 update a product (AC-035, AC-036; BR-006)', { skip: SKIP }, () => {
  test('TEST-CM-020 AC-035: new name, price and species appear everywhere; availability is not changed by an update', async () => {
    const vet = await h.setupProvider('independent');
    const owner = await h.signUpOwner();
    const product = await h.publishProduct(vet, { name: 'Shampoo neutro', priceCop: 25000, species: 'dog' });
    // Marking a product unavailable is US-033 (DEFERRED, no endpoint): set directly.
    await h.admin.query('UPDATE offering SET available = false WHERE id = $1', [product.id]);
    const response = await updateProduct(vet, product.id, { name: 'Shampoo hipoalergénico', priceCop: 31000, species: 'cat' });
    assert.equal(response.status, 200, response.text);
    assert.deepEqual([response.body.name, response.body.priceCop, response.body.species, response.body.available], ['Shampoo hipoalergénico', 31000, 'cat', false]);
    const seen = await visibility(vet, owner, { id: product.id, kind: 'product' }, 'hipoalergenico');
    for (const [where, item] of Object.entries(seen)) {
      assert.ok(item, `${where} shows the product`);
      assert.equal(item.name, 'Shampoo hipoalergénico', where);
      assert.equal(item.priceCop, 31000, where);
    }
    assert.equal(seen.search.available, false);
  });

  test('TEST-CM-021 AC-035 BR-006: invalid updates are refused and change nothing', async () => {
    const vet = await h.setupProvider('independent');
    const product = await h.publishProduct(vet, { name: 'Arena', priceCop: 18000, species: 'cat' });
    for (const [label, body, field] of [
      ['no species', { name: 'Arena', priceCop: 18000 }, 'species'],
      ['bad species', { name: 'Arena', priceCop: 18000, species: 'both' }, 'species'],
      ['no price', { name: 'Arena', species: 'cat' }, 'priceCop'],
      ['empty name', { name: '', priceCop: 18000, species: 'cat' }, 'name'],
    ]) {
      const response = await updateProduct(vet, product.id, body);
      assert.equal(response.status, 422, label);
      assert.ok(fieldsOf(response).includes(field), `${label}: ${response.text}`);
    }
    const catalog = (await h.request('GET', '/api/provider/offerings', { session: vet })).body.products;
    assert.deepEqual(catalog.map((p) => [p.name, p.priceCop, p.species]), [['Arena', 18000, 'cat']]);
  });

  test('TEST-CM-022 AC-036: a provider cannot change another provider\'s product, a service, or a removed product', async () => {
    const mine = await h.setupProvider('independent');
    const theirs = await h.setupProvider('independent');
    const theirProduct = await h.publishProduct(theirs, { name: 'Ajeno' });
    const myService = await h.publishService(mine);
    const myRemoved = await h.publishProduct(mine, { name: 'Retirado' });
    await remove(mine, myRemoved.id);
    for (const id of [theirProduct.id, myService.id, myRemoved.id]) {
      const response = await updateProduct(mine, id, { name: 'X', priceCop: 1000, species: 'dog' });
      assert.equal(response.status, 404, id);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
  });
});

describe('US-015 remove a product (AC-037, AC-085; BR-030; EDGE-019)', { skip: SKIP }, () => {
  test('TEST-CM-030 AC-037: a removed product disappears from the catalog, the profile and search', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner = await h.signUpOwner();
    const product = await h.publishProduct(clinic, { name: 'Collar reflectivo' });
    const removed = await remove(clinic, product.id);
    assert.equal(removed.status, 200, removed.text);
    assert.deepEqual(removed.body, { removed: true, cancelledAppointments: 0 });
    assert.deepEqual(await visibility(clinic, owner, { id: product.id, kind: 'product' }, 'reflectivo'), { catalog: undefined, profile: undefined, search: undefined });
  });

  test('TEST-CM-031 AC-085 EDGE-019 (data level): orders placed before the removal are not changed', async () => {
    const clinic = await h.setupProvider('clinic');
    const owner = await h.signUpOwner();
    const product = await h.publishProduct(clinic, { name: 'Pedido previo', priceCop: 20000 });
    // Ordering (US-027..US-033) is DEFERRED: the earlier orders are inserted directly.
    await h.admin.query(
      `INSERT INTO product_order (owner_id, product_id, provider_id, quantity, unit_price_cop, delivery_address, status)
       VALUES ($1, $2, $3, 2, 20000, 'Calle 1', 'confirmed'), ($1, $2, $3, 1, 20000, 'Calle 1', 'in_delivery')`,
      [owner.id, product.id, clinic.id],
    );
    const before = (await h.admin.query('SELECT id, status, quantity, total_cop, status_changed_at FROM product_order WHERE product_id = $1 ORDER BY id', [product.id])).rows;
    assert.equal((await remove(clinic, product.id)).status, 200);
    const afterRemoval = (await h.admin.query('SELECT id, status, quantity, total_cop, status_changed_at FROM product_order WHERE product_id = $1 ORDER BY id', [product.id])).rows;
    assert.deepEqual(afterRemoval, before);
  });
});
