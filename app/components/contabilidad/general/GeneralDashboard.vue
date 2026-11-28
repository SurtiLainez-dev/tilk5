<template>
  <div class="ctg-dashboard">

    <section class="ctg-welcome">

      <div>
        <div class="ctg-eyebrow">
          TILK ERP / CONTABILIDAD GENERAL
        </div>

        <h1>Espacio de trabajo contable</h1>

        <p>
          Administración, configuración y gestión financiera
          de la empresa.
        </p>
      </div>

      <div class="ctg-welcome-icon">
        <v-icon icon="mdi-book-open-variant" size="58" />
      </div>

    </section>

    <section class="ctg-section">

      <div class="ctg-section-heading">
        <h2>Accesos rápidos</h2>
        <p>Selecciona una opción para comenzar.</p>
      </div>

      <div class="ctg-quick-grid">

        <component
            :is="item.disabled ? 'div' : NuxtLink"
            v-for="item in generalAccesosRapidos"
            :key="item.key"
            :to="item.disabled ? undefined : item.path"
            :aria-disabled="item.disabled || undefined"
            class="ctg-quick-card"
            :class="{ 'ctg-quick-card--disabled': item.disabled }"
        >
          <div class="ctg-quick-card-top">

            <div class="ctg-quick-icon">
              <v-icon :icon="item.icon" size="25" />
            </div>

            <v-icon
                :icon="item.disabled ? 'mdi-lock-outline' : 'mdi-arrow-top-right'"
                size="18"
                class="ctg-quick-arrow"
            />

          </div>

          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>

          <span v-if="item.disabled" class="ctg-coming-soon">
                        Próximamente
                    </span>

          <span v-else class="ctg-quick-link">
                        Abrir módulo
                        <v-icon icon="mdi-chevron-right" size="15" />
                    </span>

        </component>

      </div>

    </section>

    <section class="ctg-section">

      <div class="ctg-section-heading">
        <h2>Configuración inicial</h2>

        <p>
          Orden recomendado para configurar el sistema contable.
        </p>
      </div>

      <div class="ctg-setup-card">

        <component
            :is="item.disabled ? 'div' : NuxtLink"
            v-for="(item, index) in generalConfiguracionInicial"
            :key="item.key"
            :to="item.disabled ? undefined : item.path"
            :aria-disabled="item.disabled || undefined"
            class="ctg-setup-item"
            :class="{ 'ctg-setup-item--disabled': item.disabled }"
        >
          <div class="ctg-setup-number">
            {{ String(index + 1).padStart(2, '0') }}
          </div>

          <div class="ctg-setup-description">
            <strong>{{ item.title }}</strong>
            <span>{{ item.description }}</span>
          </div>

          <v-icon
              :icon="item.disabled ? 'mdi-lock-outline' : 'mdi-chevron-right'"
              size="19"
              class="ctg-setup-arrow"
          />

        </component>

      </div>

    </section>

    <section class="ctg-information">

      <v-icon
          icon="mdi-information-outline"
          size="24"
          class="ctg-information-icon"
      />

      <div>
        <strong>Información del sistema contable</strong>

        <p>
          El catálogo contable es independiente de los períodos.
          Para registrar partidas y movimientos contables será
          necesario contar con un período abierto.
        </p>
      </div>

    </section>

    <footer class="ctg-dashboard-footer">
      TILK ERP · Contabilidad General
    </footer>

  </div>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { generalAccesosRapidos, generalConfiguracionInicial } from '~/data/menus/contabilidad-general.data'
</script>