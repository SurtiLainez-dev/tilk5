<template>
  <fieldset class="editor">
    <legend>{{ label }}</legend>
    <div class="d-flex flex-wrap ga-1 mb-2 align-center">
      <v-menu>
        <template #activator="{ props }">
          <v-btn v-bind="props" size="small" variant="tonal" prepend-icon="mdi-code-braces">Variable</v-btn>
        </template>
        <v-list density="compact">
          <v-list-item v-for="variable in variables" :key="variable" :title="variable" @click="insertar('{{' + variable + '}}')" />
        </v-list>
      </v-menu>
      <v-btn v-for="emoji in emojis" :key="emoji" size="small" variant="text"
             :aria-label="'Insertar ' + emoji" @click="insertar(emoji)">{{ emoji }}</v-btn>
    </div>
    <textarea ref="area" :value="modelValue" :maxlength="limite" :aria-label="label"
              @input="actualizar(($event.target as HTMLTextAreaElement).value)" />
    <div class="text-caption text-right">{{ modelValue.length }} / {{ limite }}</div>
  </fieldset>
</template>

<script setup lang="ts">
const props = defineProps<{ label: string; modelValue: string; variables: string[]; limite: number }>()
const emit = defineEmits<{ 'update:modelValue': [valor: string] }>()
const emojis = ['👋', '📅', '💬', '📞', '💳', '✅', '⚠️']
const area = ref<HTMLTextAreaElement>()
const actualizar = (valor: string) => emit('update:modelValue', valor)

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
textarea { display: block; color: inherit; background: transparent; width: 100%; min-height: 7rem; resize: vertical; padding: 4px; }
</style>
