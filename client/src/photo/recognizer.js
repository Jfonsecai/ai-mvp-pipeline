import {
  breedSpeciesMatches,
  classifyBreedPredictions,
  classifySearchPredictions,
  classifyVisibleCheckPredictions,
  CHECK_PROMPTS,
  getBreedPrompts,
  BREED_SPECIES_PROMPTS,
  SEARCH_PROMPTS,
} from './labels.js';

const MODEL_ID = 'Xenova/clip-vit-base-patch32';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_SIDE = 512;
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

let pipelinePromise = null;
let photoUnavailable = false;
let firstModelLoadDurationMs = null;

export class PhotoRecognitionError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'PhotoRecognitionError';
    this.code = code;
  }
}

export function validatePhotoFile(file) {
  if (typeof Blob === 'undefined' || !(file instanceof Blob)
    || !ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())
    || file.size === 0
    || file.size > MAX_FILE_BYTES) {
    throw new PhotoRecognitionError('file_invalid', 'Choose a JPEG, PNG, or WebP image up to 10 MB.');
  }
}

export function photoSupported() {
  if (photoUnavailable || typeof window === 'undefined' || typeof WebAssembly === 'undefined'
    || typeof document === 'undefined') return false;

  return 'files' in document.createElement('input');
}

export function getPhotoModelLoadDurationMs() {
  return firstModelLoadDurationMs;
}

function abortError() {
  const error = new Error('Photo recognition was cancelled.');
  error.name = 'AbortError';
  return error;
}

function throwIfAborted(signal) {
  if (signal?.aborted) throw abortError();
}

function unavailableError() {
  photoUnavailable = true;
  return new PhotoRecognitionError('unavailable', 'Photo recognition is not available in this browser.');
}

function decodeWithImageElement(file, signal) {
  const objectUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();
    const cleanup = () => {
      image.onload = null;
      image.onerror = null;
      signal?.removeEventListener('abort', onAbort);
      URL.revokeObjectURL(objectUrl);
    };
    const onAbort = () => {
      cleanup();
      reject(abortError());
    };

    image.onload = () => {
      cleanup();
      resolve(image);
    };
    image.onerror = () => {
      cleanup();
      reject(new PhotoRecognitionError('file_invalid', 'The selected image could not be decoded.'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    image.src = objectUrl;
    if (signal?.aborted) onAbort();
  });
}

async function resizeImage(file, signal) {
  let bitmap;
  let canvas;

  try {
    throwIfAborted(signal);
    const source = typeof createImageBitmap === 'function'
      ? (bitmap = await createImageBitmap(file))
      : await decodeWithImageElement(file, signal);
    throwIfAborted(signal);

    const sourceWidth = bitmap?.width ?? source.naturalWidth ?? source.width;
    const sourceHeight = bitmap?.height ?? source.naturalHeight ?? source.height;
    if (!sourceWidth || !sourceHeight) {
      throw new PhotoRecognitionError('file_invalid', 'The selected image has invalid dimensions.');
    }

    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(sourceWidth, sourceHeight));
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw unavailableError();
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  } catch (error) {
    if (error?.name === 'AbortError' || error?.code === 'file_invalid' || error?.code === 'unavailable') throw error;
    throw new PhotoRecognitionError('file_invalid', 'The selected image could not be decoded.');
  } finally {
    bitmap?.close();
  }
}

async function getPipeline() {
  if (photoUnavailable) throw new PhotoRecognitionError('unavailable', 'Photo recognition is not available in this browser.');

  if (!pipelinePromise) {
    const startedAt = performance.now();
    pipelinePromise = import('@huggingface/transformers')
      .then(({ env, pipeline }) => {
        env.useBrowserCache = true;
        return pipeline('zero-shot-image-classification', MODEL_ID, { device: 'wasm', dtype: 'q8' });
      })
      .then((classifier) => {
        firstModelLoadDurationMs = Math.round(performance.now() - startedAt);
        console.info(`[VetCare photo] first model load: ${firstModelLoadDurationMs} ms`);
        return classifier;
      })
      .catch(() => {
        pipelinePromise = null;
        throw unavailableError();
      });
  }

  return pipelinePromise;
}

export async function recognizePhoto(image, use, { species, signal } = {}) {
  if (use !== 'search' && use !== 'breed' && use !== 'visible_check') {
    throw new PhotoRecognitionError('unsupported_use', `Photo recognition use "${use}" is not implemented.`);
  }
  if (use === 'breed' && species !== 'dog' && species !== 'cat') {
    throw new PhotoRecognitionError('invalid_options', 'A dog or cat species is required for breed recognition.');
  }

  validatePhotoFile(image);
  if (!photoSupported()) throw new PhotoRecognitionError('unavailable', 'Photo recognition is not available in this browser.');
  throwIfAborted(signal);

  let canvas;
  try {
    canvas = await resizeImage(image, signal);
    const classifier = await getPipeline();
    throwIfAborted(signal);
    if (use === 'search') {
      const predictions = await classifier(canvas, SEARCH_PROMPTS, { hypothesis_template: 'a photo of {}' });
      throwIfAborted(signal);
      if (!Array.isArray(predictions)) throw new Error('The image classifier returned an invalid result.');
      return classifySearchPredictions(predictions);
    }

    if (use === 'visible_check') {
      const predictions = await classifier(canvas, CHECK_PROMPTS, { hypothesis_template: '{}' });
      throwIfAborted(signal);
      if (!Array.isArray(predictions)) throw new Error('The image classifier returned an invalid result.');
      return classifyVisibleCheckPredictions(predictions);
    }

    const speciesPredictions = await classifier(canvas, BREED_SPECIES_PROMPTS, { hypothesis_template: 'a photo of {}' });
    throwIfAborted(signal);
    if (!Array.isArray(speciesPredictions)) throw new Error('The image classifier returned an invalid result.');
    if (!breedSpeciesMatches(speciesPredictions, species)) return { status: 'not_recognized' };

    const breedPredictions = await classifier(canvas, getBreedPrompts(species), { hypothesis_template: 'a photo of {}' });
    throwIfAborted(signal);
    if (!Array.isArray(breedPredictions)) throw new Error('The image classifier returned an invalid result.');
    return classifyBreedPredictions(breedPredictions, species);
  } catch (error) {
    if (error?.name === 'AbortError' || error?.code === 'file_invalid') throw error;
    if (error?.code === 'unavailable') {
      photoUnavailable = true;
      throw error;
    }
    throw unavailableError();
  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
