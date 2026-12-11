<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ProcesoTraspasoEstadosEnum, type ProcesoTraspasoType } from '@apptypes/response/sac/ProcesoTraspasoResponse'
import { TraspasosService } from '~/services/sac/traspasos/traspasos.service'
import TraspasoDetalle from '~/components/sac/traspasos/TraspasoDetalle.vue'
import TraspasoLoteDetalle from '~/components/sac/traspasos/TraspasoLoteDetalle.vue'

type Caso = ProcesoTraspasoType & { created_at?: string; updated_at?: string }
type Lote = { id: string | number; cod?: string; nombre?: string; cantidad?: number; estado_lote?: string; fecha_enviado_bufete?: string; created_at?: string; cuerpos?: { estado?: string; proceso_traspaso_id?: number; traspaso?: Caso }[] }
const etapas = [
  { id: 'entrada', titulo: 'Creados y reenviados', icono: 'mdi-inbox-outline', color: '#5367b1', estados: ['CREADO', 'REENVIADO'] },
  { id: 'venta', titulo: 'No procede · Venta no cancelada', icono: 'mdi-alert-outline', color: '#aa4747', estados: ['NO PROCEDE - VENTA NO CANCELADA'] },
  { id: 'faltantes', titulo: 'No procede · Falta documentación', icono: 'mdi-file-alert-outline', color: '#aa4747', estados: ['NO PROCEDE - FALTA DOCUMENTACION', 'RECHAZADO', 'RECHAZADA'] },
  { id: 'listos', titulo: 'Revisados · Listos para envío', icono: 'mdi-package-variant-plus', color: '#168475', estados: ['TRASPASO RECIBIDO'] },
  { id: 'bufete', titulo: 'Enviados al Bufete Lainez', icono: 'mdi-send-outline', color: '#1976a8', estados: ['ENVIADO AL BUFETE LAINEZ', 'CASO ENVIADO'] },
  { id: 'retorno-bufete', titulo: 'Retornados del Bufete Lainez', icono: 'mdi-undo-variant', color: '#af5f26', estados: ['RETORNADO DEL BUFETE LAINEZ'] },
  { id: 'notario', titulo: 'Enviados al notario', icono: 'mdi-file-sign', color: '#7056a0', estados: ['ENVIADO AL NOTARIO'] },
  { id: 'retorno-notario', titulo: 'Retornados del notario', icono: 'mdi-undo-variant', color: '#af5f26', estados: ['RETORNADO DEL NOTARIO'] },
  { id: 'espera', titulo: 'Bufete Lainez · En espera de inscripción', icono: 'mdi-clock-outline', color: '#7056a0', estados: ['BUFETE LAINEZ - EN ESPERA DE INSCRIPCION', 'CASO RETORNADO EXITOSAMENTE'] },
  { id: 'inscripcion', titulo: 'Enviados a inscripción', icono: 'mdi-bank-outline', color: '#a76a17', estados: ['ENVIADO A INSCRIPCION', 'CASO ENVIADO AL IP'] },
  { id: 'retorno-inscripcion', titulo: 'Retornados de inscripción', icono: 'mdi-undo-variant', color: '#af5f26', estados: ['RETORNADO DE INSCRIPCION'] },
  { id: 'completados', titulo: 'Documentos completados · Bufete Lainez', icono: 'mdi-file-check-outline', color: '#25836b', estados: ['DOCUMENTOS COMPLETADOS - BUFETE LAINEZ'] },
  { id: 'distribucion', titulo: 'En distribución al piso de venta', icono: 'mdi-truck-outline', color: '#1976a8', estados: ['EN DISTRIBUCION AL PISO DE VENTA'] },
  { id: 'entrega', titulo: 'En piso de venta · Pendientes de entrega', icono: 'mdi-hand-extended-outline', color: '#2c8057', estados: ['LISTO PARA ENTREGA'] },
  { id: 'entregados', titulo: 'Entregados', icono: 'mdi-check-circle-outline', color: '#2c8057', estados: ['ENTREGADO'] },
] as const

