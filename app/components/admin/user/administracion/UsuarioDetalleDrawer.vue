
<template>
  <div>
    <v-navigation-drawer
        :model-value="modelValue"
        location="right"
        temporary
        floating
        scrim
        :width="anchoDrawer"
        class="usuario-detalle-drawer"
        @update:model-value="emit('update:modelValue', $event)"
    >
      <template v-if="usuario">
        <div class="drawer-header">
          <div class="drawer-top">
            <span>ADMINISTRACIÓN DE CUENTA</span>
            <v-btn
                icon="mdi-close"
                variant="text"
                size="small"
                @click="cerrar"
            />
          </div>

          <div class="perfil">
            <div class="avatar">{{ iniciales }}</div>

            <div class="perfil-info">
              <h2>{{ nombreCompleto }}</h2>
              <div class="handle">{{ usuario.usuario }}</div>

              <v-chip
                  :color="activo ? 'success' : 'grey'"
                  size="x-small"
                  variant="tonal"
                  class="mt-2"
              >
                {{ activo ? 'Cuenta activa' : 'Cuenta inactiva' }}
              </v-chip>
            </div>
          </div>

          <div class="resumen">
            <v-icon icon="mdi-email-outline" size="17" />
            {{ usuario.email || 'Sin correo' }}
          </div>

          <div class="resumen">
            <v-icon icon="mdi-store-outline" size="17" />
            {{ usuario.sucursal || 'Sin sucursal' }}
          </div>
        </div>

        <v-tabs
            v-model="tab"
            color="primary"
            grow
            density="comfortable"
            class="tabs"
        >
          <v-tab value="configuracion">
            <v-icon icon="mdi-cog-outline" class="mr-1" />
            Configuración
          </v-tab>

          <v-tab value="modulos">
            <v-icon icon="mdi-view-grid-outline" class="mr-1" />
            Módulos
          </v-tab>

          <v-tab value="monitoreos">
            <v-icon icon="mdi-monitor-eye" class="mr-1" />
            Monitoreos
          </v-tab>
        </v-tabs>

        <div class="drawer-body">
          <v-window v-model="tab">
            <!-- CONFIGURACIÓN -->
            <v-window-item value="configuracion">
              <h3>Información de la cuenta</h3>

              <div class="info-panel">
                <div class="info-row">
                  <span>Colaborador</span>
                  <strong>{{ nombreCompleto }}</strong>
                </div>

                <div class="info-row">
                  <span>Usuario</span>
                  <strong>{{ usuario.usuario }}</strong>
                </div>

                <div class="info-row">
                  <span>Sucursal</span>
                  <strong>{{ usuario.sucursal || 'No asignada' }}</strong>
                </div>

                <div class="info-row">
                  <span>Correo</span>
                  <strong>{{ usuario.email || 'Sin correo' }}</strong>
                </div>
              </div>

              <h3 class="mt-6">Acciones de configuración</h3>

              <button
                  class="action-card"
                  @click="abrirCambioEmail"
              >
                <v-icon
                    icon="mdi-email-edit-outline"
                    color="primary"
                />

                <div>
                  <strong>Cambiar correo electrónico</strong>
                  <small>
                    Actualizar el email y notificar al nuevo correo.
                  </small>
                </div>

                <v-icon icon="mdi-chevron-right" />
              </button>

              <button
                  class="action-card"
                  :disabled="!activo"
                  @click="abrirVinculacionCloudron"
              >
                <v-icon icon="mdi-link-variant" color="primary" />
                <div>
                  <strong>Vincular cuenta de Cloudron</strong>
                  <small>Verifica qué usuario de Cloudron es propietario del buzón.</small>
                </div>
                <v-icon icon="mdi-chevron-right" />
              </button>

              <button
                  class="action-card"
                  :disabled="!activo"
                  @click="confirmar('password')"
              >
                <v-icon icon="mdi-lock-reset" color="warning" />

                <div>
                  <strong>Restablecer contraseña</strong>
                  <small>
                    Generar un enlace para que el colaborador elija su contraseña.
                  </small>
                </div>

                <v-icon icon="mdi-chevron-right" />
              </button>

              <button
                  class="action-card"
                  @click="confirmar('sesiones')"
              >
                <v-icon icon="mdi-logout-variant" color="primary" />

                <div>
                  <strong>Revocar sesiones abiertas</strong>
                  <small>
                    Invalidar los tokens de acceso del usuario.
                  </small>
                </div>

                <v-icon icon="mdi-chevron-right" />
              </button>

              <button
                  class="action-card"
                  @click="confirmar(activo ? 'desactivar' : 'reactivar')"
              >
                <v-icon
                    :icon="activo ? 'mdi-account-off-outline' : 'mdi-account-check-outline'"
                    :color="activo ? 'error' : 'success'"
                />

                <div>
                  <strong>
                    {{ activo
                      ? 'Desactivar usuario y colaborador'
                      : 'Reactivar usuario y colaborador'
                    }}
                  </strong>

                  <small>
                    {{ activo
                      ? 'Deshabilitar ambas cuentas y revocar sus accesos.'
                      : 'Habilitar nuevamente el acceso del usuario y colaborador.'
                    }}
                  </small>
                </div>

                <v-icon icon="mdi-chevron-right" />
              </button>
            </v-window-item>

            <!-- MÓDULOS -->
            <v-window-item value="modulos">
              <div class="section-head">
                <div>
                  <h3>Módulos del usuario</h3>
                  <p>
                    Activa módulos existentes o habilita otros nuevos.
                  </p>
                </div>

                <v-btn
                    icon="mdi-refresh"
                    variant="text"
                    color="primary"
                    :loading="cargandoModulos"
                    @click="cargarModulos"
                />
              </div>

              <div class="module-stats">
                <v-chip
                    color="success"
                    variant="tonal"
                    size="small"
                >
                  {{ modulosActivos }} activos
                </v-chip>

                <v-chip
                    color="primary"
                    variant="tonal"
                    size="small"
                >
                  {{ modulosAsignados }} asignados
                </v-chip>

                <v-chip variant="tonal" size="small">
                  {{ modulos.length }} disponibles
                </v-chip>
              </div>

              <v-text-field
                  v-model="buscarModulo"
                  label="Buscar módulo"
                  prepend-inner-icon="mdi-magnify"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  class="mb-4"
              />

              <v-progress-linear
                  v-if="cargandoModulos"
                  indeterminate
                  color="primary"
                  class="mb-4"
              />

              <v-alert
                  v-if="errorModulos"
                  type="error"
                  variant="tonal"
                  class="mb-4"
              >
                {{ errorModulos }}
              </v-alert>

              <div
                  v-if="!cargandoModulos && !modulosFiltrados.length"
                  class="empty-modules"
              >
                No se encontraron módulos.
              </div>

              <div
                  v-for="modulo in modulosFiltrados"
                  :key="modulo.id"
                  class="module-card"
              >
                <div class="module-icon">
                  <v-icon :icon="iconoSeguro(modulo.icon)" />
                </div>

                <div class="module-content">
                  <div class="module-title">
                    {{ modulo.nombre }}
                  </div>

                  <div class="module-desc">
                    {{ modulo.descripcion || modulo.key || 'Sin descripción' }}
                  </div>

                  <div class="module-labels">
                    <v-chip
                        size="x-small"
                        variant="tonal"
                        :color="
                        modulo.activo
                          ? 'success'
                          : modulo.asignado
                            ? 'warning'
                            : 'grey'
                      "
                    >
                      {{
                        modulo.activo
                            ? 'Activo'
                            : modulo.asignado
                                ? 'Desactivado'
                                : 'No asignado'
                      }}
                    </v-chip>

                    <v-chip
                        v-if="!modulo.disponible"
                        size="x-small"
                        color="error"
                        variant="tonal"
                    >
                      Deshabilitado globalmente
                    </v-chip>
                  </div>
                </div>

                <v-progress-circular
                    v-if="moduloProcesando === modulo.id"
                    indeterminate
                    size="23"
                    width="2"
                    color="primary"
                />

                <v-switch
                    v-else
                    :model-value="modulo.activo"
                    color="success"
                    hide-details
                    density="compact"
                    :disabled="
                    !activo ||
                    (!modulo.disponible && !modulo.activo) ||
                    moduloProcesando !== null
                  "
                    :aria-label="
                    `${modulo.activo ? 'Desactivar' : 'Activar'} ${modulo.nombre}`
                  "
                    @update:model-value="
                    cambiarModulo(modulo, Boolean($event))
                  "
                />
              </div>

              <v-alert
                  type="info"
                  variant="tonal"
                  density="compact"
                  class="mt-4"
              >
                Desactivar conserva la asignación del módulo.
                La limpieza de secciones y permisos asociados
                debe implementarse en el backend.
              </v-alert>
            </v-window-item>

            <!-- MONITOREOS -->
            <v-window-item value="monitoreos">
              <h3>Monitoreos de seguridad</h3>

              <p class="muted mb-4">
                Accesos, alertas y dispositivos vinculados a esta cuenta.
              </p>

              <button
                  v-for="item in monitoreos"
                  :key="item.tipo"
                  class="action-card"
                  @click="abrirMonitoreo(item.tipo)"
              >
                <v-icon :icon="item.icono" color="primary" />

                <div>
                  <strong>{{ item.titulo }}</strong>
                  <small>{{ item.descripcion }}</small>
                </div>

                <v-icon icon="mdi-chevron-right" />
              </button>
            </v-window-item>
          </v-window>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- DIÁLOGO CAMBIAR CORREO -->
    <v-dialog v-model="dialogCloudron" :persistent="cargandoCloudron" max-width="520">
      <v-card title="Vincular cuenta de Cloudron">
        <v-card-text>
          <v-progress-linear v-if="cargandoCloudron" indeterminate color="primary" class="mb-4" />
          <v-alert v-if="errorCloudron" type="error" variant="tonal" class="mb-4">{{ errorCloudron }}</v-alert>
          <template v-if="vinculacionCloudron">
            <p class="mb-2">Buzón {{ vinculacionCloudron.email }}</p>
            <p class="mb-4">Propietario en Cloudron <strong>{{ vinculacionCloudron.cuenta.usuario }}</strong></p>
            <v-alert v-if="vinculacionCloudron.vinculada" type="success" variant="tonal">
              Cuenta vinculada. Usa Restablecer contraseña para generar el enlace.
            </v-alert>
            <p v-else>Confirma la cuenta que recibirá los cambios de contraseña desde Tilk.</p>
            <v-alert v-if="!vinculacionCloudron.sincronizacion_habilitada" type="info" variant="tonal" class="mt-4">
              La sincronización directa está deshabilitada en el backend.
            </v-alert>
          </template>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="cargandoCloudron" @click="dialogCloudron = false">Cerrar</v-btn>
          <v-btn
              v-if="vinculacionCloudron && !vinculacionCloudron.vinculada"
              color="primary"
              :loading="cargandoCloudron"
              @click="guardarVinculacionCloudron"
          >Confirmar vinculación</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="dialogEmail" max-width="460">
      <v-card rounded="xl">
        <v-card-title class="pt-5 px-5">
          Cambiar correo
        </v-card-title>

        <v-card-text>
          <p class="muted mb-4">
            Se notificará al nuevo correo electrónico.
          </p>

          <v-text-field
              v-model="nuevoEmail"
              label="Nuevo correo"
              type="email"
              variant="outlined"
              :error-messages="errorEmail"
              @update:model-value="errorEmail = ''"
          />

          <v-text-field
              v-model="confirmacionEmail"
              label="Confirmar correo"
              type="email"
              variant="outlined"
          />
        </v-card-text>

        <v-card-actions class="px-5 pb-5">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="procesando"
              @click="dialogEmail = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              color="primary"
              :loading="procesando"
              @click="guardarEmail"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="!!enlacePassword" max-width="540" @update:model-value="!$event && (enlacePassword = '')">
      <v-card title="Enlace de restablecimiento">
        <v-card-text>
          <p class="mb-4">Comparte el enlace con el colaborador por un canal seguro. Caduca en 24 horas.</p>
          <div ref="campoEnlacePassword">
            <v-text-field :model-value="enlacePassword" label="Enlace" readonly variant="outlined" hide-details />
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="copiarEnlacePassword">Copiar enlace</v-btn>
          <v-btn color="primary" @click="enlacePassword = ''">Listo</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DIÁLOGO CONFIRMACIÓN -->
    <v-dialog v-model="dialogConfirmacion" max-width="480">
      <v-card rounded="xl">
        <v-card-title class="pt-5 px-5">
          {{ confirmacionTitulo }}
        </v-card-title>

        <v-card-text>
          {{ confirmacionMensaje }}
        </v-card-text>

        <v-card-actions class="px-5 pb-5">
          <v-spacer />

          <v-btn
              variant="text"
              :disabled="procesando"
              @click="dialogConfirmacion = false"
          >
            Cancelar
          </v-btn>

          <v-btn
              :color="accionPendiente === 'desactivar' ? 'error' : 'primary'"
              :loading="procesando"
              @click="ejecutarAccion"
          >
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { copiarTexto } from '~/utils/copiarTexto'
import {
  useUsuarioConfigService,
  type UsuarioConfig
} from '~/services/users/usuario_config.service'

