# Contexto del Proyecto

Esta es una aplicación móvil desarrollada con **Expo / React Native** bajo un **modelo de suscripciones**, dirigida a personas que desean **vender o comprar residuos y materiales reciclables** (como papel, plástico, aceite, entre otros) directamente entre usuarios.

### Funcionalidades principales
- Publicar y gestionar residuos disponibles para la venta (papel, plástico, aceite, etc.)
- Explorar, buscar y comprar o reservar materiales de otros usuarios
- Gestionar planes y accesos según el modelo de suscripciones
- Coordinar entregas, recolecciones y seguimiento entre compradores y vendedores

---

## Expo ha cambiado — No confíes en tus datos de entrenamiento

Expo introduce cambios importantes (*breaking changes*) en cada versión de SDK. Las APIs que recuerdes pueden haber cambiado de nombre, haberse movido o eliminado. Antes de escribir código que use cualquier API de Expo, EAS o React Native:

1. Lee la versión mayor del paquete `expo` en `package.json`.
2. Consulta la documentación de esa versión exacta: `https://docs.expo.dev/versions/v<major>.0.0/`
3. Para cualquier otra consulta, revisa `https://docs.expo.dev/llms.txt` (índice oficial con correcciones a errores comunes de LLMs) y sigue sus enlaces. Nunca respondas de memoria.

---

## Stack Tecnológico y Arquitectura

- **Navegación (Expo Router):** Todas las rutas viven en `src/app/` (cada archivo es una pantalla y los `_layout.tsx` definen navegadores). Mantén el código que no sea de rutas (componentes, hooks, utilidades) fuera de `src/app/`. Importa `Link`, `router` y `useLocalSearchParams` desde `expo-router`. Docs: https://docs.expo.dev/router/introduction.md
- **Iconos:** `lucide`
- **Tipado y Validación:** `zod` (la fuente de verdad de las interfaces serán los `types` de cada módulo).
- **Caché y Estado del Servidor:** `TanStack Query` (usando *queries* y *mutations* según sea necesario).

### Organización de Componentes
- **Globales:** Si un componente es útil para todo el sistema, créalo en `./src/components/shared/`.
- **De módulo:** Si es útil únicamente dentro de un módulo específico, créalo en la carpeta `_components/` de dicho módulo.

---

## Convenciones de Código

- **Variables:** `nombreVariable`
- **Servicios:** `service_modulo_method`
- **Funciones:** `funcionName`
- **Hooks:** `NameHook`
- **Componetización:** Al generar código, busca siempre componetizar para garantizar:
  - Código mantenible
  - Código escalable
  - Principio de responsabilidad única

---

## Reglas de Trabajo

### Flujo y Documentación
- **Reutilización:** Revisa siempre que no exista ya algo en el proyecto que haga lo que necesitas.
- **Protección de código:** No modifiques código que ya funciona sin preguntar antes.
- **Dependencias:** No realices instalaciones de paquetes sin preguntar antes.
- **Especificaciones:** Todos los módulos a desarrollar deben basarse en:
  - `./docs/constitution.md`
  - `./specs/`
- **Memoria:** Siempre que termines una modificación o creación, actualiza su `MEMORY.md`.

### Reglas de Expo y Código Nativo
- **Continuous Native Generation (CNG):** Si las carpetas `ios/` y `android/` no existen, se generan automáticamente. Nunca las crees ni edites a mano; configura el comportamiento nativo en `app.json` y mediante *config plugins*.
- **Expo Go vs. Development Build:** Expo Go solo incluye sus módulos nativos empaquetados. Tras añadir una librería con código nativo, la app requiere un *development build* (`npx expo run:ios|android` en local, o `eas build --profile development`).
- **Módulos recomendados:** Prefiere siempre los módulos oficiales recomendados por Expo sobre librerías de terceros y revisa tus *skills* disponibles antes de añadir dependencias. Docs: https://docs.expo.dev/versions/latest/index.md

---

## Comandos y EAS

Usa `bunx` en lugar de `npx` si el proyecto utiliza Bun (es decir, si existe `bun.lock`).

```bash
npx expo install <package>  # SIEMPRE usar en lugar de npm/yarn/pnpm/bun add (resuelve versiones compatibles con el SDK)
npx expo start              # Iniciar servidor de desarrollo
npx expo lint               # Ejecutar linter
npx tsc --noEmit            # Verificar tipos (typecheck)
npx expo-doctor             # Diagnosticar problemas de dependencias y configuración
npx expo install --fix      # Corregir versiones incompatibles de paquetes