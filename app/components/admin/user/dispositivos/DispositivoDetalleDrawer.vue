```
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import DispositivoEnlacePanel from '~/components/admin/user/dispositivos/DispositivoEnlacePanel.vue'
import DispositivoCertificadosPanel from '~/components/admin/user/dispositivos/DispositivoCertificadosPanel.vue'
import {
  useDispositivosService,
  type Dispositivo,
  type DispositivoDetalle,
  type EstadoDispositivo
} from '~/services/admin/user/dispositivos.service'

const props = defineProps<{
  modelValue: boolean
  dispositivo: Dispositivo | null
}>()


const { width } = useDisplay()

const drawerWidth = computed(() => {
  // Móvil y tablet: pantalla completa.
  if (width.value < 1280) {
    return width.value
  }

  // Laptop y escritorio: exactamente 45%.
  return Math.round(width.value * 0.45)
})


const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  actualizado: []
}>()

const service = useDispositivosService()
const { $api2 } = useNuxtApp()
type UsuarioDisponible = { id: string; usuario: string; email: string; nombre_completo: string; sucursal: string | null; estado: number; colaborador_estado: number }


const abierto = computed({
  get: () => props.modelValue,
  set: (valor: boolean) => emit('update:modelValue', valor)
})

const cerrarDetalle = () => {
  emit('update:modelValue', false)
}

const tab = ref('informacion')
const detalle = ref<DispositivoDetalle | null>(null)
const cargando = ref(false)
const procesando = ref(false)
const error = ref('')

const editarDialog = ref(false)
const confirmarDialog = ref(false)
const accionPendiente = ref<'AUTORIZADO' | 'SUSPENDIDO' | 'REVOCADO' | null>(null)
const motivo = ref('')

const usuarioNuevo = ref('')
const consultaUsuario = ref('')
const resultadosUsuarios = ref<UsuarioDisponible[]>([])
const usuarioSeleccionado = ref<UsuarioDisponible | null>(null)
const buscandoUsuarios = ref(false)
const busquedaRealizada = ref(false)
let numeroBusqueda = 0

const buscarUsuariosDisponibles = async () => {
  const termino = consultaUsuario.value.trim()
  usuarioSeleccionado.value = null
  usuarioNuevo.value = ''
  resultadosUsuarios.value = []
  busquedaRealizada.value = false
  const actual = ++numeroBusqueda

  if (!termino) {
    notificar('Escribe un nombre, usuario o correo para buscar.', 'warning')
    return
  }
  buscandoUsuarios.value = true
  try {
    const { data: resultado } = await $api2.get<{ data: UsuarioDisponible[] }>('dispositivos/usuarios', { params: { buscar: termino } })
    if (actual !== numeroBusqueda) return
    resultadosUsuarios.value = resultado.data || []
    busquedaRealizada.value = true
  } catch (e: any) {
    if (actual !== numeroBusqueda) return
    notificar(e?.response?.data?.message || e?.message || 'No se pudieron buscar usuarios.', 'error')
  } finally {
    if (actual === numeroBusqueda) buscandoUsuarios.value = false
  }
}

const seleccionarUsuario = (usuario: UsuarioDisponible) => {
  usuarioSeleccionado.value = usuario
  usuarioNuevo.value = usuario.usuario
  resultadosUsuarios.value = []
}

const limpiarBusquedaUsuario = () => {
  numeroBusqueda++
  consultaUsuario.value = ''
  resultadosUsuarios.value = []
  usuarioSeleccionado.value = null
  usuarioNuevo.value = ''
  buscandoUsuarios.value = false
  busquedaRealizada.value = false
}

watch(consultaUsuario, () => {
  numeroBusqueda++
  resultadosUsuarios.value = []
  usuarioSeleccionado.value = null
  usuarioNuevo.value = ''
  busquedaRealizada.value = false
  buscandoUsuarios.value = false
})
const asignando = ref(false)
const buscarUsuario = ref('')

const nombreEditar = ref('')
const tipoEditar = ref<'WEB' | 'ELECTRON' | 'MOVIL' | 'TABLET'>('WEB')

const snackbar = ref(false)
const mensaje = ref('')
const colorMensaje = ref('success')

let solicitudActual = 0

const datos = computed(() => detalle.value?.dispositivo)
const usuarios = computed(() => detalle.value?.usuarios || [])
const eventos = computed(() => detalle.value?.eventos || [])

const usuariosFiltrados = computed(() => {
  const termino = buscarUsuario.value.trim().toLowerCase()
  if (!termino) return usuarios.value

  return usuarios.value.filter(u =>
      [
        u.usuario,
        u.nombre_completo,
        u.email,
        u.sucursal || ''
      ].some(v => v.toLowerCase().includes(termino))
  )
})

const notificar = (texto: string, color = 'success') => {
  mensaje.value = texto
  colorMensaje.value = color
  snackbar.value = true
}

const fecha = (valor?: string | null) => {
  if (!valor) return 'Sin registro'
  const d = new Date(valor)
  return Number.isNaN(d.getTime()) ? valor : d.toLocaleString('es-HN')
}

const colorEstado = (estado?: EstadoDispositivo) => {
  if (estado === 'AUTORIZADO') return 'success'
  if (estado === 'SUSPENDIDO') return 'warning'
  if (estado === 'REVOCADO') return 'error'
  return 'info'
}

const cargar = async () => {
  const uuid = props.dispositivo?.uuid
  if (!uuid) return

  const numeroSolicitud = ++solicitudActual
  cargando.value = true
  error.value = ''

  try {
    const resultado = await service.obtener(uuid)

    if (numeroSolicitud !== solicitudActual) return
    detalle.value = resultado
  } catch (e: any) {
    if (numeroSolicitud !== solicitudActual) return
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo obtener el detalle.'
  } finally {
    if (numeroSolicitud === solicitudActual) cargando.value = false
  }
}

watch(
    () => [props.modelValue, props.dispositivo?.uuid],
    ([visible]) => {
      if (visible && props.dispositivo) {
        tab.value = 'informacion'
        buscarUsuario.value = ''
        limpiarBusquedaUsuario()
        detalle.value = null
        cargar()
      } else {
        solicitudActual++
        detalle.value = null
        limpiarBusquedaUsuario()
      }
    },
    { immediate: true }
)

watch(tab, valor => { if (valor === 'historial' && props.modelValue) void cargar() })

const prepararEditar = () => {
  if (!datos.value) return
  nombreEditar.value = datos.value.nombre || ''
  tipoEditar.value = datos.value.tipo
  editarDialog.value = true
}

const guardarEdicion = async () => {
  if (!props.dispositivo || !nombreEditar.value.trim()) return

  procesando.value = true
  try {
    const resp = await service.actualizar(props.dispositivo.uuid, {
      nombre: nombreEditar.value.trim(),
      tipo: tipoEditar.value
    })

    if (!resp.success) throw new Error(resp.message)

    editarDialog.value = false
    notificar(resp.message)
    await cargar()
    emit('actualizado')
  } catch (e: any) {
    notificar(
        e?.response?.data?.message || e?.message || 'Error al guardar.',
        'error'
    )
  } finally {
    procesando.value = false
  }
}

const prepararEstado = (
    estado: 'AUTORIZADO' | 'SUSPENDIDO' | 'REVOCADO'
) => {
  accionPendiente.value = estado
  motivo.value = ''
  confirmarDialog.value = true
}

const confirmarEstado = async () => {
  if (!props.dispositivo || !accionPendiente.value) return

  procesando.value = true
  try {
    const resp = await service.cambiarEstado(
        props.dispositivo.uuid,
        accionPendiente.value,
        motivo.value
    )

    if (!resp.success) throw new Error(resp.message)

    confirmarDialog.value = false
    notificar(resp.message)
    await cargar()
    emit('actualizado')
  } catch (e: any) {
    notificar(
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo cambiar el estado.',
        'error'
    )
  } finally {
    procesando.value = false
  }
}

const cambiarUsuario = async (usuario: string, active: boolean) => {
  if (!props.dispositivo) return

  asignando.value = true
  try {
    const resp = await service.actualizarUsuario(
        props.dispositivo.uuid,
        usuario,
        active
    )

    if (!resp.success) throw new Error(resp.message)

    notificar(resp.message)
    await cargar()
    emit('actualizado')
    return true
  } catch (e: any) {
    notificar(
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo actualizar el usuario.',
        'error'
    )
    return false
  } finally {
    asignando.value = false
  }
}

const agregarUsuario = async () => {
  const usuario = usuarioSeleccionado.value?.usuario
  if (!usuario || asignando.value) return

  const guardado = await cambiarUsuario(usuario, true)
  if (guardado) limpiarBusquedaUsuario()
}
</script>


<template>
  <v-navigation-drawer
      v-model="abierto"
      location="right"
      temporary
      :width="drawerWidth"
      class="dispositivo-detalle-drawer"
      elevation="16"
      scrim
  >
    <div class="drawer-layout">

      <!-- ====================================== -->
      <!-- ENCABEZADO -->
      <!-- ====================================== -->

      <div class="drawer-header">
        <div class="d-flex align-start ga-3">

          <v-avatar
              color="blue-lighten-5"
              rounded="lg"
              size="58"
          >
            <v-icon
                icon="mdi-monitor"
                size="30"
                color="primary"
            />
          </v-avatar>

          <div class="flex-grow-1 min-width-0">
            <div class="eyebrow">
              TILK · CONTROL DE DISPOSITIVOS
            </div>

            <h2 class="drawer-title">
              {{ datos?.nombre || dispositivo?.nombre || 'Dispositivo' }}
            </h2>

            <div class="text-body-2 text-medium-emphasis">
              {{ datos?.sistema_operativo || dispositivo?.sistema_operativo || 'Sistema no identificado' }}
              ·
              {{ datos?.navegador || dispositivo?.navegador || dispositivo?.tipo }}
            </div>

            <v-chip
                class="mt-2"
                size="small"
                variant="tonal"
                :color="colorEstado(datos?.estado || dispositivo?.estado)"
            >
              {{ datos?.estado || dispositivo?.estado }}
            </v-chip>
          </div>

          <v-btn
              icon="mdi-close"
              variant="text"
              aria-label="Cerrar detalle"
              @click.stop="cerrarDetalle"
          />
        </div>
      </div>

      <!-- ====================================== -->
      <!-- PESTAÑAS -->
      <!-- ====================================== -->

      <v-tabs
          v-model="tab"
          grow
          color="primary"
          class="drawer-tabs"
      >
        <v-tab
            value="informacion"
            prepend-icon="mdi-information-outline"
        >
          Información
        </v-tab>

        <v-tab
            value="usuarios"
            prepend-icon="mdi-account-group-outline"
        >
          Usuarios
        </v-tab>

        <v-tab
            value="historial"
            prepend-icon="mdi-history"
        >
          Historial
        </v-tab>

        <v-tab v-if="useRuntimeConfig().public.tilkBrowserEnrollment" value="inscripcion" prepend-icon="mdi-link-variant">Inscripción</v-tab>
        <v-tab value="certificados" prepend-icon="mdi-certificate-outline">
          Certificados
        </v-tab>
      </v-tabs>

      <v-divider />

      <!-- ====================================== -->
      <!-- CUERPO: ÚNICO CONTENEDOR CON SCROLL -->
      <!-- ====================================== -->

      <div class="drawer-body">

        <!-- CARGANDO -->

        <div
            v-if="cargando"
            class="text-center py-12"
        >
          <v-progress-circular
              indeterminate
              color="primary"
          />

          <p class="mt-3 text-medium-emphasis">
            Cargando dispositivo...
          </p>
        </div>

        <!-- ERROR -->

        <v-alert
            v-else-if="error"
            type="error"
            variant="tonal"
            class="ma-4"
        >
          {{ error }}

          <div class="mt-3">
            <v-btn
                size="small"
                @click="cargar"
            >
              Reintentar
            </v-btn>
          </div>
        </v-alert>

        <!-- ================================== -->
        <!-- INFORMACIÓN -->
        <!-- ================================== -->

        <section
            v-else-if="detalle && tab === 'informacion'"
            class="drawer-tab-panel"
        >
          <div class="pa-4 pa-md-6">

            <h3 class="section-title mb-3">
              Información del dispositivo
            </h3>

            <v-card
                class="info-card pa-4"
                elevation="0"
            >
              <div class="info-row">
                <span>Nombre</span>
                <strong>{{ datos?.nombre || 'Sin nombre' }}</strong>
              </div>

              <div class="info-row">
                <span>Tipo</span>
                <strong>{{ datos?.tipo }}</strong>
              </div>

              <div class="info-row">
                <span>Sistema operativo</span>
                <strong>
                  {{ datos?.sistema_operativo || 'No registrado' }}
                </strong>
              </div>

              <div class="info-row">
                <span>Navegador</span>
                <strong>
                  {{ datos?.navegador || 'No registrado' }}
                </strong>
              </div>

              <div class="info-row">
                <span>Última IP</span>
                <strong>
                  {{ datos?.ultima_ip || 'Sin registro' }}
                </strong>
              </div>

              <div class="info-row">
                <span>Detectado</span>
                <strong>
                  {{ fecha(datos?.detectado_at) }}
                </strong>
              </div>

              <div class="info-row">
                <span>Último acceso</span>
                <strong>
                  {{ fecha(datos?.ultimo_acceso_at) }}
                </strong>
              </div>

              <div class="info-row">
                <span>Autorizado</span>
                <strong>
                  {{ fecha(datos?.autorizado_at) }}
                </strong>
              </div>
            </v-card>

            <!-- ACCIONES ADMINISTRATIVAS -->

            <h3 class="section-title mt-6 mb-3">
              Acciones administrativas
            </h3>

            <v-card
                class="action-card pa-4 mb-3"
                elevation="0"
                @click="prepararEditar"
            >
              <v-icon
                  icon="mdi-pencil-outline"
                  color="primary"
                  size="26"
              />

              <div class="flex-grow-1">
                <strong>Editar dispositivo</strong>

                <div class="action-subtitle">
                  Modificar nombre y tipo de equipo.
                </div>
              </div>

              <v-icon icon="mdi-chevron-right" />
            </v-card>

            <!-- AUTORIZAR -->

            <v-card
                v-if="
                datos?.estado === 'DETECTADO' ||
                datos?.estado === 'PENDIENTE' ||
                datos?.estado === 'SUSPENDIDO'
              "
                class="action-card pa-4 mb-3"
                elevation="0"
                @click="prepararEstado('AUTORIZADO')"
            >
              <v-icon
                  icon="mdi-shield-check"
                  color="success"
                  size="26"
              />

              <div class="flex-grow-1">
                <strong>Autorizar dispositivo</strong>

                <div class="action-subtitle">
                  Cambiar el estado del equipo a autorizado.
                </div>
              </div>

              <v-icon icon="mdi-chevron-right" />
            </v-card>

            <!-- SUSPENDER -->

            <v-card
                v-if="datos?.estado === 'AUTORIZADO'"
                class="action-card pa-4 mb-3"
                elevation="0"
                @click="prepararEstado('SUSPENDIDO')"
            >
              <v-icon
                  icon="mdi-pause-circle-outline"
                  color="warning"
                  size="26"
              />

              <div class="flex-grow-1">
                <strong>Suspender dispositivo</strong>

                <div class="action-subtitle">
                  Desactivar sus asignaciones de usuarios.
                </div>
              </div>

              <v-icon icon="mdi-chevron-right" />
            </v-card>

            <!-- REVOCAR -->

            <v-card
                v-if="datos?.estado !== 'REVOCADO'"
                class="action-card pa-4"
                elevation="0"
                @click="prepararEstado('REVOCADO')"
            >
              <v-icon
                  icon="mdi-shield-off-outline"
                  color="error"
                  size="26"
              />

              <div class="flex-grow-1">
                <strong>Revocar dispositivo</strong>

                <div class="action-subtitle">
                  Revocación administrativa del registro.
                </div>
              </div>

              <v-icon icon="mdi-chevron-right" />
            </v-card>

            <v-alert
                type="info"
                variant="tonal"
                density="comfortable"
                class="mt-5"
            >
              La validación del dispositivo en el login y la
              revocación de sesiones Passport se integrarán
              en la siguiente fase.
            </v-alert>

          </div>
        </section>

        <!-- ================================== -->
        <!-- USUARIOS -->
        <!-- ================================== -->

        <section
            v-else-if="detalle && tab === 'usuarios'"
            class="drawer-tab-panel"
        >
          <div class="pa-4 pa-md-6">

            <h3 class="section-title">
              Usuarios del dispositivo
            </h3>

            <p class="text-medium-emphasis text-body-2 mt-1 mb-4">
              Gestiona los colaboradores asignados a este equipo.
            </p>

            <v-text-field
                v-model="buscarUsuario"
                label="Buscar usuario asignado"
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                hide-details
                clearable
                class="mb-4"
            />

            <!-- USUARIOS ASIGNADOS -->

            <v-card
                v-for="u in usuariosFiltrados"
                :key="u.usuario"
                class="user-card pa-4 mb-3"
                elevation="0"
            >
              <div class="d-flex align-center ga-3">

                <v-avatar
                    color="blue-lighten-5"
                    size="45"
                >
                  <v-icon
                      icon="mdi-account"
                      color="primary"
                  />
                </v-avatar>

                <div class="flex-grow-1 min-width-0">

                  <div class="font-weight-bold">
                    {{ u.nombre_completo || u.usuario }}
                  </div>

                  <div class="text-primary text-body-2">
                    {{ u.usuario }}
                  </div>

                  <div class="text-caption text-medium-emphasis">
                    {{ u.email }}
                  </div>
                </div>

                <v-switch
                    :model-value="u.active"
                    :disabled="
                    asignando ||
                    (datos?.estado !== 'AUTORIZADO' && !u.active)
                  "
                    color="success"
                    hide-details
                    @update:model-value="
                    cambiarUsuario(u.usuario, !!$event)
                  "
                />
              </div>

              <v-divider class="my-3" />

              <div class="text-caption text-medium-emphasis">
                <v-icon
                    icon="mdi-store-outline"
                    size="16"
                />
                {{ u.sucursal || 'Sin sucursal' }}
              </div>
            </v-card>

            <v-alert
                v-if="!usuariosFiltrados.length"
                type="info"
                variant="tonal"
                class="mb-4"
            >
              No hay usuarios asignados que coincidan con la búsqueda.
            </v-alert>

            <v-divider class="my-5" />

            <!-- AUTORIZAR OTRO USUARIO -->

            <h3 class="section-title mb-3">
              Autorizar otro usuario
            </h3>

            <v-alert
                v-if="datos?.estado !== 'AUTORIZADO'"
                type="warning"
                variant="tonal"
                class="mb-3"
            >
              Primero debes autorizar el dispositivo.
            </v-alert>

            <!-- Buscar por nombre, apellido, usuario o correo. Enter solo busca. -->
            <div class="d-flex flex-wrap ga-2 align-start">
              <v-text-field
                  v-model="consultaUsuario"
                  label="Buscar usuario de Tilk"
                  placeholder="Escribe el nombre y presiona Enter"
                  prepend-inner-icon="mdi-account-search-outline"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  clearable
                  autocomplete="off"
                  class="flex-grow-1"
                  :disabled="datos?.estado !== 'AUTORIZADO' || asignando"
                  @keyup.enter.prevent="buscarUsuariosDisponibles"
              />
              <v-btn
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-magnify"
                  :loading="buscandoUsuarios"
                  :disabled="datos?.estado !== 'AUTORIZADO' || !consultaUsuario.trim() || asignando"
                  @click="buscarUsuariosDisponibles"
              >Buscar</v-btn>
            </div>

            <div v-if="resultadosUsuarios.length" class="resultados-usuarios mt-3">
              <button
                  v-for="u in resultadosUsuarios"
                  :key="u.id"
                  type="button"
                  class="resultado-usuario"
                  :disabled="Number(u.estado) !== 1 || u.colaborador_estado === 0"
                  @click="seleccionarUsuario(u)"
              >
                <v-avatar size="38" color="blue-lighten-5">
                  <v-icon icon="mdi-account-outline" color="primary" />
                </v-avatar>
                <div class="flex-grow-1 min-width-0">
                  <div class="font-weight-bold">{{ u.nombre_completo || u.usuario }}</div>
                  <div class="text-body-2 text-primary">@{{ u.usuario }}</div>
                  <div class="text-caption text-medium-emphasis">{{ u.email }} · {{ u.sucursal || 'Sin sucursal' }}</div>
                </div>
                <v-chip size="x-small" :color="Number(u.estado) === 1 && u.colaborador_estado !== 0 ? 'success' : 'grey'" variant="tonal">
                  {{ Number(u.estado) === 1 && u.colaborador_estado !== 0 ? 'Activo' : 'Inactivo' }}
                </v-chip>
                <v-icon icon="mdi-chevron-right" color="primary" />
              </button>
            </div>

            <v-alert
                v-else-if="busquedaRealizada && !usuarioSeleccionado"
                type="info"
                variant="tonal"
                density="comfortable"
                class="mt-3"
            >No se encontraron usuarios con esa búsqueda.</v-alert>

            <v-card v-if="usuarioSeleccionado" class="user-card pa-4 mt-3" elevation="0">
              <div class="d-flex align-center ga-3 flex-wrap">
                <v-icon icon="mdi-account-check-outline" color="success" size="28" />
                <div class="flex-grow-1 min-width-0">
                  <div class="font-weight-bold">{{ usuarioSeleccionado.nombre_completo || usuarioSeleccionado.usuario }}</div>
                  <div class="text-body-2 text-primary">@{{ usuarioSeleccionado.usuario }}</div>
                  <div class="text-caption text-medium-emphasis">
                    {{ usuarioSeleccionado.email }} · {{ usuarioSeleccionado.sucursal || 'Sin sucursal' }}
                  </div>
                </div>
                <v-btn
                    color="primary"
                    prepend-icon="mdi-content-save-check-outline"
                    :loading="asignando"
                    :disabled="datos?.estado !== 'AUTORIZADO'"
                    @click="agregarUsuario"
                >Actualizar</v-btn>
              </div>
            </v-card>
          </div>
        </section>

        <!-- ================================== -->
        <!-- CERTIFICADOS -->
        <!-- ================================== -->
        <section v-else-if="detalle && tab === 'inscripcion'" class="drawer-tab-panel">
          <DispositivoEnlacePanel :uuid="detalle.dispositivo.uuid" :key="detalle.dispositivo.uuid" />
        </section>
        <section v-else-if="detalle && tab === 'certificados'" class="drawer-tab-panel">
          <DispositivoCertificadosPanel
              :dispositivo-uuid="detalle.dispositivo.uuid"
              :estado-dispositivo="detalle.dispositivo.estado"
              :activo="abierto && tab === 'certificados'"
          />
        </section>

        <!-- ================================== -->
        <!-- HISTORIAL -->
        <!-- ================================== -->

        <section
            v-else-if="detalle && tab === 'historial'"
            class="drawer-tab-panel"
        >
          <div class="pa-4 pa-md-6">

            <h3 class="section-title mb-4">
              Historial de seguridad
            </h3>

            <v-timeline
                v-if="eventos.length"
                density="compact"
                side="end"
                truncate-line="both"
            >
              <v-timeline-item
                  v-for="(evento, i) in eventos"
                  :key="i"
                  dot-color="primary"
                  size="small"
              >
                <div class="font-weight-bold">
                  {{ evento.evento.replace(/_/g, ' ') }}
                </div>

                <div class="text-body-2 text-medium-emphasis">
                  {{ evento.descripcion }}
                </div>

                <div class="text-caption mt-1">
                  {{ fecha(evento.created_at) }}
                  ·
                  {{ evento.usuario || 'Sistema' }}
                </div>
              </v-timeline-item>
            </v-timeline>

            <v-alert
                v-else
                type="info"
                variant="tonal"
            >
              Todavía no hay eventos registrados.
            </v-alert>

          </div>
        </section>

      </div>

      <!-- ====================================== -->
      <!-- PIE FIJO -->
      <!-- ====================================== -->

      <div class="drawer-footer">
        <v-btn
            block
            color="primary"
            variant="outlined"
            prepend-icon="mdi-close"
            @click.stop="cerrarDetalle"
        >
          Cerrar detalle
        </v-btn>
      </div>

    </div>

    <!-- ====================================== -->
    <!-- DIÁLOGO EDITAR -->
    <!-- ====================================== -->

    <v-dialog
        v-model="editarDialog"
        max-width="460"
    >
      <v-card rounded="xl">

        <v-card-title class="pa-5">
          Editar dispositivo
        </v-card-title>

        <v-card-text class="px-5">

          <v-text-field
              v-model="nombreEditar"
              label="Nombre"
              variant="outlined"
          />

          <v-select
              v-model="tipoEditar"
              label="Tipo"
              variant="outlined"
              :items="[
              { title: 'Web', value: 'WEB' },
              { title: 'Electron', value: 'ELECTRON' },
              { title: 'Móvil', value: 'MOVIL' },
              { title: 'Tablet', value: 'TABLET' }
            ]"
          />

        </v-card-text>

        <v-card-actions class="px-5 pb-5">
          <v-spacer />

          <v-btn
              variant="text"
              @click="editarDialog = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              :loading="procesando"
              @click="guardarEdicion"
          >
            Guardar
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- ====================================== -->
    <!-- DIÁLOGO CAMBIAR ESTADO -->
    <!-- ====================================== -->

    <v-dialog
        v-model="confirmarDialog"
        max-width="480"
    >
      <v-card rounded="xl">

        <v-card-title class="pa-5">
          Confirmar cambio de estado
        </v-card-title>

        <v-card-text class="px-5">
          ¿Deseas cambiar el estado del dispositivo a
          <strong>{{ accionPendiente }}</strong>?

          <v-textarea
              v-model="motivo"
              label="Motivo (opcional)"
              variant="outlined"
              rows="2"
              class="mt-4"
          />
        </v-card-text>

        <v-card-actions class="px-5 pb-5">
          <v-spacer />

          <v-btn
              variant="text"
              @click="confirmarDialog = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              :color="
              accionPendiente === 'REVOCADO'
                ? 'error'
                : 'primary'
            "
              :loading="procesando"
              @click="confirmarEstado"
          >
            Confirmar
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- ====================================== -->
    <!-- NOTIFICACIONES -->
    <!-- ====================================== -->

    <v-snackbar
        v-model="snackbar"
        :color="colorMensaje"
    >
      {{ mensaje }}
    </v-snackbar>

  </v-navigation-drawer>
</template>



<style scoped>
/* ==========================================
   DRAWER PRINCIPAL
========================================== */

.dispositivo-detalle-drawer {
  background: #f9fbfe !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  top: 0 !important;
  bottom: 0 !important;
  overflow: hidden !important;
}

/* Contenido interno de Vuetify */

.dispositivo-detalle-drawer :deep(.v-navigation-drawer__content) {
  display: flex !important;
  flex-direction: column !important;
  height: 100% !important;
  min-height: 0 !important;
  overflow: hidden !important;
}

/* ==========================================
   ESTRUCTURA VERTICAL
========================================== */

.drawer-layout {
  display: flex !important;
  flex-direction: column !important;
  justify-content: flex-start !important;
  align-items: stretch !important;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

/* ==========================================
   ENCABEZADO
========================================== */

.drawer-header {
  flex: 0 0 auto !important;
  padding: 26px 28px;
  background: #ffffff;
}

.eyebrow {
  font-size: 12px;
  letter-spacing: 1.3px;
  font-weight: 800;
  color: #1763a4;
}

.drawer-title {
  font-size: clamp(21px, 2vw, 28px);
  line-height: 1.3;
  font-weight: 800;
  color: #283541;
  overflow-wrap: anywhere;
}

.min-width-0 {
  min-width: 0;
}

/* ==========================================
   PESTAÑAS
========================================== */

.drawer-tabs {
  flex: 0 0 48px !important;
  height: 48px !important;
  min-height: 48px !important;
  max-height: 48px !important;
  background: #ffffff;
}

.drawer-tabs :deep(.v-tab) {
  min-width: 0;
  height: 48px !important;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* ==========================================
   CUERPO DEL DRAWER
========================================== */

.drawer-body {
  display: block !important;
  flex: 1 1 0 !important;
  min-height: 0 !important;
  height: auto !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  overscroll-behavior: contain;
  background: #f9fbfe;
}

/*
  Cada panel comienza inmediatamente
  después de las pestañas.

  No usamos v-window, position absolute,
  justify-content flex-end ni margin-top auto.
*/

.drawer-tab-panel {
  display: block !important;
  position: static !important;
  width: 100%;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  transform: none !important;
}

/* ==========================================
   TÍTULOS
========================================== */

.section-title {
  font-size: 20px;
  line-height: 1.35;
  font-weight: 800;
  color: #35414d;
}

/* ==========================================
   TARJETAS
========================================== */

.info-card,
.action-card,
.user-card {
  background: #ffffff;
  border: 1px solid #e0e8f1;
  border-radius: 16px;
}

/* ==========================================
   FILAS DE INFORMACIÓN
========================================== */

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 14px 0;
  border-bottom: 1px solid #eef1f5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row span {
  color: #7b8da2;
  font-size: 14px;
}

.info-row strong {
  color: #35414d;
  font-size: 14px;
  font-weight: 700;
  text-align: right;
  overflow-wrap: anywhere;
}

/* ==========================================
   ACCIONES ADMINISTRATIVAS
========================================== */

.action-card {
  display: flex;
  align-items: center;
  gap: 17px;
  cursor: pointer;
  transition:
      border-color 0.18s ease,
      box-shadow 0.18s ease;
}

.action-card:hover {
  border-color: #a6c9ea;
  box-shadow: 0 5px 16px rgba(25, 76, 124, 0.06);
}

.action-subtitle {
  color: #8593a5;
  font-size: 13px;
  margin-top: 4px;
}

/* ==========================================
   PIE FIJO
========================================== */

.drawer-footer {
  flex: 0 0 auto !important;
  margin-top: 0 !important;
  padding: 16px 28px;
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1px solid #e1e8f0;
}

/* ==========================================
   TABLETS Y MÓVILES
========================================== */

@media (max-width: 1279px) {
  .dispositivo-detalle-drawer {
    width: 100vw !important;
    max-width: 100vw !important;
  }
}

/* ==========================================
   TELÉFONOS
========================================== */

@media (max-width: 600px) {
  .drawer-header {
    padding: 18px 16px;
  }

  .eyebrow {
    font-size: 10px;
    letter-spacing: 0.8px;
  }

  .drawer-title {
    font-size: 21px;
  }

  .drawer-tabs :deep(.v-tab) {
    font-size: 11px;
    letter-spacing: 0;
    padding-inline: 4px;
  }

  .drawer-footer {
    padding: 12px 16px;
    padding-bottom: max(12px, env(safe-area-inset-bottom));
  }

  .section-title {
    font-size: 18px;
  }

  .info-row {
    flex-direction: column;
    gap: 4px;
  }

  .info-row strong {
    text-align: left;
  }

  .action-card {
    gap: 12px;
  }
}

/* Resultados de búsqueda: sin alterar el diseño original del drawer */
.resultados-usuarios {
  border: 1px solid #e0e8f1;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
}
.resultado-usuario {
  display: flex;
  width: 100%;
  gap: 12px;
  align-items: center;
  padding: 13px 15px;
  border: 0;
  border-bottom: 1px solid #eef1f5;
  text-align: left;
  background: #fff;
  cursor: pointer;
  color: inherit;
}
.resultado-usuario:last-child { border-bottom: 0; }
.resultado-usuario:hover:not(:disabled) { background: #f0f8fd; }
.resultado-usuario:disabled { opacity: .55; cursor: not-allowed; }
</style>


```
