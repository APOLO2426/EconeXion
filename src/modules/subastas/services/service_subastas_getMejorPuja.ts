import { supabase } from '../../../../utils/supabase'

export async function service_subastas_getMejorPuja(publicacion_id: string): Promise<number | null> {
  const { data, error } = await supabase
    .from('pujas')
    .select('monto_ofertado')
    .eq('publicacion_id', publicacion_id)
    .order('monto_ofertado', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data?.monto_ofertado ?? null
}
