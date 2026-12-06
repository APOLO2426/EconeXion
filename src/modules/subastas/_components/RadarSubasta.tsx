import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withTiming,
} from "react-native-reanimated";
import type { ParticipanteSubasta, Publicacion } from "../types";
import { AvatarUsuario } from "./AvatarUsuario";
import {
    ParticipanteBurbuja,
    TAMANO_PARTICIPANTE,
} from "./ParticipanteBurbuja";

const MAX_VISIBLES = 8;
const TAMANO_SUBASTADOR = 76;
const ALTO_RADAR = 320;

interface Props {
    vendedor: NonNullable<Publicacion["profiles"]>;
    participantes: ParticipanteSubasta[];
    // true cuando ya llegó la primera respuesta de participantes
    listo: boolean;
    miId?: string;
}

/**
 * Vista en vivo tipo "radar": el subastador al centro y los postores
 * distribuidos en círculo a su alrededor.
 */
export function RadarSubasta({ vendedor, participantes, listo, miId }: Props) {
    const { width } = useWindowDimensions();
    const ancho = width - 32;
    const centroX = ancho / 2;
    const centroY = ALTO_RADAR / 2;
    const radio =
        Math.min(ancho, ALTO_RADAR) / 2 - TAMANO_PARTICIPANTE / 2 - 16;

    // Los que ya estaban al abrir la pantalla no se animan; los que llegan después sí.
    // (Ajuste de estado durante el render: patrón recomendado por React para derivar de props)
    const [idsIniciales, setIdsIniciales] = useState<Set<string> | null>(null);
    if (listo && idsIniciales === null) {
        setIdsIniciales(new Set(participantes.map((p) => p.comprador_id)));
    }
    const esNuevo = (id: string) =>
        idsIniciales !== null && !idsIniciales.has(id);

    const visibles = participantes.slice(0, MAX_VISIBLES);
    const ocultos = participantes.length - visibles.length;
    const slots = visibles.length + (ocultos > 0 ? 1 : 0);
    const liderId = participantes[0]?.comprador_id;

    const posicion = (i: number) => {
        // Arranca arriba (-90°) y reparte en sentido horario
        const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(slots, 1);
        const anchoBurbuja = TAMANO_PARTICIPANTE + 24;
        return {
            left: centroX + radio * Math.cos(angulo) - anchoBurbuja / 2,
            top: centroY + radio * Math.sin(angulo) - TAMANO_PARTICIPANTE / 2,
        };
    };

    return (
        <View style={[styles.radar, { width: ancho, height: ALTO_RADAR }]}>
            <View
                style={[
                    styles.orbita,
                    {
                        width: radio * 2,
                        height: radio * 2,
                        borderRadius: radio,
                        left: centroX - radio,
                        top: centroY - radio,
                    },
                ]}
            />

            <OndaPulso centroX={centroX} centroY={centroY} retraso={0} />
            <OndaPulso centroX={centroX} centroY={centroY} retraso={1000} />

            {/* Subastador */}
            <View
                style={[
                    styles.subastador,
                    {
                        left: centroX - (TAMANO_SUBASTADOR + 40) / 2,
                        top: centroY - TAMANO_SUBASTADOR / 2,
                    },
                ]}
            >
                <AvatarUsuario
                    nombre={vendedor.nombre}
                    apellido={vendedor.apellido}
                    fotoUrl={vendedor.foto_perfil}
                    size={TAMANO_SUBASTADOR}
                    borderColor="#55d23c"
                />
                <Text style={styles.subastadorNombre} numberOfLines={1}>
                    @{vendedor.username}
                </Text>
                <Text style={styles.subastadorRol}>Subastador</Text>
            </View>

            {visibles.map((p, i) => (
                <ParticipanteBurbuja
                    key={p.comprador_id}
                    participante={p}
                    esLider={p.comprador_id === liderId}
                    esYo={p.comprador_id === miId}
                    animarAlMontar={esNuevo(p.comprador_id)}
                    style={posicion(i)}
                />
            ))}

            {ocultos > 0 && (
                <View
                    style={[
                        styles.extra,
                        posicion(visibles.length),
                        { width: TAMANO_PARTICIPANTE + 24 },
                    ]}
                >
                    <View style={styles.extraCirculo}>
                        <Text style={styles.extraText}>+{ocultos}</Text>
                    </View>
                </View>
            )}

            {participantes.length === 0 && (
                <Text style={styles.vacio}>Esperando la primera puja...</Text>
            )}
        </View>
    );
}

function OndaPulso({
    centroX,
    centroY,
    retraso,
}: {
    centroX: number;
    centroY: number;
    retraso: number;
}) {
    const progreso = useSharedValue(0);

    useEffect(() => {
        progreso.value = withDelay(
            retraso,
            withRepeat(
                withTiming(1, {
                    duration: 2000,
                    easing: Easing.out(Easing.ease),
                }),
                -1,
                false,
            ),
        );
    }, [progreso, retraso]);

    const estilo = useAnimatedStyle(() => ({
        opacity: 0.45 * (1 - progreso.value),
        transform: [{ scale: 1 + progreso.value * 1.4 }],
    }));

    return (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.onda,
                {
                    left: centroX - TAMANO_SUBASTADOR / 2,
                    top: centroY - TAMANO_SUBASTADOR / 2,
                },
                estilo,
            ]}
        />
    );
}

const styles = StyleSheet.create({
    radar: {
        alignSelf: "center",
        backgroundColor: "rgba(255,255,255,0.05)",
        borderRadius: 24,
        overflow: "hidden",
    },
    orbita: {
        position: "absolute",
        borderWidth: 1,
        borderColor: "rgba(148,201,216,0.25)",
        borderStyle: "dashed",
    },
    onda: {
        position: "absolute",
        width: TAMANO_SUBASTADOR,
        height: TAMANO_SUBASTADOR,
        borderRadius: TAMANO_SUBASTADOR / 2,
        borderWidth: 2,
        borderColor: "#55d23c",
    },
    subastador: {
        position: "absolute",
        width: TAMANO_SUBASTADOR + 40,
        alignItems: "center",
    },
    subastadorNombre: {
        marginTop: 6,
        fontSize: 12,
        fontWeight: "700",
        color: "#fff",
    },
    subastadorRol: { fontSize: 10, color: "#94c9d8" },
    extra: { position: "absolute", alignItems: "center" },
    extraCirculo: {
        width: TAMANO_PARTICIPANTE,
        height: TAMANO_PARTICIPANTE,
        borderRadius: TAMANO_PARTICIPANTE / 2,
        backgroundColor: "rgba(255,255,255,0.15)",
        alignItems: "center",
        justifyContent: "center",
    },
    extraText: { color: "#fff", fontWeight: "800", fontSize: 14 },
    vacio: {
        position: "absolute",
        bottom: 16,
        alignSelf: "center",
        color: "#94c9d8",
        fontSize: 12,
    },
});
