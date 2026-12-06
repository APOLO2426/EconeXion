import { useQuery } from '@tanstack/react-query'
import { service_rutas_getPuntosVendedor } from '../services/service_rutas_getPuntosVendedor'

export function usePuntosVendedor(categoria_id?: string) {
  return useQuery({
    queryKey: ['rutas', 'puntos', categoria_id ?? 'todas'],
    queryFn: () => service_rutas_getPuntosVendedor(categoria_id),
    staleTime: 1000 * 30, // 30s
    refetchInterval: 1000 * 30,
  })
}
