<template>
  <div class="price-page">
    <!-- ENCABEZADO -->
    <header class="app-header no-print">
      <div class="heading">
        <span class="eyebrow">CONTABILIDAD / INVENTARIO</span>
        <h1>Lista de precios</h1>
        <span class="muted">
          Selecciona los planes para tu documento
        </span>
      </div>

      <div class="header-controls">
        <div class="stat">
          <strong>{{ articulos.length }}</strong>
          <small>Artículos</small>
        </div>

        <div class="stat">
          <strong>{{ totalPlanes }}</strong>
          <small>Planes activos</small>
        </div>

        <div class="stat stat-highlight">
          <strong>{{ seleccionados.length }}</strong>
          <small>Líneas</small>
        </div>

        <v-btn
            variant="tonal"
            color="error"
            prepend-icon="mdi-delete-outline"
            :disabled="!seleccionados.length"
            @click="limpiarLista"
        >
          Limpiar
        </v-btn>

        <v-btn
            color="primary"
            prepend-icon="mdi-eye-outline"
            @click="vistaAbierta = true"
        >
          Vista previa
        </v-btn>

        <v-btn
            color="primary"
            variant="outlined"
            prepend-icon="mdi-printer-outline"
            :disabled="!seleccionados.length"
            @click="imprimir"
        >
          Imprimir
        </v-btn>
      </div>
    </header>

    <!-- BUSCADOR Y SELECCIÓN MASIVA -->
    <div class="filter-bar no-print">
      <v-text-field
          v-model="buscar"
          class="search-field"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar artículo, código, marca o modelo..."
      />

      <div class="filter-chips">
        <v-chip
            color="primary"
            variant="outlined"
            prepend-icon="mdi-view-grid-outline"
            @click="mostrarTodos"
        >
          Todos
        </v-chip>

        <v-chip
            v-for="filtro in opcionesFiltros"
            :key="filtro.id"
            :color="categoriaCompleta(filtro.id) ? 'success' : 'primary'"
            :variant="categoriaCompleta(filtro.id) ? 'flat' : 'outlined'"
            :prepend-icon="
            categoriaCompleta(filtro.id)
              ? 'mdi-check-all'
              : 'mdi-plus'
          "
            :disabled="!cantidadPlanesCategoria(filtro.id)"
            @click="alternarCategoria(filtro.id)"
        >
          {{ filtro.nombre }}
          <span class="ml-2">
            {{ cantidadSeleccionadaCategoria(filtro.id) }}
            /
            {{ cantidadPlanesCategoria(filtro.id) }}
          </span>
        </v-chip>
      </div>

      <v-btn
          class="reload-button"
          color="primary"
          variant="tonal"
          prepend-icon="mdi-refresh"
          :loading="cargando"
          :disabled="cargando"
          @click="cargarArticulos"
      >
        Recargar catálogo
      </v-btn>
    </div>

    <!-- CONTADORES -->
    <div class="results-label no-print">
      <strong>
        {{ articulosVisibles.length }}
        de {{ articulosFiltrados.length }} artículos mostrados
      </strong>

      <span>
        · {{ planesFiltrados }} planes disponibles
      </span>

      <span v-if="errorCarga" class="error-text">
        {{ errorCarga }}
      </span>
    </div>

    <!-- CARGANDO -->
    <div v-if="cargando" class="state-box no-print">
      <v-progress-circular
          indeterminate
          color="primary"
      />
      <p>Cargando artículos y planes activos...</p>
    </div>

    <!-- SIN RESULTADOS -->
    <div
        v-else-if="!articulosFiltrados.length"
        class="state-box no-print"
    >
      <v-icon
          icon="mdi-package-variant-closed"
          size="42"
      />
      <strong>Sin artículos para mostrar</strong>
      <p>Prueba otra búsqueda o actualiza el catálogo.</p>
    </div>

    <!-- CATÁLOGO -->
    <main v-else class="catalog no-print">
      <article
          v-for="articulo in articulosVisibles"
          :key="articulo.codigo_sistema"
          class="article-card"
      >
        <!-- DATOS DEL ARTÍCULO -->
        <div class="article-header">
          <div class="photo">
            <img
                v-if="articulo.foto"
                :src="articulo.foto"
                :alt="articulo.nombre_articulo"
                loading="lazy"
                @error="marcarFotoFallida(articulo)"
            />

            <v-icon
                v-else
                icon="mdi-image-outline"
                size="30"
            />
          </div>

          <div class="article-details">
            <span class="item-label">ARTÍCULO</span>

            <h2>{{ articulo.nombre_articulo }}</h2>

            <div class="meta">
              <span>
                <b>Marca:</b> {{ articulo.marca || '—' }}
              </span>
              <span>
                <b>Modelo:</b> {{ articulo.modelo || '—' }}
              </span>
              <span>
                <b>Código:</b> {{ articulo.codigo_sistema }}
              </span>
            </div>
          </div>

          <div class="article-count">
            <div class="normal-price" v-if="articulo.precio_normal !== null">
              <small>Precio normal</small>
              <strong>L {{ money(articulo.precio_normal) }}</strong>
            </div>
            <v-chip
                color="primary"
                size="small"
                variant="tonal"
            >
              {{ articulo.planes.length }} planes
            </v-chip>

            <v-chip
                v-if="seleccionadosArticulo(articulo).length"
                color="success"
                size="small"
                variant="tonal"
            >
              {{ seleccionadosArticulo(articulo).length }} agregados
            </v-chip>
          </div>
        </div>

        <!-- DOS COLUMNAS -->
        <div class="article-columns">
          <!-- PLANES DISPONIBLES -->
          <section class="plans-section">
            <div class="section-heading">
              <v-icon
                  icon="mdi-format-list-bulleted"
                  size="17"
              />
              <strong>Planes activos</strong>
              <span>{{ articulo.planes.length }}</span>
            </div>

            <div class="plan-rows">
              <div
                  v-for="(plan, index) in articulo.planes"
                  :key="clavePlan(articulo, plan, index)"
                  class="plan-row"
                  :class="{
                  'already-selected': estaSeleccionado(
                    articulo,
                    plan,
                    index
                  )
                }"
              >
                <div class="plan-info">
                  <strong>{{ plan.nombre }}</strong>
                  <small>
                    {{ nombreCalculo(plan.tipo_calculo) }}
                    ·
                    {{ nombreVenta(plan.tipo_venta) }}
                  </small>
                </div>

                <div class="plan-figures">
                  <span>
                    <small>Precio normal</small>
                    <b>{{ articulo.precio_normal !== null ? `L ${money(articulo.precio_normal)}` : '—' }}</b>
                  </span>
                  <span>
                    <small>Precio</small>
                    <b>L {{ money(plan.precio_final) }}</b>
                  </span>

                  <span>
                    <small>Prima</small>
                    <b>L {{ money(plan.prima) }}</b>
                  </span>

                  <span>
                    <small>Cuota</small>
                    <b>L {{ money(plan.cuota) }}</b>
                  </span>

                  <span>
                    <small>Plazo</small>
                    <b>{{ plan.plazo_meses }} m.</b>
                  </span>
                </div>

                <v-btn
                    size="x-small"
                    :color="
                    estaSeleccionado(articulo, plan, index)
                      ? 'success'
                      : 'primary'
                  "
                    :variant="
                    estaSeleccionado(articulo, plan, index)
                      ? 'tonal'
                      : 'flat'
                  "
                    :prepend-icon="
                    estaSeleccionado(articulo, plan, index)
                      ? 'mdi-check'
                      : 'mdi-plus'
                  "
                    @click="
                    alternarPlanIndividual(
                      articulo,
                      plan,
                      index
                    )
                  "
                >
                  {{
                    estaSeleccionado(articulo, plan, index)
                        ? 'Agregado'
                        : 'Agregar'
                  }}
                </v-btn>
              </div>
            </div>
          </section>

          <!-- PLANES SELECCIONADOS -->
          <section class="selected-section">
            <div class="section-heading">
              <v-icon
                  icon="mdi-check-circle-outline"
                  size="17"
              />

              <strong>Planes seleccionados</strong>

              <span>
                {{ seleccionadosArticulo(articulo).length }}
              </span>
            </div>

            <div
                v-if="!seleccionadosArticulo(articulo).length"
                class="selected-empty"
            >
              Todavía no has agregado planes de este artículo.
            </div>

            <div v-else class="plan-rows">
              <div
                  v-for="item in seleccionadosArticulo(articulo)"
                  :key="item.key"
                  class="selected-row"
              >
                <div class="selected-text">
                  <strong>{{ item.nombre_plan }}</strong>
                  <small>
                    L {{ money(item.precio_final) }}
                    · {{ item.plazo_meses }} meses
                  </small>
                </div>

                <v-btn
                    icon="mdi-close"
                    color="error"
                    variant="text"
                    size="x-small"
                    title="Quitar plan"
                    @click="quitarPlanPorKey(item.key)"
                />
              </div>
            </div>
          </section>
        </div>
      </article>
    </main>

    <!-- SENTINELA DE CARGA AUTOMÁTICA -->
    <div
        v-if="!cargando && hayMasArticulos"
        ref="sentinela"
        class="load-sentinel no-print"
    >
      <v-progress-circular
          indeterminate
          size="22"
          width="2"
          color="primary"
      />

      <span>
        Cargando más artículos...
      </span>
    </div>

    <div
        v-else-if="!cargando && articulosVisibles.length"
        class="end-list no-print"
    >
      <v-icon icon="mdi-check-circle-outline" size="16" />
      Se mostraron todos los artículos disponibles.
    </div>

    <!-- PANEL LATERAL -->
    <div
        v-if="vistaAbierta"
        class="drawer-overlay no-print"
        @click.self="vistaAbierta = false"
    >
      <aside class="preview-drawer">
        <div class="drawer-header">
          <div>
            <strong>Vista previa del documento</strong>
            <small>
              {{ seleccionados.length }} líneas seleccionadas
              · Tamaño carta
            </small>
          </div>

          <div class="drawer-actions">
            <v-btn
                icon="mdi-printer-outline"
                variant="tonal"
                color="primary"
                :disabled="!seleccionados.length"
                @click="imprimir"
            />

            <v-btn
                icon="mdi-close"
                variant="text"
                @click="vistaAbierta = false"
            />
          </div>
        </div>

        <div class="drawer-content">
          <v-text-field
              v-model="titulo"
              density="compact"
              variant="outlined"
              hide-details
              label="Título del documento"
          />

          <!-- VISOR CON SCROLL INDEPENDIENTE -->
          <div class="document-scroll">
            <div class="paper-preview">
              <div class="print-header">
                <div>
                  <div class="print-company">
                    SURTIDORA LAÍNEZ
                  </div>

                  <h2>{{ titulo || 'Lista de precios' }}</h2>

                  <div class="print-subtitle">
                    Precios y planes de pago
                  </div>
                </div>

                <div class="print-date">
                  {{ fechaDocumento }}
                </div>
              </div>

              <div
                  v-if="!seleccionados.length"
                  class="document-empty"
              >
                Agrega planes para ver tu documento.
              </div>

              <table v-else class="price-table">
                <thead>
                <tr>
                  <th>#</th>
                  <th>Artículo / Plan</th>
                  <th>Precio normal</th>
                  <th>Precio final</th>
                  <th>Prima</th>
                  <th>Cuota</th>
                  <th>Plazo</th>
                </tr>
                </thead>

                <tbody>
                <tr
                    v-for="(item, index) in seleccionados"
                    :key="item.key"
                >
                  <td>{{ index + 1 }}</td>

                  <td>
                    <b>{{ item.nombre_articulo }}</b>

                    <small>
                      {{ item.marca }}
                      · {{ item.modelo }}
                      · {{ item.codigo_sistema }}
                    </small>

                    <small>{{ item.nombre_plan }}</small>
                  </td>

                  <td>{{ item.precio_normal !== null ? `L ${money(item.precio_normal)}` : '—' }}</td>
                  <td>L {{ money(item.precio_final) }}</td>
                  <td>L {{ money(item.prima) }}</td>
                  <td>L {{ money(item.cuota) }}</td>
                  <td>{{ item.plazo_meses }} m.</td>
                </tr>
                </tbody>
              </table>

              <div
                  v-if="!editorVacio"
                  class="document-notes"
                  v-html="contenidoEditor"
              />

              <div
                  v-if="seleccionados.length"
                  class="document-footer"
              >
              <span>
                Documento informativo de precios y planes de pago
              </span>

                <span>{{ seleccionados.length }} líneas</span>
              </div>
            </div>

          </div>

          <!-- EDITOR FIJO DEBAJO DEL VISOR -->
          <div class="editor-card">
            <div class="editor-heading">
              <v-icon icon="mdi-text-box-edit-outline" />
              <strong>Comentarios y condiciones</strong>
            </div>

            <div class="editor-toolbar" role="toolbar" aria-label="Herramientas de formato">
              <v-btn
                  v-for="action in editorActions"
                  :key="action.name"
                  size="small"
                  density="comfortable"
                  :color="editorActivo(action.name) ? 'primary' : undefined"
                  :variant="editorActivo(action.name) ? 'tonal' : 'text'"
                  :title="action.label"
                  :aria-label="action.label"
                  :disabled="!editor"
                  class="editor-tool-btn"
                  @mousedown.prevent
                  @click="aplicarEditor(action.name)"
              >
                <v-icon :icon="action.icon" size="20" />
              </v-btn>
            </div>

            <EditorContent
                v-if="editor"
                :editor="editor"
                class="editor-area"
            />
          </div>
        </div>
      </aside>
    </div>

    <!-- DOCUMENTO PARA IMPRESIÓN -->
    <div
        id="documento-lista-precios"
        class="print-only"
    >
      <div class="print-header">
        <div>
          <div class="print-company">
            SURTIDORA LAÍNEZ
          </div>

          <h2>{{ titulo || 'Lista de precios' }}</h2>

          <div class="print-subtitle">
            Precios y planes de pago
          </div>
        </div>

        <div class="print-date">
          {{ fechaDocumento }}
        </div>
      </div>

      <table class="price-table">
        <thead>
        <tr>
          <th>#</th>
          <th>Artículo / Plan</th>
          <th>Precio normal</th>
          <th>Precio final</th>
          <th>Prima</th>
          <th>Cuota</th>
          <th>Plazo</th>
        </tr>
        </thead>

        <tbody>
        <tr
            v-for="(item, index) in seleccionados"
            :key="item.key"
        >
          <td>{{ index + 1 }}</td>

          <td>
            <b>{{ item.nombre_articulo }}</b>

            <small>
              {{ item.marca }}
              · {{ item.modelo }}
              · {{ item.codigo_sistema }}
            </small>

            <small>{{ item.nombre_plan }}</small>
          </td>

          <td>{{ item.precio_normal !== null ? `L ${money(item.precio_normal)}` : '—' }}</td>
          <td>L {{ money(item.precio_final) }}</td>
          <td>L {{ money(item.prima) }}</td>
          <td>L {{ money(item.cuota) }}</td>
          <td>{{ item.plazo_meses }} m.</td>
        </tr>
        </tbody>
      </table>

      <div
          v-if="!editorVacio"
          class="document-notes"
          v-html="contenidoEditor"
      />

      <div class="document-footer">
        <span>
          Documento informativo de precios y planes de pago
        </span>

        <span>{{ seleccionados.length }} líneas</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onMounted,
  onBeforeUnmount,
  ref,
  shallowRef,
  nextTick,
  watch
} from 'vue'

