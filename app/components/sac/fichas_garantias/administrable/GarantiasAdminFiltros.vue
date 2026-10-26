<script setup lang="ts">
import { computed, ref } from 'vue'

export interface OpcionFiltro {
  id?: number
  nombre?: string
  modelo?: string
  proveedor_id?: number
  marca_id?: number
}

export interface FiltrosSeleccionados {
  sucursales: number[]
  proveedores: number[]
  marcas: number[]
  modelos: string[],
  estados: string[]
}

const props = withDefaults(defineProps<{
  sucursales: OpcionFiltro[]
  proveedores: OpcionFiltro[]
  marcas: OpcionFiltro[]
  modelos: OpcionFiltro[]
  cargando?: boolean
}>(), {
  cargando: false
})

const emit = defineEmits<{
  aplicar: [filtros: FiltrosSeleccionados]
}>()

const seleccion = ref<FiltrosSeleccionados>({
  sucursales: [],
  proveedores: [],
  marcas: [],
  modelos: [],
  estados: []
})

const busquedas = ref({
  sucursales: '',
  proveedores: '',
  marcas: '',
  modelos: '',
  estados: ''
})

const menus = ref({
  sucursales: false,
  proveedores: false,
  marcas: false,
  modelos: false,
  estados: false
})

const grupos = [
  { key: 'sucursales', titulo: 'Sucursales', icono: 'mdi-store' },
  { key: 'proveedores', titulo: 'Proveedores', icono: 'mdi-truck' },
  { key: 'marcas', titulo: 'Marcas', icono: 'mdi-tag' },
  { key: 'modelos', titulo: 'Modelos', icono: 'mdi-package-variant' },
  { key: 'estados', titulo: 'Estados', icono: 'mdi-list-status' }
] as const

type Grupo = typeof grupos[number]['key']

function nombreOpcion(item: OpcionFiltro, grupo: Grupo) {
  return String(
      grupo === 'modelos'
          ? item.modelo ?? ''
          : item.nombre ?? ''
  )
}


function valorOpcion(item: OpcionFiltro, grupo: Grupo) {
  if (grupo === 'modelos') {
    return String(item.modelo ?? '')
  }

  if (grupo === 'estados') {
    return String(item.nombre ?? '')
  }

  return Number(item.id)
}

const opciones = computed<Record<Grupo, OpcionFiltro[]>>(() => ({
  sucursales: props.sucursales,
  proveedores: props.proveedores,

  marcas: props.marcas.filter(item =>
      seleccion.value.proveedores.length === 0 ||
      seleccion.value.proveedores.includes(Number(item.proveedor_id))
  ),

  modelos: props.modelos.filter(item =>
      seleccion.value.marcas.length === 0 ||
      seleccion.value.marcas.includes(Number(item.marca_id))
  ),

  estados: [
    { nombre: 'Pendiente' },
    { nombre: 'Recibido' },
    { nombre: 'Procesando' },
    { nombre: 'Cerrado' }
  ]
}))

function opcionesFiltradas(grupo: Grupo) {
  const texto = busquedas.value[grupo].trim().toLowerCase()

  return opciones.value[grupo].filter(item =>
      nombreOpcion(item, grupo).toLowerCase().includes(texto)
  )
}

function estaSeleccionado(grupo: Grupo, valor: number | string) {
  return (seleccion.value[grupo] as (number | string)[])
      .includes(valor)
}

function asignarSeleccion(
    grupo: Grupo,
    valores: (number | string)[]
) {
  if (grupo === 'estados') {
    seleccion.value.estados = valores.map(String)
  } else if (grupo === 'modelos') {
    seleccion.value.modelos = valores.map(String)
  } else if (grupo === 'sucursales') {
    seleccion.value.sucursales = valores.map(Number)
  } else if (grupo === 'proveedores') {
    seleccion.value.proveedores = valores.map(Number)
    seleccion.value.marcas = []
    seleccion.value.modelos = []
  } else {
    seleccion.value.marcas = valores.map(Number)
    seleccion.value.modelos = []
  }
}

function alternar(grupo: Grupo, valor: number | string) {
  const actual = seleccion.value[grupo] as (number | string)[]

  const siguiente = actual.includes(valor)
      ? actual.filter(item => item !== valor)
      : [...actual, valor]

  asignarSeleccion(grupo, siguiente)
}

