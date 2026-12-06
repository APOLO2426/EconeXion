import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import type { ReservaRuta, Ruta, RutaParada } from "@/modules/rutas/types";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { ArrowLeft, MapPin, Package } from "lucide-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../../../utils/supabase";

// -------------------------------------------------
// Servicio inline — historial de rutas del comprador
// -------------------------------------------------
type EstadoRuta = "activa" | "completada" | "cancelada";

interface RutaResumen extends Ruta {
    paradas: (RutaParada & { reservas: ReservaRuta | null })[];
}

async function getRutasHistorial(
    comprador_id: string,
    estadoFiltro?: EstadoRuta,
): Promise<RutaResumen[]> {
    let q = supabase
        .from("rutas")
        .select(
            `
      *,
      paradas:ruta_paradas (
        *,
        reservas (
          id, estado, cantidad_reservada, precio_total_estimado, franja_horaria_texto,
          cantidad_real_entregada,
          publicaciones ( id, titulo, unidad_medida )
        )
      )
    `,
        )
        .eq("comprador_id", comprador_id)
        .order("created_at", { ascending: false });

    if (estadoFiltro) {
        q = q.eq("estado", estadoFiltro);
    }

    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as RutaResumen[];
}

// -------------------------------------------------
// Pantalla
// -------------------------------------------------
const FILTROS: { key: EstadoRuta | "todas"; label: string }[] = [
    { key: "todas", label: "Todas" },
    { key: "activa", label: "Activa" },
    { key: "completada", label: "Completadas" },
    { key: "cancelada", label: "Canceladas" },
];