import {
  Editor,
  EditorContent
} from '@tiptap/vue-3'

import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'

import { useInventarioStore } from '~/store/inventario.store'

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

interface PlanPrecio {
  key?: string
  nombre: string
  tipo_venta: string
  tipo_calculo: string
  precio_final: number
  plazo_meses: number
  cuota: number
  prima: number
}

interface ArticuloPrecio {
  foto: string | null
  precio_normal: number | null
  nombre_articulo: string
  modelo: string | null
  codigo_sistema: string
  marca: string | null
  planes: PlanPrecio[]
}

interface ItemSeleccionado {
  key: string
  codigo_sistema: string
  nombre_articulo: string
  modelo: string | null
  marca: string | null
  nombre_plan: string
  tipo_venta: string
  tipo_calculo: string
  precio_final: number
  plazo_meses: number
  cuota: number
  prima: number
  precio_normal: number | null
}

type Filtro =
    | 'PRECIO_CONTADO'
    | 'FINANCIAMIENTO'
    | 'CONTADO_PAGOS'
    | 'CUOTA_NIVELADA'

// --------------------------------------------------
// STORE Y ESTADO
// --------------------------------------------------

const inventarioStore = useInventarioStore()

const articulos = ref<ArticuloPrecio[]>([])
const seleccionados = ref<ItemSeleccionado[]>([])

