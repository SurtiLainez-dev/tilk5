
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

import CajaDetallePago from "@app/components/caja/sesion/CajaDetallePago.vue";

const emit = defineEmits<{
  seleccionarCuenta: [cuenta: CuentaPendiente]
}>()

const service = PosteoService()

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
    <CajaDetallePago
        v-if="cuentaSeleccionada"
        :venta-slug="cuentaSeleccionada.slug"
        @volver="volverACuentas"
    />

    <template v-else>
      <div class="posteo-heading">
        <div class="heading-icon">
          <v-icon icon="mdi-cash-plus" size="25" />
        </div>

        <div class="heading-text">
          <span class="eyebrow">GESTIÓN DE COBROS</span>
          <h2>Cuentas por cobrar</h2>
          <p>
            Busca una cuenta y consulta sus saldos para
            continuar con el posteo.
          </p>
        </div>
      </div>

      <section class="posteo-panel">
        <div class="posteo-toolbar">
          <div class="posteo-search">
            <v-text-field
                v-model="buscar"
                placeholder="Buscar venta, cliente o identidad..."
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                rounded="lg"
                hide-details
                clearable
                bg-color="white"
                class="search-input"
            />
          </div>

          <v-btn
              variant="outlined"
              color="primary"
              rounded="lg"
              height="48"
              :loading="cargando"
              prepend-icon="mdi-refresh"
              class="refresh-button"
              @click="actualizarCuentas"
          >
            Actualizar
          </v-btn>
        </div>

        <div class="posteo-info">
          <div class="posteo-counter">
            <v-icon icon="mdi-format-list-bulleted" size="18" />
            <span>
              <strong>{{ cuentas.length.toLocaleString('es-HN') }}</strong>
              de {{ total.toLocaleString('es-HN') }} cuentas
            </span>
          </div>

          <div class="posteo-filter-info">
            <span class="filter-dot" />
            Cuentas al día y en mora
          </div>
        </div>
      </section>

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

      <div v-if="cargando" class="posteo-grid">
        <v-skeleton-loader
            v-for="n in 8"
            :key="n"
            type="article"
            class="posteo-skeleton"
        />
      </div>

      <div
          v-else-if="!cuentas.length && !error"
          class="posteo-empty"
      >
        <div class="empty-icon">
          <v-icon icon="mdi-file-search-outline" size="38" />
        </div>

        <h3>No se encontraron cuentas</h3>
        <p>
          Prueba con otro código de venta,
          nombre o número de identidad.
        </p>
      </div>

      <div v-else class="posteo-grid">
        <button
            v-for="cuenta in cuentas"
            :key="cuenta.slug"
            type="button"
            class="cuenta-card"
            @click="seleccionarCuenta(cuenta)"
        >
          <div class="cuenta-top">
            <div class="cuenta-codigo-wrap">
              <span class="codigo-icon">
                <v-icon icon="mdi-receipt-text-outline" size="19" />
              </span>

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
                  size="14"
              />
              {{ estadoCuenta(cuenta.estado).texto }}
            </span>
          </div>

          <div class="cuenta-cliente">
            {{ nombreCompleto(cuenta) }}
          </div>

          <div class="cuenta-identidad">
            <v-icon
                icon="mdi-card-account-details-outline"
                size="16"
            />
            {{ cuenta.identidad || 'Sin identidad' }}
          </div>

          <div class="cuenta-bottom">
            <div class="cuenta-saldo-wrap">
              <span class="cuenta-saldo-label">
                SALDO ACTUAL
              </span>

              <strong class="cuenta-saldo">
                {{ formatoMoneda(cuenta.saldo_actual) }}
              </strong>
            </div>

            <span class="cuenta-action">
              <v-icon icon="mdi-arrow-right" size="21" />
            </span>
          </div>
        </button>
      </div>

      <div
          v-if="hayMas && !cargando"
          ref="sentinel"
          class="posteo-sentinel"
      >
        <div v-if="cargandoMas" class="posteo-loading-more">
          <v-progress-circular
              indeterminate
              color="primary"
              size="25"
              width="2"
          />
          <span>Cargando más cuentas...</span>
        </div>
      </div>

      <div
          v-if="!hayMas && cuentas.length > 0"
          class="posteo-end"
      >
        <v-icon icon="mdi-check-circle-outline" size="17" />
        Has llegado al final de las cuentas disponibles.
      </div>
    </template>
  </div>
</template>

