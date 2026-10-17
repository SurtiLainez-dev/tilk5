
<template>
  <div class="factura-workspace">
    <!-- ENCABEZADO -->
    <div class="factura-header">
      <div class="factura-heading">
        <v-icon
            icon="mdi-file-document-check-outline"
            color="primary"
            size="22"
        />

        <div>
          <div class="factura-title">
            Factura del proveedor
          </div>
          <div class="factura-subtitle">
            Documento vinculado a esta garantía
          </div>
        </div>
      </div>

      <v-btn
          color="primary"
          variant="flat"
          size="small"
          prepend-icon="mdi-magnify"
          :disabled="!slug"
          @click="abrirBuscador"
      >
        Buscar factura
      </v-btn>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-3"
    >
      {{ error }}
    </v-alert>

    <!-- FACTURA ACTUAL -->
    <div class="tabla-container">
      <v-table density="compact" class="facturas-tabla">
        <thead>
        <tr>
          <th>Código</th>
          <th>N.º factura</th>
          <th>Fecha</th>
          <th class="text-end">Total</th>
          <th>Documento</th>
          <th>Estado</th>
        </tr>
        </thead>

        <tbody>
        <tr v-if="cargando && !facturas.length">
          <td colspan="6" class="text-center py-6">
            <v-progress-circular
                indeterminate
                size="20"
                width="2"
                color="primary"
            />
          </td>
        </tr>

        <tr v-else-if="!facturaActualData">
          <td colspan="6" class="empty-table">
            <v-icon
                icon="mdi-file-document-outline"
                size="25"
                color="grey-lighten-1"
            />
            <span>
                No hay ninguna factura vinculada.
              </span>
          </td>
        </tr>

        <tr v-else>
          <td class="font-weight-bold">
            {{ facturaActualData.cod || facturaActualData.id }}
          </td>

          <td>
            {{ facturaActualData.num_factura || '—' }}
          </td>

          <td>
            {{ formatearFecha(facturaActualData.fecha_facturada) }}
          </td>

          <td class="text-end font-weight-bold">
            {{ formatearTotal(facturaActualData.total) }}
          </td>

          <td>
            <v-btn
                v-if="facturaActualData.file_subir"
                variant="text"
                color="primary"
                size="small"
                prepend-icon="mdi-eye-outline"
                @click="verDocumento(facturaActualData)"
            >
              Ver documento
            </v-btn>

            <span v-else class="text-medium-emphasis">
                Sin documento
              </span>
          </td>

          <td>
            <v-chip
                color="success"
                variant="tonal"
                size="x-small"
            >
              Vinculada
            </v-chip>
          </td>
        </tr>
        </tbody>
      </v-table>
    </div>

    <!-- MODAL BUSCADOR -->
    <v-dialog
        v-model="modalBuscar"
        max-width="1100"
        scrollable
    >
      <v-card class="buscador-card">
        <v-card-title class="modal-header">
          <div class="d-flex align-center ga-2">
            <v-icon icon="mdi-magnify" color="primary" />
            <div>
              <div class="modal-title">Buscar factura</div>
              <div class="modal-subtitle">
                Facturas que incluyen el artículo de esta garantía
              </div>
            </div>
          </div>

          <v-spacer />

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="modalBuscar = false"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="modal-body">
          <v-text-field
              v-model="busqueda"
              placeholder="Buscar por código, número de factura o ID..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              class="mb-3"
          />

          <v-alert
              v-if="error"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-3"
          >
            {{ error }}
          </v-alert>

          <div class="tabla-container">
            <v-table
                density="compact"
                class="facturas-tabla modal-table"
                fixed-header
                height="420"
            >
              <thead>
              <tr>
                <th style="width: 45px"></th>
                <th>Código</th>
                <th>N.º factura</th>
                <th>Fecha</th>
                <th class="text-end">Total</th>
                <th>Documento</th>
                <th>Disponibilidad</th>
              </tr>
              </thead>

              <tbody>
              <tr v-if="cargando">
                <td colspan="7" class="text-center py-8">
                  Cargando facturas...
                </td>
              </tr>

              <tr v-else-if="!facturasFiltradas.length">
                <td colspan="7" class="text-center py-8">
                  No se encontraron facturas.
                </td>
              </tr>

              <tr
                  v-for="factura in facturasFiltradas"
                  v-else
                  :key="factura.id"
                  :class="{
                    'factura-ocupada': factura.usada_otra_ficha,
                    'factura-seleccionada': seleccionada === factura.id
                  }"
                  @click="seleccionarFactura(factura)"
              >
                <td>
                  <v-radio
                      :model-value="seleccionada"
                      :value="factura.id"
                      :disabled="factura.usada_otra_ficha"
                      color="primary"
                      density="compact"
                      hide-details
                      @click.stop="seleccionarFactura(factura)"
                  />
                </td>

                <td class="font-weight-bold">
                  {{ factura.cod || factura.id }}
                </td>

                <td>
                  {{ factura.num_factura || '—' }}
                </td>

                <td>
                  {{ formatearFecha(factura.fecha_facturada) }}
                </td>

                <td class="text-end">
                  {{ formatearTotal(factura.total) }}
                </td>

                <td>
                  <v-btn
                      v-if="factura.file_subir"
                      color="primary"
                      variant="text"
                      size="small"
                      prepend-icon="mdi-eye-outline"
                      @click.stop="verDocumento(factura)"
                  >
                    Ver documento
                  </v-btn>

                  <span v-else class="text-medium-emphasis">
                      Sin documento
                    </span>
                </td>

                <td>
                  <v-chip
                      v-if="factura.es_actual"
                      color="success"
                      variant="tonal"
                      size="x-small"
                  >
                    Actual
                  </v-chip>

                  <v-tooltip
                      v-else-if="factura.usada_otra_ficha"
                      :text="`Usada en ${factura.ficha_uso_cod || factura.ficha_uso_id}`"
                  >
                    <template #activator="{ props: tooltipProps }">
                      <v-chip
                          v-bind="tooltipProps"
                          color="error"
                          variant="tonal"
                          size="x-small"
                      >
                        No disponible
                      </v-chip>
                    </template>
                  </v-tooltip>

                  <v-chip
                      v-else
                      color="primary"
                      variant="tonal"
                      size="x-small"
                  >
                    Disponible
                  </v-chip>
                </td>
              </tr>
              </tbody>
            </v-table>
          </div>
        </v-card-text>

        <v-divider />

        <v-card-actions class="modal-footer">
          <span class="text-caption text-medium-emphasis">
            {{ facturasFiltradas.length }} facturas encontradas
          </span>

          <v-spacer />

          <v-btn
              variant="text"
              @click="modalBuscar = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-content-save-outline"
              :disabled="!puedeVincular"
              :loading="guardando"
              @click="guardarVinculacion"
          >
            Vincular factura
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- VISOR S3 -->
    <GarantiaDocumentoS3
        v-model="modalDocumento"
        :ruta="rutaDocumento"
    />

    <v-snackbar
        v-model="snackbar"
        color="success"
        timeout="3000"
    >
      Factura vinculada correctamente.
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toRef, watch } from 'vue'
import GarantiaDocumentoS3 from './GarantiaDocumentoS3.vue'

