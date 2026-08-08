<template>
  <v-dialog
      :model-value="modelValue"
      fullscreen
      persistent
      transition="dialog-bottom-transition"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="firma-card">
      <div class="firma-header">
        <div>
          <h3>Firma del cliente</h3>
          <p>{{ nombreCliente }}</p>
        </div>

        <v-btn icon="mdi-close" variant="text" @click="$emit('update:modelValue', false)" />
      </div>

      <v-divider />

      <div class="firma-body">
        <div class="firma-instruccion">
          <v-icon icon="mdi-draw" size="32" />
          <div>
            <strong>Firme dentro del recuadro</strong>
            <span>Use el dedo en tablet o celular.</span>
          </div>
        </div>

        <div class="canvas-wrap">
          <canvas ref="canvasRef" />
        </div>
      </div>

      <div class="firma-actions">
        <v-btn
            variant="tonal"
            prepend-icon="mdi-eraser"
            @click="limpiarFirma"
        >
          Limpiar
        </v-btn>

        <v-spacer />

        <v-btn
            color="primary"
            prepend-icon="mdi-content-save"
            :loading="loading"
            @click="guardarFirma"
        >
          Guardar firma y crear SDC
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'

import { useUiStore } from '~/store/ui'

const props = defineProps<{
  modelValue: boolean
  payload: any
  perfil: any
}>()

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'guardado',
      data: {
        firma_base64: string
        firmado_en: string
      }
  ): void
}>()

const useUi = useUiStore()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const signaturePad = ref<any>(null)
const loading = ref(false)

const nombreCliente = computed(() => {
  return [
    props.perfil?.nombres,
    props.perfil?.apellidos,
  ]
      .filter(Boolean)
      .join(' ')
      .trim()
})

watch(
    () => props.modelValue,
    async (value) => {
      if (!value) {
        destruirFirma()
        return
      }

      await nextTick()
      await iniciarFirma()
    }
)

onBeforeUnmount(() => {
  destruirFirma()
})

async function iniciarFirma() {
  const canvas = canvasRef.value

  if (!canvas) {
    return
  }

  destruirFirma()

  const module = await import('signature_pad')
  const SignaturePad = module.default

  resizeCanvas()

  signaturePad.value = new SignaturePad(
      canvas,
      {
        backgroundColor: 'rgb(255,255,255)',
        penColor: 'rgb(20,20,20)',
        minWidth: 1,
        maxWidth: 3,
      }
  )

  window.addEventListener(
      'resize',
      resizeCanvas
  )
}

function destruirFirma() {
  window.removeEventListener(
      'resize',
      resizeCanvas
  )

  if (signaturePad.value) {
    signaturePad.value.off()
    signaturePad.value = null
  }
}

function resizeCanvas() {
  const canvas = canvasRef.value

  if (!canvas) {
    return
  }

  const ratio = Math.max(
      window.devicePixelRatio || 1,
      1
  )

  const rect = canvas.getBoundingClientRect()

  canvas.width = Math.max(
      1,
      Math.floor(rect.width * ratio)
  )

  canvas.height = Math.max(
      1,
      Math.floor(rect.height * ratio)
  )

  const context = canvas.getContext('2d')

  if (context) {
    context.setTransform(
        ratio,
        0,
        0,
        ratio,
        0,
        0
    )
  }

  if (signaturePad.value) {
    signaturePad.value.clear()
  }
}

function limpiarFirma() {
  signaturePad.value?.clear()
}

async function guardarFirma() {
  if (
      !signaturePad.value ||
      signaturePad.value.isEmpty()
  ) {
    useUi.notify(
        'El cliente debe firmar antes de continuar.',
        'warning'
    )

    return
  }

  try {
    loading.value = true

    const firmaBase64 =
        signaturePad.value.toDataURL(
            'image/png'
        )

    emit(
        'guardado',
        {
          firma_base64: firmaBase64,
          firmado_en: new Date().toISOString(),
        }
    )
  } catch (error) {
    console.error(
        'Error al obtener la firma:',
        error
    )

    useUi.notify(
        'No se pudo procesar la firma del cliente.',
        'error'
    )
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.firma-card {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.firma-header {
  min-height: 74px;
  padding: 18px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.firma-header h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 900;
}

.firma-header p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.firma-body {
  flex: 1;
  padding: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.firma-instruccion {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: 16px;
  background: rgba(var(--v-theme-primary), 0.08);
}

.firma-instruccion strong,
.firma-instruccion span {
  display: block;
}

.firma-instruccion span {
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.canvas-wrap {
  flex: 1;
  border: 2px dashed rgba(var(--v-theme-primary), 0.55);
  border-radius: 22px;
  background: white;
  overflow: hidden;
}

.canvas-wrap canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
}

.firma-actions {
  padding: 14px 18px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
