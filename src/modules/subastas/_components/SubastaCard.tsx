import { Clock, Tag } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Publicacion } from "../types";
import { calcularEstadoSubasta } from "../utils";
import { formatearTiempo, segundosRestantes } from "../utils/subastas.utils";

interface SubastaCardProps {
    subasta: Publicacion;
    onPress: () => void;
    mejorPuja?: number | null;
}

const ESTADO_BADGE: Record<
    string,
    { label: string; color: string; bg: string }
> = {
    disponible: { label: "Programada", color: "#0078aa", bg: "#e0f2fe" },
    en_curso: { label: "En curso", color: "#fff", bg: "#55d23c" },
    completado: { label: "Completada", color: "#fff", bg: "#003246" },
    expirado: { label: "Expirada", color: "#64748b", bg: "#f1f5f9" },
    finalizado: { label: "Finalizada", color: "#fff", bg: "#94a3b8" },
    agotado: { label: "Agotado", color: "#fff", bg: "#ef4444" },
};

export function SubastaCard({ subasta, onPress, mejorPuja }: SubastaCardProps) {
    const estadoCalculado = calcularEstadoSubasta(subasta);

    const [segundos, setSegundos] = useState(() =>
        subasta.fecha_cierre_subasta
            ? segundosRestantes(subasta.fecha_cierre_subasta)
            : 0,
    );

    useEffect(() => {
        if (estadoCalculado !== "en_curso" || !subasta.fecha_cierre_subasta)
            return;
        const interval = setInterval(() => {
            setSegundos(segundosRestantes(subasta.fecha_cierre_subasta!));
        }, 1000);
        return () => clearInterval(interval);
    }, [estadoCalculado, subasta.fecha_cierre_subasta]);

    const badge = ESTADO_BADGE[estadoCalculado] ?? ESTADO_BADGE.expirado;
    const imagenUrl = subasta.imagenes?.[0];

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.85}
        >
            {imagenUrl ? (
                <Image
                    source={{ uri: imagenUrl }}
                    style={styles.imagen}
                    resizeMode="cover"
                />
            ) : (
                <View style={[styles.imagen, styles.imagenPlaceholder]}>
                    <Tag size={28} color="#94a3b8" />
                </View>
            )}

            <View style={styles.body}>
                <View style={styles.headerRow}>
                    <Text style={styles.titulo} numberOfLines={1}>
                        {subasta.titulo}
                    </Text>
                    <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                        <Text
                            style={[styles.badgeText, { color: badge.color }]}
                        >
                            {badge.label}
                        </Text>
                    </View>
                </View>

                <Text style={styles.categoria}>
                    {subasta.categorias?.nombre ?? ""}
                </Text>

                <View style={styles.footerRow}>
                    <Text style={styles.monto}>
                        Bs{" "}
                        {mejorPuja != null
                            ? mejorPuja.toFixed(2)
                            : subasta.precio.toFixed(2)}
                    </Text>
                    {estadoCalculado === "en_curso" && (
                        <View style={styles.timer}>
                            <Clock size={12} color="#55d23c" />
                            <Text style={styles.timerText}>
                                {formatearTiempo(segundos)}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 14,
        overflow: "hidden",
        marginBottom: 12,
        elevation: 2,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
    },
    imagen: { width: 90, height: 90 },
    imagenPlaceholder: {
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    body: { flex: 1, padding: 12, gap: 4 },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    titulo: { flex: 1, fontSize: 14, fontWeight: "700", color: "#003246" },
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    badgeText: { fontSize: 10, fontWeight: "700" },
    categoria: { fontSize: 12, color: "#64748b" },
    footerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 4,
    },
    monto: { fontSize: 15, fontWeight: "800", color: "#003246" },
    timer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#f0fdf4",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    timerText: { fontSize: 12, fontWeight: "700", color: "#16a34a" },
});
