import { CalendarX, Check, ChevronRight, Clock, X } from "lucide-react-native";
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import type { HorarioComprador } from "../types";
import { diaSemanaHoy, textoFranjaHorario } from "../utils/rutas.utils";

interface FlowHorariosProps {
    visible: boolean;
    /** Nombre del comprador que propone los horarios */
    compradorNombre: string;
    /** Resumen del pedido, ej: "10 litros de Aceite de cocina usado" */
    resumenPedido: string;
    horarios: HorarioComprador[];
    cargandoHorarios: boolean;
    loading: boolean;
    onConfirmar: (franja: string) => void;
    onRechazar: () => void;
    onClose: () => void;
}

/**
 * Flow de coordinación (RF-17 a RF-20): lo responde el VENDEDOR
 * eligiendo una de las franjas que configuró el comprador.
 */
export function FlowHorarios({
    visible,
    compradorNombre,
    resumenPedido,
    horarios,
    cargandoHorarios,
    loading,
    onConfirmar,
    onRechazar,
    onClose,
}: FlowHorariosProps) {
    const hoy = diaSemanaHoy();
    const horariosHoy = horarios.filter((h) => h.dia_semana === hoy);
    const otrosHorarios = horarios.filter((h) => h.dia_semana !== hoy);

    const renderOpcion = (h: HorarioComprador, esHoy: boolean) => (
        <TouchableOpacity
            key={h.id}
            style={[styles.opcion, !esHoy && styles.opcionSecundaria]}
            onPress={() => onConfirmar(textoFranjaHorario(h))}
            disabled={loading}
            activeOpacity={0.8}
        >
            {esHoy ? (
                <Check size={16} color="#55d23c" />
            ) : (
                <Clock size={16} color="#0078aa" />
            )}
            <Text style={styles.opcionText}>
                Confirmar {textoFranjaHorario(h)}
            </Text>
            <ChevronRight size={16} color="#94a3b8" />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.header}>
                        <Clock size={20} color="#003246" />
                        <Text style={styles.title}>
                            Coordinar horario de recolección
                        </Text>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.closeBtn}
                            disabled={loading}
                        >
                            <X size={18} color="#64748b" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.resumen}>
                        <Text style={styles.resumenComprador}>
                            {compradorNombre}
                        </Text>
                        <Text style={styles.resumenPedido}>
                            {resumenPedido}
                        </Text>
                    </View>

                    {cargandoHorarios ? (
                        <ActivityIndicator
                            style={styles.cargando}
                            color="#0078aa"
                        />
                    ) : horarios.length === 0 ? (
                        <View style={styles.vacio}>
                            <CalendarX size={28} color="#94a3b8" />
                            <Text style={styles.vacioTitulo}>
                                El comprador no tiene horarios configurados
                            </Text>
                            <Text style={styles.vacioTexto}>
                                Si no puedes coordinar con él, rechaza la
                                solicitud para liberar tu stock.
                            </Text>
                        </View>
                    ) : (
                        <>
                            <Text style={styles.sub}>
                                Elige la franja en la que puedes entregar el
                                material:
                            </Text>
                            <ScrollView
                                style={styles.scroll}
                                showsVerticalScrollIndicator={false}
                            >
                                {horariosHoy.length > 0 && (
                                    <>
                                        <Text style={styles.seccion}>
                                            Hoy (prioridad)
                                        </Text>
                                        {horariosHoy.map((h) =>
                                            renderOpcion(h, true),
                                        )}
                                    </>
                                )}
                                {otrosHorarios.length > 0 && (
                                    <>
                                        <Text style={styles.seccion}>
                                            Otros días
                                        </Text>
                                        {otrosHorarios.map((h) =>
                                            renderOpcion(h, false),
                                        )}
                                    </>
                                )}
                            </ScrollView>
                        </>
                    )}

                    <TouchableOpacity
                        style={styles.btnRechazar}
                        onPress={onRechazar}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#ef4444" />
                        ) : (
                            <Text style={styles.btnRechazarText}>
                                No puedo en ningún horario
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,50,70,0.5)",
        justifyContent: "flex-end",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: 32,
        maxHeight: "80%",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    title: { flex: 1, fontSize: 15, fontWeight: "700", color: "#003246" },
    closeBtn: { padding: 4 },
    resumen: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
    resumenComprador: { fontSize: 14, fontWeight: "700", color: "#003246" },
    resumenPedido: { fontSize: 13, color: "#475569" },
    sub: {
        fontSize: 13,
        color: "#64748b",
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    cargando: { paddingVertical: 32 },
    vacio: {
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 24,
        paddingVertical: 24,
    },
    vacioTitulo: {
        fontSize: 14,
        fontWeight: "700",
        color: "#475569",
        textAlign: "center",
    },
    vacioTexto: { fontSize: 12, color: "#94a3b8", textAlign: "center" },
    scroll: { maxHeight: 300 },
    seccion: {
        fontSize: 11,
        fontWeight: "700",
        color: "#94a3b8",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    opcion: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#f0fdf4",
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 12,
    },
    opcionSecundaria: { backgroundColor: "#f0f9ff" },
    opcionText: { flex: 1, fontSize: 14, fontWeight: "600", color: "#003246" },
    btnRechazar: {
        marginHorizontal: 16,
        marginTop: 8,
        borderWidth: 1.5,
        borderColor: "#fca5a5",
        borderRadius: 12,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
    },
    btnRechazarText: { fontSize: 14, fontWeight: "600", color: "#ef4444" },
});
