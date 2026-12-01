import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, apiFetch } from '../api/client.js';
import { petPhoto } from '../design-system/demo-images.js';
import PhotoBreedField from '../photo/PhotoBreedField.jsx';
import { photoSupported } from '../photo/recognizer.js';

const emptyPet = { name: '', species: '', breed: '', ageYears: '', weightKg: '', heightCm: '' };
const speciesLabel = (species) => (species === 'dog' ? 'Perro' : 'Gato');

function petPayload(values) {
  return {
    name: values.name.trim(),
    species: values.species,
    breed: values.breed.trim(),
    // An empty age stays empty so the API reports it as REQUIRED (AC-015, AC-020); Number('') would be 0.
    ageYears: values.ageYears === '' ? '' : Number(values.ageYears),
    ...(values.weightKg === '' ? {} : { weightKg: Number(values.weightKg) }),
    ...(values.heightCm === '' ? {} : { heightCm: Number(values.heightCm) }),
  };
}

function PetForm({ initial, submitLabel, onSubmit, onCancel, error, fieldErrors = {}, enablePhoto = true }) {
  const [values, setValues] = useState(initial);
  const [photoSpeciesError, setPhotoSpeciesError] = useState('');
  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    onSubmit(petPayload(values));
  };
  const speciesDescription = [
    fieldErrors.species && 'pet-species-error',
    photoSpeciesError && 'pet-photo-species-error',
  ].filter(Boolean).join(' ') || undefined;
  return <form className="pet-form" onSubmit={submit} noValidate>
    <h2 id="pet-form-title">{submitLabel === 'Agregar mascota' ? 'Nueva mascota' : 'Editar mascota'}</h2>
    {error && <div className="form-alert" role="alert">{error}</div>}
    <div className="pet-form-field">
      <label className="field-label" htmlFor="pet-name">Nombre</label>
      <input id="pet-name" value={values.name} maxLength={80} required aria-invalid={Boolean(fieldErrors.name)} onChange={(event) => update('name', event.target.value)} />
      {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
    </div>
    <fieldset className="provider-type-group pet-form-species" aria-describedby={speciesDescription}>
      <legend>Especie</legend>
      {['dog', 'cat'].map((species) => <label className="choice-card" key={species}>
        <input type="radio" name="pet-species" value={species} checked={values.species === species} required onChange={() => {
          update('species', species);
          setPhotoSpeciesError('');
        }} />
        <span>{speciesLabel(species)}</span>
      </label>)}
    </fieldset>
    {fieldErrors.species && <span id="pet-species-error" className="field-error">{fieldErrors.species}</span>}
    {photoSpeciesError && <span id="pet-photo-species-error" className="field-error">{photoSpeciesError}</span>}
    <PhotoBreedField
      id="pet-breed"
      className="pet-form-field"
      value={values.breed}
      onChange={(value) => update('breed', value)}
      species={values.species}
      error={fieldErrors.breed}
      enablePhoto={enablePhoto}
      onSpeciesRequired={() => setPhotoSpeciesError('Primero elige si es perro o gato.')}
    />
    <div className="pet-form-field">
      <label className="field-label" htmlFor="pet-age">Edad en años</label>
      <input id="pet-age" type="number" min="0" step="1" value={values.ageYears} required aria-invalid={Boolean(fieldErrors.ageYears)} onChange={(event) => update('ageYears', event.target.value)} />
      {fieldErrors.ageYears && <span className="field-error">{fieldErrors.ageYears}</span>}
    </div>
    <div className="pet-form-field">
      <label className="field-label" htmlFor="pet-weight">Peso en kg (opcional)</label>
      <input id="pet-weight" type="number" min="0.1" max="999.9" step="0.1" value={values.weightKg} aria-invalid={Boolean(fieldErrors.weightKg)} onChange={(event) => update('weightKg', event.target.value)} />
      {fieldErrors.weightKg && <span className="field-error">{fieldErrors.weightKg}</span>}
    </div>
    <div className="pet-form-field">
      <label className="field-label" htmlFor="pet-height">Altura en cm (opcional)</label>
      <input id="pet-height" type="number" min="1" max="32767" step="1" value={values.heightCm} aria-invalid={Boolean(fieldErrors.heightCm)} onChange={(event) => update('heightCm', event.target.value)} />
      {fieldErrors.heightCm && <span className="field-error">{fieldErrors.heightCm}</span>}
    </div>
    <div className="pet-form-actions">
      <button className="primary-button" type="submit">{submitLabel}</button>
      {onCancel && <button className="button-secondary" type="button" onClick={onCancel}>Cancelar</button>}
    </div>
  </form>;
}

