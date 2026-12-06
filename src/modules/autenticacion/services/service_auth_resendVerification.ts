import { supabase } from '../../../../utils/supabase'

export async function service_auth_resendVerification(email: string) {
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  if (error) throw error
}
