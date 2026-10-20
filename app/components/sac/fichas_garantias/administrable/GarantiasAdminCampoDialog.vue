
<script setup lang="ts">
import { ref, watch } from 'vue'

type Opcion = {
  etiqueta: string
  valor: string
  orden?: number
  activo?: boolean | number
}

type Campo = {
  id: number
  nombre: string
  tipo: string
  requerido?: boolean | number
  visible_en_tabla?: boolean | number
  editable?: boolean | number
  opciones?: Opcion[]
}

type Formulario = {
  nombre: string
  tipo: 'texto' | 'select' | 'numero' | 'fecha' | 'boolean'
  requerido: boolean
  visible_en_tabla: boolean
  editable: boolean
  opciones: Opcion[]
}

const props = defineProps<{
  modelValue: boolean
  campo?: Campo | null
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  guardado: []
}>()

const { $api } = useNuxtApp()

const guardando = ref(false)
const error = ref('')

const tipos = [
  { title: 'Texto', value: 'texto' },
  { title: 'Lista de opciones', value: 'select' },
  { title: 'Número', value: 'numero' },
  { title: 'Fecha', value: 'fecha' },
  { title: 'Sí / No', value: 'boolean' }
]

function nuevoFormulario(): Formulario {
  return {
    nombre: '',
    tipo: 'texto',
    requerido: false,
    visible_en_tabla: true,
    editable: true,
    opciones: []
  }
}

const form = ref<Formulario>(nuevoFormulario())

watch(
    () => [props.modelValue, props.campo] as const,
    () => {
      if (!props.modelValue) return

      error.value = ''

      if (!props.campo) {
        form.value = nuevoFormulario()
        return
      }

      form.value = {
        nombre: props.campo.nombre,
        tipo: props.campo.tipo as Formulario['tipo'],
        requerido: Boolean(props.campo.requerido),
        visible_en_tabla: Boolean(props.campo.visible_en_tabla),
        editable: Boolean(props.campo.editable),
        opciones: (props.campo.opciones || [])
            .filter(o => o.activo !== false && o.activo !== 0)
            .map(o => ({
              etiqueta: o.etiqueta,
              valor: o.valor,
              orden: o.orden
            }))
      }
    },
    { immediate: true }
)

function mensajeError(e: any) {
  const errores = e?.response?.data?.errors

  if (errores && typeof errores === 'object') {
    const primero = Object.values(errores)[0]
    if (Array.isArray(primero) && primero.length) {
      return String(primero[0])
    }
  }

  return e?.response?.data?.message ||
      e?.message ||
      'No se pudo completar la operación.'
}

async function guardar() {
  error.value = ''

  const payload = {
    ...form.value,
    nombre: form.value.nombre.trim(),
    opciones: form.value.tipo === 'select'
        ? form.value.opciones.map((o, index) => ({
          etiqueta: o.etiqueta.trim(),
          valor: o.valor.trim(),
          orden: index
        }))
        : []
  }

  if (!payload.nombre) {
    error.value = 'Ingresa el nombre de la columna.'
    return
  }

  if (payload.tipo === 'select') {
    const valores = payload.opciones.map(o => o.valor)

    if (
        !payload.opciones.length ||
        payload.opciones.some(o => !o.etiqueta || !o.valor) ||
        new Set(valores).size !== valores.length
    ) {
      error.value = 'Agrega opciones completas y con valores únicos.'
      return
    }
  }

  guardando.value = true

  try {
    const url = props.campo
        ? `/sac/garantias/campos/${props.campo.id}`
        : '/sac/garantias/campos'

    const { data } = props.campo
        ? await $api.put(url, payload)
        : await $api.post(url, payload)

    if (!data.ok) {
      throw new Error(data.message || 'No se pudo guardar.')
    }

    emit('update:modelValue', false)
    emit('guardado')
  } catch (e: any) {
    error.value = mensajeError(e)
  } finally {
    guardando.value = false
  }
}

async function desactivar() {
  if (!props.campo) return

  if (!window.confirm(
      '¿Desactivar esta columna? Sus valores guardados se conservarán.'
  )) return

  guardando.value = true
  error.value = ''

  try {
    const { data } = await $api.delete(
        `/sac/garantias/campos/${props.campo.id}`
    )

    if (!data.ok) {
      throw new Error(data.message || 'No se pudo desactivar.')
    }

    emit('update:modelValue', false)
    emit('guardado')
  } catch (e: any) {
    error.value = mensajeError(e)
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <v-dialog
      :model-value="modelValue"
      max-width="540"
      persistent
      scrollable
      @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span class="text-subtitle-1">
          {{ campo ? 'Editar columna' : 'Nueva columna personalizada' }}
        </span>
        <v-btn
            icon="mdi-close"
            variant="text"
            size="small"
            :disabled="guardando"
            @click="emit('update:modelValue', false)"
        />
      </v-card-title>

      <v-divider />

      <v-card-text>
        <v-text-field
            v-model="form.nombre"
            label="Nombre de columna"
            variant="outlined"
            density="compact"
            maxlength="150"
            class="mb-3"
        />

        <v-select
            v-model="form.tipo"
            :items="tipos"
            label="Tipo de dato"
            variant="outlined"
            density="compact"
            class="mb-3"
        />

        <template v-if="form.tipo === 'select'">
          <div class="text-caption font-weight-bold mb-2">
            Opciones de selección
          </div>

          <div
              v-for="(opcion, index) in form.opciones"
              :key="index"
              class="d-flex align-center ga-2 mb-2"
          >
            <v-text-field
                v-model="opcion.etiqueta"
                label="Etiqueta"
                variant="outlined"
                density="compact"
                hide-details
            />
            <v-text-field
                v-model="opcion.valor"
                label="Valor"
                variant="outlined"
                density="compact"
                hide-details
            />
            <v-btn
                icon="mdi-delete-outline"
                variant="text"
                size="x-small"
                color="error"
                @click="form.opciones.splice(index, 1)"
            />
          </div>

          <v-btn
              variant="tonal"
              size="small"
              prepend-icon="mdi-plus"
              class="mb-3"
              @click="form.opciones.push({ etiqueta: '', valor: '' })"
          >
            Agregar opción
          </v-btn>
        </template>

        <div class="d-flex flex-wrap ga-3">
          <v-checkbox
              v-model="form.visible_en_tabla"
              label="Mostrar inicialmente"
              density="compact"
              hide-details
          />
          <v-checkbox
              v-model="form.editable"
              label="Editable"
              density="compact"
              hide-details
          />
          <v-checkbox
              v-model="form.requerido"
              label="Obligatorio"
              density="compact"
              hide-details
          />
        </div>

        <v-alert
            v-if="error"
            type="error"
            density="compact"
            variant="tonal"
            class="mt-3"
        >
          {{ error }}
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-3">
        <v-btn
            v-if="campo"
            color="error"
            variant="text"
            size="small"
            :disabled="guardando"
            @click="desactivar"
        >
          Desactivar
        </v-btn>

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
          Guardar columna
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
