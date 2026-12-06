import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    type SharedValue,
} from "react-native-reanimated";

export interface OpcionVista {
    label: string;
    Icono: LucideIcon;
}

interface Props {
    opciones: OpcionVista[];
    activa: number;
    // Progreso del pager (0..n-1); el indicador sigue el deslizamiento del dedo
    progreso: SharedValue<number>;
    ancho: number;
    onCambiar: (indice: number) => void;
}

const PADDING = 4;

/** Control segmentado que cambia entre las vistas de la subasta */
export function VistaSelector({
    opciones,
    activa,
    progreso,
    ancho,
    onCambiar,
}: Props) {
    const anchoSegmento = (ancho - PADDING * 2) / opciones.length;

    const indicador = useAnimatedStyle(() => ({
        transform: [{ translateX: progreso.value * anchoSegmento }],
    }));

    return (
        <View style={[styles.wrapper, { width: ancho }]} accessibilityRole="tablist">
            <Animated.View
                style={[styles.indicador, { width: anchoSegmento }, indicador]}
            />
            {opciones.map(({ label, Icono }, i) => {
                const sel = i === activa;
                return (
                    <TouchableOpacity
                        key={label}
                        style={styles.segmento}
                        onPress={() => onCambiar(i)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: sel }}
                        activeOpacity={0.8}
                    >
                        <Icono size={16} color={sel ? "#003246" : "#94c9d8"} />
                        <Text style={[styles.texto, sel && styles.textoActivo]}>
                            {label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flexDirection: "row",
        alignSelf: "center",
        backgroundColor: "rgba(255,255,255,0.08)",
        borderRadius: 14,
        padding: PADDING,
    },
    indicador: {
        position: "absolute",
        top: PADDING,
        bottom: PADDING,
        left: PADDING,
        borderRadius: 10,
        backgroundColor: "#fff",
    },
    segmento: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 10,
    },
    texto: { fontSize: 14, fontWeight: "700", color: "#94c9d8" },
    textoActivo: { color: "#003246" },
});
