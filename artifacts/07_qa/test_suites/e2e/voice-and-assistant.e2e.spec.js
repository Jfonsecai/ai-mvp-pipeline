// P07.1 (iteration 2) — Browser tests of voice search (US-035), the assistant (US-036, US-040, US-041)
// and "Escuchar" (US-042), with the browser speech APIs replaced by deterministic fakes (qa-helpers.js
// installSpeech): headless Chromium has neither a microphone nor an audible voice. What is verified is the
// application's behavior around those APIs (texts, states, language, stop/cancel, the remembered choice),
// not the quality of real recognition or synthesis.
// Expected texts: UX_SPEC_V3 (SCR-UX-004 voice, SCR-UX-018, COMP-UX-023/026/027, MSG-VOICE-*), REQUIREMENTS_V4.
// Test ids: TEST-E2E-1nn.
import { expect, test } from '@playwright/test';
import {
  api, book, finishReading, installSpeech, providerIdOf, publishService, queueSpeech, signUpOwner, signUpProvider, spoken, tomorrowAt,
} from './qa-helpers.js';

const MSG = {
  heard: (t) => `Escuché: «${t}»`,
  empty: 'Dinos qué servicio o producto necesitas, por ejemplo: «vacuna para mi gato».',
  nohear: 'No te escuchamos. Intenta de nuevo o escribe tu búsqueda.',
  denied: 'No tenemos permiso para usar el micrófono. Puedes escribir, o permitir el micrófono en la configuración del navegador.',
};

/** A word unique to one test, made of consonants so it is never a species or filler word. */
const uniqueTag = () => Array.from({ length: 6 }, () => 'bcdfghjklmnprstvz'[Math.floor(Math.random() * 17)]).join('');

/**
 * A clinic with a dog vaccination and a cat bath, and an owner signed in on `page`. All browser tests share one
 * schema, so names carry a per-test tag: «Vacunación <tag>», «Baño felino <tag>», «Clínica Voz <tag>».
 */
async function world(browser, page) {
  const tag = uniqueTag();
  const providerContext = await browser.newContext();
  const clinic = `Clínica Voz ${tag}`;
  await signUpProvider(providerContext, { name: clinic, phone: '6015550199', address: 'Carrera 15 # 93-40' });
  const vaccine = await publishService(providerContext, { name: `Vacunación ${tag}`, priceCop: 45000, species: 'dog', modality: 'both' });
  await publishService(providerContext, { name: `Baño felino ${tag}`, priceCop: 30000, species: 'cat', modality: 'clinic' });
  const owner = await signUpOwner(page.context());
  return { providerContext, vaccine, owner, tag, clinic };
}

