<script setup lang="ts">
import BlogExtrasEditor from '~/components/online/BlogExtrasEditor.vue'
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref
} from 'vue'

import {
  useRoute,
  useRouter
} from 'vue-router'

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
  PublicacionOnlineService
} from '~/services/online/publicacion.service'

interface Publicacion {
  id: number
  titulo: string
  slug: string
  resumen: string | null
  contenido: string
  imagen_portada: string | null
  autor_id: number | null
  tipo: string
  estado: string
  destacado: boolean | number
  lecturas: number
  likes: number
  dislikes: number
  fecha_publicacion: string | null
  created_at: string
  updated_at: string
}

const route = useRoute()
const extrasEditor = ref<InstanceType<typeof BlogExtrasEditor>>()
const datosExtras = ref<InstanceType<typeof BlogExtrasEditor>['$props']['inicial']>()
const router = useRouter()

const service =
    PublicacionOnlineService()

const slug = computed(()=>{
  return String(
      route.params.slug || ''
  )
})

/*
|--------------------------------------------------------------------------
| ESTADO
|--------------------------------------------------------------------------
*/

const publicacion =
    ref<Publicacion | null>(null)

const cargando = ref(true)
const guardando = ref(false)

const error =
    ref<string | null>(null)

const guardadoCorrecto =
    ref(false)

/*
|--------------------------------------------------------------------------
| FORMULARIO
|--------------------------------------------------------------------------
*/

const titulo = ref('')
const resumen = ref('')
const tipo = ref('NOTICIA')
const estado = ref('BORRADOR')
const destacado = ref(false)

const portadaActual =
    ref<string | null>(null)

const nuevaPortada =
    ref<File | null>(null)

const portadaPreview =
    ref<string | null>(null)

const eliminarPortada =
    ref(false)

/*
|--------------------------------------------------------------------------
| OPCIONES
|--------------------------------------------------------------------------
*/

const tipos = [
  {
    title: 'Noticia',
    value: 'NOTICIA'
  },
  {
    title: 'Promoción',
    value: 'PROMOCION'
  },
  {
    title: 'Informativo',
    value: 'INFORMATIVO'
  },
  {
    title: 'Evento',
    value: 'EVENTO'
  }
]

const estados = [
  {
    title: 'Borrador',
    value: 'BORRADOR'
  },
  {
    title: 'Publicado',
    value: 'PUBLICADO'
  },
  {
    title: 'Oculto',
    value: 'OCULTO'
  }
]

/*
|--------------------------------------------------------------------------
| EDITOR
|--------------------------------------------------------------------------
*/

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
  }
})

/*
|--------------------------------------------------------------------------
| CARGAR
|--------------------------------------------------------------------------
*/

