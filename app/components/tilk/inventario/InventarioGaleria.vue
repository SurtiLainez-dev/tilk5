
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { FotoInventario} from "@apptypes/response/inventario/inventario-vendedor";

const props = defineProps<{
  fotos: FotoInventario[]
}>()

const indice = ref(0)
const ampliar = ref(false)

const actual = computed(
    () => props.fotos[indice.value] || null
)

watch(
    () => props.fotos,
    () => { indice.value = 0 }
)

function siguiente() {
  if (!props.fotos.length) return
  indice.value = (indice.value + 1) % props.fotos.length
}

function anterior() {
  if (!props.fotos.length) return
  indice.value =
      (indice.value - 1 + props.fotos.length) % props.fotos.length
}
</script>

<template>
  <v-card variant="outlined" rounded="lg" class="pa-3">
    <template v-if="fotos.length">
      <div class="galeria-principal">
        <v-img
            :src="actual?.url"
            height="310"
            contain
            class="cursor-pointer"
            @click="ampliar = true"
        />

        <template v-if="fotos.length > 1">
          <v-btn
              icon="mdi-chevron-left"
              size="small"
              class="galeria-prev"
              @click="anterior"
          />
          <v-btn
              icon="mdi-chevron-right"
              size="small"
              class="galeria-next"
              @click="siguiente"
          />
        </template>
      </div>

      <div class="d-flex ga-2 mt-3 galeria-miniaturas">
        <v-img
            v-for="(foto, i) in fotos"
            :key="foto.id"
            :src="foto.url"
            width="65"
            height="65"
            cover
            class="galeria-miniatura rounded"
            :class="{ activa: indice === i }"
            @click="indice = i"
        />
      </div>

      <div
          v-if="actual?.detalle"
          class="text-caption text-medium-emphasis mt-2"
      >
        {{ actual.detalle }}
      </div>
    </template>

    <div
        v-else
        class="d-flex flex-column justify-center align-center"
        style="height:310px"
    >
      <v-icon icon="mdi-image-off-outline" size="60" color="grey" />
      <span class="text-caption mt-2">Sin fotografías</span>
    </div>

    <v-dialog v-model="ampliar" max-width="1000">
      <v-card>
        <v-toolbar density="compact">
          <v-toolbar-title class="text-subtitle-2">
            Fotografías del artículo
          </v-toolbar-title>
          <v-spacer />
          <v-btn
              icon="mdi-close"
              variant="text"
              @click="ampliar = false"
          />
        </v-toolbar>

        <v-img
            v-if="actual"
            :src="actual.url"
            height="65vh"
            contain
        />

        <v-card-actions class="justify-center">
          <v-btn icon="mdi-chevron-left" @click="anterior" />
          <span class="text-caption">
            {{ indice + 1 }} / {{ fotos.length }}
          </span>
          <v-btn icon="mdi-chevron-right" @click="siguiente" />
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<style scoped>
.galeria-principal { position: relative; }
.galeria-prev, .galeria-next {
  position: absolute;
  top: 45%;
}
.galeria-prev { left: 5px; }
.galeria-next { right: 5px; }
.galeria-miniaturas { overflow-x: auto; }
.galeria-miniatura {
  flex: 0 0 65px;
  cursor: pointer;
  border: 2px solid transparent;
}
.galeria-miniatura.activa {
  border-color: rgb(var(--v-theme-primary));
}
.cursor-pointer { cursor: pointer; }
</style>
