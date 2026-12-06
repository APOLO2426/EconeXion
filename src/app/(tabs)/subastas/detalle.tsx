import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { BotonPuja } from "@/modules/subastas/_components/BotonPuja";
import { PreinscripcionBanner } from "@/modules/subastas/_components/PreinscripcionBanner";
import { TimerBanner } from "@/modules/subastas/_components/TimerBanner";
import { useSubastaDetalle } from "@/modules/subastas/hooks/useSubastaDetalle";
import {
    calcularEstadoSubasta,
    obtenerMensajeEstado,
} from "@/modules/subastas/utils";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Package, User } from "lucide-react-native";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetalleSubastaScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const profile = useAuthStore((s) => s.profile);

    const {
        subasta,
        mejorPuja,
        preinscrito,
        pujar,
        cerrar,
        preinscribir,
        cancelarPreinscripcion,
    } = useSubastaDetalle(id!, profile?.id);

    const pub = subasta.data;
    const esAutorSubasta = pub?.vendedor_id === profile?.id;
    const esRolVendedor = profile?.rol_activo === "vendedor";
    const estadoCalculado = pub ? calcularEstadoSubasta(pub) : null;
    const mensajeEstado = pub ? obtenerMensajeEstado(pub) : null;

    if (subasta.isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0078aa" />
            </View>
        );
    }

    if (!pub) return null;

    const handlePujar = () => {
        if (esAutorSubasta) {
            Alert.alert("Error", "No puedes pujar en tu propia subasta");
            return;
        }
        if (esRolVendedor) {
            Alert.alert(
                "No disponible",
                "Cambia a modo Comprador para poder pujar",
            );
            return;
        }
        pujar.mutate(undefined, {
            onError: () => Alert.alert("Error", "No se pudo registrar la puja"),
        });
    };

    const handleCerrar = () => {
        cerrar.mutate(undefined, {
            onError: () => Alert.alert("Error", "No se pudo cerrar la subasta"),
        });
    };

    return (
        <SafeAreaView style={styles.safe}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>
                    {pub.titulo}
                </Text>
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Imagen principal */}
                {pub.imagenes?.[0] ? (
                    <Image
                        source={{ uri: pub.imagenes[0] }}
                        style={styles.imagen}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={[styles.imagen, styles.imagenPlaceholder]}>
                        <Package size={48} color="#94a3b8" />
                    </View>
                )}

                <View style={styles.content}>
                    {/* Timer si está en curso */}
                    {estadoCalculado === "en_curso" &&
                        pub.fecha_cierre_subasta && (
                            <TimerBanner
                                fechaCierre={pub.fecha_cierre_subasta}
                                onExpire={handleCerrar}
                            />
                        )}

                    {/* Pre-inscripción si está programada */}
                    {estadoCalculado === "disponible" &&
                        pub.fecha_cierre_subasta &&
                        !esRolVendedor && (
                            <PreinscripcionBanner
                                fechaInicio={new Date(
                                    new Date(
                                        pub.fecha_cierre_subasta,
                                    ).getTime() -
                                        10 * 60 * 1000,
                                ).toISOString()}
                                inscrito={preinscrito.data ?? false}
                                loadingInscripcion={
                                    preinscribir.isPending ||
                                    cancelarPreinscripcion.isPending
                                }
                                onInscribir={() => preinscribir.mutate()}
                                onCancelar={() =>
                                    cancelarPreinscripcion.mutate()
                                }
                            />
                        )}

                    {/* Datos del producto */}
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>
                            Información del producto
                        </Text>
                        <Row
                            label="Categoría"
                            value={pub.categorias?.nombre ?? "-"}
                        />
                        <Row
                            label="Cantidad"
                            value={`${pub.cantidad_total} ${pub.unidad_medida}`}
                        />
                        <Row
                            label="Precio base"
                            value={`Bs ${pub.precio.toFixed(2)}`}
                        />
                        {pub.fecha_vencimiento && (
                            <Row label="Vence" value={pub.fecha_vencimiento} />
                        )}
                        {pub.descripcion && (
                            <Text style={styles.descripcion}>
                                {pub.descripcion}
                            </Text>
                        )}
                    </View>

                    {/* Foto de fecha de vencimiento */}
                    {pub.imagenes?.[1] && (
                        <View style={styles.card}>
                            <Text style={styles.sectionTitle}>
                                Foto fecha de vencimiento
                            </Text>
                            <Image
                                source={{ uri: pub.imagenes[1] }}
                                style={styles.imagenVenc}
                                resizeMode="contain"
                            />
                        </View>
                    )}

                    {/* Datos del vendedor */}
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Vendedor</Text>
                        <View style={styles.vendedorRow}>
                            <View style={styles.avatarCircle}>
                                <User size={20} color="#fff" />
                            </View>
                            <View>
                                <Text style={styles.vendedorNombre}>
                                    {pub.profiles?.nombre}{" "}
                                    {pub.profiles?.apellido}
                                </Text>
                                <Text style={styles.vendedorUsername}>
                                    @{pub.profiles?.username}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Resultado si está completada — vista del vendedor */}
                    {estadoCalculado === "completado" && esAutorSubasta && (
                        <View style={[styles.card, styles.ganadorCard]}>
                            <Text style={styles.sectionTitle}>
                                🎉 Subasta completada
                            </Text>
                            <Row
                                label="Monto ganador"
                                value={`Bs ${(mejorPuja.data ?? 0).toFixed(2)}`}
                            />
                            <Text style={styles.ganadorHint}>
                                El comprador recibirá una notificación para
                                proceder con el pago.
                            </Text>
                        </View>
                    )}

                    {/* Resultado si está completada — vista del comprador */}
                    {estadoCalculado === "completado" && !esAutorSubasta && (
                        <View style={[styles.card, styles.ganadorCard]}>
                            <Text style={styles.ganadorText}>
                                Esta subasta ha finalizado
                            </Text>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Botón de puja fijo al fondo */}
            {estadoCalculado === "en_curso" &&
                !esAutorSubasta &&
                !esRolVendedor && (
                    <View style={styles.footer}>
                        <BotonPuja
                            montoActual={mejorPuja.data ?? null}
                            precioBase={pub.precio}
                            loading={pujar.isPending}
                            disabled={pujar.isPending}
                            onPujar={handlePujar}
                        />
                    </View>
                )}
        </SafeAreaView>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <View style={rowStyles.row}>
            <Text style={rowStyles.label}>{label}</Text>
            <Text style={rowStyles.value}>{value}</Text>
        </View>
    );
}

