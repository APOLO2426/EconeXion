import { Crown } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
    Easing,
    LinearTransition,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
    ZoomIn,
} from "react-native-reanimated";
import type { ParticipanteSubasta } from "../types";
import { AvatarUsuario } from "./AvatarUsuario";

export const TAMANO_PARTICIPANTE = 52;

interface Props {
    participante: ParticipanteSubasta;
    esLider: boolean;
    esYo: boolean;
    // Si aparece después de la primera carga, es alguien que acaba de unirse
    animarAlMontar: boolean;
    style: { left: number; top: number };
}

/**
 * Avatar de un postor alrededor del subastador.
 * Cada vez que su número de pujas sube, muestra un "+1" flotante y un rebote.
 */
export function ParticipanteBurbuja({
    participante,
    esLider,
    esYo,
    animarAlMontar,
    style,
}: Props) {
    const pujasPrevias = useRef(animarAlMontar ? 0 : participante.total_pujas);
    const escala = useSharedValue(1);
    const progresoMas1 = useSharedValue(0);

    useEffect(() => {
        if (participante.total_pujas > pujasPrevias.current) {
            escala.value = withSequence(
                withTiming(1.18, { duration: 150 }),
                withSpring(1, { damping: 8 }),
            );
            progresoMas1.value = 0;
            progresoMas1.value = withTiming(1, {
                duration: 900,
                easing: Easing.out(Easing.cubic),
            });
        }
        pujasPrevias.current = participante.total_pujas;
    }, [participante.total_pujas, escala, progresoMas1]);

    const avatarStyle = useAnimatedStyle(() => ({
        transform: [{ scale: escala.value }],
    }));

    const mas1Style = useAnimatedStyle(() => ({
        opacity:
            progresoMas1.value === 0
                ? 0
                : progresoMas1.value < 0.2
                  ? progresoMas1.value / 0.2
                  : 1 - (progresoMas1.value - 0.2) / 0.8,
        transform: [{ translateY: -progresoMas1.value * 28 }],
    }));

    const colorBorde = esLider ? "#facc15" : esYo ? "#55d23c" : "#fff";

    return (
        <Animated.View
            entering={animarAlMontar ? ZoomIn.duration(250) : undefined}
            // Al reordenarse (nuevo líder) o entrar alguien, se desliza a su nuevo lugar
            layout={LinearTransition.duration(250)}
            style={[styles.wrapper, style]}
        >
            <Animated.View
                style={[styles.mas1, mas1Style]}
                pointerEvents="none"
            >
                <Text style={styles.mas1Text}>+1</Text>
            </Animated.View>

            {esLider && (
                <View style={styles.corona}>
                    <Crown size={14} color="#facc15" fill="#facc15" />
                </View>
            )}

            <Animated.View style={avatarStyle}>
                <AvatarUsuario
                    nombre={participante.nombre}
                    apellido={participante.apellido}
                    fotoUrl={participante.foto_perfil}
                    size={TAMANO_PARTICIPANTE}
                    borderColor={colorBorde}
                />
                <View style={styles.contador}>
                    <Text style={styles.contadorText}>
                        {participante.total_pujas}
                    </Text>
                </View>
            </Animated.View>

            <Text style={styles.username} numberOfLines={1}>
                {esYo ? "Tú" : `@${participante.username}`}
            </Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: "absolute",
        width: TAMANO_PARTICIPANTE + 24,
        alignItems: "center",
    },
    mas1: {
        position: "absolute",
        top: -8,
        zIndex: 2,
        backgroundColor: "#55d23c",
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    mas1Text: { color: "#fff", fontSize: 13, fontWeight: "800" },
    corona: { position: "absolute", top: -14, zIndex: 1 },
    contador: {
        position: "absolute",
        right: -4,
        bottom: -2,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        paddingHorizontal: 4,
        backgroundColor: "#003246",
        borderWidth: 1.5,
        borderColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },
    contadorText: { color: "#fff", fontSize: 10, fontWeight: "800" },
    username: {
        marginTop: 4,
        fontSize: 11,
        fontWeight: "600",
        color: "#e2e8f0",
        maxWidth: TAMANO_PARTICIPANTE + 24,
    },
});
