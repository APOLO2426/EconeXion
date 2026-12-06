import { supabase } from '../../../../utils/supabase'

export async function service_subastas_uploadImagen(
  vendedorId: string,
  localUri: string,
  slot: 'producto' | 'vencimiento'
): Promise<string> {
  const ext = (localUri.split('.').pop() ?? 'jpg').toLowerCase()
  const timestamp = Date.now()
  const path = `subastas/${vendedorId}/${slot}_${timestamp}.${ext}`

  // El Blob de React Native no implementa blob.arrayBuffer();
  // Response.arrayBuffer() sí funciona (usa FileReader.readAsArrayBuffer).
  const response = await fetch(localUri)
  const arrayBuffer = await response.arrayBuffer()

  const contentType = `image/${ext === 'jpg' ? 'jpeg' : ext}`
  const { error } = await supabase.storage
    .from('publicaciones-imagenes')
    .upload(path, arrayBuffer, { upsert: false, contentType })

  if (error) throw error

  const { data } = supabase.storage.from('publicaciones-imagenes').getPublicUrl(path)
  return data.publicUrl
}
