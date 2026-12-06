import { ChevronRight, Crown, Package } from "lucide-react-native";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ParticipanteSubasta, Publicacion } from "../../types";
import { RadarSubasta } from "../RadarSubasta";

interface Props {
    subasta: Publicacion;
    participantes: ParticipanteSubasta[];
    participantesListos: boolean;
    miId?: string;
    onVerProducto: () => void;
}

/** Vista "En vivo": producto en miniatura + radar de postores + leyenda */
export function VistaEnVivo({
    subasta,
    participantes,
    participantesListos,
    miId,
    onVerProducto,
}: Props) {
    const totalPujas = participantes.reduce((acc, p) => acc + p.total_pujas, 0);
    const foto = subasta.imagenes?.[0];

    return (
        <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
            {/* Recordatorio del producto: siempre visible y lleva a la otra vista */}
            <TouchableOpacity
                style={styles.mini}
                onPress={onVerProducto}
                activeOpacity={0.85}
                accessibilityLabel="Ver información del producto"
            >
                {foto ? (
                    <Image source={{ uri: foto }} style={styles.miniFoto} />
                ) : (
                    <View style={[styles.miniFoto, styles.miniFotoVacia]}>
                        <Package size={20} color="#94a3b8" />
                    </View>
                )}
                <View style={styles.miniInfo}>
                    <Text style={styles.miniTitulo} numberOfLines={1}>
                        {subasta.titulo}
                    </Text>
                    <Text style={styles.miniMeta} numberOfLines={1}>
                        {subasta.cantidad_total} {subasta.unidad_medida} · Base Bs{" "}
                        {Number(subasta.precio).toFixed(2)}
                    </Text>
                </View>
                <View style={styles.miniCta}>
                    <Text style={styles.miniCtaText}>Ver</Text>
                    <ChevronRight size={16} color="#0078aa" />
                </View>
            </TouchableOpacity>

            {subasta.profiles && (
                <RadarSubasta
                    vendedor={subasta.profiles}
                    participantes={participantes}
                    listo={participantesListos}
                    miId={miId}
                />
            )}

            <View style={styles.stats}>
                <Stat valor={participantes.length} label={participantes.length === 1 ? "postor" : "postores"} />
                <View style={styles.statDivider} />
                <Stat valor={totalPujas} label={totalPujas === 1 ? "puja" : "pujas"} />
            </View>

            {/* Leyenda: cómo leer el radar */}
            <View style={styles.leyenda}>
                <ItemLeyenda>
                    <Crown size={14} color="#facc15" fill="#facc15" />
                    <Text style={styles.leyendaText}>Va ganando</Text>
                </ItemLeyenda>
                <ItemLeyenda>
                    <View style={[styles.aro, { borderColor: "#55d23c" }]} />
                    <Text style={styles.leyendaText}>Tú</Text>
                </ItemLeyenda>
                <ItemLeyenda>
                    <View style={styles.mas1}>
                        <Text style={styles.mas1Text}>+1</Text>
                    </View>
                    <Text style={styles.leyendaText}>Nueva puja</Text>
                </ItemLeyenda>
            </View>
        </ScrollView>
    );
}

function Stat({ valor, label }: { valor: number; label: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statValor}>{valor}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

function ItemLeyenda({ children }: { children: React.ReactNode }) {
    return <View style={styles.item}>{children}</View>;
}

const styles = StyleSheet.create({
    contenido: { padding: 16, gap: 16, paddingBottom: 24 },
    mini: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 8,
        paddingRight: 12,
    },
    miniFoto: { width: 48, height: 48, borderRadius: 12 },
    miniFotoVacia: {
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    miniInfo: { flex: 1, gap: 2 },
    miniTitulo: { fontSize: 14, fontWeight: "700", color: "#003246" },
    miniMeta: { fontSize: 12, color: "#64748b" },
    miniCta: { flexDirection: "row", alignItems: "center" },
    miniCtaText: { fontSize: 13, fontWeight: "700", color: "#0078aa" },
    stats: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
    },
    stat: { flexDirection: "row", alignItems: "baseline", gap: 4 },
    statValor: { fontSize: 20, fontWeight: "800", color: "#fff" },
    statLabel: { fontSize: 13, color: "#94c9d8" },
    statDivider: { width: 1, height: 16, backgroundColor: "rgba(255,255,255,0.2)" },
    leyenda: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 16,
    },
    item: { flexDirection: "row", alignItems: "center", gap: 4 },
    leyendaText: { fontSize: 12, color: "#94c9d8" },
    aro: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
    mas1: {
        backgroundColor: "#55d23c",
        borderRadius: 8,
        paddingHorizontal: 4,
    },
    mas1Text: { fontSize: 10, fontWeight: "800", color: "#fff" },
});
