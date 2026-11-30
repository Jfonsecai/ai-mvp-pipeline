# Pruebas

## Ejecutar

```sh
npm test
```

El comando de `package.json` usa el runner de pruebas integrado de Node (carga `.env`) y los archivos `tests/*.test.js`. Configure `TEST_DATABASE_URL` solo para una base de datos desechable: las pruebas DB crean y eliminan objetos de prueba allí. Si la variable no está definida, las pruebas que requieren base de datos se omiten y se reportan como omitidas, no aprobadas.

Además existe una suite de QA generada en P07 (iteraciones 1 y 2), con pruebas unitarias, de integración, de contrato y de seguridad:

```sh
node --test "artifacts/07_qa/test_suites/**/*.test.js"
```

Este comando **no** carga `.env`: sin `TEST_DATABASE_URL` exportada en el shell, los archivos que usan la base de datos no se ejecutan y solo corren 36 de las 241 pruebas (las unitarias), con código de salida 0. Una ejecución así no es una ejecución completa.

Las pruebas TEST-AS-018, TEST-AS-019 y TEST-AS-040 estuvieron marcadas como pendientes (`todo`) mientras se decidía DEF-103. El 2026-11-30 el equipo eligió la regla de BR-052 y ya se ejecutan como pruebas normales (`artifacts/07_qa/BUG_FIX_REPORT_V2.md`, ronda 3).

Los archivos existentes cubren identidad/sesiones, perfil/horarios, catálogo, búsqueda, reservas, base de datos, HTTP, cliente y consistencia de contratos.

## Pruebas de navegador

Las pruebas E2E usan Playwright con Chromium y arrancan la API y el cliente de Vite. Requieren `TEST_DATABASE_URL` apuntando a una base PostgreSQL desechable; no cargan `.env`. Cada ejecución crea un esquema con nombre aleatorio, aplica las migraciones, siembra datos de prueba y elimina el esquema al finalizar.

Instale Chromium una vez y ejecute la suite:

```sh
npx playwright install chromium
npm run test:e2e
```

En PowerShell, configure `TEST_DATABASE_URL` solo en la sesión que ejecuta la prueba:

```powershell
$env:TEST_DATABASE_URL = "postgresql://vetcare@localhost:5432/vetcare_test"
npm run test:e2e
```

La suite del proyecto (`tests/e2e`, 14 pruebas) recorre todas las vistas de dueño y proveedor en escritorio y móvil, comprueba el acceso por rol y verifica el inicio de sesión con credenciales inválidas y válidas, los horarios libres y ocupados, la selección por teclado, la confirmación, el mensaje de éxito, el foco de retorno y la persistencia del nuevo horario. Las capturas del flujo de US-023 se guardan en `artifacts/06_implementation/evidence/US-023/`; Playwright conserva además trazas y capturas de fallos bajo `test-results/`. GitHub Actions ejecuta esta suite con su PostgreSQL temporal. Para correrla en local sin chocar con `npm run dev`, use otros puertos (`VETCARE_E2E_WEB_PORT=5181 VETCARE_E2E_API_PORT=3301`). Cada ejecución reescribe las capturas de `artifacts/06_implementation/evidence/US-023/`, que están en git (P07 INFO-101).

La suite de navegador de QA (P07, iteración 2; 22 pruebas) cubre mascotas, cancelar y reprogramar, mantenimiento del catálogo, búsqueda por proveedor, búsqueda por voz, el asistente y «Escuchar». Usa sus propios puertos (3301 y 5181) y su propio esquema, y crea sus datos por la API. El reconocimiento y la síntesis de voz del navegador se reemplazan por simulaciones, así que no prueba la calidad de la voz real. No corre en GitHub Actions:

```sh
npx playwright test --config artifacts/07_qa/test_suites/e2e/playwright.qa.config.js
```

## Resultados conocidos

Ejecución de P09, 2026-11-30, sobre este repositorio (`dev` `288aecc`, que ya incluye P08, más la documentación de P09). Se usó PostgreSQL 18 desechable con ICU `es-CO` y Chromium de Playwright 1.65.0; la suite de navegador corrió en los puertos 3301 y 5181:

| Suite | Resultado |
|---|---|
| `npm test` | 321 de 321 aprobadas, 0 omitidas |
| Suite de QA | 241 de 241 aprobadas, 0 omitidas, 0 pendientes |
| Suite de navegador del proyecto (`npm run test:e2e`) | 14 de 14 aprobadas |
| `npm run build` | PASÓ |

La suite de navegador de QA (22 pruebas) no se volvió a correr en P09; su último resultado es el de P07, en la tabla siguiente. El cliente no cambió desde entonces.

**Producción.** P08 corrió las suites del commit desplegado, `9251e2c`: proyecto 301/301 y QA 143/143. También corrió la suite de QA actual (241) contra el código de ese commit: pasan 235. Las 6 que fallan prueban cambios que existen en `dev` y no en producción (`artifacts/08_deployment/DEPLOYMENT.md` §9).

