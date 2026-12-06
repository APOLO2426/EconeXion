import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  service_rutas_confirmarHorario,
  service_rutas_rechazarHorario,
} from '../services/service_rutas_confirmarHorario'
import {
  service_rutas_getConversacion,
  service_rutas_getConversaciones,
} from '../services/service_rutas_getConversaciones'
import { useChatLeidos } from '../store/chatLeidos.store'
import type { ConversacionReserva } from '../types'

const CLAVE_BANDEJA = ['rutas', 'bandeja']

/** Fecha del último mensaje de la conversación */
export function ultimoMensaje(c: ConversacionReserva) {
  return c.mensajes_reserva[c.mensajes_reserva.length - 1]
}

/** El vendedor aún debe aceptar o rechazar los horarios */
export function requiereRespuesta(c: ConversacionReserva, usuario_id: string) {
  return c.estado === 'pendiente_horario' && c.publicaciones.vendedor_id === usuario_id
}

/** Hay mensajes de la otra persona posteriores a lo último visto en este dispositivo */
export function tieneNoLeidos(
  c: ConversacionReserva,
  usuario_id: string,
  vistos: Record<string, string>
) {
  const ultimo = ultimoMensaje(c)
  if (!ultimo || ultimo.autor_id === usuario_id) return false
  const visto = vistos[c.id]
  return !visto || ultimo.created_at > visto
}

/**
 * Bandeja de mensajes (comprador y vendedor). No es tiempo real: se refresca cada 30 s y al volver a la pantalla.
 */
export function useConversaciones(usuario_id: string) {
  const vistos = useChatLeidos((s) => s.vistos)

  const query = useQuery({
    queryKey: [...CLAVE_BANDEJA, usuario_id],
    queryFn: service_rutas_getConversaciones,
    enabled: !!usuario_id,
    refetchInterval: 30_000,
  })

  const conversaciones = query.data ?? []
  const pendientes = conversaciones.filter(
    (c) => requiereRespuesta(c, usuario_id) || tieneNoLeidos(c, usuario_id, vistos)
  ).length

  return { query, conversaciones, pendientes, vistos }
}

/**
 * Una conversación + las respuestas del vendedor al horario (aceptar / rechazar sin penalización)
 */
export function useConversacion(reserva_id: string) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['rutas', 'conversacion', reserva_id],
    queryFn: () => service_rutas_getConversacion(reserva_id),
    enabled: !!reserva_id,
    refetchInterval: 30_000,
  })

  const invalidar = () => {
    qc.invalidateQueries({ queryKey: ['rutas', 'conversacion', reserva_id] })
    qc.invalidateQueries({ queryKey: CLAVE_BANDEJA })
    qc.invalidateQueries({ queryKey: ['rutas', 'puntos'] })
  }

  const aceptar = useMutation({
    mutationFn: (franja: string) => service_rutas_confirmarHorario(reserva_id, franja),
    onSuccess: invalidar,
  })

  const rechazar = useMutation({
    mutationFn: () => service_rutas_rechazarHorario(reserva_id),
    onSuccess: invalidar,
  })

  return { query, aceptar, rechazar }
}
