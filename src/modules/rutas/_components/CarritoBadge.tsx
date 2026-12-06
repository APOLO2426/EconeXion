import { Navigation } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CarritoBadgeProps {
    total: number;
    maxPuntos: number;
    onGenerar: () => void;
    disabled: boolean;
}

/** Alto que ocupa la barra desde el borde inferior (bottom 24 + padding 12×2 + botón 46) */
export const ALTO_CARRITO_BADGE = 94;

export function CarritoBadge({
    total,
    maxPuntos,
    onGenerar,
    disabled,
}: CarritoBadgeProps) {
    if (total === 0) return null;

    return (
        <View style={styles.wrapper}>
            <View style={styles.contador}>
                <Text style={styles.contadorText}>
                    {total}/{maxPuntos}
                </Text>
                <Text style={styles.contadorLabel}>puntos</Text>
            </View>
            <TouchableOpacity
                style={[styles.btn, disabled && styles.btnDisabled]}
                onPress={onGenerar}
                disabled={disabled}
                activeOpacity={0.85}
            >
                <Navigation size={18} color="#fff" />
                <Text style={styles.btnText}>Generar ruta</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: "absolute",
        bottom: 24,
        left: 16,
        right: 16,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#003246",
        borderRadius: 16,
        padding: 12,
        gap: 12,
        elevation: 8,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    contador: { alignItems: "center" },
    contadorText: { fontSize: 18, fontWeight: "800", color: "#55d23c" },
    contadorLabel: { fontSize: 10, color: "#94c9d8" },
    btn: {
        flex: 1,
        backgroundColor: "#55d23c",
        borderRadius: 12,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    btnDisabled: { backgroundColor: "#475569" },
    btnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
