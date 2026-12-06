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

// Bolivia no tiene horario de verano: siempre UTC-4
const OFFSET_BOLIVIA_MS = 4 * 60 * 60 * 1000

/**
 * Categorías que exigen fecha de vencimiento (y su foto).
 * Hoy solo "Alimentos". Si se agregan más, ampliar esta lista
 * o mover el dato a una columna de `categorias`.
 */
const CATEGORIAS_CON_VENCIMIENTO = ['alimento']

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function categoriaRequiereVencimiento(categoria?: { nombre: string } | null): boolean {
  if (!categoria) return false
  const nombre = normalizar(categoria.nombre)
  return CATEGORIAS_CON_VENCIMIENTO.some((c) => nombre.includes(c))
}

/**
 * Verifica que el string sea una fecha real en formato AAAA-MM-DD.
 */
export function esFechaISOValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false
  const d = new Date(`${fecha}T00:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().startsWith(fecha)
}

/**
 * Fecha mínima de vencimiento (AAAA-MM-DD, hora Bolivia):
 * día de inicio de la subasta + 1 mes. Sin franja se toma hoy como referencia.
 */
export function fechaMinVencimiento(franja?: FranjaHoraria): string {
  const inicio = franja ? calcularProximoInicio(franja) : new Date()
  const local = new Date(inicio.getTime() - OFFSET_BOLIVIA_MS)
  local.setUTCMonth(local.getUTCMonth() + 1)
  return local.toISOString().split('T')[0]
}

/**
 * El producto no puede vencer dentro del mes siguiente al inicio de la subasta.
 * No hay límite máximo (puede vencer el próximo año).
 */
export function esFechaVencimientoValida(fecha: string, franja?: FranjaHoraria): boolean {
  if (!esFechaISOValida(fecha)) return false
  // Comparación lexicográfica válida para AAAA-MM-DD
  return fecha >= fechaMinVencimiento(franja)
}

/**
 * Texto descriptivo de la franja para mostrar al usuario
 */
export function textoFranja(franja: FranjaHoraria): string {
  return franja === 'manana' ? 'Mañana (09:00)' : 'Noche (19:00)'
}

export type EstadoHistorial = 'programada' | 'en_curso' | 'completada' | 'expirada' | 'cerrada'

export const ESTADOS_HISTORIAL: { key: EstadoHistorial; label: string }[] = [
  { key: 'programada', label: 'Pendientes' },
  { key: 'en_curso', label: 'En curso' },
  { key: 'completada', label: 'Completadas' },
  { key: 'expirada', label: 'Expiradas' },
  { key: 'cerrada', label: 'Cerradas' },
]

/**
 * Estado visible en el historial. Combina el estado de BD con la fecha de cierre,
 * porque el estado en BD puede quedar desactualizado si nadie procesó el cierre.
 * - `agotado` en una subasta = completada (el trigger de stock lo pone al cerrar con ganador).
 * - `cerrada` = el tiempo terminó pero el cierre aún no se registró.
 */
export function estadoHistorialSubasta(pub: {
  estado: string
  fecha_cierre_subasta: string | null
}): EstadoHistorial {
  if (pub.estado === 'completado' || pub.estado === 'agotado') return 'completada'
  if (pub.estado === 'expirado') return 'expirada'
  if (pub.estado === 'finalizado') return 'cerrada'
  if (!pub.fecha_cierre_subasta) return 'programada'

  const cierre = new Date(pub.fecha_cierre_subasta).getTime()
  const inicio = cierre - 10 * 60 * 1000
  const ahora = Date.now()
  if (ahora < inicio) return 'programada'
  if (ahora < cierre) return 'en_curso'
  return 'cerrada'
}

/**
 * Determina si una subasta está activa en este momento
 */
export function subastaActiva(pub: { fecha_cierre_subasta: string | null; estado: string }): boolean {
  if (pub.estado !== 'en_curso') return false
  if (!pub.fecha_cierre_subasta) return false
  return new Date(pub.fecha_cierre_subasta) > new Date()
}
