<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  CajasGeneralesService,
  type CajaGeneralDetalle
} from '@app/services/caja/cajas-generales.service'
import { ColaboradoresService, type ColaboradorActivo } from '@app/services/colaboradores/colaboradores.service'

const { administrable = false } = defineProps<{ administrable?: boolean }>()

const route = useRoute()
const service = CajasGeneralesService()
const colaboradoresService = ColaboradoresService()

const caja = ref<CajaGeneralDetalle | null>(null)
const cargando = ref(false)
const error = ref<string | null>(null)

const accionCargando = ref(false)
const accionError = ref<string | null>(null)
const accionExito = ref<string | null>(null)

const modalPin = ref(false)
const modalResponsable = ref(false)
const nuevoUsuarioId = ref('')
const responsablesDisponibles = ref<ColaboradorActivo[]>([])
const cargandoResponsables = ref(false)
const errorResponsables = ref<string | null>(null)
const buscarResponsable = ref('')

const responsablesFiltrados = computed(() => {
  const filtro = buscarResponsable.value.trim().toLowerCase()
  if (!filtro) return responsablesDisponibles.value
  return responsablesDisponibles.value.filter(r => [r.nombre, r.codigo, r.usuario, r.email].some(v => String(v ?? '').toLowerCase().includes(filtro)))
})
const responsableSeleccionado = computed(() => responsablesDisponibles.value.find(r => r.user_id === nuevoUsuarioId.value))
const puedeGuardarResponsable = computed(() => !!responsableSeleccionado.value && !responsableSeleccionado.value.seleccionado && !accionCargando.value && !cargandoResponsables.value)

const copiado = ref(false)
const copiando = ref(false)

interface ResultadoCredenciales {
  email: string
  pin: string
  correo_enviado: boolean
  error_correo: string | null
}

const resultadoCredenciales = ref<ResultadoCredenciales | null>(null)

const slug = computed(() => String(route.params.slug || ''))

const estaActiva = computed(() =>
    Number(caja.value?.activa) === 1
)

const nombreResponsable = computed(() => {
  if (!caja.value) return 'Sin asignar'

  const nombreCompleto = [
    caja.value.colaborador_nombres,
    caja.value.colaborador_apellidos
  ].filter(Boolean).join(' ').trim()

  return nombreCompleto ||
      caja.value.responsable ||
      caja.value.usuario ||
      'Sin asignar'
})

const mensajeCredenciales = computed(() => {
  if (!caja.value || !resultadoCredenciales.value) return ''

  const codigo = caja.value.codigo || `Caja ${caja.value.num_caja}`
  const pin = resultadoCredenciales.value.pin

  return [
    'SURTIDORA LAINEZ',
    'Credenciales de acceso a Caja',
    '',
    `Caja: ${codigo}`,
    `Responsable: ${nombreResponsable.value}`,
    `PIN: ${pin}`,
    '',
    'Por seguridad, no compartas este PIN con personas no autorizadas.'
  ].join('\n')
})

const copiarCredenciales = async () => {
  if (!mensajeCredenciales.value || copiando.value) return

  copiando.value = true
  copiado.value = false

  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error('El navegador no permite copiar automáticamente.')
    }

    await navigator.clipboard.writeText(mensajeCredenciales.value)
    copiado.value = true
    accionError.value = null
  } catch (err) {
    accionError.value =
        err instanceof Error
            ? `No se pudo copiar: ${err.message}`
            : 'No se pudieron copiar las credenciales.'
  } finally {
    copiando.value = false
  }
}

const ocultarCredenciales = () => {
  resultadoCredenciales.value = null
  copiado.value = false
}

const cargarDetalle = async () => {
  if (!slug.value) {
    error.value = 'No se recibió el identificador de la caja.'
    caja.value = null
    return
  }

  cargando.value = true
  error.value = null

  try {
    caja.value = await service.obtenerPorSlug(slug.value)
  } catch (err) {
    caja.value = null
    error.value = service.obtenerMensajeError(err)
  } finally {
    cargando.value = false
  }
}

