// P07.1 (iteration 2) — Cancelling and rescheduling appointments by the owner and by the provider
// (US-022, US-023, US-025, US-026), plus the iteration-1 criteria that could only be checked once
// these exist (AC-056; the owner- and provider-cancelled forms of AC-087 and AC-088). Black-box over
// HTTP with the real application and PostgreSQL. Expected behavior: REQUIREMENTS_V4.md (AC-056 to
// AC-062, AC-065 to AC-068, AC-087, AC-088; BR-011, BR-013, BR-016 to BR-018, BR-035; EDGE-009,
// EDGE-010), API_SPEC_V2.yaml (IF-038 to IF-040) and UX_SPEC_V3 SCR-UX-021.
//
// Fixed clock: Monday 2026-10-12 10:00 Bogota; office hours Monday-Friday 08-17. Test ids: TEST-CH-nnn.
import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, DEFAULT_NOW, SKIP, weekOf } from '../support/harness.js';

let h;
before(async () => {
  if (!SKIP) h = await createHarness({ config: { SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' } });
});
after(async () => { if (h) await h.close(); });
beforeEach(() => { if (h) h.clock.set(DEFAULT_NOW); });

const BOGOTA = (date, hour) => `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`;
const AT = (date, hour) => new Date(BOGOTA(date, hour)).toISOString();
const slotsOn = (ctx, date) => ctx.body.days.find((day) => day.date === date).slots;
const ownerList = async (owner) => (await h.request('GET', '/api/owner/appointments', { session: owner })).body.appointments;
const providerList = async (provider) => (await h.request('GET', '/api/provider/appointments', { session: provider })).body.appointments;
const find = (list, id) => list.find((a) => a.id === id);
const cancelAs = (role, session, id) => h.request('POST', `/api/${role}/appointments/${id}/cancel`, { session });
const rescheduleAs = (role, session, id, startsAt) => h.request('POST', `/api/${role}/appointments/${id}/reschedule`, { session, body: { startsAt } });
const rescheduleContext = (role, session, id, week) => h.request('GET', `/api/${role}/appointments/${id}/reschedule-context${week ? `?weekStart=${week}` : ''}`, { session });

/** Provider + service + owner + one appointment on Tuesday 2026-10-13 at `hour` Bogota. */
async function booked(providerType = 'clinic', { hour = 9, serviceOverrides = {} } = {}) {
  const provider = await h.setupProvider(providerType);
  const service = await h.publishService(provider, serviceOverrides);
  const owner = await h.signUpOwner();
  const body = { serviceId: service.id, petId: owner.petId, startsAt: BOGOTA('2026-10-13', hour) };
  if (providerType === 'independent') body.visitAddress = 'Carrera 7 # 12-34';
  const appointment = await h.book(owner, body);
  assert.equal(appointment.status, 201, appointment.text);
  return { provider, service, owner, appointment: appointment.body };
}

describe('US-022 the owner cancels (AC-057 to AC-059; BR-013, BR-016, BR-035; EDGE-010)', { skip: SKIP }, () => {
  test('TEST-CH-001 AC-057 AC-087 AC-088: a cancelled appointment is shown as cancelled to the owner and to the provider', async () => {
    const { provider, owner, appointment } = await booked();
    const response = await cancelAs('owner', owner, appointment.id);
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.id, appointment.id);
    assert.equal(response.body.status, 'cancelled');
    assert.equal(find(await ownerList(owner), appointment.id).status, 'cancelled');
    assert.equal(find(await providerList(provider), appointment.id).status, 'cancelled');
  });

  test('TEST-CH-002 AC-058 BR-013: the freed slot of an independent veterinarian is offered again and can be booked by another owner', async () => {
    const { service, owner, appointment } = await booked('independent');
    const other = await h.signUpOwner();
    assert.equal(slotsOn(await h.context(other, service.id), '2026-10-13').includes(BOGOTA('2026-10-13', 9)), false, 'taken before the cancellation');
    await cancelAs('owner', owner, appointment.id);
    assert.ok(slotsOn(await h.context(other, service.id), '2026-10-13').includes(BOGOTA('2026-10-13', 9)), 'offered again');
    const rebook = await h.book(other, { serviceId: service.id, petId: other.petId, startsAt: BOGOTA('2026-10-13', 9), visitAddress: 'Calle 2' });
    assert.equal(rebook.status, 201, rebook.text);
  });

  test('TEST-CH-003 AC-059 EDGE-010: an appointment that has started (or ended) cannot be cancelled; a cancelled one cannot be cancelled again', async () => {
    const { owner, appointment } = await booked('clinic', { hour: 11 });
    for (const now of [AT('2026-10-13', 11), '2026-10-13T16:30:00Z', AT('2026-10-14', 9)]) { // start, during, after
      h.clock.set(now);
      const response = await cancelAs('owner', owner, appointment.id);
      assert.equal(response.status, 409, now);
      assert.deepEqual(response.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
    }
    h.clock.set(AT('2026-10-13', 10)); // one hour before: still allowed (BR-016)
    assert.equal((await cancelAs('owner', owner, appointment.id)).status, 200);
    const again = await cancelAs('owner', owner, appointment.id);
    assert.equal(again.status, 409);
    assert.deepEqual(again.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
  });

  test('TEST-CH-004 AC-064: an owner cannot cancel another owner\'s appointment, nor use the provider route', async () => {
    const { owner, appointment } = await booked();
    const stranger = await h.signUpOwner();
    for (const [session, role] of [[stranger, 'owner'], [owner, 'provider']]) {
      const response = await cancelAs(role, session, appointment.id);
      assert.equal(response.status, 404);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
    assert.equal(find(await ownerList(owner), appointment.id).status, 'scheduled');
  });
});

describe('US-023 the owner reschedules (AC-060 to AC-062; BR-016, BR-018; EDGE-009, EDGE-010)', { skip: SKIP }, () => {
  test('TEST-CH-010 AC-060: the appointment moves to the new date and time for both parties; pet, service, modality and address stay', async () => {
    const { provider, owner, appointment } = await booked('independent');
    const response = await rescheduleAs('owner', owner, appointment.id, BOGOTA('2026-10-15', 14));
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.startsAt, BOGOTA('2026-10-15', 14));
    for (const view of [find(await ownerList(owner), appointment.id), find(await providerList(provider), appointment.id)]) {
      assert.equal(view.startsAt, BOGOTA('2026-10-15', 14));
      assert.equal(view.status, 'scheduled');
      assert.equal(view.modality, 'home');
      assert.equal(view.pet.name, 'Firulais');
    }
    assert.deepEqual(find(await ownerList(owner), appointment.id).place, { kind: 'home', address: 'Carrera 7 # 12-34' });
    assert.equal((await h.admin.query('SELECT count(*)::int AS n FROM appointment WHERE owner_id = $1', [owner.id])).rows[0].n, 1, 'moved, not duplicated');
  });

  test('TEST-CH-011 AC-061 BR-018 EDGE-009: offered slots follow the booking rules, without the current slot', async () => {
    const { service, owner, appointment } = await booked('independent', { hour: 9 });
    const other = await h.signUpOwner();
    const taken = await h.book(other, { serviceId: service.id, petId: other.petId, startsAt: BOGOTA('2026-10-14', 10), visitAddress: 'Calle 3' });
    assert.equal(taken.status, 201);
    const ctx = await rescheduleContext('owner', owner, appointment.id);
    assert.equal(ctx.status, 200, ctx.text);
    assert.equal(ctx.body.appointmentId, appointment.id);
    assert.equal(ctx.body.currentStartsAt, BOGOTA('2026-10-13', 9));
    assert.equal(ctx.body.days.length, 7);
    const booking = await h.context(owner, service.id);
    for (const day of ctx.body.days) {
      const expected = slotsOn(booking, day.date).filter((slot) => slot !== BOGOTA('2026-10-13', 9));
      assert.deepEqual(day.slots, expected, day.date);
    }
    assert.equal(slotsOn(ctx, '2026-10-12').some((slot) => new Date(slot) <= new Date(DEFAULT_NOW)), false, 'no past slot (EDGE-009)');
    assert.equal(slotsOn(ctx, '2026-10-14').includes(BOGOTA('2026-10-14', 10)), false, 'a slot taken at an independent vet is not offered');
    assert.deepEqual(slotsOn(ctx, '2026-10-17'), [], 'no slot on a non-working day');
    const next = await rescheduleContext('owner', owner, appointment.id, '2026-10-19');
    assert.equal(next.body.weekStart, '2026-10-19');
    assert.equal(slotsOn(next, '2026-10-19').length, 9, 'another week can be browsed');
  });

  test('TEST-CH-012 AC-061 BR-018: the server refuses a new time that a booking would refuse', async () => {
    const { service, owner, appointment } = await booked('independent');
    const other = await h.signUpOwner();
    await h.book(other, { serviceId: service.id, petId: other.petId, startsAt: BOGOTA('2026-10-14', 10), visitAddress: 'Calle 3' });
    for (const [label, startsAt] of [
      ['taken slot of an independent vet', BOGOTA('2026-10-14', 10)],
      ['outside working hours', BOGOTA('2026-10-14', 18)],
      ['non-working day', BOGOTA('2026-10-17', 10)],
      ['in the past', BOGOTA('2026-10-12', 8)],
      ['not on the hour', '2026-10-14T10:30:00-05:00'],
      ['its own current slot', BOGOTA('2026-10-13', 9)],
    ]) {
      const response = await rescheduleAs('owner', owner, appointment.id, startsAt);
      assert.ok([409, 422].includes(response.status), `${label}: ${response.status} ${response.text}`);
      if (response.status === 409) assert.deepEqual(response.body, { code: 'SLOT_UNAVAILABLE' }, label);
    }
    for (const body of [{}, { startsAt: 'mañana' }]) {
      const response = await h.request('POST', `/api/owner/appointments/${appointment.id}/reschedule`, { session: owner, body });
      assert.equal(response.status, 422, JSON.stringify(body));
    }
    assert.equal(find(await ownerList(owner), appointment.id).startsAt, BOGOTA('2026-10-13', 9), 'nothing moved');
  });

  test('TEST-CH-013 AC-062 EDGE-010: a started or cancelled appointment cannot be rescheduled (context and action)', async () => {
    const { owner, appointment } = await booked('clinic', { hour: 11 });
    h.clock.set(AT('2026-10-13', 11));
    for (const response of [
      await rescheduleContext('owner', owner, appointment.id),
      await rescheduleAs('owner', owner, appointment.id, BOGOTA('2026-10-15', 9)),
    ]) {
      assert.equal(response.status, 409, response.text);
      assert.deepEqual(response.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
    }
    h.clock.set(DEFAULT_NOW);
    const second = await booked('clinic');
    await cancelAs('owner', second.owner, second.appointment.id);
    const cancelled = await rescheduleAs('owner', second.owner, second.appointment.id, BOGOTA('2026-10-15', 9));
    assert.equal(cancelled.status, 409);
    assert.deepEqual(cancelled.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
  });

  test('TEST-CH-014 BR-013: two owners racing to move into the same free slot of an independent vet: exactly one succeeds', async () => {
    const { provider, service, owner, appointment } = await booked('independent', { hour: 9 });
    const other = await h.signUpOwner();
    const second = await h.book(other, { serviceId: service.id, petId: other.petId, startsAt: BOGOTA('2026-10-13', 10), visitAddress: 'Calle 4' });
    const target = BOGOTA('2026-10-16', 15);
    const results = await Promise.all([
      rescheduleAs('owner', owner, appointment.id, target),
      rescheduleAs('owner', other, second.body.id, target),
    ]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409], results.map((r) => r.text).join(' | '));
    const atTarget = (await providerList(provider)).filter((a) => a.startsAt === target && a.status === 'scheduled');
    assert.equal(atTarget.length, 1);
  });
});

describe('US-025 the provider cancels (AC-065, AC-066; BR-017, BR-035; EDGE-010)', { skip: SKIP }, () => {
  test('TEST-CH-020 AC-065 AC-087 AC-088: cancelled by the provider, shown as cancelled to both', async () => {
    const { provider, owner, appointment } = await booked();
    const response = await cancelAs('provider', provider, appointment.id);
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.status, 'cancelled');
    assert.equal(find(await providerList(provider), appointment.id).status, 'cancelled');
    assert.equal(find(await ownerList(owner), appointment.id).status, 'cancelled');
  });

  test('TEST-CH-021 AC-066 EDGE-010: the provider cannot cancel an appointment that has started', async () => {
    const { provider, appointment } = await booked('clinic', { hour: 11 });
    h.clock.set(AT('2026-10-13', 11));
    const response = await cancelAs('provider', provider, appointment.id);
    assert.equal(response.status, 409);
    assert.deepEqual(response.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
  });

  test('TEST-CH-022 AC-064: a provider cannot cancel or reschedule an appointment booked with another provider', async () => {
    const { appointment } = await booked();
    const stranger = await h.setupProvider('clinic');
    for (const response of [
      await cancelAs('provider', stranger, appointment.id),
      await rescheduleAs('provider', stranger, appointment.id, BOGOTA('2026-10-15', 9)),
      await rescheduleContext('provider', stranger, appointment.id),
    ]) {
      assert.equal(response.status, 404, response.text);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
  });
});

describe('US-026 the provider reschedules (AC-067, AC-068, AC-056; BR-011, BR-017, BR-018; EDGE-010)', { skip: SKIP }, () => {
  test('TEST-CH-030 AC-067 AC-056: moved within working hours; the owner sees the new date and time', async () => {
    const { provider, owner, appointment } = await booked('clinic');
    const ctx = await rescheduleContext('provider', provider, appointment.id);
    assert.equal(ctx.status, 200, ctx.text);
    assert.ok(slotsOn(ctx, '2026-10-16').includes(BOGOTA('2026-10-16', 16)));
    const response = await rescheduleAs('provider', provider, appointment.id, BOGOTA('2026-10-16', 16));
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.startsAt, BOGOTA('2026-10-16', 16));
    const seen = find(await ownerList(owner), appointment.id);
    assert.equal(seen.startsAt, BOGOTA('2026-10-16', 16));
    assert.equal(seen.status, 'scheduled');
  });

  test('TEST-CH-031 BR-011 BR-018: the provider cannot move an appointment outside its working days and hours', async () => {
    const { provider, appointment } = await booked('clinic');
    await h.request('PUT', '/api/provider/working-hours', { session: provider, body: weekOf({ 2: [8, 17], 3: [9, 12] }) });
    for (const startsAt of [BOGOTA('2026-10-14', 13), BOGOTA('2026-10-15', 9), BOGOTA('2026-10-14', 8)]) {
      const response = await rescheduleAs('provider', provider, appointment.id, startsAt);
      assert.equal(response.status, 409, startsAt);
      assert.deepEqual(response.body, { code: 'SLOT_UNAVAILABLE' });
    }
    assert.equal((await rescheduleAs('provider', provider, appointment.id, BOGOTA('2026-10-14', 11))).status, 200);
  });

  test('TEST-CH-032 AC-068 EDGE-010: the provider cannot reschedule an appointment that has started', async () => {
    const { provider, appointment } = await booked('clinic', { hour: 11 });
    h.clock.set(AT('2026-10-13', 11));
    const response = await rescheduleAs('provider', provider, appointment.id, BOGOTA('2026-10-15', 9));
    assert.equal(response.status, 409);
    assert.deepEqual(response.body, { code: 'APPOINTMENT_NOT_CHANGEABLE' });
  });
});
