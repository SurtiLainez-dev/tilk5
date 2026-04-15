<template>
  <div>
    <v-card class="cliente-info-card" rounded="lg" elevation="1">
      <v-card rounded="lg" elevation="1" class="docs-card">
        <div class="d-flex align-center justify-space-between flex-wrap pa-4 pb-2">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Registro de Actualizaciones</div>
          </div>

          <div class="d-flex align-center ga-2">
            <v-btn-toggle
                v-model="viewMode"
                mandatory
                density="compact"
                rounded="lg"
                class="view-toggle"
            >
              <v-btn value="new" v-if="vista === 'new'" @click="vista = 'index'" variant="tonal" class="text-none">
                <v-icon start size="18">mdi-arrow-left</v-icon>
                Volver
              </v-btn>
              <v-btn v-if="vista === 'index'" variant="tonal" value="token" class="text-none">
                Compartir por url
              </v-btn>
              <v-btn v-if="vista === 'index'" value="pdf" @click="solicitarClave"  variant="tonal" class="text-none">
                <v-icon start size="18">mdi-file-pdf-box</v-icon>
                Generar Pdf
              </v-btn>
              <v-btn value="new" v-if="vista === 'index'" @click="vista = 'new'" variant="tonal" class="text-none">
                <v-icon start size="18">mdi-plus</v-icon>
                Agregar Registro
              </v-btn>
            </v-btn-toggle>
          </div>
        </div>

        <div v-if="vista === 'new'" class="d-flex justify-center">
          <v-card flat title color="transparent" width="40%">
            <v-select
                v-model="tipo"
                label="Tipo de Uso"
                variant="outlined"
                density="compact"
                :items="['SDC','Finiquito','SDC Aval','Cobros','Otro']"
                item-title="title"
                item-value="value"
            >
            </v-select>

            <v-textarea
                v-model="detalle"
                label="Detalle"
                variant="outlined"
                density="compact"
                rows="2"
                auto-grow
                clearable
            >
            </v-textarea>

            <v-file-input
                variant="outlined"
                density="compact"
                v-model="file"
                accept=".pdf,image/*"
                label="Documento"
                show-size
            ></v-file-input>

            <v-btn block class="text-white" color="green" @click="onSubmitRegistro">Registrar</v-btn>
            <br>
          </v-card>
        </div>

        <div v-else>

          <v-data-table
              :headers="headers"
              :items="Registros"
              :items-per-page="10"
              density="compact"
              class="text-body-2"
          >

            <template #item.doc="{ item }">
              <div class="d-flex justify-center">
                <template v-if="item.url_doc">
                  <!-- etiqueta (chip) -->
                  <v-chip
                      size="small"
                      color="primary"
                      variant="tonal"
                      class="cursor-pointer"
                      @click="openPdf(item)"
                  >
                    <v-icon start size="16">mdi-file-document-outline</v-icon>
                    Ver documento
                  </v-chip>
                </template>
                <template v-else>
                  <span class="text-medium-emphasis">Sin documento</span>
                </template>
              </div>
            </template>

            <template #no-data>
              <div class="pa-6 text-center text-medium-emphasis">
                No hay registros disponibles
              </div>
            </template>
          </v-data-table>

          <v-card-title class="d-flex align-center justify-space-between">
            <v-chip v-if="Registros?.length" size="small" variant="tonal">
              {{ Registros.length }} registro(s)
            </v-chip>
          </v-card-title>
        </div>
      </v-card>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import type {
  ClienteType,
  PerfilDocumentoType,
  RegistroActualizacionesPerfilType
} from "@apptypes/api/cliente/ClienteType";
import {ref} from "vue";
import {useUiStore} from "@/store/ui";
import { DocumentosRoutes} from "@apptypes/routes/documentos";
import type {documentosReqType} from "@apptypes/routes/documentos";
import {useAuthStore} from "@/store/auth.store";
import { useGoInOrNew } from "@/composables/useGoInOrNew";
import type { newRegistroPerfilequest} from "@apptypes/request/PerfilesRequest";
import {usePerfil} from "@/composables/ventas/perfiles/usePerfil";
import {useTabsStore} from "@/store/tabs.store";

const props = defineProps<{
  cliente: ClienteType | null;
}>();
const viewMode = ref<'token' | 'pdf' | 'new'>(null);
const vista    = ref<'index' | 'new'>('index');
const file     = ref<File | null>(null);
const detalle  = ref<string | null>(null);
const tipo  = ref<string | null>(null);
const {solicitarTokenDocumento, notify, leerDocumentoS3} = useUiStore();
const {goInOrNew} = useGoInOrNew();
const { $api } = useNuxtApp()
const {onSubmitNewRegistro} = usePerfil()
const tabs = useTabsStore();
const tabId = tabs.activeId;
const headers = [
  { title: "Comentario", key: "comentario", sortable: false },
  { title: "Forma actualizado", key: "forma_actualizado", sortable: false, width: 180 },
  { title: "Documento", key: "doc", sortable: false, align: "center", width: 180 },
] as const

const Registros = computed(()=>{
  return props.cliente.registro_actualizaciones_perfils ? props.cliente.registro_actualizaciones_perfils : [];
})
const solicitarClave = async ()=>{
  const token = await solicitarTokenDocumento()
  const payload:documentosReqType = {
    usuario: useAuthStore().usuario,
    token: token
  }
  const fullPath = $api.defaults.baseURL+DocumentosRoutes.pdf_documento_actualizacion_datos_perfil(payload, props.cliente.identidad);

  goInOrNew(null,{
    appKey: 'tilk',
    path: '/apps/pdf/'+token,
    title: `Actualizacion de datos ${props.cliente.nombres} ${props.cliente.apellidos}`,
    icon: 'mdi-file-pdf-box',
    forceNew: true,
    params: {fileId: fullPath}
  })
}

const onSubmitRegistro = () => {
  if (!file.value || !detalle.value || !tipo.value)
    notify("Tienes que agregar un documento, detalle y tipo de uso", "warning");

  const payload:newRegistroPerfilequest = {
    cliente_id: props.cliente.id,
    comentario: tipo.value +' - '+detalle.value,
    file: file.value,
    identidad: props.cliente.identidad
  }

  onSubmitNewRegistro(tabId, payload);
}


const openPdf = async (doc:RegistroActualizacionesPerfilType)=>{
  if (!doc.url_doc)
    notify("No hay un url en este registro de documento","error");

  const url = await leerDocumentoS3(doc.url_doc)
  if (url){
    const fullPath = `/apps/pdf/perfiles/${doc.id}?u=${encodeURIComponent(url)}&nombre=${encodeURIComponent(props.cliente.nombres + ' '+props.cliente.apellidos)}&identidad=${encodeURIComponent(props.cliente.identidad)}$detalle=${encodeURIComponent(doc.comentario)}`;

    goInOrNew(null,{
      appKey: 'tilk',
      path: fullPath,
      title: `Pdf Registro ${doc.comentario}`,
      icon: 'mdi-file-pdf-box',
      forceNew: true,
      params: {fileId: doc.id}
    })
  }
}
</script>

<style scoped>

</style>