const cargarResponsables = async () => {
  if (!caja.value) return
  const sucursalId = String((caja.value as CajaGeneralDetalle & { sucursal_id?: string | number }).sucursal_id ?? '')
  if (!sucursalId) {
    errorResponsables.value = 'Esta caja no tiene sucursal asignada.'
    return
  }
  cargandoResponsables.value = true
  errorResponsables.value = null
  try {
    const registros = await colaboradoresService.listarConUsuarioActivo(sucursalId)
    const actual = String((caja.value as CajaGeneralDetalle & { user_id?: string | number }).user_id ?? '')
    responsablesDisponibles.value = registros.map(r => ({ ...r, seleccionado: String(r.user_id) === actual }))
  } catch (err) {
    responsablesDisponibles.value = []
    errorResponsables.value = service.obtenerMensajeError(err)
  } finally {
    cargandoResponsables.value = false
  }
}

const abrirCambioResponsable = async () => {
  nuevoUsuarioId.value = ''
  buscarResponsable.value = ''
  responsablesDisponibles.value = []
  errorResponsables.value = null
  accionError.value = null
  modalResponsable.value = true
  await cargarResponsables()
}

const regenerarPin = async () => {
  if (!caja.value || accionCargando.value) return

  accionCargando.value = true
  accionError.value = null
  accionExito.value = null
  resultadoCredenciales.value = null
  copiado.value = false

  try {
    const resultado = await service.regenerarPin(
        String(caja.value.id)
    )

    accionExito.value = resultado.message
    resultadoCredenciales.value = resultado.data

    modalPin.value = false
    await cargarDetalle()
  } catch (err) {
    accionError.value = service.obtenerMensajeError(err)
  } finally {
    accionCargando.value = false
  }
}

const cambiarResponsable = async () => {
  if (
      !caja.value ||
      !puedeGuardarResponsable.value ||
      accionCargando.value
  ) return

  accionCargando.value = true
  accionError.value = null
  accionExito.value = null
  errorResponsables.value = null

  try {
    const resultado = await service.cambiarResponsable(
        String(caja.value.id),
        nuevoUsuarioId.value.trim()
    )

    accionExito.value = resultado.message
    resultadoCredenciales.value = resultado.data
    copiado.value = false

    modalResponsable.value = false
    await cargarDetalle()
  } catch (err) {
    errorResponsables.value = service.obtenerMensajeError(err)
  } finally {
    accionCargando.value = false
  }
}

watch(slug, () => {
  resultadoCredenciales.value = null
  accionError.value = null
  accionExito.value = null
  copiado.value = false
  modalPin.value = false
  modalResponsable.value = false
  cargarDetalle()
}, { immediate: true })
</script>

