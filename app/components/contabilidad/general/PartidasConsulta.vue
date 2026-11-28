<template>
  <section class="ctg-page">
    <header class="ctg-page-heading diario-cabecera">
      <h1>{{ titulo }}</h1>
      <v-btn v-if="vista === 'diario'" color="primary" variant="outlined" prepend-icon="mdi-printer-outline"
        :loading="imprimiendoDiario" :disabled="cargando || !partidas.length" @click="imprimirDiario">
        Imprimir Libro Diario
      </v-btn>
    </header>

    <v-card variant="outlined" rounded="xl" class="pa-4 mb-4">
      <v-form class="partidas-filtros" @submit.prevent="filtrar">
        <v-text-field v-model="desde" label="Desde" type="date" variant="outlined" hide-details required />
        <v-text-field v-model="hasta" label="Hasta" type="date" variant="outlined" hide-details required />
        <v-btn color="primary" type="submit" :loading="cargando">Consultar</v-btn>
      </v-form>
    </v-card>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate />
    <p v-else-if="!partidas.length && !error" class="pa-4">No hay partidas en las fechas seleccionadas.</p>

    <section v-for="grupo in porDia" :key="grupo.fecha" class="mb-5">
      <h2 class="text-subtitle-1 font-weight-bold mb-2">{{ fechaCajaChica(grupo.fecha) }}</h2>
      <v-card v-for="partida in grupo.items" :key="partida.slug" variant="outlined" rounded="lg" class="mb-2">
        <div class="partida-cabecera pa-4">
          <div class="partida-texto">
            <strong>{{ partida.correlativo }}</strong>
            <v-chip v-if="partida.estado === 'REVERTIDA'" color="warning" variant="tonal" size="small" class="ml-2">Revertida</v-chip>
            <p class="mt-1">{{ partida.concepto }}</p>
            <p class="text-caption text-medium-emphasis">
              {{ partida.sucursal ?? 'General' }} · {{ partida.modulo.replaceAll('_', ' ') }}
              <span v-if="partida.original"> · Reversión de {{ partida.original }}</span>
            </p>
          </div>
          <div class="partida-acciones">
            <v-btn v-if="vista === 'partidas'" variant="text" :loading="cargandoDetalle === partida.slug" @click="alternar(partida)">
              {{ detalleAbierto === partida.slug ? 'Ocultar detalle' : 'Ver detalle' }}
            </v-btn>
            <v-btn variant="tonal" color="primary" prepend-icon="mdi-printer-outline"
              :loading="imprimiendo === partida.slug" @click="imprimir(partida.slug)">Imprimir partida</v-btn>
          </div>
        </div>

        <v-table v-if="vista === 'diario' || detalleAbierto === partida.slug" density="compact" class="partida-tabla">
          <thead><tr><th>Código</th><th>Cuenta</th><th class="text-right">Debe</th><th class="text-right">Haber</th></tr></thead>
          <tbody>
            <tr v-for="linea in partida.movimientos" :key="linea.linea">
              <td>{{ linea.codigo }}</td>
              <td>
                {{ linea.cuenta }}
                <div v-if="linea.descripcion || (linea.sucursal && linea.sucursal !== partida.sucursal)" class="text-caption text-medium-emphasis">
                  {{ [linea.descripcion, linea.sucursal !== partida.sucursal ? linea.sucursal : null].filter(Boolean).join(' · ') }}
                </div>
              </td>
              <td class="text-right partida-monto">{{ linea.debe === '0.00' ? '—' : montoCajaChica(linea.debe) }}</td>
              <td class="text-right partida-monto">{{ linea.haber === '0.00' ? '—' : montoCajaChica(linea.haber) }}</td>
            </tr>
          </tbody>
          <tfoot><tr class="font-weight-bold">
            <td colspan="2">Totales</td><td class="text-right partida-monto">{{ montoCajaChica(partida.total_debe) }}</td>
            <td class="text-right partida-monto">{{ montoCajaChica(partida.total_haber) }}</td>
          </tr></tfoot>
        </v-table>
      </v-card>
    </section>

    <div v-if="pagina > 1 || hayMas" class="d-flex align-center justify-end ga-2">
      <v-btn variant="text" :disabled="pagina === 1 || cargando" @click="cargar(pagina - 1)">Anterior</v-btn>
      <span>Página {{ pagina }}</span>
      <v-btn variant="text" :disabled="!hayMas || cargando" @click="cargar(pagina + 1)">Siguiente</v-btn>
    </div>
  </section>
