<template>
  <v-card  class="cliente-info-card" rounded="md" elevation="1">
    <v-card-title class="d-flex align-center justify-space-between py-4">
      <div class="text-subtitle-1 font-weight-bold">
        {{vista === 'index' ? 'Telefonos' : vista === 'edit' ? 'Editando Telefono: '+Telefono.detalle : '-'}}
      </div>

      <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          v-if="vista === 'index'"
          prepend-icon="mdi-plus"
          class="text-none"
      >
        Agregar Teléfono
      </v-btn>
      <v-btn
          color="orange"
          variant="flat"
          rounded="lg"
          v-if="vista === 'edit'"
          @click="vista = 'index'"
          class="text-white"
      >
        Volver
      </v-btn>
    </v-card-title>

    <v-divider class="mb-4" />

    <div v-if="vista === 'index'">
      <v-alert
          v-if="!telefonos.length"
          type="info"
          variant="tonal"
          rounded="lg"
          icon="mdi-phone-off"
      >
        No hay teléfonos registrados.
      </v-alert>

      <v-row v-else dense>
        <v-col
            v-for="(t, i) in telefonos"
            :key="t.id"
            cols="12"
            sm="6"
            lg="4"
        >
          <v-card
              variant="outlined"
              class="phone-card ma-1"
          >
            <v-card-text class="pa-4">
              <!-- top line -->
              <div class="d-flex align-start justify-space-between ga-3">
                <div class="d-flex ga-3">
                  <div class="phone-index">#{{ i + 1 }}</div>

                  <div>
                    <div class="text-subtitle-3 font-weight-black">
                      {{ t.detalle || "Teléfono" }}
                    </div>

                    <div class="d-flex flex-wrap align-center ga-2 mt-1">
                      <v-chip
                          size="small"
                          label
                          color="primary"
                          variant="tonal"
                          class="font-weight-bold"
                      >
                        <v-icon start size="16">mdi-phone</v-icon>
                        {{ formatPhone(t.cod_pais, t.tel) }}
                      </v-chip>

                      <v-chip
                          v-if="toBool(t.is_principal)"
                          size="small"
                          label
                          color="success"
                          variant="tonal"
                          class="font-weight-bold"
                      >
                        <v-icon start size="16">mdi-star</v-icon>
                        Principal
                      </v-chip>
                    </div>
                  </div>
                </div>
                <v-icon
                    :color="toBool(t.is_principal) ? 'success' : 'grey'"
                    class="mt-1"
                >
                  {{ toBool(t.is_principal) ? "mdi-check-circle" : "mdi-close-circle-outline" }}
                </v-icon>

              </div>

              <div class="d-flex align-center justify-space-between mt-4">
                <div class="text-caption text-medium-emphasis">
                  <v-icon size="16" class="me-1">mdi-calendar-check</v-icon>
                  Última verificación
                </div>
                <div class="text-caption font-weight-bold">
                  {{ formatDia(t.ultima_verificacion) }}
                </div>
              </div>

              <div class="text-caption text-medium-emphasis mt-2">
                Dirección: {{ t.direccion ? t.direccion : "—" }}
              </div>

              <div class="mt-4">
                <div class="tog-grid">
                  <v-chip label class="ma-1" :color="t.marketing === 1 ? 'green':'grey'">
                    <v-icon icon="mdi-bullhorn-outline" start></v-icon>
                    Marketing
                  </v-chip>
                  <v-chip label class="ma-1" :color="t.notificaciones === 1 ? 'green':'grey'">
                    <v-icon icon="mdi-bell-outline" start></v-icon>
                    Notificaciones
                  </v-chip>
                  <v-chip label class="ma-1" :color="t.mensajes_whatsaap === 1 ? 'green':'grey'">
                    <v-icon icon="mdi-whatsapp" start></v-icon>
                    WhatsApp
                  </v-chip>
                  <v-chip label class="ma-1" :color="t.mensajes_texto === 1 ? 'green':'grey'">
                    <v-icon icon="mdi-message-text-outline" start></v-icon>
                    SMS
                  </v-chip>
                </div>
              </div>
              <br>
              <v-divider></v-divider>

              <div class="d-flex align-center ga-2 mt-5">
                <v-btn
                    color="warning"
                    variant="tonal"
                    rounded="lg"
                    size="small"
                    class="text-none"
                    prepend-icon="mdi-pencil-outline"
                    @click="selectTelefono(t)"
                >
                  Editar
                </v-btn>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <div v-else class="d-flex justify-center">
      <v-card flat title width="40%">
        <v-text-field
            v-model="formTelefono.area"
            label="Area del pais"
            variant="outlined"
            density="compact"
        >
        </v-text-field>
        <v-text-field
            v-model="formTelefono.tel"
            label="Telefono"
            variant="outlined"
            density="compact"
        >
        </v-text-field>
        <v-text-field
            v-model="formTelefono.detalle"
            label="Detalle"
            variant="outlined"
            density="compact"
        >
        </v-text-field>
        <v-text-field
            v-model="formTelefono.direccion"
            label="Direccion"
            variant="outlined"
            density="compact"
        >
        </v-text-field>

        <v-checkbox v-model="formTelefono.principal" label="¿Es numero principal del cliente?"></v-checkbox>
        <v-checkbox v-model="formTelefono.marketing" label="¿Esta inscrito a marketing?"></v-checkbox>
        <v-checkbox v-model="formTelefono.whatsapp" label="¿Contacto por mensajes WhatsApp?"></v-checkbox>
        <v-checkbox v-model="formTelefono.mensajes" label="¿Contacto por mensajes de textos?"></v-checkbox>
        <v-checkbox v-model="formTelefono.notificaciones" label="¿Notificaciones de cualquier tipo por otro medio?"></v-checkbox>

        <v-btn @click="onSubmitEditTelefono" :loading="load" block color="green" class="text-white">Registrar Edición</v-btn>

        <br>
      </v-card>
    </div>

  </v-card>
</template>

<script setup lang="ts">
import {formatPhone, formatDia} from "@/helpers/formatters";
import type {ClienteType, TelefonoClienteType} from "@apptypes/api/cliente/ClienteType";
import {usePerfil} from "@/composables/ventas/perfiles/usePerfil";
import { useTabsStore } from "@/store/tabs.store";
const props = defineProps<{
  perfil: ClienteType
}>();

const telefonos = computed(()=>{
  return props.perfil.telefonos_clientes
});
const tabs = useTabsStore();
const tabId = tabs.activeId;
const {formTelefono, formEditTelefono, loadPost, onEditTelefono} = usePerfil()
const load = computed(()=>{
  return loadPost.value
})
const Telefono = ref<TelefonoClienteType>({})
const vista = ref<'index'|'edit'>('index');

function toBool(v: any) {
  return v === 1 || v === true;
}

const selectTelefono = (tel:TelefonoClienteType)=>{
  Telefono.value = tel;
  formEditTelefono(tel);
  vista.value    = 'edit';
}

const onSubmitEditTelefono = async ()=>{
  onEditTelefono(Telefono.value.id, tabId, props.perfil.id);
  vista.value = 1;
}
</script>

<style scoped>

</style>
