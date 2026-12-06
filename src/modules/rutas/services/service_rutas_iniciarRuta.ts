import { supabase } from '../../../../utils/supabase'

/**
 * RF-23: pasa a `en_ruta` todas las reservas con horario confirmado de la ruta
 */
export async function service_rutas_iniciarRuta(ruta_id: string): Promise<void> {
  const { error } = await supabase
    .from('reservas')
    .update({ estado: 'en_ruta' })
    .eq('ruta_id', ruta_id)
    .eq('estado', 'reservado')

  if (error) throw error
}

/**
 * Cierra una ruta sin paradas vigentes (todas canceladas) para poder generar otra
 */
export async function service_rutas_cancelarRuta(ruta_id: string): Promise<void> {
  const { error } = await supabase
    .from('rutas')
    .update({ estado: 'cancelada' })
    .eq('id', ruta_id)

  if (error) throw error
}
