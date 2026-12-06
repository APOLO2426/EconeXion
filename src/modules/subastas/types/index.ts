import { z } from 'zod'

/**
 * Estados almacenados en la BD (enum estado_publicacion).
 * 
 * IMPORTANTE: 'en_curso' y 'expirado' NO se guardan en BD.
 * Son estados CALCULADOS en base a fecha_cierre_subasta vs NOW().
 * Ver: src/modules/subastas/utils/calcularEstadoSubasta()
 */
export type EstadoPublicacion =
  | 'disponible'       // Publicación activa (estado por defecto)
  | 'reservado_parcial' // Parte de la cantidad ya reservada
  | 'agotado'          // Sin stock disponible
  | 'finalizado'       // Cerrada explícitamente por el vendedor
  | 'completado'       // Entrega realizada y confirmada

export type UnidadMedida = 'kg' | 'unidades' | 'litros' | 'cajas'
export type FranjaHoraria = 'manana' | 'noche'

export interface Categoria {
  id: string
  nombre: string
  tipo_venta: 'subasta' | 'ruta'
  descripcion: string | null
  icono_url: string | null
}

export interface Publicacion {
  id: string
  vendedor_id: string
  punto_vendedor_id: string
  categoria_id: string
  tipo_venta: 'subasta' | 'ruta'
  titulo: string
  descripcion: string | null
  imagenes: string[]
  unidad_medida: UnidadMedida
  cantidad_total: number
  cantidad_disponible: number
  precio: number
  fecha_vencimiento: string | null
  fecha_cierre_subasta: string | null
  estado: EstadoPublicacion
  created_at: string
  // joins opcionales
  categorias?: Categoria
  profiles?: {
    id: string
    nombre: string
    apellido: string
    celular: string
    username: string
    foto_perfil: string | null
  }
}

export interface Puja {
  id: string
  publicacion_id: string
  comprador_id: string
  monto_ofertado: number
  es_ganadora: boolean
  created_at: string
}

export interface SubastaPreinscripcion {
  id: string
  publicacion_id: string
  comprador_id: string
  created_at: string
}

// Schema de creación de subasta
export const crearSubastaSchema = z.object({
  titulo: z.string().min(3, 'Mínimo 3 caracteres'),
  descripcion: z.string().optional(),
  categoria_id: z.string().min(1, 'Selecciona una categoría'),
  unidad_medida: z.enum(['kg', 'unidades', 'litros', 'cajas'], {
    error: 'Selecciona una unidad',
  }),
  cantidad_total: z
    .string()
    .min(1, 'Ingresa la cantidad')
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Debe ser mayor a 0'),
  precio: z
    .string()
    .min(1, 'Ingresa el precio base')
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'Debe ser un valor válido'),
  franja: z.enum(['manana', 'noche'], { error: 'Selecciona una franja' }),
  fecha_vencimiento: z.string().optional(),
})

export type CrearSubastaForm = z.infer<typeof crearSubastaSchema>
