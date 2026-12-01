import { useEffect, useState } from 'react';

export default function PhotoPreview({ file, analyzing, message, onCancel, onHide, hideable = true }) {
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!file) return null;

  return <div className="photo-preview" aria-live="polite">
    {previewUrl && <img src={previewUrl} alt="Foto elegida" />}
    <div className="photo-preview-details">
      {analyzing
        ? <p className="photo-preview-message" role="status"><span className="photo-spinner" aria-hidden="true" />Analizando la foto…</p>
        : message && <p className="photo-preview-message">{message}</p>}
      <p className="photo-preview-privacy">La foto no se guarda ni se envía.</p>
      {analyzing
        ? <button className="link-button" type="button" onClick={onCancel}>Cancelar</button>
        : hideable && <button className="link-button" type="button" onClick={onHide}>Ocultar</button>}
    </div>
  </div>;
}
