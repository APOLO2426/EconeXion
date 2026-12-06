import { supabase } from '../../../../utils/supabase'
import type { Publicacion } from '../types'

export async function service_subastas_getActivas(categoria_id?: string): Promise<Publicacion[]> {
  let query = supabase
    .from('publicaciones')
    .select('*, categorias(id, nombre, tipo_venta, descripcion, icono_url), profiles(id, nombre, apellido, username, foto_perfil)')
    .eq('tipo_venta', 'subasta')
    .in('estado', ['disponible', 'en_curso'])
    .order('fecha_cierre_subasta', { ascending: true })

  if (categoria_id) {
    query = query.eq('categoria_id', categoria_id)
  }

  const { data, error } = await query
  if (error) throw error
  return data as Publicacion[]
}
