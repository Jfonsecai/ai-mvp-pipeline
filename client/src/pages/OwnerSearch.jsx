import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import PhotoInputButton from '../photo/PhotoInputButton.jsx';
import PhotoPreview from '../photo/PhotoPreview.jsx';
import { PhotoRecognitionError, validatePhotoFile } from '../photo/recognizer.js';
import { usePhotoRecognition } from '../photo/usePhotoRecognition.js';
import { resolvePhotoSearchTarget } from '../photo/labels.js';
import VoiceInputButton from '../voice/VoiceInputButton.jsx';
import { offeringPhoto } from '../design-system/demo-images.js';

// UX_SPEC_V3 §8 voice messages (US-035).
const MSG_VOICE_NOHEAR = 'No te escuchamos. Intenta de nuevo o escribe tu búsqueda.';
const MSG_VOICE_DENIED = 'No tenemos permiso para usar el micrófono. Puedes escribir, o permitir el micrófono en la configuración del navegador.';
const MSG_VOICE_EMPTY = 'Dinos qué servicio o producto necesitas, por ejemplo: «vacuna para mi gato».';
// Added in the US-035 fix (DEV-I2-002): specific causes instead of MSG-VOICE-NOHEAR for every failure.
const MSG_VOICE_NOMIC = 'No encontramos un micrófono. Conecta uno o escribe tu búsqueda.';
const MSG_VOICE_UNAVAILABLE = 'El reconocimiento de voz no está disponible en este navegador. Prueba en Google Chrome o escribe tu búsqueda.';
const MSG_PHOTO_NOTFOUND = 'No reconocimos el producto. Intenta con otra foto o escribe tu búsqueda.';
const MSG_PHOTO_FILE = 'No pudimos usar ese archivo. Elige una foto JPG, PNG o WebP.';
const MSG_PHOTO_UNAVAILABLE = 'La foto no está disponible en este navegador. Puedes escribir.';

const speciesLabel = (species) => (species === 'dog' ? 'Perro' : 'Gato');
const SPECIES_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'dog', label: 'Perro' },
  { value: 'cat', label: 'Gato' },
];
const KIND_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'service', label: 'Servicios' },
  { value: 'product', label: 'Productos' },
];
const kindLabel = (kind) => (kind === 'service' ? 'Servicio' : 'Producto');
const providerTypeLabel = (type) => (type === 'clinic' ? 'Clínica veterinaria' : 'Veterinario independiente');
const modalityLabel = (modality) => ({
  clinic: 'En la clínica',
  home: 'A domicilio',
  both: 'En la clínica y a domicilio',
})[modality];
const priceLabel = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function SearchResult({ result, canOrder }) {
  const image = offeringPhoto(result.id);
  return <li className="search-result">
    <div className="search-result-photo">
      <img src={image} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
      <span className={`search-kind-badge${result.kind === 'product' ? ' search-kind-product' : ''}`}>{kindLabel(result.kind)}</span>
    </div>
    <div className="search-result-content">
      <p className="search-provider-type">{providerTypeLabel(result.provider.type)}</p>
      <h2>{result.name}</h2>
      <Link className="search-provider-link" to={`/owner/providers/${result.provider.id}`}>{result.provider.name}</Link>
      <div className="search-card-meta"><span>{speciesLabel(result.species)}</span><span>{result.kind === 'service' ? modalityLabel(result.modality) : result.available ? 'Disponible' : 'No disponible'}</span></div>
      <div className="search-card-actions">
        <strong>{priceLabel.format(result.priceCop)}</strong>
        {result.kind === 'service' && <Link className="button-link result-action" to={`/owner/services/${result.id}/book`} aria-label={`Agendar cita: ${result.name}`}>Agendar cita</Link>}
        {result.kind === 'product' && canOrder && <Link className="button-link result-action" to={`/owner/products/${result.id}/order`} aria-label={`Pedir producto: ${result.name}`}>Pedir producto</Link>}
      </div>
    </div>
  </li>;
}

