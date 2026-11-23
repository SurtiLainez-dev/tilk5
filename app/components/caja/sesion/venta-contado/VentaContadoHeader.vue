
<script setup lang="ts">
import { computed } from 'vue'

import type {
  VentaContadoCliente,
} from '@app/services/caja/venta-contado/caja-venta-contado-clientes.service'

const props = defineProps<{
  cliente: VentaContadoCliente | null
}>()

const emit = defineEmits<{
  'buscar-cliente': []
  'buscar-carrito': []
  'agregar-articulo': []
}>()

const nombreCliente = computed(() => {
  if (!props.cliente) return 'Sin cliente seleccionado'

  return (
      props.cliente.nombre_completo ||
      `${props.cliente.nombres} ${props.cliente.apellidos}`
  ).trim()
})

const telefonoCliente = computed(() => {
  const telefono = props.cliente?.telefono_principal

  if (!telefono) return 'No registrado'

  return `+${telefono.cod_pais} ${telefono.numero}`
})
</script>

<template>
  <div class="vc-header">
    <div class="vc-cliente">
      <v-avatar
          color="primary"
          variant="tonal"
          size="42"
          rounded="lg"
      >
        <v-icon icon="mdi-account-outline" />
      </v-avatar>

      <div class="vc-cliente-datos">
        <div class="vc-etiqueta">
          CLIENTE
        </div>

        <div class="vc-cliente-nombre">
          {{ nombreCliente }}
        </div>

        <div
            v-if="cliente"
            class="vc-cliente-detalles"
        >
          <span>
            <v-icon
                icon="mdi-card-account-details-outline"
                size="15"
            />
            {{ cliente.identidad || 'Sin identidad' }}
          </span>

          <span>
            <v-icon
                icon="mdi-phone-outline"
                size="15"
            />
            {{ telefonoCliente }}
          </span>

          <span>
            <v-icon
                icon="mdi-email-outline"
                size="15"
            />
            {{ cliente.email || 'Sin correo' }}
          </span>
        </div>

        <div
            v-else
            class="text-caption text-medium-emphasis"
        >
          Busca un cliente para asociarlo a la venta.
        </div>
      </div>
    </div>

    <div class="vc-acciones">
      <v-btn
          class="vc-boton"
          variant="outlined"
          color="primary"
          rounded="lg"
          @click="emit('buscar-cliente')"
      >
        <div class="vc-boton-contenido">
          <v-icon
              icon="mdi-account-search-outline"
              size="23"
          />
          <span>Buscar<br>cliente</span>
        </div>
      </v-btn>

      <v-btn
          class="vc-boton"
          variant="outlined"
          color="primary"
          rounded="lg"
          :disabled="!cliente"
          @click="emit('buscar-carrito')"
      >
        <div class="vc-boton-contenido">
          <v-icon
              icon="mdi-folder-search-outline"
              size="23"
          />
          <span>Buscar<br>carrito</span>
        </div>
      </v-btn>

      <v-btn
          class="vc-boton"
          variant="flat"
          color="primary"
          rounded="lg"
          @click="emit('agregar-articulo')"
      >
        <div class="vc-boton-contenido">
          <v-icon
              icon="mdi-cart-plus"
              size="23"
          />
          <span>Agregar<br>artículo</span>
        </div>
      </v-btn>
    </div>
  </div>
</template>

<style scoped>
.vc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border: 1px solid rgba(var(--v-border-color), 0.3);
  border-radius: 10px;
  background: rgb(var(--v-theme-surface));
}

.vc-cliente {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.vc-cliente-datos {
  min-width: 0;
}

.vc-etiqueta {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.7px;
  color: rgb(var(--v-theme-primary));
}

.vc-cliente-nombre {
  font-size: 14px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.vc-cliente-detalles {
  display: flex;
  flex-wrap: wrap;
  column-gap: 14px;
  row-gap: 3px;
  margin-top: 4px;
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.vc-cliente-detalles span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  overflow-wrap: anywhere;
}

.vc-acciones {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.vc-boton {
  width: 76px !important;
  height: 72px !important;
  min-width: 76px !important;
  padding: 4px !important;
  text-transform: none;
}

.vc-boton-contenido {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  line-height: 1.15;
  font-size: 10px;
  font-weight: 700;
  text-align: center;
}

@media (max-width: 800px) {
  .vc-header {
    flex-direction: column;
    align-items: stretch;
  }

  .vc-acciones {
    width: 100%;
  }

  .vc-boton {
    flex: 1;
    width: auto !important;
    min-width: 0 !important;
    height: 66px !important;
  }
}
</style>
