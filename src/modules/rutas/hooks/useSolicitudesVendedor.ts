import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  service_rutas_confirmarHorario,
  service_rutas_rechazarHorario,
} from '../services/service_rutas_confirmarHorario'
import { service_rutas_getSolicitudesVendedor } from '../services/service_rutas_getSolicitudesVendedor'

export function useSolicitudesVendedor(vendedor_id: string, habilitado = true) {
  const qc = useQueryClient()
  const queryKey = ['rutas', 'solicitudes', vendedor_id]

  const query = useQuery({
    queryKey,
    queryFn: () => service_rutas_getSolicitudesVendedor(vendedor_id),
    enabled: !!vendedor_id && habilitado,
    refetchInterval: 15_000,
  })

  const invalidar = () => {
    qc.invalidateQueries({ queryKey })
    qc.invalidateQueries({ queryKey: ['rutas', 'puntos'] })
  }

  const confirmar = useMutation({
    mutationFn: ({ reserva_id, franja }: { reserva_id: string; franja: string }) =>
      service_rutas_confirmarHorario(reserva_id, franja),
    onSuccess: invalidar,
  })

  const rechazar = useMutation({
    mutationFn: (reserva_id: string) => service_rutas_rechazarHorario(reserva_id),
    onSuccess: invalidar,
  })

  return { query, confirmar, rechazar }
}
