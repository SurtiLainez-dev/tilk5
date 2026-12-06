<template>
  <section class="revision-cajas">
    <NuxtLink to="/apps/auditoria" class="text-primary text-decoration-none">‹ Auditoría</NuxtLink>
    <header class="d-flex flex-wrap align-center justify-space-between ga-3 my-4">
      <div>
        <h1 class="text-h5 font-weight-bold">{{ vistaRevisados ? 'Cierres revisados' : 'Revisión de cierres de caja general' }}</h1>
        <p class="text-medium-emphasis">{{ vistaRevisados ? 'Cierres de todas las sucursales por fecha' : 'Cierres pendientes de revisión' }}</p>
      </div>
      <v-btn v-if="!vistaRevisados" variant="tonal" prepend-icon="mdi-refresh" :loading="cargando" @click="listar()">Actualizar</v-btn>
    </header>
    <v-card v-if="vistaRevisados" variant="outlined" rounded="lg" class="mb-4 pa-4">
      <v-form @submit.prevent="consultar">
        <v-row dense align="start">
          <v-col cols="12" sm="4" md="3">
            <v-text-field v-model="anio" label="Año" inputmode="numeric" maxlength="4" clearable
              density="compact" variant="outlined" hide-details />
          </v-col>
          <v-col cols="6" sm="4" md="3">
            <v-select v-model="mes" :items="meses" label="Mes" density="compact" variant="outlined" hide-details />
          </v-col>
          <v-col cols="6" sm="4" md="3">
            <v-select v-model="dia" :items="dias" label="Día" density="compact" variant="outlined" hide-details />
          </v-col>
          <v-col cols="12" md="3">
            <v-btn type="submit" color="primary" prepend-icon="mdi-magnify" :loading="cargando" block>Consultar</v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card>
    <v-alert v-if="errorLista" type="error" variant="tonal" class="mb-3">{{ errorLista }}</v-alert>
    <v-alert v-if="aviso" type="success" variant="tonal" class="mb-3" closable @click:close="aviso = ''">{{ aviso }}</v-alert>
    <v-card variant="outlined" rounded="lg">
      <v-text-field v-if="!vistaRevisados || cierres.length" v-model="buscar" label="Buscar por caja, fecha, sucursal o usuario"
        prepend-inner-icon="mdi-magnify" clearable hide-details density="compact" variant="outlined" class="ma-4" />
      <v-progress-linear v-if="cargando" indeterminate color="primary" />
      <v-list v-if="resultados.length" class="lista-cierres" :aria-label="vistaRevisados ? 'Cierres revisados' : 'Cierres pendientes'">
        <template v-for="(cierre, indice) in visibles" :key="cierre.id">
          <v-divider v-if="indice" />
          <v-list-item class="cierre-item" link @click="abrir(cierre.id)">
            <div class="cierre-fila">
              <div class="cierre-identidad">
                <div class="cierre-codigo">
                  <v-icon icon="mdi-cash-register" size="small" color="primary" />
                  <strong>{{ cierre.caja_codigo }}</strong>
                </div>
                <p>{{ cierre.sucursal || 'Sin sucursal' }}</p>
                <p class="text-body-2 text-medium-emphasis">
                  <time :datetime="cierre.fecha">{{ cierre.fecha }}</time> · {{ cierre.usuario || 'Usuario no disponible' }}
                </p>
              </div>
              <dl class="cierre-importes">
                <div v-for="dato in importesLista" :key="dato.key">
                  <dt>{{ dato.label }}</dt>
                  <dd>{{ moneda(cierre[dato.key]) }}</dd>
                </div>
              </dl>
              <div class="cierre-estado">
                <v-chip :color="cierre.liquidado ? 'success' : 'warning'" size="small" variant="tonal">
                  {{ cierre.liquidado ? 'Liquidado' : 'Por liquidar' }}
                </v-chip>
                <span class="cierre-revisar text-primary">{{ vistaRevisados ? 'Ver detalle' : 'Revisar' }} <v-icon icon="mdi-chevron-right" size="small" /></span>
              </div>
            </div>
          </v-list-item>
        </template>
      </v-list>
      <p v-else-if="!cargando && !errorLista" class="pa-4 text-medium-emphasis">
        {{ sinResultados }}
      </p>
      <div v-if="resultados.length" class="paginacion-cierres">
        <span class="text-body-2 text-medium-emphasis">{{ resultados.length }} cierres</span>
        <v-pagination v-if="paginas > 1" v-model="pagina" :length="paginas" :total-visible="3" density="compact"
          aria-label="Páginas de cierres" />
      </div>
    </v-card>

    <v-dialog v-model="drawer" scrollable :persistent="!!guardando" transition="slide-x-reverse-transition"
      content-class="auditoria-caja-drawer" aria-label="Detalle del cierre">
      <v-card rounded="0" class="h-100">
        <v-card-title class="d-flex align-center justify-space-between ga-3 py-3">
          <div class="drawer-titulo">
            <h2 class="text-h6">Cierre de caja {{ detalle?.caja_codigo || '' }}</h2>
            <p v-if="detalle" class="text-body-2 text-medium-emphasis">{{ detalle.fecha }} · {{ detalle.sucursal || 'Sin sucursal' }} · {{ detalle.usuario || 'Usuario no disponible' }}</p>
          </div>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar detalle" :disabled="!!guardando" @click="drawer = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="drawer-cuerpo">
          <v-progress-linear v-if="cargandoDetalle" indeterminate color="primary" />
          <v-alert v-if="errorDetalle" type="error" variant="tonal" class="mb-4">{{ errorDetalle }}</v-alert>
          <template v-if="detalle">
            <div class="d-flex align-center flex-wrap ga-2 mb-4">
              <v-chip :color="detalle.liquidado ? 'success' : 'warning'" variant="tonal">
                {{ detalle.liquidado ? 'Liquidado' : 'Pendiente de liquidar' }}
              </v-chip>
              <v-chip v-if="detalle.revisado" color="success" variant="tonal">Revisado</v-chip>
              <v-btn v-if="detalle.tiene_documento" prepend-icon="mdi-file-pdf-box" variant="tonal"
                size="small" @click="verArchivo('Cierre firmado')">Cierre firmado</v-btn>
            </div>
            <dl class="totales">
              <div v-for="dato in totales" :key="dato.key">
                <dt>{{ dato.label }}</dt>
                <dd>{{ moneda(detalle[dato.key]) }}</dd>
              </div>
            </dl>
            <p v-if="detalle.observacion" class="mt-3"><strong>Observación de Caja</strong> · {{ detalle.observacion }}</p>
            <p v-if="detalle.comentario_revision" class="mt-3"><strong>Comentario de cierre</strong> · {{ detalle.comentario_revision }}</p>
            <section v-if="resumenPagos.length" class="mt-4" aria-labelledby="resumen-formas-pago">
              <h3 id="resumen-formas-pago" class="text-subtitle-1 font-weight-bold mb-2">Resumen por forma de pago</h3>
              <ul class="resumen-lista">
                <li v-for="(fila, indice) in resumenPagos" :key="indice" class="resumen-fila">
                  <span>{{ fila.nombre || fila.forma_pago || 'Forma de pago sin nombre' }}</span>
                  <strong class="resumen-importe">{{ moneda(fila.total) }}</strong>
                </li>
              </ul>
              <dl class="totales-resumen">
                <div><dt>Total por formas de pago</dt><dd>{{ moneda(totalResumenPagos) }}</dd></div>
              </dl>
            </section>
            <v-expansion-panels v-if="resumenMovimientos.length" variant="accordion" class="mt-4">
              <v-expansion-panel title="Resúmenes registrados">
                <v-expansion-panel-text>
                  <section aria-labelledby="resumen-movimientos">
                    <h3 id="resumen-movimientos" class="text-subtitle-1 font-weight-bold mb-2">Movimientos registrados</h3>
                    <ul class="resumen-lista">
                      <li v-for="(fila, indice) in resumenMovimientos" :key="indice" class="resumen-fila">
                        <div>
                          <strong>{{ fila.detalle || 'Movimiento' }}</strong>
                          <div v-if="fila.hora || fila.forma_pago" class="text-body-2 text-medium-emphasis">
                            {{ [fila.hora, fila.forma_pago].filter(Boolean).join(' · ') }}
                          </div>
                          <div v-if="fila.saldoA != null || fila.saldoNuevo != null" class="text-caption text-medium-emphasis">
                            <span v-if="fila.saldoA != null">Saldo anterior {{ moneda(fila.saldoA) }}</span>
                            <span v-if="fila.saldoNuevo != null"> · Saldo nuevo {{ moneda(fila.saldoNuevo) }}</span>
                          </div>
                        </div>
                        <div class="resumen-importe">
                          <small v-if="fila.tipo != null" class="text-medium-emphasis">{{ Number(fila.tipo) === 1 ? 'Egreso' : 'Ingreso' }}</small>
                          <strong>{{ moneda(fila.total) }}</strong>
                        </div>
                      </li>
                    </ul>
                    <dl class="totales-resumen">
                      <div><dt>Ingresos</dt><dd>{{ moneda(totalesResumen.ingresos) }}</dd></div>
                      <div><dt>Egresos</dt><dd>{{ moneda(totalesResumen.egresos) }}</dd></div>
                      <div><dt>Total neto</dt><dd>{{ moneda(totalesResumen.ingresos - totalesResumen.egresos) }}</dd></div>
                    </dl>
                  </section>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>

            <section class="mt-6" aria-labelledby="movimientos-titulo">
              <div class="d-flex align-center flex-wrap justify-space-between ga-2 mb-3">
                <div>
                  <h3 id="movimientos-titulo" class="text-subtitle-1 font-weight-bold">Historial de movimientos</h3>
                  <p class="text-body-2 text-medium-emphasis">{{ revisados }} de {{ detalle.movimientos.length }} revisados · {{ pendientesObligatorios }} obligatorios pendientes</p>
                </div>
                <v-btn v-if="!vistaRevisados && !detalle.revisado" variant="tonal" color="primary" :disabled="!puedeGuardar || !!guardando"
                  :loading="guardando === 'movimientos'" @click="guardarMovimientos">Guardar selección</v-btn>
              </div>
              <p v-if="!detalle.movimientos.length" class="text-medium-emphasis">No hay movimientos asociados.</p>
              <template v-for="grupo in gruposMovimientos" :key="grupo.titulo">
                <h4 v-if="vistaRevisados" class="text-subtitle-2 font-weight-bold my-3">
                  {{ grupo.titulo }} · {{ grupo.movimientos.length }}
                </h4>
                <article v-for="movimiento in grupo.movimientos" :key="movimiento.id" class="movimiento mb-2">
                    <div class="movimiento-fila" :class="{ 'movimiento-solo-lectura': vistaRevisados }">
                      <v-checkbox-btn v-if="!vistaRevisados" :model-value="!!movimiento.referencia_revision || movimiento.id in seleccion"
                        :disabled="!!movimiento.referencia_revision || !!detalle.revisado || !!guardando"
                        :aria-label="'Revisar movimiento ' + movimiento.id" density="compact"
                        @update:model-value="marcar(movimiento, $event)" />
                      <div class="flex-grow-1 movimiento-info">
                        <strong>{{ nombreMovimiento(movimiento) }}</strong>
                        <div class="text-body-2 text-medium-emphasis">{{ movimiento.fecha }} · #{{ movimiento.id }}{{ movimiento.forma_pago ? ' · ' + movimiento.forma_pago : '' }}</div>
                        <div v-if="referencia(movimiento)" class="text-body-2">{{ referencia(movimiento) }}</div>
                        <div v-if="movimiento.factura || movimiento.recibo" class="d-flex flex-wrap ga-2 mt-2">
                          <v-chip v-if="movimiento.tipo_venta" size="small" color="primary" variant="tonal">{{ movimiento.tipo_venta }}</v-chip>
                          <span v-if="movimiento.cliente" class="text-body-2">Cliente · {{ movimiento.cliente }}</span>
                          <span v-if="movimiento.usuario" class="text-body-2">Usuario · {{ movimiento.usuario }}</span>
                          <span v-if="movimiento.total_documento != null" class="text-body-2">Total original · {{ moneda(movimiento.total_documento) }}</span>
                          <span v-if="movimiento.saldo_anterior != null" class="text-body-2">Saldo anterior · {{ moneda(movimiento.saldo_anterior) }}</span>
                          <span v-if="movimiento.saldo_nuevo != null" class="text-body-2">Saldo nuevo · {{ moneda(movimiento.saldo_nuevo) }}</span>
                          <span v-if="Number(movimiento.capital) > 0" class="text-body-2">Capital · {{ moneda(movimiento.capital) }}</span>
                          <span v-if="Number(movimiento.interes) > 0" class="text-body-2">Interés · {{ moneda(movimiento.interes) }}</span>
                          <span v-if="Number(movimiento.mora) > 0" class="text-body-2">Mora · {{ moneda(movimiento.mora) }}</span>
                        </div>
                        <div v-if="movimiento.observacion" class="text-body-2">{{ movimiento.observacion }}</div>
                      </div>
                      <div class="movimiento-monto text-right">
                        <small class="text-medium-emphasis d-block">En historial</small>
                        <strong>{{ moneda(movimiento.monto) }}</strong>
                      </div>
                    </div>
                    <div class="d-flex flex-wrap ga-1">
                      <v-btn v-if="movimiento.recibo" variant="text" size="small" color="primary"
                        prepend-icon="mdi-receipt-text-outline" @click="verPdf('recibo', movimiento.recibo)">Ver recibo</v-btn>
                      <v-btn v-if="movimiento.factura" variant="text" size="small" color="primary"
                        prepend-icon="mdi-file-pdf-box" @click="verPdf('factura', movimiento.factura)">Ver factura</v-btn>
                      <v-btn v-if="movimiento.tiene_factura_archivo" variant="text" size="small" color="primary"
                        @click="verArchivo('Archivo de factura', movimiento.id, 'factura')">Archivo de factura</v-btn>
                      <v-btn v-if="movimiento.tiene_archivo" variant="text" size="small" color="primary"
                        prepend-icon="mdi-paperclip" @click="verArchivo('Comprobante de egreso', movimiento.id)">Ver comprobante</v-btn>
                    </div>
                    <v-text-field v-if="movimiento.id in seleccion && !movimiento.referencia_revision"
                      v-model="seleccion[movimiento.id]" label="Referencia u observación de revisión"
                      maxlength="200" counter density="compact" variant="outlined" class="mt-2" :disabled="!!guardando" />
                    <p v-if="movimiento.referencia_revision" class="text-body-2 mt-2">
                      <v-icon icon="mdi-check-circle-outline" color="success" size="small" />
                      {{ movimiento.referencia_revision }}
                    </p>
                </article>
              </template>
            </section>

            <section class="mt-6" aria-labelledby="comentarios-titulo">
              <h3 id="comentarios-titulo" class="text-subtitle-1 font-weight-bold mb-3">Comentarios</h3>
              <v-form v-if="!vistaRevisados && !detalle.revisado" @submit.prevent="guardarComentario">
                <v-textarea v-model="comentario" label="Comentario visible para Caja" maxlength="255" counter
                  rows="2" variant="outlined" :disabled="!!guardando" />
                <v-btn type="submit" variant="tonal" color="primary" :disabled="!comentario.trim() || !!guardando"
                  :loading="guardando === 'comentarios'">Agregar comentario</v-btn>
              </v-form>
              <p v-if="!detalle.comentarios.length" class="text-medium-emphasis mt-3">No hay comentarios registrados.</p>
              <article v-for="nota in detalle.comentarios" :key="nota.id" class="movimiento mt-3">
                <div class="d-flex flex-wrap align-center ga-2 text-body-2">
                  <strong>{{ nota.usuario || 'Usuario no disponible' }}</strong>
                  <span class="text-medium-emphasis">{{ fechaHora(nota.created_at) }}</span>
                  <v-chip v-if="!Number(nota.visible)" size="x-small">Interno</v-chip>
                  <v-chip v-if="Number(nota.falta_grave)" size="x-small" color="error">Falta grave</v-chip>
                </div>
                <p class="mt-1">{{ nota.comentario }}</p>
              </article>
            </section>

            <v-form v-if="!vistaRevisados && !detalle.revisado && todosRevisados && !haySeleccion" class="mt-6" @submit.prevent="finalizar">
              <h3 class="text-subtitle-1 font-weight-bold mb-3">Finalizar revisión</h3>
              <v-textarea v-model="comentarioFinal" label="Comentario de cierre" maxlength="255" counter
                rows="2" variant="outlined" :disabled="!!guardando" />
              <v-btn type="submit" color="success" :disabled="!comentarioFinal.trim() || !!guardando"
                :loading="guardando === 'finalizar'">Marcar cierre como revisado</v-btn>
            </v-form>
            <v-alert v-if="errorAccion" type="error" variant="tonal" class="mt-4">{{ errorAccion }}</v-alert>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-dialog v-model="visorAbierto" max-width="1060" aria-label="Visor de comprobantes">
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between ga-2">
          <span>{{ tituloDocumento }}</span>
          <div class="d-flex align-center ga-2">
            <v-btn v-if="urlDocumento" :href="urlDocumento" target="_blank" rel="noopener noreferrer"
              icon="mdi-open-in-new" variant="text" aria-label="Abrir en otra pestaña" />
            <v-btn icon="mdi-close" variant="text" aria-label="Cerrar comprobante" @click="visorAbierto = false" />
          </div>
        </v-card-title>
        <v-progress-linear v-if="cargandoDocumento" indeterminate color="primary" />
        <v-alert v-if="errorDocumento" type="error" variant="tonal" class="ma-4">{{ errorDocumento }}</v-alert>
        <iframe v-if="urlDocumento" :src="urlDocumento" :title="tituloDocumento"
          class="visor-documento" referrerpolicy="no-referrer" />
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import axios from 'axios'