const grupos = [
  { id: 'recepcion', titulo: 'Recepción', icono: 'mdi-inbox-arrow-down-outline', columnas: ['entrada', 'listos'] },
  { id: 'bufete', titulo: 'Bufete y notario', icono: 'mdi-file-sign', columnas: ['bufete', 'retorno-bufete', 'notario', 'retorno-notario'] },
  { id: 'inscripcion', titulo: 'Inscripción', icono: 'mdi-bank-outline', columnas: ['espera', 'inscripcion', 'retorno-inscripcion', 'completados'] },
  { id: 'entrega', titulo: 'Distribución y entrega', icono: 'mdi-truck-outline', columnas: ['distribucion', 'entrega', 'entregados'] },
  { id: 'incidencias', titulo: 'No procede', icono: 'mdi-alert-circle-outline', columnas: ['venta', 'faltantes'] },
] as const
const grupoActivo = ref<(typeof grupos)[number]['id']>('recepcion')

const estadosRechazados = new Set(['NO PROCEDE - VENTA NO CANCELADA', 'NO PROCEDE - FALTA DOCUMENTACION', 'RECHAZADO', 'RECHAZADA'])
const api = TraspasosService()
const casos = ref<Caso[]>([])
const lotes = ref<Lote[]>([])
const lotesCargados = ref(false)
const carga = ref(true)
const error = ref('')
const buscar = ref('')
const piso = ref<string | null>(null)
const pisos = computed(() => [...new Set(casos.value.map(caso => caso.venta?.sucursal?.nombre).filter(Boolean))].sort())
const buscarRechazados = ref('')
const mostrarRechazados = ref(false)
const mostrarLotes = ref(false)
const buscarLotes = ref('')
const seleccion = ref<string[]>([])
const creando = ref(false)
const mostrarCrear = ref(false)
const comentario = ref('')
const detalle = ref<{ tipo: 'caso' | 'lote'; id: string; titulo: string } | null>(null)
const loteAnterior = ref<{ tipo: 'lote'; id: string; titulo: string } | null>(null)
const drawer = ref(false)
const limite = ref<Record<string, number>>({})
const normalizar = (texto: unknown) => String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toUpperCase()
const estado = (caso: Caso) => normalizar(caso.estado)
const porId = computed(() => new Map(casos.value.map(c => [String(c.id), c])))
const casoDeCuerpo = (cuerpo: NonNullable<Lote['cuerpos']>[number]) => porId.value.get(String(cuerpo.traspaso?.id ?? cuerpo.proceso_traspaso_id)) ?? cuerpo.traspaso
const lotesPorCaso = computed(() => {
  const actuales = new Map<string, Lote>()
  const historicos = new Map<string, Lote>()
  for (const lote of lotes.value) {
    for (const cuerpo of lote.cuerpos ?? []) {
      const caso = casoDeCuerpo(cuerpo)
      const id = String(caso?.id ?? cuerpo.proceso_traspaso_id ?? '')
      if (!id) continue
      const destino = normalizar(cuerpo.estado) === 'RECHAZADA' ? historicos : actuales
      if (!destino.has(id)) destino.set(id, lote)
    }
  }
  return { actuales, historicos }
})
const loteDeCaso = (caso: Caso) => lotesPorCaso.value.actuales.get(String(caso.id)) ?? lotesPorCaso.value.historicos.get(String(caso.id))
const etiquetaLote = (caso: Caso) => loteDeCaso(caso)?.nombre || loteDeCaso(caso)?.cod
const loteDelDetalle = computed(() => {
  const caso = casos.value.find(caso => caso.uuid === detalle.value?.id)
  return caso ? etiquetaLote(caso) : undefined
})
const lotesVisibles = computed(() => lotes.value.filter(lote => {
  const cuerpos = lote.cuerpos ?? []
  return !cuerpos.length || (Number(lote.cantidad) > cuerpos.length)
    || !cuerpos.every(cuerpo => {
      const caso = casoDeCuerpo(cuerpo)
      return normalizar(cuerpo.estado) === 'RECHAZADA' || Boolean(caso && (estado(caso) === 'ENTREGADO' || estadosRechazados.has(estado(caso))))
    })
}))
function textoCaso(caso: Caso) {
  const moto = caso.motocicleta
  return [caso.cod, caso.nombre_solicitante, caso.estado, etiquetaLote(caso), caso.venta?.cod, caso.venta?.cliente?.identidad,
    moto?.placa, moto?.chasis, moto?.motor, moto?.remision_articulo?.articulo?.modelo,
    moto?.remision_articulo?.articulo?.marca?.nombre]
}
const rechazados = computed(() => casos.value.filter(caso => estadosRechazados.has(estado(caso))))
const rechazadosVisibles = computed(() => {
  const q = normalizar(buscarRechazados.value)
  return rechazados.value.filter(caso => !q || normalizar(textoCaso(caso).join(' ')).includes(q))
})
const totalActivos = computed(() => new Set(casos.value
  .filter(caso => estado(caso) !== 'ENTREGADO' && !estadosRechazados.has(estado(caso)))
  .map(caso => String(caso.id))).size)