<template>
  <section class="detalle-page">
    <div class="detalle-header">
      <div>
        <p class="page-kicker">
          {{ administrable ? 'Gestión de Sucursales / Cajas Generales' : 'Contabilidad / Cajas Generales' }}
        </p>

        <h1>
          {{ caja ? `Caja ${caja.codigo}` : 'Detalle de Caja' }}
        </h1>

        <p class="subtitle">
          {{ caja?.sucursal || 'Información general de la caja' }}
        </p>
      </div>

      <v-btn
          variant="tonal"
          color="primary"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargarDetalle"
      >
        Actualizar
      </v-btn>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        class="mb-5"
    >
      {{ error }}
    </v-alert>

    <v-alert
        v-if="accionError"
        type="error"
        variant="tonal"
        closable
        class="mb-5"
        @click:close="accionError = null"
    >
      {{ accionError }}
    </v-alert>

    <v-alert
        v-if="accionExito"
        :type="resultadoCredenciales && !resultadoCredenciales.correo_enviado ? 'warning' : 'success'"
        variant="tonal"
        density="compact"
        closable
        class="mb-5"
        @click:close="accionExito = null"
    >
      {{ accionExito }}
    </v-alert>

    <div v-if="cargando" class="loading-area">
      <v-progress-circular
          indeterminate
          color="primary"
          size="40"
      />
      <span>Cargando información de la caja...</span>
    </div>

    <template v-else-if="caja">
      <!-- RESUMEN PRINCIPAL -->
      <v-card
          variant="outlined"
          rounded="xl"
          class="mb-5"
      >
        <v-card-text class="pa-5">
          <div class="main-summary">
            <div class="summary-identity">
              <v-avatar
                  color="blue-lighten-5"
                  size="62"
                  rounded="lg"
              >
                <v-icon
                    icon="mdi-cash-register"
                    size="34"
                    color="primary"
                />
              </v-avatar>

              <div>
                <h2>Caja {{ caja.codigo }}</h2>
                <p>{{ caja.codigo || 'Sin código' }}</p>
              </div>
            </div>

            <v-chip
                :color="estaActiva ? 'success' : 'grey'"
                variant="tonal"
            >
              {{ estaActiva ? 'Caja activa' : 'Caja inactiva' }}
            </v-chip>
          </div>
        </v-card-text>
      </v-card>

      <!-- CREDENCIALES GENERADAS -->
      <v-card
          v-if="administrable && resultadoCredenciales"
          variant="outlined"
          rounded="xl"
          class="mb-5 credenciales-card"
      >
        <v-card-title class="section-title">
          <v-icon
              icon="mdi-check-decagram-outline"
              color="success"
          />
          Credenciales actualizadas
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <v-alert
              type="warning"
              variant="tonal"
              density="compact"
              class="mb-4"
          >
            El PIN se muestra temporalmente. No lo compartas
            con personas no autorizadas.
          </v-alert>

          <div class="detail-row">
            <span>Código de Caja</span>
            <strong>
              {{ caja.codigo || `Caja ${caja.num_caja}` }}
            </strong>
          </div>

          <div class="detail-row">
            <span>Responsable</span>
            <strong>{{ nombreResponsable }}</strong>
          </div>

          <div class="detail-row">
            <span>Correo del usuario</span>
            <strong>{{ resultadoCredenciales.email }}</strong>
          </div>

          <div class="detail-row">
            <span>Nuevo PIN</span>
            <strong class="pin-value">
              {{ resultadoCredenciales.pin }}
            </strong>
          </div>

          <div class="detail-row">
            <span>Correo enviado</span>

            <v-chip
                size="small"
                variant="tonal"
                :color="resultadoCredenciales.correo_enviado ? 'success' : 'warning'"
            >
              {{ resultadoCredenciales.correo_enviado ? 'Sí' : 'No' }}
            </v-chip>
          </div>

          <v-alert
              v-if="resultadoCredenciales.error_correo"
              type="warning"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            <strong>Error al enviar correo:</strong>
            {{ resultadoCredenciales.error_correo }}
          </v-alert>

          <!-- VISTA PREVIA DEL TEXTO A COPIAR -->
          <div class="mensaje-preview mt-5">
            <div class="mensaje-preview-header">
              <v-icon
                  icon="mdi-text-box-outline"
                  size="19"
                  color="primary"
              />
              <span>Mensaje para compartir</span>
            </div>

            <pre class="mensaje-preview-text">{{ mensajeCredenciales }}</pre>
          </div>

          <div class="credenciales-actions mt-5">
            <v-btn
                variant="text"
                color="primary"
                @click="ocultarCredenciales"
            >
              Ocultar credenciales
            </v-btn>

            <v-btn
                :color="copiado ? 'success' : 'primary'"
                variant="flat"
                :loading="copiando"
                :prepend-icon="copiado ? 'mdi-check' : 'mdi-content-copy'"
                @click="copiarCredenciales"
            >
              {{ copiado ? 'Copiado' : 'Copiar credenciales' }}
            </v-btn>
          </div>

          <v-alert
              v-if="copiado"
              type="success"
              variant="tonal"
              density="compact"
              class="mt-4"
          >
            Mensaje copiado correctamente. Ya puedes pegarlo
            donde lo necesites.
          </v-alert>
        </v-card-text>
      </v-card>

      <div class="details-grid">
        <!-- INFORMACIÓN GENERAL -->
        <v-card
            variant="outlined"
            rounded="xl"
            class="detail-card"
        >
          <v-card-title class="section-title">
            <v-icon icon="mdi-information-outline" />
            Información General
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">
            <div class="detail-row">
              <span>Código</span>
              <strong>{{ caja.codigo || 'No disponible' }}</strong>
            </div>

            <div class="detail-row">
              <span>Número</span>
              <strong>{{ caja.num_caja }}</strong>
            </div>
          </v-card-text>
        </v-card>

        <!-- USUARIO Y RESPONSABLE -->
        <v-card
            variant="outlined"
            rounded="xl"
            class="detail-card"
        >
          <v-card-title class="section-title">
            <v-icon icon="mdi-account-group-outline" />
            Usuario y Responsable
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">
            <div class="detail-row">
              <span>Usuario</span>
              <strong>{{ caja.usuario || 'Sin asignar' }}</strong>
            </div>

            <div class="detail-row">
              <span>Responsable</span>
              <strong>{{ caja.responsable || 'Sin asignar' }}</strong>
            </div>

            <div class="detail-row">
              <span>Nombre completo</span>
              <strong>{{ nombreResponsable }}</strong>
            </div>
          </v-card-text>
        </v-card>

        <!-- ESTADO -->
        <v-card
            variant="outlined"
            rounded="xl"
            class="detail-card"
        >
          <v-card-title class="section-title">
            <v-icon icon="mdi-shield-check-outline" />
            Estado de Caja
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">
            <div class="detail-row">
              <span>Activa</span>

              <v-chip
                  size="small"
                  variant="tonal"
                  :color="estaActiva ? 'success' : 'grey'"
              >
                {{ estaActiva ? 'Sí' : 'No' }}
              </v-chip>
            </div>
          </v-card-text>
        </v-card>

        <!-- ADMINISTRACIÓN -->
        <v-card
            v-if="administrable"
            variant="outlined"
            rounded="xl"
            class="detail-card"
        >
          <v-card-title class="section-title">
            <v-icon icon="mdi-cog-outline" />
            Administración de Caja
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">
            <div class="action-item">
              <div class="action-description">
                <v-avatar
                    color="blue-lighten-5"
                    rounded="lg"
                    size="42"
                >
                  <v-icon
                      icon="mdi-lock-reset"
                      color="primary"
                  />
                </v-avatar>

                <div>
                  <h3>Regenerar PIN</h3>
                  <p>
                    Crear un nuevo PIN de acceso e invalidar
                    las sesiones anteriores.
                  </p>
                </div>
              </div>

              <v-btn
                  color="primary"
                  variant="tonal"
                  size="small"
                  :disabled="accionCargando"
                  @click="modalPin = true"
              >
                Cambiar PIN
              </v-btn>
            </div>

            <v-divider class="my-4" />

            <div class="action-item">
              <div class="action-description">
                <v-avatar
                    color="orange-lighten-5"
                    rounded="lg"
                    size="42"
                >
                  <v-icon
                      icon="mdi-account-switch-outline"
                      color="orange-darken-2"
                  />
                </v-avatar>

                <div>
                  <h3>Cambiar responsable</h3>
                  <p>
                    Asignar otro usuario a la Caja y generar
                    nuevas credenciales.
                  </p>
                </div>
              </div>

              <v-btn
                  color="primary"
                  variant="outlined"
                  size="small"
                  :disabled="accionCargando"
                  @click="abrirCambioResponsable"
              >
                Cambiar
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </template>

    <!-- MODAL REGENERAR PIN -->
    <v-dialog
        v-if="administrable"
        v-model="modalPin"
        max-width="480"
        persistent
    >
      <v-card rounded="xl">
        <v-card-title class="d-flex align-center ga-2 pa-5">
          <v-icon icon="mdi-lock-reset" color="primary" />
          Regenerar PIN de Caja
        </v-card-title>

        <v-card-text>
          <p class="mb-3">
            Se generará un nuevo PIN de seis dígitos para
            <strong>Caja {{ caja?.num_caja }}</strong>.
          </p>

          <v-alert
              type="warning"
              variant="tonal"
              density="compact"
          >
            El PIN anterior dejará de funcionar y las sesiones
            anteriores serán invalidadas.
          </v-alert>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="accionCargando"
              @click="modalPin = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              :loading="accionCargando"
              @click="regenerarPin"
          >
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- MODAL CAMBIAR RESPONSABLE -->
    <v-dialog v-if="administrable" v-model="modalResponsable" max-width="620" persistent>
      <v-card rounded="xl">
        <v-card-title class="d-flex align-center ga-2 pa-5">
          <v-icon icon="mdi-account-switch-outline" color="primary" />
          Cambiar responsable
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <p class="mb-4 text-body-2">
            Selecciona un colaborador activo de la sucursal para
            <strong>Caja {{ caja?.codigo }}</strong>.
          </p>
          <v-alert v-if="errorResponsables" type="error" variant="tonal" density="compact" class="mb-4">
            {{ errorResponsables }}
          </v-alert>
          <v-text-field
              v-model="buscarResponsable"
              label="Buscar colaborador"
              placeholder="Nombre, código, usuario o correo"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              clearable
              hide-details
              class="mb-4"
              :disabled="cargandoResponsables || accionCargando"
          />
          <div v-if="cargandoResponsables" class="d-flex justify-center align-center ga-3 py-8">
            <v-progress-circular indeterminate color="primary" />
            <span>Consultando colaboradores...</span>
          </div>
          <template v-else>
            <div class="d-flex align-center justify-space-between mb-3">
              <span class="text-caption text-medium-emphasis">{{ responsablesFiltrados.length }} colaboradores encontrados</span>
              <v-btn size="small" variant="text" prepend-icon="mdi-refresh" :disabled="accionCargando" @click="cargarResponsables">Actualizar</v-btn>
            </div>
            <v-alert v-if="!responsablesFiltrados.length && !errorResponsables" type="info" variant="tonal" density="compact">
              No se encontraron colaboradores activos con usuario activo.
            </v-alert>
            <div v-else class="responsables-lista">
              <label
                  v-for="responsable in responsablesFiltrados"
                  :key="responsable.user_id"
                  class="responsable-item"
                  :class="{ 'responsable-item-seleccionado': nuevoUsuarioId === responsable.user_id, 'responsable-item-actual': responsable.seleccionado }"
              >
                <v-avatar color="blue-lighten-5" size="42">
                  <v-icon icon="mdi-account-outline" color="primary" />
                </v-avatar>
                <div class="responsable-info">
                  <div class="responsable-nombre">{{ responsable.nombre }}</div>
                  <div class="responsable-detalle">{{ responsable.codigo || 'Sin código' }} · {{ responsable.usuario }}</div>
                  <div class="responsable-detalle">{{ responsable.email }}</div>
                  <v-chip v-if="responsable.seleccionado" size="x-small" color="success" variant="tonal" class="mt-1">Responsable actual</v-chip>
                </div>
                <input
                    v-model="nuevoUsuarioId"
                    type="radio"
                    name="nuevo-responsable"
                    :value="responsable.user_id"
                    :disabled="responsable.seleccionado || accionCargando"
                    class="responsable-radio"
                />
              </label>
            </div>
          </template>
          <v-alert v-if="responsableSeleccionado" type="info" variant="tonal" density="compact" class="mt-4">
            Nuevo responsable: <strong>{{ responsableSeleccionado.nombre }}</strong>
          </v-alert>
          <v-alert type="warning" variant="tonal" density="compact" class="mt-4">
            Se generará un nuevo PIN, se enviará al correo del nuevo responsable y se invalidarán las sesiones anteriores.
          </v-alert>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" :disabled="accionCargando" @click="modalResponsable = false">Cancelar</v-btn>
          <v-btn color="primary" variant="flat" :loading="accionCargando" :disabled="!puedeGuardarResponsable" @click="cambiarResponsable">Guardar cambio</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<style scoped>
