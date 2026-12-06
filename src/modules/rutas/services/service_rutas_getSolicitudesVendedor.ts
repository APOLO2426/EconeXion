import { supabase } from '../../../../utils/supabase'
import type { SolicitudVendedor } from '../types'

/**
 * Reservas de ruta sobre publicaciones del vendedor que esperan su respuesta de horario
 */
export async function service_rutas_getSolicitudesVendedor(
  vendedor_id: string
): Promise<SolicitudVendedor[]> {
  const { data, error } = await supabase
    .from('reservas')
    .select(`
      id, comprador_id, estado, cantidad_reservada, precio_total_estimado,
      franja_horaria_texto, created_at,
      publicaciones!inner (
        id, titulo, unidad_medida, vendedor_id,
        puntos_vendedor ( alias, zona_referencia )
      ),
      profiles!comprador_id ( nombre, apellido, username, calificacion_comprador )
    `)
    .eq('publicaciones.vendedor_id', vendedor_id)
    .eq('origen_reserva', 'mapa_ruta')
    .eq('estado', 'pendiente_horario')
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as unknown as SolicitudVendedor[]
}
