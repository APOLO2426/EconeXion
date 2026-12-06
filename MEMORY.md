# MEMORY.md - EconeXion

Esta sera tu memoria entre sesiones, con un maximo de ~50 lineas: resume o modifica lo que ya no te aporte

## ESTADO ACTUAL

- Expo SDK 58 / React Native 0.88.1 / Bun como package manager
- app.json con permisos nativos configurados (cámara, galería, ubicación, notificaciones)
- Base de datos Supabase completa: 10 migraciones, 13 tablas, RLS activo en todas

## Decisiones

- **Package manager:** Bun (`bunx`). Sin package-lock.json.
- **Iconos:** lucide | **Tipado:** Zod | **Estado servidor:** TanStack Query | **Global:** Zustand | **Forms:** react-hook-form + zod

## CONFIGURACIÓN NATIVA (app.json)

- `expo-camera`, `expo-image-picker`, `expo-location`, `expo-notifications` → permisos en español
- `expo-secure-store`, `@maplibre/maplibre-react-native`, `expo-image` → ya configurados

## LIBRERÍAS CLAVE

- `@maplibre/maplibre-react-native` ^11.5.2 → mapas
- `@supabase/supabase-js` ^2.120.0 → backend (.env: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_KEY)
- `react-native-mmkv` ^4.3.2 → storage rápido (requiere dev build)
- `react-native-reanimated` 4.7.1 + `react-native-worklets` 0.13.0 → animaciones

## BASE DE DATOS

13 tablas + `subasta_preinscripciones` (14 total): `profiles`, `puntos_vendedor`, `horarios_comprador`, `planes_suscripcion`, `categorias`, `plan_categorias_permitidas`, `suscripciones_comprador`, `publicaciones`, `pujas`, `rutas`, `reservas`, `ruta_paradas`, `calificaciones`, `subasta_preinscripciones`

**Enums:** `rol_usuario`, `estado_suscripcion`, `tipo_venta_pub`, `estado_publicacion` (disponible, reservado_parcial, agotado, finalizado, expirado, **en_curso**, **completado**), `origen_reserva_tipo`, `estado_reserva`, `estado_ruta`, `rol_calificacion`, `unidad_medida_tipo`

**Triggers clave:** auto-create profile on signup · validar tipo_venta vs categoría · validar puja solo en subastas · agotado cuando cantidad=0 · gestión atómica de stock · validar calificación solo en completadas · recalcular promedio calificaciones

**Funciones de simulación (llamar desde cliente):** `fn_expirar_suscripciones()` · `fn_expirar_subastas()`

**Datos semilla:** 3 planes (free/plan_50/plan_90) · 6 categorías (Cartón/Plástico/Aceite/Aluminio/Vidrio=ruta; Alimentos=subasta)

**Notas de diseño:**

- `reservas.ruta_id` nullable: NULL=carrito, se llena al "Iniciar Ruta"
- `codigo_entrega` (PIN 6 dígitos) solo en `subasta_ganada`, generado al confirmar pago QR
- `profiles.saldo_disponible` + `saldo_retenido` = wallet virtual de subastas
- `profiles.id` = `auth.users.id` directamente (NO hay columna user_id separada). FK: `profiles.id → auth.users.id ON DELETE CASCADE`
- `profiles.rol_activo`: cambio entre 'vendedor'/'comprador' tipo Airbnb
- `publicaciones.imagenes text[]` = paths en Supabase Storage bucket `publicaciones-imagenes`
- RLS usa `(select auth.uid()) = id/vendedor_id/comprador_id` directamente, sin subquery a profiles
- PKs con `uuid_generate_v7()` pure-SQL (time-ordered). profiles.id sin default (lo provee el trigger desde auth.users)

## IMPORTANTE

- CNG activo: NO tocar ios/ ni android/ manualmente
- Dev build requerido (librerías con código nativo)
- expo-doctor 20/20 ✓

## BRANDING

- Color primario: `#208AEF` | Splash bg: `#208AEF` | Android icon bg: `#E6F4FE`

## MÓDULO AUTENTICACIÓN — COMPLETADO

