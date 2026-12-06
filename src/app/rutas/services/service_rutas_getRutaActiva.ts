import { supabase } from '../../../../utils/supabase'
import type { Ruta, RutaParada } from '../types'

export async function service_rutas_getRutaActiva(comprador_id: string): Promise<{
  ruta: Ruta
  paradas: RutaParada[]
} | null> {
  const { data: ruta, error: rutaError } = await supabase
    .from('rutas')
    .select('*')
    .eq('comprador_id', comprador_id)
    .eq('estado', 'activa')
    .maybeSingle()

  if (rutaError) throw rutaError
  if (!ruta) return null

  const { data: paradas, error: paradasError } = await supabase
    .from('ruta_paradas')
    .select(`
      *,
      reservas (
        *, publicaciones ( id, titulo, imagenes, unidad_medida, precio,
          puntos_vendedor ( id, alias, zona_referencia, direccion_textual, latitud, longitud )
        )
      )
    `)
    .eq('ruta_id', ruta.id)
    .order('orden_visita')

  if (paradasError) throw paradasError

  return { ruta: ruta as Ruta, paradas: paradas as RutaParada[] }
}
