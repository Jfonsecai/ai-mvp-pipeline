# Especificación UX vigente — VetCare

**Versión:** 4.0 · **Estado:** referencia visual y de navegación vigente  
**Actualizada:** 2026-11-19  
**Implementación:** `client/src/App.jsx`, `client/src/pages/` y `client/src/design-system/identity.css`

## Propósito y precedencia

Este documento registra la experiencia que está implementada actualmente. Desde esta versión, la dirección visual V4 reemplaza las reglas visuales incompatibles de `UX_SPEC_V2.md` y `UX_SPEC_V3.md` (fuente del sistema, interfaz sin fotografías y tokens `--color-*`). Los requisitos funcionales, mensajes, estados y flujos de negocio de V2/V3 siguen vigentes cuando no contradicen una decisión visual o de interacción descrita aquí. V1–V3 se conservan como historial, no como fuente visual actual.

VetCare conecta a dueños de mascotas con clínicas y profesionales veterinarios: permite encontrar servicios y proveedores, gestionar mascotas y citas, publicar servicios/productos y administrar el perfil y horario profesional. La compra de productos y los pedidos no tienen flujo frontend y continúan fuera del alcance implementado.

## Lenguaje visual

La referencia es la guía de identidad visual VetCare entregada por el usuario, aplicada como interfaz web adaptable:

| Rol | Color | Uso |
|---|---|---|
| Primario | `#13B8A6` | Marca, acentos y estados seleccionados. |
| Primario profundo | `#087F8C` | Acciones primarias, navegación activa y texto de acción. |
| Acento cálido | `#FF8A65` | Detalles y énfasis secundarios. |
| Acento secundario | `#FFD166` | Avisos y destacados puntuales. |
| Fondo | `#F2FAF7` | Fondo general suave. |
| Superficie menta | `#E0F5EF` | Selección, fondos de apoyo y resaltados. |
| Tarjeta | `#FFFFFF` | Formularios, cards, menús y diálogos. |
| Texto | `#20343B` | Texto principal; texto secundario en gris verdoso legible. |

- Tipografía: **Inter**, con pesos 400, 500, 600, 700 y 800.
- El tamaño mínimo para texto legible de interfaz es **14 px (`.875rem`)**. Se aplica a navegación, etiquetas, metadatos, chips, ayudas, estados y acciones; encabezados pueden escalar según jerarquía.
- Tarjetas y diálogos usan esquinas redondeadas, bordes suaves, separación interna suficiente y sombras discretas. La información de una entidad se distribuye por jerarquía y bloques, no como una lista compacta de pares etiqueta/valor.
- Las imágenes de proveedores, animales y contenido editorial contextualizan el contenido. Deben mantener recorte coherente y texto alternativo cuando comuniquen información; no sustituyen títulos ni datos.
- Iconos de navegación e interacción siguen un lenguaje lineal consistente. Los controles clicables muestran cursor de interacción, foco visible, estados hover/seleccionado y estados deshabilitados perceptibles.
- Los estados de cita usan etiquetas semánticas distinguibles (confirmada/completada, pendiente, cancelada); no depender solo del color.
- Las animaciones son suaves, no desplazan el contenido al aparecer. Respetan `prefers-reduced-motion`.

### Adaptación por pantalla

- **Escritorio:** navegación lateral persistente; área principal alineada con ancho de lectura limitado y tarjetas en columnas cuando el contenido lo permite.
- **Móvil (≤600 px):** encabezado superior compacto con marca VetCare; navegación inferior fija con cuatro destinos por rol; contenido con una columna, controles táctiles amplios, formularios/diálogos dentro del viewport y texto de navegación de al menos 14 px con ajuste de línea.
- **Tableta:** conserva navegación lateral compacta cuando hay espacio; tarjetas y formularios reducen columnas para no comprimir texto.
- No debe existir desplazamiento horizontal de página a 390 px de ancho. Los casos de texto largo se parten dentro de su contenedor.

## Componentes y patrones compartidos

- **Shell por rol:** marca, navegación, acceso a Cuenta y Acerca de nosotros. Owner: Buscar, Asistente, Mis citas y Mis mascotas. Provider: Citas, Catálogo, Horario y Perfil.
- **Tarjeta de datos:** imagen contextual, título, categoría/estado, datos agrupados, precio/fecha como elementos destacados y acciones con estilo de botón/enlace. Los datos largos usan `overflow-wrap` y no empujan controles fuera de la card.
- **Formulario:** etiquetas visibles, controles de al menos 14 px, validación próxima al campo, botones alineados y carga temporal solo durante una operación en curso.
- **Diálogo:** alta/edición de mascota y confirmaciones usan overlay centrado, cierre accesible, foco administrado, acciones alineadas y composición móvil en una columna.
- **Asistente:** la conversación aparece en un contenedor de tamaño estable; la respuesta se revela suavemente como texto (el panel no crece por cada fragmento); el orbe animado representa actividad de voz, cambia a pausa/silencio entre segmentos hablados y se detiene al terminar. Controles de voz y detener lectura permanecen estables en la esquina superior derecha.
- **Acciones de contacto:** teléfono abre WhatsApp, correo abre Gmail y dirección abre Google Maps con la ubicación.

