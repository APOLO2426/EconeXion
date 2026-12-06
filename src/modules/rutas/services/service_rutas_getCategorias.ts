import { supabase } from '../../../../utils/supabase'

export async function service_rutas_getCategorias() {
  const { data, error } = await supabase
    .from('categorias')
    .select('id, nombre')
    .eq('tipo_venta', 'ruta')
    .order('nombre')
  if (error) throw error
  return data
}
