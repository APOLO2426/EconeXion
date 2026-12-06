import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native'
import { Clock, X, Check, ChevronRight } from 'lucide-react-native'
import type { HorarioComprador, ReservaRuta } from '../types'
import { diaSemanaHoy } from '../utils/rutas.utils'

const DIAS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

interface FlowHorariosProps {
  visible: boolean
  reserva: ReservaRuta | null
  horarios: HorarioComprador[]
  loading: boolean
  onConfirmar: (franja: string) => void
  onRechazar: () => void
  onClose: () => void
}

export function FlowHorarios({
  visible, reserva, horarios, loading, onConfirmar, onRechazar, onClose,
}: FlowHorariosProps) {
  const hoy = diaSemanaHoy()
  const horariosHoy = horarios.filter(h => h.dia_semana === hoy)
  const otrosHorarios = horarios.filter(h => h.dia_semana !== hoy)

  const textoFranja = (h: HorarioComprador) =>
    `${DIAS[h.dia_semana]} ${h.hora_inicio.slice(0, 5)} - ${h.hora_fin.slice(0, 5)}`

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Clock size={20} color="#003246" />
            <Text style={styles.title}>Coordinar horario de recolección</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color="#64748b" />
            </TouchableOpacity>
          </View>

          <Text style={styles.sub}>
            El comprador tiene disponibilidad en estos horarios. Selecciona el que mejor te convenga:
          </Text>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {horariosHoy.length > 0 && (
              <>
                <Text style={styles.seccion}>Hoy (prioridad)</Text>
                {horariosHoy.map(h => (
                  <TouchableOpacity
                    key={h.id}
                    style={styles.opcion}
                    onPress={() => onConfirmar(textoFranja(h))}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <Check size={16} color="#55d23c" />
                    <Text style={styles.opcionText}>{textoFranja(h)}</Text>
                    <ChevronRight size={16} color="#94a3b8" />
                  </TouchableOpacity>
                ))}
              </>
            )}

            {otrosHorarios.length > 0 && (
              <>
                <Text style={styles.seccion}>Otros días disponibles</Text>
                {otrosHorarios.map(h => (
                  <TouchableOpacity
                    key={h.id}
                    style={[styles.opcion, styles.opcionSecundaria]}
                    onPress={() => onConfirmar(textoFranja(h))}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <Clock size={16} color="#0078aa" />
                    <Text style={styles.opcionText}>{textoFranja(h)}</Text>
                    <ChevronRight size={16} color="#94a3b8" />
                  </TouchableOpacity>
                ))}
              </>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.btnRechazar}
            onPress={onRechazar}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading
              ? <ActivityIndicator color="#ef4444" />
              : <Text style={styles.btnRechazarText}>No puedo en ningún horario</Text>
            }
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,50,70,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 32, maxHeight: '80%' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 20, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: '#003246' },
  closeBtn: { padding: 4 },
  sub: { fontSize: 13, color: '#64748b', paddingHorizontal: 20, paddingVertical: 12 },
  scroll: { maxHeight: 300 },
  seccion: { fontSize: 11, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 20, paddingVertical: 8 },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#f0fdf4', marginHorizontal: 16, marginBottom: 8, borderRadius: 12 },
  opcionSecundaria: { backgroundColor: '#f0f9ff' },
  opcionText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#003246' },
  btnRechazar: { marginHorizontal: 16, marginTop: 8, borderWidth: 1.5, borderColor: '#fca5a5', borderRadius: 12, height: 46, alignItems: 'center', justifyContent: 'center' },
  btnRechazarText: { fontSize: 14, fontWeight: '600', color: '#ef4444' },
})
