# Iteración 3: historias de usuario y reparto (BORRADOR)

**Estado: BORRADOR del 2026-11-30, sin validar por el pipeline.**
- Las historias nuevas (US-043 a US-046) y los cambios de alcance se formalizan con los deltas de P01 (`PRODUCT_VISION_V6_ITERATION3.md`), P02 (`REQUIREMENTS_V5.md`) y P03 antes de implementarlas (P06).
- Los IDs continúan la numeración de `REQUIREMENTS_V4.md` v4.3: último US-042, último AC-160.
- Plazo: unos 2 días. El reparto se puede ajustar.

## Decisiones propuestas (confirmar en P01)

| ID | Decisión |
|---|---|
| D-1 | Reconocimiento de imágenes **gratis y en el navegador**: Transformers.js con el modelo CLIP. Se usa como clasificación sin entrenamiento («zero-shot»): el modelo compara la foto con una lista de textos que definimos y elige la más parecida. No hay servidor de IA, ni claves, ni costo. La foto no sale del dispositivo y no se guarda |
| D-2 | La foto solo sugiere. El resultado siempre se muestra y se puede corregir antes de usarlo, igual que la transcripción de la búsqueda por voz |
| D-3 | Buscar por foto convierte la foto en un texto y una especie, y usa **la misma búsqueda** que la escrita y la de voz (como BR-042). No se crea una búsqueda nueva |
| D-4 | La revisión de lesiones (US-046) es **opcional (CONDITIONAL)** y la última en prioridad. Nunca diagnostica: solo sugiere consultar a un veterinario. Choca con la regla actual del asistente de no dar consejos médicos (AC-147), así que el equipo debe aceptarla explícitamente |
| D-5 | Los pedidos (US-027 a US-033) pasan de DEFERRED a comprometidos. Sus requisitos, criterios, API (IF-027 a IF-032), pantallas e interruptores (ADR-017) ya están definidos y no cambian |
| D-6 | Cambia la decisión P01-OOS-012 («sin servicios externos de IA»): el modelo corre en el navegador del usuario y se descarga una sola vez. Hay que registrarlo en P01 |

## Orden de trabajo

1. **Pendiente del pipeline (sin responsable):** P01, P02 y P03 ya están hechos. Faltan los deltas de P04 y P05 solo para US-043 a US-046 (los pedidos ya tienen UX y arquitectura), el P08, P09 y P10 de la publicación de `dev` a `main`, y al final la entrega de la iteración 3.
2. **Todos:** P06.3 y P06.4 de sus historias. Luego P07, y al final P08, P09 y P10.

## Reparto

| Persona (rol) | Trabajo | Prioridad |
|---|---|---|
| **Casanova** (backend) | **US-030** (actualizar el estado de un pedido) | Se puede programar ya; la prueba completa, después de US-027 |
| **David** (backend y base de datos) | **US-027** (pedir un producto a mi dirección) y **US-031** (cancelar mi pedido) | US-027 es la principal de pedidos |
| **Fonseca** (DevOps) | **US-028** (ver los pedidos que me hicieron) | Se puede programar ya; la prueba completa, después de US-027 |
| **Jhonier** (frontend) | **US-029** (ver mis pedidos) y **US-045** (buscar alimento por foto) | US-029 después de US-027; US-045 cuando esté el componente de foto de US-044 |
| **Sebas** (fullstack) | **US-044** completa (buscar un producto por foto), con el componente compartido «tomar o subir foto» y el módulo compartido de clasificación (CLIP en el navegador). Luego **US-043** (raza al registrar), **US-033** (indicar si un producto está disponible), **US-032** (cancelar un pedido como proveedor) y, si sobra tiempo, **US-046** (lesiones) | US-044 primero |

Prioridad si el tiempo no alcanza (MoSCoW):

| Nivel | Historias |
|---|---|
| **Must** | US-027 y US-028 (el ciclo mínimo de un pedido: P01-SUCCESS-008), US-043 y US-044 |
| **Should** | US-045, US-029, US-030, US-031, US-032 y US-033 |
| **Could** | US-046 |

---

## Historias nuevas

### US-043: Sugerir la raza con una foto al registrar una mascota

**Como** dueño de mascota, **quiero** tomar o subir una foto de mi mascota al registrarla **para** que VetCare me sugiera la raza y no tener que escribirla.

- **Dónde:** registro de dueño (primera mascota, US-001) y «Agregar mascota» (US-004). Reutiliza el módulo de clasificación y el componente de foto.
- **Responsable:** Sebas.

Criterios de aceptación:
- **AC-161:** junto al campo «Raza» hay un botón para tomar o subir una foto. Al elegir una foto, se muestra una vista previa y un estado «Analizando…».
- **AC-162:** la sugerencia sale de una lista fija de razas de la especie elegida (perro o gato), más «Criollo / mestizo». Llena el campo «Raza», y el dueño puede cambiarla antes de guardar.
- **AC-163:** si la confianza es baja, o la foto no parece un perro ni un gato, no se llena el campo. Se muestra «No pudimos reconocer la raza; escríbela».
- **AC-164:** la foto no se envía al servidor ni se guarda. El formulario funciona igual sin foto, y si el navegador no puede cargar el modelo, no aparece el botón.

