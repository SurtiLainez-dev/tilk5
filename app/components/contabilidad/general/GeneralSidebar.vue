<template>
  <aside
      class="ctg-sidebar"
      :class="{
            'ctg-sidebar--collapsed': collapsed && !mobile,
            'ctg-sidebar--mobile': mobile,
            'ctg-sidebar--visible': mobile && mobileOpen,
        }"
  >
    <div class="ctg-brand">
      <div class="ctg-brand-icon">
        <v-icon icon="mdi-book-open-variant" size="23" />
      </div>

      <div v-if="!isCollapsed" class="ctg-brand-text">
        <strong>Contabilidad</strong>
        <span>TILK ERP</span>
      </div>

      <v-btn
          v-if="mobile"
          icon="mdi-close"
          variant="text"
          size="small"
          @click="emit('close')"
      />
    </div>

    <nav class="ctg-sidebar-scroll">

      <NuxtLink
          :to="generalMenuInicio.path"
          class="ctg-menu-item"
          :class="{ 'ctg-menu-item--active': isActive(generalMenuInicio.path) }"
          title="Inicio"
          @click="emit('navigate')"
      >
        <v-icon :icon="generalMenuInicio.icon" size="20" />
        <span v-if="!isCollapsed">Inicio</span>
      </NuxtLink>

      <section
          v-for="group in contabilidadGeneralMenu"
          :key="group.key"
          class="ctg-menu-group"
      >
        <div v-if="!isCollapsed" class="ctg-menu-group-title">
          {{ group.title }}
        </div>

        <div v-else class="ctg-menu-separator" />

        <component
            :is="item.disabled ? 'div' : NuxtLink"
            v-for="item in group.items"
            :key="item.key"
            :to="item.disabled ? undefined : item.path"
            :title="item.disabled ? `${item.title} - Próximamente` : item.title"
            :aria-disabled="item.disabled || undefined"
            class="ctg-menu-item"
            :class="{
                        'ctg-menu-item--disabled': item.disabled,
                        'ctg-menu-item--active': !item.disabled && isActive(item.path),
                    }"
            @click="!item.disabled && emit('navigate')"
        >
          <v-icon :icon="item.icon" size="20" />

          <span v-if="!isCollapsed">
                        {{ item.title }}
                    </span>

          <v-icon
              v-if="item.disabled && !isCollapsed"
              icon="mdi-lock-outline"
              size="13"
              class="ctg-menu-lock"
          />
        </component>
      </section>

    </nav>

    <div class="ctg-sidebar-footer">
      <div v-if="!isCollapsed">
        TILK ERP · Contabilidad General
      </div>

      <v-icon v-else icon="mdi-information-outline" size="19" />
    </div>
  </aside>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { contabilidadGeneralMenu, generalMenuInicio } from '~/data/menus/contabilidad-general.data'

const props = defineProps<{
  collapsed: boolean
  mobile: boolean
  mobileOpen: boolean
}>()

const emit = defineEmits<{
  close: []
  navigate: []
}>()

const route = useRoute()

const isCollapsed = computed(() => props.collapsed && !props.mobile)

const isActive = (path: string): boolean => {
  const current = route.path.replace(/\/+$/, '')
  const target = path.replace(/\/+$/, '')

  if (target === generalMenuInicio.path) return current === target

  return current === target || current.startsWith(`${target}/`)
}
</script>