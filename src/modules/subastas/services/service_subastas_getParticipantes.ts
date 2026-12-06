import { supabase } from '../../../../utils/supabase'
import type { ParticipanteSubasta } from '../types'

interface PujaConPerfil {
  comprador_id: string
  monto_ofertado: number
  created_at: string
  profiles: {
    username: string
    nombre: string
    apellido: string
    foto_perfil: string | null
  } | null
}

/**
 * Participantes de una subasta: una fila por comprador con su cantidad de pujas
 * y su último monto. Ordenados por monto descendente (el primero es el líder).
 */
export async function service_subastas_getParticipantes(
  publicacion_id: string
): Promise<ParticipanteSubasta[]> {
  const { data, error } = await supabase
    .from('pujas')
    .select('comprador_id, monto_ofertado, created_at, profiles(username, nombre, apellido, foto_perfil)')
    .eq('publicacion_id', publicacion_id)
    .order('created_at', { ascending: true })

  if (error) throw error

  const porComprador = new Map<string, ParticipanteSubasta>()
  for (const puja of (data ?? []) as unknown as PujaConPerfil[]) {
    const previo = porComprador.get(puja.comprador_id)
    const monto = Number(puja.monto_ofertado)
    porComprador.set(puja.comprador_id, {
      comprador_id: puja.comprador_id,
      username: puja.profiles?.username ?? 'usuario',
      nombre: puja.profiles?.nombre ?? '',
      apellido: puja.profiles?.apellido ?? '',
      foto_perfil: puja.profiles?.foto_perfil ?? null,
      total_pujas: (previo?.total_pujas ?? 0) + 1,
      ultimo_monto: Math.max(previo?.ultimo_monto ?? 0, monto),
      ultima_puja_at: puja.created_at,
    })
  }

  return [...porComprador.values()].sort((a, b) => b.ultimo_monto - a.ultimo_monto)
}
