<template>
  <section class="cch-page">
    <v-btn
      to="/apps/contabilidad/cajas-chicas" variant="text" color="primary"
      prepend-icon="mdi-arrow-left" class="mb-3"
    >Cajas Chicas</v-btn>
    <header class="cch-heading">
      <div>
        <h1>{{ fondo?.nombre ?? 'Detalle de Caja Chica' }}</h1>
        <p v-if="fondo">{{ fondo.sucursal }} · {{ fondo.abreviatura }}</p>
      </div>
      <v-btn variant="outlined" color="primary" prepend-icon="mdi-refresh" :loading="cargando" @click="cargarFondo()">
        Recargar
      </v-btn>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate class="mb-4" />
    <v-alert v-if="avisoOperacion" type="success" variant="tonal" class="mb-4">{{ avisoOperacion }}</v-alert>
    <template v-if="fondo">
      <div class="d-flex flex-wrap ga-2 mb-4">
        <v-btn color="primary" :disabled="Number(fondo.total_actual ?? 0) !== 0 || (!!fondo.fecha_asignacion && !fondo.fecha_finalizacion)"
          @click="abrirOperacion('ASIGNACION_INICIAL')">Asignar Caja Chica</v-btn>
        <v-btn color="primary" variant="outlined" :disabled="!!fondo.fecha_finalizacion || !fondo.fecha_cierre_programada"
          @click="abrirOperacion('AUMENTO')">Aumentar Caja Chica</v-btn>
      </div>
      <v-card variant="outlined" rounded="xl" class="cch-card cch-datos">
        <div class="cch-ficha">
          <div><span>Fecha de asignación</span><strong>{{ fechaCajaChica(fondo.fecha_asignacion) }}</strong></div>
          <div v-if="fondo.fecha_cierre_programada"><span>Cierre programado</span><strong>{{ fechaCajaChica(fondo.fecha_cierre_programada) }}</strong></div>
          <div><span>Fecha de finalización</span><strong>{{ fechaCajaChica(fondo.fecha_finalizacion) }}</strong></div>
          <v-chip :color="fondo.fecha_finalizacion ? 'secondary' : 'success'" size="small" variant="tonal">
            {{ fondo.fecha_finalizacion ? 'Finalizada' : 'Abierta' }}
          </v-chip>
        </div>
        <p v-if="fondo.descripcion" class="cch-meta mt-3">{{ fondo.descripcion }}</p>
        <v-divider class="my-4" />
        <dl class="cch-metricas">
          <div v-for="metrica in metricas" :key="metrica.nombre" :class="{ 'cch-metrica-saldo': metrica.destacar }">
            <dt>{{ metrica.nombre }}</dt>
            <dd>{{ montoCajaChica(metrica.valor) }}</dd>
          </div>
        </dl>
      </v-card>

      <v-card variant="outlined" rounded="xl" class="cch-card mt-5">
        <div class="cch-datos pb-0">
          <h2 class="text-h6">Historial de movimientos</h2>
          <v-form class="cch-filtros-historial" @submit.prevent="filtrar">
            <v-text-field v-model="desde" label="Desde" type="date" variant="outlined" density="compact" hide-details />
            <v-text-field v-model="hasta" label="Hasta" type="date" variant="outlined" density="compact" hide-details />
            <v-btn type="submit" color="primary" :loading="cargandoHistorial">Aplicar fechas</v-btn>
            <v-btn v-if="desde || hasta" variant="text" :disabled="cargandoHistorial" @click="limpiarFechas">Limpiar</v-btn>
          </v-form>
        </div>
        <v-alert v-if="errorHistorial" type="error" variant="tonal" class="ma-4">{{ errorHistorial }}</v-alert>
        <v-progress-linear v-if="cargandoHistorial" indeterminate />

        <v-expansion-panels v-if="movimientos.length" variant="accordion" class="cch-movimientos">
          <v-expansion-panel v-for="mov in movimientos" :key="mov.id">
            <v-expansion-panel-title>
              <span class="cch-mov-titulo">
                <span>
                  <strong>{{ tipoMovimiento(mov) }}</strong>
                  <small>{{ fechaCajaChica(mov.fecha) }}<template v-if="mov.hora"> · {{ mov.hora }}</template></small>
                </span>
                <span class="cch-mov-monto" :class="direccion(mov)">
                  {{ signo(mov) }}{{ montoCajaChica(mov.importe) }}
                </span>
              </span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <dl class="cch-mov-datos">
                <div><dt>Saldo anterior</dt><dd>{{ montoCajaChica(mov.saldo_anterior) }}</dd></div>
                <div><dt>Saldo posterior</dt><dd>{{ montoCajaChica(mov.saldo_posterior) }}</dd></div>
                <div v-if="mov.partida"><dt>Partida</dt><dd>{{ mov.partida }}</dd></div>
                <div v-if="mov.partida_original"><dt>Partida original</dt><dd>{{ mov.partida_original }}</dd></div>
                <div v-if="mov.codigo_caja_general"><dt>Caja general</dt><dd>{{ mov.codigo_caja_general }}</dd></div>
                <div v-if="mov.tipo_gasto"><dt>Tipo de gasto</dt><dd>{{ mov.tipo_gasto }}</dd></div>
                <div v-if="mov.proveedor"><dt>Proveedor</dt><dd>{{ mov.proveedor }}</dd></div>
                <div v-if="mov.detalle_gasto"><dt>Detalle del gasto</dt><dd>{{ mov.detalle_gasto }}</dd></div>
                <div v-if="mov.estado_gasto"><dt>Estado del gasto</dt><dd>{{ mov.estado_gasto === 'REVERTIDO' ? 'Revertido' : 'Registrado' }}</dd></div>
                <div v-if="mov.tiene_comprobante || mov.recibo_id"><dt>Comprobante</dt><dd>{{ mov.recibo_id ? 'Recibo aprobado' : 'Factura PDF' }}</dd></div>
                <div v-if="mov.observacion"><dt>Observación</dt><dd>{{ mov.observacion }}</dd></div>
                <div v-if="mov.revisado_at"><dt>Revisión contable</dt><dd>{{ mov.revisado_por }} · {{ mov.revisado_at }}</dd></div>
                <div v-else-if="mov.estado_gasto"><dt>Revisión contable</dt><dd>Pendiente</dd></div>
                <div v-if="mov.comentario_revision"><dt>Comentario de revisión</dt><dd>{{ mov.comentario_revision }}</dd></div>
              </dl>
              <v-btn v-if="mov.partida_slug" variant="tonal" color="primary" prepend-icon="mdi-printer-outline"
                class="mt-4 mr-2" :loading="imprimiendoPartida === mov.partida_slug" @click="imprimirPartida(mov.partida_slug)">
                Imprimir partida
              </v-btn>
              <v-btn v-if="mov.tiene_comprobante || mov.recibo_id" variant="outlined" color="primary"
                prepend-icon="mdi-file-document-outline" class="mt-4 mr-2" @click="verComprobante(mov)">
                Ver comprobante
              </v-btn>
              <v-btn v-if="mov.reversible" variant="outlined" color="error" class="mt-4" @click="abrirOperacion('REVERSION', mov)">Revertir {{ mov.tipo === 'GASTO' ? 'gasto' : 'traspaso' }}</v-btn>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
        <p v-else-if="!cargandoHistorial && !errorHistorial" class="cch-vacio">No hay movimientos para las fechas seleccionadas.</p>

        <div v-if="pagina > 1 || hayMas" class="cch-paginacion">
          <v-btn variant="text" :disabled="pagina <= 1 || cargandoHistorial" @click="cargarHistorial(pagina - 1)">Anterior</v-btn>
          <span class="cch-meta">Página {{ pagina }}</span>
          <v-btn variant="text" :disabled="!hayMas || cargandoHistorial" @click="cargarHistorial(pagina + 1)">Siguiente</v-btn>
        </div>
      </v-card>
    </template>
    <v-dialog v-model="panel" :persistent="guardando" content-class="cch-fondeo-overlay" :z-index="3100"
      transition="slide-x-reverse-transition" aria-labelledby="cch-fondeo-titulo">
      <v-card class="cch-fondeo" rounded="0">
        <v-card-title class="d-flex justify-space-between align-center">
          <h2 id="cch-fondeo-titulo" class="text-h6">{{ tituloOperacion }}</h2>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar" :disabled="guardando" @click="panel = false" />
        </v-card-title>
        <v-divider />
        <v-card-text>
          <v-alert v-if="errorOperacion" type="error" variant="tonal" class="mb-4">{{ errorOperacion }}</v-alert>
          <v-form id="cch-form-fondeo" @submit.prevent="confirmarOperacion">
            <template v-if="modo !== 'REVERSION'">
              <v-select v-model="cajaSlug" :items="opcionesCaja" item-title="etiqueta" item-value="slug"
                item-props="props" label="Caja general de origen" variant="outlined" :loading="cargandoOrigen"
                no-data-text="No hay cajas generales activas en esta sucursal." />
              <v-text-field v-model="importe" label="Importe" prefix="L" inputmode="decimal" variant="outlined" required />
              <v-text-field v-if="modo === 'ASIGNACION_INICIAL'" v-model="fechaCierre"
                label="Fecha programada de cierre" type="date" variant="outlined" required />
              <v-alert v-if="importeExcedido" type="warning" variant="tonal" class="mb-4">
                El importe supera el saldo de la caja seleccionada.
              </v-alert>
            </template>
            <template v-else>
              <v-alert type="warning" variant="tonal" class="mb-4">
                Se devolverán {{ montoCajaChica(elegido?.importe ?? null) }} a {{ elegido?.tipo === 'GASTO' ? 'Caja Chica' : 'la caja general original' }}.
                Se generará una partida de reversión.
              </v-alert>
              <v-textarea v-model="motivo" label="Motivo de la reversión" variant="outlined" maxlength="250" required />
            </template>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="justify-end pa-4">
          <v-btn variant="text" :disabled="guardando" @click="panel = false">Cancelar</v-btn>
          <v-btn type="submit" form="cch-form-fondeo" color="primary" :loading="guardando" :disabled="!puedeEnviar">
            {{ modo === 'REVERSION' ? 'Confirmar reversión' : 'Registrar traspaso' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { PartidasService } from '~/services/contabilidad/partidas.service'
import {
  CajaChicaConsultaService, errorCajaChica, fechaCajaChica, montoCajaChica,
  type DetalleCajaChica, type MovimientoCajaChica,
} from '~/services/caja/cajas-chicas-consulta.service'

const route = useRoute()
const service = CajaChicaConsultaService()
const servicioPartidas = PartidasService()
const imprimiendoPartida = ref('')
async function imprimirPartida(slugPartida: string) {
  if (imprimiendoPartida.value) return
  imprimiendoPartida.value = slugPartida
  errorHistorial.value = ''
  try {
    await servicioPartidas.imprimir(slugPartida)
  } catch (causa) {
    errorHistorial.value = errorCajaChica(causa, causa instanceof Error ? causa.message : 'No se pudo abrir el PDF.')
  } finally {
    imprimiendoPartida.value = ''
  }
}
const slug = computed(() => String(route.params.slug ?? ''))
const fondo = ref<DetalleCajaChica | null>(null)
const movimientos = ref<MovimientoCajaChica[]>([])
const cargando = ref(false)
const cargandoHistorial = ref(false)
const error = ref('')
const errorHistorial = ref('')
const desde = ref('')
const hasta = ref('')
const fechasAplicadas = ref<{ desde?: string; hasta?: string }>({})
const pagina = ref(1)
const hayMas = ref(false)
let consultaFondo = 0
let consultaHistorial = 0

type Modo = 'ASIGNACION_INICIAL' | 'AUMENTO' | 'REVERSION'
type Origen = { slug: string; codigo: string; num_caja: number; total: string }
const { $api2 } = useNuxtApp()
async function verComprobante(mov: MovimientoCajaChica) {
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) { errorHistorial.value = 'Permite las ventanas emergentes para abrir el comprobante.'; return }
  ventana.opener = null
  try {
    if (mov.recibo_id) {
      const { data } = await $api2.get('/contabilidad/recibos-pago/' + mov.recibo_id + '/pdf', { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      ventana.location.href = url
      setTimeout(() => URL.revokeObjectURL(url), 120000)
    } else {
      const { data } = await $api2.get('/contabilidad/cajas-chicas/' + encodeURIComponent(slug.value) + '/gastos/' + mov.gasto_id + '/comprobante')
      ventana.location.href = data.url
    }
  } catch {
    ventana.close()
    errorHistorial.value = 'No se pudo abrir el comprobante.'
  }
}
const panel = ref(false)
const modo = ref<Modo>('ASIGNACION_INICIAL')
const origenes = ref<Origen[]>([])
const cajaSlug = ref('')
const importe = ref('')
const fechaCierre = ref('')
const motivo = ref('')
const operacion = ref('')
const elegido = ref<MovimientoCajaChica | null>(null)
const cargandoOrigen = ref(false)
const guardando = ref(false)
const errorOperacion = ref('')
const avisoOperacion = ref('')
const rutaOperacion = computed(() => '/contabilidad/cajas-chicas/' + encodeURIComponent(slug.value))
const tituloOperacion = computed(() => ({
  ASIGNACION_INICIAL: 'Asignar Caja Chica', AUMENTO: 'Aumentar Caja Chica', REVERSION: elegido.value?.tipo === 'GASTO' ? 'Revertir gasto' : 'Revertir traspaso',
})[modo.value])
const opcionesCaja = computed(() => origenes.value.map(caja => ({
  slug: caja.slug,
  etiqueta: (caja.codigo || 'Caja ' + caja.num_caja) + ' · ' + montoCajaChica(caja.total) +
    (Number(caja.total) <= 0 ? ' · Sin saldo' : ''),
  props: { disabled: Number(caja.total) <= 0 },
})))
const importeNormalizado = computed(() => importe.value.trim().replace(',', '.'))
const importeExcedido = computed(() => origenes.value.some(caja =>
  caja.slug === cajaSlug.value && Number(importeNormalizado.value) > Number(caja.total)))
const puedeEnviar = computed(() => !guardando.value &&
  (modo.value === 'REVERSION' ? !!elegido.value && !!motivo.value.trim() : !!cajaSlug.value &&
    /^\d{1,8}(\.\d{1,2})?$/.test(importeNormalizado.value) && Number(importeNormalizado.value) > 0 &&
    !importeExcedido.value && (modo.value !== 'ASIGNACION_INICIAL' || !!fechaCierre.value)))

async function abrirOperacion(tipo: Modo, movimiento?: MovimientoCajaChica) {
  if (guardando.value || cargandoOrigen.value) return
  modo.value = tipo
  elegido.value = movimiento ?? null
  cajaSlug.value = movimiento?.slug_caja_general ?? ''
  importe.value = ''
  fechaCierre.value = ''
  motivo.value = ''

  operacion.value = crypto.randomUUID()
  origenes.value = []
  errorOperacion.value = ''
  avisoOperacion.value = ''
  panel.value = true
  if (tipo === 'REVERSION') return
  cargandoOrigen.value = true
  try {
    const { data } = await $api2.get<Origen[]>(rutaOperacion.value + '/cajas-origen')
    origenes.value = data
    if (data.length === 1 && Number(data[0]?.total) > 0) cajaSlug.value = data[0]?.slug ?? ''
  } catch (causa) {
    errorOperacion.value = errorCajaChica(causa, 'No se pudieron consultar las cajas generales.')
  } finally {
    cargandoOrigen.value = false
  }
}

async function confirmarOperacion() {
  if (!puedeEnviar.value) return
  guardando.value = true
  try {
    const respuesta = modo.value === 'REVERSION'
      ? await $api2.post<{ partida: string }>(rutaOperacion.value + (elegido.value?.tipo === 'GASTO' ? '/gastos/' : '/fondeo/') + elegido.value?.id + '/reversion',
        { motivo: motivo.value.trim() })
      : await $api2.post<{ partida: string }>(rutaOperacion.value + '/fondeo', {
        tipo: modo.value, caja_slug: cajaSlug.value, importe: importeNormalizado.value, operacion: operacion.value,
        ...(modo.value === 'ASIGNACION_INICIAL' ? { fecha_cierre: fechaCierre.value } : {}),
      })
    panel.value = false
    avisoOperacion.value = (modo.value === 'REVERSION' ? 'Reversión registrada. Partida ' : 'Traspaso registrado. Partida ') + respuesta.data.partida + '.'
    await cargarFondo()
  } catch (causa) {
    const codigo = (causa as { code?: string })?.code
    if (codigo === 'ECONNABORTED' || codigo === 'ETIMEDOUT') {
      errorOperacion.value = 'El servidor tardó en confirmar. Reintenta desde este mismo panel con los mismos datos.'
    } else {
      errorOperacion.value = errorCajaChica(causa, causa instanceof Error ? causa.message : 'No se pudo registrar el traspaso.')
    }
  } finally {

    guardando.value = false
  }
}


useHead({ title: computed(() => (fondo.value?.nombre ?? 'Caja Chica') + ' | Tilk ERP') })
const metricas = computed(() => {
  const datos = fondo.value
  if (!datos) return []
  return [
    { nombre: 'Saldo actual', valor: datos.total_actual, destacar: true },
    { nombre: 'Monto inicial del fondo', valor: datos.total_inicial },
    { nombre: 'Asignación inicial TK2', valor: datos.resumen.asignacion_tk2 },
    { nombre: 'Aumentos TK2', valor: datos.resumen.aumentos_tk2 },
    { nombre: 'Gasto neto TK2', valor: datos.resumen.gastado_neto_tk2 },
  ]
})
const etiquetas: Record<string, string> = {
  ASIGNACION_INICIAL: 'Asignación inicial', AUMENTO: 'Aumento de fondo',
  GASTO: 'Gasto', REVERSION: 'Reversión',
}

function tipoMovimiento(mov: MovimientoCajaChica) {
  return (etiquetas[mov.tipo] ?? mov.tipo) + (mov.sentido === 1 ? ' · Egreso' : ' · Crédito')
}

function direccion(mov: MovimientoCajaChica) {
  return mov.sentido === 1 ? 'cch-salida' : 'cch-entrada'
}
function signo(mov: MovimientoCajaChica) {
  const sentido = direccion(mov)
  return sentido === 'cch-entrada' ? '+ ' : sentido === 'cch-salida' ? '− ' : ''
}

async function cargarHistorial(siguiente: number) {
  const consulta = ++consultaHistorial
  const identificador = slug.value
  cargandoHistorial.value = true
  errorHistorial.value = ''
  try {
    const datos = await service.historial(identificador, { ...fechasAplicadas.value, pagina: siguiente })
    if (consulta !== consultaHistorial) return
    movimientos.value = datos.items
    pagina.value = datos.pagina
    hayMas.value = datos.hay_mas
  } catch (causa) {
    if (consulta === consultaHistorial) errorHistorial.value = errorCajaChica(causa, 'No se pudo consultar el historial.')
  } finally {
    if (consulta === consultaHistorial) cargandoHistorial.value = false
  }
}

function filtrar() {
  if (desde.value && hasta.value && desde.value > hasta.value) {
    errorHistorial.value = 'La fecha inicial debe ser anterior o igual a la final.'
    return
  }
  fechasAplicadas.value = { desde: desde.value || undefined, hasta: hasta.value || undefined }
  void cargarHistorial(1)
}

function limpiarFechas() {
  desde.value = ''
  hasta.value = ''
  filtrar()
}

async function cargarFondo(reiniciar = false) {
  const consulta = ++consultaFondo
  consultaHistorial++
  cargandoHistorial.value = false
  if (reiniciar) {
    fondo.value = null
    movimientos.value = []
    pagina.value = 1
    hayMas.value = false
    desde.value = ''
    hasta.value = ''
    fechasAplicadas.value = {}
  }
  cargando.value = true
  error.value = ''
  try {
    const datos = await service.detalle(slug.value)
    if (consulta !== consultaFondo) return
    fondo.value = datos
    await cargarHistorial(1)
  } catch (causa) {
    if (consulta === consultaFondo) error.value = errorCajaChica(causa, 'No se pudo consultar la caja chica.')
  } finally {
    if (consulta === consultaFondo) cargando.value = false
  }
}

watch(slug, () => { if (slug.value) void cargarFondo(true) }, { immediate: true })
</script>

<style scoped src="~/assets/css/contabilidad/cajas-chicas-consulta.css"></style>

<style scoped>
:global(.v-dialog > .v-overlay__content.cch-fondeo-overlay) {
  position: absolute;
  inset: 0 0 0 auto;
  width: min(530px, 100%);
  max-width: 100%;
  max-height: 100%;
  margin: 0;
}
.cch-fondeo { height: 100%; display: flex; flex-direction: column; }
.cch-fondeo > .v-card-text { overflow-y: auto; }
</style>

