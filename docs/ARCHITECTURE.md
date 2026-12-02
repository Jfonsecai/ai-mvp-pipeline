# Arquitectura implementada

VetCare es un monolito modular con cliente web React, API Express y persistencia PostgreSQL. Esta descripción sale del código y de la configuración de este repositorio (rama `dev`). Producción corre `4088139`, el mismo código que este repositorio; el estado verificado está en la sección «Despliegue».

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
  - `assistant/`: el asistente, que clasifica la pregunta con reglas fijas en `intents.js` y arma la respuesta con datos de los otros módulos en `answers.js`; no tiene tablas propias;
  - `ordering/`: pedidos de productos (`ordering.js`): crear, listar (dueño y proveedor), avanzar estado y cancelar. Sus rutas, y la de disponibilidad de `catalog/`, van detrás de interruptores (`src/shared/features.js`, `src/http/middleware.js`).
- `src/shared/`: configuración, utilidades compartidas, registro, transacciones y funcionalidades.
- `src/db/` y `migrations/`: acceso PostgreSQL, migrador y esquema.
- `scripts/`: servidor de desarrollo, migraciones, smoke test y semilla de demostración (`seed-demo.js`, solo para Docker local).
- `client/src/voice/`: voz en el navegador:
  - `speech.js`: Web Speech API, reconocimiento y síntesis en `es-CO`;
  - `VoiceInputButton.jsx`: micrófono;
  - `ListenButton.jsx`: «Escuchar».

  No hay servicio de voz en el servidor: la API solo recibe el texto reconocido (`POST /api/search/voice`, `POST /api/assistant/messages`).
- `client/src/photo/`: reconocimiento por foto en el navegador (iteración 3):
  - `recognizer.js`: valida el archivo (JPEG, PNG o WebP, hasta 10 MB), lo reduce a 512 px por lado y carga bajo demanda `@huggingface/transformers` con el modelo `Xenova/clip-vit-base-patch32` (clasificación de imagen sin ejemplos previos, WebAssembly, cuantizado `q8`);
  - `labels.js`: las frases candidatas, los umbrales (0,35, 0,25 y 0,40) y las reglas que convierten las predicciones en un texto de búsqueda, una raza o un resultado de revisión;
  - `PhotoInputButton.jsx`, `PhotoPreview.jsx`, `PhotoBreedField.jsx`, `usePhotoRecognition.js`: componentes y hook que usan las pantallas de búsqueda, mascotas y registro.

  Ninguna foto sale del navegador y no hay servicio de imágenes en el servidor.
- `client/src/orders/`: diálogo de cancelación y acción de estado de los pedidos.
- `client/src/design-system/`: tres hojas de estilo, cargadas en este orden:
  - `tokens.css`: tokens base V2;
  - `global.css`: estilos base, que solo usan esos tokens;
  - `identity.css`: capa visual V4, con su propia paleta `--vc-*` y valores directos. Lo permite CR-012 enmendado; véase [ARCHITECTURE_V4](../artifacts/05_architecture/ARCHITECTURE_V4.md) §19.1.
- `Dockerfile` y `compose.yaml`: entorno local de demostración. No intervienen en el despliegue; véase la sección «Entorno local con Docker».

El cliente de desarrollo usa Vite para reenviar `/api` al servidor local. En las rutas de módulos, Express aplica middleware compartido y controles de sesión/rol según cada operación. La composición y módulos están registrados en `src/application.js` y `src/modules/index.js`.

## Persistencia

Las migraciones SQL (`001`, `002` y `003`) crean las entidades de cuenta, sesión, mascota, perfil, horario, oferta, cita y pedido. La `002` agrega el retiro lógico de mascotas y ofertas (`removed_at`); la `003` hace único el correo en toda la tabla de cuentas. La iteración 3 no agregó migraciones. El migrador también crea `schema_migration` para llevar el registro de migraciones; es tabla de infraestructura, no una capacidad de producto. Véase [modelo de datos](DATA_MODEL.md).

## Interfaces

