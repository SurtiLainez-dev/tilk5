<template>
  <div class="tk-form-card d-flex justify-center">

    <v-card flat class="tk-form-card" width="60%">
      <div class="tk-section">
        <v-icon class="tk-icon">mdi-account-group-outline</v-icon>

        <div class="tk-fields">
          <v-text-field
              v-model="form.nombre"
              placeholder="Agregar nombre del grupo"
              variant="underlined"
              hide-details
              class="tk-title-input"
          />

          <v-textarea
              v-model="form.detalle"
              placeholder="Detalle del grupo"
              variant="underlined"
              rows="3"
              auto-grow
              hide-details
              class="mt-6"
          />
        </div>
      </div>

      <v-divider />

      <div class="tk-actions">
        <v-btn
            color="cyan-darken-1"
            class="text-white"
            elevation="0"
            @click="guardar"
        >
          GUARDAR GRUPO
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { TKTaskGrupoService } from '~/services/tk/group.service'

const { saveTaskGrupo } = TKTaskGrupoService()
const form = reactive({
  nombre: '',
  detalle: '',
})


const guardar = async () => {
  const payload = {
    nombre: form.nombre,
    detalle: form.detalle || null,
  }

  const res = await saveTaskGrupo(payload)
}
</script>

<style scoped>
.tk-form-page {
  width: 100%;
  background: #f5f6f8;
  border: 1px solid #d8dde3;
}

.tk-form-header {
  background: #f3efe8;
  padding: 22px 26px;
  border-bottom: 1px solid #d7d7d7;
}

.tk-form-header h2 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #263238;
}

.tk-form-header span {
  display: block;
  margin-top: 8px;
  color: #263238;
}

.tk-form-card {
  background: white;
  border-radius: 0;
}

.tk-section {
  display: grid;
  grid-template-columns: 70px 1fr;
  gap: 20px;
  padding: 34px 34px;
}

.tk-icon {
  color: #5f6368;
  font-size: 28px;
  margin-top: 6px;
}

.tk-fields {
  width: 100%;
}

.tk-title-input :deep(input) {
  font-size: 22px;
}

.tk-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 24px 34px;
  background: #fafafa;
}

@media (max-width: 700px) {
  .tk-section {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 24px 20px;
  }

  .tk-icon {
    margin-top: 0;
  }

  .tk-actions {
    padding: 20px;
    flex-direction: column-reverse;
    align-items: stretch;
    gap: 12px;
  }

  .tk-actions .v-btn {
    width: 100%;
  }
}
</style>
