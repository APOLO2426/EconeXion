import { supabase } from '../../../../utils/supabase'
import type { Publicacion, EstadoPublicacion } from '../types'

export async function service_subastas_getHistorialVendedor(
  vendedor_id: string,
  estado?: EstadoPublicacion,
  desde?: string,
  hasta?: string
): Promise<Publicacion[]> {
  let query = supabase
    .from('publicaciones')
    .select('*, categorias(id, nombre)')
    .eq('tipo_venta', 'subasta')
    .eq('vendedor_id', vendedor_id)
    .order('created_at', { ascending: false })

  if (estado) query = query.eq('estado', estado)
  if (desde) query = query.gte('created_at', desde)
  if (hasta) query = query.lte('created_at', hasta)

  const { data, error } = await query
  if (error) throw error
  return data as Publicacion[]
}
