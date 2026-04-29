<template>
  <div class="traspaso-form-page">
    <div class="page-head">
      <div>
        <div class="page-kicker">Traspasos</div>
        <h1 class="page-title">Nuevo caso de traspaso</h1>
        <p class="page-subtitle">
          Complete la información requerida para iniciar el trámite.
        </p>
      </div>

      <div class="page-head-actions">
        <v-btn
            variant="tonal"
            color="primary"
            prepend-icon="mdi-arrow-left"
            @click="navigateTo('/surtilainez/microservicios/traspasos')"
        >
          Volver
        </v-btn>
      </div>
    </div>

    <v-form ref="formRef" v-model="formValid" @submit.prevent="submitForm">
      <v-row>
        <v-col cols="12" xl="8">
          <v-card class="form-card" rounded="xl" elevation="0">
            <div class="card-title">Datos del traspaso</div>
            <div class="card-subtitle">
              Seleccione la motocicleta y complete la información del solicitante.
            </div>

            <v-row class="mt-1">
              <v-col cols="12">
                <v-autocomplete
                    v-model="form.motocicleta_id"
                    :items="motos"
                    item-title="label"
                    item-value="value"
                    label="Motocicleta"
                    placeholder="Seleccione una motocicleta"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-motorbike"
                    :loading="loadingMotos"
                    :rules="[rules.required]"
                    clearable
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-select
                    v-model="form.tipo_traspaso"
                    :items="tiposTraspaso"
                    item-title="label"
                    item-value="value"
                    label="Nombre del traspaso"
                    placeholder="Seleccione el tipo"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-account-switch-outline"
                    :rules="[rules.required]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                    v-model="form.nombre_solicitante"
                    label="Solicitante"
                    placeholder="Nombre completo del solicitante"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-account-outline"
                    :readonly="form.tipo_traspaso === 'propio'"
                    :rules="[rules.required]"
                    hide-details="auto"
                />
              </v-col>
            </v-row>
          </v-card>

          <v-card class="form-card mt-4" rounded="xl" elevation="0">
            <div class="card-title">Documentos requeridos</div>
            <div class="card-subtitle">
              Adjunte los archivos solicitados para procesar el caso.
            </div>

            <v-row class="mt-1">
              <v-col cols="12" md="6">
                <v-file-input
                    v-model="form.file_identidad"
                    label="Identidad"
                    variant="outlined"
                    density="comfortable"
                    prepend-icon=""
                    prepend-inner-icon="mdi-card-account-details-outline"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    show-size
                    :rules="[rules.requiredFile]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-file-input
                    v-model="form.file_rtn_ip800"
                    label="RTN o IP 800"
                    variant="outlined"
                    density="comfortable"
                    prepend-icon=""
                    prepend-inner-icon="mdi-file-document-outline"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    show-size
                    :rules="[rules.requiredFile]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-file-input
                    v-model="form.file_comprobante_domicilio"
                    label="Comprobante de domicilio"
                    variant="outlined"
                    density="comfortable"
                    prepend-icon=""
                    prepend-inner-icon="mdi-home-city-outline"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    show-size
                    :rules="[rules.requiredFile]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-file-input
                    v-model="form.file_boleta_matricula"
                    label="Boleta de matrícula"
                    variant="outlined"
                    density="comfortable"
                    prepend-icon=""
                    prepend-inner-icon="mdi-receipt-text-outline"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    show-size
                    :rules="[rules.requiredFile]"
                    hide-details="auto"
                />
              </v-col>
            </v-row>
          </v-card>

          <v-card class="form-card mt-4" rounded="xl" elevation="0">
            <div class="card-title">Contacto</div>
            <div class="card-subtitle">
              Ingrese la información de contacto del solicitante.
            </div>

            <v-row class="mt-1">
              <v-col cols="12" md="4">
                <v-select
                    v-model="form.area_telefonica"
                    :items="areasTelefonicas"
                    item-title="label"
                    item-value="value"
                    label="Área telefónica"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-phone-outline"
                    :rules="[rules.required]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.num_telefono"
                    label="Número de teléfono"
                    placeholder="Ingrese el teléfono"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-cellphone"
                    :rules="[rules.required, rules.phone]"
                    hide-details="auto"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="form.email"
                    label="Email"
                    placeholder="correo@ejemplo.com"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-email-outline"
                    :rules="[rules.required, rules.email]"
                    hide-details="auto"
                />
              </v-col>
            </v-row>
          </v-card>
        </v-col>

        <v-col cols="12" xl="4">
          <v-card class="form-card sticky-card" rounded="xl" elevation="0">
            <div class="card-title">Resumen</div>
            <div class="card-subtitle">
              Verifique la información antes de enviar el caso.
            </div>

            <div class="summary-list mt-4">
              <div class="summary-item">
                <span class="summary-label">Motocicleta</span>
                <span class="summary-value">
                  {{ motoSeleccionada?.label || 'Sin seleccionar' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Tipo</span>
                <span class="summary-value">
                  {{ tipoSeleccionadoLabel || 'Sin seleccionar' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Solicitante</span>
                <span class="summary-value">
                  {{ form.nombre_solicitante || 'Pendiente' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Cliente de la moto</span>
                <span class="summary-value">
                  {{ motoSeleccionada?.cliente || 'Pendiente' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Identidad del cliente</span>
                <span class="summary-value">
                  {{ motoSeleccionada?.identidad || 'Pendiente' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Teléfono</span>
                <span class="summary-value">
                  {{ form.area_telefonica ? `+${form.area_telefonica}` : '' }}
                  {{ form.num_telefono || 'Pendiente' }}
                </span>
              </div>

              <div class="summary-item">
                <span class="summary-label">Email</span>
                <span class="summary-value">
                  {{ form.email || 'Pendiente' }}
                </span>
              </div>
            </div>

            <v-divider class="my-5" />

            <div class="doc-status">
              <div class="doc-status-item">
                <v-icon size="18" :color="form.file_identidad ? 'success' : 'grey'">
                  mdi-check-circle
                </v-icon>
                <span>Identidad</span>
              </div>

              <div class="doc-status-item">
                <v-icon size="18" :color="form.file_rtn_ip800 ? 'success' : 'grey'">
                  mdi-check-circle
                </v-icon>
                <span>RTN o IP 800</span>
              </div>

              <div class="doc-status-item">
                <v-icon size="18" :color="form.file_comprobante_domicilio ? 'success' : 'grey'">
                  mdi-check-circle
                </v-icon>
                <span>Comprobante de domicilio</span>
              </div>

              <div class="doc-status-item">
                <v-icon size="18" :color="form.file_boleta_matricula ? 'success' : 'grey'">
                  mdi-check-circle
                </v-icon>
                <span>Boleta de matrícula</span>
              </div>
            </div>

            <v-btn
                block
                size="large"
                class="submit-btn mt-6"
                type="submit"
                :loading="loadingSubmit"
            >
              Enviar caso
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
    </v-form>
  </div>
</template>

<script setup lang="ts">
import {useUiStore} from "~/store/ui";
definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})

const { $api } = useNuxtApp()
const { getSession } = usePortalSession()

const formRef = ref()
const formValid = ref(false)
const loadingSubmit = ref(false)
const loadingMotos = ref(false)
const { getRecaptchaToken } = useRecaptchaToken()
const session = computed(() => getSession())
const useUi = useUiStore();
const motos = ref<any[]>([])

const tiposTraspaso = [
  { label: 'Propio', value: 'propio' },
  { label: 'Tercero', value: 'tercero' }
]

const areasTelefonicas = [
  { label: 'Honduras (+504)', value: '504' },
  { label: 'USA (+1)', value: '1' }
]

const form = reactive({
  motocicleta_id: null as number | null,
  tipo_traspaso: null as string | null,
  nombre_solicitante: '',
  file_identidad: null as File | File[] | null,
  file_rtn_ip800: null as File | File[] | null,
  file_comprobante_domicilio: null as File | File[] | null,
  file_boleta_matricula: null as File | File[] | null,
  area_telefonica: '504',
  num_telefono: '',
  email: ''
})

const rules = {
  required: (v: any) => !!v || 'Este campo es requerido',
  requiredFile: (v: any) => !!v || 'Debe adjuntar un archivo',
  email: (v: string) =>
      !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Ingrese un email válido',
  phone: (v: string) =>
      !v || /^[0-9+\-\s()]+$/.test(v) || 'Ingrese un número válido'
}

const motoSeleccionada = computed(() => {
  return motos.value.find((m) => m.value === form.motocicleta_id) || null
})

const tipoSeleccionadoLabel = computed(() => {
  return tiposTraspaso.find((t) => t.value === form.tipo_traspaso)?.label || ''
})

watch(
    () => [form.tipo_traspaso, form.motocicleta_id],
    () => {
      aplicarNombreSolicitante()
    },
    { deep: true }
)

onMounted(async () => {
  await cargarMotocicletas()
})

function aplicarNombreSolicitante() {
  if (form.tipo_traspaso === 'propio') {
    form.nombre_solicitante = motoSeleccionada.value?.cliente || ''
    return
  }

  if (form.tipo_traspaso === 'tercero') {
    form.nombre_solicitante = ''
  }
}

function appendFile(formData: FormData, key: string, value: File | File[] | null) {
  if (!value) return

  if (Array.isArray(value)) {
    if (value[0]) formData.append(key, value[0])
    return
  }

  formData.append(key, value)
}

async function cargarMotocicletas() {
  loadingMotos.value = true

  try {
    const identidad = session.value?.identidad || ''
    const { data } = await $api.get(`microservicios/motocicletas_x_cliente/${identidad}`)

    motos.value = []

    if (data?.motocicletas) {
      data.motocicletas.forEach((item: any) => {
        motos.value.push({
          label:
              `${item.modelo} - Chasis: ${item.chasis} - Motor: ${item.motor} - Color: ${item.color} - Venta #${item.cod}`,
          value: item.moto,
          cliente: `${item.nombres} ${item.apellidos}`.trim(),
          identidad: item.identidad,
          venta: item.cod
        })
      })
    }
  } catch (error) {
    console.error('Error cargando motocicletas:', error)
    motos.value = []
  } finally {
    loadingMotos.value = false
  }
}

async function submitForm() {
  // const result = await formRef.value?.validate()

  // if (!result?.valid) return

  loadingSubmit.value = true

  const recaptchaResult = await getRecaptchaToken('portal_surtilainez_traspaso')

  const recaptchaToken = String(recaptchaResult || '').trim()

  if (!recaptchaToken) {
    useUi.notify('No fue posible obtener el token de reCAPTCHA.', 'error')
    return
  }

  try {
    const formData = new FormData()

    formData.append('motocicleta_id', String(form.motocicleta_id || ''))
    formData.append('tipo_traspaso', String(form.tipo_traspaso || ''))
    formData.append('nombre_solicitante', form.nombre_solicitante)
    formData.append('area_telefonica', form.area_telefonica)
    formData.append('num_telefono', form.num_telefono)
    formData.append('email', form.email)
    formData.append('venta', motoSeleccionada.value.venta)
    formData.append('identidadstring', session.value.identidad);
    formData.append('tipo', form.tipo_traspaso);
    appendFile(formData, 'identidad', form.file_identidad)
    appendFile(formData, 'rtn_ip800', form.file_rtn_ip800)
    appendFile(formData, 'comprobante_domicilio', form.file_comprobante_domicilio)
    appendFile(formData, 'boleta_matricula', form.file_boleta_matricula)

    formData.append('recaptcha-token', recaptchaToken)

    const { data } = await $api({
      method: 'post',
      url: 'microservicios/traspasos',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    if (!data?.ok) {
      alert(data?.message || 'No fue posible crear el caso')
      return
    }

    await navigateTo('/surtilainez/microservicios/traspasos')
  } catch (error: any) {
    console.error('Error submitForm:', error)
    alert(
        error?.response?._data?.message ||
        error?.response?.data?.message ||
        error?.message ||
        'Ocurrió un error al crear el caso'
    )
  } finally {
    loadingSubmit.value = false
  }
}
</script>

<style scoped>
.traspaso-form-page {
  width: 100%;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.page-head-actions {
  flex: 0 0 auto;
}

.page-kicker {
  display: inline-flex;
  align-items: center;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 140, 0, 0.12);
  color: #d97706;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 12px;
}

.page-title {
  font-size: clamp(28px, 3vw, 38px);
  line-height: 1.1;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 10px;
}

.page-subtitle {
  max-width: 760px;
  font-size: 15px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.72);
}

.form-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.05);
}

.card-title {
  font-size: 22px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 6px;
}

.card-subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.sticky-card {
  position: sticky;
  top: 88px;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-bottom: 12px;
  border-bottom: 1px dashed rgba(15, 23, 42, 0.08);
}

.summary-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.5);
}

.summary-value {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 600;
  color: #16324f;
  word-break: break-word;
}

.doc-status {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.doc-status-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #16324f;
  font-size: 14px;
  font-weight: 600;
}

.submit-btn {
  background: linear-gradient(135deg, #ff8c00 0%, #ff6f00 100%);
  color: white;
  font-weight: 800;
  text-transform: none;
  border-radius: 14px;
  box-shadow: none;
}

@media (max-width: 1280px) {
  .sticky-card {
    position: static;
    top: auto;
  }
}

@media (max-width: 960px) {
  .page-head {
    flex-direction: column;
    align-items: stretch;
  }

  .form-card {
    padding: 20px;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .form-card {
    padding: 16px;
  }

  .card-title {
    font-size: 20px;
  }
}
</style>
