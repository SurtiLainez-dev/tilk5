<script setup lang="ts">
import {useUiStore} from "~/store/ui";
const { $api } = useNuxtApp()
const useUi = useUiStore();
definePageMeta({
  layout: 'surtilainez'
})


const formRef = ref()
const loading = ref(false)
const formValid = ref(false)

const form = reactive({
  identidad: '0201199801010',
  fechaNacimiento: ''
})

const { getRecaptchaToken } = useRecaptchaToken()
const { createSession } = usePortalSession()
const {
  identidadRule,
  fechaNacimientoRule,
  sanitizeIdentidad
} = usePortalLoginValidation()

const identidadRules = [
  identidadRule
]

const fechaNacimientoRules = [
  fechaNacimientoRule
]

watch(
    () => form.identidad,
    (val) => {
      form.identidad = sanitizeIdentidad(val)
    }
)

async function submitLogin() {
  const result = await formRef.value?.validate()

  if (!result?.valid) {
    useUi.notify('Revise los campos requeridos.', 'warning')
    return
  }

  loading.value = true

  try {
    const recaptchaResult = await getRecaptchaToken('portal_surtilainez_login')

    if (!recaptchaResult) {
      useUi.notify('No fue posible generar el token de seguridad.', 'error')
      return
    }

    const recaptchaToken =
        typeof recaptchaResult === 'string'
            ? recaptchaResult
            : recaptchaResult.token

    const payload = {
      identidad: form.identidad,
      fecha_nacimiento: form.fechaNacimiento,
      'recaptcha-token': recaptchaToken
    }

    const { data } = await $api.post('microservicios/login', payload)

    if (!data?.ok) {
      useUi.notify(data?.message || 'No fue posible validar la información.', 'error')
      return
    }

    createSession({
      identidad: data?.data?.identidad || form.identidad,
      fechaNacimiento: data?.data?.fecha_nacimiento || form.fechaNacimiento
    })

    useUi.notify(`Bienvenido ${data?.data?.nombres || ''}`, 'success')

    await navigateTo('/surtilainez/microservicios')
  } catch (error: any) {
    console.error('submitLogin error:', error)

    const message =
        error?.response?._data?.message ||
        error?.response?.data?.message ||
        error?.data?.message ||
        error?.message ||
        'Ocurrió un error al validar el acceso.'

    useUi.notify(message, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container fluid class="sl-login-page pa-0">
    <v-row class="ma-0 sl-full-center" align="center" justify="center">
      <v-col cols="12" class="px-4 px-sm-6 px-md-8 d-flex justify-center">
        <div class="sl-login-wrap">
          <v-card class="sl-login-card" elevation="0">
            <v-row class="ma-0">
              <v-col
                  cols="12"
                  md="6"
                  class="sl-brand-panel d-flex flex-column justify-center"
              >
                <div class="sl-logo-box mb-6">
                  <div class="sl-logo-placeholder">
                    <img src="/lainez-logo.png" alt="Surtidora Lainez" class="sl-logo-real">
                  </div>
                </div>

                <div class="sl-kicker">Surtidora Lainez</div>

                <h1 class="sl-title">
                  Bienvenido al portal de gestiones
                </h1>

                <p class="sl-description">
                  Ha ingresado al portal de gestiones de Surtidora Lainez.
                  Para acceder a las herramientas del portal, solo debe
                  colocar su identidad y fecha de nacimiento.
                </p>

                <div class="sl-info-box mt-4">
                  <div class="sl-info-title">Acceso rápido y seguro</div>
                  <div class="sl-info-text">
                    Su sesión tendrá una duración de 1 hora. Luego de ese tiempo,
                    deberá volver a ingresar sus datos.
                  </div>
                </div>
              </v-col>

              <v-col
                  cols="12"
                  md="6"
                  class="sl-form-panel d-flex align-center"
              >
                <div class="sl-form-wrap w-100">
                  <v-card class="sl-form-card" elevation="0">
                    <div class="text-h5 font-weight-bold mb-2">
                      Ingresar al portal
                    </div>

                    <div class="text-body-2 text-medium-emphasis mb-6">
                      Complete la información para continuar
                    </div>

                    <v-form
                        ref="formRef"
                        v-model="formValid"
                        @submit.prevent="submitLogin"
                    >
                      <v-text-field
                          v-model="form.identidad"
                          label="Identidad"
                          placeholder="Ingrese su número de identidad"
                          variant="outlined"
                          density="comfortable"
                          prepend-inner-icon="mdi-card-account-details-outline"
                          :rules="identidadRules"
                          maxlength="20"
                          hide-details="auto"
                          class="mb-4"
                      />

                      <v-text-field
                          v-model="form.fechaNacimiento"
                          label="Fecha de nacimiento"
                          type="date"
                          variant="outlined"
                          density="comfortable"
                          prepend-inner-icon="mdi-calendar-month-outline"
                          :rules="fechaNacimientoRules"
                          hide-details="auto"
                          class="mb-6"
                      />

                      <v-btn
                          type="submit"
                          block
                          size="large"
                          class="sl-submit-btn"
                          :loading="loading"
                      >
                        Continuar
                      </v-btn>
                    </v-form>

                    <div class="sl-footer-note mt-5">
                      Al continuar, su información será validada de forma segura.
                    </div>
                  </v-card>
                </div>
              </v-col>
            </v-row>
          </v-card>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.sl-login-page {
  min-height: 100vh;
}

.sl-login-wrap {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
}

.sl-login-card {
  overflow: hidden;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(17, 24, 39, 0.06);
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
}

.sl-brand-panel {
  min-height: 420px;
  padding: 32px;
  background:
      linear-gradient(180deg, rgba(9, 73, 143, 0.98) 0%, rgba(7, 57, 112, 0.98) 100%);
  color: white;
}

.sl-form-panel {
  min-height: 420px;
  padding: 32px;
  background: transparent;
}

.sl-logo-box {
  display: flex;
  align-items: center;
}

.sl-logo-placeholder {
  width: 152px;
  height: 152px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px dashed rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 1px;
}

.sl-kicker {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 145, 0, 0.18);
  color: #ffd29a;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 16px;
}

.sl-title {
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.08;
  font-weight: 800;
  margin-bottom: 16px;
}

.sl-description {
  font-size: 16px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.9);
  max-width: 560px;
}

.sl-info-box {
  padding: 18px 20px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.14);
  max-width: 520px;
}

