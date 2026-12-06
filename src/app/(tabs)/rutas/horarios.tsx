import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { HorarioForm } from "@/modules/rutas/_components/HorarioForm";
import { HorariosSemana } from "@/modules/rutas/_components/HorariosSemana";
import { useHorariosComprador } from "@/modules/rutas/hooks/useHorariosComprador";
import type { CrearHorarioForm, HorarioComprador } from "@/modules/rutas/types";
import { textoFranjaHorario } from "@/modules/rutas/utils/rutas.utils";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HorariosCompradorScreen() {
    const profile = useAuthStore((s) => s.profile);
    const { query, crear, eliminar } = useHorariosComprador(profile?.id ?? "");
    const horarios = query.data ?? [];

    const handleCrear = async (values: CrearHorarioForm) => {
        try {
            await crear.mutateAsync(values);
            return true;
        } catch {
            Alert.alert("Error", "No se pudo guardar el horario.");
            return false;
        }
    };

    const handleEliminar = (horario: HorarioComprador) => {
        Alert.alert(
            "Eliminar horario",
            `¿Quitar ${textoFranjaHorario(horario)}?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () => eliminar.mutate(horario.id),
                },
            ],
        );
    };

    return (
        <SafeAreaView style={styles.safe} edges={["top"]}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backBtn}
                >
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle}>Mis horarios</Text>
                    <Text style={styles.headerSub}>
                        Cuándo puedes pasar a recoger material
                    </Text>
                </View>
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.seccion}>Tu semana</Text>
                    {query.isLoading ? (
                        <ActivityIndicator color="#0078aa" />
                    ) : (
                        <HorariosSemana
                            horarios={horarios}
                            eliminandoId={
                                eliminar.isPending
                                    ? (eliminar.variables ?? null)
                                    : null
                            }
                            onEliminar={handleEliminar}
                        />
                    )}

                    <Text style={styles.seccion}>Agregar franja</Text>
                    <HorarioForm
                        loading={crear.isPending}
                        onSubmit={handleCrear}
                    />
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
        paddingVertical: 12,
    },
    backBtn: { padding: 4 },
    headerInfo: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
    headerSub: { fontSize: 12, color: "#94c9d8", marginTop: 2 },
    scroll: { padding: 16, paddingBottom: 40, gap: 8 },
    seccion: {
        fontSize: 12,
        fontWeight: "700",
        color: "#003246",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginTop: 8,
    },
});
