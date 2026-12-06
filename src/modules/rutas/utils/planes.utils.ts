import type { PlanSuscripcion } from '../types'

// Sin suscripción activa el comprador usa el plan Free (mismo criterio que useSuscripcionPlan)
export const CODIGO_PLAN_FREE = 'free'

export function textoPrecioPlan(plan: PlanSuscripcion): string {
  return plan.precio_mensual_bs > 0 ? `Bs ${plan.precio_mensual_bs.toFixed(0)}` : 'Gratis'
}

export function textoPuntosPlan(plan: PlanSuscripcion): string {
  const max = plan.max_puntos_por_ruta
  return max == null ? 'Puntos ilimitados por ruta' : `Hasta ${max} puntos por ruta`
}

export function textoRutasPlan(plan: PlanSuscripcion): string {
  const max = plan.max_rutas_por_semana
  return max == null ? 'Rutas ilimitadas cada semana' : `${max} ruta${max !== 1 ? 's' : ''} por semana`
}

export function textoCategoriasPlan(plan: PlanSuscripcion): string {
  if (plan.todas_categorias || plan.categorias.length === 0) return 'Todos los materiales'
  return `Solo ${plan.categorias.map((c) => c.nombre).join(' y ')}`
}

export function textoUsoRutas(plan: PlanSuscripcion, rutasUsadas: number): string | null {
  const max = plan.max_rutas_por_semana
  if (max == null) return null
  return `Usaste ${Math.min(rutasUsadas, max)} de ${max} rutas esta semana`
}

export function idPlanActual(planes: PlanSuscripcion[], planIdSuscripcion?: string | null): string | null {
  if (planIdSuscripcion) return planIdSuscripcion
  return planes.find((p) => p.codigo === CODIGO_PLAN_FREE)?.id ?? null
}

export function formatearFechaFinPlan(fechaFin: string): string {
  return new Date(fechaFin).toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' })
}
