# SPEC — Módulo de Subastas

## Descripción

Módulo que permite a vendedores publicar productos próximos a vencer mediante subastas por tiempo limitado, y a compradores participar en ellas mediante pujas incrementales. Las subastas operan en franjas horarias fijas diarias.

---

## USUARIOS / ROLES

| Rol         | Capacidades                                                        |
| ----------- | ------------------------------------------------------------------ |
| `vendedor`  | Crear subastas, subir imágenes, ver historial propio               |
| `comprador` | Ver subastas activas, pujar, pre-inscribirse, ver historial propio |

---

## FRANJAS HORARIAS DE SUBASTAS

Las subastas solo pueden **iniciar** dentro de dos franjas fijas diarias (hora Bolivia, GMT-4):

| Franja | Inicio | Fin   |
| ------ | ------ | ----- |
| Mañana | 09:00  | 11:00 |
| Noche  | 19:00  | 23:00 |

**Reglas de inicio:**

- El vendedor crea la subasta y elige en qué franja iniciará (mañana o noche).
- Si la franja elegida ya pasó hoy, la subasta se programa para el mismo horario del día siguiente.
- Una subasta **siempre dura exactamente 10 minutos** desde que inicia, aunque eso supere el límite de las 11:00 o las 23:00.
- Dentro de la franja, las subastas inician en el momento en que la franja abre (no en el momento de creación). Es decir, todas las subastas creadas para la franja de las 9:00 inician exactamente a las 9:00.

---

## HISTORIAS DE USUARIO

- **H-01.** COMO vendedor QUIERO poder crear una subasta con fotos y datos del producto PARA atraer compradores.
- **H-02.** COMO vendedor QUIERO ver el historial de mis subastas con filtros de estado y fecha PARA tener control de mis ventas.
- **H-03.** COMO vendedor QUIERO ver los datos del comprador ganador al cerrar una subasta PARA coordinar la entrega.
- **H-04.** COMO comprador QUIERO ver las subastas activas y filtrarlas por categoría PARA encontrar productos de mi interés.
- **H-05.** COMO comprador QUIERO pujar en una subasta activa mediante incrementos fijos PARA intentar ganarla.
- **H-06.** COMO comprador QUIERO pre-inscribirme en una subasta programada PARA recibir una notificación cuando inicie.
- **H-07.** COMO comprador QUIERO ver el historial de subastas en las que participé PARA tener control de mis compras.

---

## REQUERIMIENTOS FUNCIONALES

### Creación de subasta (vendedor)

- **RF-01.** WHEN un vendedor selecciona "Crear subasta" THE SYSTEM SHALL mostrar un formulario con los campos: título, descripción, categoría, unidad de medida, cantidad, precio base, franja horaria (mañana/noche) y foto del producto (obligatoria).
- **RF-01b.** WHEN el vendedor elige una categoría perecible (hoy: `Alimentos`) THE SYSTEM SHALL mostrar además los campos fecha de vencimiento y foto de la fecha de vencimiento (ambos obligatorios). WHEN la categoría no es perecible (ej. `Muebles`) THE SYSTEM SHALL ocultar ambos campos y guardar `fecha_vencimiento = NULL`.
- **RF-02.** WHEN el vendedor sube la foto de fecha de vencimiento THE SYSTEM SHALL almacenarla en Supabase Storage y dejar pendiente la validación automática (extracción por AWS Lambda — fuera de scope en esta versión; el vendedor ingresa la fecha manualmente por ahora).
- **RF-03.** WHEN el vendedor ingresa la fecha de vencimiento manualmente THE SYSTEM SHALL validar que sea al menos 1 mes posterior a la fecha de inicio de la subasta (próxima apertura de la franja elegida). No hay límite máximo. IF vence dentro de ese mes THE SYSTEM SHALL mostrar un error impidiendo continuar.
- **RF-04.** WHEN el vendedor envía el formulario con todos los campos válidos THE SYSTEM SHALL crear la publicación con `tipo_venta = 'subasta'` y `estado = 'disponible'`, programada para iniciar en la próxima apertura de la franja elegida.
- **RF-05.** WHEN la franja horaria seleccionada ya pasó hoy THE SYSTEM SHALL informar al vendedor que la subasta iniciará mañana en ese horario.

