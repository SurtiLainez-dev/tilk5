
<template>
  <v-dialog
      v-model="abierto"
      fullscreen
      transition="dialog-bottom-transition"
  >
    <v-card class="visor-card">
      <v-toolbar density="compact" color="white">
        <v-btn
            icon="mdi-close"
            variant="text"
            @click="abierto = false"
        />

        <v-icon
            icon="mdi-file-document-outline"
            color="primary"
            class="mr-2"
        />

        <v-toolbar-title class="visor-title">
          Documento de factura
        </v-toolbar-title>

        <v-spacer />

        <v-btn
            v-if="urlDocumento"
            icon="mdi-open-in-new"
            variant="text"
            :href="urlDocumento"
            target="_blank"
            title="Abrir documento"
        />
      </v-toolbar>

      <v-divider />

      <div class="visor-content">
        <div v-if="cargando" class="visor-loading">
          <v-progress-circular indeterminate color="primary" />
          <span>Cargando documento...</span>
        </div>

        <v-alert
            v-else-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="ma-4"
        >
          {{ error }}
        </v-alert>

        <iframe
            v-else-if="urlDocumento"
            :src="urlDocumento"
            class="visor-iframe"
            title="Documento de factura"
        />

        <div v-else class="visor-loading">
          No hay documento disponible.
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useUiStore} from "@app/store/ui";

const props = defineProps<{
  modelValue: boolean
  ruta: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const uiStore = useUiStore()

const abierto = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const cargando = ref(false)
const error = ref('')
const urlDocumento = ref('')

function resolverUrlDocumento(respuesta: any): string {
  if (typeof respuesta === 'string') {
    return respuesta
  }

  if (respuesta?.url) {
    return respuesta.url
  }

  if (respuesta?.data?.url) {
    return respuesta.data.url
  }

  if (respuesta?.data?.file) {
    return respuesta.data.file
  }

  return ''
}

async function cargarDocumento() {
  urlDocumento.value = ''
  error.value = ''

  if (!props.ruta) {
    error.value = 'La factura no tiene documento adjunto.'
    return
  }

  cargando.value = true

  try {
    const respuesta = await uiStore.leerDocumentoS3(
        props.ruta
    )

    urlDocumento.value = resolverUrlDocumento(respuesta)

    if (!urlDocumento.value) {
      throw new Error(
          'No se obtuvo una URL válida para visualizar el documento.'
      )
    }
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo cargar el documento.'
  } finally {
    cargando.value = false
  }
}

watch(
    () => [props.modelValue, props.ruta],
    () => {
      if (props.modelValue) {
        cargarDocumento()
      } else {
        urlDocumento.value = ''
      }
    },
    { immediate: true }
)
</script>

<style scoped>
.visor-card {
  display: flex;
  flex-direction: column;
  height: 100dvh;
}

.visor-title {
  font-size: 15px;
  font-weight: 700;
}

.visor-content {
  flex: 1;
  min-height: 0;
  background: #edf1f5;
}

.visor-iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: white;
}

.visor-loading {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 13px;
}
</style>
