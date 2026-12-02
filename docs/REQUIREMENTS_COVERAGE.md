# Cobertura de requisitos

Esta tabla cubre las capacidades MVP vigentes:
- las nueve de la iteración 1 (`artifacts/01_discovery/PRODUCT_VISION_V4.md`; P01-MVP-004 está retirada y no cuenta);
- las cuatro de la iteración 2 (`PRODUCT_VISION_V5_ITERATION2.md`, P01-MVP-011 a P01-MVP-014);
- las cuatro de la iteración 3 (`PRODUCT_VISION_V6_ITERATION3.md`, P01-MVP-015 a P01-MVP-018; la última devuelve al alcance los pedidos de P01-MVP-009).

Cómo se determinó cada columna:
- **Estado:** por inspección del código de este repositorio (rama `dev`), con las pruebas que P09 ejecutó el 2026-12-02: proyecto 414/414, QA de Node 322/322, navegador del proyecto 14/14 y las dos suites de navegador de QA, 22/22 y 41/41 (`artifacts/09_documentation/evidence/p09_iter3r_*.txt`).
- **En producción:** de la verificación de P08 sobre `4088139` (`artifacts/08_deployment/DEPLOYMENT.md` §9). Producción tiene el mismo código que este repositorio, con los cinco interruptores de pedidos activos. «Sí» significa presente y activo en el sitio publicado según esa verificación (bundle, rutas y smoke test); las capacidades de foto y de pedidos no se recorrieron con sesión ni con el modelo real en el sitio publicado.

| ID | Capacidad | Fuente | Estado | Evidencia | En producción (`4088139`) | Documentado en |
|---|---|---|---|---|---|---|
| P09-COV-001 | Buscar y filtrar por especie | P01-MVP-001; US-016/017; AC-038 (v4.3, CR-P06-002) | IMPLEMENTED | `src/modules/search/offerings.js`; `client/src/pages/OwnerSearch.jsx`; `tests/search-provider-name.database.test.js` | Sí | README, USER_GUIDE, API |
| P09-COV-002 | Reservar cita, también a domicilio | P01-MVP-002; US-019/020 | IMPLEMENTED | `src/modules/scheduling/booking.js`, `slots.js`; `client/src/pages/BookAppointment.jsx` | Sí | README, USER_GUIDE |
| P09-COV-003 | Catálogo del proveedor: publicar, editar y eliminar servicios y productos | P01-MVP-003; US-010 a US-015 | IMPLEMENTED | `src/modules/catalog/offerings.js`; páginas de catálogo | Sí | USER_GUIDE, API, FRONTEND |
| P09-COV-004 | Gestión de mascotas | P01-MVP-005; US-001, US-004 a US-007 | IMPLEMENTED | `src/modules/pets/owner-pet.js`; `client/src/pages/OwnerPets.jsx`; `tests/pets-management.database.test.js` | Sí | USER_GUIDE, FRONTEND |
| P09-COV-005 | Cuentas y autenticación | P01-MVP-006; US-001 a US-003, US-034 | IMPLEMENTED (sin selector de tipo de cuenta, véase P09-DISC-201) | `src/modules/identity/`; `SignIn.jsx`; migración `003` (correo único global) | Sí | README, USER_GUIDE |
| P09-COV-006 | Gestión de citas: listar, cancelar y reprogramar (dueño y proveedor) | P01-MVP-007; US-021 a US-026 | IMPLEMENTED | `src/modules/scheduling/booking.js`; páginas de citas y reprogramación; `tests/e2e/reschedule-*.spec.js` | Sí | USER_GUIDE, API |
| P09-COV-007 | Perfil del proveedor | P01-MVP-008; US-008/018 | IMPLEMENTED | `src/modules/provider/profile.js` | Sí | USER_GUIDE |
| P09-COV-008 | Pedidos de productos y disponibilidad | P01-MVP-009 y P01-MVP-018; US-027 a US-033; AC-069 a AC-073, AC-085, AC-089 a AC-101, AC-110, AC-111 | IMPLEMENTED en este repositorio, tras los interruptores `orders`, `stock`, `order_status`, `order_cancel_owner` y `order_cancel_provider` | `src/modules/ordering/ordering.js` (7 rutas) y la ruta de disponibilidad de `src/modules/catalog/offerings.js`; `OrderProduct.jsx`, `OwnerOrders.jsx`, `ProviderOrders.jsx`, `ProviderCatalog.jsx`; `tests/ordering*.test.js`, `tests/catalog-products-availability.test.js`; QA: `ordering.integration.test.js`, `iteration3-ordering-access.test.js`, `ordering.iteration3.spec.js`. P07 ronda 3: los 21 criterios de pedidos con evidencia | **Sí, activo**: `/api/session` lista los cinco interruptores y las rutas de pedidos responden 401 sin sesión (2026-12-02); smoke test 11/11. Un pedido completo con sesión no se probó en el sitio publicado | README, API, USER_GUIDE, FRONTEND, KNOWN_LIMITATIONS |
| P09-COV-009 | Horario del proveedor | P01-MVP-010; US-009 | IMPLEMENTED | `src/modules/provider/working-hours.js` | Sí | USER_GUIDE |
| P09-COV-010 | Búsqueda por voz | P01-MVP-011; US-035; BR-042 a BR-044 | IMPLEMENTED (depende del navegador) | `client/src/voice/VoiceInputButton.jsx`, `speech.js`; `src/modules/search/voice-phrase.js`; `POST /api/search/voice`; TEST-VS-* y E2E-101 a E2E-103 (voz simulada) | Sí | README, USER_GUIDE |
| P09-COV-011 | Asistente VetCare (voz y texto, respuestas leídas en voz alta) | P01-MVP-012; US-036 a US-041; BR-045 a BR-052 | IMPLEMENTED (limitaciones en KNOWN_LIMITATIONS) | `src/modules/assistant/`; `client/src/pages/OwnerAssistant.jsx`; TEST-AS-* y E2E-110 a E2E-122 | Sí | README, USER_GUIDE, KNOWN_LIMITATIONS |
| P09-COV-012 | Completar la gestión de la iteración 1 (mascotas, catálogo, citas) | P01-MVP-013 | IMPLEMENTED | Cambio de estado de alcance; lo cubren P09-COV-003, -004 y -006 | Sí | — |
| P09-COV-013 | «Escuchar» en perfil y citas (opcional) | P01-MVP-014; US-042 (CONDITIONAL) | IMPLEMENTED (el texto leído difiere de las plantillas de UX, P07 INFO-104) | `client/src/voice/ListenButton.jsx`, `speech.js`; perfil del proveedor y «Mis citas»; E2E-120 a E2E-122 | Sí | USER_GUIDE |
| P09-COV-014 | Búsqueda por foto de productos y comida para mascotas | P01-MVP-015; US-044 (AC-167 a AC-172), US-045 (AC-173 a AC-176) | IMPLEMENTED (depende del navegador y del modelo) | `client/src/photo/recognizer.js`, `labels.js`, `PhotoInputButton.jsx`; `OwnerSearch.jsx`; `tests/photo-search.test.js`; QA: `photo-recognition.unit.test.js`, `photo.iteration3.spec.js` con un clasificador simulado | Sí | README, USER_GUIDE, FRONTEND, KNOWN_LIMITATIONS |
| P09-COV-015 | Sugerencia de raza desde una foto | P01-MVP-016; US-043 (AC-161 a AC-166) | IMPLEMENTED (depende del navegador y del modelo) | `client/src/photo/PhotoBreedField.jsx`; `OwnerPets.jsx` y `OwnerSignUp.jsx`; mismas pruebas | Sí | README, USER_GUIDE, KNOWN_LIMITATIONS |
| P09-COV-016 | Revisión de una foto para algo visible (mínima) | P01-MVP-017; US-046 (AC-177 a AC-183) | IMPLEMENTED (orientativa, no diagnóstica) | `client/src/pages/OwnerPhotoCheck.jsx`, `client/src/photo/labels.js` (`CHECK_PROMPTS`) | Sí | README, USER_GUIDE, KNOWN_LIMITATIONS |

