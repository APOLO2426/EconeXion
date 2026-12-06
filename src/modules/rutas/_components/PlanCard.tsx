import { View, Text, StyleSheet } from 'react-native'
import { Check, MapPin, Route, Tag, type LucideIcon } from 'lucide-react-native'
import type { PlanSuscripcion } from '../types'
import {
  formatearFechaFinPlan,
  textoCategoriasPlan,
  textoPrecioPlan,
  textoPuntosPlan,
  textoRutasPlan,
  textoUsoRutas,
} from '../utils/planes.utils'

interface PlanCardProps {
  plan: PlanSuscripcion
  esActual: boolean
  fechaFin?: string | null
  rutasUsadas?: number
}

function Beneficio({ Icono, texto }: { Icono: LucideIcon; texto: string }) {
  return (
    <View style={styles.beneficio}>
      <Icono size={16} color="#0078aa" />
      <Text style={styles.beneficioText}>{texto}</Text>
    </View>
  )
}

export function PlanCard({ plan, esActual, fechaFin, rutasUsadas = 0 }: PlanCardProps) {
  const esGratis = plan.precio_mensual_bs <= 0
  const uso = esActual ? textoUsoRutas(plan, rutasUsadas) : null

  return (
    <View style={[styles.card, esActual && styles.cardActual]}>
      <View style={styles.cabecera}>
        <Text style={styles.nombre}>{plan.nombre}</Text>
        {esActual && (
          <View style={styles.badge}>
            <Check size={12} color="#003246" strokeWidth={3} />
            <Text style={styles.badgeText}>Tu plan</Text>
          </View>
        )}
      </View>

      <View style={styles.precioFila}>
        <Text style={styles.precio}>{textoPrecioPlan(plan)}</Text>
        {!esGratis && <Text style={styles.periodo}>/mes</Text>}
      </View>

      <View style={styles.divisor} />

      <View style={styles.beneficios}>
        <Beneficio Icono={MapPin} texto={textoPuntosPlan(plan)} />
        <Beneficio Icono={Route} texto={textoRutasPlan(plan)} />
        <Beneficio Icono={Tag} texto={textoCategoriasPlan(plan)} />
      </View>

      {esActual && (uso || fechaFin) && (
        <View style={styles.estado}>
          {uso && <Text style={styles.estadoText}>{uso}</Text>}
          {fechaFin && <Text style={styles.estadoText}>Vigente hasta el {formatearFechaFinPlan(fechaFin)}</Text>}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  cardActual: { borderColor: '#55d23c', borderWidth: 2 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nombre: { flex: 1, fontSize: 18, fontWeight: '800', color: '#003246' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: '#003246' },
  precioFila: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  precio: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  periodo: { fontSize: 14, color: '#64748b', marginBottom: 4 },
  divisor: { height: 1, backgroundColor: '#f1f5f9' },
  beneficios: { gap: 8 },
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  beneficioText: { flex: 1, fontSize: 14, color: '#334155' },
  estado: { backgroundColor: '#f8fafc', borderRadius: 8, padding: 12, gap: 4 },
  estadoText: { fontSize: 12, color: '#64748b' },
})
