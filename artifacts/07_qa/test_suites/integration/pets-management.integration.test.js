// P07.1 (iteration 2) — Pet management (US-004 to US-007), black-box over HTTP with the real
// application and PostgreSQL. Expected behavior comes from REQUIREMENTS_V4.md (AC-014 to AC-022,
// AC-078, AC-079; BR-004, BR-005, BR-032, BR-034, BR-035, BR-037; EDGE-011) and API_SPEC_V2.yaml
// (IF-009, IF-033 to IF-035: PetInput, OwnPet, RemovalResult).
//
// Fixed clock: Monday 2026-10-12 10:00 Bogota. Test ids: TEST-PET-nnn.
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
const fieldsOf = (response) => (response.body?.fields ?? []).map((entry) => `${entry.field}:${entry.reason}`).sort();
const pets = async (owner) => (await h.request('GET', '/api/owner/pets', { session: owner })).body.pets;
const addPet = (owner, body) => h.request('POST', '/api/owner/pets', { session: owner, body });
const editPet = (owner, id, body) => h.request('PUT', `/api/owner/pets/${id}`, { session: owner, body });
const removePet = (owner, id) => h.request('DELETE', `/api/owner/pets/${id}`, { session: owner });
const LUNA = { name: 'Luna', species: 'cat', breed: 'Angora', ageYears: 0, weightKg: 3.5, heightCm: 25 };

describe('US-004 add a pet (AC-014, AC-015, AC-078; BR-032, BR-037)', { skip: SKIP }, () => {
  test('TEST-PET-001 AC-014: a pet with name, species, age and breed is added to the owner\'s list, optional fields kept', async () => {
    const owner = await h.signUpOwner();
    const created = await addPet(owner, LUNA);
    assert.equal(created.status, 201, created.text);
    assert.deepEqual({ ...created.body, id: undefined }, { ...LUNA, id: undefined });
    const list = await pets(owner);
    assert.deepEqual(list.map((p) => p.name).sort(), ['Firulais', 'Luna']);
    assert.deepEqual(list.find((p) => p.id === created.body.id), created.body);

    const minimal = await addPet(owner, { name: 'Toby', species: 'dog', breed: 'Beagle', ageYears: 7 });
    assert.equal(minimal.status, 201, minimal.text);
    assert.equal('weightKg' in minimal.body, false, 'empty optional fields are omitted (OwnPet)');
    assert.equal('heightCm' in minimal.body, false);
  });

  test('TEST-PET-002 AC-015: a missing name, species, age or breed is indicated and nothing is added', async () => {
    const owner = await h.signUpOwner();
    for (const field of ['name', 'species', 'breed', 'ageYears']) {
      const body = { ...LUNA };
      delete body[field];
      const response = await addPet(owner, body);
      assert.equal(response.status, 422, field);
      assert.equal(response.body.code, 'VALIDATION_FAILED');
      assert.deepEqual(fieldsOf(response), [`${field}:REQUIRED`], field);
    }
    for (const [field, value] of [['name', '   '], ['breed', ''], ['ageYears', '']]) {
      const response = await addPet(owner, { ...LUNA, [field]: value });
      assert.equal(response.status, 422, `${field}=${JSON.stringify(value)}`);
      assert.ok(fieldsOf(response).some((entry) => entry.startsWith(`${field}:`)), `${field} indicated`);
    }
    const all = await addPet(owner, {});
    assert.deepEqual(fieldsOf(all), ['ageYears:REQUIRED', 'breed:REQUIRED', 'name:REQUIRED', 'species:REQUIRED']);
    assert.deepEqual((await pets(owner)).map((p) => p.name), ['Firulais'], 'no pet was added');
  });

  test('TEST-PET-003 AC-078 BR-032: only dog or cat can be chosen', async () => {
    const owner = await h.signUpOwner();
    for (const species of ['bird', 'Dog', 'gato', 'all', 42]) {
      const response = await addPet(owner, { ...LUNA, species });
      assert.equal(response.status, 422, String(species));
      assert.deepEqual(fieldsOf(response).map((f) => f.split(':')[0]), ['species'], String(species));
    }
    for (const species of ['dog', 'cat']) assert.equal((await addPet(owner, { ...LUNA, species })).status, 201);
  });

  test('TEST-PET-004 BR-037: age in whole years (0 allowed), weight with at most one decimal, height in whole centimeters', async () => {
    const owner = await h.signUpOwner();
    const refused = [
      ['ageYears', -1], ['ageYears', 1.5], ['ageYears', '3'],
      ['weightKg', 0], ['weightKg', -2], ['weightKg', 4.25], ['weightKg', 1000],
      ['heightCm', 0], ['heightCm', 30.5], ['heightCm', 40000],
      ['name', 'x'.repeat(81)], ['breed', 'x'.repeat(81)],
    ];
    for (const [field, value] of refused) {
      const response = await addPet(owner, { ...LUNA, [field]: value });
      assert.equal(response.status, 422, `${field}=${value}`);
      assert.deepEqual(fieldsOf(response).map((f) => f.split(':')[0]), [field], `${field}=${value}`);
    }
    const edges = await addPet(owner, { ...LUNA, ageYears: 0, weightKg: 999.9, heightCm: 1, name: 'x'.repeat(80) });
    assert.equal(edges.status, 201, edges.text);
    assert.equal(edges.body.weightKg, 999.9);
    assert.equal((await pets(owner)).length, 2, 'only the valid pet was added');
  });
});