Nueve criterios dependen del comportamiento real del modelo (AC-161, 163, 167, 169, 173, 174, 175, 177 y 181). Las pruebas automáticas los cubren con un clasificador simulado; el reconocimiento real lo reporta el equipo como satisfactorio («muy bueno», 2026-12-01) sin evidencia en el repositorio (`artifacts/07_qa/TEST_ANALYSIS_REPORT_V3.md` §8 y §12).

**Excluido de la iteración 3:** guardar o subir fotos, análisis de imágenes en servidor o de pago, diagnóstico o consejo médico, funciones de foto para proveedores, reconocer marcas o productos exactos y detectar la especie desde la foto (P01-OOS-017 a P01-OOS-022).

**Excluido de la iteración 2:** acciones por voz o desde el asistente, IA generativa, voz para proveedores, guardar audio o conversaciones, otros idiomas y escucha continua (P01-OOS-011 a P01-OOS-016; la P01-OOS-016 de los pedidos se levantó en la iteración 3).

**Excluido de la iteración 1:** pagos, notificaciones, seguimiento en tiempo real, reseñas, verificación de proveedores, otras ciudades, administración y personal o capacidad de las clínicas.

**Futuro:** nada definido en la visión.

**Sobre la evidencia de interfaz.** Las pruebas automáticas de voz y de foto usan simulaciones (voz, clasificador). El equipo reporta haber probado a mano la voz real, el modelo real, otros navegadores, dispositivos móviles y un lector de pantalla, sin evidencia en el repositorio; véase [limitaciones](KNOWN_LIMITATIONS.md).