export default function OwnerSearch({ features = [] }) {
  const { state: locationState } = useLocation();
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [species, setSpecies] = useState('all');
  const [submittedSpecies, setSubmittedSpecies] = useState('all');
  const [kindFilter, setKindFilter] = useState('all');
  const [results, setResults] = useState([]);
  const [searchState, setSearchState] = useState('initial');
  const [queryError, setQueryError] = useState('');
  const [heard, setHeard] = useState('');
  const [voiceAlert, setVoiceAlert] = useState(null); // { variant: 'info' | 'warning', text }
  const [photoAlert, setPhotoAlert] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoAnalyzing, setPhotoAnalyzing] = useState(false);
  const [photoQuery, setPhotoQuery] = useState('');
  const [searchParams] = useSearchParams();
  const requestId = useRef(0);
  const photoRequestId = useRef(0);
  const photoAbortController = useRef(null);
  const { supported: photoSupported, recognize: recognizeSearchPhoto } = usePhotoRecognition();
  const registered = Boolean(locationState?.name || locationState?.pet?.name);
  const visibleResults = results.filter((result) => kindFilter === 'all' || result.kind === kindFilter);

  useEffect(() => () => {
    requestId.current += 1;
    photoRequestId.current += 1;
    photoAbortController.current?.abort();
  }, []);

  function clearPhoto({ clearAlert = false } = {}) {
    photoRequestId.current += 1;
    photoAbortController.current?.abort();
    photoAbortController.current = null;
    setPhotoFile(null);
    setPhotoAnalyzing(false);
    setPhotoQuery('');
    if (clearAlert) setPhotoAlert('');
  }

  async function searchByPhoto(file) {
    clearPhoto({ clearAlert: true });
    setQueryError('');
    setVoiceAlert(null);
    try {
      validatePhotoFile(file);
    } catch (error) {
      setPhotoAlert(error instanceof PhotoRecognitionError && error.code === 'file_invalid'
        ? MSG_PHOTO_FILE
        : MSG_PHOTO_UNAVAILABLE);
      return;
    }

    const currentRequest = ++photoRequestId.current;
    const controller = new AbortController();
    photoAbortController.current = controller;
    setPhotoFile(file);
    setPhotoAnalyzing(true);

    try {
      const recognition = await recognizeSearchPhoto(file, { signal: controller.signal });
      if (photoRequestId.current !== currentRequest) return;
      setPhotoAnalyzing(false);
      if (recognition.status !== 'recognized') {
        setPhotoFile(null);
        setPhotoAlert(MSG_PHOTO_NOTFOUND);
        return;
      }

      const target = resolvePhotoSearchTarget(recognition, species);
      if (!target) {
        setPhotoFile(null);
        setPhotoAlert(MSG_PHOTO_NOTFOUND);
        return;
      }
      setQuery(target.query);
      if (recognition.species) setSpecies(target.species);
      setPhotoQuery(target.query);
      setPhotoAlert('');
      await runSearch(target.query, target.species);
    } catch (error) {
      if (photoRequestId.current !== currentRequest || error?.name === 'AbortError') return;
      setPhotoAnalyzing(false);
      setPhotoFile(null);
      setPhotoAlert(error instanceof PhotoRecognitionError && error.code === 'file_invalid'
        ? MSG_PHOTO_FILE
        : MSG_PHOTO_UNAVAILABLE);
    } finally {
      if (photoAbortController.current === controller) photoAbortController.current = null;
    }
  }

  function cancelPhotoAnalysis() {
    clearPhoto();
  }

  // "Ver todos en Buscar" from the assistant (AC-139, ARCHITECTURE_V4 §10): ?q=&species= are read once.
  // When arriving at the home route directly, preload real API offers for the landing section.
  useEffect(() => {
    const q = searchParams.get('q')?.trim();
    if (!q) {
      void runSearch('consulta', 'all');
      return;
    }
    const requested = searchParams.get('species');
    const speciesValue = ['dog', 'cat'].includes(requested) ? requested : 'all';
    setQuery(q);
    setSpecies(speciesValue);
    void runSearch(q, speciesValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // US-035: the browser recognized `transcript`; the server interprets it and searches (IF-041).
  async function voiceSearch(transcript) {
    clearPhoto({ clearAlert: true });
    const currentRequest = ++requestId.current;
    setVoiceAlert(null);
    setQueryError('');
    setHeard(transcript);
    setSearchState('loading');
    try {
      const response = await apiFetch('/api/search/voice', { method: 'POST', body: { transcript, species } });
      if (requestId.current !== currentRequest) return;
      if (response.outcome === 'empty_query') {
        // AC-120: no search was run, so the filter and the results on screen stay as they were (F-01).
        setVoiceAlert({ variant: 'info', text: MSG_VOICE_EMPTY });
        setSearchState(submittedQuery ? 'complete' : 'initial');
        return;
      }
      setSpecies(response.species);
      setQuery(response.query); // AC-117 / AC-159: the text actually searched, editable
      setSubmittedQuery(response.query);
      setSubmittedSpecies(response.species);
      setResults(response.results);
      setSearchState('complete');
    } catch {
      if (requestId.current === currentRequest) setSearchState('error');
    }
  }

  function voiceError(kind) {
    if (kind === 'not_allowed') setVoiceAlert({ variant: 'warning', text: MSG_VOICE_DENIED }); // AC-123
    else if (kind === 'no_microphone') setVoiceAlert({ variant: 'warning', text: MSG_VOICE_NOMIC });
    else if (kind === 'unavailable') setVoiceAlert({ variant: 'warning', text: MSG_VOICE_UNAVAILABLE });
    else setVoiceAlert({ variant: 'info', text: MSG_VOICE_NOHEAR }); // AC-121
  }

  // Runs the search for already-normalized text with the given species filter (US-017).
  async function runSearch(normalized, speciesValue) {
    const currentRequest = ++requestId.current;
    setSubmittedQuery(normalized);
    setSubmittedSpecies(speciesValue);
    setSearchState('loading');

    try {
      const response = await apiFetch(`/api/search?q=${encodeURIComponent(normalized)}&species=${speciesValue}`);
      if (requestId.current !== currentRequest) return;
      setResults(response.results);
      setSearchState('complete');
    } catch {
      if (requestId.current === currentRequest) setSearchState('error');
    }
  }

  async function search(value) {
    const normalized = value.trim();
    if (!normalized) {
      setQueryError('Escribe el nombre de un servicio, un producto o un proveedor para buscar.');
      return;
    }
    clearPhoto({ clearAlert: true });
    setQueryError('');
    setVoiceAlert(null);
    setHeard(''); // the heard line describes only a voice search (F-02)
    setQuery(normalized);
    await runSearch(normalized, species);
  }

  // Changing the filter re-applies the last submitted search at once. Before any search it is only
  // remembered and applied to the first one (SCR-UX-004). Unsubmitted text in the field is left alone.
  function changeSpecies(next) {
    clearPhoto({ clearAlert: Boolean(submittedQuery) });
    setSpecies(next);
    if (submittedQuery) void runSearch(submittedQuery, next);
  }

  function submit(event) {
    event.preventDefault();
    void search(query);
  }

  return <main className="page-shell search-page">
    <section className="search-card" aria-labelledby="search-title">
      {registered && <>
        <div className="success-alert" role="status">Tu cuenta ya está creada y tu primera mascota está registrada.</div>
        {locationState?.pet?.name && <p>{locationState.pet.name} ya forma parte de tu cuenta.</p>}
      </>}
      <header className="search-hero">
        <h1 id="search-title">Encuentra el cuidado ideal para tu mascota.</h1>
        <p>Compara servicios veterinarios en Bogotá y reserva en clínica o a domicilio.</p>
      </header>
      <form className="search-form" onSubmit={submit}>
        <label className="field-label" htmlFor="offering-query">Servicio, producto o proveedor</label>
        <div className="search-controls">
          <input
            id="offering-query"
            type="search"
            value={query}
            placeholder="Escribe por ejemplo: consulta..."
            maxLength={120}
            required
            autoComplete="off"
            aria-invalid={Boolean(queryError)}
            aria-describedby={queryError ? 'offering-query-error' : undefined}
            onChange={(event) => {
              clearPhoto();
              setQuery(event.target.value);
              setQueryError('');
            }}
          />
          <VoiceInputButton
            label="Buscar por voz"
            disabled={searchState === 'loading'}
            onTranscript={(transcript) => void voiceSearch(transcript)}
            onError={voiceError}
          />
          <PhotoInputButton
            supported={photoSupported}
            disabled={searchState === 'loading' || photoAnalyzing}
            onSelect={(file) => void searchByPhoto(file)}
          />
          <button className="primary-button search-submit" type="submit" disabled={searchState === 'loading'}>
            {searchState === 'loading' ? 'Buscando…' : 'Buscar'}
          </button>
        </div>
        {queryError && <span className="field-error" id="offering-query-error">{queryError}</span>}
        {heard && <p className="voice-heard">
          Escuché: «{heard}»{' '}
          <button className="link-button" type="button" onClick={() => setHeard('')}>Ocultar</button>
        </p>}
        <PhotoPreview
          file={photoFile}
          analyzing={photoAnalyzing}
          query={photoQuery}
          onCancel={cancelPhotoAnalysis}
          onHide={cancelPhotoAnalysis}
        />
        {voiceAlert && <div className={voiceAlert.variant === 'warning' ? 'warning-alert' : 'info-alert'} role="status">{voiceAlert.text}</div>}
        {photoAlert && <div className="info-alert" role="status">{photoAlert}</div>}
        <fieldset className="species-filter">
          <legend>Especie</legend>
          {SPECIES_OPTIONS.map(({ value, label }) => <label className="species-option" key={value}>
            <input
              type="radio"
              name="species-filter"
              value={value}
              checked={species === value}
              onChange={() => changeSpecies(value)}
            />
            <span>{label}</span>
          </label>)}
        </fieldset>
        <fieldset className="species-filter kind-filter">
          <legend>Tipo</legend>
          {KIND_OPTIONS.map(({ value, label }) => <label className="species-option" key={value}>
            <input
              type="radio"
              name="kind-filter"
              value={value}
              checked={kindFilter === value}
              onChange={() => setKindFilter(value)}
            />
            <span>{label}</span>
          </label>)}
        </fieldset>
      </form>

      <section className="search-results" aria-label="Resultados de búsqueda">
        {searchState === 'initial' && <div className="search-empty">
          <h2>¿Qué necesita tu mascota?</h2>
          <p>Escribe el nombre de un servicio, un producto o un proveedor para ver las opciones de todos los proveedores.</p>
        </div>}
        {searchState === 'loading' && <p role="status">Buscando servicios y productos…</p>}
        {searchState === 'error' && <div className="form-alert" role="alert">
          No pudimos completar la acción. Revisa tu conexión e inténtalo de nuevo.
          <button className="link-button" type="button" onClick={() => {
            clearPhoto({ clearAlert: true });
            void runSearch(submittedQuery, submittedSpecies);
          }}>Reintentar</button>
        </div>}
        {searchState === 'complete' && results.length === 0 && <div className="search-empty" role="status">
          <h2>No encontramos resultados</h2>
          <p>{submittedSpecies === 'all' ? 'Prueba con otra palabra.' : 'Prueba con otra palabra o quita el filtro de especie.'}</p>
          {submittedSpecies !== 'all' && <button className="button-secondary" type="button" onClick={() => changeSpecies('all')}>Quitar filtro</button>}
        </div>}
        {searchState === 'complete' && results.length > 0 && <>
          {visibleResults.length === 0
            ? <div className="search-empty" role="status">
              <h2>No hay {kindFilter === 'product' ? 'productos' : 'servicios'} para esta búsqueda</h2>
              <p>Prueba con otro término o selecciona «Todos» para ver todos los resultados.</p>
            </div>
            : <>
          <p className="search-summary" aria-live="polite">
            {visibleResults.length} {visibleResults.length === 1 ? 'resultado' : 'resultados'} para «{submittedQuery}»
          </p>
          <ul className="search-results-list">
            {visibleResults.map((result) => <SearchResult key={result.id} result={result} canOrder={features.includes('orders')} />)}
          </ul>
            </>}
        </>}
      </section>
    </section>
  </main>;
}