describe('US-005 view my pets (AC-016 to AC-018)', { skip: SKIP }, () => {
  test('TEST-PET-010 AC-016 AC-018: each owner sees only their own pets with all registered data', async () => {
    const ana = await h.signUpOwner();
    const beto = await h.signUpOwner({ pet: { name: 'Rocky', species: 'dog', breed: 'Bulldog', ageYears: 3, weightKg: 20.4 } });
    await addPet(ana, LUNA);
    const anas = await pets(ana);
    const betos = await pets(beto);
    assert.deepEqual(anas.map((p) => p.name).sort(), ['Firulais', 'Luna']);
    assert.deepEqual(betos.map(({ id, ...rest }) => rest), [{ name: 'Rocky', species: 'dog', breed: 'Bulldog', ageYears: 3, weightKg: 20.4 }]);
    assert.equal(anas.some((p) => p.id === beto.petId), false);
  });

  test('TEST-PET-011 AC-017: after removing every pet the list is empty (the UI then says no pets are registered)', async () => {
    const owner = await h.signUpOwner();
    assert.equal((await removePet(owner, owner.petId)).status, 200);
    const response = await h.request('GET', '/api/owner/pets', { session: owner });
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { pets: [] });
  });
});

describe('US-006 edit a pet (AC-019, AC-020)', { skip: SKIP }, () => {
  test('TEST-PET-020 AC-019: a changed field is saved and shown; optional fields can be cleared', async () => {
    const owner = await h.signUpOwner();
    const pet = (await addPet(owner, LUNA)).body;
    const updated = await editPet(owner, pet.id, { name: 'Luna Bella', species: 'cat', breed: 'Persa', ageYears: 1, weightKg: 4.1 });
    assert.equal(updated.status, 200, updated.text);
    assert.deepEqual(updated.body, { id: pet.id, name: 'Luna Bella', species: 'cat', breed: 'Persa', ageYears: 1, weightKg: 4.1 });
    assert.deepEqual((await pets(owner)).find((p) => p.id === pet.id), updated.body, 'heightCm was cleared');
  });

  test('TEST-PET-021 AC-020: emptying name, species, age or breed is refused, indicated, and nothing changes', async () => {
    const owner = await h.signUpOwner();
    const pet = (await addPet(owner, LUNA)).body;
    for (const [field, value] of [['name', ''], ['species', ''], ['breed', '  '], ['ageYears', '']]) {
      const response = await editPet(owner, pet.id, { ...LUNA, [field]: value });
      assert.equal(response.status, 422, field);
      assert.ok(fieldsOf(response).some((entry) => entry.startsWith(`${field}:`)), `${field} indicated`);
    }
    assert.deepEqual((await pets(owner)).find((p) => p.id === pet.id), pet);
  });

  test('TEST-PET-022 AC-018: another owner\'s pet, a removed pet or an unknown id cannot be edited (NOT_FOUND)', async () => {
    const owner = await h.signUpOwner();
    const stranger = await h.signUpOwner();
    const extra = (await addPet(owner, LUNA)).body;
    await removePet(owner, extra.id);
    for (const id of [stranger.petId, extra.id, '00000000-0000-4000-8000-000000000000', 'not-a-uuid']) {
      const response = await editPet(owner, id, LUNA);
      assert.equal(response.status, 404, id);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
    assert.equal((await pets(stranger))[0].name, 'Firulais', 'the other owner\'s pet is unchanged');
  });
});

describe('US-007 remove a pet (AC-021, AC-022, AC-079; BR-004, BR-005, BR-034, BR-035; EDGE-011)', { skip: SKIP }, () => {
  async function bookable() {
    const provider = await h.setupProvider('clinic');
    const dogService = await h.publishService(provider, { species: 'dog' });
    return { provider, dogService };
  }

  test('TEST-PET-030 AC-021: a removed pet leaves the list and cannot be chosen for a new appointment', async () => {
    const { dogService } = await bookable();
    const owner = await h.signUpOwner();
    const second = (await addPet(owner, { name: 'Max', species: 'dog', breed: 'Pug', ageYears: 2 })).body;
    const removed = await removePet(owner, second.id);
    assert.equal(removed.status, 200, removed.text);
    assert.deepEqual(removed.body, { removed: true, cancelledAppointments: 0 });
    assert.deepEqual((await pets(owner)).map((p) => p.id), [owner.petId]);

    const ctx = await h.context(owner, dogService.id);
    assert.deepEqual(ctx.body.eligiblePetIds, [owner.petId], 'the removed pet is not offered');
    const refused = await h.book(owner, { serviceId: dogService.id, petId: second.id, startsAt: BOGOTA('2026-10-13', 9) });
    assert.ok([404, 422].includes(refused.status), refused.text);
    assert.equal((await h.admin.query('SELECT 1 FROM appointment WHERE pet_id = $1', [second.id])).rowCount, 0);
    assert.equal((await removePet(owner, second.id)).status, 404, 'removing twice is NOT_FOUND');
  });

  test('TEST-PET-031 AC-022 BR-004 BR-005: the last pet can be removed; then booking is refused with NO_PETS until a pet is added', async () => {
    const { dogService } = await bookable();
    const owner = await h.signUpOwner();
    assert.equal((await removePet(owner, owner.petId)).status, 200);
    const ctx = await h.context(owner, dogService.id);
    assert.equal(ctx.body.ownerHasPets, false);
    const refused = await h.book(owner, { serviceId: dogService.id, petId: owner.petId, startsAt: BOGOTA('2026-10-13', 9) });
    assert.equal(refused.status, 422);
    assert.deepEqual(refused.body, { code: 'NO_PETS' });

    const again = (await addPet(owner, { name: 'Nuevo', species: 'dog', breed: 'Mestizo', ageYears: 1 })).body;
    const booked = await h.book(owner, { serviceId: dogService.id, petId: again.id, startsAt: BOGOTA('2026-10-13', 9) });
    assert.equal(booked.status, 201, booked.text);
  });

  test('TEST-PET-032 AC-079 BR-034 BR-035 EDGE-011: only the pet\'s upcoming appointments are cancelled, and both parties see them as cancelled', async () => {
    const { provider, dogService } = await bookable();
    const owner = await h.signUpOwner();
    const other = (await addPet(owner, { name: 'Max', species: 'dog', breed: 'Pug', ageYears: 2 })).body;
    const keep = await h.book(owner, { serviceId: dogService.id, petId: other.id, startsAt: BOGOTA('2026-10-13', 9) });
    const past = await h.book(owner, { serviceId: dogService.id, petId: owner.petId, startsAt: BOGOTA('2026-10-12', 11) });
    const future1 = await h.book(owner, { serviceId: dogService.id, petId: owner.petId, startsAt: BOGOTA('2026-10-13', 10) });
    const future2 = await h.book(owner, { serviceId: dogService.id, petId: owner.petId, startsAt: BOGOTA('2026-10-20', 10) });
    for (const r of [keep, past, future1, future2]) assert.equal(r.status, 201, r.text);

    h.clock.set('2026-10-12T17:00:00Z'); // 12:00 Bogota: the 11:00 appointment has already taken place
    const removed = await removePet(owner, owner.petId);
    assert.deepEqual(removed.body, { removed: true, cancelledAppointments: 2 });

    const statusOf = (list, id) => list.find((a) => a.id === id)?.status;
    const ownerList = (await h.request('GET', '/api/owner/appointments', { session: owner })).body.appointments;
    const providerList = (await h.request('GET', '/api/provider/appointments', { session: provider })).body.appointments;
    for (const list of [ownerList, providerList]) {
      assert.equal(statusOf(list, future1.body.id), 'cancelled');
      assert.equal(statusOf(list, future2.body.id), 'cancelled');
      assert.equal(statusOf(list, past.body.id), 'scheduled', 'past appointments are not cancelled');
      assert.equal(statusOf(list, keep.body.id), 'scheduled', 'other pets are not affected');
    }
    const cancelled = ownerList.find((a) => a.id === future1.body.id);
    assert.equal(cancelled.pet.name, 'Firulais', 'the removed pet keeps its name in the appointment (BR-035)');
  });

  test('TEST-PET-033 AC-018: an owner cannot remove another owner\'s pet', async () => {
    const owner = await h.signUpOwner();
    const stranger = await h.signUpOwner();
    const response = await removePet(owner, stranger.petId);
    assert.equal(response.status, 404);
    assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    assert.equal((await pets(stranger)).length, 1);
  });
});
