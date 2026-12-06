# SPEC — Módulo de Rutas

## Descripción

Módulo que permite a vendedores publicar materiales reciclables disponibles para recolección, y a compradores encontrar vendedores en un mapa, construir rutas optimizadas de recolección, coordinar horarios y ejecutar la ruta con seguimiento de proximidad.

---

## USUARIOS / ROLES

| Rol         | Capacidades                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| `vendedor`  | Crear publicaciones de tipo ruta, gestionar puntos de entrega, responder flow de coordinación de horarios |
| `comprador` | Explorar mapa, filtrar por material y cantidad, seleccionar puntos (carrito), generar y ejecutar rutas    |

---

## RESTRICCIONES POR PLAN DE SUSCRIPCIÓN

| Plan   | Precio    | Puntos por ruta | Rutas por semana | Categorías |
| ------ | --------- | --------------- | ---------------- | ---------- |
| Gratis | 0 Bs      | 9               | 2                | Todas      |
| Pro    | 50 Bs/mes | 15              | Ilimitadas       | Todas      |
| Plus   | 90 Bs/mes | Ilimitados      | Ilimitadas       | Todas      |

Cuando el comprador alcanza el límite de puntos de su plan:

- El selector del mapa se bloquea visualmente (puntos no seleccionables).
- Se muestra un banner con el plan actual, el límite alcanzado y cuántos días faltan para renovar (plan Gratis) o una invitación a mejorar el plan.

Cuando el comprador alcanza el límite de rutas por semana:

- Se bloquea el botón "Generar ruta".
- Se muestra feedback con días restantes hasta el próximo lunes (inicio de semana).

---

## VISIBILIDAD DE VENDEDORES EN EL MAPA

El orden y visibilidad de los puntos en el mapa se calcula con un **score de visibilidad**:

```
score = calificacion_vendedor - (total_rechazos * 0.1)
```

- `calificacion_vendedor`: promedio de calificaciones recibidas (1–5).
- `total_rechazos`: contador de veces que el vendedor rechazó una reserva confirmada. Se incrementa automáticamente en la DB al rechazar.
- Vendedores con score más alto aparecen con mayor prominencia visual en el mapa (tamaño de marcador o color diferenciado).
- La dirección textual exacta está **oculta** hasta que la reserva queda confirmada. En el mapa y en la vista previa solo se muestra el alias del punto y la zona aproximada.

---

## HISTORIAS DE USUARIO

- **H-01.** COMO vendedor QUIERO publicar un material reciclable con su punto de entrega PARA atraer compradores.
- **H-02.** COMO comprador QUIERO filtrar el mapa por tipo de material y cantidad total deseada PARA ver solo los vendedores que me interesan.
- **H-03.** COMO comprador QUIERO ver rutas sugeridas que cubran el material y cantidad que necesito PARA optimizar mi recorrido.
- **H-04.** COMO comprador QUIERO armar mi propio carrito seleccionando puntos en el mapa PARA personalizar mi ruta.
- **H-05.** COMO comprador QUIERO ver información del producto y del vendedor al tocar un punto PARA decidir si lo incluyo.
- **H-06.** COMO comprador QUIERO generar la ruta óptima con mis puntos seleccionados PARA saber el orden y distancia del recorrido.
- **H-07.** COMO comprador QUIERO coordinar el horario de recolección con cada vendedor PARA asegurar que esté disponible.
- **H-08.** COMO comprador QUIERO iniciar la ruta y recibir alertas al acercarme a cada punto PARA no tener que estar pendiente de la distancia.
- **H-09.** COMO vendedor QUIERO recibir una alerta cuando el comprador esté cerca PARA estar listo con el material.
- **H-10.** COMO comprador QUIERO que mi ruta persista aunque cierre la app PARA poder retomarla cuando quiera.

---

## REQUERIMIENTOS FUNCIONALES

### Publicación de vendedor (tipo ruta)

- **RF-01.** WHEN un vendedor selecciona "Publicar material" THE SYSTEM SHALL mostrar un formulario con: título, descripción, categoría (tipo ruta), unidad de medida, cantidad disponible, precio por unidad (0 si es gratis), foto del material (obligatoria) y selección del punto de entrega registrado.
- **RF-02.** WHEN la cantidad disponible de una publicación llega a 0 THE SYSTEM SHALL cambiar su estado a `agotado` y ocultarla del mapa automáticamente (trigger ya existe en DB).
- **RF-03.** WHEN el vendedor no tiene ningún punto de entrega registrado THE SYSTEM SHALL solicitarle crear uno antes de continuar con la publicación.

### Exploración del mapa (comprador)

