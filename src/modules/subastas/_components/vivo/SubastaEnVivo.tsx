import { Package, Radio } from "lucide-react-native";
import { useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
    useAnimatedScrollHandler,
    useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useCuentaRegresiva } from "../../hooks/useCuentaRegresiva";
import type { ParticipanteSubasta, Publicacion } from "../../types";
import { DockPuja } from "./DockPuja";
import { VistaEnVivo } from "./VistaEnVivo";
import { VistaProducto } from "./VistaProducto";
import { VistaSelector, type OpcionVista } from "./VistaSelector";
import { VivoHeader } from "./VivoHeader";

const OPCIONES: OpcionVista[] = [
    { label: "En vivo", Icono: Radio },
    { label: "Producto", Icono: Package },
];

interface Props {
    subasta: Publicacion & { fecha_cierre_subasta: string };
    participantes: ParticipanteSubasta[];
    participantesListos: boolean;
    mejorPuja: number | null;
    miId?: string;
    motivoNoPuja?: string;
    pujando: boolean;
    onPujar: () => void;
    onExpire: () => void;
}

/**
 * Pantalla de subasta en curso con dos vistas intercambiables
 * (botones o deslizando): "En vivo" (radar) y "Producto" (información).
 * El tiempo y la acción de pujar quedan fijos arriba y abajo en ambas.
 */
export function SubastaEnVivo({
    subasta,
    participantes,
    participantesListos,
    mejorPuja,
    miId,
    motivoNoPuja,
    pujando,
    onPujar,
    onExpire,
}: Props) {
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const segundos = useCuentaRegresiva(subasta.fecha_cierre_subasta, onExpire);

    const pager = useRef<Animated.ScrollView>(null);
    const [vista, setVista] = useState(0);
    const progreso = useSharedValue(0);

    const onScroll = useAnimatedScrollHandler((e) => {
        progreso.value = e.contentOffset.x / width;
    });

    const irA = (indice: number) => {
        setVista(indice);
        pager.current?.scrollTo({ x: indice * width, animated: true });
    };

    // La lista de participantes es la fuente más fresca (polling 2s)
    const lider = participantes[0];
    const montoActual = lider?.ultimo_monto ?? mejorPuja;
    const yoParticipo = participantes.some((p) => p.comprador_id === miId);

    return (
        <View style={styles.pantalla}>
            <SafeAreaView edges={["top"]} style={styles.top}>
                <VivoHeader titulo={subasta.titulo} segundos={segundos} />
                <View style={styles.selector}>
                    <VistaSelector
                        opciones={OPCIONES}
                        activa={vista}
                        progreso={progreso}
                        ancho={width - 32}
                        onCambiar={irA}
                    />
                </View>
            </SafeAreaView>

            <Animated.ScrollView
                ref={pager}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                onMomentumScrollEnd={(e) =>
                    setVista(Math.round(e.nativeEvent.contentOffset.x / width))
                }
                style={styles.pager}
            >
                <View style={[styles.pagina, styles.paginaVivo, { width }]}>
                    <VistaEnVivo
                        subasta={subasta}
                        participantes={participantes}
                        participantesListos={participantesListos}
                        miId={miId}
                        onVerProducto={() => irA(1)}
                    />
                </View>
                <View style={[styles.pagina, styles.paginaProducto, { width }]}>
                    <VistaProducto subasta={subasta} />
                </View>
            </Animated.ScrollView>

            <View style={{ paddingBottom: insets.bottom, backgroundColor: "#fff" }}>
                <DockPuja
                    montoActual={montoActual}
                    precioBase={Number(subasta.precio)}
                    lider={lider}
                    miId={miId}
                    yoParticipo={yoParticipo}
                    motivoNoPuja={segundos === 0 ? "La subasta terminó" : motivoNoPuja}
                    loading={pujando}
                    onPujar={onPujar}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: { flex: 1, backgroundColor: "#003246" },
    top: { backgroundColor: "#003246" },
    selector: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
    pager: { flex: 1 },
    pagina: { flex: 1 },
    paginaVivo: { backgroundColor: "#003246" },
    paginaProducto: {
        backgroundColor: "#f1f5f9",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
});
