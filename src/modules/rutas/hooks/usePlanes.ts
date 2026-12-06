import { useQuery } from '@tanstack/react-query'
import { service_rutas_getPlanes } from '../services/service_rutas_getPlanes'
import { idPlanActual } from '../utils/planes.utils'
import { useSuscripcionPlan } from './useSuscripcionPlan'

// Planes disponibles + cuál tiene hoy el comprador
export function usePlanes(comprador_id: string) {
  const planes = useQuery({
    queryKey: ['rutas', 'planes'],
    queryFn: service_rutas_getPlanes,
    staleTime: 1000 * 60 * 10,
  })
  const suscripcion = useSuscripcionPlan(comprador_id)

  const lista = planes.data ?? []

  return {
    planes: lista,
    planActualId: idPlanActual(lista, suscripcion.suscripcion?.plan_id),
    fechaFin: suscripcion.suscripcion?.fecha_fin ?? null,
    rutasUsadas: suscripcion.rutasUsadas,
    isLoading: planes.isLoading || suscripcion.isLoading,
    isError: planes.isError,
    isRefetching: planes.isRefetching,
    refetch: planes.refetch,
  }
}
