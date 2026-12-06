import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { SubastaCard } from "@/modules/subastas/_components/SubastaCard";
import { useSubastas } from "@/modules/subastas/hooks/useSubastas";
import { useSubastasActivas } from "@/modules/subastas/hooks/useSubastasActivas";
import type { Publicacion } from "@/modules/subastas/types";
import { router } from "expo-router";
import { Gavel, History, Plus } from "lucide-react-native";
import { useState } from "react";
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

export default function SubastasScreen() {
    const [categoriaFiltro, setCategoriaFiltro] = useState<string | undefined>(
        undefined,
    );
    const { categorias } = useSubastas(categoriaFiltro);
    const {
        data: subastas,
        isLoading,
        refetch,
        isRefetching,
    } = useSubastasActivas(categoriaFiltro);
    const profile = useAuthStore((s) => s.profile);
    const esVendedor = profile?.rol_activo === "vendedor";

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Subastas</Text>
                    <Text style={styles.headerSub}>
                        Productos próximos a vencer
                    </Text>
                </View>
                <View style={styles.headerAcciones}>
                    <TouchableOpacity
                        style={styles.historialBtn}
                        onPress={() =>
                            router.push("/subastas/historial" as never)
                        }
                        activeOpacity={0.8}
                        accessibilityLabel="Ver historial de subastas"
                    >
                        <History size={18} color="#fff" />
                    </TouchableOpacity>
                    {esVendedor && (
                        <TouchableOpacity
                            style={styles.crearBtn}
                            onPress={() =>
                                router.push("/subastas/crear" as never)
                            }
                            activeOpacity={0.8}
                        >
                            <Plus size={18} color="#fff" />
                            <Text style={styles.crearBtnText}>Crear</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Filtro de categorías */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filtrosWrapper}
                contentContainerStyle={styles.filtros}
            >
                <TouchableOpacity
                    style={[styles.chip, !categoriaFiltro && styles.chipActivo]}
                    onPress={() => setCategoriaFiltro(undefined)}
                >
                    <Text
                        style={[
                            styles.chipText,
                            !categoriaFiltro && styles.chipTextoActivo,
                        ]}
                    >
                        Todas
                    </Text>
                </TouchableOpacity>
                {categorias.data?.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        style={[
                            styles.chip,
                            categoriaFiltro === cat.id && styles.chipActivo,
                        ]}
                        onPress={() => setCategoriaFiltro(cat.id)}
                    >
                        <Text
                            style={[
                                styles.chipText,
                                categoriaFiltro === cat.id &&
                                    styles.chipTextoActivo,
                            ]}
                        >
                            {cat.nombre}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Lista */}
            {isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={subastas ?? []}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.lista}
                    renderItem={({ item }: { item: Publicacion }) => (
                        <SubastaCard
                            subasta={item}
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
                            refreshing={isRefetching}
                            onRefresh={() => refetch()}
                            tintColor="#0078aa"
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Gavel size={48} color="#cbd5e1" />
                            <Text style={styles.emptyText}>
                                No hay subastas disponibles
                            </Text>
                            <Text style={styles.emptySubtext}>
                                Vuelve en el próximo horario: 9:00 o 19:00
                            </Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: "#003246",
    },
    headerTitle: { fontSize: 22, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 12, color: "#94c9d8", marginTop: 2 },
    headerAcciones: { flexDirection: "row", alignItems: "center", gap: 8 },
    historialBtn: {
        padding: 8,
        borderRadius: 10,
        backgroundColor: "rgba(255,255,255,0.12)",
    },
    crearBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#55d23c",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
    },
    crearBtnText: { fontSize: 13, fontWeight: "700", color: "#fff" },
    filtrosWrapper: {
        flexGrow: 0,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    filtros: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        gap: 8,
        flexDirection: "row",
        alignItems: "center",
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 20,
        backgroundColor: "#f1f5f9",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
    },
    chipActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    chipText: { fontSize: 13, fontWeight: "600", color: "#64748b" },
    chipTextoActivo: { color: "#fff" },
    lista: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 },
    centered: { flex: 1, alignItems: "center", justifyContent: "center" },
    empty: { alignItems: "center", paddingTop: 32, gap: 12 },
    emptyText: { fontSize: 16, fontWeight: "700", color: "#94a3b8" },
    emptySubtext: { fontSize: 13, color: "#cbd5e1", textAlign: "center" },
});
