// P07.1 (iteration 3) — Unit tests of the photo-recognition decision rules (COMP-015, IF-048):
// client/src/photo/labels.js and the input guards of client/src/photo/recognizer.js.
// These tests feed the decision functions the score lists a classifier would return, so they verify the
// RULES (BR-055 categories, BR-057 breed lists, BR-058/BR-059 indications, FR-053 "not recognized", the
// confidence thresholds of P02-ASM-025) and NOT the quality of the real model: that is the model trial,
// reported separately. Expected values come from REQUIREMENTS_V5 (BR-055..BR-060, P02-ASM-022/-023) and
// ARCHITECTURE_V5 (thresholds 0.35 search, 0.25 breed, 0.40 visible check; tunable). Test ids: TEST-PH-1nn.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BREED_MIN_SCORE, BREED_SPECIES_PROMPTS, CHECK_MIN_SCORE, CHECK_PROMPTS, SEARCH_MIN_SCORE, SEARCH_PROMPTS,
  breedSpeciesMatches, classifyBreedPredictions, classifySearchPredictions, classifyVisibleCheckPredictions,
  getBreedPrompts, resolvePhotoSearchTarget,
} from '../../../../client/src/photo/labels.js';
import { PhotoRecognitionError, photoSupported, recognizePhoto, validatePhotoFile } from '../../../../client/src/photo/recognizer.js';

const only = (label, score = 0.9) => [{ label, score }, { label: 'a person', score: 1 - score }];
// Used at the thresholds: the label under test is the best score even when it is low (a runner-up of 0).
const alone = (label, score) => [{ label, score }, { label: 'a person', score: 0 }];
const promptMatching = (pattern, list = SEARCH_PROMPTS) => {
  const found = list.filter((p) => pattern.test(p));
  assert.equal(found.length, 1, `exactly one prompt matches ${pattern}: ${found}`);
  return found[0];
};

// BR-055 and P02-ASM-023, copied from REQUIREMENTS_V5.
const BR055_QUERIES = ['alimento', 'snack', 'arena', 'collar', 'correa', 'juguete', 'cama', 'shampoo', 'cepillo', 'medicamento', 'suplemento', 'transportador'];
const DOG_LIST = ['Criollo / mestizo', 'Labrador Retriever', 'Golden Retriever', 'Pastor Alemán', 'Bulldog Francés', 'Bulldog Inglés', 'Poodle', 'Chihuahua', 'Yorkshire Terrier', 'Shih Tzu', 'Beagle', 'Pug', 'Schnauzer', 'Pitbull', 'Rottweiler', 'Husky Siberiano', 'Dachshund', 'Border Collie', 'Cocker Spaniel', 'Maltés'];
const CAT_LIST = ['Criollo / mestizo', 'Siamés', 'Persa', 'Maine Coon', 'Bengalí', 'Esfinge', 'Ragdoll', 'Británico de pelo corto', 'Angora'];

