<template>
  <v-card class="historial-card" elevation="0">
    <div class="historial-header">
      <div>
        <h3>Historial de precios</h3>
        <p>Precios base y planes desactivados del artículo.</p>
      </div>

      <v-btn
          color="primary"
          variant="tonal"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="cargarHistorial"
      >
        Actualizar
      </v-btn>
    </div>

    <v-alert
        v-if="error"
        type="error"
        variant="tonal"
        class="mb-4"
    >
      {{ error }}
    </v-alert>

    <v-progress-linear
        v-if="loading"
        indeterminate
        color="primary"
        class="mb-4"
    />

    <!-- PRECIOS BASE DESACTIVADOS -->
    <section class="section-box">
      <h4>Precios base desactivados</h4>

      <div v-if="precios.length" class="items-list">
        <v-card
            v-for="precioItem in precios"
            :key="precioItem.id"
            class="history-item"
            elevation="0"
        >
          <div class="item-main">
            <div>
              <strong>Precio #{{ precioItem.id }}</strong>
              <span>{{ formatDate(precioItem.created_at) }}</span>
            </div>

            <v-chip
                color="grey"
                variant="tonal"
                size="small"
            >
              Desactivado
            </v-chip>
          </div>

          <div class="info-grid">
            <Info
                label="Costo"
                :value="`L ${money(precioItem.precio_costo)}`"
            />

            <Info
                label="Gastos admin."
                :value="`L ${money(precioItem.costos_administrativos)}`"
            />

            <Info
                label="Precio gravado"
                :value="`L ${money(precioItem.precio_gravado)}`"
            />

            <Info
                label="Ganancia"
                :value="`L ${money(precioItem.ganancia)}`"
            />

            <Info
                label="% Ganancia"
                :value="`${money(precioItem.procentaje_ganancia)}%`"
            />

            <Info
                label="Contado"
                :value="`L ${money(precioItem.precio_contado)}`"
            />

            <Info
                label="Online"
                :value="
                  precioItem.precio_online
                    ? `L ${money(precioItem.precio_online)}`
                    : '—'
                "
            />

            <Info
                label="Descuento máx."
                :value="`L ${money(precioItem.maximo_descuento)}`"
            />

            <Info
                label="% Desc."
                :value="`${money(precioItem.procentaje_descuento)}%`"
            />
          </div>
        </v-card>
      </div>

      <div v-else class="empty-box">
        No hay precios base desactivados.
      </div>
    </section>

    <!-- PLANES DESACTIVADOS -->
    <section class="section-box">
      <h4>Planes desactivados</h4>

      <div v-if="planes.length" class="items-list">
        <v-card
            v-for="plan in planes"
            :key="plan.id"
            class="history-item"
            elevation="0"
        >
          <div class="item-main">
            <div>
              <strong>{{ plan.nombre }}</strong>

              <span>
                Plan #{{ plan.id }}
                ·
                Precio base #{{ plan.tk2_precio_id }}
              </span>
            </div>

            <div class="chips">
              <v-chip
                  size="small"
                  variant="tonal"
              >
                {{ plan.tipo_venta }}
              </v-chip>

              <v-chip
                  size="small"
                  variant="tonal"
              >
                {{ plan.tipo_calculo }}
              </v-chip>

              <v-chip
                  color="grey"
                  size="small"
                  variant="tonal"
              >
                Desactivado
              </v-chip>
            </div>
          </div>

          <div class="info-grid">
            <Info
                label="Precio final"
                :value="`L ${money(plan.precio_final)}`"
            />

            <Info
                label="Plazo"
                :value="`${plan.plazo_meses || 0} meses`"
            />

            <Info
                label="Cuotas"
                :value="String(plan.cantidad_cuotas || 0)"
            />

            <Info
                label="Cuota"
                :value="`L ${money(plan.cuota)}`"
            />

            <Info
                label="Prima"
                :value="`L ${money(plan.prima)}`"
            />

            <Info
                label="% Prima mín."
                :value="`${money(plan.prima_minima_porcentaje)}%`"
            />

            <Info
                label="Interés anual"
                :value="`${money(plan.tasa_interes_anual)}%`"
            />

            <Info
                label="Fecha inicio"
                :value="formatDate(plan.fecha_inicio)"
            />

            <Info
                label="Fecha fin"
                :value="formatDate(plan.fecha_fin)"
            />

            <Info
                label="Sucursales"
                :value="mostrarSucursales(plan.sucursales)"
            />
          </div>

          <div
              v-if="plan.precio"
              class="belongs-box"
          >
            <strong>Precio al que pertenecía:</strong>

            <span>
              Costo L {{ money(plan.precio.precio_costo) }}
              ·
              Contado L {{ money(plan.precio.precio_contado) }}
              ·
              Precio #{{ plan.precio.id }}
            </span>
          </div>

          <div
              v-if="plan.comentario"
              class="comentario-html"
              v-html="plan.comentario"
          />

          <!--
            SOLO LOS PLANES DE CUOTA NIVELADA
            PUEDEN CREARSE NUEVAMENTE
          -->
          <div
              v-if="esCuotaNivelada(plan)"
              class="plan-actions"
          >
            <v-btn
                color="cyan"
                variant="tonal"
                prepend-icon="mdi-content-copy"
                @click="crearPlanSimilar(plan)"
            >
              Crear plan similar
            </v-btn>
          </div>
        </v-card>
      </div>

      <div v-else class="empty-box">
        No hay planes desactivados.
      </div>
    </section>

    <!--
      ÚNICO MODAL UTILIZADO DESDE HISTORIAL
    -->
    <Tk2PrecioPlanCuotasNiveladasModal
        v-model="dialogCuotasNiveladas"
        :precio="props.precio"
        :plan-base="planOrigen"
        :loading="props.loading"
        @guardar="guardarNuevoPlan"
    />
  </v-card>