test.describe('US-035 voice search', () => {
  test('TEST-E2E-101 AC-115 AC-117 AC-118: a spoken phrase fills the box and the filter, shows what was heard, and can be edited', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext, tag } = await world(browser, page);
    await page.goto('/owner/home');
    await queueSpeech(page, { transcript: `busco vacunación ${tag} para mi perro` });
    await page.getByRole('button', { name: 'Buscar por voz' }).click();
    await expect(page.getByText(MSG.heard(`busco vacunación ${tag} para mi perro`))).toBeVisible();
    await expect(page.getByLabel('Servicio, producto o proveedor')).toHaveValue(`vacunación ${tag}`);
    await expect(page.getByRole('radio', { name: 'Perro' })).toBeChecked();
    const results = page.getByRole('region', { name: 'Resultados de búsqueda' });
    await expect(results).toContainText(`Vacunación ${tag}`);
    await expect(results).not.toContainText('Baño felino');

    await page.getByLabel('Servicio, producto o proveedor').fill(`baño felino ${tag}`);
    await page.getByRole('radio', { name: 'Todas' }).check({ force: true });
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(results).toContainText(`Baño felino ${tag}`);
    await providerContext.close();
  });

  test('TEST-E2E-102 AC-116 AC-120 AC-121 AC-123: listening state and stop; nothing left, nothing heard and denied microphone are explained', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext } = await world(browser, page);
    await page.goto('/owner/home');
    const mic = page.getByRole('button', { name: 'Buscar por voz' });

    await queueSpeech(page, { hold: true });
    await mic.click();
    await expect(page.getByText('Escuchando… toca para detener')).toBeVisible();
    await expect(mic).toHaveAttribute('aria-pressed', 'true');
    await mic.click();
    await expect(page.getByText('Escuchando… toca para detener')).toHaveCount(0);
    expect(await page.evaluate(() => window.__qaStopped)).toBe(true);

    await queueSpeech(page, { transcript: 'para mi gato' });
    await mic.click();
    await expect(page.getByText(MSG.empty)).toBeVisible();

    await queueSpeech(page, { error: 'no-speech' });
    await mic.click();
    await expect(page.getByText(MSG.nohear)).toBeVisible();

    await queueSpeech(page, { error: 'not-allowed' });
    await mic.click();
    await expect(page.getByText(MSG.denied)).toBeVisible();
    await expect(mic).toBeVisible();
    await expect(page.getByLabel('Servicio, producto o proveedor')).toBeEditable();
    await providerContext.close();
  });

  test('TEST-E2E-103 AC-122 EDGE-033: without voice input there is no microphone and typed search works', async ({ browser, page }) => {
    await installSpeech(page, { recognition: 'none' });
    const { providerContext, tag } = await world(browser, page);
    await page.goto('/owner/home');
    await expect(page.getByRole('button', { name: 'Buscar por voz' })).toHaveCount(0);
    await page.getByLabel('Servicio, producto o proveedor').fill(`vacunación ${tag}`);
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Resultados de búsqueda' })).toContainText(`Vacunación ${tag}`);
    await providerContext.close();
  });
});

