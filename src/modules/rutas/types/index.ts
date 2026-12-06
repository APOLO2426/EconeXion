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

// Schema formulario de horarios del comprador (dia_semana: 1=Lunes ... 7=Domingo)
const horaRegex = /^([01]\d|2[0-3]):[0-5]\d$/

export const crearHorarioSchema = z
  .object({
    dias: z.array(z.number().int().min(1).max(7)).min(1, 'Selecciona al menos un día'),
    hora_inicio: z.string().regex(horaRegex, 'Formato HH:MM'),
    hora_fin: z.string().regex(horaRegex, 'Formato HH:MM'),
  })
  .refine((v) => v.hora_fin > v.hora_inicio, {
    message: 'La hora de fin debe ser posterior al inicio',
    path: ['hora_fin'],
  })

export type CrearHorarioForm = z.infer<typeof crearHorarioSchema>

// Lo que necesita el comprador: material + cantidad (obligatorio para filtrar y armar carrito)
export const necesidadMaterialSchema = z.object({
  categoria_id: z.string().min(1, 'Selecciona un material'),
  cantidad: z
    .string()
    .min(1, 'Ingresa la cantidad que necesitas')
    .refine((v) => !isNaN(Number(v.replace(',', '.'))) && Number(v.replace(',', '.')) > 0, 'Debe ser mayor a 0'),
})

export type NecesidadMaterialForm = z.infer<typeof necesidadMaterialSchema>

export interface NecesidadMaterial {
  categoria_id: string
  cantidad: number
}

// "Chat" informativo comprador-vendedor por reserva (mensajes generados por la DB)
export type TipoMensajeReserva =
  | 'horarios_enviados'
  | 'horario_aceptado'
  | 'horario_rechazado'
  | 'reserva_cancelada'
  | 'ruta_iniciada'
  | 'entrega_completada'

export interface HorarioSnapshot {
  id: string
  dia_semana: number
  hora_inicio: string
  hora_fin: string
}

export interface MensajeReserva {
  id: string
  reserva_id: string
  tipo: TipoMensajeReserva
  autor_id: string | null
  contenido: {
    horarios?: HorarioSnapshot[]
    cantidad?: number
    precio_sugerido?: number
    franja?: string
    cantidad_real?: number
    estado?: string
  }
  created_at: string
}

interface PerfilChat {
  id: string
  nombre: string
  apellido: string
  username: string
}

export interface ConversacionReserva {
  id: string // = reserva_id
  comprador_id: string
  estado: string
  cantidad_reservada: number
  precio_total_estimado: number
  franja_horaria_texto: string | null
  created_at: string
  publicaciones: {
    id: string
    titulo: string
    unidad_medida: string
    vendedor_id: string
    categorias: { nombre: string } | null
    vendedor: PerfilChat | null
  }
  comprador: PerfilChat | null
  mensajes_reserva: MensajeReserva[]
}

// Plan de suscripción del comprador (tabla planes_suscripcion + plan_categorias_permitidas)
// max_* en null = ilimitado
export const planSuscripcionSchema = z.object({
  id: z.string(),
  codigo: z.string(),
  nombre: z.string(),
  precio_mensual_bs: z.coerce.number(),
  max_puntos_por_ruta: z.number().int().nullable(),
  max_rutas_por_semana: z.number().int().nullable(),
  todas_categorias: z.boolean(),
  categorias: z.array(z.object({ id: z.string(), nombre: z.string() })),
})

export type PlanSuscripcion = z.infer<typeof planSuscripcionSchema>

export const UMBRAL_PROXIMIDAD_METROS = 200
export const INTERVALO_GPS_MS = 5 * 60 * 1000 // 5 minutos
