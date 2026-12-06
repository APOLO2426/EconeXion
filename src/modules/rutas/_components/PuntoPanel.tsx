import {
    MapPin,
    Package,
    ShoppingCart,
    SlidersHorizontal,
    Star,
} from "lucide-react-native";
import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { PublicacionRuta, PuntoVendedorMapa } from "../types";
import { redondearCantidad, scoreVisibilidad } from "../utils/rutas.utils";
import { CantidadSelector } from "./CantidadSelector";

interface PuntoPanelProps {
    punto: PuntoVendedorMapa;
    /** Publicación del material que busca el comprador */
    publicacion: PublicacionRuta | undefined;
    /** Cantidad ya agregada al carrito desde este punto (null si no está en el carrito) */
    cantidadEnCarrito: number | null;
    /** Cuánto le falta cubrir al comprador de este material (null si aún no indicó su necesidad) */
    restante: number | null;
    onAgregar: (publicacion: PublicacionRuta, cantidad: number) => void;
    onRemover: () => void;
    /** Abre el filtro de material + cantidad */
    onDefinirNecesidad: () => void;
    limitePlan: boolean;
    /** Vendedores: solo ven la información, no pueden agregar al carrito */
    soloLectura?: boolean;
}

export function PuntoPanel({
    punto,
    publicacion,
    cantidadEnCarrito,
    restante,
    onAgregar,
    onRemover,
    onDefinirNecesidad,
    limitePlan,
    soloLectura = false,
}: PuntoPanelProps) {
    const vendedor = punto.profiles;
    const score = vendedor
        ? scoreVisibilidad(
              vendedor.calificacion_vendedor,
              vendedor.total_rechazos,
          )
        : 0;

    const disponible = Number(publicacion?.cantidad_disponible ?? 0);
    // Se toma solo lo que falta: el resto queda disponible para otros compradores
    const maximo =
        restante === null
            ? 0
            : redondearCantidad(Math.min(disponible, Math.max(0, restante)));
    const [cantidad, setCantidad] = useState(maximo);

    if (!publicacion) return null;

    const precio = Number(publicacion.precio);
    const unidad = publicacion.unidad_medida;

    const renderAccion = () => {
        if (soloLectura) {
            return (
                <View style={styles.btnBloqueado}>
                    <Text style={styles.btnBloqueadoText}>
                        Cambia a comprador en tu perfil para comprar
                    </Text>
                </View>
            );
        }
        if (cantidadEnCarrito !== null) {
            return (
                <TouchableOpacity
                    style={styles.btnRemover}
                    onPress={onRemover}
                    activeOpacity={0.8}
                >
                    <Text style={styles.btnRemoverText}>
                        ✓ {cantidadEnCarrito} {unidad} en carrito · Quitar
                    </Text>
                </TouchableOpacity>
            );
        }
        if (restante === null) {
            return (
                <TouchableOpacity
                    style={styles.btnSecundario}
                    onPress={onDefinirNecesidad}
                    activeOpacity={0.8}
                >
                    <SlidersHorizontal size={16} color="#003246" />
                    <Text style={styles.btnSecundarioText}>
                        Indica cuánto necesitas para agregar
                    </Text>
                </TouchableOpacity>
            );
        }
        if (maximo <= 0) {
            // Ya cubrió lo que necesitaba: para sumar este punto debe aumentar la cantidad
            return (
                <View style={styles.cubiertoBox}>
                    <Text style={styles.cubiertoText}>
                        Ya cubriste la cantidad que necesitas
                    </Text>
                    <TouchableOpacity
                        style={styles.btnSecundario}
                        onPress={onDefinirNecesidad}
                        activeOpacity={0.8}
                    >
                        <SlidersHorizontal size={16} color="#003246" />
                        <Text style={styles.btnSecundarioText}>
                            Necesito más · cambiar cantidad
                        </Text>
                    </TouchableOpacity>
                </View>
            );
        }
        if (limitePlan) {
            return (
                <View style={styles.btnBloqueado}>
                    <Text style={styles.btnBloqueadoText}>
                        Límite de puntos alcanzado
                    </Text>
                </View>
            );
        }
        return (
            <View style={styles.agregarBox}>
                <CantidadSelector
                    valor={cantidad}
                    max={maximo}
                    unidad={unidad}
                    onChange={setCantidad}
                />
                <TouchableOpacity
                    style={[
                        styles.btnAgregar,
                        cantidad <= 0 && styles.btnAgregarDisabled,
                    ]}
                    onPress={() => onAgregar(publicacion, cantidad)}
                    disabled={cantidad <= 0}
                    activeOpacity={0.8}
                >
                    <ShoppingCart size={16} color="#fff" />
                    <Text style={styles.btnAgregarText}>
                        Agregar {cantidad} {unidad}
                        {precio > 0
                            ? ` · ≈ Bs ${(cantidad * precio).toFixed(2)}`
                            : ""}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.panel}>
            <View style={styles.headerRow}>
                <View style={styles.info}>
                    <Text style={styles.alias}>
                        {punto.alias ?? "Punto de entrega"}
                    </Text>
                    <View style={styles.zonaRow}>
                        <MapPin size={12} color="#64748b" />
                        <Text style={styles.zona}>
                            {punto.zona_referencia ?? "Zona no especificada"}
                        </Text>
                    </View>
                </View>
                <View style={styles.scoreBox}>
                    <Star size={12} color="#f59e0b" />
                    <Text style={styles.scoreText}>{score.toFixed(1)}</Text>
                </View>
            </View>

            <View style={styles.productoRow}>
                {publicacion.imagenes?.[0] ? (
                    <Image
                        source={{ uri: publicacion.imagenes[0] }}
                        style={styles.imagen}
                    />
                ) : (
                    <View style={[styles.imagen, styles.imagenPlaceholder]}>
                        <Package size={20} color="#94a3b8" />
                    </View>
                )}
                <View style={styles.productoInfo}>
                    <Text style={styles.productoTitulo} numberOfLines={1}>
                        {publicacion.titulo}
                    </Text>
                    <Text style={styles.categoria}>
                        {publicacion.categorias?.nombre}
                    </Text>
                    <Text style={styles.cantidad}>
                        {disponible} {unidad} disponibles
                    </Text>
                    <Text style={styles.precio}>
                        {precio === 0
                            ? "Gratis"
                            : `Bs ${precio.toFixed(2)} / ${unidad}`}
                        {precio > 0 && (
                            <Text style={styles.precioSugerido}>
                                {" "}
                                · sugerido
                            </Text>
                        )}
                    </Text>
                    {precio > 0 && (
                        <Text style={styles.negociable}>
                            Negociable en persona al momento de la entrega
                        </Text>
                    )}
                </View>
            </View>

            {renderAccion()}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 16,
        gap: 12,
        elevation: 8,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    info: { flex: 1, gap: 4 },
    alias: { fontSize: 15, fontWeight: "700", color: "#003246" },
    zonaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    zona: { fontSize: 12, color: "#64748b" },
    scoreBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        backgroundColor: "#fef3c7",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    scoreText: { fontSize: 12, fontWeight: "700", color: "#92400e" },
    productoRow: { flexDirection: "row", gap: 12, alignItems: "center" },
    imagen: { width: 64, height: 64, borderRadius: 10 },
    imagenPlaceholder: {
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    productoInfo: { flex: 1, gap: 2 },
    productoTitulo: { fontSize: 14, fontWeight: "700", color: "#003246" },
    categoria: { fontSize: 11, color: "#0078aa" },
    cantidad: { fontSize: 12, color: "#475569" },
    precio: { fontSize: 13, fontWeight: "700", color: "#55d23c" },
    precioSugerido: { fontSize: 11, fontWeight: "600", color: "#64748b" },
    negociable: { fontSize: 11, color: "#64748b" },
    agregarBox: { gap: 8 },
    btnAgregar: {
        backgroundColor: "#55d23c",
        borderRadius: 12,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    btnAgregarDisabled: { backgroundColor: "#94a3b8" },
    btnAgregarText: { fontSize: 14, fontWeight: "700", color: "#fff" },
    btnSecundario: {
        borderRadius: 12,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderWidth: 1.5,
        borderColor: "#003246",
    },
    btnSecundarioText: { fontSize: 14, fontWeight: "700", color: "#003246" },
    btnRemover: {
        backgroundColor: "#f0fdf4",
        borderRadius: 12,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#55d23c",
    },
    btnRemoverText: { fontSize: 14, fontWeight: "600", color: "#16a34a" },
    btnBloqueado: {
        backgroundColor: "#f1f5f9",
        borderRadius: 12,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
    },
    btnBloqueadoText: { fontSize: 13, color: "#94a3b8", fontWeight: "600" },
    cubiertoBox: { gap: 8 },
    cubiertoText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#16a34a",
        textAlign: "center",
    },
});
