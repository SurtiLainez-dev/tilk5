<template>
  <div v-if="mostrarBoton" :class="inHeader ? 'notif-header' : 'notif-floating-wrapper'">
    <div class="acciones-flotantes">
      <v-btn v-if="acciones" icon="mdi-ticket-confirmation-outline" color="primary"
          aria-label="Crear ticket" title="Crear ticket" @click="ticket = true" />
      <v-menu
          v-model="menu"
          :location="inHeader ? 'bottom end' : 'top end'"
          :close-on-content-click="false"
      >
        <template #activator="{ props }">
          <v-btn
              aria-label="Notificaciones"
              v-bind="props"
              icon
              :size="inHeader ? 'small' : 'large'"
              class="notif-btn"
              :class="{ shake: avisoNuevo }"
              color="cyan-darken-1"
          >
            <v-badge
                v-if="cantNotificacionesPendientes > 0"
                :content="cantNotificacionesPendientes"
                color="red"
                floating
            >
              <v-icon :size="inHeader ? 21 : 28">mdi-bell-ring-outline</v-icon>
            </v-badge>

            <v-icon v-else :size="inHeader ? 21 : 28">mdi-bell-outline</v-icon>
          </v-btn>
        </template>

        <v-card class="notif-panel" elevation="8">
          <div class="notif-panel-header">
            <div>
              <h3>Notificaciones</h3>
              <p>{{ cantNotificacionesPendientes }} pendientes</p>
            </div>

            <v-btn
                icon="mdi-refresh"
                variant="text"
                size="small"
                @click="getNotificaciones"
            />
          </div>

          <v-divider />

          <div v-if="loading" class="pa-6 text-center">
            <v-progress-circular indeterminate color="cyan-darken-1" />
          </div>

          <div v-else-if="notificacionesOrdenadas.length === 0" class="empty-box">
            <v-icon size="42">mdi-bell-off-outline</v-icon>
            <p>No hay notificaciones</p>
          </div>

          <div v-else class="notif-list">
            <div
                v-for="item in notificacionesOrdenadas"
                :key="item.id"
                class="notif-item"
                :class="{ unread: !Number(item.abierta) }"
                @click="seleccionar(item)"
            >
              <div class="notif-icon">
                <v-icon>
                  {{ Number(item.abierta) ? 'mdi-bell-check-outline' : 'mdi-bell-ring-outline' }}
                </v-icon>
              </div>

              <div class="notif-info">
                <div class="notif-title">
                  {{ item.nombre }}
                </div>

                <div class="notif-detail">
                  {{ item.detalle_breve || 'Sin detalle' }}
                </div>

                <div class="notif-date">
                  {{ formatFecha(item.created_at) }}
                </div>
              </div>

              <div v-if="!Number(item.abierta)" class="notif-dot" />
            </div>
          </div>

          <v-divider />

          <div class="notif-footer">
            <v-btn
                block
                variant="text"
                disabled
                color="cyan-darken-1"
                @click="irPagina"
            >
              Ver todas
            </v-btn>
          </div>
        </v-card>
      </v-menu>
      <v-btn icon="mdi-cog-outline" :size="inHeader ? 'small' : 'large'" color="cyan-darken-1"
          aria-label="Configuración" title="Configuración" :aria-expanded="acciones" @click="acciones = !acciones" />
    </div>
  </div>
  <template v-if="mostrarBoton">
    <TicketGlobalDialog v-model="ticket" />

    <NotificacionModal
        v-model="modal"
        :notificacion="notificacionSeleccionada"
    />
  </template>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useNotificacion, type NotificacionType } from '~/store/notificacion.store'
import TicketGlobalDialog from '~/components/tasks/TicketGlobalDialog.vue'
import NotificacionModal from '~/components/notificaciones/NotificacionModal.vue'

defineProps<{ inHeader?: boolean }>()
const router = useRouter()
const store = useNotificacion()
const route = useRoute()

const mostrarBoton = computed(() => {
  return !['/', '/login'].includes(route.path)
})

const {
  notificacionesOrdenadas,
  loading,
  cantNotificacionesPendientes,
} = storeToRefs(store)

const {
  getNotificaciones,
  abrirNotificacion,
} = store

const menu = ref(false)
const acciones = ref(false)
const ticket = ref(false)
let aviso: ReturnType<typeof setTimeout> | undefined
const avisoNuevo = ref(false)
let audio: AudioContext | undefined

