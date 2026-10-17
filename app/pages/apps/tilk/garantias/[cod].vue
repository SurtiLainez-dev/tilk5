
<template>
  <div class="garantia-page">
    <div class="page-top">
      <div class="page-title-wrap">
        <div class="page-icon">
          <v-icon icon="mdi-shield-check-outline" size="27" />
        </div>
        <div class="page-heading">
          <h1>Ficha de garantía</h1>
          <p>Consulta y seguimiento interno</p>
        </div>
      </div>

      <v-btn
          icon="mdi-refresh"
          variant="tonal"
          color="primary"
          :loading="cargando"
          @click="cargarFicha"
      />
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        density="comfortable"
        class="mb-4"
    >
      {{ error }}
      <template #append>
        <v-btn variant="text" size="small" @click="cargarFicha">
          Reintentar
        </v-btn>
      </template>
    </v-alert>

    <div v-if="cargando && !ficha" class="loading-state">
      <v-progress-circular indeterminate color="primary" />
      <span>Cargando ficha de garantía...</span>
    </div>

    <template v-if="ficha">
      <div class="summary">
        <div class="summary-main">
          <span class="eyebrow">Código de garantía</span>
          <strong class="summary-code">{{ ficha.cod || cod }}</strong>
          <span class="summary-subtitle">
            {{ fecha(ficha.created_at) }}
          </span>
        </div>

        <v-chip
            :color="colorEstado(ficha.estado)"
            variant="tonal"
            size="small"
            class="status-chip"
        >
          <v-icon start icon="mdi-circle-small" />
          {{ ficha.estado || 'Pendiente' }}
        </v-chip>
      </div>

      <div class="content-grid">
        <div class="main-column">
          <section class="panel">
            <div class="panel-header">
              <div class="panel-icon">
                <v-icon icon="mdi-package-variant-closed" />
              </div>
              <div>
                <h2>Información del artículo</h2>
                <p>Producto registrado en esta garantía</p>
              </div>
            </div>

            <div class="product-name">
              {{ articulo?.nombre_articulo || 'Artículo no disponible' }}
            </div>

            <div class="details-grid">
              <div class="detail">
                <span>Marca</span>
                <strong>{{ nombreMarca }}</strong>
              </div>
              <div class="detail">
                <span>Modelo</span>
                <strong>{{ articulo?.modelo || 'No especificado' }}</strong>
              </div>
              <div class="detail">
                <span>Serie del fabricante</span>
                <strong class="break-text">
                  {{ remision?.serie_fabricante || 'No registrada' }}
                </strong>
              </div>
              <div class="detail">
                <span>Serie del sistema</span>
                <strong class="break-text">
                  {{ remision?.serie_sistema || 'No registrada' }}
                </strong>
              </div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-header">
              <div class="panel-icon">
                <v-icon icon="mdi-text-box-outline" />
              </div>
              <div>
                <h2>Descripción del problema</h2>
                <p>Información registrada inicialmente</p>
              </div>
            </div>

            <div class="problem-text">
              {{
                ficha.comentario_inicial_usuario ||
                ficha.comentario_cliente ||
                'No se registró una descripción.'
              }}
            </div>
          </section>

          <section class="panel">
            <div class="panel-header">
              <div class="panel-icon">
                <v-icon icon="mdi-comment-text-multiple-outline" />
              </div>
              <div>
                <h2>Comentarios</h2>
                <p>Seguimiento de la garantía</p>
              </div>
              <v-spacer />
              <v-chip size="small" variant="tonal">
                {{ comentarios.length }}
              </v-chip>
            </div>

            <div v-if="comentarios.length" class="comments-list">
              <div
                  v-for="comentario in comentarios"
                  :key="comentario.id"
                  class="comment"
              >
                <div class="comment-avatar">
                  <v-icon icon="mdi-account-outline" size="21" />
                </div>

                <div class="comment-content">
                  <div class="comment-top">
                    <strong>{{ autorComentario(comentario) }}</strong>
                    <span>{{ fecha(comentario.created_at) }}</span>
                  </div>
                  <p>{{ textoComentario(comentario) }}</p>
                </div>
              </div>
            </div>

            <div v-else class="empty-state">
              <v-icon icon="mdi-comment-outline" size="30" />
              <span>Aún no hay comentarios.</span>
            </div>

            <v-divider class="my-4" />

            <div class="comment-form">
              <v-textarea
                  v-model="nuevoComentario"
                  label="Agregar comentario"
                  placeholder="Escribe una actualización sobre esta garantía..."
                  variant="outlined"
                  density="comfortable"
                  rows="3"
                  auto-grow
                  maxlength="2000"
                  counter
                  hide-details="auto"
                  :disabled="guardandoComentario"
              />

              <v-alert
                  v-if="errorComentario"
                  type="error"
                  variant="tonal"
                  density="compact"
              >
                {{ errorComentario }}
              </v-alert>

              <div class="comment-actions">
                <v-btn
                    color="primary"
                    variant="flat"
                    prepend-icon="mdi-send-outline"
                    :loading="guardandoComentario"
                    :disabled="!nuevoComentario.trim() || guardandoComentario"
                    @click="guardarComentario"
                >
                  Publicar comentario
                </v-btn>
              </div>
            </div>
          </section>
        </div>

        <div class="side-column">
          <section class="panel">
            <div class="panel-header">
              <div class="panel-icon">
                <v-icon icon="mdi-office-building-marker-outline" />
              </div>
              <div>
                <h2>Información general</h2>
                <p>Registro de la ficha</p>
              </div>
            </div>

            <div class="general-details">
              <div class="general-item">
                <v-icon icon="mdi-store-outline" />
                <div>
                  <span>Sucursal</span>
                  <strong>{{ ficha.sucursal?.nombre || 'No disponible' }}</strong>
                </div>
              </div>

              <div class="general-item">
                <v-icon icon="mdi-account-check-outline" />
                <div>
                  <span>Registrada por</span>
                  <strong>{{ nombreColaborador }}</strong>
                </div>
              </div>

              <div class="general-item">
                <v-icon icon="mdi-calendar-outline" />
                <div>
                  <span>Fecha de registro</span>
                  <strong>{{ fecha(ficha.created_at) }}</strong>
                </div>
              </div>

              <div class="general-item">
                <v-icon icon="mdi-identifier" />
                <div>
                  <span>Código</span>
                  <strong class="break-text">{{ ficha.cod || cod }}</strong>
                </div>
              </div>
            </div>
          </section>

          <section class="panel files-panel">
            <GarantiaArchivos
                :slug="cod"
                :archivos="ficha?.archivos ?? []"
                :editable="true"
                :ocultar-visibilidad="true"
                @actualizado="cargarFicha"
            />
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { FichaGarantiaService } from '@/services/sac/ficha_garantia.service'
import GarantiaArchivos from '@/components/sac/ficha_garantias/GarantiaArchivos.vue'

