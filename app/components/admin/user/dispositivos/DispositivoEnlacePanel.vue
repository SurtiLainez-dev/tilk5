<script setup lang="ts">
const props = defineProps<{ uuid: string }>()
const { $api2 } = useNuxtApp()
const userId = ref<number | null>(null)
const usuarios = ref<Array<{ id: number; usuario: string }>>([])
const enlace = ref('')
const error = ref('')
const copiado = ref(false)
const ocupado = ref(false)
const solicitudes = ref<Array<{ id: string; estado: string; navegador: string; usuario: string }>>([])
const base = 'auth/browser-devices/'

async function actualizar() {
  const { data } = await $api2.get(base + 'device/' + props.uuid, {
    headers: { 'X-Tilk-Enrollment-Origin': location.origin },
  })
  solicitudes.value = data.solicitudes
  usuarios.value = data.usuarios
  if (!usuarios.value.some(usuario => usuario.id === userId.value)) {
    userId.value = usuarios.value.length === 1 ? usuarios.value[0]!.id : null
  }
}

async function ejecutar(fn: () => Promise<void>) {
  ocupado.value = true
  error.value = ''
  try { await fn() } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'No se pudo completar la operación.'
  } finally { ocupado.value = false }
}

function generar() {
  if (!usuarios.value.some(usuario => usuario.id === userId.value)) return
  return ejecutar(async () => {
    copiado.value = false
    enlace.value = ''
    const { data } = await $api2.post(base + 'device/' + props.uuid + '/invite', { userId: Number(userId.value) })
    enlace.value = data.enlace
  })
}

async function copiar(event: MouseEvent) {
  copiado.value = false
  try {
    await navigator.clipboard.writeText(enlace.value)
    copiado.value = true
  } catch {
    const input = (event.currentTarget as HTMLElement | null)?.closest('form')?.querySelector<HTMLInputElement>('[data-enlace] input, input[data-enlace]')
      ?? document.querySelector<HTMLInputElement>('[data-enlace] input, input[data-enlace]')
    input?.focus()
    input?.select()
  }
}

function decidir(id: string, approve: boolean) {
  return ejecutar(async () => {
    await $api2.post(base + 'request/' + id + '/decision', { approve })
    await actualizar()
  })
}

watch(userId, () => { enlace.value = ''; copiado.value = false })
onMounted(() => ejecutar(actualizar))
</script>

<template>
  <v-card variant="outlined" class="pa-4 mb-4">
    <h3 class="mb-3">Inscripción por enlace</h3>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>
    <v-form @submit.prevent="generar">
      <v-alert v-if="!usuarios.length && !ocupado && !error" type="info" variant="tonal" class="mb-3">
        Permite el acceso a un usuario desde la pestaña Usuarios para generar su enlace.
      </v-alert>
      <v-select v-if="usuarios.length" v-model="userId" :items="usuarios" item-title="usuario" item-value="id"
          label="Usuario con acceso permitido" :disabled="ocupado" />
      <v-btn type="submit" color="primary" :loading="ocupado" :disabled="userId === null">Generar enlace</v-btn>
      <div v-if="enlace" class="mt-4">
        <v-text-field :model-value="enlace" data-enlace readonly label="Enlace de un solo uso · vence en 15 minutos" />
        <v-btn type="button" variant="outlined" @click="copiar">{{ copiado ? 'Copiado' : 'Copiar enlace' }}</v-btn>
        <p v-if="!copiado" class="text-caption mt-2">También puedes seleccionar el enlace y copiarlo con Ctrl+C.</p>
      </div>
    </v-form>
    <div class="d-flex flex-wrap align-center justify-space-between mt-5">
      <h3>Solicitudes de este equipo</h3>
      <v-btn variant="text" :disabled="ocupado" @click="ejecutar(actualizar)">Recargar</v-btn>
    </div>
    <div v-for="solicitud in solicitudes" :key="solicitud.id" class="py-3">
      <strong>{{ solicitud.usuario }}</strong> · {{ solicitud.estado }}
      <div class="text-caption text-break">{{ solicitud.navegador }}</div>
      <v-btn v-if="solicitud.estado === 'PENDIENTE'" color="primary" :disabled="ocupado" @click="decidir(solicitud.id, true)">Autorizar</v-btn>
      <v-btn color="error" variant="text" :disabled="ocupado" @click="decidir(solicitud.id, false)">
        {{ solicitud.estado === 'PENDIENTE' ? 'Rechazar' : 'Revocar' }}
      </v-btn>
    </div>
  </v-card>
</template>