.detalle-page {
  width: 100%;
  min-height: 100%;
  padding: 24px;
  background: #fff;
}

.detalle-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 25px;
}

.page-kicker {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .05em;
  text-transform: uppercase;
  color: #155a9c;
  margin: 0 0 5px;
}

.detalle-header h1 {
  font-size: clamp(24px, 3vw, 30px);
  font-weight: 800;
  color: #26313d;
  margin: 0;
}

.subtitle {
  font-size: 14px;
  color: #77818c;
  margin-top: 5px;
}

.loading-area {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 16px;
  padding: 80px 20px;
  color: #77818c;
}

.main-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.summary-identity {
  display: flex;
  align-items: center;
  gap: 16px;
}

.summary-identity h2 {
  font-size: 22px;
  font-weight: 750;
  color: #26313d;
}

.summary-identity p {
  font-size: 14px;
  color: #77818c;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.detail-card {
  background: #fff;
  border-color: #e5e9ee;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 20px;
  font-size: 16px;
  font-weight: 700;
  color: #313b45;
  white-space: normal;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 11px 0;
  border-bottom: 1px solid #f0f2f5;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row > span {
  color: #77818c;
  font-size: 13px;
  flex-shrink: 0;
}

.detail-row strong {
  color: #26313d;
  font-size: 13px;
  font-weight: 650;
  text-align: right;
  overflow-wrap: anywhere;
  min-width: 0;
}

