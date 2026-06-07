<template>
  <v-container  fluid class="pa-4 pa-md-6">
    <v-row>
      <v-col cols="12">
        <v-card
            disabled
            rounded="xl"
            elevation="0"
            class="welcome-card"
        >
          <v-card-text class="pa-6 pa-md-10">
            <div class="welcome-content">
              <div>
                <div class="text-overline text-primary mb-2">
                  SISTEMA TK
                </div>

                <h1 class="welcome-title">
                  Bienvenido al Área de Trabajo TK
                </h1>

                <p class="welcome-subtitle">
                  Hola
                  <strong>{{ nombreUsuario }}</strong>,
                  aquí podrás administrar tareas, proyectos,
                  recordatorios, grupos de trabajo, auditorías y seguimiento
                  de actividades.
                </p>

                <div class="mt-6 d-flex flex-wrap ga-3">
                  <v-btn
                      color="primary"
                      prepend-icon="mdi-plus"
                      size="large"
                      @click="crearTarea"
                  >
                    Nueva tarea
                  </v-btn>

                  <v-btn
                      variant="outlined"
                      prepend-icon="mdi-format-list-checks"
                      size="large"
                      @click="verInbox"
                  >
                    Ver Inbox
                  </v-btn>
                </div>
              </div>

              <div class="welcome-icon">
                <v-icon size="140">
                  mdi-clipboard-check-multiple-outline
                </v-icon>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col
          cols="12"
          md="3"
      >
        <v-card rounded="xl" elevation="0" class="stat-card">
          <v-card-text>
            <div class="text-caption">
              Tareas pendientes
            </div>

            <div class="text-h4 font-weight-bold mt-2">
              0
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          md="3"
      >
        <v-card rounded="xl" elevation="0" class="stat-card">
          <v-card-text>
            <div class="text-caption">
              Tareas vencidas
            </div>

            <div class="text-h4 font-weight-bold mt-2">
              0
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          md="3"
      >
        <v-card rounded="xl" elevation="0" class="stat-card">
          <v-card-text>
            <div class="text-caption">
              En revisión
            </div>

            <div class="text-h4 font-weight-bold mt-2">
              0
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
          cols="12"
          md="3"
      >
        <v-card rounded="xl" elevation="0" class="stat-card">
          <v-card-text>
            <div class="text-caption">
              Finalizadas
            </div>

            <div class="text-h4 font-weight-bold mt-2">
              0
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12">
        <v-card rounded="xl" elevation="0">
          <v-card-text class="pa-6">
            <div class="text-h6 mb-4">
              Próximamente
            </div>

            <v-timeline density="compact" side="end">
              <v-timeline-item dot-color="primary">
                Dashboard de productividad
              </v-timeline-item>

              <v-timeline-item dot-color="primary">
                Calendario de tareas
              </v-timeline-item>

              <v-timeline-item dot-color="primary">
                Gestión de proyectos
              </v-timeline-item>

              <v-timeline-item dot-color="primary">
                Automatización de recordatorios
              </v-timeline-item>
            </v-timeline>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUsuarioStore } from '~/store/usuario.store'

definePageMeta({
  layout: 'default'
})

const usuarioStore = useUsuarioStore()

const nombreUsuario = computed(() => {
  const usuario = usuarioStore.Usuario

  if (!usuario) return 'Usuario'

  return `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim()
})

const crearTarea = () => {
  navigateTo('/tk/tasks/new')
}

const verInbox = () => {
  navigateTo('/tk/inbox')
}
</script>

<style scoped>
.welcome-card {
  background:
      linear-gradient(
          135deg,
          rgb(37 99 235),
          rgb(59 130 246)
      );
  color: white;
}

.welcome-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}

.welcome-title {
  font-size: 2.2rem;
  font-weight: 700;
  line-height: 1.2;
}

.welcome-subtitle {
  margin-top: 16px;
  max-width: 700px;
  font-size: 1rem;
  opacity: .95;
}

.welcome-icon {
  opacity: .15;
}

.stat-card {
  border: 1px solid rgba(0,0,0,.05);
}

@media (max-width: 960px) {
  .welcome-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .welcome-icon {
    display: none;
  }

  .welcome-title {
    font-size: 1.7rem;
  }
}
</style>
