import { AppLogo } from "@/components/shared/AppLogo";
import { AuthButton } from "@/modules/autenticacion/_components/AuthButton";
import { AuthInput } from "@/modules/autenticacion/_components/AuthInput";
import { useSignIn } from "@/modules/autenticacion/hooks/useSignIn";
import { service_profile_getById } from "@/modules/autenticacion/services/service_profile_getById";
import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { loginSchema, type LoginForm } from "@/modules/autenticacion/types";
import { isEmailVerificationError } from "@/modules/autenticacion/utils/auth.utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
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

export default function LoginScreen() {
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const signIn = useSignIn();
    const setProfile = useAuthStore((s) => s.setProfile);
    const setAuthenticated = useAuthStore((s) => s.setAuthenticated);

    const onSubmit = async (values: LoginForm) => {
        try {
            const data = await signIn.mutateAsync({
                email: values.email,
                password: values.password,
            });

            if (data.user && !data.user.email_confirmed_at) {
                router.push({
                    pathname: "/autenticacion/verify-email",
                    params: { email: values.email },
                });
                return;
            }

            if (data.user) {
                setAuthenticated(true);
                // Intentar cargar el perfil — puede tardar si el trigger aún procesa
                try {
                    const profile = await service_profile_getById(data.user.id);
                    setProfile(profile);
                } catch {
                    // El trigger puede no haber creado el perfil todavía; el guard
                    // de _layout.tsx redirigirá a tabs y perfil.tsx lo cargará luego
                }
                // El guard de _layout.tsx detecta isAuthenticated=true y redirige
            }
        } catch (error: unknown) {
            if (isEmailVerificationError(error)) {
                router.push({
                    pathname: "/autenticacion/verify-email",
                    params: { email: values.email },
                });
                return;
            }
            Alert.alert("Error", "Correo o contraseña incorrectos");
        }
    };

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
                    <AppLogo size={88} badge />
                    <Text style={styles.logoText}>EconeXion</Text>
                    <Text style={styles.tagline}>Conectando el reciclaje</Text>
                </View>

                {/* Tarjeta de formulario */}
                <View style={styles.card}>
                    <Text style={styles.title}>Iniciar sesión</Text>
                    <Text style={styles.subtitle}>
                        Ingresa con tu correo y contraseña
                    </Text>

                    <View style={styles.form}>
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

                        {/* Recuperar contraseña - solo visual por ahora */}
                        <TouchableOpacity style={styles.forgotBtn}>
                            <Text style={styles.forgotText}>
                                ¿Olvidaste tu contraseña?
                            </Text>
                        </TouchableOpacity>

                        <AuthButton
                            label="Ingresar"
                            loading={signIn.isPending}
                            onPress={() => handleSubmit(onSubmit)()}
                        />
                    </View>

                    <View style={styles.registerRow}>
                        <Text style={styles.registerText}>
                            ¿No tienes cuenta?{" "}
                        </Text>
                        <TouchableOpacity
                            onPress={() =>
                                router.push("/autenticacion/register")
                            }
                        >
                            <Text style={styles.registerLink}>
                                Crear cuenta
                            </Text>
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
        paddingTop: 64,
        paddingBottom: 32,
        paddingHorizontal: 24,
        alignItems: "center",
    },
    logoText: {
        fontSize: 36,
        fontWeight: "800",
        color: "#55d23c",
        letterSpacing: 1,
        marginTop: 16,
    },
    tagline: { fontSize: 14, color: "#94c9d8", marginTop: 6 },
    card: {
        flex: 1,
        backgroundColor: "#fff",
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 48,
        gap: 8,
    },
    title: { fontSize: 24, fontWeight: "800", color: "#003246" },
    subtitle: { fontSize: 14, color: "#64748b", marginBottom: 8 },
    form: { gap: 16, marginTop: 8 },
    forgotBtn: { alignSelf: "flex-end" },
    forgotText: { fontSize: 13, color: "#0078aa" },
    registerRow: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 16,
    },
    registerText: { fontSize: 14, color: "#64748b" },
    registerLink: { fontSize: 14, fontWeight: "700", color: "#0078aa" },
});
