<!-- components/tilk/perfiles/ClientePrecalificaciones.vue -->
<template>
  <div>
    <v-card v-if="!soloModal" class="pre-card" rounded="xl" elevation="1">
      <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-3">
        <div>
          <div class="text-subtitle-1 font-weight-black">Precalificaciones</div>
          <div class="text-caption text-medium-emphasis">
            Historial de solicitudes de crédito del cliente
          </div>
        </div>

        <v-btn
            color="primary"
            variant="flat"
            rounded="xl"
            class="text-none font-weight-bold"
            prepend-icon="mdi-plus-circle-outline"
            @click="abrirNuevaPrecalificacion()"
        >
          Nueva precalificación
        </v-btn>
      </v-card-title>

      <v-divider />

      <v-card-text>
        <v-alert
            v-if="!precalificaciones.length"
            type="info"
            variant="tonal"
            rounded="lg"
            icon="mdi-information-outline"
        >
          Este cliente aún no tiene precalificaciones registradas.
        </v-alert>

        <v-row v-else dense>
          <v-col
              v-for="pre in precalificaciones"
              :key="pre.id"
              cols="12"
              md="6"
              lg="4"
          >
            <v-card variant="outlined" rounded="xl" class="pre-item">
              <v-card-text>
                <div class="d-flex justify-space-between align-start ga-2">
                  <div>
                    <div class="text-subtitle-2 font-weight-black">
                      {{ pre.cod ?? "Sin código" }}
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      {{ pre.created_at ? formatDate(pre.created_at) : "—" }}
                    </div>
                  </div>

                  <v-chip
                      size="small"
                      label
                      variant="tonal"
                      :color="estadoColor(pre.estado)"
                      class="font-weight-bold"
                  >
                    {{ pre.estado ?? "PENDIENTE" }}
                  </v-chip>
                </div>

                <v-divider class="my-3" />

                <div class="kv">
                  <span>Monto solicitado</span>
                  <b>{{ money(pre.limite_solicitado ?? pre.monto_solicitado ?? pre.limite) }}</b>
                </div>

                <div class="kv">
                  <span>Monto aprobado</span>
                  <b>{{ money(pre.limite_aprobado ?? pre.monto_aprobado) }}</b>
                </div>

                <div class="kv">
                  <span>Prima</span>
                  <b>{{ money(pre.prima ?? 0) }}</b>
                </div>

                <div class="kv">
                  <span>Frecuencia</span>
                  <b>{{ pre.fecha_abono_solicitado ?? pre.frecuencia_solicitada ?? "—" }}</b>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-dialog
        v-model="dialog"
        :fullscreen="mobile"
        max-width="860"
        scrollable
        persistent
    >
      <v-card class="rounded-xl modal-card">
        <v-card-title class="modal-header">
          <div>
            <div class="text-subtitle-1 font-weight-black">
              Nueva precalificación
            </div>
            <div class="text-caption text-medium-emphasis">
              Cliente: {{ nombreCliente }}
            </div>
          </div>

          <v-btn icon variant="text" @click="cerrarDialog">
            <v-icon icon="mdi-close" />
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text class="modal-body">
          <v-window v-model="paso">
            <v-window-item :value="1">
              <div class="step-title">
                <v-icon icon="mdi-account-outline" />
                Datos del cliente
              </div>

              <v-row dense>
                <v-col cols="12" md="4">
                  <v-text-field v-model="form.identidad" label="Identidad" variant="outlined" density="comfortable" disabled />
                </v-col>

                <v-col cols="12" md="4">
                  <v-text-field disabled v-model="form.nombres" label="Nombres" variant="outlined" density="comfortable" />
                </v-col>

                <v-col cols="12" md="4">
                  <v-text-field disabled v-model="form.apellidos" label="Apellidos" variant="outlined" density="comfortable" />
                </v-col>


              </v-row>
            </v-window-item>

            <v-window-item :value="2">
              <div class="step-title">
                <v-icon icon="mdi-credit-card-outline" />
                Datos del crédito
              </div>

              <v-alert
                  v-if="origenActual === 'carrito'"
                  type="warning"
                  variant="tonal"
                  rounded="lg"
                  class="mb-4"
              >
                Esta precalificación viene desde un carrito. El monto solicitado y la prima vienen del plan seleccionado.
              </v-alert>

              <v-row dense>
                <v-col cols="12" md="6">
                  <v-text-field
                      v-model="form.modelo"
                      label="Modelo del artículo"
                      variant="outlined"
                      density="comfortable"
                      disabled
                  />
                </v-col>

                <v-col cols="12" md="6">
                  <v-text-field
                      v-model="form.nombre_articulo"
                      label="Nombre del artículo"
                      variant="outlined"
                      density="comfortable"
                      disabled
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-text-field
                      v-model="form.limite_solicitado"
                      label="Monto solicitado"
                      type="number"
                      prefix="L"
                      variant="outlined"
                      density="comfortable"
                      :disabled="origenActual === 'carrito'"
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-text-field
                      v-model="form.prima"
                      label="Prima"
                      type="number"
                      prefix="L"
                      variant="outlined"
                      density="comfortable"
                      :disabled="origenActual === 'carrito'"
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-select
                      v-model="form.fecha_abono_solicitado"
                      label="Frecuencia solicitada"
                      :items="['MENSUAL', 'QUINCENAL', 'SEMANAL']"
                      variant="outlined"
                      density="comfortable"
                  />
                </v-col>

                <v-col cols="12" md="4">
                  <v-select
                      v-model="form.sin_prima_solicitado"
                      label="¿Aplicar sin prima?"
                      :items="[
                      { title: 'Sí', value: 1 },
                      { title: 'No', value: 0 }
                    ]"
                      variant="outlined"
                      density="comfortable"
                  />
                </v-col>
              </v-row>
            </v-window-item>

            <v-window-item :value="3">
              <div class="step-title">
                <v-icon icon="mdi-file-sign" />
                Autorización y firma
              </div>

              <v-alert type="info" variant="tonal" rounded="lg" class="mb-4">
                El cliente autoriza a Surtidora Laínez a revisar su información,
                validar datos y consultar referencias para evaluar esta precalificación.
              </v-alert>

              <v-checkbox v-model="form.terminos_condiciones" label="El cliente acepta los términos y condiciones" color="primary" />
              <v-checkbox v-model="form.consulta_buro_credito" label="El cliente autoriza consulta de buró de crédito" color="primary" />
              <v-checkbox v-model="form.sdc_sin_firma" label="SDC sin firma física" color="primary" />

              <div class="firma-box" @click="expandirFirma" :class="{ expandida: firmaExpandida }">
                <div class="firma-title">Firma del cliente</div>
                <canvas ref="canvasFirma" class="firma-canvas" />

                <div class="d-flex justify-end ga-2 mt-2">
                  <v-btn size="small" variant="tonal" color="orange" class="text-none" @click="limpiarFirma">
                    Limpiar firma
                  </v-btn>
                </div>
              </div>
            </v-window-item>
          </v-window>
        </v-card-text>

        <v-divider />

        <v-card-actions class="modal-actions">
          <v-btn variant="text" class="text-none" @click="pasoAnterior" :disabled="paso === 1 || loading">
            Atrás
          </v-btn>

          <v-spacer />

          <v-btn
              v-if="paso < 3"
              color="primary"
              variant="flat"
              rounded="xl"
              class="text-none"
              @click="siguientePaso"
          >
            Siguiente
          </v-btn>

          <v-btn
              v-else
              color="primary"
              variant="flat"
              rounded="xl"
              class="text-none font-weight-bold"
              :loading="loading"
              @click="guardarPrecalificacion"
          >
            Guardar precalificación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import SignaturePad from "signature_pad";
