# Limitaciones y alcance conocido

## Capacidades no disponibles o fuera del alcance actual

- **Pedidos de productos (NOT_IMPLEMENTED / DEFERRED):** no hay rutas API ni flujo de compra en la aplicación. El catálogo solo publica y muestra productos.
- **Pagos, notificaciones, reseñas/calificaciones, seguimiento en tiempo real, verificación de proveedores y panel administrativo:** no hay flujos implementados.
- **Asistente:** responde sobre información disponible en VetCare; no ofrece recomendaciones médicas ni realiza acciones como agendar, cancelar o reprogramar por el usuario.
- **Voz:** la entrada y lectura en voz alta dependen del soporte y permisos del navegador; las acciones equivalentes por texto e interfaz permanecen disponibles.

Mascotas, catálogo de ofertas y citas cuentan con operaciones de gestión implementadas en el backend y conectadas desde el frontend. El cambio de horario de un proveedor puede cancelar automáticamente citas futuras que queden fuera de disponibilidad.

## Comportamiento no especificado en artefactos de producto

- `/estado-tecnico` es una página diagnóstica en cliente. P06 IMPLEMENTATION_LOG DEV-003 registra que no pertenece a las pantallas de UX especificadas; se conserva aquí como comportamiento técnico no promovido a MVP.
- `/api/health` y `/api/health/db` son interfaces operativas implementadas pero ausentes del contrato API de producto (P06 DEV-001).
- `schema_migration` es una tabla de control creada por el migrador, no listada en el modelo de datos de producto (P06 DEV-002).
- La configuración de despliegue en Vercel (`builds` y `routes` en `vercel.json`, el renombrado de `src/app.js` a `src/application.js` y la importación de `express` en `src/index.js`) difiere de lo que supone ARCHITECTURE_V2 §5.5; la corrección quedó registrada en ARCHITECTURE_V3 §1.4 (cambio P05-CHG-001; P09-DISC-006, P08 VAL-003). Se desconoce si el `import express` sin uso sigue siendo necesario con la configuración actual: no se probó sin él.

- **Servicios externos en el navegador:** la fuente (Google Fonts) y las fotografías (Unsplash) se cargan desde terceros, que reciben la IP y los datos del navegador del visitante. No hay requisito ni aviso de privacidad para esto. Si fallan, la aplicación funciona con la fuente del sistema y sin fotos. Las fotos son ilustrativas y no corresponden a la mascota ni al proveedor. Los enlaces a WhatsApp, Gmail y Google Maps se abren solo al hacer clic. Registro: ARCHITECTURE_V4 §19.2 (2026-11-29).
- **Valores visuales no centralizados:** `identity.css` (capa visual V4) usa colores y medidas directamente en lugar de tokens. CR-012 se enmendó el 2026-11-29 para permitirlo (ARCHITECTURE_V4 §19.1). Solo la paleta `--vc-*` está documentada en UX_SPEC_V4 y verificada por una prueba. Un cambio global de espaciado o tamaños exige editar `identity.css`.
- **Asistente y nombres con punto:** el asistente quita los puntos de la pregunta antes de buscar. «¿Qué servicios ofrece Dr. Huesos?» busca «Dr Huesos» y no encuentra al proveedor «Dr. Huesos». La búsqueda escrita tampoco encuentra «Dr Huesos» sin el punto. Registro: `US-016_IMPLEMENTATION_VALIDATION_V2.md` (W-01).
- **Asistente y nombres de proveedor parecidos (DEF-103, decidido el 2026-11-30):** el asistente reconoce un proveedor por coincidencia parcial del nombre (BR-052) y lista todos los que coinciden. Si un nombre contiene a otro («Clínica Patitas» y «Clínica Patitas Norte»), cualquier pregunta por uno de los dos muestra la lista con ambos y el dueño elige. Registro: `artifacts/07_qa/BUG_FIX_REPORT_V2.md`, ronda 3.
- **Semilla de demostración con pedidos:** `scripts/seed-demo.js` (solo en Docker local) inserta 12 pedidos en `product_order`, aunque los pedidos están diferidos y ninguna pantalla ni ruta los muestra. El equipo decidió mantenerlo así (2026-11-29).

Los cuatro primeros puntos de esta lista (hasta la configuración de Vercel) se registran en `artifacts/09_documentation/DOCUMENTATION_REPORT.md` como discrepancias/elementos no especificados, sin decidir si deben añadirse a los artefactos de producto.

## Fuera de alcance

Los artefactos P01 excluyen pagos, notificaciones, seguimiento en tiempo real, calificaciones/reseñas, verificación de proveedores, cobertura de otras ciudades, cuentas administrativas y gestión de personal/capacidad de clínicas. No se describen como funciones disponibles.

## Verificación y estado del despliegue

La aplicación está desplegada en Vercel y Neon y verificada por P08 (2026-10-14, commit `8c439b7`, estado READY_WITH_ASSUMPTIONS). Las siguientes limitaciones siguen vigentes:

- **La integración continua no bloquea la publicación.** La comprobación `build-and-test` no es obligatoria en `main` y Vercel despliega en paralelo con GitHub Actions. Requiere un ajuste de protección de rama por el administrador del repositorio (P08-RISK-002).
- **Sin reversión probada.** La reversión de Vercel y la restauración de Neon no se ejercitaron; las migraciones no tienen paso atrás (P08 §10).
- **Entornos de vista previa sin verificar.** El smoke test se ejecuta solo contra producción; las URL únicas de despliegue están protegidas por Vercel (P08-LIMIT-002).
- **Cobertura de navegador parcial.** Desde P07 de la iteración 2 (2026-11-30), Playwright recorre todas las vistas en escritorio y móvil y prueba en Chromium las acciones de la iteración 2. En las pruebas automáticas la voz se simula. El 2026-11-30 el equipo informó que probó, con resultado satisfactorio, voz real, Firefox, Safari, dispositivos móviles, lector de pantalla y la aplicación desplegada. Esas pruebas no tienen evidencia guardada en el repositorio (`artifacts/07_qa/TEST_ANALYSIS_REPORT_V2.md` §12).
- **Verificación de despliegue histórica.** El smoke test es de solo lectura y no inicia sesión. El equipo reportó haber probado a mano recorridos principales el 2026-10-14, pero no registró los valores observados individuales (`artifacts/08_deployment/evidence/manual_production_check_2026-10-14.md`). `NODE_ENV` en la función y el comportamiento de búsqueda sin acentos en la base de Neon no tienen registro.
- **Versión de Node en Vercel:** `engines.node` es `>=22`; el equipo reporta haberla consultado, pero el valor no está registrado.
- **Entorno de CI cambiado, sin ejecutar todavía:** el 2026-10-14 los workflows pasaron a `ubuntu-24.04` y a `actions/checkout@v7` y `actions/setup-node@v7` (antes `ubuntu-latest` y `@v4`, que cambia a Ubuntu 26 el 2026-10-19). Los resultados citados en esta documentación se obtuvieron con las versiones anteriores; falta una ejecución verde en GitHub con las nuevas (P08-RISK-008).

Los resultados de pruebas citados en [TESTING](TESTING.md) provienen de ejecuciones de P08; P09 no ejecutó las pruebas ni el smoke test por sí mismo. Los informes de P06 conservan resultados históricos por historia de usuario.
