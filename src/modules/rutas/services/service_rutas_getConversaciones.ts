import { supabase } from '../../../../utils/supabase'
import type { ConversacionReserva } from '../types'

const SELECT_CONVERSACION = `
  id, comprador_id, estado, cantidad_reservada, precio_total_estimado,
  franja_horaria_texto, created_at,
  publicaciones!inner (
    id, titulo, unidad_medida, vendedor_id,
    categorias ( nombre ),
    vendedor:profiles!vendedor_id ( id, nombre, apellido, username )
  ),
  comprador:profiles!comprador_id ( id, nombre, apellido, username ),
  mensajes_reserva!inner ( id, reserva_id, tipo, autor_id, contenido, created_at )
`

/**
 * Bandeja: todas las reservas de ruta en las que participa el usuario (como comprador o vendedor).
 * RLS limita las filas a las suyas. Ordenadas por el último mensaje.
 */
export async function service_rutas_getConversaciones(): Promise<ConversacionReserva[]> {
  const { data, error } = await supabase
    .from('reservas')
    .select(SELECT_CONVERSACION)
    .eq('origen_reserva', 'mapa_ruta')
    .order('created_at', { referencedTable: 'mensajes_reserva', ascending: true })

  if (error) throw error

  const conversaciones = (data ?? []) as unknown as ConversacionReserva[]
  const ultimo = (c: ConversacionReserva) =>
    c.mensajes_reserva[c.mensajes_reserva.length - 1]?.created_at ?? c.created_at

  return conversaciones.sort((a, b) => ultimo(b).localeCompare(ultimo(a)))
}

/**
 * Una conversación con todos sus mensajes en orden cronológico
 */
export async function service_rutas_getConversacion(
  reserva_id: string
): Promise<ConversacionReserva | null> {
  const { data, error } = await supabase
    .from('reservas')
    .select(SELECT_CONVERSACION)
    .eq('id', reserva_id)
    .order('created_at', { referencedTable: 'mensajes_reserva', ascending: true })
    .maybeSingle()

  if (error) throw error
  return (data as unknown as ConversacionReserva) ?? null
}