### Ciclo de vida de la subasta

- **RF-06.** WHEN llega la hora de inicio de una franja horaria THE SYSTEM SHALL cambiar el estado de todas las subastas programadas para esa franja a `en_curso` y activar el temporizador de 10 minutos.
- **RF-07.** WHEN el temporizador de una subasta llega a 0 y hubo al menos una puja THE SYSTEM SHALL marcar la subasta como `completado`, registrar la puja más alta como ganadora (`es_ganadora = true`) y crear la reserva asociada al comprador ganador con `origen_reserva = 'subasta_ganada'`.
- **RF-08.** WHEN el temporizador llega a 0 y no hubo ninguna puja THE SYSTEM SHALL cambiar el estado de la publicación a `expirado`.
- **RF-09.** WHEN una subasta pasa a `completado` THE SYSTEM SHALL mostrar al vendedor el monto ganador y los datos de contacto del comprador ganador.
- **RF-10.** WHEN una subasta pasa a `completado` THE SYSTEM SHALL notificar al comprador ganador que ganó la subasta e indicarle que debe proceder con el pago.

### Pujas (comprador)

- **RF-11.** WHEN un comprador visualiza una subasta activa (`en_curso`) THE SYSTEM SHALL mostrar el monto de la puja más alta actual (sin mostrar identidad del postor) y el tiempo restante.
- **RF-12.** WHEN el comprador presiona el botón de puja THE SYSTEM SHALL registrar una puja con `monto = mejor_puja_actual + 0.50 Bs`. El incremento es exactamente 0.50 Bs, no más ni menos.
- **RF-13.** WHEN no existe ninguna puja previa en la subasta THE SYSTEM SHALL registrar la primera puja con `monto = precio_base` de la publicación.
- **RF-14.** WHEN el comprador intenta pujar en una subasta con estado distinto a `en_curso` THE SYSTEM SHALL mostrar un mensaje indicando que la subasta no está activa.
- **RF-15.** WHEN el temporizador llega a 0 THE SYSTEM SHALL deshabilitar el botón de puja de forma inmediata.
- **RF-16.** WHEN un comprador intenta pujar en su misma subasta como vendedor THE SYSTEM SHALL rechazar la acción con un mensaje de error.

### Pre-inscripción (comprador)

- **RF-17.** WHEN un comprador visualiza una subasta programada (aún no iniciada) THE SYSTEM SHALL mostrar un botón "Notificarme cuando inicie".
- **RF-18.** WHEN el comprador presiona "Notificarme cuando inicie" THE SYSTEM SHALL registrar su pre-inscripción y enviarle una notificación push cuando la subasta cambie a estado `en_curso`.
- **RF-19.** WHEN el comprador ya está pre-inscrito THE SYSTEM SHALL mostrar el botón como "Inscrito ✓" con opción de cancelar la pre-inscripción.

### Historial y filtros

- **RF-20.** WHEN el vendedor accede a su historial THE SYSTEM SHALL mostrar todas sus subastas ordenadas por fecha descendente, con filtros por estado (`disponible`, `en_curso`, `completado`, `expirado`) y por rango de fechas.
- **RF-21.** WHEN el comprador accede a su historial THE SYSTEM SHALL mostrar todas las subastas en las que realizó al menos una puja, indicando si ganó o no.
- **RF-22.** WHEN el comprador navega por subastas activas THE SYSTEM SHALL permitir filtrar por categoría.

### Imágenes

- **RF-23.** WHEN el vendedor sube imágenes THE SYSTEM SHALL almacenarlas en Supabase Storage bajo el bucket `publicaciones-imagenes` y guardar los paths en `publicaciones.imagenes[]`.
- **RF-24.** WHEN el vendedor no adjunta la foto del producto, o la foto de fecha de vencimiento en categorías perecibles, THE SYSTEM SHALL bloquear el envío del formulario mostrando los errores correspondientes.

