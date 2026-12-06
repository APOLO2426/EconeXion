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
- `CambiarRolFab` — botón flotante (bottom-right) "Cambiar a {rol destino}"; color del rol destino (#208AEF vendedor / #55d23c comprador), spinner con `isPending`. Usado en `(tabs)/perfil.tsx` como único control para cambiar de rol (se quitó el badge bajo el username), reutiliza `handleSwitchRol` (Alert de confirmación + update `profiles.rol_activo`). El scroll del perfil tiene `paddingBottom: 104` para que el FAB no tape "Cerrar sesión".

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
    - `segundosRestantes`, `formatearTiempo` (MM:SS), `formatearFechaSubasta`, `textoFranja`, `subastaActiva`
    - Vencimiento: `categoriaRequiereVencimiento(cat)` (por nombre, lista `CATEGORIAS_CON_VENCIMIENTO = ['alimento']`), `esFechaISOValida`, `fechaMinVencimiento(franja?)` = inicio subasta + 1 mes (hora BO), `esFechaVencimientoValida(fecha, franja?)` (sin máximo)
- **Regla vencimiento (RF-01b/RF-03):** solo categorías perecibles piden fecha + foto de vencimiento; la fecha debe ser ≥ inicio subasta + 1 mes. Muebles → `fecha_vencimiento NULL`, `imagenes` = [producto]
- `crearSubastaSchema` tiene campo oculto `requiere_vencimiento` (lo fija crear.tsx al elegir categoría) + `superRefine` que valida la fecha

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
- `src/app/subastas/historial.tsx` → acceso con icono `History` en header de index (ambos roles). Tabs "Mis subastas"/"Donde participé" (tab inicial = rol_activo); filtro solo vendedor, en cliente, con `estadoHistorialSubasta()` (programada/en_curso/completada/expirada/cerrada; `agotado`=completada porque el trigger de stock lo pone al cerrar). Card: `_components/HistorialSubastaCard` (comprador: Ganaste/No ganaste solo si completada)
- **Enum real `estado_publicacion`** incluye también `expirado` y `en_curso` (info anterior desactualizada)
- **Migración `rls_subastas_en_curso_y_participantes` (aplicada):** `publicaciones_select_visibles` y `pujas_select_publicacion_visible` incluyen `en_curso`; nueva policy `publicaciones_select_participante` usa `private.fn_comprador_pujo(id)` (security definer, schema `private` no expuesto, execute solo authenticated) para que el comprador vea subastas cerradas donde pujó sin recursión RLS
- **Uploads en RN:** `Blob.arrayBuffer()` NO existe en React Native → usar `(await fetch(uri)).arrayBuffer()`. Corregido en `service_subastas_uploadImagen`; `service_profile_uploadAvatar` y `service_rutas_uploadImagen` aún usan el patrón roto
- **Migración `subastas_vencimiento_opcional_regla_1_mes` (aplicada):** eliminado `chk_vencimiento_30_dias` (regla vieja ≤30 días); `chk_subasta_campos` ya no exige `fecha_vencimiento` en subastas (sí exige `fecha_cierre_subasta`). La regla "≥ inicio + 1 mes" solo se valida en cliente
- `service_subastas_getActivas` trae estado `disponible|en_curso` con `fecha_cierre_subasta > now()`
- `calcularEstadoSubasta`: para BD `disponible|en_curso` calcula con inicio = cierre − 10 min → antes del inicio `disponible` (UI: "Pendiente"), dentro de la ventana `en_curso`, después `expirado`. Labels "Programada" renombrados a "Pendiente". Tipo `EstadoPublicacion` ahora incluye `en_curso` y `expirado` (existen en el enum de BD)

**Notas de implementación:**

- `router.push` usa `as never` en pathname para rutas nuevas hasta que `npx expo start` regenere `router.d.ts`
- `onRefresh` de RefreshControl envuelto en `() => { refetch() }` para satisfacer tipo `() => void`
- crear.tsx toma el primer `puntos_vendedor` activo del vendedor; sin punto activo bloquea la creación. onError muestra el mensaje real del error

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
- `Camera` props: `center: [lng, lat]`, `zoom`, `minZoom`, `maxBounds: [oeste, sur, este, norte]`
  **Generación de rutas (migraciones 020 y 021):**
- Causa del fallo: `fn_crear_ruta_completa` (SECURITY INVOKER) hacía `SELECT ... FOR UPDATE` sobre publicaciones ajenas → RLS aplica la política UPDATE del vendedor → `publicacion_no_disponible`. Además el trigger de stock no podía actualizar publicaciones ajenas y `fn_actualizar_estado_cantidad` comparaba con `'cancelado'` (no existe en `estado_publicacion`) y fallaba al llegar el stock a 0
- `fn_gestionar_stock_reserva` ahora es SECURITY DEFINER (EXECUTE revocado; solo corre como trigger). Error: `stock_insuficiente:<id>`. Bloquea reabrir reservas canceladas/expiradas (`reserva_cerrada`)
- `fn_crear_ruta_completa` valida: `auth.uid()` = comprador (`no_autorizado`), `rol_activo = 'comprador'` (`solo_comprador`), carrito no vacío (`carrito_vacio`), sin ruta activa previa (`ruta_activa_existente`), publicación tipo ruta disponible (`publicacion_no_disponible`), no propia (`publicacion_propia`), stock (`stock_insuficiente`)
- Índice único parcial `uq_rutas_comprador_activa` (una ruta activa por comprador, RNF-06)
- Política `publicaciones_select_comprador_reserva` + `private.fn_comprador_reservo(id)`: el comprador ve publicaciones que reservó aunque estén agotadas (necesario para `ruta-activa`)
- Cliente: `mensajeErrorGenerarRuta(error)` en `utils/rutas.utils.ts` traduce esos códigos a alertas
  **Flow de horarios (migración 022):** el horario es del COMPRADOR y el flow lo responde el VENDEDOR
- Comprador configura franjas en `rutas/horarios.tsx` (`HorarioForm` + `HorariosSemana`, hook `useHorariosComprador`, servicios `service_rutas_crearHorarios` / `service_rutas_eliminarHorario`, schema zod `crearHorarioSchema`). Botón calendario en el header del mapa
- "Generar ruta" se bloquea si el comprador no tiene horarios (alerta con atajo a configurar)
- Vendedor responde en `rutas/solicitudes.tsx` (`SolicitudCard` + `FlowHorarios`, hook `useSolicitudesVendedor`, servicio `service_rutas_getSolicitudesVendedor`). Botón bandeja con contador en el header del mapa
- `FlowHorarios` ahora recibe `compradorNombre`, `resumenPedido`, `cargandoHorarios`; muestra estado vacío si el comprador no tiene franjas
- `ruta-activa.tsx` (comprador) ya no muestra el flow: muestra `EstadoCoordinacion` (esperando / Iniciar ruta / Cerrar ruta si todo se canceló)
- `service_rutas_iniciarRuta` (reservas `reservado` → `en_ruta`, RF-23) y `service_rutas_cancelarRuta` (ruta → `cancelada`); expuestos en `useRutaActiva`
- Mapa del comprador muestra banner "Tienes una ruta en curso" con acceso a `ruta-activa`
- DB: política `horarios_select_vendedor_con_reserva` + `private.fn_vendedor_atiende_comprador(comprador_id)`; trigger `trg_validar_respuesta_horario` (BEFORE UPDATE en reservas `mapa_ruta`): solo el vendedor de la publicación puede pasar `pendiente_horario → reservado` o marcar `rechazado_por_vendedor` (error `solo_vendedor_responde`)
- Utils: `DIAS_CORTOS`, `DIAS_LARGOS`, `textoFranjaHorario`, `nombreComprador`, `resumenSolicitud`
- Pendiente: push al vendedor (RF-17), reordenar paradas por horario confirmado (RF-21), ofrecer reemplazo de parada rechazada (RF-20)
  **Filtro obligatorio material + cantidad (RF-05):**
- Estado `necesidad: { categoria_id, cantidad } | null` en `rutas/index.tsx` (reemplaza `categoriaFiltro` suelto). Schema zod `necesidadMaterialSchema`
- `FiltroMaterialModal`: elegir material + cantidad (unidad tomada de las publicaciones vía `unidadDeCategoria`). "Ver todos los materiales" quita el filtro
- Con filtro: el mapa muestra solo puntos con ese material y stock > 0 (`publicacionDelPunto`). `NecesidadBanner` muestra "X en carrito · faltan Y" con barra de progreso
- `PuntoPanel` ahora recibe `publicacion`, `cantidadEnCarrito`, `restante`, `onDefinirNecesidad`. Sin necesidad → botón "Indica cuánto necesitas" (abre el filtro con ese material). Con necesidad → `CantidadSelector` con máximo = min(stock, lo que falta); se agrega solo esa cantidad
- El resto del stock queda para otros compradores: el trigger deja la publicación en `reservado_parcial` y solo pasa a `agotado` (se oculta) al llegar a 0
- Utils: `publicacionDelPunto`, `cantidadEnCarrito`, `unidadDeCategoria`, `redondearCantidad`
  **Marcadores por material en el mapa:**
- `utils/categoria.config.ts` → `getCategoriaVisual(nombre)`: Aceite=Droplet ámbar, Aluminio=CupSoda gris, Cartón=Package marrón, Plástico=Milk azul, Vidrio=Wine verde azulado; otro=Recycle. Se busca por nombre normalizado (sin tildes)
- `_components/PuntoMarker.tsx` (antes sin uso) ahora es el marcador del mapa: icono del material, tamaño según score de visibilidad, borde verde + check si está en el carrito, badge "+N" si el punto ofrece más materiales
- `categoriaPrincipalPunto(punto, categoriaFiltro)` en `rutas.utils.ts`: usa la categoría filtrada o la de la primera publicación
- El modal de filtros muestra el mismo icono junto a cada categoría
  **Rol vendedor en el mapa de rutas:**
- `rutas/index.tsx`: si `rol_activo === 'vendedor'` no se muestra `CarritoBadge` ni `LimitePlanBanner`, y los handlers de carrito/generar ruta salen sin hacer nada
- `PuntoPanel` prop `soloLectura`: muestra "Cambia a comprador en tu perfil para comprar" en lugar del botón de carrito
  **Filtro de tipo de venta en el mapa:**
- `service_rutas_getPuntosVendedor` filtra `.eq('publicaciones.tipo_venta', 'ruta')`: el mapa de rutas solo muestra residuos (Aceite, Aluminio, Cartón, Plástico, Vidrio). Antes mostraba también publicaciones de subasta (Alimentos, Muebles)
  **Datos de prueba (rutas):**
- Punto "Punto Las Brisas" (`01a24aaf-25be-7b45-ac33-8f289d70badf`) de `vendedor_test`, Santa Cruz, cerca del Mall Las Brisas (4to anillo), lat -17.7472 / lng -63.1748
- Publicación "Aceite de cocina usado" (`01a24aaf-25be-7e1d-966b-264d6b2f7606`), categoría Aceite, 60 litros, Bs 2.50/litro
- `publicaciones` tiene `chk_imagenes_no_vacio`: siempre requiere al menos 1 imagen
- `vendedor2` (`2ecacd4c-5088-47e6-8bb1-8d98a06490ae`, rol vendedor): "Acopio Los Pozos" (-17.7268, -63.1502) con "Latas de aluminio aplastadas" 40 kg a Bs 8/kg; "Punto Equipetrol" (-17.7612, -63.1968) con "Aceite vegetal usado" 30 L a Bs 3/L
- Imágenes de prueba: usar Unsplash (`images.unsplash.com`). Wikimedia bloquea el user-agent `okhttp` de Android
- Ruta `01a24ac7-...fad08` de alvarito1624 cancelada a mano (stock de aceite devuelto a 60 L)
  **Configuración del mapa (`src/modules/rutas/utils/mapa.config.ts`):**
- Estilo: OpenFreeMap Liberty (`https://tiles.openfreemap.org/styles/liberty`), datos OSM con calles, sin API key. Reemplaza a `demotiles.maplibre.org` (solo países)
- `BOLIVIA_BOUNDS` restringe el paneo a Bolivia; `MAPA_MIN_ZOOM = 5`
- `estaEnBolivia(coord)`: si la ubicación GPS está fuera de Bolivia, el mapa se centra en `BOLIVIA_CENTER` con zoom país
- Usado en `rutas/index.tsx` (mapa principal) y `rutas/ruta-activa.tsx` (mini mapa)
- Pendiente legal: OSM exige atribución visible; ambos mapas tienen `attribution={false}`
- `Marker` props: `lngLat: [lng, lat]`, `id`, `onPress`
- `GeoJSONSource` → `data` (GeoJSON Feature/FeatureCollection); children: `Layer`
- `Layer` props: `type`, `paint`, `layout`

**Notas de implementación:**

- `decodificarPolyline` y `estaCerca` están en `./utils/rutas.utils` (no en `./types`)
- `historial.tsx` incluye servicio inline `getRutasHistorial` (no había servicio previo). El select usa el alias `paradas:ruta_paradas(...)` porque la tarjeta lee `ruta.paradas`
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
