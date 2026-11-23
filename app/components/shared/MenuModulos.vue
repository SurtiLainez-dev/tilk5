<template>

  <section class="tilk-menu">

    <!-- ENCABEZADO -->

    <div class="home-header">

      <p
          v-if="categoria"
          class="home-kicker"
      >
        {{ categoria }}
      </p>

      <h2 class="home-title">
        {{ titulo }}
      </h2>

      <p
          v-if="subtitulo"
          class="home-subtitle"
      >
        {{ subtitulo }}
      </p>

    </div>

    <!-- MÓDULOS -->

    <v-row
        dense
        class="menu-grid"
    >

      <v-col
          v-for="modulo in modulos"
          :key="modulo.key"
          cols="12"
          sm="6"
          md="4"
          lg="4"
          class="menu-column"
      >

        <v-card
            class="module-card"
            :class="{
              'module-disabled': modulo.disabled,
              'module-active': isMenuAbierto(modulo)
            }"
            elevation="0"
        >

          <!-- ENCABEZADO DEL MÓDULO -->

          <button
              type="button"
              class="module-content"
              :disabled="modulo.disabled"
              :aria-expanded="isMenuAbierto(modulo)"
              @click="toggleMenu(modulo)"
          >

            <div class="module-icon">

              <v-icon size="32">
                {{ modulo.icon }}
              </v-icon>

            </div>

            <div class="module-text">

              <h3>
                {{ modulo.title }}
              </h3>

              <p>
                {{ modulo.description }}
              </p>

              <span
                  v-if="modulo.disabled"
                  class="module-status"
              >
                Próximamente
              </span>

            </div>

            <v-icon class="arrow-icon">
              {{ iconoModulo(modulo) }}
            </v-icon>

          </button>

          <!-- OPCIONES DEL MÓDULO -->

          <v-expand-transition>

            <div
                v-if="isMenuAbierto(modulo)"
                class="submenu-list"
            >

              <button
                  v-for="opcion in modulo.options"
                  :key="opcion.key"
                  type="button"
                  :disabled="opcionDeshabilitada(opcion)"
                  @click="navegar(modulo, opcion, $event)"
              >

                <v-icon size="22">
                  {{ opcion.icon }}
                </v-icon>

                <div class="submenu-text">

                  <span>
                    {{ opcion.title }}
                  </span>

                  <small v-if="opcion.description">
                    {{ opcion.description }}
                  </small>

                </div>

                <v-icon
                    size="16"
                    class="submenu-action-icon"
                >
                  {{ iconoOpcion(opcion) }}
                </v-icon>

              </button>

              <div
                  v-if="modulo.options.length === 0"
                  class="pa-4 text-medium-emphasis text-caption"
              >
                No hay opciones disponibles.
              </div>

            </div>

          </v-expand-transition>

        </v-card>

      </v-col>

    </v-row>

  </section>

</template>

<script setup lang="ts">

import type {
  MenuModulo
} from "@app/data/menus/menu.types";

import {
  useMenuModulos
} from "@app/composables/useMenuModulos";

const props = withDefaults(

    defineProps<{

      categoria?: string

      titulo: string

      subtitulo?: string

      data: readonly MenuModulo[]

    }>(),

    {

      categoria: '',

      subtitulo: 'Selecciona un módulo para comenzar.',

    }

)

const {

  modulos,

  toggleMenu,

  isMenuAbierto,

  opcionDeshabilitada,

  iconoModulo,

  iconoOpcion,

  navegar,

} = useMenuModulos(() => props.data)

</script>

<style src="@/assets/styles/menu-modulos.css"></style>
