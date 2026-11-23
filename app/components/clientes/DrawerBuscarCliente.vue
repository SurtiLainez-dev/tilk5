<script setup lang="ts">
import { computed, watch } from 'vue'

import {
  useBuscarClientes
} from "@app/composables/cliente/useBuscarClientes";

import type {
  ClienteBusqueda
} from "@app/services/cliente/clientes.service";

const props = defineProps<{
  modelValue: boolean

  buscar?: (
      termino: string
  ) => Promise<ClienteBusqueda[]>
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  seleccionar: [cliente: ClienteBusqueda]
  cerrar: []
}>()

const abierto = computed({

  get: () => props.modelValue,

  set: (value: boolean) => {
    emit('update:modelValue', value)
  },
})

const {
  terminoBusqueda,
  clientesEncontrados,
  buscandoClientes,
  errorBusqueda,
  limpiarBusqueda,
} = useBuscarClientes({
  buscarClientes: props.buscar,
})

watch(
    () => props.modelValue,
    (valor) => {
      if (!valor) {
        limpiarBusqueda()
      }
    }
)

const cerrar = () => {

  abierto.value = false

  limpiarBusqueda()

  emit('cerrar')
}

const elegirCliente = (
    cliente: ClienteBusqueda
) => {

  emit('seleccionar', { ...cliente })

  cerrar()
}
</script>

<template>
  <v-dialog
      v-model="abierto"
      location="right"
      transition="dialog-right-transition"
      max-width="520"
      scrollable
      content-class="tilk-drawer-cliente"
  >
    <v-card
        class="drawer-cliente-card"
        rounded="0"
        elevation="12"
    >
      <!-- ENCABEZADO -->

      <div class="pa-4">

        <div class="d-flex align-center ga-3">

          <v-avatar
              color="primary"
              variant="tonal"
              size="42"
          >
            <v-icon
                icon="mdi-account-search-outline"
            />
          </v-avatar>

          <div class="flex-grow-1">

            <div
                class="text-subtitle-1 font-weight-bold"
            >
              Buscar cliente
            </div>

            <div
                class="text-caption text-medium-emphasis"
            >
              Nombre, apellido o identidad
            </div>

          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              @click="cerrar"
          />

        </div>

        <v-text-field
            v-model="terminoBusqueda"
            label="Buscar cliente"
            placeholder="Escribe al menos 3 caracteres"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            autofocus
            class="mt-4"
            :loading="buscandoClientes"
        />

      </div>

      <v-divider />

      <!-- RESULTADOS -->

      <v-card-text class="drawer-cliente-resultados">

        <v-alert
            v-if="errorBusqueda"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-3"
        >
          {{ errorBusqueda }}
        </v-alert>

        <div
            v-else-if="(terminoBusqueda || '').trim().length < 3"
            class="text-center py-10"
        >
          <v-icon
              icon="mdi-account-search-outline"
              size="52"
              color="grey"
          />

          <div
              class="text-body-2 text-medium-emphasis mt-3"
          >
            Escribe al menos 3 caracteres para buscar.
          </div>
        </div>

        <div
            v-else-if="buscandoClientes"
            class="text-center py-10"
        >
          <v-progress-circular
              indeterminate
              color="primary"
          />

          <div class="text-body-2 mt-3">
            Buscando clientes...
          </div>
        </div>

        <div
            v-else-if="clientesEncontrados.length === 0"
            class="text-center py-10"
        >
          <v-icon
              icon="mdi-account-off-outline"
              size="48"
              color="grey"
          />

          <div
              class="text-body-2 text-medium-emphasis mt-3"
          >
            No se encontraron clientes.
          </div>
        </div>

        <v-list
            v-else
            class="pa-0 bg-transparent"
        >
          <v-list-item
              v-for="cliente in clientesEncontrados"
              :key="cliente.slug"
              rounded="lg"
              class="mb-2 border cliente-resultado"
              @click="elegirCliente(cliente)"
          >
            <template #prepend>

              <v-avatar
                  color="primary"
                  variant="tonal"
                  size="42"
              >
                <v-icon
                    icon="mdi-account-outline"
                />
              </v-avatar>

            </template>

            <div class="py-2 cliente-informacion">

              <div
                  class="text-body-2 font-weight-bold mb-2"
              >
                {{
                  cliente.nombre_completo ||
                  `${cliente.nombres} ${cliente.apellidos}`
                }}
              </div>

              <div class="d-flex align-start ga-2 mb-1">

                <v-icon
                    icon="mdi-card-account-details-outline"
                    size="16"
                    color="grey"
                    class="mt-1"
                />

                <span class="text-body-2">
                                    {{
                    cliente.identidad ||
                    'Sin identidad registrada'
                  }}
                                </span>

              </div>

              <div class="d-flex align-start ga-2 mb-1">

                <v-icon
                    icon="mdi-phone-outline"
                    size="16"
                    color="grey"
                    class="mt-1"
                />

                <span class="text-body-2">

                                    <template
                                        v-if="cliente.telefono_principal"
                                    >
                                        +{{ cliente.telefono_principal.cod_pais }}
                                        {{ cliente.telefono_principal.numero }}
                                    </template>

                                    <template v-else>
                                        Sin teléfono registrado
                                    </template>

                                </span>

              </div>

              <div class="d-flex align-start ga-2">

                <v-icon
                    icon="mdi-email-outline"
                    size="16"
                    color="grey"
                    class="mt-1"
                />

                <span class="text-body-2">
                                    {{
                    cliente.email ||
                    'Sin correo registrado'
                  }}
                                </span>

              </div>

            </div>

            <template #append>
              <v-icon
                  icon="mdi-chevron-right"
                  color="primary"
                  size="22"
              />
            </template>

          </v-list-item>
        </v-list>

      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3">

        <v-btn
            block
            variant="outlined"
            prepend-icon="mdi-close"
            @click="cerrar"
        >
          Cerrar
        </v-btn>

      </v-card-actions>

    </v-card>
  </v-dialog>
</template>

<style scoped>
.drawer-cliente-card {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}

.drawer-cliente-resultados {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.cliente-informacion {
  white-space: normal;
  overflow-wrap: anywhere;
}

.cliente-resultado {
  cursor: pointer;
  transition: background 0.2s ease;
}

.cliente-resultado:hover {
  background: rgba(var(--v-theme-primary), 0.06);
}
</style>

<style>
.tilk-drawer-cliente {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: auto !important;
  width: min(520px, 100vw) !important;
  max-width: 100vw !important;
  max-height: 100dvh !important;
  margin: 0 !important;
}
</style>