import {
  useGarantiaFacturas,
  type GarantiaFacturaProveedor
} from '@/composables/sac/useGarantiaFacturas'

const props = defineProps<{
  slug: string
  facturaActual?: number | null
}>()

const emit = defineEmits<{
  actualizado: []
}>()

const {
  facturas,
  cargando,
  guardando,
  error,
  seleccionada,
  facturaSeleccionada,
  cargar,
  vincular
} = useGarantiaFacturas(toRef(props, 'slug'))

const modalBuscar = ref(false)
const modalDocumento = ref(false)
const rutaDocumento = ref<string | null>(null)
const busqueda = ref('')
const snackbar = ref(false)

const facturaActualData = computed(() =>
    facturas.value.find(
        factura => Number(factura.id) === Number(props.facturaActual)
    ) || null
)

const facturasFiltradas = computed(() => {
  const texto = (busqueda.value || '').trim().toLowerCase()

  if (!texto) return facturas.value

  return facturas.value.filter(factura => {
    return [
      factura.id,
      factura.cod,
      factura.num_factura,
      factura.ficha_uso_cod
    ]
        .filter(valor => valor !== null && valor !== undefined)
        .some(valor =>
            String(valor).toLowerCase().includes(texto)
        )
  })
})

const puedeVincular = computed(() =>
    !!facturaSeleccionada.value &&
    !facturaSeleccionada.value.usada_otra_ficha &&
    Number(facturaSeleccionada.value.id) !==
    Number(props.facturaActual)
)