const columnas = computed(() => {
  const q = normalizar(buscar.value)
  return etapas.map(etapa => {
    const items = casos.value.filter(caso => (etapa.estados as readonly string[]).includes(estado(caso))
      && (!piso.value || caso.venta?.sucursal?.nombre === piso.value)
      && (!q || normalizar(textoCaso(caso).join(' ')).includes(q)))
    return { ...etapa, items, total: items.length }
  })
})
const columnasPorId = computed(() => new Map<string, (typeof columnas.value)[number]>(
  columnas.value.map(columna => [columna.id, columna]),
))
const gruposConColumnas = computed(() => grupos.map(grupo => {
  const columnas = grupo.columnas.flatMap(id => {
    const columna = columnasPorId.value.get(id)
    return columna ? [columna] : []
  })
  return { ...grupo, columnas, total: columnas.reduce((total, columna) => total + columna.total, 0) }
}))
const columnasVisibles = computed(() => gruposConColumnas.value.find(grupo => grupo.id === grupoActivo.value)?.columnas ?? [])

const lotesFiltrados = computed(() => {
  const q = normalizar(buscarLotes.value)
  return lotesVisibles.value.filter(lote => !q || normalizar([
      lote.cod, lote.nombre, lote.estado_lote, ...(lote.cuerpos ?? []).flatMap(cuerpo => {
        const caso = casoDeCuerpo(cuerpo)
        return caso ? textoCaso(caso) : []
      }),
    ].join(' ')).includes(q))
})
const elegibles = computed(() => new Set(casos.value.filter(c => estado(c) === 'TRASPASO RECIBIDO' && !lotesPorCaso.value.actuales.has(String(c.id))).map(c => String(c.id))))

async function cargar() {
  if (carga.value && cargandoPeticion) return
  cargandoPeticion = true
  carga.value = true
  const [resultadoCasos, resultadoLotes] = await Promise.allSettled([api.getDataTraspasos(), api.getDataLotesTraspasos()])
  const problemas: string[] = []
  if (resultadoCasos.status === 'fulfilled') {
    const datos = resultadoCasos.value as { traspasos?: Caso[]; data?: { traspasos?: Caso[] } }
    const lista = datos.traspasos ?? datos.data?.traspasos
    if (Array.isArray(lista)) casos.value = lista
    else problemas.push('traspasos')
  } else problemas.push('traspasos')
  if (resultadoLotes.status === 'fulfilled' && resultadoLotes.value?.ok !== false && Array.isArray(resultadoLotes.value?.lotes)) {
    lotes.value = resultadoLotes.value.lotes
    lotesCargados.value = true
    seleccion.value = seleccion.value.filter(id => elegibles.value.has(id))
  } else {
    lotesCargados.value = false
    problemas.push('lotes')
  }
  error.value = problemas.length ? 'No fue posible actualizar: ' + problemas.join(' y ') + '.' : ''
  carga.value = false
  cargandoPeticion = false
}
let cargandoPeticion = false
onMounted(cargar)

