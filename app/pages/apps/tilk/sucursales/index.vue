<template>
  <section class="gestion-sucursales">
    <header class="gestion-sucursales-heading">
      <div>
        <h1>{{ titulo }}</h1>
        <p v-if="vista === 'sucursales'">Gestiona los datos y la habilitación contable de cada sucursal.</p>
      </div>
      <v-btn variant="outlined" prepend-icon="mdi-refresh" :loading="cargando" @click="recargar">
        Recargar
      </v-btn>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="aviso" type="success" variant="tonal" class="mb-4">{{ aviso }}</v-alert>
    <v-progress-linear v-if="cargando" indeterminate class="mb-4" />

    <template v-if="vista === 'sucursales'">
      <v-sheet class="sucursales-panel" rounded="xl" border>
        <div class="sucursales-toolbar">
          <v-text-field
            v-model="busqueda" label="Buscar por nombre o abreviatura" clearable hide-details
            density="compact" variant="outlined" prepend-inner-icon="mdi-magnify"
          />
          <span v-if="!cargando" class="sucursales-count" aria-live="polite">
            {{ filtradas.length }} de {{ sucursales.length }}
          </span>
        </div>
        <v-list v-if="filtradas.length" aria-label="Sucursales" class="sucursales-list" lines="two">
          <v-list-item
            v-for="sucursal in filtradas" :key="sucursal.id" link
            class="sucursal-item" @click="abrirSucursal(sucursal)"
          >
            <template #prepend>
              <v-avatar color="primary" variant="tonal" rounded="lg" class="sucursal-icono">
                <v-icon icon="mdi-office-building-outline" size="21" />
              </v-avatar>
            </template>
            <div class="sucursal-item-contenido">
              <div class="sucursal-identidad">
                <div class="sucursal-nombre">{{ sucursal.nombre }}</div>
                <div class="sucursal-meta">
                  <span class="sucursal-abreviatura">{{ sucursal.abreviatura }}</span>
                  <span>{{ sucursal.direccion_completa }}</span>
                </div>
              </div>
              <v-chip size="small" :color="sucursal.is_contable_tk2 ? 'success' : 'warning'" variant="tonal">
                {{ sucursal.is_contable_tk2 ? 'Contabilidad habilitada' : 'Contabilidad pendiente' }}
              </v-chip>
            </div>
            <template #append>
              <v-icon icon="mdi-chevron-right" size="20" class="sucursal-flecha" />
            </template>
          </v-list-item>
        </v-list>
        <div v-else-if="!cargando && !error" class="sucursales-vacio">
          <v-icon icon="mdi-office-building-outline" size="30" class="mb-2" />
          <p>{{ sucursales.length ? 'No encontramos sucursales con esa búsqueda.' : 'No hay sucursales vinculadas a tu empresa.' }}</p>
        </div>
      </v-sheet>
    </template>

    <v-card v-else variant="outlined" class="pa-4">
      <v-autocomplete
        v-model="seleccionCajas" :items="sucursales" item-title="nombre" item-value="id" label="Sucursal"
        density="compact" variant="outlined" :loading="cargando"
      />
      <v-progress-linear v-if="cargandoCajas" indeterminate />
      <template v-else-if="cajas">
        <v-table v-if="vista === 'generales' && cajas.generales.length" density="compact">
          <thead><tr><th>Código</th><th>Número</th><th>Estado</th><th>Detalle</th></tr></thead>
          <tbody>
            <tr v-for="caja in cajas.generales" :key="caja.id">
              <td>{{ caja.codigo }}</td><td>{{ caja.num_caja }}</td>
              <td>{{ caja.activa === 1 ? 'Activa' : 'Inactiva' }}</td>
              <td>
                <v-btn
                  :to="'/apps/tilk/sucursales/cajas-generales/' + encodeURIComponent(caja.slug)"
                  variant="text" size="small"
                >Gestionar caja</v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
        <v-table v-else-if="vista === 'chicas' && cajas.chicas.length" density="compact">
          <thead><tr><th>Nombre</th><th>Saldo operativo</th><th>Fecha de finalización</th></tr></thead>
          <tbody>
            <tr v-for="caja in cajas.chicas" :key="caja.id">
              <td>{{ caja.nombre }}</td>
              <td>{{ caja.total_actual == null ? '—' : moneda.format(caja.total_actual) }}</td>
              <td>{{ caja.fecha_finalizacion?.split('-').reverse().join('/') ?? '—' }}</td>
            </tr>
          </tbody>
        </v-table>
        <p v-else>Esta sucursal no tiene {{ titulo.toLowerCase() }} registradas.</p>
      </template>
      <p v-else-if="!cargando && !error">Selecciona una sucursal para consultar sus cajas.</p>
    </v-card>

    <v-dialog
      v-model="drawer" :persistent="guardando || confirmando" transition="slide-x-reverse-transition"
      content-class="sucursal-drawer-overlay" :z-index="3100" aria-labelledby="sucursal-drawer-titulo"
    >
      <v-card v-if="sucursalActiva" rounded="0" class="sucursal-drawer">
        <header class="drawer-header">
          <div class="drawer-identidad">
            <v-avatar color="primary" variant="tonal" rounded="lg" class="drawer-avatar">
              <v-icon icon="mdi-office-building-outline" />
            </v-avatar>
            <div class="drawer-titulo">
              <h2 id="sucursal-drawer-titulo">{{ sucursalActiva.nombre }}</h2>
              <p>{{ sucursalActiva.abreviatura }}</p>
            </div>
            <v-btn icon="mdi-close" aria-label="Cerrar" variant="text" :disabled="guardando || confirmando" @click="drawer = false" />
          </div>
          <v-tabs v-model="tab" color="primary" grow class="drawer-tabs" aria-label="Datos de la sucursal">
            <v-tab value="edicion">Edición general</v-tab>
            <v-tab value="contabilidad">Verificación contable</v-tab>
          </v-tabs>
        </header>

        <div class="drawer-body">
          <v-window v-model="tab" :touch="false">
            <v-window-item value="edicion">
              <h3 class="drawer-seccion">Datos de la sucursal</h3>
              <v-alert v-if="errorEdicion" type="error" variant="tonal" class="mb-4">{{ errorEdicion }}</v-alert>
              <v-alert v-if="avisoEdicion" type="success" variant="tonal" class="mb-4">{{ avisoEdicion }}</v-alert>
              <v-form id="form-edicion-sucursal" @submit.prevent="guardar">
                <div class="sucursal-form">
                  <v-text-field v-model="form.nombre" label="Nombre" required maxlength="50" variant="outlined" />
                  <v-text-field v-model="form.abreviatura" label="Abreviatura" required maxlength="5" variant="outlined" />
                  <v-text-field v-model="form.email" label="Correo" type="email" maxlength="50" variant="outlined" />
                  <v-text-field v-model="form.telefono" label="Teléfono" type="tel" maxlength="8" variant="outlined" />
                </div>
                <v-textarea v-model="form.direccion_completa" label="Dirección" required maxlength="400" rows="3" variant="outlined" />
              </v-form>
            </v-window-item>

            <v-window-item value="contabilidad">
              <v-sheet class="contabilidad-control" rounded="lg" border>
                <v-switch
                  v-model="habilitar" color="primary" inset hide-details
                  label="Habilitar contabilidad"
                  :readonly="!!sucursalActiva.is_contable_tk2"
                  :disabled="confirmando || cargandoPlan"
                  @update:model-value="limpiarPlan"
                />
                <p class="text-body-2 text-medium-emphasis mb-3">
                  {{ sucursalActiva.is_contable_tk2 ? 'La sucursal ya está habilitada.' : 'La habilitación se guarda al registrar la configuración.' }}
                </p>
                <v-btn
                  color="primary" variant="tonal" prepend-icon="mdi-clipboard-check-outline" :loading="cargandoPlan"
                  :disabled="!habilitar || confirmando || guardando" @click="verificar"
                >
                  Verificar cuentas maestras
                </v-btn>
              </v-sheet>

              <v-alert v-if="errorPlan" type="error" variant="tonal" class="mt-4">{{ errorPlan }}</v-alert>
              <template v-if="plan">
                <v-alert v-if="plan.bloqueos.length" type="warning" variant="tonal" class="mt-4">
                  <div v-for="bloqueo in plan.bloqueos" :key="bloqueo.codigo">
                    {{ bloqueo.codigo }} · {{ bloqueo.motivo }}
                  </div>
                </v-alert>
                <div class="plan-heading">
                  <h3>Cuentas maestras</h3>
                  <v-chip size="small" variant="tonal" :color="pendientes ? 'primary' : 'success'">
                    {{ pendientes }} por crear
                  </v-chip>
                </div>
                <v-expansion-panels variant="accordion" class="plan-cuentas">
                  <v-expansion-panel v-for="grupo in plan.grupos" :key="grupo.codigo">
                    <v-expansion-panel-title class="plan-cuenta-titulo">
                      <span><small>{{ grupo.codigo }}</small>{{ grupo.nombre }}</span>
                    </v-expansion-panel-title>
                    <v-expansion-panel-text>
                      <p v-if="grupo.convertirEnAgrupadora" class="mb-2">La maestra pasará a ser agrupadora.</p>
                      <v-list density="compact" class="plan-subcuentas">
                        <v-list-item v-for="cuenta in [grupo.subcuenta, ...grupo.hijas]" :key="cuenta.codigo">
                          <div class="font-weight-medium">{{ cuenta.nombre }}</div>
                          <div class="text-caption text-medium-emphasis">
                            {{ cuenta.codigo }} · {{ cuenta.movimiento ? 'Movimiento' : 'Agrupadora' }} ·
                            {{ cuenta.existente ? 'Ya existe' : 'Por crear' }}
                          </div>
                        </v-list-item>
                      </v-list>
                    </v-expansion-panel-text>
                  </v-expansion-panel>
                </v-expansion-panels>
                <p v-if="!puedeConfigurar && !plan.bloqueos.length" class="mt-4">
                  Las cuentas de esta sucursal ya están configuradas.
                </p>
              </template>
            </v-window-item>
          </v-window>
        </div>

        <footer v-if="tab === 'edicion' || puedeConfigurar" class="drawer-footer">
          <v-btn
            v-if="tab === 'edicion'" type="submit" form="form-edicion-sucursal"
            color="primary" :loading="guardando" :disabled="confirmando || !formValido"
          >
            Guardar cambios
          </v-btn>
          <template v-else>
            <p class="drawer-advertencia">
              <v-icon icon="mdi-alert-outline" size="18" />
              <span>Al registrar se habilita la sucursal y se crean las cuentas faltantes.</span>
            </p>
            <div class="drawer-confirmacion">
              <v-checkbox v-model="confirmado" label="Revisé las cuentas" hide-details density="compact" :disabled="confirmando" />
              <v-btn color="primary" :loading="confirmando" :disabled="!confirmado || guardando" @click="configurar">
                Registrar configuración
              </v-btn>
            </div>
          </template>
        </footer>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
