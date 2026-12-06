import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react-native";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    necesidadMaterialSchema,
    type NecesidadMaterial,
    type NecesidadMaterialForm,
} from "../types";
import { getCategoriaVisual } from "../utils/categoria.config";

interface FiltroMaterialModalProps {
    visible: boolean;
    categorias: { id: string; nombre: string }[];
    necesidadActual: NecesidadMaterial | null;
    /** Material a preseleccionar (ej: desde un punto tocado en el mapa) */
    categoriaSugerida?: string;
    unidadDe: (categoria_id: string) => string;
    onAplicar: (necesidad: NecesidadMaterial) => void;
    onQuitar: () => void;
    onClose: () => void;
}

/**
 * RF-05: el comprador filtra SIEMPRE por material + cantidad que necesita
 */
export function FiltroMaterialModal({
    visible,
    categorias,
    necesidadActual,
    categoriaSugerida,
    unidadDe,
    onAplicar,
    onQuitar,
    onClose,
}: FiltroMaterialModalProps) {
    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<NecesidadMaterialForm>({
        resolver: zodResolver(necesidadMaterialSchema),
        defaultValues: { categoria_id: "", cantidad: "" },
    });

    const categoriaId = useWatch({ control, name: "categoria_id" });

    // Al abrir, carga la necesidad vigente o el material sugerido
    useEffect(() => {
        if (!visible) return;
        if (necesidadActual) {
            reset({
                categoria_id: necesidadActual.categoria_id,
                cantidad: String(necesidadActual.cantidad),
            });
        } else {
            reset({ categoria_id: categoriaSugerida ?? "", cantidad: "" });
        }
    }, [visible, necesidadActual, categoriaSugerida, reset]);

    const aplicar = handleSubmit((values) => {
        onAplicar({
            categoria_id: values.categoria_id,
            cantidad: Number(values.cantidad.replace(",", ".")),
        });
    });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <Pressable style={styles.overlay} onPress={onClose}>
                    <Pressable style={styles.sheet}>
                        <View style={styles.header}>
                            <Text style={styles.title}>¿Qué necesitas?</Text>
                            <TouchableOpacity onPress={onClose} hitSlop={8}>
                                <X size={18} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Material</Text>
                        <ScrollView
                            style={styles.lista}
                            keyboardShouldPersistTaps="handled"
                        >
                            {categorias.map((cat) => {
                                const activo = categoriaId === cat.id;
                                const { Icono, color } = getCategoriaVisual(
                                    cat.nombre,
                                );
                                return (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[
                                            styles.chip,
                                            activo && styles.chipActivo,
                                        ]}
                                        onPress={() =>
                                            setValue("categoria_id", cat.id, {
                                                shouldValidate: true,
                                            })
                                        }
                                        activeOpacity={0.8}
                                    >
                                        <View
                                            style={[
                                                styles.icono,
                                                { backgroundColor: color },
                                            ]}
                                        >
                                            <Icono size={14} color="#fff" />
                                        </View>
                                        <Text
                                            style={[
                                                styles.chipText,
                                                activo && styles.chipTextActivo,
                                            ]}
                                        >
                                            {cat.nombre}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                        {errors.categoria_id && (
                            <Text style={styles.error}>
                                {errors.categoria_id.message}
                            </Text>
                        )}

                        <Text style={styles.label}>Cantidad que necesitas</Text>
                        <Controller
                            control={control}
                            name="cantidad"
                            render={({ field }) => (
                                <View
                                    style={[
                                        styles.inputRow,
                                        !!errors.cantidad && styles.inputError,
                                    ]}
                                >
                                    <TextInput
                                        style={styles.input}
                                        value={field.value}
                                        onChangeText={field.onChange}
                                        placeholder="Ej: 50"
                                        keyboardType="decimal-pad"
                                    />
                                    <Text style={styles.unidad}>
                                        {categoriaId
                                            ? unidadDe(categoriaId)
                                            : ""}
                                    </Text>
                                </View>
                            )}
                        />
                        {errors.cantidad && (
                            <Text style={styles.error}>
                                {errors.cantidad.message}
                            </Text>
                        )}

                        <TouchableOpacity
                            style={styles.btn}
                            onPress={() => aplicar()}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.btnText}>Buscar vendedores</Text>
                        </TouchableOpacity>

                        {necesidadActual && (
                            <TouchableOpacity
                                style={styles.btnQuitar}
                                onPress={onQuitar}
                            >
                                <Text style={styles.btnQuitarText}>
                                    Ver todos los materiales
                                </Text>
                            </TouchableOpacity>
                        )}
                    </Pressable>
                </Pressable>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,50,70,0.5)",
        justifyContent: "flex-end",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        gap: 8,
        maxHeight: "85%",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    title: { fontSize: 16, fontWeight: "700", color: "#003246" },
    label: {
        fontSize: 12,
        fontWeight: "700",
        color: "#475569",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginTop: 8,
    },
    lista: { maxHeight: 260 },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        marginBottom: 8,
    },
    chipActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    icono: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    chipText: { fontSize: 14, fontWeight: "600", color: "#475569" },
    chipTextActivo: { color: "#fff" },
    inputRow: {
        flexDirection: "row",
        alignItems: "center",
        height: 52,
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    inputError: { borderColor: "#ef4444" },
    input: { flex: 1, fontSize: 18, fontWeight: "700", color: "#003246" },
    unidad: { fontSize: 14, fontWeight: "600", color: "#64748b" },
    error: { fontSize: 12, color: "#ef4444" },
    btn: {
        marginTop: 16,
        height: 48,
        borderRadius: 12,
        backgroundColor: "#55d23c",
        alignItems: "center",
        justifyContent: "center",
    },
    btnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
    btnQuitar: { alignItems: "center", paddingVertical: 12 },
    btnQuitarText: { fontSize: 14, fontWeight: "600", color: "#0078aa" },
});
