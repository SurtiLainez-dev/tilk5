<template>
  <div class="traspasos-lotes">
    <v-card class="lotes-card" rounded="xl" elevation="0">
      <div class="lotes-head">
        <div>
          <div class="lotes-kicker">SAC · Traspasos</div>
          <h2 class="lotes-title">Lotes creados</h2>
          <p class="lotes-subtitle">
            Lista de lotes creados. Puede buscar por código, estado, solicitante,
            identidad, cliente, chasis, motor, modelo, marca o color.
          </p>
        </div>

        <v-card class="lotes-summary" rounded="xl" elevation="0">
          <div class="summary-label">Total lotes</div>
          <div class="summary-value">{{ filteredItems.length }}</div>
        </v-card>
      </div>

      <div class="lotes-toolbar">
        <v-text-field
            v-model="search"
            label="Buscar lote"
            placeholder="Código, estado, solicitante, identidad, chasis, motor..."
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-magnify"
            hide-details
            clearable
            class="lotes-search"
        >
          <template #append-inner>
            <v-icon
                icon="mdi-reload"
                class="cursor-pointer"
                color="indigo"
                @click="loadLotes"
            />
          </template>
        </v-text-field>

        <v-chip size="large" label class="font-weight-bold">
          {{ filteredItems.length }} resultado(s)
        </v-chip>
      </div>

      <div v-if="loading" class="loading-box">
        <v-progress-circular indeterminate color="primary" />
      </div>

      <div v-else-if="filteredItems.length" class="lotes-list">
        <div
            v-for="lote in filteredItems"
            :key="lote.id"
            class="lote-item"
        >
          <div class="lote-main">
            <div class="lote-top">
              <div>
                <div class="lote-code">{{ lote.cod || '—' }}</div>

                <div class="lote-meta">
                  {{ formatFecha(lote.fecha_enviado_bufete || lote.created_at) }}
                  · {{ getCantidad(lote) }} traspaso(s)
                </div>
              </div>

              <v-chip
                  :color="getEstadoColor(lote.estado_lote)"
                  variant="tonal"
                  label
                  size="small"
                  class="font-weight-bold"
              >
                {{ lote.estado_lote || 'CREADO' }}
              </v-chip>
            </div>

            <div v-if="lote.comentario" class="lote-comment">
              {{ lote.comentario }}
            </div>

            <div class="solicitantes">
              <div
                  v-for="cuerpo in lote.cuerpos || []"
                  :key="cuerpo.id"
                  @click="selectTraspaso(cuerpo)"
                  class="solicitante-line"
              >
                <div class="solicitante-main">
                  <div class="solicitante-name">
                    <v-icon size="15">mdi-account-outline</v-icon>
                    <span>
                {{ cuerpo?.traspaso?.nombre_solicitante || 'Sin solicitante' }}
              </span>
                  </div>

                  <div class="solicitante-sub">
                    <span>{{ cuerpo?.traspaso?.cod || '—' }}</span>

                    <template v-if="cuerpo?.traspaso?.cliente?.nombre">
                      <span>· Cliente: {{ cuerpo.traspaso.cliente.nombre }}</span>
                    </template>

                    <template v-if="cuerpo?.traspaso?.cliente?.identidad">
                      <span>· DNI: {{ cuerpo.traspaso.cliente.identidad }}</span>
                    </template>
                  </div>

                  <div class="moto-sub">
              <span>
                {{ getMotoLabel(cuerpo?.traspaso?.motocicleta) }}
              </span>

                    <template v-if="cuerpo?.traspaso?.motocicleta?.chasis">
                      <span>· Chasis: {{ cuerpo.traspaso.motocicleta.chasis }}</span>
                    </template>

                    <template v-if="cuerpo?.traspaso?.motocicleta?.motor">
                      <span>· Motor: {{ cuerpo.traspaso.motocicleta.motor }}</span>
                    </template>

                    <template v-if="cuerpo?.traspaso?.motocicleta?.color">
                      <span>· Color: {{ cuerpo.traspaso.motocicleta.color }}</span>
                    </template>
                  </div>
                </div>

                <v-chip
                    size="x-small"
                    :color="getCuerpoEstadoColor(cuerpo.estado)"
                    variant="tonal"
                    label
                    class="font-weight-bold"
                >
                  {{ cuerpo.estado }}
                </v-chip>
              </div>
            </div>
          </div>

          <div class="lote-action">
            <v-btn
                icon="mdi-chevron-right"
                variant="text"
                color="primary"
                size="small"
                @click.stop="emit('open-lote', lote)"
            />
          </div>
        </div>
      </div>

      <div v-else class="empty-box">
        <v-icon size="42">mdi-package-variant-closed</v-icon>
        <div class="empty-title">No hay lotes para mostrar</div>
        <div class="empty-text">
          No se encontraron lotes de traspasos.
        </div>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { TraspasosService } from '~/services/sac/traspasos/traspasos.service'
