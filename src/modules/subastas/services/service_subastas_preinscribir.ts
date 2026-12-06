import { supabase } from '../../../../utils/supabase'

export async function service_subastas_preinscribir(
  publicacion_id: string,
  comprador_id: string
): Promise<void> {
  const { error } = await supabase
    .from('subasta_preinscripciones')
    .insert({ publicacion_id, comprador_id })
  if (error) throw error
}

export async function service_subastas_cancelarPreinscripcion(
  publicacion_id: string,
  comprador_id: string
): Promise<void> {
  const { error } = await supabase
    .from('subasta_preinscripciones')
    .delete()
    .eq('publicacion_id', publicacion_id)
    .eq('comprador_id', comprador_id)
  if (error) throw error
}

export async function service_subastas_checkPreinscripcion(
  publicacion_id: string,
  comprador_id: string
): Promise<boolean> {
  const { count, error } = await supabase
    .from('subasta_preinscripciones')
    .select('id', { count: 'exact', head: true })
    .eq('publicacion_id', publicacion_id)
    .eq('comprador_id', comprador_id)
  if (error) throw error
  return (count ?? 0) > 0
}
