import { useMutation, useQueryClient } from '@tanstack/react-query'
import { service_auth_signOut } from '../services/service_auth_signOut'
import { useAuthStore } from '../store/auth.store'

export function useSignOut() {
  const clearAuth = useAuthStore((s) => s.clearAuth)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: service_auth_signOut,
    onSuccess: () => {
      clearAuth()
      queryClient.clear()
    },
  })
}
