<template>
  <!-- BOTÓN FLOTANTE -->
  <v-btn
      class="support-fab"
      color="primary"
      icon="mdi-lifebuoy"
      size="large"
      elevation="6"
      @click="openSupport"
  />

  <!-- MODAL -->
  <v-dialog v-model="dialog" fullscreen>
    <v-card>
      <!-- HEADER -->
      <v-toolbar density="comfortable">
        <v-toolbar-title>Ticket de soporte</v-toolbar-title>
        <v-spacer />
        <v-btn icon="mdi-close" @click="dialog = false" />
      </v-toolbar>

      <v-card-text>
        <v-container fluid>
          <v-row>
            <!-- CAPTURA -->
            <v-col cols="12" md="6">
              <div class="text-subtitle-2 mb-2">Captura de pantalla</div>

              <div class="capture-box">
                <v-progress-circular
                    v-if="loading"
                    indeterminate
                    size="32"
                />
                <img
                    v-else-if="screenshot"
                    :src="screenshot"
                    class="capture-img"
                />
                <div v-else class="text-grey">
                  No hay captura aún
                </div>
              </div>

              <v-btn
                  class="mt-3"
                  prepend-icon="mdi-camera"
                  color="primary"
                  variant="flat"
                  @click="takeCapture"
              >
                Tomar captura
              </v-btn>
            </v-col>

            <!-- FORMULARIO -->
            <v-col cols="12" md="6">
              <div class="text-subtitle-2 mb-2">Detalle del problema</div>

              <v-select
                  v-model="tipo"
                  :items="tipos"
                  label="Tipo de ticket"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  class="mb-3"
              />

              <v-text-field
                  v-model="titulo"
                  label="Título"
                  variant="outlined"
                  density="compact"
                  class="mb-3"
              />

              <v-textarea
                  v-model="descripcion"
                  label="Descripción"
                  variant="outlined"
                  auto-grow
                  rows="4"
                  class="mb-4"
              />

              <v-btn
                  color="success"
                  prepend-icon="mdi-send"
                  :disabled="!canSend"
                  @click="sendTicket"
              >
                Enviar ticket
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";

const dialog = ref(false);
const loading = ref(false);
const screenshot = ref<string | null>(null);

const tipo = ref("tilk");
const titulo = ref("");
const descripcion = ref("");

const tipos = [
  { label: "Ticket de soporte del sistema Tilk", value: "tilk" },
  { label: "Soporte de APIs", value: "apis" },
  { label: "Errores del sistema", value: "errores_sistema" },
  { label: "Errores de documentos", value: "errores_documentos" },
  { label: "Soporte de Equipos", value: "equipos" },
];

const canSend = computed(() => {
  return titulo.value.length > 3 && descripcion.value.length > 6;
});

const openSupport = async () => {
  dialog.value = true;
  await takeCapture(); // opcional automático
};

const takeCapture = async () => {
  loading.value = true;
  try {
    const res = await window.tilk.support.capture();
    if (res?.ok) screenshot.value = res.dataUrl;
  } finally {
    loading.value = false;
  }
};

const sendTicket = () => {
  const payload = {
    tipo: tipo.value,
    titulo: titulo.value,
    descripcion: descripcion.value,
    screenshot: screenshot.value,
    fecha: new Date().toISOString(),
  };

  console.log("📨 Ticket soporte:", payload);

  dialog.value = false;
  titulo.value = "";
  descripcion.value = "";
  screenshot.value = null;
};
</script>

<style scoped>
.support-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 9999;
}

.capture-box {
  min-height: 260px;
  border: 1px dashed #ccc;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}

.capture-img {
  width: 100%;
  border-radius: 10px;
}
</style>
