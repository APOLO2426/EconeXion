import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import { ShoppingCart, Star, MapPin, Package } from 'lucide-react-native'
import type { PuntoVendedorMapa, PublicacionRuta } from '../types'
import { scoreVisibilidad } from '../utils/rutas.utils'

interface PuntoPanelProps {
  punto: PuntoVendedorMapa
  enCarrito: boolean
  onAgregar: (publicacion: PublicacionRuta, cantidad: number) => void
  onRemover: () => void
  limitePlan: boolean
}

export function PuntoPanel({ punto, enCarrito, onAgregar, onRemover, limitePlan }: PuntoPanelProps) {
  const vendedor = punto.profiles
  const publicacion = punto.publicaciones?.[0]
  const score = vendedor ? scoreVisibilidad(vendedor.calificacion_vendedor, vendedor.total_rechazos) : 0

  if (!publicacion) return null

  return (
    <View style={styles.panel}>
      <View style={styles.headerRow}>
        <View style={styles.info}>
          <Text style={styles.alias}>{punto.alias ?? 'Punto de entrega'}</Text>
          <View style={styles.zonaRow}>
            <MapPin size={12} color="#64748b" />
            <Text style={styles.zona}>{punto.zona_referencia ?? 'Zona no especificada'}</Text>
          </View>
        </View>
        <View style={styles.scoreBox}>
          <Star size={12} color="#f59e0b" />
          <Text style={styles.scoreText}>{score.toFixed(1)}</Text>
        </View>
      </View>

      <View style={styles.productoRow}>
        {publicacion.imagenes?.[0] ? (
          <Image source={{ uri: publicacion.imagenes[0] }} style={styles.imagen} />
        ) : (
          <View style={[styles.imagen, styles.imagenPlaceholder]}>
            <Package size={20} color="#94a3b8" />
          </View>
        )}
        <View style={styles.productoInfo}>
          <Text style={styles.productoTitulo} numberOfLines={1}>{publicacion.titulo}</Text>
          <Text style={styles.categoria}>{publicacion.categorias?.nombre}</Text>
          <Text style={styles.cantidad}>
            {publicacion.cantidad_disponible} {publicacion.unidad_medida} disponibles
          </Text>
          <Text style={styles.precio}>
            {publicacion.precio === 0 ? 'Gratis' : `Bs ${publicacion.precio.toFixed(2)} / ${publicacion.unidad_medida}`}
          </Text>
        </View>
      </View>

      {enCarrito ? (
        <TouchableOpacity style={styles.btnRemover} onPress={onRemover} activeOpacity={0.8}>
          <Text style={styles.btnRemoverText}>✓ En carrito — Remover</Text>
        </TouchableOpacity>
      ) : limitePlan ? (
        <View style={styles.btnBloqueado}>
          <Text style={styles.btnBloqueadoText}>Límite de puntos alcanzado</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.btnAgregar}
          onPress={() => onAgregar(publicacion, publicacion.cantidad_disponible)}
          activeOpacity={0.8}
        >
          <ShoppingCart size={16} color="#fff" />
          <Text style={styles.btnAgregarText}>Agregar al carrito</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderRadius: 20, padding: 16, gap: 12, elevation: 8, shadowColor: '#003246', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  info: { flex: 1, gap: 4 },
  alias: { fontSize: 15, fontWeight: '700', color: '#003246' },
  zonaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  zona: { fontSize: 12, color: '#64748b' },
  scoreBox: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#fef3c7', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  scoreText: { fontSize: 12, fontWeight: '700', color: '#92400e' },
  productoRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  imagen: { width: 64, height: 64, borderRadius: 10 },
  imagenPlaceholder: { backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  productoInfo: { flex: 1, gap: 2 },
  productoTitulo: { fontSize: 14, fontWeight: '700', color: '#003246' },
  categoria: { fontSize: 11, color: '#0078aa' },
  cantidad: { fontSize: 12, color: '#475569' },
  precio: { fontSize: 13, fontWeight: '700', color: '#55d23c' },
  btnAgregar: { backgroundColor: '#55d23c', borderRadius: 12, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnAgregarText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  btnRemover: { backgroundColor: '#f0fdf4', borderRadius: 12, height: 46, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#55d23c' },
  btnRemoverText: { fontSize: 14, fontWeight: '600', color: '#16a34a' },
  btnBloqueado: { backgroundColor: '#f1f5f9', borderRadius: 12, height: 46, alignItems: 'center', justifyContent: 'center' },
  btnBloqueadoText: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
})
