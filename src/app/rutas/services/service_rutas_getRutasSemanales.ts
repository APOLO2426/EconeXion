import { supabase } from '../../../../utils/supabase'

/**
 * Cuenta rutas creadas por el comprador en la semana actual (desde el lunes)
 */
export async function service_rutas_getRutasSemanales(
  comprador_id: string
): Promise<number> {
  // Calcular inicio de semana (lunes a las 00:00)
  const hoy = new Date()
  const dia = hoy.getDay() // 0=dom
  const diasDesde = dia === 0 ? 6 : dia - 1
  const lunes = new Date(hoy)
  lunes.setDate(hoy.getDate() - diasDesde)
  lunes.setHours(0, 0, 0, 0)

  const { count, error } = await supabase
    .from('rutas')
    .select('id', { count: 'exact', head: true })
    .eq('comprador_id', comprador_id)
    .gte('created_at', lunes.toISOString())

  if (error) throw error
  return count ?? 0
}
