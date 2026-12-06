import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../../../utils/supabase'
import { useAuthStore } from '../store/auth.store'
import { service_profile_getById } from '../services/service_profile_getById'
import { useSignIn } from './useSignIn'
import { useSignUp } from './useSignUp'
import { useSignOut } from './useSignOut'
import { useResendVerification } from './useResendVerification'
import { useProfile } from './useProfile'

export function useAuth() {
  const { profile, isAuthenticated, setProfile, setAuthenticated, clearAuth } = useAuthStore()
  const queryClient = useQueryClient()

  const signInMutation = useSignIn()
  const signUpMutation = useSignUp()
  const signOutMutation = useSignOut()
  const resendMutation = useResendVerification()
  const profileHook = useProfile(profile?.id)

  // Escucha cambios de sesión de Supabase y sincroniza el store
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setAuthenticated(true)
        try {
          const p = await service_profile_getById(session.user.id)
          setProfile(p)
          queryClient.setQueryData(['profile', session.user.id], p)
        } catch {
          // perfil aún no creado por el trigger, se reintentará
        }
      }
      if (event === 'SIGNED_OUT' || (event === 'TOKEN_REFRESHED' && !session)) {
        clearAuth()
        queryClient.clear()
      }
    })

    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    profile,
    isAuthenticated,
    signIn: signInMutation,
    signUp: signUpMutation,
    signOut: signOutMutation,
    resendVerification: resendMutation,
    profileHook,
  }
}
