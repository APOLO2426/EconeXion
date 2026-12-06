import { CalendarClock, CheckCircle2, Navigation, PackageCheck, XCircle } from "lucide-react-native";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ConversacionReserva, HorarioSnapshot, MensajeReserva } from "../types";
import { diaSemanaHoy, fechaMensaje, textoFranjaHorario, textoMensajeReserva } from "../utils/rutas.utils";

const ICONOS = {
    horarios_enviados: { Icono: CalendarClock, color: "#0078aa" },
    horario_aceptado: { Icono: CheckCircle2, color: "#16a34a" },
    horario_rechazado: { Icono: XCircle, color: "#ef4444" },
    reserva_cancelada: { Icono: XCircle, color: "#64748b" },
    ruta_iniciada: { Icono: Navigation, color: "#0078aa" },
    entrega_completada: { Icono: PackageCheck, color: "#16a34a" },
} as const;

interface MensajeBurbujaProps {
    mensaje: MensajeReserva;
    conversacion: ConversacionReserva;
    usuarioId: string;
    /** Solo en el mensaje de horarios, si el vendedor aún no respondió */
    puedeResponder: boolean;
    respondiendo: boolean;
    onAceptar: (franja: string) => void;
    onRechazar: () => void;
}

export function MensajeBurbuja({
    mensaje,
    conversacion,
    usuarioId,
    puedeResponder,
    respondiendo,
    onAceptar,
    onRechazar,
}: MensajeBurbujaProps) {
    const soyVendedor = conversacion.publicaciones.vendedor_id === usuarioId;
    const propio = mensaje.autor_id === usuarioId;
    const { Icono, color } = ICONOS[mensaje.tipo];
    const horarios: HorarioSnapshot[] = mensaje.contenido.horarios ?? [];
    const hoy = diaSemanaHoy();
    // Hoy primero (prioridad para optimizar recursos), luego el resto de la semana
    const horariosOrdenados = [
        ...horarios.filter((h) => h.dia_semana === hoy),
        ...horarios.filter((h) => h.dia_semana !== hoy),
    ];

    return (
        <View style={[styles.fila, propio && styles.filaPropia]}>
            <View style={[styles.burbuja, propio && styles.burbujaPropia]}>
                <View style={styles.cabecera}>
                    <Icono size={14} color={color} />
                    <Text style={styles.hora}>{fechaMensaje(mensaje.created_at)}</Text>
                </View>
                <Text style={styles.texto}>
                    {textoMensajeReserva(mensaje, conversacion, soyVendedor)}
                </Text>

                {mensaje.tipo === "horarios_enviados" && (
                    <View style={styles.horarios}>
                        {horariosOrdenados.length === 0 ? (
                            <Text style={styles.sinHorarios}>
                                El comprador no tenía horarios configurados.
                            </Text>
                        ) : puedeResponder ? (
                            horariosOrdenados.map((h) => (
                                <TouchableOpacity
                                    key={h.id}
                                    style={styles.opcion}
                                    onPress={() => onAceptar(textoFranjaHorario(h))}
                                    disabled={respondiendo}
                                    activeOpacity={0.8}
                                >
                                    <CheckCircle2 size={16} color="#16a34a" />
                                    <Text style={styles.opcionText}>
                                        Aceptar {textoFranjaHorario(h)}
                                    </Text>
                                    {h.dia_semana === hoy && (
                                        <Text style={styles.hoy}>Hoy</Text>
                                    )}
                                </TouchableOpacity>
                            ))
                        ) : (
                            horariosOrdenados.map((h) => (
                                <Text key={h.id} style={styles.horarioItem}>
                                    • {textoFranjaHorario(h)}
                                </Text>
                            ))
                        )}

                        {puedeResponder && (
                            <TouchableOpacity
                                style={styles.btnRechazar}
                                onPress={onRechazar}
                                disabled={respondiendo}
                                activeOpacity={0.8}
                            >
                                {respondiendo ? (
                                    <ActivityIndicator color="#ef4444" />
                                ) : (
                                    <Text style={styles.btnRechazarText}>
                                        No puedo en estos horarios
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    fila: { flexDirection: "row", justifyContent: "flex-start", marginBottom: 12 },
    filaPropia: { justifyContent: "flex-end" },
    burbuja: {
        maxWidth: "88%",
        backgroundColor: "#fff",
        borderRadius: 16,
        borderTopLeftRadius: 4,
        padding: 12,
        gap: 8,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    burbujaPropia: {
        backgroundColor: "#e0f2fe",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 4,
    },
    cabecera: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    hora: { fontSize: 11, color: "#94a3b8" },
    texto: { fontSize: 14, lineHeight: 20, color: "#003246" },
    horarios: { gap: 8 },
    horarioItem: { fontSize: 13, fontWeight: "600", color: "#0078aa" },
    sinHorarios: { fontSize: 12, color: "#94a3b8" },
    opcion: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#f0fdf4",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    opcionText: { flex: 1, fontSize: 14, fontWeight: "600", color: "#003246" },
    hoy: {
        fontSize: 10,
        fontWeight: "800",
        color: "#16a34a",
        backgroundColor: "#dcfce7",
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    btnRechazar: {
        height: 44,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#fca5a5",
        alignItems: "center",
        justifyContent: "center",
    },
    btnRechazarText: { fontSize: 14, fontWeight: "600", color: "#ef4444" },
});