const buscar = ref('')
const cargando = ref(false)
const errorCarga = ref('')

const vistaAbierta = ref(false)

// --------------------------------------------------
// PAGINACIÓN VISUAL
// --------------------------------------------------

const TAMANO_LOTE = 50

const limiteVisible = ref(TAMANO_LOTE)

const sentinela = ref<HTMLElement | null>(null)

let observer: IntersectionObserver | null = null

// --------------------------------------------------
// CATEGORÍAS
// --------------------------------------------------

const opcionesFiltros: {
  id: Filtro
  nombre: string
  tipos: string[]
}[] = [
  {
    id: 'PRECIO_CONTADO',
    nombre: 'Precio contado',
    tipos: [
      'FIJO',
      'PROMOCION_CONTADO'
    ]
  },
  {
    id: 'FINANCIAMIENTO',
    nombre: 'Financiamiento',
    tipos: [
      'INTERES_SIMPLE',
      'INTERES_COMPUESTO'
    ]
  },
  {
    id: 'CONTADO_PAGOS',
    nombre: 'Contado a pagos',
    tipos: [
      'PORCENTAJE_CONTADO',
      'SIN_INTERES'
    ]
  },
  {
    id: 'CUOTA_NIVELADA',
    nombre: 'Cuota nivelada',
    tipos: [
      'CUOTA_NIVELADA'
    ]
  }
]