describe('search by photo (US-044, US-045; BR-055, FR-052, FR-053)', () => {
  test('TEST-PH-101 BR-055: the categories produce exactly the twelve search texts of the rule, in Spanish', () => {
    const produced = new Set();
    for (const prompt of SEARCH_PROMPTS) {
      const r = classifySearchPredictions(only(prompt));
      if (r.status === 'recognized') produced.add(r.query);
    }
    assert.deepEqual([...produced].sort(), [...BR055_QUERIES].sort());
  });

  test('TEST-PH-102 AC-167: a bag of cat litter gives "arena" and does not set the species filter', () => {
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/cat litter/))), { status: 'recognized', query: 'arena', species: null });
  });

  test('TEST-PH-103 AC-173 AC-174: dry dog food gives "alimento" for dogs and dry cat food "alimento" for cats', () => {
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/dry dog food/))), { status: 'recognized', query: 'alimento', species: 'dog' });
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/dry cat food/))), { status: 'recognized', query: 'alimento', species: 'cat' });
  });

  test('TEST-PH-104 AC-175: dog treats give "snack" for dogs (and cat treats for cats)', () => {
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/^dog treats$/))), { status: 'recognized', query: 'snack', species: 'dog' });
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/^cat treats$/))), { status: 'recognized', query: 'snack', species: 'cat' });
  });

  test('TEST-PH-105 AC-176 FR-052: pet food or treats for no species in particular give the text and no species; only food and treats ever set a species', () => {
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/bag of pet food/))), { status: 'recognized', query: 'alimento', species: null });
    assert.deepEqual(classifySearchPredictions(only(promptMatching(/^pet treats$/))), { status: 'recognized', query: 'snack', species: null });
    for (const prompt of SEARCH_PROMPTS) {
      const r = classifySearchPredictions(only(prompt));
      if (r.status === 'recognized' && r.species !== null) assert.ok(['alimento', 'snack'].includes(r.query), `${r.query} must not set a species`);
    }
  });

  test('TEST-PH-106 AC-176: with no species recognized the owner\'s current filter is kept; a recognized species replaces it', () => {
    const generic = { status: 'recognized', query: 'alimento', species: null };
    assert.deepEqual(resolvePhotoSearchTarget(generic, 'cat'), { query: 'alimento', species: 'cat' });
    assert.deepEqual(resolvePhotoSearchTarget(generic, 'all'), { query: 'alimento', species: 'all' });
    assert.deepEqual(resolvePhotoSearchTarget({ status: 'recognized', query: 'alimento', species: 'dog' }, 'cat'), { query: 'alimento', species: 'dog' });
  });

  test('TEST-PH-107 AC-169 FR-053: below the confidence threshold, or on something that is not a category, nothing is suggested', () => {
    const litter = promptMatching(/cat litter/);
    assert.equal(classifySearchPredictions(alone(litter, SEARCH_MIN_SCORE)).status, 'recognized', 'at the threshold');
    assert.equal(classifySearchPredictions(alone(litter, SEARCH_MIN_SCORE - 0.001)).status, 'not_recognized', 'just under');
    for (const distractor of ['a person', 'a landscape', 'a room', 'a dog', 'a cat', 'food for people']) {
      assert.deepEqual(classifySearchPredictions(only(distractor, 0.99)), { status: 'not_recognized' }, distractor);
    }
    assert.deepEqual(classifySearchPredictions(only('something never asked for', 0.99)), { status: 'not_recognized' });
    assert.equal(resolvePhotoSearchTarget({ status: 'not_recognized' }, 'dog'), null, 'no search target, so no search runs');
  });

  test('TEST-PH-108: malformed classifier output never produces a suggestion and never throws', () => {
    for (const bad of [undefined, null, [], 'x', 5, [null], [{}], [{ label: 1, score: 0.9 }], [{ label: promptMatching(/cat litter/), score: NaN }], [{ label: promptMatching(/cat litter/), score: Infinity }]]) {
      assert.deepEqual(classifySearchPredictions(bad), { status: 'not_recognized' }, JSON.stringify(bad));
    }
  });

  test('TEST-PH-109 the best score wins regardless of order, so an unsorted classifier output is handled', () => {
    const litter = promptMatching(/cat litter/);
    const collar = promptMatching(/pet collar/);
    assert.equal(classifySearchPredictions([{ label: collar, score: 0.4 }, { label: litter, score: 0.55 }]).query, 'arena');
    assert.equal(classifySearchPredictions([{ label: litter, score: 0.55 }, { label: collar, score: 0.4 }]).query, 'arena');
  });
});

