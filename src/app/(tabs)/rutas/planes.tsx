import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { PlanCard } from "@/modules/rutas/_components/PlanCard";
import { usePlanes } from "@/modules/rutas/hooks/usePlanes";
import { router } from "expo-router";
import { ArrowLeft, RefreshCw } from "lucide-react-native";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PlanesScreen() {
    const profile = useAuthStore((s) => s.profile);
    const {
        planes,
        planActualId,
        fechaFin,
        rutasUsadas,
        isLoading,
        isError,
        isRefetching,
        refetch,
    } = usePlanes(profile?.id ?? "");

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                    accessibilityLabel="Volver"
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Planes</Text>
                    <Text style={styles.headerSub}>
                        Cuántos puntos y rutas puedes armar
                    </Text>
                </View>
            </View>

            {isLoading ? (
                <View style={styles.centrado}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : isError ? (
                <View style={styles.centrado}>
                    <Text style={styles.mensaje}>
                        No se pudieron cargar los planes.
                    </Text>
                    <TouchableOpacity
                        style={styles.reintentar}
                        onPress={() => {
                            refetch();
                        }}
                    >
                        <RefreshCw size={16} color="#fff" />
                        <Text style={styles.reintentarText}>Reintentar</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={() => {
                                refetch();
                            }}
                        />
                    }
                >
                    {planes.length === 0 ? (
                        <Text style={styles.mensaje}>
                            No hay planes disponibles por ahora.
                        </Text>
                    ) : (
                        planes.map((plan) => (
                            <PlanCard
                                key={plan.id}
                                plan={plan}
                                esActual={plan.id === planActualId}
                                fechaFin={fechaFin}
                                rutasUsadas={rutasUsadas}
                            />
                        ))
                    )}
                    <Text style={styles.nota}>
                        Las rutas semanales se renuevan cada lunes.
                    </Text>
                </ScrollView>
            )}
        </SafeAreaView>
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
        paddingVertical: 12,
    },
    backBtn: { padding: 4 },
    headerInfo: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 12, color: "#94c9d8", marginTop: 2 },
    scroll: {
        padding: 16,
        paddingBottom: 40,
        gap: 16,
        width: "100%",
        maxWidth: 560,
        alignSelf: "center",
    },
    centrado: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
    },
    mensaje: { fontSize: 14, color: "#64748b", textAlign: "center" },
    reintentar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#0078aa",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    reintentarText: { fontSize: 14, fontWeight: "700", color: "#fff" },
    nota: { fontSize: 12, color: "#94a3b8", textAlign: "center" },
});
