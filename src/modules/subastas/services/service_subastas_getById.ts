import { supabase } from '../../../../utils/supabase'
import type { Publicacion } from '../types'

export async function service_subastas_getById(id: string): Promise<Publicacion> {
  const { data, error } = await supabase
    .from('publicaciones')
    .select('*, categorias(id, nombre, tipo_venta, descripcion, icono_url), profiles(id, nombre, apellido, username, celular, foto_perfil)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Publicacion
}
