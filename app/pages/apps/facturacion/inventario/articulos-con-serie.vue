<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

type Opcion = { id: string; nombre: string }
type Articulo = {
  id: string
  articulo: string
  codigo: string
  marca: string | null
  modelo: string | null
  estado: string | null
  sucursal: string | null
  serie_sistema: string
  serie_fabricante: string | null
  color: string | null
  creado: string | null
  actualizado?: string
  vendido: number
  es_motocicleta: number
  moto_chasis: string | null
  precio_inicial?: string | number | null
  precio_actual?: string | number | null
}
type Detalle = {
  articulo: Articulo
  motocicletas: { id: string; chasis: string; motor: string; placa: string | null; anio: string; cilindraje: string; color: string }[]
  ventas: { id: string; codigo: string; slug: string | null; sucursal: string | null; fecha: string | null }[]
}

const { $api2 } = useNuxtApp()
const base = '/facturacion/inventario/series'
const opciones = ref<{ sucursales: Opcion[]; marcas: Opcion[]; estados: Opcion[] }>({ sucursales: [], marcas: [], estados: [] })
const buscar = ref('')
const busquedaAplicada = ref('')
const sucursal = ref<string | null>(null)
const estado = ref<string | null>(null)
const marca = ref<string | null>(null)
const pagina = ref(1)
const limite = ref(20)
const total = ref(0)
const filas = ref<Articulo[]>([])
const paginas = computed(() => Math.max(1, Math.ceil(total.value / limite.value)))
const cargando = ref(true)
const errorLista = ref('')
const errorFiltros = ref('')
let solicitudLista = 0

const abierto = ref(false)
const actual = ref<Detalle | null>(null)
const cargandoDetalle = ref(false)
const errorDetalle = ref('')
const guardando = ref(false)
const editando = ref(false)
const serie = ref('')
const aviso = ref('')
let solicitudDetalle = 0
const formatoPrecio = new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' })

function mensaje(error: unknown, respaldo: string) {
  const texto = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  return typeof texto === 'string' ? texto : respaldo
}

async function cargar() {
  const solicitud = ++solicitudLista
  cargando.value = true
  errorLista.value = ''
  try {
    const { data } = await $api2.get<{ data: Articulo[]; total: number }>(base, {
      params: { buscar: busquedaAplicada.value, sucursal: sucursal.value, estado: estado.value, marca: marca.value, pagina: pagina.value, limite: limite.value },
    })
    if (solicitud !== solicitudLista) return
    total.value = data.total
    if (pagina.value > paginas.value) {
      pagina.value = paginas.value
      return
    }
    filas.value = data.data
  } catch (error) {
    if (solicitud === solicitudLista) errorLista.value = mensaje(error, 'No se pudo cargar el inventario.')
  } finally {
    if (solicitud === solicitudLista) cargando.value = false
  }
}

function limpiar() {
  buscar.value = ''
  busquedaAplicada.value = ''
  sucursal.value = estado.value = marca.value = null
  pagina.value = 1
}

watch([busquedaAplicada, sucursal, estado, marca, limite], () => {
  if (pagina.value === 1) void cargar()
  else pagina.value = 1
})
watch(pagina, cargar)

async function cargarFiltros() {
  errorFiltros.value = ''
  try {
    opciones.value = (await $api2.get<typeof opciones.value>(base + '/filtros')).data
  } catch (error) {
    errorFiltros.value = mensaje(error, 'No se pudieron cargar las opciones de filtro.')
  }
}

onMounted(() => {
  void cargar()
  void cargarFiltros()
})

async function abrir(id: string) {
  const solicitud = ++solicitudDetalle
  abierto.value = true
  actual.value = null
  cargandoDetalle.value = true
  editando.value = false
  aviso.value = errorDetalle.value = ''
  try {
    const { data } = await $api2.get<Detalle>(base + '/' + id)
    if (solicitud !== solicitudDetalle || !abierto.value) return
    actual.value = data
    serie.value = data.articulo.serie_fabricante ?? ''
  } catch (error) {
    if (solicitud === solicitudDetalle) errorDetalle.value = mensaje(error, 'No se pudo cargar el detalle.')
  } finally {
    if (solicitud === solicitudDetalle) cargandoDetalle.value = false
  }
}

