# Arquitectura del Módulo de Rutas

## Visión general

El módulo de rutas opera en tres capas independientes que se componen en secuencia. Cada capa tiene una responsabilidad única y puede ser reemplazada sin afectar a las otras.

```
┌─────────────────────────────────────────────────────────┐
│                    CAPA 1 — MAPA                        │
│  MapLibre + Supabase                                    │
│  Muestra puntos, filtra por material/cantidad,          │
│  gestiona el carrito temporal                           │
└────────────────────────┬────────────────────────────────┘
                         │ carrito: puntos[] + cantidades[]
                         ▼
┌─────────────────────────────────────────────────────────┐
│                 CAPA 2 — OPTIMIZADOR                    │
│  Greedy nearest-neighbor + OSRM                         │
│  Ordena las paradas, calcula polyline y distancias,     │
│  sugiere combinaciones que cubren el pedido             │
└────────────────────────┬────────────────────────────────┘
                         │ ruta: paradas ordenadas + polyline
                         ▼
┌─────────────────────────────────────────────────────────┐
│                CAPA 3 — COORDINADOR                     │
│  Notificaciones push + flow de horarios                 │
│  Coordina disponibilidad con cada vendedor,             │
│  reordena paradas según horarios confirmados            │
└─────────────────────────────────────────────────────────┘
```

---

## Capa 1 — Mapa

### Tecnología

- **MapLibre React Native** (`@maplibre/maplibre-react-native`) para renderizar el mapa y los marcadores.
- **Supabase** para obtener los puntos de vendedores disponibles en tiempo real.

### Qué hace

1. Al abrir el módulo, consulta `publicaciones` con `tipo_venta = 'ruta'` y `estado IN ('disponible', 'reservado_parcial')`, con join a `puntos_vendedor` para obtener coordenadas.
2. Renderiza un marcador por cada `punto_vendedor`. El tamaño/color del marcador refleja el **score de visibilidad** del vendedor (`calificacion_vendedor - total_rechazos * 0.1`).
3. La **dirección exacta** (`direccion_textual`) nunca se envía al cliente en esta capa. Solo se expone `zona_referencia` (descripción aproximada) y el alias del punto.
4. El comprador puede filtrar por material (categoría) y cantidad deseada. El cliente filtra localmente los marcadores que no alcanzan a cubrir ninguna porción de la cantidad pedida.
5. Al tocar un marcador se abre un panel inferior con la información pública del punto y el botón "Agregar al carrito".
6. El carrito es **estado local** (Zustand) hasta que el comprador presiona "Generar ruta". No escribe nada en la DB hasta ese momento.
7. Un canal Supabase Realtime escucha cambios en `publicaciones.cantidad_disponible`. Si un punto del carrito se modifica, se alerta al comprador en tiempo real.

### Límites de plan

Antes de agregar un punto al carrito se verifica `max_puntos_por_ruta` del plan activo del comprador. Si se alcanza el límite, el marcador no es seleccionable y se muestra el feedback de plan.

---

## Capa 2 — Optimizador

Esta capa resuelve dos problemas distintos: **sugerencia de rutas** y **ordenamiento óptimo de paradas**.

### Problema A — Rutas sugeridas

Dado un material y una cantidad total deseada, encontrar combinaciones de vendedores que juntas la cubran, minimizando la distancia total recorrida.

**Algoritmo (Greedy Set Cover con restricción de distancia):**

```
Entrada:
  - origen: coordenadas actuales del comprador
  - material: categoría filtrada
  - cantidad_deseada: número
  - vendedores: lista de puntos disponibles con {lat, lon, cantidad_disponible}

Proceso:
  1. Filtrar vendedores que tengan el material solicitado y cantidad > 0
  2. Ordenar por distancia al origen (distancia euclídea como aproximación inicial)
  3. Iterar de forma greedy:
     a. Tomar el vendedor más cercano al punto actual (origen o último punto tomado)
     b. Agregarlo a la combinación
     c. Sumar su cantidad al total cubierto
     d. Actualizar el punto actual al vendedor tomado
     e. Repetir hasta cubrir cantidad_deseada o agotar vendedores
  4. Generar hasta 3 combinaciones variando el punto de entrada:
     - Combinación 1: greedy desde el origen
     - Combinación 2: greedy priorizando mayor cantidad disponible primero
     - Combinación 3: greedy priorizando menor precio por unidad primero
  5. Para cada combinación calcular distancia total real via OSRM
  6. Ordenar las 3 combinaciones por distancia total OSRM ascendente

Salida:
  - combinaciones[]: [{puntos[], distancia_km, duracion_min, porcentaje_cubierto}]
```

