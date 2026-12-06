import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { service_subastas_activar } from '../services/service_subastas_activar'
import { useCategorias } from './useCategorias'
import { useSubastasActivas } from './useSubastasActivas'
import { useHistorialVendedor } from './useHistorialVendedor'
import { useHistorialComprador } from './useHistorialComprador'
import { useAuthStore } from '@/modules/autenticacion/store/auth.store'

export function useSubastas(categoriaFiltro?: string) {
  const profile = useAuthStore((s) => s.profile)
  const qc = useQueryClient()

  // Activar subastas cuya franja ya inició al montar
  useEffect(() => {
    service_subastas_activar().catch(() => {})
  }, [])

  const categorias = useCategorias()
  const activas = useSubastasActivas(categoriaFiltro)
  const historialVendedor = useHistorialVendedor(profile?.id ?? '', undefined, undefined, undefined)
  const historialComprador = useHistorialComprador(profile?.id ?? '')

  return {
    profile,
    categorias,
    activas,
    historialVendedor,
    historialComprador,
  }
}