</template>

<script setup lang="ts">
import {
  defineComponent,
  h,
  onMounted,
  ref,
} from 'vue'

import { useRoute } from 'vue-router'
import { useInventarioStore } from '~/store/inventario.store'

import Tk2PrecioPlanCuotasNiveladasModal
  from '~/components/contabilidad/inventario/precios/Tk2PrecioPlanCuotasNiveladasModal.vue'

import type {
  Tk2PrecioType,
  Tk2PrecioPlanType,
} from '@apptypes/api/inventario/ArticuloType'

const props = defineProps<{
  articulo: any
  precio: Tk2PrecioType | null
  loading?: boolean
}>()

const emit = defineEmits<{
  guardarPlan: [data: any]
}>()

const route = useRoute()
const inventario = useInventarioStore()

const loading = ref(false)
const error = ref('')

const precios = ref<any[]>([])
const planes = ref<Tk2PrecioPlanType[]>([])

const dialogCuotasNiveladas = ref(false)

const planOrigen = ref<Tk2PrecioPlanType | null>(null)

const Info = defineComponent({
  props: {
    label: {
      type: String,
      required: true,
    },

    value: {
      type: String,
      required: true,
    },
  },

  setup(itemProps) {
    return () =>
        h(
            'div',
            {
              class: 'info-item',
            },
            [
              h('span', itemProps.label),
              h('strong', itemProps.value),
            ]
        )
  },
})

onMounted(() => {
  cargarHistorial()
})

async function cargarHistorial() {
  try {
    loading.value = true
    error.value = ''

    const cod = String(
        route.params.cod ||
        props.articulo?.codigo_sistema ||
        props.articulo?.cod ||
        ''
    )

    const res = await inventario.historialPrecioArticulo(cod)

    precios.value =
        res?.precios_desactivados || []

    planes.value =
        res?.planes_desactivados || []

  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        'No se pudo cargar el historial de precios.'
  } finally {
    loading.value = false
  }
}

function esCuotaNivelada(
    plan: Tk2PrecioPlanType
) {
  return String(plan.tipo_calculo || '')
      .toUpperCase() === 'CUOTA_NIVELADA'
}

function crearPlanSimilar(
    plan: Tk2PrecioPlanType
) {
  if (!esCuotaNivelada(plan)) return

  if (!props.precio?.id || !props.precio?.estado) {
    error.value =
        'Debes tener un precio base activo para crear el nuevo plan.'

    return
  }

  planOrigen.value = plan

  dialogCuotasNiveladas.value = true
}

function guardarNuevoPlan(data: any) {
  emit('guardarPlan', {
    ...data,

    /*
     * IMPORTANTE:
     *
     * El nuevo plan pertenece al PRECIO ACTIVO.
     * Nunca al precio histórico.
     */
    tk2_precio_id: props.precio?.id || null,
  })

  dialogCuotasNiveladas.value = false
  planOrigen.value = null
}

function money(
    value: number | string | null | undefined
) {
  return Number(value || 0).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
  )
}

function formatDate(
    value: string | null | undefined
) {
  if (!value) return '—'

  return String(value).slice(0, 10)
}

function mostrarSucursales(value: any) {
  if (
      !value ||
      !Array.isArray(value) ||
      !value.length
  ) {
    return 'Todas'
  }

  return value.join(', ')
}
</script>

<style scoped>
.historial-card {
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 20px;
}

.historial-header {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: flex-start;
  margin-bottom: 18px;
}

.historial-header h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: #1f2937;
}

.historial-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.section-box {
  margin-top: 18px;
}

.section-box h4 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 900;
  color: #111827;
}

.items-list {
  display: grid;
  gap: 14px;
}

.history-item {
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 16px;
  background: #fbfdff;
}

.item-main {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.item-main strong {
  display: block;
  font-size: 17px;
  color: #111827;
}

.item-main span {
  display: block;
  margin-top: 4px;
  color: #64748b;
  font-size: 13px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.info-item {
  background: #f8fafc;
  border-radius: 13px;
  padding: 12px;
}

.info-item span {
  display: block;
  color: #64748b;
  font-size: 12px;
}

.info-item strong {
  display: block;
  margin-top: 5px;
  color: #111827;
  font-size: 15px;
}

.belongs-box {
  margin-top: 12px;
  background: #ecfeff;
  border: 1px solid #bae6fd;
  border-radius: 14px;
  padding: 12px;
  color: #0f172a;
}

.belongs-box strong {
  display: block;
  margin-bottom: 4px;
}

.belongs-box span {
  color: #334155;
}

.comentario-html {
  margin-top: 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #e5e7eb;
  padding: 14px;
  color: #334155;
}

.plan-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.empty-box {
  min-height: 130px;
  border: 1px dashed #cbd5e1;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #94a3b8;
  text-align: center;
}

@media (max-width: 1000px) {
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .item-main {
    flex-direction: column;
  }

  .chips {
    justify-content: flex-start;
  }
}

@media (max-width: 560px) {
  .historial-card {
    padding: 14px;
  }

  .historial-header {
    flex-direction: column;
  }

  .historial-header .v-btn {
    width: 100%;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .plan-actions {
    display: block;
  }

  .plan-actions .v-btn {
    width: 100%;
  }
}
</style>
