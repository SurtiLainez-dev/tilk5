<template>
  <v-dialog
      v-model="dialog"
      max-width="620"
      persistent
  >
    <v-card class="modal-card">

      <!-- HEADER -->
      <div class="modal-header">
        <div class="header-left">
          <div class="header-icon">
            <v-icon
                icon="mdi-calendar-edit"
                size="24"
            />
          </div>

          <div>
            <div class="header-label">
              PROGRAMACIÓN DE ENTREGA
            </div>

            <div class="header-title">
              {{ orden?.cod || 'Orden de entrega' }}
            </div>
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            :disabled="guardando"
            @click="cerrar"
        />
      </div>

      <v-divider />

      <!-- CONTENIDO -->
      <v-card-text class="modal-content">

        <!-- INFORMACIÓN -->
        <div class="info-section">
          <div class="section-title">
            Información de la entrega
          </div>

          <div class="info-grid">

            <!-- SUCURSAL -->
            <div class="info-box">
              <div class="info-icon">
                <v-icon
                    icon="mdi-store-outline"
                    size="20"
                />
              </div>

              <div>
                <div class="info-label">
                  Sucursal
                </div>

                <div class="info-value">
                  {{ orden?.venta?.sucursal?.nombre || 'Sin información' }}
                </div>
              </div>
            </div>

            <!-- CLIENTE -->
            <div class="info-box">
              <div class="info-icon">
                <v-icon
                    icon="mdi-account-outline"
                    size="20"
                />
              </div>

              <div>
                <div class="info-label">
                  Cliente
                </div>

                <div class="info-value">
                  {{ nombreCompleto(orden?.venta?.cliente) }}
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- EDITAR PROGRAMACIÓN -->
        <div class="programacion-box">
          <div class="section-title">
            Editar programación
          </div>

          <div class="section-description">
            Puedes cambiar el colaborador responsable o la fecha programada para esta entrega.
          </div>

          <div class="form-grid">

            <!-- COLABORADOR -->
            <v-autocomplete
                v-model="form.colaborador_id"
                :items="colaboradoresItems"
                item-title="nombre_completo"
                item-value="id"
                label="Colaborador responsable"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-account-outline"
                :loading="colaboradoresStore.loading"
                :disabled="guardando"
                hide-details="auto"
                clearable
            />

            <!-- FECHA -->
            <v-text-field
                v-model="form.fecha_programada"
                type="date"
                label="Fecha programada"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-calendar-outline"
                :disabled="guardando"
                hide-details="auto"
            />

          </div>
        </div>

      </v-card-text>

      <v-divider />

      <!-- FOOTER -->
      <div class="modal-footer">

        <v-btn
            variant="text"
            :disabled="guardando"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

        <v-spacer />

        <v-btn
            variant="outlined"
            prepend-icon="mdi-printer-outline"
            :disabled="guardando"
            @click="imprimir"
        >
          Imprimir
        </v-btn>

        <v-btn
            color="info"
            prepend-icon="mdi-content-save-outline"
            :loading="guardando"
            :disabled="!formValido || guardando"
            @click="guardar"
        >
          Guardar cambios
        </v-btn>

      </div>

    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">

import {
  computed,
  reactive,
  watch
} from 'vue'

import { useColaboradoresStore }
  from '~/store/colaboradores.store'

import { LogisticaAdminService }
  from '~/services/logistica/logistica_admin.service'

const props = withDefaults(
    defineProps<{
      modelValue: boolean
      orden: any | null
    }>(),
    {}
)

const emit = defineEmits<{
  (
      e: 'update:modelValue',
      value: boolean
  ): void

  (
      e: 'actualizado'
  ): void
}>()

const colaboradoresStore = useColaboradoresStore()

const {
  actualizarProgramacionEntrega
} = LogisticaAdminService()

const guardando = ref(false)

const valoresOriginales = reactive({
  colaborador_id: null as number | null,
  fecha_programada: ''
})

const form = reactive({
  colaborador_id: null as number | null,
  fecha_programada: ''
})

const dialog = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit('update:modelValue', value)
  }
})
/*
|--------------------------------------------------------------------------
| IMPRIMIR
|--------------------------------------------------------------------------
*/

