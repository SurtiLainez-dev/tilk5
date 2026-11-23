<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  CajaVentaContadoMotocicletasService,
  type MotocicletaDisponible,
  type InventarioMotocicletas,
} from '@app/services/caja/venta-contado/caja-venta-contado-motocicletas.service'

const props = defineProps<{
  modelValue: boolean
  articuloSlug: string
  carritoSlug: string | null
  nombreArticulo?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  vinculada: [carritoSlug: string]
}>()

const service = CajaVentaContadoMotocicletasService()

const abierto = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const cargando = ref(false)
const guardando = ref(false)
const error = ref<string | null>(null)
const busqueda = ref('')
const inventario = ref<InventarioMotocicletas | null>(null)
const seleccionada = ref<MotocicletaDisponible | null>(null)
const confirmar = ref(false)

let consultaActual = 0

const motocicletas = computed(() => inventario.value?.motocicletas ?? [])

const filtradas = computed(() => {
  const buscar = busqueda.value.trim().toLowerCase()
  if (!buscar) return motocicletas.value

  return motocicletas.value.filter((item) => {
    const campos = [
      item.remision_articulo.serie_sistema,
      item.remision_articulo.serie_fabricante,
      item.motocicleta.chasis,
      item.motocicleta.motor,
      item.motocicleta.color,
      item.motocicleta.placa,
      item.motocicleta.anio,
    ]
    return campos.some(valor => String(valor ?? '').toLowerCase().includes(buscar))
  })
})

const tieneIdentificador = (item: MotocicletaDisponible) =>
    item.remision_articulo_id !== undefined &&
    item.remision_articulo_id !== null &&
    String(item.remision_articulo_id).trim() !== ''

const puedeVincular = (item: MotocicletaDisponible) =>
    item.disponible_para_vincular && tieneIdentificador(item)

const cargar = async () => {
  const consulta = ++consultaActual
  cargando.value = true
  error.value = null
  inventario.value = null
  seleccionada.value = null
  confirmar.value = false

  try {
    if (!props.articuloSlug) throw new Error('No se identificó el artículo.')

    const resultado = await service.consultar(props.articuloSlug)
    if (consulta !== consultaActual) return

    inventario.value = resultado
  } catch (e: unknown) {
    if (consulta === consultaActual) error.value = service.obtenerMensajeError(e)
  } finally {
    if (consulta === consultaActual) cargando.value = false
  }
}

const seleccionar = (item: MotocicletaDisponible) => {
  if (!item.disponible_para_vincular || guardando.value) return

  error.value = null

  if (!tieneIdentificador(item)) {
    error.value = 'La API todavía no devuelve el identificador necesario para vincular esta motocicleta.'
    return
  }

  if (!props.carritoSlug) {
    error.value = 'Primero debes guardar el carrito para vincular una motocicleta.'
    return
  }

  seleccionada.value = item
  confirmar.value = true
}

const guardar = async () => {
  if (!seleccionada.value || !props.carritoSlug || guardando.value) return

  const id = seleccionada.value.remision_articulo_id
  if (id === undefined || id === null) return

  guardando.value = true
  error.value = null

  try {
    await service.vincular(props.carritoSlug, {
      articulo_slug: props.articuloSlug,
      remision_articulo_id: id,
    })

    confirmar.value = false
    emit('vinculada', props.carritoSlug)
    abierto.value = false
  } catch (e: unknown) {
    error.value = service.obtenerMensajeError(e)
    confirmar.value = false
  } finally {
    guardando.value = false
  }
}

const cerrar = () => {
  if (guardando.value) return
  abierto.value = false
}

watch(
    () => [props.modelValue, props.articuloSlug],
    ([visible]) => {
      if (visible) {
        busqueda.value = ''
        void cargar()
      } else {
        consultaActual++
        seleccionada.value = null
        confirmar.value = false
      }
    },
    { immediate: true },
)
</script>

