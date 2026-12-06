import { useEffect, useRef, useState } from 'react'
import { segundosRestantes } from '../utils/subastas.utils'

/**
 * Segundos restantes hasta `fechaCierre`, actualizado cada segundo (RNF-01).
 * Llama `onExpire` una sola vez cuando llega a 0.
 */
export function useCuentaRegresiva(fechaCierre: string, onExpire?: () => void) {
  const [segundos, setSegundos] = useState(() => segundosRestantes(fechaCierre))
  const onExpireRef = useRef(onExpire)
  const expirado = useRef(false)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    expirado.current = false
    const intervalo = setInterval(() => {
      const s = segundosRestantes(fechaCierre)
      setSegundos(s)
      if (s === 0 && !expirado.current) {
        expirado.current = true
        clearInterval(intervalo)
        onExpireRef.current?.()
      }
    }, 1000)
    return () => clearInterval(intervalo)
  }, [fechaCierre])

  return segundos
}
