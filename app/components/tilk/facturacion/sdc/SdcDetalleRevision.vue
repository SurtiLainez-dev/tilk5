<template>
  <div class="sdc-detail-page">
    <div class="sdc-container">
      <div class="page-header">
        <div class="header-left">
          <v-btn
              v-if="mostrarBotonVolver"
              icon="mdi-arrow-left"
              variant="tonal"
              color="primary"
              @click="emit('volver')"
          />

          <div>
            <div class="page-kicker">Solicitud de crédito</div>
            <h1>{{ detalle?.sdc?.codigo || 'Cargando SDC...' }}</h1>
            <p>
              {{ detalle?.cliente?.nombre_completo || 'Cliente' }}
            </p>
          </div>
        </div>

        <div class="header-actions">
          <div class="header-status">
            <v-chip
                v-if="detalle?.sdc"
                :color="colorEstado"
                variant="tonal"
                size="large"
            >
              {{ textoEstado }}
            </v-chip>
          </div>

          <div class="header-buttons">

            <v-btn
                color="red-darken-2"
                variant="flat"
                prepend-icon="mdi-file-pdf-box"
                @click="verPdf"
            >
              Ver PDF
            </v-btn>

            <v-btn
                variant="tonal"
                color="primary"
                prepend-icon="mdi-refresh"
                :loading="loading"
                @click="cargar"
            >
              Recargar
            </v-btn>

            <v-btn
                v-if="puedeDecidir"
                color="primary"
                prepend-icon="mdi-gavel"
                @click="dialogDecision = true"
            >
              Tomar decisión
            </v-btn>

          </div>
        </div>
      </div>

      <div v-if="loading && !detalle" class="state-box">
        <v-progress-circular indeterminate color="primary" size="52" />
        <span>Cargando solicitud de crédito...</span>
      </div>

      <div v-else-if="error" class="state-box">
        <v-icon icon="mdi-alert-circle-outline" size="58" color="error" />
        <strong>No se pudo cargar la solicitud</strong>
        <span>{{ error }}</span>
        <v-btn color="primary" @click="cargar">Intentar nuevamente</v-btn>
      </div>

      <template v-else-if="detalle">
        <SdcAlertasCredito :alertas="detalle.alertas" />

        <SdcResumen
            :sdc="detalle.sdc"
            :vendedor="detalle.vendedor"
            :sucursal="detalle.sucursal"
        />

        <v-tabs
            v-model="tab"
            color="primary"
            class="detail-tabs"
            show-arrows
        >
          <v-tab value="cliente">Cliente</v-tab>
          <v-tab value="compra">Compra y plan</v-tab>
          <v-tab value="documentos">Documentos</v-tab>
          <v-tab value="comentarios">Comentarios</v-tab>
        </v-tabs>

        <v-window v-model="tab" class="detail-window">
          <v-window-item value="cliente">
            <div class="sections-grid">
              <SdcLimiteCredito
                  :limite="detalle.limite_credito_actual"
                  :snapshot="detalle.limite_credito_snapshot"
                  :sdc="detalle.sdc"
              />

              <SdcDatosCliente :cliente="detalle.cliente" />
              <SdcReferencias :referencias="detalle.referencias" />
              <SdcDirecciones :direcciones="detalle.direcciones" />
            </div>
          </v-window-item>

          <v-window-item value="compra">
            <div class="sections-stack">
              <SdcArticulosPlanes :planes="detalle.planes" />
              <SdcCalendarioCuotas :cuotas="detalle.cuotas" />
            </div>
          </v-window-item>

          <v-window-item value="documentos">
            <SdcDocumentos :documentos="detalle.documentos" />
          </v-window-item>

          <v-window-item value="comentarios">
            <SdcComentarios
                :codigo="codigo"
                :comentarios="detalle.comentarios"
                @guardado="comentarioGuardado"
            />
          </v-window-item>
        </v-window>

        <SdcDecisionModal
            v-model="dialogDecision"
            :codigo="codigo"
            :sdc="detalle.sdc"
            @guardado="decisionGuardada"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { SdcV2Service } from '~/services/ventas/sdc.service'
import SdcAlertasCredito from './SdcAlertasCredito.vue'
import SdcResumen from './SdcResumen.vue'
import SdcLimiteCredito from './SdcLimiteCredito.vue'
import SdcDatosCliente from './SdcDatosCliente.vue'
import SdcReferencias from './SdcReferencias.vue'
import SdcDirecciones from './SdcDirecciones.vue'
import SdcDocumentos from './SdcDocumentos.vue'
import SdcArticulosPlanes from './SdcArticulosPlanes.vue'
import SdcCalendarioCuotas from './SdcCalendarioCuotas.vue'
import SdcComentarios from './SdcComentarios.vue'
import SdcDecisionModal from './SdcDecisionModal.vue'
import {useUiStore} from "~/store/ui";


