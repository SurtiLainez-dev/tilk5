<template>
  <div class="users-wrap">
    <div v-if="!usuarios?.length" class="empty-box">
      No hay usuarios asociados al grupo.
    </div>

    <div v-else class="users-grid">
      <v-card
          v-for="user in usuarios"
          :key="user.id"
          class="user-card"
          elevation="0"
      >
        <div class="user-content">
          <v-avatar
              size="52"
              :color="user.es_responsable ? 'primary' : 'grey-lighten-1'"
          >
            {{ getIniciales(user.usuario) }}
          </v-avatar>

          <div class="user-info">
            <div class="user-name">
              {{ user.usuario }}
            </div>

            <div class="user-role">
              {{ user.rol }}
            </div>
          </div>

          <div class="user-status">
            <v-chip
                size="small"
                :color="user.es_responsable ? 'primary' : 'grey'"
                variant="flat"
            >
              {{ user.es_responsable ? 'Responsable' : 'Participante' }}
            </v-chip>
          </div>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  usuarios: {
    id: number
    usuario: string
    rol: string
    es_responsable: number | boolean
  }[]
}>()

const getIniciales = (nombre: string) => {
  if (!nombre) return '?'

  return nombre
      .split('_')
      .map(p => p[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()
}
</script>

<style scoped>
.users-wrap {
  width: 100%;
}

.users-grid {
  display: grid;
  gap: 12px;
}

.user-card {
  border-radius: 14px;
  border: 1px solid rgba(0,0,0,.08);
  background: rgba(255,255,255,.65);
}

.user-content {
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 1rem;
  font-weight: 700;
  color: #27303c;
}

.user-role {
  margin-top: 4px;
  font-size: .85rem;
  color: #64748b;
}

.user-status {
  flex-shrink: 0;
}

.empty-box {
  padding: 30px;
  text-align: center;
  border-radius: 12px;
  border: 1px dashed rgba(0,0,0,.15);
  color: #64748b;
}
</style>