interface ModuloUsuario {
  id: number
  key: string
  nombre: string
  icon: string | null
  descripcion: string | null
  disponible: boolean
  asignado: boolean
  activo: boolean
}

type Accion = 'password' | 'sesiones' | 'desactivar' | 'reactivar'

const props = defineProps<{
  modelValue: boolean
  usuario: UsuarioConfig | null
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  actualizado: []
  aviso: [payload: { mensaje: string; color?: string }]
}>()

const service = useUsuarioConfigService()
const dialogCloudron = ref(false)
const cargandoCloudron = ref(false)
const errorCloudron = ref('')
const vinculacionCloudron = ref<Awaited<ReturnType<typeof service.consultarVinculacionCloudron>> | null>(null)
let usuarioVinculacionId: number | undefined

async function abrirVinculacionCloudron() {
  if (!props.usuario || cargandoCloudron.value) return
  usuarioVinculacionId = props.usuario.id
  vinculacionCloudron.value = null
  errorCloudron.value = ''
  dialogCloudron.value = true
  cargandoCloudron.value = true
  try {
    vinculacionCloudron.value = await service.consultarVinculacionCloudron(usuarioVinculacionId)
  } catch (error) {
    errorCloudron.value = obtenerError(error)
  } finally {
    cargandoCloudron.value = false
  }
}

