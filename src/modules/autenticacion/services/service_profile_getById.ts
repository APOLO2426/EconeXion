import { supabase } from '../../../../utils/supabase'
import type { Profile } from '../types'

export async function service_profile_getById(id: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Profile
}