function seleccionarTodos(grupo: Grupo) {
  const valores = opcionesFiltradas(grupo).map(item =>
      valorOpcion(item, grupo)
  )

  const actual = seleccion.value[grupo] as (number | string)[]

  asignarSeleccion(grupo, [
    ...new Set([...actual, ...valores])
  ])
}

function limpiarGrupo(grupo: Grupo) {
  asignarSeleccion(grupo, [])
}

function aplicar() {
  emit('aplicar', {
    sucursales: [...seleccion.value.sucursales],
    proveedores: [...seleccion.value.proveedores],
    marcas: [...seleccion.value.marcas],
    modelos: [...seleccion.value.modelos],
    estados: [...seleccion.value.estados]
  })
}

function limpiarTodo() {
  seleccion.value = {
    sucursales: [],
    proveedores: [],
    marcas: [],
    modelos: [],
    estados: []
  }

  aplicar()
}
</script>

<template>
  <div class="filtros-admin">
    <div class="filtros-grupos">
      <v-menu
          v-for="grupo in grupos"
          :key="grupo.key"
          v-model="menus[grupo.key]"
          :close-on-content-click="false"
          location="bottom start"
      >
        <template #activator="{ props: menuProps }">
          <v-btn
              v-bind="menuProps"
              variant="outlined"
              color="primary"
              size="small"
              :prepend-icon="grupo.icono"
              append-icon="mdi-chevron-down"
              :disabled="cargando"
          >
            {{ grupo.titulo }}
            <v-chip
                v-if="seleccion[grupo.key].length"
                size="x-small"
                color="primary"
                class="ml-2"
            >
              {{ seleccion[grupo.key].length }}
            </v-chip>
          </v-btn>
        </template>

        <v-card width="320" max-width="90vw">
          <v-card-title class="text-subtitle-2">
            {{ grupo.titulo }}
          </v-card-title>

          <v-text-field
              v-model="busquedas[grupo.key]"
              placeholder="Buscar..."
              prepend-inner-icon="mdi-magnify"
              density="compact"
              variant="outlined"
              hide-details
              class="mx-3 mb-2"
          />

          <div class="d-flex justify-space-between px-3 pb-2">
            <v-btn
                variant="text"
                size="x-small"
                @click="seleccionarTodos(grupo.key)"
            >
              Seleccionar visibles
            </v-btn>

            <v-btn
                variant="text"
                size="x-small"
                color="error"
                @click="limpiarGrupo(grupo.key)"
            >
              Limpiar
            </v-btn>
          </div>

          <v-divider />

          <div class="opciones-scroll">
            <v-list density="compact">
              <v-list-item
                  v-for="(item, index) in opcionesFiltradas(grupo.key)"
                  :key="`${grupo.key}-${index}`"
                  @click="alternar(grupo.key, valorOpcion(item, grupo.key))"
              >
                <template #prepend>
                  <v-checkbox-btn
                      :model-value="estaSeleccionado(
                      grupo.key,
                      valorOpcion(item, grupo.key)
                    )"
                      tabindex="-1"
                  />
                </template>

                <v-list-item-title>
                  {{ nombreOpcion(item, grupo.key) }}
                </v-list-item-title>
              </v-list-item>

              <v-list-item v-if="!opcionesFiltradas(grupo.key).length">
                <v-list-item-title class="text-medium-emphasis">
                  Sin opciones disponibles
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </div>

          <v-divider />

          <v-card-actions>
            <v-spacer />
            <v-btn
                color="primary"
                variant="tonal"
                size="small"
                @click="menus[grupo.key] = false"
            >
              Listo
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-menu>
    </div>

    <div class="d-flex ga-2">
      <v-btn
          color="primary"
          size="small"
          prepend-icon="mdi-filter-check"
          :loading="cargando"
          @click="aplicar"
      >
        Aplicar filtros
      </v-btn>

      <v-btn
          variant="text"
          size="small"
          prepend-icon="mdi-filter-remove"
          :disabled="cargando"
          @click="limpiarTodo"
      >
        Limpiar
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.filtros-admin {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(128,128,128,.2);
}

.filtros-grupos {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.opciones-scroll {
  max-height: 320px;
  overflow-y: auto;
}
</style>
