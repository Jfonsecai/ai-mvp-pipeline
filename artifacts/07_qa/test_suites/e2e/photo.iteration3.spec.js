// P07.1 (iteration 3) — Browser tests of photo recognition (US-034..US-036, ADR-023, COMP-015) through the real screens:
// the search by photo (SCR-UX-004), the breed suggestion in the pet form, and «Revisar una foto».
// The CLIP model (~154 MB) is replaced by a scripted classifier (e2e/fake-transformers.js, aliased by
// vite.qa-iteration3.config.js): these tests check the application's behavior AROUND the model — thresholds are in the
// unit suite and the real model is judged separately in the model trial. Everything else is real.
// Test ids: TEST-E2E-35n..36n. Run with playwright.qa-iteration3.config.js.
import { expect, test } from '@playwright/test';
import { publishProduct, signUpOwner, signUpProvider } from './qa-helpers.js';

const MSG_FILE = 'No pudimos usar ese archivo. Elige una foto JPG, PNG o WebP.';
const MSG_UNAVAILABLE = 'La foto no está disponible en este navegador. Puedes escribir.';
const MSG_NOTFOUND = 'No reconocimos el producto. Intenta con otra foto o escribe tu búsqueda.';
const tagOf = () => Array.from({ length: 6 }, () => 'bcdfghjklmnprstvz'[Math.floor(Math.random() * 17)]).join('');

/** Scripts the fake classifier before the page loads: plan = one {top, score} per classifier call. */
async function script(page, { plan = [], delay = 0, loadFail = false, noWasm = false } = {}) {
  await page.addInitScript((s) => {
    window.__qaPlan = s.plan;
    window.__qaDelay = s.delay;
    window.__qaLoadFail = s.loadFail;
    window.__qaCalls = [];
    if (s.noWasm) delete window.WebAssembly;
  }, { plan, delay, loadFail, noWasm });
}

async function png(page, width = 800, height = 600) {
  const bytes = await page.evaluate(async ([w, h]) => {
    const canvas = new OffscreenCanvas(w, h);
    const context = canvas.getContext('2d');
    context.fillStyle = '#c96';
    context.fillRect(0, 0, w, h);
    return Array.from(new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer()));
  }, [width, height]);
  return { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(bytes) };
}

const calls = (page) => page.evaluate(() => window.__qaCalls);
const chooser = (page) => page.locator('input[type="file"]').first();

/** An owner signed in on `page`, with an «Alimento» product that a photo search for food can find. */
async function ownerWithFood(browser, page) {
  const tag = tagOf();
  const providerContext = await browser.newContext();
  await signUpProvider(providerContext, { name: `Clínica Foto ${tag}` });
  const product = await publishProduct(providerContext, { name: `Alimento ${tag}`, priceCop: 45000, species: 'dog' });
  await signUpOwner(page.context(), { name: 'Dueña Foto' });
  return { tag, product, providerContext };
}

