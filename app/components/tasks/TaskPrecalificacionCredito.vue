<template>
  <div class="pre-page">
    <div class="pre-container">

      <div class="pre-header">
        <div>
          <p class="kicker">Proceso relacionado</p>
          <h2>Precalificación de crédito</h2>
          <span v-if="precalificacion?.cod" class="cod">{{ precalificacion.cod }}</span>
        </div>

        <v-chip color="cyan" variant="tonal" size="large">
          {{ precalificacion?.estado_precalificacion?.nombre || 'ENVIADO SIN VALIDAR' }}
        </v-chip>
      </div>

      <v-progress-linear v-if="loading" indeterminate color="cyan" class="mb-4" />

      <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
        {{ error }}
      </v-alert>

      <template v-if="precalificacion">

        <div v-if="vista === 'resumen'" class="view-wrap">
          <v-card class="section-card" elevation="0">
            <div class="section-title">
              <v-icon>mdi-account</v-icon>
              Cliente
            </div>
            <div class="grid">
              <InfoItem label="Cliente" :value="nombreCliente" />
              <InfoItem label="Identidad" :value="precalificacion.cliente?.identidad" />
              <InfoItem label="Teléfono" :value="precalificacion.telefono || precalificacion.cliente?.telefono" />
              <InfoItem label="Email" :value="precalificacion.cliente?.email" />
            </div>
          </v-card>

          <v-card class="section-card" elevation="0">
            <div class="section-title">
              <v-icon>mdi-cash-multiple</v-icon>
              Solicitud
            </div>

            <div class="grid">
              <InfoItem label="Límite solicitado" :value="money(precalificacion.limite_solicitado)" />
              <InfoItem label="Límite aprobado" :value="money(precalificacion.limite_aprobado)" />
              <InfoItem label="Forma pago solicitada" :value="precalificacion.forma_pago_solicitado" />
              <InfoItem label="Forma pago aprobada" :value="precalificacion.forma_pago_aprobado" />
              <InfoItem label="Fecha abono solicitado" :value="precalificacion.fecha_abono_solicitado" />
              <InfoItem label="Fecha abono aprobado" :value="precalificacion.fecha_abono_aprobado" />
              <InfoItem label="Sin prima solicitado" :value="precalificacion.sin_prima_solicitado ? 'Sí' : 'No'" />
              <InfoItem label="Sin prima aprobado" :value="precalificacion.sin_prima_aprobado ? 'Sí' : 'No'" />
            </div>
          </v-card>

          <v-card v-if="precalificacion.articulo" class="section-card" elevation="0">
            <div class="section-title">
              <v-icon>mdi-package-variant</v-icon>
              Artículo
            </div>

            <div class="grid">
              <InfoItem label="Código" :value="precalificacion.articulo?.codigo" />
              <InfoItem label="Artículo" :value="precalificacion.articulo?.nombre_articulo || precalificacion.articulo?.nombre" />
              <InfoItem label="Modelo" :value="precalificacion.articulo?.modelo" />
              <InfoItem label="Marca" :value="precalificacion.articulo?.marca?.nombre" />
            </div>
          </v-card>

          <v-card class="section-card" elevation="0">
            <div class="section-title">
              <v-icon>mdi-file-check</v-icon>
              Validaciones
            </div>

            <div class="grid">
              <InfoItem label="Fecha cierre" :value="precalificacion.fecha_cerrado" />
              <InfoItem label="Comentario" :value="precalificacion.comentario" />
              <InfoItem label="Firma" :value="precalificacion.firma_path ? 'Guardada' : 'No registrada'" />
            </div>
          </v-card>

          <div class="main-actions">
            <v-btn color="primary" rounded="xl" size="large" @click="vista = 'nuevo_limite'">
              <v-icon start>mdi-credit-card-plus</v-icon>
              Crear nuevo límite de crédito
            </v-btn>

            <v-btn color="cyan" variant="tonal" rounded="xl" size="large" @click="vista = 'cambiar_estado'">
              <v-icon start>mdi-swap-horizontal-circle</v-icon>
              Cambiar estado de la precalificación
            </v-btn>
          </div>
        </div>

        <div v-if="vista === 'nuevo_limite'" class="view-wrap">
          <v-card class="section-card" elevation="0">
            <div class="form-head">
              <div>
                <h3>Nuevo límite de crédito</h3>
                <p>Estos datos se guardarán como registro de límite de crédito del cliente.</p>
              </div>

              <v-btn variant="text" @click="vista = 'resumen'">
                <v-icon start>mdi-arrow-left</v-icon>
                Volver
              </v-btn>
            </div>

            <div class="form-grid">
              <v-text-field
                  v-model="formLimite.limite_aprobado"
                  label="Límite aprobado"
                  type="number"
                  prefix="L"
                  variant="outlined"
                  density="comfortable"
              />

              <v-select
                  v-model="formLimite.forma_pago_aprobado"
                  label="Forma de pago aprobada"
                  :items="formasPago"
                  variant="outlined"
                  density="comfortable"
              />

              <v-select
                  v-model="formLimite.sin_prima_aprobado"
                  label="Sin prima aprobado"
                  :items="opcionesSiNo"
                  item-title="text"
                  item-value="value"
                  variant="outlined"
                  density="comfortable"
              />

              <v-select
                  v-model="formLimite.rating"
                  label="Rating aprobado"
                  :items="ratings"
                  variant="outlined"
                  density="comfortable"
              />
            </div>

            <v-textarea
                v-model="formLimite.comentario"
                label="Comentario público de la decisión"
                rows="3"
                variant="outlined"
                density="comfortable"
            />

            <div class="main-actions right">
              <v-btn color="primary" rounded="xl" size="large" :loading="savingLimite" @click="guardarLimiteCredito">
                <v-icon start>mdi-content-save</v-icon>
                Guardar límite de crédito
              </v-btn>
            </div>
          </v-card>
        </div>

        <div v-if="vista === 'cambiar_estado'" class="view-wrap">
          <v-card class="section-card" elevation="0">
            <div class="form-head">
              <div>
                <h3>Cambiar estado</h3>
                <p>Solo se modificará el estado de la precalificación.</p>
              </div>

              <v-btn variant="text" @click="vista = 'resumen'">
                <v-icon start>mdi-arrow-left</v-icon>
                Volver
              </v-btn>
            </div>

            <v-select
                v-model="formEstado.estado_precalificacion_id"
                label="Nuevo estado"
                :items="estados"
                item-title="nombre"
                item-value="id"
                variant="outlined"
                density="comfortable"
            />

            <v-textarea
                v-model="formEstado.comentario"
                label="Comentario"
                rows="4"
                variant="outlined"
                density="comfortable"
            />

            <div class="main-actions right">
              <v-btn color="cyan" rounded="xl" size="large" :loading="changingEstado" @click="cambiarEstado">
                <v-icon start>mdi-check-circle</v-icon>
                Guardar nuevo estado
              </v-btn>
            </div>
          </v-card>
        </div>

      </template>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, reactive, ref } from "vue"
