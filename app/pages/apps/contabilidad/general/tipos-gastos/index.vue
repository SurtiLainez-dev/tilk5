<template>
  <section class="ctg-page gastos-page">
    <header class="ctg-page-heading gastos-heading">
      <h1>Tipos de Gastos</h1>
      <div class="gastos-acciones">
        <v-btn variant="tonal" prepend-icon="mdi-folder-multiple-outline" :disabled="cargando || !listo" @click="abrir('agrupadora')">
          Nueva agrupadora
        </v-btn>
        <v-btn variant="outlined" prepend-icon="mdi-folder-plus-outline" :disabled="cargando || !listo" @click="abrir('maestra')">
          Nueva cuenta maestra
        </v-btn>
        <v-btn color="primary" prepend-icon="mdi-plus" :disabled="cargando || !listo" @click="abrir('tipo')">
          Nuevo tipo de gasto
        </v-btn>
      </div>
    </header>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
      <template #append>
        <v-btn variant="text" :disabled="cargando" @click="cargar">Reintentar</v-btn>
      </template>
    </v-alert>
    <v-alert v-if="aviso" type="success" variant="tonal" closable class="mb-4" @click:close="aviso = ''">
      {{ aviso }}
    </v-alert>

    <v-card variant="outlined" class="gastos-card" rounded="xl">
      <v-tabs v-model="vista" color="primary" show-arrows class="gastos-tabs">
        <v-tab value="tipos">Tipos registrados</v-tab>
        <v-tab value="cuentas">Subcuentas por sucursal</v-tab>
        <v-tab value="maestras">Cuentas maestras</v-tab>
      </v-tabs>
      <v-progress-linear v-if="cargando" indeterminate />
      <div class="gastos-filtros">
        <v-text-field
          v-model="buscar" label="Buscar por nombre o código" prepend-inner-icon="mdi-magnify"
          density="compact" variant="outlined" clearable hide-details
        />
        <v-autocomplete
          v-if="vista !== 'maestras'" v-model="sucursalFiltro" :items="opciones.sucursales" item-title="nombre"
          item-value="id" label="Sucursal" variant="outlined" density="compact" clearable hide-details
        />
        <v-select
          v-if="vista === 'cuentas'" v-model="estado" :items="estados" item-title="nombre" item-value="id"
          label="Disponibilidad" variant="outlined" density="compact" hide-details
        />
      </div>

      <v-window v-model="vista" :touch="false">
        <v-window-item value="tipos">
          <v-list v-if="tiposFiltrados.length" lines="two" class="gastos-lista" aria-label="Tipos de gastos registrados">
            <v-list-item v-for="tipo in tiposFiltrados" :key="tipo.id" link @click="abrir('editarTipo', tipo)">
              <template #prepend><v-icon icon="mdi-receipt-text-outline" color="primary" /></template>
              <div class="gastos-nombre">{{ tipo.nombre }}</div>
              <div class="gastos-meta">{{ [tipo.sucursal, tipo.cuenta_codigo ?? 'Sin cuenta contable', tipo.agrupadora, tipo.maestra].filter(Boolean).join(' · ') }}</div>
              <div v-if="tipo.detalle" class="gastos-meta">{{ tipo.detalle }}</div>
              <template #append><v-icon icon="mdi-pencil-outline" size="19" /></template>
            </v-list-item>
          </v-list>
          <p v-else-if="!cargando && listo" class="gastos-vacio">No hay tipos de gastos para estos filtros.</p>
        </v-window-item>

        <v-window-item value="cuentas">
          <v-progress-linear v-if="cargandoCuentas" indeterminate />
          <v-alert v-if="errorCuentas" type="error" variant="tonal" class="ma-4">
            {{ errorCuentas }}
            <template #append><v-btn variant="text" @click="consultarCuentas()">Reintentar</v-btn></template>
          </v-alert>
          <v-list v-else-if="cuentasFiltradas.length" lines="two" class="gastos-lista" aria-label="Subcuentas de la sucursal">
            <v-list-item v-for="cuenta in cuentasFiltradas" :key="cuenta.id">
              <template #prepend><v-icon icon="mdi-file-tree-outline" color="primary" /></template>
              <div class="gastos-ficha">
                <div>
                  <div class="gastos-nombre">{{ [cuenta.codigo, cuenta.agrupadora, cuenta.maestra].filter(Boolean).join(' · ') }}</div>
                  <div v-if="cuenta.tipo_nombre" class="gastos-meta">Tipo vinculado: {{ cuenta.tipo_nombre }}</div>
                </div>
                <v-chip size="small" variant="tonal" :color="cuenta.tipo_id ? 'secondary' : 'success'">
                  {{ cuenta.tipo_id ? 'Ocupada' : 'Libre' }}
                </v-chip>
              </div>
            </v-list-item>
          </v-list>
          <p v-else-if="!cargandoCuentas && listo" class="gastos-vacio">
            {{ sucursalFiltro ? 'No hay subcuentas para estos filtros.' : 'Selecciona una sucursal para ver sus subcuentas.' }}
          </p>
        </v-window-item>

        <v-window-item value="maestras">
          <v-list v-if="maestrasFiltradas.length" lines="two" class="gastos-lista" aria-label="Cuentas maestras de gastos">
            <template v-for="maestra in maestrasFiltradas" :key="maestra.id">
            <v-list-item link
              :class="{ 'gastos-cuenta-hija': maestra.agrupadora }"
              :density="maestra.agrupadora ? 'compact' : undefined"
              @click="abrir('editarMaestra', maestra)">
              <template #prepend>
                <v-icon
                  :icon="maestra.rol === 'AGRUPADORA' ? 'mdi-folder-multiple-outline' : 'mdi-folder-outline'"
                  :size="maestra.agrupadora ? 18 : undefined"
                  :color="maestra.rol === 'AGRUPADORA' ? 'deep-purple' : 'primary'"
                  aria-hidden="true"
                />
              </template>
              <div class="gastos-nombre">{{ maestra.codigo }} · {{ maestra.nombre }}</div>
              <div class="gastos-meta">{{ [maestra.grupo_nombre, maestra.agrupadora, maestra.rol === 'AGRUPADORA' ? 'Cuenta agrupadora' : null].filter(Boolean).join(' · ') }}</div>
              <div v-if="maestra.detalle" class="gastos-meta">{{ maestra.detalle }}</div>
              <template #append><v-icon icon="mdi-pencil-outline" size="19" /></template>
            </v-list-item>
            <v-list-item v-for="subcuenta in maestra.subcuentas" :key="subcuenta.id"
              class="gastos-cuenta-hija gastos-cuenta-sucursal" density="compact" :lines="subcuenta.detalle ? 'two' : 'one'"
              link @click="abrir('editarSubcuenta', subcuenta)">
              <template #prepend><v-icon icon="mdi-file-outline" size="17" aria-hidden="true" /></template>
              <div class="gastos-nombre">{{ subcuenta.codigo }} · {{ subcuenta.nombre }}</div>
              <div v-if="subcuenta.detalle" class="gastos-meta">{{ subcuenta.detalle }}</div>
              <template #append><v-icon icon="mdi-pencil-outline" size="19" /></template>
            </v-list-item>
            </template>
          </v-list>
          <p v-else-if="!cargando && listo" class="gastos-vacio">No hay cuentas maestras para esta búsqueda.</p>
        </v-window-item>
      </v-window>
    </v-card>

    <v-dialog
      v-model="dialogo" max-width="620" scrollable :persistent="guardando"
      aria-labelledby="gastos-dialogo-titulo"
    >
      <v-card rounded="xl">
        <v-card-title class="gastos-dialogo-titulo">
          <h2 id="gastos-dialogo-titulo">{{ titulos[accion] }}</h2>
          <v-btn icon="mdi-close" variant="text" aria-label="Cerrar" :disabled="guardando" @click="dialogo = false" />
        </v-card-title>
        <v-divider />
        <v-card-text>
          <v-alert v-if="errorFormulario" type="error" variant="tonal" class="mb-4">{{ errorFormulario }}</v-alert>
          <v-form id="form-tipo-gasto" @submit.prevent="guardar">
            <v-text-field v-model="form.nombre" label="Nombre" variant="outlined" required maxlength="120" />
            <v-textarea v-model="form.detalle" label="Detalle de uso u observación" variant="outlined" rows="3" maxlength="500" />

            <v-select
              v-if="accion === 'agrupadora' || accion === 'maestra'" v-model="form.grupo" :items="grupos"
              item-title="nombre" item-value="id" label="Grupo contable" variant="outlined"
            />

            <v-autocomplete v-if="accion === 'maestra'" v-model="form.agrupadora"
              :items="agrupadorasDelGrupo" item-title="nombre" item-value="id" label="Cuenta agrupadora"
              variant="outlined" no-data-text="Crea primero una agrupadora para este grupo." />

            <template v-if="accion === 'tipo'">
              <v-autocomplete
                v-model="form.sucursal" :items="opciones.sucursales" item-title="nombre" item-value="id"
                label="Sucursal" variant="outlined"
              />
              <v-select
                v-model="form.modo" :items="modos" item-title="nombre" item-value="id"
                label="Cómo vincular la cuenta" variant="outlined"
              />
              <v-autocomplete
                v-model="form.cuenta" :items="cuentasParaFormulario" item-title="etiqueta" item-value="id"
                :label="form.modo === 'SUBCUENTA' ? 'Subcuenta libre' : 'Cuenta maestra de gastos'"
                :disabled="!form.sucursal || cargandoFormulario" :loading="cargandoFormulario"
                :no-data-text="errorCuentasFormulario || 'No hay cuentas disponibles para esta opción.'"
                variant="outlined"
              />
              <v-alert v-if="errorCuentasFormulario" type="error" variant="tonal" class="mb-3">
                {{ errorCuentasFormulario }}
                <template #append><v-btn variant="text" @click="consultarCuentas(true)">Reintentar</v-btn></template>
              </v-alert>
              <v-alert v-if="cuentaElegida" type="info" variant="tonal">
                {{ mensajeVinculo }}
              </v-alert>
            </template>
            <v-autocomplete v-if="accion === 'editarTipo' && tipoSinCuenta" v-model="form.cuenta"
              :items="maestrasVinculables" item-title="etiqueta" item-value="id"
              label="Vincular cuenta maestra" variant="outlined" clearable />
            <p v-if="contextoEdicion" class="gastos-meta">{{ contextoEdicion }}</p>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="gastos-dialogo-acciones">
          <v-btn variant="text" :disabled="guardando" @click="dialogo = false">Cancelar</v-btn>
          <v-btn type="submit" form="form-tipo-gasto" color="primary" variant="flat" :loading="guardando" :disabled="!formValido">
            {{ accion === 'tipo' || accion === 'maestra' || accion === 'agrupadora' ? 'Crear' : 'Guardar cambios' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'contabilidad-general' })
