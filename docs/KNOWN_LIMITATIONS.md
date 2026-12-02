# Limitaciones y alcance conocido

## Producción frente a este repositorio

Producción (`https://vetcare-mvp.vercel.app`) corre el commit `4088139` de `main` (pull request #32, desplegado el 2026-12-02 a las 06:39 UTC). Es el mismo código y la misma configuración que este repositorio: la diferencia entre ambos son solo documentos y artefactos. El cliente servido es idéntico, por hash (SHA-256), a una reconstrucción limpia del commit (P08, `artifacts/08_deployment/evidence/p08_iter3_release_revision_check.txt`).

**Estado de los pedidos en producción**

| Punto | Estado |
|---|---|
| **Pedidos activos** | Los cinco interruptores (`stock`, `orders`, `order_status`, `order_cancel_owner`, `order_cancel_provider`) están activos. Observado el 2026-12-02 a las 07:07 y 07:14 UTC: `GET /api/session` los lista, y `GET /api/owner/orders` y `GET /api/provider/orders` responden 401 sin sesión (con el interruptor apagado responderían 404). No hizo falta definir `FEATURES` en Vercel: sin definir, en producción los cinco quedan activos |
| Smoke test | 11 de 11 en el pipeline (run `46826362874`) y dos veces a mano |
| **No verificado en el sitio publicado** | Un pedido completo con sesión (crearía una cuenta y un pedido en la base de producción), la descarga del modelo de fotos, y el valor de `FEATURES` y la migración `003` en Vercel y Neon (el equipo reporta que están correctos, sin evidencia) |
| Correcciones de P07 (DEF-201 a DEF-204) y foco al cerrar el diálogo de cancelar (US-031) | Están en producción: el botón del formulario dice «Hacer pedido» y no queda «Confirmar pedido» en el cliente publicado. El foco del diálogo de cancelar y el desborde del botón de foto a 375 px no se verificaron en el sitio publicado; sus pruebas de navegador pasan sobre el mismo código |
| Bloqueo en el código | El código anterior (`e8afed4`) **falla al arrancar** si `FEATURES` incluye `orders`, `order_status`, `order_cancel_owner` u `order_cancel_provider`. Sin `FEATURES` definida, el de producción actual activa los cinco. Véase [DEPLOYMENT](../artifacts/08_deployment/DEPLOYMENT.md) §8.4 y §10 |
| Dependencias | El lockfile corregido (cross-spawn 7.1.2, react-router 7.18.7) está en producción; `npm audit --omit=dev` da 0 avisos el 2026-12-02. Nada en el pipeline vuelve a auditar |
| **Un merge sin despliegue** | El pull request #31 (`9bada51`, 2026-12-02 05:31 UTC) no generó ningún despliegue de producción; no se conoce la causa (P08-RISK-015, VAL-212). Un merge o una CI en verde no prueban que haya despliegue |

Las rutas de la API son 43 en este repositorio (iteración 2: 35) y en producción.

Evidencia: `artifacts/08_deployment/DEPLOYMENT.md` v5.0 (§1, §8.3, §9, §14); `DEPLOYMENT_VALIDATION_V5.md`.

## Capacidades no disponibles

- **Pedidos de productos (US-027 a US-033):** están implementados, con pruebas (P07 ronda 3) y activos en producción (véase arriba); el recorrido completo con sesión no se probó en el sitio publicado. Compose los habilita todos.
- **Fuera del alcance de la iteración 1:** pagos, notificaciones, reseñas y calificaciones, seguimiento en tiempo real, verificación de proveedores, otras ciudades, cuentas administrativas y gestión de personal o capacidad de las clínicas. El formulario de pedido indica que VetCare no procesa pagos.
- **Fuera del alcance de la iteración 2:**
  - el asistente es solo de consulta: no agenda, no cancela, no reprograma y no hace pedidos (P01-OOS-011);
  - no hay IA generativa ni servicios de voz pagos (P01-OOS-012, enmendada por P01-OOS-018 para el modelo del navegador);
  - no hay voz ni asistente para proveedores (P01-OOS-013);
  - no se guardan audio, transcripciones ni conversaciones (P01-OOS-014);
  - solo español, sin palabra de activación ni escucha continua (P01-OOS-015).
- **Fuera del alcance de la iteración 3** (`PRODUCT_VISION_V6_ITERATION3.md`):
  - guardar o subir fotos, o enviarlas al servidor (P01-OOS-017);
  - análisis de imágenes en el servidor o de pago, IA generativa sobre fotos, entrenamiento del modelo (P01-OOS-018);
  - diagnóstico o consejo médico a partir de fotos (P01-OOS-019);
  - funciones de foto para proveedores (P01-OOS-020);
  - reconocer marcas o productos exactos, o comparar con imágenes del catálogo (P01-OOS-021);
  - detectar la especie desde la foto para reemplazar la elección del dueño, o varias mascotas en una foto (P01-OOS-022).

## Reconocimiento por foto (iteración 3)

- **Qué es:** un modelo general (CLIP, `Xenova/clip-vit-base-patch32`) que corre en el navegador. Sugiere una raza al registrar o agregar una mascota (US-043), convierte la foto de un producto o de comida en un texto de búsqueda editable (US-044, US-045) y compara una foto de la mascota con indicaciones fijas (US-046). Las fotos no se envían ni se guardan.
- **No es un diagnóstico.** La revisión de una foto (US-046) no tiene validación clínica, no nombra afecciones ni recomienda tratamientos y siempre muestra el aviso «Esto no es un diagnóstico». Un resultado «No identificamos nada visible» no sustituye una consulta.
- **Los resultados dependen del modelo y de umbrales fijos** (0,35 para búsqueda, 0,25 para raza y 0,40 para la revisión; `client/src/photo/labels.js`); no se midieron. Un empate entre el grupo «algo visible» y el grupo «sano» se resuelve como «No identificamos nada visible»; los requisitos no definen el empate (OBS-202, aceptada por el equipo). Las pruebas automáticas usan un clasificador simulado; las pruebas con el modelo real, otros navegadores y dispositivos las **reporta el equipo** (2026-12-01) sin evidencia en el repositorio (`TEST_ANALYSIS_REPORT_V3.md` §12).
- **Peso y requisitos:** la primera vez se descarga el modelo (unos 154 MB, cuantizado) desde Hugging Face, y el cliente incluye un archivo WebAssembly de 26,86 MB que se carga bajo demanda. Se necesita un navegador con WebAssembly y conexión a Hugging Face; el navegador reutiliza los archivos descargados (`env.useBrowserCache`). No hay medición de tiempo ni de memoria en el repositorio. El equipo reporta que la descarga funciona en el sitio publicado (2026-12-02, sin evidencia). Si el modelo no se puede cargar, los botones de foto se ocultan o avisan y todo sigue disponible por texto.
- **Dependencia externa:** Hugging Face recibe la solicitud de descarga (IP y navegador), no las fotos. Producción no envía una política de seguridad de contenido (CSP); si se agrega una, debe permitir ese origen y WebAssembly.
- **Formato:** JPEG, PNG o WebP de hasta 10 MB; la imagen se reduce a 512 px por lado antes de analizarla.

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
- **Nombres de proveedor parecidos:**
  - El asistente reconoce un proveedor por coincidencia parcial del nombre (BR-052) y lista todos los que coinciden. Si el nombre de uno contiene al de otro («Clínica Patitas» y «Clínica Patitas Norte»), cualquier pregunta por uno de los dos muestra la lista con ambos y el dueño elige.
  - Las palabras «clínica», «veterinaria», «veterinario», «vet», «doctor» y «doctora» no identifican a un proveedor por sí solas (`artifacts/07_qa/BUG_FIX_REPORT_V2.md`, ronda 3).
- **Texto de «Escuchar»:** lo que se lee difiere de las plantillas de UX, aunque incluye los datos requeridos (P07 INFO-104).

## Comportamiento no especificado en los artefactos de producto

- `/estado-tecnico` es una página de diagnóstico del cliente, fuera de las pantallas de UX especificadas (P06 IMPLEMENTATION_LOG, DEV-003).
- `/api/health` y `/api/health/db` son endpoints operativos que no están en el contrato de producto (P06 DEV-001).
- `schema_migration` es la tabla de control del migrador y no forma parte del modelo de datos de producto (P06 DEV-002).
- `/about` («Acerca de nosotros») no tiene requisito. El equipo decidió mantenerla así (2026-11-29).
- **Servicios externos en el navegador:**
  - La fuente (Google Fonts) y las fotografías (Unsplash) se cargan desde terceros, que reciben la IP y los datos del navegador del visitante. No hay requisito ni aviso de privacidad para esto.
  - Si fallan, la aplicación funciona con la fuente del sistema y sin fotos. Las fotos son ilustrativas: no corresponden a la mascota ni al proveedor.
  - Los enlaces a WhatsApp, Gmail y Google Maps se abren solo al hacer clic.
  - Registro: ARCHITECTURE_V4 §19.2.
- **Valores visuales no centralizados:**
  - `identity.css` usa colores y medidas directamente en lugar de tokens. CR-012 se enmendó para permitirlo (ARCHITECTURE_V4 §19.1).
  - Solo la paleta `--vc-*` está documentada en UX_SPEC_V4 y verificada por una prueba.
- **Semilla de demostración con pedidos:** `scripts/seed-demo.js` (solo en Docker local) inserta 12 pedidos con distintos estados. El Compose local habilita los cinco interruptores de pedidos; consulte [DEMO_DATA](DEMO_DATA.md). El entorno Compose no se ejecutó en la iteración 3 (P09).
- **Configuración de Vercel:**
  - `vercel.json` usa `builds` y `routes`;
  - el punto de entrada de Vercel es `src/index.js`, que importa `express` sin usarlo para que Vercel lo reconozca;
  - la composición de la aplicación está en `src/application.js` (antes `app.js`).

  Esto quedó registrado en ARCHITECTURE_V3 §1.4 (P05-CHG-001). No se probó si la importación sin uso sigue siendo necesaria.

`artifacts/09_documentation/DOCUMENTATION_REPORT.md` registra estos puntos como discrepancias, sin decidir si deben pasar a los artefactos de producto.

## Despliegue y verificación

P08 de la iteración 3 (repetido el 2026-12-02 después del despliegue; READY_WITH_ASSUMPTIONS, validación PASS_WITH_WARNINGS) verificó el despliegue de `4088139`:
- CI en verde y despliegue de producción exitoso;
- smoke test en el pipeline y a mano, 11 de 11, con los cinco interruptores de pedidos activos;
- el cliente servido es idéntico, por hash, a una reconstrucción limpia del commit.

Limitaciones vigentes:

- **Los pedidos se activan por defecto en producción.** Sin `FEATURES`, producción arranca con los cinco activos; con una lista, solo los nombrados; con `FEATURES=` vacía, ninguno (el equipo reporta que Vercel acepta el valor vacío; no se observó). Si se pone `FEATURES` con interruptores de pedidos y se revierte a `e8afed4`, la aplicación no arranca (P08-RISK-011).
- **La integración continua no bloquea la publicación.** `build-and-test` no es obligatoria en `main` y Vercel despliega en paralelo (P08-RISK-002): el despliegue del 2026-12-02 estaba en línea y verificado unos dos minutos antes de que terminara la CI. El equipo indicó el 2026-12-02 que no se va a atender; queda como riesgo aceptado.
- **Un merge a `main` puede no desplegarse.** Ocurrió con `9bada51`; la causa es desconocida (P08-RISK-015).
- **Sin probar en el sitio publicado:** un pedido completo con sesión (dueño y proveedor) y la descarga del modelo.
- **Comprobaciones reportadas por el equipo, sin registro en el repositorio:** la migración `003` aplicada en Neon, el valor de `FEATURES` en Vercel y que Vercel acepta `FEATURES=` vacía, la descarga del modelo en el sitio publicado, las pruebas manuales de la iteración 3 (modelo real, dispositivos y navegadores, lector de pantalla) y las de la iteración 2 (P08-LIMIT-008, P08-ASSUMPTION-005).
- **El smoke test no cubre las rutas de la iteración 2** y sus comprobaciones de pedidos (SMOKE-10 y SMOKE-11) solo verifican que los interruptores estén activos y protegidos; no recorren un pedido completo (P08-LIMIT-010).
- **Pruebas que no corren en CI:** las dos suites de navegador de QA (22 + 41 pruebas) (P08-LIMIT-009).
- **Reversión no probada:** la reversión de Vercel y la restauración de Neon no se ejercitaron, y las migraciones no tienen paso atrás (P08 §10).
- **Vista previa sin verificar:** el smoke test solo se ejecuta contra producción (P08-LIMIT-002).
- **Rendimiento sin medir:** el cliente incluye un archivo de 26,86 MB y el modelo pesa unos 154 MB; Vercel sirve los archivos con `max-age=0, must-revalidate` (P08-RISK-013).
- **Datos sin registrar:** no consta en ningún registro `NODE_ENV` en la función, el locale de la base de Neon ni la versión de Node en Vercel. El valor de `FEATURES` en Vercel consta solo por reporte del equipo.
