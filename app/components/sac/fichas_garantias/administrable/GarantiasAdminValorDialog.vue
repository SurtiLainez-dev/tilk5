
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type Campo = {
  id: number
  nombre: string
  tipo: string
  opciones?: Array<{
    etiqueta: string
    valor: string
    activo?: boolean | number
  }>
}

type Ficha = {
  id: number
  cod?: string
  campos_dinamicos?: Record<string, any>
  [key: string]: any
}

const props = defineProps<{
  modelValue: boolean
  ficha: Ficha | null
  campo: Campo | null
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  guardado: [fichaId: number, campoId: number, valor: any]
}>()

const { $api } = useNuxtApp()

const valor = ref<string | null>(null)
const error = ref('')
const guardando = ref(false)

const opciones = computed(() =>
    (props.campo?.opciones || [])
        .filter(o => o.activo !== false && o.activo !== 0)
        .map(o => ({
          title: o.etiqueta,
          value: o.valor
        }))
)

watch(
    () => [props.modelValue, props.ficha, props.campo] as const,
    () => {
      if (!props.modelValue || !props.ficha || !props.campo) return

      const actual = props.ficha.campos_dinamicos?.[
          String(props.campo.id)
          ]

      valor.value = actual === null || actual === undefined
          ? null
          : String(actual)

      error.value = ''
    },
    { immediate: true }
)

async function guardar() {
  if (!props.ficha || !props.campo) return

  guardando.value = true
  error.value = ''

  try {
    const nuevoValor = valor.value === '' ? null : valor.value

    const { data } = await $api.put(
        `/sac/garantias/${props.ficha.id}/campos/${props.campo.id}`,
        { valor: nuevoValor }
    )

    if (!data.ok) {
      throw new Error(data.message || 'No se pudo guardar el dato.')
    }

    emit(
        'guardado',
        props.ficha.id,
        props.campo.id,
        data.data?.valor ?? nuevoValor
    )

    emit('update:modelValue', false)
  } catch (e: any) {
    error.value =
        e?.response?.data?.message ||
        e?.message ||
        'No se pudo guardar el valor.'
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <v-dialog
      :model-value="modelValue"
      max-width="440"
      persistent
      @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="text-subtitle-1">
        Editar dato de garantía
      </v-card-title>

      <v-divider />

      <v-card-text v-if="campo && ficha">
        <div class="text-caption text-medium-emphasis mb-3">
          Ficha {{ ficha.cod }} · {{ campo.nombre }}
        </div>

        <v-select
            v-if="campo.tipo === 'select'"
            v-model="valor"
            :items="opciones"
            label="Seleccionar valor"
            variant="outlined"
            density="compact"
            clearable
        />

        <v-select
            v-else-if="campo.tipo === 'boolean'"
            v-model="valor"
            :items="[
            { title: 'Sí', value: '1' },
            { title: 'No', value: '0' }
          ]"
            label="Valor"
            variant="outlined"
            density="compact"
            clearable
        />

        <v-text-field
            v-else-if="campo.tipo === 'fecha'"
            v-model="valor"
            type="date"
            label="Fecha"
            variant="outlined"
            density="compact"
        />

        <v-text-field
            v-else-if="campo.tipo === 'numero'"
            v-model="valor"
            type="number"
            label="Número"
            variant="outlined"
            density="compact"
        />

        <v-textarea
            v-else
            v-model="valor"
            label="Texto"
            variant="outlined"
            density="compact"
            rows="3"
            maxlength="2000"
        />

        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
        >
          {{ error }}
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3">
        <v-spacer />

        <v-btn
            variant="text"
            :disabled="guardando"
            @click="emit('update:modelValue', false)"
        >
          Cancelar
        </v-btn>

        <v-btn
            color="primary"
            :loading="guardando"
            @click="guardar"
        >
          Guardar dato
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