const rowStyles = StyleSheet.create({
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    label: { fontSize: 13, color: "#64748b" },
    value: { fontSize: 13, fontWeight: "600", color: "#003246" },
});

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    centered: { flex: 1, alignItems: "center", justifyContent: "center" },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#003246",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: { padding: 4 },
    headerTitle: { flex: 1, fontSize: 17, fontWeight: "700", color: "#fff" },
    scroll: { paddingBottom: 120 },
    imagen: { width: "100%", height: 240 },
    imagenPlaceholder: {
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    content: { padding: 16, gap: 16 },
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        gap: 8,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    ganadorCard: { borderWidth: 2, borderColor: "#55d23c" },
    sectionTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#003246",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    descripcion: {
        fontSize: 14,
        color: "#475569",
        lineHeight: 20,
        marginTop: 4,
    },
    imagenVenc: { width: "100%", height: 160, borderRadius: 10 },
    vendedorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatarCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#0078aa",
        alignItems: "center",
        justifyContent: "center",
    },
    vendedorNombre: { fontSize: 14, fontWeight: "700", color: "#003246" },
    vendedorUsername: { fontSize: 12, color: "#64748b" },
    ganadorText: {
        fontSize: 14,
        color: "#64748b",
        textAlign: "center",
        paddingVertical: 8,
    },
    ganadorHint: { fontSize: 12, color: "#55d23c", marginTop: 4 },
    footer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#fff",
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#f1f5f9",
        elevation: 8,
    },
});