import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import { useDisplay } from "vuetify";
import { useUiStore } from "~/store/ui";
import { usePerfil } from "~/composables/ventas/perfiles/usePerfil";
import {PrecalificacionesService} from "~/services/ventas/precalificaciones.service";

const props = withDefaults(
    defineProps<{
      cliente: any | null;
      origen?: "perfil" | "carrito";
      carritoId?: number | string | null;
      montoCredito?: number | string | null;
      prima?: number | string | null;
      modeloArticulo?: string | null;
      nombreArticulo?: string | null;
      soloModal?: boolean;
    }>(),
    {
      origen: "perfil",
      carritoId: null,
      montoCredito: null,
      prima: null,
      modeloArticulo: "",
      nombreArticulo: "",
      soloModal: false,
    }
);

const emit = defineEmits<{
  (e: "actualizado"): void;
}>();

const usePrecalificaciones = PrecalificacionesService();
const { savePrecalificacion } = usePerfil();
const display = useDisplay();
const mobile = computed(() => display.mobile.value);
const ui = useUiStore();
const firmaExpandida = ref(false)

const dialog = ref(false);
const paso = ref(1);
const loading = ref(false);
const archivoIdentidad = ref<File[] | File | null>(null);
const canvasFirma = ref<HTMLCanvasElement | null>(null);
const signaturePad = ref<SignaturePad | null>(null);

