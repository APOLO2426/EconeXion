import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { useHistorialComprador } from "@/modules/subastas/hooks/useHistorialComprador";
import { useHistorialVendedor } from "@/modules/subastas/hooks/useHistorialVendedor";
import type { EstadoPublicacion, Publicacion } from "@/modules/subastas/types";
import { formatearFechaSubasta } from "@/modules/subastas/utils/subastas.utils";
import { router } from "expo-router";
import { ArrowLeft, Gavel } from "lucide-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ESTADOS_VENDEDOR: { key: EstadoPublicacion | "todas"; label: string }[] =
    [
        { key: "todas", label: "Todas" },
        { key: "disponible", label: "Programadas" },
        { key: "completado", label: "Completadas" },
        { key: "finalizado", label: "Finalizadas" },
    ];

export default function HistorialSubastasScreen() {
    const profile = useAuthStore((s) => s.profile);
    const [tab, setTab] = useState<"vendedor" | "comprador">("vendedor");
    const [estadoFiltro, setEstadoFiltro] = useState<
        EstadoPublicacion | undefined
    >(undefined);

    const historialVendedor = useHistorialVendedor(
        profile?.id ?? "",
        estadoFiltro,
    );
    const historialComprador = useHistorialComprador(profile?.id ?? "");

    const datosActivos =
        tab === "vendedor" ? historialVendedor.data : historialComprador.data;
    const isLoading =
        tab === "vendedor"
            ? historialVendedor.isLoading
            : historialComprador.isLoading;

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Historial de subastas</Text>
            </View>

            {/* Tabs vendedor / comprador */}
            <View style={styles.tabs}>
                {(["vendedor", "comprador"] as const).map((t) => (
                    <TouchableOpacity
                        key={t}
                        style={[styles.tab, tab === t && styles.tabActivo]}
                        onPress={() => setTab(t)}
                    >
                        <Text
                            style={[
                                styles.tabText,
                                tab === t && styles.tabTextoActivo,
                            ]}
                        >
                            {t === "vendedor"
                                ? "Como vendedor"
                                : "Como comprador"}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Filtros de estado — solo para la pestaña vendedor */}
            {tab === "vendedor" && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtros}
                >
                    {ESTADOS_VENDEDOR.map(({ key, label }) => (
                        <TouchableOpacity
                            key={key}
                            style={[
                                styles.chip,
                                (estadoFiltro ?? "todas") === key &&
                                    styles.chipActivo,
                            ]}
                            onPress={() =>
                                setEstadoFiltro(
                                    key === "todas"
                                        ? undefined
                                        : (key as EstadoPublicacion),
                                )
                            }
                        >
                            <Text
                                style={[
                                    styles.chipText,
                                    (estadoFiltro ?? "todas") === key &&
                                        styles.chipTextoActivo,
                                ]}
                            >
                                {label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}

            {isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={datosActivos ?? []}
                    keyExtractor={(item) => (item as Publicacion).id}
                    contentContainerStyle={styles.lista}
                    renderItem={({ item }) => {
                        const pub = item as Publicacion & { gano?: boolean };
                        return (
                            <TouchableOpacity
                                style={styles.card}
                                onPress={() =>
                                    router.push({
                                        pathname: "/subastas/detalle" as never,
                                        params: { id: pub.id },
                                    })
                                }
                                activeOpacity={0.85}
                            >
                                <View style={styles.cardHeader}>
                                    <Text
                                        style={styles.cardTitulo}
                                        numberOfLines={1}
                                    >
                                        {pub.titulo}
                                    </Text>
                                    <EstadoBadge
                                        estado={pub.estado}
                                        gano={pub.gano}
                                    />
                                </View>
                                <Text style={styles.cardCategoria}>
                                    {pub.categorias?.nombre ?? "-"}
                                </Text>
                                <View style={styles.cardFooter}>
                                    <Text style={styles.cardPrecio}>
                                        Bs {pub.precio.toFixed(2)}
                                    </Text>
                                    <Text style={styles.cardFecha}>
                                        {formatearFechaSubasta(pub.created_at)}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Gavel size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>
                                Sin subastas en este historial
                            </Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

function EstadoBadge({ estado, gano }: { estado: string; gano?: boolean }) {
    const cfg: Record<string, { label: string; color: string; bg: string }> = {
        disponible: { label: "Programada", color: "#0078aa", bg: "#e0f2fe" },
        en_curso: { label: "En curso", color: "#fff", bg: "#55d23c" },
        completado: { label: "Completada", color: "#fff", bg: "#003246" },
        expirado: { label: "Expirada", color: "#64748b", bg: "#f1f5f9" },
    };
    const b = cfg[estado] ?? cfg.expirado;
    const label =
        gano === true ? "🏆 Ganaste" : gano === false ? "No ganaste" : b.label;

    return (
        <View
            style={[
                badgeStyles.badge,
                { backgroundColor: gano === true ? "#55d23c" : b.bg },
            ]}
        >
            <Text
                style={[
                    badgeStyles.text,
                    { color: gano === true ? "#fff" : b.color },
                ]}
            >
                {label}
            </Text>
        </View>
    );
}

const badgeStyles = StyleSheet.create({
    badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    text: { fontSize: 10, fontWeight: "700" },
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
    tabs: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    tab: { flex: 1, paddingVertical: 14, alignItems: "center" },
    tabActivo: { borderBottomWidth: 2, borderBottomColor: "#003246" },
    tabText: { fontSize: 13, fontWeight: "600", color: "#94a3b8" },
    tabTextoActivo: { color: "#003246" },
    filtros: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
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
    cardTitulo: { flex: 1, fontSize: 14, fontWeight: "700", color: "#003246" },
    cardCategoria: { fontSize: 12, color: "#64748b" },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4,
    },
    cardPrecio: { fontSize: 14, fontWeight: "700", color: "#003246" },
    cardFecha: { fontSize: 11, color: "#94a3b8" },
    empty: { alignItems: "center", paddingTop: 60, gap: 12 },
    emptyText: { fontSize: 15, color: "#94a3b8", fontWeight: "600" },
});