useHead({ title: 'Gestión de Sucursales | Tilk ERP' })

type Sucursal = {
  id: string
  nombre: string
  abreviatura: string
  direccion_completa: string
  email: string | null
  telefono: string | null
  is_contable_tk2: number
}
type Cajas = {
  generales: Array<{ id: string; slug: string; codigo: string; num_caja: number; activa: number | null }>
  chicas: Array<{ id: string; nombre: string; total_actual: number | null; fecha_finalizacion: string | null }>
}
type Subcuenta = { codigo: string; nombre: string; movimiento: boolean; existente: boolean }
type Plan = {
  revision: string
  bloqueos: Array<{ codigo: string; motivo: string }>
  grupos: Array<{ codigo: string; nombre: string; convertirEnAgrupadora: boolean; subcuenta: Subcuenta; hijas: Subcuenta[] }>
}

const { $api2 } = useNuxtApp()
const route = useRoute()
const ruta = '/contabilidad/sucursales'
const moneda = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })
const vista = computed(() => route.query.vista === 'generales' || route.query.vista === 'chicas' ? route.query.vista : 'sucursales')
const titulo = computed(() => ({ sucursales: 'Sucursales', generales: 'Cajas Generales', chicas: 'Cajas Chicas' })[vista.value])
const sucursales = ref<Sucursal[]>([])
const busqueda = ref<string | null>('')
const filtradas = computed(() => {
  const texto = busqueda.value?.trim().toLocaleLowerCase() ?? ''
  return sucursales.value.filter(sucursal => [sucursal.nombre, sucursal.abreviatura]
    .some(valor => valor.toLocaleLowerCase().includes(texto)))
})
const sucursalActiva = ref<Sucursal | null>(null)
const drawer = ref(false)
const tab = ref('edicion')
const form = reactive({ nombre: '', abreviatura: '', direccion_completa: '', email: '', telefono: '' })
const formValido = computed(() => !!(form.nombre.trim() && form.abreviatura.trim() && form.direccion_completa.trim()))
const habilitar = ref(false)
const seleccionCajas = ref<string | null>(null)
const cajas = ref<Cajas | null>(null)
const cargandoCajas = ref(false)
const cargando = ref(false)
const guardando = ref(false)
const confirmando = ref(false)
const cargandoPlan = ref(false)
const confirmado = ref(false)
const plan = ref<Plan | null>(null)
const error = ref('')
const aviso = ref('')
const errorEdicion = ref('')
const avisoEdicion = ref('')
const errorPlan = ref('')
let consultaPlan = 0
let consultaCajas = 0

