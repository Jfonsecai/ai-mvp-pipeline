// Helpers of the QA browser suite (not a test file).
// - Data is created through the real API from the browser context, so the context is signed in.
// - The browser speech APIs are replaced by deterministic fakes injected before the app loads:
//   headless Chromium has no microphone and no audible voice, and the app reads support at load time.
import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';

export const PASSWORD = 'qa-e2e-password-1';
const origin = () => process.env.VETCARE_QA_APP_ORIGIN;

export async function api(context, method, path, data) {
  const response = await context.request.fetch(path, {
    method,
    headers: method === 'GET' ? {} : { origin: origin(), 'content-type': 'application/json' },
    data: data === undefined ? undefined : JSON.stringify(data),
  });
  const text = await response.text();
  return { status: response.status(), body: text ? JSON.parse(text) : undefined };
}

async function ok(promise, label) {
  const response = await promise;
  expect(response.status, `${label}: ${JSON.stringify(response.body)}`).toBeLessThan(300);
  return response.body;
}

export const email = (label) => `${label}-${randomUUID().slice(0, 8)}@example.test`;

/** Signs up an owner in this browser context (the context is then signed in as that owner). */
export async function signUpOwner(context, { name = 'Dueña QA', pet = { name: 'Firulais', species: 'dog', breed: 'Criollo', ageYears: 4 } } = {}) {
  const body = { name, email: email('owner'), password: PASSWORD, pet };
  await ok(api(context, 'POST', '/api/auth/sign-up/owner', body), 'owner sign-up');
  const pets = (await api(context, 'GET', '/api/owner/pets')).body.pets;
  return { ...body, petId: pets[0].id };
}

/** Signs up a provider with every day open 06:00-22:00 Bogota, so tomorrow always has slots. */
export async function signUpProvider(context, { type = 'clinic', name = 'Clínica QA', phone = '6015551234', address = 'Calle 80 # 10-20' } = {}) {
  const body = { name, email: email('provider'), password: PASSWORD, providerType: type, ...(type === 'clinic' ? { address } : {}) };
  await ok(api(context, 'POST', '/api/auth/sign-up/provider', body), 'provider sign-up');
  await ok(api(context, 'PUT', '/api/provider/profile', {
    publicName: name, contactPhone: phone, contactEmail: body.email, ...(type === 'clinic' ? { address } : {}),
  }), 'profile');
  await ok(api(context, 'PUT', '/api/provider/working-hours', {
    days: [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({ weekday, works: true, startHour: 6, endHour: 22 })),
  }), 'hours');
  return body;
}

/** The provider id, as an owner finds it through the search (the session does not expose ids). */
export async function providerIdOf(ownerContext, offeringName) {
  const results = (await api(ownerContext, 'GET', `/api/search?q=${encodeURIComponent(offeringName)}`)).body.results;
  return results[0].provider.id;
}

/** Lets a reading of the fake synthesis run to its end, segment by segment. */
export async function finishReading(page) {
  await page.evaluate(async () => {
    for (let i = 0; i < 60 && window.__qaReading; i += 1) {
      window.__qaEndReading();
      await new Promise((resolve) => setTimeout(resolve, 450));
    }
  });
}

export async function publishService(context, body) {
  return ok(api(context, 'POST', '/api/provider/services', { priceCop: 50000, species: 'dog', ...body }), 'publish service');
}

export async function publishProduct(context, body) {
  return ok(api(context, 'POST', '/api/provider/products', { priceCop: 30000, species: 'dog', ...body }), 'publish product');
}

/** Tomorrow's date in Bogota (YYYY-MM-DD) and an ISO start at the given Bogota hour. */
export function tomorrowAt(hour, plusDays = 1) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
  const date = new Date(`${today}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + plusDays);
  const day = date.toISOString().slice(0, 10);
  return `${day}T${String(hour).padStart(2, '0')}:00:00-05:00`;
}

export async function book(context, { serviceId, petId, startsAt, modality, visitAddress }) {
  return ok(api(context, 'POST', '/api/owner/appointments', {
    serviceId, petId, startsAt, ...(modality ? { modality } : {}), ...(visitAddress ? { visitAddress } : {}),
  }), 'booking');
}

/**
 * Installs fake speech APIs before any page script runs.
 * recognition: 'fake' (scripted results from window.__qaSpeech), or 'none' (unsupported);
 * synthesis: 'fake' (records utterances in window.__qaSpoken and cancels in window.__qaCancels), or 'none'.
 */
export async function installSpeech(page, { recognition = 'fake', synthesis = 'fake' } = {}) {
  await page.addInitScript(({ recognition, synthesis }) => {
    window.__qaSpeech = [];
    window.__qaSpoken = [];
    window.__qaCancels = 0;
    if (recognition === 'none') {
      delete window.SpeechRecognition;
      delete window.webkitSpeechRecognition;
    } else {
      class FakeRecognition {
        start() {
          window.__qaStarted = (window.__qaStarted ?? 0) + 1;
          const step = window.__qaSpeech.shift() ?? {};
          this.__step = step;
          if (step.hold) { window.__qaHeld = this; return; }
          setTimeout(() => this.__finish(), step.delay ?? 30);
        }
        __finish() {
          const step = this.__step ?? {};
          if (step.transcript) this.onresult?.({ results: [[{ transcript: step.transcript }]] });
          if (step.error) this.onerror?.({ error: step.error });
          this.onend?.();
        }
        stop() { window.__qaStopped = true; setTimeout(() => this.onend?.(), 0); }
      }
      window.SpeechRecognition = FakeRecognition;
      window.webkitSpeechRecognition = FakeRecognition;
    }
    if (synthesis === 'none') {
      delete window.SpeechSynthesisUtterance;
    } else {
      class FakeUtterance { constructor(text) { this.text = text; } }
      const fake = {
        getVoices: () => [{ lang: 'es-CO', name: 'QA es-CO' }],
        cancel: () => { window.__qaCancels += 1; window.__qaReading = null; },
        speak: (utterance) => {
          window.__qaSpoken.push({ text: utterance.text, lang: utterance.lang });
          window.__qaReading = utterance;
          setTimeout(() => utterance.onstart?.(), 0);
          // Readings never end by themselves, so a test can stop them; window.__qaEndReading() ends one.
        },
        speaking: false,
        pending: false,
      };
      window.__qaEndReading = () => { const u = window.__qaReading; window.__qaReading = null; u?.onend?.(); };
      window.SpeechSynthesisUtterance = FakeUtterance;
      Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
    }
  }, { recognition, synthesis });
}

export const spoken = (page) => page.evaluate(() => window.__qaSpoken.map((u) => u.text).join(' | '));
export const queueSpeech = (page, ...steps) => page.evaluate((s) => { window.__qaSpeech.push(...s); }, steps);
