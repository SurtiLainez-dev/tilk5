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
          Actualmente los la biblioteca de documento de este cliente no se ha migrado al nuevo sistema.
          Por favor presiona el botón <b>Migrar</b> para migrar los documentos de este cliente.
        </div>
      </div>

      <div class="d-flex ga-2">
        <v-btn
            color="orange"
            variant="flat"
            rounded="lg"
            class="text-white"
            prepend-icon="mdi-database-import-outline"
            @click="startMigrateDocumentos"
        >
          Migrar
        </v-btn>
      </div>
    </div>
  </v-alert>

  <v-card v-else class="cliente-info-card" rounded="lg" elevation="1">
    <v-card rounded="lg" elevation="1" class="docs-card">
      <!-- Header -->
      <div class="d-flex align-center justify-space-between flex-wrap pa-4 pb-2">
        <div>
          <div class="text-subtitle-1 font-weight-bold">{{vista === 'index' ? 'Documentos' : vista === 'new' ? 'Agregando nuevo documento' : 'Editando'}}</div>
          <div class="text-caption text-medium-emphasis" v-if="vista === 'index'">
            Archivos del perfil (PDF, imágenes y otros)
          </div>
        </div>

        <div class="d-flex align-center ga-2">
          <v-btn-toggle
              v-model="viewMode"
              mandatory
              density="compact"
              rounded="lg"
              class="view-toggle"
          >
            <v-btn @click="vista = 'index'" v-if="vista === 'new'"  value="volver" variant="tonal" class="text-none orange">
              <v-icon start size="18">mdi-arrow-left</v-icon>
              Volver
            </v-btn>
            <v-btn @click="vista = 'new'"  variant="tonal" class="text-none" value="new_doc">
              <v-icon start size="18">mdi-upload</v-icon>
              Cargar Nuevo Documento
            </v-btn>
            <v-btn v-if="vista === 'index'" @click="viewMode = 'list'" value="list" variant="tonal" class="text-none">
              <v-icon start size="18">mdi-view-list</v-icon>
              Lista
            </v-btn>
            <v-btn v-if="vista === 'index'" value="grid" @click="viewMode = 'cuadricula'" variant="tonal" class="text-none">
              <v-icon start size="18">mdi-view-grid</v-icon>
              Cuadrícula
            </v-btn>
          </v-btn-toggle>
        </div>
      </div>

      <v-divider />

      <div v-if="vista === 'index'">
        <div v-if="!documentos?.length" class="pa-10 text-center text-medium-emphasis">
          <v-icon size="42" class="mb-2">mdi-folder-open-outline</v-icon>
          <div class="text-subtitle-2 font-weight-bold">Sin documentos</div>
          <div class="text-caption">Aún no hay archivos asociados a este perfil.</div>
        </div>

        <!-- LIST VIEW -->
        <div v-else-if="viewMode === 'list'" class="pa-4">
          <div class="d-flex flex-column ga-3">
            <v-card
                v-for="doc in documentos"
                :key="doc.id ?? `${doc.cliente_id}-${doc.url}-${doc.detalle}`"
                class="doc-item"
                rounded="lg"
                variant="outlined"
            >
              <div class="d-flex align-center justify-space-between flex-wrap pa-4">
                <div class="d-flex align-center ga-3" style="min-width: 260px">
                  <!-- Icono -->
                  <div class="doc-icon">
                    <v-icon size="26">
                      {{ iconByExt(extOf(doc.url)) }}
                    </v-icon>
                  </div>

                  <!-- Texto -->
                  <div class="min-w-0">
                    <div class="doc-title">
                      {{ doc.detalle || 'Documento sin nombre' }}
                    </div>
                    <div class="doc-sub text-caption text-medium-emphasis">
                      <!--                    {{ fileName(doc.url) || doc.url || '—' }}-->
                    </div>
                  </div>
                </div>

                <!-- Estado -->
                <div class="d-flex align-center ga-3">
                  <v-chip
                      size="small"
                      class="text-none"
                      :color="doc.estado === 1 ? 'success' : 'warning'"
                      variant="tonal"
                      label
                  >
                    <v-icon start size="16">
                      {{ doc.estado === 1 ? 'mdi-check-circle-outline' : 'mdi-alert-circle-outline' }}
                    </v-icon>
                    {{ doc.estado === 1 ? 'Activo' : 'Desactualizado' }}
                  </v-chip>

                  <v-btn icon variant="text" size="small" @click.stop="openDoc(doc)">
                    <v-icon>mdi-eye-outline</v-icon>
                    <v-tooltip activator="parent" location="bottom">
                      Ver documento
                    </v-tooltip>
                  </v-btn>
                </div>
              </div>
            </v-card>
          </div>
        </div>

        <!-- GRID VIEW -->
        <div v-else class="pa-4">
          <v-row dense>
            <v-col
                v-for="doc in documentos"
                :key="doc.id ?? `${doc.cliente_id}-${doc.url}-${doc.detalle}`"
                cols="12"
                sm="6"
                md="4"
                lg="3"
            >
              <v-card
                  class="doc-tile"
                  rounded="lg"
                  @click="openPdf(doc)"
                  elevation="0"
                  variant="outlined"
              >
                <div class="tile-inner">
                  <div class="tile-icon">
                    <v-icon size="50">
                      {{ iconByExt(extOf(doc.url)) }}
                    </v-icon>
                  </div>

                  <div class="tile-title">
                    {{ doc.detalle ||  'Documento sin Nombre' }}
                  </div>

                  <div class="tile-meta text-caption text-medium-emphasis">
                    <v-chip
                        size="x-small"
                        class="text-none"
                        :color="doc.estado === 1 ? 'success' : 'warning'"
                        variant="tonal"
                        label
                    >
                      {{ doc.estado === 1 ? 'Activo' : 'Desactualizado' }}
                    </v-chip>
                  </div>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </div>
      </div>

      <div v-else class="d-flex justify-center">
        <v-card flat title color="transparent" width="40%">
          <v-text-field
              v-model="detalle"
              label="Detalle del documento"
              variant="outlined"
              density="compact"
          >
          </v-text-field>

          <v-file-input
              variant="outlined"
              density="compact"
              v-model="file"
              accept=".pdf,image/*"
              label="Documento"
              show-size
          ></v-file-input>

          <v-btn block class="text-white" color="green" @click="onFormNewFile">Registrar Documento</v-btn>
          <br>
        </v-card>
      </div>

    </v-card>
    <v-divider />

  </v-card>
