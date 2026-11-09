
<template>
  <v-container fluid class="modulos-page pa-3 pa-sm-5 pa-lg-7">
    <!-- ENCABEZADO -->
    <div class="page-header mb-6">
      <div class="d-flex align-center ga-4">
        <div class="header-icon">
          <v-icon icon="mdi-view-dashboard-outline" size="34" />
        </div>

        <div>
          <div class="page-eyebrow">TILK · ADMINISTRACIÓN</div>
          <h1 class="page-title">Módulos del sistema</h1>
          <p class="page-subtitle">
            Consulta los módulos disponibles y sus usuarios autorizados.
          </p>
        </div>
      </div>

      <v-btn
          color="primary"
          variant="outlined"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          @click="cargarModulos"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- ESTADÍSTICAS -->
    <v-row class="mb-5" dense>
      <v-col cols="6" md="3">
        <v-card class="stat-card" elevation="0">
          <div class="stat-label">Total módulos</div>
          <div class="stat-value">{{ resumen.total_modulos }}</div>
          <v-icon icon="mdi-view-grid-outline" class="stat-icon" />
        </v-card>
      </v-col>

      <v-col cols="6" md="3">
        <v-card class="stat-card" elevation="0">
          <div class="stat-label">Habilitados</div>
          <div class="stat-value">{{ resumen.modulos_habilitados }}</div>
          <v-icon icon="mdi-check-circle-outline" class="stat-icon" />
        </v-card>
      </v-col>

      <v-col cols="6" md="3">
        <v-card class="stat-card" elevation="0">
          <div class="stat-label">Con usuarios</div>
          <div class="stat-value">{{ resumen.modulos_con_usuarios }}</div>
          <v-icon icon="mdi-account-group-outline" class="stat-icon" />
        </v-card>
      </v-col>

      <v-col cols="6" md="3">
        <v-card class="stat-card" elevation="0">
          <div class="stat-label">Asignaciones activas</div>
          <div class="stat-value">{{ resumen.total_asignaciones_activas }}</div>
          <v-icon icon="mdi-account-check-outline" class="stat-icon" />
        </v-card>
      </v-col>
    </v-row>

    <!-- FILTROS -->
    <v-card class="filters-card mb-5" elevation="0">
      <div class="filters-layout">
        <v-text-field
            v-model="buscar"
            label="Buscar módulo"
            placeholder="Nombre, descripción o clave..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            clearable
            class="search-input"
        />

        <v-select
            v-model="filtroEstado"
            :items="opcionesEstado"
            label="Estado"
            variant="outlined"
            density="comfortable"
            hide-details
            class="state-select"
        />

        <div class="results-count">
          {{ modulosFiltrados.length }}
          {{ modulosFiltrados.length === 1 ? 'módulo' : 'módulos' }}
        </div>
      </div>
    </v-card>

    <!-- CARGANDO -->
    <template v-if="cargando && !modulos.length">
      <v-skeleton-loader
          v-for="n in 5"
          :key="n"
          type="list-item-avatar-three-line"
          class="mb-3 skeleton-card"
      />
    </template>

    <!-- ERROR -->
    <v-alert
        v-else-if="errorCarga"
        type="error"
        variant="tonal"
        class="mb-5"
        :text="errorCarga"
    >
      <template #append>
        <v-btn variant="text" @click="cargarModulos">
          Reintentar
        </v-btn>
      </template>
    </v-alert>

    <!-- LISTADO -->
    <template v-else>
      <div class="section-heading mb-4">
        <v-icon icon="mdi-apps" color="primary" size="23" />
        <div>
          <h2>Módulos disponibles</h2>
          <p>Selecciona un módulo para consultar sus colaboradores.</p>
        </div>
      </div>

      <div v-if="modulosFiltrados.length" class="modules-list">
        <v-card
            v-for="modulo in modulosFiltrados"
            :key="modulo.id"
            class="module-card"
            elevation="0"
            role="button"
            tabindex="0"
            @click="abrirModulo(modulo)"
            @keydown.enter.prevent="abrirModulo(modulo)"
            @keydown.space.prevent="abrirModulo(modulo)"
        >
          <div class="module-content">
            <div class="module-avatar">
              <v-icon
                  :icon="obtenerIcono(modulo.icon)"
                  size="28"
                  color="primary"
              />
            </div>

            <div class="module-info">
              <div class="module-title-row">
                <h3>{{ modulo.nombre }}</h3>

                <v-chip
                    :color="modulo.disable ? 'grey' : 'success'"
                    size="x-small"
                    variant="tonal"
                >
                  {{ modulo.disable ? 'Deshabilitado' : 'Habilitado' }}
                </v-chip>
              </div>

              <p class="module-description">
                {{ modulo.descripcion || 'Sin descripción disponible' }}
              </p>

              <div class="module-meta">
                <span>
                  <v-icon icon="mdi-account-group-outline" size="17" />
                  {{ modulo.total_usuarios_activos }}
                  {{ modulo.total_usuarios_activos === 1
                    ? 'usuario activo'
                    : 'usuarios activos' }}
                </span>

                <span v-if="modulo.key" class="module-key">
                  {{ modulo.key }}
                </span>
              </div>
            </div>

            <div class="module-right">
              <span class="module-action-text">Ver usuarios</span>
              <v-icon icon="mdi-chevron-right" size="26" />
            </div>
          </div>
        </v-card>
      </div>

      <v-card v-else class="empty-state" elevation="0">
        <v-icon icon="mdi-folder-search-outline" size="52" color="grey" />
        <h3>No se encontraron módulos</h3>
        <p>Prueba con otro término de búsqueda o cambia el filtro.</p>
        <v-btn
            color="primary"
            variant="tonal"
            @click="limpiarFiltros"
        >
          Limpiar filtros
        </v-btn>
      </v-card>
    </template>

    <!-- DRAWER DE DETALLE -->
    <v-navigation-drawer
        v-model="drawer"
        location="right"
        temporary
        :width="drawerWidth"
        class="module-drawer"
        elevation="12"
        scrim
    >
      <template v-if="moduloSeleccionado">
        <div class="drawer-layout">
          <!-- CABECERA -->
          <div class="drawer-header">
            <div class="drawer-header-top">
              <div class="drawer-eyebrow">
                TILK · ACCESOS POR MÓDULO
              </div>

              <v-btn
                  icon="mdi-close"
                  variant="text"
                  size="small"
                  aria-label="Cerrar"
                  @click="drawer = false"
              />
            </div>

            <div class="drawer-module-main">
              <div class="drawer-module-icon">
                <v-icon
                    :icon="obtenerIcono(moduloSeleccionado.icon)"
                    size="30"
                    color="primary"
                />
              </div>

              <div class="drawer-module-info">
                <h2>{{ moduloSeleccionado.nombre }}</h2>
                <p>
                  {{ moduloSeleccionado.descripcion || 'Sin descripción' }}
                </p>
              </div>
            </div>

            <div class="drawer-badges">
              <v-chip
                  :color="moduloSeleccionado.disable ? 'grey' : 'success'"
                  variant="tonal"
                  size="small"
              >
                {{ moduloSeleccionado.disable
                  ? 'Módulo deshabilitado'
                  : 'Módulo habilitado' }}
              </v-chip>

              <v-chip
                  color="primary"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-account-group-outline"
              >
                {{ moduloSeleccionado.total_usuarios_activos }}
                usuarios activos
              </v-chip>
            </div>
          </div>

          <!-- CONTENIDO -->
          <div class="drawer-body">
            <div class="drawer-section-title">
              <div>
                <h3>Usuarios con acceso</h3>
                <p>
                  Colaboradores activos asignados a este módulo.
                </p>
              </div>
            </div>

            <v-text-field
                v-model="buscarUsuario"
                placeholder="Buscar colaborador, usuario, puesto o sucursal"
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                hide-details
                clearable
                class="mb-4"
            />

            <div
                v-if="usuariosFiltrados.length"
                class="users-list"
            >
              <v-card
                  v-for="usuario in usuariosFiltrados"
                  :key="usuario.id"
                  class="user-card"
                  elevation="0"
              >
                <div class="user-card-main">
                  <v-avatar
                      color="blue-lighten-5"
                      size="50"
                      class="user-avatar"
                  >
                    <span>{{ iniciales(usuario.nombre_completo) }}</span>
                  </v-avatar>

                  <div class="user-main-info">
                    <div class="user-name">
                      {{ usuario.nombre_completo }}
                    </div>

                    <div class="user-username">
                      {{ usuario.usuario }}
                    </div>

                    <div class="user-email">
                      {{ usuario.email }}
                    </div>
                  </div>

                  <v-icon
                      icon="mdi-check-circle"
                      color="success"
                      size="20"
                      class="user-status"
                  />
                </div>

                <v-divider class="my-3" />

                <div class="user-detail-grid">
                  <div class="user-detail">
                    <v-icon icon="mdi-briefcase-outline" size="18" />
                    <div>
                      <small>Puesto</small>
                      <strong>{{ usuario.puesto || 'Sin puesto' }}</strong>
                    </div>
                  </div>

                  <div class="user-detail">
                    <v-icon icon="mdi-store-outline" size="18" />
                    <div>
                      <small>Sucursal</small>
                      <strong>{{ usuario.sucursal || 'Sin sucursal' }}</strong>
                    </div>
                  </div>
                </div>
              </v-card>
            </div>

            <div v-else class="drawer-empty">
              <v-icon
                  icon="mdi-account-off-outline"
                  size="46"
                  color="grey"
              />
              <h4>No hay usuarios para mostrar</h4>
              <p>
                {{ buscarUsuario
                  ? 'Ningún colaborador coincide con la búsqueda.'
                  : 'Este módulo no tiene usuarios activos asignados.' }}
              </p>
            </div>
          </div>

          <!-- PIE -->
          <div class="drawer-footer">
            <v-btn
                variant="outlined"
                color="primary"
                block
                prepend-icon="mdi-close"
                @click="cerrarDrawer"
            >
              Cerrar detalle
            </v-btn>
          </div>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- NOTIFICACIONES -->
    <v-snackbar
        v-model="snackbar"
        color="error"
        :timeout="4500"
        location="bottom"
    >
      {{ mensajeSnackbar }}
      <template #actions>
        <v-btn variant="text" @click="snackbar = false">
          Cerrar
        </v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { UserRoutes } from '@apptypes/routes/user'

