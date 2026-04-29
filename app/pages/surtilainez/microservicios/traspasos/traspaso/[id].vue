<template>
  <div class="traspaso-page">
    <div class="page-header">
      <div>
        <div class="kicker">Portal de gestiones</div>
        <h1>Detalle del traspaso</h1>
        <p>Revise el estado del caso, documentos enviados y comentarios del equipo.</p>
      </div>

      <v-chip
          :color="getEstadoColor(Traspaso?.estado)"
          variant="tonal"
          size="large"
          label
          class="font-weight-bold"
      >
        {{ Traspaso?.estado || 'Sin estado' }}
      </v-chip>
    </div>

    <v-row v-if="loading">
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" />
      </v-col>
    </v-row>

    <template v-else-if="Traspaso">
      <v-row>
        <v-col cols="12" lg="8">
          <v-card class="soft-card hero-card" elevation="0">
            <div class="hero-top">
              <div>
                <span class="label">Código</span>
                <h2>{{ Traspaso.cod }}</h2>
              </div>
              <div class="text-lg-end">
                <span class="label">Solicitante</span>
                <div class="strong">{{ Traspaso.nombre_solicitante }}</div>
                <div class="strong"><span>{{ Traspaso.tipo? Traspaso.tipo : '-' }}</span></div>
              </div>
            </div>

            <v-row class="mt-4">
              <v-col cols="12" md="4">
                <InfoBox label="Teléfono" :value="`${Traspaso.area_telefonica} ${Traspaso.num_telefono}`" icon="mdi-phone" />
              </v-col>
              <v-col cols="12" md="4">
                <InfoBox label="Email" :value="Traspaso.email || '—'" icon="mdi-email-outline" />
              </v-col>
              <v-col cols="12" md="4">
                <InfoBox label="Creado" :value="formatFecha(Traspaso.created_at)" icon="mdi-calendar-outline" />
              </v-col>
            </v-row>
          </v-card>

          <v-row class="mt-4">
            <v-col cols="12" md="6">
              <v-card class="soft-card" elevation="0">
                <div class="card-title">
                  <v-icon>mdi-motorbike</v-icon>
                  <span>Motocicleta</span>
                </div>

                <div class="info-list">
                  <div><b>Modelo:</b> {{ modeloMoto }}</div>
                  <div><b>Marca:</b> {{ marcaMoto }}</div>
                  <div><b>Placa:</b> {{ Traspaso?.motocicleta?.placa || '—' }}</div>
                  <div><b>Chasis:</b> {{ Traspaso?.motocicleta?.chasis || '—' }}</div>
                  <div><b>Motor:</b> {{ Traspaso?.motocicleta?.motor || '—' }}</div>
                  <div><b>Color:</b> {{ Traspaso?.motocicleta?.color || '—' }}</div>
                  <div><b>Año:</b> {{ Traspaso?.motocicleta?.anio || '—' }}</div>
                </div>
              </v-card>
            </v-col>

            <v-col cols="12" md="6">
              <v-card class="soft-card" elevation="0">
                <div class="card-title">
                  <v-icon>mdi-cash-register</v-icon>
                  <span>Venta</span>
                </div>

                <div class="info-list">
                  <div><b>Código:</b> {{ Traspaso?.venta?.cod || '—' }}</div>
                  <div><b>Total:</b> {{ formatMoney(Traspaso?.venta?.total) }}</div>
                  <div><b>Saldo:</b> {{ formatMoney(Traspaso?.venta?.saldo_actual) }}</div>
                  <div><b>Cliente:</b> {{ clienteVenta }}</div>
                </div>
              </v-card>
            </v-col>
          </v-row>

          <v-card class="soft-card mt-4" elevation="0">
            <div class="section-head">
              <div>
                <h3>Documentos del traspaso</h3>
                <p>Abra cada documento para revisarlo. Si uno está incorrecto, seleccione uno nuevo para reemplazarlo.</p>
              </div>
            </div>

            <v-form @submit.prevent="enviarDocumentos">
              <div class="docs-grid">
                <div v-for="doc in documentos" :key="doc.key" class="doc-box">
                  <div class="doc-head">
                    <div class="doc-icon">
                      <v-icon>{{ doc.icon }}</v-icon>
                    </div>
                    <div>
                      <div class="doc-title">{{ doc.title }}</div>
                      <div class="doc-status">
                        {{ doc.path ? 'Documento cargado' : 'Pendiente' }}
                      </div>
                    </div>
                  </div>

                  <v-btn
                      block
                      color="primary"
                      variant="tonal"
                      prepend-icon="mdi-eye-outline"
                      :disabled="!doc.path"
                      :loading="openingDoc === doc.key"
                      @click="verDocumento(doc)"
                  >
                    Ver documento
                  </v-btn>

                  <v-file-input
                      v-model="formDocs[doc.model]"
                      class="mt-3"
                      :label="`Cambiar ${doc.title}`"
                      variant="outlined"
                      density="comfortable"
                      prepend-icon=""
                      prepend-inner-icon="mdi-paperclip"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      show-size
                      clearable
                      hide-details="auto"
                  />
                </div>
              </div>

              <div class="actions">
                <v-btn variant="tonal" color="grey-darken-1" @click="limpiarDocs">
                  Limpiar
                </v-btn>

                <v-btn
                    color="primary"
                    type="submit"
                    :loading="sendingDocs"
                    prepend-icon="mdi-send"
                >
                  Enviar documentos corregidos
                </v-btn>
              </div>
            </v-form>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card class="soft-card sticky-card" elevation="0">
            <div class="card-title">
              <v-icon>mdi-comment-text-outline</v-icon>
              <span>Comentarios</span>
            </div>

            <div v-if="comentarios.length" class="comments">
              <div v-for="(c, i) in comentarios" :key="c.id || i" class="comment">
                <div class="comment-icon">
                  <v-icon size="18">mdi-message-text-outline</v-icon>
                </div>
                <div>
                  <div class="comment-top">
                    <b>{{ c.usuario_nombre || c.usuario || c.user || 'Sistema' }}</b>
                    <span>{{ formatFechaHora(c.created_at || c.fecha) }}</span>
                  </div>
                  <p>{{ c.comentario || c.texto || c.detalle || 'Sin comentario' }}</p>
                </div>
              </div>
            </div>

            <div v-else class="empty">
              <v-icon size="38">mdi-comment-off-outline</v-icon>
              <b>Sin comentarios</b>
              <span>No hay observaciones registradas.</span>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <v-card v-else class="soft-card" elevation="0">
      No se encontró el traspaso.
    </v-card>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})

