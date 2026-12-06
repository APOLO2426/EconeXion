import { AuthButton } from "@/modules/autenticacion/_components/AuthButton";
import { AuthInput } from "@/modules/autenticacion/_components/AuthInput";
import { AvatarPicker } from "@/modules/autenticacion/_components/AvatarPicker";
import { DepartamentoSelector } from "@/modules/autenticacion/_components/DepartamentoSelector";
import { useSignUp } from "@/modules/autenticacion/hooks/useSignUp";
import { service_profile_checkUsername } from "@/modules/autenticacion/services/service_profile_checkUsername";
import {
    registerSchema,
    type RegisterForm,
} from "@/modules/autenticacion/types";
import { getInitials } from "@/modules/autenticacion/utils/auth.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function RegisterScreen() {
    const [avatarUri, setAvatarUri] = useState<string | null>(null);
    const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(
        null,
    );
    const [checkingUsername, setCheckingUsername] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
        defaultValues: { foto_perfil: null },
    });

    const signUp = useSignUp();
    const username = watch("username");
    const nombre = watch("nombre") ?? "";
    const apellido = watch("apellido") ?? "";

    // Validación de username en tiempo real con debounce
    useEffect(() => {
        if (!username || username.length < 3) {
            setUsernameAvailable(null);
            return;
        }
        setCheckingUsername(true);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            try {
                const available = await service_profile_checkUsername(username);
                setUsernameAvailable(available);
            } catch {
                setUsernameAvailable(null);
            } finally {
                setCheckingUsername(false);
            }
        }, 500);
    }, [username]);

    const pickAvatar = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });
        if (!result.canceled && result.assets[0]) {
            setAvatarUri(result.assets[0].uri);
        }
    };

    const onSubmit = async (values: RegisterForm) => {
        if (usernameAvailable === false) {
            Alert.alert("Error", "El nombre de usuario no está disponible");
            return;
        }
        try {
            await signUp.mutateAsync({
                email: values.email,
                password: values.password,
                metadata: {
                    nombre: values.nombre,
                    apellido: values.apellido,
                    celular: values.celular,
                    departamento: values.departamento,
                },
            });
            // El username y foto se actualizan después del trigger de creación de perfil
            router.replace({
                pathname: "/autenticacion/verify-email",
                params: { email: values.email },
            });
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : "";
            if (
                msg.toLowerCase().includes("already registered") ||
                msg.toLowerCase().includes("already exists")
            ) {
                Alert.alert(
                    "Error",
                    "Ya existe una cuenta con este correo electrónico",
                );
            } else {
                Alert.alert(
                    "Error",
                    "No se pudo crear la cuenta. Intenta de nuevo.",
                );
            }
        }
    };

    const usernameError =
        errors.username?.message ??
        (usernameAvailable === false
            ? "Este nombre de usuario no está disponible"
            : undefined);

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.logoText}>EconeXion</Text>
                    <Text style={styles.tagline}>Conectando el reciclaje</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.title}>Crear cuenta</Text>
                    <Text style={styles.subtitle}>
                        Completa tus datos para continuar
                    </Text>

                    <AvatarPicker
                        uri={avatarUri}
                        initials={getInitials(nombre, apellido)}
                        onPress={pickAvatar}
                    />

                    <View style={styles.form}>
                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Controller
                                    control={control}
                                    name="nombre"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <AuthInput
                                            label="Nombre"
                                            placeholder="Juan"
                                            value={value}
                                            onChangeText={onChange}
                                            error={errors.nombre?.message}
                                        />
                                    )}
                                />
                            </View>
                            <View style={styles.half}>
                                <Controller
                                    control={control}
                                    name="apellido"
                                    render={({
                                        field: { onChange, value },
                                    }) => (
                                        <AuthInput
                                            label="Apellido"
                                            placeholder="Pérez"
                                            value={value}
                                            onChangeText={onChange}
                                            error={errors.apellido?.message}
                                        />
                                    )}
                                />
                            </View>
                        </View>

                        <Controller
                            control={control}
                            name="username"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <AuthInput
                                        label="Nombre de usuario"
                                        placeholder="juan_perez"
                                        value={value}
                                        onChangeText={onChange}
                                        error={usernameError}
                                        autoCapitalize="none"
                                    />
                                    {checkingUsername && (
                                        <Text style={styles.checkingText}>
                                            Verificando disponibilidad...
                                        </Text>
                                    )}
                                    {!checkingUsername &&
                                        usernameAvailable === true &&
                                        username?.length >= 3 && (
                                            <Text style={styles.availableText}>
                                                ✓ Nombre de usuario disponible
                                            </Text>
                                        )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="celular"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Celular"
                                    placeholder="77712345"
                                    keyboardType="phone-pad"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.celular?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="departamento"
                            render={({ field: { onChange, value } }) => (
                                <DepartamentoSelector
                                    value={value ?? null}
                                    onChange={onChange}
                                    error={errors.departamento?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Correo electrónico"
                                    placeholder="correo@ejemplo.com"
                                    keyboardType="email-address"
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.email?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="password"
                            render={({ field: { onChange, value } }) => (
                                <AuthInput
                                    label="Contraseña"
                                    placeholder="••••••••"
                                    isPassword
                                    value={value}
                                    onChangeText={onChange}
                                    error={errors.password?.message}
                                />
                            )}
                        />

                        <AuthButton
                            label="Crear cuenta"
                            loading={signUp.isPending}
                            onPress={() => handleSubmit(onSubmit)()}
                        />
                    </View>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>
                            ¿Ya tienes cuenta?{" "}
                        </Text>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={styles.loginLink}>Iniciar sesión</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: "#003246" },
    scroll: { flexGrow: 1 },
    header: {
        paddingTop: 60,
        paddingBottom: 32,
        paddingHorizontal: 24,
        alignItems: "center",
    },
    logoText: {
        fontSize: 32,
        fontWeight: "800",
        color: "#55d23c",
        letterSpacing: 1,
    },
    tagline: { fontSize: 13, color: "#94c9d8", marginTop: 4 },
    card: {
        flex: 1,
        backgroundColor: "#fff",
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 48,
        gap: 8,
    },
    title: { fontSize: 22, fontWeight: "800", color: "#003246" },
    subtitle: { fontSize: 13, color: "#64748b", marginBottom: 4 },
    form: { gap: 14, marginTop: 8 },
    row: { flexDirection: "row", gap: 12 },
    half: { flex: 1 },
    checkingText: { fontSize: 11, color: "#94a3b8", marginTop: 3 },
    availableText: { fontSize: 11, color: "#16a34a", marginTop: 3 },
    loginRow: { flexDirection: "row", justifyContent: "center", marginTop: 12 },
    loginText: { fontSize: 14, color: "#64748b" },
    loginLink: { fontSize: 14, fontWeight: "700", color: "#0078aa" },
});