- **RF-04.** WHEN el comprador abre el módulo de rutas THE SYSTEM SHALL mostrar un mapa centrado en su ubicación actual con los puntos de vendedores disponibles (`estado = 'disponible'` o `'reservado_parcial'`).
- **RF-05.** WHEN el comprador aplica un filtro de material y cantidad THE SYSTEM SHALL ocultar del mapa los puntos que no tengan ese material o no alcancen a cubrir ninguna porción de la cantidad solicitada.
- **RF-06.** WHEN el comprador toca un punto en el mapa THE SYSTEM SHALL mostrar un panel inferior con: alias del punto, zona aproximada (sin dirección exacta), nombre del vendedor, score de visibilidad, categoría, cantidad disponible, precio por unidad y botón "Agregar al carrito".

### Rutas sugeridas

- **RF-07.** WHEN el comprador ingresa material + cantidad total deseada THE SYSTEM SHALL calcular y mostrar hasta 3 combinaciones de vendedores que juntos cubran esa cantidad, ordenadas por distancia total estimada desde la ubicación actual del comprador.
- **RF-08.** WHEN una ruta sugerida no puede cubrir el 100% de la cantidad solicitada THE SYSTEM SHALL mostrarla igual indicando el porcentaje cubierto y la cantidad total disponible en esa combinación, con un mensaje que invite al comprador a aumentar la cantidad a comprar para hacer la ruta más rentable.
- **RF-09.** WHEN el comprador selecciona una ruta sugerida THE SYSTEM SHALL cargar esos puntos en su carrito activo.
- **RF-10.** WHEN el comprador tiene el carrito abierto y el stock de un punto cambia (otro usuario reservó) THE SYSTEM SHALL mostrar una alerta en tiempo real indicando qué punto fue afectado y cuánto stock queda, con opción de actualizar o remover ese punto del carrito.

### Carrito y generación de ruta

- **RF-11.** WHEN el comprador agrega un punto al carrito THE SYSTEM SHALL verificar que no supera el límite de puntos de su plan activo. IF supera el límite THE SYSTEM SHALL bloquear la selección y mostrar el feedback de plan con días para renovar o invitación a mejorar.
- **RF-12.** WHEN el comprador presiona "Generar ruta" THE SYSTEM SHALL verificar que no superó el límite de rutas de la semana de su plan. IF superó el límite THE SYSTEM SHALL mostrar los días restantes hasta el próximo lunes.
- **RF-13.** WHEN el comprador presiona "Generar ruta" con puntos válidos THE SYSTEM SHALL calcular el orden óptimo de visita (algoritmo greedy por proximidad desde ubicación actual), obtener la polyline via OSRM, crear el registro de `rutas` y las `reservas` en una transacción atómica.
- **RF-14.** WHEN durante la transacción de generación de ruta el stock de algún punto resulta insuficiente THE SYSTEM SHALL abortar la transacción completa, notificar al comprador qué puntos cambiaron y permitirle ajustar el carrito antes de reintentar.
- **RF-15.** WHEN la ruta se genera exitosamente THE SYSTEM SHALL mostrar en el mapa la polyline del recorrido, el orden de paradas, distancia total y tiempo estimado.

### Coordinación de horarios (flow guiado)

- **RF-16.** WHEN se genera una ruta THE SYSTEM SHALL iniciar el flow de coordinación de horarios para cada parada en paralelo, dejando cada reserva en estado `pendiente_horario` hasta confirmar.
- **RF-17.** WHEN el flow de coordinación se activa para una parada THE SYSTEM SHALL enviar al vendedor una notificación con las opciones de horario configuradas por el comprador para el día actual (priorizando el día actual para optimizar recursos), presentadas como botones: **Confirmar [hora inicio – hora fin]** / **No puedo ese horario** / (opciones de otros horarios del mismo día si hay más de uno).
- **RF-18.** WHEN el vendedor selecciona "Confirmar [horario]" THE SYSTEM SHALL marcar esa reserva como `reservado` y registrar el horario acordado en `franja_horaria_texto`.
- **RF-19.** WHEN el vendedor selecciona "No puedo ese horario" THE SYSTEM SHALL mostrar los demás horarios disponibles del comprador (mismo día primero, otros días después) como nuevas opciones de confirmación.
- **RF-20.** WHEN el vendedor rechaza todos los horarios disponibles THE SYSTEM SHALL marcar esa reserva como `cancelado` y devolver el stock. Rechazar por horario **no penaliza** al vendedor (no incrementa `total_rechazos`). THE SYSTEM SHALL notificar al comprador en su bandeja de mensajes y ofrecerle reemplazar esa parada o continuar sin ella.
- **RF-20b.** WHEN se genera una ruta THE SYSTEM SHALL crear para cada reserva una conversación informativa (no en tiempo real, sin texto libre) visible en la bandeja de mensajes de comprador y vendedor. El primer mensaje lo envía automáticamente el comprador con sus horarios; el vendedor responde desde ese mensaje con "Aceptar [horario]" o "No puedo en estos horarios". Los cambios de estado (horario aceptado/rechazado, ruta iniciada, entrega registrada, cancelación) se agregan como mensajes automáticos.
- **RF-21.** WHEN el horario confirmado de una parada es posterior al horario de otra parada ya confirmada THE SYSTEM SHALL reordenar las paradas según los horarios confirmados (la parada con horario más temprano pasa a ser la primera).
- **RF-22.** WHEN todas las paradas están confirmadas o canceladas THE SYSTEM SHALL actualizar el orden final de `ruta_paradas` y habilitar el botón "Iniciar ruta".

