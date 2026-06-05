<template>
  <div class="traspasos-listo">
    <v-card class="tr-card" rounded="xl" elevation="0">
      <div class="tr-top">
        <div>
          <div class="tr-kicker">Panel de casos</div>
          <h2 class="tr-title">Traspasos recibidos</h2>
          <p class="tr-subtitle">
            Se muestran únicamente los casos en estado
            <strong>TRASPASO RECIBIDO</strong>.
          </p>
        </div>

        <div class="tr-summary">
          <v-card class="tr-summary-card" rounded="xl" elevation="0">
            <div class="tr-summary-label">Listos para lote</div>
            <div class="tr-summary-value">{{ totalListos }}</div>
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

        <div class="tr-actions">
          <v-chip class="tr-chip-count" size="large" label>
            {{ filteredItems.length }} resultados
          </v-chip>

          <v-btn
              color="primary"
              prepend-icon="mdi-package-variant-closed-plus"
              :disabled="selectedItems.length === 0"
              @click="openLoteModal"
          >
            Crear lote
          </v-btn>
        </div>
      </div>

      <div class="tr-selected" v-if="selectedItems.length">
        <v-icon size="18">mdi-check-circle-outline</v-icon>
        <span>{{ selectedItems.length }} traspaso(s) seleccionado(s)</span>
        <v-btn
            size="small"
            variant="text"
            color="error"
            @click="selected = []"
        >
          Limpiar
        </v-btn>
      </div>

      <div class="tr-table-wrap">
        <v-data-table
            v-model="selected"
            :headers="headers"
            :items="filteredItems"
            :items-per-page="10"
            class="tr-table"
            density="comfortable"
            item-value="id"
            show-select
            return-object
            mobile-breakpoint="md"
            @click:row="onRowClick"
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
                {{ item.venta.cliente.nombres }} {{item.venta.cliente.apellidos}}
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
                color="green-darken-2"
                size="small"
                label
                variant="tonal"
                class="font-weight-bold"
            >
              {{ item.estado }}
            </v-chip>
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
                  @click.stop="$emit('ver', item)"
              />
              <v-btn
                  icon="mdi-file-document-outline"
                  size="small"
                  variant="text"
                  @click.stop="$emit('detalle', item)"
              />
            </div>
          </template>

          <template #no-data>
            <div class="tr-empty">
              <v-icon size="42" class="mb-2">mdi-inbox-outline</v-icon>
              <div class="tr-empty-title">No hay traspasos listos</div>
              <div class="tr-empty-text">
                No se encontraron casos en estado TRASPASO RECIBIDO.
              </div>
            </div>
          </template>
        </v-data-table>
      </div>
    </v-card>

    <v-dialog v-model="loteDialog" max-width="720" persistent>
      <v-card class="lote-modal" rounded="xl" elevation="0">
        <div class="modal-head">
          <div>
            <div class="modal-kicker">Crear lote</div>
            <div class="modal-title">Confirmar lote de traspasos</div>
            <div class="modal-subtitle">
              Se enviarán {{ selectedItems.length }} traspaso(s) para crear el lote.
            </div>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              :disabled="creatingLote"
              @click="loteDialog = false"
          />
        </div>

        <div class="lote-count">
          <v-icon>mdi-package-variant-closed</v-icon>
          <span>{{ selectedItems.length }} seleccionado(s)</span>
        </div>

        <div class="lote-list">
          <div
              v-for="item in selectedItems"
              :key="item.id"
              class="lote-item"
          >
            <div>
              <div class="lote-code">{{ item.cod }}</div>
              <div class="lote-name">{{ item.nombre_solicitante }}</div>
              <div class="lote-sub">
                {{ getMotoLabel(item) }} · {{ formatTelefono(item) }}
              </div>
            </div>

            <v-chip size="small" color="green-darken-2" variant="tonal" label>
              {{ item.estado }}
            </v-chip>
          </div>
        </div>

        <div class="modal-actions">
          <v-btn
              variant="tonal"
              color="grey-darken-1"
              :disabled="creatingLote"
              @click="loteDialog = false"
          >
            Cerrar
          </v-btn>

          <v-btn
              color="primary"
              prepend-icon="mdi-send"
              :loading="creatingLote"
              @click="crearLote"
          >
            Crear lote
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type TraspasoItem = {
  id?: number | string
  uuid?: string
  cod?: string
  nombre_solicitante?: string
  estado?: string
  area_telefonica?: string
  num_telefono?: string
  email?: string
  created_at?: string
  venta_id?: number | string
  motocicleta_id?: number | string
  motocicleta_label?: string
  venta_label?: string
  motocicleta?: any
  venta?: any
}

