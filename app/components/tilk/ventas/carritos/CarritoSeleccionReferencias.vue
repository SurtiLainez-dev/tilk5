<template>
  <div class="ref-wrap">
    <div class="ref-header">
      <div>
        <h3>Referencias del cliente</h3>
        <p>Seleccione al menos 4 contactos para avanzar a términos y condiciones.</p>
      </div>

      <v-chip color="primary" variant="tonal">
        {{ seleccionadas.length }}/4 seleccionadas
      </v-chip>
    </div>

    <v-alert
        v-if="telefonos.length < 2"
        type="warning"
        variant="tonal"
        class="mb-4"
    >
      Este cliente solo tiene {{ telefonos.length }} contacto(s). Debe registrar al menos 4 contactos para continuar.
    </v-alert>

    <div v-if="!telefonos.length" class="empty-ref">
      <v-icon icon="mdi-account-phone-outline" size="44" />
      <strong>No hay contactos registrados</strong>
      <span>Agrega teléfonos o referencias en la agenda del cliente.</span>
    </div>

    <div v-else class="ref-list">
      <div
          v-for="(tel, index) in telefonos"
          :key="tel.id"
          class="ref-card"
          :class="{ active: estaSeleccionado(tel.id) }"
          @click="toggleReferencia(tel)"
      >
        <div class="ref-check">
          <v-checkbox
              :model-value="estaSeleccionado(tel.id)"
              color="primary"
              hide-details
              @click.stop="toggleReferencia(tel)"
          />
        </div>

        <div class="ref-info">
          <strong>#{{ index + 1 }} {{ tel.detalle || 'Contacto' }}</strong>

          <div class="phone-chip">
            <v-icon icon="mdi-phone" size="16" />
            {{ formatTelefono(tel) }}
          </div>

          <div class="ref-meta">
            <v-chip
                v-if="toBool(tel.is_principal)"
                size="x-small"
                color="success"
                variant="tonal"
                prepend-icon="mdi-star"
            >
              Principal
            </v-chip>

            <v-chip
                v-if="toBool(tel.mensajes_whatsaap)"
                size="x-small"
                color="green"
                variant="tonal"
                prepend-icon="mdi-whatsapp"
            >
              WhatsApp
            </v-chip>

            <v-chip
                v-if="toBool(tel.mensajes_texto)"
                size="x-small"
                color="info"
                variant="tonal"
                prepend-icon="mdi-message-text-outline"
            >
              SMS
            </v-chip>
          </div>

          <small>Dirección: {{ tel.direccion || '—' }}</small>
        </div>
      </div>
    </div>

    <div class="ref-actions">
      <v-btn variant="tonal" @click="$emit('volver')">
        Volver
      </v-btn>

      <v-btn
          color="primary"
          prepend-icon="mdi-arrow-right-bold"
          :disabled="seleccionadas.length < 2"
          @click="continuar"
      >
        Avanzar a términos y condiciones
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useUiStore } from '~/store/ui'
import {ClienteType} from "@apptypes/api/cliente/ClienteType";

const props = defineProps<{
  perfil: ClienteType
}>()

const emit = defineEmits<{
  (e: 'continuar', referencias: any[]): void
  (e: 'volver'): void
}>()

const useUi = useUiStore()
const seleccionadas = ref<any[]>([])

const telefonos = computed(() => {
  return props.perfil && props.perfil.telefonos_clientes
      ? props.perfil.telefonos_clientes
      : []
})

function toggleReferencia(tel: any) {
  const index = seleccionadas.value.findIndex((item) => Number(item.id) === Number(tel.id))

  if (index >= 0) {
    seleccionadas.value.splice(index, 1)
    return
  }

  seleccionadas.value.push({
    id: tel.id,
    detalle: tel.detalle,
    tel: tel.tel,
    cod_pais: tel.cod_pais || tel.area || null,
    direccion: tel.direccion || null,
    is_principal: tel.is_principal,
    marketing: tel.marketing,
    notificaciones: tel.notificaciones,
    mensajes_whatsaap: tel.mensajes_whatsaap,
    mensajes_texto: tel.mensajes_texto,
  })
}

function estaSeleccionado(id: number) {
  return seleccionadas.value.some((item) => Number(item.id) === Number(id))
}

function continuar() {
  if (seleccionadas.value.length < 2) {
    useUi.notify('Debe seleccionar al menos 4 contactos para continuar.', 'warning')
    return
  }

  emit('continuar', seleccionadas.value)
}

function formatTelefono(tel: any) {
  const codigo = tel.cod_pais || tel.area || ''
  return `${codigo} ${tel.tel || ''}`.trim()
}

function toBool(value: any) {
  return value === 1 || value === true
}
</script>

<style scoped>
.ref-wrap {
  padding: 22px;
}

.ref-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.ref-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
}

.ref-header p {
  margin: 5px 0 0;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.empty-ref {
  min-height: 220px;
  display: grid;
  place-items: center;
  align-content: center;
  text-align: center;
  gap: 6px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.ref-list {
  display: grid;
  gap: 12px;
}

.ref-card {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 12px;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  cursor: pointer;
  background: rgb(var(--v-theme-surface));
}

.ref-card.active {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.08);
}

.ref-info strong {
  display: block;
  font-weight: 900;
}

.phone-chip {
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 10px;
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
  font-weight: 800;
}

.ref-meta {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.ref-info small {
  display: block;
  margin-top: 10px;
  color: rgba(var(--v-theme-on-surface), 0.55);
}

.ref-actions {
  position: sticky;
  bottom: 0;
  margin-top: 24px;
  padding: 14px 0 0;
  background: rgb(var(--v-theme-surface));
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
