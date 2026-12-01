export const SEARCH_MIN_SCORE = 0.35;
export const BREED_MIN_SCORE = 0.25;
export const CHECK_MIN_SCORE = 0.40;
export const BREED_SPECIES_PROMPTS = Object.freeze([
  'a dog',
  'a cat',
  'something that is not an animal',
]);

const CHECK_ISSUE_PROMPTS = [
  "a close-up photo of an animal's skin with a wound",
  "a close-up photo of an animal's skin with redness or a rash",
  "a close-up photo of an animal's skin with swelling or a lump",
  "a close-up photo of an animal's skin with hair loss",
];
const CHECK_HEALTHY_PROMPTS = [
  "a close-up photo of an animal's healthy skin and fur",
  'a photo of a healthy dog',
  'a photo of a healthy cat',
];
const CHECK_UNCLEAR_PROMPTS = [
  'a photo that does not show an animal',
  'a blurry photo',
];

export const CHECK_PROMPTS = Object.freeze([
  ...CHECK_ISSUE_PROMPTS,
  ...CHECK_HEALTHY_PROMPTS,
  ...CHECK_UNCLEAR_PROMPTS,
]);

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

const DOG_BREEDS = [
  { prompt: 'a mixed-breed dog', breed: 'Criollo / mestizo' },
  { prompt: 'a Labrador Retriever dog', breed: 'Labrador Retriever' },
  { prompt: 'a Golden Retriever dog', breed: 'Golden Retriever' },
  { prompt: 'a German Shepherd dog', breed: 'Pastor Alemán' },
  { prompt: 'a French Bulldog', breed: 'Bulldog Francés' },
  { prompt: 'an English Bulldog', breed: 'Bulldog Inglés' },
  { prompt: 'a Poodle dog', breed: 'Poodle' },
  { prompt: 'a Chihuahua dog', breed: 'Chihuahua' },
  { prompt: 'a Yorkshire Terrier dog', breed: 'Yorkshire Terrier' },
  { prompt: 'a Shih Tzu dog', breed: 'Shih Tzu' },
  { prompt: 'a Beagle dog', breed: 'Beagle' },
  { prompt: 'a Pug dog', breed: 'Pug' },
  { prompt: 'a Schnauzer dog', breed: 'Schnauzer' },
  { prompt: 'a Pitbull dog', breed: 'Pitbull' },
  { prompt: 'a Rottweiler dog', breed: 'Rottweiler' },
  { prompt: 'a Siberian Husky', breed: 'Husky Siberiano' },
  { prompt: 'a Dachshund dog', breed: 'Dachshund' },
  { prompt: 'a Border Collie', breed: 'Border Collie' },
  { prompt: 'a Cocker Spaniel dog', breed: 'Cocker Spaniel' },
  { prompt: 'a Maltese dog', breed: 'Maltés' },
];

const CAT_BREEDS = [
  { prompt: 'a mixed-breed cat', breed: 'Criollo / mestizo' },
  { prompt: 'a Siamese cat', breed: 'Siamés' },
  { prompt: 'a Persian cat', breed: 'Persa' },
  { prompt: 'a Maine Coon cat', breed: 'Maine Coon' },
  { prompt: 'a Bengal cat', breed: 'Bengalí' },
  { prompt: 'a Sphynx cat', breed: 'Esfinge' },
  { prompt: 'a Ragdoll cat', breed: 'Ragdoll' },
  { prompt: 'a British Shorthair cat', breed: 'Británico de pelo corto' },
  { prompt: 'an Angora cat', breed: 'Angora' },
];

const CATEGORY_BY_PROMPT = new Map(SEARCH_CATEGORIES.map((category) => [category.prompt, category]));
const BREEDS_BY_SPECIES = {
  dog: new Map(DOG_BREEDS.map((breed) => [breed.prompt, breed.breed])),
  cat: new Map(CAT_BREEDS.map((breed) => [breed.prompt, breed.breed])),
};
const CHECK_GROUP_BY_PROMPT = new Map([
  ...CHECK_ISSUE_PROMPTS.map((prompt) => [prompt, 'issue']),
  ...CHECK_HEALTHY_PROMPTS.map((prompt) => [prompt, 'healthy']),
  ...CHECK_UNCLEAR_PROMPTS.map((prompt) => [prompt, 'unclear']),
]);

export const SEARCH_PROMPTS = Object.freeze([
  ...SEARCH_CATEGORIES.map(({ prompt }) => prompt),
  ...SEARCH_DISTRACTORS,
]);

const BREED_PROMPTS_BY_SPECIES = Object.freeze({
  dog: Object.freeze(DOG_BREEDS.map(({ prompt }) => prompt)),
  cat: Object.freeze(CAT_BREEDS.map(({ prompt }) => prompt)),
});

function bestPrediction(predictions) {
  if (!Array.isArray(predictions)) return null;
  return predictions.reduce((highest, prediction) => {
    if (!prediction || typeof prediction.label !== 'string' || !Number.isFinite(prediction.score)) return highest;
    return highest === null || prediction.score > highest.score ? prediction : highest;
  }, null);
}

export function classifySearchPredictions(predictions) {
  const best = bestPrediction(predictions);
  if (!best || best.score < SEARCH_MIN_SCORE) return { status: 'not_recognized' };

  const category = CATEGORY_BY_PROMPT.get(best.label);
  if (!category) return { status: 'not_recognized' };

  return { status: 'recognized', query: category.query, species: category.species };
}

export function breedSpeciesMatches(predictions, species) {
  if (species !== 'dog' && species !== 'cat') return false;
  return bestPrediction(predictions)?.label === `a ${species}`;
}

export function getBreedPrompts(species) {
  return BREED_PROMPTS_BY_SPECIES[species] ?? [];
}

export function classifyBreedPredictions(predictions, species) {
  const best = bestPrediction(predictions);
  if (!best || best.score < BREED_MIN_SCORE) return { status: 'not_recognized' };

  const breed = BREEDS_BY_SPECIES[species]?.get(best.label);
  return breed ? { status: 'recognized', breed } : { status: 'not_recognized' };
}

export function classifyVisibleCheckPredictions(predictions) {
  const scores = { issue: 0, healthy: 0, unclear: 0 };
  if (Array.isArray(predictions)) {
    for (const prediction of predictions) {
      if (!prediction || typeof prediction.label !== 'string'
        || !Number.isFinite(prediction.score) || prediction.score < 0) continue;
      const group = CHECK_GROUP_BY_PROMPT.get(prediction.label);
      if (group) scores[group] += prediction.score;
    }
  }

  const bestKnownScore = Math.max(scores.issue, scores.healthy);
  if (scores.unclear >= bestKnownScore || bestKnownScore < CHECK_MIN_SCORE) {
    return { status: 'unclear' };
  }
  return { status: scores.issue > scores.healthy ? 'visible' : 'nothing_visible' };
}

// A generic food/treat recognition has no species; keep the owner's current filter.
export function resolvePhotoSearchTarget(recognition, currentSpecies) {
  if (recognition?.status !== 'recognized') return null;
  return {
    query: recognition.query,
    species: recognition.species ?? currentSpecies,
  };
}