</template>

<script setup lang="ts">
import { PartidasService, type Partida } from '~/services/contabilidad/partidas.service'
import { errorCajaChica, fechaCajaChica, montoCajaChica } from '~/services/caja/cajas-chicas-consulta.service'

const props = defineProps<{ vista: 'diario' | 'partidas' }>()
const titulo = props.vista === 'diario' ? 'Libro Diario' : 'Partidas contables'
useHead({ title: titulo + ' | Tilk ERP' })
const servicio = PartidasService()
const hoy = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Tegucigalpa', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date())
const desde = ref(hoy.slice(0, 7) + '-01')
const hasta = ref(hoy)
const filtro = ref({ desde: desde.value, hasta: hasta.value })
const partidas = ref<Partida[]>([])
const pagina = ref(1)
const hayMas = ref(false)
const error = ref('')
const cargando = ref(false)
const cargandoDetalle = ref('')
const detalleAbierto = ref('')
const imprimiendo = ref('')
const imprimiendoDiario = ref(false)
const porDia = computed(() => {
  const grupos = new Map<string, Partida[]>()
  for (const partida of partidas.value) {
    const items = grupos.get(partida.fecha) ?? []
    items.push(partida)
    grupos.set(partida.fecha, items)
  }
  return [...grupos].map(([fecha, items]) => ({ fecha, items }))
})

async function cargar(siguiente: number) {
  if (cargando.value) return
  cargando.value = true
  error.value = ''
  detalleAbierto.value = ''
  try {
    const resultado = await servicio.listar({ ...filtro.value, pagina: siguiente, vista: props.vista })
    partidas.value = resultado.items
    pagina.value = resultado.pagina
    hayMas.value = resultado.hay_mas
  } catch (causa) {
    partidas.value = []
    pagina.value = 1
    hayMas.value = false
    error.value = errorCajaChica(causa, 'No se pudieron consultar las partidas.')
  } finally {
    cargando.value = false
  }
}

function filtrar() {
  if (cargando.value) return
  if (!desde.value || !hasta.value || desde.value > hasta.value) {
    error.value = 'Selecciona un rango de fechas válido.'
    return
  }
  filtro.value = { desde: desde.value, hasta: hasta.value }
  void cargar(1)
}

async function alternar(partida: Partida) {
  if (detalleAbierto.value === partida.slug) {
    detalleAbierto.value = ''
    return
  }
  if (cargandoDetalle.value) return
  error.value = ''
  cargandoDetalle.value = partida.slug
  try {
    if (!partida.movimientos) Object.assign(partida, await servicio.detalle(partida.slug))
    if (partidas.value.some(item => item === partida)) detalleAbierto.value = partida.slug
  } catch (causa) {
    error.value = errorCajaChica(causa, 'No se pudo consultar el detalle.')
  } finally {
    cargandoDetalle.value = ''
  }
}

async function imprimir(slug: string) {
  if (imprimiendo.value) return
  imprimiendo.value = slug
  error.value = ''
  try {
    await servicio.imprimir(slug)
  } catch (causa) {
    error.value = errorCajaChica(causa, causa instanceof Error ? causa.message : 'No se pudo abrir el PDF.')
  } finally {
    imprimiendo.value = ''
  }
}

async function imprimirDiario() {
  if (imprimiendoDiario.value || cargando.value || !partidas.value.length) return
  imprimiendoDiario.value = true
  error.value = ''
  try {
    await servicio.imprimirDiario(filtro.value)
  } catch (causa) {
    error.value = errorCajaChica(causa, causa instanceof Error ? causa.message : 'No se pudo abrir el Libro Diario.')
  } finally {
    imprimiendoDiario.value = false
  }
}

onMounted(() => cargar(1))
</script>

<style scoped>
.diario-cabecera { display: flex; justify-content: space-between; flex-wrap: wrap; align-items: center; gap: .75rem; }
.partidas-filtros { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)) auto; align-items: center; gap: .75rem; }
.partida-cabecera { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: .75rem; }
.partida-texto { flex: 1 1 280px; min-width: 0; overflow-wrap: anywhere; }
.partida-acciones { display: flex; flex-wrap: wrap; gap: .35rem; }
.partida-tabla { border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.partida-monto { white-space: nowrap; font-variant-numeric: tabular-nums; }
@media (max-width: 550px) {
  .partidas-filtros { grid-template-columns: minmax(0, 1fr); }
}
</style>