const cargar = async ()=>{
  cargando.value = true
  error.value = null

  try {

    const response =
        await service.show(
            slug.value
        )

    const data =
        response?.data

    if (!data) {
      throw new Error(
          'Publicación no encontrada'
      )
    }

    publicacion.value =
        data
    datosExtras.value = data

    titulo.value =
        data.titulo || ''

    resumen.value =
        data.resumen || ''

    tipo.value =
        data.tipo || 'NOTICIA'

    estado.value =
        data.estado || 'BORRADOR'

    destacado.value =
        Boolean(data.destacado)

    portadaActual.value =
        data.imagen_portada || null

    editor.commands.setContent(
        data.contenido || ''
    )

  } catch (e: any) {

    console.error(
        'Error cargando publicación:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No fue posible cargar la publicación.'

  } finally {
    cargando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| ENLACE
|--------------------------------------------------------------------------
*/

const agregarLink = ()=>{
  const anterior =
      editor.getAttributes(
          'link'
      ).href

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
| PORTADA
|--------------------------------------------------------------------------
*/

const limpiarPreview = ()=>{
  if (portadaPreview.value) {
    URL.revokeObjectURL(
        portadaPreview.value
    )
  }

  portadaPreview.value = null
}

const seleccionarPortada = (
    value:
        File |
        File[] |
        null
)=>{
  limpiarPreview()

  let archivo:
      File |
      null = null

  if (Array.isArray(value)) {
    archivo =
        value.length
            ? value[0]
            : null
  } else {
    archivo = value
  }

  nuevaPortada.value =
      archivo

  if (archivo) {

    eliminarPortada.value =
        false

    portadaPreview.value =
        URL.createObjectURL(
            archivo
        )
  }
}

const quitarPortada = ()=>{
  limpiarPreview()

  nuevaPortada.value =
      null

  portadaActual.value =
      null

  eliminarPortada.value =
      true
}

/*
|--------------------------------------------------------------------------
| PORTADA A MOSTRAR
|--------------------------------------------------------------------------
*/

const portadaVisible =
    computed(()=>{
      return (
          portadaPreview.value ||
          portadaActual.value
      )
    })

/*
|--------------------------------------------------------------------------
| VALIDAR
|--------------------------------------------------------------------------
*/

const validar = ()=>{
  error.value = null

  if (!titulo.value.trim()) {
    error.value =
        'Debes ingresar el título.'

    return false
  }

  if (
      editor.isEmpty ||
      !editor.getText().trim()
  ) {
    error.value =
        'Debes escribir el contenido.'

    return false
  }

  return true
}

/*
|--------------------------------------------------------------------------
| GUARDAR
|--------------------------------------------------------------------------
*/

const guardar = async ()=>{
  if (!validar()) {
    return
  }

  guardando.value = true
  guardadoCorrecto.value = false
  error.value = null

  try {

    const data =
        new FormData()

    data.append(
        'titulo',
        titulo.value.trim()
    )

    data.append(
        'resumen',
        resumen.value.trim()
    )

    data.append(
        'contenido',
        editor.getHTML()
    )

    data.append(
        'tipo',
        tipo.value
    )

    data.append(
        'estado',
        estado.value
    )

    data.append(
        'destacado',
        destacado.value
            ? '1'
            : '0'
    )

    data.append(
        'eliminar_portada',
        eliminarPortada.value
            ? '1'
            : '0'
    )

    if (
        nuevaPortada.value
        instanceof File
    ) {
      data.append(
          'imagen_portada',
          nuevaPortada.value,
          nuevaPortada.value.name
      )
    }

    extrasEditor.value?.agregarAlFormulario(data)

    const response =
        await service.update(
            slug.value,
            data
        )

    const actualizada =
        response?.data

    if (!actualizada) {
      return
    }

    publicacion.value =
        actualizada
    datosExtras.value = actualizada

    portadaActual.value =
        actualizada.imagen_portada ||
        null

    nuevaPortada.value =
        null

    eliminarPortada.value =
        false

    limpiarPreview()

    guardadoCorrecto.value =
        true

    /*
     * Si cambió el título, Laravel
     * puede haber generado otro slug.
     */

    if (
        actualizada.slug &&
        actualizada.slug !==
        slug.value
    ) {
      await router.replace(
          `/apps/online_surtilainez/publicaciones/${actualizada.slug}`
      )
    }

  } catch (e: any) {

    console.error(
        'Error actualizando publicación:',
        e
    )

    error.value =
        e?.response?.data?.message ||
        'No fue posible guardar los cambios.'

  } finally {
    guardando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| NAVEGACIÓN
|--------------------------------------------------------------------------
*/

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez/publicaciones'
  )
}

/*
|--------------------------------------------------------------------------
| FECHA
|--------------------------------------------------------------------------
*/

const formatearFecha = (
    fecha: string | null | undefined
)=>{
  if (!fecha) {
    return '—'
  }

  return new Intl.DateTimeFormat(
      'es-HN',
      {
        dateStyle: 'medium',
        timeStyle: 'short'
      }
  ).format(
      new Date(fecha)
  )
}

/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(()=>{
  cargar()
})

onBeforeUnmount(()=>{
  limpiarPreview()
  editor.destroy()
})
</script>

<template>
  <div class="publication-page pa-5">

    <!-- CARGANDO -->
    <div
        v-if="cargando"
        class="loading-page"
    >
      <v-progress-circular
          indeterminate
          color="primary"
          size="42"
      />

      <div class="mt-3 text-medium-emphasis">
        Cargando publicación...
      </div>
    </div>

    <template v-else>

      <!-- HEADER -->
      <div class="page-header mb-5">

        <div class="header-left">

          <v-btn
              variant="outlined"
              prepend-icon="mdi-arrow-left"
              @click="volver"
          >
            Volver
          </v-btn>

          <div>

            <div class="page-kicker">
              Publicaciones
            </div>

            <h1 class="page-title">
              Editar publicación
            </h1>

            <div
                v-if="publicacion"
                class="page-slug"
            >
              /{{ publicacion.slug }}
            </div>

          </div>

        </div>

        <v-btn
            color="primary"
            prepend-icon="mdi-content-save-outline"
            size="large"
            :loading="guardando"
            @click="guardar"
        >
          Guardar cambios
        </v-btn>

      </div>

      <!-- ERROR -->
      <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          closable
          class="mb-4"
          @click:close="error = null"
      >
        {{ error }}
      </v-alert>

      <!-- OK -->
      <v-alert
          v-if="guardadoCorrecto"
          type="success"
          variant="tonal"
          closable
          class="mb-4"
          @click:close="
            guardadoCorrecto = false
          "
      >
        Cambios guardados correctamente.
      </v-alert>

      <v-row>

        <!-- =============================================== -->
        <!-- IZQUIERDA -->
        <!-- =============================================== -->

        <v-col
            cols="12"
            lg="8"
        >

          <!-- INFORMACIÓN -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title class="pa-5">
              Información
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-5">

              <v-text-field
                  v-model="titulo"
                  label="Título"
                  variant="outlined"
                  maxlength="255"
                  counter
              />

              <v-textarea
                  v-model="resumen"
                  label="Resumen"
                  variant="outlined"
                  rows="3"
                  auto-grow
                  maxlength="2000"
                  counter
                  hint="Texto que aparecerá como introducción."
                  persistent-hint
              />

            </v-card-text>

          </v-card>

          <!-- CONTENIDO -->
          <v-card
              variant="outlined"
              rounded="lg"
          >

            <v-card-title class="pa-5">
              Contenido
            </v-card-title>

            <v-divider />

            <!-- TOOLBAR -->
            <div class="editor-toolbar">

              <div class="toolbar-group">

                <v-btn
                    icon="mdi-undo"
                    variant="text"
                    size="small"
                    title="Deshacer"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .undo()
                        .run()
                    "
                />

                <v-btn
                    icon="mdi-redo"
                    variant="text"
                    size="small"
                    title="Rehacer"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .redo()
                        .run()
                    "
                />

              </div>

              <div class="toolbar-separator" />

              <div class="toolbar-group">

                <v-btn
                    variant="text"
                    size="small"
                    :color="
                      editor.isActive('paragraph')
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

              </div>

              <div class="toolbar-separator" />

              <div class="toolbar-group">

                <v-btn
                    icon="mdi-format-bold"
                    variant="text"
                    size="small"
                    title="Negrita"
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

                <v-btn
                    icon="mdi-format-italic"
                    variant="text"
                    size="small"
                    title="Cursiva"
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

                <v-btn
                    icon="mdi-format-underline"
                    variant="text"
                    size="small"
                    title="Subrayado"
                    :color="
                      editor.isActive('underline')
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

                <v-btn
                    icon="mdi-format-strikethrough"
                    variant="text"
                    size="small"
                    title="Tachado"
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

              </div>

              <div class="toolbar-separator" />

              <!-- LISTAS -->
              <div class="toolbar-group">

                <v-btn
                    variant="text"
                    size="small"
                    title="Lista con viñetas"
                    :color="
                      editor.isActive('bulletList')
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
                >
                  <v-icon
                      icon="mdi-format-list-bulleted"
                      class="mr-1"
                  />

                  Lista
                </v-btn>

                <v-btn
                    variant="text"
                    size="small"
                    title="Lista numerada"
                    :color="
                      editor.isActive('orderedList')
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
                >
                  <v-icon
                      icon="mdi-format-list-numbered"
                      class="mr-1"
                  />

                  1. 2. 3.
                </v-btn>

              </div>

              <div class="toolbar-separator" />

              <!-- ALINEACIÓN -->
              <div class="toolbar-group">

                <v-btn
                    icon="mdi-format-align-left"
                    variant="text"
                    size="small"
                    title="Izquierda"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .setTextAlign('left')
                        .run()
                    "
                />

                <v-btn
                    icon="mdi-format-align-center"
                    variant="text"
                    size="small"
                    title="Centrar"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .setTextAlign('center')
                        .run()
                    "
                />

                <v-btn
                    icon="mdi-format-align-right"
                    variant="text"
                    size="small"
                    title="Derecha"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .setTextAlign('right')
                        .run()
                    "
                />

                <v-btn
                    icon="mdi-format-align-justify"
                    variant="text"
                    size="small"
                    title="Justificar"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .setTextAlign('justify')
                        .run()
                    "
                />

              </div>

              <div class="toolbar-separator" />

              <!-- OTROS -->
              <div class="toolbar-group">

                <v-btn
                    icon="mdi-format-quote-close"
                    variant="text"
                    size="small"
                    title="Cita"
                    :color="
                      editor.isActive('blockquote')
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

                <v-btn
                    icon="mdi-minus"
                    variant="text"
                    size="small"
                    title="Separador"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .setHorizontalRule()
                        .run()
                    "
                />

              </div>

              <div class="toolbar-separator" />

              <!-- LINK -->
              <div class="toolbar-group">

                <v-btn
                    color="primary"
                    variant="tonal"
                    size="small"
                    prepend-icon="mdi-link-variant"
                    @click="agregarLink"
                >
                  Enlace
                </v-btn>

                <v-btn
                    v-if="editor.isActive('link')"
                    icon="mdi-link-variant-off"
                    variant="text"
                    size="small"
                    color="error"
                    @click="
                      editor
                        .chain()
                        .focus()
                        .unsetLink()
                        .run()
                    "
                />

              </div>

              <div class="toolbar-separator" />

              <v-btn
                  icon="mdi-format-clear"
                  variant="text"
                  size="small"
                  title="Quitar formato"
                  @click="
                    editor
                      .chain()
                      .focus()
                      .unsetAllMarks()
                      .clearNodes()
                      .run()
                  "
              />

            </div>

            <!-- EDITOR -->
            <div class="editor-wrapper">
              <EditorContent
                  :editor="editor"
              />
            </div>

            <v-divider />

            <div class="editor-footer">
              {{ editor.getText().length }}
              caracteres
            </div>

          </v-card>

        </v-col>

        <!-- =============================================== -->
        <!-- DERECHA -->
        <!-- =============================================== -->

        <v-col
            cols="12"
            lg="4"
        >

          <!-- CONFIGURACIÓN -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title>
              Publicación
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-5">

              <v-select
                  v-model="tipo"
                  :items="tipos"
                  label="Tipo"
                  variant="outlined"
              />

              <v-select
                  v-model="estado"
                  :items="estados"
                  label="Estado"
                  variant="outlined"
              />

              <div
                  class="d-flex align-center justify-space-between"
              >

                <div>
                  <div class="font-weight-bold">
                    Destacada
                  </div>

                  <div class="text-caption text-medium-emphasis">
                    Mostrar como contenido destacado.
                  </div>
                </div>

                <v-switch
                    v-model="destacado"
                    color="primary"
                    hide-details
                    inset
                />

              </div>

            </v-card-text>

          </v-card>

          <!-- PORTADA -->
          <v-card
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title>
              Imagen de portada
            </v-card-title>

            <v-divider />

            <div
                v-if="portadaVisible"
                class="cover-preview"
            >
              <img
                  :src="portadaVisible"
                  alt="Portada"
              >

              <v-btn
                  class="remove-cover"
                  icon="mdi-close"
                  color="error"
                  size="small"
                  @click="quitarPortada"
              />
            </div>

            <div
                v-else
                class="cover-empty"
            >
              <v-icon
                  icon="mdi-image-outline"
                  size="45"
              />

              <span>
                Sin imagen de portada
              </span>
            </div>

            <v-card-text>

              <v-file-input
                  accept="image/jpeg,image/png,image/webp"
                  label="Cambiar portada"
                  variant="outlined"
                  prepend-icon=""
                  prepend-inner-icon="mdi-image-plus-outline"
                  show-size
                  @update:model-value="
                    seleccionarPortada
                  "
              />

            </v-card-text>

          </v-card>

          <!-- ESTADÍSTICAS -->
          <v-card
              v-if="publicacion"
              variant="outlined"
              rounded="lg"
              class="mb-4"
          >

            <v-card-title>
              Rendimiento
            </v-card-title>

            <v-divider />

            <v-card-text>

              <div class="metrics-grid">

                <div class="metric-card">
                  <v-icon
                      icon="mdi-eye-outline"
                  />

                  <strong>
                    {{ publicacion.lecturas }}
                  </strong>

                  <span>
                    Lecturas
                  </span>
                </div>

                <div class="metric-card">
                  <v-icon
                      icon="mdi-thumb-up-outline"
                  />

                  <strong>
                    {{ publicacion.likes }}
                  </strong>

                  <span>
                    Me gusta
                  </span>
                </div>

                <div class="metric-card">
                  <v-icon
                      icon="mdi-thumb-down-outline"
                  />

                  <strong>
                    {{ publicacion.dislikes }}
                  </strong>

                  <span>
                    No me gusta
                  </span>
                </div>

              </div>

            </v-card-text>

          </v-card>

          <!-- DATOS -->
          <v-card
              v-if="publicacion"
              variant="outlined"
              rounded="lg"
          >

            <v-card-title>
              Información del registro
            </v-card-title>

            <v-divider />

            <v-card-text>

              <div class="info-row">
                <span>ID</span>
                <strong>
                  #{{ publicacion.id }}
                </strong>
              </div>

              <div class="info-row">
                <span>Autor ID</span>
                <strong>
                  {{ publicacion.autor_id || '—' }}
                </strong>
              </div>

              <div class="info-row">
                <span>Creada</span>
                <strong>
                  {{
                    formatearFecha(
                        publicacion.created_at
                    )
                  }}
                </strong>
              </div>

              <div class="info-row">
                <span>Publicada</span>
                <strong>
                  {{
                    formatearFecha(
                        publicacion.fecha_publicacion
                    )
                  }}
                </strong>
              </div>

              <div class="info-row">
                <span>Último cambio</span>
                <strong>
                  {{
                    formatearFecha(
                        publicacion.updated_at
                    )
                  }}
                </strong>
              </div>

            </v-card-text>

          </v-card>

        </v-col>

      </v-row>
      <BlogExtrasEditor ref="extrasEditor" :inicial="datosExtras" :slug="slug" />

    </template>

  </div>
</template>

<style scoped>
.publication-page {
  max-width: 1500px;
  margin: 0 auto;
}

.loading-page {
  min-height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.page-title {
  margin: 2px 0;
  font-size: 25px;
}

.page-slug {
  color: rgba(
      var(--v-theme-on-surface),
      .55
  );
  font-size: 11px;
}

/* TOOLBAR */

.editor-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  padding: 10px 12px;
  background: #fff;
  border-bottom: 1px solid #ddd;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-separator {
  width: 1px;
  height: 27px;
  margin: 0 5px;
  background: #cfd8dc;
}

.editor-toolbar :deep(.v-btn) {
  color: #263238 !important;
}

.editor-toolbar :deep(.v-icon) {
  color: #263238 !important;
  opacity: 1 !important;
}

.editor-toolbar :deep(.v-btn__content) {
  color: #263238 !important;
}

.editor-toolbar :deep(.text-primary),
.editor-toolbar :deep(.text-primary .v-icon),
.editor-toolbar :deep(.text-primary .v-btn__content) {
  color: rgb(var(--v-theme-primary)) !important;
}

.editor-toolbar :deep(.v-btn:hover),
.editor-toolbar :deep(.v-btn:hover .v-icon) {
  color: rgb(var(--v-theme-primary)) !important;
}

/* EDITOR */

.editor-wrapper {
  min-height: 520px;
}

.editor-wrapper :deep(.tiptap-editor-content) {
  min-height: 520px;
  padding: 28px 32px;
  outline: none;
  font-size: 16px;
  line-height: 1.75;
}

.editor-wrapper :deep(.tiptap-editor-content p) {
  margin-bottom: 1em;
}

.editor-wrapper :deep(.tiptap-editor-content h2) {
  margin: 1.3em 0 .5em;
  font-size: 28px;
}

.editor-wrapper :deep(.tiptap-editor-content h3) {
  margin: 1.2em 0 .5em;
  font-size: 22px;
}

.editor-wrapper :deep(.tiptap-editor-content ol) {
  margin: 16px 0;
  padding-left: 32px;
  list-style-type: decimal;
}

.editor-wrapper :deep(.tiptap-editor-content ul) {
  margin: 16px 0;
  padding-left: 32px;
  list-style-type: disc;
}

.editor-wrapper :deep(.tiptap-editor-content li) {
  margin: 5px 0;
}

.editor-wrapper :deep(.tiptap-editor-content li p) {
  margin: 0;
}

.editor-wrapper :deep(.tiptap-editor-content blockquote) {
  margin: 20px 0;
  padding: 12px 18px;
  border-left: 4px solid
  rgb(var(--v-theme-primary));
  background: rgba(
      var(--v-theme-primary),
      .05
  );
}

.editor-wrapper :deep(.tiptap-editor-content a) {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}

.editor-footer {
  padding: 8px 15px;
  color: #78909c;
  font-size: 11px;
}

/* PORTADA */

.cover-preview {
  position: relative;
  height: 260px;
  overflow: hidden;
  background: #f5f5f5;
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-cover {
  position: absolute;
  top: 10px;
  right: 10px;
}

.cover-empty {
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  background: #f7f7f7;
  color: #9ca3af;
}

/* MÉTRICAS */

.metrics-grid {
  display: grid;
  grid-template-columns:
      repeat(3, 1fr);
  gap: 8px;
}

.metric-card {
  min-width: 0;
  padding: 12px 5px;
  text-align: center;
  border-radius: 8px;
  background: rgba(
      var(--v-theme-on-surface),
      .04
  );
}

.metric-card strong {
  display: block;
  margin-top: 4px;
  font-size: 18px;
}

.metric-card span {
  display: block;
  margin-top: 1px;
  color: #78909c;
  font-size: 10px;
}

/* INFO */

.info-row {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  padding: 9px 0;
  border-bottom: 1px solid rgba(
      var(--v-border-color),
      .15
  );
  font-size: 12px;
}

.info-row:last-child {
  border-bottom: 0;
}

.info-row span {
  color: #78909c;
}

.info-row strong {
  text-align: right;
}

/* RESPONSIVE */

@media (max-width: 600px) {
  .publication-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-left {
    align-items: flex-start;
  }

  .page-header > .v-btn {
    width: 100%;
  }

  .editor-wrapper :deep(
    .tiptap-editor-content
  ) {
    min-height: 400px;
    padding: 20px 16px;
  }
}
</style>
