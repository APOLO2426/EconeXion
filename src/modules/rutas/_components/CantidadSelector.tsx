import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { redondearCantidad } from "../utils/rutas.utils";

interface CantidadSelectorProps {
    valor: number;
    max: number;
    unidad: string;
    onChange: (valor: number) => void;
}

/**
 * Cantidad a tomar de un punto: entre >0 y `max` (lo que falta cubrir o el stock, lo menor)
 */
export function CantidadSelector({
    valor,
    max,
    unidad,
    onChange,
}: CantidadSelectorProps) {
    const [texto, setTexto] = useState(String(valor));

    const fijar = (nuevo: number) => {
        const limitado = redondearCantidad(Math.min(max, Math.max(0, nuevo)));
        onChange(limitado);
        setTexto(String(limitado));
    };

    const alEscribir = (t: string) => {
        setTexto(t);
        const n = Number(t.replace(",", "."));
        if (!isNaN(n)) onChange(redondearCantidad(Math.min(max, Math.max(0, n))));
    };

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                style={[styles.btn, valor <= 1 && styles.btnDisabled]}
                onPress={() => fijar(valor - 1)}
                disabled={valor <= 1}
                accessibilityLabel="Restar"
            >
                <Minus size={16} color="#003246" />
            </TouchableOpacity>
            <View style={styles.centro}>
                <TextInput
                    style={styles.input}
                    value={texto}
                    onChangeText={alEscribir}
                    onBlur={() => fijar(Number(texto.replace(",", ".")) || 0)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                />
                <Text style={styles.unidad}>{unidad}</Text>
            </View>
            <TouchableOpacity
                style={[styles.btn, valor >= max && styles.btnDisabled]}
                onPress={() => fijar(valor + 1)}
                disabled={valor >= max}
                accessibilityLabel="Sumar"
            >
                <Plus size={16} color="#003246" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { flexDirection: "row", alignItems: "center", gap: 8 },
    btn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        alignItems: "center",
        justifyContent: "center",
    },
    btnDisabled: { opacity: 0.4 },
    centro: {
        flex: 1,
        height: 40,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        backgroundColor: "#f8fafc",
        borderRadius: 12,
    },
    input: {
        minWidth: 48,
        textAlign: "center",
        fontSize: 16,
        fontWeight: "700",
        color: "#003246",
        padding: 0,
    },
    unidad: { fontSize: 13, fontWeight: "600", color: "#64748b" },
});
