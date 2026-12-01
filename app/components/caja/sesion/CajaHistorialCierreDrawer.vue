<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import DocumentoEscaner from '~/components/documentos/DocumentoEscaner.vue';
import { CajaHistorialCierresService } from '~/services/caja/caja-historial-cierres.service';
import type { CajaHistorialCierre, CajaHistorialCierreDetalle, CajaHistorialCierreIngreso } from '@apptypes/response/caja/caja-historial-cierres.types';

interface ComprobanteEgreso {
  tipo: string;
  referencia: string | null;
  referencia_completa?: string | null;
  usuario: string | null;
  fecha_cierre: string;
  fecha_deposito: string;
  monto: string | number;
  total_registrado?: string | number;
  observacion?: string | null;
  created_at?: string | null;
  comprobante?: {
    disponible: boolean;
    tipo?: string | null;
    path?: string | null;
    historial?: string | null;
  } | null;
}

type DetalleCierre = Omit<CajaHistorialCierreDetalle, 'egresos'> & {
  egresos?: ComprobanteEgreso[];
};

const props = defineProps<{
  modelValue: boolean;
  cierre: CajaHistorialCierre | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', valor: boolean): void;
  (e: 'documento-cargado', fecha: string): void;
}>();

const servicio = CajaHistorialCierresService();
const { smAndDown } = useDisplay();

const detalle = ref<DetalleCierre | null>(null);

const cargando = ref(false);
const guardando = ref(false);
const imprimiendo = ref(false);
const viendoDocumento = ref(false);
const viendoEgreso = ref('');

const mensajeError = ref('');
const mensajeExito = ref('');

const escanerAbierto = ref(false);
const confirmacionAbierta = ref(false);

const archivoSeleccionado = ref<File | null>(null);
const archivoUrl = ref('');
const inputArchivo = ref<HTMLInputElement | null>(null);

let consultaActual = 0;
let seleccionActual = 0;
let componenteActivo = true;

// ==========================================
// ESTADO DEL PANEL
// ==========================================

const abierto = computed({
  get: () => props.modelValue,
  set: (valor: boolean) => {
    if (!valor && guardando.value) return;
    emit('update:modelValue', valor);
  },
});

const ocupado = computed(() => cargando.value || guardando.value || imprimiendo.value || viendoDocumento.value || !!viendoEgreso.value || viendoIngreso.value);

const anchoDrawer = computed(() => smAndDown.value ? '100vw' : 'min(980px, 86vw)');

const secciones = [
  { id: 'info', titulo: 'Información', icono: 'mdi-information-outline' },
  { id: 'egresos', titulo: 'Egresos', icono: 'mdi-cash-minus' },
  { id: 'comentarios', titulo: 'Comentarios', icono: 'mdi-comment-text-outline' },
  { id: 'ingresos', titulo: 'Ingresos', icono: 'mdi-cash-plus' },
] as const;
const seccion = ref<(typeof secciones)[number]['id']>('info');
const cuerpoDrawer = ref<HTMLElement | null>(null);
const viendoIngreso = ref(false);
function cambiarSeccion(id: typeof seccion.value) {
  seccion.value = id;
  cuerpoDrawer.value?.scrollTo({ top: 0 });
}
async function verIngreso(ingreso: CajaHistorialCierreIngreso, tipo: 'factura' | 'recibo' | 'adjunto') {
  if (!detalle.value || ocupado.value) return;
  const fecha = detalle.value.fecha;
  viendoIngreso.value = true;
  mensajeError.value = '';
  try {
    await servicio.verIngreso(fecha, ingreso, tipo);
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    viendoIngreso.value = false;
  }
}


const comprobantesEgresos = computed(() => {
  const registros = detalle.value?.egresos;

  if (!Array.isArray(registros)) return [];

  return registros.filter(egreso => egreso.comprobante?.disponible === true);
});

// ==========================================
// FORMATOS
// ==========================================

// La API debe devolver la clave de Spaces dentro del comprobante.
const obtenerPathEgreso = (egreso: ComprobanteEgreso): string => {
  const path = egreso.comprobante?.path || egreso.comprobante?.historial;
  return typeof path === 'string' ? path.trim() : '';
};

