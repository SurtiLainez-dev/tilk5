
<script setup lang="ts">
import {
  computed,
  onMounted,
  ref,
  nextTick,
  watch,
} from 'vue'

import { useCaja } from '@app/composables/caja/useCaja'

definePageMeta({
  layout: 'caja-inicio-layout',
})

useHead({
  title: 'Acceso a Caja | TILK',
})

const {
  cajas,
  cargando,
  error,
  modalLogin,
  cajaSeleccionada,
  password,
  mostrarPassword,
  iniciandoSesion,
  errorLogin,
  totalCajas,
  cargarCajas,
  seleccionarCaja,
  cerrarModal,
  iniciarSesion,
  pinCompleto,
  agregarDigito,
  borrarDigito,
  limpiarPin,
  establecerPin,
  cajaActual,
} = useCaja()

const router = useRouter()

const pinInput = ref<HTMLInputElement | null>(null)

const enfocarPin = async () => {
  await nextTick()
  pinInput.value?.focus()
}

watch(modalLogin, (abierto) => {
  if (abierto) {
    enfocarPin()
  }
})

const escribirPin = (event: Event) => {
  if (iniciandoSesion.value) return

  const input = event.target as HTMLInputElement

  establecerPin(
      input.value.replace(/\D/g, '').slice(0, 5)
  )
}

const seleccionarIndicador = () => {
  enfocarPin()
}

const ingresarYCambiarPagina = async () => {
  if (!pinCompleto.value || iniciandoSesion.value) return
  if (!import.meta.client) return

  // Se abre durante la interacción del usuario para
  // reducir el riesgo de bloqueo de ventanas emergentes.
  const nuevaPestana = window.open('about:blank', '_blank')

  try {
    const autorizado = await iniciarSesion()

    if (autorizado === true && cajaActual.value?.slug) {
      const ruta = `/apps/caja/sesion/${encodeURIComponent(
          cajaActual.value.slug
      )}`

      if (nuevaPestana && !nuevaPestana.closed) {
        nuevaPestana.location.replace(ruta)
      } else {
        await router.push(ruta)
      }
    } else {
      nuevaPestana?.close()
    }
  } catch {
    nuevaPestana?.close()
  }
}

const teclas = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  'clear', '0', 'back',
]

const indicadoresPin = computed(() =>
    Array.from({ length: 5 }, (_, index) => ({
      activo: index < password.value.length,
      numero: password.value[index] || '',
    }))
)

const nombreCaja = (numero: number) =>
    `Caja ${String(numero).padStart(2, '0')}`

const procesarTecla = (tecla: string) => {
  if (tecla === 'clear') {
    limpiarPin()
  } else if (tecla === 'back') {
    borrarDigito()
  } else {
    agregarDigito(tecla)
  }

  enfocarPin()
}

const manejarTeclado = (event: KeyboardEvent) => {
  if (!modalLogin.value || iniciandoSesion.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    cerrarModal()
    return
  }

  if (event.key === 'Enter' && pinCompleto.value) {
    event.preventDefault()
    ingresarYCambiarPagina()
  }
}

onMounted(() => {
  cargarCajas()
})
</script>

