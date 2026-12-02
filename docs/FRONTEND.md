# Frontend de VetCare

## Propósito de la aplicación

VetCare es un marketplace web para conectar a dueños de mascotas con clínicas veterinarias y veterinarios independientes. Desde la aplicación se pueden descubrir servicios por especie, consultar perfiles, reservar citas presenciales o a domicilio y administrar las citas. Los proveedores pueden mantener su perfil y horario, publicar servicios y productos y consultar las citas reservadas. La interfaz está en español y presenta precios en pesos colombianos (COP).

Este documento describe las pantallas y rutas implementadas en el cliente de este repositorio. Producción (`4088139`) sirve el mismo cliente (verificado por hash el 2026-12-02), con los pedidos activos; véase [limitaciones](KNOWN_LIMITATIONS.md#producción-frente-a-este-repositorio). Con los interruptores de pedidos activos (lo están en producción), el dueño puede pedir un producto, consultar y cancelar sus pedidos, y el proveedor puede consultarlos, avanzar su estado y cancelarlos. Pagos, notificaciones, calificaciones y administración no tienen un flujo implementado. Las mascotas se pueden consultar, agregar, editar y eliminar desde la aplicación.

## Tecnologías y estructura

- Cliente: React con React Router y Vite, ubicado en `client/`.
- La aplicación obtiene y modifica datos mediante el cliente HTTP de `client/src/api/client.js`, que consume rutas `/api`.
- `client/src/App.jsx` concentra rutas, estado de sesión, control de acceso por tipo de cuenta y navegación.
- Las vistas están en `client/src/pages/`; estilos y tokens compartidos, en `client/src/design-system/`.
- En producción, el cliente se sirve como sitio estático y la API comparte el origen. La configuración de ejecución se documenta en [SETUP](SETUP.md) y [ARCHITECTURE](ARCHITECTURE.md).

## Sesión, navegación y acceso

Al cargar, la aplicación consulta la sesión. Las páginas privadas requieren una cuenta activa y del rol correspondiente; si el usuario no ha iniciado sesión se le envía a `/sign-in`, y una cuenta de otro tipo no puede abrir la ruta privada. El enlace de marca «VetCare» vuelve a `/`, que redirige al inicio apropiado según el tipo de cuenta.

El encabezado de una sesión de dueño ofrece «Buscar», «Asistente», «Mis citas» y «Mis mascotas»; cuando `orders` está activo, también ofrece «Mis pedidos». El de proveedor ofrece «Citas», «Catálogo», «Horario» y «Perfil»; cuando `orders` está activo, también «Pedidos» (después de «Citas»). En pantallas pequeñas, el encabezado muestra la marca VetCare y la navegación pasa a una barra inferior. El menú «Cuenta» permite abrir «Acerca de nosotros» y cerrar sesión; el cierre limpia el estado local y solicita cerrar la sesión en la API. Si la sesión vence, el cliente vuelve a inicio de sesión con un aviso.

## Vistas públicas y acceso

| Ruta | Vista | Uso e interacción |
|---|---|---|
| `/` | Redirección de inicio | Envía a la búsqueda del dueño, a las citas del proveedor o a inicio de sesión según la sesión. No es una pantalla independiente. |
| `/sign-in` | Iniciar sesión (`SignIn`) | Escribir correo y contraseña y enviar el formulario. La API busca la cuenta por el correo y devuelve su tipo, y la aplicación lleva al inicio correspondiente; el correo es único entre todas las cuentas (migración `003`). Muestra errores por campo y avisos generales y un enlace a «Crear cuenta». En el entorno de demostración hay botones «Entrar como dueño» y «Entrar como proveedor». |
| `/owner/sign-up` | Registro de dueño (`OwnerSignUp`) | Crear credenciales y registrar la mascota inicial. Tras completar el alta, el flujo autentica al dueño y permite continuar a la aplicación. |
| `/provider/sign-up` | Registro de proveedor (`ProviderSignUp`) | Crear una cuenta de proveedor indicando el tipo de proveedor y sus datos de registro. Después se inicia el recorrido privado de proveedor. |
| `/estado-tecnico` | Estado técnico (`TechnicalStatus`) | Comprueba disponibilidad de la API y de PostgreSQL. Es una utilidad de diagnóstico, no una vista de producto. |
| `/about` | Acerca de nosotros (`AboutUs`) | Explica el propósito de VetCare. Se accede desde «Cuenta» en una sesión activa. |
| `/not-found` y rutas desconocidas | Página no disponible | Explica que la dirección no está disponible para esa cuenta y ofrece volver al inicio apropiado. Las rutas desconocidas sin sesión se redirigen al inicio de sesión. |

## Vistas del dueño de mascota

Todas requieren sesión de dueño.

| Ruta | Vista | Uso e interacción |
|---|---|---|
| `/owner/home` | Buscar (`OwnerSearch`) | Al entrar muestra resultados reales de servicios para iniciar la exploración; permite buscar servicios o productos por texto, voz o foto, y filtrar por especie. Se pueden abrir perfiles de proveedor o continuar a reservar un servicio. |
| `/owner/assistant` | Asistente (`OwnerAssistant`) | Consultar proveedores, servicios, precios, horarios y citas por texto o voz. Las respuestas se muestran como conversación; si el navegador admite síntesis de voz, se leen en voz alta. No sustituye una consulta veterinaria. |
| `/owner/providers/:providerId` | Perfil público (`ProviderPublicProfile`) | Revisar información, servicios y productos publicados. El perfil ofrece enlaces de contacto a WhatsApp, Gmail y Google Maps cuando hay datos disponibles. Desde un servicio se continúa a agendar. |
| `/owner/services/:serviceId/book` | Agendar cita (`BookAppointment`) | Revisar servicio, proveedor, especie, precio y modalidad; seleccionar una mascota compatible, el lugar cuando hay más de una modalidad, fecha y horario. Para atención a domicilio se indica dirección. Al confirmar se crea la cita y se vuelve a «Mis citas». Si el horario dejó de estar disponible, se informa y se recargan opciones. |
| `/owner/appointments` | Mis citas (`OwnerAppointments`) | Consultar, cancelar o reprogramar citas elegibles. Las acciones de cancelación requieren confirmación; mensajes de retorno notifican los cambios. |
| `/owner/orders` | Mis pedidos (`OwnerOrders`) | Con `orders` activo, consultar pedidos propios, agrupados en «En curso» y «Finalizados»; incluye pedidos de productos retirados. Con `order_cancel_owner`, «Cancelar pedido» (solo «Confirmado») abre un diálogo de confirmación y, al cerrarse, devuelve el foco al botón o al título del pedido. |
| `/owner/products/:productId/order` | Pedir producto (`OrderProduct`) | Con `orders` activo: muestra producto, proveedor y precio, pide cantidad (1 a 99) y dirección de entrega, muestra el total («—» si la cantidad no es válida) y el aviso de que el pago se acuerda con el proveedor y VetCare no procesa pagos. «Hacer pedido» crea el pedido y lleva a «Mis pedidos». Un producto no disponible no se puede pedir. |
| `/owner/appointments/:appointmentId/reschedule` | Reprogramar cita (`RescheduleAppointment`) | Ver el contexto de la cita, recorrer semanas, seleccionar un día y una hora disponibles y confirmar. Se conservan mascota, servicio, modalidad y lugar; si la cita ya no admite cambios se presenta el aviso correspondiente. |
| `/owner/pets` | Mis mascotas (`OwnerPets`) | Consultar, agregar, editar y retirar las mascotas asociadas a la cuenta. Agregar y editar se realizan en un modal; «Retirar» pide confirmación con el diálogo del navegador y avisa que las citas próximas de la mascota se cancelarán. Si el navegador admite reconocimiento de fotos, aparece «Revisar una foto». |
| `/owner/pets/photo-check` | Revisar una foto (`OwnerPhotoCheck`) | Función privada para dueños: analiza una foto local y muestra una indicación fija o pide una foto más clara. El resultado incluye el aviso de no diagnóstico y un enlace para buscar veterinarios. |

### Recorrido habitual del dueño

1. Crear una cuenta con mascota inicial o iniciar sesión.
2. Buscar un proveedor o servicio y abrir su perfil si se quiere revisar más información.
3. Elegir un servicio, mascota, modalidad, horario y, si aplica, dirección a domicilio.
4. Confirmar y revisar la cita en «Mis citas»; desde allí, reprogramar cuando la cita sea elegible.

### Sugerencia de raza por foto

En el formulario de la mascota (registro del dueño y «Agregar mascota»), el campo «Raza» tiene un botón para elegir o tomar una foto (`PhotoBreedField`). Exige haber elegido la especie, usa los mismos límites de archivo y solo rellena el campo con una raza sugerida y editable; si no se reconoce, pide escribirla.

### Búsqueda por foto

En «Buscar», el botón «Buscar por foto» acepta imágenes JPEG, PNG o WebP de hasta 10 MB. La clasificación se ejecuta en el navegador con Transformers.js y se carga solo cuando se usa por primera vez; el navegador puede reutilizar en visitas posteriores los archivos del modelo. La foto se reduce a un máximo de 512 px por lado, no se guarda ni se envía, y solo el texto de búsqueda reconocido se consulta en la API existente. Si no se reconoce un producto, la búsqueda y sus filtros quedan intactos; se puede escribir o elegir otra foto.

### Revisar una foto de la mascota

Desde «Mis mascotas», los dueños pueden abrir «Revisar una foto» cuando el navegador admite el análisis. La foto se analiza en el dispositivo y no se envía ni se guarda. El resultado nunca es un diagnóstico: solo muestra una de las indicaciones aprobadas («Parece haber algo visible que conviene revisar.», «No identificamos nada visible…») o pide una foto más clara; siempre incluye el aviso «Esto no es un diagnóstico». «Buscar un veterinario» abre la búsqueda con «consulta». La clasificación usa un modelo general y no ha sido validada clínicamente; no reemplaza la evaluación de un veterinario.

## Vistas del proveedor

Todas requieren sesión de proveedor.

| Ruta | Vista | Uso e interacción |
|---|---|---|
| `/provider/appointments` | Citas (`ProviderAppointments`) | Consultar citas recibidas y cancelar o reprogramar las citas futuras elegibles. |
| `/provider/orders` | Pedidos (`ProviderOrders`) | Con `orders` activo, el proveedor consulta los pedidos de sus productos agrupados en «En curso» y «Finalizados» (US-028), con la dirección de entrega y el nombre del dueño; con `order_status`, cada pedido en curso ofrece «Marcar como despachado» o «Marcar como entregado» (US-030); con `order_cancel_provider`, puede cancelar un pedido «Confirmado» (US-032). Si el estado cambió mientras tanto, avisa y recarga. |
| `/provider/catalog` | Catálogo (`ProviderCatalog`) | Consultar servicios y productos publicados, iniciar publicaciones, editar ofertas o eliminarlas con confirmación. Con `stock` activo, cambiar al instante la disponibilidad de productos. Eliminar un servicio puede cancelar citas futuras afectadas; estas siguen visibles con estado cancelado. |
| `/provider/services/new` | Publicar servicio (`PublishService`) | Completar nombre, precio COP, especie y modalidad según el tipo de proveedor, y publicar. |
| `/provider/services/:offeringId/edit` | Editar servicio (`PublishService`) | Cargar la oferta existente, ajustar sus datos y guardar cambios. La oferta actualizada se refleja en catálogo, perfil público y búsqueda. |
| `/provider/products/new` | Publicar producto (`PublishProduct`) | Completar los datos requeridos del producto y publicarlo en el catálogo. La interfaz de publicación no implica un flujo de compra. |
| `/provider/products/:offeringId/edit` | Editar producto (`PublishProduct`) | Actualizar datos de una oferta existente y guardar. |
| `/provider/working-hours` | Horario (`ProviderWorkingHours`) | Configurar los días y horas de atención disponibles para que se ofrezcan al reservar. Cambiar el horario puede dejar citas fuera de disponibilidad, que el sistema puede cancelar automáticamente. |
| `/provider/profile` | Perfil (`ProviderProfile`) | Consultar y actualizar los datos públicos del proveedor que se muestran a los dueños. |

### Recorrido habitual del proveedor

1. Crear una cuenta de proveedor e iniciar sesión.
2. Completar el perfil público y configurar el horario de atención.
3. Publicar servicios o productos desde el catálogo y editar o retirar ofertas cuando sea necesario.
4. Consultar, cancelar o reprogramar las citas recibidas en «Citas», cuando su estado y horario lo permiten.

## Estados y comportamiento de formularios

Las vistas con operaciones de red presentan estados de carga, errores, confirmación o ausencia de resultados según el flujo. Los formularios marcan campos que requieren corrección y deshabilitan el botón durante el envío para evitar envíos repetidos. La reserva y la reprogramación consultan horarios disponibles por semana y contemplan que un horario se ocupe antes de confirmar.

Las horas mostradas para reservas se expresan en hora de Bogotá. Las etiquetas, valores monetarios y nombres de especies se presentan en español.

## Alcance y límites visibles

- Se pueden reservar citas de servicios veterinarios en clínica o a domicilio, de acuerdo con la modalidad ofrecida.
- Dueños y proveedores pueden cancelar o reprogramar sus citas futuras elegibles desde sus respectivas cuentas.
- Los proveedores pueden publicar, editar y eliminar ofertas, y con `stock` marcar un producto como disponible o no disponible. Con los interruptores de pedidos activos, los dueños pueden pedir productos, consultarlos y cancelar los confirmados; el proveedor consulta sus pedidos en «Pedidos», puede cancelar los confirmados con `order_cancel_provider` y, con `order_status`, avanzar sus estados.
- Las mascotas se registran durante el alta del dueño y luego se pueden agregar, editar y eliminar; la raza puede sugerirse desde una foto.
- El diagnóstico `/estado-tecnico` comprueba infraestructura y no forma parte de la navegación de producto.
- Pagos, notificaciones, reseñas/calificaciones, seguimiento en tiempo real y panel administrativo no están disponibles como flujos del frontend. Los pedidos están activos en producción.

## Archivos de referencia

- Rutas, sesión y navegación: `client/src/App.jsx`.
- Vistas: `client/src/pages/`.
- Cliente de API: `client/src/api/client.js`.
- Estilos y tokens: `client/src/design-system/`.
- El tema visual está centralizado en `client/src/design-system/identity.css` y se aplica a la navegación y las vistas funcionales existentes.
- Para explorar la interfaz con cuentas ficticias locales, sigue [Entorno local de demostración](DEMO_DATA.md).
- Flujos para usuario final: [USER_GUIDE](USER_GUIDE.md).
- Capacidades y restricciones del producto: [KNOWN_LIMITATIONS](KNOWN_LIMITATIONS.md) y [REQUIREMENTS_COVERAGE](REQUIREMENTS_COVERAGE.md).
