import { supabase } from '../../../../utils/supabase'
import type { Publicacion } from '../types'
import { calcularEstadoSubasta } from '../utils'

export async function service_subastas_getActivas(categoria_id?: string): Promise<Publicacion[]> {
  let query = supabase
    .from('publicaciones')
    .select('*, categorias(id, nombre, tipo_venta, descripcion, icono_url), profiles(id, nombre, apellido, username, foto_perfil)')
    .eq('tipo_venta', 'subasta')
    .eq('estado', 'disponible') // Solo disponibles, el estado calculado determinará si está en curso
    .order('fecha_cierre_subasta', { ascending: true })

  if (categoria_id) {
    query = query.eq('categoria_id', categoria_id)
  }

  const { data, error } = await query
  if (error) throw error
  
  // Filtrar solo las que realmente están en curso o disponibles según cálculo
  const subastas = data as Publicacion[]
  return subastas.filter((subasta) => {
    const estadoCalculado = calcularEstadoSubasta(subasta)
    return estadoCalculado === 'en_curso' || estadoCalculado === 'disponible'
  })
}
