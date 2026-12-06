import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { ConversacionItem } from "@/modules/rutas/_components/ConversacionItem";
import {
    requiereRespuesta,
    tieneNoLeidos,
    useConversaciones,
} from "@/modules/rutas/hooks/useConversaciones";
import { router } from "expo-router";
import { ArrowLeft, Inbox } from "lucide-react-native";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BandejaScreen() {
    const profile = useAuthStore((s) => s.profile);
    const usuarioId = profile?.id ?? "";
    const { query, conversaciones, vistos } = useConversaciones(usuarioId);

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Mensajes</Text>
                    <Text style={styles.headerSub}>
                        Coordinación de tus rutas con compradores y vendedores
                    </Text>
                </View>
            </View>

            {query.isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={conversaciones}
                    keyExtractor={(c) => c.id}
                    contentContainerStyle={styles.lista}
                    refreshControl={
                        <RefreshControl
                            refreshing={query.isRefetching}
                            onRefresh={() => {
                                query.refetch();
                            }}
                        />
                    }
                    renderItem={({ item }) => (
                        <ConversacionItem
                            conversacion={item}
                            usuarioId={usuarioId}
                            requiereRespuesta={requiereRespuesta(item, usuarioId)}
                            noLeido={tieneNoLeidos(item, usuarioId, vistos)}
                            onPress={() =>
                                router.push(`/rutas/conversacion/${item.id}` as never)
                            }
                        />
                    )}
                    ListEmptyComponent={
                        <View style={styles.vacio}>
                            <Inbox size={36} color="#94a3b8" />
                            <Text style={styles.vacioTitulo}>Aún no tienes mensajes</Text>
                            <Text style={styles.vacioTexto}>
                                Cuando se genere una ruta, aquí aparecerá la conversación
                                entre comprador y vendedor para acordar el horario.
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
        gap: 12,
        backgroundColor: "#003246",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backBtn: { padding: 4 },
    headerInfo: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 12, color: "#94c9d8", marginTop: 2 },
    centered: { flex: 1, alignItems: "center", justifyContent: "center" },
    lista: { padding: 16, paddingBottom: 40, flexGrow: 1 },
    vacio: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 32 },
    vacioTitulo: { fontSize: 15, fontWeight: "700", color: "#475569" },
    vacioTexto: { fontSize: 13, color: "#94a3b8", textAlign: "center" },
});
