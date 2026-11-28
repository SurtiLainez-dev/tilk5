
<script setup lang="ts">
import ReciboPagoRevision from '~/components/contabilidad/ReciboPagoRevision.vue'

definePageMeta({ layout: false, name: 'aprobar-recibo', alias: ['/aprobar-recibo'] })
useHead({ title: 'Revisar recibo de pago | Tilk', meta: [{ name: 'referrer', content: 'no-referrer' }] })

const config = useRuntimeConfig()
const clave = 'tilk.recibo-pago.autorizacion'
const token = ref('')
const recibo = ref<Record<string, any> | null>(null)
const cargando = ref(true)
const error = ref('')

async function cargar() {
  cargando.value = true
  error.value = ''
  recibo.value = null

  try {
    const fragmento = window.location.hash.slice(1)
    if (fragmento) {
      sessionStorage.removeItem(clave)
      if (/^[a-f0-9]{64}$/.test(fragmento)) sessionStorage.setItem(clave, fragmento)
      history.replaceState(history.state, '', window.location.pathname + window.location.search)
    }

    token.value = sessionStorage.getItem(clave) ?? ''
    if (!token.value) throw new Error('Este enlace de revisión no es válido.')

    recibo.value = await $fetch('/contabilidad/recibos-pago/enlace/consultar', {
      baseURL: config.public.api2Base,
      method: 'POST',
      credentials: 'omit',
      body: { token: token.value },
      retry: 0,
    })
  } catch (e: any) {
    if (e.response?.status === 404) sessionStorage.removeItem(clave)
    error.value = e.data?.message ?? e.message ?? 'No se pudo abrir el enlace.'
  } finally {
    cargando.value = false
  }
}

const route = useRoute()
watch(() => route.hash, hash => { if (hash && import.meta.client) void cargar() })
onMounted(cargar)
</script>

<template>
  <v-app>
    <v-main class="revision-main">

      <!-- Encabezado -->
      <header class="revision-header">
        <div class="revision-header-inner">

          <div class="revision-brand">
            <div class="revision-brand-icon">
              <v-icon size="23">mdi-receipt-text-outline</v-icon>
            </div>

            <div class="revision-brand-info">
              <span class="revision-brand-name">Tilk Cloud</span>
              <span class="revision-brand-module">Contabilidad</span>
            </div>
          </div>

          <div class="revision-header-label">
            <v-icon size="17">mdi-file-document-check-outline</v-icon>
            <span>Revisión de documentos</span>
          </div>

        </div>
      </header>

      <!-- Contenido principal -->
      <div class="revision-body">
        <div class="revision-container">

          <!-- Título -->
          <div class="revision-heading">
            <div class="revision-eyebrow">
              <v-icon size="15">mdi-clipboard-check-outline</v-icon>
              AUTORIZACIONES
            </div>

            <h1 class="revision-title">
              Revisar recibo de pago
            </h1>

            <p class="revision-description">
              Consulte la información del recibo antes de realizar su revisión.
            </p>
          </div>

          <!-- Estado de carga -->
          <div
              v-if="cargando"
              class="revision-state"
              role="status"
              aria-live="polite"
          >
            <v-progress-circular
                indeterminate
                color="primary"
                :size="36"
                :width="3"
            />

            <div class="revision-state-title">
              Consultando recibo
            </div>

            <div class="revision-state-description">
              Estamos obteniendo la información del documento.
            </div>
          </div>

          <!-- Estado de error -->
          <div
              v-else-if="error"
              class="revision-state revision-state-error"
              role="alert"
          >
            <div class="revision-error-icon">
              <v-icon size="28">
                mdi-alert-circle-outline
              </v-icon>
            </div>

            <div class="revision-state-title">
              No se pudo consultar el recibo
            </div>

            <v-alert
                type="error"
                variant="tonal"
                density="comfortable"
                class="revision-error-alert"
            >
              {{ error }}
            </v-alert>
          </div>

          <!-- Componente de revisión -->
          <div
              v-else-if="recibo"
              class="revision-document"
          >
            <ReciboPagoRevision
                :recibo="recibo"
                :token="token"
                @actualizado="recibo = $event"
            />
          </div>

          <!-- Pie de página -->
          <footer class="revision-footer">
            <div class="revision-footer-brand">
              <span class="revision-footer-name">Tilk Cloud</span>
              <span>Sistema de gestión empresarial</span>
            </div>

            <div class="revision-footer-module">
              <v-icon size="15">mdi-file-document-outline</v-icon>
              Portal de revisión de documentos
            </div>
          </footer>

        </div>
      </div>

    </v-main>
  </v-app>