### Ejecución de ruta

- **RF-23.** WHEN el comprador presiona "Iniciar ruta" THE SYSTEM SHALL cambiar el estado de la ruta a `activa` y el estado de todas las reservas confirmadas a `en_ruta`, y comenzar el seguimiento de ubicación cada 5 minutos.
- **RF-24.** WHEN el seguimiento detecta que el comprador está a ≤ 200 metros de la siguiente parada THE SYSTEM SHALL enviar una notificación push al vendedor de esa parada con el mensaje "El comprador está cerca, prepara el material".
- **RF-25.** WHEN la app se cierra con una ruta en estado `activa` THE SYSTEM SHALL mostrar automáticamente la pantalla de ruta en curso al volver a abrir la app.
- **RF-26.** WHEN el comprador llega al punto y el vendedor entrega el material THE SYSTEM SHALL solicitar al comprador ingresar la cantidad real entregada y registrarla en `cantidad_real_entregada`. THE SYSTEM SHALL marcar esa parada como `completada` y avanzar a la siguiente.
- **RF-27.** WHEN todas las paradas están completadas THE SYSTEM SHALL marcar la ruta como `completada` y habilitar el flujo de calificación mutua.
- **RF-28.** WHEN el comprador cancela una parada individual durante la ruta THE SYSTEM SHALL devolver el stock de esa reserva, marcarla como `cancelado` y recalcular la ruta con las paradas restantes.

---

## REQUERIMIENTOS NO FUNCIONALES

- **RNF-01.** El cálculo de rutas sugeridas usa OSRM demo (`router.project-osrm.org`) para la hackathon. La integración debe ser reemplazable por otra API sin cambiar la interfaz del servicio.
- **RNF-02.** La generación de ruta y creación de reservas se ejecuta en una única transacción de DB para evitar sobreventa.
- **RNF-03.** La dirección textual exacta del punto de entrega solo se revela en la pantalla de ruta activa, una vez que la reserva está en estado `reservado` o `en_ruta`.
- **RNF-04.** El seguimiento de ubicación usa `expo-location` con intervalo de 5 minutos para minimizar consumo de batería.
- **RNF-05.** Los textos de la interfaz deben estar en español.
- **RNF-06.** Solo puede existir una ruta en estado `activa` por comprador a la vez.

---

## MODELO DE DATOS — AJUSTES NECESARIOS

### Campo nuevo en `profiles`

```sql
total_rechazos int NOT NULL DEFAULT 0
```

Score de visibilidad calculado en cliente: `calificacion_vendedor - (total_rechazos * 0.1)`

### Campo nuevo en `reservas`

```sql
estado incluye 'pendiente_horario'  -- entre 'reservado' y confirmación de horario
```

### Campo `direccion_oculta` en `puntos_vendedor`

La columna `direccion_textual` existente se usa como la dirección real. Se agrega:

```sql
zona_referencia text  -- descripción aproximada visible antes de confirmar (ej: "Zona Sur, La Paz")
```

---

## FLUJOS PRINCIPALES

### Flujo exploración y carrito

```
Mapa con puntos visibles
  → Filtro material + cantidad
    → Rutas sugeridas (hasta 3) O selección manual de puntos
      → Carrito (hasta límite del plan)
        → "Generar ruta" → transacción atómica → ruta + reservas creadas
          → Flow de coordinación de horarios (en paralelo por parada)
            → Todas confirmadas → "Iniciar ruta" habilitado
```

### Flujo coordinación de horario (por parada)

```
Notificación al vendedor: "¿Puedes recibir al comprador [horario día actual]?"
  → Confirmar → reserva = 'reservado', horario registrado
  → No puedo → mostrar otros horarios del día → confirmar uno
             → No puedo ninguno del día → mostrar otros días
               → Confirmar otro día → reserva = 'reservado', reorden de parada
               → Rechazar todo → reserva = 'cancelado', total_rechazos++, notificar comprador
```

### Flujo ejecución de ruta

```
"Iniciar ruta" → estado ruta = 'activa', reservas = 'en_ruta'
  → Seguimiento GPS cada 5 min
    → ≤200m de parada → notificación push al vendedor
      → Llegada → ingresar cantidad real → parada completada → siguiente parada
        → Todas completadas → ruta = 'completada' → calificación mutua
```

---

## FUERA DE SCOPE (hackathon)

- Pago en línea durante la ruta (el pago es en efectivo al momento de la entrega)
- Navegación turn-by-turn dentro del mapa
- Chat libre entre comprador y vendedor
- Historial de rutas con estadísticas avanzadas
- Optimización de rutas multi-día
