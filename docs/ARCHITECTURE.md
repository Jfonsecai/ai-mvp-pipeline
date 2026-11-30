# Arquitectura implementada

VetCare es un monolito modular con cliente web React, API Express y persistencia PostgreSQL. Esta descripción sale del código y de la configuración de este repositorio (rama `dev`). Producción corre una versión anterior, `9251e2c`, con la misma estructura y las mismas rutas de API; las diferencias están en la sección «Despliegue».

## Componentes

- `client/`: aplicación React, rutas, páginas, cliente API y estilos; Vite produce el cliente estático en `public/`.
- `src/index.js`: punto de entrada de la aplicación Express para Vercel (exporta la aplicación; no llama a `listen`). Importa `express` sin usarlo, solo para que Vercel reconozca el archivo; `scripts/dev-server.js` es el punto de entrada local.
- `src/application.js`: composición de middleware y módulos HTTP.
- `src/http/`: controles compartidos de origen, sesión, autorización, errores y endpoints operativos de salud.
- `src/modules/`: un módulo por área, registrados en `src/modules/index.js`:
  - `identity/`: cuentas y sesiones;
  - `provider/`: perfil y horario del proveedor;
  - `catalog/`: servicios y productos, con eliminación lógica;
  - `search/`: búsqueda escrita y por voz, y perfil público;
  - `pets/`: mascotas, con retiro lógico;
  - `scheduling/`: reservas, cancelación y reprogramación;
  - `assistant/`: el asistente, que clasifica la pregunta con reglas fijas en `intents.js` y arma la respuesta con datos de los otros módulos en `answers.js`; no tiene tablas propias.
- `src/shared/`: configuración, utilidades compartidas, registro, transacciones y funcionalidades.
- `src/db/` y `migrations/`: acceso PostgreSQL, migrador y esquema.
- `scripts/`: servidor de desarrollo, migraciones, smoke test y semilla de demostración (`seed-demo.js`, solo para Docker local).
- `client/src/voice/`: voz en el navegador:
  - `speech.js`: Web Speech API, reconocimiento y síntesis en `es-CO`;
  - `VoiceInputButton.jsx`: micrófono;
  - `ListenButton.jsx`: «Escuchar».

  No hay servicio de voz en el servidor: la API solo recibe el texto reconocido (`POST /api/search/voice`, `POST /api/assistant/messages`).
- `client/src/design-system/`: tres hojas de estilo, cargadas en este orden:
  - `tokens.css`: tokens base V2;
  - `global.css`: estilos base, que solo usan esos tokens;
  - `identity.css`: capa visual V4, con su propia paleta `--vc-*` y valores directos. Lo permite CR-012 enmendado; véase [ARCHITECTURE_V4](../artifacts/05_architecture/ARCHITECTURE_V4.md) §19.1.
- `Dockerfile` y `compose.yaml`: entorno local de demostración. No intervienen en el despliegue; véase la sección «Entorno local con Docker».

El cliente de desarrollo usa Vite para reenviar `/api` al servidor local. En las rutas de módulos, Express aplica middleware compartido y controles de sesión/rol según cada operación. La composición y módulos están registrados en `src/application.js` y `src/modules/index.js`.

## Persistencia

Las migraciones SQL (`001` y `002`) crean las entidades de cuenta, sesión, mascota, perfil, horario, oferta, cita y pedido. La `002` agrega el retiro lógico de mascotas y ofertas (`removed_at`). El migrador también crea `schema_migration` para llevar el registro de migraciones; es tabla de infraestructura, no una capacidad de producto. Véase [modelo de datos](DATA_MODEL.md).

## Interfaces

Las rutas de producto y las rutas operativas están listadas por separado en [API](API.md). `/api/health` y `/api/health/db` son chequeos técnicos. La página `/estado-tecnico` también es diagnóstico fuera de la UX de producto especificada (P06 IMPLEMENTATION_LOG DEV-003).

## Despliegue

