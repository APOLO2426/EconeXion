import { useMutation, useQueryClient } from '@tanstack/react-query'
import { service_rutas_generarRuta } from '../services/service_rutas_generarRuta'
import type { ItemCarrito, Coordenada } from '../types'

export function useGenerarRuta(comprador_id: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: ({ origen, carrito }: { origen: Coordenada; carrito: ItemCarrito[] }) =>
      service_rutas_generarRuta(comprador_id, origen, carrito),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rutas', 'activa', comprador_id] })
      qc.invalidateQueries({ queryKey: ['rutas', 'semanales', comprador_id] })
    },
  })
}
