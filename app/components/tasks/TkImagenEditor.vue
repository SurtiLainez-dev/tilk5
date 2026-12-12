<template>
  <NodeViewWrapper class="tk-imagen-editor">
    <img v-if="node.attrs.preview" :src="node.attrs.preview" :alt="node.attrs.alt" />
    <span v-else>{{ node.attrs.alt || 'Imagen adjunta' }}</span>
  </NodeViewWrapper>
</template>
<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'
defineProps(nodeViewProps)
</script>
<style scoped>
.tk-imagen-editor img { display: block; max-width: 100%; max-height: 300px; }
</style>
