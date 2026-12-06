import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { ShoppingCart, Package } from 'lucide-react-native'
import type { RolUsuario } from '../types'

interface RolBadgeProps {
  rol: RolUsuario
  onSwitch: () => void
}

export function RolBadge({ rol, onSwitch }: RolBadgeProps) {
  const isComprador = rol === 'comprador'
  return (
    <TouchableOpacity
      onPress={onSwitch}
      activeOpacity={0.8}
      style={[styles.badge, isComprador ? styles.comprador : styles.vendedor]}
    >
      {isComprador ? (
        <ShoppingCart size={14} color="#0078aa" />
      ) : (
        <Package size={14} color="#55d23c" />
      )}
      <Text style={[styles.text, isComprador ? styles.textComprador : styles.textVendedor]}>
        {isComprador ? 'Modo Comprador' : 'Modo Vendedor'}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  comprador: { backgroundColor: '#e0f2fe', borderColor: '#0078aa' },
  vendedor: { backgroundColor: '#f0fdf4', borderColor: '#55d23c' },
  text: { fontSize: 12, fontWeight: '600' },
  textComprador: { color: '#0078aa' },
  textVendedor: { color: '#16a34a' },
})
