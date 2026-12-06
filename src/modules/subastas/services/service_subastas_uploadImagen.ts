import { supabase } from '../../../../utils/supabase'

export async function service_subastas_uploadImagen(
  vendedorId: string,
  localUri: string,
  slot: 'producto' | 'vencimiento'
): Promise<string> {
  const ext = localUri.split('.').pop() ?? 'jpg'
  const timestamp = Date.now()
  const path = `subastas/${vendedorId}/${slot}_${timestamp}.${ext}`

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
