import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { CarritoBadge } from "@/modules/rutas/_components/CarritoBadge";
import { LimitePlanBanner } from "@/modules/rutas/_components/LimitePlanBanner";
import { PuntoPanel } from "@/modules/rutas/_components/PuntoPanel";
import { useCarrito } from "@/modules/rutas/hooks/useCarrito";
import { useGenerarRuta } from "@/modules/rutas/hooks/useGenerarRuta";
import { useRutas } from "@/modules/rutas/hooks/useRutas";
import { useSuscripcionPlan } from "@/modules/rutas/hooks/useSuscripcionPlan";
import { service_rutas_getCategorias } from "@/modules/rutas/services/service_rutas_getCategorias";
import type {
    Coordenada,
    PublicacionRuta,
    PuntoVendedorMapa,
} from "@/modules/rutas/types";
import { scoreVisibilidad } from "@/modules/rutas/utils/rutas.utils";
import { Camera, Map, Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";
import { router } from "expo-router";
import { Filter, List, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OSM_STYLE = "https://demotiles.maplibre.org/style.json";

export default function RutasMapaScreen() {
    const profile = useAuthStore((s) => s.profile);
    const [ubicacion, setUbicacion] = useState<Coordenada | null>(null);
    const [puntoSeleccionado, setPuntoSeleccionado] =
        useState<PuntoVendedorMapa | null>(null);
    const [categoriaFiltro, setCategoriaFiltro] = useState<
        string | undefined
    >();
    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [limiteBloqueado, setLimiteBloqueado] = useState(false);

    const carrito = useCarrito();
    const plan = useSuscripcionPlan(profile?.id ?? "");
    const generarRuta = useGenerarRuta(profile?.id ?? "");

    const { data: categorias } = useQuery({
        queryKey: ["rutas", "categorias"],
        queryFn: service_rutas_getCategorias,
    });

    const { puntos } = useRutas();
    const puntosData = puntos.data ?? [];

    useEffect(() => {
        Location.requestForegroundPermissionsAsync().then(({ status }) => {
            if (status === "granted") {
                Location.getCurrentPositionAsync({}).then((loc) => {
                    setUbicacion({
                        latitud: loc.coords.latitude,
                        longitud: loc.coords.longitude,
                    });
                });
            }
        });
    }, []);

    const puntosVisibles = puntosData.filter((p) => {
        if (!categoriaFiltro) return true;
        return p.publicaciones?.some(
            (pub) => pub.categoria_id === categoriaFiltro,
        );
    });

    const handleAgregarCarrito = (
        punto: PuntoVendedorMapa,
        pub: PublicacionRuta,
        cantidad: number,
    ) => {
        if (!plan.puedeAgregarPunto(carrito.items.length)) {
            setLimiteBloqueado(true);
            return;
        }
        carrito.agregar(punto, pub, cantidad);
        setPuntoSeleccionado(null);
    };

    const handleGenerarRuta = async () => {
        if (!plan.puedeGenerarRuta()) {
            Alert.alert(
                "Límite alcanzado",
                "Has alcanzado el límite de rutas semanales de tu plan.",
            );
            return;
        }
        if (!ubicacion) {
            Alert.alert(
                "Ubicación requerida",
                "No se pudo obtener tu ubicación actual.",
            );
            return;
        }
        try {
            await generarRuta.mutateAsync({
                origen: ubicacion,
                carrito: carrito.items,
            });
            carrito.limpiar();
            router.push("/rutas/ruta-activa" as never);
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : "";
            if (msg.includes("stock_insuficiente")) {
                Alert.alert(
                    "Stock insuficiente",
                    "El stock de uno o más productos cambió. Actualiza tu carrito.",
                );
            } else {
                Alert.alert(
                    "Error",
                    "No se pudo generar la ruta. Intenta de nuevo.",
                );
            }
        }
    };

    const esVendedor = profile?.rol_activo === "vendedor";

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.header}>
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.headerTitle}>
                            Mapa de materiales
                        </Text>
                        <Text style={styles.headerSub}>
                            {puntosVisibles.length} vendedores disponibles
                        </Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={styles.iconBtn}
                            onPress={() => setMostrarFiltros(true)}
                        >
                            <Filter size={18} color="#fff" />
                        </TouchableOpacity>
                        {esVendedor && (
                            <TouchableOpacity
                                style={styles.iconBtn}
                                onPress={() =>
                                    router.push("/rutas/publicar" as never)
                                }
                            >
                                <Plus size={18} color="#fff" />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={styles.iconBtn}
                            onPress={() =>
                                router.push("/rutas/historial" as never)
                            }
                        >
                            <List size={18} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>

            {limiteBloqueado && (
                <LimitePlanBanner
                    tipo="puntos"
                    planNombre={plan.plan?.nombre ?? "Free"}
                    onMejorar={() => setLimiteBloqueado(false)}
                />
            )}

            {ubicacion ? (
                <Map
                    style={styles.mapa}
                    mapStyle={OSM_STYLE}
                    compass={false}
                    logo={false}
                    attribution={false}
                >
                    <Camera
                        zoom={13}
                        center={[ubicacion.longitud, ubicacion.latitud]}
                    />

                    <Marker
                        id="ubicacion-actual"
                        lngLat={[ubicacion.longitud, ubicacion.latitud]}
                    >
                        <View style={styles.miUbicacion} />
                    </Marker>

                    {puntosVisibles.map((punto) => {
                        const enCarrito = carrito.items.some(
                            (i) => i.punto.id === punto.id,
                        );
                        const v = punto.profiles;
                        const score = v
                            ? scoreVisibilidad(
                                  v.calificacion_vendedor,
                                  v.total_rechazos,
                              )
                            : 3;
                        const size = score >= 4 ? 44 : score >= 3 ? 36 : 28;
                        const bgColor = enCarrito ? "#55d23c" : "#0078aa";
                        return (
                            <Marker
                                key={punto.id}
                                id={`punto-${punto.id}`}
                                lngLat={[punto.longitud, punto.latitud]}
                                onPress={() => setPuntoSeleccionado(punto)}
                            >
                                <View
                                    style={[
                                        styles.marcador,
                                        {
                                            width: size,
                                            height: size,
                                            borderRadius: size / 2,
                                            backgroundColor: bgColor,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.marcadorText,
                                            { fontSize: size * 0.3 },
                                        ]}
                                    >
                                        {score.toFixed(1)}
                                    </Text>
                                </View>
                            </Marker>
                        );
                    })}
                </Map>
            ) : (
                <View style={styles.mapaLoading}>
                    <ActivityIndicator size="large" color="#0078aa" />
                    <Text style={styles.mapaLoadingText}>
                        Obteniendo ubicación...
                    </Text>
                </View>
            )}

            {puntoSeleccionado && (
                <View style={styles.panelWrapper}>
                    <TouchableOpacity
                        style={styles.panelOverlay}
                        onPress={() => setPuntoSeleccionado(null)}
                    />
                    <View style={styles.panelContainer}>
                        <PuntoPanel
                            punto={puntoSeleccionado}
                            enCarrito={carrito.items.some(
                                (i) => i.punto.id === puntoSeleccionado.id,
                            )}
                            onAgregar={(pub, cantidad) =>
                                handleAgregarCarrito(
                                    puntoSeleccionado,
                                    pub,
                                    cantidad,
                                )
                            }
                            onRemover={() => {
                                const pub =
                                    puntoSeleccionado.publicaciones?.[0];
                                if (pub) carrito.remover(pub.id);
                                setPuntoSeleccionado(null);
                            }}
                            limitePlan={
                                !plan.puedeAgregarPunto(carrito.items.length)
                            }
                        />
                    </View>
                </View>
            )}

            <CarritoBadge
                total={carrito.items.length}
                maxPuntos={plan.maxPuntos}
                onGenerar={handleGenerarRuta}
                disabled={generarRuta.isPending || carrito.items.length === 0}
            />

            <Modal
                visible={mostrarFiltros}
                transparent
                animationType="slide"
                onRequestClose={() => setMostrarFiltros(false)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setMostrarFiltros(false)}
                >
                    <View style={styles.modalSheet}>
                        <Text style={styles.modalTitle}>
                            Filtrar por categoría
                        </Text>
                        <ScrollView>
                            <TouchableOpacity
                                style={[
                                    styles.filtroChip,
                                    !categoriaFiltro && styles.filtroChipActivo,
                                ]}
                                onPress={() => {
                                    setCategoriaFiltro(undefined);
                                    setMostrarFiltros(false);
                                }}
                            >
                                <Text
                                    style={[
                                        styles.filtroText,
                                        !categoriaFiltro &&
                                            styles.filtroTextActivo,
                                    ]}
                                >
                                    Todos los materiales
                                </Text>
                            </TouchableOpacity>
                            {categorias?.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.filtroChip,
                                        categoriaFiltro === cat.id &&
                                            styles.filtroChipActivo,
                                    ]}
                                    onPress={() => {
                                        setCategoriaFiltro(cat.id);
                                        setMostrarFiltros(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.filtroText,
                                            categoriaFiltro === cat.id &&
                                                styles.filtroTextActivo,
                                        ]}
                                    >
                                        {cat.nombre}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { backgroundColor: "#003246", zIndex: 10 },
    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 11, color: "#94c9d8", marginTop: 2 },
    headerActions: { flexDirection: "row", gap: 8 },
    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "rgba(255,255,255,0.15)",
        alignItems: "center",
        justifyContent: "center",
    },
    mapa: { flex: 1 },
    mapaLoading: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f8fafc",
        gap: 12,
    },
    mapaLoadingText: { fontSize: 14, color: "#64748b" },
    miUbicacion: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: "#0078aa",
        borderWidth: 3,
        borderColor: "#fff",
    },
    marcador: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#fff",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    marcadorText: { color: "#fff", fontWeight: "800" },
    panelWrapper: { position: "absolute", bottom: 0, left: 0, right: 0 },
    panelOverlay: {
        position: "absolute",
        top: -300,
        left: 0,
        right: 0,
        height: 300,
    },
    panelContainer: { paddingHorizontal: 16, paddingBottom: 32 },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,50,70,0.5)",
        justifyContent: "flex-end",
    },
    modalSheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: "60%",
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#003246",
        marginBottom: 16,
    },
    filtroChip: {
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        marginBottom: 8,
    },
    filtroChipActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    filtroText: { fontSize: 14, fontWeight: "600", color: "#475569" },
    filtroTextActivo: { color: "#fff" },
});
