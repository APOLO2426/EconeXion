import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { service_rutas_crearHorarios } from '../services/service_rutas_crearHorarios'
import { service_rutas_eliminarHorario } from '../services/service_rutas_eliminarHorario'
import { service_rutas_getHorariosComprador } from '../services/service_rutas_getHorariosComprador'
import type { CrearHorarioForm } from '../types'

export function useHorariosComprador(comprador_id: string) {
  const qc = useQueryClient()
  const queryKey = ['rutas', 'horarios', comprador_id]

  const query = useQuery({
    queryKey,
    queryFn: () => service_rutas_getHorariosComprador(comprador_id),
    enabled: !!comprador_id,
  })

  const crear = useMutation({
    mutationFn: (values: CrearHorarioForm) =>
      service_rutas_crearHorarios(comprador_id, values.dias, values.hora_inicio, values.hora_fin),
    onSuccess: () => qc.invalidateQueries({ queryKey }),
  })

  const eliminar = useMutation({
    mutationFn: (horario_id: string) => service_rutas_eliminarHorario(horario_id),
    onSuccess: () => qc.invalidateQueries({ queryKey }),
  })

  return { query, crear, eliminar }
}
