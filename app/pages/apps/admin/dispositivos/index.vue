
<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useDisplay } from 'vuetify'
import { useDispositivos } from '~/composables/admin/user/useDispositivos'
import {
  useDispositivosService,
  type TipoDispositivo,
  type EstadoDispositivo
} from '~/services/admin/user/dispositivos.service'

import DispositivoDetalleDrawer from '~/components/admin/user/dispositivos/DispositivoDetalleDrawer.vue'
import SolicitudesDispositivosPanel from '~/components/admin/user/dispositivos/SolicitudesDispositivosPanel.vue'

const service = useDispositivosService()
const { smAndDown } = useDisplay()

const {
  dispositivos,
  resumen,
  buscar,
  estado,
  pagina,
  totalPaginas,
  total,
  cargando,
  error,
  drawer,
  seleccionado,
  cargar,
  limpiarSeleccion,
  cambiarFiltro,
  cambiarPagina
} = useDispositivos()

const tab = ref('dispositivos')
const crearDialog = ref(false)
const guardando = ref(false)
const snackbar = ref(false)
const mensaje = ref('')
const mensajeColor = ref('success')

// ======================================================
// TIPOS DE DISPOSITIVOS
// ======================================================

type SistemaOperativo =
    | 'Windows'
    | 'macOS'
    | 'Linux'
    | 'Android'
    | 'iOS'
    | 'iPadOS'
    | ''

type Navegador = 'Chrome' | 'Brave' | 'Edge' | ''

interface NuevoDispositivo {
  nombre: string
  tipo: TipoDispositivo
  sistema_operativo: SistemaOperativo
  navegador: Navegador
}

const nuevo = ref<NuevoDispositivo>({
  nombre: '',
  tipo: 'WEB',
  sistema_operativo: '',
  navegador: ''
})

const tipos = [
  { title: 'Computadora', value: 'WEB' },
  { title: 'Teléfono móvil', value: 'MOVIL' },
  { title: 'Tablet', value: 'TABLET' },
  { title: 'Aplicación Electron', value: 'ELECTRON' }
]

const sistemasOperativos = computed(() => {
  switch (nuevo.value.tipo) {
    case 'MOVIL':
      return [
        { title: 'Android', value: 'Android' },
        { title: 'iOS (iPhone)', value: 'iOS' }
      ]

    case 'TABLET':
      return [
        { title: 'Android', value: 'Android' },
        { title: 'iPadOS (iPad)', value: 'iPadOS' }
      ]

    case 'WEB':
    case 'ELECTRON':
      return [
        { title: 'Windows', value: 'Windows' },
        { title: 'macOS (Apple)', value: 'macOS' },
        { title: 'Linux', value: 'Linux' }
      ]

    default:
      return []
  }
})

const navegadores = [
  { title: 'Google Chrome', value: 'Chrome' },
  { title: 'Brave', value: 'Brave' },
  { title: 'Microsoft Edge', value: 'Edge' }
]

const requiereNavegador = computed(
    () => nuevo.value.tipo !== 'ELECTRON'
)

const tipoSeleccionado = computed(() =>
    tipos.find(item => item.value === nuevo.value.tipo)?.title
    || 'Dispositivo'
)

const filtros: {
  title: string
  value: EstadoDispositivo | null
}[] = [
  { title: 'Todos', value: null },
  { title: 'Detectados', value: 'DETECTADO' },
  { title: 'Pendientes', value: 'PENDIENTE' },
  { title: 'Autorizados', value: 'AUTORIZADO' },
  { title: 'Suspendidos', value: 'SUSPENDIDO' },
  { title: 'Revocados', value: 'REVOCADO' }
]

const estadisticas = computed(() => [
  {
    titulo: 'Registrados',
    valor: resumen.value.total,
    icono: 'mdi-monitor-multiple',
    color: 'primary'
  },
  {
    titulo: 'Autorizados',
    valor: resumen.value.autorizados,
    icono: 'mdi-check-circle-outline',
    color: 'success'
  },
  {
    titulo: 'Pendientes',
    valor: resumen.value.pendientes + resumen.value.detectados,
    icono: 'mdi-clock-outline',
    color: 'warning'
  },
  {
    titulo: 'Suspendidos',
    valor: resumen.value.suspendidos,
    icono: 'mdi-pause-circle-outline',
    color: 'orange'
  },
  {
    titulo: 'Revocados',
    valor: resumen.value.revocados,
    icono: 'mdi-shield-off-outline',
    color: 'error'
  }
])