describe('breed suggestion (US-043; BR-057, FR-054, FR-053)', () => {
  test('TEST-PH-120 P02-ASM-023: the prompts cover exactly the dog list and the cat list, each including "Criollo / mestizo"', () => {
    const breedsFor = (species) => getBreedPrompts(species).map((prompt) => {
      const r = classifyBreedPredictions(only(prompt), species);
      assert.equal(r.status, 'recognized', prompt);
      return r.breed;
    });
    assert.deepEqual(breedsFor('dog').sort(), [...DOG_LIST].sort());
    assert.deepEqual(breedsFor('cat').sort(), [...CAT_LIST].sort());
    assert.deepEqual(getBreedPrompts('hamster'), []);
    assert.deepEqual(getBreedPrompts(undefined), []);
  });

  test('TEST-PH-121 AC-161 BR-057: the suggested breed is always taken from the chosen species\' list', () => {
    for (const species of ['dog', 'cat']) {
      const list = species === 'dog' ? DOG_LIST : CAT_LIST;
      for (const prompt of getBreedPrompts(species)) assert.ok(list.includes(classifyBreedPredictions(only(prompt), species).breed));
    }
  });

  test('TEST-PH-122 BR-057: a breed of the other species is never suggested (a Siamese cat for a dog, a Poodle for a cat)', () => {
    const siamese = getBreedPrompts('cat').find((p) => /Siamese/.test(p));
    const poodle = getBreedPrompts('dog').find((p) => /Poodle/.test(p));
    assert.deepEqual(classifyBreedPredictions(only(siamese, 0.9), 'dog'), { status: 'not_recognized' });
    assert.deepEqual(classifyBreedPredictions(only(poodle, 0.9), 'cat'), { status: 'not_recognized' });
    assert.deepEqual(classifyBreedPredictions(only(poodle, 0.9), 'hamster'), { status: 'not_recognized' });
  });

  test('TEST-PH-123 AC-163 FR-053: below the breed threshold, or a malformed result, suggests nothing', () => {
    const lab = getBreedPrompts('dog').find((p) => /Labrador/.test(p));
    assert.equal(classifyBreedPredictions(alone(lab, BREED_MIN_SCORE), 'dog').breed, 'Labrador Retriever', 'at the threshold');
    assert.deepEqual(classifyBreedPredictions(alone(lab, BREED_MIN_SCORE - 0.001), 'dog'), { status: 'not_recognized' });
    for (const bad of [undefined, null, [], [{ label: lab }], [{ label: lab, score: 'high' }]]) {
      assert.deepEqual(classifyBreedPredictions(bad, 'dog'), { status: 'not_recognized' });
    }
  });

  test('TEST-PH-124 AC-163 AC-164 BR-057: the species gate accepts only the chosen species as the best match', () => {
    assert.equal(breedSpeciesMatches(only('a dog'), 'dog'), true);
    assert.equal(breedSpeciesMatches(only('a cat'), 'cat'), true);
    assert.equal(breedSpeciesMatches(only('a cat'), 'dog'), false, 'a cat photo for a dog');
    assert.equal(breedSpeciesMatches(only('a dog'), 'cat'), false);
    assert.equal(breedSpeciesMatches(only('something that is not an animal'), 'dog'), false, 'no animal');
    assert.equal(breedSpeciesMatches(only('a dog'), undefined), false, 'species not chosen');
    assert.equal(breedSpeciesMatches(only('a dog'), 'hamster'), false);
    assert.equal(breedSpeciesMatches(undefined, 'dog'), false);
    assert.deepEqual([...BREED_SPECIES_PROMPTS], ['a dog', 'a cat', 'something that is not an animal']);
  });
});

