<template>
  <div class="recibos-wrap">
    <v-card class="section-card" elevation="0">
      <div class="section-title">
        <div>
          <h2>Recibos</h2>
          <p>{{ recibos.length }} recibos aplicados a la cuenta</p>
        </div>
      </div>
      <v-alert v-if="error" type="error" variant="tonal" class="ma-3">{{ error }}</v-alert>

      <div v-if="recibos.length" class="recibos-list">
        <button
            v-for="(recibo, i) in recibos"
            :key="recibo.id || recibo.codigo || i"
            class="recibo-row"
            type="button"
            @click="abrirRecibo(recibo)"
        >
          <div class="recibo-num">
            {{ i + 1 }}
          </div>

          <div class="recibo-info">
            <strong>{{ recibo.codigo || 'Sin referencia' }}</strong>
            <span>{{ recibo.fecha || 'Sin fecha' }}</span>
          </div>

          <div class="recibo-total">
            {{ money(recibo.total) }}
          </div>

          <v-icon size="20" class="recibo-icon">
            mdi-eye-outline
          </v-icon>
        </button>
      </div>

      <div v-else class="empty">
        No hay recibos registrados.
      </div>
    </v-card>

    <v-dialog
        v-model="dialogViewer"
        fullscreen
        transition="dialog-bottom-transition"
    >
      <v-card>
        <v-toolbar density="comfortable" color="primary">
          <v-toolbar-title>
            Recibo {{ selectedRecibo?.codigo || '' }}
          </v-toolbar-title>

          <v-spacer />
          <v-btn prepend-icon="mdi-printer" :disabled="!listo" @click="imprimir">Imprimir</v-btn>

          <v-btn icon @click="cerrarViewer">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pa-0 viewer-body">
          <iframe
              v-if="urlSelected"
              ref="visor"
              title="Vista previa del recibo"
              @load="listo = true"
              :src="urlSelected"
              class="viewer-frame"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-overlay
        :model-value="loading"
        class="align-center justify-center"
        persistent
    >
      <v-progress-circular
          color="primary"
          size="54"
          indeterminate
      />
    </v-overlay>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
const props = defineProps<{ venta: any }>()
const { $api2 } = useNuxtApp()
const recibos = computed(() => props.venta?.recibos ?? [])
const dialogViewer = ref(false)
const loading = ref(false)
const urlSelected = ref<string | null>(null)
const selectedRecibo = ref<any>(null)
const visor = ref<HTMLIFrameElement>()
const error = ref('')
const listo = ref(false)
let activo = true
const money = (value: number) => Number(value || 0).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })

async function abrirRecibo(recibo: any) {
  if (!recibo?.codigo || loading.value) return
  loading.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Blob>('documentos/recibo/' + encodeURIComponent(recibo.codigo) + '/pdf', {
      responseType: 'blob', timeout: 60000,
    })
    if (!activo) return
    if (!data.type.includes('application/pdf')) throw new Error('Documento inválido')
    urlSelected.value = URL.createObjectURL(data)
    selectedRecibo.value = recibo
    dialogViewer.value = true
  } catch {
    if (activo) error.value = 'No se pudo cargar el recibo desde la API de documentos.'
  } finally { loading.value = false }
}

function imprimir() {
  visor.value?.contentWindow?.focus()
  visor.value?.contentWindow?.print()
}
function limpiar() {
  if (urlSelected.value) URL.revokeObjectURL(urlSelected.value)
  urlSelected.value = null
  selectedRecibo.value = null
  listo.value = false
}
function cerrarViewer() { dialogViewer.value = false }
watch(dialogViewer, visible => { if (!visible) limpiar() })
onBeforeUnmount(() => { activo = false; limpiar() })
</script>

<style scoped>
.recibos-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-card {
  background: #ffffff;
  border: 1px solid #e5e9ef;
  border-radius: 20px;
  overflow: hidden;
}

.section-title {
  padding: 18px;
  border-bottom: 1px solid #edf0f4;
}

.section-title h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 950;
  color: #26313d;
}

.section-title p {
  margin: 5px 0 0;
  font-size: 13px;
  color: #667586;
}

.recibos-list {
  padding: 10px;
  display: flex;
  flex-direction: column;
}

.recibo-row {
  width: 100%;
  border: 0;
  border-bottom: 1px solid #edf0f4;
  background: #ffffff;
  padding: 12px 10px;
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto 28px;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: 0.18s ease;
}

.recibo-row:hover {
  background: #f5f9ff;
}

.recibo-num {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #eef5fc;
  color: #155a9c;
  font-size: 13px;
  font-weight: 950;
}

.recibo-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.recibo-info strong {
  font-size: 14px;
  font-weight: 950;
  color: #26313d;
}

.recibo-info span {
  font-size: 12px;
  color: #667586;
}

.recibo-total {
  font-size: 14px;
  font-weight: 950;
  color: #26313d;
  white-space: nowrap;
}

.recibo-icon {
  color: #155a9c;
  opacity: 0.8;
}

.empty {
  padding: 18px;
  color: #667586;
}

.viewer-body {
  height: calc(100vh - 56px);
  background: #f8fafc;
}

.viewer-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

@media (max-width: 700px) {
  .section-card {
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }

  .recibo-row {
    grid-template-columns: 34px minmax(0, 1fr) 24px;
  }

  .recibo-total {
    grid-column: 2 / 3;
    font-size: 13px;
  }
}
</style>
