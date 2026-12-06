import type { FranjaHoraria } from '../types';

export const INCREMENTO_PUJA = 0.5 // Bs

// Franjas horarias en Bolivia (GMT-4)
// Mañana: 09:00 - 11:00 BOT = 13:00 - 15:00 UTC
// Noche:  19:00 - 23:00 BOT = 23:00 - 03:00 UTC
const FRANJAS: Record<FranjaHoraria, { horaInicioBOT: number; minutoInicio: number }> = {
  manana: { horaInicioBOT: 9, minutoInicio: 0 },
  noche: { horaInicioBOT: 19, minutoInicio: 0 },
}

/**
 * Calcula la fecha de inicio de la próxima apertura de una franja
 * en hora UTC, dado que Bolivia es UTC-4.
 */
export function calcularProximoInicio(franja: FranjaHoraria): Date {
  const ahora = new Date()
  const horaBot = FRANJAS[franja].horaInicioBOT
  // Offset Bolivia: UTC-4 → horaUTC = horaBot + 4
  const horaUTC = horaBot + 4

  const candidato = new Date(ahora)
  candidato.setUTCHours(horaUTC, 0, 0, 0)

  // Si ya pasó hoy, programar para mañana
  if (candidato <= ahora) {
    candidato.setUTCDate(candidato.getUTCDate() + 1)
  }

  return candidato
}

/**
 * Calcula el fecha_cierre_subasta = fecha_inicio + 10 minutos
 */
export function calcularFechaCierre(fechaInicio: Date): Date {
  return new Date(fechaInicio.getTime() + 10 * 60 * 1000)
}

/**
 * Devuelve segundos restantes hasta fecha dada. Mínimo 0.
 */
export function segundosRestantes(fecha: string | Date): number {
  const diff = new Date(fecha).getTime() - Date.now()
  return Math.max(0, Math.floor(diff / 1000))
}

/**
 * Formatea segundos como MM:SS
 */
export function formatearTiempo(segundos: number): string {
  const m = Math.floor(segundos / 60)
  const s = segundos % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * Formatea fecha ISO a string legible en español (hora Bolivia)
 */
export function formatearFechaSubasta(iso: string): string {
  const fecha = new Date(iso)
  return fecha.toLocaleString('es-BO', {
    timeZone: 'America/La_Paz',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Calcula fecha mínima de vencimiento: hoy + 1 mes
 */
export function fechaMinVencimiento(): string {
  const d = new Date()
  d.setMonth(d.getMonth() + 1)
  return d.toISOString().split('T')[0]
}

/**
 * Verifica que la fecha de vencimiento sea al menos 1 mes desde hoy.
 * No hay límite máximo.
 */
export function esFechaVencimientoValida(fecha: string): boolean {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const min = new Date(hoy)
  min.setMonth(min.getMonth() + 1)
  const fVenc = new Date(fecha)
  return fVenc >= min
}

/**
 * Texto descriptivo de la franja para mostrar al usuario
 */
export function textoFranja(franja: FranjaHoraria): string {
  return franja === 'manana' ? 'Mañana (09:00)' : 'Noche (19:00)'
}

/**
 * Determina si una subasta está activa en este momento
 */
export function subastaActiva(pub: { fecha_cierre_subasta: string | null; estado: string }): boolean {
  if (pub.estado !== 'en_curso') return false
  if (!pub.fecha_cierre_subasta) return false
  return new Date(pub.fecha_cierre_subasta) > new Date()
}
