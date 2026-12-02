<template>
  <v-card  class="cliente-info-card" rounded="md" elevation="1">
    <v-card-title class="d-flex align-center justify-space-between py-4">
      <div class="text-subtitle-1 font-weight-bold">
        {{vista === 1 ? 'Direcciones del Cliente' : vista === 2 && dir ? `Editando ${dir.detalle}` : 'Tokens'}}
      </div>

      <v-btn-group v-if="vista === 1" variant="outlined" divided>
        <v-btn
            color="blue"
            variant="flat"
            rounded="lg"
            @click="vista = 4"
            class="text-none ma-1"
        >
          Ver Mapa
        </v-btn>
        <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            @click="onSubmitDir"
            class="text-none ma-1"
        >
          Agregar
        </v-btn>
      </v-btn-group>

      <v-btn-group
          variant="outlined"
          divided
          v-if="vista === 2"
      >
        <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            @click="useDireccionesStore().loadAllDirecciones()"
            class="text-none text-white ma-1"
        >
          Recargar Direcciones
        </v-btn>
        <v-btn
            color="orange"
            variant="flat"
            rounded="lg"
            @click="vista = 1"
            class="text-none text-white ma-1"
        >
          Vovler
        </v-btn>
      </v-btn-group>

      <v-btn-group
          variant="outlined"
          divided
          v-if="vista === 3"
      >
        <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            :loading="load"
            @click="newToken"
            class="text-none text-white ma-1"
        >
          generar Nuevo Token
        </v-btn>
        <v-btn
            color="orange"
            variant="flat"
            rounded="lg"
            @click="vista = 1"
            class="text-none text-white ma-1"
        >
          Volver
        </v-btn>
      </v-btn-group>

      <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          v-if="vista === 4"
          :loading="load"
          @click="vista = 1"
          class="text-none text-white ma-1"
      >
        Volver
      </v-btn>
    </v-card-title>

    <v-divider />

    <div class="addr-wrap" v-if="vista === 1">

      <v-card v-if="!direcciones.length" variant="outlined" rounded="xl" class="pa-4">
        <div class="d-flex align-center ga-3">
          <v-icon size="28" class="text-medium-emphasis">mdi-map-marker-off</v-icon>

          <div>
            <div class="text-subtitle-1 font-weight-bold">Sin direcciones</div>
            <div class="text-caption text-medium-emphasis">
              Agrega una dirección para generar tokens y ubicar al cliente.
            </div>
          </div>
        </div>
      </v-card>

      <div v-else class="addr-list">
        <v-card
            v-for="(d, i) in direcciones"
            :key="d.id"
            variant="outlined"
            rounded="sm"
            class="addr-card"
        >
                  <v-card-text class="pa-4">
                    <div class="d-flex align-start">
                      <!-- index -->
                      <div class="addr-index">{{ i + 1 }}</div>

                      <v-row>
                        <div class="flex-1 ms-4">
                          <!-- top line -->
                          <div class="d-flex flex-wrap align-center ga-2">
                            <v-chip
                                size="small"
                                label
                                class="font-weight-bold"
                                :color="d.estado === 1 ? 'success' : 'grey'"
                                variant="tonal"
                            >
                              <v-icon start size="16">
                                {{ d.estado === 1 ? "mdi-check-circle" : "mdi-block-helper" }}
                              </v-icon>
                              {{ d.estado === 1 ? "Activa" : "Inactiva" }}
                            </v-chip>

                            <v-chip @click="goEditDireccion(d,'tokens')" size="small" label class="font-weight-bold cursor" color="purple" variant="tonal">
                              <v-icon start size="16">mdi-key</v-icon>
                              {{ (d.tokens?.length ?? 0) }} token{{ (d.tokens?.length ?? 0) === 1 ? "" : "s" }}
                            </v-chip>

                            <v-chip size="small" @click="goEditDireccion(d,'edit')" label class="font-weight-bold cursor" color="orange" variant="tonal">
                              <v-icon start size="16">mdi-pencil</v-icon>
                              Editar
                            </v-chip>
                            <v-chip size="small" @click="" label class="font-weight-bold cursor" color="blue" variant="tonal">
                              <v-icon start size="16">mdi-map</v-icon>
                              Ver en el mapa
                            </v-chip>
                            <v-chip size="small" @click="" label class="font-weight-bold cursor" color="pink" variant="tonal">
                              <v-icon start size="16">mdi-map</v-icon>
                              Ver en google maps
                            </v-chip>
                          </div>

                          <!-- meta -->
                          <div class="addr-meta mt-2">
                            <div class="addr-line">
                              <span class="addr-k">*Departamento:</span>
                              <span class="addr-v">{{ d?.colonia?.ciudade?.municipio.departamento.nombre ?? "—" }}</span>
                              <span class="addr-k">*Municipio:</span>
                              <span class="addr-v">{{ d?.colonia?.ciudade?.municipio.nombre ?? "—" }}</span>
                              <span class="addr-k">*Ciudad/Caserio/Aldea:</span>
                              <span class="addr-v">{{ d?.colonia?.ciudade?.nombres ?? "—" }}</span>
                              <span class="addr-k">*Colonia:</span>
                              <span class="addr-v">{{ d?.colonia?.nombre ?? "—" }}</span>
                            </div>
                          </div>

                          <!-- detalle -->
                          <div class="addr-detail mt-3">
                            {{ d.detalle || "Sin detalle" }}
                          </div>

                          <!-- coords -->
                          <div v-if="d.lat || d.lon" class="d-flex align-center ga-2 mt-3">
                            <v-icon size="18" class="text-medium-emphasis">mdi-crosshairs-gps</v-icon>
                            <span class="text-caption text-medium-emphasis">
                            {{ d.lat ?? "—" }}, {{ d.lon ?? "—" }}
                          </span>

                            <!--                          <v-btn icon size="small" variant="text" @click="copyCoords(d)">-->
                            <!--                            <v-icon size="18">mdi-content-copy</v-icon>-->
                            <!--                            <v-tooltip activator="parent" location="bottom">Copiar coordenadas</v-tooltip>-->
                            <!--                          </v-btn>-->

                            <v-btn icon size="small" variant="text" @click="$emit('openMapTo', d)">
                              <v-icon size="18">mdi-map</v-icon>
                              <v-tooltip activator="parent" location="bottom">Abrir mapa</v-tooltip>
                            </v-btn>
                          </div>
                        </div>
                      </v-row>
                    </div>
                  </v-card-text>

          <v-divider />
        </v-card>
      </div>
    </div>

    <div v-else-if="vista === 2" class="d-flex justify-center">
      <v-card flat title width="40%">
        <v-alert
            v-if="alertaDirecciones"
            type="warning"
            variant="tonal"
            rounded="lg"
            class="mb-4"
            icon="mdi-database-alert-outline"
        >
          <div class="d-flex align-start justify-space-between ga-3 flex-wrap">
            <div style="min-width: 260px">
              <div class="text-subtitle-2 font-weight-bold">
                Direcciones no cargadas
              </div>
              <div class="text-body-2">
                Actualmente no se cargado la información de Departamentos, Municipios, Distriros o Colonias. Por favor
                presione cargar Direcciones para poder editar esta dirección.
              </div>
            </div>

            <div class="d-flex ga-2">
              <v-btn
                  color="warning"
                  variant="flat"
                  rounded="lg"
                  prepend-icon="mdi-database-import-outline"
                  @click="useDireccionesStore().loadAllDirecciones()"
              >
                Cargar Direcciones
              </v-btn>
            </div>
          </div>
        </v-alert>
        <v-autocomplete
            v-model="formEditDir.departamento_id"
            label="Departamento"
            variant="outlined"
            density="compact"
            @update:modelValue="onChangeDir('depto')"

            :items="departamentos"
            item-title="nombre"
            item-value="id"
        >
        </v-autocomplete>
        <v-autocomplete
            v-model="formEditDir.municipio_id"
            label="Municipio"
            variant="outlined"
            @update:modelValue="onChangeDir('municipio')"
            density="compact"
            :items="municipios"
            item-title="nombre"
            item-value="id"
        >
        </v-autocomplete>
        <v-autocomplete
            v-model="formEditDir.ciudade_id"
            label="Ciudad/Aldea/Caserio"
            variant="outlined"
            density="compact"
            @update:modelValue="onChangeDir('distrito')"
            :items="distritos"
            item-title="nombres"
            item-value="id"
        >
        </v-autocomplete>
        <v-autocomplete
            v-model="formEditDir.colonia_id"
            label="Colonia"
            variant="outlined"
            density="compact"
            :items="colonias"
            item-title="nombre"
            item-value="id"
        >
        </v-autocomplete>
        <v-textarea
            v-model="formEditDir.detalle"
            label="Detalle"
            variant="outlined"
            density="compact"
            rows="2"
            auto-grow
            clearable
        >
        </v-textarea>

        <v-btn @click="onSubmitEditDireccion" v-if="formEditDir.id" :loading="load" block color="green" class="text-white">Registrar Edición</v-btn>
        <v-btn @click="onSubmitNewDir" v-else :loading="load" block color="green" class="text-white">Registrar</v-btn>
        <br>
        <br>
      </v-card>
    </div>

    <div v-else-if="vista === 3">
      <v-card variant="outlined" class="token-card">
        <!-- Header -->
        <v-card-title class="d-flex align-center justify-space-between">
          <div class="d-flex align-center ga-2">
            <v-icon color="primary">mdi-key</v-icon>
            <span class="text-subtitle-1 font-weight-black">Tokens de: {{dir.detalle}}</span>
          </div>

          <v-chip size="small" label color="primary" variant="tonal" class="font-weight-bold">
            {{ dir.tokens.length }} token{{ dir.tokens.length === 1 ? "" : "s" }}
          </v-chip>
        </v-card-title>

        <v-divider />

        <!-- Empty -->
        <v-card-text v-if="!dir.tokens.length" class="py-6 text-center text-medium-emphasis">
          <v-icon size="28" class="mb-2">mdi-key-off</v-icon>
          <div class="text-subtitle-2 font-weight-bold">Sin tokens</div>
          <div class="text-caption">Aún no se han generado tokens para esta dirección.</div>
        </v-card-text>

        <v-list v-else density="compact" class="py-0">
          <v-list-item
              v-for="t in dir.tokens"
              :key="t.id"
              class="token-item"
          >

            <v-list-item-title class="d-flex flex-wrap align-center ga-2">
              <span class="token-mono">{{ t.token }}</span>
              <v-btn v-if="sePuedeCompartir(t)"
                  size="small" variant="tonal" color="primary" prepend-icon="mdi-content-copy"
                  @click="mostrarEnlace(t.token)">
                Copiar enlace
              </v-btn>

              <v-chip
                  size="x-small"
                  label
                  :color="t.used_at ? 'success' : 'grey'"
                  variant="tonal"
                  class="font-weight-bold"
              >
                <v-icon start size="14">
                  {{ t.used_at ? "mdi-check-circle" : "mdi-clock-outline" }}
                </v-icon>
                {{ t.used_at ? "Usado" : "No usado" }}
              </v-chip>
              <v-chip
                  size="x-small"
                  label
                  :color="t.estado === 1 ? 'primary' : 'grey'"
                  variant="tonal"
                  class="font-weight-bold"
              >
                <v-icon start size="14">
                  {{ t.estado === 1 ? "mdi-shield-check" : "mdi-shield-off" }}
                </v-icon>
                {{ t.estado === 1 ? "Activo" : "Inactivo" }}
              </v-chip>

              <v-chip
                  v-if="t.etiqueta && String(t.etiqueta).trim() !== '-'"
                  size="x-small"
                  label
                  color="purple"
                  variant="tonal"
                  class="font-weight-bold"
              >
                <v-icon start size="14">mdi-tag-outline</v-icon>
                {{ t.etiqueta }}
              </v-chip>
            </v-list-item-title>

            <v-list-item-subtitle class="d-flex flex-wrap align-center ga-4 mt-1">
              <span class="text-caption text-medium-emphasis">
                <v-icon size="14" class="me-1">mdi-calendar</v-icon>
                  Creado: {{ formatFechaHoraDB(t.created_at) }}
              </span>

              <span class="text-caption text-medium-emphasis">
                <v-icon size="14" class="me-1">mdi-timer-sand</v-icon>
                  Expira: {{ formatFechaHoraDB(t.expires_at) }}
              </span>

              <span class="text-caption text-medium-emphasis">
                <v-icon size="14" class="me-1">mdi-crosshairs-gps</v-icon>
                  {{ coordText(t) }}
              </span>

              <v-btn
                  icon
                  size="small"
                  color="green"
                  v-if="t.used_at"
                  variant="text"
              >
                <v-icon>mdi-map-marker</v-icon>
                <v-tooltip activator="parent" location="bottom">
                  Abrir en mapa local
                </v-tooltip>
              </v-btn>

              <v-btn
                  v-if="t.used_at"
                  icon
                  color="pink"
                  size="small"
                  @click="openGoogleMaps(t)"
                  variant="text"
              >
                <v-icon>mdi-google-maps</v-icon>
                <v-tooltip activator="parent" location="bottom">
                  Abrir en Google Maps
                </v-tooltip>
              </v-btn>
            </v-list-item-subtitle>

          </v-list-item>
        </v-list>
      </v-card>
    </div>

    <div v-else-if="vista === 4">
      <MapaUbicaciones :pines="pinesActivos"/>
    </div>
  </v-card>
  <v-dialog v-model="dialogoEnlace" max-width="600">
    <v-card title="Enlace para compartir ubicación">
      <v-card-text>
        <label for="enlace-captura" class="d-block mb-2">Envía este enlace al cliente.</label>
        <input id="enlace-captura" ref="campoEnlace" :value="enlaceCaptura" readonly
            class="w-100 pa-3 border rounded" @focus="seleccionarEnlace">
        <v-alert v-if="estadoCopia" :type="estadoCopia === 'copiado' ? 'success' : 'warning'"
            variant="tonal" density="compact" class="mt-3">
          {{ estadoCopia === 'copiado' ? 'Enlace copiado. Ya puedes pegarlo donde lo necesites.' : 'El navegador bloqueó la copia automática. El enlace está seleccionado para copiarlo manualmente.' }}
        </v-alert>
      </v-card-text>
      <v-card-actions>
        <v-btn variant="text" @click="dialogoEnlace = false">Cerrar</v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" prepend-icon="mdi-content-copy" :loading="copiandoEnlace" @click="copiarEnlace">
          {{ estadoCopia === 'copiado' ? 'Copiar de nuevo' : 'Copiar enlace' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import MapaUbicaciones from "@/components/mapa/MapaUbicaciones.vue";
import type {DireccionClienteType, ClienteType} from "@/types/api/cliente/ClienteType";
import {computed, ref, onMounted} from "vue";
import {usePerfil} from "@/composables/ventas/perfiles/usePerfil";
import {useDireccionesStore} from "@/store/direcciones.store";
import type {CiudadeType, ColoniaType, MunicipioType, TokenDireccionesType} from "@apptypes/api/cliente/ClienteType";
import type {EditDireccionClienteRequest} from "@apptypes/request/DireccionesRequest";
import { useTabsStore } from "@/store/tabs.store";
import {useUiStore} from "@/store/ui";
import {formatFechaHoraDB} from "@/helpers/formatters";
import { copiarTexto } from '~/utils/copiarTexto'

const props = defineProps<{
  perfil: ClienteType
}>();
const emit = defineEmits<{ actualizar: [] }>()
const tabs = useTabsStore();
const vista = ref(1);
const direccionSeleccionada = ref<DireccionClienteType | null>(null)
const direcciones =  computed(():DireccionClienteType[]=>{
  return props.perfil?.direccion_clientes ? props.perfil?.direccion_clientes : [];
})
const dir = computed(() => direcciones.value.find(d => d.id === direccionSeleccionada.value?.id) ?? direccionSeleccionada.value)
const dialogoEnlace = ref(false)
const enlaceCaptura = ref('')
const campoEnlace = ref<HTMLInputElement | null>(null)
const estadoCopia = ref<'copiado' | 'manual' | ''>('')
const copiandoEnlace = ref(false)

function sePuedeCompartir(token: TokenDireccionesType) {
  if (Number(token.used_at) !== 0 || Number(token.estado) !== 1) return false
  const vence = token.expires_at ?? token.expires
  if (!vence) return true
  const fecha = vence.replace(' ', 'T')
  const conZona = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(fecha) ? fecha : fecha + '-06:00'
  const instante = Date.parse(conZona)
  return !Number.isFinite(instante) || instante > Date.now()
}

function mostrarEnlace(token: string) {
  enlaceCaptura.value = 'https://surtilainez.com/utilidades/ubicacion/' + encodeURIComponent(token)
  estadoCopia.value = ''
  dialogoEnlace.value = true
}

function seleccionarEnlace() {
  campoEnlace.value?.select()
}

async function copiarEnlace() {
  if (!campoEnlace.value || copiandoEnlace.value) return
  copiandoEnlace.value = true
  try {
    estadoCopia.value = await copiarTexto(campoEnlace.value) ? 'copiado' : 'manual'
    if (estadoCopia.value === 'manual') seleccionarEnlace()
  } finally {
    copiandoEnlace.value = false
  }
}

const departamentos = computed(()=>{
  return useDireccionesStore().departamentos ? useDireccionesStore().departamentos : [];
})
const municipios = computed(()=>{
  return useDireccionesStore().municipios? useDireccionesStore().municipios.filter((m:MunicipioType)=>m.departamento_id === formEditDir.value.departamento_id) : [];
})
const distritos = computed(()=>{
  return useDireccionesStore().distritos ? useDireccionesStore().distritos.filter((d:CiudadeType)=>d.municipio_id === formEditDir.value.municipio_id) : [];
})
const colonias = computed(()=>{
  return useDireccionesStore().colonias ? useDireccionesStore().colonias.filter((c:ColoniaType)=>c.ciudade_id === formEditDir.value.ciudade_id) : [];
})

const alertaDirecciones = computed(()=>{
  return useDireccionesStore().departamentos.length === 0 || useDireccionesStore().municipios.length === 0
      || useDireccionesStore().distritos.length === 0 || useDireccionesStore().colonias.length === 0;
})
const {formEditDireccion, formEditDir, loadPost, onEditDireccion, clearFormDireccion,
  onNewTokenDireccion, buildPinesActivos, pinesActivos, onSubmitNerDireccion} = usePerfil();
const load = computed(()=>{
  return loadPost.value
})
onMounted(()=>{
  buildPinesActivos(direcciones.value)
})
const goEditDireccion = (direccion:DireccionClienteType, typeGo: 'edit' | 'tokens') => {
  direccionSeleccionada.value = direccion;
  switch (typeGo) {
    case "edit":
      formEditDireccion(direccion);
      vista.value = 2;
      return;
    case "tokens":
      vista.value = 3;
      return;
  }
}
const onChangeDir = (field:'depto'|'municipio'|'distrito')=>{
  switch (field) {
    case "depto":
      formEditDir.value.municipio_id = 0;
      formEditDir.value.ciudade_id   = 0;
      formEditDir.value.colonia_id   = 0;
      return;
    case "municipio":
      formEditDir.value.ciudade_id   = 0;
      formEditDir.value.colonia_id   = 0;
      return;
    case "distrito":
      formEditDir.value.colonia_id   = 0;
      return;
  }
}

const onSubmitEditDireccion = async ()=>{
  if (formEditDir.value.colonia_id === 0)
    useUiStore().notify("No se puede  registrar porque no hay colonia seleccionada","warning");
  else{
    const payload:EditDireccionClienteRequest = {
      colonia_id: formEditDir.value.colonia_id,
      detalle:    formEditDir.value.detalle
    }
    const tabId = tabs.activeId;
    await onEditDireccion(formEditDir.value.id, tabId, payload, props.perfil.id)
    vista.value = 1;
  }
}

const  coordText = (t: TokenDireccionesType) => {
  const lat = toNum(t.lat);
  const lon = toNum(t.lon);
  if (lat === null || lon === null) return "—";
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
}

const toNum = (v: any): number | null=> {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const openGoogleMaps = (t: TokenDireccionesType) =>{
  if (!t.lat || !t.lon) return;

  const url = `https://www.google.com/maps?q=${t.lat},${t.lon}`;

  window.tilkDB.openExternal(url);
}
const newToken = async ()=>{
  if (!dir.value || load.value) return;
  if (await onNewTokenDireccion(dir.value.id)) emit('actualizar');
}

const onSubmitDir = async () =>{
  clearFormDireccion();
  vista.value = 2;
}
const onSubmitNewDir = async () => {
  if (formEditDir.value.colonia_id === 0)
    useUiStore().notify("No se puede  registrar porque no hay colonia seleccionada","warning");
  else{
    const tabId = tabs.activeId;
    await onSubmitNerDireccion(props.perfil.id, tabId)
    vista.value = 1;
  }
}
</script>


<style scoped>
.addr-wrap{
  display:flex;
  flex-direction:column;
  gap:12px;
}

.addr-head{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:12px;
}

.addr-title{
  font-size:18px;
  font-weight:900;
  letter-spacing:.2px;
}

.addr-sub{
  font-size:12px;
  opacity:.72;
  margin-top:2px;
}

.addr-list{
  display:flex;
  flex-direction:column;
  gap:12px;
}

.addr-card{
  overflow:hidden;
}

.addr-index{
  width:34px;
  height:34px;
  border-radius:12px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:900;
  background: rgba(25, 118, 210, .12);
  color: rgb(25, 118, 210);
  flex: 0 0 auto;
}

.addr-main{
  font-size:16px;
  font-weight:900;
  line-height:1.2;
}

.addr-meta{
  display:flex;
  flex-direction:column;
  gap:4px;
}

.addr-line{
  display:flex;
  gap:8px;
  flex-wrap:wrap;
  font-size:13px;
}

.addr-k{
  font-weight:800;
  opacity:.7;
}

.addr-v{
  font-weight:800;
  opacity:.92;
}

.addr-detail{
  border-left:3px solid rgba(0,0,0,.08);
  padding-left:10px;
  font-size:12px;
  letter-spacing: .35px;
  text-transform:uppercase;
  opacity:.78;
  line-height:1.35;
}

.addr-actions{
  display:flex;
  align-items:center;
  gap:8px;
  flex: 0 0 auto;
}
.cursor{
  cursor: pointer;
}
</style>
