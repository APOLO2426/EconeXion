import { supabase } from '../../../../utils/supabase'

export async function service_rutas_confirmarHorario(
  reserva_id: string,
  franja_horaria_texto: string
): Promise<void> {
  const { error } = await supabase
    .from('reservas')
    .update({
      estado: 'reservado',
      franja_horaria_texto,
    })
    .eq('id', reserva_id)
  if (error) throw error
}

export async function service_rutas_rechazarHorario(
  reserva_id: string
): Promise<void> {
  const { error } = await supabase
    .from('reservas')
    .update({
      estado: 'cancelado',
      rechazado_por_vendedor: true,
    })
    .eq('id', reserva_id)
  if (error) throw error
}