---

## REQUERIMIENTOS NO FUNCIONALES

- **RNF-01.** El temporizador debe actualizarse en tiempo real en la pantalla del comprador (cada segundo).
- **RNF-02.** El incremento de puja es exactamente 0.50 Bs — no hay campo de texto libre para el monto.
- **RNF-03.** En la vista en vivo se muestra a cada postor solo con foto (o iniciales), `@username` y su número de pujas. No se muestran nombre completo, celular ni el historial detallado de montos.
- **RNF-07.** WHEN una subasta está `en_curso` THE SYSTEM SHALL mostrar una vista en vivo tipo radar: el subastador al centro y los postores que ya pujaron alrededor (máx. 8 visibles + burbuja "+N"), resaltando al líder. Cada nueva puja de un postor SHALL mostrar una animación "+1" sobre su avatar. La información del producto, la puja más alta y el botón de puja siguen visibles en la misma pantalla.
- **RNF-04.** La hora de referencia para las franjas es Bolivia (GMT-4). El servidor (Supabase) usa UTC; la conversión se hace en el cliente.
- **RNF-05.** Los textos de la interfaz deben estar en español.
- **RNF-06.** La validación automática de fecha de vencimiento por imagen (AWS Lambda) queda como tarea pendiente. En esta versión el campo es manual: debe vencer al menos 1 mes después del inicio de la subasta.

---

## ESTADOS DE UNA SUBASTA

| Estado DB                       | Significado visual                                |
| ------------------------------- | ------------------------------------------------- |
| `disponible`                    | Programada — esperando que abra la franja horaria |
| `en_curso`                      | Activa — timer corriendo, se pueden hacer pujas   |
| `agotado` / `reservado_parcial` | No aplica para subastas                           |
| `completado`                    | Cerrada con ganador                               |
| `expirado`                      | Cerrada sin postores                              |

> Nota: en la DB `publicaciones.estado` usa el enum `estado_publicacion`. El estado `en_curso` se representa como `reservado_parcial` mientras hay pujas, o se gestiona vía `fecha_cierre_subasta`. El estado visual "en curso" se deriva de `fecha_cierre_subasta > now()` y `fecha_cierre_subasta < now() + 10min`.

---

## FLUJOS PRINCIPALES

### Flujo de creación (vendedor)

```
Botón "Crear subasta"
  → Formulario (título, categoría, cantidad, precio base, franja, foto producto)
    → ¿Categoría perecible? → Sí → foto vencimiento + fecha vencimiento manual
      → Validación: fecha ≥ inicio de la subasta + 1 mes
      → Guardar → publicación en estado 'disponible' programada para la franja
        → Confirmación con hora de inicio estimada
```

### Flujo de subasta activa (comprador)

```
Lista de subastas (filtro por categoría)
  → Subasta en estado 'en_curso'
    → Ver: título, foto, monto actual, tiempo restante
      → Botón "Pujar (+0.50 Bs)"
        → Puja registrada → monto actualizado en pantalla
          → Timer llega a 0 → subasta cerrada
            → ¿Hubo postores? → Sí → 'completado' → notificación al ganador
                              → No → 'expirado'
```

### Flujo de pre-inscripción (comprador)

```
Subasta en estado 'disponible' (programada)
  → Botón "Notificarme cuando inicie"
    → Pre-inscripción registrada
      → Cuando llega la hora de la franja → notificación push al comprador
```

---

## FUERA DE SCOPE (hackathon)

- Extracción automática de fecha de vencimiento vía AWS Lambda (pendiente de implementación post-hackathon; la imagen sí se sube)
- Extensión de timer por puja en últimos segundos
- Cancelación de subasta por el vendedor una vez publicada
- Penalizaciones por no presentarse tras ganar una subasta
