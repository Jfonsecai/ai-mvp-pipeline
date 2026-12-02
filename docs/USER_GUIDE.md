# Guía de usuario

La interfaz está en español. Las rutas se contrastaron con `client/src/App.jsx`.

Esta guía describe el código de este repositorio, que es el mismo que corre en producción (`https://vetcare-mvp.vercel.app`, commit `4088139`). **Los pedidos están activos en producción** (observado el 2026-12-02); los pasos marcados **«Pedidos»** aparecen allí, pero un recorrido completo con sesión no se probó en el sitio publicado (véase [limitaciones](KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio)). Los pasos de foto dependen de que el navegador pueda ejecutar el modelo.

## Dueño de mascota

1. **Registro e inicio de sesión.** Regístrese en `/owner/sign-up` con los datos de la cuenta y una primera mascota, o inicie sesión en `/sign-in` con su correo y contraseña. La aplicación reconoce por el correo si la cuenta es de dueño o de proveedor; un correo solo puede pertenecer a un tipo de cuenta.
   - **Sugerir la raza con una foto.** En el campo «Raza» del formulario de la mascota hay un botón para elegir o tomar una foto. Primero debe elegir la especie. La raza sugerida se escribe en el campo con el aviso «Sugerida a partir de tu foto. Puedes cambiarla.»; si no se reconoce, se pide escribirla. La foto no se guarda ni se envía.
2. **Búsqueda.** Busque en `/owner/home` escribiendo, con el botón de micrófono o con una foto. Puede filtrar por especie y buscar por el nombre del servicio, del producto o del proveedor.
   - **Con la voz:** la frase aparece en el cuadro y se puede editar. Si dice «perro» o «gato», el filtro de especie se ajusta solo. Si el navegador no permite la voz, el botón de micrófono no aparece.
   - **Con una foto (botón «Buscar por foto»):** elija o tome una foto de un producto o de comida para mascotas (JPEG, PNG o WebP, hasta 10 MB). El texto reconocido, por ejemplo «alimento» o «arena», aparece en el cuadro de búsqueda, se puede editar y se usa como una búsqueda escrita; si la foto muestra comida de perro o de gato, también ajusta la especie. Si no se reconoce un producto, aparece «No reconocimos el producto. Intenta con otra foto o escribe tu búsqueda.» y la búsqueda queda como estaba. La primera vez se descarga el modelo, lo que puede tardar.
3. **Perfil del proveedor.** Abra un proveedor para ver su perfil, sus servicios, sus productos y su horario. Si publicó teléfono, correo o dirección, hay enlaces a WhatsApp, Gmail y Google Maps.
4. **Reserva.** Elija un servicio y siga los pasos: mascota, modalidad y lugar, y horario. La atención a domicilio requiere una dirección.
5. **Mis citas.** En `/owner/appointments` consulte sus citas y cancele o reprograme las que sean elegibles. Para reprogramar se abre `/owner/appointments/:appointmentId/reschedule`, que muestra solo horarios libres.
6. **Mis mascotas.** En `/owner/pets` agregue, edite o retire mascotas; los formularios se abren en una ventana.
   - Nombre, especie (perro o gato), raza y edad son obligatorios.
   - Al retirar una mascota, sus citas próximas se cancelan y siguen visibles como «Cancelada».
   - Si retira la última mascota, tendrá que agregar otra para poder agendar.
7. **Revisar una foto.** Si el navegador puede ejecutar el modelo, «Mis mascotas» muestra «Revisar una foto» (`/owner/pets/photo-check`). Suba una foto de la zona que le preocupa. El resultado es uno de tres: «Parece haber algo visible que conviene revisar.», «No identificamos nada visible…» o «No vemos bien a tu mascota en la foto. Toma una foto más clara de la zona.». Siempre aparece «Esto no es un diagnóstico. Ante cualquier duda, consulta a un veterinario.» y el botón «Buscar un veterinario». No use el resultado para descartar una consulta.
8. **Escuchar.** En el perfil de un proveedor y en cada cita de «Mis citas», el botón «Escuchar» lee un resumen en voz alta. Solo aparece si el navegador puede leer en voz alta. «Detener», o salir de la pantalla, corta la lectura.
9. **Pedidos (con `orders` activo; activo en producción).**
   - **Pedir:** en los resultados de búsqueda, «Pedir producto» (solo en productos disponibles) abre un formulario con la cantidad (1 a 99) y la dirección de entrega, y muestra el total. El pago se acuerda directamente con el proveedor; VetCare no procesa pagos. «Hacer pedido» registra el pedido, que queda «Confirmado», y lleva a «Mis pedidos».
   - **Consultar:** `/owner/orders` o la pestaña «Mis pedidos» muestra producto, cantidad, proveedor, dirección, total y estado, agrupados en «En curso» y «Finalizados».
   - **Cancelar (con `order_cancel_owner`):** «Cancelar pedido» en un pedido «Confirmado», con un diálogo de confirmación. No se puede cancelar un pedido ya despachado; el foco vuelve al botón que abrió el diálogo.
   - En la demo Docker inicie sesión con el botón «Entrar como dueño».
