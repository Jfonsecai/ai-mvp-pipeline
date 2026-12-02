# VetCare

Marketplace web para descubrir servicios y productos veterinarios y reservar atención en clínica o a domicilio, con búsqueda por voz, un asistente que responde preguntas sobre la plataforma, reconocimiento de fotos en el navegador y pedidos de productos.

## Propósito y problema

A los dueños de mascotas les cuesta encontrar en un solo lugar qué clínicas y veterinarios independientes hay, qué ofrecen, a qué precio y cuándo atienden. A los proveedores les cuesta publicar sus servicios y recibir reservas. VetCare reúne ambos lados. La segunda iteración agrega búsqueda por voz, un asistente de consulta por voz o texto y la lectura en voz alta de perfiles y citas. La tercera agrega funciones con las fotos del dueño, que se procesan en el navegador sin enviarlas ni guardarlas (buscar un producto, sugerir una raza y revisar una zona de la mascota), y devuelve al alcance los pedidos de productos.

Fuentes: visión de producto en `artifacts/01_discovery/PRODUCT_VISION_V4.md` (iteración 1), `PRODUCT_VISION_V5_ITERATION2.md` (iteración 2) y `PRODUCT_VISION_V6_ITERATION3.md` (iteración 3).

## Funcionalidades implementadas

Estado del código de este repositorio (rama `dev`). La cobertura completa, con evidencia, está en [Cobertura de requisitos](docs/REQUIREMENTS_COVERAGE.md).

- **Cuentas y sesión, IMPLEMENTED.** Registro de dueños, con su primera mascota, y de proveedores (clínica o veterinario independiente); inicio de sesión con correo y contraseña (la aplicación reconoce el tipo de cuenta por el correo); cierre de sesión.
- **Búsqueda con filtro por especie, IMPLEMENTED.** Por nombre del servicio o producto y, desde CR-P06-002, por nombre del proveedor.
- **Búsqueda por voz, IMPLEMENTED.** Depende del navegador. La frase se muestra editable, la especie se detecta y las palabras de relleno se quitan. Usa la misma búsqueda que la escrita.
- **Asistente VetCare, IMPLEMENTED.** Para dueños, por voz o texto. Responde con datos de la plataforma, con reglas fijas y sin IA generativa: veterinarias, quién ofrece algo, precios, horario y contacto de un proveedor, y las citas propias. Lee las respuestas en voz alta, con opción de silenciar. Solo consulta: no agenda, no cancela y no reprograma.
- **«Escuchar», IMPLEMENTED (era opcional).** Lee en voz alta el perfil de un proveedor o el detalle de una cita.
- **Reserva de citas, IMPLEMENTED.** En clínica o a domicilio, en horarios libres del proveedor.
- **Gestión de citas, IMPLEMENTED.** El dueño y el proveedor consultan, cancelan y reprograman citas elegibles.
- **Gestión de mascotas, IMPLEMENTED.** Agregar, ver, editar y retirar mascotas.
- **Catálogo del proveedor, IMPLEMENTED.** Publicar, editar y eliminar servicios y productos.
- **Perfil y horario del proveedor, IMPLEMENTED.**
- **Búsqueda por foto, IMPLEMENTED (depende del navegador).** Una foto de un producto o de comida para mascotas se convierte en un texto de búsqueda editable (US-044, US-045). El modelo corre en el navegador.
- **Sugerencia de raza desde una foto, IMPLEMENTED (depende del navegador).** En el registro y al agregar una mascota (US-043).
- **Revisar una foto de la mascota, IMPLEMENTED (orientativa).** Indica si parece haber algo visible que conviene revisar. **No es un diagnóstico** y siempre lo avisa (US-046).
- **Pedidos y disponibilidad de productos, IMPLEMENTED y activos en producción.** US-027 pedir, US-028 y US-029 consultar, US-030 avanzar el estado, US-031 y US-032 cancelar antes del despacho y US-033 marcar la disponibilidad. Cada parte está detrás de un interruptor en `FEATURES`; en producción los cinco están activos.