function abrirCaso(caso: { uuid: string; cod: string }) {
  if (!caso.uuid) return
  loteAnterior.value = detalle.value?.tipo === 'lote' && drawer.value ? { ...detalle.value, tipo: 'lote' } : null
  detalle.value = { tipo: 'caso', id: caso.uuid, titulo: caso.cod }
  drawer.value = true
}

function abrirLote(lote: Lote) {
  if (!lote.id) return
  loteAnterior.value = null
  detalle.value = { tipo: 'lote', id: String(lote.id), titulo: lote.nombre || lote.cod || 'Lote de traspasos' }
  drawer.value = true
}

function actualizarCaso(nuevoEstado?: string) {
  if (nuevoEstado === 'ENTREGADO') {
    const caso = casos.value.find(c => c.uuid === detalle.value?.id)
    if (caso) caso.estado = ProcesoTraspasoEstadosEnum.ENTREGADO
    if (loteAnterior.value) {
      detalle.value = loteAnterior.value
      loteAnterior.value = null
    } else drawer.value = false
  }
  void cargar()
}

function elegir(caso: Caso, activo: boolean | null) {
  const id = String(caso.id)
  seleccion.value = activo ? [...new Set([...seleccion.value, id])] : seleccion.value.filter(valor => valor !== id)
}

async function crearLote() {
  if (creando.value || !lotesCargados.value || carga.value) return
  const ids = seleccion.value.filter(id => elegibles.value.has(id))
  if (!ids.length) return
  creando.value = true
  try {
    const resultado = await api.crearLoteTraspasos({ traspasos: ids, comentario: comentario.value.trim() })
    if (!resultado?.ok) return
    seleccion.value = []
    comentario.value = ''
    mostrarCrear.value = false
    mostrarLotes.value = true
    await cargar()
    const lote = resultado.lote
    if (lote?.id) abrirLote(lote)
  } finally {
    creando.value = false
  }
}

const cantidad = (lote: Lote) => lote.cantidad ?? lote.cuerpos?.length ?? 0
const fecha = (valor?: string) => valor?.match(/^(\d{4})-(\d{2})-(\d{2})/)?.slice(1).reverse().join('/') ?? ''
</script>

