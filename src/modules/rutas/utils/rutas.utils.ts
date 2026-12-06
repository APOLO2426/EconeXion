import type {
    ConversacionReserva,
    Coordenada,
    ItemCarrito,
    MensajeReserva,
    PublicacionRuta,
    PuntoVendedorMapa
} from '../types'

export const UMBRAL_PROXIMIDAD_METROS = 200

/**
 * Distancia Haversine entre dos coordenadas en metros
 */
export function haversineMetros(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6_371_000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

/**
 * Algoritmo Greedy Nearest-Neighbor
 * Ordena una lista de puntos minimizando distancia total desde el origen
 */
export function greedyOrdenar(
  origen: Coordenada,
  items: ItemCarrito[]
): ItemCarrito[] {
  if (items.length === 0) return []

  const restantes = [...items]
  const ordenados: ItemCarrito[] = []
  let actual: Coordenada = origen

  while (restantes.length > 0) {
    let minDist = Infinity
    let minIdx = 0

    restantes.forEach((item, idx) => {
      const dist = haversineMetros(
        actual.latitud, actual.longitud,
        item.punto.latitud, item.punto.longitud
      )
      if (dist < minDist) {
        minDist = dist
        minIdx = idx
      }
    })

    const siguiente = restantes.splice(minIdx, 1)[0]
    ordenados.push(siguiente)
    actual = { latitud: siguiente.punto.latitud, longitud: siguiente.punto.longitud }
  }

  return ordenados
}

/**
 * Genera hasta 3 combinaciones de vendedores que cubren cantidad_deseada
 * usando estrategias distintas de selección inicial
 */
export function generarCombinaciones(
  origen: Coordenada,
  candidatos: ItemCarrito[],
  cantidad_deseada: number,
  max_puntos: number
): ItemCarrito[][] {
  if (candidatos.length === 0) return []

  // Estrategia 1: greedy por distancia (nearest neighbor puro)
  const porDistancia = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'distancia')

  // Estrategia 2: greedy priorizando mayor cantidad disponible
  const porCantidad = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'cantidad')

  // Estrategia 3: greedy priorizando menor precio
  const porPrecio = greedyCubrir(origen, [...candidatos], cantidad_deseada, max_puntos, 'precio')

  // Deduplicar combinaciones idénticas (mismo set de publicacion_id)
  const combinaciones: ItemCarrito[][] = []
  const vistas = new Set<string>()

  for (const combo of [porDistancia, porCantidad, porPrecio]) {
    if (combo.length === 0) continue
    const key = combo.map(i => i.publicacion.id).sort().join(',')
    if (!vistas.has(key)) {
      vistas.add(key)
      combinaciones.push(combo)
    }
  }

  return combinaciones
}

function greedyCubrir(
  origen: Coordenada,
  candidatos: ItemCarrito[],
  cantidad_deseada: number,
  max_puntos: number,
  estrategia: 'distancia' | 'cantidad' | 'precio'
): ItemCarrito[] {
  // Ordenar candidatos según estrategia
  const ordenados = [...candidatos].sort((a, b) => {
    if (estrategia === 'cantidad') return b.publicacion.cantidad_disponible - a.publicacion.cantidad_disponible
    if (estrategia === 'precio') return a.publicacion.precio - b.publicacion.precio
    // distancia: por cercanía al origen
    return haversineMetros(origen.latitud, origen.longitud, a.punto.latitud, a.punto.longitud)
         - haversineMetros(origen.latitud, origen.longitud, b.punto.latitud, b.punto.longitud)
  })

  const seleccionados: ItemCarrito[] = []
  let cubierto = 0

  for (const candidato of ordenados) {
    if (seleccionados.length >= max_puntos) break
    if (cubierto >= cantidad_deseada) break

    const tomar = Math.min(candidato.publicacion.cantidad_disponible, cantidad_deseada - cubierto)
    seleccionados.push({ ...candidato, cantidad: tomar })
    cubierto += tomar
  }

  return seleccionados
}

/**
 * Calcula score de visibilidad de un vendedor
 */
export function scoreVisibilidad(calificacion: number, rechazos: number): number {
  return Math.max(0, calificacion - rechazos * 0.1)
}

/**
 * Verifica si el comprador está dentro del umbral de proximidad a un punto
 */