interface UsuarioModulo {
  id: number
  usuario: string
  email: string
  nombres: string
  apellidos: string
  nombre_completo: string
  puesto: string | null
  sucursal: string | null
}

interface ModuloSistema {
  id: number
  key: string
  nombre: string
  descripcion: string
  icon: string
  color: string
  params: string
  disable: boolean
  external_window: boolean
  total_usuarios_activos: number
  usuarios: UsuarioModulo[]
  created_at?: string
  updated_at?: string
}

interface ResumenModulos {
  total_modulos: number
  modulos_habilitados: number
  modulos_deshabilitados: number
  modulos_con_usuarios: number
  total_asignaciones_activas: number
}

interface RespuestaModulos {
  success: boolean
  message: string
  data: {
    resumen: ResumenModulos
    modulos: ModuloSistema[]
  }
}

definePageMeta({
  // Conserva aquí el middleware o layout
  // que utilices para administración.
})

const { $api } = useNuxtApp()
const { width } = useDisplay()

const modulos = ref<ModuloSistema[]>([])
const cargando = ref(false)
const errorCarga = ref('')

const buscar = ref('')
const filtroEstado = ref('todos')

const drawer = ref(false)
const moduloSeleccionado = ref<ModuloSistema | null>(null)
const buscarUsuario = ref('')

