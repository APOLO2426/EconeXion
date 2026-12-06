import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { secureStorage } from '../../../../utils/secureStorage'

// SecureStore admite valores pequeños: se guardan solo las últimas conversaciones vistas
const MAX_CONVERSACIONES = 25

interface ChatLeidosState {
  /** reserva_id → fecha ISO del último mensaje visto en este dispositivo */
  vistos: Record<string, string>
  marcarVisto: (reserva_id: string, fecha: string) => void
}

export const useChatLeidos = create<ChatLeidosState>()(
  persist(
    (set) => ({
      vistos: {},
      marcarVisto: (reserva_id, fecha) =>
        set((s) => {
          if (s.vistos[reserva_id] && s.vistos[reserva_id] >= fecha) return s
          const entradas = Object.entries({ ...s.vistos, [reserva_id]: fecha })
            .sort((a, b) => b[1].localeCompare(a[1]))
            .slice(0, MAX_CONVERSACIONES)
          return { vistos: Object.fromEntries(entradas) }
        }),
    }),
    {
      name: 'econexion-chat-leidos',
      storage: createJSONStorage(() => secureStorage),
    }
  )
)