// ======================================================
// FUNCIONES GENERALES
// ======================================================

const notificar = (
    texto: string,
    color = 'success'
) => {
  mensaje.value = texto
  mensajeColor.value = color
  snackbar.value = true
}

const estadoColor = (valor: EstadoDispositivo) => {
  const colores: Record<EstadoDispositivo, string> = {
    DETECTADO: 'info',
    PENDIENTE: 'warning',
    AUTORIZADO: 'success',
    SUSPENDIDO: 'orange',
    REVOCADO: 'error'
  }

  return colores[valor] || 'grey'
}

const iconoTipo = (tipo: TipoDispositivo) => {
  switch (tipo) {
    case 'MOVIL':
      return 'mdi-cellphone'
    case 'TABLET':
      return 'mdi-tablet'
    case 'ELECTRON':
      return 'mdi-monitor-dashboard'
    default:
      return 'mdi-monitor'
  }
}

const fecha = (valor?: string | null) => {
  if (!valor) return 'Sin registro'

  const d = new Date(valor)

  return Number.isNaN(d.getTime())
      ? valor
      : d.toLocaleString('es-HN')
}

// ======================================================
// REGISTRO
// ======================================================

const limpiarFormulario = () => {
  nuevo.value = {
    nombre: '',
    tipo: 'WEB',
    sistema_operativo: '',
    navegador: ''
  }
}

const abrirRegistro = () => {
  limpiarFormulario()
  crearDialog.value = true
}

const cerrarRegistro = () => {
  if (guardando.value) return

  crearDialog.value = false
  limpiarFormulario()
}

watch(
    () => nuevo.value.tipo,
    () => {
      nuevo.value.sistema_operativo = ''
      nuevo.value.navegador = ''
    }
)

const formularioValido = computed(() => {
  if (!nuevo.value.nombre.trim()) return false
  if (!nuevo.value.sistema_operativo) return false

  if (
      requiereNavegador.value &&
      !nuevo.value.navegador
  ) {
    return false
  }

  return true
})

const crear = async () => {
  if (!formularioValido.value) {
    notificar('Completa todos los campos requeridos.', 'warning')
    return
  }

  guardando.value = true

  try {
    const resultado = await service.crear({
      nombre: nuevo.value.nombre.trim(),
      tipo: nuevo.value.tipo,
      sistema_operativo: nuevo.value.sistema_operativo,
      navegador: requiereNavegador.value
          ? nuevo.value.navegador
          : null
    })

    if (!resultado.success) {
      throw new Error(
          resultado.message || 'No se pudo registrar el dispositivo.'
      )
    }

    crearDialog.value = false
    limpiarFormulario()

    notificar(
        resultado.message || 'Dispositivo registrado correctamente.'
    )

    await cargar()
  } catch (e: any) {
    notificar(
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo registrar el dispositivo.',
        'error'
    )
  } finally {
    guardando.value = false
  }
}

// ======================================================
// DRAWER - UN SOLO CONTROL
// ======================================================

type DispositivoListado = typeof dispositivos.value[number]

const abrirDetalle = (dispositivo: DispositivoListado) => {
  seleccionado.value = dispositivo
  drawer.value = true
}

const cerrarDrawer = () => {
  drawer.value = false
}

const actualizarListado = async () => {
  await cargar()
}

// IMPORTANTE:
// No limpiamos seleccionado al cerrar.
// Así evitamos desmontar el drawer durante la animación.
// Tampoco usamos setTimeout ni el evento "cerrado".

// ======================================================
// BÚSQUEDA
// ======================================================

let temporizadorBusqueda:
    ReturnType<typeof setTimeout> | undefined

watch(buscar, () => {
  if (temporizadorBusqueda) {
    clearTimeout(temporizadorBusqueda)
  }

  temporizadorBusqueda = setTimeout(() => {
    pagina.value = 1
    cargar()
  }, 400)
})

// ======================================================
// CICLO DE VIDA
// ======================================================

onMounted(() => {
  drawer.value = false
  limpiarSeleccion()
  cargar()
})

onBeforeUnmount(() => {
  if (temporizadorBusqueda) {
    clearTimeout(temporizadorBusqueda)
  }
})
</script>

