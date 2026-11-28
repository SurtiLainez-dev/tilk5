export type FondoCajaChica = {
  id: string
  slug: string
  nombre: string
  descripcion: string | null
  sucursal: string
  abreviatura: string
  total_inicial: string | null
  total_actual: string | null
  fecha_asignacion: string | null
  fecha_finalizacion: string | null
}

export type MovimientoCajaChica = {
  id: string
  sentido: 0 | 1
  reversible: number
  slug_caja_general: string | null
  fecha_cierre_programada: string | null
  tipo: string
  fecha: string
  hora: string | null
  observacion: string | null
  importe: string
  saldo_anterior: string
  saldo_posterior: string
  partida: string | null
  partida_slug: string | null
  partida_original: string | null
  proveedor: string | null
  detalle_gasto: string | null
  tipo_gasto: string | null
  codigo_caja_general: string | null
  tiene_comprobante: number
  gasto_id: string | null
  recibo_id: string | null
  revisado_at: string | null
  revisado_por: string | null
  comentario_revision: string | null
  estado_gasto: string | null
}

export type DetalleCajaChica = FondoCajaChica & {
  fecha_cierre_programada: string | null
  resumen: {
    asignacion_tk2: string
    aumentos_tk2: string
    gastado_neto_tk2: string
  }
}

const ruta = '/contabilidad/cajas-chicas'

export function CajaChicaConsultaService() {
  const { $api2 } = useNuxtApp()
  return {
    async listar() {
      return (await $api2.get<FondoCajaChica[]>(ruta)).data
    },
    async detalle(slug: string) {
      return (await $api2.get<DetalleCajaChica>(ruta + '/' + encodeURIComponent(slug))).data
    },
    async historial(slug: string, params: { desde?: string; hasta?: string; pagina: number }) {
      return (await $api2.get<{ items: MovimientoCajaChica[]; pagina: number; hay_mas: boolean }>(
        ruta + '/' + encodeURIComponent(slug) + '/historial', { params },
      )).data
    },
  }
}

const numeros = new Intl.NumberFormat('es-HN')

export function montoCajaChica(valor: string | null) {
  if (valor === null) return '—'
  const [entero, centavos = ''] = valor.split('.')
  const negativo = entero.startsWith('-')
  return (negativo ? '−' : '') + 'L ' + numeros.format(BigInt(negativo ? entero.slice(1) : entero))
    + '.' + centavos.padEnd(2, '0')
}

export function fechaCajaChica(fecha: string | null) {
  return fecha ? fecha.split('-').reverse().join('/') : '—'
}

export function errorCajaChica(causa: unknown, respaldo: string) {
  const msg = (causa as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
  return Array.isArray(msg) ? msg.join('. ') : msg || respaldo
}

