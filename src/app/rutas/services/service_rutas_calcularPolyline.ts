import type { Coordenada, RutaCalculada } from '../types'

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving'

/**
 * Calcula polyline, distancia y duración usando OSRM demo.
 * Encapsulado para facilitar sustitución por otra API (Mapbox, Google Maps, etc.)
 */
export async function service_rutas_calcularPolyline(
  origen: Coordenada,
  paradas: Coordenada[]
): Promise<RutaCalculada> {
  const puntos = [origen, ...paradas]
  const coords = puntos
    .map(p => `${p.longitud},${p.latitud}`)
    .join(';')

  const url = `${OSRM_BASE}/${coords}?overview=full&geometries=polyline&steps=false`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`OSRM error: ${res.status}`)

  const json = await res.json()
  if (!json.routes?.[0]) throw new Error('OSRM no devolvió rutas')

  const ruta = json.routes[0]
  return {
    polyline: ruta.geometry,
    distancia_km: parseFloat((ruta.distance / 1000).toFixed(2)),
    duracion_min: Math.ceil(ruta.duration / 60),
  }
}