test.describe('US-036, US-040, US-041 the assistant', () => {
  test('TEST-E2E-110 AC-124 AC-125 AC-149 AC-152: typed question answered, added to the conversation and read aloud in Spanish (voice on by default)', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext, tag } = await world(browser, page);
    await page.goto('/owner/assistant');
    await expect(page.getByRole('heading', { name: 'Asistente', level: 1 })).toBeVisible();
    await expect(page.getByLabel('Pregunta para el asistente')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Preguntar por voz' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Voz activada/ })).toHaveAttribute('aria-pressed', 'true');

    await page.getByLabel('Pregunta para el asistente').fill(`¿Quién ofrece vacunación ${tag}?`);
    await page.getByRole('button', { name: 'Enviar' }).click();
    const log = page.getByRole('log', { name: 'Conversación con el asistente' });
    await expect(log).toContainText(`¿Quién ofrece vacunación ${tag}?`);
    await expect(log).toContainText(`Encontré 1 resultado para «vacunación ${tag}». Te muestro 1:`);
    await expect(log.getByRole('link', { name: /Vacunación/ })).toBeVisible();
    await finishReading(page);
    // P04-ASM-032: the price is spoken in one piece, "45.000 pesos" (not "45." and then "000 pesos").
    const utterances = await page.evaluate(() => window.__qaSpoken.map((u) => u.text));
    expect(utterances.some((u) => u.includes('45.000 pesos')), utterances.join(' | ')).toBe(true);
    expect(await page.evaluate(() => window.__qaSpoken.every((u) => u.lang === 'es-CO'))).toBe(true);
    await providerContext.close();
  });

  test('TEST-E2E-111 AC-148: the first view starts with a short greeting that includes example questions', async ({ page }) => {
    await installSpeech(page);
    await signUpOwner(page.context());
    await page.goto('/owner/assistant');
    const first = page.getByRole('log', { name: 'Conversación con el asistente' }).locator('li').first();
    await expect(first).toContainText('Hola');
    // UX_SPEC_V3 MSG-AST-GREETING: examples such as «¿Qué veterinarias hay?» and «¿Cuándo es mi próxima cita?».
    await expect(first).toContainText('«¿Qué veterinarias hay?»');
  });

  test('TEST-E2E-112 AC-150 AC-153 BR-049: "Detener lectura" stops the reading and keeps the text; a new question stops the current reading', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext, tag } = await world(browser, page);
    await page.goto('/owner/assistant');
    const ask = async (q) => {
      await page.getByLabel('Pregunta para el asistente').fill(q);
      await page.getByRole('button', { name: 'Enviar' }).click();
    };
    await ask('¿Qué veterinarias hay?');
    const stop = page.getByRole('button', { name: 'Detener lectura' });
    await expect(stop).toBeVisible(); // COMP-UX-026: shown only while an answer is being read
    const cancelsBefore = await page.evaluate(() => window.__qaCancels);
    await stop.click();
    expect(await page.evaluate(() => window.__qaCancels)).toBeGreaterThan(cancelsBefore);
    await expect(stop).toBeHidden();
    await expect(page.getByRole('log')).toContainText(/Hay \d+ veterinarias y veterinarios en VetCare/);

    await ask('Ayuda');
    await expect(stop).toBeVisible();
    const beforeNew = await page.evaluate(() => window.__qaCancels);
    await ask(`¿Quién ofrece vacunación ${tag}?`);
    await expect(page.getByRole('log')).toContainText('Encontré 1 resultado');
    expect(await page.evaluate(() => window.__qaCancels)).toBeGreaterThan(beforeNew);
    await providerContext.close();
  });

  test('TEST-E2E-113 AC-151 BR-049 AC-127: muting is remembered after reloading; the conversation is not', async ({ page }) => {
    await installSpeech(page);
    await signUpOwner(page.context());
    await page.goto('/owner/assistant');
    await page.getByLabel('Pregunta para el asistente').fill('Ayuda');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByRole('log')).toContainText('Puedes preguntarme:');
    await page.getByRole('button', { name: /Voz activada/ }).click();
    await expect(page.getByRole('button', { name: /Voz desactivada/ })).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    await expect(page.getByRole('button', { name: /Voz desactivada/ })).toBeVisible();
    await expect(page.getByRole('log')).not.toContainText('Puedes preguntarme:');
    const spokenBefore = await page.evaluate(() => window.__qaSpoken.length);
    await page.getByLabel('Pregunta para el asistente').fill('Ayuda');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByRole('log')).toContainText('Puedes preguntarme:');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.__qaSpoken.length)).toBe(spokenBefore);
  });

  test('TEST-E2E-114 AC-126 AC-129: a spoken question is marked "Por voz" and answered like a typed one; an action request points to Mis citas', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext } = await world(browser, page);
    await page.goto('/owner/assistant');
    await queueSpeech(page, { transcript: 'Cancela mi cita' });
    await page.getByRole('button', { name: 'Preguntar por voz' }).click();
    const log = page.getByRole('log');
    await expect(log).toContainText('Por voz');
    await expect(log).toContainText('Solo puedo darte información. Para cancelar o reprogramar, ve a Mis citas.');
    await log.getByRole('link', { name: 'Ir a Mis citas' }).click();
    await expect(page).toHaveURL(/\/owner\/appointments$/);
    await providerContext.close();
  });

  test('TEST-E2E-115 AC-154 EDGE-043: without voice output the answers are text only and there are no voice reply controls', async ({ page }) => {
    await installSpeech(page, { synthesis: 'none' });
    await signUpOwner(page.context());
    await page.goto('/owner/assistant');
    await expect(page.getByRole('button', { name: /Voz activada|Voz desactivada/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Detener lectura' })).toHaveCount(0);
    await page.getByLabel('Pregunta para el asistente').fill('Ayuda');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByRole('log')).toContainText('Puedes preguntarme:');
  });

  test('TEST-E2E-116 AC-128 BR-041: a provider is not offered the assistant and cannot open it', async ({ page }) => {
    await signUpProvider(page.context(), { name: 'Clínica Sin Asistente QA' });
    await page.goto('/provider/appointments');
    await expect(page.getByRole('link', { name: 'Asistente' })).toHaveCount(0);
    await page.goto('/owner/assistant');
    await expect(page.getByRole('heading', { name: 'Asistente', level: 1 })).toHaveCount(0);
    await expect(page.getByLabel('Pregunta para el asistente')).toHaveCount(0);
  });
});

