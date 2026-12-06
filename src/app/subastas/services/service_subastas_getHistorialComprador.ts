import { supabase } from '../../../../utils/supabase'
import type { Publicacion } from '../types'

export async function service_subastas_getHistorialComprador(
  comprador_id: string
): Promise<(Publicacion & { gano: boolean })[]> {
  // Traer pujas del comprador con la publicacion
  const { data, error } = await supabase
    .from('pujas')
    .select('es_ganadora, publicaciones(*, categorias(id, nombre))')
    .eq('comprador_id', comprador_id)
    .order('created_at', { ascending: false })

  if (error) throw error

  // Deduplicar por publicacion (un comprador puede tener varias pujas en la misma)
  const seen = new Set<string>()
  const result: (Publicacion & { gano: boolean })[] = []

  for (const row of data ?? []) {
    const pub = row.publicaciones as unknown as Publicacion
    if (!pub || seen.has(pub.id)) continue
    seen.add(pub.id)
    result.push({ ...pub, gano: row.es_ganadora })
  }

  return result
}
