import type { LngLat, LngLatBounds } from "@maplibre/maplibre-react-native";

import type { Coordenada } from "../types";

/**
 * Estilo vectorial de OpenFreeMap (datos de OpenStreetMap).
 * Gratuito, sin API key, incluye calles, nombres y edificios.
 */
export const MAPA_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

/** Límites geográficos de Bolivia: [oeste, sur, este, norte] */
export const BOLIVIA_BOUNDS: LngLatBounds = [-69.65, -22.9, -57.45, -9.68];

/** Centro aproximado del país, usado cuando la ubicación está fuera de Bolivia */
export const BOLIVIA_CENTER: LngLat = [-64.68, -16.29];

export const MAPA_MIN_ZOOM = 5;
export const MAPA_ZOOM_PAIS = 5;
export const MAPA_ZOOM_CIUDAD = 13;

export function estaEnBolivia(coordenada: Coordenada): boolean {
    const [oeste, sur, este, norte] = BOLIVIA_BOUNDS;
    return (
        coordenada.longitud >= oeste &&
        coordenada.longitud <= este &&
        coordenada.latitud >= sur &&
        coordenada.latitud <= norte
    );
}
