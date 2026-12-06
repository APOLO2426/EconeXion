import { Repeat } from "lucide-react-native";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";
import type { RolUsuario } from "../types";

interface CambiarRolFabProps {
    rolActual: RolUsuario;
    onPress: () => void;
    isPending?: boolean;
}

const ROL_LABEL: Record<RolUsuario, string> = {
    vendedor: "Vendedor",
    comprador: "Comprador",
};

// Color del rol destino, alineado con el badge de rol del perfil
const ROL_COLOR: Record<RolUsuario, string> = {
    vendedor: "#208AEF",
    comprador: "#55d23c",
};

export function CambiarRolFab({
    rolActual,
    onPress,
    isPending = false,
}: CambiarRolFabProps) {
    const rolDestino: RolUsuario =
        rolActual === "vendedor" ? "comprador" : "vendedor";
    const label = `Cambiar a ${ROL_LABEL[rolDestino]}`;

    return (
        <TouchableOpacity
            style={[
                styles.fab,
                { backgroundColor: ROL_COLOR[rolDestino] },
                isPending && styles.fabDisabled,
            ]}
            onPress={onPress}
            disabled={isPending}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={label}
        >
            {isPending ? (
                <ActivityIndicator size="small" color="#fff" />
            ) : (
                <Repeat size={18} color="#fff" />
            )}
            <Text style={styles.label}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    fab: {
        position: "absolute",
        right: 16,
        bottom: 24,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderRadius: 32,
        elevation: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    fabDisabled: { opacity: 0.7 },
    label: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
