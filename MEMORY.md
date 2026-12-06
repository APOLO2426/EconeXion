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

**Enums:** `rol_usuario`, `estado_suscripcion`, `tipo_venta_pub`, `estado_publicacion` (**disponible**, **reservado_parcial**, **agotado**, **finalizado**, **completado** — `en_curso` y `expirado` NO existen en BD, son calculados), `origen_reserva_tipo`, `estado_reserva`, `estado_ruta`, `rol_calificacion`, `unidad_medida_tipo`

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

## ARQUITECTURA: src/modules/

Toda la lógica (hooks, services, store, types, utils, \_components) vive en `src/modules/<modulo>/`.
Las pantallas (rutas Expo Router) permanecen en `src/app/<modulo>/` e importan usando el alias `@/modules/<modulo>/...`.
Imports relativos dentro de un mismo módulo no cambian. Imports cruzados entre módulos usan `@/modules/<otro>/...`.

## MÓDULO AUTENTICACIÓN — COMPLETADO

**Rutas (Expo Router Stack sin header):**

- `src/app/autenticacion/_layout.tsx` → Stack con login / register / verify-email
- `src/app/autenticacion/login.tsx`
- `src/app/autenticacion/register.tsx`
- `src/app/autenticacion/verify-email.tsx`

**Servicios** (`src/modules/autenticacion/services/`):

- `service_auth_signIn`, `service_auth_signUp`, `service_auth_signOut`, `service_auth_resendVerification`
- `service_profile_getById`, `service_profile_update`, `service_profile_checkUsername`, `service_profile_uploadAvatar`
- Todos usan import relativo `../../../../utils/supabase` (4 niveles: services→autenticacion→app→src→raíz)

**Hooks** (`src/modules/autenticacion/hooks/`):

- `useSignIn`, `useSignUp`, `useSignOut`, `useResendVerification` → TanStack Query mutations
- `useProfile` → query + mutations (update, uploadAvatar, checkUsername)
- `useAuth` → orquestador con `supabase.auth.onAuthStateChange` listener

**Store** (`src/modules/autenticacion/store/auth.store.ts`):

- Zustand + persist con `expo-secure-store` (web fallback a localStorage)
- Persiste solo `profile`; `isAuthenticated` se recalcula en runtime

**Componentes** (`src/modules/autenticacion/_components/`):