useHead({ title: 'Tipos de Gastos | Tilk ERP' })

type Opcion = { id: string; nombre: string }
type Subcuenta = Opcion & { codigo: string; maestra_id: string; detalle: string | null }
type Maestra = Opcion & { codigo: string; detalle: string | null; grupo_nombre: string; grupo: string; rol: string | null; agrupadora: string | null }
type Cuenta = Opcion & { codigo: string; maestra_id: string; maestra: string; agrupadora: string | null; tipo_id: string | null; tipo_nombre: string | null }
type Tipo = Opcion & { detalle: string | null; sucursal_id: string; sucursal: string; cuenta_codigo: string | null; maestra: string | null; agrupadora: string | null }
type Accion = 'agrupadora' | 'tipo' | 'maestra' | 'editarTipo' | 'editarMaestra' | 'editarSubcuenta'
type Modo = 'SUBCUENTA' | 'MAESTRA'

const { $api2 } = useNuxtApp()
const ruta = '/contabilidad/tipos-gastos'
const opciones = ref<{ sucursales: Opcion[]; maestras: Maestra[]; subcuentas?: Subcuenta[] }>({ sucursales: [], maestras: [] })
const tipos = ref<Tipo[]>([])
const cuentas = ref<Cuenta[]>([])
const cuentasFormulario = ref<Cuenta[]>([])
const vista = ref<'tipos' | 'cuentas' | 'maestras'>('tipos')
const buscar = ref<string | null>('')
const sucursalFiltro = ref<string | null>(null)
const estado = ref('todas')
const estados = [{ id: 'todas', nombre: 'Todas' }, { id: 'libres', nombre: 'Libres' }, { id: 'ocupadas', nombre: 'Ocupadas' }]
const grupos = [{ id: '6.1', nombre: '6.1 · Gastos operativos' }, { id: '6.2', nombre: '6.2 · Gastos financieros' }]
const modos = [
  { id: 'SUBCUENTA', nombre: 'Vincular una subcuenta existente' },
  { id: 'MAESTRA', nombre: 'Seleccionar una cuenta maestra' },
]
const titulos: Record<Accion, string> = {
  agrupadora: 'Nueva cuenta agrupadora', tipo: 'Nuevo tipo de gasto', maestra: 'Nueva cuenta maestra',
  editarTipo: 'Editar tipo de gasto', editarMaestra: 'Editar cuenta maestra', editarSubcuenta: 'Editar subcuenta de sucursal',
}
const accion = ref<Accion>('tipo')
const form = reactive({ id: '', nombre: '', detalle: '', grupo: '6.1', agrupadora: null as string | null, sucursal: null as string | null,
  modo: 'SUBCUENTA' as Modo, cuenta: null as string | null })
