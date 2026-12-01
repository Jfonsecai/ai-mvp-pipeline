# Limitaciones y alcance conocido

## Producción frente a este repositorio

Producción (`https://vetcare-mvp.vercel.app`) corre el commit `9251e2c` de `main`, desplegado el 2026-11-10. Este repositorio (`dev`) tiene cambios posteriores que no están publicados: el 2026-11-30 el equipo decidió no publicarlos en P08. Lo que un usuario **no** encuentra hoy en producción:

| Cambio en `dev` | Efecto en producción |
|---|---|
| Diseño visual V4 (2026-11-19) | Producción tiene el diseño anterior. No están la página «Acerca de» (`/about`), las fotos ilustrativas, la fuente Inter ni los enlaces a WhatsApp, Gmail y Google Maps del perfil del proveedor. Los problemas que trajo el rediseño y que se corrigieron en `dev` tampoco llegaron a producción: las respuestas habladas cortadas en precios y horas (DEF-101), el saludo sin ejemplos (DEF-102), la falta del selector de tipo de cuenta al iniciar sesión y el borde de los chips de día y hora |
| Funciones de foto (US-043 a US-046) | No están en producción (`9251e2c`); en este repositorio requieren un navegador compatible y una descarga inicial grande del modelo y su runtime. |
| Búsqueda por nombre del proveedor (CR-P06-002) | En producción la búsqueda escrita, la de voz y la del asistente solo encuentran por el nombre del servicio o producto |
| Regla de nombres del asistente (DEF-103, 2026-11-30) | Producción usa la regla anterior: gana la coincidencia más específica e ignora palabras como «centro». «Centro» no encuentra a «Clínica Centro», y «Patitas» responde solo por «Clínica Patitas» sin avisar que existe «Clínica Patitas Norte» |
| Arreglos de «Mis mascotas» (2026-11-29) | En producción el formulario exige la edad, pero si se enviara vacía se guardaría como 0; un error al retirar una mascota no se muestra |
| Dependencias actualizadas (2026-11-29) | Producción usa body-parser 2.3.0 (vulnerabilidad alta de denegación de servicio, GHSA-27r3-jxmh-p828) y qs 6.16.0 (moderada, GHSA-6pq8-jhm2-2vcw). En `dev` ya están corregidas |

Las rutas de la API son las mismas en ambas versiones: 35 rutas.

Evidencia:
- `artifacts/08_deployment/DEPLOYMENT.md` §9 y §14 (P08-LIMIT-007, P08-RISK-009);
- `artifacts/08_deployment/evidence/p08_iter2_qa_suite_on_deployed_revision.tap`: la suite de QA actual pasa 235/241 contra `9251e2c`, y las 6 fallas son exactamente estos cambios.

## Capacidades no disponibles

- **Pedidos de productos:** US-027 a US-033 están implementadas en este repositorio. Compose habilita `orders`, `stock`, `order_cancel_owner` y `order_cancel_provider`; `order_status` (US-030) permanece desactivada hasta la decisión P08. Producción (`9251e2c`) no incluye estos cambios.
- **Fuera del alcance de la iteración 1:** pagos, notificaciones, reseñas y calificaciones, seguimiento en tiempo real, verificación de proveedores, otras ciudades, cuentas administrativas y gestión de personal o capacidad de las clínicas.
- **Fuera del alcance de la iteración 2:**
  - el asistente es solo de consulta: no agenda, no cancela, no reprograma y no hace pedidos (P01-OOS-011);
  - no hay IA generativa ni servicios de voz pagos (P01-OOS-012);
  - no hay voz ni asistente para proveedores (P01-OOS-013);
  - no se guardan audio, transcripciones ni conversaciones (P01-OOS-014);
  - solo español, sin palabra de activación ni escucha continua (P01-OOS-015).
- **Revisar una foto (US-046):** es una comparación orientativa de un modelo general, no tiene validación clínica y no diagnostica ni recomienda tratamientos. La foto se procesa en el navegador y no se envía ni se guarda. La función debe llevar siempre su aviso y no reemplaza una consulta veterinaria.

## Voz y asistente

- **Dependencia del navegador:**
  - La búsqueda por voz y el asistente por voz necesitan `SpeechRecognition` o `webkitSpeechRecognition`, permiso de micrófono, red y HTTPS. Los navegadores objetivo son Chrome de escritorio y Chrome de Android (ADR-022, NFR-003); en los demás se usa el texto.
  - La lectura en voz alta necesita `speechSynthesis`.
  - Sin soporte, el botón de micrófono o «Escuchar» no aparece y todo sigue disponible por texto.
- **Procesamiento de voz externo:** en Chrome, el reconocimiento de voz lo procesa el servicio del fabricante del navegador. VetCare no recibe audio (ARCHITECTURE_V4 §4.2).
- **Pruebas de voz:** las pruebas automáticas usan simulaciones del navegador. El equipo informó el 2026-11-30 que probó con resultado satisfactorio:
  - la voz real;
  - Firefox y Safari;
  - dispositivos móviles;
  - un lector de pantalla;
  - la aplicación desplegada.

  Esas pruebas no tienen evidencia guardada en el repositorio (`artifacts/07_qa/TEST_ANALYSIS_REPORT_V2.md` §12).
