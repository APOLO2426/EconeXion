import { create } from 'zustand'
import type { ItemCarrito, PuntoVendedorMapa, PublicacionRuta } from '../types'

interface CarritoState {
  items: ItemCarrito[]
  agregar: (punto: PuntoVendedorMapa, publicacion: PublicacionRuta, cantidad: number) => void
  remover: (publicacion_id: string) => void
  actualizarCantidad: (publicacion_id: string, cantidad: number) => void
  limpiar: () => void
  total_puntos: number
}

export const useCarrito = create<CarritoState>((set, get) => ({
  items: [],
  total_puntos: 0,

  agregar: (punto, publicacion, cantidad) => {
    const ya = get().items.find(i => i.publicacion.id === publicacion.id)
    if (ya) return // ya está en el carrito
    set(s => ({
      items: [...s.items, { punto, publicacion, cantidad }],
      total_puntos: s.items.length + 1,
    }))
  },

  remover: (publicacion_id) =>
    set(s => ({
      items: s.items.filter(i => i.publicacion.id !== publicacion_id),
      total_puntos: s.items.length - 1,
    })),

  actualizarCantidad: (publicacion_id, cantidad) =>
    set(s => ({
      items: s.items.map(i =>
        i.publicacion.id === publicacion_id ? { ...i, cantidad } : i
      ),
    })),

  limpiar: () => set({ items: [], total_puntos: 0 }),
}))
