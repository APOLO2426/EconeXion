import { Tabs } from "expo-router";
import { Platform, View } from "react-native";
import Svg, { Path } from "react-native-svg";

// Android: 3-button nav bar ~48dp, gesture nav ~0dp (el sistema gestiona el inset).
// Usamos un valor fijo moderado que cubre el caso de botones sin excederse con gestures.
const BOTTOM_PADDING = Platform.OS === "android" ? 32 : 0;

function SubastaIcon({ color, size = 24 }: { color: string; size?: number }) {
    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M14 8L20 2M20 2H15M20 2V7M10 16L4 22M4 22H9M4 22V17"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M8 8L16 16"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </Svg>
        </View>
    );
}

function UbicacionIcon({ color, size = 24 }: { color: string; size?: number }) {
    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M12 22C16 18 20 14.4183 20 10C20 5.58172 16.4183 2 12 2C7.58172 2 4 5.58172 4 10C4 14.4183 8 18 12 22Z"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
}

function PerfilIcon({ color, size = 24 }: { color: string; size?: number }) {
    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Path
                    d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#55d23c",
                tabBarInactiveTintColor: "#94a3b8",
                tabBarStyle: {
                    backgroundColor: "#003246",
                    borderTopWidth: 0,
                    height: 60 + BOTTOM_PADDING,
                    paddingBottom: BOTTOM_PADDING + 4,
                    paddingTop: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "600" as const,
                },
            }}
        >
            <Tabs.Screen
                name="subastas"
                options={{
                    title: "Subastas",
                    tabBarIcon: ({ color, size }) => (
                        <SubastaIcon color={color as string} size={size} />
                    ),
                }}
            />
            <Tabs.Screen
                name="rutas"
                options={{
                    title: "Rutas",
                    tabBarIcon: ({ color, size }) => (
                        <UbicacionIcon color={color as string} size={size} />
                    ),
                }}
            />
            <Tabs.Screen
                name="perfil"
                options={{
                    title: "Perfil",
                    tabBarIcon: ({ color, size }) => (
                        <PerfilIcon color={color as string} size={size} />
                    ),
                }}
            />
        </Tabs>
    );
}