<template>
  <v-container fluid class="dispositivos-page pa-3 pa-md-6">
    <div class="mx-auto page-content">

      <!-- ENCABEZADO -->
      <div class="d-flex align-center ga-3 mb-6 flex-wrap">
        <v-avatar color="blue-lighten-5" rounded="lg" size="64">
          <v-icon
              icon="mdi-monitor-cellphone"
              size="34"
              color="primary"
          />
        </v-avatar>

        <div class="flex-grow-1 min-width-0">
          <div class="page-eyebrow">
            TILK · ADMINISTRACIÓN
          </div>

          <h1 class="page-title">Dispositivos</h1>

          <div class="text-medium-emphasis">
            Equipos registrados y control de autorizaciones
          </div>
        </div>

        <v-btn
            icon="mdi-refresh"
            variant="tonal"
            color="primary"
            :loading="cargando"
            aria-label="Recargar dispositivos"
            @click="cargar"
        />

        <v-btn
            v-if="!smAndDown"
            color="primary"
            prepend-icon="mdi-plus"
            @click="abrirRegistro"
        >
          Registrar dispositivo
        </v-btn>
      </div>

      <!-- ESTADÍSTICAS -->
      <v-row dense class="mb-5">
        <v-col
            v-for="item in estadisticas"
            :key="item.titulo"
            cols="6"
            sm="4"
            md="2"
            class="flex-grow-1"
        >
          <v-card class="stat-card pa-4" elevation="0">
            <div class="d-flex align-center justify-space-between">
              <v-icon
                  :icon="item.icono"
                  :color="item.color"
                  size="25"
              />

              <span class="stat-value">
                {{ item.valor }}
              </span>
            </div>

            <div class="text-body-2 text-medium-emphasis mt-3">
              {{ item.titulo }}
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- CONTENIDO PRINCIPAL -->
      <v-card class="main-card" elevation="0">
        <v-tabs v-model="tab" color="primary" class="px-3">
          <v-tab
              value="dispositivos"
              prepend-icon="mdi-monitor"
          >
            Dispositivos
          </v-tab>

          <v-tab
              value="solicitudes"
              prepend-icon="mdi-account-clock-outline"
          >
            Solicitudes
          </v-tab>
        </v-tabs>

        <v-divider />

        <v-window v-model="tab">
          <v-window-item value="dispositivos">
            <div class="pa-4">

              <!-- FILTROS -->
              <div class="d-flex flex-wrap ga-3 align-center mb-4">
                <v-text-field
                    v-model="buscar"
                    label="Buscar dispositivo"
                    placeholder="Nombre, UUID, sistema o navegador"
                    prepend-inner-icon="mdi-magnify"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                    clearable
                    class="search-field"
                />

                <v-select
                    :model-value="estado"
                    :items="filtros"
                    label="Estado"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                    class="filter-field"
                    @update:model-value="cambiarFiltro"
                />
              </div>

              <!-- ERROR -->
              <v-alert
                  v-if="error"
                  type="error"
                  variant="tonal"
                  class="mb-4"
              >
                {{ error }}
              </v-alert>

              <!-- CARGANDO -->
              <div v-if="cargando" class="py-10 text-center">
                <v-progress-circular
                    indeterminate
                    color="primary"
                />

                <div class="mt-3 text-medium-emphasis">
                  Cargando dispositivos...
                </div>
              </div>

              <!-- SIN RESULTADOS -->
              <div
                  v-else-if="!dispositivos.length"
                  class="empty-state"
              >
                <v-icon
                    icon="mdi-monitor-off"
                    size="54"
                    color="blue-grey-lighten-2"
                />

                <h3 class="mt-3">
                  No hay dispositivos para mostrar
                </h3>

                <p class="text-medium-emphasis">
                  Cuando registremos equipos, aparecerán aquí.
                </p>

                <v-btn
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-plus"
                    @click="abrirRegistro"
                >
                  Registrar dispositivo
                </v-btn>
              </div>

              <!-- LISTADO -->
              <v-row v-else dense>
                <v-col
                    v-for="dispositivo in dispositivos"
                    :key="dispositivo.uuid"
                    cols="12"
                    lg="6"
                >
                  <v-card
                      class="device-card pa-4"
                      elevation="0"
                      @click="abrirDetalle(dispositivo)"
                  >
                    <div class="d-flex align-start ga-3">
                      <v-avatar
                          rounded="lg"
                          color="blue-lighten-5"
                          size="54"
                      >
                        <v-icon
                            :icon="iconoTipo(dispositivo.tipo)"
                            color="primary"
                            size="27"
                        />
                      </v-avatar>

                      <div class="flex-grow-1 min-width-0">
                        <div class="device-name">
                          {{ dispositivo.nombre || 'Dispositivo sin nombre' }}
                        </div>

                        <div class="device-description">
                          {{ dispositivo.sistema_operativo || 'Sistema no identificado' }}
                          ·
                          {{ dispositivo.navegador || dispositivo.tipo }}
                        </div>

                        <v-chip
                            :color="estadoColor(dispositivo.estado)"
                            size="small"
                            variant="tonal"
                            class="mt-2"
                        >
                          {{ dispositivo.estado }}
                        </v-chip>
                      </div>

                      <v-icon
                          icon="mdi-chevron-right"
                          color="blue-grey"
                      />
                    </div>

                    <v-divider class="my-3" />

                    <div class="device-meta">
                      <div>
                        <v-icon
                            icon="mdi-account-group-outline"
                            size="17"
                            class="mr-1"
                        />
                        {{ dispositivo.usuarios_autorizados }}
                        usuarios autorizados
                      </div>

                      <div>
                        <v-icon
                            icon="mdi-clock-outline"
                            size="17"
                            class="mr-1"
                        />
                        {{ fecha(dispositivo.ultimo_acceso_at) }}
                      </div>
                    </div>

                    <div
                        v-if="dispositivo.sucursal"
                        class="text-caption text-medium-emphasis mt-2"
                    >
                      <v-icon
                          icon="mdi-store-outline"
                          size="15"
                      />
                      {{ dispositivo.sucursal }}
                    </div>
                  </v-card>
                </v-col>
              </v-row>

              <!-- PAGINACIÓN -->
              <div
                  v-if="totalPaginas > 1"
                  class="d-flex flex-column align-center mt-6"
              >
                <div class="text-caption text-medium-emphasis mb-2">
                  {{ total }} dispositivos
                </div>

                <v-pagination
                    :model-value="pagina"
                    :length="totalPaginas"
                    :total-visible="smAndDown ? 4 : 7"
                    @update:model-value="cambiarPagina"
                />
              </div>

            </div>
          </v-window-item>

          <!-- SOLICITUDES -->
          <v-window-item value="solicitudes">
            <div class="pa-4">
              <SolicitudesDispositivosPanel />
            </div>
          </v-window-item>
        </v-window>
      </v-card>
    </div>

    <!-- BOTÓN MÓVIL -->
    <v-btn
        v-if="smAndDown"
        class="mobile-add"
        icon="mdi-plus"
        color="primary"
        size="large"
        elevation="6"
        aria-label="Registrar dispositivo"
        @click="abrirRegistro"
    />

    <!-- DRAWER: INSTANCIA ÚNICA -->
    <DispositivoDetalleDrawer
        v-if="seleccionado"
        v-model="drawer"
        :dispositivo="seleccionado"
        @actualizado="actualizarListado"
    />

    <!-- REGISTRAR DISPOSITIVO -->
    <v-dialog
        v-model="crearDialog"
        max-width="540"
        scrollable
    >
      <v-card rounded="xl" class="registro-dispositivo">
        <v-card-title class="pa-5 pb-3">
          <div class="d-flex align-center ga-3">
            <v-avatar
                color="blue-lighten-5"
                rounded="lg"
                size="50"
            >
              <v-icon
                  icon="mdi-monitor-cellphone"
                  color="primary"
                  size="27"
              />
            </v-avatar>

            <div class="flex-grow-1 min-width-0">
              <div class="text-h6 font-weight-bold">
                Registrar dispositivo
              </div>

              <div class="text-body-2 text-medium-emphasis">
                Información del equipo
              </div>
            </div>

            <v-btn
                icon="mdi-close"
                variant="text"
                :disabled="guardando"
                aria-label="Cerrar formulario"
                @click="cerrarRegistro"
            />
          </div>
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <v-alert
              type="info"
              variant="tonal"
              density="comfortable"
              class="mb-5"
          >
            El registro manual no concede acceso
            automáticamente al sistema.
          </v-alert>

          <v-text-field
              v-model="nuevo.nombre"
              label="Nombre del dispositivo"
              placeholder="Ej. COMPUTADORA OFICINA PRINCIPAL"
              prepend-inner-icon="mdi-tag-outline"
              variant="outlined"
              density="comfortable"
              maxlength="120"
              counter
              class="mb-3"
          />

          <v-select
              v-model="nuevo.tipo"
              :items="tipos"
              label="Tipo de dispositivo"
              prepend-inner-icon="mdi-devices"
              variant="outlined"
              density="comfortable"
              class="mb-3"
          />

          <v-select
              v-model="nuevo.sistema_operativo"
              :items="sistemasOperativos"
              label="Sistema operativo"
              placeholder="Selecciona un sistema operativo"
              prepend-inner-icon="mdi-laptop"
              variant="outlined"
              density="comfortable"
              class="mb-3"
          />

          <v-select
              v-if="requiereNavegador"
              v-model="nuevo.navegador"
              :items="navegadores"
              label="Navegador"
              placeholder="Selecciona el navegador"
              prepend-inner-icon="mdi-web"
              variant="outlined"
              density="comfortable"
              class="mb-3"
          />

          <v-alert
              v-else
              type="info"
              variant="tonal"
              density="compact"
              class="mb-3"
          >
            Las aplicaciones Electron no necesitan
            seleccionar un navegador externo.
          </v-alert>

          <!-- RESUMEN -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="pa-4 mt-2"
          >
            <div class="text-caption font-weight-bold text-primary mb-3">
              RESUMEN DEL DISPOSITIVO
            </div>

            <div class="d-flex align-center ga-3">
              <v-avatar
                  color="blue-lighten-5"
                  rounded="lg"
                  size="48"
              >
                <v-icon
                    :icon="iconoTipo(nuevo.tipo)"
                    color="primary"
                    size="26"
                />
              </v-avatar>

              <div class="flex-grow-1 min-width-0">
                <div class="font-weight-bold">
                  {{ nuevo.nombre || 'Nuevo dispositivo' }}
                </div>

                <div class="text-body-2 text-medium-emphasis">
                  {{ tipoSeleccionado }}
                  ·
                  {{ nuevo.sistema_operativo || 'Sistema pendiente' }}
                </div>

                <div
                    v-if="requiereNavegador"
                    class="text-caption text-medium-emphasis"
                >
                  Navegador:
                  {{ nuevo.navegador || 'Sin seleccionar' }}
                </div>
              </div>
            </div>
          </v-card>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4 pa-sm-5">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="guardando"
              @click="cerrarRegistro"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              prepend-icon="mdi-check"
              :loading="guardando"
              :disabled="!formularioValido"
              @click="crear"
          >
            Registrar dispositivo
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- NOTIFICACIONES -->
    <v-snackbar
        v-model="snackbar"
        :color="mensajeColor"
        timeout="4500"
    >
      {{ mensaje }}

      <template #actions>
        <v-btn
            variant="text"
            @click="snackbar = false"
        >
          Cerrar
        </v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<style scoped>
