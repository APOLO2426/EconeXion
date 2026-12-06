import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/**
 * `localStorage` solo existe en el navegador. Durante `expo export` (EAS Build),
 * Expo Router evalúa el código en Node para generar el manifiesto del servidor
 * (`web.output: "server"`) y ahí no hay `window` ni `localStorage`.
 */
const hayLocalStorage = () =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

/**
 * Almacenamiento clave/valor: SecureStore en móvil, localStorage en web
 * y no-op en el servidor. Compatible con Supabase Auth y `zustand/middleware`
 * (createJSONStorage). Mantener los valores pequeños (< 2 KB).
 */
export const secureStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') return hayLocalStorage() ? window.localStorage.getItem(key) : null
    return SecureStore.getItemAsync(key)
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (hayLocalStorage()) window.localStorage.setItem(key, value)
      return
    }
    return SecureStore.setItemAsync(key, value)
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (hayLocalStorage()) window.localStorage.removeItem(key)
      return
    }
    return SecureStore.deleteItemAsync(key)
  },
}
