<script setup lang="ts">
import BlogExtrasEditor from '~/components/online/BlogExtrasEditor.vue'
import {
  computed,
  onBeforeUnmount,
  ref
} from 'vue'

import {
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

const router = useRouter()
const extrasEditor = ref<InstanceType<typeof BlogExtrasEditor>>()

const service =
    PublicacionOnlineService()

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

const imagenPortada =
    ref<File | null>(null)

const portadaPreview =
    ref<string | null>(null)

const guardando = ref(false)

const errorFormulario =
    ref<string | null>(null)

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
| TIPTAP
|--------------------------------------------------------------------------
*/

const textoEditor = ref('')
const editor = new Editor({
  extensions: [
    StarterKit.configure({ underline: false, link: false }),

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
  onUpdate({ editor }) {
    textoEditor.value = editor.getText()
  },

  editorProps: {
    attributes: {
      class:
          'tiptap-editor-content'
    }
  }
})

/*
|--------------------------------------------------------------------------
| ESTADO EDITOR
|--------------------------------------------------------------------------
*/

const editorVacio = computed(()=>{
  return !textoEditor.value.trim()
})

/*
|--------------------------------------------------------------------------
| LINK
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

  imagenPortada.value =
      archivo

  if (archivo) {
    portadaPreview.value =
        URL.createObjectURL(
            archivo
        )
  }
}

const limpiarPreview = ()=>{
  if (
      portadaPreview.value
  ) {
    URL.revokeObjectURL(
        portadaPreview.value
    )
  }

  portadaPreview.value =
      null
}

/*
|--------------------------------------------------------------------------
| VALIDAR
|--------------------------------------------------------------------------
*/

const validar = ()=>{
  errorFormulario.value = null

  if (!titulo.value.trim()) {
    errorFormulario.value =
        'Debes ingresar el título de la publicación.'

    return false
  }

  if (
      editor.isEmpty ||
      !editor.getText().trim()
  ) {
    errorFormulario.value =
        'Debes escribir el contenido de la publicación.'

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

  errorFormulario.value = null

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

    if (
        imagenPortada.value
    ) {
      data.append(
          'imagen_portada',
          imagenPortada.value
      )
    }

    extrasEditor.value?.agregarAlFormulario(data)

    const response =
        await service.store(
            data
        )

    /*
     * Después de guardar volvemos
     * al listado.
     *
     * Más adelante podemos mandarlo
     * directamente a [slug].vue.
     */

    if (response?.ok) {
      router.push(
          '/apps/online_surtilainez/publicaciones'
      )
    }

  } catch (error: any) {

    console.error(
        'Error guardando publicación:',
        error
    )

    errorFormulario.value =
        error?.response?.data
            ?.message ||
        'No fue posible guardar la publicación.'

  } finally {
    guardando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| VOLVER
|--------------------------------------------------------------------------
*/

const volver = ()=>{
  router.push(
      '/apps/online_surtilainez/publicaciones'
  )
}

/*
|--------------------------------------------------------------------------
| DESTROY
|--------------------------------------------------------------------------
*/

onBeforeUnmount(()=>{
  limpiarPreview()

  editor.destroy()
})
</script>

<template>
  <div class="publication-editor-page">
    <header class="page-header">
      <div>
        <v-btn variant="text" prepend-icon="mdi-arrow-left" class="back-link px-0" @click="volver">Publicaciones</v-btn>
        <h1 class="page-title">Nueva publicación</h1>
      </div>
      <v-btn color="primary" rounded="lg" prepend-icon="mdi-content-save-outline"
          :loading="guardando" @click="guardar">
        {{ estado === 'PUBLICADO' ? 'Publicar' : 'Guardar publicación' }}
      </v-btn>
    </header>

    <!-- ERROR -->
    <v-alert
        v-if="errorFormulario"
        type="error"
        variant="tonal"
        closable
        class="mb-5"
        @click:close="
          errorFormulario = null
        "
    >
      {{ errorFormulario }}
    </v-alert>

    <v-row>

      <!-- ================================================= -->
      <!-- CONTENIDO -->
      <!-- ================================================= -->

      <v-col
          cols="12"
          md="8"
      >

        <!-- INFORMACIÓN -->
        <v-card
            variant="flat"
            rounded="xl"
            class="mb-4"
        >

          <v-card-title class="pa-5">
            Encabezado
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">

            <v-text-field
                v-model="titulo"
                label="Título de la publicación"
                placeholder="Ej. Nueva promoción disponible"
                variant="outlined"
                maxlength="255"
                counter
                autofocus
            />

            <v-textarea
                v-model="resumen"
                label="Resumen"
                placeholder="Una descripción corta para mostrar en tarjetas y resultados..."
                variant="outlined"
                rows="3"
                auto-grow
                maxlength="2000"
                counter
                hint="Este texto se mostrará como introducción de la publicación."
                persistent-hint
            />

          </v-card-text>

        </v-card>

        <!-- EDITOR -->
        <v-card
            variant="flat"
            rounded="xl"
        >

          <v-card-title class="pa-5">

            <div>
              <div>
                Contenido
              </div>

              <div
                  class="text-caption text-medium-emphasis"
              >
                Escribe y da formato al
                contenido de la publicación.
              </div>
            </div>

          </v-card-title>

          <v-divider />

          <!-- TOOLBAR -->
          <div class="editor-toolbar">

            <!-- DESHACER -->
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

            <!-- PÁRRAFO -->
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

            <div class="toolbar-separator" />

            <!-- FORMATO -->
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

            <v-btn
                icon="mdi-format-strikethrough"
                variant="text"
                size="small"
                :color="
                  editor.isActive(
                    'strike'
                  )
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

            <!-- ALINEACIÓN -->
            <v-btn
                icon="mdi-format-align-left"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign(
                      'left'
                    )
                    .run()
                "
            />

            <v-btn
                icon="mdi-format-align-center"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign(
                      'center'
                    )
                    .run()
                "
            />

            <v-btn
                icon="mdi-format-align-right"
                variant="text"
                size="small"
                @click="
                  editor
                    .chain()
                    .focus()
                    .setTextAlign(
                      'right'
                    )
                    .run()
                "
            />

            <div class="toolbar-separator" />

            <!-- LISTAS -->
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
                v-if="
                  editor.isActive('link')
                "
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
          <div class="editor-wrapper" :class="{ 'editor-vacio': editorVacio }">

            <EditorContent
                :editor="editor"
            />

          </div>

          <v-divider />

          <div class="editor-footer">

            <span>
              {{ textoEditor.length }}
              caracteres
            </span>

            <span
                v-if="editorVacio"
                class="text-error"
            >
              El contenido es obligatorio
            </span>

          </div>

        </v-card>

      </v-col>

      <!-- ================================================= -->
      <!-- CONFIGURACIÓN -->
      <!-- ================================================= -->

      <v-col
          cols="12"
          md="4"
      >

        <!-- PUBLICACIÓN -->
        <v-card
            variant="flat"
            rounded="xl"
            class="mb-4"
        >

          <v-card-title>
            Configuración
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">

            <v-select
                v-model="tipo"
                :items="tipos"
                label="Tipo de publicación"
                variant="outlined"
            />

            <v-select
                v-model="estado"
                :items="estados"
                label="Estado"
                variant="outlined"
            />

            <div
                class="d-flex align-center justify-space-between ga-4"
            >

              <div>

                <div
                    class="text-subtitle-2 font-weight-bold"
                >
                  Destacar publicación
                </div>

                <div
                    class="text-caption text-medium-emphasis"
                >
                  Podrá aparecer en espacios
                  destacados del sitio web.
                </div>

              </div>

              <v-switch
                  v-model="destacado"
                  color="primary"
                  inset
                  hide-details
              />

            </div>

          </v-card-text>

        </v-card>

        <!-- PORTADA -->
        <v-card
            variant="flat"
            rounded="xl"
            class="mb-4"
        >

          <v-card-title>
            Imagen de portada
          </v-card-title>

          <v-divider />

          <!-- PREVIEW -->
          <div
              v-if="portadaPreview"
              class="cover-preview"
          >

            <img
                :src="portadaPreview"
                alt="Portada"
            />

            <v-btn
                class="remove-cover"
                icon="mdi-close"
                color="error"
                size="small"
                @click="
                  seleccionarPortada(
                    null
                  )
                "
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
                label="Seleccionar portada"
                variant="outlined"
                prepend-icon=""
                prepend-inner-icon="mdi-image-plus-outline"
                show-size
                hint="JPG, PNG o WebP. Máximo 10 MB."
                persistent-hint
                @update:model-value="
                  seleccionarPortada
                "
            />

          </v-card-text>

        </v-card>

        <section class="publicacion-preview" aria-label="Vista previa de la publicación">
          <img v-if="portadaPreview" :src="portadaPreview" alt="" class="publicacion-preview-imagen">
          <div class="publicacion-preview-texto">
            <span class="publicacion-preview-tipo">{{ tipos.find(opcion => opcion.value === tipo)?.title }}</span>
            <h2>{{ titulo.trim() || 'Título de la publicación' }}</h2>
            <p v-if="resumen.trim()">{{ resumen.trim() }}</p>
            <p class="publicacion-visibilidad">{{ estado === 'PUBLICADO' ? 'Visible en el blog al guardar.' : estado === 'BORRADOR' ? 'Se guardará como borrador.' : 'Se guardará oculta.' }}</p>
          </div>
        </section>

      </v-col>

    </v-row>
    <BlogExtrasEditor ref="extrasEditor" />

  </div>
</template>

<style scoped>
.publication-editor-page {
  max-width: 1500px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.page-kicker {
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.page-title {
  margin: 2px 0 0;
  font-size: 25px;
  line-height: 1.2;
}

/*
|--------------------------------------------------------------------------
| EDITOR
|--------------------------------------------------------------------------
*/

.editor-toolbar {
  position: sticky;
  top: 0;
  z-index: 5;

  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 2px;

  padding: 8px 10px;

  background:
      rgb(var(--v-theme-surface));

  border-bottom:
      1px solid rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.toolbar-separator {
  width: 1px;
  height: 24px;
  margin: 0 5px;
  background:
      rgba(
          var(--v-border-color),
          var(--v-border-opacity)
      );
}

.editor-wrapper {
  min-height: 550px;
  background:
      rgb(var(--v-theme-surface));
}

.editor-wrapper :deep(
  .tiptap-editor-content
) {
  min-height: 550px;
  padding: 28px 32px;
  outline: none;

  font-size: 16px;
  line-height: 1.75;
}

.editor-wrapper :deep(
  .tiptap-editor-content p
) {
  margin-bottom: 1em;
}

.editor-wrapper :deep(
  .tiptap-editor-content h2
) {
  margin:
      1.3em 0 .5em;
  font-size: 28px;
  line-height: 1.25;
}

.editor-wrapper :deep(
  .tiptap-editor-content h3
) {
  margin:
      1.2em 0 .5em;
  font-size: 22px;
  line-height: 1.3;
}

.editor-wrapper :deep(
  .tiptap-editor-content ul
),
.editor-wrapper :deep(
  .tiptap-editor-content ol
) {
  margin: 1em 0;
  padding-left: 28px;
}

.editor-wrapper :deep(
  .tiptap-editor-content blockquote
) {
  margin: 20px 0;
  padding:
      12px 18px;

  border-left:
      4px solid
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
  cursor: pointer;
}

.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 8px 15px;

  color: rgba(
      var(--v-theme-on-surface),
      .55
  );

  font-size: 11px;
}

/*
|--------------------------------------------------------------------------
| PORTADA
|--------------------------------------------------------------------------
*/

.cover-preview {
  position: relative;
  height: 250px;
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

  font-size: 12px;
}

/*
|--------------------------------------------------------------------------
| RESPONSIVE
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  .publication-editor-page {
    padding: 12px !important;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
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

/* =========================================================
   TOOLBAR DEL EDITOR
   ========================================================= */

.editor-toolbar {
  background: #ffffff;
}

/* Botones normales */
.editor-toolbar :deep(.v-btn) {
  color: #263238 !important;
}

/* Iconos normales */
.editor-toolbar :deep(.v-icon) {
  color: #263238 !important;
  opacity: 1 !important;
}

/* Texto P, H2, H3, etc. */
.editor-toolbar :deep(.v-btn__content) {
  color: #263238 !important;
  opacity: 1 !important;
}

/* Cuando nosotros mandamos color primary */
.editor-toolbar :deep(.text-primary) {
  color: rgb(var(--v-theme-primary)) !important;
}

.editor-toolbar :deep(.text-primary .v-icon),
.editor-toolbar :deep(.text-primary .v-btn__content) {
  color: rgb(var(--v-theme-primary)) !important;
}

/* Hover */
.editor-toolbar :deep(.v-btn:hover) {
  color: rgb(var(--v-theme-primary)) !important;
}

.editor-toolbar :deep(.v-btn:hover .v-icon),
.editor-toolbar :deep(.v-btn:hover .v-btn__content) {
  color: rgb(var(--v-theme-primary)) !important;
}

/* Botones deshabilitados */
.editor-toolbar :deep(.v-btn--disabled) {
  opacity: .35 !important;
}

.editor-toolbar :deep(.v-btn--disabled .v-icon),
.editor-toolbar :deep(.v-btn--disabled .v-btn__content) {
  color: #607d8b !important;
}

/* Separadores */
.toolbar-separator {
  width: 1px;
  height: 26px;
  margin: 0 5px;
  background: #cfd8dc;
}

.publication-editor-page { max-width: 1380px; padding: clamp(14px, 3vw, 40px); }
.page-header {
  margin-bottom: 24px;
  padding: clamp(18px, 3vw, 28px);
  border-radius: 20px;
  background: #102b49;
  color: white;
  align-items: flex-end;
}
.page-title { font-size: clamp(1.55rem, 4vw, 2.15rem); font-weight: 750; }
.back-link { color: #e6eef9; text-transform: none; }
.publication-editor-page :deep(.v-card) { border: 1px solid rgba(var(--v-border-color), .16); border-radius: 16px; }
.publication-editor-page :deep(.v-card-title) { font-size: 1.08rem; font-weight: 700; }
.editor-wrapper, .editor-wrapper :deep(.tiptap-editor-content) { min-height: 340px; }
.editor-vacio :deep(.tiptap-editor-content p:first-child::before) {
  content: 'Escribe aquí el contenido de la publicación…';
  float: left;
  height: 0;
  opacity: .55;
  pointer-events: none;
}
.publicacion-preview { overflow: hidden; border: 1px solid rgba(var(--v-border-color), .16); border-radius: 16px; background: rgb(var(--v-theme-surface)); }
.publicacion-preview-imagen { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; }
.publicacion-preview-texto { padding: 18px; overflow-wrap: anywhere; }
.publicacion-preview-tipo { font-size: .78rem; font-weight: 700; color: rgb(var(--v-theme-primary)); }
.publicacion-preview h2 { font-size: 1.15rem; line-height: 1.35; margin-block: 5px; }
.publicacion-preview p { font-size: .875rem; }
.publicacion-visibilidad { opacity: .72; margin-top: .8rem; }
@media (max-width: 600px) {
  .page-header { align-items: stretch; gap: 16px; }
  .page-header > .v-btn { width: 100%; }
  .editor-wrapper :deep(.tiptap-editor-content) { padding: 16px; }
}

</style>