const formatoMonto = (valor: string | number | undefined) => {
  return Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatoFecha = (fecha: string | undefined) => {
  if (!fecha) return '—';

  const [anio, mes, dia] = fecha.split('-');

  return `${dia}/${mes}/${anio}`;
};

const formatoFechaHora = (valor: string | null | undefined) => {
  if (!valor) return '—';

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return '—';

  return new Intl.DateTimeFormat('es-HN', {
    timeZone: 'America/Tegucigalpa',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(fecha);
};

// ==========================================
// DESCUADRE
// ==========================================

const colorDescuadre = computed(() => {
  const valor = Number(detalle.value?.descuadre || 0);

  if (valor === 0) return 'success';
  if (valor > 0) return 'warning';

  return 'error';
});

const estadoDescuadre = computed(() => {
  const valor = Number(detalle.value?.descuadre || 0);

  if (valor === 0) return 'Efectivo cuadrado';
  if (valor > 0) return 'Sobrante de efectivo';

  return 'Faltante de efectivo';
});

// ==========================================
// LIMPIAR ARCHIVO
// ==========================================

const limpiarArchivo = () => {
  seleccionActual++;

  if (archivoUrl.value) URL.revokeObjectURL(archivoUrl.value);

  archivoUrl.value = '';
  archivoSeleccionado.value = null;
  confirmacionAbierta.value = false;

  if (inputArchivo.value) inputArchivo.value.value = '';
};

// ==========================================
// CARGAR DETALLES
// ==========================================

const cargarDetalle = async () => {
  if (!props.cierre || !props.modelValue) return;

  const numeroConsulta = ++consultaActual;
  const fechaConsulta = props.cierre.fecha;

  cargando.value = true;
  mensajeError.value = '';

  try {
    const respuesta = await servicio.obtenerDetalle(fechaConsulta);

    if (!componenteActivo || numeroConsulta !== consultaActual) return;

    if (respuesta.fecha !== fechaConsulta) {
      throw new Error('Los detalles recibidos no corresponden al cierre solicitado.');
    }

    detalle.value = respuesta as DetalleCierre;

  } catch (error) {
    const mensaje = await servicio.obtenerMensajeError(error);

    if (!componenteActivo || numeroConsulta !== consultaActual) return;

    mensajeError.value = mensaje;

  } finally {
    if (componenteActivo && numeroConsulta === consultaActual) {
      cargando.value = false;
    }
  }
};

// ==========================================
// IMPRIMIR ARQUEO
// ==========================================

const imprimir = async () => {
  if (!detalle.value || ocupado.value) return;

  const fecha = detalle.value.fecha;

  imprimiendo.value = true;
  mensajeError.value = '';

  try {
    await servicio.imprimir(fecha);
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    imprimiendo.value = false;
  }
};

// ==========================================
// VER DOCUMENTO FIRMADO
// ==========================================

const verDocumento = async () => {
  if (!detalle.value?.tiene_documento || ocupado.value) return;

  const fecha = detalle.value.fecha;

  viendoDocumento.value = true;
  mensajeError.value = '';

  try {
    await servicio.verDocumento(fecha);
  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    viendoDocumento.value = false;
  }
};

// ==========================================
// VER COMPROBANTE DE EGRESO
// ==========================================

const verComprobanteEgreso = async (egreso: ComprobanteEgreso) => {
  if (ocupado.value || !egreso.comprobante?.disponible) return;

  const path = obtenerPathEgreso(egreso);
  if (!path) {
    mensajeError.value = 'El backend indica que existe un comprobante, pero no devuelve su ruta de almacenamiento.';
    return;
  }
  const numeroConsulta = consultaActual;

  viendoEgreso.value = path;
  mensajeError.value = '';

  try {
    await servicio.verComprobanteEgreso(path);
  } catch (error) {
    const mensaje = await servicio.obtenerMensajeError(error);

    if (componenteActivo && numeroConsulta === consultaActual) {
      mensajeError.value = mensaje;
    }
  } finally {
    if (viendoEgreso.value === path) {
      viendoEgreso.value = '';
    }
  }
};

// ==========================================
// RECIBIR DOCUMENTO
// ==========================================

const recibirDocumento = async (archivo: File) => {
  if (!detalle.value || detalle.value.tiene_documento || guardando.value) return;

  const fecha = detalle.value.fecha;

  limpiarArchivo();

  const numeroSeleccion = seleccionActual;

  mensajeError.value = '';

  try {
    if (!(archivo instanceof File) || archivo.size === 0) {
      throw new Error('El documento está vacío.');
    }

    if (archivo.size > 15 * 1024 * 1024) {
      throw new Error('El documento no puede superar los 15 MB.');
    }

    const encabezado = await archivo.slice(0, 5).text();

    if (encabezado !== '%PDF-') {
      throw new Error('El archivo seleccionado no es un PDF válido.');
    }

    if (
        !componenteActivo ||
        numeroSeleccion !== seleccionActual ||
        !props.modelValue ||
        detalle.value?.fecha !== fecha
    ) return;

    archivoSeleccionado.value = archivo;
    archivoUrl.value = URL.createObjectURL(archivo);
    escanerAbierto.value = false;

  } catch (error) {
    if (numeroSeleccion !== seleccionActual) return;

    mensajeError.value = await servicio.obtenerMensajeError(error);
  }
};

// ==========================================
// SELECCIONAR ARCHIVO
// ==========================================

const seleccionarArchivo = (evento: Event) => {
  const input = evento.target as HTMLInputElement;
  const archivo = input.files?.[0];

  if (archivo) void recibirDocumento(archivo);
};

// ==========================================
// GUARDAR DOCUMENTO FIRMADO
// ==========================================

const guardarDocumento = async () => {
  if (!detalle.value || !archivoSeleccionado.value || guardando.value) return;
  if (detalle.value.tiene_documento) return;

  const fecha = detalle.value.fecha;
  const archivo = archivoSeleccionado.value;

  guardando.value = true;
  mensajeError.value = '';
  mensajeExito.value = '';

  try {
    await servicio.cargarDocumento(fecha, archivo);

    if (!componenteActivo) return;

    if (detalle.value?.fecha === fecha) {
      detalle.value.tiene_documento = true;
      mensajeExito.value = 'Documento firmado registrado correctamente.';
    }

    limpiarArchivo();

    emit('documento-cargado', fecha);

    await cargarDetalle();

  } catch (error) {
    mensajeError.value = await servicio.obtenerMensajeError(error);
  } finally {
    guardando.value = false;
    confirmacionAbierta.value = false;
  }
};

// ==========================================
// OBSERVADORES
// ==========================================

watch(
    () => [props.modelValue, props.cierre?.fecha, props.cierre?.caja.slug],
    () => {
      consultaActual++;

      detalle.value = null;
      cambiarSeccion('info');
      mensajeError.value = '';
      mensajeExito.value = '';
      escanerAbierto.value = false;
      cargando.value = false;

      limpiarArchivo();

      if (props.modelValue && props.cierre) {
        void cargarDetalle();
      }
    },
    { immediate: true },
);

onBeforeUnmount(() => {
  componenteActivo = false;
  consultaActual++;
  limpiarArchivo();
});
</script>

<template>

  <!-- PANEL LATERAL -->

  <v-dialog
      v-model="abierto"
      :width="anchoDrawer"
      :max-width="anchoDrawer"
      :persistent="guardando"
      transition="slide-x-reverse-transition"
      content-class="historial-cierre-panel"
      scrollable
  >

    <div class="drawer-contenedor">

      <!-- ENCABEZADO -->

      <header class="drawer-encabezado">

        <v-avatar color="primary" variant="tonal" rounded="lg" size="42">
          <v-icon icon="mdi-clipboard-text-clock-outline" />
        </v-avatar>

        <div class="flex-grow-1">
          <h3>Detalles del cierre</h3>

          <div class="text-caption text-medium-emphasis">
            {{ props.cierre?.caja.codigo }}
            · {{ formatoFecha(props.cierre?.fecha) }}
          </div>
        </div>

        <v-btn
            icon="mdi-close"
            variant="text"
            :disabled="guardando"
            @click="abierto = false"
        />

      </header>

      <v-divider />

      <nav v-if="detalle" class="cierre-navegacion" aria-label="Secciones del cierre">
        <v-btn v-for="item in secciones" :key="item.id" :prepend-icon="item.icono"
          :variant="seccion === item.id ? 'flat' : 'tonal'" color="primary"
          :aria-pressed="seccion === item.id" @click="cambiarSeccion(item.id)">
          {{ item.titulo }}
        </v-btn>
      </nav>

      <!-- CONTENIDO CON SCROLL -->

      <div ref="cuerpoDrawer" class="drawer-contenido">

        <v-alert
            v-if="mensajeError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
            closable
            @click:close="mensajeError = ''"
        >
          {{ mensajeError }}
        </v-alert>

        <v-alert
            v-if="mensajeExito"
            type="success"
            variant="tonal"
            density="compact"
            class="mb-3"
            closable
            @click:close="mensajeExito = ''"
        >
          {{ mensajeExito }}
        </v-alert>

        <template v-if="cargando && !detalle">
          <v-skeleton-loader type="article, article, list-item-three-line" />
        </template>

        <template v-else-if="detalle">

          <section v-if="seccion === 'ingresos'" class="seccion">
            <h4><v-icon icon="mdi-cash-plus" size="18" /> Ingresos del cierre</h4>
            <p v-if="!detalle.ingresos?.length" class="text-medium-emphasis">No hay ingresos para este cierre.</p>
            <v-list v-else class="lista-ingresos" aria-label="Ingresos">
              <v-list-item v-for="ingreso in detalle.ingresos" :key="ingreso.id" class="ingreso-item">
                <div class="ingreso-resumen">
                  <strong>{{ ingreso.referencia || ingreso.forma_pago || 'Ingreso de Caja' }}</strong>
                  <strong>{{ formatoMonto(ingreso.total) }}</strong>
                </div>
                <p v-if="ingreso.forma_pago" class="text-body-2 text-medium-emphasis">{{ ingreso.forma_pago }}</p>
                <div class="d-flex flex-wrap ga-2 mt-2">
                  <v-btn v-if="ingreso.factura" size="small" color="primary" variant="tonal" prepend-icon="mdi-file-pdf-box"
                    :disabled="ocupado" @click="verIngreso(ingreso, 'factura')">Factura {{ ingreso.factura }}</v-btn>
                  <v-btn v-if="ingreso.recibo && [2, 5].includes(Number(ingreso.tipo_documento))" size="small" color="primary" variant="tonal"
                    prepend-icon="mdi-receipt-text-outline" :disabled="ocupado" @click="verIngreso(ingreso, 'recibo')">Recibo {{ ingreso.recibo }}</v-btn>
                  <v-btn v-if="Number(ingreso.tiene_adjunto)" size="small" color="primary" variant="tonal" prepend-icon="mdi-paperclip"
                    :disabled="ocupado" @click="verIngreso(ingreso, 'adjunto')">Comprobante adjunto</v-btn>
                </div>
              </v-list-item>
            </v-list>
          </section>

          <!-- INFORMACIÓN GENERAL -->

          <section v-if="seccion === 'info'" class="seccion">

            <h4>
              <v-icon icon="mdi-information-outline" size="18" />
              Información general
            </h4>

            <div class="datos-grid">

              <div class="dato">
                <span>Sucursal</span>
                <strong>{{ detalle.sucursal }}</strong>
              </div>

              <div class="dato">
                <span>Código de caja</span>
                <strong>{{ detalle.caja.codigo }}</strong>
              </div>

              <div class="dato">
                <span>Responsable</span>
                <strong>{{ detalle.usuario }}</strong>
              </div>

              <div class="dato">
                <span>Fecha del cierre</span>
                <strong>{{ formatoFecha(detalle.fecha) }}</strong>
              </div>

              <div class="dato">
                <span>Registro del cierre</span>
                <strong>{{ formatoFechaHora(detalle.created_at) }}</strong>
              </div>

              <div class="dato">

                <span>Estado de auditoría</span>

                <v-chip
                    :color="detalle.revisado ? 'success' : 'warning'"
                    size="small"
                    variant="tonal"
                >
                  {{ detalle.revisado ? 'Revisado' : 'Pendiente de revisión' }}
                </v-chip>

              </div>

            </div>

          </section>

          <!-- LIQUIDACIÓN -->

          <section v-if="seccion === 'info'" class="seccion">

            <h4>
              <v-icon icon="mdi-cash-check" size="18" />
              Liquidación del cierre
            </h4>

            <div class="montos-grid">

              <div class="monto-card">
                <span>Acumulado original</span>
                <strong>{{ formatoMonto(detalle.total_acumulado_h) }}</strong>
              </div>

              <div :class="['monto-card', detalle.liquidado ? 'monto-liquidado' : 'monto-pendiente']">
                <span>Pendiente de liquidar</span>
                <strong>{{ formatoMonto(detalle.total_acumulado) }}</strong>
              </div>

            </div>

            <v-alert
                :type="detalle.liquidado ? 'success' : 'warning'"
                :icon="detalle.liquidado ? 'mdi-check-circle-outline' : 'mdi-clock-alert-outline'"
                variant="tonal"
                density="compact"
                class="mt-3"
            >
              <strong>
                {{ detalle.liquidado ? 'Cierre liquidado' : 'Cierre pendiente de liquidación' }}
              </strong>
            </v-alert>

          </section>

          <!-- COMPROBANTES DE EGRESOS -->

          <section v-if="seccion === 'egresos'" class="seccion">

            <h4>

              <v-icon icon="mdi-file-document-multiple-outline" size="18" />

              Comprobantes de egresos

              <v-chip size="x-small" color="primary" variant="tonal">
                {{ comprobantesEgresos.length }}
              </v-chip>

            </h4>

            <div v-if="!Array.isArray(detalle.egresos)" class="egresos-vacio">

              <v-icon icon="mdi-information-outline" size="30" color="grey" />

              <span>
                La consulta no incluye información de comprobantes.
              </span>

            </div>

            <div v-else-if="!comprobantesEgresos.length" class="egresos-vacio">

              <v-icon icon="mdi-file-document-outline" size="30" color="grey" />

              <span>
                No hay comprobantes de egresos registrados para este cierre.
              </span>

            </div>

            <div v-else class="lista-egresos">

              <article v-for="(egreso, indice) in comprobantesEgresos" :key="`${egreso.tipo}-${egreso.referencia}-${indice}`" class="egreso-card">
                <v-icon icon="mdi-file-pdf-box" color="error" size="24" class="egreso-icono" />
                <div class="egreso-titulo">
                  <strong>{{ egreso.tipo === 'DEPOSITO_HISTORICO' ? 'Depósito bancario' : 'Egreso de caja' }}</strong>
                  <div class="egreso-meta">Ref. {{ egreso.referencia || 'Sin referencia' }} · {{ formatoFecha(egreso.fecha_deposito) }}</div>
                  <div class="egreso-meta">{{ egreso.usuario || 'Usuario no disponible' }}<template v-if="egreso.created_at"> · {{ formatoFechaHora(egreso.created_at) }}</template></div>
                  <div v-if="egreso.observacion" class="egreso-observacion">{{ egreso.observacion }}</div>
                </div>
                <div class="egreso-acciones">
                  <strong class="egreso-monto">{{ formatoMonto(egreso.monto) }}</strong>
                  <v-btn icon="mdi-printer-outline" size="small" density="comfortable" color="primary" variant="tonal"
                         title="Ver / Imprimir comprobante" aria-label="Ver / Imprimir comprobante"
                         :loading="!!viendoEgreso && viendoEgreso === obtenerPathEgreso(egreso)" :disabled="ocupado"
                         @click="verComprobanteEgreso(egreso)" />
                </div>
              </article>

            </div>

          </section>

          <!-- RESUMEN FINANCIERO -->

          <section v-if="seccion === 'info'" class="seccion">

            <h4>
              <v-icon icon="mdi-calculator-variant-outline" size="18" />
              Resumen financiero
            </h4>

            <v-list density="compact" class="pa-0" bg-color="transparent">

              <v-list-item title="Total general de ingresos">
                <template #append>
                  <strong>{{ formatoMonto(detalle.total) }}</strong>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item title="Ingresos en efectivo">
                <template #append>
                  <strong class="text-success">
                    {{ formatoMonto(detalle.ingreso) }}
                  </strong>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item title="Egresos">
                <template #append>
                  <strong class="text-error">
                    {{ formatoMonto(detalle.egreso) }}
                  </strong>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item title="Efectivo esperado">
                <template #append>
                  <strong>{{ formatoMonto(detalle.efectivo) }}</strong>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item title="Efectivo declarado">
                <template #append>
                  <strong>{{ formatoMonto(detalle.efectivo_declarado) }}</strong>
                </template>
              </v-list-item>

            </v-list>

            <v-alert :color="colorDescuadre" variant="tonal" density="compact" class="mt-2">

              <div class="d-flex justify-space-between align-center ga-2">
                <strong>{{ estadoDescuadre }}</strong>
                <strong>{{ formatoMonto(detalle.descuadre) }}</strong>
              </div>

            </v-alert>

          </section>

          <!-- OBSERVACIÓN DEL RESPONSABLE -->

          <section v-if="seccion === 'info'" class="seccion">

            <h4>
              <v-icon icon="mdi-note-text-outline" size="18" />
              Observación del responsable
            </h4>

            <div class="comentario-texto">
              {{ detalle.observacion || 'Sin observaciones registradas.' }}
            </div>

          </section>

          <!-- COMENTARIO DEL AUDITOR -->

          <section v-if="seccion === 'comentarios'" class="seccion">

            <h4>
              <v-icon icon="mdi-clipboard-account-outline" size="18" />
              Comentario de revisión del auditor
            </h4>

            <div class="comentario-texto">
              {{ detalle.comentario_revision || 'No hay un comentario de revisión registrado.' }}
            </div>

          </section>

          <!-- HISTORIAL DE COMENTARIOS -->

          <section v-if="seccion === 'comentarios'" class="seccion">

            <h4>

              <v-icon icon="mdi-message-text-outline" size="18" />

              Historial de comentarios

              <v-chip size="x-small" variant="tonal">
                {{ detalle.comentarios.length }}
              </v-chip>

            </h4>

            <div
                v-if="!detalle.comentarios.length"
                class="text-center text-caption text-medium-emphasis py-5"
            >
              No hay comentarios disponibles.
            </div>

            <v-list v-else density="compact" class="pa-0" bg-color="transparent">

              <v-list-item
                  v-for="(comentario, indice) in detalle.comentarios"
                  :key="`${comentario.created_at}-${indice}`"
                  :class="['comentario-item', { 'comentario-grave': comentario.falta_grave }]"
                  rounded="lg"
              >

                <template #prepend>

                  <v-avatar
                      :color="comentario.falta_grave ? 'error' : 'primary'"
                      variant="tonal"
                      size="32"
                  >

                    <v-icon
                        :icon="comentario.falta_grave ? 'mdi-alert-outline' : 'mdi-account-outline'"
                        size="18"
                    />

                  </v-avatar>

                </template>

                <v-list-item-title class="text-body-2 font-weight-bold">
                  {{ comentario.usuario }}
                </v-list-item-title>

                <div class="text-caption text-medium-emphasis">
                  {{ formatoFechaHora(comentario.created_at) }}
                </div>

                <div class="d-flex flex-wrap ga-1 mt-1">

                  <v-chip
                      v-if="comentario.falta_grave"
                      color="error"
                      size="x-small"
                      variant="tonal"
                  >
                    Falta grave
                  </v-chip>

                  <v-chip
                      v-if="comentario.revision"
                      color="info"
                      size="x-small"
                      variant="tonal"
                  >
                    Revisión
                  </v-chip>

                </div>

                <div class="comentario-contenido">
                  {{ comentario.comentario }}
                </div>

              </v-list-item>

            </v-list>

          </section>

          <!-- DOCUMENTO FIRMADO -->

          <section v-if="seccion === 'info'" class="seccion">

            <h4>
              <v-icon icon="mdi-file-document-check-outline" size="18" />
              Documento firmado
            </h4>

            <template v-if="detalle.tiene_documento">

              <v-alert type="success" variant="tonal" density="compact" class="mb-3">
                El documento firmado ya está registrado.
              </v-alert>

              <v-btn
                  block
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-file-pdf-box"
                  :loading="viendoDocumento"
                  :disabled="ocupado"
                  @click="verDocumento"
              >
                Ver documento firmado
              </v-btn>

            </template>

            <template v-else>

              <v-alert type="warning" variant="tonal" density="compact" class="mb-3">
                Este cierre todavía no tiene un documento firmado.
              </v-alert>

              <input
                  ref="inputArchivo"
                  type="file"
                  accept="application/pdf,.pdf"
                  hidden
                  @change="seleccionarArchivo"
              >

              <div v-if="!archivoSeleccionado" class="opciones-documento">

                <button
                    class="opcion-documento"
                    :disabled="ocupado"
                    @click="escanerAbierto = true"
                >
                  <v-icon icon="mdi-scanner" size="32" color="primary" />
                  <strong>Escanear</strong>
                  <span>Digitalizar cierre firmado</span>
                </button>

                <button
                    class="opcion-documento"
                    :disabled="ocupado"
                    @click="inputArchivo?.click()"
                >
                  <v-icon icon="mdi-file-upload-outline" size="32" color="primary" />
                  <strong>Seleccionar PDF</strong>
                  <span>Máximo 15 MB</span>
                </button>

              </div>

              <template v-else>

                <div class="archivo-seleccionado">

                  <v-icon icon="mdi-file-pdf-box" color="error" size="28" />

                  <div class="flex-grow-1 archivo-nombre">

                    <strong>{{ archivoSeleccionado.name }}</strong>

                    <div class="text-caption">
                      {{ (archivoSeleccionado.size / 1024 / 1024).toFixed(2) }} MB
                    </div>

                  </div>

                  <v-btn
                      icon="mdi-close"
                      size="small"
                      variant="text"
                      :disabled="guardando"
                      @click="limpiarArchivo"
                  />

                </div>

                <iframe
                    v-if="archivoUrl"
                    :src="archivoUrl"
                    title="Vista previa del documento firmado"
                    class="vista-pdf"
                />

                <v-btn
                    block
                    color="success"
                    prepend-icon="mdi-cloud-upload-outline"
                    :loading="guardando"
                    :disabled="ocupado"
                    class="mt-3"
                    @click="confirmacionAbierta = true"
                >
                  Registrar documento firmado
                </v-btn>

              </template>

            </template>

          </section>

        </template>

        <!-- ERROR AL CARGAR DETALLES -->

        <div v-else class="text-center py-8">

          <v-icon icon="mdi-alert-circle-outline" size="42" color="grey" />

          <div class="text-body-2 mt-2">
            No se pudieron obtener los detalles del cierre.
          </div>

          <v-btn variant="tonal" color="primary" class="mt-3" @click="cargarDetalle">
            Volver a intentar
          </v-btn>

        </div>

      </div>

      <v-divider />

      <!-- PIE DEL PANEL -->

      <footer class="drawer-footer">

        <v-btn variant="outlined" :disabled="guardando" @click="abierto = false">
          Cerrar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-printer-outline"
            :loading="imprimiendo"
            :disabled="!detalle || ocupado"
            @click="imprimir"
        >
          Imprimir arqueo
        </v-btn>

      </footer>

    </div>

  </v-dialog>

  <!-- ESCÁNER EXISTENTE -->

  <DocumentoEscaner
      v-model="escanerAbierto"
      titulo="Escanear cierre de caja firmado"
      :nombre-archivo="`cierre-caja-${detalle?.fecha || 'documento'}`"
      marca-agua="Escaneada por Tilk Cloud"
      :max-paginas="20"
      @documento-generado="recibirDocumento"
  />

  <!-- CONFIRMAR CARGA -->

  <v-dialog v-model="confirmacionAbierta" max-width="440" :persistent="guardando">

    <v-card rounded="lg">

      <v-card-title class="d-flex align-center ga-2">

        <v-icon icon="mdi-file-document-check-outline" color="success" />

        Confirmar documento

      </v-card-title>

      <v-card-text>

        ¿Deseas registrar este documento como el cierre firmado del día
        <strong>{{ formatoFecha(detalle?.fecha) }}</strong>?

        <v-alert type="info" variant="tonal" density="compact" class="mt-3">
          Verifica que el documento corresponda a la fecha seleccionada
          y contenga las firmas correspondientes.
        </v-alert>

      </v-card-text>

      <v-card-actions class="pa-4">

        <v-spacer />

        <v-btn variant="text" :disabled="guardando" @click="confirmacionAbierta = false">
          Cancelar
        </v-btn>

        <v-btn color="success" variant="flat" :loading="guardando" @click="guardarDocumento">
          Confirmar carga
        </v-btn>

      </v-card-actions>

    </v-card>

  </v-dialog>

</template>

<style scoped>

/* ==========================================
   PANEL LATERAL INDEPENDIENTE
   ========================================== */

:global(.historial-cierre-panel) {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;
  margin: 0 !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  max-width: 100vw !important;
  border-radius: 0 !important;
  overflow: hidden !important;
  background: rgb(var(--v-theme-surface));
  box-shadow: -8px 0 30px rgba(0, 0, 0, .15);
}

.cierre-navegacion { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 10px 14px; flex-shrink: 0; border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.cierre-navegacion .v-btn { min-width: 0; text-transform: none; letter-spacing: 0; padding-inline: 6px; }
.lista-ingresos { padding: 0; }
.ingreso-item { padding: 12px 0; }
.ingreso-item + .ingreso-item { border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.ingreso-resumen { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; overflow-wrap: anywhere; }
.ingreso-item .v-btn { max-width: 100%; letter-spacing: 0; text-transform: none; }
.ingreso-item .v-btn :deep(.v-btn__content) { white-space: normal; overflow-wrap: anywhere; }
@media (max-width: 540px) { .cierre-navegacion { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

.drawer-contenedor {
  height: 100dvh;
  width: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
}

/* ==========================================
   ENCABEZADO
   ========================================== */

.drawer-encabezado {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  flex-shrink: 0;
  background: rgb(var(--v-theme-surface));
}

.drawer-encabezado h3 {
  font-size: 17px;
  font-weight: 700;
}

/* ==========================================
   CONTENIDO
   ========================================== */

.drawer-contenido {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  padding: 14px;
}

.seccion {
  padding: 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  margin-bottom: 12px;
}

.seccion h4 {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 12px;
}

/* ==========================================
   INFORMACIÓN GENERAL
   ========================================== */

.datos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dato {
  min-width: 0;
}

.dato span {
  display: block;
  font-size: 11px;
  opacity: .7;
  margin-bottom: 3px;
}

.dato strong {
  display: block;
  font-size: 13px;
  overflow-wrap: anywhere;
}

/* ==========================================
   MONTOS Y LIQUIDACIÓN
   ========================================== */

.montos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.monto-card {
  padding: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
}

.monto-card span {
  display: block;
  font-size: 11px;
  opacity: .8;
}

.monto-card strong {
  display: block;
  font-size: 19px;
  margin-top: 4px;
}

.monto-liquidado {
  background: rgba(var(--v-theme-success), .09);
  color: rgb(var(--v-theme-success));
}

.monto-pendiente {
  background: rgba(var(--v-theme-warning), .13);
}

/* ==========================================
   COMPROBANTES DE EGRESOS
   ========================================== */

.lista-egresos {
  display: flex;
  flex-direction: column;
}

.egreso-card {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.egreso-card:last-child { border-bottom: 0; padding-bottom: 2px; }
.egreso-icono { flex-shrink: 0; margin-top: 2px; }
.egreso-titulo { flex: 1; min-width: 0; }
.egreso-titulo strong { display: block; font-size: 13px; overflow-wrap: anywhere; }
.egreso-meta { font-size: 11px; line-height: 1.4; opacity: .75; overflow-wrap: anywhere; }
.egreso-observacion { font-size: 11px; line-height: 1.4; margin-top: 3px; overflow-wrap: anywhere; white-space: pre-wrap; }
.egreso-acciones { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0; }
.egreso-monto { color: rgb(var(--v-theme-error)); font-size: 14px; white-space: nowrap; }

.egresos-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 8px;
  padding: 16px 10px;
  font-size: 12px;
  opacity: .75;
}

/* ==========================================
   COMENTARIOS
   ========================================== */

.comentario-texto {
  padding: 10px;
  border-radius: 6px;
  background: rgba(var(--v-theme-on-surface), .035);
  font-size: 13px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.comentario-item {
  padding: 9px;
  margin-bottom: 7px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.comentario-grave {
  background: rgba(var(--v-theme-error), .07);
  border-color: rgba(var(--v-theme-error), .25);
}

.comentario-contenido {
  margin-top: 6px;
  font-size: 12px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ==========================================
   DOCUMENTOS
   ========================================== */

.opciones-documento {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.opcion-documento {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 18px 8px;
  border: 1px dashed rgba(var(--v-theme-primary), .45);
  border-radius: 8px;
  cursor: pointer;
}

.opcion-documento:hover {
  background: rgba(var(--v-theme-primary), .05);
}

.opcion-documento strong {
  font-size: 13px;
}

.opcion-documento span {
  font-size: 11px;
  opacity: .7;
  text-align: center;
}

.opcion-documento:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.archivo-seleccionado {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
}

.archivo-nombre {
  min-width: 0;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.vista-pdf {
  display: block;
  width: 100%;
  height: 340px;
  margin-top: 10px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
}

/* ==========================================
   PIE DEL PANEL
   ========================================== */

.drawer-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  flex-shrink: 0;
  background: rgb(var(--v-theme-surface));
  padding-bottom: max(12px, env(safe-area-inset-bottom));
}

/* ==========================================
   DISPOSITIVOS MÓVILES
   ========================================== */

@media (max-width: 600px) {

  .drawer-contenido {
    padding: 10px;
  }

  .drawer-encabezado {
    padding: 12px;
  }

  .seccion {
    padding: 10px;
  }

  .monto-card strong {
    font-size: 16px;
  }

  .egreso-monto {
    font-size: 13px;
  }

  .vista-pdf {
    height: 280px;
  }

  .drawer-footer {
    padding-left: 10px;
    padding-right: 10px;
  }

}

</style>