## Inventario de vistas

| Rol/acceso | Ruta | Interfaz y uso principal |
|---|---|---|
| Invitado | `/sign-in` | Inicio de sesión eligiendo el tipo de cuenta («¿Cómo quieres entrar?»: Dueño de mascota / Proveedor, obligatorio y sin valor por defecto), correo y contraseña (FR-003, BR-036, AC-077; contenido y mensajes de SCR-UX-001 en `UX_SPEC_V2.md`). Enlaces separados a registro de dueño y proveedor. |
| Invitado | `/owner/sign-up` | Crear cuenta y primera mascota como dueño. |
| Invitado | `/provider/sign-up` | Crear cuenta y tipo de proveedor. |
| Compartida | `/about` | Acerca de VetCare, accesible desde Cuenta para preservar espacio de navegación. |
| Operación | `/estado-tecnico` | Diagnóstico de disponibilidad de API y base de datos. |
| Dueño | `/owner/home` | Buscar por consulta, proveedor o servicio; filtros de especie; abrir ficha pública y agendar. |
| Dueño | `/owner/assistant` | Preguntas por texto/voz, respuestas progresivas, lectura de voz, enlaces contextuales a proveedores y citas. |
| Dueño | `/owner/appointments` | Próximas e históricas, detalle, escucha, cancelar, reprogramar. |
| Dueño | `/owner/appointments/:appointmentId/reschedule` | Elegir otra fecha/hora disponible y confirmar. |
| Dueño | `/owner/pets` | Ver mascotas; agregar/editar en modal; retirar con la confirmación del navegador (detalle en «Decisión 2026-11-29 — pantalla Mis mascotas»). |
| Dueño | `/owner/providers/:providerId` | Perfil público, servicios, imagen y contacto externo. |
| Dueño | `/owner/services/:serviceId/book` | Reserva guiada por pasos, selección de mascota, modalidad, horario y confirmación. |
| Proveedor | `/provider/appointments` | Consultar citas, ver detalles y gestionar/reprogramar las propias. |
| Proveedor | `/provider/appointments/:appointmentId/reschedule` | Seleccionar y confirmar un horario alterno. |
| Proveedor | `/provider/catalog` | Consultar servicios y productos publicados; editar o retirar. |
| Proveedor | `/provider/services/new` | Publicar servicio. |
| Proveedor | `/provider/services/:offeringId/edit` | Editar servicio existente. |
| Proveedor | `/provider/products/new` | Publicar producto. |
| Proveedor | `/provider/products/:offeringId/edit` | Editar producto existente. |
| Proveedor | `/provider/working-hours` | Configurar días y horas de atención. |
| Proveedor | `/provider/profile` | Consultar y actualizar información pública del proveedor. |
| Sistema | `/not-found` | Informar ruta no disponible o acceso por rol incorrecto; ofrecer navegación de retorno. |

## Reglas de interacción y acceso

1. El inicio de sesión entra con el tipo de cuenta elegido en el formulario y deriva a su área. Un mismo correo puede tener una cuenta de cada tipo (BR-036); el tipo elegido decide cuál entra y nunca se prueba el otro tipo de forma automática. Un dueño no puede abrir rutas de proveedor y un proveedor no puede abrir rutas de dueño.
2. Buscar y el asistente ofrecen alternativa escrita si voz no está soportada o se deniega el permiso. El saludo automático del asistente no requiere un botón adicional.
3. Al enviar una pregunta, el espacio de respuesta se reserva antes de mostrar texto; hay una breve pausa y el contenido se revela de forma fluida. Durante pausas de locución, el orbe representa reposo.
4. Los botones de voz activada/desactivada y detener lectura no desplazan textos ni se reubican al cambiar de estado.
5. Una cita cancelada muestra siempre su etiqueta y estilo de cancelación, con contraste legible. Reprogramar y cancelar se presentan como acciones contenidas en botones/enlaces visuales, no enlaces de texto sueltos.
6. Los formularios de reserva son progresivos y cada paso ofrece continuar/volver con alineación coherente. Indicadores de carga terminan al resolver o fallar una petición.
7. Las rutas privadas redirigen a inicio de sesión cuando no hay sesión y bloquean el rol opuesto. La navegación activa debe ser identificable también sin color.