const contextoEdicion = ref('')
const tipoSinCuenta = ref(false)
const dialogo = ref(false)
const guardando = ref(false)
const cargando = ref(false)
const listo = ref(false)
const cargandoCuentas = ref(false)
const cargandoFormulario = ref(false)
const error = ref('')
const aviso = ref('')
const errorCuentas = ref('')
const errorCuentasFormulario = ref('')
const errorFormulario = ref('')
let consultaLista = 0
let consultaFormulario = 0

const coincide = (...valores: Array<string | null>) => {
  const termino = buscar.value?.trim().toLocaleLowerCase() ?? ''
  return valores.some(valor => valor?.toLocaleLowerCase().includes(termino))
}
const tiposFiltrados = computed(() => tipos.value.filter(tipo =>
  (!sucursalFiltro.value || tipo.sucursal_id === sucursalFiltro.value) &&
  coincide(tipo.nombre, tipo.cuenta_codigo, tipo.maestra, tipo.agrupadora, tipo.detalle)))
const maestrasFiltradas = computed(() => {
  const porMaestra = new Map<string, Subcuenta[]>()
  for (const cuenta of opciones.value.subcuentas ?? []) {
    const agrupadas = porMaestra.get(cuenta.maestra_id) ?? []
    agrupadas.push(cuenta)
    porMaestra.set(cuenta.maestra_id, agrupadas)
  }
  return opciones.value.maestras.flatMap(maestra => {
    const coincideMaestra = coincide(maestra.nombre, maestra.codigo, maestra.agrupadora, maestra.detalle)
    const subcuentas = (porMaestra.get(maestra.id) ?? []).filter(cuenta =>
      coincideMaestra || coincide(cuenta.codigo, cuenta.nombre))
    return coincideMaestra || subcuentas.length ? [{ ...maestra, subcuentas }] : []
  })
})
const cuentasFiltradas = computed(() => cuentas.value.filter(cuenta =>
  (estado.value === 'todas' || (estado.value === 'ocupadas' ? !!cuenta.tipo_id : !cuenta.tipo_id)) &&
  coincide(cuenta.codigo, cuenta.maestra, cuenta.agrupadora, cuenta.tipo_nombre)))

