# API

La API HTTP de Express se monta bajo `/api` y registra **43 rutas** (verificado por inspección de `src/`; en la iteración 2 eran 35). El contrato vigente está en `artifacts/05_architecture/API_SPEC_V2.yaml`; esta tabla resume las rutas registradas y su uso desde el frontend.

**Interruptores.** Las rutas de pedidos y la de disponibilidad requieren que su interruptor esté activo (en producción, sin `FEATURES`, los cinco lo están; con `FEATURES` definida, solo los nombrados) y una sesión del tipo de cuenta indicado. El orden de las comprobaciones es: interruptor apagado → 404 `NOT_FOUND`; sin sesión → 401 `UNAUTHENTICATED`; tipo de cuenta equivocado → 404 (`src/http/middleware.js`). Por eso, sin sesión, una ruta con su interruptor encendido responde 401 y con el apagado responde 404; el smoke test de P08 (SMOKE-10 y SMOKE-11) usa esa diferencia. `GET /api/session` devuelve también la lista `features` activa. **Producción tiene los cinco interruptores activos** (observado el 2026-12-02: `/api/session` los lista y las rutas de pedidos responden 401 sin sesión; véase [limitaciones](KNOWN_LIMITATIONS.md)).

| Método | Ruta | Acceso / notas |
|---|---|---|
| GET | `/api/health` | Público; chequeo operativo. |
| GET | `/api/health/db` | Público; chequeo operativo de PostgreSQL. |
| POST | `/api/auth/sign-up/owner` | Público, sujeto al control de origen. |
| POST | `/api/auth/sign-up/provider` | Público, sujeto al control de origen. |
| POST | `/api/auth/sign-in` | Público, sujeto al control de origen. |
| POST | `/api/auth/sign-out` | No requiere sesión autenticada; sujeto al control de origen. |
| GET | `/api/session` | Contexto de sesión; puede devolver estado anónimo. |
| GET, POST | `/api/owner/pets` | Dueño autenticado; listar y agregar mascotas. |
| PUT, DELETE | `/api/owner/pets/:petId` | Dueño autenticado; editar o eliminar una mascota propia. |
| GET, PUT | `/api/provider/profile` | Proveedor autenticado. |
| GET, PUT | `/api/provider/working-hours` | Proveedor autenticado. |
| GET | `/api/provider/offerings` | Proveedor autenticado. |
| POST | `/api/provider/services` | Proveedor autenticado. |
| PUT | `/api/provider/services/:offeringId` | Proveedor autenticado; solo sus servicios activos (otro proveedor, un producto o un id inexistente devuelven `NOT_FOUND`). |
| DELETE | `/api/provider/offerings/:offeringId` | Proveedor autenticado; elimina (de forma lógica) uno de sus servicios o productos activos; para un servicio cancela además sus citas próximas; responde `{ removed: true, cancelledAppointments }` (0 para un producto). Los pedidos ya hechos de un producto eliminado no se modifican. Otro proveedor, un id inexistente o un elemento ya eliminado devuelven `NOT_FOUND`. |
| POST | `/api/provider/products` | Proveedor autenticado. |
| PUT | `/api/provider/products/:offeringId` | Proveedor autenticado; solo sus productos activos; cambia nombre, precio y especie (la disponibilidad no se modifica). Otro proveedor, un servicio, un producto eliminado o un id inexistente devuelven `NOT_FOUND`. |
| PUT | `/api/provider/products/:productId/availability` | Proveedor autenticado; requiere `stock`; cambia la disponibilidad de un producto propio activo y devuelve el producto actualizado. |
| GET | `/api/search` | Dueño autenticado. El texto se busca en el nombre del servicio o producto y en el nombre público del proveedor (CR-P06-002), sin distinguir mayúsculas ni tildes. |
| GET | `/api/providers/:providerId` | Dueño autenticado. |
| GET | `/api/services/:serviceId/booking-context` | Dueño autenticado. |
| GET | `/api/products/:productId/order-context` | Dueño autenticado; requiere `orders` (US-027). Devuelve el producto (con su disponibilidad) y el proveedor. |
| GET, POST | `/api/owner/orders` | Dueño autenticado; listar sus pedidos (US-029) y crear un pedido (US-027); requiere `orders`. Un producto no disponible o eliminado devuelve `PRODUCT_UNAVAILABLE`. |
| POST | `/api/owner/orders/:orderId/cancel` | Dueño autenticado; requiere `order_cancel_owner` (US-031). Cancela solo un pedido propio en estado «Confirmado» y devuelve el pedido actualizado; si ya no está confirmado (por ejemplo, ya despachado o cancelado) devuelve `ORDER_STATUS_CHANGED`; un pedido ajeno o inexistente, `NOT_FOUND`. |
| GET | `/api/provider/orders` | Proveedor autenticado; requiere `orders` (US-028, IF-030). Lista sus pedidos, del más reciente al más antiguo, con producto, cantidad, total, nombre del dueño (sin correo ni teléfono), dirección y estado; incluye pedidos cancelados y de productos retirados después. |
| PUT | `/api/provider/orders/:orderId/status` | Proveedor autenticado; requiere `order_status` (US-030, IF-031). Cuerpo `{ "status": "in_delivery" }` (desde «Confirmado») o `{ "status": "closed" }` (desde «En camino»); devuelve el pedido actualizado con el nombre del dueño. Retroceder, saltar un estado o avanzar un pedido entregado o cancelado devuelve `ORDER_STATUS_CHANGED`; otro estado de destino, `VALIDATION_FAILED`; un pedido de otro proveedor o una sesión de dueño, `NOT_FOUND`. |
| POST | `/api/provider/orders/:orderId/cancel` | Proveedor autenticado; requiere `order_cancel_provider` (US-032, IF-032). Cancela solo pedidos propios en estado «Confirmado»; una cancelación concurrente o un pedido ya despachado/entregado devuelve `ORDER_STATUS_CHANGED`. |
| GET, POST | `/api/owner/appointments` | Dueño autenticado. |
| GET | `/api/provider/appointments` | Proveedor autenticado. |
| POST | `/api/provider/appointments/:appointmentId/cancel` | Proveedor autenticado; solo su cita futura programada. Conserva el registro como cancelado y lo devuelve actualizado; el dueño lo ve como cancelado en sus citas. |
| POST | `/api/owner/appointments/:appointmentId/cancel` | Dueño autenticado; cancela una cita propia elegible. |
| GET | `/api/owner/appointments/:appointmentId/reschedule-context` | Dueño autenticado; devuelve horarios disponibles para su cita. |
| POST | `/api/owner/appointments/:appointmentId/reschedule` | Dueño autenticado; mueve su cita a un horario disponible. |
| GET | `/api/provider/appointments/:appointmentId/reschedule-context` | Proveedor autenticado; devuelve horarios disponibles para una cita propia. |
| POST | `/api/provider/appointments/:appointmentId/reschedule` | Proveedor autenticado; mueve una cita propia a un horario disponible y devuelve su vista actualizada. |
| POST | `/api/search/voice` | Dueño autenticado; interpreta la búsqueda por voz y devuelve los mismos resultados que la búsqueda escrita con ese texto (BR-042). |
| POST | `/api/assistant/messages` | Dueño autenticado. Devuelve respuestas informativas del asistente: texto, hasta 5 elementos con su destino, y el total. No guarda la pregunta (BR-050). |

El frontend usa las rutas de producto registradas, incluidos los CRUD de mascotas, perfiles, horarios, ofertas, citas, la disponibilidad de productos (US-033) y los flujos de pedido US-027 a US-032. La pantalla «Pedidos» del proveedor usa `GET /api/provider/orders`; con `order_status` avanza estados (US-030) y, con `order_cancel_provider`, cancela pedidos que sigan confirmados (US-032). El reconocimiento por foto no tiene rutas: corre en el navegador y solo envía a la API el texto resultante, por la búsqueda existente. Cambiar el horario del proveedor puede producir cancelaciones automáticas según la lógica de reservas; véase [limitaciones](KNOWN_LIMITATIONS.md).

Los endpoints de salud no aparecen en el contrato de producto P05; se documentan como comportamiento operativo añadido (P06 IMPLEMENTATION_LOG, DEV-001), no como capacidades MVP. API y página técnica de estado se tratan como comportamiento no especificado en artefactos de producto. Las solicitudes mutantes están sujetas a protección de origen; no inferir que “público” implica ausencia de ese control.
