import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Publicacion } from "../types";
import {
    estadoHistorialSubasta,
    formatearFechaSubasta,
    type EstadoHistorial,
} from "../utils/subastas.utils";

const BADGES: Record<
    EstadoHistorial,
    { label: string; color: string; bg: string }
> = {
    programada: { label: "Pendiente", color: "#0078aa", bg: "#e0f2fe" },
    en_curso: { label: "En curso", color: "#fff", bg: "#55d23c" },
    completada: { label: "Completada", color: "#fff", bg: "#003246" },
    expirada: { label: "Sin postores", color: "#64748b", bg: "#f1f5f9" },
    cerrada: { label: "Finalizada", color: "#64748b", bg: "#f1f5f9" },
};

interface Props {
    subasta: Publicacion & { gano?: boolean };
    // Como comprador el badge indica si ganó; como vendedor, el estado de la subasta
    modo: "vendedor" | "comprador";
    onPress: () => void;
}

export function HistorialSubastaCard({ subasta, modo, onPress }: Props) {
    const estado = estadoHistorialSubasta(subasta);
    const badge = badgeParaModo(estado, modo, subasta.gano);

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.85}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.titulo} numberOfLines={1}>
                    {subasta.titulo}
                </Text>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.badgeText, { color: badge.color }]}>
                        {badge.label}
                    </Text>
                </View>
            </View>
            <Text style={styles.categoria}>
                {subasta.categorias?.nombre ?? "-"}
            </Text>
            <View style={styles.footer}>
                <Text style={styles.precio}>
                    Base Bs {Number(subasta.precio).toFixed(2)}
                </Text>
                {subasta.fecha_cierre_subasta && (
                    <Text style={styles.fecha}>
                        Cierre:{" "}
                        {formatearFechaSubasta(subasta.fecha_cierre_subasta)}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );
}

function badgeParaModo(
    estado: EstadoHistorial,
    modo: Props["modo"],
    gano?: boolean,
) {
    if (modo === "comprador" && estado === "completada") {
        return gano
            ? { label: "🏆 Ganaste", color: "#fff", bg: "#55d23c" }
            : { label: "No ganaste", color: "#64748b", bg: "#f1f5f9" };
    }
    return BADGES[estado];
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 14,
        gap: 6,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    titulo: { flex: 1, fontSize: 14, fontWeight: "700", color: "#003246" },
    categoria: { fontSize: 12, color: "#64748b" },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4,
    },
    precio: { fontSize: 14, fontWeight: "700", color: "#003246" },
    fecha: { fontSize: 11, color: "#94a3b8" },
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    badgeText: { fontSize: 10, fontWeight: "700" },
});
