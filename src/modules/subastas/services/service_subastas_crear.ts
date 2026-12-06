import { supabase } from '../../../../utils/supabase'
import type { FranjaHoraria, Publicacion } from '../types'
import { calcularFechaCierre, calcularProximoInicio } from '../utils/subastas.utils'

interface CrearSubastaParams {
  vendedor_id: string
  punto_vendedor_id: string
  categoria_id: string
  titulo: string
  descripcion?: string
  imagenes: string[]
  unidad_medida: string
  cantidad_total: number
  precio: number
  fecha_vencimiento: string | null
  franja: FranjaHoraria
}

export async function service_subastas_crear(params: CrearSubastaParams): Promise<Publicacion> {
  const fechaInicio = calcularProximoInicio(params.franja)
  const fechaCierre = calcularFechaCierre(fechaInicio)

  const { data, error } = await supabase
    .from('publicaciones')
    .insert({
      vendedor_id: params.vendedor_id,
      punto_vendedor_id: params.punto_vendedor_id,
      categoria_id: params.categoria_id,
      tipo_venta: 'subasta',
      titulo: params.titulo,
      descripcion: params.descripcion ?? null,
      imagenes: params.imagenes,
      unidad_medida: params.unidad_medida,
      cantidad_total: params.cantidad_total,
      cantidad_disponible: params.cantidad_total,
      precio: params.precio,
      fecha_vencimiento: params.fecha_vencimiento,
      fecha_cierre_subasta: fechaCierre.toISOString(),
      estado: 'disponible',
    })
    .select()
    .single()

  if (error) throw error
  return data as Publicacion
}