const snackbar = ref(false)
const mensajeSnackbar = ref('')

const resumen = ref<ResumenModulos>({
  total_modulos: 0,
  modulos_habilitados: 0,
  modulos_deshabilitados: 0,
  modulos_con_usuarios: 0,
  total_asignaciones_activas: 0
})

const opcionesEstado = [
  { title: 'Todos los módulos', value: 'todos' },
  { title: 'Habilitados', value: 'habilitados' },
  { title: 'Deshabilitados', value: 'deshabilitados' },
  { title: 'Con usuarios activos', value: 'con_usuarios' },
  { title: 'Sin usuarios activos', value: 'sin_usuarios' }
]

const drawerWidth = computed(() => {
  if (width.value < 600) return '100%'
  if (width.value < 960) return '65%'
  return '48%'
})

const normalizar = (valor: unknown): string => {
  return String(valor ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
}

const modulosFiltrados = computed(() => {
  const texto = normalizar(buscar.value.trim())

  return modulos.value.filter((modulo) => {
    const coincideTexto =
        !texto ||
        normalizar([
          modulo.nombre,
          modulo.descripcion,
          modulo.key
        ].join(' ')).includes(texto)

    let coincideEstado = true

    switch (filtroEstado.value) {
      case 'habilitados':
        coincideEstado = !modulo.disable
        break
      case 'deshabilitados':
        coincideEstado = modulo.disable
        break
      case 'con_usuarios':
        coincideEstado = modulo.total_usuarios_activos > 0
        break
      case 'sin_usuarios':
        coincideEstado = modulo.total_usuarios_activos === 0
        break
    }

    return coincideTexto && coincideEstado
  })
})

const usuariosFiltrados = computed(() => {
  const usuarios = moduloSeleccionado.value?.usuarios || []
  const texto = normalizar(buscarUsuario.value.trim())

  if (!texto) return usuarios

  return usuarios.filter((usuario) => {
    return normalizar([
      usuario.nombre_completo,
      usuario.usuario,
      usuario.email,
      usuario.puesto,
      usuario.sucursal
    ].join(' ')).includes(texto)
  })
})

const obtenerIcono = (icono: string | null | undefined) => {
  if (!icono) return 'mdi-view-grid-outline'

  // Evita iconos inválidos cuando el campo no usa MDI.
  return icono.startsWith('mdi-')
      ? icono
      : 'mdi-view-grid-outline'
}

const iniciales = (nombre: string) => {
  const partes = (nombre || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)

  if (!partes.length) return 'US'

  return (
      (partes[0]?.charAt(0) || '') +
      (partes.length > 1 ? partes[1]?.charAt(0) : '')
  ).toUpperCase()
}

const obtenerError = (error: any): string => {
  return error?.response?.data?.message
      || error?.message
      || 'Ocurrió un error al consultar los módulos.'
}

const cargarModulos = async () => {
  if (cargando.value) return

  cargando.value = true
  errorCarga.value = ''

  try {
    const respuesta = await $api.get<RespuestaModulos>(
        UserRoutes.modulosSistemaV2
    )

    if (!respuesta.data.success) {
      throw new Error(
          respuesta.data.message || 'No se pudieron obtener los módulos.'
      )
    }

    modulos.value = respuesta.data.data.modulos || []
    resumen.value = respuesta.data.data.resumen || resumen.value

    // Sincronizar drawer si estaba abierto al actualizar.
    if (moduloSeleccionado.value) {
      const actualizado = modulos.value.find(
          (modulo) => modulo.id === moduloSeleccionado.value?.id
      )

      if (actualizado) {
        moduloSeleccionado.value = actualizado
      } else {
        drawer.value = false
        moduloSeleccionado.value = null
      }
    }
  } catch (error: any) {
    const mensaje = obtenerError(error)
    errorCarga.value = mensaje
    mensajeSnackbar.value = mensaje
    snackbar.value = true
  } finally {
    cargando.value = false
  }
}

const abrirModulo = (modulo: ModuloSistema) => {
  moduloSeleccionado.value = modulo
  buscarUsuario.value = ''
  drawer.value = true
}

const limpiarFiltros = () => {
  buscar.value = ''
  filtroEstado.value = 'todos'
}

onMounted(() => {
  cargarModulos()
})

const cerrarDrawer = () => {
  drawer.value = false
  buscarUsuario.value = ''
  moduloSeleccionado.value = null
}
</script>

<style scoped>
.modulos-page {
  background: #fff;
  min-height: 100vh;
  max-width: 1500px;
  margin: 0 auto;
  color: #263442;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.header-icon,
.module-avatar,
.drawer-module-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eaf3fc;
  color: #1763a4;
  border-radius: 17px;
  flex-shrink: 0;
}

.header-icon {
  width: 68px;
  height: 68px;
}

.page-eyebrow,
.drawer-eyebrow {
  font-size: 12px;
  font-weight: 800;
  color: #1763a4;
  letter-spacing: 1.2px;
}

.page-title {
  font-size: clamp(25px, 3vw, 35px);
  font-weight: 800;
  line-height: 1.2;
  margin: 5px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #7d8c9e;
  margin: 0;
}

.stat-card {
  border: 1px solid #e1e9f2;
  border-radius: 16px;
  padding: 19px;
  position: relative;
  overflow: hidden;
  min-height: 106px;
}

.stat-label {
  color: #8291a3;
  font-size: 13px;
  font-weight: 600;
}

.stat-value {
  font-size: 30px;
  font-weight: 800;
  color: #24374b;
  margin-top: 7px;
}

.stat-icon {
  position: absolute;
  right: 17px;
  bottom: 19px;
  font-size: 29px;
  color: #d0dfed;
}

.filters-card {
  border: 1px solid #e1e9f2;
  border-radius: 16px;
  padding: 16px;
}

.filters-layout {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.search-input {
  flex: 1 1 340px;
  min-width: 0;
}

.state-select {
  flex: 0 1 230px;
  min-width: 180px;
}

.results-count {
  color: #8190a1;
  font-size: 13px;
  white-space: nowrap;
  margin-left: auto;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-heading h2 {
  font-size: 19px;
  font-weight: 800;
  margin: 0;
}

.section-heading p {
  color: #8a98a8;
  font-size: 13px;
  margin: 2px 0 0;
}

.modules-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.module-card {
  border: 1px solid #e0e8f1;
  border-radius: 16px;
  padding: 19px 22px;
  cursor: pointer;
  transition: border-color .18s, box-shadow .18s, transform .18s;
}

.module-card:hover {
  border-color: #a7c8e9;
  box-shadow: 0 5px 20px rgba(21, 76, 132, .07) !important;
  transform: translateY(-1px);
}

.module-card:focus-visible {
  outline: 3px solid #8bc4f1;
  outline-offset: 3px;
}

.module-content {
  display: flex;
  align-items: center;
  gap: 19px;
}

.module-avatar {
  width: 60px;
  height: 60px;
}

.module-info {
  flex: 1;
  min-width: 0;
}

.module-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.module-title-row h3 {
  font-size: 18px;
  font-weight: 800;
  margin: 0;
}

.module-description {
  color: #7d8c9e;
  font-size: 13px;
  margin: 5px 0 9px;
}

.module-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 13px;
  font-size: 12px;
  color: #637b93;
}

.module-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.module-key {
  color: #94a0af;
  font-family: monospace;
}

.module-right {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1763a4;
  flex-shrink: 0;
}

.module-action-text {
  font-size: 13px;
  font-weight: 700;
}

.empty-state {
  border: 1px dashed #d5e0ed;
  border-radius: 18px;
  padding: 55px 20px;
  text-align: center;
}

.empty-state h3 {
  margin: 12px 0 5px;
  font-size: 18px;
}

.empty-state p {
  color: #8190a1;
  margin-bottom: 20px;
}

.skeleton-card {
  border-radius: 16px;
  border: 1px solid #e0e8f1;
}

.module-drawer {
  background: #f8fafc !important;
}

.drawer-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.drawer-header {
  padding: 25px 28px;
  background: #fff;
  border-bottom: 1px solid #e3eaf2;
}

.drawer-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}

.drawer-module-main {
  display: flex;
  align-items: center;
  gap: 17px;
}

.drawer-module-icon {
  width: 66px;
  height: 66px;
}

.drawer-module-info {
  min-width: 0;
}

.drawer-module-info h2 {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.25;
  margin: 0 0 5px;
}

.drawer-module-info p {
  color: #8190a1;
  font-size: 13px;
  margin: 0;
}

.drawer-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 20px;
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 25px 28px;
}

