<template>
  <v-app>
    <v-navigation-drawer
        v-model="drawer"
        :temporary="isMobile"
        :permanent="!isMobile"
        :width="290"
        class="ms-drawer"
        elevation="0"
    >
      <div class="ms-drawer-head">
        <div class="ms-logo-wrap">
          <img
              src="/lainez-logo.png"
              alt="Surtidora Lainez"
              class="ms-logo"
          />
        </div>

        <div class="ms-brand-text">
          <div class="ms-brand-kicker">Portal de Gestiones</div>
          <div class="ms-brand-subtitle">Surtidora Lainez</div>
        </div>
      </div>

      <div class="px-3 pb-3">
        <v-card class="ms-user-card" elevation="0">
          <div class="ms-user-title">Servicios disponibles</div>
          <div class="ms-user-text">
            Seleccione una herramienta del portal para continuar.
          </div>
        </v-card>
      </div>

      <v-list nav class="px-2">
        <v-list-item
            v-for="item in menuItems"
            :key="item.to"
            :to="item.to"
            rounded="xl"
            class="ms-nav-item mb-2"
            active-class="ms-nav-item-active"
            @click="handleNavigate"
        >
          <template #prepend>
            <v-icon :icon="item.icon" class="mr-3" />
          </template>

          <v-list-item-title class="ms-nav-title">
            {{ item.title }}
          </v-list-item-title>

          <v-list-item-subtitle class="ms-nav-subtitle">
            {{ item.subtitle }}
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>

      <template #append>
        <div class="pa-3">
          <v-btn
              block
              variant="tonal"
              class="ms-exit-btn"
              prepend-icon="mdi-arrow-left"
              @click="goBackPortal"
          >
            Volver al portal
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-app-bar flat class="ms-appbar">
      <v-btn
          v-if="isMobile"
          icon="mdi-menu"
          variant="text"
          @click="drawer = !drawer"
      />

      <div class="ms-appbar-title-wrap ml-2">
        <div class="ms-appbar-kicker">Portal de gestiones</div>
        <div class="ms-appbar-title">Surtidora Lainez</div>
      </div>

      <v-spacer />

      <v-chip
          color="orange"
          variant="tonal"
          class="font-weight-medium"
      >
        Surtidora Lainez
      </v-chip>
    </v-app-bar>

    <v-main class="ms-main">
      <v-container fluid class="ms-container">
        <div class="ms-content">
          <slot />
        </div>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const drawer = ref(true)

const { mdAndDown, smAndDown } = useDisplay()

const isTabletOrDown = computed(() => mdAndDown.value)
const isMobile = computed(() => smAndDown.value)

watch(isMobile, (val) => {
  drawer.value = !val
}, { immediate: true })

const menuItems = [
  {
    title: 'Traspasos',
    subtitle: 'Gestión de traspasos vehiculares',
    icon: 'mdi-car-arrow-right',
    to: '/surtilainez/microservicios/traspasos'
  },
  {
    title: 'Garantías',
    subtitle: 'Consulta y seguimiento de garantías',
    icon: 'mdi-shield-check-outline',
    to: '/surtilainez/microservicios/garantias'
  },
  {
    title: 'Permisos sin placa',
    subtitle: 'Permisos para circular sin placa',
    icon: 'mdi-card-account-details-outline',
    to: '/surtilainez/microservicios/permisos-circular-sin-placa'
  }
]

function handleNavigate() {
  if (isMobile.value) {
    drawer.value = false
  }
}

async function goBackPortal() {
  await navigateTo('/surtilainez')
}
</script>

<style scoped>
.ms-drawer {
  border-right: 1px solid rgba(15, 23, 42, 0.06);
  background:
      linear-gradient(180deg, #0f4f97 0%, #0b3f7a 100%);
  color: white;
}

.ms-drawer-head {
  padding: 20px 18px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.ms-logo-wrap {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.ms-logo {
  width: 54px;
  max-width: 100%;
  height: auto;
  object-fit: contain;
}

.ms-brand-text {
  min-width: 0;
}

.ms-brand-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: rgba(255, 210, 154, 0.95);
  margin-bottom: 4px;
}

.ms-brand-title {
  font-size: 20px;
  line-height: 1.1;
  font-weight: 800;
  color: white;
}

.ms-brand-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.72);
  margin-top: 2px;
}

.ms-user-card {
  border-radius: 20px;
  padding: 14px 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: white;
}

.ms-user-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}

.ms-user-text {
  font-size: 13px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.8);
}

.ms-nav-item {
  min-height: 68px;
  color: rgba(255, 255, 255, 0.9);
}

.ms-nav-item :deep(.v-list-item__prepend > .v-icon) {
  color: rgba(255, 210, 154, 0.98);
}

.ms-nav-item-active {
  background: rgba(255, 140, 0, 0.16);
  border: 1px solid rgba(255, 140, 0, 0.25);
}

.ms-nav-title {
  font-size: 15px;
  font-weight: 700;
  color: white;
}

.ms-nav-subtitle {
  font-size: 12px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.72);
}

.ms-exit-btn {
  border-radius: 14px;
  text-transform: none;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.12);
  color: white;
}

.ms-appbar {
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
}

.ms-appbar-title-wrap {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.ms-appbar-kicker {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: #ff8c00;
  line-height: 1.1;
}

.ms-appbar-title {
  font-size: 18px;
  font-weight: 800;
  color: #16324f;
  line-height: 1.2;
}

.ms-main {
  background:
      radial-gradient(circle at top left, rgba(255, 145, 0, 0.08), transparent 26%),
      radial-gradient(circle at bottom right, rgba(15, 79, 151, 0.08), transparent 28%),
      linear-gradient(180deg, #f6f8fc 0%, #eef3f8 100%);
  min-height: 100vh;
}

.ms-container {
  padding: 20px;
}

.ms-content {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

@media (max-width: 959px) {
  .ms-container {
    padding: 16px;
  }

  .ms-brand-title {
    font-size: 18px;
  }

  .ms-appbar-title {
    font-size: 17px;
  }
}

@media (max-width: 600px) {
  .ms-container {
    padding: 12px;
  }

  .ms-drawer-head {
    padding: 16px 14px 12px;
  }

  .ms-logo-wrap {
    width: 60px;
    height: 60px;
    border-radius: 16px;
  }

  .ms-logo {
    width: 44px;
  }

  .ms-brand-title {
    font-size: 17px;
  }

  .ms-brand-subtitle {
    font-size: 12px;
  }

  .ms-nav-item {
    min-height: 62px;
  }

  .ms-appbar-title {
    font-size: 16px;
  }
}
</style>
