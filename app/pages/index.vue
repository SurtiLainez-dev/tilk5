<template>
  <div class="login-page">
    <v-card class="login-card" rounded="xl" elevation="10">
      <div class="text-center mb-6">
        <v-avatar size="64" class="mb-3">
          <v-img src="/tilk-logo.png" />
        </v-avatar>

        <div class="text-h5 font-weight-bold">TILK</div>
        <div class="text-body-2 text-medium-emphasis">
          Inicia sesión con tu correo
        </div>
      </div>

      <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
      >
        {{ errorMessage }}
      </v-alert>

      <v-form @submit.prevent="onLogin">
        <v-text-field
            v-model="email"
            label="Email"
            type="email"
            autocomplete="email"
            variant="outlined"
            rounded="lg"
            class="mb-3"
        />

        <v-text-field
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            label="Contraseña"
            autocomplete="current-password"
            variant="outlined"
            rounded="lg"
            class="mb-4"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword"
            @keyup.enter="onLogin"
        />

        <v-btn
            type="submit"
            block
            color="primary"
            size="large"
            rounded="lg"
            class="text-none"
            :loading="loading"
            :disabled="loading"
        >
          Iniciar sesión
        </v-btn>
      </v-form>
    </v-card>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "auth" })

import { useTKStore } from "~/store/tk/tk.store"
import { ref } from "vue"
import { useUiStore } from "@/store/ui"
import { useLoginAuthUser } from "@/composables/login/useLoginAuthUser"

const ui = useUiStore()
const { login, saveToken } = useLoginAuthUser()

const email = ref("")
const password = ref("")
const showPassword = ref(false)
const tkStore = useTKStore()
const loading = ref(false)
const errorMessage = ref("")

onMounted(()=>{
  localStorage.removeItem('idUser')
  localStorage.removeItem('usuario')
  localStorage.removeItem('admin')
})

const onLogin = async () => {
  errorMessage.value = ""

  if (!email.value.trim()) {
    errorMessage.value = "Ingresa el email"
    return
  }

  if (!password.value.trim()) {
    errorMessage.value = "Ingresa la contraseña"
    return
  }

  loading.value = true

  try {
    const res = await login(email.value.trim(), password.value)
    saveToken(res.success.token)

    ui.notify("Haz accedido exitosamente", "success")
    tkStore.initRealtime()
    await navigateTo("/inicio")
  } catch (e: any) {
    console.error(e)
    errorMessage.value = e?.response?.data?.message || "Hubo un error al iniciar sesión"
    ui.notify("Hubo un error al iniciar sesión", "error")
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 32px 28px;
}
</style>
