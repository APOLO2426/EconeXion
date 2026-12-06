import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native'
import { TrendingUp } from 'lucide-react-native'
import { INCREMENTO_PUJA } from '../utils/subastas.utils'

interface BotonPujaProps {
  montoActual: number | null
  precioBase: number
  loading: boolean
  disabled: boolean
  onPujar: () => void
}

export function BotonPuja({ montoActual, precioBase, loading, disabled, onPujar }: BotonPujaProps) {
  const proximaMonto = montoActual != null
    ? (montoActual + INCREMENTO_PUJA).toFixed(2)
    : precioBase.toFixed(2)

  return (
    <View style={styles.wrapper}>
      <View style={styles.infoRow}>
        <View>
          <Text style={styles.label}>Puja actual</Text>
          <Text style={styles.montoActual}>
            Bs {montoActual != null ? montoActual.toFixed(2) : precioBase.toFixed(2)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View>
          <Text style={styles.label}>Tu puja</Text>
          <Text style={styles.proximaMonto}>Bs {proximaMonto}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.btn, disabled && styles.btnDisabled]}
        onPress={onPujar}
        disabled={disabled || loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <TrendingUp size={20} color="#fff" />
            <Text style={styles.btnText}>Pujar +Bs {INCREMENTO_PUJA.toFixed(2)}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 12 },
  infoRow: { flexDirection: 'row', backgroundColor: '#f8fafc', borderRadius: 14, padding: 16, alignItems: 'center' },
  label: { fontSize: 11, color: '#64748b', fontWeight: '600', textTransform: 'uppercase' },
  montoActual: { fontSize: 20, fontWeight: '800', color: '#003246', marginTop: 2 },
  divider: { width: 1, height: 36, backgroundColor: '#e2e8f0', marginHorizontal: 16 },
  proximaMonto: { fontSize: 20, fontWeight: '800', color: '#55d23c', marginTop: 2 },
  btn: {
    backgroundColor: '#55d23c',
    borderRadius: 14,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnDisabled: { backgroundColor: '#94a3b8' },
  btnText: { fontSize: 16, fontWeight: '800', color: '#fff' },
})
