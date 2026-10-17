<template>
  <div class="pa-4">
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <div>
        <div class="text-overline text-primary">
          VENTA SIN SDC
        </div>

        <div class="text-h6 font-weight-bold">
          Series de los artículos
        </div>

        <div class="text-body-2 text-medium-emphasis">
          Registra la serie y su fotografía para cada unidad.
        </div>
      </div>

      <v-chip color="primary" variant="tonal">
        {{ registros.length }}
        {{ registros.length === 1 ? 'unidad' : 'unidades' }}
      </v-chip>
    </div>

    <v-alert
        v-if="!registros.length"
        type="warning"
        variant="tonal"
        class="mb-4"
    >
      No hay artículos para registrar.
    </v-alert>

    <v-card
        v-for="registro in registros"
        :key="registro.key"
        variant="outlined"
        rounded="lg"
        class="mb-3"
    >
      <v-card-text>
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <div>
            <div class="font-weight-bold">
              {{ registro.nombre_articulo }}
            </div>

            <div class="text-caption text-medium-emphasis">
              Unidad {{ registro.unidad }} de {{ registro.cantidad }}
            </div>
          </div>

          <v-checkbox
              v-model="registro.requiere_serie"
              label="Requiere serie"
              color="primary"
              density="compact"
              hide-details
              @update:model-value="limpiarSiNoRequiere(registro)"
          />
        </div>

        <template v-if="registro.requiere_serie">
          <v-text-field
              v-model="registro.serie_fabricante"
              label="Número de serie"
              prepend-inner-icon="mdi-barcode"
              variant="outlined"
              density="comfortable"
              hide-details
              class="mb-3"
          />

          <v-file-input
              :key="registro.key + '-foto'"
              label="Fotografía de la serie"
              accept="image/*"
              prepend-icon="mdi-camera-outline"
              variant="outlined"
              density="comfortable"
              show-size
              hide-details
              @update:model-value="actualizarFoto(registro, $event)"
          />

          <v-img
              v-if="registro.preview"
              :src="registro.preview"
              max-height="180"
              contain
              class="mt-3 rounded-lg"
          />
        </template>

        <v-alert
            v-else
            type="info"
            variant="tonal"
            density="compact"
        >
          Esta unidad no requiere número de serie ni fotografía.
        </v-alert>
      </v-card-text>
    </v-card>

    <div class="d-flex justify-space-between align-center mt-4 ga-3">
      <v-btn
          variant="tonal"
          prepend-icon="mdi-arrow-left"
          @click="emit('volver')"
      >
        Volver
      </v-btn>

      <v-btn
          color="primary"
          prepend-icon="mdi-check"
          :disabled="!puedeContinuar"
          @click="continuar"
      >
        Continuar
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

interface RegistroSerie {
  key: string
  cuerpo_carrito_compra_id: number
  articulo_id: number
  nombre_articulo: string
  cantidad: number
  unidad: number
  requiere_serie: boolean
  serie_fabricante: string
  color: string | null
  foto_serie: File | null
  preview: string | null
}

const props = defineProps<{
  articulos: any[]
}>()

const emit = defineEmits<{
  (e: 'volver'): void
  (e: 'continuar', data: any[]): void
}>()

const registros = ref<RegistroSerie[]>([])

function liberarPreviews() {
  registros.value.forEach(registro => {
    if (registro.preview) {
      URL.revokeObjectURL(registro.preview)
    }
  })
}

watch(
    () => props.articulos,
    articulos => {
      liberarPreviews()

      const nuevos: RegistroSerie[] = []

      for (const item of articulos || []) {
        const cantidad = Math.max(
            0,
            Math.floor(Number(item.cantidad || 0))
        )

        for (let unidad = 1; unidad <= cantidad; unidad++) {
          nuevos.push({
            key: `${item.id}-${unidad}`,
            cuerpo_carrito_compra_id: Number(item.id),
            articulo_id: Number(
                item.articulo_id ?? item.articulo?.id
            ),
            nombre_articulo:
                item.articulo?.nombre_articulo ??
                item.nombre_articulo ??
                'Artículo',
            cantidad,
            unidad,
            requiere_serie: true,
            serie_fabricante: '',
            color: item.color ?? null,
            foto_serie: null,
            preview: null,
          })
        }
      }

      registros.value = nuevos
    },
    { immediate: true }
)

function actualizarFoto(registro: RegistroSerie, value: any) {
  if (registro.preview) {
    URL.revokeObjectURL(registro.preview)
  }

  const archivo = Array.isArray(value) ? value[0] : value

  registro.foto_serie =
      archivo instanceof File ? archivo : null

  registro.preview = registro.foto_serie
      ? URL.createObjectURL(registro.foto_serie)
      : null
}

function limpiarSiNoRequiere(registro: RegistroSerie) {
  if (registro.requiere_serie) return

  registro.serie_fabricante = ''
  actualizarFoto(registro, null)
}

const puedeContinuar = computed(() => {
  return (
      registros.value.length > 0 &&
      registros.value.every(registro => {
        if (!registro.requiere_serie) return true

        return (
            registro.serie_fabricante.trim().length > 0 &&
            registro.foto_serie instanceof File
        )
      })
  )
})

function continuar() {
  if (!puedeContinuar.value) return

  emit(
      'continuar',
      registros.value.map(registro => ({
        cuerpo_carrito_compra_id:
        registro.cuerpo_carrito_compra_id,
        articulo_id: registro.articulo_id,
        unidad: registro.unidad,
        requiere_serie: registro.requiere_serie,
        serie_fabricante: registro.requiere_serie
            ? registro.serie_fabricante.trim()
            : null,
        color: registro.color,
        foto_serie: registro.requiere_serie
            ? registro.foto_serie
            : null,
      }))
  )
}

onBeforeUnmount(liberarPreviews)
</script>
