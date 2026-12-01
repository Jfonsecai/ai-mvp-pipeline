import { useRef } from 'react';

export default function PhotoInputButton({
  supported,
  disabled = false,
  onSelect,
  label = 'Foto',
  ariaLabel = 'Buscar por foto',
  showLabelOnMobile = false,
  onBeforeOpen,
  buttonRef,
}) {
  const inputRef = useRef(null);
  if (!supported) return null;

  function selectFile(event) {
    const [file] = event.currentTarget.files ?? [];
    event.currentTarget.value = '';
    if (file) onSelect(file);
  }

  return <span className="photo-input">
    <button
      ref={buttonRef}
      className={`voice-button photo-button${showLabelOnMobile ? ' photo-button-label-mobile' : ''}`}
      type="button"
      aria-label={ariaLabel}
      title={label}
      disabled={disabled}
      onClick={() => {
        if (onBeforeOpen?.() === false) return;
        inputRef.current?.click();
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
        <path d="M8.2 5.5 9.5 4h5l1.3 1.5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2h3.2ZM12 8a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 1.8a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4Z" />
      </svg>
      <span className="photo-button-label" aria-hidden="true">{label}</span>
    </button>
    <input
      ref={inputRef}
      className="visually-hidden"
      type="file"
      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
      aria-hidden="true"
      tabIndex="-1"
      onChange={selectFile}
    />
  </span>;
}
