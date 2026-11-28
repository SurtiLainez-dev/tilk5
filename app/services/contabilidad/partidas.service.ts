export type LineaPartida = {
  linea: number
  codigo: string
  cuenta: string
  descripcion: string | null
  sucursal: string | null
  debe: string
  haber: string
}

export type Partida = {
  slug: string
  correlativo: string
  fecha: string
  concepto: string
  sucursal: string | null
  modulo: string
  tipo_operacion: string
  referencia: string
  estado: 'CONTABILIZADA' | 'REVERTIDA'
  total_debe: string
  total_haber: string
  original: string | null
  usuario: string
  movimientos?: LineaPartida[]
}

export function PartidasService() {
  const { $api2 } = useNuxtApp()
  const base = '/contabilidad/partidas'
  return {
    async listar(params: { desde: string; hasta: string; pagina: number; vista: 'diario' | 'partidas' }) {
      return (await $api2.get<{ items: Partida[]; pagina: number; hay_mas: boolean }>(base, { params })).data
    },
    async detalle(slug: string) {
      return (await $api2.get<Partida>(base + '/' + encodeURIComponent(slug))).data
    },
    imprimir(slug: string) {
      return abrirPdf(base + '/' + encodeURIComponent(slug) + '/enlace')
    },
    imprimirDiario(rango: { desde: string; hasta: string }) {
      return abrirPdf('/contabilidad/libro-diario/enlace', rango)
    },
  }

  async function abrirPdf(ruta: string, rango?: { desde: string; hasta: string }) {
    const ventana = window.open('', '_blank')
    if (!ventana) throw new Error('El navegador bloqueó la pestaña del PDF.')
    ventana.opener = null
    ventana.document.title = 'Documento contable'
    ventana.document.body.textContent = 'Preparando el documento…'
    try {
      const { data } = await $api2.post<{ ruta: string }>(ruta, rango)
      ventana.location.replace($api2.getUri({ url: data.ruta }))
    } catch (causa) {
      ventana.close()
      throw causa
    }
  }
}
