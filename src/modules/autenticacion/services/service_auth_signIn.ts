import { supabase } from '../../../../utils/supabase'

export async function service_auth_signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}
