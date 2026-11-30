// P07.1 (iteration 2) — Unit tests of the browser voice module client/src/voice/speech.js (COMP-014),
// with a fake `window` (no browser needed). Expected behavior: AC-121, AC-123 (recognition errors),
// AC-149, AC-150, AC-152, AC-153 (spoken answers), BR-049 (preference on this device only, a new
// reading stops the current one), NFR-008 (Spanish, es-CO), P04-ASM-032 (prices spoken as "[n] pesos")
// and P05-ASM-021 (fallback to another Spanish voice/language).
// Test ids: TEST-UT-1nn.
import { afterEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../support/harness.js';

const MODULE = pathToFileURL(join(ROOT, 'client', 'src', 'voice', 'speech.js')).href;
let loads = 0;
/** Imports a fresh copy of the module against the given fake window (the module reads window at load). */
async function load(fakeWindow) {
  globalThis.window = fakeWindow;
  return import(`${MODULE}?fresh=${++loads}`);
}
afterEach(() => { delete globalThis.window; });

function fakeSynthesis() {
  const log = [];
  class SpeechSynthesisUtterance { constructor(text) { this.text = text; } }
  const speechSynthesis = {
    getVoices: () => [{ lang: 'en-US', name: 'en' }, { lang: 'es-MX', name: 'mx' }],
    cancel: () => log.push(['cancel']),
    speak: (utterance) => { log.push(['speak', utterance.text, utterance.lang, utterance.voice?.name]); setTimeout(() => utterance.onend?.(), 0); },
  };
  return { log, window: { speechSynthesis, SpeechSynthesisUtterance, setTimeout, clearTimeout, localStorage: memoryStorage() } };
}

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), data };
}

function fakeRecognition(script) {
  const started = [];
  class Recognition {
    start() {
      started.push(this.lang);
      const step = script(this.lang);
      setTimeout(() => {
        if (step.transcript) this.onresult?.({ results: [[{ transcript: step.transcript }]] });
        if (step.error) this.onerror?.({ error: step.error });
        this.onend?.();
      }, 0);
    }
    stop() {}
  }
  return { started, Recognition };
}

