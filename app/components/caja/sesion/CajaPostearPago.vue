<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue'

import {
  PosteoService,
  type CuentaPendiente,
} from '@app/services/caja/components/posteo.service'

import CajaDetallePago from './CajaDetallePago.vue'

const emit = defineEmits<{
  seleccionarCuenta: [cuenta: CuentaPendiente]
}>()

const service = PosteoService()

// CUENTA SELECCIONADA
const cuentaSeleccionada = ref<CuentaPendiente | null>(null)

const seleccionarCuenta = (cuenta: CuentaPendiente) => {
  cuentaSeleccionada.value = cuenta
  emit('seleccionarCuenta', cuenta)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const volverACuentas = async () => {
  cuentaSeleccionada.value = null

  await nextTick()
  configurarObserver()
}

// LISTADO
const cuentas = ref<CuentaPendiente[]>([])
const buscar = ref('')
const cargando = ref(false)
const cargandoMas = ref(false)
const error = ref<string | null>(null)

const pagina = ref(0)
const total = ref(0)
const limite = 100

const sentinel = ref<HTMLElement | null>(null)

let observer: IntersectionObserver | null = null
let temporizadorBusqueda: ReturnType<typeof setTimeout> | null = null
let versionConsulta = 0

const hayMas = computed(() => cuentas.value.length < total.value)

const formatoMoneda = (valor: number | string) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
      minimumFractionDigits: 2,
    }).format(Number(valor) || 0)

const nombreCompleto = (cuenta: CuentaPendiente) =>
    `${cuenta.nombres || ''} ${cuenta.apellidos || ''}`.trim()

const estadoCuenta = (estado: number) => {
  switch (Number(estado)) {
    case 1:
      return {
        texto: 'Al día',
        clase: 'estado-al-dia',
        icono: 'mdi-check-circle-outline',
      }

    case 2:
      return {
        texto: 'En mora',
        clase: 'estado-mora',
        icono: 'mdi-alert-circle-outline',
      }

    default:
      return {
        texto: 'Desconocido',
        clase: 'estado-desconocido',
        icono: 'mdi-help-circle-outline',
      }
  }
}

