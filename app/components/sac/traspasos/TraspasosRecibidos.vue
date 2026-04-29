<template>
  <div class="traspasos-recibidos">
    <v-card class="tr-card" rounded="xl" elevation="0">
      <div class="tr-top">
        <div>
          <div class="tr-kicker">Panel de casos</div>
          <h2 class="tr-title">Creados / Reenviados</h2>
          <p class="tr-subtitle">
            Se muestran únicamente los casos en estado <strong>CREADO</strong> y <strong>REENVIADO</strong>.
          </p>
        </div>

        <div class="tr-summary">
          <v-card class="tr-summary-card" rounded="xl" elevation="0">
            <div class="tr-summary-label">Total de traspasos solicitados</div>
            <div class="tr-summary-value">{{ totalSolicitados }}</div>
          </v-card>
        </div>
      </div>

      <div class="tr-toolbar">
        <v-text-field
            v-model="search"
            label="Buscar traspaso"
            placeholder="Buscar por código, cliente, motocicleta, teléfono o email"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-magnify"
            hide-details
            clearable
            class="tr-search"
        >
          <template #append-inner>
            <v-icon
                icon="mdi-reload"
                class="cursor-pointer"
                color="indigo"
                @click="emit('reload')"
            />
          </template>
        </v-text-field>

        <v-chip class="tr-chip-count" size="large" label>
          {{ filteredItems.length }} resultados
        </v-chip>
      </div>

      <div class="tr-table-wrap">
        <v-data-table
            :headers="headers"
            :items="filteredItems"
            :items-per-page="10"
            class="tr-table"
            density="comfortable"
            item-value="id"
            @click:row="onRowClick"
            mobile-breakpoint="md"
        >
          <template #item.cod="{ item }">
            <div class="tr-code">
              {{ item.cod || '—' }}
            </div>
          </template>

          <template #item.nombre_solicitante="{ item }">
            <div class="tr-main-cell">
              <div class="tr-main-title">
                {{ item.nombre_solicitante || 'Sin nombre' }}
              </div>
              <div class="tr-main-subtitle">
                {{ item.email || 'Sin email' }}
              </div>
            </div>
          </template>

          <template #item.motocicleta="{ item }">
            <div class="tr-main-cell">
              <div class="tr-main-title">
                {{ getMotoLabel(item) }}
              </div>
              <div class="tr-main-subtitle">
                {{ getVentaLabel(item) }}
              </div>
            </div>
          </template>

          <template #item.estado="{ item }">
            <v-chip
                :color="getEstadoColor(item.estado)"
                size="small"
                label
                variant="tonal"
                class="font-weight-bold"
            >
              {{ item.estado }}
            </v-chip>
          </template>

          <template #item.telefono="{ item }">
            <span>
              {{ formatTelefono(item) }}
            </span>
          </template>

          <template #item.created_at="{ item }">
            <span>{{ formatFecha(item.created_at) }}</span>
          </template>

          <template #item.actions="{ item }">
            <div class="d-flex align-center ga-2">
              <v-btn
                  icon="mdi-eye-outline"
                  size="small"
                  variant="text"
                  @click="$emit('ver', item)"
              />
              <v-btn
                  icon="mdi-file-document-outline"
                  size="small"
                  variant="text"
                  @click="$emit('detalle', item)"
              />
            </div>
          </template>

          <template #no-data>
            <div class="tr-empty">
              <v-icon size="42" class="mb-2">mdi-inbox-outline</v-icon>
              <div class="tr-empty-title">No hay traspasos para mostrar</div>
              <div class="tr-empty-text">
                No se encontraron casos en estado CREADO o REENVIADO.
              </div>
            </div>
          </template>
        </v-data-table>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type TraspasoItem = {
  id?: number | string
  cod?: string
  nombre_solicitante?: string
  estado?: string
  area_telefonica?: string
  num_telefono?: string
  email?: string
  created_at?: string
  venta_id?: number | string
  motocicleta_id?: number | string

  // por si tu backend ya manda datos armados
  motocicleta_label?: string
  venta_label?: string

  // por si trae objeto relacionado
  motocicleta?: any
}

const props = defineProps<{
  items: TraspasoItem[] | null
}>()

const emit = defineEmits<{
  (e: 'open-row', event: MouseEvent, item: TraspasoItem): void
  (e: 'reload'): void
  (e: 'ver', item: TraspasoItem): void
  (e: 'detalle', item: TraspasoItem): void
}>()
const onRowClick = (event: MouseEvent, row: any) => {
  emit('open-row', event, row.item)
}
const search = ref('')

