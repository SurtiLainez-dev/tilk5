<template>
  <section class="crear-usuario">
    <!-- ENCABEZADO -->
    <header class="page-header">
      <div class="header-icon">
        <v-icon icon="mdi-account-plus-outline" size="27" />
      </div>

      <div class="header-content">
        <h1>Crear usuario</h1>
        <p>
          Registra una cuenta de acceso para un colaborador
          de Tilk.
        </p>
      </div>
    </header>

    <!-- MENSAJES -->
    <v-alert
        v-if="mensaje.texto"
        :type="mensaje.tipo"
        variant="tonal"
        closable
        density="comfortable"
        class="mb-4"
        @click:close="mensaje.texto = ''"
    >
      {{ mensaje.texto }}
    </v-alert>

    <v-form
        ref="formRef"
        validate-on="submit"
        @submit.prevent="guardar"
    >
      <div class="form-layout">
        <!-- COLUMNA: COLABORADOR -->
        <v-card class="form-card" elevation="0">
          <div class="card-heading">
            <div class="card-heading-icon">
              <v-icon
                  icon="mdi-account-badge-outline"
                  size="22"
              />
            </div>

            <div class="card-heading-text">
              <h2>Información del colaborador</h2>
              <p>Selecciona la sucursal y el colaborador</p>
            </div>
          </div>

          <div class="card-body">
            <v-autocomplete
                v-model="form.sucursal_id"
                :items="sucursales"
                item-title="nombre"
                item-value="id"
                label="Sucursal"
                placeholder="Seleccionar sucursal"
                prepend-inner-icon="mdi-store-outline"
                variant="outlined"
                density="comfortable"
                :loading="cargandoSucursales"
                :disabled="guardando"
                :rules="[requerido]"
                clearable
                no-data-text="No hay sucursales disponibles"
                @update:model-value="cambiarSucursal"
            />

            <v-autocomplete
                v-model="form.colaborador_id"
                :items="colaboradores"
                item-title="nombreCompleto"
                item-value="id"
                label="Colaborador"
                placeholder="Seleccionar colaborador"
                prepend-inner-icon="mdi-account-search-outline"
                variant="outlined"
                density="comfortable"
                :loading="cargandoColaboradores"
                :disabled="
                !form.sucursal_id ||
                cargandoColaboradores ||
                guardando
              "
                :rules="[requerido]"
                clearable
                no-data-text="No hay colaboradores disponibles"
                @update:model-value="cambiarColaborador"
            />

            <div
                v-if="!form.sucursal_id"
                class="helper-message"
            >
              <v-icon
                  icon="mdi-information-outline"
                  size="19"
              />
              Selecciona una sucursal para cargar sus colaboradores.
            </div>

            <div
                v-else-if="
                !cargandoColaboradores &&
                colaboradores.length === 0
              "
                class="helper-message"
            >
              <v-icon
                  icon="mdi-account-check-outline"
                  size="19"
              />
              No hay colaboradores disponibles para crear usuario.
            </div>

            <!-- INFORMACIÓN DEL COLABORADOR -->
            <div
                v-if="colaboradorSeleccionado"
                class="colaborador-detalle"
            >
              <div class="perfil-header">
                <v-avatar color="primary" size="45">
                  <v-icon
                      icon="mdi-account-outline"
                      color="white"
                      size="26"
                  />
                </v-avatar>

                <div class="perfil-info">
                  <strong>
                    {{ nombreColaborador }}
                  </strong>

                  <span>
                    Colaborador seleccionado
                  </span>
                </div>
              </div>

              <div class="detalle-grid">
                <div class="detalle-item">
                  <span>
                    <v-icon
                        icon="mdi-briefcase-outline"
                        size="16"
                    />
                    Puesto de trabajo
                  </span>

                  <strong>
                    {{
                      colaboradorSeleccionado
                          .puesto_colaborador?.nombre ||
                      'No asignado'
                    }}
                  </strong>
                </div>

                <div class="detalle-item">
                  <span>
                    <v-icon
                        icon="mdi-store-outline"
                        size="16"
                    />
                    Sucursal
                  </span>

                  <strong>
                    {{
                      colaboradorSeleccionado
                          .sucursal?.nombre ||
                      'No asignada'
                    }}
                  </strong>
                </div>

                <div class="detalle-item">
                  <span>
                    <v-icon
                        icon="mdi-identifier"
                        size="16"
                    />
                    Código
                  </span>

                  <strong>
                    {{
                      colaboradorSeleccionado.codigo ||
                      '—'
                    }}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </v-card>

        <!-- COLUMNA: CREDENCIALES -->
        <v-card class="form-card" elevation="0">
          <div class="card-heading">
            <div class="card-heading-icon">
              <v-icon
                  icon="mdi-shield-account-outline"
                  size="22"
              />
            </div>

            <div class="card-heading-text">
              <h2>Credenciales de acceso</h2>
              <p>Configura los datos de la nueva cuenta</p>
            </div>
          </div>

          <div class="card-body">
            <div class="usuario-label">
              <span>Nombre de usuario</span>

              <v-chip
                  color="primary"
                  size="x-small"
                  variant="tonal"
              >
                Sugerido automáticamente
              </v-chip>
            </div>

            <v-text-field
                v-model="form.usuario"
                label="Usuario"
                placeholder="@nombre.apellido00"
                prepend-inner-icon="mdi-at"
                variant="outlined"
                density="comfortable"
                :disabled="!colaboradorSeleccionado || guardando"
                :rules="[requerido, validarUsuario]"
                maxlength="70"
                counter
                hint="Puedes modificar el usuario sugerido"
                persistent-hint
                class="mb-3"
                @blur="normalizarUsuario"
            >
              <template #append-inner>
                <v-btn
                    icon="mdi-refresh"
                    size="x-small"
                    variant="text"
                    color="primary"
                    :disabled="!colaboradorSeleccionado || guardando"
                    title="Generar otro usuario"
                    @click="generarUsuario"
                />
              </template>
            </v-text-field>

            <v-autocomplete
                v-if="buzonesHabilitados !== false"
                v-model="form.email"
                :items="opcionesBuzones"
                label="Correo electrónico"
                placeholder="Buscar un buzón de Cloudron"
                prepend-inner-icon="mdi-email-outline"
                variant="outlined"
                density="comfortable"
                :loading="cargandoBuzones"
                :disabled="guardando || cargandoBuzones || !!errorBuzones"
                :rules="[requerido]"
                no-data-text="No hay buzones disponibles"
            />
            <v-alert v-if="errorBuzones" type="error" variant="tonal" class="mb-4">
              {{ errorBuzones }}
              <v-btn variant="text" @click="cargarBuzones">Reintentar</v-btn>
            </v-alert>
            <v-alert v-if="buzonSeleccionado?.en_uso" type="warning" variant="tonal" class="mb-4">
              Tilk desactivará a {{ buzonSeleccionado.usuarios_activos.map(u => u.usuario).join(', ') }}
              y revocará sus sesiones. El acceso al correo se gestiona en Cloudron.
              <v-checkbox
                  v-model="confirmaReasignacion"
                  label="Confirmo la reasignación de este correo en Tilk"
                  :disabled="guardando"
                  hide-details
              />
            </v-alert>
            <v-text-field
                v-if="buzonesHabilitados === false"
                v-model.trim="form.email"
                label="Correo electrónico"
                placeholder="correo@empresa.com"
                prepend-inner-icon="mdi-email-outline"
                variant="outlined"
                density="comfortable"
                type="email"
                autocomplete="off"
                :disabled="guardando"
                :rules="[requerido, validarEmail]"
                maxlength="50"
            />

            <v-text-field
                v-if="buzonesHabilitados === false"
                v-model.trim="form.email_confirmacion"
                label="Confirmar correo electrónico"
                placeholder="Repetir correo electrónico"
                prepend-inner-icon="mdi-email-check-outline"
                variant="outlined"
                density="comfortable"
                type="email"
                autocomplete="off"
                :disabled="guardando"
                :rules="[
                requerido,
                validarEmail,
                confirmarEmail
              ]"
                maxlength="50"
            />

            <div class="password-info">
              <v-icon
                  icon="mdi-lock-check-outline"
                  color="primary"
                  size="23"
              />

              <div>
                <strong>Configuración de contraseña</strong>

                <p v-if="buzonesHabilitados === false">Tilk generará y enviará la contraseña por correo.</p>
                <p v-else>El colaborador elegirá su contraseña mediante un enlace de un solo uso.</p>
              </div>
            </div>
          </div>
        </v-card>
      </div>

      <!-- RESUMEN -->
      <v-card class="summary-card" elevation="0">
        <div class="summary-heading">
          <v-icon
              icon="mdi-clipboard-check-outline"
              size="21"
          />

          <strong>Resumen de la nueva cuenta</strong>
        </div>

        <div class="summary-grid">
          <div class="summary-item">
            <span>Colaborador</span>
            <strong>
              {{ nombreColaborador || '—' }}
            </strong>
          </div>

          <div class="summary-item">
            <span>Usuario</span>
            <strong>{{ form.usuario || '—' }}</strong>
          </div>

          <div class="summary-item">
            <span>Correo electrónico</span>
            <strong>{{ form.email || '—' }}</strong>
          </div>

          <div class="summary-item">
            <span>Tipo de usuario</span>
            <strong>Colaborador</strong>
          </div>

          <div class="summary-item">
            <span>Estado inicial</span>

            <v-chip
                color="success"
                size="small"
                variant="tonal"
            >
              <v-icon
                  icon="mdi-check-circle-outline"
                  size="15"
                  start
              />
              Activo
            </v-chip>
          </div>
        </div>
      </v-card>

      <!-- ACCIONES -->
      <div class="form-actions">
        <v-btn
            variant="outlined"
            color="secondary"
            prepend-icon="mdi-refresh"
            :disabled="guardando"
            @click="limpiar"
        >
          Limpiar formulario
        </v-btn>

        <v-btn
            type="submit"
            color="primary"
            variant="flat"
            prepend-icon="mdi-account-check-outline"
            :loading="guardando"
            :disabled="!colaboradorSeleccionado || (buzonesHabilitados !== false && (!buzonSeleccionado?.disponible || (buzonSeleccionado.en_uso && !confirmaReasignacion)))"
            size="large"
        >
          Crear usuario
        </v-btn>
      </div>
    </v-form>
    <v-dialog :model-value="!!credenciales" persistent max-width="520">
      <v-card v-if="credenciales" title="Usuario creado">
        <v-card-text>
          <p>{{ credenciales.usuario }} · {{ credenciales.email }}</p>
          <p class="my-3">Comparte este enlace con el colaborador para que configure su contraseña. Caduca en 24 horas.</p>
          <div ref="campoEnlacePassword">
            <v-text-field
              :model-value="enlacePassword"
              label="Enlace para configurar la contraseña"
              readonly
              variant="outlined"
              hide-details
            />
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="copiarEnlacePassword">Copiar enlace</v-btn>
          <v-btn color="primary" @click="cerrarCredenciales">Listo</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import {
  computed,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue'

import { storeToRefs } from 'pinia'

import { useSucursalStore } from "~/store/sucursales.store";
import { useUsuarioStore} from "~/store/usuario.store";

import {
  ColaboradoresService,
  type ColaboradorDisponible
} from '@/services/colaboradores/colaboradores.service'

import { useTabsStore } from "@/store/tabs.store";
import { useUiStore } from '~/store/ui'
import { copiarTexto } from '~/utils/copiarTexto'

const tabs = useTabsStore()
// ==========================================
// INTERFACES
// ==========================================

interface Sucursal {
  id: number
  nombre: string
}

interface ColaboradorFormulario extends ColaboradorDisponible {
  nombreCompleto: string
}

type AlertType =
    | 'success'
    | 'error'
    | 'warning'
    | 'info'

// ==========================================
// SERVICIOS
// ==========================================

const usuarioStore = useUsuarioStore()

const colaboradoresService = ColaboradoresService()

const sucursalesStore = useSucursalStore()

const {
  sucursales: sucursalesRaw
} = storeToRefs(sucursalesStore)

// ==========================================
// ESTADOS
// ==========================================

const formRef = ref<any>(null)

const cargandoSucursales = ref(false)
const cargandoColaboradores = ref(false)
const guardando = ref(false)

const colaboradores = ref<ColaboradorFormulario[]>([])

const mensaje = reactive<{
  tipo: AlertType
  texto: string
}>({
  tipo: 'info',
  texto: ''
})

const form = reactive({
  sucursal_id: null as number | null,
  colaborador_id: null as number | null,
  usuario: '',
  email: '',
  email_confirmacion: ''
})

interface Buzon {
  email: string
  en_uso: boolean
  disponible: boolean
  usuarios_activos: { id: string; usuario: string }[]
}

interface CredencialesTemporales {
  usuario: string
  email: string
  token: string
}

const { $api2 } = useNuxtApp()
const rutaBuzones = 'usuarios/buzones'
const buzonesHabilitados = ref<boolean | null>(null)
const buzones = ref<Buzon[]>([])
const cargandoBuzones = ref(false)
const errorBuzones = ref('')
const confirmaReasignacion = ref(false)
const credenciales = ref<CredencialesTemporales | null>(null)
const campoEnlacePassword = ref<HTMLElement | null>(null)
const enlacePassword = computed(() => credenciales.value
  ? new URL(`/surtilainez/herramientas/nueva-contrasena#${credenciales.value.token}`, window.location.origin).href
  : '')

async function copiarEnlacePassword() {
  const campo = campoEnlacePassword.value?.querySelector('input')
  if (campo && await copiarTexto(campo)) {
    useUiStore().notify('Enlace copiado', 'success')
  } else {
    useUiStore().notify('Pulsa Ctrl+C para copiar el enlace seleccionado.', 'warning')
  }
}
const opcionesBuzones = computed(() => buzones.value.map(buzon => ({
  title: [buzon.email, buzon.en_uso ? 'En uso' : 'Libre en Tilk', !buzon.disponible && 'No asignable'].filter(Boolean).join(' · '),
  value: buzon.email,
  props: { disabled: !buzon.disponible }
})))
const buzonSeleccionado = computed(() => buzones.value.find(buzon => buzon.email === form.email))

watch(() => form.email, () => { confirmaReasignacion.value = false })

async function cargarBuzones() {
  if (cargandoBuzones.value) return
  cargandoBuzones.value = true
  errorBuzones.value = ''
  confirmaReasignacion.value = false
  try {
    const respuesta = await $api2.get<{ data: { habilitado: boolean; buzones: Buzon[] } }>(rutaBuzones, { timeout: 65000 })
    buzonesHabilitados.value = respuesta.data.data.habilitado
    buzones.value = respuesta.data.data.buzones
  } catch (error: any) {
    buzones.value = []
    errorBuzones.value = error.response?.data?.message || 'No se pudo cargar la lista de buzones.'
  } finally {
    cargandoBuzones.value = false
  }
}

function cerrarCredenciales() {
  credenciales.value = null
  limpiar()
  tabs.closeTab(tabs.activeId)
}

// ==========================================
// SUCURSALES
// ==========================================

const sucursales = computed<Sucursal[]>(() => {
  const datos = sucursalesRaw.value as unknown

  if (!Array.isArray(datos)) {
    return []
  }

  return datos
      .filter((s: any) => s.id != null)
      .map((s: any) => ({
        id: Number(s.id),
        nombre: String(s.nombre || '')
      }))
})

// ==========================================
// COLABORADOR SELECCIONADO
// ==========================================

const colaboradorSeleccionado = computed(() => {
  return colaboradores.value.find(
      c => c.id === form.colaborador_id
  ) || null
})

const nombreColaborador = computed(() => {
  const colaborador = colaboradorSeleccionado.value

  if (!colaborador) {
    return ''
  }

  return [
    colaborador.nombres,
    colaborador.apellidos
  ].filter(Boolean).join(' ')
})

// ==========================================
// VALIDACIONES
// ==========================================

const requerido = (valor: unknown) => {
  return (
      valor !== null &&
      valor !== undefined &&
      String(valor).trim() !== ''
  ) || 'Este campo es obligatorio'
}

const validarEmail = (valor: string) => {
  return (
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor || '')
  ) || 'Introduce un correo válido'
}