import { PrecalificacionesService} from "@app/services/ventas/precalificaciones.service";

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  relacionId: {
    type: [Number, String],
    required: true,
  },
})

const InfoItem = defineComponent({
  props: {
    label: String,
    value: [String, Number, Boolean, null],
  },
  setup(props) {
    return () =>
        h("div", { class: "info-item" }, [
          h("span", props.label),
          h("strong", props.value || "N/D"),
        ])
  },
})
const ratings = [
  1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
]
const {
  fetchPrecalificacion,
  guardarLimitePrecalificacion,
  cambiarEstadoPrecalificacion,
} = PrecalificacionesService()

const vista = ref("resumen")
const loading = ref(false)
const savingLimite = ref(false)
const changingEstado = ref(false)
const error = ref("")
const precalificacion = ref<any>(null)
const estados = ref<any[]>([])

const formasPago = ["SEMANAL", "QUINCENAL", "MENSUAL"]

const opcionesSiNo = [
  { text: "Sí", value: 1 },
  { text: "No", value: 0 },
]

const formLimite = reactive({
  limite_aprobado: null as number | null,
  forma_pago_aprobado: "",
  fecha_abono_aprobado: "",
  sin_prima_aprobado: 0,
  rating: "",
  motivo: "",
  comentario: "",
})

const formEstado = reactive({
  estado_precalificacion_id: null as number | null,
  comentario: "",
})

