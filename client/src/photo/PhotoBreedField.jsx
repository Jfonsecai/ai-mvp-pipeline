import { useEffect, useRef, useState } from 'react';
import { PhotoRecognitionError, validatePhotoFile } from './recognizer.js';
import { usePhotoRecognition } from './usePhotoRecognition.js';
import PhotoInputButton from './PhotoInputButton.jsx';
import PhotoPreview from './PhotoPreview.jsx';

const MSG_PHOTO_FILE = 'No pudimos usar ese archivo. Elige una foto JPG, PNG o WebP.';
const MSG_PHOTO_UNAVAILABLE = 'La foto no está disponible en este navegador. Puedes escribir.';
const MSG_PHOTO_BREED_NOTFOUND = 'No pudimos reconocer la raza. Escríbela.';
const MSG_PHOTO_BREED_SUGGESTED = 'Sugerida a partir de tu foto. Puedes cambiarla.';

export default function PhotoBreedField({
  id = 'pet-breed',
  value,
  onChange,
  species,
  error,
  disabled = false,
  enablePhoto = true,
  onSpeciesRequired,
  className = '',
}) {
  const { supported, recognize } = usePhotoRecognition();
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [suggested, setSuggested] = useState(false);
  const requestId = useRef(0);
  const abortController = useRef(null);
  const previousSpecies = useRef(species);

  useEffect(() => () => {
    requestId.current += 1;
    abortController.current?.abort();
  }, []);

  useEffect(() => {
    if (previousSpecies.current === species) return;
    previousSpecies.current = species;
    requestId.current += 1;
    abortController.current?.abort();
    abortController.current = null;
    setFile(null);
    setAnalyzing(false);
    setFeedback('');
    setSuggested(false);
  }, [species]);

  function clearPhoto() {
    requestId.current += 1;
    abortController.current?.abort();
    abortController.current = null;
    setFile(null);
    setAnalyzing(false);
  }

  function beforeOpen() {
    if (!species) {
      onSpeciesRequired?.();
      return false;
    }
    return true;
  }

  async function selectPhoto(image) {
    clearPhoto();
    setFeedback('');
    setSuggested(false);
    if (!species) {
      onSpeciesRequired?.();
      return;
    }

    try {
      validatePhotoFile(image);
    } catch (validationError) {
      setFeedback(validationError instanceof PhotoRecognitionError && validationError.code === 'file_invalid'
        ? MSG_PHOTO_FILE
        : MSG_PHOTO_UNAVAILABLE);
      return;
    }

    const currentRequest = ++requestId.current;
    const controller = new AbortController();
    abortController.current = controller;
    setFile(image);
    setAnalyzing(true);

    try {
      const result = await recognize(image, 'breed', { species, signal: controller.signal });
      if (requestId.current !== currentRequest) return;
      setAnalyzing(false);
      if (result.status !== 'recognized') {
        setFeedback(MSG_PHOTO_BREED_NOTFOUND);
        return;
      }

      onChange(result.breed);
      setSuggested(true);
    } catch (recognitionError) {
      if (requestId.current !== currentRequest || recognitionError?.name === 'AbortError') return;
      setFile(null);
      setAnalyzing(false);
      setFeedback(recognitionError instanceof PhotoRecognitionError && recognitionError.code === 'file_invalid'
        ? MSG_PHOTO_FILE
        : MSG_PHOTO_UNAVAILABLE);
    } finally {
      if (abortController.current === controller) abortController.current = null;
    }
  }

  function updateBreed(event) {
    clearPhoto();
    setFeedback('');
    setSuggested(false);
    onChange(event.target.value);
  }

  function hidePreview() {
    clearPhoto();
  }

  const errorId = error ? `${id}-error` : undefined;

  return <div className={`photo-breed-field ${className}`.trim()}>
    <label className="field-label" htmlFor={id}>Raza</label>
    <div className="photo-breed-controls">
      <input
        id={id}
        value={value}
        maxLength={80}
        required
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        onChange={updateBreed}
      />
      {enablePhoto && <PhotoInputButton
        supported={supported}
        disabled={disabled || analyzing}
        label="Sugerir con foto"
        ariaLabel="Sugerir la raza con una foto"
        showLabelOnMobile
        onBeforeOpen={beforeOpen}
        onSelect={(image) => void selectPhoto(image)}
      />}
    </div>
    {error && <span id={errorId} className="field-error">{error}</span>}
    {suggested && <small className="photo-breed-suggestion">{MSG_PHOTO_BREED_SUGGESTED}</small>}
    {feedback && <div className="info-alert photo-breed-alert" role="status">{feedback}</div>}
    <PhotoPreview
      file={file}
      analyzing={analyzing}
      onCancel={hidePreview}
      onHide={hidePreview}
    />
  </div>;
}
