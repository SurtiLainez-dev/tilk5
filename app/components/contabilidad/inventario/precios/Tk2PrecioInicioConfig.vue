<template>
  <v-card class="inicio-card" elevation="0">
    <div class="inicio-header">
      <div>
        <h3>Inicio</h3>
        <p>Resumen actual de precios y planes del artículo.</p>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-box">
        <span>Precio activo</span>
        <strong v-if="precio">L {{ money(precio.precio_contado) }}</strong>
        <strong v-else>Sin precio</strong>
      </div>

      <div class="stat-box">
        <span>Planes activos</span>
        <strong>{{ planesActivos }}</strong>
      </div>

      <div class="stat-box">
        <span>Planes desactivados</span>
        <strong>{{ planesInactivos }}</strong>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  precio: Tk2PrecioType | null
  planes: Tk2PrecioPlanType[]
}>()

const planesActivos = computed(() => {
  return props.planes.filter(item => item.estado).length
})

const planesInactivos = computed(() => {
  return props.planes.filter(item => !item.estado).length
})

function money(value: number | string | null | undefined) {
  return Number(value || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
</script>

<style scoped>
.inicio-card {
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
}

.inicio-header h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 900;
  color: #1f2937;
}

.inicio-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 22px;
}

.stat-box {
  flex: 1 1 220px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 18px;
}

.stat-box span {
  display: block;
  color: #64748b;
  font-size: 13px;
}

.stat-box strong {
  display: block;
  margin-top: 8px;
  font-size: 24px;
  color: #111827;
}
</style>
