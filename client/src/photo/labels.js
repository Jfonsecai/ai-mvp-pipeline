export const SEARCH_MIN_SCORE = 0.35;

const SEARCH_CATEGORIES = [
  { prompt: 'a bag of dry dog food', query: 'alimento', species: 'dog' },
  { prompt: 'a bag of dry cat food', query: 'alimento', species: 'cat' },
  { prompt: 'a bag of pet food', query: 'alimento', species: null },
  { prompt: 'dog treats', query: 'snack', species: 'dog' },
  { prompt: 'cat treats', query: 'snack', species: 'cat' },
  { prompt: 'pet treats', query: 'snack', species: null },
  { prompt: 'cat litter', query: 'arena', species: null },
  { prompt: 'a pet collar', query: 'collar', species: null },
  { prompt: 'a dog leash', query: 'correa', species: null },
  { prompt: 'a pet toy', query: 'juguete', species: null },
  { prompt: 'a pet bed', query: 'cama', species: null },
  { prompt: 'pet shampoo or hygiene products', query: 'shampoo', species: null },
  { prompt: 'a pet brush', query: 'cepillo', species: null },
  { prompt: 'pet medicine', query: 'medicamento', species: null },
  { prompt: 'a pet supplement', query: 'suplemento', species: null },
  { prompt: 'a pet carrier', query: 'transportador', species: null },
];

const SEARCH_DISTRACTORS = [
  'a person',
  'a landscape',
  'a room',
  'a dog',
  'a cat',
  'food for people',
];

const CATEGORY_BY_PROMPT = new Map(SEARCH_CATEGORIES.map((category) => [category.prompt, category]));

export const SEARCH_PROMPTS = Object.freeze([
  ...SEARCH_CATEGORIES.map(({ prompt }) => prompt),
  ...SEARCH_DISTRACTORS,
]);

export function classifySearchPredictions(predictions) {
  if (!Array.isArray(predictions)) return { status: 'not_recognized' };

  const best = predictions.reduce((highest, prediction) => {
    if (!prediction || typeof prediction.label !== 'string' || !Number.isFinite(prediction.score)) return highest;
    return highest === null || prediction.score > highest.score ? prediction : highest;
  }, null);

  if (!best || best.score < SEARCH_MIN_SCORE) return { status: 'not_recognized' };

  const category = CATEGORY_BY_PROMPT.get(best.label);
  if (!category) return { status: 'not_recognized' };

  return { status: 'recognized', query: category.query, species: category.species };
}

// A generic food/treat recognition has no species; keep the owner's current filter.
export function resolvePhotoSearchTarget(recognition, currentSpecies) {
  if (recognition?.status !== 'recognized') return null;
  return {
    query: recognition.query,
    species: recognition.species ?? currentSpecies,
  };
}
