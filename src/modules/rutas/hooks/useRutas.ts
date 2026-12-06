import { useState } from 'react'
import { usePuntosVendedor } from './usePuntosVendedor'
import { useSuscripcionPlan } from './useSuscripcionPlan'
import { useCarrito } from './useCarrito'
import { useGenerarRuta } from './useGenerarRuta'
import { useRutaActiva } from './useRutaActiva'
import { useAuthStore } from '@/modules/autenticacion/store/auth.store'

export function useRutas() {
  const profile = useAuthStore(s => s.profile)
  const [categoriaFiltro, setCategoriaFiltro] = useState<string | undefined>()

  const puntos = usePuntosVendedor(categoriaFiltro)
  const plan = useSuscripcionPlan(profile?.id ?? '')
  const carrito = useCarrito()
  const generarRuta = useGenerarRuta(profile?.id ?? '')
  const rutaActiva = useRutaActiva(profile?.id ?? '')

  return {
    profile,
    categoriaFiltro,
    setCategoriaFiltro,
    puntos,
    plan,
    carrito,
    generarRuta,
    rutaActiva,
  }
}