const confirmarEmail = (valor: string) => {
  return (
      (valor || '').toLowerCase() ===
      form.email.toLowerCase()
  ) || 'Los correos electrónicos no coinciden'
}

const validarUsuario = (valor: string) => {
  return (
      /^@[a-z0-9]+(?:[._-][a-z0-9]+)*$/.test(valor || '')
  ) || 'Usuario inválido. Usa @, letras, números y separadores.'
}

// ==========================================
// NORMALIZAR NOMBRES
// ==========================================

function normalizarTexto(valor: string): string {
  return valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
}

// ==========================================
// NORMALIZAR USUARIO
// ==========================================

function normalizarUsuario() {
  let valor = form.usuario.trim().toLowerCase()

  if (!valor) {
    return
  }

  valor = valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')

  form.usuario = valor.startsWith('@')
      ? valor
      : '@' + valor
}

// ==========================================
// GENERAR USUARIO SUGERIDO
// ==========================================

function generarUsuario() {
  const colaborador = colaboradorSeleccionado.value

  if (!colaborador) {
    form.usuario = ''
    return
  }

  const primerNombre = normalizarTexto(
      colaborador.nombres.trim().split(/\s+/)[0] || ''
  )

  const primerApellido = normalizarTexto(
      colaborador.apellidos.trim().split(/\s+/)[0] || ''
  )

  const numero = Math.floor(Math.random() * 100)

  form.usuario = `@${primerNombre}.${primerApellido}${numero}`
}

