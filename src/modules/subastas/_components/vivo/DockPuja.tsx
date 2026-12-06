import { Info, TrendingUp } from "lucide-react-native";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import type { ParticipanteSubasta } from "../../types";
import { INCREMENTO_PUJA } from "../../utils/subastas.utils";

interface Props {
    montoActual: number | null;
    precioBase: number;
    lider?: ParticipanteSubasta;
    miId?: string;
    yoParticipo: boolean;
    // Si no puede pujar (es el subastador o está en modo vendedor), el motivo
    motivoNoPuja?: string;
    loading: boolean;
    onPujar: () => void;
}

/** Barra inferior fija con el estado de la puja y la acción principal */
export function DockPuja({
    montoActual,
    precioBase,
    lider,
    miId,
    yoParticipo,
    motivoNoPuja,
    loading,
    onPujar,
}: Props) {
    const proximo = montoActual != null ? montoActual + INCREMENTO_PUJA : precioBase;
    const estado = estadoPuja(lider, miId, yoParticipo);

    return (
        <View style={styles.dock}>
            <View style={styles.info}>
                <Text style={styles.label}>Puja más alta</Text>
                <Text style={styles.monto}>
                    Bs {(montoActual ?? precioBase).toFixed(2)}
                </Text>
                <Animated.Text
                    key={estado.texto}
                    entering={FadeIn.duration(200)}
                    style={[styles.estado, { color: estado.color }]}
                    numberOfLines={1}
                >
                    {estado.texto}
                </Animated.Text>
            </View>

            {motivoNoPuja ? (
                <View style={styles.aviso}>
                    <Info size={16} color="#64748b" />
                    <Text style={styles.avisoText}>{motivoNoPuja}</Text>
                </View>
            ) : (
                <TouchableOpacity
                    style={[styles.btn, loading && styles.btnCargando]}
                    onPress={onPujar}
                    disabled={loading}
                    activeOpacity={0.85}
                    accessibilityLabel={`Pujar Bs ${proximo.toFixed(2)}`}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <TrendingUp size={20} color="#fff" />
                            <View>
                                <Text style={styles.btnText}>Pujar</Text>
                                <Text style={styles.btnSub}>Bs {proximo.toFixed(2)}</Text>
                            </View>
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
}

function estadoPuja(lider: ParticipanteSubasta | undefined, miId: string | undefined, yoParticipo: boolean) {
    if (!lider) return { texto: "Sé el primero en pujar", color: "#0078aa" };
    if (lider.comprador_id === miId) return { texto: "Vas ganando 🏆", color: "#16a34a" };
    if (yoParticipo) return { texto: "Te superaron, ¡vuelve a pujar!", color: "#d97706" };
    return { texto: `Líder: @${lider.username}`, color: "#0078aa" };
}

const styles = StyleSheet.create({
    dock: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        backgroundColor: "#fff",
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 16,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        elevation: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    info: { flex: 1, gap: 2 },
    label: {
        fontSize: 11,
        fontWeight: "600",
        color: "#64748b",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    monto: { fontSize: 24, fontWeight: "800", color: "#003246", fontVariant: ["tabular-nums"] },
    estado: { fontSize: 12, fontWeight: "700" },
    btn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#55d23c",
        borderRadius: 16,
        paddingHorizontal: 24,
        height: 56,
        minWidth: 140,
        justifyContent: "center",
    },
    btnCargando: { opacity: 0.8 },
    btnText: { fontSize: 16, fontWeight: "800", color: "#fff" },
    btnSub: { fontSize: 12, fontWeight: "700", color: "rgba(255,255,255,0.9)" },
    aviso: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#f1f5f9",
        borderRadius: 12,
        padding: 12,
    },
    avisoText: { flex: 1, fontSize: 12, color: "#475569" },
});
