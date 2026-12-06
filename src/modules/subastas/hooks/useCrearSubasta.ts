import { useMutation, useQueryClient } from '@tanstack/react-query'
import { service_subastas_crear } from '../services/service_subastas_crear'
import { service_subastas_uploadImagen } from '../services/service_subastas_uploadImagen'
import type { CrearSubastaForm } from '../types'
import type { FranjaHoraria } from '../types'

interface CrearSubastaPayload extends CrearSubastaForm {
  vendedor_id: string
  punto_vendedor_id: string
  uriProducto: string
  uriVencimiento: string
}

export function useCrearSubasta() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CrearSubastaPayload) => {
      // 1. Subir imágenes
      const [urlProducto, urlVencimiento] = await Promise.all([
        service_subastas_uploadImagen(payload.vendedor_id, payload.uriProducto, 'producto'),
        service_subastas_uploadImagen(payload.vendedor_id, payload.uriVencimiento, 'vencimiento'),
      ])

      // 2. Crear publicación
      return service_subastas_crear({
        vendedor_id: payload.vendedor_id,
        punto_vendedor_id: payload.punto_vendedor_id,
        categoria_id: payload.categoria_id,
        titulo: payload.titulo,
        descripcion: payload.descripcion,
        imagenes: [urlProducto, urlVencimiento],
        unidad_medida: payload.unidad_medida,
        cantidad_total: Number(payload.cantidad_total),
        precio: Number(payload.precio),
        fecha_vencimiento: payload.fecha_vencimiento,
        franja: payload.franja as FranjaHoraria,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subastas'] })
    },
  })
}