P07 de la iteración 2, 2026-11-30 (PostgreSQL 18 desechable con ICU `es-CO`; Chromium de Playwright 1.65.0). Veredicto final: PASS_WITH_WARNINGS (`artifacts/07_qa/TEST_ANALYSIS_REPORT_V2.md`):

| Suite | Resultado |
|---|---|
| Suite de QA (`artifacts/07_qa/test_suites`) | 241 pruebas: 238 aprobadas, 0 fallidas, 3 pendientes (DEF-103). Ronda 3, tras la decisión de DEF-103: 241/241 |
| `npm test` (`tests/*.test.js`) | 321 de 321 aprobadas |
| Suite de navegador de QA | 22 de 22 aprobadas |
| Suite de navegador del proyecto (`npm run test:e2e`) | 14 de 14 aprobadas |
| Cobertura de `src/**` (ambas suites de Node) | 99,16 % de líneas, 95,48 % de ramas en la ronda 2; 99,16 % y 95,38 % en la ronda 3 |
| `npm run build` | PASÓ |

P07 encontró y corrigió dos defectos del asistente: leía los precios y las horas en fragmentos (DEF-101) y el saludo no tenía preguntas de ejemplo (DEF-102). Ambos ya tienen pruebas de regresión.

Ejecución local del 2026-11-29 (PostgreSQL 18 desechable con ICU `es-CO`, esquemas temporales aislados), después de `npm audit fix`:

| Suite | Resultado |
|---|---|
| `npm run build` | PASÓ |
| `npm test` (`tests/*.test.js`) | 321 de 321 aprobadas, 0 omitidas (última ejecución del día, con todas las pruebas nuevas descritas abajo) |
| `npm audit` | 0 vulnerabilidades (body-parser 2.4.0 y qs 6.17.1 en `package-lock.json`) |
| Suite E2E (`npm run test:e2e`) | No ejecutada: Chromium de Playwright no está instalado en esa máquina |

Ese día se agregaron tres archivos de pruebas con base de datos:
- `tests/pets-management.database.test.js`: alta, consulta, edición y retiro de mascotas por la API, con las migraciones reales.
- `tests/iteration1-revalidation.database.test.js`: criterios de US-009, US-010, US-013, US-019 y US-020 que dependían de pantallas posteriores.
- `tests/search-provider-name.database.test.js`: búsqueda por nombre del proveedor en la búsqueda escrita, la de voz y el asistente (CR-P06-002, BR-042).

También se agregaron dos pruebas sin base de datos en `tests/design-tokens.test.js`:
- la paleta `--vc-*` de `identity.css` es igual a la tabla de UX_SPEC_V4;
- `identity.css` no usa variables CSS sin definir. Esta prueba detectó el borde de los chips de día y hora, que estaba mal y se corrigió.

Ejecución local del 2026-11-19 durante la auditoría de frontend (PostgreSQL local, con un esquema temporal aislado):

| Suite | Resultado |
|---|---|
| `npm run build` | PASÓ |
| `npm test` (`tests/*.test.js`) | 301 de 301 aprobadas, 0 omitidas |
| Suite de QA (`artifacts/07_qa/test_suites`) | 143 de 143 aprobadas, 0 omitidas |

El inicio de sesión, recuperación de sesión y cierre de sesión se probaron además con las cuentas demo de los roles dueño y proveedor. La suite E2E no se ejecutó en esa auditoría.

Resultados ejecutados el 2026-10-14 sobre el commit `8c439b7`, con una base PostgreSQL desechable y `TEST_DATABASE_URL` configurada (fuente: `artifacts/08_deployment/evidence/p08_rerun_ci_local.txt`):

| Suite | Resultado |
|---|---|
| `npm test` (`tests/*.test.js`) | 175 de 175 aprobadas, 0 omitidas |
| Suite de QA | 143 de 143 aprobadas, 0 omitidas |

La integración continua de GitHub Actions ejecuta ambas suites, más un paso que falla si la base de datos de pruebas no está disponible (para que las omisiones no pasen por éxito); el run del commit `8c439b7` terminó con todos los pasos en éxito (`artifacts/08_deployment/evidence/p08_rerun_github_history.txt`). `artifacts/07_qa/TEST_EXECUTION_REPORT.md` y `artifacts/06_implementation/RUNTIME_VALIDATION_REPORT_2026-10-12.md` conservan resultados anteriores de sus propias ejecuciones. En la iteración 1, P09 no ejecutó las pruebas y citó las ejecuciones de P08.

En la validación local de US-023 del 2026-11-10, la suite del proyecto pasó 293/293, la suite de navegador pasó 3/3 y `npm run build` pasó, con PostgreSQL 16 desechable. El informe y la evidencia visual están en `artifacts/06_implementation/increments/US-023_IMPLEMENTATION_VALIDATION_V2.md` y `artifacts/06_implementation/evidence/US-023/`. La automatización de Chromium cubre teclado y foco en ese flujo; no sustituye pruebas con lector de pantalla, revisión humana independiente ni validación del entorno hospedado.
