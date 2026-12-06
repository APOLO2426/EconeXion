import { supabase } from '../../../../utils/supabase'
import { planSuscripcionSchema, type PlanSuscripcion } from '../types'

interface PlanFila {
  plan_categorias_permitidas: { categorias: { id: string; nombre: string } | null }[] | null
  [campo: string]: unknown
}

// Planes activos (RLS planes_select_all) con sus categorías permitidas, del más barato al más caro
export async function service_rutas_getPlanes(): Promise<PlanSuscripcion[]> {
  const { data, error } = await supabase
    .from('planes_suscripcion')
    .select(`
      id, codigo, nombre, precio_mensual_bs, max_puntos_por_ruta, max_rutas_por_semana, todas_categorias,
      plan_categorias_permitidas ( categorias ( id, nombre ) )
    `)
    .eq('activo', true)
    .order('precio_mensual_bs')

  if (error) throw error

  return ((data ?? []) as unknown as PlanFila[]).map(({ plan_categorias_permitidas, ...plan }) =>
    planSuscripcionSchema.parse({
      ...plan,
      categorias: (plan_categorias_permitidas ?? [])
        .map((pc) => pc.categorias)
        .filter((c): c is { id: string; nombre: string } => !!c),
    })
  )
}
