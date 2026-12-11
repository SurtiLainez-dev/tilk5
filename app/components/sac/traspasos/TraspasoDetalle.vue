<template>
  <div class="traspaso-detalle-page" v-if="Traspaso">
    <div class="page-head">
      <div>
        <div class="page-kicker">Sac · Traspasos</div>
        <h1 class="page-title">
          {{ Traspaso?.cod ? `Traspaso ${Traspaso.cod}` : 'Detalle del traspaso' }}
        </h1>
        <p class="page-subtitle">
          Revise la información general, la motocicleta, la venta relacionada,
          documentos y seguimiento del caso.
        </p>
      </div>

      <div class="page-head-actions">
        <v-btn
            variant="tonal"
            color="primary"
            prepend-icon="mdi-arrow-left"
            v-if="!integrado" @click="goBack"
        >
          Volver
        </v-btn>
      </div>
    </div>

    <section v-if="seguimiento" class="seguimiento-expediente" aria-label="Seguimiento del expediente">
      <div class="seguimiento-cabecera">
        <div>
          <h2>Seguimiento del expediente</h2>
          <p>{{ seguimiento.etiqueta }}</p>
        </div>
        <v-chip :color="seguimiento.detenido ? 'warning' : 'primary'" variant="tonal">
          {{ seguimiento.detenido ? 'Pendiente de corrección' : seguimiento.restantes === 0 ? 'Finalizado' : seguimiento.restantes === null ? 'Por revisar' : seguimiento.restantes === 1 ? 'Falta 1 paso' : 'Faltan ' + seguimiento.restantes + ' pasos' }}
        </v-chip>
      </div>
      <v-progress-linear v-if="seguimiento.indice >= 0" class="mb-4" rounded :height="8"
        :model-value="100 * seguimiento.indice / (seguimiento.etapas.length - 1)"
        :color="seguimiento.detenido ? 'warning' : 'primary'" aria-label="Avance del expediente" />
      <ol class="seguimiento-etapas">
        <li v-for="(etapa, i) in seguimiento.etapas" :key="etapa.valor"
          :class="{ completada: i < seguimiento.indice, actual: i === seguimiento.indice }"
          :aria-current="i === seguimiento.indice ? 'step' : undefined">
          <v-icon size="18">{{ i < seguimiento.indice ? 'mdi-check-circle' : i === seguimiento.indice ? 'mdi-record-circle-outline' : 'mdi-circle-outline' }}</v-icon>
          <span>{{ etapa.etiqueta }}</span>
        </li>
      </ol>
      <details v-if="movimientos.length" class="movimientos-expediente">
        <summary>Historial de movimientos ({{ movimientos.length }})</summary>
        <ul>
          <li v-for="movimiento in movimientos" :key="movimiento.id">
            <strong>{{ movimiento.estado_nuevo }}</strong>
            <span>{{ movimiento.ocurrido_at }}{{ movimiento.usuario ? ' · ' + movimiento.usuario : '' }}</span>
            <p v-if="movimiento.motivo">{{ movimiento.motivo }}</p>
          </li>
        </ul>
      </details>
      <v-btn v-if="revisionEstados.length" class="mt-4" color="primary" prepend-icon="mdi-arrow-right"
        @click="openRevisionModal">Cambiar etapa</v-btn>
    </section>

    <v-row>
      <v-col cols="12" xl="8">
        <v-card class="detail-card" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Información general</div>
              <div class="section-subtitle">
                Datos principales del proceso de traspaso.
              </div>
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

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Sucursal</div>
                <div class="info-value">{{ Traspaso?.venta.sucursal.nombre || '—' }}</div>
              </div>
            </v-col>
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Código</div>
                <div class="info-value">{{ Traspaso?.cod || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">UUID</div>
                <div class="info-value break-all">{{ Traspaso?.uuid || '—' }}</div>
              </div>
            </v-col>


            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Nombre del Cliente</div>
                <div class="info-value">{{ Traspaso?.venta.cliente.nombres || '—' }} {{Traspaso?.venta.cliente.apellidos}}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Solicitante</div>
                <div class="info-value">{{ Traspaso?.nombre_solicitante || '—' }} - <span>{{Traspaso?.tipo}}</span></div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Cod. de Venta</div>
                <div class="info-value">{{ Traspaso?.venta.cod || '—' }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Creado</div>
                <div class="info-value">{{ formatFechaHora(Traspaso?.created_at) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Actualizado</div>
                <div class="info-value">{{ formatFechaHora(Traspaso?.updated_at) }}</div>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Motocicleta y venta</div>
              <div class="section-subtitle">
                Información relacionada al artículo y a la venta original.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12">
              <button class="linked-card linked-card--blue" @click="newTabMoto">
                <div class="linked-card__icon">
                  <v-icon size="28">mdi-motorbike</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Motocicleta</div>
                  <div class="linked-card__title">
                    {{ Traspaso?.motocicleta?.remision_articulo?.articulo?.modelo || 'Sin modelo' }}
                  </div>
                  <div class="linked-card__subtitle">
                    Placa: {{ Traspaso?.motocicleta?.placa || '—' }} ·
                    Chasis: {{ Traspaso?.motocicleta?.chasis || '—' }} ·
                    Motor: {{ Traspaso?.motocicleta?.motor || '—' }} ·
                    Color: {{ Traspaso?.motocicleta?.color || '—' }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>

            <v-col cols="12">
              <button class="linked-card linked-card--blue" @click="goToVenta">
                <div class="linked-card__icon">
                  <v-icon size="28">mdi-cash-register</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label">Venta</div>
                  <div class="linked-card__title">
                    {{ getVentaTitulo() }}
                  </div>
                  <div class="linked-card__subtitle">
                    Cliente:
                    {{ Traspaso?.venta?.cliente?.nombres || '' }}
                    {{ Traspaso?.venta?.cliente?.apellidos || '' }} ·
                    Total: {{ formatMoney(Traspaso?.venta?.total) }} ·
                    Saldo actual: {{ formatMoney(Traspaso?.venta?.saldo_actual) }}
                  </div>
                </div>

                <div class="linked-card__action">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>

            <v-col cols="12" v-if="revisionEstados.length">
              <button class="linked-card linked-card--orange" @click="openRevisionModal">
                <div class="linked-card__icon linked-card__icon--orange">
                  <v-icon size="28">mdi-clipboard-check-outline</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label linked-card__label--orange">
                    Revisión del caso
                  </div>
                  <div class="linked-card__title">
                    {{ esRevisionInicial ? 'Aceptar / Rechazar' : 'Registrar avance' }}
                  </div>
                  <div class="linked-card__subtitle">
                    {{ esRevisionInicial ? 'Marca el traspaso como recibido o selecciona una razón de rechazo.' : 'Confirma el siguiente paso del traspaso.' }}
                  </div>
                </div>

                <div class="linked-card__action linked-card__action--orange">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>

            <v-col cols="12" v-if="!esRevisionInicial">
              <button class="linked-card linked-card--orange" @click="descargarPDF">
                <div class="linked-card__icon linked-card__icon--orange">
                  <v-icon size="28">mdi-file</v-icon>
                </div>

                <div class="linked-card__content">
                  <div class="linked-card__label linked-card__label--orange">
                    Generación Archivo para el IP
                  </div>
                  <div class="linked-card__title">
                    Ver Archivo
                  </div>
                  <div class="linked-card__subtitle">
                    Este es el documento que se tiene que imprimir antes de mandarlo al bufete
                  </div>
                </div>

                <div class="linked-card__action linked-card__action--orange">
                  <v-icon>mdi-chevron-right</v-icon>
                </div>
              </button>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Dirección</div>
              <div class="section-subtitle">
                Dirección del solicitante. Tiene que concordar con el comprobante de domicilio. Si la colonia, ciudad no existe, comunicar a IT para agregarlo
              </div>
              <v-divider></v-divider>
              <div class="section-title" v-if="Traspaso?.colonia" style="color: #6b7280">{{Traspaso?.colonia.ciudade.municipio.departamento.nombre}} > {{Traspaso?.colonia.ciudade.municipio.nombre}} >
                {{Traspaso?.colonia.ciudade.nombres}} > {{Traspaso?.colonia.nombre}}</div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12">
              <v-autocomplete
                  v-model="direccionSeleccionada"
                  v-model:search="direccionSearch"
                  :items="direccionesItems"
                  :loading="loading"
                  item-title="label"
                  item-value="colonia_id"
                  label="Agregar nueva dirección"
                  placeholder="Escriba mínimo 4 caracteres: colonia o ciudad"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-map-marker-outline"
                  clearable
                  hide-details="auto"
                  no-filter
                  return-object
              >
                <!-- ITEM -->
                <template #item="{ props, item }">
                  <v-list-item v-bind="props" class="direccion-option">

                    <v-list-item-subtitle class="direccion-option-subtitle">
                      {{ item.raw.municipio }} · {{ item.raw.departamento }}
                    </v-list-item-subtitle>

                  </v-list-item>
                </template>

                <!-- NO DATA -->
                <template #no-data>
                  <div class="pa-4 text-medium-emphasis">
                    Escriba al menos 6 caracteres para buscar.
                  </div>
                </template>
              </v-autocomplete>
            </v-col>
          </v-row>
          <v-row v-if="direccionSeleccionada" class="mt-1">
            <v-col class="d-flex justify-end">
              <v-btn variant="tonal" @click="enviarDir"
                     color="green">Actualizar Dirección</v-btn>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Contacto</div>
              <div class="section-subtitle">
                Información de contacto del solicitante.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Teléfono</div>
                <div class="info-value">{{ formatTelefono() }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">{{ Traspaso?.email || '—' }}</div>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Fechas del proceso</div>
              <div class="section-subtitle">
                Seguimiento del avance del caso.
              </div>
            </div>
          </div>

          <v-row class="mt-1">
            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Fecha enviado</div>
                <div class="info-value">{{ formatFecha(Traspaso?.fecha_enviado) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Fecha enviado al IP</div>
                <div class="info-value">{{ formatFecha(Traspaso?.fecha_enviado_ip) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Fecha recibido</div>
                <div class="info-value">{{ formatFecha(Traspaso?.fecha_recibido) }}</div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="info-item">
                <div class="info-label">Fecha entregado</div>
                <div class="info-value">{{ formatFecha(Traspaso?.fecha_entregado) }}</div>
              </div>
            </v-col>
          </v-row>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Comentarios</div>
              <div class="section-subtitle">
                Historial de observaciones del proceso.
              </div>
            </div>
          </div>

          <v-card class="detail-card mt-4" rounded="xl" elevation="0">
            <div class="section-head">
              <div>
                <div class="section-title">Comentarios</div>
              </div>
            </div>

            <div v-if="Traspaso?.proceso_traspaso_comentarios?.length">
              <div
                  v-for="(item, index) in Traspaso.proceso_traspaso_comentarios"
                  :key="item.id || index"
                  class="mb-2"
              >
                <div class="comment-text">
                  {{ item.comentario }}
                </div>
              </div>
            </div>

            <div v-else>
              <span>Sin comentarios</span>
            </div>
          </v-card>
        </v-card>
      </v-col>

      <v-col cols="12" xl="4">
        <v-card class="detail-card sticky-card" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Documentos</div>
              <div class="section-subtitle">
                Archivos asociados al caso.
              </div>
            </div>
          </div>

          <div class="docs-list mt-3">
            <button class="doc-item" @click="openFile(Traspaso?.url_identidad)">
              <div class="doc-item__left">
                <v-icon size="20">mdi-card-account-details-outline</v-icon>
                <span>Identidad</span>
              </div>
              <v-icon size="18">mdi-open-in-new</v-icon>
            </button>

            <button class="doc-item" @click="openFile(Traspaso?.url_rtn)">
              <div class="doc-item__left">
                <v-icon size="20">mdi-file-document-outline</v-icon>
                <span>RTN o IP 800</span>
              </div>
              <v-icon size="18">mdi-open-in-new</v-icon>
            </button>

            <button class="doc-item" @click="openFile(Traspaso?.url_domicilio)">
              <div class="doc-item__left">
                <v-icon size="20">mdi-home-city-outline</v-icon>
                <span>Comprobante de domicilio</span>
              </div>
              <v-icon size="18">mdi-open-in-new</v-icon>
            </button>

            <button class="doc-item" @click="openFile(Traspaso?.url_boleta)">
              <div class="doc-item__left">
                <v-icon size="20">mdi-receipt-text-outline</v-icon>
                <span>Boleta de matrícula</span>
              </div>
              <v-icon size="18">mdi-open-in-new</v-icon>
            </button>

            <button class="doc-item" @click="openFile(Traspaso?.hoja_entrega)">
              <div class="doc-item__left">
                <v-icon size="20">mdi-file-check-outline</v-icon>
                <span>Hoja de entrega</span>
              </div>
              <v-icon size="18">mdi-open-in-new</v-icon>
            </button>
          </div>
        </v-card>

        <v-card class="detail-card mt-4" rounded="xl" elevation="0">
          <div class="section-head">
            <div>
              <div class="section-title">Resumen rápido</div>
              <div class="section-subtitle">
                Datos relevantes del caso.
              </div>
            </div>
          </div>

          <div class="summary-list mt-3">
            <div class="summary-item">
              <span class="summary-label">Código</span>
              <span class="summary-value">{{ Traspaso?.cod || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Estado</span>
              <span class="summary-value">{{ Traspaso?.estado || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Solicitante</span>
              <span class="summary-value">{{ Traspaso?.nombre_solicitante || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Venta</span>
              <span class="summary-value">{{ getVentaTitulo() }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Sucursal venta</span>
              <span class="summary-value">{{ Traspaso?.venta?.sucursal?.nombre || '—' }}</span>
            </div>

            <div class="summary-item">
              <span class="summary-label">Placa</span>
              <span class="summary-value">{{ Traspaso?.motocicleta.placa || '—' }}</span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="revisionDialog" max-width="620" persistent>
      <v-card class="revision-modal" rounded="xl" elevation="0">
        <div class="modal-head">
          <div>
            <div class="modal-kicker">Revisión del traspaso</div>
            <div class="modal-title">Cambiar etapa del expediente</div>
            <div class="modal-subtitle">
              Selecciona el siguiente paso o registra un retorno. Si el expediente sigue retornado, cierra esta ventana para conservar su etapa.
            </div>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              :disabled="sendingRevision"
              @click="closeRevisionModal"
          />
        </div>

        <v-form ref="revisionFormRef" @submit.prevent="enviarRevision">
          <v-row>
            <v-col cols="12">
              <v-select
                  v-model="revisionForm.estado"
                  :items="revisionEstados"
                  item-title="label"
                  item-value="value"
                  label="Resultado"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-clipboard-check-outline"
                  :rules="[rules.required]"
                  hide-details="auto"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                  v-model="revisionForm.comentario"
                  label="Comentario"
                  placeholder="Agregue una observación sobre la revisión del caso"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-comment-text-outline"
                  rows="4"
                  auto-grow
                  :rules="requiereMotivo ? [rules.required] : []"
                  hide-details="auto"
              />
            </v-col>
          </v-row>

          <div class="modal-actions">
            <v-btn
                variant="tonal"
                color="grey-darken-1"
                :disabled="sendingRevision"
                @click="closeRevisionModal"
            >
              Cerrar
            </v-btn>

            <v-btn
                color="primary"
                type="submit"
                :loading="sendingRevision"
                prepend-icon="mdi-send"
            >
              Enviar
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>

  <div class="traspaso-detalle-page" v-else>
    <v-progress-linear v-if="!st?.error && (st?.loading || !st?.loaded)" indeterminate color="primary" aria-label="Cargando expediente" />
    <v-alert v-else type="error" variant="tonal">
      {{ st?.error || 'No se encontró el expediente.' }}
      <v-btn variant="text" @click="cargarDetalle">Reintentar</v-btn>
    </v-alert>
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from "vue"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import { useTabsStore } from "~/store/tabs.store"
import { useTilkPestanasStore } from "~/store/tilk.store"
import { useGoInOrNew } from "~/composables/useGoInOrNew"
import { useUiStore } from "~/store/ui"
import { TraspasosService } from "~/services/sac/traspasos/traspasos.service"
import {DireccionesService} from "~/services/direcciones.service";

const { goInOrNew } = useGoInOrNew()
const {fecthGlobal, loading} = DireccionesService();
const props = defineProps<{ id: string; integrado?: boolean }>()
const emit = defineEmits<{ actualizado: [estado?: string] }>()
const tabs = useTabsStore()
const tilk = useTilkPestanasStore()
const useUi = useUiStore()
const { switchEstadoTraspaso, submitUpdateDireccionOnTraspaso } = TraspasosService()

const direccionSearch = ref("")
const direccionSeleccionada = ref<any | null>(null)
const direccionesItems = ref<any[]>([])
let direccionTimer: ReturnType<typeof setTimeout> | null = null

const tabId = computed(() => tabs.activeId)
const id = computed(() => props.id)
const payload = computed(() => ({ id: id.value }))

const st = computed(() => {
  if (!tabId.value || !id.value) return null
  return tilk.getState(tabId.value, "sac_traspaso_id", payload.value)
})

const Traspaso = computed(() => st.value?.data?.traspaso ?? null)

const revisionDialog = ref(false)
const sendingRevision = ref(false)
const revisionFormRef = ref()

const revisionForm = reactive({
  estado: "",
  comentario: ""
})

const esRevisionInicial = computed(() => ['CREADO', 'REENVIADO'].includes(String(Traspaso.value?.estado)))
type AccionTraspaso = { label: string; value: string; requiereMotivo: boolean }
type SeguimientoTraspaso = {
  etiqueta: string
  indice: number
  restantes: number | null
  detenido: boolean
  etapas: { valor: string; etiqueta: string }[]
  acciones: AccionTraspaso[]
}
type MovimientoTraspaso = { id: string; estado_anterior: string; estado_nuevo: string; usuario?: string; motivo?: string; ocurrido_at: string }

const seguimiento = computed(() => Traspaso.value?.seguimiento as SeguimientoTraspaso | undefined)
const movimientos = computed(() => (Traspaso.value?.movimientos ?? []) as MovimientoTraspaso[])
const revisionEstados = computed(() => seguimiento.value?.acciones ?? [])
const requiereMotivo = computed(() => revisionEstados.value.some(accion => accion.value === revisionForm.estado && accion.requiereMotivo))

const rules = {
  required: (v: any) => !!v || "Este campo es requerido"
}

onMounted(async () => {
  await cargarDetalle()
})

async function cargarDetalle() {
  if (!tabId.value || !id.value) return
  await tilk.fetchData(tabId.value, "sac_traspaso_id", payload.value, { force: true })
}

watchEffect(() => {
  if (props.integrado || !Traspaso.value?.cod || !tabId.value) return
  tabs.updateTitle(tabId.value, `Traspaso #${Traspaso.value.cod}`)
})

function openRevisionModal() {
  revisionForm.estado = revisionEstados.value.length === 1 ? revisionEstados.value[0]!.value : ""
  revisionForm.comentario = ""
  revisionDialog.value = true
}

function closeRevisionModal() {
  if (sendingRevision.value) return
  revisionDialog.value = false
}

async function enviarRevision() {
  const result = await revisionFormRef.value?.validate()
  if (!result?.valid || !Traspaso.value || sendingRevision.value) return

  sendingRevision.value = true
  try {
    const estado = revisionForm.estado
    if (await switchEstadoTraspaso({
      id: Traspaso.value.id,
      comentario: revisionForm.comentario,
      estado,
    }, !props.integrado)) {
      revisionDialog.value = false
      await cargarDetalle()
      emit('actualizado', Traspaso.value?.estado)
    }
  } finally {
    sendingRevision.value = false
  }
}

function getVentaTitulo() {
  if (Traspaso.value?.venta?.cod) return Traspaso.value.venta.cod
  if (Traspaso.value?.venta_id) return `Venta #${Traspaso.value.venta_id}`
  return "Sin venta"
}

function formatTelefono() {
  const area = Traspaso.value?.area_telefonica ? `+${Traspaso.value.area_telefonica}` : ""
  const tel = Traspaso.value?.num_telefono || ""
  return `${area} ${tel}`.trim() || "—"
}

function formatFecha(value?: string | null) {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat("es-HN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(d)
}

function formatFechaHora(value?: string | null) {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat("es-HN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(d)
}

function formatMoney(value?: number | string | null) {
  const n = Number(value || 0)
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL"
  }).format(n)
}

function getEstadoColor(estado?: string) {
  const value = String(estado || "").toUpperCase()

  if (value === "CREADO") return "grey-darken-1"
  if (value === "REENVIADO") return "orange-darken-2"
  if (value === "CASO ENVIADO" || value === "ENVIADO AL NOTARIO") return "blue-darken-2"
  if (value === "CASO RETORNADO EXITOSAMENTE") return "purple-darken-2"
  if (value === "CASO ENVIADO AL IP") return "cyan-darken-2"
  if (value === "LISTO PARA ENTREGA") return "amber-darken-2"
  if (value === "ENTREGADO") return "green-darken-2"
  if (value === "TRASPASO RECIBIDO") return "green"
  if (value.includes("NO PROCEDE")) return "red-darken-2"

  return "primary"
}

async function goBack() {
  await navigateTo("/apps/sac/traspasos")
}

async function goToVenta() {
  if (!Traspaso.value?.venta_id) return
  await navigateTo(`/apps/sac/ventas/${Traspaso.value.venta_id}`)
}

const openFile = async (path?: string | null) => {
  if (!path) return
  const url = await useUi.leerDocumentoS3(path)
  if (url) window.open(url, "_blank")
}

const newTabMoto = () => {
  if (!Traspaso.value?.motocicleta?.chasis) return

  goInOrNew(null, {
    appKey: "tilk",
    path: `/apps/tilk/inventario/motocicletas/${Traspaso.value.motocicleta.chasis}`,
    title: `Motocicleta #${Traspaso.value.motocicleta.chasis}`,
    params: { moto: Traspaso.value.motocicleta.chasis },
  })
}

/* ============================
   PDF-LIB
============================ */

const PDF_TEMPLATE = "/pdfs/TRASPASOV2.pdf"

function safe(value: any): string {
  if (value === null || value === undefined) return ""
  return String(value).trim()
}

function splitNombreCompleto(nombre: string) {
  const partes = safe(nombre).split(/\s+/).filter(Boolean)

  return {
    primerNombre: partes[0] || "",
    segundoNombre: partes[1] || "",
    primerApellido: partes[2] || "",
    segundoApellido: partes.slice(3).join(" ") || ""
  }
}

function formatPdfDate(value?: string | null) {
  if (!value) return { dia: "", mes: "", anio: "" }

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return { dia: "", mes: "", anio: "" }

  return {
    dia: String(d.getDate()).padStart(2, "0"),
    mes: String(d.getMonth() + 1).padStart(2, "0"),
    anio: String(d.getFullYear())
  }
}

async function generarPDFConDatos(traspaso: any) {
  const existingPdfBytes = await fetch(PDF_TEMPLATE).then(res => {
    if (!res.ok) throw new Error("No se encontró el PDF base en /public/pdfs/TRASPASOV2.pdf")
    return res.arrayBuffer()
  })

  const pdfDoc = await PDFDocument.load(existingPdfBytes)
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const pages = pdfDoc.getPages()
  const page1 = pages[0]
  const page2 = pages[1] || pages[0]

  const black = rgb(0, 0, 0)

  const draw = (
      page: any,
      text: any,
      x: number,
      y: number,
      size = 8,
      bold = false
  ) => {
    const value = safe(text)
    if (!value) return

    page.drawText(value, {
      x,
      y,
      size,
      font: bold ? fontBold : font,
      color: black
    })
  }


  const cliente = traspaso?.venta?.cliente || {}
  const moto = traspaso?.motocicleta || {}
  const venta = traspaso?.venta || {}

  const nombreCliente = `${safe(cliente.nombres)} ${safe(cliente.apellidos)}`.trim()
  const nombreSolicitante = safe(traspaso?.nombre_solicitante) || nombreCliente
  const nombre = splitNombreCompleto(nombreSolicitante)

  const identidad =
      safe(cliente.identidad) ||
      safe(traspaso?.identidad) ||
      safe(venta?.cliente?.identidad)

  const fechaNac = formatPdfDate(cliente.fecha_nacimiento)

  const telefono = `${safe(traspaso?.area_telefonica)} ${safe(traspaso?.num_telefono)}`.trim()
  const email = safe(traspaso?.email) || safe(cliente.email)

  const coloniaObj = traspaso?.colonia || null

  const colonia = safe(coloniaObj?.nombre)

  const ciudad = safe(coloniaObj?.ciudade?.nombres)

  const municipio = safe(coloniaObj?.ciudade?.municipio?.nombre)

  const departamento = safe(coloniaObj?.ciudade?.municipio?.departamento?.nombre)

  /* Página 1 - IP-800 / Datos persona natural */

  draw(page1, 'JOSEFINA LAINEZ SANDOVAL', 233, 672, 9)
  draw(page1, '0607 1965 00422', 233, 658, 9)
  draw(page1, 'COLON', 292, 636, 7)
  draw(page1, 'TRUJILLO', 434, 636, 7)
  draw(page1, 'TRUJILLO - LOS ARCOS', 295, 624, 7)
  draw(page1, ' +504 97943330 ', 260, 600, 7)
  draw(page1, 'jose_lainez@grupolainez.com', 230, 588, 7)

  //motoccieltas
  draw(page1, moto.placa, 135, 555, 9)
  draw(page1, moto.remision_articulo.articulo.modelo, 135, 543, 8)
  draw(page1, moto.remision_articulo.articulo.marca.nombre, 135, 531, 8)
  draw(page1, moto.remision_articulo.articulo.sub_familia_articulo.nombre, 135, 515, 8)
  draw(page1, moto.anio, 290, 555, 9)
  draw(page1, moto.color, 290, 543, 9)
  draw(page1, moto.cilindraje, 290, 531, 9)
  draw(page1, 'Gasolina', 290, 515, 9)
  draw(page1, moto.chasis, 482, 557, 7)
  draw(page1, moto.motor, 482, 545, 7)
  draw(page1, moto.chasis, 482, 533, 7)
  draw(page1, 'L. '+(venta.factura_ventas?.[0]?.total ?? venta.total ?? ''), 482, 515, 8)

  draw(page1, nombre.primerNombre +' '+ nombre.segundoNombre +' ' + nombre.primerApellido+ ' ' + nombre.segundoApellido, 233, 476, 9)
  draw(page1, cliente.identidad, 233, 462, 9)
  draw(page1, departamento, 292, 442, 7)
  draw(page1, municipio, 453, 442, 7)
  draw(page1, ciudad+' - '+colonia, 300, 430, 7)
  draw(page1, ' + '+telefono, 260, 406, 7)
  draw(page1, email, 230, 394, 7)

  // draw(page1, nombre.primerApellido, 150, 442, 8)
  // draw(page1, nombre.segundoApellido, 415, 442, 8)
  //
  // draw(page1, identidad, 150, 429, 8)
  //
  // draw(page1, fechaNac.dia, 150, 416, 8)
  // draw(page1, fechaNac.mes, 220, 416, 8)
  // draw(page1, fechaNac.anio, 330, 416, 8)
  //
  // draw(page1, departamento, 150, 403, 8)
  // draw(page1, municipio, 415, 403, 8)
  //
  // draw(page1, barrio, 150, 390, 8)
  // draw(page1, casa, 150, 377, 8)
  // draw(page1, calle, 415, 377, 8)
  //
  // draw(page1, telefono, 150, 364, 8)
  // draw(page1, email, 150, 351, 8)

  /* Extra pequeño en margen del formulario */
  // draw(page1, `Venta: ${safe(venta.sdc)}`, 455, 95, 7)
  // draw(page1, `Moto: ${safe(moto.placa)} / ${safe(moto.chasis)}`, 455, 83, 7)
  //
  // /* Página 2 - autorización */
  // draw(page2, "SURTIDORA LAINEZ", 175, 560, 9, true)
  // draw(page2, nombreSolicitante, 95, 430, 8)
  // draw(page2, identidad, 95, 410, 8)
  // draw(page2, departamento, 265, 385, 8)
  // draw(page2, municipio, 425, 385, 8)
  // draw(page2, barrio, 265, 372, 8)
  // draw(page2, casa, 265, 359, 8)
  // draw(page2, calle, 425, 359, 8)
  // draw(page2, telefono, 95, 346, 8)
  // draw(page2, email, 95, 333, 8)

  const pdfBytes = await pdfDoc.save()

  return pdfBytes
}

async function descargarPDF() {
  if (!Traspaso.value) {
    useUi.notify("No hay datos del traspaso para generar el PDF", "warning")
    return
  }

  // if (!Traspaso.value?.colonia) {
  //   useUi.notify("El traspaso tiene que tener una dirección para poder generarlo", "warning")
  //   return
  // }

  try {
    const pdfBytes = await generarPDFConDatos(Traspaso.value)

    const blob = new Blob([pdfBytes], { type: "application/pdf" })
    const url = URL.createObjectURL(blob)

    window.open(url, "_blank")
  } catch (error: any) {
    console.error("Error generando PDF:", error)
    useUi.notify(error?.message || "No fue posible generar el PDF", "error")
  }
}

watch(direccionSearch, (value) => {
  if (direccionTimer) clearTimeout(direccionTimer)

  direccionTimer = setTimeout(async () => {
    await buscarDirecciones(value)
  }, 400)
})

async function buscarDirecciones(search: string) {
  const value = String(search || "").trim()

  if (value.length <= 4) {
    direccionesItems.value = []
    return
  }

  try {
    const res = await fecthGlobal(value)

    direccionesItems.value = (res.data || []).map((item: any) => {
      return {
        ...item,
        key: `COLONIA-${item.colonia_id}`,
        label: `${item.colonia} - ${item.ciudad}`,
        descripcion: `${item.municipio || "—"} · ${item.departamento || "—"}`,
      }
    })
  } catch (error) {
    console.error("Error buscando direcciones:", error)
    direccionesItems.value = []
  }
}

const enviarDir = async ()=>{
  if (!Traspaso.value || !direccionSeleccionada.value) return
  const payload = {
    id: Traspaso.value.id,
    colonia_id: direccionSeleccionada.value.colonia_id
  }

  if (await submitUpdateDireccionOnTraspaso(payload, !props.integrado) && props.integrado) {
    direccionSeleccionada.value = null
    await cargarDetalle()
    emit('actualizado')
  }
}
</script>

<style scoped>
.traspaso-detalle-page {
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

.detail-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.05);
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
}

.section-title {
  font-size: 22px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.section-subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.5);
}

.info-value {
  font-size: 15px;
  line-height: 1.6;
  font-weight: 600;
  color: #16324f;
}

.break-all {
  word-break: break-all;
}

.linked-card {
  width: 100%;
  border: none;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  border-radius: 20px;
  transition: .2s ease;
  cursor: pointer;
}

.linked-card--blue {
  background: linear-gradient(135deg, rgba(15,79,151,0.10) 0%, rgba(15,79,151,0.05) 100%);
  border: 1px solid rgba(15, 79, 151, 0.16);
}

.linked-card--orange {
  background: linear-gradient(135deg, rgba(255,140,0,0.13) 0%, rgba(255,140,0,0.05) 100%);
  border: 1px solid rgba(255, 140, 0, 0.22);
}

.linked-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.linked-card__icon {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 79, 151, 0.14);
  color: #0f4f97;
  flex: 0 0 auto;
}

.linked-card__icon--orange {
  background: rgba(255, 140, 0, 0.16);
  color: #d97706;
}

.linked-card__content {
  flex: 1 1 auto;
  min-width: 0;
}

.linked-card__label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .08em;
  font-weight: 800;
  color: rgba(15, 79, 151, 0.7);
  margin-bottom: 6px;
}

.linked-card__label--orange {
  color: rgba(217, 119, 6, 0.9);
}

.linked-card__title {
  font-size: 18px;
  line-height: 1.3;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.linked-card__subtitle {
  font-size: 13px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.linked-card__action {
  color: #0f4f97;
}

.linked-card__action--orange {
  color: #d97706;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: 18px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.comment-avatar {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 140, 0, 0.12);
  color: #ff8c00;
  flex: 0 0 auto;
}

.comment-body {
  flex: 1 1 auto;
}

.comment-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.comment-author {
  font-size: 14px;
  font-weight: 800;
  color: #16324f;
}

.comment-date {
  font-size: 12px;
  color: rgba(15, 23, 42, 0.55);
}

.comment-text {
  font-size: 14px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.76);
}

.empty-box {
  padding: 24px 16px;
  text-align: center;
  border-radius: 18px;
  background: #f8fafc;
  border: 1px dashed rgba(15, 23, 42, 0.10);
  color: rgba(15, 23, 42, 0.6);
}

.empty-box__title {
  font-size: 16px;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 4px;
}

.empty-box__text {
  font-size: 13px;
}

.docs-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.doc-item {
  width: 100%;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: #f8fafc;
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: .2s ease;
}

.doc-item:hover {
  background: #f1f5f9;
}

.doc-item__left {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #16324f;
  font-size: 14px;
  font-weight: 700;
  text-align: left;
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

.sticky-card {
  position: sticky;
  top: 88px;
}

.revision-modal {
  padding: 22px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.modal-kicker {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 140, 0, 0.12);
  color: #d97706;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 10px;
}

.modal-title {
  font-size: 24px;
  line-height: 1.2;
  font-weight: 900;
  color: #16324f;
  margin-bottom: 6px;
}

.modal-subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(15, 23, 42, 0.68);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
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

  .detail-card {
    padding: 18px;
  }

  .section-head {
    flex-direction: column;
    align-items: stretch;
  }

  .comment-top {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .detail-card {
    padding: 16px;
  }

  .section-title {
    font-size: 20px;
  }

  .linked-card {
    padding: 14px;
  }

  .linked-card__icon {
    width: 48px;
    height: 48px;
  }

  .linked-card__title {
    font-size: 16px;
  }

  .linked-card__subtitle {
    font-size: 12px;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions .v-btn {
    width: 100%;
  }
}
.seguimiento-expediente { margin-block: 1rem; padding: clamp(1rem, 2.5vw, 1.65rem); border: 1px solid rgba(var(--v-theme-primary), .18); border-radius: 18px; background: rgba(var(--v-theme-primary), .045); }
.seguimiento-cabecera { display: flex; align-items: start; justify-content: space-between; flex-wrap: wrap; gap: .85rem; margin-bottom: 1rem; }
.seguimiento-cabecera h2 { font-size: 1.17rem; }
.seguimiento-cabecera p { margin-top: .25rem; font-weight: 600; }
.seguimiento-etapas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 215px), 1fr)); gap: .5rem; list-style: none; padding: 0; }
.seguimiento-etapas li { display: flex; align-items: center; gap: .6rem; padding: .6rem .75rem; border-radius: 9px; background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-on-surface), .72); }
.seguimiento-etapas .completada .v-icon { color: rgb(var(--v-theme-success)); }
.seguimiento-etapas .actual { outline: 2px solid rgb(var(--v-theme-primary)); outline-offset: -2px; color: rgb(var(--v-theme-on-surface)); font-weight: 650; }
.movimientos-expediente { margin-top: 1rem; }
.movimientos-expediente summary { cursor: pointer; font-weight: 650; }
.movimientos-expediente ul { list-style: none; padding: 0; }
.movimientos-expediente li { padding: .65rem 0; border-bottom: 1px solid rgba(var(--v-theme-on-surface), .13); }
.movimientos-expediente span { display: block; font-size: .84rem; opacity: .8; }

</style>