10. **Asistente.** En `/owner/assistant` puede preguntar escribiendo o por voz.
    - **Qué responde:** qué veterinarias hay (también solo clínicas, independientes o a domicilio), quién ofrece algo, cuánto cuesta, el horario y el contacto de un proveedor, y sus próximas citas.
    - **Cómo responde:** con un texto corto y hasta 5 elementos enlazados, y lee la respuesta en voz alta. Puede silenciar la voz, y la elección se recuerda en el dispositivo, o detener la lectura en curso.
    - **Qué no hace:** no agenda, no cancela, no reprograma, no hace pedidos y no da consejos médicos. Para esas acciones enlaza a la pantalla correspondiente.
    - **Varios proveedores:** si el nombre coincide con varios, los lista para que elija.
11. **Cuenta.** El menú «Cuenta» tiene «Acerca de nosotros» (`/about`) y «Cerrar sesión».

## Proveedor

1. **Registro e inicio de sesión.** Regístrese en `/provider/sign-up` (clínica o veterinario independiente) e inicie sesión en `/sign-in` con su correo y contraseña.
2. **Perfil y horario.** Edite sus datos públicos en `/provider/profile` y sus días y horas de atención en `/provider/working-hours`. Si cambia el horario, las citas futuras que queden fuera se cancelan automáticamente.
3. **Publicar.** Publique servicios en `/provider/services/new` y productos en `/provider/products/new`.
4. **Catálogo.** En `/provider/catalog`:
   - **Editar un servicio:** «Editar» en su tarjeta abre `/provider/services/:offeringId/edit`.
   - **Editar un producto:** «Editar» en su tarjeta abre `/provider/products/:offeringId/edit`. El nombre, el precio y la especie nuevos aparecen en el catálogo, el perfil público y las búsquedas.
   - **Disponibilidad (con `stock` activo):** cada producto tiene un control «Disponible» para marcarlo disponible o «No disponible»; el cambio es inmediato y un producto no disponible no se puede pedir.
   - **Eliminar:** «Eliminar», con confirmación.
     - Un servicio eliminado desaparece del catálogo, del perfil público y de las búsquedas, y ya no se puede reservar. Sus citas próximas se cancelan y siguen visibles como «Cancelada».
     - Un producto eliminado desaparece de esas mismas listas; los pedidos que ya existían no cambian.
5. **Citas.** En `/provider/appointments` consulte sus citas y cancele o reprograme las futuras que sean elegibles. La reprogramación usa `/provider/appointments/:appointmentId/reschedule`.
6. **Pedidos (con `orders` activo; activo en producción).** En `/provider/orders` (pestaña «Pedidos», después de «Citas») vea los pedidos de sus productos agrupados en «En curso» y «Finalizados», con el nombre del dueño y la dirección de entrega.
   - **Avanzar el estado (con `order_status`):** «Marcar como despachado» y luego «Marcar como entregado»; no se puede retroceder ni saltar un estado.
   - **Cancelar (con `order_cancel_provider`):** «Cancelar pedido» en un pedido «Confirmado», con confirmación. El dueño lo verá como «Cancelado». No se puede cancelar después del despacho.

Los proveedores no tienen búsqueda por voz, asistente ni funciones de foto (P01-OOS-013, P01-OOS-020).

## Notas

- `/estado-tecnico` muestra comprobaciones técnicas y no es parte del recorrido de producto.
- Los controles de voz dependen de las capacidades y permisos del navegador (véase [limitaciones](KNOWN_LIMITATIONS.md#voz-y-asistente)). Las funciones de foto dependen de WebAssembly y de poder descargar el modelo (véase [limitaciones](KNOWN_LIMITATIONS.md#reconocimiento-por-foto-iteración-3)).
- La revisión de una foto usa un modelo general, no está validada clínicamente y no da diagnósticos ni tratamientos.
- **Pruebas:** las pruebas de navegador recorren todas estas pantallas y sus acciones principales en Chromium, con la voz y el modelo de fotos simulados ([pruebas](TESTING.md)). El uso en otros navegadores, en dispositivos y con la voz y el modelo reales lo reporta el equipo, sin evidencia en el repositorio.