async function guardarVinculacionCloudron() {
  if (!usuarioVinculacionId || props.usuario?.id !== usuarioVinculacionId ||
      !vinculacionCloudron.value || cargandoCloudron.value) return
  errorCloudron.value = ''
  cargandoCloudron.value = true
  try {
    vinculacionCloudron.value = await service.vincularCloudron(usuarioVinculacionId, vinculacionCloudron.value)
  } catch (error) {
    errorCloudron.value = obtenerError(error)
  } finally {
    cargandoCloudron.value = false
  }
}

const { width } = useDisplay()

const anchoDrawer = computed(() => {
  if (width.value <= 600) return width.value
  if (width.value <= 1024) return Math.round(width.value * 0.82)
  return Math.round(width.value * 0.50)
})

const tab = ref('configuracion')
const modulos = ref<ModuloUsuario[]>([])
const cargandoModulos = ref(false)
const moduloProcesando = ref<number | null>(null)
const errorModulos = ref('')
const buscarModulo = ref('')

const procesando = ref(false)
const dialogEmail = ref(false)
const dialogConfirmacion = ref(false)
const enlacePassword = ref('')
const campoEnlacePassword = ref<HTMLElement | null>(null)

async function copiarEnlacePassword() {
  const campo = campoEnlacePassword.value?.querySelector('input')
  if (campo && await copiarTexto(campo)) {
    avisar('Enlace copiado')
  } else {
    avisar('Pulsa Ctrl+C para copiar el enlace seleccionado.', 'error')
  }
}
const nuevoEmail = ref('')
const confirmacionEmail = ref('')
const errorEmail = ref('')
const accionPendiente = ref<Accion | null>(null)

