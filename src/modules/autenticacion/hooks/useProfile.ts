import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { service_profile_getById } from '../services/service_profile_getById'
import { service_profile_update } from '../services/service_profile_update'
import { service_profile_checkUsername } from '../services/service_profile_checkUsername'
import { service_profile_uploadAvatar } from '../services/service_profile_uploadAvatar'
import { useAuthStore } from '../store/auth.store'
import type { Profile } from '../types'

export function useProfile(userId?: string) {
  const setProfile = useAuthStore((s) => s.setProfile)
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => service_profile_getById(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  })

  const updateMutation = useMutation({
    mutationFn: (
      updates: Partial<
        Pick<Profile, 'username' | 'nombre' | 'apellido' | 'celular' | 'ci' | 'foto_perfil' | 'rol_activo'>
      >
    ) => service_profile_update(userId!, updates),
    onSuccess: (updated) => {
      setProfile(updated)
      queryClient.setQueryData(['profile', userId], updated)
    },
  })

  const uploadAvatarMutation = useMutation({
    mutationFn: (localUri: string) => service_profile_uploadAvatar(userId!, localUri),
    onSuccess: (publicUrl) => {
      updateMutation.mutate({ foto_perfil: publicUrl })
    },
  })

  const checkUsernameMutation = useMutation({
    mutationFn: (username: string) => service_profile_checkUsername(username),
  })

  return {
    profile: query.data,
    isLoading: query.isLoading,
    error: query.error,
    update: updateMutation,
    uploadAvatar: uploadAvatarMutation,
    checkUsername: checkUsernameMutation,
  }
}
