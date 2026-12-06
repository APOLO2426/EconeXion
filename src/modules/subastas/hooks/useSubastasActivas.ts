import { useQuery } from '@tanstack/react-query'
import { service_subastas_getActivas } from '../services/service_subastas_getActivas'

export function useSubastasActivas(categoria_id?: string) {
  return useQuery({
    queryKey: ['subastas', 'activas', categoria_id ?? 'todas'],
    queryFn: () => service_subastas_getActivas(categoria_id),
    refetchInterval: 15_000, // refresca cada 15s para estados en tiempo real
  })
}
