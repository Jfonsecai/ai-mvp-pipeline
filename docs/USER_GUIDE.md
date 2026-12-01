# Guía de usuario

La interfaz está en español. Las rutas se contrastaron con `client/src/App.jsx`.

Esta guía describe el código de este repositorio. Producción (`https://vetcare-mvp.vercel.app`) corre una versión anterior y algunos pasos se ven distinto allí: lo indican las notas **«En producción»**. La lista completa está en [limitaciones](KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio).

## Dueño de mascota

1. **Registro e inicio de sesión.** Regístrese en `/owner/sign-up` con los datos de la cuenta y una primera mascota, o inicie sesión en `/sign-in` eligiendo «Dueño de mascota». Si usa el mismo correo para una cuenta de proveedor, el tipo que elija decide a cuál entra.
2. **Búsqueda.** Busque en `/owner/home` escribiendo o con el botón de micrófono. Puede filtrar por especie y buscar por el nombre del servicio, del producto o del proveedor.
   - Con la voz, la frase aparece en el cuadro y se puede editar. Si dice «perro» o «gato», el filtro de especie se ajusta solo.
   - Si el navegador no permite la voz, el botón de micrófono no aparece.
   - **En producción:** la búsqueda no encuentra por el nombre del proveedor.
3. **Perfil del proveedor.** Abra un proveedor para ver su perfil, sus servicios y su horario.
   - Si publicó teléfono, correo o dirección, hay enlaces a WhatsApp, Gmail y Google Maps.
   - **En producción:** no hay enlaces a WhatsApp, Gmail ni Maps. El teléfono y el correo son enlaces para llamar y escribir (`tel:` y `mailto:`), y la dirección se muestra como texto.
4. **Reserva.** Elija un servicio y siga los pasos: mascota, modalidad y lugar, y horario. La atención a domicilio requiere una dirección.
5. **Mis citas.** En `/owner/appointments` consulte sus citas y cancele o reprograme las que sean elegibles. Para reprogramar se abre `/owner/appointments/:appointmentId/reschedule`, que muestra solo horarios libres.
6. **Mis mascotas.** En `/owner/pets` agregue, edite o retire mascotas; los formularios se abren en una ventana.
   - Nombre, especie (perro o gato), raza y edad son obligatorios.
   - Al retirar una mascota, sus citas próximas se cancelan y siguen visibles como «Cancelada».
   - Si retira la última mascota, tendrá que agregar otra para poder agendar.
   - Si aparece «Revisar una foto», puede elegir o tomar una foto de una zona de su mascota. El resultado puede indicar que algo visible conviene revisar, que no se identificó algo visible o pedir una foto más clara. Siempre muestra que no es un diagnóstico y ofrece buscar un veterinario; no use el resultado para descartar una consulta.
7. **Escuchar.** En el perfil de un proveedor y en cada cita de «Mis citas», el botón «Escuchar» lee un resumen en voz alta. Solo aparece si el navegador puede leer en voz alta. «Detener», o salir de la pantalla, corta la lectura.
8. **Mis pedidos (este repositorio; con `orders` activo).** Abre `/owner/orders` o la pestaña «Mis pedidos» para ver productos, cantidades, proveedor, dirección, total y estado. Los pedidos se agrupan en «En curso» y «Finalizados». En la demo Docker inicia sesión con el botón «Entrar como dueño».
   - **En producción:** esta pantalla todavía no está desplegada.
9. **Asistente.** En `/owner/assistant` puede preguntar escribiendo o por voz.
   - **Qué responde:** qué veterinarias hay (también solo clínicas, independientes o a domicilio), quién ofrece algo, cuánto cuesta, el horario y el contacto de un proveedor, y sus próximas citas.
   - **Cómo responde:** con un texto corto y hasta 5 elementos enlazados, y lee la respuesta en voz alta. Puede silenciar la voz, y la elección se recuerda en el dispositivo, o detener la lectura en curso.
   - **Qué no hace:** no agenda, no cancela, no reprograma y no da consejos médicos. Para esas acciones enlaza a la pantalla correspondiente.
   - **Varios proveedores:** si el nombre coincide con varios, los lista para que elija.
   - **En producción:** el asistente usa la regla anterior para reconocer nombres; véase [limitaciones](KNOWN_LIMITATIONS.md).
10. **Cuenta.** El menú «Cuenta» tiene «Acerca de nosotros» (`/about`) y «Cerrar sesión».
   - **En producción:** no existe «Acerca de nosotros».

## Proveedor

1. **Registro e inicio de sesión.** Regístrese en `/provider/sign-up` (clínica o veterinario independiente) e inicie sesión en `/sign-in` eligiendo «Proveedor».
2. **Perfil y horario.** Edite sus datos públicos en `/provider/profile` y sus días y horas de atención en `/provider/working-hours`. Si cambia el horario, las citas futuras que queden fuera se cancelan automáticamente.
3. **Publicar.** Publique servicios en `/provider/services/new` y productos en `/provider/products/new`.
4. **Catálogo.** En `/provider/catalog`:
   - **Editar un servicio:** «Editar» en su tarjeta abre `/provider/services/:offeringId/edit`.
   - **Editar un producto:** «Editar» en su tarjeta abre `/provider/products/:offeringId/edit`. El nombre, el precio y la especie nuevos aparecen en el catálogo, el perfil público y las búsquedas.
   - **Eliminar:** «Eliminar», con confirmación.
     - Un servicio eliminado desaparece del catálogo, del perfil público y de las búsquedas, y ya no se puede reservar. Sus citas próximas se cancelan y siguen visibles como «Cancelada».
     - Un producto eliminado desaparece de esas mismas listas; los pedidos que ya existían no cambian.
5. **Citas.** En `/provider/appointments` consulte sus citas y cancele o reprograme las futuras que sean elegibles. La reprogramación usa `/provider/appointments/:appointmentId/reschedule`.
6. **Pedidos.** En `/provider/orders`, cancele un pedido «Confirmado» con «Cancelar pedido» y confirme en el diálogo. El dueño también lo verá como «Cancelado». No se puede cancelar después del despacho; el flujo requiere `order_cancel_provider`.

Los proveedores no tienen búsqueda por voz ni asistente (P01-OOS-013).

## Notas

- `/estado-tecnico` muestra comprobaciones técnicas y no es parte del recorrido de producto.
- Los pedidos y su gestión por el proveedor están disponibles en este repositorio mediante sus interruptores de función. Producción aún no tiene estas funciones.
- Los controles de voz dependen de las capacidades y permisos del navegador (véase [limitaciones](KNOWN_LIMITATIONS.md#voz-y-asistente)).
- La revisión visual usa un modelo general, no está validada clínicamente y no da diagnósticos ni tratamientos.
- **Pruebas:** las pruebas de navegador recorren todas estas pantallas y sus acciones principales en Chromium, con la voz simulada ([pruebas](TESTING.md)). El uso en otros navegadores, en dispositivos y con voz real lo reporta el equipo, sin evidencia en el repositorio.