.drawer-section-title {
  margin-bottom: 18px;
}

.drawer-section-title h3 {
  font-size: 20px;
  font-weight: 800;
  margin: 0 0 5px;
}

.drawer-section-title p {
  color: #8190a1;
  font-size: 13px;
  margin: 0;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-card {
  padding: 18px;
  border: 1px solid #e0e8f1;
  border-radius: 15px;
  background: #fff;
}

.user-card-main {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.user-avatar {
  flex-shrink: 0;
}

.user-avatar span {
  color: #1763a4;
  font-size: 16px;
  font-weight: 800;
}

.user-main-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 15px;
  font-weight: 800;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.user-username {
  color: #1763a4;
  font-size: 13px;
  margin-top: 3px;
  overflow-wrap: anywhere;
}

.user-email {
  color: #8190a1;
  font-size: 12px;
  margin-top: 4px;
  overflow-wrap: anywhere;
}

.user-status {
  flex-shrink: 0;
}

.user-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.user-detail {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: #64778b;
  min-width: 0;
}

.user-detail > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.user-detail small {
  color: #96a2b0;
  font-size: 11px;
}

.user-detail strong {
  color: #364656;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.drawer-empty {
  text-align: center;
  padding: 65px 15px;
}

.drawer-empty h4 {
  font-size: 17px;
  margin: 14px 0 5px;
}

.drawer-empty p {
  font-size: 13px;
  color: #8291a3;
}

.drawer-footer {
  padding: 16px 28px;
  background: #fff;
  border-top: 1px solid #e3eaf2;
}

@media (max-width: 959px) {
  .drawer-header,
  .drawer-body {
    padding: 20px;
  }

  .drawer-footer {
    padding: 14px 20px;
  }
}

@media (max-width: 599px) {
  .modulos-page {
    padding: 15px !important;
  }

  .header-icon {
    width: 52px;
    height: 52px;
  }

  .page-title {
    font-size: 24px;
  }

  .page-header > .v-btn {
    width: 100%;
  }

  .stat-card {
    padding: 15px;
    min-height: 92px;
  }

  .stat-value {
    font-size: 25px;
  }

  .filters-layout {
    display: block;
  }

  .search-input,
  .state-select {
    width: 100%;
    margin-bottom: 12px;
  }

  .results-count {
    text-align: right;
  }

  .module-card {
    padding: 15px;
  }

  .module-content {
    gap: 12px;
  }

  .module-avatar {
    width: 46px;
    height: 46px;
    border-radius: 13px;
  }

  .module-title-row h3 {
    font-size: 16px;
  }

  .module-action-text {
    display: none;
  }

  .module-description {
    font-size: 12px;
  }

  .drawer-module-icon {
    width: 52px;
    height: 52px;
  }

  .drawer-module-info h2 {
    font-size: 20px;
  }

  .user-detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
