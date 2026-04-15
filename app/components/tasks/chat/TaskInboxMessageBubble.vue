<template>
  <div class="bubble-row" :class="message.align === 'right' ? 'is-right' : 'is-left'">
    <div class="bubble-card" :class="bubbleClass">
      <template v-if="message.type === 'system'">
        <div class="text-caption font-weight-bold text-primary mb-1">
          {{ message.sender }}
        </div>
        <div class="text-body-2">
          {{ message.text }}
        </div>
      </template>

      <template v-else-if="message.type === 'file'">
        <div class="text-caption font-weight-bold mb-2">
          {{ message.sender }}
        </div>

        <v-img
            v-if="message.image"
            :src="message.image"
            class="bubble-image rounded-lg mb-2"
            cover
        />

        <div class="text-body-2">
          {{ message.text }}
        </div>
      </template>

      <template v-else>
        <div class="d-flex align-center ga-2 mb-1 flex-wrap">
          <div class="text-caption font-weight-bold">
            {{ message.sender }}
          </div>

          <v-chip
              v-if="message.role"
              size="x-small"
              color="grey-lighten-3"
              variant="flat"
          >
            {{ message.role }}
          </v-chip>
        </div>

        <div class="text-body-2">
          {{ message.text }}
        </div>
      </template>

      <div class="d-flex justify-end mt-2">
        <span class="text-caption text-medium-emphasis">{{ message.time }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  message: any
}>()

const bubbleClass = computed(() => {
  if (props.message.type === 'system') return 'bubble-system'
  if (props.message.align === 'right') return 'bubble-own'
  return 'bubble-normal'
})
</script>

<style scoped>
.bubble-row {
  display: flex;
  margin-bottom: 14px;
}

.bubble-row.is-left {
  justify-content: flex-start;
}

.bubble-row.is-right {
  justify-content: flex-end;
}

.bubble-card {
  max-width: min(78%, 640px);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.bubble-normal {
  background: #ffffff;
}

.bubble-own {
  background: #dcf8c6;
}

.bubble-system {
  background: #eef3ff;
  border: 1px dashed rgba(var(--v-theme-primary), 0.35);
}

.bubble-image {
  width: 100%;
  max-width: 320px;
  height: 210px;
}

@media (max-width: 700px) {
  .bubble-card {
    max-width: 92%;
  }
}
</style>