.sl-info-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 6px;
}

.sl-info-text {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.86);
}

.sl-form-wrap {
  max-width: 500px;
  margin: 0 auto;
}

.sl-form-card {
  padding: 28px;
  border-radius: 24px;
  background: white;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
}

.sl-submit-btn {
  background: linear-gradient(135deg, #ff8c00 0%, #ff6f00 100%);
  color: white;
  font-weight: 700;
  letter-spacing: .02em;
  border-radius: 14px;
  text-transform: none;
  box-shadow: none;
}

.sl-footer-note {
  font-size: 13px;
  line-height: 1.5;
  color: rgba(15, 23, 42, 0.62);
}

@media (max-width: 959px) {
  .sl-brand-panel,
  .sl-form-panel {
    min-height: auto;
    padding: 24px;
  }

  .sl-logo-placeholder {
    width: 110px;
    height: 110px;
    font-size: 18px;
    border-radius: 20px;
  }

  .sl-form-card {
    padding: 22px;
  }
}

@media (max-width: 600px) {
  .sl-login-wrap {
    max-width: 100%;
  }

  .sl-login-card {
    border-radius: 20px;
  }

  .sl-brand-panel,
  .sl-form-panel {
    padding: 18px;
  }

  .sl-title {
    font-size: 28px;
  }

  .sl-description {
    font-size: 15px;
  }

  .sl-form-card {
    padding: 18px;
    border-radius: 18px;
  }
}
.sl-logo-real {
  width: 152px;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}
.sl-full-center {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