// ==========================================
// CAMBIAR COLABORADOR
// ==========================================

function cambiarColaborador() {
  if (colaboradorSeleccionado.value) {
    generarUsuario()
  } else {
    form.usuario = ''
  }
}

// ==========================================
// CARGAR COLABORADORES POR SUCURSAL
// ==========================================

let solicitudColaboradores = 0

async function cambiarSucursal() {
  const solicitudActual = ++solicitudColaboradores

  form.colaborador_id = null
  form.usuario = ''
  colaboradores.value = []

  if (!form.sucursal_id) {
    cargandoColaboradores.value = false
    return
  }

  cargandoColaboradores.value = true

  try {
    const data =
        await colaboradoresService.listarDisponiblesPorSucursal(
            form.sucursal_id
        )

    if (solicitudActual !== solicitudColaboradores) {
      return
    }

    colaboradores.value = data.map(c => ({
      ...c,
      id: Number(c.id),
      nombreCompleto: [
        c.nombres,
        c.apellidos
      ].filter(Boolean).join(' ')
    }))

  } catch (error: any) {
    if (solicitudActual !== solicitudColaboradores) {
      return
    }

    mensaje.tipo = 'error'
    mensaje.texto =
        colaboradoresService.obtenerMensajeError(error)

  } finally {
    if (solicitudActual === solicitudColaboradores) {
      cargandoColaboradores.value = false
    }
  }
}

