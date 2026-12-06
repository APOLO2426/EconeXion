import { supabase } from '../../../../utils/supabase'
import type { PuntoVendedorMapa } from '../types'

export async function service_rutas_getPuntosVendedor(
  categoria_id?: string
): Promise<PuntoVendedorMapa[]> {
  let query = supabase
    .from('puntos_vendedor')
    .select(`
      id, vendedor_id, alias, zona_referencia, latitud, longitud, activo,
      profiles!vendedor_id (
        id, nombre, apellido, username, foto_perfil,
        calificacion_vendedor, total_rechazos
      ),
      publicaciones!punto_vendedor_id (
        id, vendedor_id, punto_vendedor_id, categoria_id, titulo,
        descripcion, imagenes, unidad_medida, cantidad_total,
        cantidad_disponible, precio, estado, created_at,
        categorias ( id, nombre )
      )
    `)
    .eq('activo', true)
    // Solo residuos de rutas; las publicaciones de subasta (alimentos, muebles) no van al mapa
    .eq('publicaciones.tipo_venta', 'ruta')

  const { data, error } = await query
  if (error) throw error

  // Filtrar: solo puntos que tengan al menos una publicación tipo ruta activa
  let puntos = (data ?? []) as unknown as PuntoVendedorMapa[]

  puntos = puntos.filter(p =>
    p.publicaciones?.some(pub =>
      pub.estado === 'disponible' || pub.estado === 'reservado_parcial'
    )
  )

  if (categoria_id) {
    puntos = puntos.filter(p =>
      p.publicaciones?.some(pub => pub.categoria_id === categoria_id)
    )
  }

  return puntos as unknown as PuntoVendedorMapa[]
}
