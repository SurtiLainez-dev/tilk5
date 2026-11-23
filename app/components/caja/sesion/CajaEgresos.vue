
<template>
  <section class="caja-egresos">
    <header class="egresos-header">
      <div class="header-icono">
        <v-icon icon="mdi-bank-transfer-out" size="25" />
      </div>

      <div class="header-texto">
        <h2>Egresos de caja</h2>
        <p>Registro de depósitos bancarios</p>
      </div>
    </header>

    <div class="egresos-panel">
      <div class="egresos-tabs" role="tablist" aria-label="Tipo de egreso">
        <button
            type="button"
            class="egresos-tab"
            :class="{ activo: pestana === 'HOY' }"
            role="tab"
            :aria-selected="pestana === 'HOY'"
            @click="pestana = 'HOY'"
        >
          <v-icon icon="mdi-calendar-check-outline" size="23" />
          <span>Egreso de hoy</span>
        </button>

        <button
            type="button"
            class="egresos-tab"
            :class="{ activo: pestana === 'OTRO_DIA' }"
            role="tab"
            :aria-selected="pestana === 'OTRO_DIA'"
            @click="pestana = 'OTRO_DIA'"
        >
          <v-icon icon="mdi-calendar-clock-outline" size="23" />
          <span>Egreso de otro día</span>
        </button>
      </div>

      <div class="egresos-contenido">
        <CajaEgresoHoy
            v-if="pestana === 'HOY'"
            :slug="slug"
            :endpoint="endpointHoy"
            @registrado="emit('registrado', $event)"
            @ir-inicio="emit('irInicio')"
        />

        <CajaEgresoOtroDia
            v-else
            :slug="slug"
            @registrado="emit('registrado', $event)"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import CajaEgresoHoy from './egresos/CajaEgresoHoy.vue'
import CajaEgresoOtroDia from './egresos/CajaEgresoOtroDia.vue'

interface Props {
  slug?: string
  endpointHoy?: string
}

withDefaults(defineProps<Props>(), {
  slug: '',
  endpointHoy: '',
})

const emit = defineEmits<{
  registrado: [respuesta: unknown],
  irInicio: []
}>()

const pestana = ref<'HOY' | 'OTRO_DIA'>('HOY')
</script>

<style scoped>
.caja-egresos {
  width: 100%;
  min-width: 0;
}

.egresos-header {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 20px;
}

.header-icono {
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  background: #e8f0ff;
  color: #2563eb;
}

.header-texto {
  min-width: 0;
}

.header-texto h2 {
  margin: 0;
  font-size: 23px;
  font-weight: 850;
  color: #1e344f;
}

.header-texto p {
  margin: 3px 0 0;
  font-size: 12px;
  color: #8290a5;
}

.egresos-panel {
  padding: 18px;
  background: #fff;
  border: 1px solid #e3eaf3;
  border-radius: 17px;
  min-width: 0;
}

.egresos-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 22px;
}

.egresos-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  min-height: 69px;
  padding: 12px;
  border: 2px solid #e2e8f0;
  border-radius: 13px;
  background: #f8fafc;
  color: #64748b;
  font-family: inherit;
  font-size: 14px;
  font-weight: 750;
  cursor: pointer;
  transition: background .18s ease, border-color .18s ease;
}

.egresos-tab:hover {
  border-color: #93b4e7;
  background: #f1f6ff;
}

.egresos-tab.activo {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, .05);
}

.egresos-tab.activo::after {
  content: '';
  position: absolute;
  left: 20%;
  right: 20%;
  bottom: -2px;
  height: 3px;
  border-radius: 3px;
  background: #2563eb;
}

.egresos-tab:focus-visible {
  outline: 3px solid #93c5fd;
  outline-offset: 3px;
}

.egresos-contenido {
  min-width: 0;
}

@media (max-width: 768px) {
  .egresos-panel {
    padding: 14px;
  }

  .egresos-tab {
    min-height: 62px;
    font-size: 12px;
    gap: 7px;
  }
}

@media (max-width: 480px) {
  .egresos-header {
    margin-bottom: 15px;
  }

  .header-icono {
    width: 43px;
    height: 43px;
  }

  .header-texto h2 {
    font-size: 19px;
  }

  .header-texto p {
    font-size: 11px;
  }

  .egresos-panel {
    padding: 10px;
    border-radius: 12px;
  }

  .egresos-tabs {
    gap: 8px;
    margin-bottom: 16px;
  }

  .egresos-tab {
    flex-direction: column;
    gap: 5px;
    min-height: 75px;
    padding: 9px 5px;
    font-size: 11px;
    text-align: center;
  }
}
</style>
