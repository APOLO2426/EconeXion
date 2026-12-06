import { createClient } from '@supabase/supabase-js'
import { secureStorage } from './secureStorage'

// SecureStore en móvil, localStorage en web y no-op al exportar en Node (EAS Build)
export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: secureStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
)