test.describe('US-034 search by photo (SCR-UX-004)', () => {
  test('TEST-E2E-350 AC-167 AC-168 AC-172: a food photo fills the search with «alimento», shows the note and lists the product; the photo is not kept', async ({ browser, page }) => {
    await script(page, { plan: [{ top: 'a bag of dry dog food', score: 0.8 }] });
    const w = await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText('Buscamos «alimento» a partir de tu foto')).toBeVisible();
    await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue('alimento');
    await expect(page.getByText('La foto no se guarda ni se envía.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: `Alimento ${w.tag}` })).toBeVisible();
    const [call] = await calls(page);
    expect(call.labels).toContain('a bag of dry dog food');
    expect(call.template).toBe('a photo of {}');
    // AC-168: editing the suggested text and searching again is a typed search; the photo note goes away.
    await page.getByLabel('Servicio, producto o proveedor').fill(`Alimento ${w.tag} adulto`);
    await expect(page.getByText('Buscamos «alimento» a partir de tu foto')).toHaveCount(0);
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue(`Alimento ${w.tag} adulto`);
    expect(await calls(page)).toHaveLength(1);
  });

  test('TEST-E2E-350b AC-167 AC-173 AC-174 AC-175 AC-176: the photo sets the search text and, only when it knows the species, the species filter', async ({ browser, page }) => {
    await script(page, { plan: [
      { top: '^a bag of dry dog food$', score: 0.8 },
      { top: '^a bag of dry cat food$', score: 0.8 },
      { top: '^dog treats$', score: 0.8 },
      { top: '^a bag of pet food$', score: 0.8 },
      { top: '^cat litter$', score: 0.8 },
    ] });
    await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    const box = page.getByLabel('Servicio, producto o proveedor');
    const species = (name) => page.getByRole('group', { name: 'Especie' }).getByRole('radio', { name });
    const read = async (text, filter) => {
      await expect(box).toHaveValue(text);
      await expect(species(filter)).toBeChecked();
      await expect(page.getByText(`Buscamos «${text}» a partir de tu foto`)).toBeVisible();
    };
    await chooser(page).setInputFiles(await png(page));
    await read('alimento', 'Perro'); // AC-173
    await chooser(page).setInputFiles(await png(page));
    await expect(species('Gato')).toBeChecked(); // AC-174
    await read('alimento', 'Gato');
    await chooser(page).setInputFiles(await png(page));
    await expect(species('Perro')).toBeChecked(); // AC-175
    await read('snack', 'Perro');
    await species('Gato').check();
    await chooser(page).setInputFiles(await png(page));
    await read('alimento', 'Gato'); // AC-176: generic pet food keeps the owner's filter (Gato)
    await species('Todas').check();
    await chooser(page).setInputFiles(await png(page));
    await read('arena', 'Todas'); // AC-167: cat litter has no species
  });

  test('TEST-E2E-351 AC-169: a photo that is not a product leaves the search text and the species filter as they were and says to try another or to type', async ({ browser, page }) => {
    await script(page, { plan: [{ top: 'a person', score: 0.9 }] });
    await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    await page.getByLabel('Servicio, producto o proveedor').fill('vacuna');
    await page.getByRole('group', { name: 'Especie' }).getByRole('radio', { name: 'Gato' }).check();
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByRole('status').filter({ hasText: MSG_NOTFOUND })).toBeVisible();
    await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue('vacuna');
    await expect(page.getByRole('group', { name: 'Especie' }).getByRole('radio', { name: 'Gato' })).toBeChecked();
    await expect(page.getByRole('img', { name: 'Foto elegida' })).toHaveCount(0);
  });

  test('TEST-E2E-352: a file that is not JPG/PNG/WebP, an empty file and a file over 10 MB are refused without analysing', async ({ browser, page }) => {
    await script(page, { plan: [{ top: 'a bag of dry dog food', score: 0.9 }] });
    await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    for (const file of [
      { name: 'notas.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') },
      { name: 'vacio.png', mimeType: 'image/png', buffer: Buffer.alloc(0) },
      { name: 'enorme.png', mimeType: 'image/png', buffer: Buffer.alloc(10 * 1024 * 1024 + 1) },
      { name: 'animado.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') },
    ]) {
      await chooser(page).setInputFiles(file);
      await expect(page.getByRole('status').filter({ hasText: MSG_FILE }), file.name).toBeVisible();
      await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue('');
    }
    expect(await calls(page)).toHaveLength(0);
  });

  test('TEST-E2E-353 AC-171: «Cancelar» during the analysis discards it; the search is left empty and a late answer changes nothing', async ({ browser, page }) => {
    await script(page, { plan: [{ top: 'a bag of dry dog food', score: 0.9 }], delay: 1500 });
    await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText('Analizando la foto…')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByText('Analizando la foto…')).toHaveCount(0);
    await page.waitForTimeout(2200);
    await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue('');
    await expect(page.getByRole('img', { name: 'Foto elegida' })).toHaveCount(0);
  });

  test('TEST-E2E-354 AC-170 (model cannot load): if the model cannot be loaded the owner is told, the photo button goes away and typing still searches', async ({ browser, page }) => {
    await script(page, { loadFail: true });
    const w = await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByRole('status').filter({ hasText: MSG_UNAVAILABLE })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buscar por foto' })).toHaveCount(0);
    await page.getByLabel('Servicio, producto o proveedor').fill(`Alimento ${w.tag}`);
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: `Alimento ${w.tag}` })).toBeVisible();
  });

  test('TEST-E2E-355 AC-165 AC-170: a browser without WebAssembly shows no photo button and the search by text works', async ({ browser, page }) => {
    await script(page, { noWasm: true });
    const w = await ownerWithFood(browser, page);
    await page.goto('/owner/home');
    await expect(page.getByRole('button', { name: 'Buscar', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buscar por foto' })).toHaveCount(0);
    await page.getByLabel('Servicio, producto o proveedor').fill(`Alimento ${w.tag}`);
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: `Alimento ${w.tag}` })).toBeVisible();
  });

  test('TEST-E2E-356 AC-172 AC-166 NFR-009 (privacy, ADR-023): the photo never leaves the browser — no request carries an image, and the image the model sees is at most 512 px', async ({ browser, page }) => {
    await script(page, { plan: [{ top: 'a bag of dry dog food', score: 0.8 }] });
    await ownerWithFood(browser, page);
    const outgoing = [];
    page.on('request', (request) => outgoing.push({ method: request.method(), url: request.url(), type: request.headers()['content-type'] ?? '', bytes: request.postDataBuffer()?.length ?? 0 }));
    await page.goto('/owner/home');
    const photo = await png(page, 1600, 1200);
    await chooser(page).setInputFiles(photo);
    await expect(page.getByText('Buscamos «alimento» a partir de tu foto')).toBeVisible();
    expect(outgoing.filter((r) => /multipart|image\//i.test(r.type))).toEqual([]);
    expect(outgoing.filter((r) => r.method !== 'GET' && r.bytes > 2000)).toEqual([]);
    expect(outgoing.filter((r) => /photo|image|upload|recogni/i.test(new URL(r.url).pathname.replace(/\.(png|jpe?g|webp|svg)$/i, '')) && r.url.includes('/api/'))).toEqual([]);
    const [call] = await calls(page);
    expect(call.width).toBeLessThanOrEqual(512);
    expect(call.height).toBeLessThanOrEqual(512);
    expect(call.width / call.height).toBeCloseTo(1600 / 1200, 1);
  });
});

