import { z } from 'zod'

export interface Coordenada {
  latitud: number
  longitud: number
}

export interface PuntoVendedorMapa {
  id: string
  vendedor_id: string
  alias: string | null
  zona_referencia: string | null
  direccion_textual?: string // solo visible tras confirmar reserva
  latitud: number
  longitud: number
  activo: boolean
  // join publicaciones
  publicaciones?: PublicacionRuta[]
  // join profiles
  profiles?: {
    id: string
    nombre: string
    apellido: string
    username: string
    foto_perfil: string | null
    calificacion_vendedor: number
    total_rechazos: number
  }
}

export interface PublicacionRuta {
  id: string
  vendedor_id: string
  punto_vendedor_id: string
  categoria_id: string
  titulo: string
  descripcion: string | null
  imagenes: string[]
  unidad_medida: string
  cantidad_total: number
  cantidad_disponible: number
  precio: number
  estado: string
  created_at: string
  categorias?: { id: string; nombre: string }
}

export interface ItemCarrito {
  punto: PuntoVendedorMapa
  publicacion: PublicacionRuta
  cantidad: number
}

export interface RutaSugerida {
  items: ItemCarrito[]
  distancia_km: number
  duracion_min: number
  porcentaje_cubierto: number
  cantidad_total_disponible: number
}

export interface RutaCalculada {
  polyline: string
  distancia_km: number
  duracion_min: number
}

export interface Ruta {
  id: string
  comprador_id: string
  distancia_total_km: number | null
  duracion_estimada_min: number | null
  polyline_codificada: string | null
  estado: 'activa' | 'completada' | 'cancelada'
  created_at: string
}

export interface RutaParada {
  id: string
  ruta_id: string
  reserva_id: string
  orden_visita: number
  completada: boolean
  hora_llegada_real: string | null
  // joins
  reservas?: ReservaRuta
}

export interface ReservaRuta {
  id: string
  comprador_id: string
  publicacion_id: string
  ruta_id: string | null
  origen_reserva: string
  cantidad_reservada: number
  precio_total_estimado: number
  fecha_recojo_estimada: string
  franja_horaria_texto: string | null
  codigo_entrega: string | null
  cantidad_real_entregada: number | null
  monto_final_pagado: number | null
  estado: string
  expira_at: string
  completado_at: string | null
  created_at: string
  rechazado_por_vendedor: boolean
  publicaciones?: PublicacionRuta
}

export interface HorarioComprador {
  id: string
  comprador_id: string
  dia_semana: number // 1=Lunes ... 7=Domingo
  hora_inicio: string
  hora_fin: string
  activo: boolean
}

// Schema formulario creación publicación ruta
export const crearPublicacionRutaSchema = z.object({
  titulo: z.string().min(3, 'Mínimo 3 caracteres'),
  descripcion: z.string().optional(),
  categoria_id: z.string().min(1, 'Selecciona una categoría'),
  unidad_medida: z.enum(['kg', 'unidades', 'litros', 'cajas'], { error: 'Selecciona unidad' }),
  cantidad_total: z
    .string()
    .min(1, 'Ingresa la cantidad')
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Debe ser mayor a 0'),
  precio: z
    .string()
    .min(1, 'Ingresa el precio')
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 0, 'Debe ser un valor válido'),
  punto_vendedor_id: z.string().min(1, 'Selecciona un punto de entrega'),
})

export type CrearPublicacionRutaForm = z.infer<typeof crearPublicacionRutaSchema>

export const UMBRAL_PROXIMIDAD_METROS = 200
export const INTERVALO_GPS_MS = 5 * 60 * 1000 // 5 minutos