<template>
  <main class="traspasos-board">
    <header class="board-header">
      <div>
        <h1>Traspasos</h1>
        <div class="board-summary">
          <v-btn to="/surtilainez/microservicios/traspasos/nuevo" variant="flat" color="primary" prepend-icon="mdi-plus" size="small">Nuevo traspaso</v-btn>
          <p aria-live="polite">{{ totalActivos }} {{ totalActivos === 1 ? 'traspaso activo' : 'traspasos activos' }}</p>
          <v-btn variant="tonal" color="primary" prepend-icon="mdi-package-variant-closed" size="small"
            @click="mostrarLotes = true">Lotes creados ({{ lotesVisibles.length }})</v-btn>
          <v-btn variant="tonal" color="error" prepend-icon="mdi-alert-circle-outline" size="small"
            @click="mostrarRechazados = true">Rechazados ({{ rechazados.length }})</v-btn>
        </div>
      </div>
      <div class="board-controls">
        <v-text-field v-model="buscar" label="Buscar casos o código de lote" prepend-inner-icon="mdi-magnify"
          variant="outlined" density="compact" hide-details clearable />
        <v-select v-model="piso" :items="pisos" label="Piso de venta" variant="outlined" density="compact" hide-details clearable />
        <v-btn variant="tonal" color="primary" prepend-icon="mdi-refresh" :loading="carga" @click="cargar">Actualizar</v-btn>
      </div>
    </header>
    <v-alert v-if="error" type="warning" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-progress-linear v-if="carga" indeterminate color="primary" aria-label="Actualizando tablero" />
    <v-tabs v-model="grupoActivo" class="board-tabs" color="primary" aria-label="Grupos del flujo de traspasos">
      <v-tab v-for="grupo in gruposConColumnas" :key="grupo.id" :value="grupo.id" :prepend-icon="grupo.icono">
        {{ grupo.titulo }}
        <span class="tab-cuenta">{{ grupo.total }}</span>
      </v-tab>
    </v-tabs>

    <div class="board-columns">
      <section v-for="columna in columnasVisibles" :id="'etapa-' + columna.id" :key="columna.id"
          class="board-column"
          :style="{ '--etapa-color': columna.color }">
        <header class="column-heading">
          <v-icon :icon="columna.icono" size="19" />
          <h2>{{ columna.titulo }}</h2>
          <span class="total-columna">{{ columna.total }}</span>
        </header>

        <div v-if="columna.id === 'listos' && lotesCargados" class="lote-draft">
          <div><strong>Lote nuevo</strong><p>{{ seleccion.length }} {{ seleccion.length === 1 ? 'traspaso seleccionado' : 'traspasos seleccionados' }}</p></div>
          <v-btn size="small" variant="tonal" color="primary" :disabled="!seleccion.length || carga" @click="mostrarCrear = true">Crear lote</v-btn>
        </div>
        <p v-if="!columna.total && !carga" class="sin-casos">
          {{ !lotesCargados && columna.id === 'listos' ? 'Pendiente de cargar lotes' : 'Sin casos en esta etapa' }}
        </p>
        <ul class="column-items">
          <li v-for="caso in columna.items.slice(0, limite[columna.id] ?? 12)" :key="caso.id" class="case-card">
            <button type="button" class="card-link" @click="abrirCaso(caso)">
              <span class="card-code">{{ caso.cod }}</span>
              <strong>{{ caso.nombre_solicitante }}</strong>
              <span>{{ [caso.motocicleta?.remision_articulo?.articulo?.modelo, caso.motocicleta?.placa].filter(Boolean).join(' · ') }}</span>
              <span v-if="etiquetaLote(caso)" class="card-lote">{{ etiquetaLote(caso) }}</span>
              <span v-if="fecha(caso.updated_at ?? caso.created_at)" class="card-date">{{ fecha(caso.updated_at ?? caso.created_at) }}</span>
            </button>
            <v-checkbox v-if="columna.id === 'listos' && lotesCargados && elegibles.has(String(caso.id))" class="card-selection"
              :model-value="seleccion.includes(String(caso.id))" label="Selecciona"
              :aria-label="'Selecciona ' + caso.cod + ' para el lote'" color="primary" density="compact" hide-details
              @update:model-value="elegir(caso, $event)" />
          </li>

        </ul>
        <v-btn v-if="columna.total > (limite[columna.id] ?? 12)" class="mt-2" block size="small" variant="text"
          @click="limite[columna.id] = (limite[columna.id] ?? 12) + 12">Mostrar más</v-btn>
      </section>
    </div>

    <v-dialog v-model="mostrarLotes" scrollable transition="slide-x-reverse-transition"
      content-class="sac-traspasos-drawer" width="min(100%, 560px)" aria-label="Lotes creados">
      <v-card rounded="0">
        <v-card-title class="drawer-header">
          <span>Lotes creados ({{ lotesVisibles.length }})</span>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar lotes" @click="mostrarLotes = false" />
        </v-card-title>
        <v-divider />
        <v-card-text>
          <v-text-field v-model="buscarLotes" label="Buscar lote o expediente" prepend-inner-icon="mdi-magnify"
            variant="outlined" density="compact" hide-details clearable class="mb-3" />
          <p v-if="!lotesFiltrados.length" class="sin-casos">{{ !lotesCargados ? 'Pendiente de cargar lotes' : 'Sin lotes para mostrar' }}</p>
          <ul v-else class="column-items">
            <li v-for="lote in lotesFiltrados" :key="lote.id" class="case-card">
            <button type="button" class="card-link" @click="abrirLote(lote)">
              <span class="card-code">{{ lote.cod }}</span>
              <strong v-if="lote.nombre && lote.nombre !== lote.cod">{{ lote.nombre }}</strong>
              <span>{{ cantidad(lote) }} {{ cantidad(lote) === 1 ? 'traspaso' : 'traspasos' }}</span>
              <span class="card-date">{{ [lote.estado_lote, fecha(lote.created_at)].filter(Boolean).join(' · ') }}</span>
            </button>
          </li>
          </ul>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="mostrarRechazados" max-width="580" scrollable aria-label="Traspasos rechazados">
      <v-card>
        <v-card-title class="drawer-header">
          <span>Traspasos rechazados</span>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar rechazados" @click="mostrarRechazados = false" />
        </v-card-title>
        <v-divider />
        <v-card-text>
          <v-text-field v-model="buscarRechazados" label="Buscar rechazados" prepend-inner-icon="mdi-magnify"
            variant="outlined" density="compact" hide-details clearable class="mb-3" />
          <p v-if="!rechazadosVisibles.length" class="sin-casos">Sin traspasos rechazados para mostrar</p>
          <ul v-else class="column-items">
            <li v-for="caso in rechazadosVisibles" :key="caso.id" class="case-card">
              <button type="button" class="card-link" @click="abrirCaso(caso)">
                <span class="card-code">{{ caso.cod }}</span>
                <strong>{{ caso.nombre_solicitante }}</strong>
                <span class="card-date">{{ caso.estado }}</span>
                <span v-if="etiquetaLote(caso)" class="card-lote">{{ etiquetaLote(caso) }}</span>
              </button>
            </li>
          </ul>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="drawer" scrollable transition="slide-x-reverse-transition" content-class="sac-traspasos-drawer"
      width="min(100%, 1000px)" aria-label="Detalle de traspaso o lote" @after-leave="!drawer && (detalle = null)">
      <v-card rounded="0">
        <v-card-title class="drawer-header">
          <v-btn v-if="loteAnterior" icon="mdi-arrow-left" variant="text" aria-label="Volver al lote"
            @click="detalle = loteAnterior; loteAnterior = null" />
          <div>
            <span>{{ detalle?.tipo === 'lote' ? 'Lote' : 'Expediente' }} · {{ detalle?.titulo }}</span>
            <div v-if="detalle?.tipo === 'caso' && loteDelDetalle" class="card-lote">{{ loteDelDetalle }}</div>
          </div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar detalle" @click="drawer = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="drawer-body">
          <TraspasoDetalle v-if="detalle?.tipo === 'caso'" :id="detalle.id" :key="detalle.id" integrado @actualizado="actualizarCaso" />
          <TraspasoLoteDetalle v-else-if="detalle" :id="detalle.id" :key="detalle.id" integrado @abrir-caso="abrirCaso" @actualizado="cargar" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="mostrarCrear" max-width="500" :persistent="creando">
      <v-card title="Crear lote de traspasos">
        <v-card-text>
          <p class="mb-3">{{ seleccion.length }} traspasos seleccionados. El sistema asignará el código del lote al guardarlo.</p>
          <v-textarea v-model="comentario" label="Comentario (opcional)" rows="2" variant="outlined" hide-details />
        </v-card-text>
        <v-card-actions>
          <v-btn variant="text" :disabled="creando" @click="mostrarCrear = false">Cancelar</v-btn>
          <v-spacer />
          <v-btn color="primary" variant="flat" :loading="creando" :disabled="!seleccion.length" @click="crearLote">Crear lote</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </main>