**Rutas (Expo Router Stack sin header):**

- `src/app/autenticacion/_layout.tsx` → Stack con login / register / verify-email
- `src/app/autenticacion/login.tsx`
- `src/app/autenticacion/register.tsx`
- `src/app/autenticacion/verify-email.tsx`

**Servicios** (`src/app/autenticacion/services/`):

- `service_auth_signIn`, `service_auth_signUp`, `service_auth_signOut`, `service_auth_resendVerification`
- `service_profile_getById`, `service_profile_update`, `service_profile_checkUsername`, `service_profile_uploadAvatar`
- Todos usan import relativo `../../../../utils/supabase` (4 niveles: services→autenticacion→app→src→raíz)

**Hooks** (`src/app/autenticacion/hooks/`):

- `useSignIn`, `useSignUp`, `useSignOut`, `useResendVerification` → TanStack Query mutations
- `useProfile` → query + mutations (update, uploadAvatar, checkUsername)
- `useAuth` → orquestador con `supabase.auth.onAuthStateChange` listener

**Store** (`src/app/autenticacion/store/auth.store.ts`):

- Zustand + persist con `expo-secure-store` (web fallback a localStorage)
- Persiste solo `profile`; `isAuthenticated` se recalcula en runtime

**Componentes** (`src/app/autenticacion/_components/`):