type Importe = number | string
interface Cierre {
  id: string
  fecha: string
  caja_codigo: string
  sucursal: string | null
  usuario: string | null
  total: Importe
  ingreso: Importe
  egreso: Importe
  total_acumulado: Importe
  total_acumulado_h: Importe
  liquidado: boolean
}
interface Movimiento {
  id: string
  fecha: string
  tipo_documento: number
  egreso: boolean
  deposito_historico: boolean
  monto: Importe
  forma_pago: string | null
  referencia: string
  observacion: string | null
  recibo: string | null
  factura: string | null
  obligatorio: boolean
  cliente?: string | null
  usuario?: string | null
  tipo_venta?: string | null
  total_documento?: Importe
  saldo_anterior?: Importe
  saldo_nuevo?: Importe
  capital: Importe
  interes: Importe
  mora: Importe
  referencia_revision: string | null
  tiene_archivo: boolean
  tiene_factura_archivo: boolean
}
interface Detalle extends Cierre {
  efectivo: Importe
  efectivo_declarado: Importe
  descuadre: Importe
  revisado: number | null
  observacion: string | null
  comentario_revision: string | null
  tiene_documento: boolean
  resumen: unknown
  resumen_fp: unknown
  comentarios: { id: string; usuario: string | null; comentario: string; created_at: string | null; visible: number; falta_grave: number }[]
  movimientos: Movimiento[]
}

