<template>
  <div class="precio-page">
    <div class="precio-header">
      <div>
        <div class="header-title">
          <v-icon icon="mdi-cash-edit" color="primary" />
          <h2>Configuración de precios</h2>
        </div>

        <p>{{ articulo?.nombre || articulo?.nombre_articulo || 'Artículo' }}</p>

        <small v-if="articulo?.cod || articulo?.codigo_sistema">
          Código: {{ articulo.cod || articulo.codigo_sistema }}
        </small>
      </div>
    </div>

    <div class="precio-layout">
      <aside class="side-menu">
        <button
            v-for="item in menuItems"
            :key="item.key"
            class="side-item"
            :class="{ active: activeSection === item.key }"
            @click="activeSection = item.key"
        >
          <v-icon :icon="item.icon" size="20" />
          <span>{{ item.title }}</span>
        </button>
      </aside>

      <main class="precio-content">
        <Tk2PrecioInicioConfig
            v-if="activeSection === 'inicio'"
            :precio="precio"
            :planes="planes"
        />

        <Tk2PrecioContadoConfig
            v-else-if="activeSection === 'contado'"
            :articulo="articulo"
            :precio="precio"
            :impuestos="impuestos"
            :ultimo-precio-costo="ultimoPrecioCosto"
            :loading="loading"
            @guardar="guardarContado"
        />

        <Tk2PrecioPlanesConfig
            v-else-if="activeSection === 'planes'"
            :precio="precio"
            :es-motocicleta="Number(articulo?.is_motocicleta) === 1"
            :planes="planes"
            :impuestos="impuestos"
            :ultimo-precio-costo="ultimoPrecioCosto"
            :loading="loading"
            @guardar-plan="guardarPlan"
            @desactivar-plan="desactivarPlan"
        />

        <Tk2PrecioHistorialConfig
            v-else-if="activeSection === 'historial'"
            :articulo="articulo"
            :precio="precio"
            :loading="loading"
            @guardar-plan="guardarPlan"
        />

        <v-card
            v-else-if="activeSection === 'proveedor'"
            class="placeholder-card"
            elevation="0"
        >
          <v-icon icon="mdi-file-document-outline" size="38" color="primary" />
          <h3>Facturas de proveedor</h3>
          <p>Aquí mostraremos compras registradas del artículo.</p>
        </v-card>
      </main>
    </div>

    <v-bottom-navigation
        v-model="activeSection"
        class="bottom-nav"
        color="primary"
        grow
        mandatory
        elevation="10"
    >
      <v-btn
          v-for="item in menuItems"
          :key="item.key"
          :value="item.key"
      >
        <v-icon>{{ item.icon }}</v-icon>
        <span>{{ item.short }}</span>
      </v-btn>
    </v-bottom-navigation>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Tk2PrecioContadoConfig from './Tk2PrecioContadoConfig.vue'
import Tk2PrecioPlanesConfig from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanesConfig.vue'
import Tk2PrecioInicioConfig from '~/components/contabilidad/inventario/precios/Tk2PrecioInicioConfig.vue'
import Tk2PrecioHistorialConfig from "~/components/contabilidad/inventario/precios/Tk2PrecioHistorialConfig.vue";

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

defineProps<{
  articulo: any
  precio: Tk2PrecioType | null
  planes: Tk2PrecioPlanType[]
  impuestos: any[]
  ultimoPrecioCosto: number
  loading?: boolean
}>()

const emit = defineEmits<{
  guardar: [data: any]
  guardarPlan: [data: any]
  desactivarPlan: [planId: number]
}>()

const activeSection = ref<'inicio' | 'contado' | 'planes' | 'historial' | 'proveedor'>('inicio')
const menuItems = [
  {
    key: 'inicio',
    title: 'Inicio',
    short: 'Inicio',
    icon: 'mdi-home-outline',
  },
  {
    key: 'contado',
    title: 'Configurar precio de contado',
    short: 'Contado',
    icon: 'mdi-cash',
  },
  {
    key: 'planes',
    title: 'Configurar planes de pago',
    short: 'Planes',
    icon: 'mdi-calendar-clock',
  },
  {
    key: 'historial',
    title: 'Ver historial de precios',
    short: 'Historial',
    icon: 'mdi-history',
  },
  {
    key: 'proveedor',
    title: 'Facturas de proveedor',
    short: 'Compras',
    icon: 'mdi-file-document-outline',
  },
] as const
function guardarContado(data: any) {
  emit('guardar', data)
  activeSection.value = 'inicio'
}
function guardarPlan(data: any) {
  emit('guardarPlan', data)
  activeSection.value = 'inicio'
}
function desactivarPlan(planId: number) {
  emit('desactivarPlan', planId)
}
</script>

<style scoped>
.precio-page {
  min-height: 100vh;
  background: #f6f8fb;
}

.precio-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 22px 26px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-title h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: #0f172a;
}

.precio-header p {
  margin: 6px 0 0;
  color: #334155;
  font-weight: 800;
}

.precio-header small {
  color: #64748b;
}

.precio-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 18px;
  padding: 18px;
}

.side-menu {
  position: sticky;
  top: 16px;
  align-self: start;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 10px;
}

.side-item {
  width: 100%;
  border: 0;
  background: transparent;
  border-radius: 14px;
  padding: 13px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #475569;
  font-weight: 800;
  cursor: pointer;
  text-align: left;
}

.side-item:hover {
  background: #f1f5f9;
}

.side-item.active {
  background: #e0f7fb;
  color: #0097a7;
}

.precio-content {
  min-width: 0;
}

.bottom-nav {
  display: none;
}

.placeholder-card {
  min-height: 360px;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  padding: 32px;
  display: grid;
  place-items: center;
  align-content: center;
  text-align: center;
  gap: 8px;
}

.placeholder-card h3 {
  margin: 0;
  font-size: 20px;
}

.placeholder-card p {
  margin: 0;
  color: #64748b;
}

@media (max-width: 960px) {
  .precio-page {
    padding-bottom: 78px;
  }

  .precio-layout {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .side-menu {
    display: none;
  }

  .bottom-nav {
    display: flex;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
  }

  .precio-header {
    padding: 16px;
  }

  .header-title h2 {
    font-size: 19px;
  }
}

@media (max-width: 520px) {
  .bottom-nav :deep(.v-btn) {
    min-width: 0;
    padding: 0 2px;
  }

  .bottom-nav :deep(.v-btn__content) {
    font-size: 10px;
  }
}
</style>
