import { useMutation } from '@tanstack/react-query'
import { service_auth_resendVerification } from '../services/service_auth_resendVerification'

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) => service_auth_resendVerification(email),
  })
}
