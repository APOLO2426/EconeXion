import { supabase } from '../../../../utils/supabase'

export interface SuscripcionConPlan {
  id: string
  plan_id: string
  estado: string
  fecha_fin: string | null
  planes_suscripcion: {
    codigo: string
    nombre: string
    max_puntos_por_ruta: number | null
    max_rutas_por_semana: number | null
    todas_categorias: boolean
  }
}

export async function service_rutas_getSuscripcionActiva(
  comprador_id: string
): Promise<SuscripcionConPlan | null> {
  const { data, error } = await supabase
    .from('suscripciones_comprador')
    .select(`
      id, plan_id, estado, fecha_fin,
      planes_suscripcion ( codigo, nombre, max_puntos_por_ruta, max_rutas_por_semana, todas_categorias )
    `)
    .eq('comprador_id', comprador_id)
    .eq('estado', 'activa')
    .maybeSingle()

  if (error) throw error
  return data as SuscripcionConPlan | null
}