const agrupadorasDelGrupo = computed(() => opciones.value.maestras.filter(m => m.rol === 'AGRUPADORA' && m.grupo === form.grupo))
const maestrasVinculables = computed(() => opciones.value.maestras.filter(m => m.rol !== 'AGRUPADORA').map(m => ({
  id: m.id, codigo: m.codigo, etiqueta: [m.codigo, m.agrupadora, m.nombre].filter(Boolean).join(' · '),
})))
const cuentasParaFormulario = computed(() => {
  if (form.modo === 'SUBCUENTA') {
    return cuentasFormulario.value.filter(c => !c.tipo_id).map(c => ({
      id: c.id, codigo: c.codigo, etiqueta: c.codigo + ' · ' + c.maestra, existente: c,
    }))
  }
  return maestrasVinculables.value.map(m => ({
    ...m,
    existente: cuentasFormulario.value.find(c => c.maestra_id === m.id),
  }))
})
const cuentaElegida = computed(() => cuentasParaFormulario.value.find(c => c.id === form.cuenta))
const mensajeVinculo = computed(() => {
  const cuenta = cuentaElegida.value
  if (!cuenta) return ''
  if (cuenta.existente?.tipo_id) return 'La subcuenta ya está vinculada a «' + cuenta.existente.tipo_nombre + '».'
  if (cuenta.existente) return 'Se vinculará la subcuenta existente ' + cuenta.existente.codigo + '.'
  return 'Tilk creará la subcuenta de esta sucursal bajo ' + cuenta.codigo + ' al guardar.'
})
const formValido = computed(() => !!form.nombre.trim() &&
  (accion.value !== 'maestra' || agrupadorasDelGrupo.value.some(a => a.id === form.agrupadora)) && (accion.value !== 'tipo' ||
  (!!form.sucursal && !!cuentaElegida.value && !cuentaElegida.value.existente?.tipo_id &&
    !cargandoFormulario.value && !errorCuentasFormulario.value)))