.dispositivos-page {
  background: #f7f9fc;
  min-height: 100%;
}

.page-content {
  max-width: 1500px;
}

.page-eyebrow {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #1763a4;
}

.page-title {
  font-size: clamp(25px, 3vw, 34px);
  font-weight: 800;
  color: #263442;
  line-height: 1.25;
}

.stat-card,
.main-card,
.device-card {
  border: 1px solid #e0e8f1;
  border-radius: 17px;
  background: white;
}

.stat-value {
  font-size: 27px;
  font-weight: 800;
  color: #273746;
}

.search-field {
  flex: 1 1 320px;
}

.filter-field {
  flex: 0 1 210px;
}

.device-card {
  cursor: pointer;
  transition:
      border-color .18s,
      box-shadow .18s;
  height: 100%;
}

.device-card:hover {
  border-color: #83b5e4;
  box-shadow: 0 7px 22px rgba(26, 75, 120, .08) !important;
}

.device-name {
  color: #263442;
  font-weight: 800;
  font-size: 17px;
  overflow-wrap: anywhere;
}

.device-description {
  color: #8090a4;
  font-size: 13px;
  margin-top: 3px;
}

.device-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  color: #70849a;
  font-size: 12px;
}

.min-width-0 {
  min-width: 0;
}

.empty-state {
  text-align: center;
  padding: 65px 15px;
}

.mobile-add {
  position: fixed;
  right: 22px;
  bottom: 25px;
  z-index: 5;
}

.registro-dispositivo {
  background: #ffffff;
  border: 1px solid #e0e8f1;
}

@media (max-width: 600px) {
  .filter-field {
    flex: 1 1 100%;
  }

  .registro-dispositivo {
    border-radius: 16px !important;
  }

  .registro-dispositivo :deep(.v-card-actions) {
    flex-wrap: wrap;
    gap: 8px;
  }

  .registro-dispositivo :deep(.v-card-actions .v-btn) {
    font-size: 12px;
  }
}
</style>
