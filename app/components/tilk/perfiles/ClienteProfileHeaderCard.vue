<template>
  <v-card class="profile-header" rounded="xl" elevation="0">
    <div class="header-content">
      <!-- BOTÓN VOLVER -->
      <v-btn
          icon
          variant="tonal"
          color="primary"
          class="back-btn"
          @click="navigateTo('/apps/tilk/ventas/perfiles/')"
      >
        <v-icon icon="mdi-arrow-left" />
      </v-btn>

      <!-- AVATAR -->
      <div class="avatar-wrap">
        <v-avatar size="76" class="avatar">
          {{ iniciales }}
        </v-avatar>

        <span class="status-dot" :class="cliente?.activo ? 'on' : 'off'" />
      </div>

      <!-- INFO -->
      <div class="info-wrap">
        <div class="title-row">
          <h2>{{ fullName }}</h2>
        </div>

        <div class="meta-grid">
          <div class="meta-item">
            <v-icon icon="mdi-card-account-details-outline" size="16" />
            <span>{{ cliente?.identidad ?? '—' }}</span>
          </div>

          <div class="meta-item">
            <v-icon icon="mdi-badge-account-outline" size="16" />
            <span>RTN: {{ cliente?.rtn ?? 'Sin RTN' }}</span>
          </div>

          <div class="meta-item">
            <v-icon icon="mdi-email-outline" size="16" />
            <span>{{ cliente?.email ?? 'Sin correo' }}</span>
          </div>

          <div class="meta-item">
            <v-icon icon="mdi-earth" size="16" />
            <span>{{ cliente?.nacionalidad ?? '—' }}</span>
          </div>

          <div class="meta-item">
            <v-icon icon="mdi-gender-male-female" size="16" />
            <span>{{ sexoTexto }}</span>
          </div>

          <div class="meta-item">
            <v-icon icon="mdi-calendar" size="16" />
            <span>{{ cliente?.fecha_nacimiento ?? 'Sin fecha nacimiento' }}</span>
          </div>
        </div>
      </div>

      <!-- ACCIONES -->
      <div class="actions">

      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ClienteType } from "@/types/api/cliente/ClienteType";

const props = defineProps<{
  cliente: ClienteType | null;
}>();

defineEmits<{
  (e: "volver"): void;
  (e: "editar"): void;
}>();

const fullName = computed(() => {
  const n = props.cliente?.nombres ?? "";
  const a = props.cliente?.apellidos ?? "";
  return `${n} ${a}`.trim() || "Cliente";
});

const iniciales = computed(() => {
  const n = props.cliente?.nombres?.charAt(0) ?? "";
  const a = props.cliente?.apellidos?.charAt(0) ?? "";
  return `${n}${a}`.toUpperCase() || "CL";
});

const sexoTexto = computed(() => {
  if (props.cliente?.sexo === 1) return "Masculino";
  if (props.cliente?.sexo === 2) return "Femenino";
  if (props.cliente?.sexo === 3) return "Empresa";
  return "—";
});
</script>

<style scoped>
.profile-header {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
      radial-gradient(circle at top left, rgba(0, 188, 230, 0.22), transparent 34%),
      linear-gradient(135deg, #ffffff 0%, #f8fbfd 48%, #eefaff 100%);
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.08);
}

.profile-header::before {
  content: "";
  position: absolute;
  right: -80px;
  top: -90px;
  width: 230px;
  height: 230px;
  border-radius: 50%;
  background: rgba(0, 169, 214, 0.12);
}

.header-content {
  position: relative;
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  gap: 16px;
  align-items: center;
  padding: 22px;
}

.back-btn {
  box-shadow: none;
}

.avatar-wrap {
  position: relative;
  width: 76px;
  height: 76px;
}

.avatar {
  font-size: 22px;
  font-weight: 900;
  color: #00a9d6;
  background: #e0f8ff;
  border: 2px solid rgba(0, 169, 214, 0.22);
}

.status-dot {
  position: absolute;
  right: 3px;
  bottom: 3px;
  width: 15px;
  height: 15px;
  border-radius: 999px;
  border: 3px solid #fff;
  background: #9ca3af;
}

.status-dot.on {
  background: #22c55e;
}

.status-dot.off {
  background: #9ca3af;
}

.info-wrap {
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 9px;
  min-width: 0;
}

.title-row h2 {
  margin: 0;
  font-size: 23px;
  line-height: 1.15;
  font-weight: 900;
  color: #263238;
  letter-spacing: 0.2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-chip {
  font-weight: 800;
}

.meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  color: #43505a;
  font-weight: 600;
}

.meta-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  display: flex;
  justify-content: flex-end;
}

.edit-btn {
  text-transform: none;
  font-weight: 800;
  letter-spacing: 0;
}

/* TABLET */
@media (max-width: 960px) {
  .header-content {
    grid-template-columns: auto auto 1fr;
  }

  .actions {
    grid-column: 1 / -1;
    justify-content: flex-end;
  }
}

/* MÓVIL */
@media (max-width: 600px) {
  .header-content {
    grid-template-columns: auto 1fr auto;
    gap: 12px;
    padding: 16px;
  }

  .avatar-wrap {
    width: 58px;
    height: 58px;
  }

  .avatar {
    width: 58px !important;
    height: 58px !important;
    font-size: 17px;
  }

  .info-wrap {
    grid-column: 1 / -1;
    order: 3;
  }

  .actions {
    grid-column: auto;
    order: 2;
  }

  .back-btn {
    order: 0;
  }

  .edit-btn {
    min-width: 42px;
    padding-inline: 12px;
  }

  .edit-btn :deep(.v-btn__content) {
    font-size: 0;
  }

  .title-row {
    margin-top: 4px;
  }

  .title-row h2 {
    font-size: 18px;
    white-space: normal;
  }

  .meta-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 7px;
  }

  .meta-item {
    font-size: 12.5px;
  }
}
</style>
