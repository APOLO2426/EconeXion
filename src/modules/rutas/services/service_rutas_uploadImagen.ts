import { supabase } from '../../../../utils/supabase'

export async function service_rutas_uploadImagen(
  vendedor_id: string,
  localUri: string
): Promise<string> {
  const ext = localUri.split('.').pop() ?? 'jpg'
  const path = `rutas/${vendedor_id}/${Date.now()}.${ext}`

  const response = await fetch(localUri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()

  const { error } = await supabase.storage
    .from('publicaciones-imagenes')
    .upload(path, arrayBuffer, { upsert: false, contentType: `image/${ext}` })

  if (error) throw error

  const { data } = supabase.storage.from('publicaciones-imagenes').getPublicUrl(path)
  return data.publicUrl
}
