
<template>
  <section class="tilk-home">
    <div class="home-header">
      <div>
        <p class="home-kicker">SAC</p>
        <h2 class="home-title">Espacio de Servicio al Cliente</h2>
        <p class="home-subtitle">
          Selecciona un módulo para comenzar.
        </p>
      </div>
    </div>

    <v-row dense>
      <v-col cols="12" sm="6" md="4">
        <v-card class="module-card" elevation="0" to="/apps/sac/gestiones?vista=pendientes">
          <div class="module-content">
            <div class="module-icon"><v-icon size="32" icon="mdi-headset" /></div>
            <div class="module-text"><h3>Gestiones</h3><p>Llamadas de seguimiento y encuestas posventa</p></div>
            <v-icon class="arrow-icon" icon="mdi-chevron-right" />
          </div>
        </v-card>
      </v-col>
      <!-- TRASPASOS -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              @click="toggleMenu('traspasos')"
          >
            <div class="module-icon">
              <v-icon size="32">
                mdi-swap-horizontal-circle-outline
              </v-icon>
            </div>

            <div class="module-text">
              <h3>Traspasos</h3>
              <p>Gestión de traspasos</p>
            </div>

            <v-icon class="arrow-icon">
              {{
                openMenu === 'traspasos'
                    ? 'mdi-chevron-up'
                    : 'mdi-chevron-down'
              }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'traspasos'"
                class="submenu-list"
            >
              <button
                  type="button"
                  @click="goTo('/apps/sac/traspasos')"
              >
                <v-icon size="20">
                  mdi-file-document-arrow-right-outline
                </v-icon>
                <span>Administrar traspasos</span>
                <v-spacer />
                <v-icon size="18">mdi-chevron-right</v-icon>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>

      <!-- FICHAS DE GARANTÍA -->
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <div
              class="module-content"
              role="link"
              tabindex="0"
              @click="toggleMenu('fichas')"
              @keydown.enter="abrirGarantias"
              @keydown.space.prevent="abrirGarantias"
          >
            <div class="module-icon garantia-icon">
              <v-icon size="32">
                mdi-shield-check-outline
              </v-icon>
            </div>

            <div class="module-text">
              <h3>Fichas de Garantía</h3>
              <p>Gestión y seguimiento de garantías</p>
            </div>

            <v-icon class="arrow-icon">
              {{
                openMenu === 'fichas'
                    ? 'mdi-chevron-up'
                    : 'mdi-chevron-down'
              }}
            </v-icon>
          </div>

          <v-expand-transition>
            <div
                v-if="openMenu === 'fichas'"
                class="submenu-list"
            >
              <button
                  type="button"
                  @click="abrirNuevaPestana('/apps/sac/fichas_garantias')"
              >
                <v-icon size="20">
                  mdi-file-document-arrow-right-outline
                </v-icon>
                <span>Fichas de Garantias</span>
                <v-spacer />
                <v-icon size="18">mdi-chevron-right</v-icon>
              </button>
              <button
                  type="button"
                  @click="abrirNuevaPestana('/apps/sac/fichas_garantias/administrable')"
              >
                <v-icon size="20">
                  mdi-file-document-arrow-right-outline
                </v-icon>
                <span>Fichas de Garantias Administrable</span>
                <v-spacer />
                <v-icon size="18">mdi-chevron-right</v-icon>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-card class="module-card" elevation="0">
          <button
              type="button"
              class="module-content w-100 text-left"
              :aria-expanded="openMenu === 'politicas'"
              aria-controls="sac-politicas-opciones"
              @click="toggleMenu('politicas')"
          >
            <span class="module-icon garantia-icon">
              <v-icon size="32">mdi-file-certificate-outline</v-icon>
            </span>
            <span class="module-text">
              <span class="module-title d-block">Políticas de garantías</span>
              <span class="module-description d-block">Cobertura, condiciones y constancias</span>
            </span>
            <v-icon class="arrow-icon">
              {{ openMenu === 'politicas' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
          </button>
          <v-expand-transition>
            <div v-show="openMenu === 'politicas'" id="sac-politicas-opciones" class="submenu-list">
              <button type="button" @click="goTo('/apps/sac/politicas-garantia')">
                <v-icon size="20">mdi-file-document-outline</v-icon>
                <span>Ver políticas</span>
                <v-spacer />
                <v-icon size="18">mdi-chevron-right</v-icon>
              </button>
              <button type="button" @click="goTo('/apps/sac/politicas-garantia?nueva=1')">
                <v-icon size="20">mdi-plus</v-icon>
                <span>Nueva política</span>
                <v-spacer />
                <v-icon size="18">mdi-chevron-right</v-icon>
              </button>
            </div>
          </v-expand-transition>
        </v-card>
      </v-col>
    </v-row>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const openMenu = ref<string | null>(null)

function toggleMenu(menu: string) {
  openMenu.value = openMenu.value === menu ? null : menu
}

function goTo(path: string) {
  router.push(path)
}

/**
 * Abre el Workspace de Fichas de Garantía
 * en una pestaña REAL del navegador.
 *
 * No utiliza el sistema de tabs internos de TILK.
 */
function abrirNuevaPestana(path: string) {
  if (!import.meta.client) return

  const ruta = router.resolve({ path })

  window.open(ruta.href, '_blank', 'noopener,noreferrer')
}
</script>

<style scoped>
.tilk-home {
  width: 100%;
  box-sizing: border-box;
  padding: 24px;
}

.home-header {
  margin-bottom: 22px;
}

.home-kicker {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  color: #155a9c;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.home-title {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  color: #26313d;
}

.home-subtitle {
  margin: 6px 0 0;
  font-size: 15px;
  color: #6d7782;
}

.module-card {
  border: 1px solid #e5e9ee;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
  transition: 0.2s ease;
}

.module-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px rgba(15, 39, 71, 0.12);
}

.module-content {
  min-height: 118px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
}

.module-content:focus-visible {
  outline: 2px solid #155a9c;
  outline-offset: -3px;
}

.module-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #eef5fc;
  color: #155a9c;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.garantia-icon {
  background: #eaf7ef;
  color: #23844b;
}

.module-text {
  flex: 1;
  min-width: 0;
}

.module-content h3, .module-title {
  margin: 0;
  font-size: 20px;
  font-weight: 750;
  color: #313b45;
}

.module-content p, .module-description {
  margin: 5px 0 0;
  font-size: 14px;
  color: #77818c;
}

.arrow-icon {
  color: #8a939c;
  margin-left: auto;
  flex-shrink: 0;
}

.submenu-list {
  border-top: 1px solid #edf0f3;
  padding: 8px;
  background: #fafbfc;
}

.submenu-list button {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 13px 12px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #404b56;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
}

.submenu-list button:hover {
  background: #eef5fc;
  color: #155a9c;
}

.submenu-list .v-icon {
  color: #89939c;
}

.submenu-list button:hover .v-icon {
  color: #155a9c;
}

@media (max-width: 960px) {
  .tilk-home {
    padding: 18px;
  }

  .home-title {
    font-size: 26px;
  }

  .module-content {
    min-height: 106px;
  }
}

@media (max-width: 600px) {
  .tilk-home {
    padding: 0;
  }

  .home-header {
    padding: 14px;
    margin-bottom: 14px;
  }

  .v-row {
    margin: 0 !important;
  }

  .v-col {
    padding: 0 !important;
  }

  .module-card {
    width: 100%;
    border-radius: 12px;
  }

  .home-title {
    font-size: 24px;
  }

  .home-subtitle {
    font-size: 14px;
  }

  .module-content {
    padding: 16px;
    min-height: 92px;
  }

  .module-icon {
    width: 48px;
    height: 48px;
    border-radius: 14px;
  }

  .module-content h3, .module-title {
    font-size: 18px;
  }

  .module-content p, .module-description {
    font-size: 13px;
  }

  .submenu-list button {
    font-size: 14px;
    padding: 12px 10px;
  }
}
</style>
