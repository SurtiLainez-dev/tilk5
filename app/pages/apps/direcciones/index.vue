<template>
  <v-container fluid class="pa-4">
    <v-card class="rounded-xl elevation-2">
      <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-3 py-4 px-4">
        <div>
          <div class="text-h5 font-weight-bold">Direcciones</div>
          <div class="text-body-2 text-medium-emphasis">
            Catálogo interactivo de direcciones de Honduras
          </div>
        </div>

        <div class="d-flex align-center ga-2 flex-wrap">

        </div>
      </v-card-title>

      <v-divider />

      <v-row class="ma-0">
        <v-col cols="12" class="pa-0">
          <div class="px-4 pt-4">
            <v-tabs
                v-model="tab"
                color="primary"
                density="comfortable"
                show-arrows
            >
              <v-tab value="departamentos">Departamentos</v-tab>
              <v-tab value="municipios">Municipios</v-tab>
              <v-tab value="municipios">Ciudades/Aldea/Caserio</v-tab>
              <v-tab value="municipios">Todas Las Colonias</v-tab>
            </v-tabs>
          </div>

          <v-window v-model="tab" class="pa-4">
            <v-window-item value="departamentos">
              <v-card variant="flat" class="rounded-xl border-thin">
                <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
                  <div>
                    <div class="text-h6 font-weight-bold">Departamentos</div>
                    <div class="text-body-2 text-medium-emphasis">
                      Listado general de departamentos de Honduras
                    </div>
                  </div>

                  <div class="d-flex align-center ga-2 flex-wrap">
                    <v-chip color="primary" variant="tonal">
                      {{ Departamentos.length }} registros
                    </v-chip>
                  </div>
                </v-card-title>

                <v-divider />

                <v-row no-gutters>
                  <v-col cols="4">
                    <v-data-table
                        :headers="departamentosHeaders"
                        :items="Departamentos"
                        item-value="id"
                        @click:row="(e, v) => getDepartamentoFeature(v.item.nombre)"
                        :items-per-page="18"
                        class="elevation-0"
                        density="comfortable"
                    >
                      <template #bottom />
                    </v-data-table>
                  </v-col>

                  <v-divider vertical></v-divider>

                  <v-col
                      cols="8"
                      class="d-flex flex-column align-center justify-center"
                  >
                    <v-card-title class="text-center">
                      Mapa de {{ DepSeleccionado }}
                    </v-card-title>

                    <div class="pa-5 w-100 d-flex justify-center">
                      <div style="width: 600px; max-width: 100%;">
                        <MapaDepartamentos
                            v-if="tab === 'departamentos' && mapDeptoReady"
                            :key="mapDeptoKey"
                            :feature="geoDepartamento"
                        />
                      </div>
                    </div>
                  </v-col>
                </v-row>
              </v-card>
            </v-window-item>

            <v-window-item value="municipios">
              <v-card variant="flat" class="rounded-xl border-thin">
                <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
                  <div>
                    <div class="text-h6 font-weight-bold">{{ titulo }}</div>
                    <div class="text-body-2 text-medium-emphasis">
                      {{ subtitulo }}
                    </div>
                  </div>

                  <div class="d-flex align-center ga-2 flex-wrap">
                    <v-chip color="primary" variant="tonal">
                      {{
                        vistaMunicipios === 'index'
                            ? Municipios.length
                            : vistaMunicipios === 'ciudades'
                                ? CiudadesOnMunicipios.length
                                : ColoniasOnMunicipios.length
                      }} registros
                    </v-chip>
                  </div>
                </v-card-title>

                <v-divider />

                <v-row no-gutters>
                  <v-col cols="4" v-if="vistaMunicipios === 'index'">
                    <v-text-field
                        v-model="search"
                        label="Buscar municipio..."
                        prepend-inner-icon="mdi-magnify"
                        variant="outlined"
                        density="comfortable"
                        clearable
                        class="mb-4"
                    />
                    <v-data-table
                        :headers="MunicipiosHeaders"
                        :items="Municipios"
                        item-value="id"
                        :search="search"
                        @click:row="(e, v) => getMunicipioFeature(v.item.nombre, v.item.departamento_id, v.item.id)"
                        :items-per-page="10"
                        class="elevation-0"
                        density="comfortable"
                    >
                      <template #item.deprtamento_id="{ item }">
                        <v-chip
                            size="small"
                            color="primary"
                            variant="tonal"
                        >
                          {{ selectDepto(item.departamento_id) }}
                        </v-chip>
                      </template>
                    </v-data-table>
                  </v-col>

                  <v-col cols="6" v-if="vistaMunicipios === 'ciudades'">
                    <v-row no-gutters>
                      <v-col class="d-flex justify-center mt-2" cols="2">
                        <v-btn @click="vistaMunicipios = 'index'" density="comfortable" class="text-white" color="orange" icon="mdi-arrow-left"></v-btn>
                      </v-col>
                      <v-col>
                        <v-text-field
                            v-model="searchCiudadesOnMunicipio"
                            label="Buscar ciudad..."
                            prepend-inner-icon="mdi-magnify"
                            variant="outlined"
                            density="comfortable"
                            clearable
                            class="mb-4"
                        />
                      </v-col>
                    </v-row>

                    <v-divider></v-divider>

                    <v-data-table
                        :headers="CiudadesHeaders"
                        :items="CiudadesOnMunicipios"
                        item-value="id"
                        :search="searchCiudadesOnMunicipio"
                        :items-per-page="10"
                        class="elevation-0"
                        density="comfortable"
                    >
                      <template #item.nombres="{ item }">
                        #{{item.id}} - {{item.nombres}}
                      </template>
                      <template #item.id="{ item }">
                        <v-btn
                            text
                            density="comfortable"
                            @click.stop="selectCiudadePin(item)"
                            class="text-white"
                            color="green"
                            icon="mdi-map-marker-plus"
                        ></v-btn>

                        <v-btn
                            density="comfortable"
                            @click.stop="getColoniasOfCiudade(item)"
                            class="text-white ml-1"
                            color="orange"
                            icon="mdi-arrow-right"
                        ></v-btn>
                      </template>
                    </v-data-table>
                  </v-col>

                  <v-col cols="6" v-if="vistaMunicipios === 'colonias'">
                    <v-row no-gutters>
                      <v-col class="d-flex justify-center mt-2" cols="2">
                        <v-btn @click="vistaMunicipios = 'ciudades'" density="comfortable" class="text-white" color="orange" icon="mdi-arrow-left"></v-btn>
                      </v-col>
                      <v-col>
                        <v-text-field
                            v-model="searchCiudadesOnColonia"
                            label="Buscar colonia..."
                            prepend-inner-icon="mdi-magnify"
                            variant="outlined"
                            density="comfortable"
                            clearable
                            class="mb-4"
                        />
                      </v-col>
                    </v-row>

                    <v-divider></v-divider>

                    <v-data-table
                        :headers="ColoniasHeaders"
                        :items="ColoniasOnMunicipios"
                        item-value="id"
                        :search="searchCiudadesOnColonia"
                        :items-per-page="10"
                        class="elevation-0"
                        density="comfortable"
                    >
                      <template #item.nombre="{ item }">
                        <span :class="item.lat && item.lon ? 'text-green' : null">#{{ item.id }} - {{ item.nombre }}</span>
                      </template>

                      <template #item.id="{ item }">
                        <v-btn
                            text
                            density="comfortable"
                            @click.stop="openModalPincolonia(item)"
                            class="text-white"
                            color="green"
                            icon="mdi-map-marker-plus"
                        ></v-btn>
                        <v-btn
                            density="comfortable"
                            class="text-white ml-1"
                            color="orange"
                            icon="mdi-arrow-right"
                        ></v-btn>
                      </template>
                    </v-data-table>
                  </v-col>

                  <v-divider vertical></v-divider>

                  <v-col
                      :cols="vistaMunicipios === 'index' ? 8 : 6"
                      class="d-flex flex-column align-center justify-center"
                  >
                    <v-card-title class="text-center">
                      Mapa de {{ MunSeleccionado }}
                    </v-card-title>

                    <div class="pa-5 w-100 d-flex justify-center">
                      <div style="width: 600px; max-width: 100%;">
                        <MapaDepartamentos
                            v-if="tab === 'municipios' && mapMunicipioReady"
                            :key="mapMunicipioKey"
                            :feature="geoMunicipio"
                            :lugares="vistaMunicipios === 'ciudades' ? CiudadesOnMunicipios : []"
                            :lugar-seleccionado="vistaMunicipios === 'colonias' ? CiudadeSeleccionada : null"
                            :colonias="vistaMunicipios === 'colonias' ? ColoniasOnMunicipios : []"
                            :focus-on-selected-place="vistaMunicipios === 'colonias'"
                        />
                      </div>
                    </div>
                  </v-col>
                </v-row>
              </v-card>
            </v-window-item>
          </v-window>
        </v-col>
      </v-row>
    </v-card>

    <ModalPinCiudad
        v-model="modalPin"
        :lugar="CiudadeSeleccionada"
        :geo-municipio="geoMunicipio"
        @save="guardarPin"
    />

    <ModalPinColonia
        v-model="modalPinCol"
        :colonia="ColoniaSeleccionada"
        :geo-municipio="geoMunicipio"
        :lugar-padre="CiudadeSeleccionada"
        :colonias="ColoniasOnMunicipios"
        @save="guardarPinColonia"
    />
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from "vue"
import { useTilkPestanasStore } from "@/store/tilk.store"
import { useTabsStore } from "@/store/tabs.store"
import MapaDepartamentos from "@/components/mapa/MapaDepartamentos.vue";
import { CiudadeType, DepartamentosType, ColoniaType } from "@apptypes/api/cliente/ClienteType";
import ModalPinCiudad from "@/components/mapa/ModalPinCiudad.vue";
import ModalPinColonia from "@/components/mapa/ModalPinColonia.vue";
import { useDireccionesStore } from "@/store/direcciones.store";

