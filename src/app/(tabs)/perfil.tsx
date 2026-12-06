import { useSignOut } from "@/modules/autenticacion/hooks/useSignOut";
import { service_profile_getById } from "@/modules/autenticacion/services/service_profile_getById";
import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import type { Profile, RolUsuario } from "@/modules/autenticacion/types";
import { getInitials } from "@/modules/autenticacion/utils/auth.utils";
import {
    ChevronRight,
    LogOut,
    Mail,
    MapPin,
    Phone,
    ShoppingBag,
    Star,
    Truck,
    User,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase as supabaseClient } from "../../../utils/supabase";

export default function PerfilScreen() {
    const profileStore = useAuthStore((s) => s.profile);
    const setProfileStore = useAuthStore((s) => s.setProfile);
    const [profile, setProfile] = useState<Profile | null>(profileStore);
    const [loading, setLoading] = useState(!profileStore);
    const signOut = useSignOut();

    useEffect(() => {
        if (profileStore) {
            setProfile(profileStore);
            setLoading(false);
            return;
        }
        // Expo Go: SecureStore no funciona, resolvemos directo desde Supabase
        (async () => {
            try {
                const { data } = await supabaseClient.auth.getSession();
                const uid = data.session?.user.id;
                if (!uid) {
                    setLoading(false);
                    return;
                }
                const p = await service_profile_getById(uid);
                setProfile(p);
                setProfileStore(p);
            } catch (e) {
                console.error("perfil error:", e);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleSignOut = () => {
        Alert.alert("Cerrar sesión", "¿Estás seguro de que deseas salir?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Salir",
                style: "destructive",
                onPress: () => signOut.mutate(),
            },
        ]);
    };

    const handleSwitchRol = () => {
        if (!profile) return;
        const nuevoRol: RolUsuario =
            profile.rol_activo === "vendedor" ? "comprador" : "vendedor";
        Alert.alert(
            "Cambiar rol",
            `¿Cambiar a modo ${nuevoRol === "vendedor" ? "Vendedor" : "Comprador"}?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Cambiar",
                    onPress: async () => {
                        try {
                            const { data, error } = await supabaseClient
                                .from("profiles")
                                .update({ rol_activo: nuevoRol })
                                .eq("id", profile.id)
                                .select()
                                .single();
                            if (error) throw error;
                            setProfile(data as Profile);
                            setProfileStore(data as Profile);
                        } catch (e) {
                            Alert.alert("Error", "No se pudo cambiar el rol.");
                        }
                    },
                },
            ],
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0078aa" />
                    <Text style={styles.loadingText}>Cargando perfil…</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!profile) {
        return (
            <SafeAreaView style={styles.safe}>
                <View style={styles.centered}>
                    <Text style={styles.loadingText}>
                        No se pudo cargar el perfil.
                    </Text>
                    <TouchableOpacity
                        onPress={handleSignOut}
                        style={styles.signOutBtn}
                    >
                        <LogOut size={18} color="#ef4444" />
                        <Text style={styles.signOutText}>Cerrar sesión</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const esVendedor = profile.rol_activo === "vendedor";
    const calificacion = esVendedor
        ? profile.calificacion_vendedor
        : profile.calificacion_comprador;
    const totalResenas = esVendedor
        ? profile.total_resenas_vendedor
        : profile.total_resenas_comprador;

    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        {profile.foto_perfil ? (
                            <Image
                                source={{ uri: profile.foto_perfil }}
                                style={styles.avatar}
                            />
                        ) : (
                            <View style={styles.avatarFallback}>
                                <Text style={styles.avatarText}>
                                    {getInitials(
                                        profile.nombre,
                                        profile.apellido,
                                    )}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.nombre}>
                        {profile.nombre} {profile.apellido}
                    </Text>
                    <Text style={styles.username}>@{profile.username}</Text>

                    <TouchableOpacity
                        style={[
                            styles.rolBadge,
                            esVendedor
                                ? styles.rolBadgeVendedor
                                : styles.rolBadgeComprador,
                        ]}
                        onPress={handleSwitchRol}
                    >
                        {esVendedor ? (
                            <ShoppingBag size={14} color="#fff" />
                        ) : (
                            <Truck size={14} color="#fff" />
                        )}
                        <Text style={styles.rolText}>
                            {esVendedor ? "Vendedor" : "Comprador"}
                        </Text>
                        <ChevronRight size={12} color="rgba(255,255,255,0.7)" />
                    </TouchableOpacity>
                </View>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <View style={styles.statIcon}>
                            <Star size={18} color="#f59e0b" fill="#f59e0b" />
                        </View>
                        <Text style={styles.statValue}>
                            {calificacion > 0 ? calificacion.toFixed(1) : "—"}
                        </Text>
                        <Text style={styles.statLabel}>
                            {totalResenas}{" "}
                            {totalResenas === 1 ? "reseña" : "reseñas"}
                        </Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <View style={styles.statIcon}>
                            <MapPin size={18} color="#0078aa" />
                        </View>
                        <Text style={styles.statValue} numberOfLines={1}>
                            {profile.departamento ?? "—"}
                        </Text>
                        <Text style={styles.statLabel}>Departamento</Text>
                    </View>
                </View>

                {/* Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Información</Text>
                    <View style={styles.infoRow}>
                        <Mail size={16} color="#64748b" />
                        <Text style={styles.infoText}>{profile.email}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Phone size={16} color="#64748b" />
                        <Text style={styles.infoText}>{profile.celular}</Text>
                    </View>
                    {profile.ci && (
                        <View style={styles.infoRow}>
                            <User size={16} color="#64748b" />
                            <Text style={styles.infoText}>
                                CI: {profile.ci}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Wallet */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Billetera</Text>
                    <View style={styles.walletRow}>
                        <View style={styles.walletItem}>
                            <Text style={styles.walletLabel}>
                                Saldo disponible
                            </Text>
                            <Text style={styles.walletValue}>
                                Bs {profile.saldo_disponible.toFixed(2)}
                            </Text>
                        </View>
                        <View style={styles.walletDivider} />
                        <View style={styles.walletItem}>
                            <Text style={styles.walletLabel}>Retenido</Text>
                            <Text
                                style={[
                                    styles.walletValue,
                                    styles.walletRetenido,
                                ]}
                            >
                                Bs {profile.saldo_retenido.toFixed(2)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Cerrar sesión */}
                <TouchableOpacity
                    style={styles.signOutBtn}
                    onPress={handleSignOut}
                    disabled={signOut.isPending}
                    activeOpacity={0.8}
                >
                    {signOut.isPending ? (
                        <ActivityIndicator size="small" color="#ef4444" />
                    ) : (
                        <LogOut size={18} color="#ef4444" />
                    )}
                    <Text style={styles.signOutText}>Cerrar sesión</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#f8fafc" },
    scroll: { paddingBottom: 40 },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    loadingText: { fontSize: 14, color: "#64748b" },

    header: {
        backgroundColor: "#003246",
        alignItems: "center",
        paddingTop: 24,
        paddingBottom: 32,
        gap: 8,
    },
    avatarContainer: { marginBottom: 4 },
    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 3,
        borderColor: "#55d23c",
    },
    avatarFallback: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: "#0078aa",
        borderWidth: 3,
        borderColor: "#55d23c",
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: { fontSize: 32, fontWeight: "800", color: "#fff" },
    nombre: { fontSize: 22, fontWeight: "800", color: "#fff" },
    username: { fontSize: 14, color: "#94c9d8" },

    rolBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        marginTop: 4,
    },
    rolBadgeVendedor: { backgroundColor: "#208AEF" },
    rolBadgeComprador: { backgroundColor: "#55d23c" },
    rolText: { fontSize: 13, fontWeight: "700", color: "#fff" },

    statsRow: {
        flexDirection: "row",
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: -20,
        borderRadius: 16,
        padding: 20,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    statItem: { flex: 1, alignItems: "center", gap: 4 },
    statIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "#f1f5f9",
        alignItems: "center",
        justifyContent: "center",
    },
    statValue: { fontSize: 15, fontWeight: "800", color: "#0f172a" },
    statLabel: { fontSize: 11, color: "#94a3b8", textAlign: "center" },
    statDivider: { width: 1, backgroundColor: "#e2e8f0", marginVertical: 4 },

    section: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 20,
        gap: 12,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#94a3b8",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    infoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    infoText: { fontSize: 14, color: "#334155", flex: 1 },

    walletRow: { flexDirection: "row" },
    walletItem: { flex: 1, alignItems: "center", gap: 4 },
    walletDivider: { width: 1, backgroundColor: "#e2e8f0" },
    walletLabel: { fontSize: 12, color: "#94a3b8" },
    walletValue: { fontSize: 20, fontWeight: "800", color: "#0f172a" },
    walletRetenido: { color: "#f59e0b" },

    signOutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        marginHorizontal: 16,
        marginTop: 24,
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: "#fecaca",
    },
    signOutText: { fontSize: 15, fontWeight: "700", color: "#ef4444" },
});