## Verificación UX asociada

La suite `tests/e2e/frontend-coverage.spec.js` cubre las rutas públicas y privadas con cuentas de prueba aisladas, ambos roles, escritorio (1440×900) y móvil (390×844), validación de encabezados y desbordamiento horizontal. La suite existente conserva las pruebas específicas de reprogramación. Esta cobertura de rutas/breakpoints no reemplaza una revisión manual de contraste, lector de pantalla, reducción de movimiento ni inspección visual de capturas.

## Relación con artefactos anteriores

- V2/V3 conservan requisitos funcionales y contratos no visuales que no contradicen V4.
- Los valores visuales de V2/V3 quedan reemplazados por la paleta VetCare, Inter, fotografías contextuales, componentes redondeados y responsive de este documento.
- El umbral de 14 px de V4 prevalece frente a tamaños menores especificados en textos anteriores.
- La matriz de rutas se deriva de `client/src/App.jsx`; si una ruta de producto cambia, actualizar también esta especificación y Playwright.

## Corrección 2026-11-29 — selector de tipo en el inicio de sesión

La primera redacción de V4 (2026-11-19) describía `/sign-in` «sin selector de rol»: el cliente probaba la cuenta de dueño y, si fallaba, la de proveedor. Eso contradecía FR-003, BR-036 y AC-077 (`REQUIREMENTS_V4.md`) y el contrato `POST /api/auth/sign-in` de `API_SPEC_V2.yaml`, que exige `accountType`: con la misma contraseña en ambas cuentas, la de proveedor quedaba inaccesible. Ningún change request aprobó ese cambio, así que se restableció el selector de SCR-UX-001 (`UX_SPEC_V2.md`) con el estilo visual V4. Requisitos, contrato API y backend no cambian.

## Decisión 2026-11-29 — pantalla «Mis mascotas»

La validación de US-004 a US-007 (`US-004_TO_US-007_IMPLEMENTATION_VALIDATION.md`, hallazgos F-03 y F-04) encontró que `/owner/pets` difiere de SCR-UX-019, SCR-UX-020 y del uso de COMP-UX-022 para mascotas en `UX_SPEC_V3.md`. El equipo decidió aceptar la pantalla implementada. Desde esta fecha, lo siguiente **reemplaza** a esas partes de V3 para las mascotas. Los criterios de aceptación (AC-014 a AC-022, AC-078, AC-079) y las reglas de negocio no cambian.

| Elemento | Comportamiento vigente (`client/src/pages/OwnerPets.jsx`) | Reemplaza en V3 |
|---|---|---|
| Encabezado | Título «Mis mascotas», texto «Administra las mascotas que puedes elegir al agendar.» y botón primario «Agregar mascota». | SCR-UX-019, layout |
| Tarjeta de mascota | Foto contextual, nombre y datos «Especie», «Raza», «Edad» («[n] años») y, solo si existen, «Peso» y «Altura». Acciones «Editar» (secundaria) y «Retirar» (enlace). | Acción «Eliminar» y edad «Menos de 1 año» |
| Formulario (modal) | Títulos «Nueva mascota» / «Editar mascota»; campos «Nombre», «Especie» (Perro / Gato), «Raza», «Edad en años», «Peso en kg (opcional)», «Altura en cm (opcional)». Botones «Agregar mascota» o «Guardar cambios», y «Cancelar». Escape o clic fuera del formulario lo cierran sin cambios. | SCR-UX-020: «Guardar» / «Volver» y página propia |
| Validación | Alerta «Revisa los campos obligatorios e inténtalo de nuevo.»; bajo cada campo, «Este campo es obligatorio.» o «Revisa este campo.». | Mensajes por campo de SCR-UX-002 (V2) |
| Retirar | Confirmación nativa del navegador: «¿Quieres retirar a [nombre]? Sus citas próximas serán canceladas.» (Aceptar / Cancelar). | COMP-UX-022 «¿Eliminar a [nombre]?» / «Sí, eliminar» / «No, volver» |
| Resultado de una acción | Sin toast: al guardar, el modal se cierra y la tarjeta aparece o se actualiza; al retirar, la tarjeta desaparece. | MSG-SAVED y «Mascota eliminada.» |
| Estado vacío | «No tienes mascotas registradas» y «Agrega una mascota para poder elegirla al agendar una cita.»; el botón «Agregar mascota» del encabezado sigue disponible. | «Aún no tienes mascotas registradas» / «Necesitas al menos una mascota para agendar citas.» |
| Errores de red | Al cargar: «No pudimos cargar tus mascotas. Intenta de nuevo.» con «Reintentar». Al retirar: «No pudimos retirar la mascota. Intenta de nuevo.» sobre la lista. | MSG-NET |

