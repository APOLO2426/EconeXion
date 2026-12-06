import { service_profile_getById } from "@/modules/autenticacion/services/service_profile_getById";
import { useAuthStore } from "@/modules/autenticacion/store/auth.store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
    DarkTheme,
    DefaultTheme,
    Stack,
    ThemeProvider,
    router,
    useSegments,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { supabase } from "../../utils/supabase";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 1000 * 60 * 5 },
    },
});

function RootNavigator() {
    const colorScheme = useColorScheme();
    const { isAuthenticated, setProfile, setAuthenticated, clearAuth } =
        useAuthStore();
    const segments = useSegments();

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
                    // perfil aún no creado por el trigger, se reintentará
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

    useEffect(() => {
        const inAuthGroup = segments[0] === "autenticacion";

        if (!isAuthenticated && !inAuthGroup) {
            router.replace("/autenticacion/login");
        }

        if (isAuthenticated && inAuthGroup) {
            router.replace("/(tabs)/subastas" as any);
        }
    }, [isAuthenticated, segments]);

    return (
        <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="autenticacion" />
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