// --------------------------------------------------
// CARGA DE DATOS
// --------------------------------------------------

async function cargarArticulos() {
  if (cargando.value) return

  cargando.value = true
  errorCarga.value = ''

  try {
    const respuesta =
        await inventarioStore.getPlanesActivosArticulos()

    if (respuesta?.ok === false) {
      throw new Error(
          respuesta.message || 'Error del servidor'
      )
    }


    articulos.value = Array.isArray(respuesta?.articulos)
        ? respuesta.articulos.map((articulo: any) => ({
          foto: articulo.foto || null,

          precio_normal:
              articulo.precio_normal !== null &&
              articulo.precio_normal !== undefined
                  ? Number(articulo.precio_normal)
                  : null,

          nombre_articulo: articulo.nombre_articulo,
          modelo: articulo.modelo,
          codigo_sistema: articulo.codigo_sistema,
          marca: articulo.marca,

          planes: Array.isArray(articulo.planes)
              ? articulo.planes
              : []
        }))
        : []


    limiteVisible.value = TAMANO_LOTE

    // Conserva solo selecciones que aún existen
    // en la respuesta actual del servidor.
    const clavesValidas = new Set<string>()

    for (const articulo of articulos.value) {
      articulo.planes.forEach((plan, index) => {
        clavesValidas.add(
            clavePlan(articulo, plan, index)
        )
      })
    }

    const seleccionAnterior = new Set(seleccionados.value.map(item => item.key))
    seleccionados.value = []
    for (const articulo of articulos.value) {
      articulo.planes.forEach((plan, index) => {
        if (seleccionAnterior.has(clavePlan(articulo, plan, index))) {
          agregarPlan(articulo, plan, index)
        }
      })
    }

    await nextTick()
    configurarObserver()

  } catch (error: any) {
    errorCarga.value =
        error?.response?.data?.message ||
        error?.message ||
        'No fue posible cargar los artículos.'

    console.error(
        'Error cargando artículos:',
        error
    )
  } finally {
    cargando.value = false
    await nextTick()
    configurarObserver()
  }
}

// --------------------------------------------------
// BÚSQUEDA LOCAL
// --------------------------------------------------

const articulosFiltrados = computed(() => {
  const texto = buscar.value.trim().toLowerCase()

  return articulos.value.filter(articulo => {
    if (!articulo.planes.length) return false

    if (!texto) return true

    const campos = [
      articulo.nombre_articulo,
      articulo.codigo_sistema,
      articulo.modelo,
      articulo.marca
    ]

    return campos.some(campo =>
        String(campo || '')
            .toLowerCase()
            .includes(texto)
    )
  })
})

const totalPlanes = computed(() =>
    articulos.value.reduce(
        (total, articulo) =>
            total + articulo.planes.length,
        0
    )
)

const planesFiltrados = computed(() =>
    articulosFiltrados.value.reduce(
        (total, articulo) =>
            total + articulo.planes.length,
        0
    )
)

// --------------------------------------------------
// MOSTRAR 50 ARTÍCULOS POR LOTE
// --------------------------------------------------

const articulosVisibles = computed(() =>
    articulosFiltrados.value.slice(
        0,
        limiteVisible.value
    )
)

const hayMasArticulos = computed(() =>
    limiteVisible.value <
    articulosFiltrados.value.length
)

function cargarSiguienteLote() {
  if (cargando.value) return
  if (!hayMasArticulos.value) return

  limiteVisible.value += TAMANO_LOTE
}

function configurarObserver() {
  observer?.disconnect()
  observer = null

  if (!import.meta.client) return
  if (!sentinela.value) return
  if (!hayMasArticulos.value) return

  observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          cargarSiguienteLote()
        }
      },
      {
        root: null,
        rootMargin: '350px 0px',
        threshold: 0
      }
  )

  observer.observe(sentinela.value)
}

