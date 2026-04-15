<template>
  <div class="tk-container">
    <div class="tk-content">
      <div class="tk-sidebar">
        <div class="tk-sidebar-header d-flex align-center">
          <h2 class="mb-0">Inicio</h2>
        </div>
        <v-divider />

      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useUsuarioStore } from "~/store/usuario.store"
import { storeToRefs } from "pinia"

const usuarioStore = useUsuarioStore()
const { Usuarios, loadUsuarios } = storeToRefs(usuarioStore)

</script>

<style scoped>
.tk-container {
  display: flex;
  height: 100%;
  background: #fff;
}

.tk-content {
  flex: 1;
  padding: 24px;
}

.tk-sidebar {
  padding: 10px;
}

.tk-sidebar-header {
  padding: 10px;
  font-size: 0.95rem;
  font-weight: 700;
}

.tk-sidebar-list {
  padding-top: 8px;
}

.form-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.grupo-block {
  margin-bottom: 14px;
}

.grupo-line,
.integrante-line {
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 40px;
}

.grupo-left,
.integrante-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.grupo-title {
  font-size: 1.02rem;
  font-weight: 500;
  color: #424a56;
  line-height: 1;
}

.grupo-sep {
  color: #727b88;
  font-size: 1rem;
  line-height: 1;
}

.grupo-subtitle {
  font-size: 0.95rem;
  color: #707988;
  line-height: 1;
}

.grupo-line-dots,
.integrante-line-dots {
  flex: 1;
  border-bottom: 1px dotted rgba(0, 0, 0, 0.18);
  margin: 0 10px;
}

.grupo-actions,
.integrante-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 44px;
}

.integrante-line {
  padding-left: 28px;
}

.integrante-name {
  font-size: 0.95rem;
  color: #525b67;
}

.empty-state {
  padding: 24px 12px;
  color: #7a8390;
  text-align: center;
}

.modal-label {
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 3px;
}

.modal-value {
  font-size: 0.97rem;
  color: #1f2937;
  font-weight: 500;
}
</style>