- `AuthInput` — input con label, error, toggle password
- `AuthButton` — variantes `primary` (#55d23c) y `ghost` (#0078aa)
- `AvatarPicker` — círculo con iniciales o imagen + badge cámara
- `RolBadge` — badge switch comprador/vendedor

**Utils** (`src/modules/autenticacion/utils/auth.utils.ts`):

- `isEmailVerificationError`, `isInvalidCredentialsError`, `getInitials`

**Types** (`src/modules/autenticacion/types/index.ts`):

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

**Tipos** (`src/modules/subastas/types/index.ts`):

- `EstadoPublicacion`, `UnidadMedida`, `FranjaHoraria`, `Categoria`, `Publicacion`, `Puja`, `SubastaPreinscripcion`
- Schema Zod `crearSubastaSchema` + tipo inferido `CrearSubastaForm`

**Utils** (`src/modules/subastas/utils/`):

- **`index.ts`** — Cálculo de estado de subastas:
    - `calcularEstadoSubasta(subasta)` → determina estado real: disponible | en_curso | finalizado | expirado | completado | agotado | cancelado (basado en `estado` BD + `fecha_cierre_subasta` vs NOW())
    - `puedeRecibirPujas(subasta)` → bool (en_curso Y cantidad > 0)
    - `obtenerMensajeEstado(subasta)` → { texto, color } para UI
    - `calcularTiempoRestante(fecha_cierre)` → "Xd Yh" | "Xh Ym" | "Xm" | "Finalizada"
- **`subastas.utils.ts`** — Lógica de subastas:
    - `INCREMENTO_PUJA = 0.5 Bs`
    - `calcularProximoInicio(franja)` → próximo inicio UTC según franja BOT
    - `calcularFechaCierre(fechaInicio)` → inicio + 10 min
    - `segundosRestantes`, `formatearTiempo` (MM:SS), `formatearFechaSubasta`, `fechaMaxVencimiento`, `esFechaVencimientoValida`, `textoFranja`, `subastaActiva`

**Servicios** (`src/modules/subastas/services/`):

- `service_subastas_getCategorias` → categorías tipo_venta=subasta
- `service_subastas_getActivas(categoria_id?)` → subastas disponibles en BD, **filtradas en cliente** por `calcularEstadoSubasta()` para mostrar solo en_curso | disponible (refetch 15s)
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

**Decisión de diseño:** `en_curso` y `expirado` NO se persisten en BD. Se calculan en runtime comparando `fecha_cierre_subasta` con `NOW()` usando `calcularEstadoSubasta()`. Fuente única de verdad: la fecha.

**Imports:** todos los servicios usan `../../../../utils/supabase` (4 niveles desde services/)

**Hooks** (`src/modules/subastas/hooks/`):

- `useCategorias` → query con staleTime 10 min
- `useSubastasActivas(categoria_id?)` → query con refetchInterval 15s
- `useSubastaDetalle(id, compradorId?)` → orquesta subasta (5s) + mejor puja (3s) + preinscripción + mutations: pujar, cerrar, preinscribir, cancelarPreinscripcion
- `useCrearSubasta` → mutation: sube 2 imágenes en paralelo luego crea publicación
- `useHistorialVendedor(vendedor_id, estado?, desde?, hasta?)` → query filtrable
- `useHistorialComprador(comprador_id)` → query
- `useSubastas(categoriaFiltro?)` → orquestador: activa `service_subastas_activar` al montar, agrupa categorias + activas + historiales del perfil autenticado

**Componentes** (`src/modules/subastas/_components/`):

- `SubastaCard` → tarjeta con imagen, **badge de estado calculado** (usa `calcularEstadoSubasta`), monto actual/mejor puja, countdown en tiempo real si en_curso
- `TimerBanner` → banner grande countdown para pantalla detalle; se pone rojo al ≤60s, llama `onExpire` al llegar a 0
- `BotonPuja` → muestra puja actual vs próxima (+INCREMENTO_PUJA), botón verde con loading state
- `FranjaSelector` → selector visual 2 opciones (Mañana 09:00 / Noche 19:00) con iconos lucide
- `PreinscripcionBanner` → banner para subastas programadas con toggle inscribir/cancelar y loading state

## MÓDULO SUBASTAS — PANTALLAS COMPLETADAS

**Rutas (Expo Router Stack sin header):**

- `src/app/subastas/_layout.tsx` → Stack: index / detalle / crear / historial
- `src/app/subastas/index.tsx` → Lista de subastas activas con filtro de categoría; botón "Crear" solo visible para rol vendedor
- `src/app/subastas/detalle.tsx` → Detalle completo: imagen, **TimerBanner** si `estadoCalculado === 'en_curso'`, **PreinscripcionBanner** si `estadoCalculado === 'disponible'`, **BotonPuja** fijo al fondo si en_curso, resultado si completada (usa `calcularEstadoSubasta`, `obtenerMensajeEstado`)
- `src/app/subastas/crear.tsx` → Formulario con react-hook-form + zodResolver; ImageSlot para 2 fotos obligatorias; FranjaSelector; chips de categoría y unidad de medida
- `src/app/subastas/historial.tsx` → Tabs vendedor/comprador; filtro de estado solo en tab vendedor (disponible/completado/finalizado — sin en_curso/expirado); EstadoBadge con lógica gano/no-gano

**Notas de implementación:**

- `router.push` usa `as never` en pathname para rutas nuevas hasta que `npx expo start` regenere `router.d.ts`
- `onRefresh` de RefreshControl envuelto en `() => { refetch() }` para satisfacer tipo `() => void`
- `punto_vendedor_id` hardcoded a `'placeholder'` en crear.tsx — pendiente módulo de puntos

## MÓDULO RUTAS — CAPA DE DATOS COMPLETADA

**Tipos** (`src/modules/rutas/types/index.ts`):

- `Coordenada`, `PuntoVendedorMapa`, `PublicacionRuta`, `ItemCarrito`, `RutaSugerida`, `RutaCalculada`, `Ruta`, `RutaParada`, `ReservaRuta`, `HorarioComprador`
- Schema Zod `crearPublicacionRutaSchema` + tipo inferido `CrearPublicacionRutaForm`
- Constantes: `UMBRAL_PROXIMIDAD_METROS = 200`, `INTERVALO_GPS_MS = 5 min`

**Utils** (`src/modules/rutas/utils/rutas.utils.ts`):

- `haversineMetros` → distancia Haversine en metros
- `greedyOrdenar` → Nearest-Neighbor TSP desde origen
- `generarCombinaciones` → 3 estrategias (distancia/cantidad/precio), deduplicadas
- `scoreVisibilidad`, `estaCerca`, `decodificarPolyline` (Google Encoded → [lon,lat][])
- `diaSemanaHoy`, `diasHastaLunes`, `extraerMinutosInicio`

**Servicios** (`src/modules/rutas/services/`):

- `service_rutas_calcularPolyline` → OSRM demo, sin supabase
- `service_rutas_getPuntosVendedor(categoria_id?)` → join profiles + publicaciones, filtra activos
- `service_rutas_getCategorias` → tipo_venta=ruta
- `service_rutas_getSuscripcionActiva(comprador_id)` → join planes_suscripcion, retorna null si no hay
- `service_rutas_getRutasSemanales(comprador_id)` → count desde lunes 00:00
- `service_rutas_getHorariosComprador(comprador_id)` → horarios activos ordenados
- `service_rutas_generarRuta(comprador_id, origen, carrito)` → greedy + OSRM + RPC `fn_crear_ruta_completa`
- `service_rutas_getRutaActiva(comprador_id)` → ruta activa + paradas con joins
- `service_rutas_confirmarHorario` / `service_rutas_rechazarHorario` → actualiza estado reserva
- `service_rutas_completarParada` / `service_rutas_completarRuta` → marca parada y/o ruta completada
- `service_rutas_publicarMaterial(params)` → inserta publicación tipo_venta=ruta
- `service_rutas_uploadImagen(vendedor_id, localUri)` → bucket publicaciones-imagenes, retorna publicUrl

**Imports:** todos los servicios usan `../../../../utils/supabase` (4 niveles desde services/)

## MÓDULO RUTAS — HOOKS Y COMPONENTES COMPLETADOS

**Hooks** (`src/modules/rutas/hooks/`):

- `usePuntosVendedor(categoria_id?)` → query con staleTime 30s + refetchInterval 30s
- `useSuscripcionPlan(comprador_id)` → orquesta suscripción activa + count rutas semanales; expone `puedeAgregarPunto`, `puedeGenerarRuta`, `maxPuntos`, `maxRutas`, `rutasUsadas`
- `useCarrito` → store Zustand (sin persist): `agregar`, `remover`, `actualizarCantidad`, `limpiar`, `total_puntos`
- `useGenerarRuta(comprador_id)` → mutation; invalida queries `activa` + `semanales` onSuccess
- `useRutaActiva(comprador_id)` → query refetchInterval 10s + mutations: `confirmarHorario`, `rechazarHorario`, `completarParada`, `completarRuta`
- `useRutas` → orquestador: lee `profile` del auth.store, gestiona `categoriaFiltro`, reexporta todos los hooks anteriores

**Componentes** (`src/modules/rutas/_components/`):

- `PuntoMarker` → marcador mapa; tamaño (28/36/44) y color según `scoreVisibilidad`; badge verde si en carrito
- `PuntoPanel` → bottom panel al tocar marcador; muestra info vendedor, publicación (imagen/precio/cantidad) y botón Agregar/Remover/Bloqueado
- `CarritoBadge` → FAB flotante `bottom:24`; contador `total/maxPuntos` + botón "Generar ruta"; se oculta si `total===0`
- `LimitePlanBanner` → banner amarillo con `Lock` icon; tipo `'puntos'|'rutas'`; calcula días hasta lunes; botón "Mejorar" opcional
- `FlowHorarios` → bottom sheet Modal; prioriza horarios de hoy; botón "No puedo"
- `ParadaCard` → tarjeta parada con badge de estado, dirección (oculta hasta `en_ruta`), franja horaria, botón "Marcar entregado" solo para siguiente parada

## NAVEGACIÓN (tabs) — COMPLETADA

**Estructura final `src/app/`:**

```
_layout.tsx              → Stack raíz: (tabs) + autenticacion; guard de auth
index.tsx                → Redirect a /autenticacion/login
(tabs)/
  _layout.tsx            → Tabs: subastas | rutas | perfil (iconos SVG custom)
  perfil.tsx             → Pantalla perfil: avatar, stats, wallet, switch rol, sign out
  subastas/              → Stack subastas (movido desde raíz)
    _layout.tsx, index, detalle, crear, historial
  rutas/                 → Stack rutas (movido desde raíz)
    _layout.tsx, index, ruta-activa, publicar, historial
autenticacion/           → Stack auth (login, register, verify-email)
```

**Navegación entre módulos:** Expo Router trata grupos `()` como transparentes; `/subastas/detalle` resuelve a `(tabs)/subastas/detalle` sin cambiar ningún `router.push` existente.

**Guard post-login:** redirige a `/(tabs)/subastas` (como `any` por tipos estrictos de expo-router).

**Perfil:** muestra foto/iniciales, nombre, rol badge con toggle vendedor↔comprador (vía `useProfile.update`), calificación, departamento, wallet, sign out con confirmación.

**Rutas (Expo Router Stack sin header):**

- `src/app/rutas/_layout.tsx` → Stack: index / ruta-activa / publicar / historial
- `src/app/rutas/index.tsx` → Mapa principal; marcadores de vendedores (tamaño/color por score visibilidad); panel inferior al tocar marcador; carrito flotante; modal filtros de categoría; banner límite de plan
- `src/app/rutas/ruta-activa.tsx` → Mapa mini con polyline + marcadores de paradas numerados; lista de paradas con ParadaCard; modal confirmación de entrega con cantidad real; seguimiento GPS cada 5 min; FlowHorarios para coordinación
- `src/app/rutas/publicar.tsx` → Formulario react-hook-form + zodResolver; ImagePicker; selector de categoría (chips horizontal); selector de unidad de medida; campos cantidad y precio; reutiliza AuthInput y AuthButton
- `src/app/rutas/historial.tsx` → FlatList de rutas con filtro de estado (todas/activa/completada/cancelada); RutaCard con métricas (km, min, paradas completadas); botón "Continuar ruta" si estado=activa; EstadoBadge

**MapLibre v11.5.2 — API real (NO la del prompt original):**

- `import { Camera, Map, Marker, GeoJSONSource, Layer } from '@maplibre/maplibre-react-native'` (NO default export)
- `Map` props: `mapStyle` (no `styleURL`), `compass`, `logo`, `attribution`, `dragPan`, `touchZoom`
- `Camera` props: `center: [lng, lat]`, `zoom`
- `Marker` props: `lngLat: [lng, lat]`, `id`, `onPress`
- `GeoJSONSource` → `data` (GeoJSON Feature/FeatureCollection); children: `Layer`
- `Layer` props: `type`, `paint`, `layout`

**Notas de implementación:**

- `decodificarPolyline` y `estaCerca` están en `./utils/rutas.utils` (no en `./types`)
- `historial.tsx` incluye servicio inline `getRutasHistorial` (no había servicio previo)
- Error TS preexistente en `service_rutas_getPuntosVendedor.ts` (cast de tipos) — no tocar

## Pendiente

- Generar tipos TypeScript desde DB (`bunx supabase gen types typescript`)
- Crear bucket `publicaciones-imagenes` en Supabase Storage con RLS
- Crear bucket `avatars` en Supabase Storage con RLS
- Reemplazar `punto_vendedor_id = 'placeholder'` en publicar.tsx con selector real del módulo de puntos
- 1 error TS preexistente del template base (`app-tabs.web.tsx`) — no tocar
- 1 error TS preexistente en `service_rutas_getPuntosVendedor.ts` (cast incompleto) — no tocar
- Crear función RPC `fn_crear_ruta_completa` en Supabase ✅ (migración 019)

## SPEC RUTAS — DB AJUSTADA (migración 018)

- `profiles.total_rechazos int DEFAULT 0` → score visibilidad = `calificacion_vendedor - (total_rechazos * 0.1)`
- `estado_reserva` enum + `'pendiente_horario'` (entre reservado y confirmación de horario)
- `puntos_vendedor.zona_referencia text` → descripción aproximada pública (dirección real oculta hasta confirmar reserva)
- `reservas.rechazado_por_vendedor boolean DEFAULT false` → trigger `trg_handle_rechazo_vendedor` incrementa `total_rechazos` al vendedor cuando cancela

## SPEC RUTAS — DECISIONES CLAVE

- Rutas sugeridas: hasta 3 combinaciones de vendedores que cubran material+cantidad pedida, ordenadas por distancia (greedy desde ubicación actual)
- API enrutamiento: OSRM demo (`router.project-osrm.org`) para hackathon — reemplazable
- Carrito temporal → transacción atómica al generar ruta (evita sobreventa)
- Alerta proximidad: ≤200m → push al vendedor "comprador cerca"
- Seguimiento GPS: cada 5 minutos (`expo-location`)
- Flow coordinación horarios: notificación con opciones Confirmar/No puedo → reordena paradas por horario confirmado
- Una sola ruta activa por comprador; persiste al cerrar app
- Límites de plan con feedback visual (días para renovar / invitar a mejorar)
