import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { Sun, Moon } from 'lucide-react-native'
import type { FranjaHoraria } from '../types'

interface FranjaSelectorProps {
  value: FranjaHoraria | null
  onChange: (franja: FranjaHoraria) => void
  error?: string
}

const FRANJAS: { key: FranjaHoraria; label: string; hora: string; Icon: typeof Sun }[] = [
  { key: 'manana', label: 'Mañana', hora: '09:00', Icon: Sun },
  { key: 'noche',  label: 'Noche',  hora: '19:00', Icon: Moon },
]

export function FranjaSelector({ value, onChange, error }: FranjaSelectorProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Franja horaria de inicio</Text>
      <View style={styles.row}>
        {FRANJAS.map(({ key, label, hora, Icon }) => {
          const selected = value === key
          return (
            <TouchableOpacity
              key={key}
              style={[styles.opcion, selected && styles.opcionSelected]}
              onPress={() => onChange(key)}
              activeOpacity={0.8}
            >
              <Icon size={20} color={selected ? '#fff' : '#003246'} />
              <Text style={[styles.opcionLabel, selected && styles.opcionLabelSelected]}>{label}</Text>
              <Text style={[styles.opcionHora, selected && styles.opcionHoraSelected]}>{hora}</Text>
            </TouchableOpacity>
          )
        })}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: '#003246' },
  row: { flexDirection: 'row', gap: 12 },
  opcion: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f8fafc',
  },
  opcionSelected: { backgroundColor: '#0078aa', borderColor: '#0078aa' },
  opcionLabel: { fontSize: 14, fontWeight: '700', color: '#003246' },
  opcionLabelSelected: { color: '#fff' },
  opcionHora: { fontSize: 12, color: '#64748b' },
  opcionHoraSelected: { color: '#bfdbfe' },
  error: { fontSize: 12, color: '#ef4444' },
})