<template>
  <v-container
      fluid
      class="caja-page pa-3 pa-sm-5 pa-md-8"
  >
    <div class="caja-content mx-auto">

      <!-- ENCABEZADO -->
      <div
          class="d-flex align-center justify-space-between flex-wrap ga-3 mb-6 mb-md-8"
      >
        <div class="d-flex align-center ga-3">
          <v-avatar
              color="grey-lighten-4"
              size="52"
              rounded="lg"
          >
            <v-icon
                icon="mdi-cash-register"
                color="grey-darken-3"
                size="28"
            />
          </v-avatar>

          <div>
            <div class="text-h5 font-weight-bold">
              TILK Caja
            </div>

            <div class="text-body-2 text-medium-emphasis">
              Administración y acceso a cajas
            </div>
          </div>
        </div>

        <v-chip
            variant="outlined"
            color="grey-darken-1"
            prepend-icon="mdi-shield-check-outline"
            size="small"
        >
          Acceso seguro
        </v-chip>
      </div>

      <v-divider class="mb-6" />

      <!-- TÍTULO -->
      <div class="mb-5">
        <h1 class="text-h5 font-weight-bold mb-2">
          Selecciona una caja
        </h1>

        <p class="text-body-2 text-medium-emphasis">
          Selecciona tu caja asignada e ingresa tu PIN
          de 5 dígitos para continuar.
        </p>
      </div>

      <!-- RESUMEN -->
      <div
          class="d-flex align-center justify-space-between flex-wrap ga-2 mb-5"
      >
        <div class="text-body-2 text-medium-emphasis">
          {{ totalCajas }}
          {{
            totalCajas === 1
                ? 'caja disponible'
                : 'cajas disponibles'
          }}
        </div>

        <v-btn
            variant="text"
            color="primary"
            prepend-icon="mdi-refresh"
            :loading="cargando"
            @click="cargarCajas"
        >
          Actualizar
        </v-btn>
      </div>

      <!-- ERROR -->
      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          density="comfortable"
          class="mb-5"
          closable
      >
        {{ error }}
      </v-alert>

      <!-- CARGANDO -->
      <v-row v-if="cargando">
        <v-col
            v-for="n in 4"
            :key="n"
            cols="12"
            sm="6"
            lg="4"
        >
          <v-skeleton-loader
              type="card"
              class="rounded-lg"
          />
        </v-col>
      </v-row>

      <!-- SIN CAJAS -->
      <v-card
          v-else-if="!cajas.length && !error"
          variant="outlined"
          rounded="xl"
          class="pa-8 text-center"
      >
        <v-icon
            icon="mdi-cash-register"
            size="54"
            color="grey-lighten-1"
            class="mb-3"
        />

        <div class="text-h6 mb-2">
          No hay cajas disponibles
        </div>

        <p class="text-body-2 text-medium-emphasis">
          No encontramos cajas asignadas a tu sucursal.
        </p>

        <v-btn
            color="primary"
            variant="tonal"
            class="mt-4"
            prepend-icon="mdi-refresh"
            @click="cargarCajas"
        >
          Intentar nuevamente
        </v-btn>
      </v-card>

      <!-- LISTADO RESPONSIVE -->
      <v-row v-else align="stretch">
        <v-col
            v-for="caja in cajas"
            :key="caja.id"
            cols="12"
            sm="6"
            lg="4"
        >
          <v-card
              class="caja-card h-100"
              variant="outlined"
              rounded="xl"
              :class="{
              'caja-card-disabled': Number(caja.activa) !== 1
            }"
              :ripple="Number(caja.activa) === 1"
              @click="seleccionarCaja(caja)"
          >
            <v-card-text class="pa-4 pa-sm-5">

              <!-- ICONO -->
              <div
                  class="d-flex align-start justify-space-between mb-4"
              >
                <v-avatar
                    color="grey-lighten-4"
                    rounded="lg"
                    size="52"
                >
                  <v-icon
                      icon="mdi-cash-register"
                      color="grey-darken-3"
                      size="27"
                  />
                </v-avatar>

                <v-icon
                    icon="mdi-arrow-top-right"
                    color="grey"
                    size="21"
                />
              </div>

              <!-- NOMBRE DE CAJA -->
              <div class="text-h6 font-weight-bold">
                Caja {{ caja.codigo }}
              </div>

              <v-divider class="my-4" />

              <!-- USUARIO -->
              <div class="caja-info-row">
                <v-icon
                    icon="mdi-account-circle-outline"
                    size="19"
                    color="grey-darken-1"
                />

                <div class="caja-info-text">
                  <div class="caja-info-label">
                    Usuario
                  </div>

                  <div class="caja-info-value">
                    {{ caja.usuario || 'Sin asignar' }}
                  </div>
                </div>
              </div>

              <!-- RESPONSABLE -->
              <div class="caja-info-row mt-3">
                <v-icon
                    icon="mdi-account-tie-outline"
                    size="19"
                    color="grey-darken-1"
                />

                <div class="caja-info-text">
                  <div class="caja-info-label">
                    Responsable
                  </div>

                  <div class="caja-info-value">
                    {{ caja.responsable || 'Sin asignar' }}
                  </div>
                </div>
              </div>

              <!-- ESTADO -->
              <div
                  class="d-flex align-center justify-space-between flex-wrap ga-2 mt-5"
              >
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="
                    Number(caja.activa) === 1
                      ? 'success'
                      : 'grey'
                  "
                >
                  {{
                    Number(caja.activa) === 1
                        ? 'Disponible'
                        : 'Inactiva'
                  }}
                </v-chip>

                <span
                    v-if="Number(caja.activa) === 1"
                    class="text-caption text-primary font-weight-medium"
                >
                  Seleccionar

                  <v-icon
                      icon="mdi-chevron-right"
                      size="17"
                  />
                </span>
              </div>

            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- PIE -->
      <div
          class="text-center text-caption text-medium-emphasis mt-8"
      >
        <v-icon
            icon="mdi-lock-outline"
            size="15"
            class="mr-1"
        />

        El acceso a cada caja está protegido por PIN.
      </div>

    </div>

    <!-- MODAL PIN -->
    <v-dialog
        v-model="modalLogin"
        max-width="420"
        :persistent="iniciandoSesion"
        scrollable
        @update:model-value="
        value => {
          if (!value) cerrarModal()
        }
      "
    >
      <v-card
          rounded="xl"
          class="pin-dialog"
          @keydown="manejarTeclado"
      >

        <!-- HEADER -->
        <v-card-title
            class="d-flex align-center justify-space-between px-4 pt-4 pb-2"
        >
          <div class="d-flex align-center ga-2">
            <v-icon
                icon="mdi-lock-outline"
                size="22"
                color="grey-darken-2"
            />

            <span class="text-subtitle-1 font-weight-bold">
              {{
                cajaSeleccionada
                    ? nombreCaja(cajaSeleccionada.num_caja)
                    : 'Acceso a Caja'
              }}
            </span>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              size="small"
              :disabled="iniciandoSesion"
              @click="cerrarModal"
          />
        </v-card-title>

        <v-card-text
            class="pin-dialog-body px-4 pb-4"
        >

          <!-- CABECERA -->
          <div class="text-center mb-4">
            <v-avatar
                color="grey-lighten-4"
                size="58"
                class="mb-3"
            >
              <v-icon
                  icon="mdi-shield-lock-outline"
                  size="30"
                  color="grey-darken-2"
              />
            </v-avatar>

            <div class="text-body-1 font-weight-bold">
              Introduce tu PIN
            </div>

            <div
                class="text-body-2 text-medium-emphasis mt-1"
            >
              Ingresa los 5 dígitos para acceder.
            </div>
          </div>

          <!-- USUARIO -->
          <div
              v-if="cajaSeleccionada"
              class="pin-user-info mb-4"
          >
            <div class="text-body-2 font-weight-medium">
              {{
                cajaSeleccionada.usuario ||
                'Sin usuario'
              }}
            </div>

            <div class="text-caption text-medium-emphasis">
              {{
                cajaSeleccionada.responsable ||
                'Sin responsable'
              }}
            </div>
          </div>

          <!-- INPUT REAL PARA TECLADO FÍSICO -->
          <input
              ref="pinInput"
              class="pin-native-input"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]*"
              maxlength="5"
              :value="password"
              :disabled="iniciandoSesion"
              aria-label="Escribir PIN de cinco dígitos"
              @input="escribirPin"
              @keydown.enter.prevent="ingresarYCambiarPagina"
          />

          <!-- INDICADORES -->
          <div
              class="pin-indicators mb-4"
              aria-label="PIN de cinco dígitos"
          >
            <div
                v-for="(indicador, index) in indicadoresPin"
                :key="index"
                class="pin-indicator"
                :class="{
                'pin-indicator-active': indicador.activo
              }"
                role="button"
                tabindex="0"
                @click="seleccionarIndicador"
                @keydown.enter.prevent="seleccionarIndicador"
            >
              <span v-if="indicador.activo">
                {{
                  mostrarPassword
                      ? indicador.numero
                      : '●'
                }}
              </span>
            </div>
          </div>

          <!-- MOSTRAR PIN -->
          <div class="d-flex justify-center mb-3">
            <v-btn
                variant="text"
                size="small"
                color="grey-darken-1"
                :prepend-icon="
                mostrarPassword
                  ? 'mdi-eye-off-outline'
                  : 'mdi-eye-outline'
              "
                :disabled="iniciandoSesion"
                @click="
                mostrarPassword = !mostrarPassword
              "
            >
              {{
                mostrarPassword
                    ? 'Ocultar PIN'
                    : 'Mostrar PIN'
              }}
            </v-btn>
          </div>

          <!-- ERROR -->
          <v-alert
              v-if="errorLogin"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-4"
          >
            {{ errorLogin }}
          </v-alert>

          <!-- TECLADO -->
          <div class="pin-keypad">
            <button
                v-for="tecla in teclas"
                :key="tecla"
                type="button"
                class="pin-key"
                :class="{
                'pin-key-action':
                  tecla === 'clear' ||
                  tecla === 'back'
              }"
                :disabled="iniciandoSesion"
                :aria-label="
                tecla === 'clear'
                  ? 'Borrar todo'
                  : tecla === 'back'
                    ? 'Borrar último dígito'
                    : `Dígito ${tecla}`
              "
                @click="procesarTecla(tecla)"
            >
              <template v-if="tecla === 'clear'">
                <span class="text-caption font-weight-bold">
                  BORRAR
                </span>
              </template>

              <template v-else-if="tecla === 'back'">
                <v-icon
                    icon="mdi-backspace-outline"
                    size="24"
                />
              </template>

              <template v-else>
                {{ tecla }}
              </template>
            </button>
          </div>

          <!-- BOTÓN INGRESAR -->
          <v-btn
              color="primary"
              size="large"
              block
              rounded="lg"
              class="mt-4"
              :loading="iniciandoSesion"
              :disabled="
              !pinCompleto ||
              iniciandoSesion
            "
              @click="ingresarYCambiarPagina"
          >
            <v-icon
                icon="mdi-lock-open-outline"
                start
            />

            Ingresar a Caja
          </v-btn>

          <div
              class="text-center text-caption text-medium-emphasis mt-3"
          >
            Puedes usar el teclado físico o el numérico.
          </div>

        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<style scoped>
