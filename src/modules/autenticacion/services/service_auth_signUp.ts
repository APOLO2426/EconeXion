import { supabase } from '../../../../utils/supabase';

export async function service_auth_signUp(
  email: string,
  password: string,
  metadata: { nombre: string; apellido: string; celular: string; departamento: string }
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: metadata },
  })
  if (error) throw error
  return data
}
