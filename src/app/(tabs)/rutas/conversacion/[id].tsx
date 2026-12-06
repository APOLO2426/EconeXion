import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { AvisoPesaje } from "@/modules/rutas/_components/AvisoPesaje";
import { MensajeBurbuja } from "@/modules/rutas/_components/MensajeBurbuja";
import { ultimoMensaje, useConversacion } from "@/modules/rutas/hooks/useConversaciones";
import { useChatLeidos } from "@/modules/rutas/store/chatLeidos.store";
import { nombrePerfil } from "@/modules/rutas/utils/rutas.utils";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useEffect } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ConversacionScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const profile = useAuthStore((s) => s.profile);
    const usuarioId = profile?.id ?? "";
    const marcarVisto = useChatLeidos((s) => s.marcarVisto);
    const { query, aceptar, rechazar } = useConversacion(id ?? "");

    const conversacion = query.data;
    const ultimo = conversacion ? ultimoMensaje(conversacion) : undefined;

    // Marca la conversación como leída en este dispositivo
    useEffect(() => {
        if (conversacion && ultimo) marcarVisto(conversacion.id, ultimo.created_at);
    }, [conversacion, ultimo, marcarVisto]);

    if (query.isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0078aa" />
            </View>
        );
    }

    if (!conversacion) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.centered}>
                    <Text style={styles.vacio}>No se encontró la conversación</Text>
                </View>
            </SafeAreaView>
        );
    }

    const soyVendedor = conversacion.publicaciones.vendedor_id === usuarioId;
    const contraparte = soyVendedor
        ? nombrePerfil(conversacion.comprador, "Comprador")
        : nombrePerfil(conversacion.publicaciones.vendedor, "Vendedor");
    const puedeResponder = soyVendedor && conversacion.estado === "pendiente_horario";
    const respondiendo = aceptar.isPending || rechazar.isPending;

    const handleAceptar = (franja: string) => {
        aceptar.mutate(franja, {
            onError: () => Alert.alert("Error", "No se pudo aceptar el horario."),
        });
    };

    const handleRechazar = () => {
        Alert.alert(
            "No puedo en estos horarios",
            "Se cancelará esta solicitud y el stock volverá a tu publicación. No afecta tu reputación.",
            [
                { text: "Volver", style: "cancel" },
                {
                    text: "Rechazar",
                    style: "destructive",
                    onPress: () =>
                        rechazar.mutate(undefined, {
                            onError: () =>
                                Alert.alert("Error", "No se pudo rechazar la solicitud."),
                        }),
                },
            ],
        );
    };

    const estadoActivo = ["pendiente_horario", "reservado", "en_ruta"].includes(
        conversacion.estado,
    );

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {contraparte}
                    </Text>
                    <Text style={styles.headerSub} numberOfLines={1}>
                        {conversacion.cantidad_reservada} {conversacion.publicaciones.unidad_medida}{" "}
                        · {conversacion.publicaciones.titulo}
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.nota}>
                    Mensajes automáticos de la ruta. No es un chat en tiempo real.
                </Text>

                {conversacion.mensajes_reserva.map((m) => (
                    <MensajeBurbuja
                        key={m.id}
                        mensaje={m}
                        conversacion={conversacion}
                        usuarioId={usuarioId}
                        puedeResponder={puedeResponder && m.tipo === "horarios_enviados"}
                        respondiendo={respondiendo}
                        onAceptar={handleAceptar}
                        onRechazar={handleRechazar}
                    />
                ))}

                {estadoActivo && (
                    <View style={styles.aviso}>
                        <AvisoPesaje rol={soyVendedor ? "vendedor" : "comprador"} />
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f1f5f9" },
    centered: { flex: 1, alignItems: "center", justifyContent: "center" },
    vacio: { fontSize: 15, color: "#94a3b8", fontWeight: "600" },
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
    headerTitle: { fontSize: 17, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 12, color: "#94c9d8", marginTop: 2 },
    scroll: { padding: 16, paddingBottom: 40 },
    nota: { fontSize: 11, color: "#94a3b8", textAlign: "center", marginBottom: 16 },
    aviso: { marginTop: 8 },
});
