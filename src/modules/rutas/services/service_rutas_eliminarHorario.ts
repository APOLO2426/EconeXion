import { supabase } from '../../../../utils/supabase'

export async function service_rutas_eliminarHorario(horario_id: string): Promise<void> {
  const { error } = await supabase
    .from('horarios_comprador')
    .delete()
    .eq('id', horario_id)

  if (error) throw error
}
