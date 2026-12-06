import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { FlowHorarios } from "@/modules/rutas/_components/FlowHorarios";
import { ParadaCard } from "@/modules/rutas/_components/ParadaCard";
import { useRutaActiva } from "@/modules/rutas/hooks/useRutaActiva";
import { service_rutas_getHorariosComprador } from "@/modules/rutas/services/service_rutas_getHorariosComprador";
import type { HorarioComprador, ReservaRuta } from "@/modules/rutas/types";
import {
    decodificarPolyline,
    estaCerca,
} from "@/modules/rutas/utils/rutas.utils";
import {
    Camera,
    GeoJSONSource,
    Layer,
    Map,
    Marker,
} from "@maplibre/maplibre-react-native";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OSM_STYLE = "https://demotiles.maplibre.org/style.json";
const INTERVALO_GPS = 5 * 60 * 1000;

export default function RutaActivaScreen() {
    const profile = useAuthStore((s) => s.profile);
    const {
        query,
        confirmarHorario,
        rechazarHorario,
        completarParada,
        completarRuta,
    } = useRutaActiva(profile?.id ?? "");

    const [horarios, setHorarios] = useState<HorarioComprador[]>([]);
    const [cantidadReal, setCantidadReal] = useState("");
    const [paradaCompletando, setParadaCompletando] = useState<string | null>(
        null,
    );
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const datos = query.data;
    const ruta = datos?.ruta;
    const paradas = datos?.paradas ?? [];

    useEffect(() => {
        if (profile?.id) {
            service_rutas_getHorariosComprador(profile.id).then(setHorarios);
        }
    }, [profile?.id]);

    useEffect(() => {
        if (!ruta || ruta.estado !== "activa") return;

        const verificarProximidad = async () => {
            const { status } =
                await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") return;
            const loc = await Location.getCurrentPositionAsync({});
            const ubicacion = {
                latitud: loc.coords.latitude,
                longitud: loc.coords.longitude,
            };

            const siguiente = paradas.find(
                (p) =>
                    !p.completada &&
                    (p.reservas as ReservaRuta | null)?.estado === "en_ruta",
            );
            if (!siguiente?.reservas) return;

            const punto = (
                siguiente.reservas.publicaciones as
                    | Record<string, unknown>
                    | undefined
            )?.puntos_vendedor as
                | { latitud: number; longitud: number; alias?: string }
                | undefined;
            if (!punto) return;

            if (
                estaCerca(ubicacion, {
                    latitud: punto.latitud,
                    longitud: punto.longitud,
                })
            ) {
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: "EconeXion — Estás cerca",
                        body: `El comprador está a menos de 200m de tu punto "${punto.alias ?? "de entrega"}"`,
                    },
                    trigger: null,
                });
            }
        };

        verificarProximidad();
        intervalRef.current = setInterval(verificarProximidad, INTERVALO_GPS);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [ruta?.estado, paradas.length]);

    const handleCompletar = (parada: (typeof paradas)[number]) => {
        setParadaCompletando(parada.id);
        setCantidadReal(
            String(
                (parada.reservas as ReservaRuta | null)?.cantidad_reservada ??
                    "",
            ),
        );
    };

    const confirmarEntrega = async () => {
        if (!paradaCompletando) return;
        const parada = paradas.find((p) => p.id === paradaCompletando);
        if (!parada?.reservas) return;
        const reserva = parada.reservas as ReservaRuta;

        completarParada.mutate(
            {
                parada_id: parada.id,
                reserva_id: reserva.id,
                cantidad_real:
                    parseFloat(cantidadReal) || reserva.cantidad_reservada,
            },
            {
                onSuccess: () => {
                    setParadaCompletando(null);
                    const todasCompletadas = paradas
                        .filter(
                            (p) =>
                                (p.reservas as ReservaRuta | null)?.estado !==
                                "cancelado",
                        )
                        .every((p) => p.completada || p.id === parada.id);
                    if (todasCompletadas && ruta) {
                        completarRuta.mutate(ruta.id, {
                            onSuccess: () =>
                                Alert.alert(
                                    "¡Ruta completada!",
                                    "Has completado tu ruta de recolección.",
                                    [
                                        {
                                            text: "Ver resumen",
                                            onPress: () =>
                                                router.replace(
                                                    "/rutas/historial" as never,
                                                ),
                                        },
                                    ],
                                ),
                        });
                    }
                },
            },
        );
    };

    const polylineCoords = ruta?.polyline_codificada
        ? decodificarPolyline(ruta.polyline_codificada)
        : [];

    const mapaCenter: [number, number] | undefined =
        polylineCoords.length > 0 ? polylineCoords[0] : undefined;

    const paradaFlow = paradas.find(
        (p) =>
            (p.reservas as ReservaRuta | null)?.estado === "pendiente_horario",
    );
    const siguienteParada = paradas.find(
        (p) =>
            !p.completada &&
            (p.reservas as ReservaRuta | null)?.estado === "en_ruta",
    );

    if (query.isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0078aa" />
            </View>
        );
    }

    if (!ruta) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.centered}>
                    <Text style={styles.sinRuta}>
                        No tienes una ruta activa
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.btnVolver}
                    >
                        <Text style={styles.btnVolverText}>Volver al mapa</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Ruta en curso</Text>
                    <Text style={styles.headerSub}>
                        {ruta.distancia_total_km?.toFixed(1)} km ·{" "}
                        {ruta.duracion_estimada_min} min est.
                    </Text>
                </View>
            </View>

            <View style={styles.miniMapa}>
                <Map
                    style={styles.mapaView}
                    mapStyle={OSM_STYLE}
                    dragPan={false}
                    touchZoom={false}
                    compass={false}
                    logo={false}
                    attribution={false}
                >
                    {mapaCenter && <Camera zoom={12} center={mapaCenter} />}

                    {polylineCoords.length > 0 && (
                        <GeoJSONSource
                            id="ruta-shape"
                            data={{
                                type: "Feature",
                                geometry: {
                                    type: "LineString",
                                    coordinates: polylineCoords,
                                },
                                properties: {},
                            }}
                        >
                            <Layer
                                id="ruta-linea"
                                type="line"
                                paint={{
                                    "line-color": "#0078aa",
                                    "line-width": 3,
                                    "line-opacity": 0.8,
                                }}
                            />
                        </GeoJSONSource>
                    )}

                    {paradas.map((p) => {
                        const punto = (
                            (p.reservas as ReservaRuta | null)
                                ?.publicaciones as
                                | Record<string, unknown>
                                | undefined
                        )?.puntos_vendedor as
                            | { latitud: number; longitud: number }
                            | undefined;
                        if (!punto) return null;
                        return (
                            <Marker
                                key={p.id}
                                id={`parada-${p.id}`}
                                lngLat={[punto.longitud, punto.latitud]}
                            >
                                <View
                                    style={[
                                        styles.paradaMarcador,
                                        p.completada && styles.paradaMarcadorOk,
                                    ]}
                                >
                                    <Text style={styles.paradaMarcadorNum}>
                                        {p.orden_visita}
                                    </Text>
                                </View>
                            </Marker>
                        );
                    })}
                </Map>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.seccionTitle}>
                    Paradas ({paradas.length})
                </Text>
                {paradas.map((p) => (
                    <ParadaCard
                        key={p.id}
                        parada={p}
                        esSiguiente={siguienteParada?.id === p.id}
                        onCompletar={() => handleCompletar(p)}
                    />
                ))}
            </ScrollView>

            {paradaCompletando && (
                <View style={styles.entregaModal}>
                    <Text style={styles.entregaTitle}>Confirmar entrega</Text>
                    <Text style={styles.entregaLabel}>
                        Cantidad real entregada:
                    </Text>
                    <TextInput
                        style={styles.entregaInput}
                        value={cantidadReal}
                        onChangeText={setCantidadReal}
                        keyboardType="numeric"
                        autoFocus
                    />
                    <View style={styles.entregaRow}>
                        <TouchableOpacity
                            style={styles.entregaBtnCancel}
                            onPress={() => setParadaCompletando(null)}
                        >
                            <Text style={styles.entregaBtnCancelText}>
                                Cancelar
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.entregaBtn}
                            onPress={confirmarEntrega}
                            disabled={completarParada.isPending}
                        >
                            {completarParada.isPending ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.entregaBtnText}>
                                    Confirmar
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            <FlowHorarios
                visible={!!paradaFlow && !paradaCompletando}
                reserva={(paradaFlow?.reservas as ReservaRuta | null) ?? null}
                horarios={horarios}
                loading={
                    confirmarHorario.isPending || rechazarHorario.isPending
                }
                onConfirmar={(franja) => {
                    const reserva = paradaFlow?.reservas as ReservaRuta | null;
                    if (!reserva) return;
                    confirmarHorario.mutate({ reserva_id: reserva.id, franja });
                }}
                onRechazar={() => {
                    const reserva = paradaFlow?.reservas as ReservaRuta | null;
                    if (!reserva) return;
                    Alert.alert(
                        "Confirmar rechazo",
                        "¿Seguro que no puedes atender este pedido? Esto afectará tu reputación.",
                        [
                            { text: "Cancelar", style: "cancel" },
                            {
                                text: "Rechazar",
                                style: "destructive",
                                onPress: () =>
                                    rechazarHorario.mutate(reserva.id),
                            },
                        ],
                    );
                }}
                onClose={() => {}}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#003246",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 17, fontWeight: "700", color: "#fff" },
    headerSub: { fontSize: 11, color: "#94c9d8", marginTop: 2 },
    miniMapa: { height: 200 },
    mapaView: { flex: 1 },
    paradaMarcador: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#0078aa",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },
    paradaMarcadorOk: { backgroundColor: "#55d23c" },
    paradaMarcadorNum: { fontSize: 11, fontWeight: "800", color: "#fff" },
    scroll: { padding: 16, paddingBottom: 40 },
    seccionTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#003246",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 12,
    },
    sinRuta: { fontSize: 16, color: "#94a3b8", fontWeight: "600" },
    btnVolver: {
        backgroundColor: "#0078aa",
        borderRadius: 12,
        paddingHorizontal: 24,
        paddingVertical: 12,
    },
    btnVolverText: { fontSize: 14, fontWeight: "700", color: "#fff" },
    entregaModal: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        gap: 12,
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    entregaTitle: { fontSize: 16, fontWeight: "700", color: "#003246" },
    entregaLabel: { fontSize: 13, color: "#64748b" },
    entregaInput: {
        borderWidth: 1.5,
        borderColor: "#0078aa",
        borderRadius: 10,
        paddingHorizontal: 14,
        height: 48,
        fontSize: 20,
        fontWeight: "700",
        color: "#003246",
    },
    entregaRow: { flexDirection: "row", gap: 12 },
    entregaBtnCancel: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        alignItems: "center",
        justifyContent: "center",
    },
    entregaBtnCancelText: { fontSize: 14, fontWeight: "600", color: "#64748b" },
    entregaBtn: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        backgroundColor: "#55d23c",
        alignItems: "center",
        justifyContent: "center",
    },
    entregaBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
