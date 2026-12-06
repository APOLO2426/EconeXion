import { z } from 'zod'

// Refleja la tabla profiles
export type RolUsuario = 'vendedor' | 'comprador'

export type DepartamentoBolivia =
  | 'Beni'
  | 'Chuquisaca'
  | 'Cochabamba'
  | 'La Paz'
  | 'Oruro'
  | 'Pando'
  | 'Potosí'
  | 'Santa Cruz'
  | 'Tarija'

export const DEPARTAMENTOS: DepartamentoBolivia[] = [
  'Beni',
  'Chuquisaca',
  'Cochabamba',
  'La Paz',
  'Oruro',
  'Pando',
  'Potosí',
  'Santa Cruz',
  'Tarija',
]

export interface Profile {
  id: string
  username: string
  nombre: string
  apellido: string
  ci: string | null
  celular: string
  email: string
  foto_perfil: string | null
  departamento: DepartamentoBolivia | null
  rol_activo: RolUsuario
  saldo_disponible: number
  saldo_retenido: number
  calificacion_vendedor: number
  calificacion_comprador: number
  total_resenas_vendedor: number
  total_resenas_comprador: number
  activo: boolean
  created_at: string
}

export const loginSchema = z.object({
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
})

export const registerSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  apellido: z.string().min(1, 'El apellido es obligatorio'),
  username: z
    .string()
    .min(3, 'Mínimo 3 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Solo letras, números y guiones bajos'),
  celular: z.string().min(7, 'Ingresa un número de celular válido'),
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  departamento: z.enum(
    ['Beni', 'Chuquisaca', 'Cochabamba', 'La Paz', 'Oruro', 'Pando', 'Potosí', 'Santa Cruz', 'Tarija'],
    { error: 'Selecciona tu departamento' }
  ),
  foto_perfil: z.string().nullable().optional(),
})

export const ciSchema = z.object({
  ci: z.string().min(5, 'Ingresa un CI válido'),
})

export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
export type CiForm = z.infer<typeof ciSchema>