const { $api2 } = useNuxtApp()
const route = useRoute()
const vistaRevisados = computed(() => route.query.vista === 'revisados')
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Tegucigalpa', dateStyle: 'short' })
  .format(new Date()).split('-')
const anio = ref<string | null>(hoy[0]!)
const mes = ref(Number(hoy[1]))
const dia = ref(Number(hoy[2]))
const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map((title, index) => ({ title, value: index + 1 }))
const dias = Array.from({ length: 31 }, (_, index) => index + 1)
const fechaConsultada = ref('')
let versionLista = 0
const ruta = '/auditoria/cajas/generales'
const cierres = ref<Cierre[]>([])
const detalle = ref<Detalle | null>(null)
const drawer = ref(false)
const cargando = ref(false)
const cargandoDetalle = ref(false)
const errorLista = ref('')
const errorDetalle = ref('')
const errorAccion = ref('')
const aviso = ref('')
const buscar = ref<string | null>('')
const comentario = ref('')
const comentarioFinal = ref('')
const guardando = ref('')
const seleccion = ref<Record<string, string>>({})
let versionDetalle = 0
const visorAbierto = ref(false)
const tituloDocumento = ref('')
const urlDocumento = ref('')
const errorDocumento = ref('')
const cargandoDocumento = ref(false)
let versionDocumento = 0

