# MEMORY.md - EconeXion

Esta sera tu memoria entre sesiones, con un maximo de ~50 lineas: resume o modifica lo que ya no te aporte

## ESTADO ACTUAL

- Proyecto Expo SDK 58 / React Native 0.88.1 con Bun como package manager
- Estructura base del proyecto creada (src/app, components, hooks, constants)
- app.json configurado con permisos nativos para todos los módulos nativos

## Decisiones

- **Package manager:** Bun (`bunx` en lugar de `npx`). Se eliminó `package-lock.json` sobrante.
- **Iconos:** Se usa `lucide` (no @expo/vector-icons)
- **Tipado:** Zod es la fuente de verdad de interfaces
- **Estado servidor:** TanStack Query
- **Estado global:** Zustand
- **Validación de formularios:** react-hook-form + @hookform/resolvers + zod

## CONFIGURACIÓN NATIVA (app.json)

Plugins registrados con permisos configurados en español (Bolivia):

- `expo-camera` → cámara + micrófono
- `expo-image-picker` → galería + cámara
- `expo-location` → ubicación cuando en uso + siempre (para entregas)
- `expo-notifications` → icono `./assets/images/icon.png`, color `#208AEF`
- `expo-secure-store`, `@maplibre/maplibre-react-native`, `expo-image` → ya configurados

## LIBRERÍAS CLAVE

- `@maplibre/maplibre-react-native` ^11.5.2 → mapas
- `@supabase/supabase-js` ^2.120.0 → backend (vars en .env: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_KEY)
- `react-native-mmkv` ^4.3.2 → storage rápido (requiere dev build, no funciona en Expo Go)
- `react-native-reanimated` 4.7.1 + `react-native-worklets` 0.13.0 → animaciones
- `expo-glass-effect`, `@expo/ui` → componentes UI nativos

## IMPORTANTE

- CNG activo: NO tocar/crear carpetas `ios/` o `android/` manualmente
- Todas las librerías con código nativo requieren **development build** (no Expo Go)
- `expo-doctor` pasa 20/20 checks tras eliminar package-lock.json duplicado
- iOS icon corregido: era `./assets/expo.icon` (carpeta), ahora `./assets/images/icon.png`

## BRANDING EconeXion

- Color primario: `#208AEF`
- Splash background: `#208AEF`
- Android adaptive icon background: `#E6F4FE`

## Pendiente

- Crear estructura de módulos en `src/app/` según specs
- Integrar Supabase client
- Definir specs en `/specs/`
