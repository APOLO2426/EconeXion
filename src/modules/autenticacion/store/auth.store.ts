import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import type { Profile } from '../types'

const secureStorage = {
  getItem: async (key: string) => {
    if (Platform.OS === 'web') return localStorage.getItem(key)
    return SecureStore.getItemAsync(key)
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value)
      return
    }
    return SecureStore.setItemAsync(key, value)
  },
  removeItem: async (key: string) => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key)
      return
    }
    return SecureStore.deleteItemAsync(key)
  },
}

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
