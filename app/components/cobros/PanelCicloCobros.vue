<template>
  <component :is="modo === 'diagnostico' ? VDialog : 'main'" v-bind="contenedor">
    <component :is="modo === 'diagnostico' ? VCard : 'div'" v-bind="modo === 'diagnostico' ? { title: 'Diagnóstico del portafolio' } : {}">
      <header v-if="modo === 'ciclos'" ref="cabecera" class="ciclo-hero">
        <div>
          <div class="ciclo-contexto"><v-icon icon="mdi-chart-timeline-variant" size="19" /> Ciclos de cartera</div>
          <h1>{{ ciclos?.portafolio.nombre || 'Ciclos del portafolio' }}</h1>
          <p v-if="ciclos?.abierto">{{ fechaCorta(ciclos.abierto.inicio) }} al {{ fechaCorta(ciclos.abierto.fin) }} · Hora de Honduras</p>
          <p v-else-if="ciclos">El portafolio está entre ciclos.</p>
        </div>
        <v-btn color="white" variant="outlined" class="text-none" prepend-icon="mdi-arrow-left" :disabled="ocupado" @click="emit('cerrar')">Volver al portafolio</v-btn>
      </header>
      <component :is="modo === 'diagnostico' ? VCardText : 'div'" :class="modo === 'ciclos' ? 'ciclo-cuerpo' : undefined">
        <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
        <v-progress-linear v-if="ocupado" indeterminate class="mb-4" />
        <template v-if="modo === 'diagnostico'">
          <p v-if="hallazgos && !hallazgos.length">No se encontraron inconsistencias.</p>
          <v-table v-else-if="hallazgos" density="compact">
            <thead><tr><th>Cuenta</th><th>Hallazgos</th><th>Saldo venta / cuotas</th><th>Capital venta / cuotas</th><th>Mora y segmento esperado</th></tr></thead>
            <tbody>
              <tr v-for="c in hallazgos" :key="c.id">
                <td>{{ c.cod }}<br>{{ c.cliente }}</td><td>{{ c.errores.join(' · ') }}</td>
                <td>{{ dinero(c.saldo_actual) }} / {{ dinero(c.saldo_detalle) }}</td>
                <td>{{ dinero(c.saldo_actual_cap) }} / {{ dinero(c.capital_detalle) }}</td>
                <td>{{ c.dias_mora }} días · {{ c.esperado }}<br>Registrado: {{ c.segmento || 'Sin segmento' }}</td>
              </tr>
            </tbody>
          </v-table>
        </template>
        <template v-else-if="ciclos">
          <template v-if="ciclos.abierto">
            <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
              <h2>Avance del ciclo</h2>
              <div class="d-flex flex-wrap ga-2">
                <v-btn class="text-none" prepend-icon="mdi-refresh" variant="text" :disabled="ocupado" @click="ejecutar(cargarCiclos)">Actualizar</v-btn>
                <v-btn v-if="admin" class="text-none" color="warning" variant="tonal" @click="confirmarCierre = !confirmarCierre">Cerrar ciclo</v-btn>
              </div>
            </div>
            <v-alert v-if="confirmarCierre" type="warning" variant="tonal" class="mb-4">
              Se guardarán los saldos y el avance al momento del cierre.
              <v-btn class="ml-2" color="warning" :disabled="ocupado" @click="cerrarCiclo">Confirmar cierre</v-btn>
            </v-alert>
            <CicloIndicadores :datos="indicadoresAvance" :explicar="admin" />
            <div v-if="admin" class="ciclo-graficas">
              <CicloGrafica v-if="ciclos.abierto.avance.segmentos.length" titulo="Recuperación por segmento"
                            ayuda="Compara la meta aprobada con el capital aplicado a las cuotas de la base inicial."
                            :etiquetas="ciclos.abierto.avance.segmentos.map(s => s.nombre)" :series="seriesAvance" />
              <CicloGrafica titulo="Riesgo estimado en la apertura" ayuda="Proyección guardada de saldo vencido y recargos al cierre si nadie paga."
                            :etiquetas="['Saldo vencido', 'Recargos']" :series="seriesRiesgo" />
            </div>
            <aside v-if="ciclos.abierto.comentarios" class="ciclo-nota"><h3>Comentarios de apertura</h3><p>{{ ciclos.abierto.comentarios }}</p></aside>
            <v-list v-if="!admin" density="compact" class="my-4">
              <v-list-item v-for="s in ciclos.abierto.avance.segmentos" :key="s.id" :title="s.nombre"
                           :subtitle="dinero(s.cobrado) + ' recuperado de ' + dinero(s.meta) + ' de meta'">
                <v-progress-linear v-if="s.meta > 0" :model-value="Math.min(100, s.cobrado / s.meta * 100)" color="primary" />
              </v-list-item>
            </v-list>
            <section class="ciclo-seccion">
            <h2>Seguimiento de cuotas</h2>
            <p v-if="admin" class="ciclo-descripcion">Cada fila conserva el importe pendiente al inicio. Los abonos registrados reducen el pendiente de esa cuota.</p>
            <v-table density="compact" fixed-header height="440">
              <thead><tr><th>Cuenta</th><th>Vencimiento</th><th>Abonado</th><th>Pendiente</th><th>Estado</th></tr></thead>
              <tbody><tr v-for="q in ciclos.abierto.avance.cuotas" :key="q.id">
                <td>{{ cuentasIniciales.get(q.venta_id) }}</td><td>{{ q.fecha_pago }}</td>
                <td>{{ dinero(q.abonado) }}</td><td>{{ dinero(q.falta) }}</td>
                <td><v-chip size="small" :color="q.falta === 0 ? 'success' : q.abonado ? 'warning' : undefined"
                            :prepend-icon="q.falta === 0 ? 'mdi-check' : undefined">{{ q.falta === 0 ? 'Pagada' : q.abonado ? 'Parcial' : 'Pendiente' }}</v-chip></td>
              </tr></tbody>
            </v-table>
            </section>
          </template>
          <template v-else>
            <template v-if="admin">
              <section class="ciclo-seccion ciclo-apertura">
                <div><h2>Preparar apertura</h2><p class="ciclo-descripcion">Elige la fecha de corte y revisa qué cuentas y cuotas se congelarán al abrir el ciclo.</p></div>
                <div class="ciclo-campos">
                  <v-text-field v-model="fin" type="date" label="Fecha de cierre" variant="outlined" @update:model-value="apertura = null" />
                  <v-textarea v-model="comentarios" label="Comentarios de apertura" variant="outlined" rows="2" maxlength="4000" />
                </div>
                <v-btn :disabled="!fin || ocupado" color="primary" variant="tonal" class="text-none" prepend-icon="mdi-eye-outline" @click="previsualizar">Revisar base inicial</v-btn>
              </section>
              <template v-if="apertura">
                <h2 class="ciclo-subtitulo">Base y riesgo al cierre</h2>
                <CicloIndicadores :datos="indicadoresApertura" explicar />
                <div class="ciclo-graficas">
                  <CicloGrafica titulo="Exposición si nadie paga" ayuda="Compara la base actual con el escenario al cierre. Los recargos y el saldo vencido se muestran por separado."
                                :etiquetas="['Saldo vencido', 'Recargos']" :series="seriesRiesgo" />
                  <CicloGrafica v-if="apertura.sugerencias.length" titulo="Capital elegible por segmento"
                                ayuda="Capital pendiente de las cuotas incluidas en este ciclo."
                                :etiquetas="apertura.sugerencias.map(s => s.nombre)" :series="seriesBase" />
                </div>
                <section class="ciclo-seccion">
                  <div class="metas-cabecera"><div><h2>Metas por segmento</h2>
                    <p class="ciclo-descripcion">Define el capital que esperas recuperar. La sugerencia usa el historial disponible para cada segmento.</p></div>
                    <div class="meta-total"><span>Meta total</span><strong>{{ dinero(metaTotal) }}</strong></div>
                  </div>
                  <div class="ciclo-herramientas">
                    <v-btn class="text-none" variant="tonal" color="primary" prepend-icon="mdi-auto-fix"
                           :disabled="!apertura.sugerencias.some(s => s.sugerida !== null)" @click="usarSugerencias">Aplicar sugerencias</v-btn>
                    <v-text-field v-model.number="porcentaje" type="number" min="0" max="100" density="compact" variant="outlined" hide-details label="Referencia %" />
                    <v-btn class="text-none" variant="text" @click="usarReferencia">Aplicar referencia</v-btn>
                  </div>
                  <div class="metas-grid">
                    <article v-for="s in apertura.sugerencias" :key="s.id" class="meta-segmento">
                      <h3>{{ s.nombre }}</h3>
                      <p>Capital elegible {{ dinero(s.capital) }}</p>
                      <v-text-field v-model.number="metas[s.id]" variant="outlined" density="compact" prefix="L"
                                    type="number" min="0" :max="s.capital" step=".01" label="Meta de capital"
                                    :hint="s.sugerida === null ? 'Sin historial comparable' : 'Sugerida ' + dinero(s.sugerida)" persistent-hint />
                    </article>
                  </div>
                </section>
                <section class="ciclo-seccion">
                <h2>Cuentas de la base inicial</h2>
                <p class="ciclo-descripcion">{{ apertura.cuentas.length }} cuentas en la revisión. Si cambia la cartera antes de confirmar, se solicitará actualizar la base.</p>
                <v-table density="compact" height="365" fixed-header>
                  <thead><tr><th>Cuenta</th><th>Cliente</th><th>Segmento</th><th>Días de mora</th><th>Saldo</th></tr></thead>
                  <tbody><tr v-for="c in apertura.cuentas" :key="c.id">
                    <td>{{ c.cod }}</td><td>{{ c.cliente }}</td><td>{{ c.segmento }}</td><td>{{ c.dias_mora }}</td><td>{{ dinero(c.saldo_actual) }}</td>
                  </tr></tbody>
                </v-table>
                </section>
                <div class="ciclo-confirmar">
                  <span>{{ metasIngresadas }} de {{ apertura.sugerencias.length }} metas ingresadas</span>
                  <v-btn color="primary" class="text-none" prepend-icon="mdi-play-circle-outline" :disabled="ocupado || !metasValidas" @click="abrir">Abrir ciclo</v-btn>
                </div>
              </template>
            </template>
          </template>
          <template v-if="ciclos.historial.length">
            <section class="ciclo-seccion">
            <h2>Cierres anteriores</h2>
            <CicloGrafica v-if="admin && cierresConNormalidad.length" class="my-3" titulo="Normalidad por cierre"
                          ayuda="Saldo de las cuentas al día dividido entre el saldo capital al cierre."
                          :etiquetas="cierresConNormalidad.map(c => fechaCorta(c.fecha_fin))" :series="seriesHistorial" porcentaje />
            <v-table density="compact">
              <thead><tr><th>Inicio</th><th>Fin previsto</th><th>Capital</th><th>Corriente</th><th>Normalidad</th></tr></thead>
              <tbody><tr v-for="c in ciclos.historial" :key="c.id">
                <td>{{ c.fecha_inicio }}</td><td>{{ c.fecha_fin }}</td><td>{{ dinero(c.capital) }}</td>
                <td>{{ dinero(c.corriente) }}</td><td>{{ c.normalidad == null ? '—' : Number(c.normalidad).toFixed(2) + '%' }}</td>
              </tr></tbody>
            </v-table>
            </section>
          </template>
        </template>
      </component>
      <v-card-actions v-if="modo === 'diagnostico'"><v-spacer /><v-btn :disabled="ocupado" @click="emit('cerrar')">Cerrar</v-btn></v-card-actions>
    </component>
  </component>