<style scoped>
.posteo-container {
  width: 100%;
  min-width: 0;
  padding-bottom: 25px;
  color: #263750;
}

.posteo-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.heading-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 53px;
  height: 53px;
  border-radius: 14px;
  background: #e9f2ff;
  color: #316cba;
}

.heading-text {
  min-width: 0;
}

.eyebrow {
  display: block;
  margin-bottom: 4px;
  color: #6288b8;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.1px;
}

.heading-text h2 {
  font-size: 21px;
  font-weight: 800;
  line-height: 1.3;
}

.heading-text p {
  margin-top: 5px;
  color: #8794a5;
  font-size: 12px;
  line-height: 1.5;
}

.posteo-panel {
  margin-bottom: 19px;
  padding: 19px;
  border: 1px solid #e3eaf3;
  border-radius: 15px;
  background: #fff;
}

.posteo-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.posteo-search {
  flex: 1;
  min-width: 0;
}

.refresh-button {
  flex-shrink: 0;
  text-transform: none;
  font-weight: 700;
  letter-spacing: 0;
}

.posteo-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 15px;
  border-top: 1px solid #edf1f6;
}

.posteo-counter,
.posteo-filter-info {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #8492a5;
  font-size: 12px;
}

.posteo-counter strong {
  color: #254d80;
}

.filter-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #28a46c;
}

.posteo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.posteo-skeleton {
  border-radius: 15px;
}

.cuenta-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 204px;
  padding: 19px;
  border: 1px solid #e2e9f2;
  border-radius: 15px;
  background: #fff;
  color: #263750;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s, transform .15s;
}

.cuenta-card:hover {
  border-color: #a8c8ed;
  box-shadow: 0 8px 24px rgba(25, 55, 95, .07);
  transform: translateY(-2px);
}

.cuenta-card:focus-visible {
  outline: 2px solid #3478d4;
  outline-offset: 3px;
}

.cuenta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
  margin-bottom: 20px;
}

.cuenta-codigo-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.codigo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 31px;
  height: 31px;
  flex-shrink: 0;
  border-radius: 9px;
  background: #edf4ff;
  color: #3478d4;
}

.cuenta-codigo {
  overflow-wrap: anywhere;
  font-size: 12px;
  font-weight: 800;
  color: #315b8f;
}

.cuenta-estado {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
}

.estado-al-dia {
  background: #e8f7ee;
  color: #238a55;
}

.estado-mora {
  background: #fff0eb;
  color: #c36539;
}

.estado-desconocido {
  background: #f0f2f5;
  color: #758294;
}

.cuenta-cliente {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.cuenta-identidad {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #8997a8;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.cuenta-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 20px;
}

.cuenta-saldo-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.cuenta-saldo-label {
  color: #8998a9;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .6px;
}

.cuenta-saldo {
  color: #1c477d;
  font-size: 20px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.cuenta-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #edf4ff;
  color: #3478d4;
}

.posteo-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 290px;
  padding: 25px;
  border: 1px dashed #d9e3f0;
  border-radius: 15px;
  background: #fff;
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 75px;
  height: 75px;
  margin-bottom: 15px;
  border-radius: 20px;
  background: #f0f5fc;
  color: #7a98be;
}

.posteo-empty h3 {
  font-size: 16px;
  font-weight: 800;
}

.posteo-empty p {
  max-width: 330px;
  margin-top: 8px;
  color: #8e9aaa;
  font-size: 12px;
  line-height: 1.6;
}

.posteo-sentinel {
  min-height: 35px;
}

.posteo-loading-more,
.posteo-end {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 22px 10px;
  color: #8593a5;
  font-size: 12px;
}

.posteo-end {
  color: #42916a;
}

@media (max-width: 1350px) {
  .posteo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .posteo-heading {
    gap: 11px;
  }

  .heading-icon {
    flex-basis: 43px;
    height: 43px;
  }

  .heading-text h2 {
    font-size: 18px;
  }

  .posteo-panel {
    padding: 13px;
  }

  .posteo-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .refresh-button {
    width: 100%;
  }

  .posteo-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .cuenta-card {
    min-height: 185px;
    padding: 15px;
  }

  .cuenta-saldo {
    font-size: 19px;
  }
}

@media (max-width: 390px) {
  .cuenta-top {
    align-items: flex-start;
  }

  .cuenta-codigo {
    font-size: 11px;
  }

  .cuenta-estado {
    font-size: 9px;
  }
}
</style>
