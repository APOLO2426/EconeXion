import { useQuery } from '@tanstack/react-query'
import { service_subastas_getCategorias } from '../services/service_subastas_getCategorias'

export function useCategorias() {
  return useQuery({
    queryKey: ['subastas', 'categorias'],
    queryFn: service_subastas_getCategorias,
    staleTime: 1000 * 60 * 10,
  })
}