watch(visorAbierto, abierto => {
  if (!abierto) {
    ++versionDocumento
    limpiarDocumento()
  }
})

function limpiarDocumento() {

  const urlGuardada = urlDocumento.value
  if (urlGuardada.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(urlGuardada), 60000)
  urlDocumento.value = ''
}
onBeforeUnmount(() => {
  ++versionDocumento
  limpiarDocumento()
})

const importesLista = [
  { key: 'ingreso', label: 'Ingresos' }, { key: 'egreso', label: 'Egresos' },
  { key: 'total', label: 'Total' }, { key: 'total_acumulado', label: 'Saldo' },
] as const
const pagina = ref(1)
const porPagina = 10
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const resultados = computed(() => {
  const termino = normalizar(buscar.value?.trim() || '')
  return cierres.value.filter(cierre => normalizar(
    [cierre.fecha, cierre.caja_codigo, cierre.sucursal, cierre.usuario].join(' '),
  ).includes(termino))
})
const sinResultados = computed(() => {
  if (buscar.value?.trim()) return 'No hay cierres que coincidan con la búsqueda.'
  if (!vistaRevisados.value) return 'No hay cierres pendientes para mostrar.'
  return fechaConsultada.value
    ? 'No hay cierres revisados para ' + fechaConsultada.value + '.'
    : 'Selecciona una fecha y pulsa Consultar.'
})
const paginas = computed(() => Math.ceil(resultados.value.length / porPagina))
const visibles = computed(() => resultados.value.slice((pagina.value - 1) * porPagina, pagina.value * porPagina))
watch(buscar, () => { pagina.value = 1 })
watch(paginas, total => { pagina.value = Math.min(pagina.value, Math.max(total, 1)) })

