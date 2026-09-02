<template>
  <div class="casos-page">
    <div class="page-head">
      <div>
        <div class="page-kicker">Traspasos</div>
        <h1 class="page-title">Estado de casos</h1>
        <p class="page-subtitle">
          Consulte los traspasos solicitados y revise el estado actual de cada caso.
        </p>
      </div>

      <v-btn
          variant="tonal"
          color="primary"
          prepend-icon="mdi-refresh"
          :loading="loadingMotos"
          @click="cargarTraspasos"
      >
        Actualizar
      </v-btn>
    </div>

    <v-card class="table-card" rounded="xl" elevation="0">
      <div class="table-toolbar">
        <v-text-field
            v-model="search"
            label="Buscar"
            placeholder="Código, estado, modelo, marca, placa, chasis..."
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-magnify"
            clearable
            hide-details
            class="search-input"
        />

        <v-chip size="large" label variant="tonal" color="primary" class="font-weight-bold">
          {{ filteredTraspasos.length }} casos
        </v-chip>
      </div>

      <v-data-table
          :headers="headers"
          :items="filteredTraspasos"
          :loading="loadingMotos"
          :items-per-page="10"
          item-value="id"
          density="comfortable"
          class="casos-table"
          mobile-breakpoint="md"
          @click:row="openTraspaso"
      >
        <template #item.cod="{ item }">
          <div class="code-cell">{{ item.cod || '—' }}</div>
        </template>

        <template #item.estado="{ item }">
          <v-chip
              :color="getEstadoColor(item.estado)"
              variant="tonal"
              size="small"
              label
              class="font-weight-bold"
          >
            {{ item.estado || '—' }}
          </v-chip>
        </template>

        <template #item.moto="{ item }">
          <div class="main-cell">
            <div class="main-title">
              {{ getModelo(item) }}
            </div>
            <div class="main-subtitle">
              Marca: {{ getMarca(item) }} · Color: {{ item?.motocicleta?.color || '—' }}
            </div>
          </div>
        </template>

        <template #item.placa="{ item }">
          <div class="main-cell">
            <div class="main-title">{{ item?.motocicleta?.placa || '—' }}</div>
            <div class="main-subtitle">Chasis: {{ item?.motocicleta?.chasis || '—' }}</div>
          </div>
        </template>

        <template #item.created_at="{ item }">
          {{ formatFecha(item.created_at) }}
        </template>

        <template #item.actions="{ item }">
          <v-btn
              icon="mdi-chevron-right"
              variant="text"
              size="small"
              @click.stop="goToTraspaso(item)"
          />
        </template>

        <template #no-data>
          <div class="empty-box">
            <v-icon size="42" class="mb-2">mdi-file-search-outline</v-icon>
            <div class="empty-title">No hay casos para mostrar</div>
            <div class="empty-text">
              No encontramos traspasos registrados para esta identidad.
            </div>
          </div>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})
import {useUiStore} from "~/store/ui";

const useUi = useUiStore();
const { $api } = useNuxtApp()
const { getSession } = usePortalSession()

const session = computed(() => getSession())
const loadingMotos = ref(false)
const traspasos = ref<any[]>([])
const search = ref('')

const headers = [
  { title: 'Código', key: 'cod', sortable: true },
  { title: 'Estado', key: 'estado', sortable: true },
  { title: 'Motocicleta', key: 'moto', sortable: false },
  { title: 'Placa / Chasis', key: 'placa', sortable: false },
  { title: 'Solicitante', key: 'nombre_solicitante', sortable: true },
  { title: 'Fecha', key: 'created_at', sortable: true },
  { title: '', key: 'actions', sortable: false, align: 'end' as const },
]

const filteredTraspasos = computed(() => {
  const q = search.value.trim().toLowerCase()

  if (!q) return traspasos.value

  return traspasos.value.filter((item: any) => {
    const text = [
      item.cod,
      item.estado,
      item.nombre_solicitante,
      item.email,
      item.num_telefono,
      item?.motocicleta?.placa,
      item?.motocicleta?.chasis,
      item?.motocicleta?.motor,
      item?.motocicleta?.color,
      getModelo(item),
      getMarca(item),
    ].filter(Boolean).join(' ').toLowerCase()

    return text.includes(q)
  })
})

