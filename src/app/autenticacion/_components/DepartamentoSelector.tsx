import { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
} from 'react-native'
import { ChevronDown, MapPin, Check } from 'lucide-react-native'
import { DEPARTAMENTOS, type DepartamentoBolivia } from '../types'

interface DepartamentoSelectorProps {
  value: DepartamentoBolivia | null
  onChange: (dep: DepartamentoBolivia) => void
  error?: string
}

export function DepartamentoSelector({ value, onChange, error }: DepartamentoSelectorProps) {
  const [open, setOpen] = useState(false)

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Departamento</Text>

      <TouchableOpacity
        style={[styles.trigger, !!error && styles.triggerError, open && styles.triggerFocused]}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <MapPin size={16} color={value ? '#003246' : '#94a3b8'} />
        <Text style={[styles.triggerText, !value && styles.placeholder]}>
          {value ?? 'Selecciona tu departamento'}
        </Text>
        <ChevronDown size={16} color="#94a3b8" />
      </TouchableOpacity>

      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Selecciona tu departamento</Text>
            </View>
            <FlatList
              data={DEPARTAMENTOS}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const selected = item === value
                return (
                  <TouchableOpacity
                    style={[styles.opcion, selected && styles.opcionSelected]}
                    onPress={() => { onChange(item); setOpen(false) }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.opcionText, selected && styles.opcionTextSelected]}>
                      {item}
                    </Text>
                    {selected && <Check size={16} color="#55d23c" />}
                  </TouchableOpacity>
                )
              }}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#003246' },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 14,
    height: 48,
  },
  triggerFocused: { borderColor: '#0078aa' },
  triggerError: { borderColor: '#ef4444' },
  triggerText: { flex: 1, fontSize: 15, color: '#003246' },
  placeholder: { color: '#94a3b8' },
  errorText: { fontSize: 12, color: '#ef4444' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,50,70,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
    maxHeight: '70%',
  },
  sheetHeader: {
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sheetTitle: { fontSize: 16, fontWeight: '700', color: '#003246' },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  opcionSelected: { backgroundColor: '#f0fdf4' },
  opcionText: { fontSize: 15, color: '#003246' },
  opcionTextSelected: { fontWeight: '700', color: '#003246' },
  separator: { height: 1, backgroundColor: '#f8fafc', marginHorizontal: 24 },
})
