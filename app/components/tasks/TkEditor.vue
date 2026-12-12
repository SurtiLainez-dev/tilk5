<template>
  <div class="tk-editor">
    <div class="tk-editor-barra" aria-label="Formato del contenido">
      <v-btn icon="mdi-format-bold" size="small" variant="text" aria-label="Negrita" title="Negrita" @click="editor?.chain().focus().toggleBold().run()" />
      <v-btn icon="mdi-format-italic" size="small" variant="text" aria-label="Cursiva" title="Cursiva" @click="editor?.chain().focus().toggleItalic().run()" />
      <v-btn icon="mdi-format-header-2" size="small" variant="text" aria-label="Encabezado" title="Encabezado" @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()" />
      <v-btn icon="mdi-format-list-numbered" size="small" variant="text" aria-label="Pasos numerados" title="Pasos numerados" @click="editor?.chain().focus().toggleOrderedList().run()" />
      <v-btn icon="mdi-format-list-bulleted" size="small" variant="text" aria-label="Viñetas" title="Viñetas" @click="editor?.chain().focus().toggleBulletList().run()" />
      <v-btn icon="mdi-image-plus-outline" size="small" variant="text" aria-label="Insertar imagen" title="Insertar imagen" @click="emit('imagen')" />
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { Node } from '@tiptap/vue-3'
import { EditorContent, useEditor, VueNodeViewRenderer } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import TkImagenEditor from './TkImagenEditor.vue'

const model = defineModel<string>({ required: true })
const emit = defineEmits<{ imagen: [] }>()
const imagen = Node.create({
  name: 'imagenTk',
  group: 'block',
  atom: true,
  addAttributes() {
    return { src: { default: null }, alt: { default: '' }, preview: { default: null, rendered: false } }
  },
  parseHTML() { return [{ tag: 'img[src^="tk-archivo:"]' }] },
  renderHTML({ HTMLAttributes }) { return ['img', HTMLAttributes] },
  addNodeView() { return VueNodeViewRenderer(TkImagenEditor) },
})
const editor = useEditor({
  content: model.value,
  extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: false }), imagen],
  onUpdate: ({ editor }) => { model.value = editor.getHTML() },
})

function insertarImagen(id: string, nombre: string, url: string) {
  editor.value?.chain().focus().insertContent({ type: 'imagenTk', attrs: { src: 'tk-archivo:' + id, alt: nombre, preview: url } }).run()
}

defineExpose({ insertarImagen })
</script>

<style scoped>
.tk-editor { border: 1px solid rgba(var(--v-theme-on-surface), .22); border-radius: 10px; overflow: hidden; }
.tk-editor-barra { display: flex; flex-wrap: wrap; gap: .15rem; border-bottom: 1px solid rgba(var(--v-theme-on-surface), .18); padding: .25rem; }
.tk-editor :deep(.tiptap) { padding: .8rem 1rem; min-height: 160px; overflow-wrap: anywhere; outline-offset: -3px; }
.tk-editor :deep(.tiptap :is(ol,ul)) { padding-left: 1.5rem; }
</style>