**Producción.** `https://vetcare-mvp.vercel.app` corre el commit `4088139` de `main` (pull request #32, desplegado el 2026-12-02 a las 06:39 UTC) y es el mismo código que este repositorio: el árbol de código y de configuración no difiere. Verificado el 2026-12-02 (P08): `GET /api/session` lista los cinco interruptores de pedidos, sus rutas responden 401 sin sesión (no 404), el smoke test pasa sus 11 comprobaciones y el cliente publicado es idéntico, byte a byte, a una reconstrucción limpia del commit. Lo que **no** se verificó en el sitio publicado: un pedido completo con sesión (crearía datos en producción), la descarga del modelo de fotos, y la migración `003` en Neon y el valor de `FEATURES` en Vercel (el equipo reporta que están correctos).

Detalle en [limitaciones](docs/KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio).

## Tecnología

- **Servidor:** Node.js 22 o posterior, Express 5 y PostgreSQL con SQL plano (`pg`).
- **Cliente:** React 19, React Router y Vite.
- **Voz:** Web Speech API del navegador, sin servicios de voz propios.
- **Fotos:** `@huggingface/transformers` con el modelo `Xenova/clip-vit-base-patch32`, ejecutado en el navegador con WebAssembly; el modelo (unos 154 MB) se descarga desde Hugging Face la primera vez que se usa.
- **Pruebas:** el runner de pruebas de Node y Playwright con Chromium.
- **Despliegue:** Vercel y Neon.

La aplicación es un monolito modular; detalle en [Arquitectura](docs/ARCHITECTURE.md).

## Requisitos previos

- Node.js 22 o posterior y npm.
- PostgreSQL para todo lo que lee o escribe datos.
- Opcional: Docker Desktop, para el entorno de demostración local.

Detalle en [Configuración](docs/SETUP.md).

## Inicio rápido

1. Instale las dependencias con `npm ci`.
2. Cree `.env` a partir de `.env.example` y configure `APP_ORIGIN`. Para ver los pedidos en local, ponga los cinco nombres en `FEATURES` (véase Configuración); en producción quedan activos sin definirla.
3. Si va a usar datos, configure `DATABASE_URL` y `DATABASE_URL_UNPOOLED` con su propia base PostgreSQL y aplique las migraciones con `npm run migrate`.
4. En terminales separadas ejecute `npm run dev:api` (puerto 3000) y `npm run dev:client` (puerto 5173), y abra `http://localhost:5173`.

Verificado por ejecución el 2026-12-02 (P09):
- `npm run migrate:status` y `npm run migrate` sobre una base nueva (aplican `001` a `003`);
- `npm run build`;
- la API local en modo producción, con `/api/health` y `/api/health/db` respondiendo 200.

El cliente de desarrollo se verificó a través de las pruebas de navegador, que arrancan el mismo servidor de Vite.

Para explorar sin crear cuentas ni preparar una base, use el [entorno de demostración con Docker Compose](docs/DEMO_DATA.md).

## Configuración

Variables principales:
- `APP_ORIGIN`: obligatoria; es el origen permitido para las peticiones que modifican datos.
- `DATABASE_URL`: conexión de la aplicación a PostgreSQL.
- `DATABASE_URL_UNPOOLED`: conexión directa, usada solo por las migraciones.
- `FEATURES`: opcional; interruptores de pedidos separados por comas (`stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`). Sin definir: en producción los cinco activos y fuera de producción ninguno; una lista activa solo los nombrados; vacío (`FEATURES=`) los apaga todos.
- `SESSION_IDLE_MINUTES`, `SESSION_ABSOLUTE_HOURS` y `PORT`: opcionales.
- `TEST_DATABASE_URL`: base desechable para las pruebas.

Tabla completa en [SETUP](docs/SETUP.md#variables-de-aplicación). No copie valores reales ni credenciales en la documentación.

## Uso

- **Dueño:** se registra con su primera mascota (puede sugerir la raza con una foto); busca por texto, voz o foto; consulta perfiles; reserva; gestiona sus citas y mascotas; revisa una foto de su mascota; pregunta al asistente; con los pedidos activos, pide productos y los consulta o cancela.
- **Proveedor:** configura su perfil y su horario; mantiene su catálogo; gestiona sus citas; con los pedidos activos, marca la disponibilidad de sus productos y consulta, avanza o cancela sus pedidos.

Pasos en la [Guía de usuario](docs/USER_GUIDE.md); pantallas y rutas en [Frontend](docs/FRONTEND.md).

## Estructura del proyecto

Directorios de primer nivel:
- `client/`: cliente React;
- `src/`: API Express;
- `migrations/`: esquema SQL;
- `scripts/`: servidor local, migraciones, smoke test y semilla de demostración;
- `tests/`: pruebas del proyecto;
- `public/`: build del cliente, generado e ignorado por git;
- `docs/`: documentación;
- `artifacts/`: artefactos del pipeline P00–P10;
- `prompts/`: instrucciones del pipeline;
- `.github/`: workflows.

## Pruebas

- `npm test`: suite del proyecto.
- `npm run test:e2e`: navegador, con Playwright y Chromium.
- `node --test "artifacts/07_qa/test_suites/**/*.test.js"`: suite de QA.

Las pruebas con base de datos necesitan `TEST_DATABASE_URL` apuntando a una base desechable. Sin ella se omiten, y una ejecución con omisiones no es completa.

Ejecutado en P09 el 2026-12-02 sobre este repositorio (mismo código que Producción):

| Suite | Resultado |
|---|---|
| Proyecto | 414/414 |
| QA de Node | 322/322 |
| Navegador del proyecto | 14/14 |
| Navegador de QA, iteración 2 | 22/22 |
| Navegador de QA, iteración 3 | 41/41 |

Las pruebas de foto usan un clasificador simulado. GitHub Actions ejecuta las tres primeras en cada pull request, pero no las de navegador de QA. Detalle en [Pruebas](docs/TESTING.md).

## Índice de documentación

- [Configuración y ejecución](docs/SETUP.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [API](docs/API.md)
- [Modelo de datos](docs/DATA_MODEL.md)
- [Guía de usuario](docs/USER_GUIDE.md)
- [Frontend: pantallas y rutas](docs/FRONTEND.md)
- [Auditoría de frontend](docs/FRONTEND_AUDIT.md)
- [Entorno de demostración](docs/DEMO_DATA.md)
- [Pruebas](docs/TESTING.md)
- [Cobertura de requisitos](docs/REQUIREMENTS_COVERAGE.md)
- [Limitaciones conocidas](docs/KNOWN_LIMITATIONS.md)
- [Guía de despliegue (P08)](artifacts/08_deployment/DEPLOYMENT.md) y su [validación](artifacts/08_deployment/DEPLOYMENT_VALIDATION_V5.md)
- [Reporte de documentación (P09)](artifacts/09_documentation/DOCUMENTATION_REPORT.md) y su [validación](artifacts/09_documentation/DOCUMENTATION_VALIDATION_V5.md)

## Limitaciones y alcance

- **Pedidos:** US-027 a US-033 están implementadas y activas en producción (véase arriba); no se probó un pedido completo en el sitio publicado. El formulario indica que VetCare no procesa pagos.
- **Fotos:** el reconocimiento usa un modelo general: sus resultados son sugerencias editables, no están validados y no hay medición de precisión. «Revisar una foto» no es un diagnóstico. La primera vez se descarga un modelo de unos 154 MB y el cliente incluye un archivo de 26,86 MB; no hay medición de tiempo ni de memoria. Las pruebas automáticas usan un clasificador simulado; el equipo reporta pruebas satisfactorias del modelo real, sin evidencia en el repositorio.
- **Fuera del alcance:**
  - pagos, notificaciones, reseñas, seguimiento en tiempo real, verificación de proveedores, administración y otras ciudades;
  - en la iteración 2: acciones por voz o desde el asistente, IA generativa o servicios de voz pagos, voz para proveedores, guardar audio o conversaciones, y otros idiomas;
  - en la iteración 3: guardar o subir fotos, análisis en el servidor, diagnóstico o consejo médico desde fotos, funciones de foto para proveedores y reconocer marcas o productos exactos.
- **Voz:** depende del navegador y de sus permisos. En Chrome, el reconocimiento lo procesa el servicio del fabricante del navegador.
- **Integración continua:** no bloquea la publicación; el equipo aceptó ese riesgo. En el último despliegue, producción estuvo en línea unos dos minutos antes de que terminara la integración continua.

Detalle en [limitaciones](docs/KNOWN_LIMITATIONS.md).

## Estado del proyecto

Iteración 3 (SPRINT-003) implementada en este repositorio y probada en P07 (ronda 3, PASS_WITH_WARNINGS, 813 pruebas sin fallos, 44 de 44 criterios de aceptación con evidencia; nueve dependen del modelo real, que las pruebas automáticas no ejecutan).

Producción:
- corre `4088139`, desplegado el 2026-12-02 en Vercel con PostgreSQL en Neon, con los pedidos activos;
- P08 lo verificó de nuevo después del despliegue (READY_WITH_ASSUMPTIONS, validación PASS_WITH_WARNINGS): integración continua en verde, despliegue exitoso, smoke test del pipeline y a mano con 11 de 11, y cliente idéntico a una reconstrucción limpia del commit;
- un merge anterior a `main` (`9bada51`) no generó ningún despliegue; no se conoce la causa (P08-RISK-015).

El equipo reporta haber probado a mano, con resultado satisfactorio, el modelo real, dispositivos y navegadores, un lector de pantalla, la descarga del modelo en el sitio publicado, la migración `003` en Neon y el valor de `FEATURES` en Vercel. Esas pruebas no tienen evidencia en el repositorio, y la precisión del modelo no se midió.

## Trazabilidad del pipeline

| Etapa | Ubicación |
|---|---|
| Contexto y visión | `artifacts/00_context/`, `artifacts/01_discovery/` |
| Requisitos (versión vigente `REQUIREMENTS_V5.md` v5.0) | `artifacts/02_requirements/` |
| Planificación | `artifacts/03_planning/` |
| UX | `artifacts/04_ux/` |
| Arquitectura (`ARCHITECTURE_V3.md` y los deltas `ARCHITECTURE_V4.md` y `ARCHITECTURE_V5.md`) | `artifacts/05_architecture/` |
| Implementación | `artifacts/06_implementation/` |
| QA (iteración 3: archivos `_V3`) | `artifacts/07_qa/` |
| Despliegue | `artifacts/08_deployment/` |
| Documentación | `artifacts/09_documentation/` |
| Evaluación | `artifacts/10_evaluation/` |

## Equipo y licencia

- **Equipo**, según `artifacts/00_context/PROJECT_CONTEXT_V4.md` y `artifacts/03_planning/PRIORITIZATION_V1.md`: David (backend y base de datos), Jhonier (frontend), Casanova (backend), Fonseca (DevOps) y Sebas (fullstack).
- **Licencia:** MIT; véase [LICENSE](LICENSE).