test.describe('US-035 breed suggestion in the pet form', () => {
  async function openAddPet(page) {
    await signUpOwner(page.context(), { name: 'Dueña Raza' });
    await page.goto('/owner/pets');
    await page.getByRole('button', { name: 'Agregar mascota' }).click();
  }

  test('TEST-E2E-357 AC-164: without a species the photo button asks to choose dog or cat first and opens nothing', async ({ page }) => {
    await script(page, { plan: [{ top: '^a dog$', score: 0.9 }] });
    await openAddPet(page);
    await page.getByRole('button', { name: 'Sugerir la raza con una foto' }).click();
    await expect(page.getByText('Primero elige si es perro o gato.')).toBeVisible();
    expect(await calls(page)).toHaveLength(0);
  });

  test('TEST-E2E-358 AC-161 AC-162: with a dog and a recognisable photo the breed is filled with the suggestion note and can be edited', async ({ page }) => {
    await script(page, { plan: [{ top: '^a dog$', score: 0.9 }, { top: 'Labrador', score: 0.6 }] });
    await openAddPet(page);
    await page.getByRole('radio', { name: 'Perro' }).check();
    await page.locator('.photo-breed-field input[type="file"]').setInputFiles(await png(page));
    await expect(page.locator('#pet-breed')).toHaveValue('Labrador Retriever');
    await expect(page.getByText('Sugerida a partir de tu foto. Puedes cambiarla.')).toBeVisible();
    const [species, breeds] = await calls(page);
    expect(species.labels).toEqual(['a dog', 'a cat', 'something that is not an animal']);
    expect(breeds.labels).toContain('a Labrador Retriever dog');
    expect(breeds.labels.some((label) => /cat/i.test(label))).toBe(false);
    await page.locator('#pet-breed').fill('Labrador mezclado');
    await expect(page.getByText('Sugerida a partir de tu foto. Puedes cambiarla.')).toHaveCount(0);
    await expect(page.locator('#pet-breed')).toHaveValue('Labrador mezclado');
  });

  test('TEST-E2E-359 AC-163: a photo of the other species, a non-animal or a low score leaves the breed empty and says to write it', async ({ page }) => {
    await script(page, { plan: [
      { top: '^a cat$', score: 0.9 }, // chosen Perro, photo says cat
      { top: 'something that is not an animal', score: 0.9 },
      { top: '^a dog$', score: 0.9 }, { top: 'Beagle', score: 0.1 }, // breed below 0.25
    ] });
    await openAddPet(page);
    await page.getByRole('radio', { name: 'Perro' }).check();
    for (let i = 0; i < 3; i += 1) {
      await page.locator('.photo-breed-field input[type="file"]').setInputFiles(await png(page));
      await expect(page.getByText('No pudimos reconocer la raza. Escríbela.'), `attempt ${i + 1}`).toBeVisible();
      await expect(page.locator('#pet-breed')).toHaveValue('');
      await expect(page.getByText('Sugerida a partir de tu foto. Puedes cambiarla.')).toHaveCount(0);
    }
  });

  test('TEST-E2E-360: changing the species discards the photo, the note and the suggestion; a wrong file type is refused', async ({ page }) => {
    await script(page, { plan: [{ top: '^a dog$', score: 0.9 }, { top: 'Labrador', score: 0.6 }] });
    await openAddPet(page);
    await page.getByRole('radio', { name: 'Perro' }).check();
    await page.locator('.photo-breed-field input[type="file"]').setInputFiles(await png(page));
    await expect(page.locator('#pet-breed')).toHaveValue('Labrador Retriever');
    await page.getByRole('radio', { name: 'Gato' }).check();
    await expect(page.getByText('Sugerida a partir de tu foto. Puedes cambiarla.')).toHaveCount(0);
    await expect(page.getByRole('img', { name: 'Foto elegida' })).toHaveCount(0);
    await page.locator('.photo-breed-field input[type="file"]').setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.getByText(MSG_FILE)).toBeVisible();
  });

  test('TEST-E2E-361 AC-162 AC-166: a suggested breed is saved with the pet like a typed one', async ({ page }) => {
    await script(page, { plan: [{ top: '^a cat$', score: 0.9 }, { top: 'Siamese', score: 0.7 }] });
    await openAddPet(page);
    await page.getByLabel('Nombre').fill('Misu');
    await page.getByRole('radio', { name: 'Gato' }).check();
    await page.locator('.photo-breed-field input[type="file"]').setInputFiles(await png(page));
    await expect(page.locator('#pet-breed')).toHaveValue('Siamés');
    await page.getByLabel(/Edad/).fill('3');
    const saved = page.waitForRequest((request) => request.method() === 'POST' && new URL(request.url()).pathname === '/api/owner/pets');
    await page.getByRole('button', { name: /Guardar|Agregar|Registrar/ }).last().click();
    const body = JSON.parse((await saved).postData());
    expect(Object.keys(body).sort()).toEqual(['ageYears', 'breed', 'name', 'species'].sort()); // AC-166: only text is sent
    expect(body.breed).toBe('Siamés');
    await expect(page.getByRole('heading', { level: 2, name: 'Misu' })).toBeVisible();
    await expect(page.locator('li, article', { hasText: 'Misu' }).first()).toContainText('Siamés');
  });
});

