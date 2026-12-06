import { supabase } from '../../../../utils/supabase'
import type { Categoria } from '../types'

export async function service_subastas_getCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase
    .from('categorias')
    .select('*')
    .eq('tipo_venta', 'subasta')
    .order('nombre')
  if (error) throw error
  return data as Categoria[]
}
