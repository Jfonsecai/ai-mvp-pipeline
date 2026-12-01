# Cobertura de requisitos

Esta tabla cubre las capacidades MVP vigentes:
- las nueve de la iteración 1 (`artifacts/01_discovery/PRODUCT_VISION_V4.md`; P01-MVP-004 está retirada y no cuenta);
- las cuatro de la iteración 2 (`PRODUCT_VISION_V5_ITERATION2.md`, P01-MVP-011 a P01-MVP-014).

Cómo se determinó cada columna:
- **Estado:** por inspección del código de este repositorio (rama `dev`), con las pruebas que P09 ejecutó el 2026-11-30 (proyecto 321/321, QA 241/241, navegador 14/14).
- **En producción:** de la verificación de P08 sobre `9251e2c` (`artifacts/08_deployment/DEPLOYMENT.md` §9), que incluye la suite de QA actual corrida contra ese commit: 235/241.

| ID | Capacidad | Fuente | Estado | Evidencia | En producción (`9251e2c`) | Documentado en |
|---|---|---|---|---|---|---|
| P09-COV-001 | Buscar y filtrar por especie | P01-MVP-001; US-016/017; AC-038 (v4.3, CR-P06-002) | IMPLEMENTED | `src/modules/search/offerings.js`; `client/src/pages/OwnerSearch.jsx`; `tests/search-provider-name.database.test.js` | Sí, pero sin buscar por nombre del proveedor (CR-P06-002 no está desplegado; TEST-VS-001 falla allí) | README, USER_GUIDE, API |
| P09-COV-002 | Reservar cita, también a domicilio | P01-MVP-002; US-019/020 | IMPLEMENTED | `src/modules/scheduling/booking.js`, `slots.js`; `client/src/pages/BookAppointment.jsx` | Sí | README, USER_GUIDE |
| P09-COV-003 | Catálogo del proveedor: publicar, editar y eliminar servicios y productos | P01-MVP-003; US-010 a US-015 | IMPLEMENTED | `src/modules/catalog/offerings.js` (rutas de servicios, productos y eliminación lógica); páginas de catálogo | Sí | USER_GUIDE, API, FRONTEND |
| P09-COV-004 | Gestión de mascotas | P01-MVP-005; US-001, US-004 a US-007 | IMPLEMENTED | `src/modules/pets/owner-pet.js`; `client/src/pages/OwnerPets.jsx`; `tests/pets-management.database.test.js` | Sí, sin los dos arreglos del 2026-11-29: la edad vacía se enviaba como 0 (el campo es obligatorio en el formulario) y un error al retirar no se mostraba | USER_GUIDE, FRONTEND |
| P09-COV-005 | Cuentas y autenticación | P01-MVP-006; US-001 a US-003, US-034 | IMPLEMENTED | `src/modules/identity/`; `SignIn.jsx` con selector de tipo de cuenta | Sí; producción tiene el selector | README, USER_GUIDE |
| P09-COV-006 | Gestión de citas: listar, cancelar y reprogramar (dueño y proveedor) | P01-MVP-007; US-021 a US-026 | IMPLEMENTED | `src/modules/scheduling/booking.js`; páginas de citas y reprogramación; `tests/e2e/reschedule-*.spec.js` | Sí | USER_GUIDE, API |
| P09-COV-007 | Perfil del proveedor | P01-MVP-008; US-008/018 | IMPLEMENTED | `src/modules/provider/profile.js` | Sí; sin los enlaces de WhatsApp, Gmail y Maps (diseño V4) | USER_GUIDE |
| P09-COV-008 | Pedidos de productos y disponibilidad | P01-MVP-009; US-027 a US-033 | PARTIAL (iteración 3) | US-027/029/031/033 implementadas en el repositorio; US-027 sigue pendiente de validar la vista del proveedor (US-028). | No | README, API, KNOWN_LIMITATIONS |
| P09-COV-009 | Horario del proveedor | P01-MVP-010; US-009 | IMPLEMENTED | `src/modules/provider/working-hours.js` | Sí | USER_GUIDE |
| P09-COV-010 | Búsqueda por voz | P01-MVP-011; US-035; BR-042 a BR-044 | IMPLEMENTED (depende del navegador) | `client/src/voice/VoiceInputButton.jsx`, `speech.js`; `src/modules/search/voice-phrase.js`; `POST /api/search/voice`; TEST-VS-* y E2E-101 a E2E-103 (voz simulada) | Sí; sin buscar por nombre del proveedor | README, USER_GUIDE |
| P09-COV-011 | Asistente VetCare (voz y texto, respuestas leídas en voz alta) | P01-MVP-012; US-036 a US-041; BR-045 a BR-052 | IMPLEMENTED (limitaciones abajo) | `src/modules/assistant/`; `client/src/pages/OwnerAssistant.jsx`; TEST-AS-* y E2E-110 a E2E-122 | Sí, con la regla anterior para reconocer nombres de proveedor (TEST-AS-018, -019 y -040 fallan allí) y sin búsqueda por proveedor (TEST-AS-024) | README, USER_GUIDE, KNOWN_LIMITATIONS |
| P09-COV-012 | Completar la gestión de la iteración 1 (mascotas, catálogo, citas) | P01-MVP-013 | IMPLEMENTED | Cambio de estado de alcance; lo cubren P09-COV-003, -004 y -006 | Sí | — |
| P09-COV-013 | «Escuchar» en perfil y citas (opcional) | P01-MVP-014; US-042 (CONDITIONAL) | IMPLEMENTED (el texto leído difiere de las plantillas de UX, P07 INFO-104) | `client/src/voice/ListenButton.jsx`, `speech.js`; perfil del proveedor y «Mis citas»; E2E-120 a E2E-122 | Sí | USER_GUIDE |

**Excluido de la iteración 2:** acciones por voz o desde el asistente, IA generativa, voz para proveedores, guardar audio o conversaciones, otros idiomas y escucha continua (P01-OOS-011 a P01-OOS-016).

**Excluido de la iteración 1:** pagos, notificaciones, seguimiento en tiempo real, reseñas, verificación de proveedores, otras ciudades, administración y personal o capacidad de las clínicas.

**Futuro:** nada definido en la visión, salvo los pedidos, que están diferidos y no cancelados (P01-OOS-016).

**Sobre la evidencia de interfaz.** Las pruebas de voz de los navegadores automáticos usan simulaciones. El equipo reporta haber probado a mano la voz real, otros navegadores, dispositivos móviles y un lector de pantalla, sin evidencia en el repositorio; véase [limitaciones](KNOWN_LIMITATIONS.md).