const configurarObserver = () => {
  observer?.disconnect()

  if (
      cuentaSeleccionada.value ||
      !sentinel.value ||
      !hayMas.value ||
      cargando.value ||
      cargandoMas.value
  ) {
    return
  }

  observer = new IntersectionObserver(
      entries => {
        if (
            entries[0]?.isIntersecting &&
            !cuentaSeleccionada.value
        ) {
          void cargarCuentas(false)
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0,
      },
  )

  observer.observe(sentinel.value)
}

const cargarCuentas = async (reiniciar = false) => {
  if (
      !reiniciar &&
      (
          cargando.value ||
          cargandoMas.value ||
          !hayMas.value ||
          !!cuentaSeleccionada.value
      )
  ) {
    return
  }

  if (reiniciar) {
    versionConsulta++
    cuentas.value = []
    pagina.value = 0
    total.value = 0
    observer?.disconnect()
  }

  const versionActual = versionConsulta
  const siguientePagina = pagina.value + 1

  if (reiniciar) {
    cargando.value = true
  } else {
    cargandoMas.value = true
  }

  error.value = null

  try {
    const respuesta = await service.obtenerCuentas({
      pagina: siguientePagina,
      limite,
      buscar: buscar.value || '',
    })

    if (versionActual !== versionConsulta) return

    const nuevasCuentas = respuesta.data || []

    if (reiniciar) {
      cuentas.value = nuevasCuentas
    } else {
      const slugsExistentes = new Set(
          cuentas.value.map(cuenta => cuenta.slug),
      )

      cuentas.value.push(
          ...nuevasCuentas.filter(
              cuenta => !slugsExistentes.has(cuenta.slug),
          ),
      )
    }

    pagina.value = siguientePagina
    total.value = Number(respuesta.total) || 0

    if (nuevasCuentas.length < limite) {
      total.value = cuentas.value.length
    }
  } catch (err) {
    if (versionActual === versionConsulta) {
      error.value = service.obtenerMensajeError(err)
    }
  } finally {
    if (versionActual === versionConsulta) {
      cargando.value = false
      cargandoMas.value = false

      await nextTick()
      configurarObserver()
    }
  }
}

const actualizarCuentas = () => cargarCuentas(true)

watch(buscar, () => {
  if (temporizadorBusqueda) {
    clearTimeout(temporizadorBusqueda)
  }

  temporizadorBusqueda = setTimeout(() => {
    void cargarCuentas(true)
  }, 400)
})

watch(hayMas, async () => {
  await nextTick()
  configurarObserver()
})

onMounted(() => {
  void cargarCuentas(true)
})

onUnmounted(() => {
  observer?.disconnect()

  if (temporizadorBusqueda) {
    clearTimeout(temporizadorBusqueda)
  }

  versionConsulta++
})
</script>

<template>
  <div class="posteo-container">

    <!-- DETALLE DE CUENTA -->
    <CajaDetallePago
        v-if="cuentaSeleccionada"
        :venta-slug="cuentaSeleccionada.slug"
        @volver="volverACuentas"
    />

    <!-- LISTADO DE CUENTAS -->
    <template v-else>

      <!-- BUSCADOR -->
      <div class="posteo-toolbar">
        <div class="posteo-search">
          <v-text-field
              v-model="buscar"
              placeholder="Buscar por venta, cliente o identidad..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              rounded="lg"
              hide-details
              clearable
              bg-color="white"
              class="search-input"
          />
        </div>

        <v-btn
            variant="outlined"
            color="grey-darken-3"
            rounded="lg"
            height="40"
            :loading="cargando"
            prepend-icon="mdi-refresh"
            class="refresh-button"
            @click="actualizarCuentas"
        >
          Actualizar
        </v-btn>
      </div>

      <!-- CONTADOR -->
      <div class="posteo-info">
        <div class="posteo-counter">
          <v-icon
              icon="mdi-format-list-bulleted"
              size="16"
          />

          <span>
            {{ cuentas.length.toLocaleString('es-HN') }}
            de
            {{ total.toLocaleString('es-HN') }}
            cuentas
          </span>
        </div>

        <div class="posteo-filter-info">
          <span class="filter-dot" />
          Al día y en mora
        </div>
      </div>

      <!-- ERROR -->
      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          rounded="lg"
          class="mb-4"
      >
        {{ error }}

        <template #append>
          <v-btn
              size="small"
              variant="text"
              @click="actualizarCuentas"
          >
            Reintentar
          </v-btn>
        </template>
      </v-alert>

      <!-- CARGANDO -->
      <div
          v-if="cargando"
          class="posteo-grid"
      >
        <v-skeleton-loader
            v-for="n in 8"
            :key="n"
            type="article"
            class="posteo-skeleton"
        />
      </div>

      <!-- SIN RESULTADOS -->
      <div
          v-else-if="!cuentas.length && !error"
          class="posteo-empty"
      >
        <v-icon
            icon="mdi-file-search-outline"
            size="32"
            color="grey"
        />

        <h3>No se encontraron cuentas</h3>

        <p>
          Prueba con otro código de venta,
          nombre o identidad.
        </p>
      </div>

      <!-- TARJETAS -->
      <div
          v-else
          class="posteo-grid"
      >
        <button
            v-for="cuenta in cuentas"
            :key="cuenta.slug"
            type="button"
            class="cuenta-card"
            @click="seleccionarCuenta(cuenta)"
        >

          <!-- CABECERA -->
          <div class="cuenta-top">
            <div class="cuenta-codigo-wrap">
              <v-icon
                  icon="mdi-receipt-text-outline"
                  size="18"
                  color="grey-darken-1"
              />

              <span class="cuenta-codigo">
                {{ cuenta.cod }}
              </span>
            </div>

            <span
                class="cuenta-estado"
                :class="estadoCuenta(cuenta.estado).clase"
            >
              <v-icon
                  :icon="estadoCuenta(cuenta.estado).icono"
                  size="13"
              />

              {{ estadoCuenta(cuenta.estado).texto }}
            </span>
          </div>

          <!-- CLIENTE -->
          <div class="cuenta-cliente">
            {{ nombreCompleto(cuenta) }}
          </div>

          <div class="cuenta-identidad">
            <v-icon
                icon="mdi-card-account-details-outline"
                size="15"
            />

            {{ cuenta.identidad || 'Sin identidad' }}
          </div>

          <!-- SALDO Y ACCIÓN -->
          <div class="cuenta-bottom">
            <div class="cuenta-saldo-wrap">
              <span class="cuenta-saldo-label">
                Saldo actual
              </span>

              <strong class="cuenta-saldo">
                {{ formatoMoneda(cuenta.saldo_actual) }}
              </strong>
            </div>

            <span class="cuenta-action">
              <v-icon
                  icon="mdi-arrow-right"
                  size="19"
              />
            </span>
          </div>
        </button>
      </div>

      <!-- CARGA AUTOMÁTICA -->
      <div
          v-if="hayMas && !cargando"
          ref="sentinel"
          class="posteo-sentinel"
      >
        <div
            v-if="cargandoMas"
            class="posteo-loading-more"
        >
          <v-progress-circular
              indeterminate
              color="grey-darken-1"
              size="23"
              width="2"
          />

          <span>Cargando más cuentas...</span>
        </div>
      </div>

      <!-- FINAL -->
      <div
          v-if="!hayMas && cuentas.length > 0"
          class="posteo-end"
      >
        <v-icon
            icon="mdi-check-circle-outline"
            size="16"
        />

        Has llegado al final de las cuentas disponibles.
      </div>

    </template>
  </div>
</template>

<style scoped>
.posteo-container {
  width: 100%;
  min-width: 0;
  padding: 4px 0 24px;
  color: #202938;
}

/* BUSCADOR */

.posteo-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.posteo-search {
  flex: 1;
  min-width: 0;
}

.search-input :deep(.v-field) {
  background: #fff;
  font-size: 13px;
}

.search-input :deep(.v-field__outline) {
  color: #d9dfe6;
}

.refresh-button {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
  border-color: #d9dfe6;
}

/* CONTADOR */

.posteo-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 17px;
  padding: 0 2px;
}