- `AuthInput` — input con label, error, toggle password
- `AuthButton` — variantes `primary` (#55d23c) y `ghost` (#0078aa)
- `AvatarPicker` — círculo con iniciales o imagen + badge cámara
- `RolBadge` — badge switch comprador/vendedor

**Utils** (`src/app/autenticacion/utils/auth.utils.ts`):

- `isEmailVerificationError`, `isInvalidCredentialsError`, `getInitials`

**Types** (`src/app/autenticacion/types/index.ts`):

- Interface `Profile` (refleja tabla DB) + schemas Zod: `loginSchema`, `registerSchema`, `ciSchema`

**Supabase client** (`utils/supabase.ts`):

- Reemplazado AsyncStorage por `expo-secure-store` adapter (web → localStorage)

**Notas de diseño:**

- Login redirige a `/(vendedor)` o `/(comprador)` según `profile.rol_activo`
- Register → verify-email tras `signUp` exitoso
- Username disponibilidad: debounce 500 ms con `service_profile_checkUsername`
- `foto_perfil` se sube a bucket `avatars` después del registro (flujo post-trigger)
- Paleta: fondo `#003246`, acción `#55d23c`, link `#0078aa`, blanco para tarjeta

## MÓDULO SUBASTAS — CAPA DE DATOS COMPLETADA

**Tipos** (`src/app/subastas/types/index.ts`):

- `EstadoPublicacion`, `UnidadMedida`, `FranjaHoraria`, `Categoria`, `Publicacion`, `Puja`, `SubastaPreinscripcion`
- Schema Zod `crearSubastaSchema` + tipo inferido `CrearSubastaForm`

**Utils** (`src/app/subastas/utils/subastas.utils.ts`):

- `INCREMENTO_PUJA = 0.5 Bs`
- `calcularProximoInicio(franja)` → próximo inicio UTC según franja BOT
- `calcularFechaCierre(fechaInicio)` → inicio + 10 min
- `segundosRestantes`, `formatearTiempo` (MM:SS), `formatearFechaSubasta`, `fechaMaxVencimiento`, `esFechaVencimientoValida`, `textoFranja`, `subastaActiva`

**Servicios** (`src/app/subastas/services/`):

- `service_subastas_getCategorias` → categorías tipo_venta=subasta
- `service_subastas_getActivas(categoria_id?)` → subastas disponible|en_curso con joins
- `service_subastas_getById(id)` → publicación completa con vendedor
- `service_subastas_getMejorPuja(publicacion_id)` → monto top puja o null
- `service_subastas_pujar(publicacion_id, comprador_id, precio_base)` → auto-incremento +0.5 Bs
- `service_subastas_crear(params)` → calcula inicio/cierre por franja, inserta publicación
- `service_subastas_uploadImagen(vendedorId, localUri, slot)` → bucket publicaciones-imagenes
- `service_subastas_getHistorialVendedor(vendedor_id, estado?, desde?, hasta?)`
- `service_subastas_getHistorialComprador(comprador_id)` → deduplica por publicacion, agrega `gano`
- `service_subastas_cerrar(publicacion_id, precio_base)` → marca ganador, crea reserva o expira
- `service_subastas_preinscribir` / `cancelarPreinscripcion` / `checkPreinscripcion` → tabla subasta_preinscripciones
- `service_subastas_activar()` → disponible→en_curso para subastas cuyo inicio llegó

**Imports:** todos los servicios usan `../../../../utils/supabase` (4 niveles desde services/)

**Hooks** (`src/app/subastas/hooks/`):

- `useCategorias` → query con staleTime 10 min
- `useSubastasActivas(categoria_id?)` → query con refetchInterval 15s
- `useSubastaDetalle(id, compradorId?)` → orquesta subasta (5s) + mejor puja (3s) + preinscripción + mutations: pujar, cerrar, preinscribir, cancelarPreinscripcion
- `useCrearSubasta` → mutation: sube 2 imágenes en paralelo luego crea publicación
- `useHistorialVendedor(vendedor_id, estado?, desde?, hasta?)` → query filtrable
- `useHistorialComprador(comprador_id)` → query
- `useSubastas(categoriaFiltro?)` → orquestador: activa `service_subastas_activar` al montar, agrupa categorias + activas + historiales del perfil autenticado

**Componentes** (`src/app/subastas/_components/`):

- `SubastaCard` → tarjeta con imagen, badge de estado, monto actual/mejor puja, countdown en tiempo real si en_curso
- `TimerBanner` → banner grande countdown para pantalla detalle; se pone rojo al ≤60s, llama `onExpire` al llegar a 0
- `BotonPuja` → muestra puja actual vs próxima (+INCREMENTO_PUJA), botón verde con loading state
- `FranjaSelector` → selector visual 2 opciones (Mañana 09:00 / Noche 19:00) con iconos lucide
- `PreinscripcionBanner` → banner para subastas programadas con toggle inscribir/cancelar y loading state

## MÓDULO SUBASTAS — PANTALLAS COMPLETADAS

**Rutas (Expo Router Stack sin header):**

- `src/app/subastas/_layout.tsx` → Stack: index / detalle / crear / historial
- `src/app/subastas/index.tsx` → Lista de subastas activas con filtro de categoría; botón "Crear" solo visible para rol vendedor
- `src/app/subastas/detalle.tsx` → Detalle completo: imagen, TimerBanner (en_curso), PreinscripcionBanner (disponible), BotonPuja fijo al fondo, resultado si completada
- `src/app/subastas/crear.tsx` → Formulario con react-hook-form + zodResolver; ImageSlot para 2 fotos obligatorias; FranjaSelector; chips de categoría y unidad de medida
- `src/app/subastas/historial.tsx` → Tabs vendedor/comprador; filtro de estado solo en tab vendedor; EstadoBadge con lógica gano/no-gano

**Notas de implementación:**

- `router.push` usa `as never` en pathname para rutas nuevas hasta que `npx expo start` regenere `router.d.ts`
- `onRefresh` de RefreshControl envuelto en `() => { refetch() }` para satisfacer tipo `() => void`
- `punto_vendedor_id` hardcoded a `'placeholder'` en crear.tsx — pendiente módulo de puntos

## Pendiente

- Generar tipos TypeScript desde DB (`bunx supabase gen types typescript`)
- Crear bucket `publicaciones-imagenes` en Supabase Storage con RLS
- Crear bucket `avatars` en Supabase Storage con RLS
- Crear rutas `/(tabs)` para navegación principal (login redirige con `as any` temporalmente)
- Reemplazar `punto_vendedor_id = 'placeholder'` en crear.tsx con selector real del módulo de puntos
- 1 error TS preexistente del template base (`app-tabs.web.tsx`) — no tocar
