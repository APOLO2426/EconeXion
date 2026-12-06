import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { service_subastas_cerrar } from '../services/service_subastas_cerrar'
import { service_subastas_getById } from '../services/service_subastas_getById'
import { service_subastas_getMejorPuja } from '../services/service_subastas_getMejorPuja'
import { service_subastas_getParticipantes } from '../services/service_subastas_getParticipantes'
import { service_subastas_cancelarPreinscripcion, service_subastas_checkPreinscripcion, service_subastas_preinscribir } from '../services/service_subastas_preinscribir'
import { service_subastas_pujar } from '../services/service_subastas_pujar'

export function useSubastaDetalle(id: string, compradorId?: string) {
  const qc = useQueryClient()

  const subasta = useQuery({
    queryKey: ['subastas', 'detalle', id],
    queryFn: () => service_subastas_getById(id),
    enabled: !!id,
    refetchInterval: 5_000,
  })

  const mejorPuja = useQuery({
    queryKey: ['subastas', 'mejor-puja', id],
    queryFn: () => service_subastas_getMejorPuja(id),
    enabled: !!id,
    refetchInterval: 3_000,
  })

  // Vista en vivo: quién pujó y cuántas veces (alimenta la animación +1)
  const participantes = useQuery({
    queryKey: ['subastas', 'participantes', id],
    queryFn: () => service_subastas_getParticipantes(id),
    enabled: !!id,
    refetchInterval: 2_000,
  })

  const preinscrito = useQuery({
    queryKey: ['subastas', 'preinscrito', id, compradorId],
    queryFn: () => service_subastas_checkPreinscripcion(id, compradorId!),
    enabled: !!compradorId,
  })

  const pujar = useMutation({
    mutationFn: () =>
      service_subastas_pujar(id, compradorId!, subasta.data?.precio ?? 0),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subastas', 'mejor-puja', id] })
      qc.invalidateQueries({ queryKey: ['subastas', 'participantes', id] })
    },
  })

  const cerrar = useMutation({
    mutationFn: () => service_subastas_cerrar(id, subasta.data?.precio ?? 0),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subastas', 'detalle', id] })
      qc.invalidateQueries({ queryKey: ['subastas', 'activas'] })
    },
  })

  const preinscribir = useMutation({
    mutationFn: () => service_subastas_preinscribir(id, compradorId!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['subastas', 'preinscrito', id, compradorId] }),
  })

  const cancelarPreinscripcion = useMutation({
    mutationFn: () => service_subastas_cancelarPreinscripcion(id, compradorId!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['subastas', 'preinscrito', id, compradorId] }),
  })

  return {
    subasta,
    mejorPuja,
    participantes,
    preinscrito,
    pujar,
    cerrar,
    preinscribir,
    cancelarPreinscripcion,
  }
}
