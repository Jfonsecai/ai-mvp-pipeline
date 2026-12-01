import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifySearchPredictions, resolvePhotoSearchTarget, SEARCH_MIN_SCORE } from '../client/src/photo/labels.js';
import { PhotoRecognitionError, validatePhotoFile } from '../client/src/photo/recognizer.js';

test('BR-055: search prompts map to the fixed Spanish categories and only food or treats set a species', () => {
  const cases = [
    ['a bag of dry dog food', 'alimento', 'dog'],
    ['a bag of dry cat food', 'alimento', 'cat'],
    ['a bag of pet food', 'alimento', null],
    ['dog treats', 'snack', 'dog'],
    ['cat treats', 'snack', 'cat'],
    ['pet treats', 'snack', null],
    ['cat litter', 'arena', null],
    ['a pet collar', 'collar', null],
    ['a dog leash', 'correa', null],
    ['a pet toy', 'juguete', null],
    ['a pet bed', 'cama', null],
    ['pet shampoo or hygiene products', 'shampoo', null],
    ['a pet brush', 'cepillo', null],
    ['pet medicine', 'medicamento', null],
    ['a pet supplement', 'suplemento', null],
    ['a pet carrier', 'transportador', null],
  ];

  for (const [label, query, species] of cases) {
    assert.deepEqual(classifySearchPredictions([{ label, score: 0.8 }]), {
      status: 'recognized',
      query,
      species,
    });
  }
});

test('SEARCH_MIN_SCORE accepts the boundary and rejects low-confidence or distractor winners', () => {
  assert.deepEqual(classifySearchPredictions([{ label: 'cat litter', score: SEARCH_MIN_SCORE }]), {
    status: 'recognized',
    query: 'arena',
    species: null,
  });
  assert.deepEqual(classifySearchPredictions([{ label: 'cat litter', score: SEARCH_MIN_SCORE - 0.01 }]), {
    status: 'not_recognized',
  });
  assert.deepEqual(classifySearchPredictions([
    { label: 'a person', score: 0.9 },
    { label: 'cat litter', score: 0.1 },
  ]), { status: 'not_recognized' });
  assert.deepEqual(classifySearchPredictions(null), { status: 'not_recognized' });
});

test('AC-173: dog food selects alimento and the dog filter used by typed search', () => {
  const recognition = classifySearchPredictions([{ label: 'a bag of dry dog food', score: 0.8 }]);
  assert.deepEqual(resolvePhotoSearchTarget(recognition, 'all'), { query: 'alimento', species: 'dog' });
});

test('AC-174: cat food selects alimento and the cat filter used by typed search', () => {
  const recognition = classifySearchPredictions([{ label: 'a bag of dry cat food', score: 0.8 }]);
  assert.deepEqual(resolvePhotoSearchTarget(recognition, 'all'), { query: 'alimento', species: 'cat' });
});

test('AC-175: dog treats select snack and the dog filter', () => {
  const recognition = classifySearchPredictions([{ label: 'dog treats', score: 0.8 }]);
  assert.deepEqual(resolvePhotoSearchTarget(recognition, 'all'), { query: 'snack', species: 'dog' });
});

test('AC-176: generic pet food selects alimento and preserves the current species filter', () => {
  const recognition = classifySearchPredictions([{ label: 'a bag of pet food', score: 0.8 }]);
  assert.deepEqual(resolvePhotoSearchTarget(recognition, 'cat'), { query: 'alimento', species: 'cat' });
});

test('EDGE-055: file validation accepts supported image types through 10 MB', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
    assert.doesNotThrow(() => validatePhotoFile(new Blob(['image'], { type })));
  }
  assert.doesNotThrow(() => validatePhotoFile(new Blob([new Uint8Array(10 * 1024 * 1024)], { type: 'image/jpeg' })));
});

test('EDGE-055: file validation rejects unsupported types, empty files, and files over 10 MB', () => {
  for (const file of [
    new Blob(['image'], { type: 'image/gif' }),
    new Blob([], { type: 'image/jpeg' }),
    new Blob([new Uint8Array(10 * 1024 * 1024 + 1)], { type: 'image/png' }),
  ]) {
    assert.throws(() => validatePhotoFile(file), (error) => {
      assert.ok(error instanceof PhotoRecognitionError);
      assert.equal(error.code, 'file_invalid');
      return true;
    });
  }
});
