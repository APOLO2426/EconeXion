import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { AvisoPesaje } from "@/modules/rutas/_components/AvisoPesaje";
import { EstadoCoordinacion } from "@/modules/rutas/_components/EstadoCoordinacion";
import { ParadaCard } from "@/modules/rutas/_components/ParadaCard";
import {
    RutaMapa,
    type ParadaMapa,
} from "@/modules/rutas/_components/RutaMapa";
import { useRutaActiva } from "@/modules/rutas/hooks/useRutaActiva";
import type { ReservaRuta, RutaParada } from "@/modules/rutas/types";
import {
    decodificarPolyline,
    estaCerca,
} from "@/modules/rutas/utils/rutas.utils";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react-native";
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

const INTERVALO_GPS = 5 * 60 * 1000;

interface PuntoParada {
    latitud: number;
    longitud: number;
    alias?: string;
}

function puntoDeParada(p: RutaParada): PuntoParada | undefined {
    return (
        (p.reservas as ReservaRuta | null)?.publicaciones as
            | Record<string, unknown>
            | undefined
    )?.puntos_vendedor as PuntoParada | undefined;
}

export default function RutaActivaScreen() {
    const profile = useAuthStore((s) => s.profile);
    const { query, completarParada, completarRuta, iniciarRuta, cancelarRuta } =
        useRutaActiva(profile?.id ?? "");

    const [cantidadReal, setCantidadReal] = useState("");
    const [paradaCompletando, setParadaCompletando] = useState<string | null>(
        null,
    );
    const [panelExpandido, setPanelExpandido] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const datos = query.data;
    const ruta = datos?.ruta;
    const paradas = datos?.paradas ?? [];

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

            const punto = puntoDeParada(siguiente);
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

    // Estado del flow de horarios (lo responden los vendedores)
    const estadosReserva = paradas.map(
        (p) => (p.reservas as ReservaRuta | null)?.estado,
    );
    const pendientesHorario = estadosReserva.filter(
        (e) => e === "pendiente_horario",
    ).length;
    const confirmadas = estadosReserva.filter((e) => e === "reservado").length;
    const vigentes = estadosReserva.filter(
        (e) => e !== "cancelado" && e !== "expirado",
    ).length;
    const entregadas = paradas.filter((p) => p.completada).length;
    const rutaIniciada = estadosReserva.some(
        (e) => e === "en_ruta" || e === "completado",
    );

    const siguienteParada = paradas.find(
        (p) =>
            !p.completada &&
            (p.reservas as ReservaRuta | null)?.estado === "en_ruta",
    );

    const paradasMapa: ParadaMapa[] = paradas.flatMap((p) => {
        const punto = puntoDeParada(p);
        if (!punto) return [];
        return [
            {
                id: p.id,
                orden: p.orden_visita,
                lngLat: [Number(punto.longitud), Number(punto.latitud)],
                completada: p.completada,
                esSiguiente: siguienteParada?.id === p.id,
            },
        ];
    });

    const handleIniciarRuta = () => {
        if (!ruta) return;
        iniciarRuta.mutate(ruta.id, {
            onError: () => Alert.alert("Error", "No se pudo iniciar la ruta."),
        });
    };

    const handleCerrarRuta = () => {
        if (!ruta) return;
        cancelarRuta.mutate(ruta.id, {
            onSuccess: () => router.replace("/rutas" as never),
            onError: () => Alert.alert("Error", "No se pudo cerrar la ruta."),
        });
    };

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

    const resumenRuta = `${ruta.distancia_total_km?.toFixed(1)} km · ${ruta.duracion_estimada_min} min est.`;

    const modalEntrega = paradaCompletando && (
        <View style={styles.entregaModal}>
            <Text style={styles.entregaTitle}>Confirmar entrega</Text>
            <Text style={styles.entregaAviso}>
                Pesa o mide el material junto al vendedor e ingresa la cantidad
                real que recibiste.
            </Text>
            <Text style={styles.entregaLabel}>Cantidad real entregada:</Text>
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
                    <Text style={styles.entregaBtnCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.entregaBtn}
                    onPress={confirmarEntrega}
                    disabled={completarParada.isPending}
                >
                    {completarParada.isPending ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.entregaBtnText}>Confirmar</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );

    // ─── Ruta iniciada: mapa a pantalla completa + panel inferior ───
    if (rutaIniciada) {
        const paradasPanel = panelExpandido
            ? paradas
            : siguienteParada
              ? [siguienteParada]
              : [];

        return (
            <View style={styles.full}>
                <RutaMapa
                    style={StyleSheet.absoluteFill}
                    polyline={polylineCoords}
                    paradas={paradasMapa}
                    interactivo
                    espaciado={{ top: 96, bottom: 280 }}
                    botonCentrarBottom={panelExpandido ? 420 : 300}
                />

                <SafeAreaView
                    edges={["top"]}
                    style={styles.headerFlotante}
                    pointerEvents="box-none"
                >
                    <View style={styles.headerCard}>
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={styles.backBtnClaro}
                            accessibilityLabel="Volver"
                        >
                            <ArrowLeft size={20} color="#003246" />
                        </TouchableOpacity>
                        <View style={styles.headerInfo}>
                            <Text style={styles.headerTitleOscuro}>
                                Ruta en curso
                            </Text>
                            <Text style={styles.headerSubOscuro}>
                                {resumenRuta}
                            </Text>
                        </View>
                        <View style={styles.progresoBox}>
                            <Text style={styles.progresoNum}>
                                {entregadas}/{vigentes}
                            </Text>
                            <Text style={styles.progresoLabel}>entregas</Text>
                        </View>
                    </View>
                </SafeAreaView>

                <View
                    style={[
                        styles.panel,
                        panelExpandido && styles.panelExpandido,
                    ]}
                >
                    <TouchableOpacity
                        style={styles.panelHandle}
                        onPress={() => setPanelExpandido((v) => !v)}
                        activeOpacity={0.8}
                    >
                        <View style={styles.handleBar} />
                        <View style={styles.panelHandleRow}>
                            <Text style={styles.panelTitulo}>
                                {panelExpandido
                                    ? `Todas las paradas (${paradas.length})`
                                    : "Siguiente parada"}
                            </Text>
                            {panelExpandido ? (
                                <ChevronDown size={18} color="#64748b" />
                            ) : (
                                <ChevronUp size={18} color="#64748b" />
                            )}
                        </View>
                    </TouchableOpacity>

                    <ScrollView
                        contentContainerStyle={styles.panelScroll}
                        showsVerticalScrollIndicator={false}
                    >
                        <AvisoPesaje rol="comprador" />
                        {paradasPanel.length === 0 ? (
                            <Text style={styles.sinPendientes}>
                                No quedan paradas pendientes.
                            </Text>
                        ) : (
                            paradasPanel.map((p) => (
                                <ParadaCard
                                    key={p.id}
                                    parada={p}
                                    esSiguiente={siguienteParada?.id === p.id}
                                    onCompletar={() => handleCompletar(p)}
                                />
                            ))
                        )}
                    </ScrollView>
                </View>

                {modalEntrega}
            </View>
        );
    }

    // ─── Antes de iniciar: coordinación de horarios ───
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
                    <Text style={styles.headerTitle}>Ruta en preparación</Text>
                    <Text style={styles.headerSub}>{resumenRuta}</Text>
                </View>
            </View>

            <View style={styles.miniMapa}>
                <RutaMapa
                    polyline={polylineCoords}
                    paradas={paradasMapa}
                    interactivo={false}
                />
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <EstadoCoordinacion
                    pendientes={pendientesHorario}
                    confirmadas={confirmadas}
                    vigentes={vigentes}
                    iniciando={iniciarRuta.isPending}
                    cerrando={cancelarRuta.isPending}
                    onIniciar={handleIniciarRuta}
                    onCerrar={handleCerrarRuta}
                    onVerMensajes={() => router.push("/rutas/bandeja" as never)}
                />

                {vigentes > 0 && (
                    <View style={styles.avisoBox}>
                        <AvisoPesaje rol="comprador" />
                    </View>
                )}

                <Text style={styles.seccionTitle}>
                    Paradas ({paradas.length})
                </Text>
                {paradas.map((p) => (
                    <ParadaCard
                        key={p.id}
                        parada={p}
                        esSiguiente={false}
                        onCompletar={() => handleCompletar(p)}
                    />
                ))}
            </ScrollView>

            {modalEntrega}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    full: { flex: 1, backgroundColor: "#f8fafc" },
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
    scroll: { padding: 16, paddingBottom: 40 },
    avisoBox: { marginBottom: 16 },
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
    // Pantalla completa
    headerFlotante: { position: "absolute", top: 0, left: 0, right: 0 },
    headerCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginHorizontal: 16,
        marginTop: 8,
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 8,
        elevation: 6,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    backBtnClaro: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    headerInfo: { flex: 1 },
    headerTitleOscuro: { fontSize: 15, fontWeight: "700", color: "#003246" },
    headerSubOscuro: { fontSize: 12, color: "#64748b", marginTop: 2 },
    progresoBox: { alignItems: "center" },
    progresoNum: { fontSize: 16, fontWeight: "800", color: "#55d23c" },
    progresoLabel: { fontSize: 10, color: "#64748b" },
    panel: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        maxHeight: "45%",
        backgroundColor: "#f8fafc",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
    },
    panelExpandido: { maxHeight: "70%" },
    panelHandle: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 8 },
    handleBar: {
        alignSelf: "center",
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#cbd5e1",
        marginBottom: 8,
    },
    panelHandleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    panelTitulo: {
        fontSize: 13,
        fontWeight: "700",
        color: "#003246",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    panelScroll: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
    sinPendientes: {
        fontSize: 13,
        color: "#64748b",
        textAlign: "center",
        paddingVertical: 8,
    },
    // Modal de entrega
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
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    entregaTitle: { fontSize: 16, fontWeight: "700", color: "#003246" },
    entregaAviso: {
        fontSize: 12,
        color: "#92400e",
        backgroundColor: "#fffbeb",
        borderRadius: 8,
        padding: 8,
    },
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