**Por qué Greedy y no TSP exacto:**
El Problema del Viajante (TSP) es NP-hard. Para N paradas la solución exacta requiere O(N!) operaciones. Con el límite de planes (máx 15 puntos en plan_50, 9 en free) el espacio es manejable, pero el greedy nearest-neighbor produce soluciones que están típicamente a un 20-25% del óptimo con complejidad O(N²), suficiente para una app de rutas de reciclaje donde la precisión milimétrica no es crítica.

### Problema B — Ordenamiento de paradas del carrito manual

Una vez el comprador armó su carrito manualmente, se aplica el mismo algoritmo greedy nearest-neighbor para ordenar las paradas de forma óptima antes de llamar a OSRM.

```
Entrada: origen + lista de puntos del carrito
Proceso:
  visitados = []
  actual = origen
  mientras queden puntos sin visitar:
    siguiente = punto más cercano a actual (distancia euclídea)
    visitados.append(siguiente)
    actual = siguiente
Salida: lista ordenada de puntos
```

### OSRM — Cálculo de polyline y métricas reales

OSRM (Open Source Routing Machine) es un motor de enrutamiento sobre OpenStreetMap que expone una API HTTP REST gratuita. Para la hackathon se usa el servidor demo público.

**Endpoint usado:**

```
GET https://router.project-osrm.org/route/v1/driving/{coords}
    ?overview=full&geometries=polyline&steps=false
```

Donde `{coords}` es una cadena de coordenadas `lon,lat;lon,lat;...` que incluye origen + paradas en el orden greedy calculado.

**Respuesta relevante:**

```json
{
    "routes": [
        {
            "distance": 4523.4, // metros totales
            "duration": 892.1, // segundos totales
            "geometry": "encodedPolyline..." // polyline codificada (formato Google)
        }
    ]
}
```

**Qué se guarda en DB:**

- `rutas.polyline_codificada` ← `routes[0].geometry`
- `rutas.distancia_total_km` ← `routes[0].distance / 1000`
- `rutas.duracion_estimada_min` ← `Math.ceil(routes[0].duration / 60)`

**Decodificación de polyline:**
La polyline codificada se decodifica en el cliente con una función estándar para renderizarla como `LineLayer` en MapLibre.

**Sustitución futura:**
El servicio de OSRM está encapsulado en `service_rutas_calcularPolyline(origen, paradas[])`. Cambiar la API de enrutamiento (Google Maps, Mapbox, HERE) solo requiere modificar ese archivo sin tocar el resto del módulo.

### Flujo completo del optimizador

```
carrito[] + origen
     │
     ▼
greedy_ordenar(carrito, origen)
     │ paradas ordenadas
     ▼
osrm_route(origen, paradas_ordenadas)
     │ {polyline, distancia_km, duracion_min}
     ▼
supabase.transaction:
  INSERT rutas {polyline, distancia, duracion, estado='activa'}
  INSERT reservas[] {estado='pendiente_horario', ...}
  INSERT ruta_paradas[] {orden_visita, ...}
     │
     ▼
Capa 3 — Coordinador
```

---

## Capa 3 — Coordinador

### Qué hace

Gestiona la negociación de horarios entre el comprador y cada vendedor de la ruta, usando notificaciones push con opciones predefinidas (no es un chat libre).

### Flujo por parada

