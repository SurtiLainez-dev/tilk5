<template>
  <section class="ctg-page gastos-page">
    <header class="ctg-page-heading gastos-heading">
      <h1>Tipos de Gastos</h1>
      <div class="gastos-acciones">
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
              <div class="gastos-meta">{{ tipo.sucursal }} · {{ tipo.cuenta_codigo }} · {{ tipo.maestra }}</div>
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
                  <div class="gastos-nombre">{{ cuenta.codigo }} · {{ cuenta.maestra }}</div>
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
            <v-list-item v-for="maestra in maestrasFiltradas" :key="maestra.id" link @click="abrir('editarMaestra', maestra)">
              <template #prepend><v-icon icon="mdi-folder-outline" color="primary" /></template>
              <div class="gastos-nombre">{{ maestra.codigo }} · {{ maestra.nombre }}</div>
              <div class="gastos-meta">{{ maestra.grupo_nombre }}</div>
              <div v-if="maestra.detalle" class="gastos-meta">{{ maestra.detalle }}</div>
              <template #append><v-icon icon="mdi-pencil-outline" size="19" /></template>
            </v-list-item>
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
              v-if="accion === 'maestra'" v-model="form.grupo" :items="grupos"
              item-title="nombre" item-value="id" label="Grupo contable" variant="outlined"
              hint="La cuenta maestra se crea en el catálogo. Puedes vincular sucursales después." persistent-hint
            />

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
            <p v-if="contextoEdicion" class="gastos-meta">{{ contextoEdicion }}</p>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="gastos-dialogo-acciones">
          <v-btn variant="text" :disabled="guardando" @click="dialogo = false">Cancelar</v-btn>
          <v-btn type="submit" form="form-tipo-gasto" color="primary" variant="flat" :loading="guardando" :disabled="!formValido">
            {{ accion === 'tipo' || accion === 'maestra' ? 'Crear' : 'Guardar cambios' }}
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
type Maestra = Opcion & { codigo: string; detalle: string | null; grupo_nombre: string }
type Cuenta = Opcion & { codigo: string; maestra_id: string; maestra: string; tipo_id: string | null; tipo_nombre: string | null }
type Tipo = Opcion & { detalle: string | null; sucursal_id: string; sucursal: string; cuenta_codigo: string; maestra: string }
type Accion = 'tipo' | 'maestra' | 'editarTipo' | 'editarMaestra'
type Modo = 'SUBCUENTA' | 'MAESTRA'

const { $api2 } = useNuxtApp()
const ruta = '/contabilidad/tipos-gastos'
const opciones = ref<{ sucursales: Opcion[]; maestras: Maestra[] }>({ sucursales: [], maestras: [] })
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
  tipo: 'Nuevo tipo de gasto', maestra: 'Nueva cuenta maestra',
  editarTipo: 'Editar tipo de gasto', editarMaestra: 'Editar cuenta maestra',
}
const accion = ref<Accion>('tipo')
const form = reactive({ id: '', nombre: '', detalle: '', grupo: '6.1', sucursal: null as string | null,
  modo: 'SUBCUENTA' as Modo, cuenta: null as string | null })
const contextoEdicion = ref('')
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
  coincide(tipo.nombre, tipo.cuenta_codigo, tipo.maestra, tipo.detalle)))
const maestrasFiltradas = computed(() => opciones.value.maestras.filter(m =>
  coincide(m.nombre, m.codigo, m.detalle)))
const cuentasFiltradas = computed(() => cuentas.value.filter(cuenta =>
  (estado.value === 'todas' || (estado.value === 'ocupadas' ? !!cuenta.tipo_id : !cuenta.tipo_id)) &&
  coincide(cuenta.codigo, cuenta.maestra, cuenta.tipo_nombre)))

const cuentasParaFormulario = computed(() => {
  if (form.modo === 'SUBCUENTA') {
    return cuentasFormulario.value.filter(c => !c.tipo_id).map(c => ({
      id: c.id, codigo: c.codigo, etiqueta: c.codigo + ' · ' + c.maestra, existente: c,
    }))
  }
  return opciones.value.maestras.map(m => ({
    id: m.id, codigo: m.codigo, etiqueta: m.codigo + ' · ' + m.nombre,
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
const formValido = computed(() => !!form.nombre.trim() && (accion.value !== 'tipo' ||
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

function abrir(siguiente: Accion, registro?: Tipo | Maestra) {
  accion.value = siguiente
  errorFormulario.value = ''
  contextoEdicion.value = registro && ('cuenta_codigo' in registro
    ? registro.sucursal + ' · Cuenta ' + registro.cuenta_codigo : registro.codigo + ' · ' + registro.grupo_nombre) || ''
  Object.assign(form, {
    id: registro?.id ?? '', nombre: registro?.nombre ?? '', detalle: registro?.detalle ?? '',
    grupo: '6.1', sucursal: siguiente === 'tipo' ? sucursalFiltro.value : null,
    modo: 'SUBCUENTA', cuenta: null,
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
      case 'maestra':
        await $api2.post(ruta + '/maestras', { ...datos, grupo: form.grupo })
        vista.value = 'maestras'
        break
      case 'editarTipo':
        await $api2.patch(ruta + '/' + form.id, datos)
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
