<template>
  <fieldset class="editor">
    <legend>{{ label }}</legend>
    <div class="d-flex flex-wrap ga-1 mb-2 align-center">
      <v-btn v-for="emoji in emojis" :key="emoji" size="small" variant="text"
             :aria-label="'Insertar ' + emoji" @click="insertar(emoji)">{{ emoji }}</v-btn>
    </div>
    <div class="superficie-editor">
      <div ref="resaltado" class="resaltado" aria-hidden="true"><template v-for="(parte, i) in partes" :key="i"><mark v-if="parte.campo" :style="tinte(parte.campo)">{{ parte.texto }}</mark><template v-else>{{ parte.texto }}</template></template>{{ '\u200b' }}</div>
      <textarea ref="area" :value="modelValue" :maxlength="limite" :aria-label="label"
                @scroll="sincronizarDesplazamiento" @input="actualizar(($event.target as HTMLTextAreaElement).value)" />
    </div>
    <div class="text-caption text-right">{{ modelValue.length }} / {{ limite }}</div>
    <section class="variables-disponibles">
      <h3>Variables disponibles</h3>
      <v-list density="compact" bg-color="transparent">
        <v-list-item v-for="(fuente, campo) in fuentes" :key="campo" :title="variable(campo)" :subtitle="fuente"
                     @click="insertar(variable(campo))">
          <template #prepend><span class="muestra-variable" :style="tinte(campo)" aria-hidden="true" /></template>
          <template #append><v-chip size="small" :style="tinte(campo)">{{ conteos[campo] || 0 }} {{ conteos[campo] === 1 ? 'uso' : 'usos' }}</v-chip></template>
        </v-list-item>
      </v-list>
    </section>
  </fieldset>
</template>

<script setup lang="ts">
const props = defineProps<{ label: string; modelValue: string; fuentes: Record<string, string>; limite: number }>()
const emit = defineEmits<{ 'update:modelValue': [valor: string] }>()
const emojis = ['👋', '📅', '💬', '📞', '💳', '✅', '⚠️']
const area = ref<HTMLTextAreaElement>()
const resaltado = ref<HTMLDivElement>()
const actualizar = (valor: string) => emit('update:modelValue', valor)
const variable = (campo: string) => '{{' + campo + '}}'
const colores = [205, 273, 144, 36, 330, 10, 172, 58, 232, 302]
const tonos = computed(() => Object.fromEntries(Object.keys(props.fuentes).map((campo, i) => [campo, colores[i] ?? (i * 137) % 360])))
const tinte = (campo: string) => ({ backgroundColor: 'hsl(' + tonos.value[campo] + ' 82% 53% / .27)' })
const partes = computed(() => {
  const fragmentos: { texto: string; campo?: string }[] = []
  let desde = 0
  for (const match of props.modelValue.matchAll(/\{\{\s*(\w+)\s*\}\}/g)) {
    const campo = match[1]!
    if (!Object.hasOwn(props.fuentes, campo)) continue
    fragmentos.push({ texto: props.modelValue.slice(desde, match.index) }, { texto: match[0], campo })
    desde = match.index + match[0].length
  }
  fragmentos.push({ texto: props.modelValue.slice(desde) })
  return fragmentos
})
const conteos = computed(() => {
  const resultado: Record<string, number> = {}
  for (const { campo } of partes.value) {
    if (campo) resultado[campo] = (resultado[campo] ?? 0) + 1
  }
  return resultado
})
function sincronizarDesplazamiento() {
  if (!area.value || !resaltado.value) return
  resaltado.value.scrollTop = area.value.scrollTop
  resaltado.value.scrollLeft = area.value.scrollLeft
}
watch(() => props.modelValue, sincronizarDesplazamiento, { flush: 'post' })

async function insertar(valor: string) {
  if (!area.value) return
  const inicio = area.value.selectionStart
  const fin = area.value.selectionEnd
  const resultado = props.modelValue.slice(0, inicio) + valor + props.modelValue.slice(fin)
  if (resultado.length > props.limite) return
  actualizar(resultado)
  await nextTick()
  area.value.focus()
  area.value.setSelectionRange(inicio + valor.length, inicio + valor.length)
}
</script>

<style scoped>
.editor { border: 1px solid rgba(var(--v-theme-on-surface), .35); border-radius: 8px; padding: 10px; min-width: 0; }
legend { padding-inline: 5px; font-size: .9rem; }
.superficie-editor { position: relative; border-radius: 6px; background: rgba(var(--v-theme-on-surface), .035); }
textarea, .resaltado {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: .75rem;
  font: inherit;
  line-height: 1.55;
  letter-spacing: normal;
  word-spacing: normal;
  font-kerning: none;
  font-variant-ligatures: none;
  text-align: start;
  text-indent: 0;
  text-transform: none;
  tab-size: 4;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: normal;
  scrollbar-gutter: stable;
  border: 1px solid transparent;
  border-radius: 6px;
}
textarea { position: relative; min-height: clamp(12rem, 32dvh, 21rem); resize: vertical; color: inherit; background: transparent; border-color: rgba(var(--v-theme-on-surface), .2); }
.resaltado { position: absolute; inset: 0; overflow: hidden; pointer-events: none; color: transparent; }
.resaltado mark { display: inline; margin: 0; padding: 0; border: 0; font: inherit; letter-spacing: inherit; word-spacing: inherit; color: transparent; border-radius: .2rem; }
.muestra-variable { display: block; width: .85rem; height: .85rem; margin-inline-end: .75rem; border-radius: 50%; }
textarea:focus-visible { outline: 2px solid rgb(var(--v-theme-primary)); outline-offset: 1px; }
.variables-disponibles { margin-top: 1rem; padding: .9rem; border-radius: 10px; background: rgba(var(--v-theme-primary), .07); }
.variables-disponibles h3 { font-size: .95rem; }
</style>