</template>

<script setup lang="ts">
import { VCard, VCardText, VDialog } from 'vuetify/components'
import CicloGrafica from './CicloGrafica.vue'
import CicloIndicadores from './CicloIndicadores.vue'

const props = defineProps<{ id: string; modo: 'ciclos' | 'diagnostico'; admin: boolean }>()
const emit = defineEmits<{ cerrar: []; actualizado: [] }>()
const { $api2 } = useNuxtApp()
const ruta = `cobros/portafolios/${props.id}`
const params = props.admin ? { vista: 'admin' } : {}
type Cuenta = { id: string; cod: string; cliente: string; segmento: string; dias_mora: number; saldo_actual: number }
type Cuota = { id: string; venta_id: string; fecha_pago: string; abonado: number; falta: number }
type Apertura = { revision: string; cuentas: Cuenta[]; total_cuotas: number; saldo_vencido_inicio: number; saldo_vencido_proyectado: number;
  cuentas_que_caerian: number; recargos_registrados: number; recargos_nuevos_al_dia: number; recargos_proyectados: number;
  capital: number; corriente: number; normalidad: number | null;
  sugerencias: { id: string; nombre: string; capital: number; sugerida: number | null }[] }
type Ciclos = { portafolio: { nombre: string }; abierto: null | { inicio: string; fin: string; comentarios: string;
  apertura: Apertura; avance: { cuotas: Cuota[]; capital_fuera_base: number; segmentos: { id: string; nombre: string; meta: number; cobrado: number }[] } };
  historial: { id: string; fecha_inicio: string; fecha_fin: string; capital: number; corriente: number; normalidad: number | null }[] }
