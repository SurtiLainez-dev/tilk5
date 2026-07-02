<template>
  <div>
    <v-alert
        v-if="showMigracionWarning"
        type="warning"
        variant="tonal"
        rounded="lg"
        class="mb-4"
        icon="mdi-database-alert-outline"
    >
      <div class="d-flex align-start justify-space-between ga-3 flex-wrap">
        <div style="min-width: 260px">
          <div class="text-subtitle-2 font-weight-bold">Información no migrada</div>
          <div class="text-body-2">
            Actualmente la información de este cliente no se ha migrado al nuevo sistema.
            Presiona <b>Migrar</b> para migrar la información.
          </div>
        </div>

        <v-btn
            color="warning"
            variant="flat"
            rounded="lg"
            prepend-icon="mdi-database-import-outline"
            @click="startMigrateClienteInfo"
        >
          Migrar
        </v-btn>
      </div>
    </v-alert>

    <v-card v-else class="cliente-info-card" rounded="lg" elevation="1">
      <v-card-title class="d-flex align-center justify-space-between py-4">
        <div class="text-subtitle-1 font-weight-bold">
          {{ vista === 1 ? "Datos del Perfil" : "Editando Perfil" }}
        </div>

        <v-btn
            v-if="vista === 1"
            color="primary"
            variant="flat"
            rounded="lg"
            class="text-none"
            prepend-icon="mdi-pencil"
            @click="vista = 2"
        >
          Editar
        </v-btn>

        <v-btn
            v-else
            color="orange"
            variant="flat"
            rounded="lg"
            class="text-none text-white"
            prepend-icon="mdi-close"
            @click="vista = 1"
        >
          Cancelar
        </v-btn>
      </v-card-title>

      <v-divider />

      <v-card-text v-if="vista === 1" class="pt-6">
        <v-card variant="tonal" color="primary" rounded="xl" class="pa-4 mb-5 summary-card">
          <div class="d-flex align-start flex-wrap ga-4">
            <v-avatar size="54" color="primary" variant="flat">
              <span class="text-h6 font-weight-bold text-white">
                {{ initials(cliente?.nombres, cliente?.apellidos) }}
              </span>
            </v-avatar>

            <div class="flex-1" style="min-width: 260px;">
              <div class="text-subtitle-1 font-weight-black">
                {{ fullName }}
              </div>

              <div class="d-flex flex-wrap align-center ga-3 mt-1">
                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-card-account-details-outline</v-icon>
                  {{ cliente?.identidad ?? "—" }}
                </v-chip>

                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-file-document-outline</v-icon>
                  RTN: {{ cliente?.rtn ?? "—" }}
                </v-chip>

                <v-chip size="small" label variant="flat" color="white" class="chip-soft">
                  <v-icon start size="16">mdi-email-outline</v-icon>
                  {{ cliente?.email ?? "—" }}
                </v-chip>
              </div>
            </div>

            <div class="d-flex flex-wrap ga-2 justify-end" style="min-width: 220px;">
              <v-chip
                  size="small"
                  label
                  :color="cliente?.migrado ? 'success' : 'grey'"
                  variant="tonal"
                  class="font-weight-bold"
              >
                <v-icon start size="16">
                  {{ cliente?.migrado ? "mdi-check-circle" : "mdi-clock-outline" }}
                </v-icon>
                {{ cliente?.migrado ? "Migrado" : "Pendiente" }}
              </v-chip>

              <v-chip size="small" label color="primary" variant="outlined" class="font-weight-bold">
                <v-icon start size="16">mdi-account</v-icon>
                {{ sexoLabel(cliente?.sexo) }}
              </v-chip>

              <v-chip size="small" label color="primary" variant="outlined" class="font-weight-bold">
                <v-icon start size="16">mdi-flag</v-icon>
                {{ cliente?.nacionalidad ?? "—" }}
              </v-chip>
            </div>
          </div>
        </v-card>

        <v-row dense>
          <v-col cols="12">
            <v-card variant="outlined" rounded="xl" class="section-card credito-card">
              <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
                <div class="d-flex align-center ga-2">
                  <v-icon color="primary">mdi-credit-card-check-outline</v-icon>
                  <span class="text-subtitle-2 font-weight-black">Límite de Crédito</span>
                </div>

                <div class="d-flex align-center ga-2">
                  <v-rating
                      :model-value="clienteRating"
                      color="amber"
                      density="compact"
                      half-increments
                      readonly
                      size="small"
                  />

                  <v-chip size="small" color="primary" variant="tonal" label>
                    Rating: {{ clienteRating.toFixed(1) }}
                  </v-chip>
                </div>
              </v-card-title>

              <v-divider />

              <v-card-text>
                <template v-if="limiteCreditoActual">
                  <v-row dense>
                    <v-col cols="12" md="3">
                      <div class="credito-box">
                        <div class="credito-label">Límite aprobado</div>
                        <div class="credito-value">
                          {{ fmtMoney(limiteCreditoActual.monto_aprobado) }}
                        </div>
                      </div>
                    </v-col>

                    <v-col cols="12" md="3">
                      <div class="credito-box">
                        <div class="credito-label">Usado</div>
                        <div class="credito-value text-orange">
                          {{ fmtMoney(limiteCreditoActual.monto_utilizado) }}
                        </div>
                      </div>
                    </v-col>

                    <v-col cols="12" md="3">
                      <div class="credito-box">
                        <div class="credito-label">Disponible</div>
                        <div class="credito-value text-green">
                          {{ fmtMoney(limiteCreditoActual.monto_disponible) }}
                        </div>
                      </div>
                    </v-col>

                    <v-col cols="12" md="3">
                      <div class="credito-box">
                        <div class="credito-label">Estado</div>
                        <v-chip
                            size="small"
                            label
                            :color="limiteCreditoActual.estado === 'ACTIVO' ? 'success' : 'warning'"
                            variant="tonal"
                            class="font-weight-bold"
                        >
                          {{ limiteCreditoActual.estado ?? "—" }}
                        </v-chip>
                      </div>
                    </v-col>
                  </v-row>

                  <v-progress-linear
                      class="mt-4"
                      :model-value="porcentajeUsado"
                      height="10"
                      rounded
                      color="primary"
                  />

                  <div class="text-caption mt-2 text-medium-emphasis">
                    Este cliente ha utilizado el {{ porcentajeUsado.toFixed(0) }}% de su límite aprobado.
                  </div>
                </template>

                <template v-else>
                  <v-alert
                      type="info"
                      variant="tonal"
                      rounded="lg"
                      icon="mdi-information-outline"
                  >
                    Este cliente aún no tiene un límite de crédito asignado.
                  </v-alert>

                  <v-btn
                      color="primary"
                      variant="flat"
                      rounded="xl"
                      class="mt-3 text-none font-weight-bold"
                      prepend-icon="mdi-plus-circle-outline"
                      @click="$emit('crear-precalificacion')"
                  >
                    Crear precalificación para el cliente
                  </v-btn>
                </template>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-at</v-icon>
                <span class="text-subtitle-2 font-weight-black">Contacto</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="Email" :value="cliente?.email ?? '—'" />
                <KeyVal label="Nacionalidad" :value="cliente?.nacionalidad ?? '—'" />
                <KeyVal label="Sexo" :value="sexoLabel(cliente?.sexo)" />
                <KeyVal label="Estado Civil" :value="cliente?.estado_civil || '—'" />
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-briefcase-outline</v-icon>
                <span class="text-subtitle-2 font-weight-black">Laboral</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="¿Trabaja?" :value="cliente?.is_trabaja === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Salario" :value="cliente?.salario ? fmtMoney(cliente.salario) : 'L 0.00'" />
                <KeyVal label="Lugar de Trabajo" :value="cliente?.empresa_trabaja ?? '—'" />
                <KeyVal label="Tipo de Ingreso" :value="cliente?.tipo_ingresos ?? '—'" />
                <KeyVal label="Frecuencia de Ingreso" :value="cliente?.frecuencia_ingreso ?? '—'" />
                <KeyVal label="¿Contrato Laboral?" :value="cliente?.contrato_laboral === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Tiempo Laborando" :value="cliente?.tiempo_laborando ?? '—'" />
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-home-outline</v-icon>
                <span class="text-subtitle-2 font-weight-black">Hogar</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="¿Casa Propia?" :value="cliente?.is_casa === 1 ? 'Sí' : 'No'" />
                <KeyVal label="Tipo de Vivienda" :value="cliente?.tipo_vivienda ?? '—'" />
                <KeyVal label="Tiempo en la Vivienda" :value="cliente?.tiempo_domicilio ?? '—'" />
                <KeyVal label="Nombre del Cónyuge" :value="cliente?.nombre_conyugue ?? '—'" />
                <KeyVal label="Cant. Hijos" :value="toNum(cliente?.cant_hijos)" />
                <KeyVal label="Cant. Dependientes" :value="toNum(cliente?.cant_dependientes)" />
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card variant="outlined" rounded="xl" class="section-card">
              <v-card-title class="d-flex align-center ga-2">
                <v-icon color="primary">mdi-cash-multiple</v-icon>
                <span class="text-subtitle-2 font-weight-black">Ingresos & Capacidad</span>
              </v-card-title>
              <v-divider />
              <v-card-text class="pt-4">
                <KeyVal label="Otros Ingresos" :value="cliente?.otros_ingresos ?? '—'" />
                <KeyVal
                    label="Total de Otros Ingresos"
                    :value="cliente?.total_otros_ingresos ? fmtMoney(cliente.total_otros_ingresos) : 'L 0.00'"
                />
                <KeyVal
                    label="Capacidad de Pago"
                    :value="cliente?.cuanto_puede_pagar ? fmtMoney(cliente.cuanto_puede_pagar) : 'L 0.00'"
                />

                <v-alert
                    class="mt-4"
                    variant="tonal"
                    type="info"
                    rounded="lg"
                    density="compact"
                    icon="mdi-lightbulb-outline"
                >
                  Estos datos ayudan a evaluar el perfil crediticio y validar información del cliente.
                </v-alert>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-text v-else class="d-flex align-center justify-center">
        <v-card flat width="85%">
          <v-form ref="formRef">
            <v-row dense>
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.nombres"
                    label="Nombres"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('nombres')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.apellidos"
                    label="Apellidos"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('apellidos')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.identidad"
                    label="Identidad"
                    variant="outlined"
                    density="compact"
                    disabled
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.email"
                    label="Correo electrónico"
                    type="email"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('email')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.rtn"
                    label="RTN"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('rtn')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.fecha_nacimiento"
                    label="Fecha de nacimiento"
                    type="date"
                    variant="outlined"
                    density="compact"
                    clearable
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('fecha_nacimiento')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.sexo"
                    label="Sexo"
                    variant="outlined"
                    density="compact"
                    :items="[
                    { title: 'Masculino', value: 1 },
                    { title: 'Femenino', value: 2 },
                    { title: 'Empresa', value: 3 },
                  ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('sexo')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.nacionalidad"
                    label="Nacionalidad"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('nacionalidad')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.salario"
                    label="Salario"
                    type="number"
                    variant="outlined"
                    density="compact"
                    prefix="L"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('salario')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.empresa_trabaja"
                    label="Empresa donde trabaja"
                    variant="outlined"
                    density="compact"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('empresa_trabaja')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.is_trabaja"
                    label="Trabaja"
                    variant="outlined"
                    density="compact"
                    :items="[
                    { title: 'Sí', value: 1 },
                    { title: 'No', value: 0 },
                  ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('is_trabaja')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" md="4">
                <v-select
                    v-model="formEditPerfil.is_casa"
                    label="Tiene casa"
                    variant="outlined"
                    density="compact"
                    :items="[
                    { title: 'Sí', value: 1 },
                    { title: 'No', value: 0 },
                  ]"
                    item-title="title"
                    item-value="value"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('is_casa')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formEditPerfil.rating"
                    label="Rating"
                    type="number"
                    variant="outlined"
                    density="compact"
                    min="0"
                    max="5"
                    step="0.5"
                >
                  <template #append-inner>
                    <v-btn icon size="small" variant="text" color="green" @click="editfield('rating')">
                      <v-icon>mdi-arrow-right</v-icon>
                    </v-btn>
                  </template>
                </v-text-field>
              </v-col>
            </v-row>
          </v-form>
        </v-card>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, ref } from "vue";
