import {
    CupSoda,
    Droplet,
    Milk,
    Newspaper,
    Package,
    Recycle,
    Wine,
    Wrench,
    type LucideIcon
} from 'lucide-react-native'

export interface CategoriaVisual {
  Icono: LucideIcon
  /** Color del marcador y del icono en listas */
  color: string
  /** Fondo suave para chips y filtros */
  fondo: string
}

// Clave: nombre de la categoría normalizado (minúsculas, sin tildes)
const VISUALES: Record<string, CategoriaVisual> = {
  aceite: { Icono: Droplet, color: '#d97706', fondo: '#fef3c7' },
  aluminio: { Icono: CupSoda, color: '#64748b', fondo: '#f1f5f9' },
  carton: { Icono: Package, color: '#92400e', fondo: '#fdf2e9' },
  plastico: { Icono: Milk, color: '#0284c7', fondo: '#e0f2fe' },
  vidrio: { Icono: Wine, color: '#0d9488', fondo: '#ccfbf1' },
  papel: { Icono: Newspaper, color: '#7c3aed', fondo: '#ede9fe' },
  chatarra: { Icono: Wrench, color: '#b91c1c', fondo: '#fee2e2' },
}

const VISUAL_DEFECTO: CategoriaVisual = { Icono: Recycle, color: '#0078aa', fondo: '#e0f2fe' }

function normalizar(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

/**
 * Icono y color característico de cada material de rutas (Aceite, Aluminio, Cartón, Plástico, Vidrio, Papel, Chatarra)
 */
export function getCategoriaVisual(nombre?: string | null): CategoriaVisual {
  if (!nombre) return VISUAL_DEFECTO
  return VISUALES[normalizar(nombre)] ?? VISUAL_DEFECTO
}
