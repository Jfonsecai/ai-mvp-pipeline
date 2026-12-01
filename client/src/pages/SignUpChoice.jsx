import { Link } from 'react-router-dom';

export default function SignUpChoice() {
  return <main className="signup-choice-page">
    <section className="form-card auth-card signup-choice-card" aria-labelledby="signup-choice-title">
      <Link className="signup-choice-back" to="/sign-in">Volver a iniciar sesión</Link>
      <p className="auth-card-eyebrow">VETCARE</p>
      <h1 className="signup-choice-title" id="signup-choice-title">Crear cuenta</h1>
      <p className="signup-choice-description">Elige el tipo de cuenta para continuar con el formulario correspondiente.</p>
      <nav className="signup-options" aria-label="Tipo de cuenta">
        <Link className="signup-option" to="/owner/sign-up">
          <span className="signup-option-icon" aria-hidden="true">🐾</span>
          <span className="signup-option-copy"><strong>Soy dueño de mascota</strong><small>Encuentra servicios y organiza el cuidado de tu mascota.</small></span>
          <span className="signup-option-arrow" aria-hidden="true">→</span>
        </Link>
        <Link className="signup-option" to="/provider/sign-up">
          <span className="signup-option-icon signup-provider-icon" aria-hidden="true">✚</span>
          <span className="signup-option-copy"><strong>Soy proveedor veterinario</strong><small>Publica tus servicios y gestiona las citas de tus clientes.</small></span>
          <span className="signup-option-arrow" aria-hidden="true">→</span>
        </Link>
      </nav>
    </section>
  </main>;
}
