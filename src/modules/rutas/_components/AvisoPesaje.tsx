import { Scale } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

interface AvisoPesajeProps {
    rol: "comprador" | "vendedor";
}

const TEXTOS = {
    comprador:
        "Al reunirte con el vendedor, pesen o midan juntos el material (kg o litros) y registra la cantidad real. El precio que ves es sugerido: el monto final se puede negociar en persona.",
    vendedor:
        "Ten una balanza o medidor a mano y pesen juntos el material con el comprador. Tu precio publicado es sugerido: el monto final se puede negociar en persona.",
};

/**
 * Advertencia: el material se pesa/mide en persona y el precio es sugerido (negociable)
 */
export function AvisoPesaje({ rol }: AvisoPesajeProps) {
    return (
        <View style={styles.wrapper} accessibilityRole="alert">
            <Scale size={18} color="#b45309" />
            <View style={styles.textos}>
                <Text style={styles.titulo}>
                    Pesen el material y acuerden el precio
                </Text>
                <Text style={styles.texto}>{TEXTOS[rol]}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        backgroundColor: "#fffbeb",
        borderWidth: 1.5,
        borderColor: "#fcd34d",
        borderRadius: 12,
        padding: 12,
    },
    textos: { flex: 1, gap: 2 },
    titulo: { fontSize: 13, fontWeight: "700", color: "#92400e" },
    texto: { fontSize: 12, lineHeight: 16, color: "#78350f" },
});
