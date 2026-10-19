````
```
<template>
  <div class="lista-precios-page">

    <!-- =====================================================
         HEADER
    ====================================================== -->
    <div class="page-header no-print">
      <div>
        <div class="page-kicker">
          CONTABILIDAD
        </div>

        <h1 class="page-title">
          Lista de precios
        </h1>

        <div class="page-subtitle">
          Selecciona los planes que deseas incluir en el documento.
        </div>
      </div>

      <div class="header-actions">
        <v-btn
            variant="tonal"
            prepend-icon="mdi-arrow-left"
            @click="volver"
        >
          Volver
        </v-btn>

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
            prepend-icon="mdi-printer-outline"
            :disabled="!seleccionados.length"
            @click="imprimir"
        >
          Imprimir
        </v-btn>
      </div>
    </div>

    <!-- =====================================================
         WORKSPACE
    ====================================================== -->
    <div class="workspace">

      <!-- ===================================================
           IZQUIERDA - FILTROS
      ==================================================== -->
      <section class="search-panel no-print">

        <div class="panel-header">
          <div class="panel-icon">
            <v-icon icon="mdi-filter-variant" />
          </div>

          <div>
            <div class="panel-title">
              Filtrar planes
            </div>

            <div class="panel-description">
              Selecciona una modalidad de precios.
            </div>
          </div>
        </div>

        <!-- FILTROS DE PRECIOS -->
        <div class="search-box filtros-precios">
          <v-btn
              color="primary"
              :variant="filtroActivo === 'PORCENTAJE_CONTADO' ? 'flat' : 'tonal'"
              prepend-icon="mdi-calendar-clock"
              :loading="buscando && filtroActivo === 'PORCENTAJE_CONTADO'"
              :disabled="buscando"
              @click="cargarPlanes('PORCENTAJE_CONTADO')"
          >
            Contado a pagos
          </v-btn>
          <v-btn
              color="success"
              :variant="filtroActivo === 'PROMOCION_CONTADO' ? 'flat' : 'tonal'"
              prepend-icon="mdi-tag-percent-outline"
              :loading="buscando && filtroActivo === 'PROMOCION_CONTADO'"
              :disabled="buscando"
              @click="cargarPlanes('PROMOCION_CONTADO')"
          >
            Promoción contado
          </v-btn>
        </div>

        <!-- ESTADO INICIAL -->
        <div
            v-if="!busquedaRealizada && !buscando"
            class="empty-state"
        >
          <v-icon
              icon="mdi-package-variant-closed"
              size="36"
          />

          <strong>
            Selecciona una modalidad
          </strong>

          <span>
            Elige una modalidad para consultar los planes disponibles.
          </span>
        </div>

        <!-- CARGANDO -->
        <div
            v-else-if="buscando"
            class="loading-state"
        >
          <v-progress-circular
              indeterminate
              color="primary"
              size="30"
          />

          <span>
            Cargando planes...
          </span>
        </div>

        <!-- SIN RESULTADOS -->
        <div
            v-else-if="
              busquedaRealizada &&
              !articulos.length
            "
            class="empty-state"
        >
          <v-icon
              icon="mdi-package-variant-remove"
              size="36"
          />

          <strong>
            Sin resultados
          </strong>

          <span>
            No hay planes activos para esta modalidad.
          </span>
        </div>

        <!-- RESULTADOS -->
        <div
            v-else
            class="results"
        >
          <div class="results-header">
            <span>
              Resultados
            </span>

            <v-chip
                size="x-small"
                color="primary"
                variant="tonal"
            >
              {{ articulos.length }}
            </v-chip>
          </div>


          <!-- ARTÍCULOS: TARJETAS PREMIUM -->
          <article
              v-for="articulo in articulos"
              :key="articulo.id || articulo.codigo_sistema"
              class="premium-card"
          >
            <div class="premium-top">
              <div class="premium-photo">
                <img
                    v-if="articulo.foto"
                    :src="articulo.foto"
                    :alt="articulo.nombre_articulo"
                    loading="lazy"
                />
                <v-icon
                    v-else
                    icon="mdi-image-outline"
                    size="32"
                />
              </div>

              <div class="premium-info">
                <div class="premium-title-row">
                  <div class="premium-title-area">
          <span class="premium-category">
            ARTÍCULO
          </span>

                    <h3>{{ articulo.nombre_articulo }}</h3>

                    <div class="premium-meta">
                      {{ articulo.marca || '—' }}
                      &nbsp; • &nbsp;
                      {{ articulo.modelo || '—' }}
                      &nbsp; • &nbsp;
                      {{ articulo.codigo_sistema }}
                    </div>
                  </div>

                  <span class="premium-count">
          <v-icon
              icon="mdi-layers-triple-outline"
              size="16"
          />
          {{ articulo.planes.length }}
          {{ articulo.planes.length === 1 ? 'plan' : 'planes' }}
        </span>
                </div>

                <div class="premium-specs">
                  <div class="premium-spec">
          <span class="premium-icon blue">
            <v-icon icon="mdi-cube-outline" />
          </span>
                    <div>
                      <small>Marca</small>
                      <strong>{{ articulo.marca || '—' }}</strong>
                    </div>
                  </div>

                  <div class="premium-spec">
          <span class="premium-icon purple">
            <v-icon icon="mdi-cog-outline" />
          </span>
                    <div>
                      <small>Modelo</small>
                      <strong>{{ articulo.modelo || '—' }}</strong>
                    </div>
                  </div>

                  <div class="premium-spec">
          <span class="premium-icon purple">
            <v-icon icon="mdi-barcode" />
          </span>
                    <div>
                      <small>Código</small>
                      <strong>{{ articulo.codigo_sistema }}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="premium-plans">
              <div
                  v-for="plan in articulo.planes"
                  :key="clavePlan(articulo, plan)"
                  class="premium-plan"
                  :class="{
        'premium-selected': estaSeleccionado(articulo, plan)
      }"
              >
                <div class="premium-plan-header">
                  <div class="premium-plan-title">
          <span class="premium-tag">
            <v-icon
                icon="mdi-tag-percent-outline"
                size="18"
            />
          </span>

                    <strong>{{ plan.nombre }}</strong>

                    <span class="premium-type">
            {{ formatearTipoVenta(plan.tipo_venta) }}
          </span>
                  </div>

                  <v-btn
                      :color="estaSeleccionado(articulo, plan) ? 'success' : 'primary'"
                      :variant="estaSeleccionado(articulo, plan) ? 'tonal' : 'flat'"
                      size="small"
                      :prepend-icon="estaSeleccionado(articulo, plan) ? 'mdi-check' : 'mdi-plus'"
                      @click="estaSeleccionado(articulo, plan)
            ? quitarPlanPorKey(clavePlan(articulo, plan))
            : agregarPlan(articulo, plan)"
                  >
                    {{ estaSeleccionado(articulo, plan) ? 'Agregado' : 'Agregar' }}
                  </v-btn>
                </div>

                <div class="premium-values">
                  <div class="premium-value">
          <span class="premium-icon green">
            <v-icon icon="mdi-tag-outline" />
          </span>
                    <div>
                      <small>Precio final</small>
                      <strong>L {{ money(plan.precio_final) }}</strong>
                    </div>
                  </div>

                  <div class="premium-value">
          <span class="premium-icon orange">
            <v-icon icon="mdi-cash-multiple" />
          </span>
                    <div>
                      <small>Prima</small>
                      <strong>L {{ money(plan.prima) }}</strong>
                    </div>
                  </div>

                  <div class="premium-value">
          <span class="premium-icon blue">
            <v-icon icon="mdi-wallet-outline" />
          </span>
                    <div>
                      <small>Cuota</small>
                      <strong>L {{ money(plan.cuota) }}</strong>
                    </div>
                  </div>

                  <div class="premium-value">
          <span class="premium-icon orange">
            <v-icon icon="mdi-calendar-month-outline" />
          </span>
                    <div>
                      <small>Plazo</small>
                      <strong>
                        {{ plan.plazo_meses }}
                        {{ Number(plan.plazo_meses) === 1 ? 'mes' : 'meses' }}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

        </div>
      </section>

      <!-- ===================================================
           DERECHA
      ==================================================== -->
      <section class="document-column">

        <!-- TOOLBAR -->
        <div class="document-toolbar no-print">
          <div>
            <div class="document-toolbar-title">
              Vista previa
            </div>

            <div class="document-toolbar-description">
              {{ seleccionados.length }}
              {{
                seleccionados.length === 1
                    ? 'plan seleccionado'
                    : 'planes seleccionados'
              }}
            </div>
          </div>

          <v-chip
              size="small"
              color="primary"
              variant="tonal"
              prepend-icon="mdi-file-document-outline"
          >
            Carta
          </v-chip>
        </div>

        <!-- TÍTULO -->
        <div class="document-settings no-print">
          <v-text-field
              v-model="titulo"
              label="Título del documento"
              variant="outlined"
              density="compact"
              prepend-inner-icon="mdi-format-title"
              hide-details
          />
        </div>

        <!-- =================================================
             DOCUMENTO
        ================================================== -->
        <div
            id="documento-lista-precios"
            class="paper"
        >

          <!-- HEADER -->
          <div class="print-header">
            <div>
              <div class="print-company">
                SURTIDORA LAÍNEZ
              </div>

              <h1>
                {{
                  titulo ||
                  'Lista de precios'
                }}
              </h1>

              <div class="print-subtitle">
                Precios y planes de pago
              </div>
            </div>

            <div class="print-date">
              <span>
                Fecha
              </span>

              <strong>
                {{ fechaDocumento }}
              </strong>
            </div>
          </div>

          <div class="header-line" />

          <!-- VACÍO -->
          <div
              v-if="!seleccionados.length"
              class="document-empty no-print"
          >
            <v-icon
                icon="mdi-file-document-plus-outline"
                size="36"
            />

            <strong>
              Tu lista está vacía
            </strong>

            <span>
              Agrega planes desde los filtros.
            </span>
          </div>

          <!-- TABLA -->
          <div
              v-else
              class="price-table-wrapper"
          >
            <table class="price-table">
              <thead>
              <tr>
                <th class="col-number">
                  #
                </th>

                <th class="col-product">
                  Artículo / Plan
                </th>

                <th>
                  Precio final
                </th>

                <th>
                  Prima
                </th>

                <th>
                  Cuota
                </th>

                <th>
                  Plazo
                </th>

                <th class="no-print col-action" />
              </tr>
              </thead>

              <tbody>
              <tr
                  v-for="
                    (item, index)
                    in seleccionados
                  "
                  :key="item.key"
              >
                <td class="number-cell">
                  {{ index + 1 }}
                </td>

                <td class="product-cell">
                  <div class="table-product-name">
                    {{ item.nombre_articulo }}
                  </div>

                  <div class="table-product-meta">
                    <span v-if="item.marca">
                      {{ item.marca }}
                    </span>

                    <span v-if="item.modelo">
                      {{ item.modelo }}
                    </span>

                    <span>
                      {{ item.codigo_sistema }}
                    </span>
                  </div>

                  <div class="table-plan-name">
                    {{ item.nombre_plan }}
                  </div>
                </td>

                <td class="money-cell">
                  L {{ money(item.precio_final) }}
                </td>

                <td class="money-cell">
                  L {{ money(item.prima) }}
                </td>

                <td class="money-cell">
                  L {{ money(item.cuota) }}
                </td>

                <td class="plazo-cell">
                  {{ item.plazo_meses }}
                  {{
                    Number(
                        item.plazo_meses
                    ) === 1
                        ? 'mes'
                        : 'meses'
                  }}
                </td>

                <td class="action-cell no-print">
                  <v-btn
                      icon="mdi-close"
                      variant="text"
                      color="error"
                      size="x-small"
                      @click="quitarPlan(index)"
                  />
                </td>
              </tr>
              </tbody>
            </table>
          </div>

          <!-- ===============================================
               COMENTARIOS EN DOCUMENTO
          ================================================ -->
          <div
              v-if="!editorVacio"
              class="document-notes"
          >
            <div
                class="document-notes-content"
                v-html="contenidoEditor"
            />
          </div>

          <!-- FOOTER -->
          <div
              v-if="seleccionados.length"
              class="document-footer"
          >
            <span>
              Documento informativo de precios
              y planes de pago.
            </span>

            <span>
              {{ seleccionados.length }}
              {{
                seleccionados.length === 1
                    ? 'plan'
                    : 'planes'
              }}
            </span>
          </div>
        </div>

        <!-- =================================================
             EDITOR TIPTAP
        ================================================== -->
        <div class="editor-card no-print">

          <div class="editor-card-header">
            <div class="editor-card-icon">
              <v-icon
                  icon="mdi-text-box-edit-outline"
              />
            </div>

            <div>
              <div class="editor-card-title">
                Comentarios y condiciones
              </div>

              <div class="editor-card-subtitle">
                Este contenido aparecerá
                debajo de la tabla.
              </div>
            </div>
          </div>

          <!-- TOOLBAR -->
          <div class="editor-toolbar">

            <!-- UNDO -->
            <v-btn
                icon="mdi-undo"
                variant="text"
                size="small"
                title="Deshacer"
                :disabled="
                  !editor.can()
                    .chain()
                    .focus()
                    .undo()
                    .run()
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .undo()
                    .run()
                "
            />

            <!-- REDO -->
            <v-btn
                icon="mdi-redo"
                variant="text"
                size="small"
                title="Rehacer"
                :disabled="
                  !editor.can()
                    .chain()
                    .focus()
                    .redo()
                    .run()
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .redo()
                    .run()
                "
            />

            <div class="toolbar-separator" />

            <!-- P -->
            <v-btn
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'paragraph'
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .setParagraph()
                    .run()
                "
            >
              P
            </v-btn>

            <!-- H2 -->
            <v-btn
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'heading',
                    { level: 2 }
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleHeading({
                      level: 2
                    })
                    .run()
                "
            >
              H2
            </v-btn>

            <!-- H3 -->
            <v-btn
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'heading',
                    { level: 3 }
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleHeading({
                      level: 3
                    })
                    .run()
                "
            >
              H3
            </v-btn>

            <div class="toolbar-separator" />

            <!-- BOLD -->
            <v-btn
                icon="mdi-format-bold"
                variant="text"
                size="small"
                :color="
                  editor.isActive('bold')
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleBold()
                    .run()
                "
            />

            <!-- ITALIC -->
            <v-btn
                icon="mdi-format-italic"
                variant="text"
                size="small"
                :color="
                  editor.isActive('italic')
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleItalic()
                    .run()
                "
            />

            <!-- UNDERLINE -->
            <v-btn
                icon="mdi-format-underline"
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'underline'
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleUnderline()
                    .run()
                "
            />

            <!-- STRIKE -->
            <v-btn
                icon="mdi-format-strikethrough"
                variant="text"
                size="small"
                :color="
                  editor.isActive('strike')
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleStrike()
                    .run()
                "
            />

            <div class="toolbar-separator" />

            <!-- ALIGN LEFT -->
            <v-btn
                icon="mdi-format-align-left"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign('left')
                    .run()
                "
            />

            <!-- ALIGN CENTER -->
            <v-btn
                icon="mdi-format-align-center"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign('center')
                    .run()
                "
            />

            <!-- ALIGN RIGHT -->
            <v-btn
                icon="mdi-format-align-right"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign('right')
                    .run()
                "
            />

            <div class="toolbar-separator" />

            <!-- BULLET -->
            <v-btn
                icon="mdi-format-list-bulleted"
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'bulletList'
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleBulletList()
                    .run()
                "
            />

            <!-- ORDERED -->
            <v-btn
                icon="mdi-format-list-numbered"
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'orderedList'
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleOrderedList()
                    .run()
                "
            />

            <!-- QUOTE -->
            <v-btn
                icon="mdi-format-quote-close"
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'blockquote'
                  )
                    ? 'primary'
                    : undefined
                "
                @click="
                  editor
                    .chain()
                    .focus()
                    .toggleBlockquote()
                    .run()
                "
            />

            <div class="toolbar-separator" />

            <!-- LINK -->
            <v-btn
                icon="mdi-link-variant"
                variant="text"
                size="small"
                :color="
                  editor.isActive('link')
                    ? 'primary'
                    : undefined
                "
                @click="agregarLink"
            />

            <v-btn
                v-if="editor.isActive('link')"
                icon="mdi-link-variant-off"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .unsetLink()
                    .run()
                "
            />
          </div>

          <!-- ÁREA EDITABLE -->
          <div class="editor-wrapper">
            <EditorContent
                :editor="editor"
            />
          </div>

          <!-- FOOTER EDITOR -->
          <div class="editor-footer">
            <span>
              {{ editor.getText().length }}
              caracteres
            </span>

            <span
                v-if="!editorVacio"
                class="editor-ready"
            >
              <v-icon
                  icon="mdi-check-circle-outline"
                  size="15"
              />
              Se incluirá al imprimir
            </span>
          </div>
        </div>

        <!-- ACCIONES -->
        <div class="bottom-actions no-print">
          <span>
            El documento se imprimirá
            en tamaño carta.
          </span>

          <v-btn
              color="primary"
              prepend-icon="mdi-printer-outline"
              :disabled="!seleccionados.length"
              @click="imprimir"
          >
            Imprimir lista
          </v-btn>
        </div>

      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  ref
} from 'vue'

import {
  Editor,
  EditorContent
} from '@tiptap/vue-3'

import StarterKit
  from '@tiptap/starter-kit'

import Underline
  from '@tiptap/extension-underline'

import Link
  from '@tiptap/extension-link'

import TextAlign
  from '@tiptap/extension-text-align'

import {
  useInventarioStore
} from '~/store/inventario.store'

type PlanPrecio = {
  nombre: string
  tipo_venta: string
  precio_final: number
  plazo_meses: number
  cuota: number
  prima: number
}

type ArticuloPrecio = {
  id?: number
  foto: string | null
  nombre_articulo: string
  modelo: string | null
  codigo_sistema: string
  marca: string | null
  planes: PlanPrecio[]
}

type ItemSeleccionado = {
  key: string
  nombre_articulo: string
  modelo: string | null
  codigo_sistema: string
  marca: string | null
  nombre_plan: string
  tipo_venta: string
  precio_final: number
  plazo_meses: number
  cuota: number
  prima: number
}

const inventarioStore = useInventarioStore()

type TipoFiltro = 'PORCENTAJE_CONTADO' | 'PROMOCION_CONTADO'

const filtroActivo = ref<TipoFiltro | null>(null)

const buscando = ref(false)

const busquedaRealizada =
    ref(false)

const articulos =
    ref<ArticuloPrecio[]>([])

const seleccionados =
    ref<ItemSeleccionado[]>([])

/*
|--------------------------------------------------------------------------
| TÍTULO
|--------------------------------------------------------------------------
*/

const obtenerTituloInicial = () => {
  const fecha = new Date()

  const mes =
      fecha.toLocaleDateString(
          'es-HN',
          {
            month: 'long'
          }
      )

  const mesCapitalizado =
      mes.charAt(0).toUpperCase() +
      mes.slice(1)

  return `Lista de precios - ${mesCapitalizado} ${fecha.getFullYear()}`
}

const titulo = ref(obtenerTituloInicial())

const fechaDocumento =
    computed(() => {
      const fecha = new Date()

      const texto =
          fecha.toLocaleDateString(
              'es-HN',
              {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              }
          )

      return (
          texto.charAt(0).toUpperCase() +
          texto.slice(1)
      )
    })

/*
|--------------------------------------------------------------------------
| TIPTAP
|--------------------------------------------------------------------------
*/

const contenidoEditor = ref('')

const editor = new Editor({
  extensions: [
    StarterKit,

    Underline,

    Link.configure({
      openOnClick: false,
      autolink: true,
      defaultProtocol: 'https'
    }),

    TextAlign.configure({
      types: [
        'heading',
        'paragraph'
      ]
    })
  ],

  content: '',

  editorProps: {
    attributes: {
      class:
          'tiptap-editor-content'
    }
  },

  onUpdate: ({
               editor: editorActual
             }) => {
    contenidoEditor.value =
        editorActual.getHTML()
  }
})

const editorVacio =
    computed(() => {
      return (
          editor.isEmpty ||
          !editor
              .getText()
              .trim()
      )
    })

const agregarLink = () => {
  const anterior =
      editor
          .getAttributes('link')
          .href

  const url =
      window.prompt(
          'Dirección del enlace:',
          anterior || 'https://'
      )

  if (url === null) {
    return
  }

  if (!url.trim()) {
    editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .unsetLink()
        .run()

    return
  }

  editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({
        href: url.trim()
      })
      .run()
}

/*
 |--------------------------------------------------------------------------
 | FILTRAR PLANES
 |--------------------------------------------------------------------------
 */
const cargarPlanes = async (tipo: TipoFiltro) => {
  if (buscando.value) return

  buscando.value = true
  filtroActivo.value = tipo
  busquedaRealizada.value = true
  articulos.value = []

  try {
    const response = tipo === 'PORCENTAJE_CONTADO'
        ? await inventarioStore.getPlanesPrecioContados()
        : await inventarioStore.getPlanesPromoContado()

    articulos.value = Array.isArray(response?.articulos)
        ? response.articulos
        : []
  } catch (error) {
    console.error('Error cargando planes:', error)
    articulos.value = []
  } finally {
    buscando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| PLANES
|--------------------------------------------------------------------------
*/

const clavePlan = (
    articulo: ArticuloPrecio,
    plan: PlanPrecio
) => {
  return [
    articulo.codigo_sistema,
    plan.nombre,
    plan.tipo_venta,
    plan.precio_final,
    plan.plazo_meses,
    plan.cuota,
    plan.prima
  ].join('|')
}

const estaSeleccionado = (
    articulo: ArticuloPrecio,
    plan: PlanPrecio
) => {
  const key =
      clavePlan(
          articulo,
          plan
      )

  return seleccionados.value
      .some(
          item =>
              item.key === key
      )
}

const agregarPlan = (
    articulo: ArticuloPrecio,
    plan: PlanPrecio
) => {
  const key =
      clavePlan(
          articulo,
          plan
      )

  const existe =
      seleccionados.value
          .some(
              item =>
                  item.key === key
          )

  if (existe) {
    return
  }

  seleccionados.value.push({
    key,

    nombre_articulo:
    articulo.nombre_articulo,

    modelo:
    articulo.modelo,

    codigo_sistema:
    articulo.codigo_sistema,

    marca:
    articulo.marca,

    nombre_plan:
    plan.nombre,

    tipo_venta:
    plan.tipo_venta,

    precio_final:
        Number(
            plan.precio_final || 0
        ),

    plazo_meses:
        Number(
            plan.plazo_meses || 0
        ),

    cuota:
        Number(
            plan.cuota || 0
        ),

    prima:
        Number(
            plan.prima || 0
        )
  })
}

const quitarPlan = (
    index: number
) => {
  seleccionados.value.splice(
      index,
      1
  )
}

const quitarPlanPorKey = (
    key: string
) => {
  const index =
      seleccionados.value
          .findIndex(
              item =>
                  item.key === key
          )

  if (index < 0) {
    return
  }

  seleccionados.value.splice(
      index,
      1
  )
}

const limpiarLista = () => {
  seleccionados.value = []

  titulo.value =
      obtenerTituloInicial()

  contenidoEditor.value = ''

  editor.commands.clearContent()
}

/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const formatearTipoVenta = (
    tipo: string
) => {
  return String(
      tipo || ''
  )
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(
          /\b\w/g,
          letra =>
              letra.toUpperCase()
      )
}

const money = (
    value: any
) => {
  return Number(
      value || 0
  ).toLocaleString(
      'es-HN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
  )
}

/*
|--------------------------------------------------------------------------
| IMPRIMIR
|--------------------------------------------------------------------------
*/

const imprimir = async () => {
  if (!seleccionados.value.length) {
    return
  }

  // Tomamos el HTML actualizado directamente desde Tiptap
  contenidoEditor.value = editor.getHTML()

  // Esperamos a que Vue actualice v-html dentro de .paper
  await nextTick()

  // Damos un ciclo adicional al navegador para pintar el DOM
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve()
      })
    })
  })

  window.print()
}

/*
|--------------------------------------------------------------------------
| DESTROY
|--------------------------------------------------------------------------
*/

onBeforeUnmount(() => {
  editor.destroy()
})
const router = useRouter()

const volver = () => {
  router.push('/apps/contabilidad')
}
</script>

<style scoped>
/* =========================================================
   GENERAL
========================================================= */

.lista-precios-page {
  width: 100%;
  min-height: 100vh;
  padding: 18px;
  background:
      rgb(var(--v-theme-background));
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  max-width: 1600px;
  margin: 0 auto 16px;
}

.page-kicker {
  color:
      rgb(var(--v-theme-primary));

  font-size: 10px;
  font-weight: 800;
  letter-spacing: .08em;
}

.page-title {
  margin: 2px 0 0;

  font-size: 24px;
  line-height: 1.2;
}

.page-subtitle {
  margin-top: 3px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .58
      );

  font-size: 12px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

/* =========================================================
   WORKSPACE
========================================================= */

.workspace {
  display: grid;

  grid-template-columns:
      minmax(500px, 620px)
      minmax(600px, 1fr);

  gap: 16px;

  max-width: 1600px;
  margin: 0 auto;

  align-items: start;
}

/* =========================================================
   PANEL BUSCADOR
========================================================= */

.search-panel {
  overflow: hidden;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 12px;

  background:
      rgb(var(--v-theme-surface));
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 10px;

  padding: 12px 14px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.panel-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 34px;
  height: 34px;

  flex: 0 0 34px;

  border-radius: 8px;

  color:
      rgb(var(--v-theme-primary));

  background:
      rgba(
          var(--v-theme-primary),
          .08
      );
}

.panel-title {
  font-size: 14px;
  font-weight: 800;
}

.panel-description {
  margin-top: 1px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 11px;
}

/* =========================================================
   SEARCH
========================================================= */

.search-box {
  display: grid;

  grid-template-columns:
      minmax(0, 1fr)
      auto;

  gap: 8px;

  padding: 12px 14px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

/* =========================================================
   RESULTADOS
========================================================= */

.results {
  padding: 12px;
}

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 8px;

  font-size: 12px;
  font-weight: 800;
}

.article-card {
  overflow: hidden;

  margin-bottom: 10px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 10px;
}

.article-card:last-child {
  margin-bottom: 0;
}

.article-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 10px;

  padding: 11px 12px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .22
      );
}

.article-main {
  min-width: 0;
}

.article-name {
  font-size: 14px;
  font-weight: 800;
  line-height: 1.25;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;

  gap: 3px 10px;

  margin-top: 4px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .6
      );

  font-size: 10px;
}

/* =========================================================
   PLANES
========================================================= */

.plans-list {
  display: flex;
  flex-direction: column;

  gap: 6px;

  padding: 8px;
}

.plan-card {
  padding: 10px 11px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          .14
      );

  border-radius: 9px;

  background:
      rgba(
          var(--v-theme-surface),
          1
      );

  transition:
      border-color .15s ease,
      background .15s ease;
}

.plan-card:hover {
  border-color:
      rgba(
          var(--v-theme-primary),
          .35
      );
}

.plan-card.selected {
  border-color:
      rgba(
          var(--v-theme-success),
          .3
      );

  background:
      rgba(
          var(--v-theme-success),
          .045
      );
}

.plan-top {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;
}

.plan-title-area {
  min-width: 0;
}

.plan-name {
  font-size: 13px;
  font-weight: 800;
  line-height: 1.25;
}

.plan-type {
  margin-top: 1px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 10px;
  font-weight: 600;
}

.plan-values {
  display: grid;

  grid-template-columns:
      repeat(
          4,
          minmax(0, 1fr)
      );

  gap: 8px;

  margin-top: 9px;
}

.plan-value {
  min-width: 0;

  padding: 7px 8px;

  border-radius: 6px;

  background:
      rgba(
          var(--v-theme-surface-variant),
          .16
      );
}

.plan-value span {
  display: block;

  margin-bottom: 2px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .52
      );

  font-size: 9px;
  line-height: 1.2;
}

.plan-value strong {
  display: block;

  white-space: nowrap;

  font-size: 11px;
  font-weight: 800;
  line-height: 1.3;
}

/* =========================================================
   ESTADOS
========================================================= */

.empty-state,
.loading-state {
  display: flex;

  min-height: 180px;

  align-items: center;
  justify-content: center;
  flex-direction: column;

  gap: 7px;

  padding: 20px;

  text-align: center;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 11px;
}

.empty-state strong {
  color:
      rgb(var(--v-theme-on-surface));

  font-size: 13px;
}

/* =========================================================
   DOCUMENTO
========================================================= */

.document-column {
  min-width: 0;
}

.document-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 8px;
}

.document-toolbar-title {
  font-size: 13px;
  font-weight: 800;
}

.document-toolbar-description {
  margin-top: 1px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 10px;
}

.document-settings {
  margin-bottom: 8px;

  padding: 8px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 9px;

  background:
      rgb(var(--v-theme-surface));
}

/* =========================================================
   HOJA
========================================================= */

.paper {
  width: 100%;

  padding: 24px 26px;

  border:
      1px solid #d7d7d7;

  border-radius: 3px;

  background: #ffffff;
  color: #202124;

  box-shadow:
      0 3px 14px
      rgba(0, 0, 0, .05);
}

.print-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  gap: 20px;
}

.print-company {
  margin-bottom: 3px;

  color: #666;

  font-size: 7px;
  font-weight: 900;

  letter-spacing: .13em;
}

.print-header h1 {
  margin: 0;

  color: #171717;

  font-size: 20px;
  font-weight: 900;
  line-height: 1.15;
}

.print-subtitle {
  margin-top: 3px;

  color: #777;

  font-size: 8px;
}

.print-date {
  flex: 0 0 auto;

  text-align: right;
}

.print-date span {
  display: block;

  margin-bottom: 2px;

  color: #888;

  font-size: 6px;
  font-weight: 800;

  text-transform: uppercase;
}

.print-date strong {
  font-size: 8px;
}

.header-line {
  height: 1.5px;

  margin: 10px 0 12px;

  background: #292929;
}

/* =========================================================
   TABLA
========================================================= */

.price-table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.price-table {
  width: 100%;

  border-collapse: collapse;

  table-layout: fixed;

  font-size: 8px;
}

.price-table th {
  padding: 6px 5px;

  border-top:
      1px solid #aaa;

  border-bottom:
      1px solid #aaa;

  background: #f3f3f3;

  color: #555;

  font-size: 6.5px;
  font-weight: 900;

  text-align: left;

  text-transform: uppercase;
}

.price-table td {
  padding: 7px 5px;

  border-bottom:
      1px solid #ddd;

  vertical-align: middle;
}

.col-number {
  width: 24px;

  text-align: center !important;
}

.col-product {
  width: 37%;
}

.col-action {
  width: 25px;
}

.number-cell {
  text-align: center;

  font-weight: 800;
}

.table-product-name {
  color: #202020;

  font-size: 8.5px;
  font-weight: 900;

  line-height: 1.25;
}

.table-product-meta {
  display: flex;
  flex-wrap: wrap;

  gap: 2px 6px;

  margin-top: 2px;

  color: #777;

  font-size: 6.5px;
}

.table-plan-name {
  margin-top: 3px;

  color: #444;

  font-size: 7px;
  font-weight: 800;
}

.money-cell,
.plazo-cell {
  white-space: nowrap;

  font-size: 7.5px;
  font-weight: 700;
}

.action-cell {
  text-align: center;
}

/* =========================================================
   COMENTARIOS IMPRESOS
========================================================= */

.document-notes {
  margin-top: 14px;

  padding-top: 10px;

  border-top:
      1px solid #bcbcbc;
}

.document-notes-content {
  color: #333;

  font-size: 8px;
  line-height: 1.5;
}

.document-notes-content :deep(p) {
  margin: 3px 0;
}

.document-notes-content :deep(h2) {
  margin:
      8px 0 4px;

  font-size: 11px;
}

.document-notes-content :deep(h3) {
  margin:
      7px 0 3px;

  font-size: 9.5px;
}

.document-notes-content :deep(ul),
.document-notes-content :deep(ol) {
  margin: 4px 0;

  padding-left: 18px;
}

.document-notes-content :deep(blockquote) {
  margin: 6px 0;

  padding:
      4px 8px;

  border-left:
      3px solid #999;

  background: #f6f6f6;
}

.document-notes-content :deep(a) {
  color: inherit;

  text-decoration: underline;
}

/* =========================================================
   FOOTER
========================================================= */

.document-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;

  margin-top: 14px;

  padding-top: 6px;

  border-top:
      1px solid #ccc;

  color: #888;

  font-size: 6.5px;
}

.document-empty {
  display: flex;

  min-height: 180px;

  align-items: center;
  justify-content: center;
  flex-direction: column;

  gap: 6px;

  color: #999;

  font-size: 10px;
}

/* =========================================================
   EDITOR TIPTAP
========================================================= */

.editor-card {
  overflow: hidden;

  margin-top: 10px;

  border:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  border-radius: 10px;

  background:
      rgb(var(--v-theme-surface));
}

.editor-card-header {
  display: flex;
  align-items: center;

  gap: 9px;

  padding: 10px 12px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.editor-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 32px;
  height: 32px;

  flex: 0 0 32px;

  border-radius: 8px;

  color:
      rgb(var(--v-theme-primary));

  background:
      rgba(
          var(--v-theme-primary),
          .08
      );
}

.editor-card-title {
  font-size: 13px;
  font-weight: 800;
}

.editor-card-subtitle {
  margin-top: 1px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 10px;
}

/* TOOLBAR */

.editor-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 1px;

  padding: 5px 7px;

  border-bottom:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  background: #ffffff;
}

.toolbar-separator {
  width: 1px;
  height: 22px;

  margin: 0 4px;

  background: #d6d6d6;
}

.editor-toolbar :deep(.v-btn) {
  color: #263238 !important;
}

.editor-toolbar :deep(.v-icon),
.editor-toolbar :deep(.v-btn__content) {
  color: inherit !important;
}

.editor-toolbar :deep(.text-primary) {
  color:
      rgb(var(--v-theme-primary))
  !important;
}

.editor-toolbar :deep(
  .v-btn--disabled
) {
  opacity: .3 !important;
}

/* ÁREA EDITABLE */

.editor-wrapper {
  min-height: 150px;

  background: #ffffff;
}

.editor-wrapper :deep(
  .tiptap-editor-content
) {
  min-height: 150px;

  padding: 14px 16px;

  outline: none;

  color: #263238;

  font-size: 13px;
  line-height: 1.6;
}

.editor-wrapper :deep(
  .tiptap-editor-content p
) {
  margin:
      0 0 .65em;
}

.editor-wrapper :deep(
  .tiptap-editor-content h2
) {
  margin:
      .8em 0 .35em;

  font-size: 20px;
}

.editor-wrapper :deep(
  .tiptap-editor-content h3
) {
  margin:
      .7em 0 .3em;

  font-size: 16px;
}

.editor-wrapper :deep(
  .tiptap-editor-content ul
),
.editor-wrapper :deep(
  .tiptap-editor-content ol
) {
  margin: .6em 0;

  padding-left: 24px;
}

.editor-wrapper :deep(
  .tiptap-editor-content blockquote
) {
  margin: 10px 0;

  padding:
      8px 12px;

  border-left:
      3px solid
      rgb(var(--v-theme-primary));

  background:
      rgba(
          var(--v-theme-primary),
          .05
      );
}

.editor-wrapper :deep(
  .tiptap-editor-content a
) {
  color:
      rgb(var(--v-theme-primary));

  text-decoration: underline;
}

/* PLACEHOLDER VISUAL */

.editor-wrapper :deep(
  .tiptap-editor-content:empty::before
) {
  content:
      'Escribe aquí comentarios, condiciones o vigencia de precios...';

  color: #9ca3af;

  pointer-events: none;
}

/* FOOTER EDITOR */

.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;

  padding: 6px 10px;

  border-top:
      1px solid
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 9px;
}

.editor-ready {
  display: flex;
  align-items: center;

  gap: 4px;

  color:
      rgb(var(--v-theme-success));
}

/* =========================================================
   ACCIONES ABAJO
========================================================= */

.bottom-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;

  margin-top: 10px;

  color:
      rgba(
          var(--v-theme-on-surface),
          .55
      );

  font-size: 10px;
}

/* =========================================================
   TABLET
========================================================= */

@media (
max-width: 1200px
) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .search-panel,
  .document-column {
    width: 100%;
  }
}

/* =========================================================
   MÓVIL
========================================================= */

@media (
max-width: 700px
) {
  .lista-precios-page {
    padding: 10px;
  }

  .page-header {
    align-items: stretch;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions :deep(
    .v-btn
  ) {
    flex: 1;
  }

  .search-box {
    grid-template-columns: 1fr;
  }

  .article-header {
    align-items: flex-start;
  }

  .plan-top {
    align-items: flex-start;
  }

  .plan-values {
    grid-template-columns:
        repeat(
            2,
            minmax(0, 1fr)
        );
  }

  .plan-value {
    padding: 7px;
  }

  .plan-value strong {
    font-size: 11px;
  }

  .document-toolbar {
    margin-top: 4px;
  }

  .paper {
    padding: 18px 14px;
  }

  .print-header {
    align-items: flex-start;
    flex-direction: column;

    gap: 6px;
  }

  .print-date {
    text-align: left;
  }

  /*
   * La tabla puede desplazarse
   * horizontalmente en móvil.
   */
  .price-table {
    min-width: 610px;
  }

  .editor-toolbar {
    gap: 0;
  }

  .editor-wrapper :deep(
    .tiptap-editor-content
  ) {
    min-height: 130px;

    padding: 12px;
  }

  .bottom-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .bottom-actions :deep(
    .v-btn
  ) {
    width: 100%;
  }
}

/* =========================================================
   IMPRESIÓN
========================================================= */

@media print {
  @page {
    size: letter;

    margin: 10mm;
  }

  :global(html),
  :global(body) {
    margin: 0 !important;
    padding: 0 !important;

    background:
        #ffffff !important;
  }

  :global(body *) {
    visibility: hidden;
  }

  .paper,
  .paper * {
    visibility: visible;
  }

  .no-print {
    display: none !important;
  }

  .paper {
    position: absolute;

    top: 0;
    left: 0;

    width: 100%;

    margin: 0;
    padding: 0;

    border: 0;
    border-radius: 0;

    box-shadow: none;

    background: #ffffff;
  }

  .price-table-wrapper {
    overflow: visible;
  }

  .price-table {
    width: 100%;
    min-width: 0;
  }

  .price-table thead {
    display:
        table-header-group;
  }

  .price-table tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .price-table th {
    background:
        #f3f3f3 !important;

    print-color-adjust: exact;

    -webkit-print-color-adjust:
        exact;
  }

  .document-notes {
    break-inside: auto;
  }

  .document-footer {
    break-inside: avoid;
  }
}

/* Filtros de modalidad */
.filtros-precios {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.filtros-precios :deep(.v-btn) {
  min-width: 0;
  width: 100%;
  height: 44px;
  font-size: 11px;
  font-weight: 700;
  text-transform: none;
}
@media (max-width: 700px) {
  .filtros-precios { grid-template-columns: 1fr; }
}

/* Tarjetas de artículos con fotografía principal */
.compact-product {
  overflow: hidden;
  margin-bottom: 9px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  transition: box-shadow .18s ease, border-color .18s ease;
}
.compact-product:hover {
  border-color: rgba(var(--v-theme-primary), .25);
  box-shadow: 0 4px 16px rgba(0,0,0,.045);
}
.compact-product-head {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
}
.compact-photo {
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 9px;
  color: rgba(var(--v-theme-on-surface), .35);
  background: rgba(var(--v-theme-on-surface), .045);
}
.compact-photo img { width: 100%; height: 100%; object-fit: contain; }
.compact-product-info { flex: 1; min-width: 0; }
.compact-product-name { font-size: 13px; font-weight: 800; line-height: 1.3; }
.compact-product-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  margin-top: 5px;
  font-size: 10px;
  color: rgba(var(--v-theme-on-surface), .58);
}
.compact-count { flex-shrink: 0; }
.compact-plans { padding: 0 10px 10px; display: grid; gap: 7px; }
.compact-plan {
  padding: 9px 11px;
  border: 1px solid rgba(var(--v-border-color), .18);
  border-radius: 9px;
  background: rgba(var(--v-theme-on-surface), .018);
}
.compact-plan-selected {
  border-color: rgba(var(--v-theme-success), .32);
  background: rgba(var(--v-theme-success), .045);
}
.compact-plan-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.compact-plan-label { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.compact-plan-label strong { font-size: 11.5px; line-height: 1.3; }
.compact-plan-label span { font-size: 10px; color: rgba(var(--v-theme-on-surface), .55); }
.compact-plan-data {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr .8fr;
  gap: 8px;
  margin-top: 9px;
  align-items: end;
}
.compact-plan-data > div { min-width: 0; }
.compact-plan-data small { display: block; font-size: 9px; color: rgba(var(--v-theme-on-surface), .55); }
.compact-plan-data strong { display: block; font-size: 10px; font-weight: 750; white-space: nowrap; }
.compact-primary-price strong { font-size: 14px; color: rgb(var(--v-theme-primary)); }
@media (max-width: 600px) {
  .compact-photo { width: 54px; height: 54px; flex-basis: 54px; }
  .compact-product-head { gap: 8px; padding: 9px; }
  .compact-count { display: none; }
  .compact-plan-data { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; }
}

/* TARJETAS PREMIUM */

.workspace {
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  max-width: 1800px;
}

.premium-card {
  background: #fff;
  color: #102349;
  border: 1px solid #e8edf3;
  border-radius: 16px;
  padding: 15px;
  margin-bottom: 14px;
  box-shadow: 0 4px 18px rgba(21, 41, 71, .07);
}

.premium-top {
  display: flex;
  gap: 16px;
  min-width: 0;
}

.premium-photo {
  flex: 0 0 135px;
  width: 135px;
  height: 145px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f6f8fa;
  border-radius: 12px;
  overflow: hidden;
}

.premium-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.premium-info {
  min-width: 0;
  flex: 1;
}

.premium-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.premium-title-area {
  min-width: 0;
}

.premium-category {
  display: inline-block;
  background: #d8f5ff;
  color: #009bc8;
  border-radius: 9px;
  padding: 4px 9px;
  font-size: 10px;
  font-weight: 800;
}

.premium-title-area h3 {
  font-size: 18px;
  line-height: 1.2;
  margin: 7px 0 4px;
  font-weight: 850;
}

.premium-meta {
  color: #7585a0;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.premium-count {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  border-radius: 10px;
  background: #e1f7ff;
  color: #00a0c9;
  padding: 9px;
  font-size: 11px;
  font-weight: 750;
}

.premium-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 18px;
}

.premium-spec {
  display: flex;
  gap: 8px;
  align-items: center;
  min-width: 0;
  border-right: 1px solid #e6ebf2;
  padding: 0 9px;
}

.premium-spec:first-child {
  padding-left: 0;
}

.premium-spec:last-child {
  border: 0;
}

.premium-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 35px;
  width: 35px;
  height: 35px;
  border-radius: 10px;
}

.premium-icon.blue {
  background: #e2f7ff;
  color: #00a5d4;
}

.premium-icon.purple {
  background: #efefff;
  color: #6455bf;
}

.premium-icon.green {
  background: #e0f8ec;
  color: #00a55c;
}

.premium-icon.orange {
  background: #fff1df;
  color: #e78b00;
}

.premium-spec small,
.premium-value small {
  display: block;
  color: #73839e;
  font-size: 10px;
}

.premium-spec strong {
  display: block;
  font-size: 11px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.premium-plans {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.premium-plan {
  background: linear-gradient(110deg, #f3fdf8, #f8fffc);
  border: 1px solid #c7eed9;
  border-radius: 13px;
  padding: 13px;
}

.premium-selected {
  background: linear-gradient(110deg, #eafaf1, #f5fffa);
  border-color: #9ce6bb;
}

.premium-plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.premium-plan-title {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  min-width: 0;
}

.premium-plan-title strong {
  color: #07823e;
  font-size: 14px;
  font-weight: 850;
}

.premium-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #00a551;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 9px;
}

.premium-type {
  background: #dff8e8;
  color: #008c45;
  border-radius: 30px;
  padding: 4px 9px;
  font-size: 10px;
  font-weight: 750;
}

.premium-plan-header :deep(.v-btn) {
  flex-shrink: 0;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0;
}

.premium-values {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 15px;
}

.premium-value {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 0 8px;
  border-right: 1px solid #dcece4;
}

.premium-value:first-child {
  padding-left: 0;
}

.premium-value:last-child {
  border: 0;
}

.premium-value strong {
  display: block;
  font-size: 12px;
  font-weight: 850;
  white-space: nowrap;
}

.premium-value:first-child strong {
  font-size: 15px;
}

/* RESPONSIVE */

@media (max-width: 1450px) {
  .premium-photo {
    flex-basis: 105px;
    width: 105px;
    height: 120px;
  }

  .premium-spec .premium-icon,
  .premium-value .premium-icon {
    display: none;
  }

  .premium-value {
    padding: 0 5px;
  }

  .premium-value strong {
    font-size: 11px;
  }

  .premium-value:first-child strong {
    font-size: 13px;
  }
}

@media (max-width: 1200px) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .premium-spec .premium-icon,
  .premium-value .premium-icon {
    display: inline-flex;
  }
}

@media (max-width: 700px) {
  .premium-card {
    padding: 10px;
  }

  .premium-photo {
    flex: 0 0 80px;
    width: 80px;
    height: 90px;
  }

  .premium-title-area h3 {
    font-size: 14px;
  }

  .premium-count {
    display: none;
  }

  .premium-specs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .premium-spec {
    padding: 0;
    border: 0;
  }

  .premium-spec .premium-icon {
    display: none;
  }

  .premium-values {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .premium-value {
    padding: 0;
    border: 0;
  }

  .premium-value .premium-icon {
    display: inline-flex;
  }
}

</style>

```

````