export function estaCerca(
  ubicacionComprador: Coordenada,
  punto: Coordenada,
  umbralMetros = UMBRAL_PROXIMIDAD_METROS
): boolean {
  return haversineMetros(
    ubicacionComprador.latitud, ubicacionComprador.longitud,
    punto.latitud, punto.longitud
  ) <= umbralMetros
}

/**
 * Decodifica polyline codificada (formato Google Encoded Polyline)
 * Retorna array de [lon, lat] para MapLibre LineLayer
 */
export function decodificarPolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = []
  let idx = 0, lat = 0, lng = 0

  while (idx < encoded.length) {
    let shift = 0, result = 0, b: number
    do {
      b = encoded.charCodeAt(idx++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    lat += result & 1 ? ~(result >> 1) : result >> 1

    shift = 0; result = 0
    do {
      b = encoded.charCodeAt(idx++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    lng += result & 1 ? ~(result >> 1) : result >> 1

    coords.push([lng / 1e5, lat / 1e5]) // [lon, lat] para MapLibre
  }

  return coords
}

/**
 * Traduce los errores de fn_crear_ruta_completa / OSRM a un mensaje para el usuario
 */
export function mensajeErrorGenerarRuta(error: unknown): { titulo: string; mensaje: string } {
  const msg = error instanceof Error ? error.message : ''

  if (msg.includes('stock_insuficiente') || msg.includes('publicacion_no_disponible')) {
    return {
      titulo: 'Stock insuficiente',
      mensaje: 'El stock de uno o más productos cambió. Actualiza tu carrito.',
    }
  }
  if (msg.includes('ruta_activa_existente')) {
    return {
      titulo: 'Ya tienes una ruta activa',
      mensaje: 'Completa o cancela tu ruta actual antes de generar otra.',
    }
  }
  if (msg.includes('solo_comprador')) {
    return {
      titulo: 'Solo para compradores',
      mensaje: 'Cambia tu rol a comprador desde tu perfil para generar rutas.',
    }
  }
  if (msg.includes('publicacion_propia')) {
    return {
      titulo: 'Publicación propia',
      mensaje: 'No puedes incluir tus propias publicaciones en una ruta.',
    }
  }
  if (msg.includes('OSRM')) {
    return {
      titulo: 'No se pudo calcular el recorrido',
      mensaje: 'El servicio de rutas no respondió. Intenta de nuevo en unos segundos.',
    }
  }
  return { titulo: 'Error', mensaje: 'No se pudo generar la ruta. Intenta de nuevo.' }
}

/**
 * Categoría que representa al punto en el mapa: la filtrada si hay filtro,
 * si no la de su primera publicación. `otras` = materiales distintos adicionales.
 */
export function categoriaPrincipalPunto(
  punto: PuntoVendedorMapa,
  categoriaFiltro?: string
): { nombre: string | null; otras: number } {
  const pubs = punto.publicaciones ?? []
  const principal =
    (categoriaFiltro && pubs.find(p => p.categoria_id === categoriaFiltro)) || pubs[0]
  const distintas = new Set(pubs.map(p => p.categoria_id))
  return {
    nombre: principal?.categorias?.nombre ?? null,
    otras: Math.max(0, distintas.size - 1),
  }
}

/**
 * Publicación del punto que corresponde al material buscado (o la primera si no hay filtro)
 */
export function publicacionDelPunto(
  punto: PuntoVendedorMapa,
  categoria_id?: string
): PublicacionRuta | undefined {
  const pubs = punto.publicaciones ?? []
  if (!categoria_id) return pubs[0]
  return pubs.find(p => p.categoria_id === categoria_id && Number(p.cantidad_disponible) > 0)
}

/** Suma de lo ya agregado al carrito para un material */
export function cantidadEnCarrito(items: ItemCarrito[], categoria_id: string): number {
  return items
    .filter(i => i.publicacion.categoria_id === categoria_id)
    .reduce((total, i) => total + i.cantidad, 0)
}

/** Unidad de medida con la que se publica un material (según las publicaciones del mapa) */
export function unidadDeCategoria(puntos: PuntoVendedorMapa[], categoria_id: string): string {
  for (const punto of puntos) {
    const pub = punto.publicaciones?.find(p => p.categoria_id === categoria_id)
    if (pub) return pub.unidad_medida
  }
  return 'kg'
}

/** Redondeo a 2 decimales para cantidades (kg, litros) */
export function redondearCantidad(valor: number): number {
  return Math.round(valor * 100) / 100
}

/** Nombre visible de un perfil (nombre + apellido, o username si están vacíos) */
export function nombrePerfil(
  p: { nombre: string; apellido: string; username: string } | null | undefined,
  porDefecto = 'Usuario'
): string {
  if (!p) return porDefecto
  return `${p.nombre ?? ''} ${p.apellido ?? ''}`.trim() || p.username
}

/** Hora si es de hoy, si no fecha corta (es-BO) */
export function fechaMensaje(iso: string): string {
  const fecha = new Date(iso)
  const hoy = new Date()
  if (fecha.toDateString() === hoy.toDateString()) {
    return fecha.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
  }
  return fecha.toLocaleDateString('es-BO', { day: 'numeric', month: 'short' })
}

/**
 * Texto de un mensaje automático según quién lo lee
 */
export function textoMensajeReserva(
  m: MensajeReserva,
  c: ConversacionReserva,
  soyVendedor: boolean
): string {
  const vendedor = nombrePerfil(c.publicaciones.vendedor, 'El vendedor')
  const comprador = nombrePerfil(c.comprador, 'El comprador')
  const unidad = c.publicaciones.unidad_medida
  const material = `${m.contenido.cantidad ?? c.cantidad_reservada} ${unidad} de ${c.publicaciones.titulo}`

  switch (m.tipo) {
    case 'horarios_enviados':
      return soyVendedor
        ? `${comprador} quiere recoger ${material}. Te envió sus horarios disponibles:`
        : `Enviaste tus horarios disponibles a ${vendedor} para recoger ${material}.`
    case 'horario_aceptado':
      return soyVendedor
        ? `Aceptaste el horario ${m.contenido.franja ?? ''}.`
        : `${vendedor} aceptó el horario ${m.contenido.franja ?? ''}.`
    case 'horario_rechazado':
      return soyVendedor
        ? 'No podías en esos horarios. La solicitud se canceló y el stock volvió a tu publicación.'
        : `${vendedor} no puede en tus horarios. La parada se canceló; puedes buscar otro vendedor en el mapa.`
    case 'reserva_cancelada':
      return m.contenido.estado === 'expirado'
        ? 'La reserva expiró y el stock volvió a la publicación.'
        : 'La reserva fue cancelada y el stock volvió a la publicación.'
    case 'ruta_iniciada':
      return soyVendedor
        ? `${comprador} inició la ruta y va en camino. Ten el material listo para pesarlo juntos.`
        : 'Iniciaste la ruta. El vendedor ya sabe que vas en camino.'
    case 'entrega_completada':
      return `Entrega registrada: ${m.contenido.cantidad_real ?? c.cantidad_reservada} ${unidad}.`
    default:
      return ''
  }
}

/** Índice = dia_semana (1=Lunes ... 7=Domingo) */
export const DIAS_CORTOS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
export const DIAS_LARGOS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/**
 * Texto de franja que se guarda en reservas.franja_horaria_texto, ej: "Sáb 09:00 - 12:00"
 */
export function textoFranjaHorario(h: { dia_semana: number; hora_inicio: string; hora_fin: string }): string {
  return `${DIAS_CORTOS[h.dia_semana]} ${h.hora_inicio.slice(0, 5)} - ${h.hora_fin.slice(0, 5)}`
}

/**
 * Número de día ISO de la semana actual (1=Lunes ... 7=Domingo)
 */
export function diaSemanaHoy(): number {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
}

/**
 * Días restantes hasta el próximo lunes (para feedback de límite de rutas)
 */
export function diasHastaLunes(): number {
  const hoy = new Date().getDay() // 0=dom, 1=lun...
  return hoy === 0 ? 1 : hoy === 1 ? 7 : 8 - hoy
}

/**
 * Extrae hora de inicio de un texto de franja como "Lunes 09:00-11:00"
 * Retorna minutos desde medianoche para comparar
 */
export function extraerMinutosInicio(franja: string): number {
  const match = franja.match(/(\d{2}):(\d{2})-/)
  if (!match) return 0
  return parseInt(match[1]) * 60 + parseInt(match[2])
}