type Hallazgo = Cuenta & { errores: string[]; esperado: string; saldo_detalle: number; saldo_actual_cap: number; capital_detalle: number }
const ciclos = ref<Ciclos>()
const cabecera = ref<HTMLElement>()
const hallazgos = ref<Hallazgo[]>()
const apertura = ref<Apertura | null>(null)
const ocupado = ref(false)
const error = ref('')
const fin = ref('')
const comentarios = ref('')
const metas = ref<Record<string, number | string>>({})
const porcentaje = ref(0)
const confirmarCierre = ref(false)
const contenedor = computed(() => props.modo === 'diagnostico'
  ? { modelValue: true, maxWidth: 1080, scrollable: true, persistent: ocupado.value,
    'onUpdate:modelValue': (abierto: boolean) => { if (!abierto) emit('cerrar') } }
  : { class: 'dashboard-ciclo' })
const cuentasIniciales = computed(() => new Map(ciclos.value?.abierto?.apertura.cuentas.map(c => [c.id, c.cod])))
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const dinero = (valor: number) => formato.format(Number(valor))
const fechaCorta = (valor: string) => valor.slice(0, 10).split('-').reverse().join('/')
const metasIngresadas = computed(() => apertura.value?.sugerencias.filter(s => metaValida(s.id, s.capital)).length ?? 0)
const metasValidas = computed(() => !!apertura.value?.sugerencias.length && metasIngresadas.value === apertura.value.sugerencias.length)
const metaTotal = computed(() => Object.values(metas.value).reduce<number>((suma, valor) => suma + Math.round((Number(valor) || 0) * 100), 0) / 100)
function metaValida(id: string, limite: number) {
  const valor = metas.value[id]
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 && valor <= limite
}
const indicadoresApertura = computed(() => {
  const a = apertura.value
  if (!a) return []
  return [
    { titulo: 'Saldo capital', valor: dinero(a.capital), icono: 'mdi-bank-outline', ayuda: 'Capital pendiente de las cuentas del portafolio al preparar la apertura.' },
    { titulo: 'Saldo corriente', valor: dinero(a.corriente), icono: 'mdi-wallet-outline', tono: 'verde', ayuda: 'Saldo actual de las cuentas que están al día.' },
    { titulo: 'Normalidad inicial', valor: a.normalidad == null ? '—' : Number(a.normalidad).toFixed(2) + '%', icono: 'mdi-chart-donut', tono: 'verde', ayuda: 'Saldo corriente dividido entre saldo capital.' },
    { titulo: 'Cuotas del ciclo', valor: dinero(a.total_cuotas), icono: 'mdi-format-list-checks', ayuda: 'Saldo pendiente de cuotas con fecha de pago entre hoy y el cierre, inclusive.' },
    { titulo: 'Saldo vencido al inicio', valor: dinero(a.saldo_vencido_inicio), icono: 'mdi-calendar-alert', tono: 'ambar', ayuda: 'Obligaciones que ya agotaron sus días de gracia.' },
    { titulo: 'Saldo vencido proyectado', valor: dinero(a.saldo_vencido_proyectado), icono: 'mdi-chart-line', tono: 'ambar', ayuda: 'Saldo que quedaría vencido al cierre si nadie paga.' },
    { titulo: 'Cuentas que caerían en mora', valor: String(a.cuentas_que_caerian), icono: 'mdi-account-clock-outline', tono: 'violeta', ayuda: 'Cuentas al día que agotarían su gracia antes del cierre.' },
    { titulo: 'Recargos registrados', valor: dinero(a.recargos_registrados), icono: 'mdi-cash-clock', tono: 'ambar', ayuda: 'Recargos de mora que ya estaban en la base inicial.' },
    { titulo: 'Recargos nuevos de cuentas al día', valor: dinero(a.recargos_nuevos_al_dia), icono: 'mdi-cash-plus', tono: 'violeta', ayuda: 'Recargos que generarían las cuentas que empiezan al día si no abonan.' },
    { titulo: 'Recargos proyectados', valor: dinero(a.recargos_proyectados), icono: 'mdi-calculator-variant-outline', tono: 'violeta', ayuda: 'Recargos registrados más los que podrían acumularse al cierre.' },
  ]
})
const segmentosAvance = computed(() => ciclos.value?.abierto?.avance.segmentos ?? [])
const indicadoresAvance = computed(() => {
  const avance = ciclos.value?.abierto?.avance
  if (!avance) return []
  const total = (campo: 'meta' | 'cobrado') => segmentosAvance.value.reduce((suma, s) => suma + Math.round(s[campo] * 100), 0) / 100
  const meta = total('meta')
  const cobrado = total('cobrado')
  return [
    { titulo: 'Meta de capital', valor: dinero(meta), icono: 'mdi-target', ayuda: 'Suma de las metas aprobadas para los segmentos del ciclo.' },
    { titulo: 'Capital recuperado', valor: dinero(cobrado), icono: 'mdi-cash-check', tono: 'verde', ayuda: 'Capital abonado a las cuotas de la base inicial.' },
    { titulo: 'Cumplimiento', valor: meta > 0 ? (cobrado / meta * 100).toFixed(1) + '%' : '—', icono: 'mdi-chart-arc', tono: 'verde', ayuda: 'Capital recuperado dividido entre la meta de capital.' },
    { titulo: 'Capital fuera de la base', valor: dinero(avance.capital_fuera_base), icono: 'mdi-layers-plus', tono: 'violeta', ayuda: 'Abonos de capital del ciclo aplicados a cuotas fuera de la lista inicial.' },
  ]
})
const seriesAvance = computed(() => [
  { nombre: 'Meta', valores: segmentosAvance.value.map(s => s.meta), color: '#739bc0' },
  { nombre: 'Recuperado', valores: segmentosAvance.value.map(s => s.cobrado), color: '#1b957b' },
])
const seriesRiesgo = computed(() => {
  const base = ciclos.value?.abierto?.apertura ?? apertura.value
  return [
    { nombre: 'Al inicio', valores: [base?.saldo_vencido_inicio ?? 0, base?.recargos_registrados ?? 0], color: '#397ea7' },
    { nombre: 'Al cierre sin pagos', valores: [base?.saldo_vencido_proyectado ?? 0, base?.recargos_proyectados ?? 0], color: '#db963d' },
  ]
})
const seriesBase = computed(() => [{ nombre: 'Capital elegible', valores: apertura.value?.sugerencias.map(s => s.capital) ?? [], color: '#287b9b' }])
const cierresConNormalidad = computed(() => (ciclos.value?.historial ?? []).filter(c => c.normalidad != null).slice(0, 8).reverse())
const seriesHistorial = computed(() => [{ nombre: 'Normalidad', valores: cierresConNormalidad.value.map(c => Number(c.normalidad)), color: '#268d7c' }])