function seleccionarFactura(factura: GarantiaFacturaProveedor) {
  if (factura.usada_otra_ficha) return

  seleccionada.value = factura.id
}

async function abrirBuscador() {
  busqueda.value = ''
  seleccionada.value = props.facturaActual || null
  modalBuscar.value = true
  await cargar()
}

function verDocumento(factura: GarantiaFacturaProveedor) {
  if (!factura.file_subir) return

  rutaDocumento.value = factura.file_subir
  modalDocumento.value = true
}

async function guardarVinculacion() {
  if (!puedeVincular.value || !seleccionada.value) return

  const correcto = await vincular(seleccionada.value)

  if (!correcto) return

  modalBuscar.value = false
  snackbar.value = true
  emit('actualizado')
}

function formatearFecha(valor: string | null) {
  if (!valor) return '—'

  const fecha = new Date(
      /^\d{4}-\d{2}-\d{2}$/.test(valor)
          ? `${valor}T12:00:00`
          : valor
  )

  if (Number.isNaN(fecha.getTime())) return valor

  return fecha.toLocaleDateString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function formatearTotal(valor: number | string) {
  const numero = Number(valor || 0)

  return new Intl.NumberFormat('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numero)
}

watch(
    () => props.slug,
    () => {
      modalBuscar.value = false
      cargar()
    }
)

onMounted(cargar)
</script>

<style scoped>
.factura-workspace {
  width: 100%;
  min-width: 0;
}

.factura-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.factura-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.factura-title {
  font-size: 14px;
  font-weight: 800;
}

.factura-subtitle {
  font-size: 11px;
  color: #8794a3;
  margin-top: 3px;
}

.tabla-container {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5eaf0;
  border-radius: 9px;
}

.facturas-tabla {
  min-width: 690px;
  font-size: 12px;
}

.facturas-tabla :deep(th) {
  background: #f5f8fb !important;
  font-size: 11px !important;
  font-weight: 800 !important;
  color: #667587 !important;
  white-space: nowrap;
}

.facturas-tabla :deep(td) {
  height: 44px !important;
  font-size: 12px;
}

.empty-table {
  height: 130px !important;
  text-align: center;
  color: #8b97a5;
}

.empty-table .v-icon {
  display: block;
  margin: 0 auto 8px;
}

.buscador-card {
  border-radius: 12px !important;
}

.modal-header {
  display: flex;
  align-items: center;
  padding: 16px 18px;
}

.modal-title {
  font-size: 15px;
  font-weight: 800;
}

.modal-subtitle {
  font-size: 11px;
  color: #8995a2;
  margin-top: 3px;
}

.modal-body {
  padding: 16px 18px !important;
}

.modal-table :deep(tbody tr) {
  cursor: pointer;
}

.modal-table :deep(tbody tr:hover) {
  background: #f0f9fd;
}

.factura-ocupada {
  opacity: .58;
  cursor: not-allowed !important;
}

.factura-seleccionada {
  background: #eaf7fd !important;
}

.modal-footer {
  padding: 12px 18px;
}

@media (max-width: 600px) {
  .factura-header {
    align-items: flex-start;
  }

  .factura-header > .v-btn {
    width: 100%;
  }

  .modal-header {
    padding: 12px;
  }

  .modal-body {
    padding: 10px !important;
  }

  .modal-footer {
    padding: 10px;
  }
}
</style>
