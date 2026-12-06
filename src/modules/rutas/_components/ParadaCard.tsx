import { CheckCircle, Clock, MapPin } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { RutaParada } from "../types";

interface ParadaCardProps {
    parada: RutaParada;
    esSiguiente: boolean;
    onCompletar: () => void;
}

const ESTADO_CONFIG: Record<
    string,
    { color: string; bg: string; label: string }
> = {
    pendiente_horario: {
        color: "#f59e0b",
        bg: "#fef3c7",
        label: "Coordinando horario",
    },
    reservado: { color: "#0078aa", bg: "#e0f2fe", label: "Confirmado" },
    en_ruta: { color: "#55d23c", bg: "#f0fdf4", label: "En ruta" },
    completado: { color: "#64748b", bg: "#f1f5f9", label: "Completado" },
    cancelado: { color: "#ef4444", bg: "#fef2f2", label: "Cancelado" },
};

export function ParadaCard({
    parada,
    esSiguiente,
    onCompletar,
}: ParadaCardProps) {
    const reserva = parada.reservas;
    const pub = reserva?.publicaciones;
    const punto = (pub as any)?.puntos_vendedor;
    const estado = reserva?.estado ?? "reservado";
    const cfg = ESTADO_CONFIG[estado] ?? ESTADO_CONFIG.reservado;

    return (
        <View style={[styles.card, esSiguiente && styles.cardActiva]}>
            <View style={styles.orden}>
                <Text style={styles.ordenNum}>{parada.orden_visita}</Text>
            </View>

            <View style={styles.body}>
                <View style={styles.headerRow}>
                    <Text style={styles.titulo} numberOfLines={1}>
                        {pub?.titulo ?? "Producto"}
                    </Text>
                    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
                        <Text style={[styles.badgeText, { color: cfg.color }]}>
                            {cfg.label}
                        </Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <MapPin size={12} color="#64748b" />
                    <Text style={styles.infoText}>
                        {estado === "en_ruta" || estado === "completado"
                            ? (punto?.direccion_textual ?? punto?.alias)
                            : (punto?.zona_referencia ??
                              punto?.alias ??
                              "Dirección disponible al iniciar")}
                    </Text>
                </View>

                {reserva?.franja_horaria_texto && (
                    <View style={styles.infoRow}>
                        <Clock size={12} color="#0078aa" />
                        <Text style={[styles.infoText, { color: "#0078aa" }]}>
                            {reserva.franja_horaria_texto}
                        </Text>
                    </View>
                )}

                <Text style={styles.cantidad}>
                    {reserva?.cantidad_reservada} {pub?.unidad_medida} · ≈ Bs{" "}
                    {Number(reserva?.precio_total_estimado ?? 0).toFixed(2)}{" "}
                    sugerido
                </Text>

                {esSiguiente && estado === "en_ruta" && !parada.completada && (
                    <TouchableOpacity
                        style={styles.btnCompletar}
                        onPress={onCompletar}
                        activeOpacity={0.8}
                    >
                        <CheckCircle size={16} color="#fff" />
                        <Text style={styles.btnCompletarText}>
                            Marcar como entregado
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 12,
        gap: 12,
        marginBottom: 10,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    cardActiva: { borderWidth: 2, borderColor: "#55d23c" },
    orden: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#003246",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 2,
    },
    ordenNum: { fontSize: 13, fontWeight: "800", color: "#fff" },
    body: { flex: 1, gap: 6 },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    titulo: { flex: 1, fontSize: 13, fontWeight: "700", color: "#003246" },
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    badgeText: { fontSize: 10, fontWeight: "700" },
    infoRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    infoText: { fontSize: 11, color: "#64748b", flex: 1 },
    cantidad: { fontSize: 12, fontWeight: "600", color: "#475569" },
    btnCompletar: {
        backgroundColor: "#55d23c",
        borderRadius: 10,
        height: 38,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginTop: 4,
    },
    btnCompletarText: { fontSize: 13, fontWeight: "700", color: "#fff" },
});
