import { AuthButton } from "@/modules/autenticacion/_components/AuthButton";
import { AuthInput } from "@/modules/autenticacion/_components/AuthInput";
import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { FranjaSelector } from "@/modules/subastas/_components/FranjaSelector";
import { useCategorias } from "@/modules/subastas/hooks/useCategorias";
import { useCrearSubasta } from "@/modules/subastas/hooks/useCrearSubasta";
import {
    crearSubastaSchema,
    type Categoria,
    type CrearSubastaForm,
    type FranjaHoraria,
} from "@/modules/subastas/types";
import {
    calcularProximoInicio,
    categoriaRequiereVencimiento,
    fechaMinVencimiento,
    textoFranja,
} from "@/modules/subastas/utils/subastas.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { ArrowLeft, Camera } from "lucide-react-native";
import { useEffect, useState } from "react";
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
import { supabase } from "../../../../utils/supabase";

const UNIDADES = ["kg", "unidades", "litros", "cajas"] as const;

export default function CrearSubastaScreen() {
    const profile = useAuthStore((s) => s.profile);
    const { data: categorias } = useCategorias();
    const crearMutation = useCrearSubasta();

    const [uriProducto, setUriProducto] = useState<string | null>(null);
    const [uriVencimiento, setUriVencimiento] = useState<string | null>(null);
    const [puntoVendedorId, setPuntoVendedorId] = useState<string | null>(null);
    const [loadingPunto, setLoadingPunto] = useState(true);

    // Cargar punto vendedor del usuario al montar
    useEffect(() => {
        if (!profile?.id) return;
        supabase
            .from("puntos_vendedor")
            .select("id")
            .eq("vendedor_id", profile.id)
            .eq("activo", true)
            .limit(1)
            .single()
            .then(({ data }) => {
                if (data) setPuntoVendedorId(data.id);
                setLoadingPunto(false);
            });
    }, [profile?.id]);

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<CrearSubastaForm>({
        resolver: zodResolver(crearSubastaSchema),
        defaultValues: { requiere_vencimiento: false },
    });

    const franjaSeleccionada = watch("franja") as FranjaHoraria | undefined;
    const requiereVencimiento = watch("requiere_vencimiento");

    // La categoría define si el formulario pide fecha y foto de vencimiento
    const seleccionarCategoria = (cat: Categoria) => {
        const requiere = categoriaRequiereVencimiento(cat);
        setValue("categoria_id", cat.id, { shouldValidate: true });
        setValue("requiere_vencimiento", requiere);
        if (!requiere) {
            setValue("fecha_vencimiento", undefined);
            setUriVencimiento(null);
        }
    };

    const pickImagen = async (slot: "producto" | "vencimiento") => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            if (slot === "producto") setUriProducto(result.assets[0].uri);
            else setUriVencimiento(result.assets[0].uri);
        }
    };

    const onSubmit = async (values: CrearSubastaForm) => {
        if (!uriProducto) {
            Alert.alert("Error", "La foto del producto es obligatoria");
            return;
        }
        // La fecha ya se valida en el schema; aquí solo la foto
        if (values.requiere_vencimiento && !uriVencimiento) {
            Alert.alert(
                "Error",
                "La foto de la fecha de vencimiento es obligatoria",
            );
            return;
        }
        if (!profile?.id) return;

        if (!puntoVendedorId) {
            Alert.alert(
                "Sin punto de venta",
                "Necesitas registrar un punto de venta antes de crear subastas.",
            );
            return;
        }

        crearMutation.mutate(
            {
                ...values,
                vendedor_id: profile.id,
                punto_vendedor_id: puntoVendedorId,
                uriProducto,
                uriVencimiento,
            },
            {
                onSuccess: () => {
                    const franja = values.franja as FranjaHoraria;
                    const inicio = calcularProximoInicio(franja);
                    Alert.alert(
                        "¡Subasta creada!",
                        `Tu subasta iniciará el ${inicio.toLocaleDateString(
                            "es-BO",
                            {
                                timeZone: "America/La_Paz",
                            },
                        )} a las ${textoFranja(franja).split("(")[1].replace(")", "")}`,
                        [{ text: "Aceptar", onPress: () => router.back() }],
                    );
                },
                onError: (error) => {
                    console.error("[crear subasta]", error);
                    Alert.alert(
                        "Error",
                        `No se pudo crear la subasta. ${error instanceof Error ? error.message : "Intenta de nuevo."}`,
                    );
                },
            },
        );
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Crear subasta</Text>
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Fotos */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Fotos del producto
                        </Text>
                        <View style={styles.fotosRow}>
                            <ImageSlot
                                uri={uriProducto}
                                label="Foto del producto"
                                onPress={() => pickImagen("producto")}
                            />
                            {requiereVencimiento && (
                                <ImageSlot
                                    uri={uriVencimiento}
                                    label="Fecha de vencimiento"
                                    onPress={() => pickImagen("vencimiento")}
                                />
                            )}
                        </View>
                    </View>

                    {/* Datos básicos */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Datos del producto
                        </Text>
                        <Controller
                            control={control}
                            name="titulo"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Título"
                                    placeholder="Ej: Yogur natural próximo a vencer"
                                    value={value}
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
                                    placeholder="Detalles del producto..."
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
                                style={styles.chipScroll}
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
                                                seleccionarCategoria(cat)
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
                                            placeholder="Ej: 5"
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
                                            label="Precio base (Bs)"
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
                    </View>

                    {/* Fecha de vencimiento: solo categorías perecibles */}
                    {requiereVencimiento && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Vencimiento</Text>
                            <Controller
                                control={control}
                                name="fecha_vencimiento"
                                render={({ field: { onChange, value } }) => (
                                    <AuthInput
                                        label={`Fecha de vencimiento (desde ${fechaMinVencimiento(franjaSeleccionada)})`}
                                        placeholder="AAAA-MM-DD"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        error={
                                            errors.fecha_vencimiento?.message
                                        }
                                        keyboardType="numbers-and-punctuation"
                                    />
                                )}
                            />
                            <Text style={styles.hintText}>
                                El producto no debe vencer dentro del mes
                                siguiente al inicio de la subasta.
                            </Text>
                        </View>
                    )}

                    {/* Franja horaria */}
                    <View style={styles.section}>
                        <Controller
                            control={control}
                            name="franja"
                            render={({ field: { onChange, value } }) => (
                                <FranjaSelector
                                    value={(value as FranjaHoraria) ?? null}
                                    onChange={onChange}
                                    error={errors.franja?.message}
                                />
                            )}
                        />
                        {franjaSeleccionada && (
                            <View style={styles.infoFranja}>
                                <Text style={styles.infoFranjaText}>
                                    Tu subasta iniciará a las{" "}
                                    {franjaSeleccionada === "manana"
                                        ? "09:00"
                                        : "19:00"}{" "}
                                    y durará 10 minutos.
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.section}>
                        {!loadingPunto && !puntoVendedorId && (
                            <View style={styles.warningBox}>
                                <Text style={styles.warningText}>
                                    ⚠️ No tienes un punto de venta activo.
                                    Contacta al administrador para registrar
                                    uno.
                                </Text>
                            </View>
                        )}
                        <AuthButton
                            label="Publicar subasta"
                            loading={crearMutation.isPending || loadingPunto}
                            onPress={() => handleSubmit(onSubmit)()}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function ImageSlot({
    uri,
    label,
    onPress,
}: {
    uri: string | null;
    label: string;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            style={imgStyles.slot}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {uri ? (
                <Image
                    source={{ uri }}
                    style={imgStyles.preview}
                    resizeMode="cover"
                />
            ) : (
                <View style={imgStyles.placeholder}>
                    <Camera size={24} color="#94a3b8" />
                    <Text style={imgStyles.label}>{label}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const imgStyles = StyleSheet.create({
    slot: {
        flex: 1,
        height: 110,
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 1.5,
        borderColor: "#e2e8f0",
        borderStyle: "dashed",
    },
    preview: { width: "100%", height: "100%" },
    placeholder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#f8fafc",
    },
    label: {
        fontSize: 11,
        color: "#94a3b8",
        textAlign: "center",
        paddingHorizontal: 8,
    },
});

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
    fotosRow: { flexDirection: "row", gap: 12 },
    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#003246",
        marginBottom: 8,
    },
    chipScroll: { marginBottom: 4 },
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
    hintText: { fontSize: 12, color: "#64748b" },
    row: { flexDirection: "row", gap: 12 },
    half: { flex: 1 },
    unidadRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    infoFranja: {
        backgroundColor: "#f0fdf4",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#bbf7d0",
    },
    infoFranjaText: { fontSize: 13, color: "#16a34a" },
    warningBox: {
        backgroundColor: "#fefce8",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#fde68a",
    },
    warningText: { fontSize: 13, color: "#92400e" },
});