export default function HistorialRutasScreen() {
    const profile = useAuthStore((s) => s.profile);
    const [estadoFiltro, setEstadoFiltro] = useState<EstadoRuta | undefined>();

    const { data, isLoading, refetch, isRefetching } = useQuery({
        queryKey: ["rutas", "historial", profile?.id, estadoFiltro],
        queryFn: () => getRutasHistorial(profile?.id ?? "", estadoFiltro),
        enabled: !!profile?.id,
    });

    return (
        <SafeAreaView style={styles.safe}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Historial de rutas</Text>
            </View>

            {/* Filtros de estado */}
            <View style={styles.filtrosRow}>
                {FILTROS.map(({ key, label }) => {
                    const activo = (estadoFiltro ?? "todas") === key;
                    return (
                        <TouchableOpacity
                            key={key}
                            style={[styles.chip, activo && styles.chipActivo]}
                            onPress={() =>
                                setEstadoFiltro(
                                    key === "todas"
                                        ? undefined
                                        : (key as EstadoRuta),
                                )
                            }
                        >
                            <Text
                                style={[
                                    styles.chipText,
                                    activo && styles.chipTextoActivo,
                                ]}
                            >
                                {label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Lista */}
            {isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={data ?? []}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.lista}
                    onRefresh={refetch}
                    refreshing={isRefetching}
                    renderItem={({ item }) => <RutaCard ruta={item} />}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <MapPin size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>
                                Sin rutas en este historial
                            </Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

// -------------------------------------------------
// Componente de tarjeta de ruta
// -------------------------------------------------
function RutaCard({ ruta }: { ruta: RutaResumen }) {
    const paradasCompletadas = ruta.paradas.filter((p) => p.completada).length;
    const totalParadas = ruta.paradas.length;
    const fecha = new Date(ruta.created_at).toLocaleDateString("es-BO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    return (
        <View style={cardStyles.card}>
            {/* Fila superior: fecha y badge */}
            <View style={cardStyles.header}>
                <Text style={cardStyles.fecha}>{fecha}</Text>
                <EstadoBadge estado={ruta.estado} />
            </View>

            {/* Métricas */}
            <View style={cardStyles.metricas}>
                {ruta.distancia_total_km != null && (
                    <MetricaItem
                        icono={<MapPin size={13} color="#0078aa" />}
                        valor={`${ruta.distancia_total_km.toFixed(1)} km`}
                    />
                )}
                {ruta.duracion_estimada_min != null && (
                    <MetricaItem
                        icono={<Package size={13} color="#0078aa" />}
                        valor={`${ruta.duracion_estimada_min} min`}
                    />
                )}
                <MetricaItem
                    icono={<MapPin size={13} color="#55d23c" />}
                    valor={`${paradasCompletadas}/${totalParadas} paradas`}
                />
            </View>

            {/* Lista de paradas (máx 3 visibles) */}
            {ruta.paradas.slice(0, 3).map((p, i) => {
                const titulo = (
                    p.reservas?.publicaciones as { titulo?: string } | null
                )?.titulo;
                const cantidad =
                    p.reservas?.cantidad_real_entregada ??
                    p.reservas?.cantidad_reservada;
                const unidad = (
                    p.reservas?.publicaciones as {
                        unidad_medida?: string;
                    } | null
                )?.unidad_medida;

                return (
                    <View key={p.id} style={cardStyles.parada}>
                        <View
                            style={[
                                cardStyles.paradaNum,
                                p.completada && cardStyles.paradaNumOk,
                            ]}
                        >
                            <Text style={cardStyles.paradaNumText}>
                                {i + 1}
                            </Text>
                        </View>
                        <Text style={cardStyles.paradaTitulo} numberOfLines={1}>
                            {titulo ?? "Material"}
                            {cantidad != null
                                ? `  ·  ${cantidad} ${unidad ?? ""}`
                                : ""}
                        </Text>
                        {p.completada && <Text style={cardStyles.ok}>✓</Text>}
                    </View>
                );
            })}
            {ruta.paradas.length > 3 && (
                <Text style={cardStyles.masParadas}>
                    +{ruta.paradas.length - 3} paradas más
                </Text>
            )}

            {/* Botón "Continuar ruta" si está activa */}
            {ruta.estado === "activa" && (
                <TouchableOpacity
                    style={cardStyles.btnContinuar}
                    onPress={() => router.push("/rutas/ruta-activa" as never)}
                >
                    <Text style={cardStyles.btnContinuarText}>
                        Continuar ruta →
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

function MetricaItem({
    icono,
    valor,
}: {
    icono: React.ReactNode;
    valor: string;
}) {
    return (
        <View style={metricaStyles.row}>
            {icono}
            <Text style={metricaStyles.valor}>{valor}</Text>
        </View>
    );
}

function EstadoBadge({ estado }: { estado: string }) {
    const cfg: Record<string, { label: string; color: string; bg: string }> = {
        activa: { label: "En curso", color: "#fff", bg: "#0078aa" },
        completada: { label: "Completada", color: "#fff", bg: "#55d23c" },
        cancelada: { label: "Cancelada", color: "#64748b", bg: "#f1f5f9" },
    };
    const b = cfg[estado] ?? cfg.cancelada;
    return (
        <View style={[badgeStyles.badge, { backgroundColor: b.bg }]}>
            <Text style={[badgeStyles.text, { color: b.color }]}>
                {b.label}
            </Text>
        </View>
    );
}

const badgeStyles = StyleSheet.create({
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    text: { fontSize: 10, fontWeight: "700" },
});

const metricaStyles = StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: 4 },
    valor: { fontSize: 12, color: "#475569", fontWeight: "600" },
});

const cardStyles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 14,
        gap: 10,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    fecha: { fontSize: 13, fontWeight: "700", color: "#003246" },
    metricas: { flexDirection: "row", gap: 16, flexWrap: "wrap" },
    parada: { flexDirection: "row", alignItems: "center", gap: 8 },
    paradaNum: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#e2e8f0",
        alignItems: "center",
        justifyContent: "center",
    },
    paradaNumOk: { backgroundColor: "#55d23c" },
    paradaNumText: { fontSize: 10, fontWeight: "800", color: "#fff" },
    paradaTitulo: { flex: 1, fontSize: 13, color: "#475569" },
    ok: { fontSize: 12, color: "#55d23c", fontWeight: "700" },
    masParadas: { fontSize: 12, color: "#94a3b8", paddingLeft: 28 },
    btnContinuar: {
        marginTop: 4,
        backgroundColor: "#003246",
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
    },
    btnContinuarText: { fontSize: 13, fontWeight: "700", color: "#fff" },
});

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#003246",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
    filtrosRow: {
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 8,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
    },
    chipActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    chipText: { fontSize: 12, fontWeight: "600", color: "#64748b" },
    chipTextoActivo: { color: "#fff" },
    centered: { flex: 1, alignItems: "center", justifyContent: "center" },
    lista: { padding: 16, gap: 10 },
    empty: { alignItems: "center", paddingTop: 60, gap: 12 },
    emptyText: { fontSize: 15, color: "#94a3b8", fontWeight: "600" },
});
