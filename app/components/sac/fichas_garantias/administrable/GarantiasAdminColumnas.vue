
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface Columna {
  id: string
  nombre: string
  visible: boolean
}

const props = defineProps<{
  modelValue: boolean
  columnas: Columna[]
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  cambiar: [columnas: Columna[]]
  crearCampo: []
  editarCampo: [id: number]
}>()

const abierto = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const locales = ref<Columna[]>([])

watch(
    () => props.columnas,
    columnas => {
      locales.value = columnas.map(c => ({ ...c }))
    },
    { immediate: true, deep: true }
)

const generales = computed(() =>
    locales.value.filter(c => !c.id.startsWith('dinamico_'))
)

const personalizadas = computed(() =>
    locales.value.filter(c => c.id.startsWith('dinamico_'))
)

function emitir() {
  emit('cambiar', locales.value.map(c => ({ ...c })))
}

function cambiarVisibilidad(id: string, visible: boolean) {
  if (!visible && locales.value.filter(c => c.visible).length <= 1) {
    return
  }

  locales.value = locales.value.map(c =>
      c.id === id ? { ...c, visible } : c
  )

  emitir()
}

function mover(id: string, direccion: number) {
  const index = locales.value.findIndex(c => c.id === id)
  const destino = index + direccion

  if (index < 0 || destino < 0 || destino >= locales.value.length) {
    return
  }

  const nuevas = [...locales.value]
  const temporal = nuevas[index]
  nuevas[index] = nuevas[destino]
  nuevas[destino] = temporal
  locales.value = nuevas
  emitir()
}

function mostrarTodas() {
  locales.value = locales.value.map(c => ({ ...c, visible: true }))
  emitir()
}
</script>

<template>
  <v-navigation-drawer
      v-model="abierto"
      location="right"
      temporary
      width="370"
  >
    <div class="d-flex align-center justify-space-between pa-4">
      <div>
        <div class="text-subtitle-1 font-weight-bold">
          Administrar columnas
        </div>
        <div class="text-caption text-medium-emphasis">
          Visibilidad, orden y campos personalizados
        </div>
      </div>

      <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          @click="abierto = false"
      />
    </div>

    <v-divider />

    <div class="pa-3">
      <v-btn
          block
          variant="tonal"
          prepend-icon="mdi-eye"
          @click="mostrarTodas"
      >
        Mostrar todas
      </v-btn>
    </div>

    <div class="columnas-scroll">
      <div class="seccion-titulo">GENERALES</div>

      <div
          v-for="columna in generales"
          :key="columna.id"
          class="columna-item"
      >
        <v-checkbox-btn
            :model-value="columna.visible"
            color="primary"
            @update:model-value="
            cambiarVisibilidad(columna.id, Boolean($event))
          "
        />

        <span class="columna-nombre">{{ columna.nombre }}</span>

        <v-btn
            icon="mdi-chevron-up"
            size="x-small"
            variant="text"
            @click="mover(columna.id, -1)"
        />
        <v-btn
            icon="mdi-chevron-down"
            size="x-small"
            variant="text"
            @click="mover(columna.id, 1)"
        />
      </div>

      <v-divider class="my-3" />

      <div class="d-flex align-center justify-space-between ga-2 mb-2">
        <span class="seccion-titulo">PERSONALIZADAS</span>
        <v-btn
            color="primary"
            variant="tonal"
            size="x-small"
            prepend-icon="mdi-plus"
            @click="emit('crearCampo')"
        >
          Nueva columna
        </v-btn>
      </div>

      <div
          v-if="!personalizadas.length"
          class="text-caption text-medium-emphasis pa-2"
      >
        No hay columnas personalizadas.
      </div>

      <div
          v-for="columna in personalizadas"
          :key="columna.id"
          class="columna-item"
      >
        <v-checkbox-btn
            :model-value="columna.visible"
            color="primary"
            @update:model-value="
            cambiarVisibilidad(columna.id, Boolean($event))
          "
        />

        <span class="columna-nombre">{{ columna.nombre }}</span>

        <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="tonal"
            color="primary"
            title="Editar columna personalizada"
            class="ml-2"
            @click="
    emit('editarCampo', Number(columna.id.replace('dinamico_', '')))
  "
        />
        <v-btn
            icon="mdi-chevron-up"
            size="x-small"
            variant="text"
            @click="mover(columna.id, -1)"
        />
        <v-btn
            icon="mdi-chevron-down"
            size="x-small"
            variant="text"
            @click="mover(columna.id, 1)"
        />
      </div>
    </div>
  </v-navigation-drawer>
</template>

<style scoped>
.columnas-scroll {
  height: calc(100% - 155px);
  overflow-y: auto;
  padding: 8px 14px 24px;
}

.seccion-titulo {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.columna-item {
  display: flex;
  align-items: center;
  min-height: 42px;
  gap: 3px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.12);
}

.columna-nombre {
  flex: 1;
  min-width: 0;
  font-size: 12px;
}
</style>