import { ClienteType } from "@/types/api/cliente/ClienteType";
import { usePerfil } from "@/composables/ventas/perfiles/usePerfil";
import { useTabsStore } from "@/store/tabs.store";
import { fmtMoney } from "@/helpers/formatters";

const props = defineProps<{
  cliente: ClienteType | null;
}>();

defineEmits<{
  (e: "crear-precalificacion"): void;
}>();

const tabs = useTabsStore();
const vista = ref(1);

const {
  formEditPerfil,
  saveMigrateInfoCliente,
  formatFormEditPerfil,
  onEditfieldPerfil,
} = usePerfil();

const form = formEditPerfil;

const fullName = computed(() => {
  const n = props.cliente?.nombres ?? "";
  const a = props.cliente?.apellidos ?? "";
  const x = `${n} ${a}`.trim();
  return x.length ? x : "—";
});

const limiteCreditoActual = computed(() => {
  return (
      (props.cliente as any)?.limite_credito_actual ??
      (props.cliente as any)?.limiteCreditoActual ??
      null
  );
});

const clienteRating = computed(() => {
  const value = (props.cliente as any)?.rating ?? (props.cliente as any)?.raking ?? 0;
  const n = Number(value);

  if (!Number.isFinite(n)) return 0;
  if (n > 5) return 5;
  if (n < 0) return 0;

  return n;
});

