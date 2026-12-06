import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react-native";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { crearHorarioSchema, type CrearHorarioForm } from "../types";
import { DIAS_CORTOS } from "../utils/rutas.utils";

const DIAS = [1, 2, 3, 4, 5, 6, 7];
const DIAS_LABORALES = [1, 2, 3, 4, 5];

const FRANJAS_RAPIDAS = [
    { label: "Mañana", inicio: "08:00", fin: "12:00" },
    { label: "Tarde", inicio: "14:00", fin: "18:00" },
    { label: "Noche", inicio: "18:00", fin: "21:00" },
];

interface HorarioFormProps {
    loading: boolean;
    /** Devuelve true si se guardó, para limpiar la selección de días */
    onSubmit: (values: CrearHorarioForm) => Promise<boolean>;
}

export function HorarioForm({ loading, onSubmit }: HorarioFormProps) {
    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CrearHorarioForm>({
        resolver: zodResolver(crearHorarioSchema),
        defaultValues: { dias: [], hora_inicio: "08:00", hora_fin: "12:00" },
    });

    const dias = useWatch({ control, name: "dias" });
    const horaInicio = useWatch({ control, name: "hora_inicio" });
    const horaFin = useWatch({ control, name: "hora_fin" });

    const toggleDia = (dia: number) => {
        const nuevos = dias.includes(dia)
            ? dias.filter((d) => d !== dia)
            : [...dias, dia].sort((a, b) => a - b);
        setValue("dias", nuevos, { shouldValidate: true });
    };

    const enviar = handleSubmit(async (values) => {
        const guardado = await onSubmit(values);
        if (guardado) {
            reset({
                dias: [],
                hora_inicio: values.hora_inicio,
                hora_fin: values.hora_fin,
            });
        }
    });

    return (
        <View style={styles.card}>
            <Text style={styles.label}>Días</Text>
            <View style={styles.fila}>
                {DIAS.map((dia) => {
                    const activo = dias.includes(dia);
                    return (
                        <TouchableOpacity
                            key={dia}
                            style={[styles.dia, activo && styles.diaActivo]}
                            onPress={() => toggleDia(dia)}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={[
                                    styles.diaText,
                                    activo && styles.diaTextActivo,
                                ]}
                            >
                                {DIAS_CORTOS[dia]}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
            <TouchableOpacity
                onPress={() =>
                    setValue("dias", DIAS_LABORALES, { shouldValidate: true })
                }
            >
                <Text style={styles.atajo}>Lunes a viernes</Text>
            </TouchableOpacity>
            {errors.dias && (
                <Text style={styles.error}>{errors.dias.message}</Text>
            )}

            <Text style={styles.label}>Franja</Text>
            <View style={styles.fila}>
                {FRANJAS_RAPIDAS.map((f) => {
                    const activa = horaInicio === f.inicio && horaFin === f.fin;
                    return (
                        <TouchableOpacity
                            key={f.label}
                            style={[styles.franja, activa && styles.diaActivo]}
                            onPress={() => {
                                setValue("hora_inicio", f.inicio, {
                                    shouldValidate: true,
                                });
                                setValue("hora_fin", f.fin, {
                                    shouldValidate: true,
                                });
                            }}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={[
                                    styles.franjaLabel,
                                    activa && styles.diaTextActivo,
                                ]}
                            >
                                {f.label}
                            </Text>
                            <Text
                                style={[
                                    styles.franjaHoras,
                                    activa && styles.diaTextActivo,
                                ]}
                            >
                                {f.inicio} - {f.fin}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <View style={styles.horas}>
                <Controller
                    control={control}
                    name="hora_inicio"
                    render={({ field }) => (
                        <View style={styles.horaCampo}>
                            <Text style={styles.horaLabel}>Desde</Text>
                            <TextInput
                                style={[
                                    styles.horaInput,
                                    !!errors.hora_inicio && styles.inputError,
                                ]}
                                value={field.value}
                                onChangeText={field.onChange}
                                placeholder="08:00"
                                keyboardType="numbers-and-punctuation"
                                maxLength={5}
                            />
                        </View>
                    )}
                />
                <Controller
                    control={control}
                    name="hora_fin"
                    render={({ field }) => (
                        <View style={styles.horaCampo}>
                            <Text style={styles.horaLabel}>Hasta</Text>
                            <TextInput
                                style={[
                                    styles.horaInput,
                                    !!errors.hora_fin && styles.inputError,
                                ]}
                                value={field.value}
                                onChangeText={field.onChange}
                                placeholder="12:00"
                                keyboardType="numbers-and-punctuation"
                                maxLength={5}
                            />
                        </View>
                    )}
                />
            </View>
            {(errors.hora_inicio || errors.hora_fin) && (
                <Text style={styles.error}>
                    {errors.hora_inicio?.message ?? errors.hora_fin?.message}
                </Text>
            )}

            <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={() => enviar()}
                disabled={loading}
                activeOpacity={0.85}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Plus size={18} color="#fff" />
                        <Text style={styles.btnText}>Agregar horario</Text>
                    </>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        gap: 8,
        elevation: 1,
        shadowColor: "#003246",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    label: {
        fontSize: 12,
        fontWeight: "700",
        color: "#475569",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginTop: 8,
    },
    fila: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    dia: {
        minWidth: 40,
        height: 40,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
    },
    diaActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    diaText: { fontSize: 13, fontWeight: "600", color: "#475569" },
    diaTextActivo: { color: "#fff" },
    atajo: { fontSize: 12, fontWeight: "600", color: "#0078aa" },
    franja: {
        flex: 1,
        minWidth: 90,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        paddingVertical: 8,
        alignItems: "center",
    },
    franjaLabel: { fontSize: 13, fontWeight: "700", color: "#003246" },
    franjaHoras: { fontSize: 11, color: "#64748b" },
    horas: { flexDirection: "row", gap: 12, marginTop: 4 },
    horaCampo: { flex: 1, gap: 4 },
    horaLabel: { fontSize: 12, color: "#64748b" },
    horaInput: {
        height: 48,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        fontWeight: "700",
        color: "#003246",
    },
    inputError: { borderColor: "#ef4444" },
    error: { fontSize: 12, color: "#ef4444" },
    btn: {
        marginTop: 8,
        height: 48,
        borderRadius: 12,
        backgroundColor: "#55d23c",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    btnDisabled: { backgroundColor: "#94a3b8" },
    btnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});
