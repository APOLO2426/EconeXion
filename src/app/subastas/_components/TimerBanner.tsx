import { View, Text, StyleSheet } from 'react-native'
import { useEffect, useState } from 'react'
import { segundosRestantes, formatearTiempo } from '../utils/subastas.utils'

interface TimerBannerProps {
  fechaCierre: string
  onExpire?: () => void
}

export function TimerBanner({ fechaCierre, onExpire }: TimerBannerProps) {
  const [segundos, setSegundos] = useState(() => segundosRestantes(fechaCierre))

  useEffect(() => {
    const interval = setInterval(() => {
      const s = segundosRestantes(fechaCierre)
      setSegundos(s)
      if (s === 0) {
        clearInterval(interval)
        onExpire?.()
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [fechaCierre])

  const urgente = segundos <= 60
  const tiempo = formatearTiempo(segundos)

  return (
    <View style={[styles.banner, urgente && styles.bannerUrgente]}>
      <Text style={styles.label}>Tiempo restante</Text>
      <Text style={[styles.tiempo, urgente && styles.tiempoUrgente]}>{tiempo}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#003246',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 4,
  },
  bannerUrgente: { backgroundColor: '#dc2626' },
  label: { fontSize: 12, color: '#94c9d8', fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  tiempo: { fontSize: 48, fontWeight: '800', color: '#55d23c', letterSpacing: 2 },
  tiempoUrgente: { color: '#fff' },
})