import {ProcesoTraspasoType} from "@apptypes/response/sac/ProcesoTraspasoResponse";

type LoteTraspaso = {
  id?: number
  cod?: string
  comentario?: string | null
  estado_lote?: string
  fecha_enviado_bufete?: string | null
  fecha_retornado_bufete?: string | null
  fecha_enviado_ip?: string | null
  fecha_inscrita_ip?: string | null
  fecha_recibida?: string | null
  created_at?: string
  updated_at?: string
  cantidad?: number
  cuerpos?: any[]
}

const emit = defineEmits<{
  (e: 'open-lote', item: LoteTraspaso): void
  (e: 'open-row', item: ProcesoTraspasoType): void
}>()

const { getDataLotesTraspasos } = TraspasosService()

const search = ref('')
const loading = ref(false)
const lotes = ref<LoteTraspaso[]>([])

onMounted(async () => {
  await loadLotes()
})

async function loadLotes() {
  loading.value = true

  try {
    const data = await getDataLotesTraspasos()
    lotes.value = data?.lotes || []
  } finally {
    loading.value = false
  }
}

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()

  if (!q) return lotes.value

  return lotes.value.filter((lote: any) => {
    const cuerposText = (lote.cuerpos || [])
        .map((cuerpo: any) => {
          const t = cuerpo?.traspaso || {}
          const cliente = t?.cliente || {}
          const moto = t?.motocicleta || {}
          const venta = t?.venta || {}

          return [
            cuerpo.estado,
            t.cod,
            t.estado,
            t.nombre_solicitante,
            t.telefono,
            t.email,
            cliente.nombre,
            cliente.identidad,
            venta.cod,
            venta.sucursal,
            moto.placa,
            moto.chasis,
            moto.motor,
            moto.color,
            moto.modelo,
            moto.marca,
          ].filter(Boolean).join(' ')
        })
        .join(' ')

    const loteText = [
      lote.id,
      lote.cod,
      lote.estado_lote,
      lote.comentario,
      lote.fecha_enviado_bufete,
      lote.fecha_retornado_bufete,
      lote.fecha_enviado_ip,
      lote.fecha_inscrita_ip,
      lote.fecha_recibida,
      lote.created_at,
      lote.updated_at,
      cuerposText,
    ].filter(Boolean).join(' ').toLowerCase()

    return loteText.includes(q)
  })
})

function getCantidad(lote: any) {
  if (lote?.cantidad !== undefined && lote?.cantidad !== null) return lote.cantidad
  return Array.isArray(lote?.cuerpos) ? lote.cuerpos.length : 0
}

function getMotoLabel(moto: any) {
  const marca = moto?.marca || ''
  const modelo = moto?.modelo || ''

  const full = `${marca} ${modelo}`.trim()

  if (full) return full
  if (moto?.placa) return `Placa ${moto.placa}`

  return 'Sin motocicleta'
}

function formatFecha(value?: string | null) {
  if (!value) return '—'

  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value

  return new Intl.DateTimeFormat('es-HN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

function getEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'CREADO') return 'grey-darken-1'
  if (value === 'ENVIADO BUFETE') return 'blue-darken-2'
  if (value === 'RETORNADO BUFETE') return 'purple-darken-2'
  if (value === 'ENVIADO AL IP') return 'cyan-darken-2'
  if (value === 'INSCRITO EN IP') return 'amber-darken-2'
  if (value === 'RECIBIDO') return 'green-darken-2'

  return 'primary'
}

