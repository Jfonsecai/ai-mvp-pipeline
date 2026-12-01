# Entorno local de demostración

El archivo [`compose.yaml`](../compose.yaml) levanta una base PostgreSQL aislada, aplica las migraciones, carga cuentas y datos de demostración, inicia la API y publica el frontend. La semilla solo se ejecuta en el servicio Docker local `seed`; exige `NODE_ENV=development` y `DEMO_SEED=true`, y el script se niega a ejecutarse en producción. No se importa durante el build de Vercel ni forma parte de las migraciones de producción.

> El entorno de demostración se verificó en ejecución el 2026-11-30. Compose habilita `orders` para los pedidos del dueño y `stock` para la disponibilidad de productos (US-033).

## Iniciar

Desde la raíz del repositorio:

```sh
docker compose up --build
```

La primera ejecución construye los contenedores y crea el volumen local `vetcare_demo_data`. Cuando termina la semilla, abre [http://localhost:5173](http://localhost:5173). Las rutas de estado están disponibles en `http://localhost:3002/api/health` y `http://localhost:3002/api/health/db`.

## Cuentas de prueba

En la pantalla de acceso, los botones de demostración rellenan las credenciales. También puedes escribirlas manualmente:

| Rol | Correo | Contraseña |
|---|---|---|
| Dueña de mascota | `demo.dueno@vetcare.local` | `VetCareDemo2026!` |
| Clínica | `demo.clinica@vetcare.local` | `VetCareDemo2026!` |
| Veterinaria independiente | `demo.veterinaria@vetcare.local` | `VetCareDemo2026!` |

Los datos ficticios incluyen 8 proveedores (5 clínicas y 3 veterinarios independientes), 12 mascotas con raza, edad, peso y altura, 24 servicios, 20 productos, 12 citas próximas, 6 canceladas y 12 órdenes con distintos estados. Los productos también muestran disponibilidad mixta. Así las búsquedas, perfiles, catálogos, agendas y listas de mascotas y pedidos tienen contenido de muestra. Para visualizar US-029, inicia sesión como dueña y abre la pestaña **Mis pedidos**. El proveedor y la gestión del estado de pedidos aún no están disponibles. Las tarjetas usan fotos de Unsplash; requieren conexión a internet.

### Flujo para ver US-029

1. Desde la raíz, ejecuta `docker compose up --build`.
2. Abre [http://localhost:5173](http://localhost:5173).
3. En el acceso, pulsa **Entrar como dueño** y después **Iniciar sesión**.
4. Abre la pestaña **Mis pedidos**. Deben aparecer los pedidos agrupados en **En curso** y **Finalizados**.

Si la aplicación estaba levantada antes de actualizar `compose.yaml`, ejecuta `docker compose up --build -d api web` para recrear la API con `FEATURES=orders,stock`.

## Detener o reiniciar

- `docker compose down` detiene los servicios y conserva la base de demostración.
- `docker compose up` vuelve a levantar la aplicación y la semilla actualiza los registros de demostración.
- `docker compose down -v` elimina el volumen y todos los datos locales para iniciar desde cero.

El puerto PostgreSQL local es `55432`; API `3002`; frontend `5173`. Los puertos se enlazan a `127.0.0.1`. Esta configuración es para desarrollo local, no para desplegar en producción. No conectes el servicio de semilla a una base real.