// Reiniciar a 50 cuando cambia la búsqueda.
watch(buscar, async () => {
  limiteVisible.value = TAMANO_LOTE
  await nextTick()
  configurarObserver()
})

// Reconectar cuando se crea o elimina
// el elemento que detecta el final.
watch(
    [sentinela, hayMasArticulos],
    async () => {
      await nextTick()
      configurarObserver()
    },
    { flush: 'post' }
)

// --------------------------------------------------
// CLAVES DE PLANES
// --------------------------------------------------

function clavePlan(
    articulo: ArticuloPrecio,
    plan: PlanPrecio,
    index?: number
) {
  const posicion = index ??
      articulo.planes.indexOf(plan)

  return [
    articulo.codigo_sistema,
    plan.key ||
    [
      posicion,
      plan.nombre,
      plan.tipo_calculo,
      plan.tipo_venta,
      plan.precio_final,
      plan.plazo_meses,
      plan.cuota,
      plan.prima
    ].join('|')
  ].join('|')
}

function estaSeleccionado(
    articulo: ArticuloPrecio,
    plan: PlanPrecio,
    index?: number
) {
  const key = clavePlan(articulo, plan, index)

  return seleccionados.value.some(
      item => item.key === key
  )
}

function seleccionadosArticulo(
    articulo: ArticuloPrecio
) {
  return seleccionados.value.filter(
      item =>
          item.codigo_sistema ===
          articulo.codigo_sistema
  )
}

// --------------------------------------------------
// AGREGAR Y QUITAR PLANES
// --------------------------------------------------

function agregarPlan(
    articulo: ArticuloPrecio,
    plan: PlanPrecio,
    index?: number
) {
  const key = clavePlan(articulo, plan, index)

  if (
      seleccionados.value.some(
          item => item.key === key
      )
  ) {
    return
  }

  seleccionados.value.push({
    key,
    codigo_sistema: articulo.codigo_sistema,
    nombre_articulo: articulo.nombre_articulo,
    modelo: articulo.modelo,
    marca: articulo.marca,
    nombre_plan: plan.nombre,
    tipo_venta: plan.tipo_venta,
    tipo_calculo: plan.tipo_calculo,
    precio_final: Number(plan.precio_final || 0),
    plazo_meses: Number(plan.plazo_meses || 0),
    cuota: Number(plan.cuota || 0),
    prima: Number(plan.prima || 0),
    precio_normal: articulo.precio_normal
  })
}

function marcarFotoFallida(articulo: ArticuloPrecio) {
  articulo.foto = null
}

function quitarPlanPorKey(key: string) {
  seleccionados.value = seleccionados.value.filter(
      item => item.key !== key
  )
}

function alternarPlanIndividual(
    articulo: ArticuloPrecio,
    plan: PlanPrecio,
    index: number
) {
  const key = clavePlan(articulo, plan, index)

  if (estaSeleccionado(articulo, plan, index)) {
    quitarPlanPorKey(key)
  } else {
    agregarPlan(articulo, plan, index)
  }
}

// --------------------------------------------------
// SELECCIÓN MASIVA POR CATEGORÍA
// --------------------------------------------------

function planesDeCategoria(id: Filtro) {
  const filtro = opcionesFiltros.find(
      item => item.id === id
  )

  if (!filtro) return []

  const resultado: {
    articulo: ArticuloPrecio
    plan: PlanPrecio
    index: number
  }[] = []

  for (const articulo of articulos.value) {
    articulo.planes.forEach((plan, index) => {
      if (
          filtro.tipos.includes(plan.tipo_calculo)
      ) {
        resultado.push({
          articulo,
          plan,
          index
        })
      }
    })
  }

  return resultado
}

function cantidadPlanesCategoria(id: Filtro) {
  return planesDeCategoria(id).length
}

function cantidadSeleccionadaCategoria(id: Filtro) {
  return planesDeCategoria(id).filter(
      ({ articulo, plan, index }) =>
          estaSeleccionado(articulo, plan, index)
  ).length
}

function categoriaCompleta(id: Filtro) {
  const total = cantidadPlanesCategoria(id)

  return (
      total > 0 &&
      cantidadSeleccionadaCategoria(id) === total
  )
}

function alternarCategoria(id: Filtro) {
  const planes = planesDeCategoria(id)

  if (!planes.length) return

  // Si está completa, quitar solo esta categoría.
  if (categoriaCompleta(id)) {
    const claves = new Set(
        planes.map(({ articulo, plan, index }) =>
            clavePlan(articulo, plan, index)
        )
    )

    seleccionados.value = seleccionados.value.filter(
        item => !claves.has(item.key)
    )

    return
  }

  // Si no está completa, agregar los faltantes.
  for (const { articulo, plan, index } of planes) {
    agregarPlan(articulo, plan, index)
  }
}

function mostrarTodos() {
  buscar.value = ''
  limiteVisible.value = TAMANO_LOTE
}

function limpiarLista() {
  seleccionados.value = []
}

// --------------------------------------------------
// FORMATO
// --------------------------------------------------

function money(valor: number) {
  return Number(valor || 0).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
  )
}

function nombreCalculo(valor: string) {
  return String(valor || '')
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, letra =>
          letra.toUpperCase()
      )
}

const nombreVenta = nombreCalculo

function tituloInicial() {
  return `Lista de precios - ${
      new Date().toLocaleDateString(
          'es-HN',
          {
            month: 'long',
            year: 'numeric'
          }
      )
  }`
}

