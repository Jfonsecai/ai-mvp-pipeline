# Modelo de datos

El esquema se define en dos migraciones SQL de `migrations/`, que se aplican en orden con `npm run migrate`:
- `001_initial_schema.sql`: crea el esquema inicial;
- `002_iteration2_removal.sql`: iteración 2, retiro lógico.

Esta página resume los datos a nivel funcional. Los nombres, tipos, restricciones e índices exactos están en las migraciones.

| Tabla | Datos principales |
|---|---|
| `account` | Tipo de cuenta, nombre, correo normalizado, hash de la contraseña y fecha de creación. |
| `session` | Hash del token, cuenta asociada, creación, última actividad, vencimiento y finalización. |
| `pet` | Dueño, nombre, especie, raza, edad, y peso y altura opcionales. Desde `002`: `removed_at`, fecha de retiro, vacía mientras la mascota está activa. |
| `provider_profile` | Tipo de proveedor, nombre público, teléfono y correo de contacto, y dirección. |
| `working_hours` | Proveedor, día de la semana y horas de inicio y fin. |
| `offering` | Proveedor, si es servicio o producto, nombre, precio en COP, especies, y modalidad o disponibilidad. Desde `002`: `removed_at`, fecha de eliminación, vacía mientras la oferta está activa. |
| `appointment` | Dueño, mascota, servicio, proveedor, hora, modalidad y dirección, y estado. |
| `product_order` | Producto, cantidad, precio y total, dirección de entrega y estado. |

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

## Datos sin uso en la aplicación y datos que no se guardan

- **`product_order`:** US-027 la usa para crear pedidos y US-029 para que el dueño consulte los suyos, cuando `orders` está habilitado. Las vistas de pedidos del proveedor y sus acciones todavía no están implementadas.
- **El asistente no guarda nada:** ni preguntas, ni audio, ni conversaciones (BR-050). Lo verifica TEST-AS-005, que comprueba que una respuesta no cambia el número de filas de las tablas.

## Verificación

El 2026-11-30, P09 aplicó las dos migraciones sobre una base PostgreSQL nueva. Resultado:
- quedaron las 8 tablas de producto más `schema_migration`;
- `pet` y `offering` tienen la columna `removed_at`;
- una segunda ejecución no aplicó nada.

En producción (Neon), el equipo reporta que la migración `002` está aplicada; no hay registro en el repositorio.