const pendientes = computed(() => plan.value?.grupos.reduce(
  (total, grupo) => total + [grupo.subcuenta, ...grupo.hijas].filter(cuenta => !cuenta.existente).length, 0,
) ?? 0)

const puedeConfigurar = computed(() => habilitar.value && !!plan.value && !plan.value.bloqueos.length && (
  pendientes.value > 0 || !sucursalActiva.value?.is_contable_tk2 ||
  plan.value.grupos.some(grupo => grupo.convertirEnAgrupadora)
))

function mensaje(causa: unknown, alternativa: string) {
  const msg = (causa as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
  return Array.isArray(msg) ? msg.join('. ') : msg || alternativa
}

function limpiarPlan() {
  consultaPlan++
  cargandoPlan.value = false
  plan.value = null
  confirmado.value = false
  errorPlan.value = ''
}

function abrirSucursal(sucursal: Sucursal) {
  limpiarPlan()
  sucursalActiva.value = sucursal
  const { nombre, abreviatura, direccion_completa, email, telefono } = sucursal
  Object.assign(form, { nombre, abreviatura, direccion_completa, email: email ?? '', telefono: telefono ?? '' })
  habilitar.value = !!sucursal.is_contable_tk2
  tab.value = 'edicion'
  errorEdicion.value = ''
  avisoEdicion.value = ''
  drawer.value = true
}

async function cargarCajas() {
  const consulta = ++consultaCajas
  const id = seleccionCajas.value
  cajas.value = null
  cargandoCajas.value = Boolean(id)
  if (!id) return
  error.value = ''
  try {
    const { data } = await $api2.get<Cajas>(ruta + '/' + id)
    if (consulta === consultaCajas) cajas.value = data
  } catch (causa) {
    if (consulta === consultaCajas) error.value = mensaje(causa, 'No se pudieron consultar las cajas.')
  } finally {
    if (consulta === consultaCajas) cargandoCajas.value = false
  }
}

async function recargar() {
  if (cargando.value) return
  cargando.value = true
  error.value = ''
  try {
    const { data } = await $api2.get<Sucursal[]>(ruta)
    sucursales.value = data
    if (vista.value !== 'sucursales') {
      if (!data.some(sucursal => sucursal.id === seleccionCajas.value)) {
        seleccionCajas.value = data[0]?.id ?? null
      }
      await cargarCajas()
    }
  } catch (causa) {
    error.value = mensaje(causa, 'No se pudo consultar la lista de sucursales.')
  } finally {
    cargando.value = false
  }
}

async function guardar() {
  const id = sucursalActiva.value?.id
  if (!id || !formValido.value || guardando.value || confirmando.value) return
  guardando.value = true
  errorEdicion.value = ''
  avisoEdicion.value = ''
  try {
    const { data } = await $api2.patch<Sucursal>(ruta + '/' + id, {
      ...form, email: form.email.trim() || null, telefono: form.telefono.trim() || null,
    })
    sucursalActiva.value = data
    sucursales.value = sucursales.value.map(sucursal => sucursal.id === id ? data : sucursal)
    limpiarPlan()
    avisoEdicion.value = 'Se guardaron los cambios.'
  } catch (causa) {
    errorEdicion.value = mensaje(causa, 'No se pudieron guardar los cambios.')
  } finally {
    guardando.value = false
  }
}

async function verificar() {
  const id = sucursalActiva.value?.id
  if (!id || !habilitar.value || guardando.value || confirmando.value || cargandoPlan.value) return
  limpiarPlan()
  const consulta = consultaPlan
  cargandoPlan.value = true
  try {
    const { data } = await $api2.get<Plan>(ruta + '/' + id + '/configuracion-contable')
    if (consulta === consultaPlan) plan.value = data
  } catch (causa) {
    if (consulta === consultaPlan) errorPlan.value = mensaje(causa, 'No se pudieron verificar las cuentas.')
  } finally {
    if (consulta === consultaPlan) cargandoPlan.value = false
  }
}

async function configurar() {
  const sucursal = sucursalActiva.value
  if (!sucursal || !plan.value || !confirmado.value || !puedeConfigurar.value || confirmando.value || guardando.value) return
  confirmando.value = true
  errorPlan.value = ''
  try {
    const { data } = await $api2.post<{ creadas: number; is_contable_tk2: number }>(
      ruta + '/' + sucursal.id + '/configuracion-contable', { revision: plan.value.revision },
    )
    sucursales.value = sucursales.value.map(item =>
      item.id === sucursal.id ? { ...item, is_contable_tk2: data.is_contable_tk2 } : item,
    )
    drawer.value = false
    aviso.value = sucursal.nombre + ': configuración registrada. Subcuentas creadas: ' + data.creadas + '.'
    await recargar()
  } catch (causa) {
    limpiarPlan()
    errorPlan.value = mensaje(causa, 'No se pudo registrar la configuración contable.')
  } finally {
    confirmando.value = false
  }
}

watch(drawer, abierto => { if (!abierto) limpiarPlan() })
watch(seleccionCajas, () => { if (!cargando.value && vista.value !== 'sucursales') void cargarCajas() })
watch(vista, () => { drawer.value = false; void recargar() })
onMounted(recargar)
</script>

<style scoped>
.gestion-sucursales {
  --sucursal-linea: rgba(var(--v-border-color), var(--v-border-opacity));
  margin: auto;
  max-width: 1120px;
  padding: clamp(12px, 3vw, 28px);
}
.gestion-sucursales-heading {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: .75rem 1rem;
  margin-bottom: 1.25rem;
}
.gestion-sucursales-heading h1 {
  font-size: clamp(1.6rem, 3vw, 2.15rem);
  line-height: 1.18;
  letter-spacing: -.025em;
  margin-bottom: .35rem;
}
.gestion-sucursales-heading p, .sucursales-count, .sucursal-meta, .sucursales-vacio {
  color: rgba(var(--v-theme-on-surface), .7);
}
.sucursales-panel { overflow: hidden; }
.sucursales-toolbar {
  display: grid;
  grid-template-columns: minmax(0, 440px) auto;
  justify-content: space-between;
  align-items: center;
  gap: .85rem;
  padding: clamp(.8rem, 2vw, 1.15rem);
  border-bottom: 1px solid var(--sucursal-linea);
}
.sucursales-count {
  font-size: .825rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.sucursales-list { padding: 0; }
.sucursal-item { padding: .7rem clamp(.65rem, 2vw, 1.1rem); }
.sucursal-item + .sucursal-item { border-top: 1px solid var(--sucursal-linea); }
.sucursal-item-contenido {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: .6rem 1rem;
  padding-inline: .7rem;
}
.sucursal-nombre {
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.sucursal-meta {
  display: flex;
  align-items: baseline;
  gap: .35rem .55rem;
  margin-top: .3rem;
  font-size: .82rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.sucursal-abreviatura {
  flex: none;
  font-weight: 650;
  font-size: .74rem;
  color: rgb(var(--v-theme-primary));
}
.sucursal-flecha { opacity: .55; }
.sucursales-vacio { text-align: center; padding: 2rem 1rem; }

:global(.v-dialog > .v-overlay__content.sucursal-drawer-overlay) {
  position: absolute;
  inset: 0 0 0 auto;
  width: min(640px, 100%);
  max-width: 100%;
  max-height: 100%;
  margin: 0;
}
.sucursal-drawer {
  --drawer-linea: rgba(var(--v-border-color), var(--v-border-opacity));
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  block-size: 100%;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.drawer-header {
  border-bottom: 1px solid var(--drawer-linea);
  padding: clamp(.85rem, 2.5vw, 1.4rem) clamp(.8rem, 3vw, 1.5rem) 0;
}
.drawer-identidad {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: .65rem;
  margin-bottom: .8rem;
}
.drawer-titulo h2 { font-size: clamp(1rem, 2.2vw, 1.35rem); line-height: 1.3; }
.drawer-titulo p { font-size: .83rem; color: rgba(var(--v-theme-on-surface), .65); }
.drawer-tabs { height: auto !important; }
.drawer-tabs :deep(.v-tab) {
  min-width: 0;
  min-height: 48px;
  height: auto;
  padding: .55rem .35rem;
  letter-spacing: normal;
  text-transform: none;
  white-space: normal;
  line-height: 1.25;
  text-align: center;
}
.drawer-body {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: clamp(.8rem, 3vw, 1.5rem);
}
.drawer-seccion, .plan-heading h3 { font-size: 1rem; margin: 0; }
.drawer-seccion { margin-bottom: 1.1rem; }
.sucursal-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 215px), 1fr));
  gap: 0 .85rem;
}
.contabilidad-control {
  padding: .75rem 1rem 1rem;
  background: rgba(var(--v-theme-primary), .035);
}
.plan-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: .45rem;
  margin: 1.15rem 0 .65rem;
}
.plan-cuentas { border: 1px solid var(--drawer-linea); border-radius: .65rem; }
.plan-cuenta-titulo { padding: .7rem .9rem; line-height: 1.3; }
.plan-cuenta-titulo small {
  display: block;
  color: rgba(var(--v-theme-on-surface), .7);
  margin-bottom: .2rem;
  font-variant-numeric: tabular-nums;
}
.plan-subcuentas { background: transparent; }
.drawer-footer {
  padding: .75rem clamp(.8rem, 3vw, 1.5rem) max(.75rem, env(safe-area-inset-bottom));
  border-top: 1px solid var(--drawer-linea);
}
.drawer-advertencia {
  display: flex;
  align-items: flex-start;
  gap: .45rem;
  padding: .55rem .65rem;
  border-radius: .5rem;
  background: rgba(var(--v-theme-warning), .12);
  font-size: .83rem;
  line-height: 1.35;
}
.drawer-confirmacion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: .2rem .75rem;
}
@media (max-width: 700px) {
  .sucursal-item-contenido { grid-template-columns: minmax(0, 1fr); justify-items: start; gap: .45rem; }
  .sucursal-meta { flex-wrap: wrap; }
}
@media (max-width: 480px) {
  .sucursales-toolbar { grid-template-columns: minmax(0, 1fr); gap: .35rem; }
  .sucursal-icono { width: 32px; height: 32px; }
  .sucursal-item-contenido { padding-inline: .5rem; }
  .drawer-avatar { display: none; }
  .drawer-identidad { grid-template-columns: minmax(0, 1fr) auto; }
  .drawer-footer :deep(.v-btn) { width: 100%; }
}
</style>