describe('visible-issue check (US-046; BR-058, BR-059, FR-053)', () => {
  const issue = CHECK_PROMPTS.filter((p) => /wound|redness|swelling|hair loss/.test(p));
  const healthy = CHECK_PROMPTS.filter((p) => /healthy/.test(p));
  const unclear = CHECK_PROMPTS.filter((p) => /does not show an animal|blurry/.test(p));
  const spread = (prompts, total) => prompts.map((label) => ({ label, score: total / prompts.length }));

  test('TEST-PH-130 the prompt set has the three groups and nothing else', () => {
    assert.equal(issue.length + healthy.length + unclear.length, CHECK_PROMPTS.length);
    assert.ok(issue.length > 0 && healthy.length > 0 && unclear.length > 0);
  });

  test('TEST-PH-131 AC-177 BR-058: a result is exactly one of three statuses: visible, nothing_visible, unclear', () => {
    assert.deepEqual(classifyVisibleCheckPredictions(spread(issue, 0.8)), { status: 'visible' });
    assert.deepEqual(classifyVisibleCheckPredictions(spread(healthy, 0.8)), { status: 'nothing_visible' });
    assert.deepEqual(classifyVisibleCheckPredictions(spread(unclear, 0.8)), { status: 'unclear' });
  });

  test('TEST-PH-132 AC-181 FR-053: neither indication is given when the photo is unclear or the confidence is low', () => {
    assert.deepEqual(classifyVisibleCheckPredictions([...spread(issue, 0.3), ...spread(unclear, 0.7)]), { status: 'unclear' }, 'unclear outweighs');
    assert.deepEqual(classifyVisibleCheckPredictions([...spread(issue, CHECK_MIN_SCORE - 0.01), ...spread(unclear, 0.01)]), { status: 'unclear' }, 'below the threshold');
    assert.equal(classifyVisibleCheckPredictions([...spread(issue, CHECK_MIN_SCORE + 0.01), ...spread(unclear, 0.05)]).status, 'visible', 'just above the threshold');
    assert.deepEqual(classifyVisibleCheckPredictions([...spread(issue, 0.5), ...spread(unclear, 0.5)]), { status: 'unclear' }, 'a tie goes to unclear (no indication)');
  });

  test('TEST-PH-133 the indication follows the larger group: an issue group beating the healthy group is "visible", and vice versa', () => {
    assert.equal(classifyVisibleCheckPredictions([...spread(issue, 0.5), ...spread(healthy, 0.4), ...spread(unclear, 0.1)]).status, 'visible');
    assert.equal(classifyVisibleCheckPredictions([...spread(issue, 0.4), ...spread(healthy, 0.5), ...spread(unclear, 0.1)]).status, 'nothing_visible');
  });

  test('TEST-PH-134 BR-059 AC-179: the result carries only a status, never a disease, condition, cause, severity or treatment', () => {
    for (const input of [spread(issue, 0.9), spread(healthy, 0.9), spread(unclear, 0.9), undefined, 'x']) {
      const r = classifyVisibleCheckPredictions(input);
      assert.deepEqual(Object.keys(r), ['status']);
      assert.ok(['visible', 'nothing_visible', 'unclear'].includes(r.status));
    }
  });

  test('TEST-PH-135: malformed, negative and unknown scores are ignored and never produce an indication', () => {
    for (const bad of [undefined, null, [], [null], [{ label: issue[0], score: -1 }], [{ label: issue[0], score: NaN }], [{ label: 'a skin disease', score: 0.99 }], [{ score: 0.9 }]]) {
      assert.deepEqual(classifyVisibleCheckPredictions(bad), { status: 'unclear' }, JSON.stringify(bad));
    }
  });
});

