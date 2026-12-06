import { CalendarClock, X } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { HorarioComprador } from "../types";
import { DIAS_LARGOS } from "../utils/rutas.utils";

interface HorariosSemanaProps {
    horarios: HorarioComprador[];
    eliminandoId: string | null;
    onEliminar: (horario: HorarioComprador) => void;
}

export function HorariosSemana({
    horarios,
    eliminandoId,
    onEliminar,
}: HorariosSemanaProps) {
    if (horarios.length === 0) {
        return (
            <View style={styles.vacio}>
                <CalendarClock size={32} color="#94a3b8" />
                <Text style={styles.vacioTitulo}>Aún no tienes horarios</Text>
                <Text style={styles.vacioTexto}>
                    Agrega al menos uno. Los vendedores elegirán entre estas
                    franjas para entregarte el material.
                </Text>
            </View>
        );
    }

    const diasConHorario = [1, 2, 3, 4, 5, 6, 7].filter((d) =>
        horarios.some((h) => h.dia_semana === d),
    );

    return (
        <View style={styles.card}>
            {diasConHorario.map((dia, idx) => (
                <View
                    key={dia}
                    style={[styles.fila, idx > 0 && styles.filaBorde]}
                >
                    <Text style={styles.dia}>{DIAS_LARGOS[dia]}</Text>
                    <View style={styles.franjas}>
                        {horarios
                            .filter((h) => h.dia_semana === dia)
                            .map((h) => (
                                <View key={h.id} style={styles.chip}>
                                    <Text style={styles.chipText}>
                                        {h.hora_inicio.slice(0, 5)} -{" "}
                                        {h.hora_fin.slice(0, 5)}
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => onEliminar(h)}
                                        disabled={eliminandoId === h.id}
                                        hitSlop={8}
                                        accessibilityLabel="Eliminar horario"
                                    >
                                        <X
                                            size={14}
                                            color={
                                                eliminandoId === h.id
                                                    ? "#cbd5e1"
                                                    : "#64748b"
                                            }
                                        />
                                    </TouchableOpacity>
                                </View>
                            ))}
                    </View>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingHorizontal: 16,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    fila: {
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 12,
        gap: 12,
    },
    filaBorde: { borderTopWidth: 1, borderTopColor: "#f1f5f9" },
    dia: {
        width: 88,
        fontSize: 13,
        fontWeight: "700",
        color: "#003246",
        paddingTop: 4,
    },
    franjas: { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#f0f9ff",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    chipText: { fontSize: 13, fontWeight: "600", color: "#0078aa" },
    vacio: {
        alignItems: "center",
        gap: 8,
        padding: 24,
        backgroundColor: "#fff",
        borderRadius: 16,
    },
    vacioTitulo: { fontSize: 14, fontWeight: "700", color: "#475569" },
    vacioTexto: { fontSize: 12, color: "#94a3b8", textAlign: "center" },
});