const titulo = ref(tituloInicial())

const fechaDocumento = computed(() =>
    new Date().toLocaleDateString(
        'es-HN',
        {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        }
    )
)

// --------------------------------------------------
// EDITOR TIPTAP
// --------------------------------------------------

const editor = shallowRef<Editor | null>(null)
const contenidoEditor = ref('')

const editorVacio = computed(() =>
    !contenidoEditor.value
        .replace(/<[^>]*>/g, '')
        .trim()
)

const editorActions = [
  { name: 'undo', label: 'Deshacer', icon: 'mdi-undo' },
  { name: 'redo', label: 'Rehacer', icon: 'mdi-redo' },
  { name: 'bold', label: 'Negrita', icon: 'mdi-format-bold' },
  { name: 'italic', label: 'Cursiva', icon: 'mdi-format-italic' },
  { name: 'underline', label: 'Subrayado', icon: 'mdi-format-underline' },
  { name: 'strike', label: 'Tachado', icon: 'mdi-format-strikethrough' },
  { name: 'h2', label: 'Encabezado', icon: 'mdi-format-header-2' },
  { name: 'bullet', label: 'Lista con viñetas', icon: 'mdi-format-list-bulleted' },
  { name: 'ordered', label: 'Lista numerada', icon: 'mdi-format-list-numbered' },
  { name: 'left', label: 'Alinear a la izquierda', icon: 'mdi-format-align-left' },
  { name: 'center', label: 'Centrar', icon: 'mdi-format-align-center' },
  { name: 'right', label: 'Alinear a la derecha', icon: 'mdi-format-align-right' },
  { name: 'link', label: 'Insertar enlace', icon: 'mdi-link-variant' }
]

// Se actualiza cuando cambia la selección o el formato del texto.
const editorRevision = ref(0)
function editorActivo(name: string): boolean {
  void editorRevision.value
  const e = editor.value
  if (!e) return false
  switch (name) {
    case 'bold': return e.isActive('bold')
    case 'italic': return e.isActive('italic')
    case 'underline': return e.isActive('underline')
    case 'strike': return e.isActive('strike')
    case 'h2': return e.isActive('heading', { level: 2 })
    case 'bullet': return e.isActive('bulletList')
    case 'ordered': return e.isActive('orderedList')
    case 'left': return e.isActive({ textAlign: 'left' })
    case 'center': return e.isActive({ textAlign: 'center' })
    case 'right': return e.isActive({ textAlign: 'right' })
    case 'link': return e.isActive('link')
    default: return false
  }
}

function aplicarEditor(name: string) {
  const e = editor.value
  if (!e) return

  const chain = e.chain().focus()

  switch (name) {
    case 'undo':
      chain.undo().run()
      break

    case 'redo':
      chain.redo().run()
      break

    case 'bold':
      chain.toggleBold().run()
      break

    case 'italic':
      chain.toggleItalic().run()
      break

    case 'underline':
      chain.toggleUnderline().run()
      break

    case 'strike':
      chain.toggleStrike().run()
      break

    case 'h2':
      chain.toggleHeading({ level: 2 }).run()
      break

    case 'bullet':
      chain.toggleBulletList().run()
      break

    case 'ordered':
      chain.toggleOrderedList().run()
      break

    case 'left':
      chain.setTextAlign('left').run()
      break

    case 'center':
      chain.setTextAlign('center').run()
      break

    case 'right':
      chain.setTextAlign('right').run()
      break

    case 'link': {
      const url = window.prompt(
          'Dirección del enlace:',
          e.getAttributes('link').href || 'https://'
      )

      if (url === null) return

      if (!url.trim()) {
        chain.unsetLink().run()
      } else if (/^https?:\/\//i.test(url.trim())) {
        chain.setLink({
          href: url.trim()
        }).run()
      }

      break
    }
  }
}

// --------------------------------------------------
// IMPRESIÓN
// --------------------------------------------------

async function imprimir() {
  if (!seleccionados.value.length) return

  contenidoEditor.value =
      editor.value?.getHTML() || ''

  await nextTick()

  window.print()
}

// --------------------------------------------------
// CICLO DE VIDA
// --------------------------------------------------

onMounted(() => {
  editor.value = new Editor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https'
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph']
      })
    ],
    content: '',
    onSelectionUpdate: () => { editorRevision.value++ },
    onTransaction: () => { editorRevision.value++ },
    onUpdate: ({ editor: instancia }) => {
      contenidoEditor.value =
          instancia.getHTML()
    }
  })

  cargarArticulos()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  editor.value?.destroy()
})
</script>

<style scoped>
.price-page {
  min-height: 100vh;
  padding: 20px 24px;
  background: #f5f7fa;
  color: #1c304b;
  font-family: inherit;
}

/* ENCABEZADO */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 15px;
}

.heading h1 {
  font-size: 24px;
  line-height: 1.2;
  margin: 3px 0;
}

.eyebrow {
  font-size: 10px;
  letter-spacing: .11em;
  color: #079fcb;
  font-weight: 800;
}

.muted {
  font-size: 12px;
  color: #7b899b;
}

.header-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.stat {
  min-width: 66px;
  padding: 5px 10px;
  border-right: 1px solid #dce4ec;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat strong {
  font-size: 20px;
  line-height: 1.1;
}

.stat small {
  font-size: 10px;
  color: #78889b;
}

.stat-highlight strong {
  color: #0799cb;
}

