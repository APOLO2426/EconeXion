import { ChevronRight } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ConversacionReserva } from "../types";
import { getCategoriaVisual } from "../utils/categoria.config";
import { fechaMensaje, nombrePerfil, textoMensajeReserva } from "../utils/rutas.utils";

interface ConversacionItemProps {
    conversacion: ConversacionReserva;
    usuarioId: string;
    requiereRespuesta: boolean;
    noLeido: boolean;
    onPress: () => void;
}

export function ConversacionItem({
    conversacion,
    usuarioId,
    requiereRespuesta,
    noLeido,
    onPress,
}: ConversacionItemProps) {
    const soyVendedor = conversacion.publicaciones.vendedor_id === usuarioId;
    const contraparte = soyVendedor
        ? nombrePerfil(conversacion.comprador, "Comprador")
        : nombrePerfil(conversacion.publicaciones.vendedor, "Vendedor");
    const ultimo = conversacion.mensajes_reserva[conversacion.mensajes_reserva.length - 1];
    const { Icono, color } = getCategoriaVisual(conversacion.publicaciones.categorias?.nombre);

    return (
        <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.8}>
            <View style={[styles.avatar, { backgroundColor: color }]}>
                <Icono size={18} color="#fff" />
            </View>
            <View style={styles.cuerpo}>
                <View style={styles.filaSuperior}>
                    <Text style={[styles.nombre, noLeido && styles.negrita]} numberOfLines={1}>
                        {contraparte}
                    </Text>
                    {ultimo && <Text style={styles.fecha}>{fechaMensaje(ultimo.created_at)}</Text>}
                </View>
                <Text style={styles.material} numberOfLines={1}>
                    {soyVendedor ? "Te compra" : "Le compras"}: {conversacion.publicaciones.titulo}
                </Text>
                {ultimo && (
                    <Text style={[styles.preview, noLeido && styles.previewNoLeido]} numberOfLines={2}>
                        {textoMensajeReserva(ultimo, conversacion, soyVendedor)}
                    </Text>
                )}
                {requiereRespuesta && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Responde el horario</Text>
                    </View>
                )}
            </View>
            {noLeido && !requiereRespuesta && <View style={styles.punto} />}
            <ChevronRight size={16} color="#cbd5e1" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    item: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 12,
        marginBottom: 8,
    },
    avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
    cuerpo: { flex: 1, gap: 2 },
    filaSuperior: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    nombre: { flex: 1, fontSize: 15, fontWeight: "600", color: "#003246" },
    negrita: { fontWeight: "800" },
    fecha: { fontSize: 11, color: "#94a3b8" },
    material: { fontSize: 12, color: "#0078aa", fontWeight: "600" },
    preview: { fontSize: 13, color: "#64748b" },
    previewNoLeido: { color: "#003246", fontWeight: "600" },
    badge: {
        alignSelf: "flex-start",
        marginTop: 4,
        backgroundColor: "#fef3c7",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    badgeText: { fontSize: 11, fontWeight: "700", color: "#b45309" },
    punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#55d23c" },
});
