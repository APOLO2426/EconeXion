import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { secureStorage } from '../../../../utils/secureStorage'
import type { Profile } from '../types'

interface AuthState {
  profile: Profile | null
  isAuthenticated: boolean
  setProfile: (profile: Profile | null) => void
  setAuthenticated: (value: boolean) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      profile: null,
      isAuthenticated: false,
      setProfile: (profile) => set({ profile }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      clearAuth: () => set({ profile: null, isAuthenticated: false }),
    }),
    {
      name: 'econexion-auth',
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({ profile: state.profile }),
    }
  )
)
