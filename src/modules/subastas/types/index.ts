import { z } from 'zod'
import {
    esFechaISOValida,
    esFechaVencimientoValida,
    fechaMinVencimiento,
} from '../utils/subastas.utils'

/**
 * Estados almacenados en la BD (enum estado_publicacion).
 *
 * 'en_curso' y 'expirado' existen en el enum, pero el estado que se muestra
 * se CALCULA con fecha_cierre_subasta vs NOW(), porque el valor en BD puede
 * quedar desactualizado. Ver: src/modules/subastas/utils/calcularEstadoSubasta()
 */
export type EstadoPublicacion =
  | 'disponible'       // Publicación activa (estado por defecto). En subastas: pendiente de inicio
  | 'reservado_parcial' // Parte de la cantidad ya reservada
  | 'agotado'          // Sin stock disponible
  | 'finalizado'       // Cerrada explícitamente por el vendedor
  | 'expirado'         // Subasta cerrada sin postores
  | 'en_curso'         // Subasta activa (lo persiste service_subastas_activar)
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

/** Comprador que ya pujó en una subasta, agregado por persona (vista en vivo) */
export interface ParticipanteSubasta {
  comprador_id: string
  username: string
  nombre: string
  apellido: string
  foto_perfil: string | null
  total_pujas: number
  ultimo_monto: number
  ultima_puja_at: string
}

export interface SubastaPreinscripcion {
  id: string
  publicacion_id: string
  comprador_id: string
  created_at: string
}

// Schema de creación de subasta
// `requiere_vencimiento` es un campo oculto que la pantalla fija según la categoría
// elegida (ver categoriaRequiereVencimiento). Si es true, la fecha es obligatoria
// y debe ser al menos 1 mes posterior al inicio de la subasta.
export const crearSubastaSchema = z
  .object({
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
    requiere_vencimiento: z.boolean(),
    fecha_vencimiento: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.requiere_vencimiento) return
    const fecha = data.fecha_vencimiento?.trim() ?? ''
    const path = ['fecha_vencimiento']

    if (!fecha) {
      ctx.addIssue({ code: 'custom', path, message: 'Ingresa la fecha de vencimiento' })
      return
    }
    if (!esFechaISOValida(fecha)) {
      ctx.addIssue({ code: 'custom', path, message: 'Formato inválido (AAAA-MM-DD)' })
      return
    }
    if (!esFechaVencimientoValida(fecha, data.franja)) {
      ctx.addIssue({
        code: 'custom',
        path,
        message: `Debe vencer desde el ${fechaMinVencimiento(data.franja)} (1 mes después de la subasta)`,
      })
    }
  })

export type CrearSubastaForm = z.infer<typeof crearSubastaSchema>
