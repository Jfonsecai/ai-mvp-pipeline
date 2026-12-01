# VetCare

Marketplace web para descubrir servicios veterinarios y reservar atención en clínica o a domicilio, con búsqueda por voz y un asistente que responde preguntas sobre la plataforma.

## Propósito y problema

A los dueños de mascotas les cuesta encontrar en un solo lugar qué clínicas y veterinarios independientes hay, qué ofrecen, a qué precio y cuándo atienden. A los proveedores les cuesta publicar sus servicios y recibir reservas. VetCare reúne ambos lados. La segunda iteración agrega búsqueda por voz, un asistente de consulta por voz o texto y la lectura en voz alta de perfiles y citas.

Fuentes: visión de producto en `artifacts/01_discovery/PRODUCT_VISION_V4.md` (iteración 1) y `PRODUCT_VISION_V5_ITERATION2.md` (iteración 2).

## Funcionalidades implementadas

Estado del código de este repositorio (rama `dev`). La cobertura completa, con evidencia, está en [Cobertura de requisitos](docs/REQUIREMENTS_COVERAGE.md).

- **Cuentas y sesión, IMPLEMENTED.** Registro de dueños, con su primera mascota, y de proveedores (clínica o veterinario independiente); inicio de sesión eligiendo el tipo de cuenta; cierre de sesión.
- **Búsqueda con filtro por especie, IMPLEMENTED.** Por nombre del servicio o producto y, desde CR-P06-002, por nombre del proveedor.
- **Búsqueda por voz, IMPLEMENTED.** Depende del navegador. La frase se muestra editable, la especie se detecta y las palabras de relleno se quitan. Usa la misma búsqueda que la escrita.
- **Asistente VetCare, IMPLEMENTED.** Para dueños, por voz o texto. Responde con datos de la plataforma, con reglas fijas y sin IA generativa: veterinarias, quién ofrece algo, precios, horario y contacto de un proveedor, y las citas propias. Lee las respuestas en voz alta, con opción de silenciar. Solo consulta: no agenda, no cancela y no reprograma.
- **«Escuchar», IMPLEMENTED (era opcional).** Lee en voz alta el perfil de un proveedor o el detalle de una cita.
- **Reserva de citas, IMPLEMENTED.** En clínica o a domicilio, en horarios libres del proveedor.
- **Gestión de citas, IMPLEMENTED.** El dueño y el proveedor consultan, cancelan y reprograman citas elegibles.
- **Gestión de mascotas, IMPLEMENTED.** Agregar, ver, editar y retirar mascotas.
- **Catálogo del proveedor, IMPLEMENTED.** Publicar, editar y eliminar servicios y productos.
- **Perfil y horario del proveedor, IMPLEMENTED.**
- **Pedidos y disponibilidad de productos, PARCIAL en este repositorio.** US-027 permite pedir, US-029 consultar los pedidos propios, US-031 cancelar como dueño y US-033 cambiar la disponibilidad del producto. US-028 añade la pestaña «Pedidos» del proveedor (con `orders`) y US-030 sus botones «Marcar como despachado» y «Marcar como entregado» (con `order_status`, apagado en la demo). Cancelar como proveedor (US-032) sigue pendiente. La demo local habilita `orders` y `stock`; US-031 requiere además `order_cancel_owner`. Producción aún no incluye estas historias.

**Producción usa una versión anterior.** `https://vetcare-mvp.vercel.app` corre el commit `9251e2c` (10 de noviembre de 2026). Tiene todas las funcionalidades de esta lista, pero no los cambios posteriores de `dev`:
- el diseño visual V4, con la página «Acerca de», las fotos y los enlaces a WhatsApp, Gmail y Maps;
- la búsqueda por nombre del proveedor;
- la regla de nombres del asistente decidida el 2026-11-30 (DEF-103);
- dos arreglos de la pantalla de mascotas;
- las dependencias actualizadas.

Además, producción no tiene el flujo de pedidos ni el control de disponibilidad de US-027 a US-033; US-027, US-029 y US-033 están disponibles en este repositorio y la demo local. US-031 está en el repositorio, pero su interruptor específico no se habilita en la demo.

Detalle en [limitaciones](docs/KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio).

## Tecnología

- **Servidor:** Node.js 22 o posterior, Express 5 y PostgreSQL con SQL plano (`pg`).
- **Cliente:** React 19, React Router y Vite.
- **Voz:** Web Speech API del navegador, sin servicios de voz propios.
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
2. Cree `.env` a partir de `.env.example` y configure `APP_ORIGIN`.
3. Si va a usar datos, configure `DATABASE_URL` y `DATABASE_URL_UNPOOLED` con su propia base PostgreSQL y aplique las migraciones con `npm run migrate`.
4. En terminales separadas ejecute `npm run dev:api` (puerto 3000) y `npm run dev:client` (puerto 5173), y abra `http://localhost:5173`.

Verificado por ejecución el 2026-11-30 (P09):
- `npm run migrate:status` y `npm run migrate` sobre una base nueva;
- `npm run build`;
- la API local, con `/api/health` y `/api/health/db` respondiendo 200.

