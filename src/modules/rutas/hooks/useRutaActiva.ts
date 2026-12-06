import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { service_rutas_completarParada, service_rutas_completarRuta } from '../services/service_rutas_completarParada'
import { service_rutas_confirmarHorario, service_rutas_rechazarHorario } from '../services/service_rutas_confirmarHorario'
import { service_rutas_getRutaActiva } from '../services/service_rutas_getRutaActiva'
import { service_rutas_cancelarRuta, service_rutas_iniciarRuta } from '../services/service_rutas_iniciarRuta'

export function useRutaActiva(comprador_id: string) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['rutas', 'activa', comprador_id],
    queryFn: () => service_rutas_getRutaActiva(comprador_id),
    enabled: !!comprador_id,
    refetchInterval: 10_000,
  })

  const confirmarHorario = useMutation({
    mutationFn: ({ reserva_id, franja }: { reserva_id: string; franja: string }) =>
      service_rutas_confirmarHorario(reserva_id, franja),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  const rechazarHorario = useMutation({
    mutationFn: (reserva_id: string) => service_rutas_rechazarHorario(reserva_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  const completarParada = useMutation({
    mutationFn: ({
      parada_id, reserva_id, cantidad_real,
    }: { parada_id: string; reserva_id: string; cantidad_real: number }) =>
      service_rutas_completarParada(parada_id, reserva_id, cantidad_real),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  const completarRuta = useMutation({
    mutationFn: (ruta_id: string) => service_rutas_completarRuta(ruta_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  const iniciarRuta = useMutation({
    mutationFn: (ruta_id: string) => service_rutas_iniciarRuta(ruta_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  const cancelarRuta = useMutation({
    mutationFn: (ruta_id: string) => service_rutas_cancelarRuta(ruta_id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] }),
  })

  return {
    query,
    confirmarHorario,
    rechazarHorario,
    completarParada,
    completarRuta,
    iniciarRuta,
    cancelarRuta,
  }
}
