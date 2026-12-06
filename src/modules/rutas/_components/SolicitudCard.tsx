import { Clock, MapPin, User } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { SolicitudVendedor } from "../types";
import { nombreComprador, resumenSolicitud } from "../utils/rutas.utils";

interface SolicitudCardProps {
    solicitud: SolicitudVendedor;
    onResponder: () => void;
}

export function SolicitudCard({ solicitud, onResponder }: SolicitudCardProps) {
    const punto = solicitud.publicaciones.puntos_vendedor;

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <View style={styles.comprador}>
                    <User size={14} color="#003246" />
                    <Text style={styles.compradorText} numberOfLines={1}>
                        {nombreComprador(solicitud)}
                    </Text>
                </View>
                <View style={styles.badge}>
                    <Clock size={12} color="#b45309" />
                    <Text style={styles.badgeText}>Esperando tu respuesta</Text>
                </View>
            </View>

            <Text style={styles.pedido}>{resumenSolicitud(solicitud)}</Text>

            <View style={styles.infoRow}>
                <MapPin size={12} color="#64748b" />
                <Text style={styles.infoText} numberOfLines={1}>
                    {punto?.alias ??
                        punto?.zona_referencia ??
                        "Tu punto de entrega"}
                </Text>
                <Text style={styles.total}>
                    Bs {Number(solicitud.precio_total_estimado).toFixed(2)}
                </Text>
            </View>

            <TouchableOpacity
                style={styles.btn}
                onPress={onResponder}
                activeOpacity={0.85}
            >
                <Text style={styles.btnText}>Elegir horario</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        gap: 8,
        marginBottom: 12,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    comprador: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
    compradorText: { fontSize: 14, fontWeight: "700", color: "#003246" },
    badge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#fef3c7",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    badgeText: { fontSize: 11, fontWeight: "700", color: "#b45309" },
    pedido: { fontSize: 14, color: "#475569" },
    infoRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    infoText: { flex: 1, fontSize: 12, color: "#64748b" },
    total: { fontSize: 14, fontWeight: "700", color: "#55d23c" },
    btn: {
        marginTop: 4,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#003246",
        alignItems: "center",
        justifyContent: "center",
    },
    btnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
