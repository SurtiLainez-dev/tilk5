<template>
  <v-dialog :model-value="true" max-width="1080" scrollable :persistent="ocupado" @update:model-value="!$event && emit('cerrar')">
    <v-card :title="modo === 'diagnostico' ? 'Diagnóstico del portafolio' : 'Ciclos del portafolio'">
      <v-card-text>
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
              <h3>{{ ciclos.abierto.inicio }} al {{ ciclos.abierto.fin }}</h3>
              <v-btn v-if="admin" variant="tonal" @click="confirmarCierre = !confirmarCierre">Cerrar ciclo</v-btn>
            </div>
            <v-alert v-if="confirmarCierre" type="warning" variant="tonal" class="mb-4">
              Se guardarán los saldos y el avance al momento del cierre.
              <v-btn class="ml-2" color="warning" :disabled="ocupado" @click="cerrarCiclo">Confirmar cierre</v-btn>
            </v-alert>
            <p v-if="ciclos.abierto.comentarios" class="mb-3">{{ ciclos.abierto.comentarios }}</p>
            <v-list density="compact">
              <v-list-item v-for="s in ciclos.abierto.avance.segmentos" :key="s.id" :title="s.nombre"
                           :subtitle="dinero(s.cobrado) + ' recuperado de ' + dinero(s.meta) + ' de meta'">
                <v-progress-linear v-if="s.meta > 0" :model-value="Math.min(100, s.cobrado / s.meta * 100)" color="primary" />
              </v-list-item>
            </v-list>
            <p class="mb-4">Capital recuperado fuera de la base inicial {{ dinero(ciclos.abierto.avance.capital_fuera_base) }}</p>
            <v-table density="compact">
              <thead><tr><th>Cuenta</th><th>Vencimiento</th><th>Abonado</th><th>Pendiente</th><th>Estado</th></tr></thead>
              <tbody><tr v-for="q in ciclos.abierto.avance.cuotas" :key="q.id">
                <td>{{ cuentasIniciales.get(q.venta_id) }}</td><td>{{ q.fecha_pago }}</td>
                <td>{{ dinero(q.abonado) }}</td><td>{{ dinero(q.falta) }}</td>
                <td><v-chip size="small" :color="q.falta === 0 ? 'success' : q.abonado ? 'warning' : undefined"
                            :prepend-icon="q.falta === 0 ? 'mdi-check' : undefined">{{ q.falta === 0 ? 'Pagada' : q.abonado ? 'Parcial' : 'Pendiente' }}</v-chip></td>
              </tr></tbody>
            </v-table>
          </template>
          <template v-else>
            <p class="mb-4">El portafolio está entre ciclos.</p>
            <template v-if="admin">
              <v-text-field v-model="fin" type="date" label="Fecha de cierre" @update:model-value="apertura = null" />
              <v-textarea v-model="comentarios" label="Comentarios de apertura" rows="2" maxlength="4000" />
              <v-btn :disabled="!fin || ocupado" variant="tonal" class="mb-4" @click="previsualizar">Revisar base inicial</v-btn>
              <template v-if="apertura">
                <v-list density="compact" class="mb-4">
                  <v-list-item title="Total de cuotas" :subtitle="dinero(apertura.total_cuotas)" />
                  <v-list-item title="Saldo vencido al inicio" :subtitle="dinero(apertura.saldo_vencido_inicio)" />
                  <v-list-item title="Saldo vencido al cierre si nadie paga" :subtitle="dinero(apertura.saldo_vencido_proyectado)" />
                  <v-list-item title="Cuentas al día que caerían en mora" :subtitle="String(apertura.cuentas_que_caerian)" />
                  <v-list-item title="Recargos ya registrados" :subtitle="dinero(apertura.recargos_registrados)" />
                  <v-list-item title="Recargos nuevos de cuentas al día" :subtitle="dinero(apertura.recargos_nuevos_al_dia)" />
                  <v-list-item title="Recargos totales al cierre si nadie paga" :subtitle="dinero(apertura.recargos_proyectados)" />
                </v-list>
                <div class="d-flex flex-wrap ga-2 mb-4">
                  <v-btn variant="tonal" @click="usarSugerencias">Aplicar sugerencias disponibles</v-btn>
                  <v-text-field v-model.number="porcentaje" type="number" min="0" max="100" density="compact" hide-details label="Referencia %" />
                  <v-btn variant="text" @click="usarReferencia">Aplicar referencia</v-btn>
                </div>
                <v-text-field v-for="s in apertura.sugerencias" :key="s.id" v-model.number="metas[s.id]"
                              type="number" min="0" :max="s.capital" step=".01" :label="s.nombre"
                              :hint="s.sugerida === null ? 'Sin historial comparable' : 'Sugerida ' + dinero(s.sugerida)"
                              persistent-hint />
                <v-table density="compact">
                  <caption>Base de {{ ciclos.portafolio.nombre }}</caption>
                  <thead><tr><th>Cuenta</th><th>Cliente</th><th>Segmento</th><th>Días de mora</th><th>Saldo</th></tr></thead>
                  <tbody><tr v-for="c in apertura.cuentas" :key="c.id">
                    <td>{{ c.cod }}</td><td>{{ c.cliente }}</td><td>{{ c.segmento }}</td><td>{{ c.dias_mora }}</td><td>{{ dinero(c.saldo_actual) }}</td>
                  </tr></tbody>
                </v-table>
                <v-btn color="primary" class="mt-4" :disabled="ocupado" @click="abrir">Abrir ciclo</v-btn>
              </template>
            </template>
          </template>
          <template v-if="ciclos.historial.length">
            <h3 class="mt-6 mb-2">Cierres anteriores</h3>
            <v-table density="compact">
              <thead><tr><th>Inicio</th><th>Fin previsto</th><th>Capital</th><th>Corriente</th><th>Normalidad</th></tr></thead>
              <tbody><tr v-for="c in ciclos.historial" :key="c.id">
                <td>{{ c.fecha_inicio }}</td><td>{{ c.fecha_fin }}</td><td>{{ dinero(c.capital) }}</td>
                <td>{{ dinero(c.corriente) }}</td><td>{{ c.normalidad == null ? '—' : Number(c.normalidad).toFixed(2) + '%' }}</td>
              </tr></tbody>
            </v-table>
          </template>
        </template>
      </v-card-text>
      <v-card-actions><v-spacer /><v-btn :disabled="ocupado" @click="emit('cerrar')">Cerrar</v-btn></v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const props = defineProps<{ id: string; modo: 'ciclos' | 'diagnostico'; admin: boolean }>()