/* PRECIO NORMAL Y RECARGA */
.reload-button { flex-shrink: 0; font-weight: 700; }
.normal-price { text-align: right; white-space: nowrap; }
.normal-price small { display: block; color: #8090a1; font-size: 9px; }
.normal-price strong { display: block; font-size: 13px; color: #173d5a; }

/* FILTROS */
.filter-bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, .96);
  border: 1px solid #e0e8f0;
  border-radius: 12px;
  padding: 10px 13px;
  box-shadow: 0 4px 15px #223c5a0a;
}

.search-field {
  max-width: 390px;
  min-width: 220px;
}

.filter-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  flex: 1;
}

.filter-chips :deep(.v-chip) {
  font-size: 11px;
  font-weight: 650;
}

.results-label {
  margin: 14px 0 10px;
  font-size: 12px;
  color: #718096;
}

.results-label strong {
  color: #263b56;
}

.error-text {
  color: #c53232;
  margin-left: 12px;
}

/* CATÁLOGO */
.catalog {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 660px), 1fr));
  gap: 13px;
  align-items: start;
}

.article-card {
  min-width: 0;
  background: white;
  border: 1px solid #dde6ee;
  border-radius: 13px;
  overflow: hidden;
  box-shadow: 0 3px 12px #1c385b08;
}

.article-header {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-bottom: 1px solid #e8edf2;
  align-items: center;
  background: linear-gradient(90deg, #fff, #f9fbfd);
}

.photo {
  width: 74px;
  height: 74px;
  flex: 0 0 74px;
  border: 1px solid #e7edf3;
  background: #f4f6f8;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b5bfcc;
  overflow: hidden;
}

.photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.article-details {
  min-width: 0;
  flex: 1;
}

.item-label {
  font-size: 9px;
  letter-spacing: .09em;
  font-weight: 800;
  color: #00a1cb;
}

.article-details h2 {
  font-size: 14px;
  line-height: 1.25;
  margin: 4px 0 6px;
  font-weight: 800;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 3px 12px;
  color: #667990;
  font-size: 10px;
}

.meta b {
  color: #344d68;
}

.article-count {
  display: flex;
  align-items: flex-end;
  flex-direction: column;
  gap: 5px;
}

/* COLUMNAS */
.article-columns {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  min-width: 0;
}

.plans-section,
.selected-section {
  min-width: 0;
  padding: 10px;
}

.plans-section {
  border-right: 1px solid #e8edf2;
}

.selected-section {
  background: #fbfcfd;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 9px;
  color: #36506a;
  font-size: 11px;
}

.section-heading span {
  margin-left: auto;
  background: #eaf2f8;
  padding: 2px 7px;
  border-radius: 10px;
  color: #2779a2;
}

.plan-rows {
  display: grid;
  gap: 6px;
}

.plan-row {
  border: 1px solid #e0e8ef;
  border-radius: 8px;
  padding: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.plan-row.already-selected {
  background: #f1fbf5;
  border-color: #b7e7c8;
}

.plan-info {
  flex: 1 1 100%;
  min-width: 0;
}

.plan-info strong,
.selected-text strong {
  display: block;
  font-size: 11px;
  line-height: 1.3;
}

.plan-info small,
.selected-text small {
  display: block;
  font-size: 9px;
  color: #7b8ba0;
  margin-top: 2px;
}

.plan-figures {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 5px;
}

.plan-figures span {
  min-width: 0;
}

.plan-figures small {
  display: block;
  font-size: 8px;
  color: #8493a4;
}

.plan-figures b {
  font-size: 10px;
  white-space: nowrap;
}

.selected-empty {
  font-size: 10px;
  color: #97a4b3;
  padding: 15px 7px;
  text-align: center;
  border: 1px dashed #d7e0e9;
  border-radius: 8px;
}

.selected-row {
  display: flex;
  align-items: center;
  gap: 5px;
  border: 1px solid #d5eadd;
  background: #f2fbf5;
  border-radius: 8px;
  padding: 7px;
}

.selected-text {
  flex: 1;
  min-width: 0;
}

/* CARGA PROGRESIVA */
.load-sentinel {
  min-height: 85px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #7b899b;
  font-size: 12px;
}

.end-list {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 25px;
  color: #7b899b;
  font-size: 12px;
}

.state-box {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #8090a1;
}

.state-box p {
  font-size: 12px;
}

/* VISTA PREVIA */
.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(12, 26, 43, .28);
  z-index: 2000;
  display: flex;
  justify-content: flex-end;
  animation: fadeIn .2s;
}

.preview-drawer {
  height: 100%;
  width: 40vw;
  min-width: 500px;
  max-width: 900px;
  background: rgba(247, 249, 252, .97);
  backdrop-filter: blur(12px);
  box-shadow: -12px 0 35px #10243b24;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideIn .25s ease-out;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 17px;
  background: white;
  border-bottom: 1px solid #dfe7ef;
  flex: 0 0 auto;
}

.drawer-header strong {
  font-size: 14px;
  display: block;
}

.drawer-header small {
  font-size: 10px;
  color: #8290a1;
}

.drawer-actions {
  display: flex;
  gap: 6px;
}

.drawer-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding: 14px 17px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.drawer-content > .v-input {
  flex: 0 0 auto;
}

.document-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  border-radius: 6px;
  background: #e9eef4;
  padding: 10px;
  scrollbar-gutter: stable;
}

.document-scroll .paper-preview {
  width: 100%;
  min-width: 0;
  height: auto;
  max-height: none;
  overflow: visible;
  box-sizing: border-box;
}

.drawer-content > .editor-card {
  flex: 0 0 auto;
  max-height: 38%;
  min-height: 185px;
  display: flex;
  flex-direction: column;
}

