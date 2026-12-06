import { Stack } from "expo-router";

export default function RutasLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="ruta-activa" />
            <Stack.Screen name="publicar" />
            <Stack.Screen name="historial" />
            <Stack.Screen name="horarios" />
            <Stack.Screen name="planes" />
            <Stack.Screen name="bandeja" />
            <Stack.Screen name="conversacion/[id]" />
        </Stack>
    );
}