.posteo-counter,
.posteo-filter-info {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #8993a2;
  font-size: 11px;
}

.posteo-counter {
  font-weight: 600;
}

.filter-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22a65a;
}

/* GRID */

.posteo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

/* TARJETA */

.cuenta-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  min-height: 166px;
  padding: 15px 16px 12px;
  text-align: left;
  border: 1px solid #e8ebef;
  border-radius: 12px;
  background: #fff;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
  transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease,
      transform 0.15s ease;
}

.cuenta-card:hover {
  border-color: #b8c1cd;
  box-shadow: 0 5px 18px rgba(20, 32, 50, 0.055);
  transform: translateY(-1px);
}

.cuenta-card:focus-visible {
  outline: 2px solid #64748b;
  outline-offset: 2px;
}

/* CABECERA */

.cuenta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 13px;
}

.cuenta-codigo-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.cuenta-codigo {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.2px;
  color: #253044;
  overflow-wrap: anywhere;
}

.cuenta-estado {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.estado-al-dia {
  background: #eaf7ee;
  color: #168447;
}

.estado-mora {
  background: #fff1e8;
  color: #b94d1e;
}

.estado-desconocido {
  background: #f1f3f6;
  color: #64748b;
}

/* CLIENTE */

.cuenta-cliente {
  font-size: 12px;
  line-height: 1.4;
  font-weight: 700;
  color: #293344;
  overflow-wrap: anywhere;
}

.cuenta-identidad {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 11px;
  color: #929cab;
}

/* SALDO */

.cuenta-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 13px;
}

.cuenta-saldo-wrap {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cuenta-saldo-label {
  color: #919baa;
  font-size: 10px;
  font-weight: 600;
}

.cuenta-saldo {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.45px;
  color: #202938;
}

.cuenta-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 29px;
  height: 29px;
  border: 1px solid #e9edf2;
  border-radius: 8px;
  color: #7e8998;
  background: #fff;
  transition: 0.15s ease;
}

.cuenta-card:hover .cuenta-action {
  background: #f1f4f8;
  color: #253044;
}

/* ESTADOS DE CARGA */

.posteo-empty {
  padding: 48px 18px;
  text-align: center;
  border: 1px solid #e8ebef;
  border-radius: 12px;
  background: #fff;
}

.posteo-empty h3 {
  margin-top: 12px;
  font-size: 15px;
  font-weight: 700;
}

.posteo-empty p {
  margin-top: 6px;
  color: #8c96a5;
  font-size: 12px;
}

.posteo-sentinel {
  min-height: 20px;
}

.posteo-loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px 0;
  color: #7a8596;
  font-size: 12px;
}

.posteo-end {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  padding: 23px 10px;
  color: #9aa3b1;
  font-size: 11px;
  text-align: center;
}

.posteo-skeleton {
  border: 1px solid #edf0f4;
  border-radius: 12px;
}

/* RESPONSIVE */

@media (max-width: 1200px) {
  .posteo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .posteo-grid {
    grid-template-columns: 1fr;
  }

  .posteo-toolbar {
    gap: 8px;
  }

  .refresh-button {
    min-width: 40px;
    padding: 0 10px;
  }

  .cuenta-card {
    min-height: 155px;
  }
}
</style>