.action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.action-description {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.action-description h3 {
  font-size: 14px;
  font-weight: 700;
  color: #26313d;
  margin-bottom: 4px;
}

.action-description p {
  font-size: 12px;
  color: #77818c;
  line-height: 1.5;
}

.pin-value {
  font-size: 24px !important;
  letter-spacing: 4px;
  color: #155a9c !important;
  font-variant-numeric: tabular-nums;
}

.credenciales-card {
  border-color: #dce7f2;
}

.mensaje-preview {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
  overflow: hidden;
}

.mensaje-preview-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}

.mensaje-preview-text {
  padding: 18px;
  margin: 0;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.8;
  color: #334155;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
}

.credenciales-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 800px) {
  .details-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .detalle-page {
    padding: 14px;
  }

  .action-item {
    flex-direction: column;
    align-items: stretch;
  }

  .action-item > .v-btn {
    align-self: flex-end;
  }

  .detail-row {
    gap: 10px;
  }

  .detail-row > span,
  .detail-row strong {
    font-size: 12px;
  }

  .credenciales-actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }
}
.responsables-lista { max-height: 350px; overflow-y: auto; padding: 2px; }
.responsable-item { display: flex; align-items: center; gap: 12px; padding: 13px; border: 1px solid #e5e9ee; border-radius: 12px; margin-bottom: 9px; cursor: pointer; }
.responsable-item:hover { background: #f8fbff; border-color: #a8c7e8; }
.responsable-item-seleccionado { border-color: #1976d2; background: #f0f7ff; }
.responsable-item-actual { opacity: .7; cursor: default; }
.responsable-info { flex: 1; min-width: 0; }
.responsable-nombre { font-size: 14px; font-weight: 700; color: #26313d; }
.responsable-detalle { font-size: 12px; color: #77818c; overflow-wrap: anywhere; margin-top: 2px; }
.responsable-radio { width: 18px; height: 18px; accent-color: #1976d2; }
</style>