<template>
  <v-dialog
      v-model="abierto"
      location="right"
      transition="dialog-bottom-transition"
      :max-width="520"
      scrollable
      class="drawer-motocicletas"
  >
    <v-card class="drawer-motocicletas-panel" rounded="0">
      <div class="d-flex flex-column h-100">
        <div class="pa-4 d-flex align-center ga-3">
          <v-avatar color="primary" variant="tonal" rounded="lg">
            <v-icon icon="mdi-motorbike" />
          </v-avatar>

          <div class="flex-grow-1">
            <div class="text-subtitle-1 font-weight-bold">
              Vincular motocicleta
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ nombreArticulo || inventario?.articulo.nombre_articulo || 'Seleccionar unidad física' }}
            </div>
          </div>

          <v-btn icon="mdi-close" variant="text" size="small" :disabled="guardando" @click="cerrar" />
        </div>

        <v-divider />

        <div class="pa-4 pb-2">
          <v-text-field
              v-model="busqueda"
              label="Buscar motocicleta"
              placeholder="Chasis, motor, serie o color"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
          />

          <div class="d-flex align-center justify-space-between mt-3">
                    <span class="text-caption text-medium-emphasis">
                        {{ filtradas.length }} motocicletas
                    </span>

            <v-btn
                prepend-icon="mdi-refresh"
                variant="text"
                size="small"
                :loading="cargando"
                :disabled="guardando"
                @click="cargar"
            >
              Recargar
            </v-btn>
          </div>
        </div>

        <div class="flex-grow-1 overflow-y-auto pa-4 pt-2">
          <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3">
            {{ error }}
          </v-alert>

          <v-alert
              v-if="!carritoSlug"
              type="warning"
              variant="tonal"
              density="compact"
              class="mb-3"
          >
            Debes guardar el carrito antes de vincular una motocicleta.
          </v-alert>

          <template v-if="inventario?.advertencias.length">
            <v-alert
                v-for="(advertencia, index) in inventario.advertencias"
                :key="index"
                type="warning"
                variant="tonal"
                density="compact"
                class="mb-3"
            >
              {{ advertencia.message }}
            </v-alert>
          </template>

          <div v-if="cargando" class="text-center py-10">
            <v-progress-circular indeterminate color="primary" />
            <div class="text-body-2 mt-3">Consultando motocicletas de la sucursal...</div>
          </div>

          <div v-else-if="!filtradas.length" class="text-center py-10 text-medium-emphasis">
            <v-icon icon="mdi-motorbike-off" size="42" class="mb-3" />
            <div>No hay motocicletas disponibles para mostrar.</div>
          </div>

          <v-card
              v-for="(item, index) in cargando ? [] : filtradas"
              :key="`${item.remision_articulo.serie_sistema}-${index}`"
              variant="outlined"
              rounded="lg"
              class="mb-3"
          >
            <v-card-text class="pa-3">
              <div class="d-flex align-center justify-space-between ga-2 mb-3">
                <div class="font-weight-bold text-body-2">
                  {{ item.motocicleta.modelo || 'Motocicleta' }}
                </div>

                <v-chip
                    size="x-small"
                    :color="item.inventario.tipo === 'NUEVO' ? 'success' : 'info'"
                    variant="tonal"
                >
                  {{ item.inventario.tipo }}
                </v-chip>
              </div>

              <v-row dense class="text-caption">
                <v-col cols="6">
                  <span class="text-medium-emphasis">Chasis</span>
                  <div class="font-weight-bold">{{ item.motocicleta.chasis }}</div>
                </v-col>
                <v-col cols="6">
                  <span class="text-medium-emphasis">Motor</span>
                  <div class="font-weight-bold">{{ item.motocicleta.motor }}</div>
                </v-col>
                <v-col cols="6">
                  <span class="text-medium-emphasis">Color</span>
                  <div>{{ item.motocicleta.color }}</div>
                </v-col>
                <v-col cols="6">
                  <span class="text-medium-emphasis">Año</span>
                  <div>{{ item.motocicleta.anio }}</div>
                </v-col>
                <v-col cols="12">
                  <span class="text-medium-emphasis">Serie fabricante</span>
                  <div>{{ item.remision_articulo.serie_fabricante || 'Sin serie' }}</div>
                </v-col>
              </v-row>

              <v-alert
                  v-if="item.advertencia"
                  type="warning"
                  variant="tonal"
                  density="compact"
                  class="mt-3"
              >
                {{ item.advertencia }}
              </v-alert>

              <v-btn
                  block
                  color="primary"
                  variant="tonal"
                  size="small"
                  class="mt-3"
                  :disabled="!item.disponible_para_vincular || !carritoSlug || guardando"
                  @click="seleccionar(item)"
              >
                Seleccionar motocicleta
              </v-btn>
            </v-card-text>
          </v-card>
        </div>

        <v-divider />

        <div class="pa-3 d-flex justify-end">
          <v-btn variant="outlined" :disabled="guardando" @click="cerrar">Cerrar</v-btn>
        </div>
      </div>
    </v-card>
  </v-dialog>

  <v-dialog v-model="confirmar" max-width="440" persistent>
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center ga-2 pa-4">
        <v-icon icon="mdi-motorbike" color="primary" />
        Confirmar vinculación
      </v-card-title>

      <v-divider />

      <v-card-text v-if="seleccionada" class="pa-4">
        <p class="mb-3">
          La siguiente motocicleta se vinculará al carrito:
        </p>

        <div class="font-weight-bold">
          {{ seleccionada.motocicleta.modelo || nombreArticulo }}
        </div>
        <div class="text-body-2 mt-2">
          Chasis: {{ seleccionada.motocicleta.chasis }}
        </div>
        <div class="text-body-2">
          Motor: {{ seleccionada.motocicleta.motor }}
        </div>

        <v-alert type="info" variant="tonal" density="compact" class="mt-4">
          Al confirmar se guardará la vinculación en el carrito.
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn variant="outlined" :disabled="guardando" @click="confirmar = false">
          Cancelar
        </v-btn>
        <v-spacer />
        <v-btn color="primary" :loading="guardando" @click="guardar">
          Confirmar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.drawer-motocicletas {
  max-width: 100vw;
}
.drawer-motocicletas-panel {
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

@media (max-width: 600px) {
  .drawer-motocicletas {
    width: 100vw !important;
    max-width: 100vw !important;
  }
}
</style>