onMounted(async () => {
  await cargarTraspasos()
})

async function cargarTraspasos() {
  loadingMotos.value = true

  try {
    const identidad = session.value?.identidad || ''

    if (!identidad) {
      traspasos.value = []
      return
    }

    const { data } = await $api.get(`microservicios/traspasos_x_cliente/${identidad}`)

    traspasos.value = Array.isArray(data?.traspasos) ? data.traspasos : []
  } catch (error) {
    console.error('Error cargando traspasos:', error)
    traspasos.value = []
  } finally {
    loadingMotos.value = false
  }
}

function getModelo(item: any) {
  return item?.motocicleta?.remision_articulo?.articulo?.modelo ||
      item?.motocicleta?.remision_articulo?.articulo?.nombre_articulo ||
      'Sin modelo'
}

function getMarca(item: any) {
  return item?.motocicleta?.remision_articulo?.articulo?.marca?.nombre || 'Sin marca'
}

function formatFecha(value?: string | null) {
  if (!value) return '—'

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

function getEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'CREADO') return 'grey-darken-1'
  if (value === 'REENVIADO') return 'orange-darken-2'
  if (value === 'TRASPASO RECIBIDO') return 'green-darken-2'
  if (value === 'CASO ENVIADO') return 'blue-darken-2'
  if (value === 'CASO RETORNADO EXITOSAMENTE') return 'purple-darken-2'
  if (value === 'CASO ENVIADO AL IP') return 'cyan-darken-2'
  if (value === 'LISTO PARA ENTREGA') return 'amber-darken-2'
  if (value === 'ENTREGADO') return 'green-darken-3'
  if (value.includes('NO PROCEDE')) return 'red-darken-2'

  return 'primary'
}

function openTraspaso(_: MouseEvent, row: any) {
  goToTraspaso(row.item)
}

async function goToTraspaso(item: any) {
  const id = item?.uuid || item?.id
  if (!id) return

  await navigateTo(`/surtilainez/microservicios/traspasos/traspaso/${id}`);
  //
  // if (item.estado === 'NO PROCEDE - FALTA DOCUMENTACION')
  //   await navigateTo(`/surtilainez/microservicios/traspasos/traspaso/${id}`);
  // else
  //   useUi.notify('Este caso no procede','warning');
}
</script>

<style scoped>
.casos-page {
  width: 100%;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.page-kicker {
  display: inline-flex;
  align-items: center;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 140, 0, 0.12);
  color: #d97706;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 12px;
}

.page-title {
  font-size: clamp(28px, 3vw, 38px);
  line-height: 1.1;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 10px;
}

.page-subtitle {
  max-width: 760px;
  font-size: 15px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.72);
}

.table-card {
  padding: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.05);
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.search-input {
  max-width: 620px;
}

.casos-table {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.casos-table :deep(th) {
  background: #f8fafc;
  color: #16324f !important;
  font-weight: 800 !important;
}

.casos-table :deep(tbody tr) {
  cursor: pointer;
}

.casos-table :deep(tbody tr:hover) {
  background: rgba(15, 79, 151, 0.04) !important;
}

.code-cell {
  font-weight: 900;
  color: #0f4f97;
  white-space: nowrap;
}

.main-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.main-title {
  font-size: 14px;
  font-weight: 800;
  color: #16324f;
}

.main-subtitle {
  font-size: 12px;
  color: rgba(15, 23, 42, 0.62);
}

.empty-box {
  padding: 38px 16px;
  text-align: center;
  color: rgba(15, 23, 42, 0.6);
}

.empty-title {
  font-size: 16px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.empty-text {
  font-size: 13px;
}

@media (max-width: 960px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
  }

  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    max-width: 100%;
  }

  .table-card {
    padding: 16px;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .table-card {
    padding: 12px;
  }
}
</style>
