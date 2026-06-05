<template>
  <div class="notificaciones-page">
    <div class="notificaciones-container">
      <div class="notificaciones-header">
        <div>
          <h2>Notificaciones</h2>
          <p>Centro de avisos y actividades del sistema</p>
        </div>

        <v-chip color="cyan-darken-1" class="text-white">
          {{ cantNotificacionesPendientes }} pendientes
        </v-chip>
      </div>

      <div class="stats-grid">
        <v-card flat class="stat-card">
          <span>Total</span>
          <strong>{{ cantNotificaciones }}</strong>
        </v-card>

        <v-card flat class="stat-card">
          <span>Abiertas</span>
          <strong>{{ cantNotificacionesAbiertas }}</strong>
        </v-card>

        <v-card flat class="stat-card">
          <span>Pendientes</span>
          <strong>{{ cantNotificacionesPendientes }}</strong>
        </v-card>
      </div>

      <v-card flat class="notification-list">
        <div v-if="loading" class="pa-8 text-center">
          <v-progress-circular indeterminate color="cyan-darken-1" />
        </div>

        <div v-else-if="Notificaciones.length === 0" class="empty-box">
          <v-icon size="46">mdi-bell-outline</v-icon>
          <h3>No hay notificaciones</h3>
          <p>Cuando tengas avisos nuevos aparecerán aquí.</p>
        </div>

        <template v-else>
          <div
              v-for="item in Notificaciones"
              :key="item.id"
              class="notification-item"
              :class="{ unread: !item.abierta }"
              @click="verNotificacion(item)"
          >
            <div class="notification-icon">
              <v-icon>
                {{ item.abierta ? 'mdi-bell-check-outline' : 'mdi-bell-ring-outline' }}
              </v-icon>
            </div>

            <div class="notification-content">
              <div class="notification-title-row">
                <h4>{{ item.nombre }}</h4>

                <v-chip
                    v-if="!item.abierta"
                    size="x-small"
                    color="cyan-darken-1"
                    class="text-white"
                >
                  Nueva
                </v-chip>
              </div>

              <p class="brief">
                {{ item.detalle_breve || 'Sin detalle breve' }}
              </p>

              <p v-if="item.detalle_largo" class="long">
                {{ item.detalle_largo }}
              </p>

              <span class="date">
                {{ formatFecha(item.created_at) }}
              </span>
            </div>

            <v-icon class="arrow">mdi-chevron-right</v-icon>
          </div>
        </template>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useNotificacion, type NotificacionType } from '~/store/notificacion.store'

const router = useRouter()
const notificacionStore = useNotificacion()

const {
  Notificaciones,
  loading,
  cantNotificaciones,
  cantNotificacionesAbiertas,
  cantNotificacionesPendientes,
} = storeToRefs(notificacionStore)

const { getNotificaciones, abrirNotificacion } = notificacionStore

onMounted(() => {
  getNotificaciones()
})

const verNotificacion = async (item: NotificacionType) => {
  await abrirNotificacion(item)

  if (item.ruta) {
    if (item.parametro) {
      router.push(`${item.ruta}/${item.parametro}`)
    } else {
      router.push(item.ruta)
    }
  }
}

const formatFecha = (fecha?: string) => {
  if (!fecha) return ''

  return new Date(fecha).toLocaleString('es-HN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.notificaciones-page {
  min-height: 100vh;
  background: #f3f6f9;
  padding: 34px 18px;
}

.notificaciones-container {
  max-width: 860px;
  margin: 0 auto;
}

.notificaciones-header {
  background: #f3efe8;
  border: 1px solid #dde3ea;
  padding: 24px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.notificaciones-header h2 {
  margin: 0;
  font-size: 28px;
  color: #263238;
}

.notificaciones-header p {
  margin: 6px 0 0;
  color: #667085;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin: 18px 0;
}

.stat-card {
  padding: 18px;
  border-top: 4px solid #00acc1;
  border-radius: 0;
}

.stat-card span {
  display: block;
  font-size: 13px;
  color: #7a8794;
}

.stat-card strong {
  font-size: 28px;
  color: #263238;
}

.notification-list {
  border-radius: 0;
  border: 1px solid #dde3ea;
  overflow: hidden;
}

.notification-item {
  display: grid;
  grid-template-columns: 54px 1fr 30px;
  gap: 16px;
  padding: 22px 24px;
  border-bottom: 1px solid #eef1f4;
  cursor: pointer;
  transition: background 0.2s ease;
}

.notification-item:hover {
  background: #f8fbfd;
}

.notification-item.unread {
  background: #f0fbff;
  border-left: 4px solid #00acc1;
}

.notification-icon {
  width: 44px;
  height: 44px;
  background: #e8f7fa;
  color: #00acc1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-title-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.notification-title-row h4 {
  margin: 0;
  font-size: 17px;
  color: #263238;
}

.brief {
  margin: 6px 0;
  color: #52606d;
}

.long {
  margin: 6px 0;
  color: #7a8794;
  font-size: 14px;
}

.date {
  font-size: 12px;
  color: #98a2b3;
}

.arrow {
  color: #98a2b3;
  align-self: center;
}

.empty-box {
  text-align: center;
  padding: 60px 20px;
  color: #7a8794;
}

.empty-box h3 {
  margin: 14px 0 6px;
  color: #263238;
}

@media (max-width: 700px) {
  .notificaciones-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .notification-item {
    grid-template-columns: 44px 1fr;
  }

  .arrow {
    display: none;
  }
}
</style>
