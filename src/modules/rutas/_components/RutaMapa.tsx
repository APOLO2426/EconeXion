import {
    Camera,
    GeoJSONSource,
    Layer,
    Map,
    Marker,
    UserLocation,
    type CameraRef,
    type LngLat,
} from "@maplibre/maplibre-react-native";
import { LocateFixed } from "lucide-react-native";
import { useRef } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import { calcularBounds, MAPA_STYLE_URL } from "../utils/mapa.config";

export interface ParadaMapa {
    id: string;
    orden: number;
    lngLat: LngLat;
    completada: boolean;
    esSiguiente: boolean;
}

interface Espaciado {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
}

interface RutaMapaProps {
    polyline: LngLat[];
    paradas: ParadaMapa[];
    /** Pantalla completa: se puede mover y hacer zoom, y muestra la ubicación del comprador */
    interactivo: boolean;
    /** Espacio que tapan el header y el panel inferior, para encuadrar la ruta en lo visible */
    espaciado?: Espaciado;
    /** Posición vertical del botón "centrar" (desde abajo) */
    botonCentrarBottom?: number;
    style?: StyleProp<ViewStyle>;
}

export function RutaMapa({
    polyline,
    paradas,
    interactivo,
    espaciado,
    botonCentrarBottom = 16,
    style,
}: RutaMapaProps) {
    const cameraRef = useRef<CameraRef>(null);
    const bounds = calcularBounds([
        ...polyline,
        ...paradas.map((p) => p.lngLat),
    ]);
    const padding = {
        top: (espaciado?.top ?? 0) + 32,
        right: (espaciado?.right ?? 0) + 32,
        bottom: (espaciado?.bottom ?? 0) + 32,
        left: (espaciado?.left ?? 0) + 32,
    };

    const centrar = () => {
        if (bounds) {
            cameraRef.current?.fitBounds(bounds, { padding, duration: 600 });
        }
    };

    return (
        <View style={[styles.wrapper, style]}>
            <Map
                style={styles.mapa}
                mapStyle={MAPA_STYLE_URL}
                dragPan={interactivo}
                touchZoom={interactivo}
                compass={interactivo}
                logo={false}
                attribution={false}
            >
                {/* initialViewState: encuadra una sola vez; los refetch no mueven el mapa */}
                <Camera
                    ref={cameraRef}
                    initialViewState={bounds ? { bounds, padding } : undefined}
                />

                {interactivo && <UserLocation accuracy heading />}

                {polyline.length > 0 && (
                    <GeoJSONSource
                        id="ruta-shape"
                        data={{
                            type: "Feature",
                            geometry: {
                                type: "LineString",
                                coordinates: polyline,
                            },
                            properties: {},
                        }}
                    >
                        <Layer
                            id="ruta-linea"
                            type="line"
                            layout={{
                                "line-cap": "round",
                                "line-join": "round",
                            }}
                            paint={{
                                "line-color": "#0078aa",
                                "line-width": interactivo ? 5 : 3,
                                "line-opacity": 0.85,
                            }}
                        />
                    </GeoJSONSource>
                )}

                {paradas.map((p) => (
                    <Marker key={p.id} id={`parada-${p.id}`} lngLat={p.lngLat}>
                        <View
                            style={[
                                styles.marcador,
                                p.esSiguiente && styles.marcadorSiguiente,
                                p.completada && styles.marcadorOk,
                            ]}
                        >
                            <Text style={styles.marcadorNum}>{p.orden}</Text>
                        </View>
                    </Marker>
                ))}
            </Map>

            {interactivo && bounds && (
                <TouchableOpacity
                    style={[styles.btnCentrar, { bottom: botonCentrarBottom }]}
                    onPress={centrar}
                    accessibilityLabel="Centrar la ruta"
                    activeOpacity={0.85}
                >
                    <LocateFixed size={20} color="#003246" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { flex: 1 },
    mapa: { flex: 1 },
    marcador: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#0078aa",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },
    marcadorSiguiente: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#003246",
        borderColor: "#55d23c",
        borderWidth: 3,
    },
    marcadorOk: { backgroundColor: "#55d23c" },
    marcadorNum: { fontSize: 12, fontWeight: "800", color: "#fff" },
    btnCentrar: {
        position: "absolute",
        right: 16,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
});
