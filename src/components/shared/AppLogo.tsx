import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

type AppLogoProps = {
    /** Lado del logo en px. */
    size?: number;
    /**
     * Muestra el logo sobre un círculo blanco. Útil en fondos oscuros,
     * donde el extremo negro del degradado del logo no se distingue.
     */
    badge?: boolean;
};

const logoSource = require("@/assets/images/econexion.svg");

export function AppLogo({ size = 96, badge = false }: AppLogoProps) {
    const logo = (
        <Image
            source={logoSource}
            style={{ width: size, height: size }}
            contentFit="contain"
            accessibilityLabel="Logo de EconeXion"
        />
    );

    if (!badge) return logo;

    const badgeSize = Math.round(size * 1.25);
    return (
        <View
            style={[
                styles.badge,
                {
                    width: badgeSize,
                    height: badgeSize,
                    borderRadius: badgeSize / 2,
                },
            ]}
        >
            {logo}
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 6px 16px rgba(0, 0, 0, 0.25)",
    },
});