const porcentajeUsado = computed(() => {
  const aprobado = Number(limiteCreditoActual.value?.monto_aprobado ?? 0);
  const usado = Number(limiteCreditoActual.value?.monto_utilizado ?? 0);

  if (!aprobado) return 0;

  return Math.min((usado / aprobado) * 100, 100);
});

const showMigracionWarning = computed(() => {
  const detallesOk = !!props.cliente?.detalles && String(props.cliente.detalles).trim().length > 0;
  const migradoExiste = props.cliente?.migrado !== undefined && props.cliente?.migrado !== null;
  const noMigrado = props.cliente?.migrado === 0 || props.cliente?.migrado === false;

  return detallesOk && migradoExiste && noMigrado;
});

const startMigrateClienteInfo = async () => {
  if (!props.cliente?.id) return;

  const tabId = tabs.activeId;
  await saveMigrateInfoCliente(props.cliente.id, tabId);
};

const editfield = async (field: string) => {
  if (!props.cliente?.id) return;

  const value = (form.value as any)[field];
  const tabId = tabs.activeId;

  await onEditfieldPerfil(
      {
        cliente_id: props.cliente.id,
        field,
        value,
      },
      tabId
  );
};

function sexoLabel(sexo: any) {
  return sexo === 1 ? "Masculino" : sexo === 2 ? "Femenino" : sexo === 3 ? "Empresa" : "—";
}