function mensaje(causa: unknown, alternativa: string) {
  const msg = (causa as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
  return Array.isArray(msg) ? msg.join('. ') : msg || alternativa
}

async function consultarCuentas(formulario = false) {
  const consulta = formulario ? ++consultaFormulario : ++consultaLista
  const id = formulario ? form.sucursal : sucursalFiltro.value
  const resultado = formulario ? cuentasFormulario : cuentas
  const cargandoLocal = formulario ? cargandoFormulario : cargandoCuentas
  const errorLocal = formulario ? errorCuentasFormulario : errorCuentas
  const vigente = () => consulta === (formulario ? consultaFormulario : consultaLista)
  resultado.value = []
  errorLocal.value = ''
  cargandoLocal.value = !!id
  if (!id) return
  try {
    const { data } = await $api2.get<Cuenta[]>(ruta + '/sucursales/' + id + '/cuentas')
    if (vigente()) resultado.value = data
  } catch (causa) {
    if (vigente()) errorLocal.value = mensaje(causa, 'No se pudieron consultar las subcuentas.')
  } finally {
    if (vigente()) cargandoLocal.value = false
  }
}

async function cargar() {
  if (cargando.value) return
  cargando.value = true
  error.value = ''
  try {
    const [listado, datos] = await Promise.all([
      $api2.get<Tipo[]>(ruta),
      $api2.get<typeof opciones.value>(ruta + '/opciones'),
    ])
    tipos.value = listado.data
    opciones.value = datos.data
    listo.value = true
    if (vista.value === 'cuentas') await consultarCuentas()
  } catch (causa) {
    error.value = mensaje(causa, 'No se pudo cargar el módulo de gastos.')
  } finally {
    cargando.value = false
  }
}

function abrir(siguiente: Accion, registro?: Tipo | Maestra | Subcuenta) {
  accion.value = siguiente
  errorFormulario.value = ''
  tipoSinCuenta.value = !!registro && 'cuenta_codigo' in registro && !registro.cuenta_codigo
  contextoEdicion.value = registro && ('cuenta_codigo' in registro
    ? registro.sucursal + ' · ' + (registro.cuenta_codigo || 'Sin cuenta contable') : 'grupo_nombre' in registro ? registro.codigo + ' · ' + registro.grupo_nombre : registro.codigo) || ''
  Object.assign(form, {
    id: registro?.id ?? '', nombre: registro?.nombre ?? '', detalle: registro?.detalle ?? '',
    grupo: '6.1', agrupadora: null, sucursal: siguiente === 'tipo' ? sucursalFiltro.value : null,
    modo: 'MAESTRA', cuenta: null,
  })
  cuentasFormulario.value = []
  errorCuentasFormulario.value = ''
  dialogo.value = true
}

async function guardar() {
  if (!formValido.value || guardando.value) return
  guardando.value = true
  errorFormulario.value = ''
  const datos = { nombre: form.nombre.trim(), detalle: form.detalle.trim() || null }
  try {
    switch (accion.value) {
      case 'tipo':
        await $api2.post(ruta, { ...datos, sucursal_id: form.sucursal, cuenta_id: form.cuenta, modo: form.modo })
        vista.value = 'tipos'
        break
      case 'agrupadora':
      case 'maestra':
        await $api2.post(ruta + '/maestras', { ...datos, grupo: form.grupo,
          ...(accion.value === 'agrupadora' ? { agrupadora: true } : { agrupadora_id: form.agrupadora }) })
        vista.value = 'maestras'
        break
      case 'editarTipo':
        await $api2.patch(ruta + '/' + form.id, { ...datos,
          ...(tipoSinCuenta.value && form.cuenta ? { maestra_id: form.cuenta } : {}) })
        break
      case 'editarSubcuenta':
        await $api2.patch(ruta + '/subcuentas/' + form.id, datos)
        break
      case 'editarMaestra':
        await $api2.patch(ruta + '/maestras/' + form.id, datos)
        break
    }
    aviso.value = 'Se guardó «' + datos.nombre + '».'
    if (accion.value === 'tipo') sucursalFiltro.value = form.sucursal
    buscar.value = ''
    dialogo.value = false
    await cargar()
  } catch (causa) {
    errorFormulario.value = mensaje(causa, 'No se pudieron guardar los cambios.')
    if (accion.value === 'tipo') await consultarCuentas(true)
  } finally {
    guardando.value = false
  }
}

watch(() => form.grupo, () => { form.agrupadora = null })
watch([vista, sucursalFiltro], () => { if (vista.value === 'cuentas') void consultarCuentas() })
watch(() => [dialogo.value, form.sucursal], () => {
  if (dialogo.value && accion.value === 'tipo') void consultarCuentas(true)
  else consultaFormulario++
})
watch(() => [form.sucursal, form.modo], () => { form.cuenta = null })
onMounted(cargar)
</script>

<style scoped>
.gastos-heading, .gastos-acciones, .gastos-ficha, .gastos-dialogo-titulo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .65rem;
}
.gastos-heading, .gastos-ficha, .gastos-dialogo-titulo { justify-content: space-between; }
.gastos-heading { align-items: flex-start; }
.gastos-heading h1 { margin: 0; }
.gastos-card { border-color: rgba(var(--v-border-color), var(--v-border-opacity)); }
.gastos-tabs { border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.gastos-tabs :deep(.v-tab) { text-transform: none; letter-spacing: normal; }
.gastos-filtros {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: .65rem;
  padding: 1rem;
}
.gastos-lista { padding-block: 0; }
.gastos-lista :deep(.v-list-item) { padding-block: .7rem; }
.gastos-lista :deep(.v-list-item + .v-list-item) {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.gastos-lista :deep(.v-list-item.gastos-cuenta-hija) { padding-block: .35rem; padding-inline-start: 3rem; }
.gastos-lista :deep(.v-list-item.gastos-cuenta-sucursal) { padding-inline-start: 4.5rem; }
.gastos-cuenta-hija :deep(.v-list-item__prepend > .v-list-item__spacer) { width: 12px; }
.gastos-cuenta-hija .gastos-nombre { font-size: .9rem; }
.gastos-cuenta-hija .gastos-meta { font-size: .8rem; line-height: 1.3; }
.gastos-nombre { font-weight: 650; line-height: 1.3; overflow-wrap: anywhere; }
.gastos-meta { font-size: .85rem; color: rgba(var(--v-theme-on-surface), .7); overflow-wrap: anywhere; }
.gastos-vacio { padding: 1.5rem 1rem; text-align: center; }
.gastos-dialogo-titulo { flex-wrap: nowrap; white-space: normal; }
.gastos-dialogo-titulo h2 { font-size: 1.15rem; line-height: 1.3; }
.gastos-dialogo-acciones { justify-content: flex-end; padding: .75rem 1rem; }
@media (max-width: 550px) {
  .gastos-acciones { width: 100%; }
  .gastos-acciones :deep(.v-btn) { flex: 1 1 auto; }
}
</style>
