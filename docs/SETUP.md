# Configuración y ejecución

## Requisitos

- Node.js 22 o posterior (package.json y .nvmrc).
- npm.
- PostgreSQL accesible para operaciones con datos y migraciones.
- Opcional: Docker Desktop, solo para el entorno local de demostración (`compose.yaml`).

## Instalación

En la raíz del repositorio:

```sh
npm ci
```

Cree el archivo local `.env` desde `.env.example` (PowerShell: `Copy-Item .env.example .env`) y complete la configuración necesaria. No agregue secretos al repositorio.

## Variables de aplicación

Los nombres siguientes aparecen en `.env.example`, configuración y/o código:

| Variable | Requerida | Uso |
|---|---|---|
| NODE_ENV | No | Modo de ejecución; el ejemplo indica development. |
| APP_ORIGIN | Sí para solicitudes mutantes | Origen del cliente permitido por el control de origen. |
| DATABASE_URL | No para iniciar; sí para acceso a datos | Conexión PostgreSQL de runtime. |
| DATABASE_URL_UNPOOLED | Para migraciones | Conexión directa usada por el migrador. |
| FEATURES | No | Interruptores de pedidos, separados por comas: `stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`. Sin definir: en producción quedan los cinco activos (PRIOR-013, 2026-12-01) y fuera de producción ninguno. Con una lista, solo esos; vacío (`FEATURES=`) desactiva todos y sirve de interruptor de emergencia. Un nombre desconocido detiene la aplicación al arrancar. |
| SESSION_IDLE_MINUTES | No | Límite de inactividad; valor de ejemplo/default 60. |
| SESSION_ABSOLUTE_HOURS | No | Duración absoluta; valor de ejemplo/default 12. |
| PORT | No | Puerto del servidor local; ejemplo 3000. |
| TEST_DATABASE_URL | No | Base desechable para pruebas de base de datos. |

Use valores propios del entorno. Esta guía no publica valores de conexión ni credenciales.

## Ejecución local

Ejecute en terminales separadas:

```sh
npm run dev:api
npm run dev:client
```

**Alternativa con Docker (solo demostración local).** Si tiene Docker Desktop, `docker compose up --build` levanta todo con datos de demostración: base PostgreSQL 16, migraciones, semilla, API en el puerto 3002 y cliente en el 5173. No requiere `.env` ni PostgreSQL instalado. Consulte [DEMO_DATA](DEMO_DATA.md) para las cuentas y los comandos de parada y limpieza. Como usa el puerto 5173, no lo ejecute a la vez que `npm run dev:client`. Este entorno no se usa en el despliegue.

El script local de la API usa el puerto 3000 y el cliente Vite el 5173; Vite redirige las solicitudes `/api` al servidor local. Abra `http://localhost:5173`.

**Otros puertos.**
- **API:** defina `PORT` (por ejemplo, `PORT=3301 npm run dev:api`).
- **Cliente:** el 5173 está fijo en `client/vite.config.js` (`strictPort`). Para usar otro, ejecute Vite directamente en el workspace e indique a dónde reenviar `/api`:
  ```sh
  API_PROXY_TARGET=http://localhost:3301 npm run dev --workspace client -- --port 5181
  ```
  Así lo arrancan las pruebas de navegador.
  - `npm run dev:client -- --port 5181` **no** sirve: el argumento no llega a Vite, que vuelve a abrir el 5173.
  - Si cambia el puerto del cliente, `APP_ORIGIN` debe coincidir con el origen nuevo. La ruta `/estado-tecnico` es una página diagnóstica interna/técnica; los artefactos la identifican como no especificada en UX (P06 IMPLEMENTATION_LOG, DEV-003), no como parte del flujo de producto.

## Migraciones

```sh
npm run migrate:status
npm run migrate
```

Ambos comandos requieren `DATABASE_URL_UNPOOLED`. El primero informa migraciones aplicadas/pendientes; el segundo aplica migraciones SQL de `migrations/`. No edite migraciones ya aplicadas. El migrador se niega a ejecutarse cuando la variable `VERCEL` está definida (la define la plataforma), de modo que las migraciones nunca corren dentro de un build de Vercel.

## Build

`npm run build` construye el cliente en `public/`, un directorio ignorado por git. P09 lo ejecutó con éxito el 2026-12-02 sobre este repositorio. Genera un archivo WebAssembly de 26,86 MB (`ort-wasm-simd-threaded.asyncify-*.wasm`) que el navegador carga solo al usar una función de foto.

Los comandos de esta guía que P09 ejecutó el 2026-12-02, contra una base PostgreSQL desechable (`artifacts/09_documentation/evidence/p09_iter3r_checks.txt`):
- `npm run migrate:status` y `npm run migrate` sobre una base nueva: aplica `001`, `002` y `003`, y una segunda ejecución no aplica nada;
- `npm run migrate` con `VERCEL` definida: se niega a correr;
- `npm run build`;
- `npm test`, la suite de QA de Node y `npm run test:e2e`;
- la API en modo producción (`NODE_ENV=production PORT=3311 node scripts/dev-server.js`, con `APP_ORIGIN` y la base): `/api/health` y `/api/health/db` responden 200; con `FEATURES` sin definir `/api/session` lista los cinco interruptores y `/api/owner/orders` responde 401; con `FEATURES=` vacía la lista queda vacía y esa ruta responde 404; con `FEATURES=orders,stock` la lista tiene solo esos dos.

**No verificado en P09:** `docker compose up --build` (no se ejecutó; descargaría imágenes) y `npm run dev:client` interactivo; el cliente de desarrollo se verifica a través de las pruebas de navegador, que arrancan el mismo servidor de Vite.

## Pruebas