const nombreCompleto = computed(() =>
    props.usuario?.nombre_completo?.trim() ||
    `${props.usuario?.nombres || ''} ${props.usuario?.apellidos || ''}`.trim() ||
    props.usuario?.usuario ||
    ''
)

const iniciales = computed(() =>
    nombreCompleto.value
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(n => n[0])
        .join('')
        .toUpperCase()
)

const activo = computed(() =>
    Number(props.usuario?.estado) === 1 &&
    Number(props.usuario?.colaborador_estado ?? 1) === 1
)

const modulosActivos = computed(() =>
    modulos.value.filter(m => m.activo).length
)

const modulosAsignados = computed(() =>
    modulos.value.filter(m => m.asignado).length
)

const modulosFiltrados = computed(() =>
    modulos.value.filter(m =>
        `${m.nombre} ${m.key} ${m.descripcion || ''}`
            .toLowerCase()
            .includes((buscarModulo.value || '').toLowerCase().trim())
    )
)

const obtenerError = (error: any) =>
    error?.response?.data?.message ||
    error?.data?.message ||
    error?.message ||
    'Ocurrió un error inesperado.'

const avisar = (mensaje: string, color = 'success') =>
    emit('aviso', { mensaje, color })

const cerrar = () =>
    emit('update:modelValue', false)