export default function OwnerPets() {
  const petDialogRef = useRef(null);
  const [pets, setPets] = useState([]);
  const [state, setState] = useState('loading');
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const dialog = petDialogRef.current;
    if (!dialog) return;
    if ((adding || editing) && !dialog.open) dialog.showModal();
    else if (!adding && !editing && dialog.open) dialog.close();
  }, [adding, editing]);

  function closePetForm() {
    setAdding(false);
    setEditing(null);
    setError('');
    setFieldErrors({});
  }

  async function loadPets() {
    setState('loading');
    try {
      const response = await apiFetch('/api/owner/pets');
      setPets(response.pets);
      setState('ready');
    } catch {
      setError('No pudimos cargar tus mascotas. Intenta de nuevo.');
      setState('error');
    }
  }

  useEffect(() => { void loadPets(); }, []);

  async function savePet(payload, petId) {
    setError('');
    setFieldErrors({});
    try {
      const saved = await apiFetch(petId ? `/api/owner/pets/${petId}` : '/api/owner/pets', { method: petId ? 'PUT' : 'POST', body: payload });
      setPets((current) => petId ? current.map((pet) => pet.id === petId ? saved : pet) : [...current, saved]);
      setAdding(false);
      setEditing(null);
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setFieldErrors(Object.fromEntries((requestError.fields ?? []).map(({ field, reason }) => [field, reason === 'REQUIRED' ? 'Este campo es obligatorio.' : 'Revisa este campo.'])));
      }
      setError('Revisa los campos obligatorios e inténtalo de nuevo.');
    }
  }

  async function removePet(pet) {
    if (!window.confirm(`¿Quieres retirar a ${pet.name}? Sus citas próximas serán canceladas.`)) return;
    setError('');
    try {
      await apiFetch(`/api/owner/pets/${pet.id}`, { method: 'DELETE' });
      setPets((current) => current.filter((item) => item.id !== pet.id));
    } catch {
      setError('No pudimos retirar la mascota. Intenta de nuevo.');
    }
  }

  return <main className="page-shell pets-page">
    <section className="pets-content" aria-labelledby="pets-title">
      <div className="pets-heading">
        <div><h1 id="pets-title">Mis mascotas</h1><p>Administra las mascotas que puedes elegir al agendar.</p></div>
        <div className="pets-heading-actions">
          {photoSupported() && <Link className="button-secondary pets-review-photo" to="/owner/pets/photo-check">Revisar una foto</Link>}
          <button className="primary-button pets-add-button" type="button" onClick={() => { setAdding(true); setEditing(null); setError(''); }}>Agregar mascota</button>
        </div>
      </div>
      {state === 'loading' && <p role="status">Cargando tus mascotas…</p>}
      {state === 'ready' && error && !adding && !editing && <div className="form-alert" role="alert">{error}</div>}
      {state === 'error' && <div className="form-alert" role="alert">{error} <button className="link-button" type="button" onClick={() => void loadPets()}>Reintentar</button></div>}
      {state === 'ready' && !pets.length && <section className="pets-empty"><h2>No tienes mascotas registradas</h2><p>Agrega una mascota para poder elegirla al agendar una cita.</p></section>}
      {state === 'ready' && pets.length > 0 && <ul className="pets-list">{pets.map((pet) => <li className="pet-card" key={pet.id}>
        <img className="pet-card-photo" src={petPhoto(pet.id)} alt={`${pet.name}, ${speciesLabel(pet.species).toLowerCase()}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
        <h2>{pet.name}</h2><dl className="pet-details"><div><dt>Especie</dt><dd>{speciesLabel(pet.species)}</dd></div><div><dt>Raza</dt><dd>{pet.breed}</dd></div><div><dt>Edad</dt><dd>{pet.ageYears} años</dd></div>{pet.weightKg !== undefined && <div><dt>Peso</dt><dd>{pet.weightKg} kg</dd></div>}{pet.heightCm !== undefined && <div><dt>Altura</dt><dd>{pet.heightCm} cm</dd></div>}</dl>
        <div className="pet-actions"><button className="button-secondary" type="button" onClick={() => { setEditing(pet); setAdding(false); setError(''); }}>Editar</button><button className="link-button" type="button" onClick={() => void removePet(pet)}>Retirar</button></div>
      </li>)}</ul>}
      <dialog
        ref={petDialogRef}
        className="pet-edit-dialog"
        aria-labelledby="pet-form-title"
        onCancel={(event) => { event.preventDefault(); closePetForm(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closePetForm(); }}
      >
        {(adding || editing) && <PetForm
          initial={editing ? { name: editing.name, species: editing.species, breed: editing.breed, ageYears: String(editing.ageYears), weightKg: editing.weightKg === undefined ? '' : String(editing.weightKg), heightCm: editing.heightCm === undefined ? '' : String(editing.heightCm) } : emptyPet}
          submitLabel={editing ? 'Guardar cambios' : 'Agregar mascota'}
          error={error}
          fieldErrors={fieldErrors}
          enablePhoto={!editing}
          onSubmit={(payload) => void savePet(payload, editing?.id)}
          onCancel={closePetForm}
        />}
      </dialog>
    </section>
  </main>;
}
