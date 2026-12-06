import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { supabase } from "../../utils/supabase";
import { service_profile_getById } from "./autenticacion/services/service_profile_getById";
import { useAuthStore } from "./autenticacion/store/auth.store";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 1000 * 60 * 5 },
    },
});

function RootNavigator() {
    const colorScheme = useColorScheme();
    const {
        isAuthenticated,
        profile,
        setProfile,
        setAuthenticated,
        clearAuth,
    } = useAuthStore();
    const segments = useSegments();

    // Listener de sesión de Supabase — sincroniza el store al arrancar y en cambios
    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (
                (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
                session?.user
            ) {
                setAuthenticated(true);
                try {
                    const p = await service_profile_getById(session.user.id);
                    setProfile(p);
                    queryClient.setQueryData(["profile", session.user.id], p);
                } catch {
                    // trigger aún procesando, se reintentará en la próxima carga
                }
            }

            if (event === "SIGNED_OUT") {
                clearAuth();
                queryClient.clear();
            }
        });

        SplashScreen.hideAsync();

        return () => subscription.unsubscribe();
    }, []);

    // Guard de navegación basado en autenticación
    useEffect(() => {
        const inAuthGroup = segments[0] === "autenticacion";

        if (!isAuthenticated && !inAuthGroup) {
            router.replace("/autenticacion/login");
        }

        if (isAuthenticated && inAuthGroup) {
            if (profile?.rol_activo === "vendedor") {
                router.replace("/(tabs)");
            } else {
                router.replace("/(tabs)");
            }
        }
    }, [isAuthenticated, segments]);

    return (
        <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="autenticacion" />
                <Stack.Screen name="(tabs)" />
            </Stack>
        </ThemeProvider>
    );
}

export default function RootLayout() {
    return (
        <QueryClientProvider client={queryClient}>
            <RootNavigator />
        </QueryClientProvider>
    );
}