test.describe('US-042 Escuchar', () => {
  test('TEST-E2E-120 AC-155 AC-157: the provider profile summary is read aloud; "Detener" and leaving the screen stop it', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext, tag, clinic } = await world(browser, page);
    const id = await providerIdOf(page.context(), `Vacunación ${tag}`);
    await page.goto(`/owner/providers/${id}`);
    await page.getByRole('button', { name: /Escuchar/ }).click();
    await expect(page.getByRole('button', { name: /Detener/ })).toBeVisible();
    await finishReading(page);
    const said = await spoken(page);
    for (const part of [clinic, 'Carrera 15', '6015550199', '2']) expect(said).toContain(part);
    expect(said.toLowerCase()).toMatch(/cl[ií]nica/);

    await page.getByRole('button', { name: /Escuchar/ }).click();
    await page.getByRole('button', { name: /Detener/ }).click();
    await expect(page.getByRole('button', { name: /Escuchar/ })).toBeVisible();

    await page.getByRole('button', { name: /Escuchar/ }).click();
    const cancels = await page.evaluate(() => window.__qaCancels);
    await page.getByRole('link', { name: 'Mis citas' }).first().click();
    await expect(page).toHaveURL(/\/owner\/appointments$/);
    await expect.poll(() => page.evaluate(() => window.__qaCancels), { message: 'leaving the screen stops the reading' }).toBeGreaterThan(cancels);
    await providerContext.close();
  });

  test('TEST-E2E-121 AC-156: an appointment is read with date, time, service, provider, pet, modality and status', async ({ browser, page }) => {
    await installSpeech(page);
    const { providerContext, vaccine, owner, tag, clinic } = await world(browser, page);
    await book(page.context(), { serviceId: vaccine.id, petId: owner.petId, startsAt: tomorrowAt(10), modality: 'home', visitAddress: 'Calle 1 # 2-3' });
    await page.goto('/owner/appointments');
    await page.locator('.appointment-card').filter({ hasText: `Vacunación ${tag}` }).getByRole('button', { name: /Escuchar/ }).click();
    await finishReading(page);
    const said = (await spoken(page)).toLowerCase();
    for (const part of [`vacunación ${tag}`, clinic.toLowerCase(), 'firulais', 'domicilio', 'programada', '10:00']) expect(said).toContain(part);
    await providerContext.close();
  });

  test('TEST-E2E-122 AC-158: without voice output there is no "Escuchar" on the profile or the appointments', async ({ browser, page }) => {
    await installSpeech(page, { synthesis: 'none' });
    const { providerContext, vaccine, owner, tag, clinic } = await world(browser, page);
    await book(page.context(), { serviceId: vaccine.id, petId: owner.petId, startsAt: tomorrowAt(11), modality: 'clinic' });
    const id = await providerIdOf(page.context(), `Vacunación ${tag}`);
    await page.goto(`/owner/providers/${id}`);
    await expect(page.getByRole('heading', { name: clinic, level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /Escuchar/ })).toHaveCount(0);
    await page.goto('/owner/appointments');
    await expect(page.locator('.appointment-card').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Escuchar/ })).toHaveCount(0);
    expect((await api(page.context(), 'GET', '/api/owner/appointments')).body.appointments.length).toBe(1);
    await providerContext.close();
  });
});
