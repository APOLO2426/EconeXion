import { supabase } from '../../../../utils/supabase'

export async function service_rutas_completarParada(
  parada_id: string,
  reserva_id: string,
  cantidad_real: number
): Promise<void> {
  // Marcar parada como completada
  const { error: paradaError } = await supabase
    .from('ruta_paradas')
    .update({
      completada: true,
      hora_llegada_real: new Date().toISOString(),
    })
    .eq('id', parada_id)

  if (paradaError) throw paradaError

  // Actualizar reserva con cantidad real y estado completado
  const { error: reservaError } = await supabase
    .from('reservas')
    .update({
      estado: 'completado',
      cantidad_real_entregada: cantidad_real,
      completado_at: new Date().toISOString(),
    })
    .eq('id', reserva_id)

  if (reservaError) throw reservaError
}

export async function service_rutas_completarRuta(ruta_id: string): Promise<void> {
  const { error } = await supabase
    .from('rutas')
    .update({ estado: 'completada' })
    .eq('id', ruta_id)
  if (error) throw error
}