</template>

<style scoped>
.revision-main {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-background));
}

/* ENCABEZADO */

.revision-header {
  width: 100%;
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.09);
}

.revision-header-inner {
  width: 100%;
  max-width: 1240px;
  min-height: 68px;
  margin: 0 auto;
  padding: 12px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.revision-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.revision-brand-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.10);
}

.revision-brand-info {
  display: flex;
  flex-direction: column;
  line-height: 1.35;
}

.revision-brand-name {
  font-size: 17px;
  font-weight: 750;
  letter-spacing: -0.4px;
}

.revision-brand-module {
  font-size: 11px;
  color: rgba(var(--v-theme-on-surface), 0.60);
}

.revision-header-label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.65);
}

/* CONTENIDO */

.revision-body {
  flex: 1;
  width: 100%;
  padding: 36px 24px 20px;
}

.revision-container {
  width: 100%;
  max-width: 900px;
  min-width: 0;
  margin: 0 auto;
}

.revision-heading {
  margin-bottom: 24px;
}

.revision-eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 9px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: rgb(var(--v-theme-primary));
}

.revision-title {
  margin: 0;
  font-size: clamp(22px, 3vw, 30px);
  font-weight: 750;
  line-height: 1.25;
  letter-spacing: -0.7px;
  color: rgb(var(--v-theme-on-background));
}

.revision-description {
  margin-top: 7px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(var(--v-theme-on-background), 0.65);
}

/* DOCUMENTO */

.revision-document {
  width: 100%;
  min-width: 0;
  animation: revision-enter 0.25s ease-out;
}

/* ESTADOS DE CARGA Y ERROR */

.revision-state {
  min-height: 210px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.09);
  border-radius: 12px;
}

.revision-state-title {
  font-size: 15px;
  font-weight: 650;
  line-height: 1.4;
}

.revision-state-description {
  max-width: 360px;
  font-size: 12px;
  line-height: 1.6;
  color: rgba(var(--v-theme-on-surface), 0.60);
}

.revision-error-icon {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(var(--v-theme-error), 0.10);
  color: rgb(var(--v-theme-error));
}

.revision-error-alert {
  width: 100%;
  max-width: 520px;
  margin-top: 4px;
  text-align: left;
  font-size: 13px;
  overflow-wrap: anywhere;
}

/* PIE DE PÁGINA */

.revision-footer {
  margin-top: 28px;
  padding: 18px 0;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.09);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  color: rgba(var(--v-theme-on-surface), 0.50);
  font-size: 11px;
}

.revision-footer-brand {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.revision-footer-name {
  font-weight: 700;
  color: rgba(var(--v-theme-on-surface), 0.75);
}

.revision-footer-module {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* ANIMACIÓN */

@keyframes revision-enter {
  from {
    opacity: 0;
    transform: translateY(5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .revision-document {
    animation: none;
  }
}

/* TABLETS */

@media (min-width: 600px) and (max-width: 959px) {
  .revision-header-inner {
    padding: 12px 24px;
  }

  .revision-body {
    padding: 28px 24px 16px;
  }

  .revision-heading {
    margin-bottom: 20px;
  }
}

/* CELULARES */

@media (max-width: 599px) {
  .revision-header-inner {
    min-height: 58px;
    padding: 10px 14px;
    gap: 8px;
  }

  .revision-brand {
    gap: 9px;
  }

  .revision-brand-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
  }

  .revision-brand-name {
    font-size: 15px;
  }

  .revision-brand-module {
    font-size: 10px;
  }

  .revision-header-label span {
    display: none;
  }

  .revision-body {
    padding: 20px 12px 12px;
  }

  .revision-heading {
    margin-bottom: 18px;
  }

  .revision-eyebrow {
    font-size: 9px;
    margin-bottom: 7px;
  }

  .revision-title {
    font-size: 22px;
    letter-spacing: -0.5px;
  }

  .revision-description {
    font-size: 12px;
    margin-top: 5px;
  }

  .revision-state {
    min-height: 190px;
    padding: 24px 14px;
    border-radius: 10px;
  }

  .revision-state-title {
    font-size: 14px;
  }

  .revision-footer {
    margin-top: 20px;
    padding: 14px 0;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 8px;
    font-size: 10px;
  }

  .revision-footer-brand {
    justify-content: center;
    gap: 5px;
  }
}

/* CELULARES PEQUEÑOS */

@media (max-width: 359px) {
  .revision-body {
    padding-left: 8px;
    padding-right: 8px;
  }

  .revision-title {
    font-size: 20px;
  }
}
</style>