El cliente de desarrollo se verificó a través de las pruebas de navegador, que arrancan el mismo servidor de Vite.

Para explorar sin crear cuentas ni preparar una base, use el [entorno de demostración con Docker Compose](docs/DEMO_DATA.md).

## Configuración

Variables principales:
- `APP_ORIGIN`: obligatoria; es el origen permitido para las peticiones que modifican datos.
- `DATABASE_URL`: conexión de la aplicación a PostgreSQL.
- `DATABASE_URL_UNPOOLED`: conexión directa, usada solo por las migraciones.
- `FEATURES`, `SESSION_IDLE_MINUTES`, `SESSION_ABSOLUTE_HOURS` y `PORT`: opcionales.
- `TEST_DATABASE_URL`: base desechable para las pruebas.

Tabla completa en [SETUP](docs/SETUP.md#variables-de-aplicación). No copie valores reales ni credenciales en la documentación.

## Uso

- **Dueño:** se registra con su primera mascota; busca por texto o por voz; consulta perfiles; reserva; gestiona sus citas y mascotas; pregunta al asistente.
- **Proveedor:** configura su perfil y su horario; mantiene su catálogo; gestiona sus citas.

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

Ejecutado en P09 el 2026-11-30 sobre este repositorio:

| Suite | Resultado |
|---|---|
| Proyecto | 321/321 |
| QA | 241/241 |
| Navegador del proyecto | 14/14 |

GitHub Actions ejecuta las tres en cada pull request. Detalle en [Pruebas](docs/TESTING.md).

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
- [Guía de despliegue (P08)](artifacts/08_deployment/DEPLOYMENT.md) y su [validación](artifacts/08_deployment/DEPLOYMENT_VALIDATION_V3.md)
- [Reporte de documentación (P09)](artifacts/09_documentation/DOCUMENTATION_REPORT.md) y su [validación](artifacts/09_documentation/DOCUMENTATION_VALIDATION_V3.md)

## Limitaciones y alcance

- **Pendiente del flujo de pedidos:** US-032 (cancelar como proveedor). US-030 requiere además `order_status`. US-027, US-029 y US-031 requieren `orders` o sus interruptores de cancelación; US-033 requiere `stock`. Producción todavía no tiene estas historias.
- **Fuera del alcance:**
  - pagos, notificaciones, reseñas, seguimiento en tiempo real, verificación de proveedores, administración y otras ciudades;
  - en la iteración 2: acciones por voz o desde el asistente, IA generativa o servicios de voz pagos, voz para proveedores, guardar audio o conversaciones, y otros idiomas.
- **Voz:** depende del navegador y de sus permisos. En Chrome, el reconocimiento lo procesa el servicio del fabricante del navegador.
- **Producción:** corre una versión anterior a este repositorio, con dos vulnerabilidades conocidas en dependencias que ya están corregidas en `dev`.

Detalle en [limitaciones](docs/KNOWN_LIMITATIONS.md).

## Estado del proyecto

Iteración 2 (SPRINT-002) implementada en `dev` y probada en P07:
- veredicto PASS_WITH_WARNINGS;
- 75 de 75 criterios de aceptación con evidencia (AC-085 solo a nivel de datos).

Producción:
- corre `9251e2c`, desplegado el 2026-11-10 en Vercel con PostgreSQL en Neon;
- P08 lo verificó el 2026-11-30 (READY_WITH_ASSUMPTIONS, validación PASS_WITH_WARNINGS): CI en verde, despliegue exitoso, 9 de 9 comprobaciones de humo y rutas de la iteración 2 activas y protegidas;
- el equipo decidió no publicar `dev` en esa etapa.

El equipo reporta haber probado a mano, con resultado satisfactorio, la voz real, Firefox, Safari, dispositivos móviles, un lector de pantalla y la aplicación desplegada. Esas pruebas no tienen evidencia en el repositorio.

## Trazabilidad del pipeline

| Etapa | Ubicación |
|---|---|
| Contexto y visión | `artifacts/00_context/`, `artifacts/01_discovery/` |
| Requisitos (versión vigente `REQUIREMENTS_V4.md` v4.3) | `artifacts/02_requirements/` |
| Planificación | `artifacts/03_planning/` |
| UX | `artifacts/04_ux/` |
| Arquitectura (`ARCHITECTURE_V3.md` y el delta `ARCHITECTURE_V4.md`) | `artifacts/05_architecture/` |
| Implementación | `artifacts/06_implementation/` |
| QA (iteración 2: archivos `_V2`) | `artifacts/07_qa/` |
| Despliegue | `artifacts/08_deployment/` |
| Documentación | `artifacts/09_documentation/` |
| Evaluación | `artifacts/10_evaluation/` |

## Equipo y licencia

- **Equipo**, según `artifacts/00_context/PROJECT_CONTEXT_V4.md` y `artifacts/03_planning/PRIORITIZATION_V1.md`: David (backend y base de datos), Jhonier (frontend), Casanova (backend), Fonseca (DevOps) y Sebas (fullstack).
- **Licencia:** MIT; véase [LICENSE](LICENSE).