import { useRoute } from 'vue-router'
import { useUiStore } from '~/store/ui'

const route = useRoute()
const useUi = useUiStore()
const { $api } = useNuxtApp()

const id = computed(() => String(route.params.id || ''))

const { getRecaptchaToken } = useRecaptchaToken()
const loading = ref(true)
const sendingDocs = ref(false)
const openingDoc = ref('')
const Traspaso = ref<any>(null)

const formDocs = reactive<any>({
  identidad: null,
  rtn_ip800: null,
  comprobante_domicilio: null,
  boleta_matricula: null,
  comentario: ''
})

const documentos = computed(() => [
  {
    key: 'identidad',
    model: 'identidad',
    title: 'Identidad',
    icon: 'mdi-card-account-details-outline',
    path: Traspaso.value?.url_identidad
  },
  {
    key: 'rtn_ip800',
    model: 'rtn_ip800',
    title: 'RTN o IP 800',
    icon: 'mdi-file-document-outline',
    path: Traspaso.value?.url_rtn
  },
  {
    key: 'comprobante_domicilio',
    model: 'comprobante_domicilio',
    title: 'Comprobante de domicilio',
    icon: 'mdi-home-city-outline',
    path: Traspaso.value?.url_domicilio
  },
  {
    key: 'boleta_matricula',
    model: 'boleta_matricula',
    title: 'Boleta de matrícula',
    icon: 'mdi-receipt-text-outline',
    path: Traspaso.value?.url_boleta
  }
])

const comentarios = computed(() => {
  const raw = Traspaso.value?.proceso_traspaso_comentarios

  if (!raw) return []
  if (Array.isArray(raw)) return raw

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  return []
})

