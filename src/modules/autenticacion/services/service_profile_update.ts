import { supabase } from '../../../../utils/supabase'
import type { Profile } from '../types'

export async function service_profile_update(
  id: string,
  updates: Partial<
    Pick<Profile, 'username' | 'nombre' | 'apellido' | 'celular' | 'ci' | 'foto_perfil' | 'rol_activo'>
  >
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Profile
}