- **Nombres con punto:** el asistente quita los puntos de la pregunta, así que «¿Qué servicios ofrece Dr. Huesos?» busca «Dr Huesos» y no encuentra al proveedor «Dr. Huesos». La búsqueda escrita tampoco encuentra «Dr Huesos» sin el punto (`US-016_IMPLEMENTATION_VALIDATION_V2.md`, W-01).
- **Nombres de proveedor parecidos (en `dev`):**
  - El asistente reconoce un proveedor por coincidencia parcial del nombre (BR-052) y lista todos los que coinciden. Si el nombre de uno contiene al de otro («Clínica Patitas» y «Clínica Patitas Norte»), cualquier pregunta por uno de los dos muestra la lista con ambos y el dueño elige.
  - Las palabras «clínica», «veterinaria», «veterinario», «vet», «doctor» y «doctora» no identifican a un proveedor por sí solas (`artifacts/07_qa/BUG_FIX_REPORT_V2.md`, ronda 3).
- **Texto de «Escuchar»:** lo que se lee difiere de las plantillas de UX, aunque incluye los datos requeridos (P07 INFO-104).

## Comportamiento no especificado en los artefactos de producto

- `/estado-tecnico` es una página de diagnóstico del cliente, fuera de las pantallas de UX especificadas (P06 IMPLEMENTATION_LOG, DEV-003).
- `/api/health` y `/api/health/db` son endpoints operativos que no están en el contrato de producto (P06 DEV-001).
- `schema_migration` es la tabla de control del migrador y no forma parte del modelo de datos de producto (P06 DEV-002).
- `/about` («Acerca de nosotros», solo en `dev`) no tiene requisito. El equipo decidió mantenerla así (2026-11-29).
- **Servicios externos en el navegador (solo en `dev`):**
  - La fuente (Google Fonts) y las fotografías (Unsplash) se cargan desde terceros, que reciben la IP y los datos del navegador del visitante. No hay requisito ni aviso de privacidad para esto.
  - Si fallan, la aplicación funciona con la fuente del sistema y sin fotos. Las fotos son ilustrativas: no corresponden a la mascota ni al proveedor.
  - Los enlaces a WhatsApp, Gmail y Google Maps se abren solo al hacer clic.
  - Registro: ARCHITECTURE_V4 §19.2.
- **Valores visuales no centralizados (solo en `dev`):**
  - `identity.css` usa colores y medidas directamente en lugar de tokens. CR-012 se enmendó para permitirlo (ARCHITECTURE_V4 §19.1).
  - Solo la paleta `--vc-*` está documentada en UX_SPEC_V4 y verificada por una prueba.
- **Semilla de demostración con pedidos:** `scripts/seed-demo.js` (solo en Docker local) inserta 12 pedidos para mostrar la vista del dueño US-029. El Compose local habilita `orders`; consulte [DEMO_DATA](DEMO_DATA.md). Las acciones del proveedor permanecen pendientes.
- **Configuración de Vercel:**
  - `vercel.json` usa `builds` y `routes`;
  - el punto de entrada de Vercel es `src/index.js`, que importa `express` sin usarlo para que Vercel lo reconozca;
  - la composición de la aplicación está en `src/application.js` (antes `app.js`).

  Esto quedó registrado en ARCHITECTURE_V3 §1.4 (P05-CHG-001). No se probó si la importación sin uso sigue siendo necesaria.

`artifacts/09_documentation/DOCUMENTATION_REPORT.md` registra estos puntos como discrepancias, sin decidir si deben pasar a los artefactos de producto.

## Despliegue y verificación

P08 de la iteración 2 (2026-11-30, READY_WITH_ASSUMPTIONS) verificó el despliegue de `9251e2c`:
- CI en verde, con las pruebas de navegador incluidas;
- despliegue de producción exitoso;
- 9 de 9 comprobaciones de humo;
- rutas de la iteración 2 activas y protegidas;
- el cliente servido es idéntico al build de ese commit.

Limitaciones vigentes:

- **La integración continua no bloquea la publicación.** `build-and-test` no es una comprobación obligatoria en `main`, y Vercel despliega en paralelo con GitHub Actions. Requiere que el administrador del repositorio ajuste la protección de rama (P08-RISK-002).
- **Vulnerabilidades en producción:** body-parser y qs (véase la primera sección; P08-RISK-009).
- **Comprobaciones reportadas por el equipo, sin registro en el repositorio:**
  - que la migración `002` está aplicada en Neon;
  - las pruebas manuales de la iteración 2;
  - la prueba manual de producción del 2026-10-14 (P08-LIMIT-008).
- **El smoke test no cubre la iteración 2.** Las comprobaciones de las rutas nuevas se hicieron a mano y no llegan a la base de datos (P08-LIMIT-010).
- **Pruebas que no corren en CI:** la suite de navegador de QA (22 pruebas) no corre en GitHub Actions (P08-LIMIT-009).
- **Reversión no probada:** la reversión de Vercel y la restauración de Neon no se ejercitaron, y las migraciones no tienen paso atrás (P08 §10).
- **Vista previa sin verificar:** el smoke test solo se ejecuta contra producción (P08-LIMIT-002).
- **Datos sin registrar:** no consta en ningún registro `NODE_ENV` en la función, el locale de la base de Neon ni la versión de Node en Vercel.