const headers = [
  { title: 'Código', key: 'cod', sortable: true },
  { title: 'Solicitante', key: 'nombre_solicitante', sortable: true },
  { title: 'Motocicleta', key: 'motocicleta', sortable: false },
  { title: 'Estado', key: 'estado', sortable: true },
  { title: 'Teléfono', key: 'telefono', sortable: false },
  { title: 'Fecha', key: 'created_at', sortable: true },
  { title: '', key: 'actions', sortable: false, align: 'end' as const }
]

const estadosPermitidos = ['CREADO', 'REENVIADO']

const sourceItems = computed(() => Array.isArray(props.items) ? props.items : [])

const filteredByEstado = computed(() => {
  return sourceItems.value.filter(item =>
      estadosPermitidos.includes(String(item.estado || '').trim().toUpperCase())
  )
})

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()

  if (!q) return filteredByEstado.value

  return filteredByEstado.value.filter((item) => {
    const bag = [
      item.cod,
      item.nombre_solicitante,
      item.estado,
      item.email,
      item.num_telefono,
      item.area_telefonica,
      getMotoLabel(item),
      getVentaLabel(item)
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

    return bag.includes(q)
  })
})

const totalSolicitados = computed(() => filteredByEstado.value.length)

function getMotoLabel(item: TraspasoItem) {
  if (item.motocicleta_label) return item.motocicleta_label

  if (item.motocicleta?.label) return item.motocicleta.label
  if (item.motocicleta?.modelo) return item.motocicleta.modelo

  if (item.motocicleta_id) return `Moto #${item.motocicleta_id}`

  return 'Sin motocicleta'
}

function getVentaLabel(item: TraspasoItem) {
  if (item.venta_label) return item.venta_label
  if (item.venta_id) return `Venta #${item.venta_id}`
  return 'Sin venta'
}

function formatTelefono(item: TraspasoItem) {
  const area = item.area_telefonica ? `+${item.area_telefonica}` : ''
  const tel = item.num_telefono || ''
  return `${area} ${tel}`.trim() || '—'
}

function formatFecha(value?: string) {
  if (!value) return '—'

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

function getEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'CREADO') return 'grey-darken-1'
  if (value === 'REENVIADO') return 'orange-darken-2'

  return 'primary'
}
</script>

<style scoped>
.traspasos-recibidos {
  width: 100%;
}

.tr-card {
  padding: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.05);
}

.tr-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.tr-kicker {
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

.tr-title {
  font-size: clamp(24px, 3vw, 34px);
  line-height: 1.1;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 8px;
}

.tr-subtitle {
  max-width: 760px;
  font-size: 14px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.72);
}

.tr-summary {
  min-width: 250px;
}

.tr-summary-card {
  padding: 16px 18px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(15,79,151,0.08) 0%, rgba(255,140,0,0.10) 100%);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.tr-summary-label {
  font-size: 13px;
  font-weight: 700;
  color: rgba(15, 23, 42, 0.62);
  margin-bottom: 6px;
}

.tr-summary-value {
  font-size: 34px;
  line-height: 1;
  font-weight: 800;
  color: #16324f;
}

.tr-toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  justify-content: space-between;
  margin-bottom: 18px;
}

.tr-search {
  max-width: 560px;
  width: 100%;
}

.tr-chip-count {
  flex: 0 0 auto;
  font-weight: 700;
}

.tr-table-wrap {
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: white;
}

.tr-table :deep(th) {
  font-weight: 800 !important;
  color: #16324f !important;
  background: #f8fafc;
}

.tr-table :deep(td) {
  vertical-align: middle;
}

.tr-code {
  font-weight: 800;
  color: #0f4f97;
}

.tr-main-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.tr-main-title {
  font-size: 14px;
  font-weight: 700;
  color: #16324f;
}

.tr-main-subtitle {
  font-size: 12px;
  color: rgba(15, 23, 42, 0.58);
}

.tr-empty {
  padding: 36px 16px;
  text-align: center;
  color: rgba(15, 23, 42, 0.6);
}

.tr-empty-title {
  font-size: 16px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.tr-empty-text {
  font-size: 13px;
}

@media (max-width: 960px) {
  .tr-top {
    flex-direction: column;
  }

  .tr-summary {
    width: 100%;
    min-width: 0;
  }

  .tr-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .tr-search {
    max-width: 100%;
  }
}

@media (max-width: 600px) {
  .tr-card {
    padding: 14px;
  }

  .tr-title {
    font-size: 26px;
  }

  .tr-subtitle {
    font-size: 13px;
  }

  .tr-summary-value {
    font-size: 28px;
  }
}
</style>
