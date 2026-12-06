import { useQuery } from '@tanstack/react-query'
import { service_subastas_getHistorialComprador } from '../services/service_subastas_getHistorialComprador'

export function useHistorialComprador(comprador_id: string) {
  return useQuery({
    queryKey: ['subastas', 'historial-comprador', comprador_id],
    queryFn: () => service_subastas_getHistorialComprador(comprador_id),
    enabled: !!comprador_id,
  })
}
