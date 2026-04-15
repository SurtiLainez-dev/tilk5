<template>
  <div class="task-composer">
    <div class="task-composer-inner">
      <v-btn icon="mdi-plus" variant="text" />
      <v-btn icon="mdi-emoticon-outline" variant="text" />

      <v-text-field
          :model-value="modelValue"
          placeholder="Escribe un mensaje o una observación"
          variant="plain"
          hide-details
          density="comfortable"
          class="flex-grow-1 composer-input"
          @update:model-value="$emit('update:modelValue', $event)"
          @keydown.enter.prevent="$emit('send')"
      />

      <v-btn icon="mdi-paperclip" variant="text" />
      <v-btn icon="mdi-microphone-outline" variant="text" />
      <v-btn icon="mdi-send" color="primary" variant="text" @click="$emit('send')" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'send'): void
}>()
</script>

<style scoped>
.task-composer {
  padding: 12px 16px 16px;
  background: #f7f5f2;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.task-composer-inner {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  border-radius: 999px;
  padding: 8px 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.composer-input :deep(.v-field__input) {
  min-height: 40px;
}
</style>