</template>

<style scoped>
.traspasos-board { padding: clamp(10px, 1.8vw, 26px); width: 100%; min-width: 0; --borde: rgba(var(--v-theme-on-surface), .12); }
.board-header { display: flex; justify-content: space-between; align-items: end; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.board-header h1 { font-size: clamp(1.5rem, 3vw, 2.1rem); line-height: 1.15; }
.board-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 8px; }
.board-summary p { font-weight: 650; color: rgba(var(--v-theme-on-surface), .8); }
.board-controls { display: grid; grid-template-columns: minmax(0, 1fr) minmax(120px, .7fr) auto; gap: 8px; align-items: center; width: min(100%, 740px); }
.board-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 14px; align-items: start; padding-top: 14px; }
.board-tabs { border-bottom: 1px solid var(--borde); }
.board-tabs :deep(.v-tab) { text-transform: none; letter-spacing: 0; padding-inline: 16px; }
.tab-cuenta { margin-inline-start: 8px; padding-inline: 8px; border-radius: 999px; background: rgba(var(--v-theme-primary), .1); font-size: .75rem; font-weight: 650; }
.board-column { background: rgba(var(--v-theme-on-surface), .027); border: 1px solid var(--borde); border-top: 3px solid var(--etapa-color); border-radius: 12px; padding: 10px; min-height: 145px; min-width: 0; max-height: max(320px, calc(100dvh - 190px)); overflow-y: auto; }
.column-heading { display: flex; align-items: center; gap: 7px; margin-bottom: 12px; }
.column-heading h2 { font-size: .91rem; flex: 1; }
.column-heading :deep(.v-icon) { color: var(--etapa-color); }
.total-columna { border-radius: 8px; background: rgba(var(--v-theme-on-surface), .08); padding: 2px 7px; font-size: .78rem; font-weight: 650; }
.column-items { list-style: none; padding: 0; display: grid; gap: 8px; }
.case-card { display: grid; --etapa-color-fallback: rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); border: 1px solid var(--borde); border-radius: 9px; min-width: 0; }
.case-card:hover { border-color: var(--etapa-color, var(--etapa-color-fallback)); }
.card-selection { border-top: 1px solid rgba(var(--v-theme-on-surface), .12); padding-inline: 5px; }
.card-link { min-width: 0; text-align: left; padding: 10px; display: grid; gap: 3px; overflow-wrap: anywhere; font-size: .82rem; }
.card-link:focus-visible { outline: 2px solid var(--etapa-color, var(--etapa-color-fallback)); outline-offset: 1px; border-radius: 8px; }
.card-lote { color: rgb(var(--v-theme-primary)); font-size: .75rem; font-weight: 650; }
.card-code { color: rgb(var(--v-theme-primary)); font-weight: 700; font-size: .76rem; }
.card-date, .sin-casos, .lote-draft p { color: rgba(var(--v-theme-on-surface), .68); font-size: .75rem; }
.sin-casos { border: 1px dashed var(--borde); border-radius: 8px; padding: 12px; text-align: center; }
.lote-draft { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; padding: 9px; margin-bottom: 9px; border: 1px dashed var(--borde); border-radius: 8px; font-size: .83rem; }
.drawer-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; white-space: normal; overflow-wrap: anywhere; }
.drawer-body { padding: 10px !important; }
:global(.v-dialog > .v-overlay__content.sac-traspasos-drawer) { right: 0; top: 0; bottom: 0; max-width: 100%; max-height: 100%; margin: 0; }
:global(.v-dialog > .v-overlay__content.sac-traspasos-drawer > .v-card) { height: 100%; max-height: 100%; }
@media (max-width: 650px) {
  .board-header { align-items: start; }
  .board-controls { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .board-controls > :first-child { grid-column: 1 / -1; }
  .board-columns { grid-template-columns: 1fr; }
  .board-column { max-height: none; }
}
</style>