const modeloMoto = computed(() => {
  return Traspaso.value?.motocicleta?.remision_articulo?.articulo?.modelo ||
      Traspaso.value?.motocicleta?.remision_articulo?.articulo?.nombre_articulo ||
      '—'
})

const marcaMoto = computed(() => {
  return Traspaso.value?.motocicleta?.remision_articulo?.articulo?.marca?.nombre || '—'
})

const clienteVenta = computed(() => {
  const c = Traspaso.value?.venta?.cliente
  if (!c) return '—'
  return `${c.nombres || ''} ${c.apellidos || ''}`.trim() || c.nombre || '—'
})

onMounted(async () => {
  await cargarTraspaso()
})

async function cargarTraspaso() {
  loading.value = true

  try {
    const { data } = await $api.get(`microservicios/traspaso/${id.value}`)

    Traspaso.value =
        data?.traspaso ||
        data?.data?.traspaso ||
        data?.data ||
        null
  } catch (error) {
    console.error('Error cargando traspaso:', error)
    Traspaso.value = null
    useUi.notify?.('Error cargando el traspaso', 'error')
  } finally {
    loading.value = false
  }
}

async function verDocumento(doc: any) {
  if (!doc.path) return
  console.log(doc)
  openingDoc.value = doc.key

  try {
    const url = await useUi.leerDocumentoS3(doc.path)
    if (url) window.open(url, '_blank')
  } catch (error) {
    console.error(error)
    useUi.notify?.('No fue posible abrir el documento', 'error')
  } finally {
    openingDoc.value = ''
  }
}

function getFile(value: any): File | null {
  if (!value) return null
  if (Array.isArray(value)) return value[0] instanceof File ? value[0] : null
  return value instanceof File ? value : null
}

function appendFile(fd: FormData, key: string, value: any) {
  const file = getFile(value)
  if (!file) return
  fd.append(key, file, file.name)
}

function hayArchivos() {
  return [
    formDocs.identidad,
    formDocs.rtn_ip800,
    formDocs.comprobante_domicilio,
    formDocs.boleta_matricula
  ].some((v) => !!getFile(v))
}

async function enviarDocumentos() {
  if (!hayArchivos()) {
    useUi.notify?.('Seleccione al menos un documento para enviar.', 'warning')
    return
  }

  sendingDocs.value = true

  try {
    const recaptchaResult = await getRecaptchaToken('portal_surtilainez_traspaso')
    const recaptchaToken = String(recaptchaResult || '').trim()

    if (!recaptchaToken) {
      useUi.notify?.('No fue posible obtener el token de reCAPTCHA.', 'error')
      return
    }

    const fd = new FormData()


    appendFile(fd, 'identidad', formDocs.identidad)
    appendFile(fd, 'rtn_ip800', formDocs.rtn_ip800)
    appendFile(fd, 'comprobante_domicilio', formDocs.comprobante_domicilio)
    appendFile(fd, 'boleta_matricula', formDocs.boleta_matricula)

    fd.append('recaptcha-token', recaptchaToken)
    fd.append('id', id.value)

    const { data } = await $api({
      method: 'post',
      url: `microservicios/traspaso/reenviar_documentos`,
      data: fd,
      headers: {
        'Content-Type': 'multipart/form-data',
        Accept: 'application/json'
      }
    })

    if (!data?.ok) {
      useUi.notify?.(data?.message || 'No fue posible actualizar documentos.', 'error')
      return
    }

    useUi.notify?.(data?.message || 'Documentos reenviados correctamente.', 'success')
    limpiarDocs()

    await navigateTo('/surtilainez')
  } catch (error: any) {
    console.error('Error enviando documentos:', error)

    useUi.notify?.(
        error?.response?.data?.message ||
        error?.response?.data?.msj ||
        error?.message ||
        'Error enviando documentos.',
        'error'
    )
  } finally {
    sendingDocs.value = false
  }
}

function limpiarDocs() {
  formDocs.identidad = null
  formDocs.rtn_ip800 = null
  formDocs.comprobante_domicilio = null
  formDocs.boleta_matricula = null
  formDocs.comentario = ''
}

