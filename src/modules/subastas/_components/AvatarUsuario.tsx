import { getInitials } from "@/modules/autenticacion/utils/auth.utils";
import { Image, StyleSheet, Text, View } from "react-native";

interface Props {
    nombre: string;
    apellido: string;
    fotoUrl: string | null;
    size: number;
    borderColor?: string;
}

/** Círculo con la foto de perfil o, si no hay, las iniciales */
export function AvatarUsuario({
    nombre,
    apellido,
    fotoUrl,
    size,
    borderColor = "#fff",
}: Props) {
    const dims = {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderColor,
    };

    if (fotoUrl) {
        return <Image source={{ uri: fotoUrl }} style={[styles.base, dims]} />;
    }

    return (
        <View style={[styles.base, styles.placeholder, dims]}>
            <Text style={[styles.iniciales, { fontSize: size * 0.36 }]}>
                {getInitials(nombre || "?", apellido || "")}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    base: { borderWidth: 2, backgroundColor: "#0078aa" },
    placeholder: { alignItems: "center", justifyContent: "center" },
    iniciales: { color: "#fff", fontWeight: "800" },
});
