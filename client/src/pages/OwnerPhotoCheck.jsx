import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PhotoInputButton from '../photo/PhotoInputButton.jsx';
import PhotoPreview from '../photo/PhotoPreview.jsx';
import { PhotoRecognitionError, validatePhotoFile } from '../photo/recognizer.js';
import { usePhotoRecognition } from '../photo/usePhotoRecognition.js';

const MSG_INTRO = 'Sube una foto de la zona que te preocupa. Te diremos si vemos algo que conviene revisar.';
const MSG_VISIBLE = 'Parece haber algo visible que conviene revisar.';
const MSG_NOTHING = 'No identificamos nada visible. Si notas cambios o tu mascota se ve mal, consulta a un veterinario.';
const MSG_UNCLEAR = 'No vemos bien a tu mascota en la foto. Toma una foto más clara de la zona.';
const MSG_NOTICE = 'Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario.';
const MSG_FILE = 'No pudimos usar ese archivo. Elige una foto JPG, PNG o WebP.';
const MSG_UNAVAILABLE = 'La foto no está disponible en este navegador. Puedes escribir.';

const outcomeMessage = {
  visible: MSG_VISIBLE,
  nothing_visible: MSG_NOTHING,
  unclear: MSG_UNCLEAR,
};

export default function OwnerPhotoCheck() {
  const { supported, recognize } = usePhotoRecognition();
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [fileError, setFileError] = useState('');
  const abortController = useRef(null);
  const chooserButton = useRef(null);

  useEffect(() => () => abortController.current?.abort(), []);

  function clearPhoto() {
    abortController.current?.abort();
    abortController.current = null;
    setFile(null);
    setAnalyzing(false);
  }

  async function analyzePhoto(photo) {
    setFileError('');
    setOutcome(null);
    try {
      validatePhotoFile(photo);
    } catch (error) {
      setFile(null);
      setFileError(error instanceof PhotoRecognitionError && error.code === 'file_invalid'
        ? MSG_FILE
        : MSG_UNAVAILABLE);
      return;
    }

    abortController.current?.abort();
    const controller = new AbortController();
    abortController.current = controller;
    setFile(photo);
    setAnalyzing(true);

    try {
      const recognition = await recognize(photo, 'visible_check', { signal: controller.signal });
      if (abortController.current !== controller) return;
      setOutcome(Object.hasOwn(outcomeMessage, recognition?.status) ? recognition.status : 'unclear');
    } catch (error) {
      if (abortController.current !== controller || error?.name === 'AbortError') return;
      setFile(null);
      setOutcome(null);
      if (error instanceof PhotoRecognitionError && error.code === 'file_invalid') {
        setFileError(MSG_FILE);
      } else if (error instanceof PhotoRecognitionError && error.code === 'unavailable') {
        setFileError('');
      } else {
        setFileError(MSG_UNAVAILABLE);
      }
    } finally {
      if (abortController.current === controller) {
        abortController.current = null;
        setAnalyzing(false);
      }
    }
  }

  function reviewAnotherPhoto() {
    clearPhoto();
    setOutcome(null);
    setFileError('');
    chooserButton.current?.click();
  }

  if (!supported) {
    return <main className="page-shell photo-check-page">
      <section className="form-card photo-check-card" aria-labelledby="photo-check-title">
        <h1 id="photo-check-title">Revisar una foto</h1>
        <p role="status">{MSG_UNAVAILABLE}</p>
        <Link className="back-link" to="/owner/pets">Volver a Mis mascotas</Link>
      </section>
    </main>;
  }

  return <main className="page-shell photo-check-page">
    <section className="form-card photo-check-card" aria-labelledby="photo-check-title">
      <h1 id="photo-check-title">Revisar una foto</h1>
      <p>{MSG_INTRO}</p>
      {fileError && <p className="form-alert" role="alert">{fileError}</p>}
      <PhotoInputButton
        supported={supported}
        disabled={analyzing}
        onSelect={(photo) => void analyzePhoto(photo)}
        label="Tomar o elegir foto"
        ariaLabel="Tomar o elegir una foto"
        buttonRef={chooserButton}
      />
      {file && <PhotoPreview
        file={file}
        analyzing={analyzing}
        onCancel={clearPhoto}
        hideable={false}
      />}
      {outcome && <section className="photo-check-result" aria-live="polite">
        <p className="photo-check-indication">{outcomeMessage[outcome]}</p>
        <p className="photo-check-notice">{MSG_NOTICE}</p>
        <div className="photo-check-actions">
          <Link className="button-link" to="/owner/home?q=consulta">Buscar un veterinario</Link>
          <button className="link-button" type="button" onClick={reviewAnotherPhoto}>Revisar otra foto</button>
        </div>
      </section>}
      <Link className="back-link photo-check-back" to="/owner/pets">Volver a Mis mascotas</Link>
    </section>
  </main>;
}
