import type { Publicacion } from '../types'

/**
 * Estados reales del enum en la BD:
 * - disponible: publicación activa
 * - finalizado: cierre explícito
 * - completado: entrega realizada
 * - agotado: sin stock
 * - etc.
 *
 * Estados derivados (calculados):
 * - en_curso: disponible Y fecha_cierre_subasta > NOW()
 * - expirado: disponible Y fecha_cierre_subasta < NOW()
 */

const DURACION_SUBASTA_MS = 10 * 60 * 1000

export type EstadoSubastaCalculado =
  | 'disponible' // Pendiente: aún no llega su franja horaria (inicio = cierre - 10 min)
  | 'en_curso' // Subasta activa (antes del cierre)
  | 'finalizado' // Cierre explícito por el vendedor
  | 'expirado' // Fecha de cierre superada
  | 'completado' // Entrega realizada
  | 'agotado' // Sin stock
  | 'cancelado' // Cancelada por alguna razón

/**
 * Calcula el estado actual de una subasta basándose en:
 * - El estado almacenado en BD
 * - La fecha de cierre de la subasta
 * - La cantidad disponible
 */
export function calcularEstadoSubasta(
  subasta: Publicacion
): EstadoSubastaCalculado {
  const { estado, fecha_cierre_subasta, cantidad_disponible } = subasta

  // Estados finales explícitos tienen prioridad
  if (estado === 'finalizado') return 'finalizado'
  if (estado === 'completado') return 'completado'
  if (estado === 'agotado' || cantidad_disponible <= 0) return 'agotado'

  // Si no tiene fecha de cierre, simplemente devolvemos el estado BD
  if (!fecha_cierre_subasta) {
    return estado as EstadoSubastaCalculado
  }

  // La subasta dura 10 min: inicio = cierre - 10 min.
  // Antes del inicio queda pendiente ('disponible'), aunque la BD diga otra cosa.
  if (estado === 'disponible' || estado === 'en_curso') {
    const ahora = Date.now()
    const cierre = new Date(fecha_cierre_subasta).getTime()
    const inicio = cierre - DURACION_SUBASTA_MS
    if (ahora < inicio) return 'disponible'
    if (ahora < cierre) return 'en_curso'
    return 'expirado'
  }

  // Para cualquier otro estado, lo devolvemos tal cual
  return estado as EstadoSubastaCalculado
}

/**
 * Verifica si una subasta acepta pujas en este momento
 */
export function puedeRecibirPujas(subasta: Publicacion): boolean {
  const estadoCalculado = calcularEstadoSubasta(subasta)
  return estadoCalculado === 'en_curso' && subasta.cantidad_disponible > 0
}

/**
 * Obtiene un mensaje descriptivo del estado actual
 */
export function obtenerMensajeEstado(
  subasta: Publicacion
): {
  texto: string
  color: string
} {
  const estado = calcularEstadoSubasta(subasta)

  switch (estado) {
    case 'en_curso':
      return {
        texto: 'Subasta en curso',
        color: '#55d23c',
      }
    case 'disponible':
      return {
        texto: 'Pendiente de inicio',
        color: '#0078aa',
      }
    case 'expirado':
      return {
        texto: 'Subasta finalizada',
        color: '#94a3b8',
      }
    case 'finalizado':
      return {
        texto: 'Finalizada',
        color: '#94a3b8',
      }
    case 'completado':
      return {
        texto: 'Completada',
        color: '#10b981',
      }
    case 'agotado':
      return {
        texto: 'Agotado',
        color: '#ef4444',
      }
    case 'cancelado':
      return {
        texto: 'Cancelada',
        color: '#ef4444',
      }
    default:
      return {
        texto: 'Estado desconocido',
        color: '#64748b',
      }
  }
}

/**
 * Calcula el tiempo restante para el cierre de la subasta
 */
export function calcularTiempoRestante(fecha_cierre: string | null): string {
  if (!fecha_cierre) return 'Sin límite de tiempo'

  const ahora = new Date()
  const cierre = new Date(fecha_cierre)
  const diff = cierre.getTime() - ahora.getTime()

  if (diff <= 0) return 'Finalizada'

  const dias = Math.floor(diff / (1000 * 60 * 60 * 24))
  const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (dias > 0) return `${dias}d ${horas}h`
  if (horas > 0) return `${horas}h ${minutos}m`
  return `${minutos}m`
}