const totales = [
  { key: 'ingreso', label: 'Ingresos' }, { key: 'egreso', label: 'Egresos' },
  { key: 'total', label: 'Total del cierre' }, { key: 'efectivo', label: 'Efectivo registrado' },
  { key: 'efectivo_declarado', label: 'Efectivo declarado' }, { key: 'descuadre', label: 'Descuadre' },
  { key: 'total_acumulado_h', label: 'Acumulado original' }, { key: 'total_acumulado', label: 'Saldo pendiente' },
] as const

const formatoMoneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const moneda = (valor: Importe) => formatoMoneda.format(Number(valor))
const formatoFecha = new Intl.DateTimeFormat('es-HN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Tegucigalpa' })
const fechaHora = (valor: string | null) => valor && Number.isFinite(Date.parse(valor)) ? formatoFecha.format(new Date(valor)) : ''
interface FilaResumen {
  total: Importe
  tipo?: Importe
  hora?: string
  detalle?: string
  nombre?: string
  forma_pago?: string
  saldoA?: Importe
  saldoNuevo?: Importe
}

function leerResumen(valor: unknown): FilaResumen[] {
  if (typeof valor === 'string') {
    try { valor = JSON.parse(valor) } catch { return [] }
  }
  if (!valor || typeof valor !== 'object') return []
  const filas = Array.isArray(valor) ? valor : 'total' in valor ? [valor] : Object.values(valor)
  return filas.filter((fila): fila is FilaResumen => fila && typeof fila === 'object' &&
    (typeof fila.total === 'number' || typeof fila.total === 'string' && fila.total.trim() !== '') &&
    Number.isFinite(Number(fila.total)))
}

