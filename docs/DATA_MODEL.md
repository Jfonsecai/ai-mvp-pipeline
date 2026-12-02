# Modelo de datos

El esquema se define en tres migraciones SQL de `migrations/`, que se aplican en orden con `npm run migrate`:
- `001_initial_schema.sql`: crea el esquema inicial;
- `002_iteration2_removal.sql`: iteración 2, retiro lógico;
- `003_global_account_email.sql`: correo único en toda la tabla `account`. La iteración 3 no agrega tablas ni columnas: usa las existentes.

Esta página resume los datos a nivel funcional. Los nombres, tipos, restricciones e índices exactos están en las migraciones.

| Tabla | Datos principales |
|---|---|
| `account` | Tipo de cuenta, nombre, correo normalizado, hash de la contraseña y fecha de creación. Desde `003` el correo es único en toda la tabla (restricción `account_email_uq`); la migración se detiene con un error si ya hay correos repetidos. El inicio de sesión busca la cuenta solo por correo. |
| `session` | Hash del token, cuenta asociada, creación, última actividad, vencimiento y finalización. |
| `pet` | Dueño, nombre, especie, raza, edad, y peso y altura opcionales. Desde `002`: `removed_at`, fecha de retiro, vacía mientras la mascota está activa. |
| `provider_profile` | Tipo de proveedor, nombre público, teléfono y correo de contacto, y dirección. |
| `working_hours` | Proveedor, día de la semana y horas de inicio y fin. |
| `offering` | Proveedor, si es servicio o producto, nombre, precio en COP, especies, y modalidad o disponibilidad. Desde `002`: `removed_at`, fecha de eliminación, vacía mientras la oferta está activa. |
| `appointment` | Dueño, mascota, servicio, proveedor, hora, modalidad y dirección, y estado. |
| `product_order` | Dueño, producto, proveedor, cantidad, precio unitario y total en COP, dirección de entrega, estado (`confirmed`, `in_delivery`, `closed`, `cancelled`), fecha del pedido y fecha del último cambio de estado. |

## Retiro lógico (migración 002)

Retirar una mascota o eliminar una oferta no borra la fila: llena `removed_at`.

**Por qué no se borra:** las citas y los pedidos que ya hacen referencia a esa fila la conservan.

**Dónde desaparece:** las consultas que ve el usuario filtran `removed_at IS NULL`. Por eso lo retirado no aparece en:
- las listas;
- la búsqueda;
- el perfil público;
- el asistente.

**Índices:** la migración crea dos índices parciales para las filas activas, `pet_owner_active_idx` y `offering_provider_active_idx`.

**Compatibilidad:** la migración solo agrega columnas e índices, y funciona con código que todavía no filtra.

Fuentes: `migrations/002_iteration2_removal.sql`; `src/modules/catalog/offerings.js`; `src/modules/pets/owner-pet.js`; ARCHITECTURE_V4 §8.2.

## Tabla de control

El migrador crea además `schema_migration` para registrar las migraciones aplicadas (`src/db/migrator.js`). Es infraestructura y no está en el modelo de datos de producto (P06 DEV-002).

## Datos que no se guardan y uso de `product_order`

- **`product_order`:** la usan la creación de pedidos (US-027), las listas del dueño (US-029) y del proveedor (US-028), el avance de estado (US-030) y las cancelaciones (US-031, US-032), cuando sus interruptores están activos. Los pedidos de un producto eliminado se conservan (el producto solo se marca con `removed_at`).
- **Las fotos no se guardan:** el reconocimiento por foto corre en el navegador, no envía la imagen y no tiene tablas ni columnas propias. Solo la raza sugerida, si el dueño la acepta, se guarda como el campo `breed` de la mascota, igual que si la hubiera escrito.
- **El asistente no guarda nada:** ni preguntas, ni audio, ni conversaciones (BR-050). Lo verifica TEST-AS-005, que comprueba que una respuesta no cambia el número de filas de las tablas.

## Verificación

El 2026-12-02, P09 aplicó las tres migraciones sobre una base PostgreSQL nueva (`artifacts/09_documentation/evidence/p09_iter3r_checks.txt`). Resultado:
- `migrate:status` listó las tres como pendientes; `migrate` aplicó las tres y una segunda ejecución respondió «Nothing to apply»;
- quedaron las 8 tablas de producto más `schema_migration` (`account`, `appointment`, `offering`, `pet`, `product_order`, `provider_profile`, `session`, `working_hours`);
- `pet` y `offering` tienen la columna `removed_at`; `account` tiene la restricción `account_email_uq`;
- con `VERCEL` definida el migrador se niega a correr.

En producción (Neon), el equipo reporta que las migraciones `002` y `003` están aplicadas; no hay registro en el repositorio.
