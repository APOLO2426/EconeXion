import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/**
 * Adaptador de almacenamiento para `zustand/middleware` (createJSONStorage):
 * SecureStore en móvil y localStorage en web. Mantener los valores pequeños (< 2 KB).
 */
export const secureStorage = {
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