async function ejecutar(accion: () => Promise<void>) {
  ocupado.value = true
  error.value = ''
  try { await accion() } catch (e) {
    const fallo = e as { response?: { data?: { message?: string } } }
    error.value = fallo.response?.data?.message || 'No se pudo completar la operación.'
  } finally { ocupado.value = false }
}

async function cargarCiclos() {
  ciclos.value = (await $api2.get<Ciclos>(ruta + '/ciclos', { params })).data
}
async function previsualizar() {
  await ejecutar(async () => {
    apertura.value = (await $api2.get<Apertura>(ruta + '/ciclos/previa', { params: { fin: fin.value } })).data
    metas.value = {}
  })
}
function usarSugerencias() {
  for (const s of apertura.value?.sugerencias ?? []) if (s.sugerida !== null) metas.value[s.id] = s.sugerida
}
function usarReferencia() {
  if (!Number.isFinite(porcentaje.value) || porcentaje.value < 0 || porcentaje.value > 100) return
  for (const s of apertura.value?.sugerencias ?? []) metas.value[s.id] = Math.round(s.capital * porcentaje.value) / 100
}
async function abrir() {
  if (!apertura.value || !metasValidas.value) return
  const revision = apertura.value.revision
  await ejecutar(async () => {
    await $api2.post(ruta + '/ciclos', { fin: fin.value, comentarios: comentarios.value, metas: metas.value, revision })
    emit('actualizado')
    await cargarCiclos()
    if (ciclos.value?.abierto) {
      apertura.value = null
      await nextTick()
      cabecera.value?.scrollIntoView({ block: 'start' })
    }
  })
}
async function cerrarCiclo() {
  await ejecutar(async () => {
    await $api2.post(ruta + '/ciclos/cierre')
    confirmarCierre.value = false
    apertura.value = null
    emit('actualizado')
    await cargarCiclos()
  })
}
onMounted(() => ejecutar(async () => {
  if (props.modo === 'diagnostico') hallazgos.value = (await $api2.get<Hallazgo[]>(ruta + '/diagnostico', { params })).data
  else await cargarCiclos()
}))
</script>

