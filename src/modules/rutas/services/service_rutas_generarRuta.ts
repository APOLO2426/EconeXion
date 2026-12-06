import { supabase } from '../../../../utils/supabase'
import type { ItemCarrito, Coordenada } from '../types'
import { greedyOrdenar } from '../utils/rutas.utils'
import { service_rutas_calcularPolyline } from './service_rutas_calcularPolyline'

export interface RutaGenerada {
  ruta_id: string
  paradas_orden: { reserva_id: string; orden: number; publicacion_id: string }[]
}

export async function service_rutas_generarRuta(
  comprador_id: string,
  origen: Coordenada,
  carrito: ItemCarrito[]
): Promise<RutaGenerada> {
  // 1. Ordenar paradas con greedy
  const ordenado = greedyOrdenar(origen, carrito)

  // 2. Calcular polyline con OSRM
  const paradasCoords = ordenado.map(i => ({
    latitud: i.punto.latitud,
    longitud: i.punto.longitud,
  }))

  const { polyline, distancia_km, duracion_min } = await service_rutas_calcularPolyline(
    origen,
    paradasCoords
  )

  // 3. Crear ruta + reservas + paradas en transacción RPC
  // Supabase no expone transacciones directas desde el cliente JS,
  // por lo que usamos una función RPC que ejecuta todo en una transacción PG
  const { data, error } = await supabase.rpc('fn_crear_ruta_completa', {
    p_comprador_id: comprador_id,
    p_distancia_km: distancia_km,
    p_duracion_min: duracion_min,
    p_polyline: polyline,
    p_items: ordenado.map((item, idx) => ({
      publicacion_id: item.publicacion.id,
      cantidad_reservada: item.cantidad,
      precio_total_estimado: parseFloat((item.cantidad * item.publicacion.precio).toFixed(2)),
      orden_visita: idx + 1,
    })),
    p_fecha_recojo: new Date().toISOString().split('T')[0],
    p_expira_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  })

  if (error) throw error
  return data as RutaGenerada
}
