import { supabase } from '../../../../utils/supabase'
import type { HorarioComprador } from '../types'

/**
 * Crea la misma franja horaria para varios días de la semana
 */
export async function service_rutas_crearHorarios(
  comprador_id: string,
  dias: number[],
  hora_inicio: string,
  hora_fin: string
): Promise<HorarioComprador[]> {
  const { data, error } = await supabase
    .from('horarios_comprador')
    .insert(
      dias.map(dia_semana => ({
        comprador_id,
        dia_semana,
        hora_inicio,
        hora_fin,
        activo: true,
      }))
    )
    .select()

  if (error) throw error
  return data as HorarioComprador[]
}