const iconoSeguro = (icono: string | null) =>
    icono?.startsWith('mdi-')
        ? icono
        : 'mdi-view-dashboard-outline'

// CARGAR MÓDULOS
const cargarModulos = async () => {
  const id = props.usuario?.id

  if (!id) return

  cargandoModulos.value = true
  errorModulos.value = ''

  try {
    const resultado = await service.obtenerModulos(id)

    if (props.usuario?.id !== id) return

    if (!resultado.success) {
      throw new Error(
          resultado.message || 'No se pudieron cargar los módulos.'
      )
    }

    modulos.value = resultado.data?.modulos || []
  } catch (error: any) {
    if (props.usuario?.id === id) {
      errorModulos.value = obtenerError(error)
      modulos.value = []
    }
  } finally {
    if (props.usuario?.id === id) {
      cargandoModulos.value = false
    }
  }
}

// ACTIVAR / DESACTIVAR / ASIGNAR MÓDULO
const cambiarModulo = async (
    modulo: ModuloUsuario,
    nuevoEstado: boolean
) => {
  if (
      !props.usuario ||
      moduloProcesando.value !== null ||
      !activo.value
  ) return

  const id = props.usuario.id
  moduloProcesando.value = modulo.id

  try {
    const resultado = await service.actualizarModulo(
        id,
        modulo.id,
        nuevoEstado
    )

    if (!resultado.success) {
      throw new Error(
          resultado.message || 'No se pudo actualizar el módulo.'
      )
    }

    if (props.usuario?.id === id) {
      modulo.activo = nuevoEstado
      modulo.asignado = true

      avisar(resultado.message || 'Módulo actualizado.')

      await cargarModulos()
    }
  } catch (error: any) {
    avisar(obtenerError(error), 'error')
  } finally {
    moduloProcesando.value = null
  }
}

// CARGAR MÓDULOS AL SELECCIONAR USUARIO
watch(
    () => [props.modelValue, props.usuario?.id] as const,
    ([abierto, id], anterior) => {
      if (!abierto || !id) return

      if (!anterior || !anterior[0] || anterior[1] !== id) {
        tab.value = 'configuracion'
        modulos.value = []
        buscarModulo.value = ''
        cargarModulos()
      }
    },
    { immediate: true }
)

// CAMBIAR EMAIL
const abrirCambioEmail = () => {
  if (!props.usuario) return

  nuevoEmail.value = props.usuario.email || ''
  confirmacionEmail.value = ''
  errorEmail.value = ''
  dialogEmail.value = true
}

