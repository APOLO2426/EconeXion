import { useMutation, useQueryClient } from '@tanstack/react-query'
import { service_subastas_crear } from '../services/service_subastas_crear'
import { service_subastas_uploadImagen } from '../services/service_subastas_uploadImagen'
import type { CrearSubastaForm, FranjaHoraria } from '../types'

interface CrearSubastaPayload extends CrearSubastaForm {
  vendedor_id: string
  punto_vendedor_id: string
  uriProducto: string
  // Solo para categorías que requieren vencimiento (ej. Alimentos)
  uriVencimiento: string | null
}

export function useCrearSubasta() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CrearSubastaPayload) => {
      const conVencimiento = payload.requiere_vencimiento && !!payload.uriVencimiento

      // 1. Subir imágenes (la de vencimiento solo si aplica)
      const [urlProducto, urlVencimiento] = await Promise.all([
        service_subastas_uploadImagen(payload.vendedor_id, payload.uriProducto, 'producto'),
        conVencimiento
          ? service_subastas_uploadImagen(payload.vendedor_id, payload.uriVencimiento!, 'vencimiento')
          : Promise.resolve(null),
      ])

      // 2. Crear publicación
      return service_subastas_crear({
        vendedor_id: payload.vendedor_id,
        punto_vendedor_id: payload.punto_vendedor_id,
        categoria_id: payload.categoria_id,
        titulo: payload.titulo,
        descripcion: payload.descripcion,
        imagenes: urlVencimiento ? [urlProducto, urlVencimiento] : [urlProducto],
        unidad_medida: payload.unidad_medida,
        cantidad_total: Number(payload.cantidad_total),
        precio: Number(payload.precio),
        fecha_vencimiento: conVencimiento ? (payload.fecha_vencimiento?.trim() ?? null) : null,
        franja: payload.franja as FranjaHoraria,
      })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subastas'] })
    },
  })
}
