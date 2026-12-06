import { supabase } from '../../../../utils/supabase'

export async function service_profile_checkUsername(username: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('username', username)
  if (error) throw error
  return (count ?? 0) === 0 // true = disponible
}