async function guardarSerie() {
  const articulo = actual.value?.articulo
  if (!articulo || guardando.value || !serie.value.trim()) return
  guardando.value = true
  aviso.value = errorDetalle.value = ''
  try {
    await $api2.patch(base + '/' + articulo.id + '/serie-fabricante', {
      serie_fabricante: serie.value,
      serie_anterior: articulo.serie_fabricante,
    })
    await abrir(articulo.id)
    if (actual.value?.articulo.id === articulo.id) {
      aviso.value = 'Serie de fabricante actualizada.'
    }
    void cargar()
  } catch (error) {
    errorDetalle.value = mensaje(error, 'No se pudo guardar la serie.')
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <main class="inventario-series">
    <NuxtLink to="/apps/facturacion" class="volver">
      <v-icon icon="mdi-arrow-left" size="18" /> Facturación
    </NuxtLink>
    <header class="encabezado">
      <span class="icono-portada"><v-icon icon="mdi-barcode-scan" size="28" /></span>
      <div>
        <h1>Artículos con serie</h1>
        <p>Consulta cada unidad, su última sucursal y las ventas vinculadas.</p>
      </div>
    </header>

    <v-card flat class="panel filtros">
      <form class="busqueda" @submit.prevent="busquedaAplicada = buscar?.trim() || ''">
        <v-text-field v-model="buscar" label="Buscar artículos" placeholder="Serie, marca, modelo, código, chasis o motor"
          prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details />
        <v-btn type="submit" color="primary" variant="flat" :loading="cargando">Buscar</v-btn>
      </form>
      <v-alert v-if="errorFiltros" density="compact" type="warning" variant="tonal" class="mb-3">
        {{ errorFiltros }}
        <v-btn size="small" variant="text" @click="cargarFiltros">Reintentar</v-btn>
      </v-alert>
      <div class="selectores">
        <v-autocomplete v-model="sucursal" :items="opciones.sucursales" item-title="nombre" item-value="id" label="Sucursal" clearable hide-details density="comfortable" variant="outlined" />
        <v-autocomplete v-model="estado" :items="opciones.estados" item-title="nombre" item-value="id" label="Estado" clearable hide-details density="comfortable" variant="outlined" />
        <v-autocomplete v-model="marca" :items="opciones.marcas" item-title="nombre" item-value="id" label="Marca" clearable hide-details density="comfortable" variant="outlined" />
        <v-btn variant="text" prepend-icon="mdi-filter-remove-outline" @click="limpiar">Limpiar</v-btn>
      </div>
    </v-card>

    <div class="resultados">
      <h2>{{ total.toLocaleString('es-HN') }} {{ total === 1 ? 'artículo' : 'artículos' }}</h2>
      <v-select v-model="limite" :items="[10, 20, 50]" label="Por página" variant="outlined" density="compact" hide-details class="limite" />
    </div>
    <v-progress-linear v-if="cargando" indeterminate color="primary" rounded aria-label="Cargando artículos" />
    <v-alert v-else-if="errorLista" type="error" variant="tonal">{{ errorLista }}
      <v-btn variant="text" @click="cargar">Reintentar</v-btn>
    </v-alert>
    <v-card v-else-if="!filas.length" flat class="panel vacio">
      <v-icon icon="mdi-package-variant" size="34" />
      <h2>No se encontraron artículos</h2>
      <v-btn variant="text" color="primary" @click="limpiar">Limpiar filtros</v-btn>
    </v-card>
    <v-list v-else bg-color="transparent" class="articulos">
      <v-card v-for="item in filas" :key="item.id" flat class="panel">
        <v-list-item :aria-label="'Ver detalle de ' + item.articulo + ', serie ' + item.serie_sistema" class="articulo" @click="abrir(item.id)">
          <template #prepend>
            <span class="icono-unidad"><v-icon :icon="item.es_motocicleta ? 'mdi-motorbike' : 'mdi-package-variant-closed'" /></span>
          </template>
          <div class="unidad">
            <div>
              <h3>{{ item.articulo }}</h3>
              <p>{{ [item.marca, item.modelo, item.codigo].filter(Boolean).join(' · ') }}</p>
              <p v-if="item.moto_chasis">Chasis {{ item.moto_chasis }}</p>
            </div>
            <div class="unidad-datos">
              <dl>
                <div><dt>Serie del fabricante</dt><dd>{{ item.serie_fabricante || 'Sin registrar' }}</dd></div>
                <div><dt>Serie del sistema</dt><dd>{{ item.serie_sistema }}</dd></div>
                <div><dt>Última sucursal</dt><dd>{{ item.sucursal || 'Sin registrar' }}</dd></div>
                <div><dt>Fecha de registro</dt><dd>{{ item.creado || 'Sin registrar' }}</dd></div>
              </dl>
              <div class="etiquetas">
                <v-chip size="small" variant="tonal" :color="item.vendido ? 'success' : 'primary'">{{ item.estado || (item.vendido ? 'Vendido' : 'Sin estado') }}</v-chip>
                <v-chip v-if="item.es_motocicleta" size="small" variant="outlined">Motocicleta</v-chip>
              </div>
            </div>
          </div>
          <template #append><v-icon icon="mdi-chevron-right" color="medium-emphasis" /></template>
        </v-list-item>
      </v-card>
    </v-list>
    <v-pagination v-if="paginas > 1 && !errorLista" v-model="pagina" :length="paginas" :total-visible="4" density="compact" rounded="lg" class="mt-4" />

    <v-dialog v-model="abierto" :persistent="guardando" scrollable content-class="inventario-series-drawer"
      transition="slide-x-reverse-transition" width="min(100%, 620px)" aria-label="Detalle del artículo">
      <v-card rounded="0">
        <v-card-title class="drawer-titulo">
          <div><span>Detalle de la unidad</span><h2>{{ actual?.articulo.articulo || 'Artículo con serie' }}</h2></div>
          <v-btn icon="mdi-close" aria-label="Cerrar detalle" variant="text" :disabled="guardando" @click="abierto = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="drawer-cuerpo">
          <v-progress-linear v-if="cargandoDetalle" indeterminate color="primary" aria-label="Cargando detalle" />
          <v-alert v-if="errorDetalle" type="error" variant="tonal" density="compact" class="mb-3">{{ errorDetalle }}</v-alert>
          <v-alert v-if="aviso" type="success" variant="tonal" density="compact" class="mb-3">{{ aviso }}</v-alert>
          <template v-if="actual">
            <section class="bloque">
              <div class="bloque-titulo">
                <h3>Identificación y estado</h3>
                <v-chip size="small" variant="tonal" :color="actual.articulo.vendido ? 'success' : 'primary'">
                  {{ actual.articulo.vendido ? 'Vendido' : 'Sin venta actual' }}
                </v-chip>
              </div>
              <dl>
                <div><dt>Marca y modelo</dt><dd>{{ [actual.articulo.marca, actual.articulo.modelo].filter(Boolean).join(' · ') || 'Sin registrar' }}</dd></div>
                <div><dt>Código de artículo</dt><dd>{{ actual.articulo.codigo }}</dd></div>
                <div><dt>Serie del sistema</dt><dd>{{ actual.articulo.serie_sistema }}</dd></div>
                <div><dt>Estado</dt><dd>{{ actual.articulo.estado || 'Sin registrar' }}</dd></div>
                <div><dt>Última sucursal</dt><dd>{{ actual.articulo.sucursal || 'Sin registrar' }}</dd></div>
                <div><dt>Fecha de registro</dt><dd>{{ actual.articulo.creado || 'Sin registrar' }}</dd></div>
                <div><dt>Última actualización</dt><dd>{{ actual.articulo.actualizado || 'Sin registrar' }}</dd></div>
                <div><dt>Color</dt><dd>{{ actual.articulo.color || 'Sin registrar' }}</dd></div>
                <div v-if="actual.articulo.precio_inicial != null"><dt>Precio inicial</dt><dd>{{ formatoPrecio.format(Number(actual.articulo.precio_inicial)) }}</dd></div>
                <div v-if="actual.articulo.precio_actual != null"><dt>Precio actual</dt><dd>{{ formatoPrecio.format(Number(actual.articulo.precio_actual)) }}</dd></div>
              </dl>
              <div class="serie-edicion">
                <div><span>Serie del fabricante</span><strong>{{ actual.articulo.serie_fabricante || 'Sin registrar' }}</strong></div>
                <v-btn v-if="!editando" color="primary" prepend-icon="mdi-pencil-outline" variant="tonal" @click="editando = true">Corregir serie</v-btn>
              </div>
              <form v-if="editando" class="mt-3" @submit.prevent="guardarSerie">
                <v-text-field v-model="serie" label="Nueva serie del fabricante" maxlength="100" variant="outlined" density="comfortable" :disabled="guardando" />
                <div class="d-flex flex-wrap ga-2">
                  <v-btn color="primary" type="submit" :loading="guardando" :disabled="!serie.trim() || serie.trim() === actual.articulo.serie_fabricante">Guardar serie</v-btn>
                  <v-btn variant="text" :disabled="guardando" @click="editando = false; serie = actual.articulo.serie_fabricante ?? ''">Cancelar</v-btn>
                </div>
              </form>
            </section>

            <section v-if="actual.articulo.es_motocicleta" class="bloque">
              <h3><v-icon icon="mdi-motorbike" size="20" /> Motocicleta vinculada</h3>
              <p v-if="!actual.motocicletas.length">La unidad figura como motocicleta y está pendiente de vinculación.</p>
              <dl v-for="moto in actual.motocicletas" :key="moto.id" class="moto">
                <div><dt>Chasis</dt><dd>{{ moto.chasis }}</dd></div>
                <div><dt>Motor</dt><dd>{{ moto.motor }}</dd></div>
                <div><dt>Placa</dt><dd>{{ moto.placa || 'Sin registrar' }}</dd></div>
                <div><dt>Año, cilindraje y color</dt><dd>{{ [moto.anio, moto.cilindraje, moto.color].filter(Boolean).join(' · ') }}</dd></div>
              </dl>
            </section>

            <section class="bloque">
              <div class="bloque-titulo"><h3>Ventas vinculadas</h3><v-chip size="small">{{ actual.ventas.length }}</v-chip></div>
              <p v-if="!actual.ventas.length">No hay ventas vinculadas a esta unidad.</p>
              <v-list v-else density="compact" lines="two" bg-color="transparent">
                <v-list-item v-for="venta in actual.ventas" :key="venta.id" prepend-icon="mdi-receipt-text-outline"
                  :title="venta.codigo" :subtitle="[venta.sucursal, venta.fecha].filter(Boolean).join(' · ')" />
              </v-list>
            </section>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </main>
</template>

<style scoped>
.inventario-series { --borde: rgba(var(--v-theme-on-surface), .13); max-width: 1280px; margin: auto; padding: clamp(12px, 4vw, 42px); }
.volver { display: inline-flex; gap: 6px; align-items: center; color: rgb(var(--v-theme-primary)); text-decoration: none; font-weight: 600; }
.encabezado { display: flex; gap: 14px; align-items: center; margin: 18px 0 24px; }
.encabezado h1 { font-size: clamp(1.45rem, 4vw, 2.15rem); line-height: 1.2; }
.encabezado p, .unidad p, .bloque p { color: rgba(var(--v-theme-on-surface), .70); margin-top: 5px; }
.icono-portada, .icono-unidad { flex: none; display: grid; place-items: center; border-radius: 12px; background: rgba(var(--v-theme-primary), .11); color: rgb(var(--v-theme-primary)); }
.icono-portada { width: 54px; height: 54px; }
.icono-unidad { width: 40px; height: 40px; margin-right: 14px; }
.panel { border: 1px solid var(--borde); border-radius: 14px; }
.filtros { padding: clamp(12px, 2vw, 20px); }
.busqueda, .selectores { display: grid; gap: 10px; align-items: center; }
.busqueda { grid-template-columns: minmax(0, 1fr) auto; margin-bottom: 12px; }
.selectores { grid-template-columns: repeat(3, minmax(0, 1fr)) auto; }
.resultados, .bloque-titulo, .serie-edicion, .drawer-titulo { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.resultados { margin: 20px 0 8px; }
.resultados h2, .vacio h2 { font-size: 1rem; }
.limite { flex: 0 0 110px; }
.articulos { display: grid; gap: 10px; }
.articulo { padding: 14px; }
.unidad h3 { font-size: 1rem; overflow-wrap: anywhere; }
.unidad p { font-size: .83rem; }
.unidad-datos { display: flex; align-items: end; justify-content: space-between; gap: 12px; margin-top: 10px; }
dl { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 18px; }
.unidad-datos dl { flex: 1; grid-template-columns: repeat(4, minmax(0, 1fr)); }
dt, .serie-edicion span, .drawer-titulo span { font-size: .75rem; color: rgba(var(--v-theme-on-surface), .70); }
dd { margin: 2px 0 0; font-size: .85rem; font-weight: 600; overflow-wrap: anywhere; }
.etiquetas { display: flex; flex-wrap: wrap; gap: 6px; }
.vacio { padding: 28px; text-align: center; }
.drawer-titulo { white-space: normal; line-height: 1.25; }
.drawer-titulo h2 { font-size: 1.2rem; overflow-wrap: anywhere; }
.drawer-cuerpo { display: grid; gap: 14px; align-content: start; }
.bloque { border: 1px solid rgba(var(--v-theme-on-surface), .13); border-radius: 12px; padding: 14px; }
.bloque h3 { font-size: 1rem; }
.bloque dl { margin-top: 12px; }
.moto + .moto { padding-top: 10px; border-top: 1px solid rgba(var(--v-theme-on-surface), .13); }
.serie-edicion { margin-top: 14px; padding: 10px; border-radius: 8px; background: rgba(var(--v-theme-primary), .08); flex-wrap: wrap; }
.serie-edicion strong { display: block; overflow-wrap: anywhere; }
.inventario-series :deep(.v-btn), .bloque :deep(.v-btn) { text-transform: none; letter-spacing: normal; }
:global(.v-dialog > .v-overlay__content.inventario-series-drawer) { right: 0; top: 0; bottom: 0; max-width: 100%; max-height: 100%; margin: 0; }
:global(.v-dialog > .v-overlay__content.inventario-series-drawer > .v-card) { height: 100%; max-height: 100%; }
@media (max-width: 900px) {
  .unidad-datos { display: grid; }
  .unidad-datos dl { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .selectores { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .icono-portada { width: 42px; height: 42px; }
  .icono-unidad { display: none; }
  .articulo { padding: 11px; }
  .drawer-cuerpo { padding: 12px; }
}
@media (max-width: 360px) {
  .busqueda, .selectores { grid-template-columns: minmax(0, 1fr); }
}
</style>