function habilitarSonido() {
  if (!mostrarBoton.value || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume().catch(() => {})
}

let bandejaCargada = false
watch(notificacionesOrdenadas, (nuevas, anteriores) => {
  if (!bandejaCargada || !mostrarBoton.value || document.hidden) return
  const conocidas = new Set(anteriores.map(item => item.id))
  if (!nuevas.some(item => !Number(item.abierta) && !conocidas.has(item.id))) return
  avisoNuevo.value = true
  clearTimeout(aviso)
  aviso = setTimeout(() => { avisoNuevo.value = false }, 6500)
  if (audio?.state !== 'running') return
  const tono = audio.createOscillator()
  const volumen = audio.createGain()
  const inicio = audio.currentTime
  tono.frequency.setValueAtTime(660, inicio)
  tono.frequency.setValueAtTime(880, inicio + 0.13)
  volumen.gain.setValueAtTime(0.09, inicio)
  volumen.gain.exponentialRampToValueAtTime(0.001, inicio + 0.34)
  tono.connect(volumen).connect(audio.destination)
  tono.start(inicio)
  tono.stop(inicio + 0.35)
})
const modal = ref(false)
const notificacionSeleccionada = ref<NotificacionType | null>(null)

const seleccionar = async (item: NotificacionType) => {
  await abrirNotificacion(item)

  await getNotificaciones()

  notificacionSeleccionada.value = {
    ...item,
    abierta: 1,
    abierta_at: new Date().toISOString(),
  }

  modal.value = true

  localStorage.setItem('tk_notificaciones_sync', Date.now().toString())
}

const irPagina = () => {
  menu.value = false
  router.push('/notificaciones')
}

const formatFecha = (fecha?: string) => {
  if (!fecha) return ''

  return new Date(fecha).toLocaleString('es-HN', {
    timeZone: 'America/Tegucigalpa',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

let refrescoRecordatorios: ReturnType<typeof setInterval> | undefined
const syncNotificaciones = async () => {
  if (!mostrarBoton.value) return
  try {
    await getNotificaciones()
    bandejaCargada = true
  } catch {
    // El siguiente refresco reintenta la consulta.
  }
}

const onVisibilityChange = () => {
  if (!document.hidden) {
    syncNotificaciones()
  }
}

const onStorageSync = (event: StorageEvent) => {
  if (event.key === 'tk_notificaciones_sync') {
    syncNotificaciones()
  }
}

onMounted(() => {
  window.addEventListener('pointerdown', habilitarSonido)
  window.addEventListener('keydown', habilitarSonido)
  void syncNotificaciones()

  refrescoRecordatorios = setInterval(onVisibilityChange, 30_000)
  window.addEventListener('focus', syncNotificaciones)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('storage', onStorageSync)
})

onBeforeUnmount(() => {
  clearInterval(refrescoRecordatorios)
  window.removeEventListener('pointerdown', habilitarSonido)
  window.removeEventListener('keydown', habilitarSonido)
  if (audio) void audio.close().catch(() => {})
  clearTimeout(aviso)
  window.removeEventListener('focus', syncNotificaciones)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('storage', onStorageSync)
})
</script>

<style scoped>
.notif-floating-wrapper {
  position: fixed;
  right: 28px;
  bottom: 28px;
  z-index: 3000;
}

.notif-btn {
  width: 68px;
  height: 68px;
  box-shadow: 0 8px 24px rgba(0, 172, 193, 0.35);
}

.shake {
  animation: bellShake 1.4s infinite;
}

@keyframes bellShake {
  0% { transform: rotate(0); }
  10% { transform: rotate(12deg); }
  20% { transform: rotate(-12deg); }
  30% { transform: rotate(8deg); }
  40% { transform: rotate(-8deg); }
  50% { transform: rotate(4deg); }
  60% { transform: rotate(0); }
  100% { transform: rotate(0); }
}

.notif-panel {
  width: 390px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  overflow: hidden;
}

.notif-panel-header {
  padding: 16px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f3efe8;
}

.notif-panel-header h3 {
  margin: 0;
  font-size: 18px;
  color: #263238;
}

.notif-panel-header p {
  margin: 3px 0 0;
  color: #607d8b;
  font-size: 13px;
}

.notif-list {
  max-height: 420px;
  overflow-y: auto;
}

.notif-item {
  display: grid;
  grid-template-columns: 42px 1fr 10px;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid #eef1f4;
  transition: background 0.2s ease;
}

.notif-item:hover {
  background: #f8fbfd;
}

.notif-item.unread {
  background: #effbff;
}

.notif-icon {
  width: 38px;
  height: 38px;
  background: #e0f7fa;
  color: #00acc1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.notif-title {
  font-weight: 700;
  color: #263238;
  font-size: 14px;
}

.notif-detail {
  color: #607d8b;
  font-size: 13px;
  margin-top: 3px;
  line-height: 1.3;
}

.notif-date {
  color: #9aa6b2;
  font-size: 11px;
  margin-top: 5px;
}

.notif-dot {
  width: 9px;
  height: 9px;
  background: #00acc1;
  border-radius: 50%;
  align-self: center;
}

.empty-box {
  text-align: center;
  padding: 34px 18px;
  color: #8a97a5;
}

.notif-footer {
  padding: 8px;
}

@media (max-width: 700px) {
  .notif-floating-wrapper {
    right: 16px;
    bottom: 16px;
  }

  .notif-btn {
    width: 58px;
    height: 58px;
  }

  .notif-panel {
    width: calc(100vw - 24px);
  }

  .notif-list {
    max-height: 65vh;
  }
}
.notif-header .acciones-flotantes > .v-btn {
  width: 36px;
  height: 36px;
  background: #ffffff14 !important;
  color: white !important;
  box-shadow: none;
}
.acciones-flotantes { display: flex; align-items: center; gap: 8px; }
</style>
