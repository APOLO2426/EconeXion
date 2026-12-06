import { supabase } from '../../../../utils/supabase'

/**
 * Activa subastas cuyo inicio ya llegó (fecha_cierre_subasta - 10min <= now)
 * y aún no cerraron (fecha_cierre_subasta > now).
 * Cambia estado 'disponible' → 'en_curso'.
 */
export async function service_subastas_activar(): Promise<void> {
  const ahora = new Date().toISOString()
  const en10min = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  const { error } = await supabase
    .from('publicaciones')
    .update({ estado: 'en_curso' })
    .eq('tipo_venta', 'subasta')
    .eq('estado', 'disponible')
    .gt('fecha_cierre_subasta', ahora)
    .lte('fecha_cierre_subasta', en10min)

  if (error) throw error
}