</div>
</template>

<script lang="ts" setup>
import { useTabsStore } from "@/store/tabs.store";
import type {ClienteType, PerfilDocumentoType} from "@apptypes/api/cliente/ClienteType";
import {computed, ref} from "vue";
import { usePerfil } from "@/composables/ventas/perfiles/usePerfil";
import { useGoInOrNew } from "@/composables/useGoInOrNew";
const { saveMigrateDocCliente, onSubmitNewFile } = usePerfil();
import { useUiStore } from "@/store/ui";
import {newFilePerfilRequest} from "@apptypes/request/PerfilesRequest";

const props = defineProps<{
  cliente: ClienteType | null;
}>();


const file = ref<File | null>(null)
const detalle = ref('')
const tabs = useTabsStore();
const { goInOrNew } = useGoInOrNew();
const vista  = ref<'index' | 'edit' | 'new'>('index');
const viewMode = ref<'list' | 'cuadricula' | 'new_doc' | 'volver'>('cuadricula')
const useUI = useUiStore();
const tabId = tabs.activeId;
const showMigracionWarning = computed(() => {
  const documentosOK = !!props.cliente?.archivos && String(props.cliente.archivos).trim().length > 0;
  const migradoExiste = props.cliente?.migrado_doc !== undefined && props.cliente?.migrado_doc !== null;
  const noMigrado = props.cliente?.migrado_doc === 0 || props.cliente?.migrado_doc === false;
  return documentosOK && migradoExiste && noMigrado;
});
const documentos = computed(()=>{
  return props?.cliente.perfil_documentos ? props?.cliente.perfil_documentos : []
})

const startMigrateDocumentos = async () => {
  if (!props.cliente?.id) return;

  await saveMigrateDocCliente(props.cliente.id, tabId);
};

const iconByExt = (ext?: string): string => {
  if (!ext) return 'mdi-file-outline'

  const e = ext.toLowerCase()
  switch (e) {
    case 'pdf':
      return 'mdi-file-pdf-box'

    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp':
    case 'gif':
    case 'bmp':
    case 'svg':
      return 'mdi-file-image'


    default:
      return 'mdi-file-outline'
  }
}
const extOf = (url?: string): string => {
  if (!url) return ''
  const clean = url.split('?')[0] // quita query params
  return clean.split('.').pop()?.toLowerCase() || ''
}

const openPdf = async (doc:PerfilDocumentoType)=>{
  if (!doc.url)
    useUI.notify("No hay un url en este registro de documento","error");

  const url = await useUI.leerDocumentoS3(doc.url)
  if (url){
    const fullPath = `/apps/pdf/perfiles/${doc.id}?u=${encodeURIComponent(url)}&nombre=${encodeURIComponent(props.cliente.nombres + ' '+props.cliente.apellidos)}&identidad=${encodeURIComponent(props.cliente.identidad)}$detalle=${encodeURIComponent(doc.detalle)}`;

    goInOrNew(null,{
      appKey: 'tilk',
      path: fullPath,
      title: `Pdf ${doc.detalle}`,
      icon: 'mdi-file-pdf-box',
      forceNew: true,
      params: {fileId: doc.id}
    })
  }
}

const onFormNewFile = async () => {
  if (!file.value || !detalle.value)
    return useUI.notify('Tienes que se leccionar un archivo y llenar el detalle del documento','warning')

  const payload:newFilePerfilRequest = {
    id: props.cliente.id,
    detalle: detalle.value,
    identidad: props.cliente.identidad,
    file: file.value
  }
  onSubmitNewFile(tabId, payload)
}
</script>

<style scoped>
.docs-card {
  background: #fff;
}

.view-toggle :deep(.v-btn) {
  text-transform: none;
  font-weight: 700;
}

/* LIST ITEM */
.doc-item {
  transition: 0.14s ease;
  cursor: pointer;
  border-color: rgba(0,0,0,.08);
}
.doc-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0,0,0,.06);
  border-color: rgba(0,0,0,.14);
}

.doc-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: rgba(2, 132, 199, 0.10); /* azul suave */
  display: flex;
  align-items: center;
  justify-content: center;
}

.doc-title {
  font-weight: 800;
  font-size: 14px;
  line-height: 1.2;
  max-width: 460px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.doc-sub {
  max-width: 520px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* GRID TILE */
.doc-tile {
  cursor: pointer;
  border-color: rgba(0,0,0,.08);
  transition: 0.14s ease;
}
.doc-tile:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(0,0,0,.06);
  border-color: rgba(0,0,0,.14);
}

.tile-inner {
  padding: 22px 18px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.tile-icon {
  width: 78px;
  height: 78px;
  border-radius: 18px;
  background: rgba(2, 132, 199, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.tile-title {
  font-weight: 900;
  font-size: 15px;
  line-height: 1.25;
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tile-meta {
  margin-top: 2px;
}

/* responsive feel */
@media (max-width: 600px) {
  .doc-title { max-width: 240px; }
  .doc-sub { max-width: 240px; }
}
</style>