Las demás acciones destructivas (cancelar cita, eliminar servicio o producto) siguen usando el diálogo COMP-UX-022.

El equipo también aceptó, como están, estos dos detalles (F-05 y F-06 de la misma validación):

| Elemento | Comportamiento vigente | Reemplaza en V3 |
|---|---|---|
| Formato de edad y medidas en la tarjeta | La edad se muestra siempre como «[n] años», también «0 años» y «1 años». El peso usa punto decimal («8.5 kg») y la altura, «[n] cm». | «Menos de 1 año» para 0; formato numérico colombiano (coma decimal) |
| Reserva sin mascotas (`/owner/services/:serviceId/book`) | Aviso «Para agendar necesitas tener al menos una mascota registrada.», sin enlace. El dueño llega a «Mis mascotas» desde la navegación. | Enlace «Agregar mascota» → SCR-UX-020 en el aviso de SCR-UX-006 (P04-ASM-034) |

Son decisiones de presentación: no cambian ningún criterio de aceptación ni regla de negocio.

## Decisión 2026-11-29 — tokens y capa visual (CR-012)

El estilo V4 vive en `client/src/design-system/identity.css`, que se carga después de `tokens.css` y `global.css` y los sobrescribe. CR-012 pedía que todos los valores visuales salieran de `tokens.css`, pero `identity.css` usa colores y medidas propios. El equipo decidió documentar la situación actual en lugar de reescribir el CSS. La regla enmendada está en `ARCHITECTURE_V4.md` §19.1.

- `tokens.css` conserva los 68 tokens base de `UX_SPEC_V2.md` §4, y `global.css` solo usa esos tokens.
- `identity.css` puede usar colores y medidas directamente.
- Su paleta, en cambio, debe ser exactamente la de la tabla de abajo. `tests/design-tokens.test.js` lo verifica.
- Para cambiar un color, primero se actualiza esta tabla y después `identity.css`.

| Variable | Valor | Uso |
|---|---|---|
| `--vc-primary` | `#13b8a6` | Primario: marca, acentos y estados seleccionados. |
| `--vc-primary-strong` | `#087f8c` | Primario profundo: acciones primarias, navegación activa y texto de acción. |
| `--vc-primary-strong-hover` | `#066b75` | Hover de las acciones primarias. |
| `--vc-accent-coral` | `#ff8a65` | Acento cálido. |
| `--vc-accent-yellow` | `#ffd166` | Acento secundario. |
| `--vc-surface-page` | `#f2faf7` | Fondo general. |
| `--vc-surface-mint` | `#e0f5ef` | Superficie menta: selección y fondos de apoyo. |
| `--vc-surface-card` | `#ffffff` | Tarjetas, formularios, menús y diálogos. |
| `--vc-text` | `#20343b` | Texto principal. |
| `--vc-text-muted` | `#657980` | Texto secundario. |
| `--vc-border` | `#dceae5` | Bordes de tarjetas y separadores. |
| `--vc-ok` | `#16865b` | Estado correcto (cita programada o confirmada). |
| `--vc-warning` | `#a96610` | Avisos. |
| `--vc-danger` | `#ba4038` | Errores, cancelación y acciones destructivas. |
| `--vc-info` | `#3180a4` | Información. |
| `--vc-card-shadow` | `0 12px 36px rgba(8, 127, 140, .07)` | Sombra de las tarjetas. |

**Recursos externos de la capa visual.** La fuente Inter se carga desde Google Fonts. Si no está disponible, se usan las fuentes del sistema. Las fotografías vienen de Unsplash. Son ilustrativas: se eligen de una lista fija y no son fotos de la mascota ni del proveedor. El detalle y sus implicaciones de privacidad están en `ARCHITECTURE_V4.md` §19.2.

## Decisión 2026-11-29 — búsqueda por nombre de proveedor (CR-P06-002)

En `/owner/home` el texto busca en el nombre del servicio o producto **y** en el nombre público del proveedor. La búsqueda por voz y el asistente usan la misma coincidencia (BR-042). Origen: `artifacts/03_planning/CHANGE_REQUEST_CR-P06-002.md`.

Textos de la pantalla que lo indican:

| Elemento | Texto |
|---|---|
| Etiqueta del campo | «Servicio, producto o proveedor» |
| Estado inicial | «Escribe el nombre de un servicio, un producto o un proveedor para ver las opciones de todos los proveedores.» |
| Error de campo vacío | «Escribe el nombre de un servicio, un producto o un proveedor para buscar.» |

El aviso de la voz sin texto útil no cambió («Dinos qué servicio o producto necesitas…»).