const origenActual = ref<"perfil" | "carrito">(props.origen);
const carritoIdActual = ref<number | string | null>(props.carritoId);

const precalificaciones = computed(() => props.cliente?.precalificaciones ?? []);

const nombreCliente = computed(() => {
  return `${props.cliente?.nombres ?? ""} ${props.cliente?.apellidos ?? ""}`.trim();
});

const form = ref<any>({
  identidad: "",
  nombres: "",
  apellidos: "",
  fecha_nacimiento: "",
  email: "",
  nacionalidad: "HONDUREÑA",
  trabaja: 0,
  lugar_trabajo: "",
  salario: 0,
  is_casa: 0,

  modelo: "",
  nombre_articulo: "",
  limite_solicitado: "",
  prima: 0,
  fecha_abono_solicitado: "MENSUAL",
  sin_prima_solicitado: 0,

  telefono: "",
  terminos_condiciones: false,
  consulta_buro_credito: false,
  sdc_sin_firma: false,
});

function expandirFirma() {

  if (mobile.value && !firmaExpandida.value) {

    firmaExpandida.value = true

    nextTick(() => {
      iniciarFirma()
    })

  }

}

function resetForm() {
  archivoIdentidad.value = null;
  destruirFirma();

  form.value = {
    identidad: "",
    nombres: "",
    apellidos: "",
    fecha_nacimiento: "",
    email: "",
    nacionalidad: "HONDUREÑA",
    trabaja: 0,
    lugar_trabajo: "",
    salario: 0,
    is_casa: 0,

    modelo: "",
    nombre_articulo: "",
    limite_solicitado: "",
    prima: 0,
    fecha_abono_solicitado: "MENSUAL",
    sin_prima_solicitado: 0,

    telefono: "",
    terminos_condiciones: false,
    consulta_buro_credito: false,
    sdc_sin_firma: false,
  };
}

function cargarDatosCliente() {
  form.value.identidad = props.cliente?.identidad ?? "";
  form.value.nombres = props.cliente?.nombres ?? "";
  form.value.apellidos = props.cliente?.apellidos ?? "";
  form.value.fecha_nacimiento = props.cliente?.fecha_nacimiento ?? "";
  form.value.email = props.cliente?.email ?? "";
  form.value.nacionalidad = props.cliente?.nacionalidad ?? "HONDUREÑA";
  form.value.trabaja = props.cliente?.is_trabaja ?? 0;
  form.value.lugar_trabajo = props.cliente?.empresa_trabaja ?? "";
  form.value.salario = props.cliente?.salario ?? 0;
  form.value.is_casa = props.cliente?.is_casa ?? 0;
  form.value.telefono = props.cliente?.telefono ?? "";
}

async function abrirNuevaPrecalificacion(data?: any) {
  resetForm();
  cargarDatosCliente();

  origenActual.value = data?.origen ?? props.origen ?? "perfil";
  carritoIdActual.value = data?.carrito_id ?? props.carritoId ?? null;

  form.value.modelo = data?.modelo_articulo ?? props.modeloArticulo ?? "";
  form.value.nombre_articulo = data?.nombre_articulo ?? props.nombreArticulo ?? "";
  form.value.limite_solicitado = data?.monto_solicitado ?? data?.monto_credito ?? props.montoCredito ?? "";
  form.value.prima = data?.prima ?? props.prima ?? 0;
  form.value.fecha_abono_solicitado = data?.frecuencia_solicitada ?? "MENSUAL";

  paso.value = 1;
  dialog.value = true;

  await nextTick();
}

function cerrarDialog() {
  dialog.value = false;
  destruirFirma();
}

function siguientePaso() {
  if (paso.value === 2 && !form.value.limite_solicitado) {
    ui.notify("Debes colocar el monto solicitado", "error");
    return;
  }

  if (paso.value < 4) paso.value++;

  if (paso.value === 3) nextTick(() => iniciarFirma());
}

function pasoAnterior() {
  if (paso.value > 1) paso.value--;
}