const route = useRoute()
const { $api } = useNuxtApp()
const service = FichaGarantiaService()

const cod = computed(() => String(route.params.cod || ''))

const ficha = ref<any>(null)
const cargando = ref(false)
const error = ref('')

const nuevoComentario = ref('')
const guardandoComentario = ref(false)
const errorComentario = ref('')

const remision = computed(() => ficha.value?.remision_articulo || null)
const articulo = computed(() => remision.value?.articulo || null)

const archivos = computed(() => ficha.value?.archivos || [])

const comentarios = computed(() => {
  const lista = ficha.value?.comentario_ficha_garantias
  return Array.isArray(lista) ? lista : []
})

const nombreMarca = computed(() => {
  const marca = articulo.value?.marca
  if (typeof marca === 'string') return marca
  return marca?.nombre || marca?.marca || 'No especificada'
})

const nombreColaborador = computed(() => {
  const colaborador = ficha.value?.user?.colaborador

  const nombre = [
    colaborador?.nombres,
    colaborador?.apellidos
  ].filter(Boolean).join(' ').trim()

  return nombre || 'No disponible'
})

async function cargarFicha() {
  if (!cod.value) return

  cargando.value = true
  error.value = ''

  try {
    const respuesta = await service.getDetalle(cod.value)

    if (!respuesta?.ok || !respuesta.data) {
      throw new Error(respuesta?.message || 'No se pudo cargar la ficha.')
    }

    ficha.value = respuesta.data
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'Ocurrió un error al cargar la garantía.'
  } finally {
    cargando.value = false
  }
}

async function guardarComentario() {
  const texto = nuevoComentario.value.trim()

  if (!texto || guardandoComentario.value) return

  guardandoComentario.value = true
  errorComentario.value = ''

  try {
    const { data } = await $api.post(
        `sac/garantias/detalle/${encodeURIComponent(cod.value)}/comentarios`,
        { comentario: texto }
    )

    if (data?.ok === false || data?.status === false) {
      throw new Error(data?.message || data?.mensaje || 'No se pudo guardar el comentario.')
    }

    nuevoComentario.value = ''
    await cargarFicha()
  } catch (e: any) {
    errorComentario.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo guardar el comentario.'
  } finally {
    guardandoComentario.value = false
  }
}