```
Al crear la ruta → para cada reserva en estado 'pendiente_horario':

  1. Leer horarios_comprador del día actual (priorizados)
  2. Enviar notificación push al vendedor con opciones:
     [Confirmar 09:00-11:00] [Confirmar 15:00-18:00] [No puedo hoy]

  Si vendedor confirma un horario:
     → reserva.estado = 'reservado'
     → reserva.franja_horaria_texto = "Lunes 09:00-11:00"
     → Registrar horario confirmado para reorden

  Si vendedor responde "No puedo hoy":
     → Enviar opciones de otros días disponibles del comprador
     → Si confirma otro día: reserva.estado = 'reservado', reordenar parada al final
     → Si rechaza todo:
          reserva.estado = 'cancelado'
          reserva.rechazado_por_vendedor = true
          → trigger incrementa profiles.total_rechazos del vendedor
          → Notificación al comprador para reemplazar o continuar sin esa parada

  3. Cuando todas las paradas están en 'reservado' o 'cancelado':
     → Reordenar ruta_paradas por horario confirmado (más temprano = orden 1)
     → Habilitar botón "Iniciar ruta"
```

### Reordenamiento por horario

Después de la coordinación, las paradas se reordenan según el horario confirmado:

```typescript
// Paradas ordenadas por hora de inicio confirmada (más temprana primero)
// Las canceladas se eliminan de la ruta
paradas
    .filter((p) => p.reserva.estado === "reservado")
    .sort((a, b) => {
        const horaA = extraerHoraInicio(a.reserva.franja_horaria_texto);
        const horaB = extraerHoraInicio(b.reserva.franja_horaria_texto);
        return horaA - horaB;
    })
    .map((p, i) => ({ ...p, orden_visita: i + 1 }));
```

Si dos paradas tienen el mismo horario, se mantiene el orden greedy original entre ellas.

### Seguimiento de proximidad

Durante la ejecución de la ruta, `expo-location` consulta la ubicación cada 5 minutos. Al detectar que el comprador está a ≤200 metros de la siguiente parada:

1. Se envía una notificación push al vendedor: _"El comprador está cerca, prepara el material"_.
2. La app del comprador resalta visualmente esa parada en el mapa.
3. El umbral de 200m se calcula con la fórmula de Haversine (distancia en superficie esférica).

```typescript
function haversineMetros(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
): number {
    const R = 6371000; // radio tierra en metros
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.asin(Math.sqrt(a));
}
```

---

## Consideraciones de rendimiento

| Aspecto                              | Decisión                                          | Razón                                                                          |
| ------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------ |
| Carrito en Zustand (no DB)           | Estado local hasta "Generar ruta"                 | Evita escrituras parciales y race conditions durante la selección              |
| Transacción atómica en Supabase      | Una sola operación crea ruta + reservas + paradas | Previene sobreventa si dos compradores reservan el mismo punto simultáneamente |
| Greedy O(N²) en cliente              | Cálculo local sin servidor                        | N ≤ 10 (límite del plan más alto), la operación tarda <1ms                     |
| OSRM llamado una sola vez            | Se calcula con el orden greedy definitivo         | Minimiza llamadas externas; la polyline se guarda en DB para no recalcular     |
| Realtime solo en cantidad_disponible | Suscripción a un canal específico                 | Evitar suscripciones amplias que consuman créditos de Supabase Realtime        |
| GPS cada 5 min (no continuo)         | `expo-location` con intervalo                     | Equilibrio entre precisión y consumo de batería                                |

---

## Reemplazabilidad de OSRM

El servicio demo de OSRM es suficiente para la hackathon pero tiene limitaciones (rate limit, sin SLA). La encapsulación en `service_rutas_calcularPolyline` permite sustituirlo:

```typescript
// Interfaz del servicio — no cambia
interface RutaCalculada {
    polyline: string;
    distancia_km: number;
    duracion_min: number;
}

// Implementación actual: OSRM demo
// Para producción: cambiar la URL base y el parser de respuesta
export async function service_rutas_calcularPolyline(
    origen: Coordenada,
    paradas: Coordenada[],
): Promise<RutaCalculada>;
```

Alternativas evaluadas para producción:

| API                    | Ventaja                       | Costo                                 |
| ---------------------- | ----------------------------- | ------------------------------------- |
| OSRM self-hosted       | Control total, sin rate limit | Infraestructura propia                |
| Mapbox Directions      | SLA, alta precisión           | Freemium (100k req/mes gratis)        |
| Google Maps Directions | Más preciso en Bolivia        | $5 por 1000 req después del free tier |
| OpenRouteService       | Open source, gratuito         | Rate limit 500 req/día en plan free   |