En producción el cliente estático y la API se sirven desde un mismo origen en Vercel, y la API usa PostgreSQL en Neon. `vercel.json` declara dos compilaciones (`builds`): el cliente (`@vercel/static-build`, que ejecuta `npm run build` y publica `public/`) y la función `src/index.js` (`@vercel/node`); sus rutas (`routes`) envían `/api/*` a la función, sirven los archivos estáticos y devuelven `/index.html` para el resto. Esta configuración difiere de lo que supuso ARCHITECTURE_V2 §5.5 (detección automática del punto de entrada y `rewrites`; supuestos P05-ASM-012 y P05-ASM-019); la corrección está registrada en [ARCHITECTURE_V3](../artifacts/05_architecture/ARCHITECTURE_V3.md) §1.4 (cambio P05-CHG-001) y la discrepancia P09-DISC-006 quedó resuelta. Detalle y evidencia en [DEPLOYMENT](../artifacts/08_deployment/DEPLOYMENT.md).

**Versión en producción.** Producción corre `9251e2c` (desplegado el 2026-11-10; verificado por P08 el 2026-11-30). Tiene los mismos módulos, la misma configuración de Vercel y las mismas 35 rutas de API que este repositorio. No tiene:
- la capa visual V4 (`identity.css` y los servicios externos de la tabla siguiente);
- la búsqueda por nombre del proveedor en `search/offerings.js`;
- la regla de nombres de `assistant/intents.js` decidida para DEF-103.

Lista completa en [limitaciones](KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio).

## Servicios externos

La API no llama a servicios externos. Es el navegador el que se conecta a estos. Todos salvo el reconocimiento y la síntesis de voz existen solo en este repositorio, no en producción:

| Servicio | Uso | Cuándo |
|---|---|---|
| Google Fonts | Fuente Inter (`@import` en `identity.css`) | En cada carga de página. Si falla, se usan las fuentes del sistema. |
| Unsplash (`images.unsplash.com`) | Fotografías ilustrativas en el inicio de sesión, «Acerca de», mascotas, citas y proveedores (`demo-images.js`) | Al mostrar esas pantallas. Las fotos no son de la mascota ni del proveedor real. |
| WhatsApp, Gmail y Google Maps | Enlaces de contacto del perfil público del proveedor | Solo cuando el dueño hace clic. Se abren en otra pestaña y llevan únicamente el teléfono, el correo o la dirección que el proveedor publicó. |
| Reconocimiento y síntesis de voz del navegador | Búsqueda por voz, asistente y «Escuchar» | Lo gestiona el navegador. VetCare no recibe audio. |

Google Fonts y Unsplash reciben los datos normales de cualquier petición web (IP y navegador) al cargar la página. Detalle y decisiones en [ARCHITECTURE_V4](../artifacts/05_architecture/ARCHITECTURE_V4.md) §19.2.

## Entorno local con Docker

`compose.yaml` levanta una pila de demostración aislada en la máquina local. Todos sus puertos escuchan solo en `127.0.0.1`.

| Servicio | Qué hace | Puerto local |
|---|---|---|
| `database` | PostgreSQL 16 con la base `vetcare_demo` y el volumen `vetcare_demo_data` | 55432 |
| `migrate` | Aplica `migrations/` | — |
| `seed` | Carga los datos de demostración (`scripts/seed-demo.js`) | — |
| `api` | API Express (`scripts/dev-server.js`) | 3002 |
| `web` | Cliente Vite en modo demostración (botones de cuentas demo) | 5173 |

Notas:
- La imagen se construye con el `Dockerfile` (Node 22, `npm ci`).
- La semilla se niega a escribir en cualquier base que no sea `vetcare_demo` de esa red.
- Las credenciales de `compose.yaml` son solo para la demostración.
- Vercel y Neon no usan estos archivos.

Uso paso a paso: [Entorno local de demostración](DEMO_DATA.md). Registro arquitectónico: [ARCHITECTURE_V4](../artifacts/05_architecture/ARCHITECTURE_V4.md) §19.3.

## Fuentes

`package.json`, `client/package.json`, configuración de Vite, `vercel.json`, `src/index.js`, `src/application.js`, `src/modules/index.js`, `src/db/` y `migrations/`. El estado del despliegue se toma de P08 de la iteración 2 (`artifacts/08_deployment/DEPLOYMENT.md` v3.0, 2026-11-30), no de esta lectura del código.