const resumenMovimientos = computed(() => leerResumen(detalle.value?.resumen))
const resumenPagos = computed(() => leerResumen(detalle.value?.resumen_fp))
const centavosResumen = (total: Importe) => Math.round(Number(total) * 100)
const totalesResumen = computed(() => {
  let ingresos = 0
  let egresos = 0
  for (const fila of resumenMovimientos.value) {
    if (Number(fila.tipo) === 1) egresos += Math.abs(centavosResumen(fila.total))
    else ingresos += centavosResumen(fila.total)
  }
  return { ingresos: ingresos / 100, egresos: egresos / 100 }
})
const totalResumenPagos = computed(() => resumenPagos.value.reduce((suma, fila) => suma + centavosResumen(fila.total), 0) / 100)
const revisados = computed(() => detalle.value?.movimientos.filter(item => item.referencia_revision).length ?? 0)
const pendientesObligatorios = computed(() => detalle.value?.movimientos.filter(item =>
  (item.obligatorio ?? (item.egreso || item.tipo_documento === 1)) && !item.referencia_revision,
).length ?? 0)
const todosRevisados = computed(() => !!detalle.value && pendientesObligatorios.value === 0)
const haySeleccion = computed(() => Object.keys(seleccion.value).length > 0)
const puedeGuardar = computed(() => haySeleccion.value && Object.values(seleccion.value).every(texto => texto.trim()))

function nombreMovimiento(item: Movimiento) {
  if (item.deposito_historico) return 'Depósito de otro día'
  if (item.factura) return 'Factura'
  if (item.recibo) return item.tipo_documento === 5 ? 'Recibo de anticipo' : 'Recibo de abono'
  if (item.tipo_documento === 7) return 'Registro de cierre'
  if (item.tipo_documento === 6) return 'Movimiento de caja chica'
  return item.egreso ? 'Egreso' : 'Movimiento de caja'
}

const gruposMovimientos = computed(() => {
  const movimientos = detalle.value?.movimientos ?? []
  if (!vistaRevisados.value) return [{ titulo: '', movimientos }]
  const grupos = new Map<string, Movimiento[]>([
    ['Egresos', []], ['Facturas', []], ['Recibos', []],
  ])
  for (const item of movimientos) {
    const titulo = item.egreso ? 'Egresos' : item.factura ? 'Facturas' : item.recibo ? 'Recibos' : nombreMovimiento(item)
    const grupo = grupos.get(titulo)
    if (grupo) grupo.push(item)
    else grupos.set(titulo, [item])
  }
  return [...grupos].filter(([, items]) => items.length).map(([titulo, items]) => ({ titulo, movimientos: items }))
})

function referencia(item: Movimiento) {
  if (item.factura) return 'Factura ' + item.factura
  if (item.recibo) return 'Recibo ' + item.recibo
  return item.referencia
}

function marcar(item: Movimiento, valor: boolean | null) {
  const siguiente = { ...seleccion.value }
  if (valor) siguiente[item.id] = (referencia(item) || 'Revisado').slice(0, 200)
  else delete siguiente[item.id]
  seleccion.value = siguiente
}

async function mensaje(error: unknown, alternativa: string) {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : alternativa
  let data = error.response?.data
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()) } catch { return alternativa }
  }
  return Array.isArray(data?.message) ? data.message.join(' ') : data?.message || alternativa
}