const tilkStore = useTilkPestanasStore();
const tabs = useTabsStore()
const tabId = computed(() => tabs.activeId)

const modalPin = ref(false);
const modalPinCol = ref(false);
const tab = ref("departamentos");
const search = ref("");
const searchCiudadesOnMunicipio = ref("");
const searchCiudadesOnColonia = ref("");
const DepSeleccionado = ref("Honduras");
const MunSeleccionado = ref("Honduras");
const vistaMunicipios = ref<"index"|"ciudades"|"colonias">("index");
const CiudadesOnMunicipios = ref<CiudadeType[] | []>([]);
const ColoniasOnMunicipios = ref<ColoniaType[] | []>([]);
const CiudadeSeleccionada = ref<CiudadeType | null>(null);
const ColoniaSeleccionada = ref<ColoniaType | null>(null)
const titulo = ref("Municipios")
const subtitulo = ref("Listado general de municipios de Honduras")

const departamentosHeaders = [
  { title: "Departamento", key: "nombre" },
]

const MunicipiosHeaders = [
  { title: "Departamento", key: "deprtamento_id" },
  { title: "Municipio", key: "nombre" },
]

const CiudadesHeaders = [
  { title: "Nombre", key: "nombres" },
  { title: "Tipo", key: "tipo" },
  { title: "Acciones", key: "id" },
]

