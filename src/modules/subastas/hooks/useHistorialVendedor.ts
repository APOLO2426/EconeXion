import { useQuery } from '@tanstack/react-query'
import { service_subastas_getHistorialVendedor } from '../services/service_subastas_getHistorialVendedor'
import type { EstadoPublicacion } from '../types'

export function useHistorialVendedor(
  vendedor_id: string,
  estado?: EstadoPublicacion,
  desde?: string,
  hasta?: string
) {
  return useQuery({
    queryKey: ['subastas', 'historial-vendedor', vendedor_id, estado, desde, hasta],
    queryFn: () => service_subastas_getHistorialVendedor(vendedor_id, estado, desde, hasta),
    enabled: !!vendedor_id,
  })
}
