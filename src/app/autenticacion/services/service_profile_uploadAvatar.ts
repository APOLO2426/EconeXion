import { supabase } from '../../../../utils/supabase'

export async function service_profile_uploadAvatar(
  userId: string,
  localUri: string
): Promise<string> {
  const ext = localUri.split('.').pop() ?? 'jpg'
  const path = `avatars/${userId}.${ext}`

  const response = await fetch(localUri)
  const blob = await response.blob()
  const arrayBuffer = await blob.arrayBuffer()

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, arrayBuffer, { upsert: true, contentType: `image/${ext}` })

  if (error) throw error

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}