test.describe('US-036 «Revisar una foto» (SCR-UX-018)', () => {
  async function openCheck(page) {
    await signUpOwner(page.context(), { name: 'Dueña Revisión' });
    await page.goto('/owner/pets');
    await page.getByRole('link', { name: 'Revisar una foto' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Revisar una foto' })).toBeVisible();
  }

  test('TEST-E2E-362 AC-177 AC-178 AC-179: a visible issue says there is something to review, always with the not-a-diagnosis note and a way to find a vet', async ({ page }) => {
    await script(page, { plan: [{ top: 'skin with a wound', score: 0.8 }] });
    await openCheck(page);
    await expect(page.getByText('Sube una foto de la zona que te preocupa. Te diremos si vemos algo que conviene revisar.')).toBeVisible();
    const outgoing = [];
    page.on('request', (request) => outgoing.push({ method: request.method(), type: request.headers()['content-type'] ?? '', bytes: request.postDataBuffer()?.length ?? 0 }));
    await chooser(page).setInputFiles(await png(page, 1600, 1200));
    await expect(page.getByText('Parece haber algo visible que conviene revisar.')).toBeVisible();
    // AC-183: the photo is neither stored nor sent: no request carries an image or a body of any size.
    expect(outgoing.filter((r) => /multipart|image\//i.test(r.type) || (r.method !== 'GET' && r.bytes > 2000))).toEqual([]);
    await expect(page.getByText('Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Buscar un veterinario' })).toHaveAttribute('href', '/owner/home?q=consulta');
    const [call] = await calls(page);
    expect(call.template).toBe('{}');
    // AC-179: no disease, condition, cause, severity, treatment, medicine, dose, nor «no need to go».
    await expect(page.locator('.photo-check-result')).not.toContainText(/enfermedad|infecci|dermatitis|alergia|tumor|c[aá]ncer|hongo|par[aá]sit|grave|urgente|tratamiento|medicamento|dosis|pomada|antibi|no es necesario|no hace falta/i);
  });

  test('TEST-E2E-368 AC-182: «Revisar una foto» is not offered to a provider or to a visitor', async ({ browser, page }) => {
    await script(page, { plan: [] });
    const visitor = await page.context().newPage();
    await visitor.goto('/owner/pets/photo-check');
    await expect(visitor.getByRole('heading', { level: 1, name: 'Revisar una foto' })).toHaveCount(0);
    const providerContext = await browser.newContext();
    await signUpProvider(providerContext, { name: `Clínica Sin Foto ${tagOf()}` });
    const providerPage = await providerContext.newPage();
    await providerPage.goto('/owner/pets/photo-check');
    await expect(providerPage.getByRole('heading', { level: 1, name: 'Revisar una foto' })).toHaveCount(0);
    await providerPage.goto('/provider/catalog');
    await expect(providerPage.getByRole('link', { name: 'Revisar una foto' })).toHaveCount(0);
  });

  test('TEST-E2E-363 AC-180: «nothing visible» never says the pet is fine: it advises to see a vet if there are changes', async ({ page }) => {
    await script(page, { plan: [{ top: 'healthy skin and fur', score: 0.8 }] });
    await openCheck(page);
    await chooser(page).setInputFiles(await png(page));
    const result = page.locator('.photo-check-result');
    await expect(result).toContainText('No identificamos nada visible. Si notas cambios o tu mascota se ve mal, consulta a un veterinario.');
    await expect(result).toContainText('Esto no es un diagnóstico.');
    await expect(result).not.toContainText(/sana|saludable|todo bien|no tiene nada/i);
  });

  test('TEST-E2E-364 AC-181: a photo with no clear animal asks for a clearer photo; «Revisar otra foto» starts over', async ({ page }) => {
    await script(page, { plan: [{ top: 'a blurry photo', score: 0.9 }, { top: 'skin with swelling', score: 0.8 }] });
    await openCheck(page);
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText('No vemos bien a tu mascota en la foto. Toma una foto más clara de la zona.')).toBeVisible();
    await expect(page.getByText('Esto no es un diagnóstico.')).toBeVisible();
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText('Parece haber algo visible que conviene revisar.')).toBeVisible();
    await expect(page.getByText('No vemos bien a tu mascota')).toHaveCount(0);
  });

  test('TEST-E2E-365: a wrong file, a model that cannot load and «Cancelar» during the analysis are handled; no result is shown', async ({ page }) => {
    await script(page, { plan: [{ top: 'skin with a wound', score: 0.9 }], delay: 1500 });
    await openCheck(page);
    await chooser(page).setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(page.getByRole('alert')).toContainText(MSG_FILE);
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText('Analizando la foto…')).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await page.waitForTimeout(2000);
    await expect(page.locator('.photo-check-result')).toHaveCount(0);
  });

  test('TEST-E2E-366: if the model cannot be loaded the owner is told and no result is shown', async ({ page }) => {
    await script(page, { loadFail: true });
    await openCheck(page);
    await chooser(page).setInputFiles(await png(page));
    await expect(page.getByText(MSG_UNAVAILABLE)).toBeVisible();
    await expect(page.locator('.photo-check-result')).toHaveCount(0);
  });

  test('TEST-E2E-367 NFR (375 px): «Revisar una foto» fits a phone without horizontal scrolling, with and without a result', async ({ page }) => {
    await script(page, { plan: [{ top: 'skin with a wound', score: 0.8 }] });
    await openCheck(page);
    await page.setViewportSize({ width: 375, height: 812 });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await overflow()).toBeLessThanOrEqual(1);
    await chooser(page).setInputFiles(await png(page, 1200, 800));
    await expect(page.getByText('Parece haber algo visible que conviene revisar.')).toBeVisible();
    expect(await overflow()).toBeLessThanOrEqual(1);
  });

  test('TEST-E2E-369 NFR (375 px): the pet form with the photo button, the preview and the suggestion fits a phone without horizontal scrolling', async ({ page }) => {
    await script(page, { plan: [{ top: '^a dog$', score: 0.9 }, { top: 'Labrador', score: 0.6 }] });
    await signUpOwner(page.context(), { name: 'Dueña Móvil' });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/owner/pets');
    await page.getByRole('button', { name: 'Agregar mascota' }).click();
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await overflow()).toBeLessThanOrEqual(1);
    await page.getByRole('radio', { name: 'Perro' }).check();
    await page.locator('.photo-breed-field input[type="file"]').setInputFiles(await png(page, 1200, 800));
    await expect(page.locator('#pet-breed')).toHaveValue('Labrador Retriever');
    expect(await overflow()).toBeLessThanOrEqual(1);
  });
});
