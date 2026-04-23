<template>
  <div class="traspasos-page">
    <div class="traspasos-header">
      <div>
        <h1 class="traspasos-title">Gestión de traspasos</h1>
        <p class="traspasos-subtitle">
          Seleccione una opción para iniciar o consultar un trámite de traspaso.
        </p>
      </div>
    </div>

    <v-row class="mt-1" dense>
      <v-col
          cols="12"
          sm="6"
          lg="4"
      >
        <v-card
            class="traspaso-card traspaso-card--primary"
            elevation="0"
            rounded="xl"
            @click="goToNuevoCaso"
        >
          <div class="traspaso-card__icon-wrap">
            <v-icon size="34">mdi-file-document-plus-outline</v-icon>
          </div>

          <div class="traspaso-card__content">
            <h2 class="traspaso-card__title">Nuevo caso de traspaso</h2>
            <p class="traspaso-card__text">
              Inicie una nueva solicitud de traspaso vehicular y complete la
              información requerida del trámite.
            </p>
          </div>

          <div class="traspaso-card__actions">
            <v-btn
                color="orange-darken-2"
                variant="flat"
                rounded="lg"
            >
              Ingresar
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          sm="6"
          lg="4"
      >
        <v-card
            class="traspaso-card"
            elevation="0"
            rounded="xl"
            disabled
            @click="goToReenviarCaso"
        >
          <div class="traspaso-card__icon-wrap traspaso-card__icon-wrap--blue">
            <v-icon size="34">mdi-send-refresh-outline</v-icon>
          </div>

          <div class="traspaso-card__content">
            <h2 class="traspaso-card__title">Reenviar caso</h2>
            <p class="traspaso-card__text">
              Reenvíe un caso existente si necesita volver a enviar datos,
              documentos o continuar un proceso pendiente.
            </p>
          </div>

          <div class="traspaso-card__actions">
            <v-btn
                color="primary"
                variant="tonal"
                rounded="lg"
            >
              Reenviar
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          sm="6"
          lg="4"
      >
        <v-card
            class="traspaso-card"
            elevation="0"
            rounded="xl"
            disabled
            @click="goToEstadoCaso"
        >
          <div class="traspaso-card__icon-wrap traspaso-card__icon-wrap--green">
            <v-icon size="34">mdi-clipboard-text-search-outline</v-icon>
          </div>

          <div class="traspaso-card__content">
            <h2 class="traspaso-card__title">Estado de caso</h2>
            <p class="traspaso-card__text">
              Consulte el estado actual de un trámite de traspaso y verifique
              avances, observaciones o resolución.
            </p>
          </div>

          <div class="traspaso-card__actions">
            <v-btn
                color="success"
                variant="tonal"
                rounded="lg"
            >
              Consultar
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'microservicios',
  middleware: 'surtilainez-portal'
})

async function goToNuevoCaso() {
  await navigateTo('/surtilainez/microservicios/traspasos/nuevo')
}

async function goToReenviarCaso() {
  await navigateTo('/surtilainez/microservicios/traspasos/reenviar')
}

async function goToEstadoCaso() {
  await navigateTo('/surtilainez/microservicios/traspasos/estado')
}
</script>

<style scoped>
.traspasos-page {
  width: 100%;
}

.traspasos-header {
  margin-bottom: 18px;
}

.traspasos-kicker {
  display: inline-flex;
  align-items: center;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 140, 0, 0.12);
  color: #d97706;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 12px;
}

.traspasos-title {
  font-size: clamp(28px, 3vw, 38px);
  line-height: 1.1;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 10px;
}

.traspasos-subtitle {
  max-width: 760px;
  font-size: 15px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.72);
}

.traspaso-card {
  height: 100%;
  min-height: 290px;
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.06);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.traspaso-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.10);
  border-color: rgba(255, 140, 0, 0.22);
}

.traspaso-card--primary {
  background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 248, 240, 0.98) 100%);
}

.traspaso-card__icon-wrap {
  width: 68px;
  height: 68px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  background: rgba(255, 140, 0, 0.12);
  color: #f57c00;
}

.traspaso-card__icon-wrap--blue {
  background: rgba(15, 79, 151, 0.12);
  color: #0f4f97;
}

.traspaso-card__icon-wrap--green {
  background: rgba(22, 163, 74, 0.12);
  color: #16a34a;
}

.traspaso-card__content {
  flex: 1 1 auto;
}

.traspaso-card__title {
  font-size: 21px;
  line-height: 1.2;
  font-weight: 800;
  color: #16324f;
  margin-bottom: 12px;
}

.traspaso-card__text {
  font-size: 14px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.7);
}

.traspaso-card__actions {
  padding-top: 18px;
  display: flex;
  align-items: center;
}

@media (max-width: 960px) {
  .traspaso-card {
    min-height: 260px;
    padding: 20px;
  }

  .traspaso-card__title {
    font-size: 19px;
  }
}

@media (max-width: 600px) {
  .traspasos-header {
    margin-bottom: 14px;
  }

  .traspasos-title {
    font-size: 28px;
  }

  .traspasos-subtitle {
    font-size: 14px;
  }

  .traspaso-card {
    min-height: auto;
    padding: 18px;
  }

  .traspaso-card__icon-wrap {
    width: 60px;
    height: 60px;
    border-radius: 18px;
    margin-bottom: 16px;
  }

  .traspaso-card__title {
    font-size: 18px;
  }

  .traspaso-card__text {
    font-size: 13px;
  }

  .traspaso-card__actions {
    padding-top: 16px;
  }
}
</style>