const ColoniasHeaders = [
  { title: "Nombre", key: "nombre" },
  { title: "Acciones", key: "id" },
]

const Ciudades = computed(() => {
  const st = tilkStore.getState(tabId.value, "direcciones");
  return st?.data?.distritos ?? []
})

const Municipios = computed(() => {
  const st = tilkStore.getState(tabId.value, "direcciones");
  return st?.data?.municipios ?? [];
})

const Departamentos = computed(() => {
  const st = tilkStore.getState(tabId.value, "direcciones");
  return st?.data?.departamentos ?? [];
})

const Colonias = computed(() => {
  const st = tilkStore.getState(tabId.value, "direcciones");
  return st?.data?.colonias ?? [];
})

const selectCiudadePin = (ciudade: CiudadeType) => {
  modalPin.value = true;
  CiudadeSeleccionada.value = ciudade
}

onMounted(() => {
  refresh();
})

const refresh = () => {
  tilkStore.fetchData(tabId.value, "direcciones", null);
}

const geoDepartamento = computed(() => {
  const f = FeatureMap.value
  if (!f?.geometry) return null

  return {
    type: "Feature",
    properties: {
      nombre: f?.properties?.NAME_1 ?? null,
      gid: f?.properties?.GID_1 ?? null,
    },
    geometry: f.geometry,
  }
})

const geoMunicipio = computed(() => {
  const f = FeatureMapDep.value
  if (!f?.geometry) return null

  return {
    type: "Feature",
    properties: {
      nombre: f?.properties?.NAME_2 ?? null,
      gid: f?.properties?.GID_2 ?? null,
      departamento: f?.properties?.NAME_1 ?? null,
      departamento_gid: f?.properties?.GID_1 ?? null,
    },
    geometry: f.geometry,
  }
})

