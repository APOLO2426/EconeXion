import { CalendarClock, Navigation, XCircle } from "lucide-react-native";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface EstadoCoordinacionProps {
    pendientes: number;
    confirmadas: number;
    vigentes: number;
    iniciando: boolean;
    cerrando: boolean;
    onIniciar: () => void;
    onCerrar: () => void;
    onVerMensajes?: () => void;
}

/**
 * Vista del COMPRADOR mientras los vendedores responden el flow de horarios (RF-16 a RF-23)
 */
export function EstadoCoordinacion({
    pendientes,
    confirmadas,
    vigentes,
    iniciando,
    cerrando,
    onIniciar,
    onCerrar,
    onVerMensajes,
}: EstadoCoordinacionProps) {
    if (vigentes === 0) {
        return (
            <View style={[styles.card, styles.cardError]}>
                <View style={styles.row}>
                    <XCircle size={18} color="#ef4444" />
                    <Text style={styles.titulo}>
                        Todas las paradas fueron canceladas
                    </Text>
                </View>
                <Text style={styles.texto}>
                    Cierra esta ruta para poder armar una nueva desde el mapa.
                </Text>
                <TouchableOpacity
                    style={[styles.btn, styles.btnSecundario]}
                    onPress={onCerrar}
                    disabled={cerrando}
                >
                    {cerrando ? (
                        <ActivityIndicator color="#003246" />
                    ) : (
                        <Text style={styles.btnSecundarioText}>
                            Cerrar ruta
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        );
    }

    if (pendientes > 0) {
        return (
            <View style={styles.card}>
                <View style={styles.row}>
                    <CalendarClock size={18} color="#b45309" />
                    <Text style={styles.titulo}>
                        Esperando a los vendedores
                    </Text>
                </View>
                <Text style={styles.texto}>
                    {confirmadas} de {vigentes} paradas con horario confirmado.
                    Cada vendedor acepta o rechaza tus horarios en Mensajes.
                </Text>
                {onVerMensajes && (
                    <TouchableOpacity
                        style={[styles.btn, styles.btnSecundario]}
                        onPress={onVerMensajes}
                    >
                        <Text style={styles.btnSecundarioText}>
                            Ver mensajes
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        );
    }

    if (confirmadas > 0) {
        return (
            <View style={styles.card}>
                <Text style={styles.titulo}>Horarios confirmados</Text>
                <Text style={styles.texto}>
                    Al iniciar verás la dirección exacta de cada punto.
                </Text>
                <TouchableOpacity
                    style={styles.btn}
                    onPress={onIniciar}
                    disabled={iniciando}
                >
                    {iniciando ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Navigation size={18} color="#fff" />
                            <Text style={styles.btnText}>Iniciar ruta</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        gap: 8,
        marginBottom: 16,
        borderWidth: 1.5,
        borderColor: "#fde68a",
    },
    cardError: { borderColor: "#fecaca" },
    row: { flexDirection: "row", alignItems: "center", gap: 8 },
    titulo: { fontSize: 15, fontWeight: "700", color: "#003246" },
    texto: { fontSize: 13, color: "#64748b" },
    btn: {
        marginTop: 4,
        height: 48,
        borderRadius: 12,
        backgroundColor: "#55d23c",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    btnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
    btnSecundario: {
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
    },
    btnSecundarioText: { fontSize: 14, fontWeight: "700", color: "#003246" },
});
