
<script setup lang="ts">
import { computed } from 'vue'
import type { ArticuloInventario} from "@apptypes/response/inventario/inventario-vendedor";
import { formatoLempiras} from "@apptypes/response/inventario/inventario-vendedor";

const props = defineProps<{
  articulo: ArticuloInventario
}>()

const emit = defineEmits<{
  (e: 'abrir', slug: string): void
}>()

const disponible = computed(
    () => Number(props.articulo.stock_total) > 0
)
</script>

<template>
  <v-card
      variant="outlined"
      rounded="lg"
      class="inv-card h-100 d-flex flex-column"
      role="button"
      tabindex="0"
      @click="emit('abrir', articulo.slug)"
      @keydown.enter="emit('abrir', articulo.slug)"
      @keydown.space.prevent="emit('abrir', articulo.slug)"
  >
    <div class="inv-card-image">
      <v-img
          v-if="articulo.foto_principal"
          :src="articulo.foto_principal"
          height="175"
          contain
      >
        <template #placeholder>
          <div class="d-flex justify-center align-center fill-height">
            <v-progress-circular
                indeterminate
                size="22"
                color="primary"
            />
          </div>
        </template>
      </v-img>

      <div
          v-else
          class="d-flex align-center justify-center"
          style="height:175px"
      >
        <v-icon
            icon="mdi-image-outline"
            size="55"
            color="grey"
        />
      </div>

      <v-chip
          size="x-small"
          :color="disponible ? 'success' : 'error'"
          variant="flat"
          class="inv-card-badge"
      >
        {{ disponible ? 'Disponible' : 'Agotado' }}
      </v-chip>
    </div>

    <v-card-text class="pa-3 flex-grow-1 d-flex flex-column">
      <div class="text-caption text-medium-emphasis text-truncate">
        {{ articulo.marca?.nombre || 'Sin marca' }}
        <span v-if="articulo.modelo">
          · {{ articulo.modelo }}
        </span>
      </div>

      <div class="inv-card-title font-weight-bold mt-1">
        {{ articulo.nombre_articulo }}
      </div>

      <div class="text-caption text-medium-emphasis mt-1">
        {{ articulo.codigo_sistema }}
      </div>

      <v-spacer />

      <v-divider class="my-2" />

      <div class="text-caption text-medium-emphasis">
        Precio de contado
      </div>

      <div class="text-subtitle-1 font-weight-bold text-primary">
        {{ formatoLempiras(articulo.precio_contado) }}
      </div>

      <div class="d-flex align-center justify-space-between mt-2">
        <span class="text-caption text-medium-emphasis">
          Existencias
        </span>

        <v-chip
            size="x-small"
            :color="disponible ? 'success' : 'error'"
            variant="tonal"
        >
          {{ articulo.stock_total }} unidades
        </v-chip>
      </div>
    </v-card-text>

    <v-divider />

    <div class="d-flex justify-center align-center py-2 text-primary">
      <span class="text-caption font-weight-bold">
        Ver artículo
      </span>
      <v-icon icon="mdi-arrow-right" size="small" class="ml-1" />
    </div>
  </v-card>
</template>

<style scoped>
.inv-card {
  cursor: pointer;
  overflow: hidden;
  transition: transform .15s ease, box-shadow .15s ease;
}

.inv-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 18px rgba(0,0,0,.12);
  border-color: rgb(var(--v-theme-primary));
}

.inv-card:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.inv-card-image {
  position: relative;
  background: rgb(var(--v-theme-surface));
}

.inv-card-badge {
  position: absolute;
  top: 9px;
  left: 9px;
}

.inv-card-title {
  font-size: 13px;
  line-height: 1.4;
  min-height: 37px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