function consultar() {
  const valor = anio.value?.trim() ?? ''
  const fecha = [valor, String(mes.value).padStart(2, '0'), String(dia.value).padStart(2, '0')].join('-')
  const seleccionada = new Date(fecha + 'T00:00:00Z')
  if (!/^[1-9]\d{3}$/.test(valor) || !Number.isFinite(seleccionada.getTime())
      || seleccionada.toISOString().slice(0, 10) !== fecha) {
    errorLista.value = 'Escribe un año de cuatro dígitos y selecciona una fecha válida.'
    return
  }
  return listar(fecha)
}

async function listar(fecha?: string) {
  const version = ++versionLista
  cargando.value = true
  errorLista.value = ''
  if (fecha) {
    cierres.value = []
    fechaConsultada.value = fecha
    buscar.value = ''
    pagina.value = 1
  }
  try {
    const { data } = await $api2.get<Cierre[]>(fecha ? ruta + '/revisados' : ruta, { params: fecha ? { fecha } : undefined })
    if (version === versionLista) cierres.value = data
  } catch (error) {
    const texto = await mensaje(error, 'No se pudieron cargar los cierres.')
    if (version === versionLista) errorLista.value = texto
  } finally {
    if (version === versionLista) cargando.value = false
  }
}

async function abrir(id: string) {
  const version = ++versionDetalle
  detalle.value = null
  comentario.value = ''
  comentarioFinal.value = ''
  errorDetalle.value = ''
  errorAccion.value = ''
  seleccion.value = {}
  drawer.value = true
  cargandoDetalle.value = true
  try {
    const { data } = await $api2.get<Detalle>(ruta + '/' + id)
    if (version === versionDetalle) detalle.value = data
  } catch (error) {
    const texto = await mensaje(error, 'No se pudo cargar el cierre.')
    if (version === versionDetalle) errorDetalle.value = texto
  } finally {
    if (version === versionDetalle) cargandoDetalle.value = false
  }
}

async function guardar(accion: string, payload: object, aplicado: () => void) {
  const id = detalle.value?.id
  if (vistaRevisados.value || !id || guardando.value) return
  guardando.value = accion
  errorAccion.value = ''
  let guardado = false
  try {
    await $api2.post(ruta + '/' + id + '/' + accion, payload)
    guardado = true
    aplicado()
    if (accion === 'finalizar') {
      cierres.value = cierres.value.filter(cierre => cierre.id !== id)
      drawer.value = false
      aviso.value = 'Cierre marcado como revisado.'
    } else {
      detalle.value = (await $api2.get<Detalle>(ruta + '/' + id)).data
    }
  } catch (error) {
    errorAccion.value = guardado
      ? 'Se guardó el cambio. Vuelve a abrir el cierre para actualizar el detalle.'
      : await mensaje(error, 'No se pudo guardar la revisión.')
  } finally {
    guardando.value = ''
  }
}

function guardarMovimientos() {
  if (!puedeGuardar.value) return
  const movimientos = Object.entries(seleccion.value).map(([id, referencia]) => ({ id, referencia: referencia.trim() }))
  return guardar('movimientos', { movimientos }, () => {
    for (const item of detalle.value?.movimientos ?? []) {
      if (Object.hasOwn(seleccion.value, item.id)) item.referencia_revision = seleccion.value[item.id]!
    }
    seleccion.value = {}
  })
}
function guardarComentario() {
  if (!comentario.value.trim()) return
  return guardar('comentarios', { comentario: comentario.value.trim() }, () => { comentario.value = '' })
}
function finalizar() {
  if (!todosRevisados.value || haySeleccion.value || !comentarioFinal.value.trim()) return
  return guardar('finalizar', { comentario: comentarioFinal.value.trim() }, () => { comentarioFinal.value = '' })
}

async function abrirDocumento(titulo: string, obtenerUrl: () => Promise<string>) {
  const version = ++versionDocumento
  limpiarDocumento()
  tituloDocumento.value = titulo
  errorDocumento.value = ''
  cargandoDocumento.value = true
  visorAbierto.value = true
  try {
    const url = await obtenerUrl()
    if (!url) throw new Error('No se recibió la URL del comprobante.')
    if (version === versionDocumento) urlDocumento.value = url
    else if (url.startsWith('blob:')) URL.revokeObjectURL(url)
  } catch (error) {
    const texto = await mensaje(error, 'No se pudo abrir el documento.')
    if (version === versionDocumento) errorDocumento.value = texto
  } finally {
    if (version === versionDocumento) cargandoDocumento.value = false
  }
}

