import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { HistorialSubastaCard } from "@/modules/subastas/_components/HistorialSubastaCard";
import { useHistorialComprador } from "@/modules/subastas/hooks/useHistorialComprador";
import { useHistorialVendedor } from "@/modules/subastas/hooks/useHistorialVendedor";
import type { Publicacion } from "@/modules/subastas/types";
import {
    ESTADOS_HISTORIAL,
    estadoHistorialSubasta,
    type EstadoHistorial,
} from "@/modules/subastas/utils/subastas.utils";
import { router } from "expo-router";
import { ArrowLeft, Gavel } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "vendedor" | "comprador";
type FilaHistorial = Publicacion & { gano?: boolean };

export default function HistorialSubastasScreen() {
    const profile = useAuthStore((s) => s.profile);
    const [tab, setTab] = useState<Tab>(
        profile?.rol_activo === "vendedor" ? "vendedor" : "comprador",
    );
    const [estadoFiltro, setEstadoFiltro] = useState<EstadoHistorial | null>(
        null,
    );

    const historialVendedor = useHistorialVendedor(profile?.id ?? "");
    const historialComprador = useHistorialComprador(profile?.id ?? "");
    const query = tab === "vendedor" ? historialVendedor : historialComprador;

    // El estado real se calcula con la fecha de cierre, por eso se filtra en cliente
    const filas = useMemo<FilaHistorial[]>(() => {
        const data: FilaHistorial[] = query.data ?? [];
        if (tab !== "vendedor" || !estadoFiltro) return data;
        return data.filter((p) => estadoHistorialSubasta(p) === estadoFiltro);
    }, [query.data, tab, estadoFiltro]);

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
                                ? "Mis subastas"
                                : "Donde participé"}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Filtros de estado — solo para la pestaña vendedor (RF-20) */}
            {tab === "vendedor" && (
                <View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filtros}
                    >
                        <FiltroChip
                            label="Todas"
                            activo={estadoFiltro === null}
                            onPress={() => setEstadoFiltro(null)}
                        />
                        {ESTADOS_HISTORIAL.map(({ key, label }) => (
                            <FiltroChip
                                key={key}
                                label={label}
                                activo={estadoFiltro === key}
                                onPress={() => setEstadoFiltro(key)}
                            />
                        ))}
                    </ScrollView>
                </View>
            )}

            {query.isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={filas}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.lista}
                    renderItem={({ item }) => (
                        <HistorialSubastaCard
                            subasta={item}
                            modo={tab}
                            onPress={() =>
                                router.push({
                                    pathname: "/subastas/detalle" as never,
                                    params: { id: item.id },
                                })
                            }
                        />
                    )}
                    refreshControl={
                        <RefreshControl
                            refreshing={query.isRefetching}
                            onRefresh={() => {
                                query.refetch();
                            }}
                            tintColor="#0078aa"
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Gavel size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>
                                {query.isError
                                    ? "No se pudo cargar el historial"
                                    : tab === "vendedor"
                                      ? "Aún no creaste subastas"
                                      : "Aún no participaste en subastas"}
                            </Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

function FiltroChip({
    label,
    activo,
    onPress,
}: {
    label: string;
    activo: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            style={[styles.chip, activo && styles.chipActivo]}
            onPress={onPress}
        >
            <Text style={[styles.chipText, activo && styles.chipTextoActivo]}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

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
    empty: { alignItems: "center", paddingTop: 60, gap: 12 },
    emptyText: { fontSize: 15, color: "#94a3b8", fontWeight: "600" },
});
