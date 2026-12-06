import { Check } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { getCategoriaVisual } from "../utils/categoria.config";
import { scoreVisibilidad } from "../utils/rutas.utils";

interface PuntoMarkerProps {
    calificacion: number;
    rechazos: number;
    enCarrito: boolean;
    /** Categoría principal del punto: define icono y color */
    categoriaNombre?: string | null;
    /** Otros materiales distintos que ofrece el mismo punto */
    otrasCategorias?: number;
}

export function PuntoMarker({
    calificacion,
    rechazos,
    enCarrito,
    categoriaNombre,
    otrasCategorias = 0,
}: PuntoMarkerProps) {
    const score = scoreVisibilidad(calificacion, rechazos);
    // Score de visibilidad: 4-5 → grande, 3-4 → medio, <3 → pequeño
    const size = score >= 4 ? 44 : score >= 3 ? 36 : 28;
    const { Icono, color } = getCategoriaVisual(categoriaNombre);

    return (
        <View style={styles.wrapper}>
            <View
                style={[
                    styles.marker,
                    {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: color,
                    },
                    enCarrito && styles.markerEnCarrito,
                ]}
            >
                <Icono size={size * 0.5} color="#fff" strokeWidth={2.25} />
            </View>

            {enCarrito && (
                <View style={styles.check}>
                    <Check size={10} color="#fff" strokeWidth={3} />
                </View>
            )}

            {otrasCategorias > 0 && (
                <View style={styles.mas}>
                    <Text style={styles.masText}>+{otrasCategorias}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    // Espacio extra para que los badges no se recorten
    wrapper: { padding: 4 },
    marker: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2.5,
        borderColor: "#fff",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    markerEnCarrito: { borderColor: "#55d23c", borderWidth: 3 },
    check: {
        position: "absolute",
        top: 0,
        right: 0,
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: "#55d23c",
        borderWidth: 1.5,
        borderColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },
    mas: {
        position: "absolute",
        bottom: 0,
        right: 0,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        paddingHorizontal: 4,
        backgroundColor: "#003246",
        borderWidth: 1.5,
        borderColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
    },
    masText: { fontSize: 9, fontWeight: "800", color: "#fff" },
});
