import { useMutation } from '@tanstack/react-query'
import { service_auth_signUp } from '../services/service_auth_signUp'

export function useSignUp() {
  return useMutation({
    mutationFn: ({
      email,
      password,
      metadata,
    }: {
      email: string
      password: string
      metadata: { nombre: string; apellido: string; celular: string; departamento: string }
    }) => service_auth_signUp(email, password, metadata),
  })
}
