import { supabase } from '../../../../utils/supabase'

/**
 * Cierra una subasta:
 * - Si hay pujas: marca la mejor como ganadora, crea reserva, estado = 'completado'
 * - Si no: estado = 'expirado'
 * Se llama desde el cliente cuando el timer llega a 0.
 */
export async function service_subastas_cerrar(
  publicacion_id: string,
  precio_base: number
): Promise<{ ganador_id: string | null; monto: number | null }> {
  // 1. Obtener la mejor puja
  const { data: mejorPuja } = await supabase
    .from('pujas')
    .select('id, comprador_id, monto_ofertado')
    .eq('publicacion_id', publicacion_id)
    .order('monto_ofertado', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!mejorPuja) {
    // Sin postores → expirado
    await supabase
      .from('publicaciones')
      .update({ estado: 'expirado' })
      .eq('id', publicacion_id)
    return { ganador_id: null, monto: null }
  }

  // 2. Marcar puja como ganadora
  await supabase
    .from('pujas')
    .update({ es_ganadora: true })
    .eq('id', mejorPuja.id)

  // 3. Actualizar publicación a completado
  await supabase
    .from('publicaciones')
    .update({ estado: 'completado', cantidad_disponible: 0 })
    .eq('id', publicacion_id)

  // 4. Crear reserva
  const expira = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  await supabase.from('reservas').insert({
    comprador_id: mejorPuja.comprador_id,
    publicacion_id,
    origen_reserva: 'subasta_ganada',
    cantidad_reservada: 1,
    precio_total_estimado: mejorPuja.monto_ofertado,
    fecha_recojo_estimada: new Date().toISOString().split('T')[0],
    estado: 'reservado',
    expira_at: expira,
  })

  return { ganador_id: mejorPuja.comprador_id, monto: mejorPuja.monto_ofertado }
}
