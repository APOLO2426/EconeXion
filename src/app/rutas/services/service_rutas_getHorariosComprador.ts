import { supabase } from '../../../../utils/supabase'
import type { HorarioComprador } from '../types'

export async function service_rutas_getHorariosComprador(
  comprador_id: string
): Promise<HorarioComprador[]> {
  const { data, error } = await supabase
    .from('horarios_comprador')
    .select('*')
    .eq('comprador_id', comprador_id)
    .eq('activo', true)
    .order('dia_semana')
    .order('hora_inicio')
  if (error) throw error
  return data as HorarioComprador[]
}