.pin-native-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  opacity: 0;
  border: 0;
  pointer-events: none;
}

.pin-indicator {
  cursor: text;
}

.caja-page {
  min-height: 100vh;
  background: #ffffff;
}

.caja-content {
  width: 100%;
  max-width: 1120px;
}

.caja-card {
  background: #ffffff;
  border: 1px solid #e6e8ec;
  cursor: pointer;
  transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;
}

.caja-card:hover:not(.caja-card-disabled) {
  border-color: #b8c5da;
  box-shadow: 0 8px 24px rgba(20, 40, 70, 0.08);
  transform: translateY(-2px);
}

.caja-card-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.caja-info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.caja-info-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.caja-info-label {
  font-size: 12px;
  color: #89919e;
  margin-bottom: 2px;
}

.caja-info-value {
  font-size: 14px;
  color: #263244;
  font-weight: 500;
}

.pin-dialog {
  width: 100%;
  max-height: min(94dvh, 760px);
  background: #ffffff;
}

.pin-dialog-body {
  overflow-y: auto;
  overscroll-behavior: contain;
}

.pin-user-info {
  text-align: center;
  background: #f8f9fb;
  border: 1px solid #e9ebef;
  border-radius: 12px;
  padding: 10px 14px;
}

.pin-indicators {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.pin-indicator {
  width: 45px;
  height: 49px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #dce1e8;
  border-radius: 11px;
  background: #ffffff;
  color: #263244;
  font-size: 20px;
  font-weight: 700;
  transition:
      border-color 0.15s ease,
      background 0.15s ease;
}

.pin-indicator-active {
  border-color: #64748b;
  background: #f1f5f9;
}

.pin-keypad {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
  max-width: 310px;
  margin: 0 auto;
}

.pin-key {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 55px;
  border: 1px solid #e3e7ed;
  border-radius: 12px;
  background: #ffffff;
  color: #273244;
  font-size: 23px;
  font-weight: 500;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  transition:
      background 0.15s ease,
      border-color 0.15s ease,
      transform 0.1s ease;
}

.pin-key:hover:not(:disabled) {
  background: #f2f5f9;
  border-color: #bfcbd9;
}

.pin-key:active:not(:disabled) {
  background: #e8eef6;
  transform: scale(0.96);
}

.pin-key:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
}

.pin-key:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pin-key-action {
  background: #f8f9fb;
}

@media (max-width: 480px) {
  .pin-dialog {
    max-height: 95dvh;
  }

  .pin-indicators {
    gap: 8px;
  }

  .pin-indicator {
    width: 40px;
    height: 44px;
  }

  .pin-keypad {
    gap: 7px;
  }

  .pin-key {
    height: 50px;
    font-size: 21px;
  }
}

@media (max-height: 650px) {
  .pin-key {
    height: 43px;
  }

  .pin-indicator {
    height: 40px;
  }
}
</style>
