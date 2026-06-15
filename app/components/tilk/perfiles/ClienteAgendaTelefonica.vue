<template>
  <v-card class="cliente-info-card" rounded="md" elevation="1">
    <v-card-title class="d-flex align-center justify-space-between py-4">
      <div class="text-subtitle-1 font-weight-bold">
        {{
          vista === 'index'
              ? 'Teléfonos'
              : vista === 'edit'
                  ? 'Editando Teléfono: ' + (Telefono.detalle || '')
                  : 'Agregando teléfono'
        }}
      </div>

      <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          v-if="vista === 'index'"
          prepend-icon="mdi-plus"
          class="text-none"
          @click="abrirCrearTelefono"
      >
        Agregar Teléfono
      </v-btn>

      <v-btn
          color="orange"
          variant="flat"
          rounded="lg"
          v-if="vista !== 'index'"
          @click="volverIndex"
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
          <v-card variant="outlined" class="phone-card ma-1">
            <v-card-text class="pa-4">
              <div class="d-flex align-start justify-space-between ga-3">
                <div class="d-flex ga-3">
                  <div class="phone-index">#{{ i + 1 }}</div>

                  <div>
                    <div class="text-subtitle-3 font-weight-black">
                      {{ t.detalle || 'Teléfono' }}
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
                  {{ toBool(t.is_principal) ? 'mdi-check-circle' : 'mdi-close-circle-outline' }}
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
                Dirección: {{ t.direccion ? t.direccion : '—' }}
              </div>

              <div class="mt-4">
                <div class="tog-grid">
                  <v-chip label class="ma-1" :color="Number(t.marketing) === 1 ? 'green' : 'grey'">
                    <v-icon icon="mdi-bullhorn-outline" start />
                    Marketing
                  </v-chip>

                  <v-chip label class="ma-1" :color="Number(t.notificaciones) === 1 ? 'green' : 'grey'">
                    <v-icon icon="mdi-bell-outline" start />
                    Notificaciones
                  </v-chip>

                  <v-chip label class="ma-1" :color="Number(t.mensajes_whatsaap) === 1 ? 'green' : 'grey'">
                    <v-icon icon="mdi-whatsapp" start />
                    WhatsApp
                  </v-chip>

                  <v-chip label class="ma-1" :color="Number(t.mensajes_texto) === 1 ? 'green' : 'grey'">
                    <v-icon icon="mdi-message-text-outline" start />
                    SMS
                  </v-chip>
                </div>
              </div>

              <br />
              <v-divider />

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
      <v-card flat class="phone-form-card">
        <v-select
            v-model="formTelefono.cod_pais"
            :items="codigosPais"
            item-title="title"
            item-value="value"
            label="Código de país"
            variant="outlined"
            density="compact"
        />

        <v-text-field
            v-model="formTelefono.tel"
            label="Teléfono"
            variant="outlined"
            density="compact"
            type="tel"
        />

        <v-text-field
            v-model="formTelefono.detalle"
            label="Detalle"
            variant="outlined"
            density="compact"
            placeholder="Ejemplo: Madre, Trabajo, Referencia, Personal"
        />

        <v-text-field
            v-model="formTelefono.direccion"
            label="Dirección"
            variant="outlined"
            density="compact"
        />

        <v-checkbox
            v-model="formTelefono.is_principal"
            label="¿Es número principal del cliente?"
            hide-details
        />

        <v-checkbox
            v-model="formTelefono.marketing"
            label="¿Está inscrito a marketing?"
            hide-details
        />

        <v-checkbox
            v-model="formTelefono.mensajes_whatsaap"
            label="¿Contacto por mensajes WhatsApp?"
            hide-details
        />

        <v-checkbox
            v-model="formTelefono.mensajes_texto"
            label="¿Contacto por mensajes de texto?"
            hide-details
        />

        <v-checkbox
            v-model="formTelefono.notificaciones"
            label="¿Notificaciones de cualquier tipo por otro medio?"
            hide-details
        />

        <v-btn
            @click="onSubmitTelefono"
            :loading="load"
            block
            color="green"
            class="text-white mt-4"
        >
          {{ vista === 'create' ? 'Guardar teléfono' : 'Registrar edición' }}
        </v-btn>

        <br />
      </v-card>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatPhone, formatDia } from '@/helpers/formatters'
import type { ClienteType, TelefonoClienteType } from '@apptypes/api/cliente/ClienteType'
import { usePerfil } from '@/composables/ventas/perfiles/usePerfil'
import { useTabsStore } from '@/store/tabs.store'
import { useUiStore } from '~/store/ui'

