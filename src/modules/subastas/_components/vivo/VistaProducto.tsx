import { CalendarClock, Clock, Package, TrendingUp, Trophy } from "lucide-react-native";
import { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import type { Publicacion } from "../../types";
import { INCREMENTO_PUJA } from "../../utils/subastas.utils";
import { AvatarUsuario } from "../AvatarUsuario";

/** Vista "Producto": fotos, datos, vendedor y reglas de la subasta */
export function VistaProducto({ subasta }: { subasta: Publicacion }) {
    const { width } = useWindowDimensions();
    const anchoFoto = width - 32;
    const [fotoActiva, setFotoActiva] = useState(0);
    const fotos = subasta.imagenes ?? [];
    const vendedor = subasta.profiles;

    return (
        <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
            {/* Galería: producto y, si hay, foto de la fecha de vencimiento */}
            <View style={styles.galeria}>
                {fotos.length > 0 ? (
                    <ScrollView
                        horizontal
                        pagingEnabled
                        nestedScrollEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(e) =>
                            setFotoActiva(Math.round(e.nativeEvent.contentOffset.x / anchoFoto))
                        }
                    >
                        {fotos.map((uri, i) => (
                            <View key={uri} style={{ width: anchoFoto }}>
                                <Image source={{ uri }} style={styles.foto} resizeMode="cover" />
                                {i === 1 && (
                                    <View style={styles.fotoEtiqueta}>
                                        <CalendarClock size={12} color="#fff" />
                                        <Text style={styles.fotoEtiquetaText}>
                                            Foto de vencimiento
                                        </Text>
                                    </View>
                                )}
                            </View>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={[styles.foto, styles.fotoVacia]}>
                        <Package size={40} color="#94a3b8" />
                    </View>
                )}
                {fotos.length > 1 && (
                    <View style={styles.puntos}>
                        {fotos.map((uri, i) => (
                            <View
                                key={uri}
                                style={[styles.punto, i === fotoActiva && styles.puntoActivo]}
                            />
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.card}>
                <View style={styles.chip}>
                    <Text style={styles.chipText}>{subasta.categorias?.nombre ?? "-"}</Text>
                </View>
                <Text style={styles.titulo}>{subasta.titulo}</Text>
                {subasta.descripcion && (
                    <Text style={styles.descripcion}>{subasta.descripcion}</Text>
                )}

                <View style={styles.datos}>
                    <Dato
                        label="Cantidad"
                        valor={`${subasta.cantidad_total} ${subasta.unidad_medida}`}
                    />
                    <Dato label="Precio base" valor={`Bs ${Number(subasta.precio).toFixed(2)}`} />
                    {subasta.fecha_vencimiento && (
                        <Dato label="Vence" valor={subasta.fecha_vencimiento} />
                    )}
                </View>
            </View>

            {vendedor && (
                <View style={[styles.card, styles.vendedor]}>
                    <AvatarUsuario
                        nombre={vendedor.nombre}
                        apellido={vendedor.apellido}
                        fotoUrl={vendedor.foto_perfil}
                        size={44}
                        borderColor="#e2e8f0"
                    />
                    <View style={styles.vendedorInfo}>
                        <Text style={styles.vendedorLabel}>Subastador</Text>
                        <Text style={styles.vendedorNombre}>@{vendedor.username}</Text>
                    </View>
                </View>
            )}

            <View style={styles.card}>
                <Text style={styles.seccion}>Cómo funciona</Text>
                <Regla Icono={TrendingUp} texto={`Cada puja suma Bs ${INCREMENTO_PUJA.toFixed(2)} a la más alta.`} />
                <Regla Icono={Clock} texto="La subasta dura 10 minutos." />
                <Regla Icono={Trophy} texto="Al terminar, gana la puja más alta y se te avisa para pagar." />
            </View>
        </ScrollView>
    );
}

function Dato({ label, valor }: { label: string; valor: string }) {
    return (
        <View style={styles.dato}>
            <Text style={styles.datoLabel}>{label}</Text>
            <Text style={styles.datoValor}>{valor}</Text>
        </View>
    );
}

function Regla({ Icono, texto }: { Icono: typeof Clock; texto: string }) {
    return (
        <View style={styles.regla}>
            <View style={styles.reglaIcono}>
                <Icono size={16} color="#0078aa" />
            </View>
            <Text style={styles.reglaTexto}>{texto}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    contenido: { padding: 16, gap: 16, paddingBottom: 24 },
    galeria: { borderRadius: 16, overflow: "hidden", backgroundColor: "#fff" },
    foto: { width: "100%", height: 240 },
    fotoVacia: { alignItems: "center", justifyContent: "center", backgroundColor: "#f1f5f9" },
    fotoEtiqueta: {
        position: "absolute",
        left: 12,
        bottom: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "rgba(0,50,70,0.8)",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    fotoEtiquetaText: { fontSize: 11, fontWeight: "700", color: "#fff" },
    puntos: {
        position: "absolute",
        bottom: 12,
        right: 12,
        flexDirection: "row",
        gap: 4,
    },
    punto: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.5)" },
    puntoActivo: { width: 16, backgroundColor: "#fff" },
    card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12 },
    chip: {
        alignSelf: "flex-start",
        backgroundColor: "#e0f2fe",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    chipText: { fontSize: 11, fontWeight: "700", color: "#0078aa" },
    titulo: { fontSize: 20, fontWeight: "800", color: "#003246" },
    descripcion: { fontSize: 14, color: "#475569", lineHeight: 20 },
    datos: { flexDirection: "row", gap: 8 },
    dato: { flex: 1, backgroundColor: "#f8fafc", borderRadius: 12, padding: 12, gap: 4 },
    datoLabel: { fontSize: 10, fontWeight: "600", color: "#64748b", textTransform: "uppercase" },
    datoValor: { fontSize: 14, fontWeight: "700", color: "#003246" },
    vendedor: { flexDirection: "row", alignItems: "center" },
    vendedorInfo: { gap: 2 },
    vendedorLabel: { fontSize: 11, color: "#64748b" },
    vendedorNombre: { fontSize: 15, fontWeight: "700", color: "#003246" },
    seccion: {
        fontSize: 12,
        fontWeight: "700",
        color: "#64748b",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    regla: { flexDirection: "row", alignItems: "center", gap: 12 },
    reglaIcono: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: "#e0f2fe",
        alignItems: "center",
        justifyContent: "center",
    },
    reglaTexto: { flex: 1, fontSize: 13, color: "#334155", lineHeight: 18 },
});