### US-044: Buscar un producto con una foto

**Como** dueño de mascota, **quiero** tomar o subir una foto de un producto (collar, juguete, arena, cama…) **para** encontrar quién lo vende en VetCare.

- **Dónde:** pantalla de búsqueda del dueño (`/owner/home`), junto al botón de micrófono.
- **Responsable:** Sebas.

Criterios de aceptación:
- **AC-165:** hay un botón «Buscar por foto». Tras elegir la foto se muestran una vista previa y «Analizando…».
- **AC-166:** la foto se clasifica contra una lista fija de tipos de producto. El resultado se escribe en el cuadro de búsqueda como texto en español (por ejemplo, «arena para gato»), y se puede editar.
- **AC-167:** la búsqueda que se ejecuta es la misma que la escrita, con el mismo texto y el mismo filtro de especie, y da los mismos resultados (D-3).
- **AC-168:** si no se reconoce el producto, no se busca nada y se muestra «No reconocimos el producto; intenta otra foto o escribe tu búsqueda».

### US-045: Buscar alimento para mi mascota con una foto

**Como** dueño de mascota, **quiero** tomar una foto del alimento de mi mascota (bolsa o lata) **para** encontrar dónde comprarlo en VetCare.

- **Dónde:** el mismo botón «Buscar por foto» de US-044; esta historia agrega el reconocimiento de alimentos.
- **Responsable:** Jhonier.

Criterios de aceptación:
- **AC-169:** la lista de opciones incluye tipos de alimento (seco, húmedo o lata, snacks o premios) para perro y para gato.
- **AC-170:** si se reconoce alimento para perro o para gato, el filtro de especie se ajusta solo, como hace la búsqueda por voz con «perro» o «gato».
- **AC-171:** el texto de búsqueda queda editable antes de buscar. Si no se reconoce, aplica AC-168.

### US-046 (CONDITIONAL): Revisar una foto de mi mascota por una posible lesión

**Como** dueño de mascota, **quiero** subir una foto de una zona que me preocupa **para** saber si conviene llevarla al veterinario.

- **Responsable:** Sebas, solo si sobra tiempo y el grupo acepta D-4.

Criterios de aceptación:
- **AC-172:** el resultado solo puede ser «Parece haber algo visible que conviene revisar» o «No identificamos nada visible». Siempre va acompañado del texto «Esto no es un diagnóstico; ante cualquier duda consulta a un veterinario».
- **AC-173:** el resultado incluye un enlace para buscar un veterinario y agendar. No nombra enfermedades ni da tratamientos.
- **AC-174:** la foto no se envía al servidor ni se guarda.

**Riesgo:** un modelo sin entrenamiento específico detecta lesiones con poca fiabilidad. Si al probar el modelo durante la implementación no da resultados razonables, esta historia se descarta.

---

## Historias pendientes (pedidos): ya especificadas

Los criterios completos están en `artifacts/02_requirements/REQUIREMENTS_V4.md`. La API, en `artifacts/05_architecture/API_SPEC_V2.yaml` (IF-027 a IF-032). Las pantallas, en `artifacts/04_ux/`. La tabla `product_order` ya existe en la base de datos.

| Historia | Qué cubre | Requisito | Criterios | Responsable |
|---|---|---|---|---|
| US-027 | Pedir un producto a mi dirección (dueño) | FR-032 | AC-069, AC-070, AC-071, AC-089 | David |
| US-028 | Ver los pedidos que me hicieron (proveedor) | FR-033 | AC-072, AC-073 | Fonseca |
| US-029 | Ver mis pedidos (dueño) | FR-034 | AC-090, AC-091 | Jhonier |
| US-030 | Actualizar el estado de un pedido (proveedor) | FR-035 | AC-092 a AC-095 | Casanova |
| US-031 | Cancelar mi pedido (dueño) | FR-036 | AC-096, AC-097 | David |
| US-032 | Cancelar un pedido como proveedor | FR-037 | AC-098, AC-099 | Sebas |
| US-033 | Indicar si un producto está disponible (proveedor) | FR-038 | AC-100, AC-101, AC-111 | Sebas |

**Antes de empezar, revisar los interruptores de publicación.** Los pedidos se publican con `FEATURES` (ADR-017). Según P08, en producción debe estar vacío; el valor actual no se verificó. Hay que decidir cuándo se activan.

**Dependencias:**
- US-028, US-029, US-030, US-031 y US-032 dependen de US-027, así que David debe dejar lista primero la creación del pedido.
- US-033 es independiente.
- La semilla de demostración ya inserta pedidos, lo que sirve para probar las pantallas de consulta antes de que US-027 esté lista.
