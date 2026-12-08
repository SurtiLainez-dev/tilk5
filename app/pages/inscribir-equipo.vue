<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ meta: [{ name: 'referrer', content: 'no-referrer' }] })
const enrollment = useBrowserEnrollment()
const token = ref('')
const email = ref('')
const password = ref('')
const ocupado = ref(false)
const enviado = ref(false)
const error = ref('')

onMounted(() => {
  token.value = window.location.hash.slice(1)
  if (!/^[A-Za-z0-9_-]{43}$/.test(token.value)) error.value = 'El enlace de inscripción no es válido.'
})

async function registrar() {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token.value) || ocupado.value) return
  ocupado.value = true
  error.value = ''
  try {
    await enrollment.registrar(token.value, email.value.trim(), password.value)
    history.replaceState(history.state, '', location.pathname)
    enviado.value = true
  } catch (e: any) {
    error.value = e?.data?.message || e?.message || 'No se pudo registrar este equipo.'
  } finally {
    password.value = ''
    ocupado.value = false
  }
}
</script>

<template>
  <v-app>
    <v-main class="d-flex align-center justify-center pa-4">
      <v-card width="100%" max-width="480" variant="outlined" class="pa-4" title="Registrar este equipo">
        <v-card-text v-if="enviado">
          <v-alert type="success" variant="tonal">Solicitud enviada. Tu administrador debe aprobarla para que puedas entrar desde este navegador.</v-alert>
          <v-btn to="/" color="primary" class="mt-4">Ir al inicio de sesión</v-btn>
        </v-card-text>
        <v-form v-else @submit.prevent="registrar">
          <v-card-text>
            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
            <p class="mb-4">Usa tu cuenta de TILK en el navegador que usarás para trabajar.</p>
            <v-text-field v-model="email" label="Correo" type="email" autocomplete="username" required />
            <v-text-field v-model="password" label="Contraseña" type="password" autocomplete="current-password" required />
          </v-card-text>
          <v-card-actions>
            <v-btn type="submit" color="primary" variant="flat" :loading="ocupado" :disabled="!token">Solicitar acceso</v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-main>
  </v-app>
</template>
