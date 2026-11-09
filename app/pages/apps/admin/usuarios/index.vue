<template>
  <div class="usuarios-page">
    <div class="page-header">
      <div>
        <div class="page-eyebrow">TILK · ADMINISTRACIÓN</div>
        <h1>Administración de usuarios</h1>
        <p>Gestiona cuentas, colaboradores, permisos y seguridad desde un solo lugar.</p>
      </div>
      <v-btn color="primary" variant="tonal" prepend-icon="mdi-refresh" :loading="cargando" @click="cargarUsuarios">
        Actualizar
      </v-btn>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue"><v-icon icon="mdi-account-group-outline" /></div>
        <div><div class="stat-label">Usuarios encontrados</div><div class="stat-number">{{ total }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><v-icon icon="mdi-account-check-outline" /></div>
        <div><div class="stat-label">Activos en esta página</div><div class="stat-number">{{ activosPagina }}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon gray"><v-icon icon="mdi-account-off-outline" /></div>
        <div><div class="stat-label">Inactivos en esta página</div><div class="stat-number">{{ inactivosPagina }}</div></div>
      </div>
    </div>

    <div class="filters-panel">
      <div class="filters-heading">
        <div class="filters-title"><v-icon icon="mdi-filter-variant" /> Buscar y filtrar usuarios</div>
        <v-btn variant="text" color="primary" size="small" @click="limpiarFiltros">Limpiar filtros</v-btn>
      </div>

      <div class="filters-grid">
        <v-text-field v-model="buscar" label="Buscar usuario, nombre o correo" placeholder="Escribe para buscar..." prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details clearable autocomplete="off" @keyup.enter="aplicarFiltros" />
        <v-select v-model="estadoFiltro" :items="estados" label="Estado" variant="outlined" density="comfortable" hide-details />
        <v-select v-model="sucursalFiltro" :items="sucursalesFiltro" item-title="nombre" item-value="id" label="Sucursal" variant="outlined" density="comfortable" hide-details />
        <v-btn color="primary" height="48" prepend-icon="mdi-magnify" :loading="cargando" @click="aplicarFiltros">Buscar</v-btn>
      </div>
    </div>

    <div class="results-heading">
      <div>
        <h2>Usuarios</h2>
        <span>{{ total }} resultado{{ total === 1 ? '' : 's' }}</span>
      </div>
      <v-chip size="small" variant="tonal" color="primary"><v-icon start icon="mdi-view-grid-outline" /> Vista de tarjetas</v-chip>
    </div>

    <div v-if="cargando && !usuarios.length" class="users-grid">
      <div v-for="n in 8" :key="n" class="user-card skeleton-card"><v-skeleton-loader type="avatar, list-item-two-line, paragraph" /></div>
    </div>

    <div v-else-if="!usuarios.length" class="empty-state">
      <v-icon icon="mdi-account-search-outline" size="60" color="grey-lighten-1" />
      <h3>No se encontraron usuarios</h3>
      <p>Prueba con otros filtros o actualiza el listado.</p>
      <v-btn variant="tonal" color="primary" @click="limpiarFiltros">Ver todos</v-btn>
    </div>

    <div v-else class="users-grid">
      <button
          v-for="usuario in usuarios"
          :key="usuario.id"
          type="button"
          class="user-card"
          :aria-label="`Administrar cuenta de ${nombreUsuario(usuario)}`"
          @click="abrirUsuario(usuario)"
      >
        <div class="contact-avatar avatar">{{ iniciales(usuario) }}</div>
        <div class="contact-content">
          <div class="contact-heading">
            <div class="contact-identity">
              <div class="user-name">{{ nombreUsuario(usuario) }}</div>
              <div class="user-handle">{{ usuario.usuario }}</div>
            </div>
            <v-chip :color="estaActivo(usuario) ? 'success' : 'grey'" size="x-small" variant="tonal" class="contact-status">
              <v-icon start :icon="estaActivo(usuario) ? 'mdi-check-circle-outline' : 'mdi-close-circle-outline'" />
              {{ estaActivo(usuario) ? 'Activo' : 'Inactivo' }}
            </v-chip>
          </div>
          <div class="contact-details">
            <div class="contact-detail" :title="usuario.email || 'Sin correo'">
              <v-icon icon="mdi-email-outline" size="16" />
              <span>{{ usuario.email || 'Sin correo' }}</span>
            </div>
            <div class="contact-detail" :title="usuario.sucursal || 'Sin sucursal asignada'">
              <v-icon icon="mdi-store-outline" size="16" />
              <span>{{ usuario.sucursal || 'Sin sucursal asignada' }}</span>
            </div>
          </div>
        </div>
        <v-icon class="contact-arrow" icon="mdi-chevron-right" size="23" color="primary" />
      </button>
    </div>

    <div v-if="totalPaginas > 1" class="pagination-area">
      <span>Página {{ pagina }} de {{ totalPaginas }}</span>
      <v-pagination v-model="pagina" :length="totalPaginas" :total-visible="5" density="comfortable" @update:model-value="cargarUsuarios" />
    </div>

    <UsuarioDetalleDrawer
        v-model="drawer"
        :usuario="seleccionado"
        @actualizado="cargarUsuarios"
        @aviso="recibirAviso"
    />

    <v-snackbar v-model="snackbar" :color="snackbarColor" location="bottom right" :timeout="4500">
      {{ snackbarTexto }}
      <template #actions><v-btn variant="text" @click="snackbar = false">Cerrar</v-btn></template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import UsuarioDetalleDrawer from "~/components/admin/user/administracion/UsuarioDetalleDrawer.vue";
import { useUsuarioConfigService, type UsuarioConfig } from '~/services/users/usuario_config.service'

const service = useUsuarioConfigService()

const usuarios = ref<UsuarioConfig[]>([])
const cargando = ref(false)
const buscar = ref('')
const estadoFiltro = ref<number | null>(null)
const sucursalFiltro = ref<number | null>(null)
const pagina = ref(1)
const total = ref(0)
const totalPaginas = ref(1)
const drawer = ref(false)
const seleccionado = ref<UsuarioConfig | null>(null)
const snackbar = ref(false)
const snackbarTexto = ref('')
const snackbarColor = ref('success')

const estados = [
  { title: 'Todos los estados', value: null },
  { title: 'Activos', value: 1 },
  { title: 'Inactivos', value: 0 }
]

const activosPagina = computed(() => usuarios.value.filter(estaActivo).length)
const inactivosPagina = computed(() => usuarios.value.length - activosPagina.value)

const sucursalesFiltro = computed(() => {
  const sucursales = new Map<number, string>()
  usuarios.value.forEach(u => {
    if (u.sucursal_id !== null && u.sucursal) sucursales.set(u.sucursal_id, u.sucursal)
  })
  return [
    { id: null, nombre: 'Todas las sucursales' },
    ...Array.from(sucursales, ([id, nombre]) => ({ id, nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre))
  ]
})

const nombreUsuario = (usuario: UsuarioConfig) => usuario.nombre_completo?.trim() || `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() || usuario.usuario
const estaActivo = (usuario: UsuarioConfig) => Number(usuario.estado) === 1 && usuario.colaborador_estado !== 0
const iniciales = (usuario: UsuarioConfig) => nombreUsuario(usuario).split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase()

const avisar = (mensaje: string, color = 'success') => {
  snackbarTexto.value = mensaje
  snackbarColor.value = color
  snackbar.value = true
}

const obtenerError = (error: any) => error?.response?.data?.message || error?.message || 'Ocurrió un error inesperado.'

const cargarUsuarios = async () => {
  cargando.value = true
  try {
    const resultado = await service.listar({
      buscar: buscar.value,
      estado: estadoFiltro.value,
      sucursal_id: sucursalFiltro.value,
      page: pagina.value,
      per_page: 24
    })
    usuarios.value = resultado.data || []
    total.value = resultado.total || 0
    totalPaginas.value = resultado.last_page || 1

    if (seleccionado.value) {
      const actualizado = usuarios.value.find(u => u.id === seleccionado.value?.id)
      if (actualizado) seleccionado.value = actualizado
    }
  } catch (error: any) {
    avisar(obtenerError(error), 'error')
  } finally {
    cargando.value = false
  }
}

const aplicarFiltros = () => {
  pagina.value = 1
  cargarUsuarios()
}

const limpiarFiltros = () => {
  buscar.value = ''
  estadoFiltro.value = null
  sucursalFiltro.value = null
  aplicarFiltros()
}

const abrirUsuario = (usuario: UsuarioConfig) => {
  seleccionado.value = { ...usuario }
  drawer.value = true
}

const recibirAviso = (payload: { mensaje: string; color?: string }) => {
  avisar(payload.mensaje, payload.color || 'success')
}

onMounted(cargarUsuarios)
</script>

<style scoped>
.usuarios-page { padding: 26px; max-width: 1700px; margin: 0 auto; color: #26374a; }
.page-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; }
.page-eyebrow { color: #1763a4; font-size: 11px; font-weight: 800; letter-spacing: 1.2px; margin-bottom: 5px; }
.page-header h1 { font-size: 27px; font-weight: 800; line-height: 1.25; }
.page-header p { color: #8492a3; margin-top: 6px; font-size: 14px; }
.stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px; }
.stat-card { background: #fff; border: 1px solid #e3eaf2; border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 15px; }
.stat-icon, .action-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 13px; }
.stat-icon { width: 52px; height: 52px; font-size: 25px; }
.blue { background: #eaf3fd; color: #1763a4; }
.green { background: #e8f8ef; color: #198a56; }
.gray { background: #eef1f5; color: #718093; }
.amber { background: #fff5e3; color: #b77910; }
.red { background: #fff0f0; color: #c43d43; }
.stat-label { color: #8190a2; font-size: 13px; }
.stat-number { font-size: 27px; font-weight: 800; line-height: 1.3; }
.filters-panel { background: #fff; border: 1px solid #e3eaf2; border-radius: 17px; padding: 20px; margin-bottom: 26px; }
.filters-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.filters-title { font-weight: 750; color: #1763a4; display: flex; gap: 9px; align-items: center; }
.filters-grid { display: grid; grid-template-columns: minmax(220px, 2fr) minmax(145px, 1fr) minmax(180px, 1.3fr) 115px; gap: 12px; align-items: start; }
.results-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.results-heading h2 { font-size: 20px; font-weight: 750; }
.results-heading span { color: #8996a5; font-size: 13px; }
.users-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
.user-card { width: 100%; min-width: 0; min-height: 128px; display: flex; align-items: center; gap: 15px; text-align: left; background: #fff; border: 1px solid #e1e9f2; border-radius: 16px; padding: 17px 19px; cursor: pointer; color: inherit; transition: border-color .18s, box-shadow .18s, transform .18s; }
.user-card:hover { border-color: #8cb5dc; box-shadow: 0 8px 24px rgba(28, 77, 121, .09); transform: translateY(-2px); }
.user-card:focus-visible { outline: 3px solid #8cb5dc; outline-offset: 2px; }
.avatar { width: 47px; height: 47px; border-radius: 14px; background: #eaf3fd; color: #1763a4; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; flex-shrink: 0; }
.contact-avatar { width: 58px; height: 58px; border-radius: 17px; font-size: 19px; align-self: center; }
.contact-content { flex: 1; min-width: 0; }
.contact-heading { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.contact-identity { min-width: 0; }
.user-name { font-size: 15px; font-weight: 800; line-height: 1.35; overflow-wrap: anywhere; }
.user-handle { font-size: 12px; color: #1763a4; margin-top: 3px; overflow-wrap: anywhere; }
.contact-status { flex-shrink: 0; }
.contact-details { display: flex; flex-wrap: wrap; gap: 7px 20px; margin-top: 12px; }
.contact-detail { min-width: 0; display: flex; align-items: flex-start; gap: 7px; color: #7d8a9a; font-size: 12px; line-height: 1.4; flex: 1 1 170px; }
.contact-detail .v-icon { flex-shrink: 0; margin-top: 1px; }
.contact-detail span { min-width: 0; overflow-wrap: anywhere; }
.contact-arrow { flex-shrink: 0; align-self: center; }
.pagination-area { margin-top: 26px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; color: #8492a3; }
.empty-state { border: 1px dashed #d6e1ec; border-radius: 18px; background: #fff; padding: 60px 20px; text-align: center; }
.empty-state h3 { font-size: 18px; margin: 14px 0 5px; }
.empty-state p { color: #8b98a8; margin-bottom: 20px; }
.skeleton-card { min-height: 240px; }
@media (max-width: 1000px) { .filters-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 850px) { .users-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) {
  .usuarios-page { padding: 14px; }
  .page-header { align-items: flex-start; }
  .page-header h1 { font-size: 21px; }
  .page-header p { font-size: 12px; }
  .stats-grid { gap: 8px; }
  .stat-card { flex-direction: column; align-items: flex-start; gap: 7px; padding: 12px; }
  .stat-icon { width: 35px; height: 35px; font-size: 19px; }
  .stat-label { font-size: 10px; }
  .stat-number { font-size: 22px; }
  .filters-panel { padding: 14px; }
  .filters-grid { grid-template-columns: 1fr; gap: 10px; }
  .users-grid { grid-template-columns: 1fr; gap: 11px; }
  .user-card { padding: 13px; gap: 11px; min-height: 112px; }
  .contact-avatar { width: 46px; height: 46px; border-radius: 13px; font-size: 16px; }
  .contact-heading { gap: 6px; }
  .contact-status { margin-left: auto; }
  .user-name { font-size: 13px; }
  .contact-details { margin-top: 9px; gap: 5px; }
  .contact-detail { flex-basis: 100%; font-size: 11px; }
  .contact-arrow { display: none; }
}
</style>