Las rutas de producto y las rutas operativas están listadas por separado en [API](API.md). `/api/health` y `/api/health/db` son chequeos técnicos. La página `/estado-tecnico` también es diagnóstico fuera de la UX de producto especificada (P06 IMPLEMENTATION_LOG DEV-003).

## Despliegue

En producción el cliente estático y la API se sirven desde un mismo origen en Vercel, y la API usa PostgreSQL en Neon. `vercel.json` declara dos compilaciones (`builds`): el cliente (`@vercel/static-build`, que ejecuta `npm run build` y publica `public/`) y la función `src/index.js` (`@vercel/node`); sus rutas (`routes`) envían `/api/*` a la función, sirven los archivos estáticos y devuelven `/index.html` para el resto. Esta configuración difiere de lo que supuso ARCHITECTURE_V2 §5.5 (detección automática del punto de entrada y `rewrites`; supuestos P05-ASM-012 y P05-ASM-019); la corrección está registrada en [ARCHITECTURE_V3](../artifacts/05_architecture/ARCHITECTURE_V3.md) §1.4 (cambio P05-CHG-001) y la discrepancia P09-DISC-006 quedó resuelta. Detalle y evidencia en [DEPLOYMENT](../artifacts/08_deployment/DEPLOYMENT.md).

**Versión en producción.** Producción corre `4088139` (pull request #32, desplegado el 2026-12-02 06:39 UTC; verificado por P08 después del despliegue). Es el mismo código y la misma configuración que este repositorio: los mismos módulos, la misma configuración de Vercel y las mismas 43 rutas de API, y el cliente servido es idéntico, por hash, a una reconstrucción limpia del commit. Los cinco interruptores de pedidos están activos: en producción, un `FEATURES` sin definir los activa (`src/shared/config.js`). Lista de puntos abiertos en [limitaciones](KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio).

## Servicios externos

La API no llama a servicios externos. Es el navegador el que se conecta a estos:

| Servicio | Uso | Cuándo |
|---|---|---|
| Google Fonts | Fuente Inter (`@import` en `identity.css`) | En cada carga de página. Si falla, se usan las fuentes del sistema. |
| Unsplash (`images.unsplash.com`) | Fotografías ilustrativas en el inicio de sesión, «Acerca de», mascotas, citas y proveedores (`demo-images.js`) | Al mostrar esas pantallas. Las fotos no son de la mascota ni del proveedor real. |
| WhatsApp, Gmail y Google Maps | Enlaces de contacto del perfil público del proveedor | Solo cuando el dueño hace clic. Se abren en otra pestaña y llevan únicamente el teléfono, el correo o la dirección que el proveedor publicó. |
| Reconocimiento y síntesis de voz del navegador | Búsqueda por voz, asistente y «Escuchar» | Lo gestiona el navegador. VetCare no recibe audio. |
| Hugging Face (modelo `Xenova/clip-vit-base-patch32`) | Descarga del modelo para el reconocimiento por foto (unos 154 MB, cuantizado; `client/src/photo/recognizer.js`) | La primera vez que se usa una función de foto; el navegador guarda los archivos (`env.useBrowserCache`). El archivo de WebAssembly (26,86 MB) lo sirve Vercel con el cliente. VetCare no envía fotos. |

Google Fonts, Unsplash y Hugging Face reciben los datos normales de cualquier petición web (IP y navegador) al cargar la página o el modelo. Producción no envía una política de seguridad de contenido (CSP), así que el navegador no bloquea esas conexiones. Detalle y decisiones en [ARCHITECTURE_V4](../artifacts/05_architecture/ARCHITECTURE_V4.md) §19.2.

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

`package.json`, `client/package.json`, `client/src/photo/`, `src/modules/ordering/`, configuración de Vite, `vercel.json`, `src/index.js`, `src/application.js`, `src/modules/index.js`, `src/db/` y `migrations/`. El estado del despliegue se toma de P08 de la iteración 3 (`artifacts/08_deployment/DEPLOYMENT.md` v4.0, 2026-12-01), no de esta lectura del código.