const emit = defineEmits<{ cerrar: []; actualizado: [] }>()
const { $api2 } = useNuxtApp()
const ruta = `cobros/portafolios/${props.id}`
const params = props.admin ? { vista: 'admin' } : {}
type Cuenta = { id: string; cod: string; cliente: string; segmento: string; dias_mora: number; saldo_actual: number }
type Cuota = { id: string; venta_id: string; fecha_pago: string; abonado: number; falta: number }
type Apertura = { revision: string; cuentas: Cuenta[]; total_cuotas: number; saldo_vencido_inicio: number; saldo_vencido_proyectado: number;
  cuentas_que_caerian: number; recargos_registrados: number; recargos_nuevos_al_dia: number; recargos_proyectados: number;
  sugerencias: { id: string; nombre: string; capital: number; sugerida: number | null }[] }
type Ciclos = { portafolio: { nombre: string }; abierto: null | { inicio: string; fin: string; comentarios: string;
  apertura: Apertura; avance: { cuotas: Cuota[]; capital_fuera_base: number; segmentos: { id: string; nombre: string; meta: number; cobrado: number }[] } };
  historial: { id: string; fecha_inicio: string; fecha_fin: string; capital: number; corriente: number; normalidad: number | null }[] }
type Hallazgo = Cuenta & { errores: string[]; esperado: string; saldo_detalle: number; saldo_actual_cap: number; capital_detalle: number }
const ciclos = ref<Ciclos>()
const hallazgos = ref<Hallazgo[]>()
const apertura = ref<Apertura | null>(null)
const ocupado = ref(false)
const error = ref('')
const fin = ref('')
const comentarios = ref('')
const metas = ref<Record<string, number | string>>({})
const porcentaje = ref(0)
const confirmarCierre = ref(false)
const cuentasIniciales = computed(() => new Map(ciclos.value?.abierto?.apertura.cuentas.map(c => [c.id, c.cod])))
const formato = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const dinero = (valor: number) => formato.format(Number(valor))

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
  if (!apertura.value) return
  const revision = apertura.value.revision
  await ejecutar(async () => {
    await $api2.post(ruta + '/ciclos', { fin: fin.value, comentarios: comentarios.value, metas: metas.value, revision })
    emit('actualizado')
    await cargarCiclos()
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