const guardarEmail = async () => {
  if (!props.usuario || procesando.value) return

  const email = nuevoEmail.value.trim().toLowerCase()

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorEmail.value = 'Ingresa un correo válido.'
    return
  }

  if (email !== confirmacionEmail.value.trim().toLowerCase()) {
    errorEmail.value = 'Los correos no coinciden.'
    return
  }

  procesando.value = true

  try {
    const resultado = await service.cambiarEmail(
        props.usuario.id,
        email
    )

    if (!resultado.success) {
      throw new Error(resultado.message)
    }

    props.usuario.email = email
    dialogEmail.value = false

    avisar(
        resultado.message || 'Correo actualizado.',
        (resultado.data as any)?.correo_enviado === false
            ? 'warning'
            : 'success'
    )

    emit('actualizado')
  } catch (error: any) {
    errorEmail.value =
        error?.response?.data?.errors?.email?.[0] || ''

    avisar(obtenerError(error), 'error')
  } finally {
    procesando.value = false
  }
}

// CONFIRMACIONES
const confirmar = (accion: Accion) => {
  accionPendiente.value = accion
  dialogConfirmacion.value = true
}

const confirmacionTitulo = computed(() => ({
  password: 'Restablecer contraseña',
  sesiones: 'Revocar sesiones abiertas',
  desactivar: 'Desactivar usuario y colaborador',
  reactivar: 'Reactivar usuario y colaborador'
}[accionPendiente.value || 'password']))

const confirmacionMensaje = computed(() => ({
  password:
      'Se cerrarán las sesiones y se generará un enlace de un solo uso para elegir una nueva contraseña.',
  sesiones:
      'Se revocarán los tokens de acceso de esta cuenta.',
  desactivar:
      'Se desactivarán el usuario y el colaborador, y se revocarán sus accesos.',
  reactivar:
      'Se habilitarán nuevamente el usuario y el colaborador. Sus módulos conservarán el estado que tenían anteriormente.'
}[accionPendiente.value || 'password']))

const ejecutarAccion = async () => {
  if (!props.usuario || !accionPendiente.value || procesando.value) return

  procesando.value = true
  const accion = accionPendiente.value

  try {
    let resultado

    switch (accion) {
      case 'password':
        resultado = await service.resetearPassword(props.usuario.id)
        if (resultado.success && resultado.data?.token) {
          enlacePassword.value = new URL(`/surtilainez/herramientas/nueva-contrasena#${resultado.data.token}`, window.location.origin).href
        }
        break

      case 'sesiones':
        resultado = await service.revocarSesiones(props.usuario.id)
        break

      case 'desactivar':
        resultado = await service.desactivar(props.usuario.id)
        break

      case 'reactivar':
        resultado = await service.reactivar(props.usuario.id)
        break
    }

    if (!resultado.success) {
      throw new Error(resultado.message)
    }

    dialogConfirmacion.value = false

    if (accion === 'reactivar' || accion === 'desactivar') {
      const estado = accion === 'reactivar' ? 1 : 0

      props.usuario.estado = estado
      props.usuario.colaborador_estado = estado
    }

    avisar(resultado.message || 'Acción completada.')
    emit('actualizado')

  } catch (error: any) {
    avisar(obtenerError(error), 'error')
  } finally {
    procesando.value = false
    accionPendiente.value = null
  }
}

// MONITOREOS
const monitoreos = [
  {
    tipo: 'accesos',
    icono: 'mdi-login-variant',
    titulo: 'Historial de accesos',
    descripcion: 'Inicios de sesión, IP y dispositivos.'
  },
  {
    tipo: 'alertas',
    icono: 'mdi-shield-alert-outline',
    titulo: 'Alertas de seguridad',
    descripcion: 'Intentos fallidos, bloqueos y eventos sospechosos.'
  },
  {
    tipo: 'dispositivos',
    icono: 'mdi-devices',
    titulo: 'Dispositivos autorizados',
    descripcion: 'Equipos vinculados y certificados.'
  },
  {
    tipo: 'sesiones',
    icono: 'mdi-monitor-dashboard',
    titulo: 'Sesiones y tokens',
    descripcion: 'Consultar sesiones y accesos activos.'
  }
]