const FeatureMap = ref<any>(null)
const FeatureMapDep = ref<any>(null)

const openModalPincolonia = (colonia: ColoniaType) => {
  ColoniaSeleccionada.value = colonia;
  modalPinCol.value = true;
}

const getDepartamentoFeature = async (nombre: string) => {
  DepSeleccionado.value = nombre;

  const res = await fetch("/maps/geo_mapa_departamentos.json")
  const geo = await res.json()

  const nombreBuscado = quitarEspacios(nombre)

  const feature = geo.features.find((f: any) => {
    const nombreFeature = String(f?.properties?.NAME_1 || "")
        .replace(/\s+/g, "")
        .trim()

    return nombreFeature === nombreBuscado
  })

  FeatureMap.value = feature ?? null
  remountMapaDepto()
}

const getMunicipioFeature = async (nombre: string, departamento: string, municipio_id: number) => {
  titulo.value = 'Ciudades/Aldea/Caserios del municipio ' + nombre;
  subtitulo.value = 'Listado general de ciudades/aldeas/caserios del municipio de ' + nombre
  MunSeleccionado.value = nombre;

  const res = await fetch("/maps/geo_mapa_municipios.json")
  const geo = await res.json()
  const nombreBuscado = quitarEspacios(nombre)

  const feature = geo.features.find((f: any) => {
    const nombreFeature = String(f?.properties?.NAME_2 || "")
        .replace(/\s+/g, "")
        .trim()

    return nombreFeature === nombreBuscado
  })

  FeatureMapDep.value = feature ?? null

  const ciudades: CiudadeType[] = Ciudades.value.filter(
      (ciudade: CiudadeType) => ciudade.municipio_id === municipio_id
  );

  CiudadesOnMunicipios.value = ciudades;
  CiudadeSeleccionada.value = null
  ColoniasOnMunicipios.value = []

  vistaMunicipios.value = 'ciudades'
  remountMapaMunicipio()
}

const getColoniasOfCiudade = (ciudade: CiudadeType) => {
  titulo.value = 'Colonias y barrios de ' + ciudade.nombres + '(' + ciudade.tipo + ')';
  subtitulo.value =
      'Listado general de colonias y barrios ' +
      (
          ciudade.tipo === 'Aldea'
              ? 'de la Aldea '
              : ciudade.tipo === 'Ciudad'
                  ? 'de la ciudad de '
                  : 'del caserio '
      ) +
      ciudade.nombres

  CiudadeSeleccionada.value = ciudade;

  const colonias = Colonias.value.filter(
      (colonia: ColoniaType) => colonia.ciudade_id === ciudade.id
  );

  ColoniasOnMunicipios.value = colonias;
  vistaMunicipios.value = 'colonias';
  remountMapaMunicipio()
}

const quitarEspacios = (text: string) => {
  return String(text || "").replace(/\s+/g, "")
}

const selectDepto = (id: number): string => {
  const dep = Departamentos.value.find((d: DepartamentosType) => d.id === id);
  return dep?.nombre ?? '-'
}

const mapDeptoReady = ref(true)
const mapMunicipioReady = ref(true)

const mapDeptoKey = ref(0)
const mapMunicipioKey = ref(0)

const remountMapaDepto = async () => {
  mapDeptoReady.value = false
  await nextTick()
  mapDeptoKey.value++
  mapDeptoReady.value = true
}

const remountMapaMunicipio = async () => {
  mapMunicipioReady.value = false
  await nextTick()
  mapMunicipioKey.value++
  mapMunicipioReady.value = true
}

const guardarPin = (payload: { id: number; lat: number; lon: number }) => {
  useDireccionesStore().savePinMunicipio(payload, tabId.value)
}

const guardarPinColonia = async (payload: { id: number; lat: number; lon: number }) => {
  await useDireccionesStore().savePinColonia(payload, tabId.value);
}

watch(tab, async (val) => {
  await nextTick()

  setTimeout(async () => {
    if (val === 'departamentos') {
      await remountMapaDepto()
    }

    if (val === 'municipios') {
      await remountMapaMunicipio()
    }
  }, 180)
})
</script>

<style scoped>
.border-thin {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.map-box {
  width: 100%;
  height: 500px;
  border-radius: 20px;
  overflow: hidden;
}
</style>
