import { AuthButton } from "@/modules/autenticacion/_components/AuthButton";
import { AuthInput } from "@/modules/autenticacion/_components/AuthInput";
import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { service_rutas_getCategorias } from "@/modules/rutas/services/service_rutas_getCategorias";
import { service_rutas_publicarMaterial } from "@/modules/rutas/services/service_rutas_publicarMaterial";
import { service_rutas_uploadImagen } from "@/modules/rutas/services/service_rutas_uploadImagen";
import {
    crearPublicacionRutaSchema,
    type CrearPublicacionRutaForm,
} from "@/modules/rutas/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { ArrowLeft, Camera } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const UNIDADES = ["kg", "unidades", "litros", "cajas"] as const;

export default function PublicarMaterialScreen() {
    const profile = useAuthStore((s) => s.profile);
    const qc = useQueryClient();
    const [imagenUri, setImagenUri] = useState<string | null>(null);

    const { data: categorias } = useQuery({
        queryKey: ["rutas", "categorias"],
        queryFn: service_rutas_getCategorias,
    });

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<CrearPublicacionRutaForm>({
        resolver: zodResolver(crearPublicacionRutaSchema),
        defaultValues: { punto_vendedor_id: "placeholder" },
    });

    const publicarMutation = useMutation({
        mutationFn: async (values: CrearPublicacionRutaForm) => {
            if (!imagenUri) throw new Error("sin_imagen");
            if (!profile?.id) throw new Error("sin_perfil");
            const imagen_url = await service_rutas_uploadImagen(
                profile.id,
                imagenUri,
            );
            return service_rutas_publicarMaterial({
                vendedor_id: profile.id,
                punto_vendedor_id: values.punto_vendedor_id,
                categoria_id: values.categoria_id,
                titulo: values.titulo,
                descripcion: values.descripcion,
                imagen_url,
                unidad_medida: values.unidad_medida,
                cantidad_total: Number(values.cantidad_total),
                precio: Number(values.precio),
            });
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["rutas", "puntos"] });
            Alert.alert(
                "¡Publicado!",
                "Tu material ya está visible en el mapa.",
                [{ text: "Aceptar", onPress: () => router.back() }],
            );
        },
        onError: (e: unknown) => {
            const msg = e instanceof Error ? e.message : "";
            if (msg === "sin_imagen") {
                Alert.alert("Error", "Agrega una foto del material.");
            } else {
                Alert.alert("Error", "No se pudo publicar. Intenta de nuevo.");
            }
        },
    });

    const pickImagen = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setImagenUri(result.assets[0].uri);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Publicar material</Text>
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Foto */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Foto del material
                        </Text>
                        <TouchableOpacity
                            style={styles.fotoSlot}
                            onPress={pickImagen}
                            activeOpacity={0.8}
                        >
                            {imagenUri ? (
                                <Image
                                    source={{ uri: imagenUri }}
                                    style={styles.fotoPreview}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.fotoPlaceholder}>
                                    <Camera size={28} color="#94a3b8" />
                                    <Text style={styles.fotoLabel}>
                                        Toca para agregar foto
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Datos del material */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Datos del material
                        </Text>
                        <Controller
                            control={control}
                            name="titulo"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Título"
                                    placeholder="Ej: Cartón limpio y seco"
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    error={errors.titulo?.message}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="descripcion"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Descripción (opcional)"
                                    placeholder="Detalles adicionales..."
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    multiline
                                />
                            )}
                        />
                        <View>
                            <Text style={styles.fieldLabel}>Categoría</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                            >
                                {categorias?.map((cat) => {
                                    const sel =
                                        watch("categoria_id") === cat.id;
                                    return (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[
                                                styles.chip,
                                                sel && styles.chipActivo,
                                            ]}
                                            onPress={() =>
                                                setValue("categoria_id", cat.id)
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    sel &&
                                                        styles.chipTextoActivo,
                                                ]}
                                            >
                                                {cat.nombre}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                            {errors.categoria_id && (
                                <Text style={styles.errorText}>
                                    {errors.categoria_id.message}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Cantidad y precio */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Cantidad y precio
                        </Text>
                        <View>
                            <Text style={styles.fieldLabel}>
                                Unidad de medida
                            </Text>
                            <View style={styles.unidadRow}>
                                {UNIDADES.map((u) => {
                                    const sel = watch("unidad_medida") === u;
                                    return (
                                        <TouchableOpacity
                                            key={u}
                                            style={[
                                                styles.chipSmall,
                                                sel && styles.chipActivo,
                                            ]}
                                            onPress={() =>
                                                setValue("unidad_medida", u)
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    sel &&
                                                        styles.chipTextoActivo,
                                                ]}
                                            >
                                                {u}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                            {errors.unidad_medida && (
                                <Text style={styles.errorText}>
                                    {errors.unidad_medida.message}
                                </Text>
                            )}
                        </View>
                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Controller
                                    control={control}
                                    name="cantidad_total"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <AuthInput
                                            label="Cantidad"
                                            placeholder="Ej: 20"
                                            keyboardType="numeric"
                                            value={value ?? ""}
                                            onChangeText={onChange}
                                            error={
                                                errors.cantidad_total?.message
                                            }
                                        />
                                    )}
                                />
                            </View>
                            <View style={styles.half}>
                                <Controller
                                    control={control}
                                    name="precio"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <AuthInput
                                            label="Precio sugerido (Bs/u)"
                                            placeholder="0.00"
                                            keyboardType="numeric"
                                            value={value ?? ""}
                                            onChangeText={onChange}
                                            error={errors.precio?.message}
                                        />
                                    )}
                                />
                            </View>
                        </View>
                        <Text style={styles.hintText}>
                            Es un precio de referencia (0 = gratis). El monto
                            final lo acuerdas en persona con el comprador al
                            pesar el material.
                        </Text>
                    </View>

                    <View style={styles.section}>
                        <AuthButton
                            label="Publicar material"
                            loading={publicarMutation.isPending}
                            onPress={() =>
                                handleSubmit((v) =>
                                    publicarMutation.mutate(v),
                                )()
                            }
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    flex: { flex: 1 },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#003246",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#fff" },
    scroll: { padding: 16, gap: 0 },
    section: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        gap: 12,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#003246",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    fotoSlot: {
        height: 160,
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        borderStyle: "dashed",
    },
    fotoPreview: { width: "100%", height: "100%" },
    fotoPlaceholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: "#f8fafc",
    },
    fotoLabel: { fontSize: 13, color: "#94a3b8" },
    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#003246",
        marginBottom: 8,
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#f1f5f9",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        marginRight: 8,
    },
    chipSmall: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: "#f1f5f9",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        marginRight: 8,
    },
    chipActivo: { backgroundColor: "#003246", borderColor: "#003246" },
    chipText: { fontSize: 13, fontWeight: "600", color: "#64748b" },
    chipTextoActivo: { color: "#fff" },
    errorText: { fontSize: 12, color: "#ef4444", marginTop: 4 },
    hintText: { fontSize: 12, color: "#64748b", lineHeight: 16 },
    unidadRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    row: { flexDirection: "row", gap: 12 },
    half: { flex: 1 },
});