const abrirMonitoreo = (tipo: string) => {
  const item = monitoreos.find(m => m.tipo === tipo)

  avisar(
      `${item?.titulo || 'Monitoreo'}: pendiente de configurar la ruta y el endpoint.`,
      'info'
  )
}
</script>

<style scoped>
:deep(.usuario-detalle-drawer) {
  background: #fafcff !important;
}

.drawer-header {
  padding: 22px 25px;
  background: white;
  border-bottom: 1px solid #e7edf4;
}

.drawer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #1763a4;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
}

.perfil {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 15px 0 20px;
}

.avatar {
  width: 64px;
  height: 64px;
  flex: 0 0 64px;
  border-radius: 17px;
  background: #eaf3fd;
  color: #1763a4;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 800;
}

.perfil-info {
  min-width: 0;
}

.perfil-info h2 {
  font-size: 21px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.handle {
  color: #1763a4;
  font-size: 13px;
  margin-top: 3px;
}

.resumen {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #718195;
  font-size: 13px;
  margin-top: 8px;
  overflow-wrap: anywhere;
}

.tabs {
  border-bottom: 1px solid #e7edf4;
  background: white;
}

:deep(.tabs .v-tab) {
  min-width: 0;
  padding: 0 8px;
  font-size: 12px;
  letter-spacing: 0;
}

.drawer-body {
  padding: 24px 25px 45px;
}

.drawer-body h3 {
  font-size: 16px;
  font-weight: 800;
  margin-bottom: 13px;
}

.info-panel {
  background: white;
  border: 1px solid #e1e9f2;
  border-radius: 14px;
  padding: 4px 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 0;
  border-bottom: 1px solid #eef1f5;
  font-size: 13px;
}

.info-row:last-child {
  border: 0;
}

.info-row span {
  color: #8190a2;
}

.info-row strong {
  text-align: right;
  overflow-wrap: anywhere;
}

.action-card {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 14px;
  padding: 16px;
  border: 1px solid #e1e9f2;
  border-radius: 14px;
  background: white;
  margin-bottom: 11px;
  text-align: left;
  cursor: pointer;
  color: #26374a;
}

.action-card:hover {
  border-color: #a6c7e7;
  background: #f8fbff;
}

.action-card:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.action-card > div {
  flex: 1;
  min-width: 0;
}

.action-card strong {
  display: block;
  font-size: 13px;
}

.action-card small {
  display: block;
  font-size: 12px;
  color: #8995a4;
  margin-top: 4px;
  line-height: 1.45;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.section-head h3 {
  margin-bottom: 4px;
}

.section-head p,
.muted {
  color: #8190a1;
  font-size: 13px;
  line-height: 1.5;
}

.module-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 16px 0;
}

.module-card {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #e1e9f2;
  border-radius: 14px;
  background: white;
  padding: 13px;
  margin-bottom: 10px;
}

.module-icon {
  width: 43px;
  height: 43px;
  border-radius: 12px;
  background: #eaf3fd;
  color: #1763a4;
  flex: 0 0 43px;
  display: grid;
  place-items: center;
}

.module-content {
  flex: 1;
  min-width: 0;
}

.module-title {
  font-size: 14px;
  font-weight: 800;
}

.module-desc {
  color: #8995a4;
  font-size: 12px;
  line-height: 1.4;
  margin: 4px 0 7px;
  overflow-wrap: anywhere;
}

.module-labels {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.empty-modules {
  text-align: center;
  padding: 28px;
  color: #8190a1;
}

@media (max-width: 600px) {
  .drawer-header {
    padding: 15px;
  }

  .drawer-body {
    padding: 18px 13px 35px;
  }

  .perfil-info h2 {
    font-size: 17px;
  }

  .avatar {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
  }

  .info-row {
    flex-direction: column;
    gap: 4px;
  }

  .info-row strong {
    text-align: left;
  }

  .action-card {
    padding: 12px;
  }

  :deep(.tabs .v-tab) {
    font-size: 10px;
    padding: 0 3px;
  }
}
</style>