// ==========================================
// CARGAR SUCURSALES
// ==========================================

async function cargarSucursales() {
  cargandoSucursales.value = true

  try {
    await sucursalesStore.fetchSucursales()

  } catch (error: any) {
    mensaje.tipo = 'error'
    mensaje.texto =
        error?.message ||
        'No se pudieron cargar las sucursales.'

  } finally {
    cargandoSucursales.value = false
  }
}

// ==========================================
// LIMPIAR FORMULARIO
// ==========================================

function limpiar() {
  solicitudColaboradores++

  form.sucursal_id = null
  form.colaborador_id = null
  form.usuario = ''
  form.email = ''
  form.email_confirmacion = ''

  colaboradores.value = []

  cargandoColaboradores.value = false

  mensaje.texto = ''

  formRef.value?.resetValidation()
}

// ==========================================
// GUARDAR USUARIO
// ==========================================

async function guardar() {
  if (guardando.value || credenciales.value) {
    return
  }

  mensaje.texto = ''

  const validacion = await formRef.value?.validate()

  if (!validacion?.valid) {
    return
  }

  if (!colaboradorSeleccionado.value) {
    mensaje.tipo = 'warning'
    mensaje.texto = 'Selecciona un colaborador.'
    return
  }

  guardando.value = true

  try {
    if (buzonesHabilitados.value !== false) {
      const buzon = buzonSeleccionado.value
      if (!buzon?.disponible || (buzon.en_uso && !confirmaReasignacion.value)) {
        mensaje.tipo = 'warning'
        mensaje.texto = 'Selecciona un buzón asignable y confirma la reasignación si está en uso.'
        return
      }
      const respuesta = await $api2.post<{ data: CredencialesTemporales }>(rutaBuzones, {
        sucursal_id: Number(form.sucursal_id),
        colaborador_id: Number(form.colaborador_id),
        usuario: form.usuario,
        email: buzon.email,
        usuarios_activos: buzon.usuarios_activos.map(usuario => usuario.id)
      }, { timeout: 75000 })
      usuarioStore.clearUsuarios()
      credenciales.value = respuesta.data.data
      return
    }

    const resultado = await usuarioStore.saveUsuario({
      sucursal_id: Number(form.sucursal_id),
      colaborador_id: Number(form.colaborador_id),
      usuario: form.usuario,
      email: form.email.trim().toLowerCase(),
      email_confirmation: form.email_confirmacion.trim().toLowerCase()
    })

    // Conservar sucursal seleccionada.
    const sucursalActual = form.sucursal_id

    form.colaborador_id = null
    form.usuario = ''
    form.email = ''
    form.email_confirmacion = ''

    formRef.value?.resetValidation()

    form.sucursal_id = sucursalActual

    // Actualizar colaboradores sin ocultar el resultado si falla la recarga.
    mensaje.tipo = resultado.data?.correo_encolado ? 'success' : 'warning'
    mensaje.texto = resultado.message || 'Usuario creado correctamente.'
    const tabsStore = useTabsStore();
    const tabId = tabs.activeId
    tabsStore.closeTab(tabId);

  } catch (error: any) {
    const errores = error?.response?.data?.errors

    const primerError = errores
        ? Object.values(errores).flat()[0]
        : null

    mensaje.tipo = 'error'

    mensaje.texto = String(
        primerError ||
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible crear el usuario.'
    )

    if (error?.response?.status === 409 && buzonesHabilitados.value) {
      form.email = ''
      await cargarBuzones()
    }
  } finally {
    guardando.value = false
  }
}

