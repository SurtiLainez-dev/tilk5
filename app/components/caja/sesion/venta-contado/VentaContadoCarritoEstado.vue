
<script setup lang="ts">
const props = defineProps<{
  existente: boolean
  codigo: string | null
  cantidadArticulos: number
}>()
</script>

<template>
  <div class="vc-subheader">
    <div class="d-flex align-center ga-3">
      <v-icon
          :icon="
          props.existente
            ? 'mdi-folder-open-outline'
            : 'mdi-cart-outline'
        "
          color="primary"
          size="23"
      />

      <div>
        <div class="vc-subheader-titulo">
          {{
            props.existente
                ? 'Carrito existente'
                : 'Carrito nuevo'
          }}
        </div>

        <div class="vc-subheader-descripcion">
          <template v-if="props.existente">
            Carrito recuperado
            <span v-if="props.codigo">
              · {{ props.codigo }}
            </span>
          </template>

          <template v-else>
            Nueva venta de contado
          </template>
        </div>
      </div>
    </div>

    <div class="d-flex align-center ga-2">
      <v-chip
          :color="props.existente ? 'info' : 'primary'"
          variant="tonal"
          size="small"
      >
        {{ props.existente ? 'EXISTENTE' : 'NUEVO' }}
      </v-chip>

      <v-chip
          variant="outlined"
          size="small"
      >
        {{ props.cantidadArticulos }} artículos
      </v-chip>
    </div>
  </div>
</template>

<style scoped>
.vc-subheader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  background: rgba(var(--v-theme-primary), 0.055);
  border: 1px solid rgba(var(--v-theme-primary), 0.2);
  border-radius: 9px;
}

.vc-subheader-titulo {
  font-size: 13px;
  font-weight: 800;
}

.vc-subheader-descripcion {
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

@media (max-width: 600px) {
  .vc-subheader {
    flex-wrap: wrap;
  }
}
</style>