.drawer-content .editor-area {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.drawer-content .editor-area :deep(.tiptap) {
  min-height: 90px;
}


/* DOCUMENTO */
.paper-preview {
  min-width: 0;
  overflow-wrap: anywhere;
  background: white;
  padding: 24px 22px;
  box-shadow: 0 2px 13px #172e4512;
  border: 1px solid #e1e1e1;
  color: #222;
  min-height: 290px;
}

.print-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 2px solid #343434;
}

.print-company {
  font-size: 8px;
  font-weight: 900;
  letter-spacing: .13em;
  color: #666;
}

.print-header h2 {
  font-size: 19px;
  line-height: 1.15;
  margin: 4px 0;
  font-weight: 900;
}

.print-subtitle,
.print-date {
  font-size: 9px;
  color: #666;
}

.price-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 8px;
  margin-top: 12px;
  table-layout: auto;
}

.price-table th {
  background: #f0f2f4;
  font-size: 8px;
  text-align: left;
  border-bottom: 1px solid #aaa;
  padding: 7px 4px;
}

.price-table td {
  border-bottom: 1px solid #ddd;
  padding: 7px 4px;
  vertical-align: top;
}

.price-table td:not(:nth-child(2)) {
  white-space: nowrap;
}

.price-table td small {
  display: block;
  font-size: 8px;
  color: #666;
  margin-top: 2px;
}

.document-empty {
  padding: 45px 10px;
  text-align: center;
  font-size: 11px;
  color: #999;
}

.document-notes {
  margin-top: 14px;
  border-top: 1px solid #ccc;
  padding-top: 9px;
  font-size: 10px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.document-notes :deep(ul),
.document-notes :deep(ol) {
  padding-left: 18px;
}

.document-footer {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 15px;
  padding-top: 7px;
  border-top: 1px solid #ccc;
  color: #777;
  font-size: 8px;
}

/* EDITOR */
.editor-card {
  background: white;
  border: 1px solid #e0e7ef;
  border-radius: 10px;
  overflow: hidden;
}

.editor-heading {
  padding: 10px;
  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 12px;
  border-bottom: 1px solid #edf0f3;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  padding: 8px 10px;
  min-height: 52px;
  flex: 0 0 auto;
  background: #f2f6fb;
  border-bottom: 1px solid #dce5ee;
  color: #173b60;
}
.editor-toolbar :deep(.editor-tool-btn) {
  color: #173b60 !important;
  opacity: 1 !important;
  min-width: 34px;
}
.editor-toolbar :deep(.editor-tool-btn .v-icon) {
  color: currentColor !important;
  opacity: 1 !important;
}
.editor-toolbar :deep(.editor-tool-btn.v-btn--disabled) {
  opacity: .45 !important;
}
.editor-toolbar :deep(.editor-tool-btn.bg-primary),
.editor-toolbar :deep(.editor-tool-btn.v-btn--variant-tonal) {
  color: #087eaf !important;
}

.editor-area {
  min-height: 135px;
}

.editor-area :deep(.tiptap) {
  min-height: 135px;
  padding: 12px;
  outline: none;
  font-size: 12px;
  color: #273b50;
}

.editor-area :deep(ul),
.editor-area :deep(ol) {
  padding-left: 20px;
}

.print-only {
  display: none;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

/* RESPONSIVE */
@media (max-width: 1200px) {
  .app-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .catalog {
    grid-template-columns: 1fr;
  }

  .preview-drawer {
    width: 40vw;
    min-width: 500px;
  }

  .filter-bar {
    flex-wrap: wrap;
  }

  .search-field {
    max-width: none;
    flex: 1 1 300px;
  }
}

@media (max-width: 650px) {
  .price-page {
    padding: 10px;
  }

  .header-controls {
    width: 100%;
  }

  .article-columns {
    grid-template-columns: 1fr;
  }

  .plans-section {
    border-right: 0;
    border-bottom: 1px solid #e8edf2;
  }

  .preview-drawer {
    width: 100vw;
    min-width: 0;
  }

  .drawer-content {
    padding: 10px;
  }

  .document-scroll {
    padding: 5px;
  }

  .drawer-content > .editor-card {
    max-height: 35%;
  }

  .article-count {
    display: none;
  }

  .filter-bar {
    position: static;
  }

  .plan-figures b {
    font-size: 9px;
  }
}

/* IMPRESIÓN */

@media print {
  @page {
    size: letter;
    margin: 10mm;
  }

  :global(html),
  :global(body),
  :global(#__nuxt) {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    overflow: visible !important;
  }

  .price-page {
    display: block !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    overflow: visible !important;
    padding: 0 !important;
    margin: 0 !important;
    background: white !important;
  }

  .no-print {
    display: none !important;
  }

  :global(body *) {
    visibility: hidden !important;
  }

  .print-only,
  .print-only * {
    visibility: visible !important;
  }

  .print-only {
    display: block !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    max-height: none !important;
    overflow: visible !important;
    background: white !important;
    color: #222 !important;
  }

  .print-only .price-table {
    width: 100% !important;
    border-collapse: collapse;
    font-size: 8px;
  }

  .print-only .price-table thead {
    display: table-header-group;
  }

  .print-only .price-table tbody {
    display: table-row-group;
  }

  .print-only .price-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .print-only .price-table td,
  .print-only .price-table th {
    padding: 6px 3px;
  }

  .print-only .price-table th {
    font-size: 7px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .print-only .document-notes {
    font-size: 9px;
  }
}

</style>

```
