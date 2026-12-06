import { useQuery } from '@tanstack/react-query'
import { service_rutas_getRutasSemanales } from '../services/service_rutas_getRutasSemanales'
import { service_rutas_getSuscripcionActiva } from '../services/service_rutas_getSuscripcionActiva'

export function useSuscripcionPlan(comprador_id: string) {
  const suscripcion = useQuery({
    queryKey: ['rutas', 'suscripcion', comprador_id],
    queryFn: () => service_rutas_getSuscripcionActiva(comprador_id),
    enabled: !!comprador_id,
    staleTime: 1000 * 60 * 5,
  })

  const rutasSemanales = useQuery({
    queryKey: ['rutas', 'semanales', comprador_id],
    queryFn: () => service_rutas_getRutasSemanales(comprador_id),
    enabled: !!comprador_id,
  })

  const plan = suscripcion.data?.planes_suscripcion
  const maxPuntos = plan?.max_puntos_por_ruta ?? 9
  const maxRutas = plan?.max_rutas_por_semana ?? 2
  const rutasUsadas = rutasSemanales.data ?? 0

  return {
    suscripcion: suscripcion.data,
    plan,
    maxPuntos,
    maxRutas,
    rutasUsadas,
    puedeAgregarPunto: (carritoActual: number) =>
      plan?.max_puntos_por_ruta == null || carritoActual < maxPuntos,
    puedeGenerarRuta: () =>
      plan?.max_rutas_por_semana == null || rutasUsadas < maxRutas,
    isLoading: suscripcion.isLoading || rutasSemanales.isLoading,
  }
}