<style scoped>
.dashboard-ciclo { width: min(100%, 1500px); margin-inline: auto; padding: clamp(.75rem, 2.6vw, 2rem); }
.ciclo-hero { display: flex; flex-wrap: wrap; gap: 1rem; justify-content: space-between; align-items: center; border-radius: 19px; padding: clamp(1.25rem, 3vw, 2.3rem); color: #f2fbff; background: linear-gradient(112deg, #102b48, #124962 72%, #176378); }
.ciclo-hero h1 { font-size: clamp(1.55rem, 3vw, 2.4rem); line-height: 1.16; overflow-wrap: anywhere; }
.ciclo-hero p { color: #d7e9f0; margin-top: .45rem; }
.ciclo-contexto { display: flex; align-items: center; gap: .45rem; color: #b6e4ec; font-size: .85rem; margin-bottom: .65rem; }
.ciclo-cuerpo { padding-top: 1.15rem; }
.ciclo-cuerpo h2 { font-size: 1.23rem; font-weight: 700; }
.ciclo-seccion, .ciclo-nota { margin-top: 1rem; padding: clamp(.8rem, 2vw, 1.35rem); border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 15px; background: rgb(var(--v-theme-surface)); }
.ciclo-apertura { margin-top: 0; }
.ciclo-campos { display: grid; grid-template-columns: minmax(12rem, 1fr) minmax(0, 2fr); gap: 1rem; margin-top: 1rem; }
.ciclo-nota { border-inline-start: 4px solid #2c8a9b; }
.ciclo-nota h3 { font-size: .95rem; }
.ciclo-nota p { margin: .35rem 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.ciclo-subtitulo { margin: 1.4rem 0 .7rem; }
.ciclo-descripcion { color: rgba(var(--v-theme-on-surface), .72); margin: .3rem 0 .8rem; font-size: .9rem; }
.ciclo-graficas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 27rem), 1fr)); align-items: start; gap: .85rem; margin-top: .85rem; }
.metas-cabecera, .ciclo-confirmar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .85rem; }
.meta-total { display: grid; padding: .55rem .9rem; border-radius: 10px; background: rgba(var(--v-theme-primary), .10); }
.meta-total span { font-size: .79rem; }
.meta-total strong { font-size: 1.2rem; font-variant-numeric: tabular-nums; }
.ciclo-herramientas { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin: 1rem 0; }
.ciclo-herramientas .v-text-field { flex: 0 1 9.5rem; min-width: 8rem; }
.metas-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: .7rem; }
.meta-segmento { min-width: 0; border: 1px solid rgba(var(--v-theme-on-surface), .12); border-radius: 10px; padding: .75rem; }
.meta-segmento h3 { font-size: .9rem; }
.meta-segmento p { font-size: .8rem; color: rgba(var(--v-theme-on-surface), .72); margin: .25rem 0 .6rem; }
.ciclo-confirmar { margin-top: 1rem; padding: .85rem 1rem; border: 1px solid rgba(var(--v-theme-on-surface), .12); border-radius: 12px; background: rgb(var(--v-theme-surface)); }
@media (max-width: 600px) { .ciclo-campos { grid-template-columns: minmax(0, 1fr); gap: 0; } }
</style>
