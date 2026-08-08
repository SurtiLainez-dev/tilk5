<template>
  <section class="cliente-sdc">
    <!-- Encabezado -->
    <div class="sdc-header">
      <div>
        <div class="sdc-kicker">
          Solicitudes de crédito
        </div>

        <h2 class="sdc-title">
          SDC del cliente
        </h2>

        <p class="sdc-description">
          Historial de solicitudes enviadas a revisión.
        </p>
      </div>

      <v-chip
          v-if="solicitudesNormalizadas.length"
          color="primary"
          variant="tonal"
          size="small"
          class="font-weight-bold"
      >
        {{ solicitudesNormalizadas.length }}
      </v-chip>
    </div>

    <!-- Sin datos -->
    <v-card
        v-if="!solicitudesNormalizadas.length"
        variant="outlined"
        rounded="xl"
        class="sdc-empty"
    >
      <div class="empty-icon">
        <v-icon
            icon="mdi-file-sign"
            size="32"
        />
      </div>

      <div>
        <div class="empty-title">
          No hay solicitudes de crédito
        </div>

        <div class="empty-description">
          El cliente todavía no tiene solicitudes SDC registradas.
        </div>
      </div>
    </v-card>

    <!-- Lista -->
    <div
        v-else
        class="sdc-list"
    >
      <v-card
          v-for="solicitud in solicitudesNormalizadas"
          :key="solicitud.id"
          variant="outlined"
          rounded="xl"
          class="sdc-item"
          @click="abrirDetalle(solicitud)"
      >
        <div class="sdc-item-content">
          <div
              class="sdc-status-icon"
              :class="`sdc-status-icon--${estadoConfiguracion(solicitud.estado_revision).className}`"
          >
            <v-icon
                :icon="estadoConfiguracion(solicitud.estado_revision).icon"
                size="24"
            />
          </div>

          <div class="sdc-item-main">
            <div class="sdc-item-top">
              <div class="min-width-0">
                <div class="sdc-code">
                  {{ solicitud.codigo || `SDC #${solicitud.id}` }}
                </div>

                <div class="sdc-date">
                  Enviada:
                  {{ formatearFecha(solicitud.fecha_enviado_revision) }}
                </div>
              </div>

              <v-chip
                  :color="estadoConfiguracion(solicitud.estado_revision).color"
                  variant="tonal"
                  size="small"
                  class="status-chip"
              >
                <v-icon
                    start
                    size="15"
                    :icon="estadoConfiguracion(solicitud.estado_revision).icon"
                />

                {{ estadoConfiguracion(solicitud.estado_revision).label }}
              </v-chip>
            </div>

            <div class="sdc-info-grid">
              <div class="sdc-info-item">
                <span>Total</span>

                <strong class="sdc-total">
                  {{ formatearMoneda(solicitud.total_credito) }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Fecha de decisión</span>

                <strong>
                  {{
                    formatearFecha(
                        obtenerFechaDecision(solicitud)
                    )
                  }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Comentarios</span>

                <strong>
                  {{ solicitud.comentarios?.length || 0 }}
                </strong>
              </div>

              <div class="sdc-info-item">
                <span>Revisión</span>

                <strong>
                  #{{ solicitud.numero_revision || 1 }}
                </strong>
              </div>
            </div>
          </div>

          <div class="sdc-item-arrow">
            <v-icon
                icon="mdi-chevron-right"
                color="primary"
            />
          </div>
        </div>
      </v-card>
    </div>

    <!-- Modal de detalle -->
    <v-dialog
        v-model="dialogDetalle"
        max-width="820"
        scrollable
    >
      <v-card
          v-if="solicitudSeleccionada"
          rounded="xl"
          class="detail-card"
      >
        <v-card-title class="detail-header">
          <div class="detail-heading">
            <div
                class="detail-icon"
                :class="`sdc-status-icon--${estadoConfiguracion(
                solicitudSeleccionada.estado_revision
              ).className}`"
            >
              <v-icon
                  :icon="estadoConfiguracion(
                  solicitudSeleccionada.estado_revision
                ).icon"
                  size="23"
              />
            </div>

            <div class="min-width-0">
              <div class="detail-kicker">
                Solicitud de crédito
              </div>

              <div class="detail-title">
                {{
                  solicitudSeleccionada.codigo ||
                  `SDC #${solicitudSeleccionada.id}`
                }}
              </div>
            </div>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="cerrarDetalle"
          />
        </v-card-title>

        <v-divider />

        <v-card-text class="detail-body">
          <!-- Resumen -->
          <div class="detail-summary">
            <div class="summary-top">
              <span class="summary-label">
                Estado actual
              </span>

              <v-chip
                  :color="estadoConfiguracion(
                  solicitudSeleccionada.estado_revision
                ).color"
                  variant="tonal"
                  size="small"
                  class="font-weight-bold"
              >
                <v-icon
                    start
                    size="15"
                    :icon="estadoConfiguracion(
                    solicitudSeleccionada.estado_revision
                  ).icon"
                />

                {{
                  estadoConfiguracion(
                      solicitudSeleccionada.estado_revision
                  ).label
                }}
              </v-chip>
            </div>

            <div class="summary-grid">
              <div class="summary-item">
                <span>Total del crédito</span>

                <strong class="summary-total">
                  {{
                    formatearMoneda(
                        solicitudSeleccionada.total_credito
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Fecha de envío</span>

                <strong>
                  {{
                    formatearFecha(
                        solicitudSeleccionada.fecha_enviado_revision
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Fecha de decisión</span>

                <strong>
                  {{
                    formatearFecha(
                        obtenerFechaDecision(
                            solicitudSeleccionada
                        )
                    )
                  }}
                </strong>
              </div>

              <div class="summary-item">
                <span>Número de revisión</span>

                <strong>
                  #{{ solicitudSeleccionada.numero_revision || 1 }}
                </strong>
              </div>
            </div>
          </div>

          <!-- Comentarios -->
          <div class="comments-section">
            <div class="comments-header">
              <div>
                <div class="comments-title">
                  Comentarios
                </div>

                <div class="comments-subtitle">
                  Historial de observaciones de la solicitud.
                </div>
              </div>

              <v-chip
                  color="primary"
                  variant="tonal"
                  size="x-small"
              >
                {{ solicitudSeleccionada.comentarios?.length || 0 }}
              </v-chip>
            </div>

            <div
                v-if="solicitudSeleccionada.comentarios?.length"
                class="comments-list"
            >
              <div
                  v-for="comentario in solicitudSeleccionada.comentarios"
                  :key="comentario.id"
                  class="comment-item"
              >
                <div
                    class="comment-icon"
                    :class="`comment-icon--${comentarioConfiguracion(
                    comentario.tipo
                  ).className}`"
                >
                  <v-icon
                      :icon="comentarioConfiguracion(comentario.tipo).icon"
                      size="17"
                  />
                </div>

                <div class="comment-card">
                  <div class="comment-top">
                    <div>
                      <div class="comment-type">
                        {{
                          comentarioConfiguracion(
                              comentario.tipo
                          ).label
                        }}
                      </div>

                      <div class="comment-user">
                        {{ obtenerUsuario(comentario) }}
                      </div>
                    </div>

                    <span class="comment-date">
                      {{ formatearFechaHora(comentario.created_at) }}
                    </span>
                  </div>

                  <p class="comment-text">
                    {{ comentario.comentario }}
                  </p>
                </div>
              </div>
            </div>

            <div
                v-else
                class="comments-empty"
            >
              <v-icon
                  icon="mdi-comment-text-outline"
                  size="28"
              />

              <span>
                Esta solicitud no contiene comentarios.
              </span>
            </div>
          </div>
        </v-card-text>

        <v-divider />

        <v-card-actions class="detail-actions">
          <v-btn
              color="primary"
              variant="tonal"
              prepend-icon="mdi-file-pdf-box"
              :loading="cargandoPdf"
              @click="verPdf"
          >
            Ver PDF
          </v-btn>

          <v-spacer />

          <v-btn
              variant="text"
              @click="cerrarDetalle"
          >
            Cerrar
          </v-btn>

          <v-btn
              v-if="puedeReenviar"
              color="primary"
              variant="flat"
              prepend-icon="mdi-send-outline"
              @click="dialogConfirmarReenvio = true"
          >
            Volver a mandar
          </v-btn>
          <v-btn
              v-if="puedeGenerarVenta"
              color="success"
              variant="flat"
              prepend-icon="mdi-cart-check"
              @click="generarVenta"
          >
            Generar venta
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Confirmación de reenvío -->
    <v-dialog
        v-model="dialogConfirmarReenvio"
        max-width="500"
        persistent
    >
      <v-card rounded="xl">
        <v-card-title class="confirm-title">
          <div class="confirm-icon">
            <v-icon
                icon="mdi-send-outline"
                size="25"
            />
          </div>

          <div>
            <div class="confirm-heading">
              Volver a mandar SDC
            </div>

            <div class="confirm-subheading">
              La solicitud regresará al área de revisión.
            </div>
          </div>
        </v-card-title>

        <v-card-text>
          <v-alert
              type="warning"
              variant="tonal"
              rounded="lg"
              class="mb-4"
          >
            La decisión anterior quedará registrada en el historial y la
            solicitud volverá al estado
            <strong>En revisión</strong>.
          </v-alert>

          <v-textarea
              v-model="comentarioReenvio"
              label="Comentario"
              variant="outlined"
              rows="3"
              auto-grow
              counter="2000"
              maxlength="2000"
          />
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="guardandoReenvio"
              @click="dialogConfirmarReenvio = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-send"
              :loading="guardandoReenvio"
              :disabled="!comentarioReenvio.trim()"
              @click="reenviarSdc"
          >
            Enviar a revisión
          </v-btn>


        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { useRouter } from "vue-router"
import { useTabsStore } from "~/store/tabs.store";
import { useUiStore } from "~/store/ui"
import { SdcV2Service} from "~/services/ventas/sdc.service";
import {useGoInOrNew} from "~/composables/useGoInOrNew";

type UsuarioComentario = {
  id?: number
  usuario?: string | null
}
const tabs = useTabsStore();
type ComentarioSdc = {
  id: number
  solicitud_credito_id?: number
  user_id?: number | null
  tipo?: string | null
  comentario: string
  numero_revision?: number
  created_at?: string | null
  usuario?: UsuarioComentario | null
}

type SolicitudCreditoCliente = {
  id: number
  codigo?: string | null
  estado_revision?: string | null
  total_credito?: number | string | null
  numero_revision?: number | null
  fecha_enviado_revision?: string | null
  fecha_revision?: string | null
  fecha_aprobacion?: string | null
  fecha_rechazo?: string | null
  comentarios?: ComentarioSdc[]
}

const props = withDefaults(
    defineProps<{
      clienteId: string
      solicitudes?: SolicitudCreditoCliente[]
    }>(),
    {
      solicitudes: () => []
    }
)

const emit = defineEmits<{
  actualizado: [data: any]
}>()

const router = useRouter()
const useUi = useUiStore()
const {goInOrNew} = useGoInOrNew();
const {
  printSdc,
  reenviarRevision
} = SdcV2Service()

const dialogDetalle = ref(false)
const dialogConfirmarReenvio = ref(false)

const solicitudSeleccionada =
    ref<SolicitudCreditoCliente | null>(null)

const cargandoPdf = ref(false)
const guardandoReenvio = ref(false)

const comentarioReenvio = ref(
    "SDC reenviada de parte de ventas a revisión."
)

const solicitudesNormalizadas = computed(() => {
  return Array.isArray(props.solicitudes)
      ? props.solicitudes
      : []
})

const puedeReenviar = computed(() => {
  const estado = String(
      solicitudSeleccionada.value?.estado_revision || ""
  ).toUpperCase()

  return estado === "DEVUELTO"
})

function abrirDetalle(
    solicitud: SolicitudCreditoCliente
) {
  solicitudSeleccionada.value = solicitud
  dialogDetalle.value = true
}

function cerrarDetalle() {
  dialogDetalle.value = false
  dialogConfirmarReenvio.value = false

  window.setTimeout(() => {
    solicitudSeleccionada.value = null
  }, 200)
}

const verPdf = async () => {
  const codigo =
      solicitudSeleccionada.value?.codigo

  if (!codigo) {
    useUi.notify(
        "No se encontró el código de la solicitud.",
        "error"
    )
    return
  }

  cargandoPdf.value = true

  try {
    const token =
        await useUi.solicitarTokenDocumento()

    if (!token) {
      return
    }

    await printSdc(
        token,
        codigo
    )
  } catch (error: any) {
    console.error(
        "Error abriendo el PDF de la SDC:",
        error
    )

    useUi.notify(
        error?.response?.data?.mensaje ||
        error?.message ||
        "No fue posible abrir el PDF de la SDC.",
        "error"
    )
  } finally {
    cargandoPdf.value = false
  }
}

async function reenviarSdc() {
  const codigo =
      solicitudSeleccionada.value?.codigo

  if (!codigo) {
    useUi.notify(
        "No se encontró el código de la solicitud.",
        "error"
    )
    return
  }

  if (!comentarioReenvio.value.trim()) {
    useUi.notify(
        "Debe ingresar el comentario del reenvío.",
        "warning"
    )
    return
  }

  guardandoReenvio.value = true
  useUi.setLoadGlobal(true)

  try {
    const respuesta = await reenviarRevision(
        codigo,
        comentarioReenvio.value.trim()
    )

    dialogConfirmarReenvio.value = false
    dialogDetalle.value = false

    emit(
        "actualizado",
        respuesta?.data || respuesta
    )

    useUi.notify(
        respuesta?.mensaje ||
        "La SDC fue reenviada correctamente a revisión.",
        "success"
    )

    await router.push(
        "/apps/tilk/ventas/perfiles"
    )
  } catch (error: any) {
    console.error(
        "Error reenviando la SDC:",
        error
    )

    const mensaje =
        error?.response?.data?.message ||
        error?.response?.data?.mensaje ||
        obtenerPrimerErrorValidacion(
            error?.response?.data?.errors
        ) ||
        "No fue posible reenviar la SDC a revisión."

    useUi.notify(
        mensaje,
        "error"
    )
  } finally {
    guardandoReenvio.value = false
    useUi.setLoadGlobal(false)
  }
}

function obtenerPrimerErrorValidacion(
    errors: Record<string, string[]> | undefined
) {
  if (!errors) return null

  const primerGrupo =
      Object.values(errors)[0]

  if (!Array.isArray(primerGrupo)) {
    return null
  }

  return primerGrupo[0] || null
}

function obtenerFechaDecision(
    solicitud: SolicitudCreditoCliente
) {
  const estado = String(
      solicitud.estado_revision || ""
  ).toUpperCase()

  if (estado === "APROBADO") {
    return (
        solicitud.fecha_aprobacion ||
        solicitud.fecha_revision
    )
  }

  if (estado === "RECHAZADO") {
    return (
        solicitud.fecha_rechazo ||
        solicitud.fecha_revision
    )
  }

  return solicitud.fecha_revision || null
}

function formatearMoneda(
    valor: number | string | null | undefined
) {
  const numero = Number(valor || 0)

  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(
      Number.isFinite(numero)
          ? numero
          : 0
  )
}

function convertirFecha(
    fecha?: string | null
): Date | null {
  if (!fecha) return null

  const valor = String(fecha)

  const normalizada =
      /^\d{4}-\d{2}-\d{2}$/.test(valor)
          ? `${valor}T00:00:00`
          : valor

  const resultado =
      new Date(normalizada)

  return Number.isNaN(resultado.getTime())
      ? null
      : resultado
}

function formatearFecha(
    fecha?: string | null
) {
  const resultado =
      convertirFecha(fecha)

  if (!resultado) {
    return "Pendiente"
  }

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
  ).format(resultado)
}
const puedeGenerarVenta = computed(() => {
  return String(
      solicitudSeleccionada.value?.estado_revision || ""
  ).toUpperCase() === "APROBADO"
})


const generarVenta = async () => {
  const codigo = solicitudSeleccionada.value?.codigo

  const token = await useUi.solicitarTokenDocumento()

  if (!codigo) {
    useUi.notify(
        "No se encontró el código de la solicitud.",
        "error"
    )
    return
  }
  const clienteId = props.clienteId;
  const fullPath = `/apps/tilk/ventas/perfiles/perfil/${clienteId}` + `/sdc/${codigo}` + `/venta_nueva?token=${token}`

  goInOrNew(null, {
    appKey: 'tilk',
    path: fullPath,

    title: `Venta Nueva SDC - ${codigo}`,

    icon: 'mdi-cart-check',

    forceNew: true,

    focus: true,

    params: {
      clienteId,
      codigo,
      token
    }
  })
  //
  dialogDetalle.value = false
  //
  // await router.push(
  //     `/apps/tilk/ventas/perfiles/perfil/${props.clienteId}/sdc/${encodeURIComponent(codigo)}`
  // )
}

function formatearFechaHora(
    fecha?: string | null
) {
  const resultado =
      convertirFecha(fecha)

  if (!resultado) {
    return "Fecha no disponible"
  }

  return new Intl.DateTimeFormat(
      "es-HN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
  ).format(resultado)
}

function obtenerUsuario(
    comentario: ComentarioSdc
) {
  return (
      comentario.usuario?.usuario ||
      "Sistema"
  )
}

function estadoConfiguracion(
    estado?: string | null
) {
  const estados: Record<string, {
    label: string
    color: string
    icon: string
    className: string
  }> = {
    BORRADOR: {
      label: "Borrador",
      color: "grey",
      icon: "mdi-file-edit-outline",
      className: "draft"
    },

    EN_REVISION: {
      label: "En revisión",
      color: "warning",
      icon: "mdi-clock-outline",
      className: "review"
    },

    APROBADO: {
      label: "Aprobada",
      color: "success",
      icon: "mdi-check-decagram-outline",
      className: "approved"
    },

    RECHAZADO: {
      label: "Rechazada",
      color: "error",
      icon: "mdi-close-circle-outline",
      className: "rejected"
    },

    CANCELADO: {
      label: "Cancelada",
      color: "grey",
      icon: "mdi-cancel",
      className: "cancelled"
    },

    CONVERTIDO_VENTA: {
      label: "Convertida en venta",
      color: "primary",
      icon: "mdi-cart-check",
      className: "converted"
    }
  }

  const clave = String(
      estado || "BORRADOR"
  ).toUpperCase()

  return estados[clave] || {
    label: clave.replaceAll("_", " "),
    color: "grey",
    icon: "mdi-file-document-outline",
    className: "draft"
  }
}

function comentarioConfiguracion(
    tipo?: string | null
) {
  const tipos: Record<string, {
    label: string
    icon: string
    className: string
  }> = {
    COMENTARIO: {
      label: "Comentario",
      icon: "mdi-comment-text-outline",
      className: "comment"
    },

    REVISION: {
      label: "Revisión",
      icon: "mdi-magnify",
      className: "review"
    },

    RECHAZO: {
      label: "Rechazo",
      icon: "mdi-close-circle-outline",
      className: "rejected"
    },

    APROBACION: {
      label: "Aprobación",
      icon: "mdi-check-circle-outline",
      className: "approved"
    },

    FACTURACION: {
      label: "Facturación",
      icon: "mdi-receipt-text-check-outline",
      className: "billing"
    }
  }

  const clave = String(
      tipo || "COMENTARIO"
  ).toUpperCase()

  return tipos[clave] || {
    label: clave.replaceAll("_", " "),
    icon: "mdi-comment-outline",
    className: "comment"
  }
}
</script>

<style scoped>
.cliente-sdc {
  width: 100%;
}

.min-width-0 {
  min-width: 0;
}

.sdc-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 22px;
}

.sdc-kicker,
.detail-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 0.73rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sdc-title {
  margin: 4px 0;
  color: #27343d;
  font-size: clamp(1.25rem, 2vw, 1.6rem);
  font-weight: 800;
}

.sdc-description {
  margin: 0;
  color: #7b8790;
  font-size: 0.9rem;
}

.sdc-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.sdc-item {
  border-color: rgba(31, 45, 58, 0.1);
  cursor: pointer;
  overflow: hidden;
  transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      border-color 0.2s ease;
}

.sdc-item:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--v-theme-primary), 0.25);
  box-shadow: 0 12px 28px rgba(31, 45, 58, 0.08);
}

.sdc-item-content {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 19px;
}

.sdc-status-icon,
.detail-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 49px;
  height: 49px;
  flex: 0 0 auto;
  border-radius: 16px;
}

.sdc-status-icon--draft,
.sdc-status-icon--cancelled {
  color: #697782;
  background: #edf1f4;
}

.sdc-status-icon--review {
  color: #a86f00;
  background: #fff2cf;
}

.sdc-status-icon--approved {
  color: #178052;
  background: #ddf6e9;
}

.sdc-status-icon--rejected {
  color: #c43f4f;
  background: #fde6e9;
}

.sdc-status-icon--converted {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.11);
}

.sdc-item-main {
  min-width: 0;
}

.sdc-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
}

.sdc-code {
  overflow: hidden;
  color: #2c3943;
  font-size: 1rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sdc-date {
  margin-top: 4px;
  color: #808b94;
  font-size: 0.78rem;
}

.status-chip {
  flex: 0 0 auto;
  font-weight: 700;
}

.sdc-info-grid {
  display: grid;
  grid-template-columns:
    minmax(130px, 1fr)
    minmax(150px, 1fr)
    minmax(90px, 0.55fr)
    minmax(75px, 0.45fr);
  gap: 16px;
  margin-top: 17px;
}

.sdc-info-item {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.sdc-info-item span {
  color: #9099a0;
  font-size: 0.71rem;
  font-weight: 600;
}

.sdc-info-item strong {
  color: #394650;
  font-size: 0.87rem;
}

.sdc-total,
.summary-total {
  color: rgb(var(--v-theme-primary)) !important;
}

.sdc-item-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
}

.sdc-empty {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 120px;
  padding: 26px;
  border-style: dashed;
  border-color: rgba(var(--v-theme-primary), 0.22);
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  border-radius: 18px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.empty-title {
  color: #34414b;
  font-weight: 800;
}

.empty-description {
  margin-top: 4px;
  color: #7e8992;
  font-size: 0.86rem;
}

.detail-card {
  overflow: hidden;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 19px 22px;
}

.detail-heading {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 13px;
}

.detail-title {
  overflow: hidden;
  color: #2b3943;
  font-size: 1.12rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-body {
  padding: 22px;
}

.detail-summary {
  padding: 19px;
  border: 1px solid rgba(40, 55, 67, 0.08);
  border-radius: 18px;
  background: #f8fafb;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  margin-bottom: 18px;
}

.summary-label {
  color: #64717b;
  font-size: 0.82rem;
  font-weight: 700;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item span {
  color: #8c969e;
  font-size: 0.72rem;
}

.summary-item strong {
  color: #34414b;
  font-size: 0.9rem;
}

.comments-section {
  margin-top: 25px;
}

.comments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  margin-bottom: 17px;
}

.comments-title {
  color: #303e48;
  font-size: 1rem;
  font-weight: 800;
}

.comments-subtitle {
  margin-top: 2px;
  color: #8b949c;
  font-size: 0.78rem;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: flex-start;
  gap: 12px;
}

.comment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 35px;
  height: 35px;
  border-radius: 12px;
  color: #66747f;
  background: #edf1f4;
}

.comment-icon--review {
  color: #a76e00;
  background: #fff2cf;
}

.comment-icon--approved {
  color: #168052;
  background: #ddf6e9;
}

.comment-icon--rejected {
  color: #c43e4e;
  background: #fde6e9;
}

.comment-icon--billing {
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.11);
}

.comment-card {
  min-width: 0;
  padding: 14px 15px;
  border: 1px solid rgba(42, 57, 69, 0.08);
  border-radius: 15px;
  background: #fff;
}

.comment-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.comment-type {
  color: #33414b;
  font-size: 0.83rem;
  font-weight: 800;
}

.comment-user {
  margin-top: 2px;
  color: #89939b;
  font-size: 0.71rem;
}

.comment-date {
  color: #9aa2a8;
  font-size: 0.68rem;
  white-space: nowrap;
}

.comment-text {
  margin: 10px 0 0;
  color: #56636d;
  font-size: 0.86rem;
  line-height: 1.55;
  white-space: pre-line;
}

.comments-empty {
  display: flex;
  min-height: 130px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border: 1px dashed rgba(43, 58, 70, 0.14);
  border-radius: 17px;
  color: #8a949c;
  background: #fafbfc;
  font-size: 0.83rem;
}

.detail-actions {
  padding: 14px 20px;
  gap: 8px;
}

.confirm-title {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 20px;
}

.confirm-icon {
  display: flex;
  width: 47px;
  height: 47px;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 15px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.11);
}

.confirm-heading {
  color: #2f3c46;
  font-size: 1rem;
  font-weight: 800;
}

.confirm-subheading {
  margin-top: 2px;
  color: #838e97;
  font-size: 0.78rem;
}

@media (max-width: 850px) {
  .sdc-info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .sdc-description {
    display: none;
  }

  .sdc-item-content {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: flex-start;
    gap: 12px;
    padding: 15px;
  }

  .sdc-status-icon {
    width: 43px;
    height: 43px;
    border-radius: 14px;
  }

  .sdc-item-top {
    flex-direction: column;
    gap: 9px;
  }

  .sdc-code {
    white-space: normal;
  }

  .sdc-info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 9px;
    margin-top: 14px;
  }

  .sdc-item-arrow {
    display: none;
  }

  .detail-header {
    padding: 15px;
  }

  .detail-icon {
    width: 43px;
    height: 43px;
    border-radius: 14px;
  }

  .detail-body {
    padding: 16px;
  }

  .detail-summary {
    padding: 15px;
  }

  .summary-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 13px;
  }

  .comment-top {
    flex-direction: column;
    gap: 5px;
  }

  .comment-date {
    white-space: normal;
  }

  .detail-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 12px;
  }

  .detail-actions .v-spacer {
    display: none;
  }

  .detail-actions .v-btn:first-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 390px) {
  .sdc-info-grid {
    grid-template-columns: 1fr;
  }

  .detail-actions {
    grid-template-columns: 1fr;
  }

  .detail-actions .v-btn:first-child {
    grid-column: auto;
  }
}
</style>
