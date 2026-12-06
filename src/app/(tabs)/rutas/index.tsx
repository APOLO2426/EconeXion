import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import {
    ALTO_CARRITO_BADGE,
    CarritoBadge,
} from "@/modules/rutas/_components/CarritoBadge";
import { FiltroMaterialModal } from "@/modules/rutas/_components/FiltroMaterialModal";
import { LimitePlanBanner } from "@/modules/rutas/_components/LimitePlanBanner";
import { NecesidadBanner } from "@/modules/rutas/_components/NecesidadBanner";
import { PuntoMarker } from "@/modules/rutas/_components/PuntoMarker";
import { PuntoPanel } from "@/modules/rutas/_components/PuntoPanel";
import { useCarrito } from "@/modules/rutas/hooks/useCarrito";
import { useConversaciones } from "@/modules/rutas/hooks/useConversaciones";
import { useGenerarRuta } from "@/modules/rutas/hooks/useGenerarRuta";
import { useHorariosComprador } from "@/modules/rutas/hooks/useHorariosComprador";
import { useRutaActiva } from "@/modules/rutas/hooks/useRutaActiva";
import { useRutas } from "@/modules/rutas/hooks/useRutas";
import { useSuscripcionPlan } from "@/modules/rutas/hooks/useSuscripcionPlan";
import { service_rutas_getCategorias } from "@/modules/rutas/services/service_rutas_getCategorias";
import type {
    Coordenada,
    NecesidadMaterial,
    PublicacionRuta,
    PuntoVendedorMapa,
} from "@/modules/rutas/types";
import {
    BOLIVIA_BOUNDS,
    BOLIVIA_CENTER,
    estaEnBolivia,
    MAPA_MIN_ZOOM,
    MAPA_STYLE_URL,
    MAPA_ZOOM_CIUDAD,
    MAPA_ZOOM_PAIS,
} from "@/modules/rutas/utils/mapa.config";
import { CODIGO_PLAN_FREE } from "@/modules/rutas/utils/planes.utils";
import {
    cantidadEnCarrito,
    categoriaPrincipalPunto,
    mensajeErrorGenerarRuta,
    publicacionDelPunto,
    redondearCantidad,
    unidadDeCategoria,
} from "@/modules/rutas/utils/rutas.utils";
import { Camera, Map, Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";
import { router } from "expo-router";
import {
    CalendarClock,
    Crown,
    Filter,
    Inbox,
    List,
    Navigation,
    Plus,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RutasMapaScreen() {
    const profile = useAuthStore((s) => s.profile);
    // El vendedor solo publica; armar carrito y generar rutas es exclusivo del comprador
    const esVendedor = profile?.rol_activo === "vendedor";
    const [ubicacion, setUbicacion] = useState<Coordenada | null>(null);
    const [puntoSeleccionado, setPuntoSeleccionado] =
        useState<PuntoVendedorMapa | null>(null);
    // Material + cantidad que necesita el comprador (filtro obligatorio para armar el carrito)
    const [necesidad, setNecesidad] = useState<NecesidadMaterial | null>(null);
    const categoriaFiltro = necesidad?.categoria_id;
    const [categoriaSugerida, setCategoriaSugerida] = useState<
        string | undefined
    >();
    const [mostrarFiltros, setMostrarFiltros] = useState(false);
    const [limiteBloqueado, setLimiteBloqueado] = useState(false);

    const carrito = useCarrito();
    const plan = useSuscripcionPlan(profile?.id ?? "");
    const generarRuta = useGenerarRuta(profile?.id ?? "");
    // Comprador: sus franjas horarias y su ruta en curso
    const compradorId = esVendedor ? "" : (profile?.id ?? "");
    const horarios = useHorariosComprador(compradorId);
    const { query: rutaActiva } = useRutaActiva(compradorId);
    // Bandeja de mensajes (ambos roles): horarios por responder o mensajes no leídos
    const { pendientes: mensajesPendientes } = useConversaciones(
        profile?.id ?? "",
    );
    const tieneRutaActiva = !esVendedor && !!rutaActiva.data?.ruta;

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

    // RF-05: solo puntos con ese material y stock > 0 (cualquier porción sirve)
    const puntosVisibles = puntosData.filter(
        (p) => !!publicacionDelPunto(p, categoriaFiltro),
    );

    const categoriaNecesidad = categorias?.find(
        (c) => c.id === categoriaFiltro,
    );
    const unidadNecesidad = categoriaFiltro
        ? unidadDeCategoria(puntosData, categoriaFiltro)
        : "";
    const enCarritoNecesidad = categoriaFiltro
        ? cantidadEnCarrito(carrito.items, categoriaFiltro)
        : 0;
    const restanteNecesidad = necesidad
        ? redondearCantidad(necesidad.cantidad - enCarritoNecesidad)
        : null;

    // Lo que muestra el panel del punto tocado: su ítem en carrito y la publicación del material buscado
    const itemPanel = puntoSeleccionado
        ? carrito.items.find(
              (i) =>
                  i.punto.id === puntoSeleccionado.id &&
                  (!categoriaFiltro ||
                      i.publicacion.categoria_id === categoriaFiltro),
          )
        : undefined;
    const publicacionPanel = puntoSeleccionado
        ? (itemPanel?.publicacion ??
          publicacionDelPunto(puntoSeleccionado, categoriaFiltro))
        : undefined;

    const abrirFiltro = (sugerida?: string) => {
        setCategoriaSugerida(sugerida);
        setPuntoSeleccionado(null);
        setMostrarFiltros(true);
    };

    const aplicarNecesidad = (nueva: NecesidadMaterial) => {
        setNecesidad(nueva);
        setMostrarFiltros(false);
    };

    const handleAgregarCarrito = (
        punto: PuntoVendedorMapa,
        pub: PublicacionRuta,
        cantidad: number,
    ) => {
        if (esVendedor) return;
        if (!plan.puedeAgregarPunto(carrito.items.length)) {
            setLimiteBloqueado(true);
            return;
        }
        carrito.agregar(punto, pub, cantidad);
        setPuntoSeleccionado(null);
    };

    const handleGenerarRuta = async () => {
        if (esVendedor) return;
        if (!plan.puedeGenerarRuta()) {
            Alert.alert(
                "Límite alcanzado",
                "Has alcanzado el límite de rutas semanales de tu plan.",
                [
                    { text: "Entendido", style: "cancel" },
                    {
                        text: "Ver planes",
                        onPress: () => router.push("/rutas/planes" as never),
                    },
                ],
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
        // Los vendedores eligen entre las franjas del comprador: sin franjas no hay flow
        if ((horarios.query.data?.length ?? 0) === 0) {
            Alert.alert(
                "Configura tus horarios",
                "Los vendedores necesitan saber cuándo puedes pasar a recoger el material.",
                [
                    { text: "Ahora no", style: "cancel" },
                    {
                        text: "Configurar",
                        onPress: () => router.push("/rutas/horarios" as never),
                    },
                ],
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
            const { titulo, mensaje } = mensajeErrorGenerarRuta(error);
            Alert.alert(titulo, mensaje);
        }
    };

    const ubicacionEnBolivia = ubicacion ? estaEnBolivia(ubicacion) : false;
    // Mismo criterio que CarritoBadge (no se muestra con el carrito vacío)
    const mostrarCarritoBadge = !esVendedor && carrito.items.length > 0;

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
                            style={[
                                styles.iconBtn,
                                !!necesidad && styles.iconBtnActivo,
                            ]}
                            onPress={() => abrirFiltro()}
                            accessibilityLabel="Filtrar por material y cantidad"
                        >
                            <Filter size={18} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconBtn}
                            onPress={() =>
                                router.push("/rutas/bandeja" as never)
                            }
                            accessibilityLabel="Mensajes"
                        >
                            <Inbox size={18} color="#fff" />
                            {mensajesPendientes > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>
                                        {mensajesPendientes}
                                    </Text>
                                </View>
                            )}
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
                        {!esVendedor && (
                            <TouchableOpacity
                                style={styles.iconBtn}
                                onPress={() =>
                                    router.push("/rutas/horarios" as never)
                                }
                                accessibilityLabel="Mis horarios"
                            >
                                <CalendarClock size={18} color="#fff" />
                            </TouchableOpacity>
                        )}
                        {!esVendedor && (
                            <TouchableOpacity
                                style={styles.iconBtn}
                                onPress={() =>
                                    router.push("/rutas/planes" as never)
                                }
                                accessibilityLabel="Planes"
                            >
                                <Crown size={18} color="#fff" />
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

            {necesidad && categoriaNecesidad && !esVendedor && (
                <NecesidadBanner
                    categoriaNombre={categoriaNecesidad.nombre}
                    unidad={unidadNecesidad}
                    necesaria={necesidad.cantidad}
                    enCarrito={enCarritoNecesidad}
                    onCambiar={() => abrirFiltro()}
                />
            )}

            {tieneRutaActiva && (
                <TouchableOpacity
                    style={styles.rutaBanner}
                    onPress={() => router.push("/rutas/ruta-activa" as never)}
                    activeOpacity={0.85}
                >
                    <Navigation size={16} color="#003246" />
                    <Text style={styles.rutaBannerText}>
                        Tienes una ruta en curso
                    </Text>
                    <Text style={styles.rutaBannerLink}>Ver</Text>
                </TouchableOpacity>
            )}

            {!esVendedor && limiteBloqueado && (
                <LimitePlanBanner
                    tipo="puntos"
                    planNombre={plan.plan?.nombre ?? "Gratis"}
                    planCodigo={plan.plan?.codigo ?? CODIGO_PLAN_FREE}
                    onMejorar={() => {
                        setLimiteBloqueado(false);
                        router.push("/rutas/planes" as never);
                    }}
                />
            )}

            {ubicacion ? (
                <Map
                    style={styles.mapa}
                    mapStyle={MAPA_STYLE_URL}
                    compass={false}
                    logo={false}
                    attribution={false}
                >
                    <Camera
                        zoom={
                            ubicacionEnBolivia
                                ? MAPA_ZOOM_CIUDAD
                                : MAPA_ZOOM_PAIS
                        }
                        center={
                            ubicacionEnBolivia
                                ? [ubicacion.longitud, ubicacion.latitud]
                                : BOLIVIA_CENTER
                        }
                        minZoom={MAPA_MIN_ZOOM}
                        maxBounds={BOLIVIA_BOUNDS}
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
                        const categoria = categoriaPrincipalPunto(
                            punto,
                            categoriaFiltro,
                        );
                        return (
                            <Marker
                                key={punto.id}
                                id={`punto-${punto.id}`}
                                lngLat={[punto.longitud, punto.latitud]}
                                onPress={() => setPuntoSeleccionado(punto)}
                            >
                                <PuntoMarker
                                    calificacion={v?.calificacion_vendedor ?? 3}
                                    rechazos={v?.total_rechazos ?? 0}
                                    enCarrito={enCarrito}
                                    categoriaNombre={categoria.nombre}
                                    otrasCategorias={categoria.otras}
                                />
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
                    <View
                        style={[
                            styles.panelContainer,
                            // Con la barra "Generar ruta" visible, el panel se apoya encima de ella
                            mostrarCarritoBadge && {
                                paddingBottom: ALTO_CARRITO_BADGE + 12,
                            },
                        ]}
                    >
                        <PuntoPanel
                            // Remonta al cambiar de punto o de necesidad para recalcular la cantidad sugerida
                            key={`${puntoSeleccionado.id}-${categoriaFiltro ?? "todos"}-${restanteNecesidad ?? "x"}`}
                            punto={puntoSeleccionado}
                            publicacion={publicacionPanel}
                            cantidadEnCarrito={itemPanel?.cantidad ?? null}
                            restante={restanteNecesidad}
                            onAgregar={(pub, cantidad) =>
                                handleAgregarCarrito(
                                    puntoSeleccionado,
                                    pub,
                                    cantidad,
                                )
                            }
                            onRemover={() => {
                                if (itemPanel)
                                    carrito.remover(itemPanel.publicacion.id);
                                setPuntoSeleccionado(null);
                            }}
                            onDefinirNecesidad={() =>
                                abrirFiltro(publicacionPanel?.categoria_id)
                            }
                            limitePlan={
                                !plan.puedeAgregarPunto(carrito.items.length)
                            }
                            soloLectura={esVendedor}
                        />
                    </View>
                </View>
            )}

            {!esVendedor && (
                <CarritoBadge
                    total={carrito.items.length}
                    maxPuntos={plan.maxPuntos}
                    onGenerar={handleGenerarRuta}
                    disabled={
                        generarRuta.isPending || carrito.items.length === 0
                    }
                />
            )}

            <FiltroMaterialModal
                visible={mostrarFiltros}
                categorias={categorias ?? []}
                necesidadActual={necesidad}
                categoriaSugerida={categoriaSugerida}
                unidadDe={(id) => unidadDeCategoria(puntosData, id)}
                onAplicar={aplicarNecesidad}
                onQuitar={() => {
                    setNecesidad(null);
                    setMostrarFiltros(false);
                }}
                onClose={() => setMostrarFiltros(false)}
            />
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
    iconBtnActivo: { backgroundColor: "#55d23c" },
    badge: {
        position: "absolute",
        top: -4,
        right: -4,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        paddingHorizontal: 4,
        backgroundColor: "#55d23c",
        alignItems: "center",
        justifyContent: "center",
    },
    badgeText: { fontSize: 10, fontWeight: "800", color: "#003246" },
    rutaBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#dcfce7",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    rutaBannerText: {
        flex: 1,
        fontSize: 13,
        fontWeight: "600",
        color: "#003246",
    },
    rutaBannerLink: { fontSize: 13, fontWeight: "800", color: "#0078aa" },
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
    panelWrapper: { position: "absolute", bottom: 0, left: 0, right: 0 },
    panelOverlay: {
        position: "absolute",
        top: -300,
        left: 0,
        right: 0,
        height: 300,
    },
    panelContainer: { paddingHorizontal: 16, paddingBottom: 32 },
});
