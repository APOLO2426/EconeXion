import { Bell, BellOff } from "lucide-react-native";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { formatearFechaSubasta } from "../utils/subastas.utils";

interface PreinscripcionBannerProps {
    fechaInicio: string;
    inscrito: boolean;
    loadingInscripcion: boolean;
    onInscribir: () => void;
    onCancelar: () => void;
}

export function PreinscripcionBanner({
    fechaInicio,
    inscrito,
    loadingInscripcion,
    onInscribir,
    onCancelar,
}: PreinscripcionBannerProps) {
    return (
        <View style={styles.banner}>
            <View style={styles.info}>
                <Text style={styles.titulo}>Subasta pendiente de inicio</Text>
                <Text style={styles.hora}>
                    Inicia: {formatearFechaSubasta(fechaInicio)}
                </Text>
            </View>
            <TouchableOpacity
                style={[styles.btn, inscrito && styles.btnInscrito]}
                onPress={inscrito ? onCancelar : onInscribir}
                disabled={loadingInscripcion}
                activeOpacity={0.8}
            >
                {loadingInscripcion ? (
                    <ActivityIndicator
                        size="small"
                        color={inscrito ? "#0078aa" : "#fff"}
                    />
                ) : inscrito ? (
                    <>
                        <BellOff size={16} color="#0078aa" />
                        <Text style={styles.btnInscritoText}>Inscrito ✓</Text>
                    </>
                ) : (
                    <>
                        <Bell size={16} color="#fff" />
                        <Text style={styles.btnText}>Notificarme</Text>
                    </>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        backgroundColor: "#e0f2fe",
        borderRadius: 14,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        borderWidth: 1,
        borderColor: "#bae6fd",
    },
    info: { flex: 1, gap: 2 },
    titulo: { fontSize: 13, fontWeight: "700", color: "#003246" },
    hora: { fontSize: 12, color: "#0078aa" },
    btn: {
        backgroundColor: "#0078aa",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    btnInscrito: {
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: "#0078aa",
    },
    btnText: { fontSize: 12, fontWeight: "700", color: "#fff" },
    btnInscritoText: { fontSize: 12, fontWeight: "700", color: "#0078aa" },
});