function iniciarFirma() {
  if (!canvasFirma.value) return;

  const canvas = canvasFirma.value;
  const ratio = Math.max(window.devicePixelRatio || 1, 1);
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  canvas.getContext("2d")?.scale(ratio, ratio);

  signaturePad.value = new SignaturePad(canvas, {
    backgroundColor: "rgb(255,255,255)",
  });
}

function limpiarFirma() {
  signaturePad.value?.clear();
}

function destruirFirma() {
  signaturePad.value = null;
}

async function guardarPrecalificacion() {

  if (!form.value.terminos_condiciones) {
    ui.notify("El cliente debe aceptar los términos y condiciones", "error");
    return;
  }

  if (!form.value.consulta_buro_credito) {
    ui.notify("El cliente debe autorizar consulta de buró de crédito", "error");
    return;
  }

  if (!signaturePad.value || signaturePad.value.isEmpty()) {
    ui.notify("El cliente debe firmar la solicitud", "error");
    return;
  }

  try {

    loading.value = true;

    const data = new FormData();

    Object.keys(form.value).forEach((key: any) => {
      data.append(key, form.value[key] ?? "");
    });

    data.append("cliente_slug", props.cliente?.slug ?? "");
    data.append("origen", origenActual.value);
    data.append(
        "carrito_id",
        carritoIdActual.value ? String(carritoIdActual.value) : ""
    );

    data.append(
        "monto_solicitado",
        String(form.value.limite_solicitado ?? 0)
    );

    data.append(
        "firma",
        signaturePad.value.toDataURL("image/png")
    );

    const archivo = Array.isArray(archivoIdentidad.value)
        ? archivoIdentidad.value[0]
        : archivoIdentidad.value;

    if (archivo) {
      data.append("archivo_identidad", archivo);
    }

    await usePrecalificaciones.guardarPrecalificacion(data);

    ui.notify("Precalificación creada correctamente", "success");

    dialog.value = false;

    destruirFirma();

    emit("actualizado");

    // navigateTo('/apps/tilk/ventas/perfiles/')

  } catch (error) {

    console.error(error);

    ui.notify("No se pudo guardar la precalificación", "error");

  } finally {

    loading.value = false;

  }
}

function estadoColor(estado: string) {
  if (estado === "APROBADA" || estado === "ACTIVO") return "success";
  if (estado === "RECHAZADA") return "error";
  if (estado === "PENDIENTE") return "warning";
  return "primary";
}

function money(value: any) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("es-HN", {
    style: "currency",
    currency: "HNL",
  }).format(Number.isFinite(n) ? n : 0);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-HN");
}

onBeforeUnmount(() => {
  destruirFirma();
});

defineExpose({
  abrirNuevaPrecalificacion,
});
</script>

<style scoped>
.pre-card {
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.pre-item {
  height: 100%;
}

.kv {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  font-size: 13px;
  border-bottom: 1px dashed rgba(15, 23, 42, 0.1);
}

.kv span {
  color: rgba(15, 23, 42, 0.62);
  font-weight: 700;
}

.kv b {
  text-align: right;
  color: rgba(15, 23, 42, 0.92);
}

.modal-card {
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
}

.modal-body {
  padding: 22px;
}

.modal-actions {
  padding: 14px 22px;
}

.step-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 900;
  margin-bottom: 18px;
  color: #263238;
}

.firma-box {
  border: 1px solid rgba(15, 23, 42, 0.14);
  border-radius: 18px;
  padding: 14px;
  background: #f8fbfd;
}
.firma-box.expandida{
  position:fixed;
  inset:0;
  background:white;
  z-index:9999;
  padding:20px;
}

.firma-box.expandida .firma-canvas{
  height:75vh;
}
.firma-title {
  font-size: 13px;
  font-weight: 900;
  margin-bottom: 8px;
  color: rgba(15, 23, 42, 0.7);
}

.firma-canvas {
  width: 100%;
  height: 220px;
  background: white;
  border-radius: 14px;
  border: 1px dashed rgba(15, 23, 42, 0.25);
  touch-action: none;
}

@media (max-width: 600px) {
  .modal-header {
    padding: 14px 16px;
  }

  .modal-body {
    padding: 16px;
  }

  .modal-actions {
    padding: 12px 16px;
  }

  .firma-canvas {
    height: 260px;
  }
}
</style>