const props = defineProps<{
  items: TraspasoItem[] | null
}>()

const emit = defineEmits<{
  (e: 'open-row', event: MouseEvent, item: TraspasoItem): void
  (e: 'reload'): void
  (e: 'ver', item: TraspasoItem): void
  (e: 'detalle', item: TraspasoItem): void
  (e: 'crear-lote', items: TraspasoItem[]): void
}>()

const search = ref('')
const selected = ref<TraspasoItem[]>([])
const loteDialog = ref(false)
const creatingLote = ref(false)

const headers = [
  { title: 'Código', key: 'cod', sortable: true },
  { title: 'Solicitante', key: 'nombre_solicitante', sortable: true },
  { title: 'Motocicleta', key: 'motocicleta', sortable: false },
  { title: 'Estado', key: 'estado', sortable: true },
  { title: 'Fecha', key: 'created_at', sortable: true },
  { title: '', key: 'actions', sortable: false, align: 'end' as const }
]

const estadoPermitido = 'TRASPASO RECIBIDO'

const sourceItems = computed(() => Array.isArray(props.items) ? props.items : [])

const filteredByEstado = computed(() => {
  return sourceItems.value.filter(item =>
      String(item.estado || '').trim().toUpperCase() === estadoPermitido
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

const totalListos = computed(() => filteredByEstado.value.length)

const selectedItems = computed(() => {
  return Array.isArray(selected.value) ? selected.value : []
})

function onRowClick(event: MouseEvent, row: any) {
  emit('open-row', event, row.item)
}

function openLoteModal() {
  if (!selectedItems.value.length) return
  loteDialog.value = true
}

async function crearLote() {
  if (!selectedItems.value.length) return

  creatingLote.value = true

  try {
    emit('crear-lotes', selectedItems.value)

    loteDialog.value = false
  } finally {
    creatingLote.value = false
  }
}

function getMotoLabel(item: TraspasoItem) {
  if (item.motocicleta_label) return item.motocicleta_label

  const articulo = item.motocicleta?.remision_articulo?.articulo

  const modelo =
      articulo?.modelo ||
      articulo?.nombre_articulo ||
      item.motocicleta?.modelo

  const marca = articulo?.marca?.nombre

  if (modelo && marca) return `${marca} ${modelo}`
  if (modelo) return modelo

  if (item.motocicleta?.label) return item.motocicleta.label
  if (item.motocicleta_id) return `Moto #${item.motocicleta_id}`

  return 'Sin motocicleta'
}

function getVentaLabel(item: TraspasoItem) {
  if (item.venta_label) return item.venta_label
  if (item.venta?.cod) return `Venta #${item.venta.cod}`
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
</script>

<style scoped>
.traspasos-listo {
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
  background: rgba(34, 197, 94, 0.12);
  color: #15803d;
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
  background: linear-gradient(135deg, rgba(34,197,94,0.10) 0%, rgba(15,79,151,0.08) 100%);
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
  margin-bottom: 12px;
}

.tr-search {
  max-width: 560px;
  width: 100%;
}

.tr-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tr-chip-count {
  flex: 0 0 auto;
  font-weight: 700;
}

.tr-selected {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #15803d;
  background: rgba(34, 197, 94, 0.10);
  border: 1px solid rgba(34, 197, 94, 0.18);
  border-radius: 14px;
  padding: 10px 12px;
  margin-bottom: 14px;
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

.tr-table :deep(tbody tr) {
  cursor: pointer;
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

.lote-modal {
  padding: 22px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 16px;
}

.modal-kicker {
  display: inline-flex;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.12);
  color: #15803d;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 10px;
}

.modal-title {
  font-size: 24px;
  font-weight: 900;
  color: #16324f;
}

.modal-subtitle {
  font-size: 14px;
  color: rgba(15, 23, 42, .68);
}

.lote-count {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  border-radius: 16px;
  padding: 12px 14px;
  color: #16324f;
  font-weight: 800;
  margin-bottom: 14px;
}

.lote-list {
  display: grid;
  gap: 10px;
  max-height: 360px;
  overflow: auto;
}

.lote-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: white;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.lote-code {
  font-weight: 900;
  color: #0f4f97;
}

.lote-name {
  font-weight: 800;
  color: #16324f;
}

.lote-sub {
  font-size: 12px;
  color: rgba(15, 23, 42, .62);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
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

  .tr-actions {
    align-items: stretch;
    flex-direction: column;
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

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions .v-btn {
    width: 100%;
  }

  .lote-item {
    flex-direction: column;
  }
}
</style>
