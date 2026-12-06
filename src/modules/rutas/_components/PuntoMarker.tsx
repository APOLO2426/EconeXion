import { View, Text, StyleSheet } from 'react-native'
import { scoreVisibilidad } from '../utils/rutas.utils'

interface PuntoMarkerProps {
  calificacion: number
  rechazos: number
  enCarrito: boolean
  categoriaColor?: string
}

export function PuntoMarker({ calificacion, rechazos, enCarrito, categoriaColor }: PuntoMarkerProps) {
  const score = scoreVisibilidad(calificacion, rechazos)
  // Score 4-5 → grande, 3-4 → medio, <3 → pequeño
  const size = score >= 4 ? 44 : score >= 3 ? 36 : 28
  const bgColor = enCarrito ? '#55d23c' : (categoriaColor ?? '#0078aa')

  return (
    <View style={[styles.marker, { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor }]}>
      <Text style={[styles.text, { fontSize: size * 0.35 }]}>
        {score.toFixed(1)}
      </Text>
      {enCarrito && <View style={styles.check} />}
    </View>
  )
}

const styles = StyleSheet.create({
  marker: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  text: { color: '#fff', fontWeight: '800' },
  check: {
    position: 'absolute',
    top: -4, right: -4,
    width: 12, height: 12,
    borderRadius: 6,
    backgroundColor: '#55d23c',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
})