describe('input guards of recognizePhoto (NFR-010, EDGE-053..055)', () => {
  const blob = (type, size = 10) => new Blob([new Uint8Array(size)], { type });
  const codeOf = async (fn) => { try { await fn(); } catch (e) { assert.ok(e instanceof PhotoRecognitionError, String(e)); return e.code; } return null; };

  test('TEST-PH-140 only JPEG, PNG and WebP files from 1 byte to 10 MB are accepted', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'IMAGE/PNG']) assert.doesNotThrow(() => validatePhotoFile(blob(type)), type);
    assert.doesNotThrow(() => validatePhotoFile(blob('image/png', 10 * 1024 * 1024)), 'exactly 10 MB');
    for (const bad of [blob('image/png', 10 * 1024 * 1024 + 1), blob('image/png', 0), blob('image/gif'), blob('image/svg+xml'), blob('application/pdf'), blob(''), 'photo.png', null, undefined, {}]) {
      assert.throws(() => validatePhotoFile(bad), (e) => e instanceof PhotoRecognitionError && e.code === 'file_invalid');
    }
  });

  test('TEST-PH-141 an unknown use and a breed request without a chosen dog or cat are refused before any model is loaded', async () => {
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'diagnose')), 'unsupported_use');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'breed')), 'invalid_options', 'AC-164: species first');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'breed', { species: 'hamster' })), 'invalid_options');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), undefined)), 'unsupported_use');
  });

  test('TEST-PH-142 a bad file is reported as file_invalid and not as an unavailable function', async () => {
    assert.equal(await codeOf(() => recognizePhoto(blob('image/gif'), 'search')), 'file_invalid');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png', 0), 'visible_check')), 'file_invalid');
  });

  test('TEST-PH-143 AC-165 AC-170 NFR-010: with no browser (no window or WebAssembly) the function is unavailable and says so, without loading anything', async () => {
    assert.equal(photoSupported(), false);
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'search')), 'unavailable');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'breed', { species: 'dog' })), 'unavailable');
    assert.equal(await codeOf(() => recognizePhoto(blob('image/png'), 'visible_check')), 'unavailable');
  });
});

// Added in P07.3 after the mutation check: moving a threshold by 0.05 went unnoticed because the earlier tests
// import the constants. These tests state the values of ARCHITECTURE_V5 §15 (0.35 search, 0.25 breed, 0.40 visible
// check) as literals, so a change of threshold must be a deliberate change of the specification and of this test.
describe('confidence thresholds are the ones of ARCHITECTURE_V5 (P02-ASM-025)', () => {
  test('TEST-PH-150 the thresholds are 0.35 (search), 0.25 (breed) and 0.40 (visible check)', () => {
    assert.equal(SEARCH_MIN_SCORE, 0.35);
    assert.equal(BREED_MIN_SCORE, 0.25);
    assert.equal(CHECK_MIN_SCORE, 0.40);
  });

  test('TEST-PH-151 AC-169: a search score of 0.35 is recognized and 0.34 is not', () => {
    const litter = promptMatching(/cat litter/);
    assert.equal(classifySearchPredictions(alone(litter, 0.35)).status, 'recognized');
    assert.equal(classifySearchPredictions(alone(litter, 0.34)).status, 'not_recognized');
  });

  test('TEST-PH-152 AC-163: a breed score of 0.25 is recognized and 0.24 is not', () => {
    const labrador = getBreedPrompts('dog').find((p) => /Labrador/.test(p));
    assert.equal(classifyBreedPredictions(alone(labrador, 0.25), 'dog').status, 'recognized');
    assert.equal(classifyBreedPredictions(alone(labrador, 0.24), 'dog').status, 'not_recognized');
  });

  test('TEST-PH-153 AC-181: a visible-check group of 0.40 gives an indication and 0.39 gives none', () => {
    const wound = promptMatching(/with a wound/, CHECK_PROMPTS);
    const healthy = promptMatching(/healthy skin and fur/, CHECK_PROMPTS);
    assert.equal(classifyVisibleCheckPredictions([{ label: wound, score: 0.40 }]).status, 'visible');
    assert.equal(classifyVisibleCheckPredictions([{ label: wound, score: 0.39 }]).status, 'unclear');
    assert.equal(classifyVisibleCheckPredictions([{ label: healthy, score: 0.40 }]).status, 'nothing_visible');
    assert.equal(classifyVisibleCheckPredictions([{ label: healthy, score: 0.39 }]).status, 'unclear');
  });
});