describe('spoken output (US-041, US-042)', () => {
  test('TEST-UT-101 P04-ASM-032: prices are spoken as "[n] pesos"; the displayed text is not changed', async () => {
    const { toSpeech } = await load({});
    assert.equal(toSpeech('Vacunación — Perro — $ 45.000 — Clínica Patitas'), 'Vacunación — Perro — 45.000 pesos — Clínica Patitas');
    assert.equal(toSpeech('Total $1.250.000'), 'Total 1.250.000 pesos');
    assert.equal(toSpeech('Sin precio'), 'Sin precio');
  });

  test('TEST-UT-102 AC-149 NFR-008 P05-ASM-021: an answer is read in Spanish (es-CO), with a Spanish voice when one exists', async () => {
    const { log, window } = fakeSynthesis();
    const { speak, synthesisSupported } = await load(window);
    assert.equal(synthesisSupported(), true);
    await new Promise((resolve) => speak('Hola, soy el asistente.', { onEnd: resolve }));
    const spoken = log.filter((entry) => entry[0] === 'speak');
    assert.deepEqual(spoken, [['speak', 'Hola, soy el asistente.', 'es-CO', 'mx']]);
  });

  test('TEST-UT-103 AC-150 AC-153 BR-049: a new reading cancels the current one; stop cancels and the old reading reports nothing more', async () => {
    const { log, window } = fakeSynthesis();
    let firstEnded = 0;
    window.speechSynthesis.speak = (utterance) => log.push(['speak', utterance.text]); // never ends by itself
    const { speak, stopSpeaking } = await load(window);
    speak('primera respuesta', { onEnd: () => { firstEnded += 1; } });
    speak('segunda respuesta');
    assert.deepEqual(log, [['cancel'], ['speak', 'primera respuesta'], ['cancel'], ['speak', 'segunda respuesta']]);
    stopSpeaking();
    assert.deepEqual(log.at(-1), ['cancel']);
    assert.equal(firstEnded, 0, 'a superseded reading does not report its end');
  });

  test('TEST-UT-104 AC-154 AC-158 EDGE-043: without speech synthesis nothing is spoken and support is reported as absent', async () => {
    const { speak, synthesisSupported, recognitionSupported } = await load({});
    assert.equal(synthesisSupported(), false);
    assert.equal(recognitionSupported(), false);
    assert.doesNotThrow(() => speak('texto'));
  });

  test('TEST-UT-105 AC-151 AC-152 BR-049: voice replies are on by default; muting is remembered on this device; broken storage falls back to on', async () => {
    const storage = memoryStorage();
    const { getVoiceReplies, setVoiceReplies } = await load({ localStorage: storage });
    assert.equal(getVoiceReplies(), true, 'on the first time');
    setVoiceReplies(false);
    assert.equal(getVoiceReplies(), false);
    setVoiceReplies(true);
    assert.equal(getVoiceReplies(), true);
    const broken = await load({ get localStorage() { throw new Error('blocked'); } });
    assert.equal(broken.getVoiceReplies(), true);
    assert.doesNotThrow(() => broken.setVoiceReplies(false));
  });

  test('TEST-UT-106 DEF-101 AC-149 P04-ASM-032: pauses fall between phrases, never inside a price, a time or "a. m."', async () => {
    const { log, window } = fakeSynthesis();
    const { speak, toSpeech } = await load(window);
    const answer = toSpeech('Encontré 1 resultado para «vacunación». Te muestro 1: Vacunación — Perro — $ 45.000 — Clínica Patitas. '
      + 'Clínica Patitas atiende: lunes de 8:00 a. m. a 12:00 p. m.; martes de 2:00 p. m. a 6:00 p. m.');
    await new Promise((resolve) => speak(answer, { onPause: () => {}, onEnd: resolve }));
    const utterances = log.filter((entry) => entry[0] === 'speak').map((entry) => entry[1]);
    assert.ok(utterances.length > 1, 'the answer is still read phrase by phrase');
    for (const piece of ['45.000 pesos', '8:00 a. m.', '12:00 p. m.', '2:00 p. m.', '6:00 p. m.']) {
      assert.ok(utterances.some((u) => u.includes(piece)), `"${piece}" is spoken in one piece: ${utterances.join(' | ')}`);
    }
    assert.equal(utterances.join(' '), answer, 'nothing is lost or added');
  });
});

describe('voice input (US-035, US-036)', () => {
  test('TEST-UT-110 AC-115: the recognized text is returned', async () => {
    const { Recognition } = fakeRecognition(() => ({ transcript: ' busco vacunación ' }));
    const { listenOnce, recognitionSupported } = await load({ SpeechRecognition: Recognition });
    assert.equal(recognitionSupported(), true);
    assert.deepEqual(await listenOnce().promise, { transcript: 'busco vacunación' });
  });

  test('TEST-UT-111 AC-121 AC-123 EDGE-034 EDGE-035: denied permission and silence are told apart', async () => {
    const quiet = console.warn;
    console.warn = () => {};
    try {
      for (const [error, kind] of [['not-allowed', 'not_allowed'], ['no-speech', 'no_speech'], [undefined, 'no_speech'], ['audio-capture', 'no_microphone'], ['network', 'unavailable']]) {
        const { Recognition } = fakeRecognition(() => ({ error }));
        const { listenOnce } = await load({ SpeechRecognition: Recognition });
        await assert.rejects(listenOnce().promise, (e) => e.kind === kind, String(error));
      }
    } finally {
      console.warn = quiet;
    }
  });

  test('TEST-UT-112 P05-ASM-021: if es-CO is not supported, the same session is retried once with es-ES', async () => {
    const quiet = console.warn;
    console.warn = () => {};
    try {
      const { started, Recognition } = fakeRecognition((lang) => (lang === 'es-CO' ? { error: 'language-not-supported' } : { transcript: 'baño' }));
      const { listenOnce } = await load({ webkitSpeechRecognition: Recognition });
      assert.deepEqual(await listenOnce().promise, { transcript: 'baño' });
      assert.deepEqual(started, ['es-CO', 'es-ES']);
    } finally {
      console.warn = quiet;
    }
  });
});
