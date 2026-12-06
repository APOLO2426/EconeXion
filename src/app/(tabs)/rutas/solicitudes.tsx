import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { FlowHorarios } from "@/modules/rutas/_components/FlowHorarios";
import { SolicitudCard } from "@/modules/rutas/_components/SolicitudCard";
import { useSolicitudesVendedor } from "@/modules/rutas/hooks/useSolicitudesVendedor";
import { service_rutas_getHorariosComprador } from "@/modules/rutas/services/service_rutas_getHorariosComprador";
import type { SolicitudVendedor } from "@/modules/rutas/types";
import {
    nombreComprador,
    resumenSolicitud,
} from "@/modules/rutas/utils/rutas.utils";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { ArrowLeft, Inbox } from "lucide-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SolicitudesVendedorScreen() {
    const profile = useAuthStore((s) => s.profile);
    const { query, confirmar, rechazar } = useSolicitudesVendedor(
        profile?.id ?? "",
    );
    const [seleccionada, setSeleccionada] = useState<SolicitudVendedor | null>(
        null,
    );

    // Horarios del comprador de la solicitud abierta (RLS: solo si tiene reserva viva contigo)
    const horarios = useQuery({
        queryKey: ["rutas", "horarios", seleccionada?.comprador_id],
        queryFn: () =>
            service_rutas_getHorariosComprador(
                seleccionada?.comprador_id ?? "",
            ),
        enabled: !!seleccionada,
    });

    const solicitudes = query.data ?? [];
    const respondiendo = confirmar.isPending || rechazar.isPending;

    const handleConfirmar = (franja: string) => {
        if (!seleccionada) return;
        confirmar.mutate(
            { reserva_id: seleccionada.id, franja },
            {
                onSuccess: () => {
                    setSeleccionada(null);
                    Alert.alert(
                        "Horario confirmado",
                        `Le avisamos al comprador: ${franja}.`,
                    );
                },
                onError: () =>
                    Alert.alert("Error", "No se pudo confirmar el horario."),
            },
        );
    };

    const handleRechazar = () => {
        if (!seleccionada) return;
        Alert.alert(
            "Rechazar solicitud",
            "Se cancelará la reserva y el stock volverá a tu publicación. Esto afecta tu reputación en el mapa.",
            [
                { text: "Volver", style: "cancel" },
                {
                    text: "Rechazar",
                    style: "destructive",
                    onPress: () =>
                        rechazar.mutate(seleccionada.id, {
                            onSuccess: () => setSeleccionada(null),
                            onError: () =>
                                Alert.alert(
                                    "Error",
                                    "No se pudo rechazar la solicitud.",
                                ),
                        }),
                },
            ],
        );
    };

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Solicitudes</Text>
                    <Text style={styles.headerSub}>
                        Compradores que quieren recoger tu material
                    </Text>
                </View>
            </View>

            {query.isLoading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                </View>
            ) : (
                <FlatList
                    data={solicitudes}
                    keyExtractor={(s) => s.id}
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
                        <SolicitudCard
                            solicitud={item}
                            onResponder={() => setSeleccionada(item)}
                        />
                    )}
                    ListEmptyComponent={
                        <View style={styles.vacio}>
                            <Inbox size={36} color="#94a3b8" />
                            <Text style={styles.vacioTitulo}>
                                No tienes solicitudes pendientes
                            </Text>
                            <Text style={styles.vacioTexto}>
                                Cuando un comprador incluya tu material en su
                                ruta, aparecerá aquí para que elijas el horario.
                            </Text>
                        </View>
                    }
                />
            )}

            <FlowHorarios
                visible={!!seleccionada}
                compradorNombre={
                    seleccionada ? nombreComprador(seleccionada) : ""
                }
                resumenPedido={
                    seleccionada ? resumenSolicitud(seleccionada) : ""
                }
                horarios={horarios.data ?? []}
                cargandoHorarios={horarios.isLoading}
                loading={respondiendo}
                onConfirmar={handleConfirmar}
                onRechazar={handleRechazar}
                onClose={() => setSeleccionada(null)}
            />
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
    vacio: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 32,
    },
    vacioTitulo: { fontSize: 15, fontWeight: "700", color: "#475569" },
    vacioTexto: { fontSize: 13, color: "#94a3b8", textAlign: "center" },
});
