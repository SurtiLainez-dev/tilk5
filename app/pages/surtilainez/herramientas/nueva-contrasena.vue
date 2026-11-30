<template>
  <main class="bg-surface-light" style="min-height: 100vh">
    <v-container class="py-12">
      <v-card class="mx-auto" max-width="540" rounded="xl">
        <v-card-title class="pa-6">Nueva contraseña</v-card-title>
        <v-card-text class="px-6 pb-6">
          <v-progress-linear v-if="cargando" indeterminate color="primary" />
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <template v-if="completado">
            <v-alert type="success" variant="tonal" class="mb-4">{{ mensajeExito }}</v-alert>
            <v-btn to="/" color="primary">Iniciar sesión</v-btn>
          </template>
          <v-form v-else-if="cuenta" @submit.prevent="guardar">
            <p class="mb-4">{{ cuenta.email }}</p>
            <p v-if="cuenta.sincroniza_cloudron" class="mb-4">Esta contraseña se guardará en Tilk y en tu cuenta de correo de Cloudron.</p>
            <v-text-field
                v-model="password"
                label="Nueva contraseña"
                autocomplete="new-password"
                type="password"
                variant="outlined"
                hint="Mínimo 12 caracteres"
                persistent-hint
                :disabled="guardando"
            />
            <v-text-field
                v-model="confirmacion"
                label="Confirmar contraseña"
                autocomplete="new-password"
                type="password"
                variant="outlined"
                :disabled="guardando"
            />
            <v-btn type="submit" color="primary" :loading="guardando" :disabled="guardando">Guardar contraseña</v-btn>
          </v-form>
          <p v-else-if="!cargando && !completado">Solicita un enlace nuevo al administrador de Tilk.</p>
        </v-card-text>
      </v-card>
    </v-container>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] })

const config = useRuntimeConfig()
const apiBase = config.public.api2Base
interface CuentaPendiente {
  email: string
  sincroniza_cloudron: boolean
  cloudron?: string | null
}

const cuenta = ref<CuentaPendiente | null>(null)
const password = ref('')
const confirmacion = ref('')
const error = ref('')
const cargando = ref(true)
const guardando = ref(false)
const completado = ref(false)
const mensajeExito = ref('')
let token = ''

onMounted(async () => {
  token = window.location.hash.slice(1)
  try {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return
    const respuesta = await $fetch<{ data: CuentaPendiente }>('usuarios/password/consultar', {
      baseURL: apiBase,
      method: 'POST',
      body: { token },
    })
    if (respuesta.data.cloudron) {
      error.value = 'Este enlace pertenece al flujo anterior de recuperación.'
      return
    }
    cuenta.value = respuesta.data
  } catch (fallo: any) {
    error.value = fallo.data?.message || 'No se pudo abrir el enlace de recuperación.'
  } finally {
    cargando.value = false
  }
})

async function guardar() {
  if (guardando.value) return
  if ([...password.value].length < 12 || new TextEncoder().encode(password.value).length > 72) {
    error.value = 'Usa al menos 12 caracteres y hasta 72 bytes.'
    return
  }
  if (password.value !== confirmacion.value) {
    error.value = 'Las contraseñas deben coincidir.'
    return
  }

  guardando.value = true
  error.value = ''
  try {
    await $fetch('usuarios/password/completar', {
      baseURL: apiBase,
      method: 'POST',
      body: { token, password: password.value },
    })
    password.value = ''
    confirmacion.value = ''
    token = ''
    mensajeExito.value = cuenta.value?.sincroniza_cloudron
      ? 'Tu contraseña de Tilk y del correo quedó actualizada.'
      : 'Tu contraseña de Tilk está lista.'
    cuenta.value = null
    window.history.replaceState(window.history.state, '', window.location.pathname)
    completado.value = true
  } catch (fallo: any) {
    error.value = fallo.data?.message || 'No se pudo guardar la contraseña.'
  } finally {
    guardando.value = false
  }
}
</script>