// ==========================================
// INICIALIZACIÓN
// ==========================================

onMounted(() => {
  cargarSucursales()
  cargarBuzones()
})
</script>

<style scoped>
/* ==========================================
   CONTENEDOR PRINCIPAL
========================================== */

.crear-usuario {
  width: 100%;
  max-width: 1450px;
  min-width: 0;
  margin: 0 auto;
  padding: clamp(12px, 2vw, 26px);
  background: #ffffff;
  box-sizing: border-box;

  container-type: inline-size;
}

/* ==========================================
   ENCABEZADO
========================================== */

.page-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.header-icon {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #eaf2fb;
  color: #155a9c;
}

.header-content {
  min-width: 0;
}

.header-content h1 {
  margin: 0;
  font-size: clamp(20px, 2.5vw, 27px);
  font-weight: 800;
  color: #26313d;
}

.header-content p {
  margin: 5px 0 0;
  color: #77818c;
  font-size: 13px;
  line-height: 1.5;
}

/* ==========================================
   FORMULARIO FLEXIBLE
========================================== */

.form-layout {
  display: grid;
  grid-template-columns: repeat(
    2,
    minmax(0, 1fr)
  );
  gap: 16px;
  align-items: start;
}

.form-card,
.summary-card {
  min-width: 0;
  border: 1px solid #e4e9ef;
  border-radius: 15px;
  background: #fff;
  overflow: hidden;
}