function getCuerpoEstadoColor(estado?: string) {
  const value = String(estado || '').toUpperCase()

  if (value === 'ENVIADA') return 'blue-darken-2'
  if (value === 'OK') return 'green-darken-2'
  if (value === 'RECHAZADA') return 'red-darken-2'

  return 'primary'
}

const selectTraspaso = ( cuerpo: any)=>{
  emit('open-row', event, cuerpo.traspaso)
}
</script>

<style scoped>
.traspasos-lotes {
  width: 100%;
}

.lotes-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: rgba(255, 255, 255, .96);
  box-shadow: 0 14px 35px rgba(15, 23, 42, .05);
}

.lotes-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 20px;
}

.lotes-kicker {
  display: inline-flex;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(15, 79, 151, .10);
  color: #0f4f97;
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 12px;
}

.lotes-title {
  color: #16324f;
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 900;
  line-height: 1.1;
}

.lotes-subtitle {
  color: rgba(15, 23, 42, .68);
  max-width: 760px;
  margin-top: 8px;
  line-height: 1.6;
}

.lotes-summary {
  min-width: 220px;
  padding: 16px 18px;
  background: linear-gradient(135deg, rgba(15,79,151,.10), rgba(255,140,0,.08));
  border: 1px solid rgba(15, 23, 42, .06);
}

.summary-label {
  color: rgba(15, 23, 42, .62);
  font-size: 13px;
  font-weight: 800;
}

.summary-value {
  color: #16324f;
  font-size: 34px;
  font-weight: 900;
  line-height: 1;
  margin-top: 6px;
}

.lotes-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
  margin-bottom: 18px;
}

.lotes-search {
  max-width: 680px;
}

.loading-box,
.empty-box {
  min-height: 260px;
  display: grid;
  place-items: center;
  text-align: center;
  color: rgba(15, 23, 42, .58);
}

.empty-title {
  color: #16324f;
  font-weight: 900;
  font-size: 18px;
  margin-top: 10px;
}

.empty-text {
  font-size: 14px;
  margin-top: 4px;
}

.lotes-list {
  display: grid;
  gap: 14px;
}

.lote-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid rgba(15, 23, 42, .08);
  background: #f8fafc;
  border-radius: 20px;
  padding: 16px;
  text-align: left;
  cursor: pointer;
  transition: .2s ease;
}

.lote-item:hover {
  transform: translateY(-2px);
  background: #f1f5f9;
  box-shadow: 0 12px 28px rgba(15, 23, 42, .07);
}

.lote-main {
  flex: 1;
  min-width: 0;
}

.lote-top {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 8px;
}

.lote-code {
  color: #0f4f97;
  font-weight: 900;
  font-size: 18px;
}

.lote-meta {
  color: rgba(15, 23, 42, .58);
  font-size: 13px;
  margin-top: 3px;
}

.lote-comment {
  background: white;
  border: 1px solid rgba(15, 23, 42, .06);
  border-radius: 12px;
  padding: 9px 11px;
  color: rgba(15, 23, 42, .72);
  font-size: 13px;
  margin-bottom: 10px;
}

.solicitantes {
  display: grid;
  gap: 8px;
}

.solicitante-line {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  color: #16324f;
  background: white;
  border: 1px solid rgba(15, 23, 42, .06);
  border-radius: 14px;
  padding: 10px 12px;
}

.solicitante-main {
  min-width: 0;
}

.solicitante-name {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #16324f;
  font-size: 13px;
  font-weight: 900;
}

.solicitante-sub,
.moto-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  color: rgba(15, 23, 42, .58);
  font-size: 12px;
  font-weight: 600;
  margin-top: 3px;
}

.moto-sub {
  color: rgba(15, 79, 151, .72);
}

.lote-action {
  color: #0f4f97;
}

@media (max-width: 960px) {
  .lotes-head,
  .lotes-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .lotes-search {
    max-width: 100%;
  }

  .lote-top {
    flex-direction: column;
  }
}

@media (max-width: 600px) {
  .lotes-card {
    padding: 14px;
  }

  .lote-item {
    padding: 14px;
  }

  .solicitante-line {
    flex-direction: column;
  }
}
</style>