const nombreCliente = computed(() => {
  const c = precalificacion.value?.cliente
  if (!c) return "N/D"
  return `${c.nombres || ""} ${c.apellidos || ""}`.trim()
})

const money = (value: any) => {
  const num = Number(value || 0)
  return `L ${num.toLocaleString("es-HN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

const cargar = async () => {
  loading.value = true
  error.value = ""

  try {
    const data = await fetchPrecalificacion(String(props.relacionId))

    precalificacion.value = data.precalificacion
    estados.value = data.estados || []

    formLimite.limite_aprobado = data.precalificacion?.limite_aprobado || null
    formLimite.forma_pago_aprobado = data.precalificacion?.forma_pago_aprobado || data.precalificacion?.forma_pago_solicitado || ""
    formLimite.fecha_abono_aprobado = data.precalificacion?.fecha_abono_aprobado || data.precalificacion?.fecha_abono_solicitado || ""
    formLimite.sin_prima_aprobado = data.precalificacion?.sin_prima_aprobado ? 1 : 0
    formLimite.comentario = ""

    formEstado.estado_precalificacion_id = data.precalificacion?.estado_precalificacion_id || null
    formEstado.comentario = data.precalificacion?.comentario || ""
  } catch (e: any) {
    error.value = e?.response?._data?.message || "No se pudo cargar la precalificación."
  } finally {
    loading.value = false
  }
}

const guardarLimiteCredito = async () => {
  savingLimite.value = true
  error.value = ""

  try {
    await guardarLimitePrecalificacion(precalificacion.value.id, {
      ...formLimite,
      task_id: props.task.id,
    })

    await cargar()
    vista.value = "resumen"
  } catch (e: any) {
    error.value = e?.response?._data?.message || "No se pudo guardar el límite de crédito."
  } finally {
    savingLimite.value = false
  }
}

const cambiarEstado = async () => {
  changingEstado.value = true
  error.value = ""

  try {
    await cambiarEstadoPrecalificacion(precalificacion.value.id, {
      estado_precalificacion_id: formEstado.estado_precalificacion_id,
      comentario: formEstado.comentario,
      task: props.task.cod,
    })

    await cargar()
    vista.value = "resumen"
  } catch (e: any) {
    error.value = e?.response?._data?.message || "No se pudo cambiar el estado."
  } finally {
    changingEstado.value = false
  }
}

onMounted(cargar)
</script>

<style scoped>
.pre-page {
  width: 100%;
  display: flex;
  justify-content: center;
}

.pre-container {
  width: 100%;
  max-width: 920px;
  padding-bottom: 28px;
}

.pre-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
  margin-bottom: 18px;
}

.kicker {
  margin: 0 0 4px;
  font-size: 11px;
  font-weight: 900;
  text-transform: uppercase;
  color: #06b6d4;
  letter-spacing: .08em;
}

h2 {
  margin: 0;
  font-size: 26px;
  font-weight: 900;
  color: #0f172a;
}

h3 {
  margin: 0;
  font-size: 21px;
  font-weight: 900;
  color: #0f172a;
}

.cod {
  display: inline-block;
  margin-top: 5px;
  color: #64748b;
  font-weight: 800;
  font-size: 13px;
}

.view-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-card {
  border: 1px solid #e5e7eb;
  border-radius: 22px;
  padding: 18px;
  background: #ffffff;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #0f172a;
  font-weight: 900;
  margin-bottom: 14px;
}

.grid,
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

:deep(.info-item) {
  padding: 13px 14px;
  border-radius: 16px;
  background: #f8fafc;
  border: 1px solid #eef2f7;
  min-height: 72px;
}

:deep(.info-item span) {
  display: block;
  font-size: 11px;
  font-weight: 900;
  color: #64748b;
  text-transform: uppercase;
  margin-bottom: 5px;
}

:deep(.info-item strong) {
  display: block;
  font-size: 14px;
  color: #0f172a;
  word-break: break-word;
}

.main-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.main-actions.right {
  justify-content: flex-end;
}

.form-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 18px;
}

.form-head p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 13px;
}

@media (max-width: 768px) {
  .pre-container {
    max-width: 100%;
  }

  .pre-header,
  .form-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .main-actions .v-btn {
    width: 100%;
  }
}
</style>