function toNum(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : "0";
}

function initials(n?: string | null, a?: string | null) {
  const x = (n ?? "").trim();
  const y = (a ?? "").trim();
  const i1 = x ? x[0].toUpperCase() : "";
  const i2 = y ? y[0].toUpperCase() : "";
  return i1 + i2 || "—";
}

onMounted(() => {
  formatFormEditPerfil(props.cliente);
});

const KeyVal = defineComponent({
  name: "KeyVal",
  props: {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  setup(p) {
    return () =>
        h("div", { class: "kv" }, [
          h("div", { class: "kv-label" }, p.label),
          h("div", { class: "kv-value" }, p.value),
        ]);
  },
});
</script>

<style scoped>
.summary-card {
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.chip-soft {
  color: #0f172a;
}

.section-card {
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.section-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(15, 23, 42, 0.08);
}

.credito-card {
  border-color: rgba(0, 169, 214, 0.35);
}

.credito-box {
  background: #f8fbfd;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 16px;
  padding: 14px;
  height: 100%;
}

.credito-label {
  font-size: 12px;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.55);
  margin-bottom: 6px;
}

.credito-value {
  font-size: 18px;
  font-weight: 900;
  color: #263238;
}

.text-green {
  color: #16a34a;
}

.text-orange {
  color: #f97316;
}

.kv {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.1);
}

.kv:last-child {
  border-bottom: none;
}

.kv-label {
  font-size: 0.85rem;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.62);
}

.kv-value {
  font-size: 0.85rem;
  font-weight: 700;
  color: rgba(15, 23, 42, 0.92);
  text-align: right;
  max-width: 60%;
  word-break: break-word;
}

@media (max-width: 600px) {
  .kv {
    flex-direction: column;
    gap: 2px;
  }

  .kv-value {
    text-align: left;
    max-width: 100%;
  }

  .credito-value {
    font-size: 16px;
  }
}
</style>