/* ==========================================
   ENCABEZADOS DE TARJETAS
========================================== */

.card-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 17px 20px;
  border-bottom: 1px solid #edf0f4;
}

.card-heading-icon {
  width: 39px;
  height: 39px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: #edf4fb;
  color: #155a9c;
}

.card-heading-text {
  min-width: 0;
}

.card-heading-text h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  color: #283747;
}

.card-heading-text p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #85909b;
  line-height: 1.4;
}

.card-body {
  padding: 20px;
}

.card-body :deep(.v-input) {
  margin-bottom: 8px;
}

/* ==========================================
   MENSAJES
========================================== */

.helper-message {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 12px;
  border-radius: 10px;
  background: #f1f6fc;
  color: #57718c;
  font-size: 12px;
  line-height: 1.5;
}

/* ==========================================
   DATOS DEL COLABORADOR
========================================== */

.colaborador-detalle {
  margin-top: 14px;
  padding: 15px;
  border: 1px solid #e1eaf4;
  border-radius: 12px;
  background: #f8fbff;
}

.perfil-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.perfil-info {
  min-width: 0;
}

.perfil-info strong {
  display: block;
  color: #26313d;
  font-size: 15px;
  overflow-wrap: anywhere;
}

.perfil-info span {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #81909c;
}

