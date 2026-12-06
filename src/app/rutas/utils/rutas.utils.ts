import type { Coordenada, ItemCarrito, PuntoVendedorMapa } from '../types'

export const UMBRAL_PROXIMIDAD_METROS = 200

/**
 * Distancia Haversine entre dos coordenadas en metros
 */
export function haversineMetros(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6_371_000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

/**
 * Algoritmo Greedy Nearest-Neighbor
 * Ordena una lista de puntos minimizando distancia total desde el origen
 */
export function greedyOrdenar(
  origen: Coordenada,
  items: ItemCarrito[]
): ItemCarrito[] {
  if (items.length === 0) return []

  const restantes = [...items]
  const ordenados: ItemCarrito[] = []
  let actual: Coordenada = origen

  while (restantes.length > 0) {
    let minDist = Infinity
    let minIdx = 0

    restantes.forEach((item, idx) => {
      const dist = haversineMetros(
        actual.latitud, actual.longitud,
        item.punto.latitud, item.punto.longitud
      )
      if (dist < minDist) {
        minDist = dist
        minIdx = idx
      }
    })

    const siguiente = restantes.splice(minIdx, 1)[0]
    ordenados.push(siguiente)
    actual = { latitud: siguiente.punto.latitud, longitud: siguiente.punto.longitud }
  }

  return ordenados
}

/**
 * Genera hasta 3 combinaciones de vendedores que cubren cantidad_deseada
 * usando estrategias distintas de selección inicial
 */
export function generarCombinaciones(
  origen: Coordenada,
  candidatos: ItemCarrito[],
  cantidad_deseada: number,
  max_puntos: number
): ItemCarrito[][] {
  if (candidatos.length === 0) return []

  // Estrategia 1: greedy por distancia (nearest neighbor puro)
  const porDistancia = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'distancia')

  // Estrategia 2: greedy priorizando mayor cantidad disponible
  const porCantidad = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'cantidad')

  // Estrategia 3: greedy priorizando menor precio
  const porPrecio = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'precio')

  // Deduplicar combinaciones idénticas (mismo set de publicacion_id)
  const combinaciones: ItemCarrito[][] = []
  const vistas = new Set<string>()

  for (const combo of [porDistancia, porCantidad, porPrecio]) {
    if (combo.length === 0) continue
    const key = combo.map(i => i.publicacion.id).sort().join(',')
    if (!vistas.has(key)) {
      vistas.add(key)
      combinaciones.push(combo)
    }
  }

  return combinaciones
}

function greedyCubrir(
  origen: Coordenada,
  candidatos: ItemCarrito[],
  cantidad_deseada: number,
  max_puntos: number,
  estrategia: 'distancia' | 'cantidad' | 'precio'
): ItemCarrito[] {
  // Ordenar candidatos según estrategia
  const ordenados = [...candidatos].sort((a, b) => {
    if (estrategia === 'cantidad') return b.publicacion.cantidad_disponible - a.publicacion.cantidad_disponible
    if (estrategia === 'precio') return a.publicacion.precio - b.publicacion.precio
    // distancia: por cercanía al origen
    return haversineMetros(origen.latitud, origen.longitud, a.punto.latitud, a.punto.longitud)
         - haversineMetros(origen.latitud, origen.longitud, b.punto.latitud, b.punto.longitud)
  })

  const seleccionados: ItemCarrito[] = []
  let cubierto = 0

  for (const candidato of ordenados) {
    if (seleccionados.length >= max_puntos) break
    if (cubierto >= cantidad_deseada) break

    const tomar = Math.min(candidato.publicacion.cantidad_disponible, cantidad_deseada - cubierto)
    seleccionados.push({ ...candidato, cantidad: tomar })
    cubierto += tomar
  }

  return seleccionados
}

/**
 * Calcula score de visibilidad de un vendedor
 */
export function scoreVisibilidad(calificacion: number, rechazos: number): number {
  return Math.max(0, calificacion - rechazos * 0.1)
}

/**
 * Verifica si el comprador está dentro del umbral de proximidad a un punto
 */
export function estaCerca(
  ubicacionComprador: Coordenada,
  punto: Coordenada,
  umbralMetros = UMBRAL_PROXIMIDAD_METROS
): boolean {
  return haversineMetros(
    ubicacionComprador.latitud, ubicacionComprador.longitud,
    punto.latitud, punto.longitud
  ) <= umbralMetros
}

/**
 * Decodifica polyline codificada (formato Google Encoded Polyline)
 * Retorna array de [lon, lat] para MapLibre LineLayer
 */
export function decodificarPolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = []
  let idx = 0, lat = 0, lng = 0

  while (idx < encoded.length) {
    let shift = 0, result = 0, b: number
    do {
      b = encoded.charCodeAt(idx++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    lat += result & 1 ? ~(result >> 1) : result >> 1

    shift = 0; result = 0
    do {
      b = encoded.charCodeAt(idx++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    lng += result & 1 ? ~(result >> 1) : result >> 1

    coords.push([lng / 1e5, lat / 1e5]) // [lon, lat] para MapLibre
  }

  return coords
}

/**
 * Número de día ISO de la semana actual (1=Lunes ... 7=Domingo)
 */
export function diaSemanaHoy(): number {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
}

/**
 * Días restantes hasta el próximo lunes (para feedback de límite de rutas)
 */
export function diasHastaLunes(): number {
  const hoy = new Date().getDay() // 0=dom, 1=lun...
  return hoy === 0 ? 1 : hoy === 1 ? 7 : 8 - hoy
}

/**
 * Extrae hora de inicio de un texto de franja como "Lunes 09:00-11:00"
 * Retorna minutos desde medianoche para comparar
 */
export function extraerMinutosInicio(franja: string): number {
  const match = franja.match(/(\d{2}):(\d{2})-/)
  if (!match) return 0
  return parseInt(match[1]) * 60 + parseInt(match[2])
}