const props = defineProps<{
  perfil: ClienteType
}>()
const emit = defineEmits<{
  (e: 'actualizado'): void
}>()
const telefonos = computed(() => {
  return props.perfil.telefonos_clientes || []
})

const tabs = useTabsStore()
const tabId = tabs.activeId
const useUi = useUiStore()

const {
  formTelefono,
  formEditTelefono,
  loadPost,
  onEditTelefono,
  onCreateTelefono,
} = usePerfil()

const load = computed(() => {
  return loadPost.value
})

const Telefono = ref<TelefonoClienteType>({})
const vista = ref<'index' | 'edit' | 'create'>('index')

const codigosPais = [
  { title: 'Honduras (+504)', value: '+504' },
  { title: 'Estados Unidos (+1)', value: '+1' },
  { title: 'Canadá (+1)', value: '+1' },
  { title: 'México (+52)', value: '+52' },
  { title: 'España (+34)', value: '+34' },
]

function toBool(v: any) {
  return v === 1 || v === true
}

function limpiarFormTelefono() {
  formTelefono.value = {
    area: '+504',
    cod_pais: '+504',
    tel: '',
    detalle: '',
    direccion: '',
    principal: false,
    is_principal: false,
    marketing: false,
    whatsapp: false,
    mensajes_whatsaap: false,
    mensajes: false,
    mensajes_texto: false,
    notificaciones: false,
  }
}

const abrirCrearTelefono = () => {
  Telefono.value = {}
  limpiarFormTelefono()
  vista.value = 'create'
}

const volverIndex = () => {
  Telefono.value = {}
  vista.value = 'index'
}

const selectTelefono = (tel: TelefonoClienteType) => {
  Telefono.value = tel

  formEditTelefono(tel)

  formTelefono.value.cod_pais = normalizarCodPais(tel.cod_pais)
  formTelefono.value.area = normalizarCodPais(tel.cod_pais)

  vista.value = 'edit'
}

function normalizarCodPais(cod: any) {
  if (!cod) return '+504'

  const value = String(cod).trim()

  if (value === '1' || value === '+1') return '+1'
  if (value === '504' || value === '+504') return '+504'
  if (value === '52' || value === '+52') return '+52'
  if (value === '34' || value === '+34') return '+34'

  return '+504'
}

const validarTelefono = () => {
  const codPais = formTelefono.value.cod_pais || formTelefono.value.area
  const tel = formTelefono.value.tel

  if (!codPais) {
    useUi.notify('Debe seleccionar el código de país.', 'warning')
    return false
  }

  if (!tel) {
    useUi.notify('Debe escribir el número de teléfono.', 'warning')
    return false
  }

  return true
}

const onSubmitEditTelefono = async () => {
  if (!validarTelefono()) return

  await onEditTelefono(Telefono.value.id, tabId, props.perfil.id)

  vista.value = 'index'
  emit('actualizado')
}

const onSubmitCreateTelefono = async () => {

  if (!validarTelefono()) return

  const payload = {
    cliente_id: props.perfil.id,

    cod_pais: String(
        formTelefono.value.cod_pais ||
        formTelefono.value.area
    ).replace('+', ''),

    tel: formTelefono.value.tel,
    detalle: formTelefono.value.detalle,
    direccion: formTelefono.value.direccion,

    is_principal: formTelefono.value.is_principal ? 1 : 0,

    marketing: formTelefono.value.marketing ? 1 : 0,
    notificaciones: formTelefono.value.notificaciones ? 1 : 0,

    mensajes_whatsaap:
        formTelefono.value.mensajes_whatsaap ? 1 : 0,

    mensajes_texto:
        formTelefono.value.mensajes_texto ? 1 : 0,
  }

  const ok = await onCreateTelefono(
      payload,
      tabId,
      props.perfil.id
  )

  if (!ok) return

  vista.value = 'index'

  emit('actualizado')
}

const onSubmitTelefono = async () => {
  if (vista.value === 'edit') {
    await onSubmitEditTelefono()
    return
  }

  if (vista.value === 'create') {
    await onSubmitCreateTelefono()
  }
}
</script>

<style scoped>
.phone-card {
  min-height: 100%;
}

.phone-index {
  font-weight: 800;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

.phone-form-card {
  width: 42%;
  min-width: 360px;
}

@media (max-width: 960px) {
  .phone-form-card {
    width: 90%;
    min-width: 0;
  }
}
</style>
