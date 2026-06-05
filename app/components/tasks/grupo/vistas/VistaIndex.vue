<template>
  <div class="grupo-index">

    <div class="grupo-content">
      <v-row>
        <v-col cols="12" md="4">
          <div class="stat-card">
            <span>Total de tareas</span>
            <strong>{{ detalle?.total_tareas || 0 }}</strong>
            <p>Tareas registradas en este grupo</p>
          </div>
        </v-col>

        <v-col cols="12" md="4">
          <div class="stat-card">
            <span>Usuarios asociados</span>
            <strong>{{ detalle?.usuarios?.length || 0 }}</strong>
            <p>Usuarios que pertenecen al grupo</p>
          </div>
        </v-col>

        <v-col cols="12" md="4">
          <div class="stat-card">
            <span>Responsable</span>
            <strong class="responsable-text">{{ responsable?.usuario || 'Sin responsable' }}</strong>
            <p>Administrador principal del grupo</p>
          </div>
        </v-col>
      </v-row>

      <v-row class="mt-4">
        <v-col
            v-for="estado in detalle?.tareas_por_estado || []"
            :key="estado.id"
            cols="12"
            sm="6"
            md="3"
        >
          <div class="estado-card">
            <span>{{ estado.nombre }}</span>
            <strong>{{ estado.total }}</strong>
          </div>
        </v-col>
      </v-row>

    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTKStore } from '~/store/tk/tk.store'
import { storeToRefs } from 'pinia'

const tkStore = useTKStore()

const {
  Grupo,
  DetalleGrupo,
} = storeToRefs(tkStore)

const grupo = computed(() => Grupo.value)
const detalle = computed(() => DetalleGrupo.value)

const responsable = computed(() => {
  return detalle.value?.usuarios?.find((u: any) => Number(u.es_responsable)) || null
})

const initials = computed(() => {
  const title = grupo.value?.titulo || grupo.value?.nombre || 'GR'

  return String(title)
      .split(/[.\s]/)
      .filter(Boolean)
      .map((x: string) => x[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
})

const getInitials = (name: string) => {
  return String(name || 'NA')
      .split(/[.\s]/)
      .filter(Boolean)
      .map((x: string) => x[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
}
</script>

<style scoped>
.grupo-index {
  min-height: 100%;
  background-color: #f4efe8;
  background-image: radial-gradient(#ddd4c8 1px, transparent 1px);
  background-size: 18px 18px;
}

.grupo-header {
  min-height: 96px;
  padding: 22px 32px;
  display: flex;
  align-items: center;
  gap: 18px;
  background: #f6f1ea;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.avatar-text {
  font-weight: 800;
  color: #39424e;
}

.grupo-info {
  flex: 1;
  min-width: 0;
}

.grupo-info h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 900;
  color: #263238;
}

.grupo-info p {
  margin: 6px 0 0;
  font-size: 14px;
  color: #34495e;
  text-transform: uppercase;
}

.grupo-actions {
  display: flex;
  gap: 4px;
}

.grupo-content {
  padding: 32px;
}

.stat-card,
.estado-card {
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid #ebe3d9;
  border-radius: 18px;
  padding: 28px;
}

.stat-card span,
.estado-card span {
  display: block;
  color: #607086;
  font-size: 18px;
}

.stat-card strong {
  display: block;
  margin-top: 18px;
  font-size: 44px;
  color: #202938;
}

.stat-card p {
  margin: 14px 0 0;
  color: #607086;
  font-size: 16px;
}

.responsable-text {
  font-size: 24px !important;
  line-height: 1.2;
}

.estado-card strong {
  display: block;
  margin-top: 10px;
  font-size: 34px;
  color: #202938;
}

.usuarios-box {
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid #ebe3d9;
  border-radius: 18px;
  padding: 24px;
}

.usuarios-box h3 {
  margin: 0 0 18px;
  font-size: 20px;
  color: #263238;
}

.usuario-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #eee5dc;
}

.usuario-item:last-child {
  border-bottom: none;
}

.usuario-item strong {
  color: #263238;
}

.usuario-item p {
  margin: 2px 0 0;
  color: #718096;
  font-size: 12px;
}

@media (max-width: 700px) {
  .grupo-header {
    padding: 16px;
    align-items: flex-start;
  }

  .grupo-info h2 {
    font-size: 20px;
  }

  .grupo-actions {
    flex-direction: column;
  }

  .grupo-content {
    padding: 18px;
  }

  .stat-card strong {
    font-size: 34px;
  }
}
</style>
