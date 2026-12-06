import { router } from "expo-router";
import { ArrowLeft, Clock } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import { formatearTiempo } from "../../utils/subastas.utils";

const DURACION_SEG = 10 * 60;

interface Props {
    titulo: string;
    segundos: number;
}

/** Cabecera fija: volver, título, indicador EN VIVO, tiempo y barra de progreso */
export function VivoHeader({ titulo, segundos }: Props) {
    const urgente = segundos <= 60;
    const progreso = Math.max(0, Math.min(1, segundos / DURACION_SEG));

    return (
        <View style={styles.wrapper}>
            <View style={styles.fila}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.back}
                    accessibilityLabel="Volver"
                    hitSlop={8}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>

                <View style={styles.centro}>
                    <PildoraEnVivo />
                    <Text style={styles.titulo} numberOfLines={1}>
                        {titulo}
                    </Text>
                </View>

                <View
                    style={[styles.timer, urgente && styles.timerUrgente]}
                    accessibilityLabel={`Quedan ${formatearTiempo(segundos)}`}
                >
                    <Clock size={14} color={urgente ? "#fff" : "#55d23c"} />
                    <Text
                        style={[
                            styles.timerText,
                            urgente && styles.timerTextUrgente,
                        ]}
                    >
                        {formatearTiempo(segundos)}
                    </Text>
                </View>
            </View>

            <View style={styles.barra}>
                <View
                    style={[
                        styles.barraRelleno,
                        {
                            width: `${progreso * 100}%`,
                            backgroundColor: urgente ? "#ef4444" : "#55d23c",
                        },
                    ]}
                />
            </View>
        </View>
    );
}

function PildoraEnVivo() {
    const opacidad = useSharedValue(1);

    useEffect(() => {
        opacidad.value = withRepeat(withTiming(0.3, { duration: 700 }), -1, true);
    }, [opacidad]);

    const punto = useAnimatedStyle(() => ({ opacity: opacidad.value }));

    return (
        <View style={styles.pildora}>
            <Animated.View style={[styles.punto, punto]} />
            <Text style={styles.pildoraText}>EN VIVO</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { backgroundColor: "#003246" },
    fila: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
    },
    back: { padding: 4 },
    centro: { flex: 1, gap: 4 },
    titulo: { fontSize: 16, fontWeight: "700", color: "#fff" },
    pildora: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 4,
        backgroundColor: "rgba(239,68,68,0.15)",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    punto: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#ef4444" },
    pildoraText: {
        fontSize: 10,
        fontWeight: "800",
        color: "#fca5a5",
        letterSpacing: 1,
    },
    timer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "rgba(85,210,60,0.12)",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    timerUrgente: { backgroundColor: "#ef4444" },
    timerText: {
        fontSize: 16,
        fontWeight: "800",
        color: "#55d23c",
        fontVariant: ["tabular-nums"],
    },
    timerTextUrgente: { color: "#fff" },
    barra: { height: 4, backgroundColor: "rgba(255,255,255,0.1)" },
    barraRelleno: { height: 4 },
});
