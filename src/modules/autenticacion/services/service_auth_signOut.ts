import { supabase } from '../../../../utils/supabase'

export async function service_auth_signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