function fecha(valor?: string | null) {
  if (!valor) return 'No disponible'

  const f = new Date(valor)
  if (Number.isNaN(f.getTime())) return 'No disponible'

  return f.toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function colorEstado(estado?: string) {
  switch ((estado || '').toLowerCase()) {
    case 'pendiente': return 'warning'
    case 'recibido': return 'info'
    case 'procesando': return 'primary'
    case 'cerrado': return 'success'
    default: return 'grey'
  }
}

function autorComentario(comentario: any) {
  const colaborador = comentario?.user?.colaborador
  const nombre = [
    colaborador?.nombres,
    colaborador?.apellidos
  ].filter(Boolean).join(' ').trim()

  return nombre || comentario?.user?.usuario || 'Colaborador'
}

function textoComentario(comentario: any) {
  return comentario?.comentario || comentario?.detalle || comentario?.texto || ''
}

watch(cod, () => {
  ficha.value = null
  cargarFicha()
}, { immediate: true })
</script>

<style scoped>
.garantia-page {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 20px;
  min-width: 0;
  color: #334155;
}

.page-top,
.page-title-wrap,
.summary,
.panel-header,
.comment-top,
.comment-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.page-top { margin-bottom: 20px; }
.page-title-wrap { justify-content: flex-start; min-width: 0; }

.page-icon {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  color: #1565c0;
  background: #eaf3ff;
  flex-shrink: 0;
}

.page-heading { min-width: 0; }
.page-heading h1 { margin: 0; font-size: 25px; font-weight: 800; line-height: 1.2; }
.page-heading p { margin: 4px 0 0; font-size: 13px; color: #64748b; }

.summary {
  padding: 20px 24px;
  margin-bottom: 18px;
  border: 1px solid #dce6f3;
  border-radius: 18px;
  background: linear-gradient(115deg, #f0f7ff, #fff);
}

.summary-main { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.eyebrow { font-size: 12px; font-weight: 700; color: #64748b; }
.summary-code { font-size: 22px; color: #123b68; overflow-wrap: anywhere; }
.summary-subtitle { font-size: 12px; color: #64748b; }
.status-chip { flex-shrink: 0; font-weight: 700; }

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(290px, 1fr);
  gap: 18px;
  align-items: start;
}

.main-column,
.side-column {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 22px;
  min-width: 0;
  box-shadow: 0 3px 15px rgba(15, 23, 42, .035);
}

.panel-header { justify-content: flex-start; margin-bottom: 20px; }
.panel-header > div:nth-child(2) { flex: 1; min-width: 0; }
.panel-header h2 { font-size: 16px; font-weight: 800; margin: 0; }
.panel-header p { font-size: 12px; color: #64748b; margin: 4px 0 0; }

.panel-icon {
  width: 42px;
  height: 42px;
  background: #eff6ff;
  color: #1976d2;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.product-name {
  font-size: 20px;
  font-weight: 800;
  color: #172c45;
  margin-bottom: 18px;
  overflow-wrap: anywhere;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.detail { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.detail span, .general-item span { font-size: 12px; color: #64748b; }
.detail strong, .general-item strong { font-size: 14px; color: #334155; }
.break-text { overflow-wrap: anywhere; }

.problem-text {
  padding: 17px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e9eef5;
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.general-details { display: flex; flex-direction: column; gap: 19px; }
.general-item { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.general-item > .v-icon { color: #1976d2; flex-shrink: 0; margin-top: 2px; }
.general-item > div { display: flex; flex-direction: column; gap: 4px; min-width: 0; }

.comments-list { display: flex; flex-direction: column; gap: 18px; }
.comment { display: flex; align-items: flex-start; gap: 11px; min-width: 0; }
.comment-avatar {
  width: 37px;
  height: 37px;
  border-radius: 12px;
  background: #eaf3ff;
  color: #1976d2;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.comment-content { flex: 1; min-width: 0; }
.comment-top { align-items: flex-start; flex-wrap: wrap; gap: 4px 12px; }
.comment-top strong { font-size: 13px; }
.comment-top span { font-size: 11px; color: #94a3b8; }
.comment-content p {
  margin: 8px 0 0;
  padding: 12px 14px;
  background: #f8fafc;
  border-radius: 10px;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comment-form { display: flex; flex-direction: column; gap: 12px; }
.comment-actions { justify-content: flex-end; }

.empty-state {
  padding: 28px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 13px;
}

.loading-state {
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 15px;
  color: #64748b;
}

.files-panel { padding: 20px; }

@media (max-width: 960px) {
  .content-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 600px) {
  .garantia-page { padding: 12px; }
  .page-top { margin-bottom: 14px; }
  .page-icon { width: 44px; height: 44px; border-radius: 12px; }
  .page-heading h1 { font-size: 20px; }
  .page-heading p { font-size: 11px; }
  .summary { padding: 16px; border-radius: 14px; }
  .summary-code { font-size: 18px; }
  .panel { padding: 16px; border-radius: 14px; }
  .panel-header { margin-bottom: 17px; }
  .panel-header h2 { font-size: 15px; }
  .product-name { font-size: 18px; }
  .details-grid { gap: 15px 12px; }
  .detail strong { font-size: 13px; }
  .comment-actions .v-btn { width: 100%; }
}

@media (max-width: 360px) {
  .details-grid { grid-template-columns: 1fr; }
  .summary { flex-wrap: wrap; }
}
</style>
