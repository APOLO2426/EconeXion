import { useMutation } from '@tanstack/react-query'
import { service_auth_signIn } from '../services/service_auth_signIn'

export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      service_auth_signIn(email, password),
  })
}