const props = withDefaults(defineProps<{
  codigo: string
  contexto?: 'FACTURACION' | 'TK'
  mostrarBotonVolver?: boolean
}>(), {
  contexto: 'FACTURACION',
  mostrarBotonVolver: true,
})
const useUi = useUiStore();
const emit = defineEmits<{
  (e: 'volver'): void
  (e: 'actualizado', data: any): void
}>()

const { obtenerSdcPorCodigo, printSdc } = SdcV2Service()

const detalle = ref<any>(null)
const loading = ref(false)
const error = ref('')
const tab = ref('cliente')
const dialogDecision = ref(false)

const puedeDecidir = computed(() => {
  return detalle.value?.sdc?.estado_revision === 'EN_REVISION'
})

const colorEstado = computed(() => {
  const estado = detalle.value?.sdc?.estado_revision

  if (estado === 'APROBADO') return 'success'
  if (estado === 'RECHAZADO') return 'error'
  if (estado === 'DEVUELTO') return 'warning'
  return 'info'
})

const textoEstado = computed(() => {
  const estado = detalle.value?.sdc?.estado_revision

  const textos: Record<string, string> = {
    EN_REVISION: 'Pendiente de revisión',
    APROBADO: 'Aprobada',
    RECHAZADO: 'Rechazada',
    DEVUELTO: 'Devuelta para corrección',
    CANCELADO: 'Cancelada',
    CONVERTIDO_VENTA: 'Convertida en venta',
  }

  return textos[estado] ?? estado ?? 'Sin estado'
})

watch(
    () => props.codigo,
    () => cargar()
)

onMounted(() => cargar())
function comentarioGuardado(comentario: any) {
  if (!detalle.value) return

  if (!Array.isArray(detalle.value.comentarios)) {
    detalle.value.comentarios = []
  }

  const yaExiste = detalle.value.comentarios.some((item: any) => {
    return Number(item.id) === Number(comentario.id)
  })

  if (!yaExiste) {
    detalle.value.comentarios.unshift(comentario)
  }

  emit('actualizado', {
    tipo: 'COMENTARIO',
    data: comentario,
  })
}
async function cargar() {
  if (!props.codigo) return

  try {
    loading.value = true
    error.value = ''

    const response = await obtenerSdcPorCodigo(props.codigo)
    detalle.value = response.data
  } catch (exception: any) {
    error.value =
        exception?.response?.data?.message ??
        'No se pudo cargar la solicitud.'
  } finally {
    loading.value = false
  }
}

async function decisionGuardada(data: any) {
  dialogDecision.value = false
  await cargar()
  emit('actualizado', data)
}

const verPdf = async ()=>{
  const token = await useUi.solicitarTokenDocumento();
  await printSdc(token, props.codigo);
}
</script>

<style scoped>
.sdc-detail-page {
  min-height: 100%;
  padding: 24px;
  background: rgb(var(--v-theme-background));
}

.sdc-container {
  width: min(1280px, 100%);
  margin: 0 auto;
}

.page-header,
.header-left,
.header-actions {
  display: flex;
  align-items: center;
}
.header-actions{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:18px;
  flex-wrap:wrap;
  margin-top:20px;
}

.header-status{
  flex:1;
  min-width:220px;
}

.header-buttons{
  display:flex;
  gap:12px;
  flex-wrap:wrap;
  justify-content:flex-end;
}

.header-buttons .v-btn{
  min-width:165px;
}
.page-header {
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.header-left,
.header-actions {
  gap: 14px;
}

.header-left h1 {
  margin: 0;
  font-size: clamp(24px, 4vw, 38px);
}

.header-left p {
  margin: 4px 0 0;
  color: rgba(var(--v-theme-on-background), 0.6);
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.detail-tabs {
  margin-top: 22px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 18px;
  background: rgb(var(--v-theme-surface));
}

.detail-window {
  margin-top: 18px;
}

.sections-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.sections-stack {
  display: grid;
  gap: 18px;
}

.state-box {
  min-height: 460px;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  text-align: center;
}

@media (max-width: 900px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .sections-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .sdc-detail-page {
    padding: 12px;
  }

  .header-left {
    align-items: flex-start;
  }

  .header-actions .v-btn {
    flex: 1;
  }
}
</style>