const imprimir = () => {

  if (!props.orden?.id) {
    return
  }

  console.log(
      'Imprimir orden de entrega:',
      props.orden.id
  )

}
const colaboradoresItems = computed(() => {
  return colaboradoresStore.colaboradores.map(
      (colaborador: any) => ({
        ...colaborador,
        nombre_completo: [
          colaborador.nombres,
          colaborador.apellidos
        ]
            .filter(Boolean)
            .join(' ')
            .trim()
      })
  )
})

const formValido = computed(() => {
  return !!(
      form.colaborador_id &&
      form.fecha_programada
  )
})

const hayCambios = computed(() => {
  return (
      Number(form.colaborador_id) !==
      Number(valoresOriginales.colaborador_id)
      ||
      form.fecha_programada !==
      valoresOriginales.fecha_programada
  )
})

watch(
    () => props.modelValue,
    async (abierto) => {
      if (!abierto) {
        return
      }

      cargarDatosOrden()

      await colaboradoresStore.cargar()
    }
)

watch(
    () => props.orden,
    () => {
      if (
          props.modelValue &&
          props.orden
      ) {
        cargarDatosOrden()
      }
    }
)

const cargarDatosOrden = () => {
  if (!props.orden) {
    return
  }

  const colaboradorId =
      props.orden.colaborador_id
      ?? null

  const fecha =
      normalizarFechaInput(
          props.orden.fecha_programada
      )

  form.colaborador_id = colaboradorId
  form.fecha_programada = fecha

  valoresOriginales.colaborador_id =
      colaboradorId

  valoresOriginales.fecha_programada =
      fecha
}

const nombreCompleto = (persona: any) => {
  if (!persona) {
    return 'Sin información'
  }

  const nombre = [
    persona.nombres,
    persona.apellidos
  ]
      .filter(Boolean)
      .join(' ')
      .trim()

  return nombre || 'Sin información'
}

const normalizarFechaInput = (
    fecha: string | null | undefined
) => {
  if (!fecha) {
    return ''
  }

  return String(fecha).substring(0, 10)
}

const cerrar = () => {
  if (guardando.value) {
    return
  }

  dialog.value = false
}

const guardar = async () => {
  if (
      !props.orden ||
      !formValido.value ||
      !hayCambios.value
  ) {
    return
  }

  guardando.value = true

  try {
    await actualizarProgramacionEntrega(
        props.orden.id,
        {
          colaborador_id:
              Number(form.colaborador_id),

          fecha_programada:
          form.fecha_programada
        }
    )

    emit('actualizado')

    dialog.value = false
  } catch (error: any) {
    console.error(
        'Error actualizando programación:',
        error
    )
  } finally {
    guardando.value = false
  }
}

</script>

<style scoped>

.modal-card {
  border-radius: 16px !important;
  overflow: hidden;
}

.modal-header {
  min-height: 78px;
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #eef6ff;
  color: #0874c9;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-label {
  font-size: 11px;
  font-weight: 700;
  color: #7b8794;
  letter-spacing: .6px;
}

.header-title {
  margin-top: 2px;
  font-size: 20px;
  font-weight: 700;
  color: #273444;
}

.modal-content {
  padding: 24px !important;
}

.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #273444;
}

.section-description {
  margin-top: 4px;
  margin-bottom: 20px;
  font-size: 13px;
  color: #8793a1;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 12px;
}

.info-box {
  min-height: 72px;
  border: 1px solid #e1e6eb;
  border-radius: 12px;
  padding: 13px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-icon {
  width: 36px;
  height: 36px;
  border: 1px solid #e1e6eb;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #687888;
  flex-shrink: 0;
}

.info-label {
  font-size: 11px;
  color: #8b96a3;
}

.info-value {
  margin-top: 2px;
  font-size: 13px;
  font-weight: 700;
  color: #344150;
}

.programacion-box {
  margin-top: 22px;
  padding: 18px;
  border: 1px solid #e1e6eb;
  border-radius: 12px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.modal-actions {
  padding: 16px 22px !important;
}

@media (max-width: 700px) {
  .info-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    padding: 18px !important;
  }
}
.modal-footer {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;
  padding: 14px 20px;
  background: #ffffff;
}
</style>