`npm test` ejecuta el runner de Node y carga `.env`. Configure `TEST_DATABASE_URL` solo con una base desechable para incluir las pruebas DB; sin esa variable, las pruebas dependientes de base de datos se omiten. La suite de QA (`node --test "artifacts/07_qa/test_suites/**/*.test.js"`) **no** carga `.env`: exporte `TEST_DATABASE_URL` en el shell antes de ejecutarla. Consulte [TESTING](TESTING.md). Las suites de navegador de QA tienen comandos propios allí.

## Despliegue y verificación

P08 de la iteración 3 (2026-12-01, repetido el 2026-12-02 después del despliegue) verificó el despliegue. El detalle completo, el procedimiento y la solución de problemas están en [DEPLOYMENT](../artifacts/08_deployment/DEPLOYMENT.md):

- **Dónde:** Vercel (cliente estático y una función para la API Express) y PostgreSQL en Neon. El dominio de producción es https://vetcare-mvp.vercel.app. Las URL únicas de cada despliegue están protegidas por la autenticación de Vercel; el dominio público no. El modelo de las fotos lo descarga el navegador desde Hugging Face, no desde Vercel.
- **Cómo:** la integración Git de Vercel construye y despliega cada push (producción para `main`, vista previa para las demás ramas) con la configuración de `vercel.json` (`builds` y `routes`). No se usa Docker. GitHub Actions ejecuta la integración continua (`.github/workflows/ci.yml`: instalación, build, pruebas del proyecto, de navegador y de QA de Node) y, tras cada despliegue de producción exitoso, el smoke test (`.github/workflows/post-deploy-smoke.yml`).
- **Variables de Vercel (por entorno):** `APP_ORIGIN` (obligatoria; debe ser exactamente el origen público), `DATABASE_URL` (la inyecta la integración de Neon), opcionalmente `FEATURES` (no hace falta definirla: en producción, sin definir, los pedidos quedan activos) y opcionalmente las dos variables de sesión. `DATABASE_URL_UNPOOLED` solo se usa para migraciones desde una máquina controlada; no la guarde en GitHub ni en el build de Vercel.
- **Migraciones:** no forman parte del despliegue; se aplican a mano, antes de la publicación que las necesite, con `npm run migrate:status` y `npm run migrate`. La iteración 3 no agrega ninguna.

**Estado verificado.** Producción corre `4088139` de `main` (pull request #32, 2026-12-02 06:39 UTC): CI y despliegue exitosos, smoke test del pipeline en verde (11 de 11), cliente idéntico, por hash, a una reconstrucción limpia del commit. **Los pedidos están activos**: `GET /api/session` lista los cinco interruptores y las rutas de pedidos responden 401 sin sesión (observado el 2026-12-02 07:07 y 07:14 UTC).

**Activar o apagar los pedidos en producción (PRIOR-013, ya aplicado).** Basta publicar el código en `main`: sin `FEATURES` definida, producción arranca con los cinco interruptores activos. Así quedó el 2026-12-02 sin tocar Vercel.
- No defina `FEATURES` en Vercel salvo que quiera una lista distinta o apagar los pedidos: con `FEATURES=` vacía se apagan todos (interruptor de emergencia; el equipo reporta que Vercel acepta el valor vacío, sin evidencia) y hace falta volver a desplegar. Mientras algún interruptor esté apagado, el smoke test del despliegue falla en SMOKE-10 o SMOKE-11 por diseño.
- El código anterior al cambio (`e8afed4` y las versiones previas) **no arranca** si `FEATURES` contiene `orders`, `order_status`, `order_cancel_owner` u `order_cancel_provider`. Para volver a una versión anterior, deje `FEATURES` sin definir o vacía.
- Después de cada merge a `main`, confirme que hubo despliegue (lista de despliegues de GitHub, o `GET /api/session`): el merge del pull request #31 no generó ninguno y no se conoce la causa (P08-RISK-015).

Aún pendiente:
- la comprobación de CI no es obligatoria para publicar en `main` (riesgo aceptado por el equipo);
- no se ha probado una reversión;
- no se verifican los entornos de vista previa;
- un pedido completo con sesión en el sitio publicado no se probó (crearía datos en producción);
- la migración `003` en Neon, el valor de `FEATURES` en Vercel, la descarga del modelo en el sitio publicado y las pruebas manuales constan solo por reporte del equipo.

Para ejecutar el smoke test a mano (solo lee; no crea cuentas ni datos):

```sh
BASE_URL=https://vetcare-mvp.vercel.app APP_ORIGIN=https://vetcare-mvp.vercel.app SMOKE_REQUIRE_ALL=1 SMOKE_EXPECT_ORDERING=1 node scripts/smoke-test.js
```

| Variable | Requerida | Propósito |
|---|---|---|
| BASE_URL | Sí | Origen desplegado que se inspecciona, sin ruta final. |
| APP_ORIGIN | Opcional localmente; requerida para completar SMOKE-06 y SMOKE-11 en CI | Debe coincidir con el origen comprobado; habilita la verificación de inicio de sesión contra DB y la de los interruptores de escritura. |
| SMOKE_CHECKS | No | Selección `api`, `static` o `all` (por defecto `all`). |
| SMOKE_REQUIRE_ALL | No | Con valor `1`, un chequeo omitido falla el proceso. |
| SMOKE_EXPECT_ORDERING | No | Con valor `1`, SMOKE-10 y SMOKE-11 exigen que los cinco interruptores de pedidos estén activos; sin él se omiten. El workflow lo pone en `1`. |

El workflow de GitHub lee las variables de repositorio `SMOKE_BASE_URL` (dominio público, obligatoria en la práctica porque la URL única del despliegue está protegida) y `APP_ORIGIN`, y exige que ningún chequeo se omita.
