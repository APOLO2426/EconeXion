import { supabase } from '../../../../utils/supabase'
import type { PublicacionRuta } from '../types'

interface PublicarMaterialParams {
  vendedor_id: string
  punto_vendedor_id: string
  categoria_id: string
  titulo: string
  descripcion?: string
  imagen_url: string
  unidad_medida: string
  cantidad_total: number
  precio: number
}

export async function service_rutas_publicarMaterial(
  params: PublicarMaterialParams
): Promise<PublicacionRuta> {
  const { data, error } = await supabase
    .from('publicaciones')
    .insert({
      vendedor_id: params.vendedor_id,
      punto_vendedor_id: params.punto_vendedor_id,
      categoria_id: params.categoria_id,
      tipo_venta: 'ruta',
      titulo: params.titulo,
      descripcion: params.descripcion ?? null,
      imagenes: [params.imagen_url],
      unidad_medida: params.unidad_medida,
      cantidad_total: params.cantidad_total,
      cantidad_disponible: params.cantidad_total,
      precio: params.precio,
      estado: 'disponible',
    })
    .select()
    .single()

  if (error) throw error
  return data as PublicacionRuta
}
