<template>
  <v-container fluid class="pa-4">
    <v-card rounded="lg" elevation="1">
      <!-- PDF VIEW -->
      <div class="pa-4">
        <div v-if="!signedUrl" class="pa-10 text-center text-medium-emphasis">
          <v-icon size="40" class="mb-2">mdi-file-alert-outline</v-icon>
          <div class="text-subtitle-2 font-weight-bold">Sin URL firmada</div>
          <div class="text-caption">No se envió la URL del PDF para previsualización.</div>
        </div>

        <!-- Tu visor PDF.js -->
        <PdfViewer v-else :url="signedUrl" />
      </div>
    </v-card>

    <!-- (Opcional) tu dialog de editar va aquí -->
    <!-- dlg, form, etc -->
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import PdfViewer from "@/components/tilk/PdfViewer.vue";

type DocType = {
  id: number;
  url: string;
  detalle: string;
  estado: 0 | 1;
};

const route = useRoute();
const doc = ref<DocType | null>(null);

const dlg = ref(false);
const saving = ref(false);
const formOk = ref(true);
const formRef = ref();

const form = ref<{ detalle: string; estado: 0 | 1 }>({
  detalle: "",
  estado: 1,
});

const nombre = route.query.nombre as string | undefined;
const identidad = route.query.identidad as string | undefined;
const signedUrl = route.query.u as string | undefined;
const detalle = route.query.detalle as string | undefined;

const loadDoc = async () => {
  const id = Number(route.params.id);
  if (!id) return;

  // ⚠️ aquí haces tu GET real por id:
  // const { data } = await api.get(`/perfil-documento/${id}`)
  // doc.value = data.data

  // demo
  doc.value = { id, url: "", detalle: "Documento", estado: 1 };
};

const openEdit = () => {
  if (!doc.value) return;
  form.value.detalle = doc.value.detalle ?? "";
  form.value.estado = (doc.value.estado ?? 1) as 0 | 1;
  dlg.value = true;
};

function fileName(url?: string) {
  if (!url) return "—";
  const clean = String(url).split("?")[0];
  return clean.split("/").pop() || clean;
}

// onMounted(loadDoc);
</script>

<style scoped>
.min-w-0 {
  min-width: 0;
}
</style>
