import { supabase } from '../../../../utils/supabase'
import { INCREMENTO_PUJA } from '../utils/subastas.utils'
import type { Puja } from '../types'

export async function service_subastas_pujar(
  publicacion_id: string,
  comprador_id: string,
  precio_base: number
): Promise<Puja> {
  // Obtener mejor puja actual
  const { data: mejorPuja } = await supabase
    .from('pujas')
    .select('monto_ofertado')
    .eq('publicacion_id', publicacion_id)
    .order('monto_ofertado', { ascending: false })
    .limit(1)
    .maybeSingle()

  const montoActual = mejorPuja?.monto_ofertado ?? null
  const nuevoPuja =
    montoActual !== null
      ? Number((montoActual + INCREMENTO_PUJA).toFixed(2))
      : precio_base

  const { data, error } = await supabase
    .from('pujas')
    .insert({ publicacion_id, comprador_id, monto_ofertado: nuevoPuja })
    .select()
    .single()

  if (error) throw error
  return data as Puja
}