function formatFecha(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

function formatFechaHora(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d)
}

function formatMoney(value?: number | string | null) {
  const n = Number(value || 0)

  return new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL'
  }).format(n)
}

function getEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'CREADO') return 'grey-darken-1'
  if (value === 'REENVIADO') return 'orange-darken-2'
  if (value === 'TRASPASO RECIBIDO') return 'green-darken-2'
  if (value.includes('NO PROCEDE')) return 'red-darken-2'
  if (value === 'CASO ENVIADO') return 'blue-darken-2'
  if (value === 'LISTO PARA ENTREGA') return 'amber-darken-2'
  if (value === 'ENTREGADO') return 'green-darken-3'

  return 'primary'
}
</script>

<style scoped>
.traspaso-page {
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 22px;
}

.kicker {
  color: #ff7a00;
  font-weight: 900;
  letter-spacing: .12em;
  text-transform: uppercase;
  font-size: 12px;
}

.page-header h1 {
  color: #16324f;
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 900;
  line-height: 1.1;
}

.page-header p {
  color: rgba(15, 23, 42, .7);
  max-width: 720px;
  margin-top: 8px;
}

.soft-card {
  padding: 22px;
  border-radius: 24px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: rgba(255, 255, 255, .95);
  box-shadow: 0 14px 38px rgba(15, 23, 42, .06);
}

.hero-card {
  background: linear-gradient(135deg, rgba(15, 79, 151, .08), rgba(255, 140, 0, .06));
}

.hero-top {
  display: flex;
  justify-content: space-between;
  gap: 18px;
}

.label {
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: rgba(15, 23, 42, .55);
}

.hero-top h2 {
  color: #0f4f97;
  font-size: 28px;
  font-weight: 900;
}

.strong {
  color: #16324f;
  font-weight: 900;
  font-size: 18px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #16324f;
  font-size: 22px;
  font-weight: 900;
  margin-bottom: 16px;
}

.info-list {
  display: grid;
  gap: 9px;
  color: #26384d;
  font-size: 15px;
}

.section-head h3 {
  color: #16324f;
  font-size: 24px;
  font-weight: 900;
}

.section-head p {
  color: rgba(15, 23, 42, .65);
  margin-top: 4px;
}

.docs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 18px;
}

.doc-box {
  padding: 16px;
  border-radius: 20px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, .08);
}

.doc-head {
  display: flex;
  gap: 12px;
  margin-bottom: 14px;
}

.doc-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: rgba(15, 79, 151, .12);
  color: #0f4f97;
  display: flex;
  align-items: center;
  justify-content: center;
}

.doc-title {
  font-weight: 900;
  color: #16324f;
}

.doc-status {
  font-size: 12px;
  color: rgba(15, 23, 42, .58);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.comments {
  display: grid;
  gap: 14px;
}

.comment {
  display: flex;
  gap: 12px;
  padding: 14px;
  background: #f8fafc;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, .06);
}

.comment-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(255, 140, 0, .13);
  color: #ff7a00;
  display: flex;
  align-items: center;
  justify-content: center;
}

.comment-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.comment-top b {
  color: #16324f;
}

.comment-top span {
  color: rgba(15, 23, 42, .52);
}

.comment p {
  margin-top: 6px;
  color: rgba(15, 23, 42, .75);
  line-height: 1.6;
}

.empty {
  display: grid;
  place-items: center;
  text-align: center;
  gap: 6px;
  padding: 35px 12px;
  color: rgba(15, 23, 42, .58);
}

.sticky-card {
  position: sticky;
  top: 88px;
}

@media (max-width: 1280px) {
  .sticky-card {
    position: static;
  }
}

@media (max-width: 960px) {
  .page-header,
  .hero-top {
    flex-direction: column;
  }

  .docs-grid {
    grid-template-columns: 1fr;
  }

  .soft-card {
    padding: 18px;
  }
}

@media (max-width: 600px) {
  .soft-card {
    padding: 14px;
    border-radius: 18px;
  }

  .actions {
    flex-direction: column-reverse;
  }

  .actions .v-btn {
    width: 100%;
  }

  .comment-top {
    flex-direction: column;
  }
}
</style>
