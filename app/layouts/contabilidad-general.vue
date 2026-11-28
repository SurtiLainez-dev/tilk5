<template>
  <div class="ctg-shell">

    <Transition name="ctg-fade">
      <div
          v-if="mobile && mobileOpen"
          class="ctg-mobile-overlay"
          @click="mobileOpen = false"
      />
    </Transition>

    <GeneralSidebar
        :collapsed="collapsed"
        :mobile="mobile"
        :mobile-open="mobileOpen"
        @close="mobileOpen = false"
        @navigate="mobileOpen = false"
    />

    <div class="ctg-workspace">

      <GeneralHeader
          :collapsed="mobile ? !mobileOpen : collapsed"
          @toggle-sidebar="toggleSidebar"
      />

      <main class="ctg-main">
        <slot />
      </main>

    </div>

  </div>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'
import GeneralSidebar from '~/components/contabilidad/general/GeneralSidebar.vue'
import GeneralHeader from '~/components/contabilidad/general/GeneralHeader.vue'

import '~/assets/css/contabilidad/general.css'

const { width } = useDisplay()
const route = useRoute()

const collapsed = ref(false)
const mobileOpen = ref(false)

const mobile = computed(() => width.value < 960)

const toggleSidebar = () => {
  if (mobile.value) {
    mobileOpen.value = !mobileOpen.value
    return
  }

  collapsed.value = !collapsed.value
}

watch(() => route.path, () => mobileOpen.value = false)
watch(mobile, () => mobileOpen.value = false)
</script>