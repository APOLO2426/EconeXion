import { CheckCircle2 } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getCategoriaVisual } from "../utils/categoria.config";
import { redondearCantidad } from "../utils/rutas.utils";

interface NecesidadBannerProps {
    categoriaNombre: string;
    unidad: string;
    necesaria: number;
    enCarrito: number;
    onCambiar: () => void;
}

/**
 * Progreso de la cantidad que el comprador necesita vs. lo que ya tiene en el carrito
 */
export function NecesidadBanner({
    categoriaNombre,
    unidad,
    necesaria,
    enCarrito,
    onCambiar,
}: NecesidadBannerProps) {
    const { Icono, color } = getCategoriaVisual(categoriaNombre);
    const faltan = redondearCantidad(Math.max(0, necesaria - enCarrito));
    const progreso = Math.min(1, enCarrito / necesaria);
    const cubierto = faltan === 0;

    return (
        <View style={styles.wrapper}>
            <View style={styles.row}>
                <View style={[styles.icono, { backgroundColor: color }]}>
                    <Icono size={14} color="#fff" />
                </View>
                <View style={styles.info}>
                    <Text style={styles.titulo}>
                        {necesaria} {unidad} de {categoriaNombre}
                    </Text>
                    {cubierto ? (
                        <View style={styles.cubiertoRow}>
                            <CheckCircle2 size={12} color="#16a34a" />
                            <Text style={styles.cubierto}>
                                Cantidad cubierta, ya puedes generar tu ruta
                            </Text>
                        </View>
                    ) : (
                        <Text style={styles.sub}>
                            {redondearCantidad(enCarrito)} en carrito · faltan{" "}
                            {faltan} {unidad}
                        </Text>
                    )}
                </View>
                <TouchableOpacity onPress={onCambiar} hitSlop={8}>
                    <Text style={styles.cambiar}>Cambiar</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.barra}>
                <View
                    style={[
                        styles.barraRelleno,
                        {
                            width: `${progreso * 100}%`,
                            backgroundColor: cubierto ? "#55d23c" : color,
                        },
                    ]}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: "#fff",
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    row: { flexDirection: "row", alignItems: "center", gap: 12 },
    icono: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    info: { flex: 1, gap: 2 },
    titulo: { fontSize: 14, fontWeight: "700", color: "#003246" },
    sub: { fontSize: 12, color: "#64748b" },
    cubiertoRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    cubierto: { fontSize: 12, fontWeight: "600", color: "#16a34a" },
    cambiar: { fontSize: 13, fontWeight: "700", color: "#0078aa" },
    barra: {
        height: 4,
        borderRadius: 2,
        backgroundColor: "#f1f5f9",
        overflow: "hidden",
    },
    barraRelleno: { height: 4, borderRadius: 2 },
});