.detalle-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, 170px), 1fr)
  );
  gap: 13px;
  margin-top: 17px;
}

.detalle-item {
  min-width: 0;
}

.detalle-item span {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #75818e;
  font-size: 12px;
  margin-bottom: 5px;
}

.detalle-item strong {
  display: block;
  color: #293746;
  font-size: 13px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

/* ==========================================
   USUARIO
========================================== */

.usuario-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  font-weight: 650;
  margin-bottom: 10px;
}

/* ==========================================
   CONTRASEÑA
========================================== */

.password-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border-radius: 11px;
  background: #eef5fc;
  margin-top: 10px;
}

.password-info strong {
  font-size: 13px;
  color: #263c54;
}

.password-info p {
  margin: 4px 0 0;
  color: #62778c;
  font-size: 12px;
  line-height: 1.5;
}

/* ==========================================
   RESUMEN
========================================== */

.summary-card {
  margin-top: 17px;
  padding: 19px 20px;
}

.summary-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 17px;
  color: #155a9c;
  font-size: 15px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, 190px), 1fr)
  );
  gap: 18px;
}

.summary-item {
  min-width: 0;
}

.summary-item span {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  color: #85909b;
}

.summary-item strong {
  display: block;
  color: #293746;
  font-size: 13px;
  overflow-wrap: anywhere;
}

/* ==========================================
   BOTONES
========================================== */

.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

/* ==========================================
   TABLET Y PANELES ESTRECHOS
========================================== */

@container (max-width: 900px) {
  .form-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .card-body {
    padding: 17px;
  }

  .summary-grid {
    grid-template-columns: repeat(
      auto-fit,
      minmax(min(100%, 160px), 1fr)
    );
  }
}

/* ==========================================
   CELULARES
========================================== */

@container (max-width: 500px) {
  .page-header {
    align-items: flex-start;
    gap: 11px;
    margin-bottom: 18px;
  }

  .header-icon {
    width: 45px;
    height: 45px;
    border-radius: 12px;
  }

  .header-content h1 {
    font-size: 20px;
  }

  .header-content p {
    font-size: 12px;
  }

  .card-heading {
    padding: 13px;
  }

  .card-heading-icon {
    width: 35px;
    height: 35px;
  }

  .card-heading-text h2 {
    font-size: 14px;
  }

  .card-heading-text p {
    font-size: 11px;
  }

  .card-body {
    padding: 13px;
  }

  .colaborador-detalle {
    padding: 12px;
  }

  .summary-card {
    padding: 14px;
  }

  .summary-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 13px;
  }

  .form-actions {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .form-actions :deep(.v-btn) {
    width: 100%;
  }
}
</style>
