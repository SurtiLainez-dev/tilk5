
<script setup lang="ts">
import { computed } from 'vue'
import type { PlanInventario} from "@apptypes/response/inventario/inventario-vendedor";
import { formatoLempiras} from "@apptypes/response/inventario/inventario-vendedor";

const props = defineProps<{
  planes: PlanInventario[]
  precioContado?: number | null
}>()

const promociones = computed(() =>
    props.planes.filter(p =>
        p.tipo_venta === 'PROMOCION_CONTADO' ||
        p.tipo_calculo === 'PROMOCION_CONTADO'
    )
)

const contado = computed(() =>
    props.planes.filter(p =>
        p.tipo_venta === 'CONTADO' &&
        !promociones.value.some(x => x.id === p.id)
    )
)

const cuotas = computed(() =>
    props.planes.filter(p =>
        !promociones.value.some(x => x.id === p.id) &&
        !contado.value.some(x => x.id === p.id)
    )
)

function fecha(valor: string | null) {
  if (!valor) return ''
  return valor.substring(0, 10).split('-').reverse().join('/')
}
</script>

<template>
  <div class="d-flex flex-column ga-3">
    <v-card variant="tonal" color="primary" rounded="lg">
      <v-card-text class="pa-3">
        <div class="text-caption">Precio regular de contado</div>
        <div class="text-h5 font-weight-bold">
          {{ formatoLempiras(precioContado) }}
        </div>
      </v-card-text>
    </v-card>

    <template v-if="promociones.length">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-tag-outline" color="success" />
        <strong class="text-body-2">Promociones de contado</strong>
      </div>

      <v-card
          v-for="plan in promociones"
          :key="plan.id"
          variant="outlined"
          rounded="lg"
          class="pa-3"
      >
        <div class="d-flex justify-space-between align-center">
          <strong class="text-body-2">{{ plan.nombre }}</strong>
          <v-chip size="x-small" color="success" variant="tonal">
            Promoción
          </v-chip>
        </div>

        <div class="text-h5 font-weight-bold text-success mt-2">
          {{ formatoLempiras(plan.precio_final) }}
        </div>

        <div
            v-if="Number(plan.descuento_monto) > 0"
            class="text-caption mt-1"
        >
          Descuento: {{ formatoLempiras(plan.descuento_monto) }}
        </div>

        <div v-if="plan.fecha_fin" class="text-caption mt-1">
          Vence: {{ fecha(plan.fecha_fin) }}
        </div>

        <div v-if="plan.comentario" class="text-caption mt-2">
          {{ plan.comentario }}
        </div>
      </v-card>
    </template>

    <template v-if="contado.length">
      <strong class="text-body-2">Otros planes de contado</strong>

      <v-card
          v-for="plan in contado"
          :key="plan.id"
          variant="outlined"
          rounded="lg"
          class="pa-3"
      >
        <strong class="text-body-2">{{ plan.nombre }}</strong>
        <div class="text-h6 font-weight-bold mt-1">
          {{ formatoLempiras(plan.precio_final) }}
        </div>
      </v-card>
    </template>

    <template v-if="cuotas.length">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-credit-card-outline" color="primary" />
        <strong class="text-body-2">
          Contado a pagos y financiamiento
        </strong>
      </div>

      <v-card
          v-for="plan in cuotas"
          :key="plan.id"
          variant="outlined"
          rounded="lg"
          class="pa-3"
      >
        <div class="d-flex justify-space-between align-center ga-2">
          <strong class="text-body-2">{{ plan.nombre }}</strong>

          <v-chip
              size="x-small"
              :color="plan.necesario_sdc ? 'warning' : 'success'"
              variant="tonal"
          >
            {{ plan.necesario_sdc ? 'Requiere SDC' : 'Venta directa' }}
          </v-chip>
        </div>

        <v-row dense class="mt-2">
          <v-col cols="6">
            <div class="text-caption text-medium-emphasis">Prima</div>
            <strong>{{ formatoLempiras(plan.prima) }}</strong>
          </v-col>

          <v-col cols="6">
            <div class="text-caption text-medium-emphasis">Cuota</div>
            <strong class="text-primary">
              {{ formatoLempiras(plan.cuota) }}
            </strong>
          </v-col>

          <v-col cols="6">
            <div class="text-caption text-medium-emphasis">
              Cantidad de cuotas
            </div>
            <strong>{{ plan.cantidad_cuotas ?? '—' }}</strong>
          </v-col>

          <v-col cols="6">
            <div class="text-caption text-medium-emphasis">Plazo</div>
            <strong>
              {{ plan.plazo_meses !== null
                ? `${plan.plazo_meses} meses`
                : '—' }}
            </strong>
          </v-col>

          <v-col cols="12">
            <v-divider class="my-1" />
            <div class="d-flex justify-space-between">
              <span class="text-caption">Precio final</span>
              <strong>{{ formatoLempiras(plan.precio_final) }}</strong>
            </div>
          </v-col>
        </v-row>

        <div
            v-if="plan.comentario"
            class="text-caption text-medium-emphasis mt-2"
        >
          {{ plan.comentario }}
        </div>
      </v-card>
    </template>

    <v-alert
        v-if="!planes.length"
        type="info"
        variant="tonal"
        density="compact"
    >
      No hay planes adicionales vigentes.
    </v-alert>
  </div>
</template>
