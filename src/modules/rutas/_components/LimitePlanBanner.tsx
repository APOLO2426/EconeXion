import { Lock, TrendingUp } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CODIGO_PLAN_FREE } from "../utils/planes.utils";
import { diasHastaLunes } from "../utils/rutas.utils";

interface LimitePlanBannerProps {
    tipo: "puntos" | "rutas";
    planNombre: string;
    planCodigo: string;
    onMejorar?: () => void;
}

export function LimitePlanBanner({
    tipo,
    planNombre,
    planCodigo,
    onMejorar,
}: LimitePlanBannerProps) {
    const dias = diasHastaLunes();
    const esFree = planCodigo === CODIGO_PLAN_FREE;

    return (
        <View style={styles.banner}>
            <Lock size={16} color="#f59e0b" />
            <View style={styles.texto}>
                <Text style={styles.titulo}>
                    {tipo === "puntos"
                        ? "Límite de puntos alcanzado"
                        : "Límite de rutas semanales alcanzado"}
                </Text>
                <Text style={styles.sub}>
                    {esFree
                        ? `Plan ${planNombre} · Se renueva en ${dias} día${dias !== 1 ? "s" : ""}`
                        : `Plan ${planNombre} · Renueva el próximo lunes`}
                </Text>
            </View>
            {onMejorar && (
                <TouchableOpacity
                    style={styles.btn}
                    onPress={onMejorar}
                    activeOpacity={0.8}
                >
                    <TrendingUp size={14} color="#fff" />
                    <Text style={styles.btnText}>Mejorar</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#fef3c7",
        borderRadius: 12,
        padding: 12,
        marginHorizontal: 16,
        borderWidth: 1,
        borderColor: "#fde68a",
    },
    texto: { flex: 1, gap: 2 },
    titulo: { fontSize: 13, fontWeight: "700", color: "#92400e" },
    sub: { fontSize: 11, color: "#b45309" },
    btn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#0078aa",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    btnText: { fontSize: 12, fontWeight: "700", color: "#fff" },
});