function verArchivo(titulo: string, movimiento?: string, tipo?: 'factura') {
  if (!detalle.value) return
  const base = ruta + '/' + detalle.value.id
  const url = movimiento ? base + '/movimientos/' + movimiento + '/documento' : base + '/documento'
  return abrirDocumento(titulo, async () => {
    return (await $api2.get<{ url: string }>(url, { params: { tipo } })).data.url
  })
}

function verPdf(tipo: 'recibo' | 'factura', codigo: string) {
  return abrirDocumento(codigo, async () => {
    const { data } = await $api2.get<Blob>('/documentos/' + tipo + '/' + encodeURIComponent(codigo) + '/pdf',
      { responseType: 'blob', timeout: 60000 })
    if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('El servidor no devolvió un PDF válido.')
    return URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
  })
}

function cambiarVista() {
  ++versionLista
  ++versionDetalle
  drawer.value = false
  cierres.value = []
  fechaConsultada.value = ''
  errorLista.value = ''
  aviso.value = ''
  buscar.value = ''
  pagina.value = 1
  cargando.value = false
  if (!vistaRevisados.value) void listar()
}

onMounted(cambiarVista)
watch(vistaRevisados, cambiarVista)
</script>

<style scoped>
.revision-cajas { padding: 12px 0; }
.visor-documento { width: 100%; height: min(76dvh, 900px); border: 0; }
.drawer-titulo { min-width: 0; white-space: normal; }
.totales { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 8px; }
.totales div, .movimiento { border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 10px; padding: 10px 12px; }

.totales dd { font-size: 1rem; font-weight: 700; margin: 3px 0 0; }
.movimiento-info { min-width: 0; overflow-wrap: anywhere; }
.resumen-lista { list-style: none; padding: 0; border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 10px; }
.resumen-fila { display: flex; justify-content: space-between; align-items: start; gap: 12px; padding: 10px 12px; overflow-wrap: anywhere; }
.resumen-fila + .resumen-fila { border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.resumen-importe { text-align: right; white-space: nowrap; }
.resumen-importe small { display: block; }
.totales-resumen { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-top: 10px; }
.totales-resumen dt { font-size: .8rem; }
.totales-resumen dd { font-weight: 700; }
.lista-cierres { padding-block: 0; }
.cierre-item { padding: 14px 16px; }
.cierre-fila { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.45fr) auto; align-items: center; gap: 16px; }
.cierre-identidad, .cierre-importes > div { min-width: 0; overflow-wrap: anywhere; }
.cierre-codigo, .cierre-estado, .paginacion-cierres { display: flex; align-items: center; gap: 8px; }
.cierre-codigo { margin-bottom: 3px; }
.cierre-estado { justify-content: space-between; flex-wrap: wrap; }
.cierre-revisar { white-space: nowrap; font-size: .875rem; }
.cierre-importes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cierre-importes dt, .totales dt { color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity)); font-size: .8rem; }
.cierre-importes dd { margin: 0; font-weight: 600; }
.paginacion-cierres { justify-content: space-between; flex-wrap: wrap; padding: 10px 16px; border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.movimiento-fila { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 8px; }
.movimiento-fila.movimiento-solo-lectura { grid-template-columns: minmax(0, 1fr) auto; }
.movimiento-fila :deep(.v-selection-control) { flex: 0 0 auto; }
.drawer-cuerpo { overflow-wrap: anywhere; }
.visor-documento { display: block; }
@media (max-width: 1040px) {
  .cierre-fila { grid-template-columns: minmax(0, 1fr) auto; gap: 10px; }
  .cierre-importes { grid-column: 1 / -1; grid-row: 2; }
}
@media (max-width: 600px) {
  .cierre-item { padding: 12px; }
  .cierre-fila { grid-template-columns: minmax(0, 1fr); }
  .cierre-importes { grid-column: auto; grid-row: auto; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .paginacion-cierres { justify-content: center; padding-inline: 6px; }
  .paginacion-cierres > span { flex-basis: 100%; text-align: center; }
  .drawer-cuerpo { padding-inline: 12px !important; }
  .totales { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .movimiento-fila { grid-template-columns: auto minmax(0, 1fr); }
  .movimiento-monto { grid-column: 2; }
}
</style>

<style>
.v-overlay__content.auditoria-caja-drawer { position: fixed; inset: 0 0 0 auto; width: min(1120px, 86vw); max-width: 100vw; max-height: 100dvh; height: 100dvh; margin: 0; }
@media (max-width: 959px) { .v-overlay__content.auditoria-caja-drawer { width: 100%; } }
</style>
