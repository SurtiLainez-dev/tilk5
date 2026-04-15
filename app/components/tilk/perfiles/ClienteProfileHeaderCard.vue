<!-- components/ClienteProfileHeaderCard.vue -->
<template>
  <v-card class="profile-card" rounded="xl" elevation="2">
    <!-- TOP -->
    <div class="profile-top">
      <!-- Avatar -->
      <div class="avatar-wrap">
        <v-avatar size="92" class="avatar">
          {{cliente?.nombres.charAt(0)}} {{cliente?.apellidos.charAt(0)}}
        </v-avatar>

        <!-- status dot -->
        <span class="status-dot" :class="cliente?.activo ? 'on' : 'off'" />
      </div>

      <!-- Main info -->
      <div class="info-wrap">
        <div class="name-row">
          <div class="name">{{ fullName }}</div>
        </div>

        <div class="meta">
          <div class="meta-item">
            <v-icon size="16">mdi-card-account-details-outline</v-icon>
            <span><strong>{{ cliente?.identidad ?? "—" }}</strong></span>
          </div>
          <div class="meta-item">
            <v-icon size="16">mdi-card-account-details-outline</v-icon>
            <span><strong>Rtn: </strong>{{ cliente?.rtn ?? "sin rtn" }}</span>
          </div>
          <div class="meta-item">
            <v-icon size="16">mdi-email-outline</v-icon>
            <span class="truncate">{{ cliente?.email ?? "—" }}</span>
          </div>
          <div class="meta-item">
            <span class="truncate"><strong>Nacionalidad: </strong>{{ cliente?.nacionalidad ?? "—" }}</span>
          </div>
          <div class="meta-item">
            <span class="truncate"><strong>Nacionalidad: </strong>
              {{
                cliente?.sexo === 1
                    ? "Masculino"
                    : cliente?.sexo === 2
                        ? "Femenino"
                        : cliente?.sexo === 3
                            ? "Empresa"
                            : "—"
              }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <v-divider />

    <!-- "Tabs" (Bottom nav) -->
    <div class="profile-tabs">
      <v-btn-toggle
          v-model="model"
          class="tabs-toggle"
          divided
          mandatory
      >
        <v-btn
            v-for="t in tabs"
            :key="t.value"
            :value="t.value"
            class="tab-btn"
            rounded="lg"
            variant="text"
        >
          <v-icon start size="18">{{ t.icon }}</v-icon>
          <span class="tab-label">{{ t.label }}</span>
        </v-btn>
      </v-btn-toggle>
    </div>
  </v-card>
</template>

<script setup lang="ts">

import {ClienteType} from "@/types/api/cliente/ClienteType";

export type TabKey =
    | "info"
    | "direcciones"
    | "agenda"
    | "documentos"
    | "carritos"
    | "inventario"
    | "sdc"
    | "ventas"
    | "registros_datos"

const props = defineProps<{
  cliente: ClienteType | null;
  active?: TabKey;
}>();

const emit = defineEmits<{
  (e: "update:active", v: TabKey): void;
  (e: "editar"): void;
  (e: "accion"): void;
}>();

const tabs: Array<{ value: TabKey; label: string; icon: string }> = [
  { value: "info",        label: "Info",          icon: "mdi-account-details-outline" },
  { value: "direcciones", label: "Direcciones",   icon: "mdi-mapa-marker-outline" },
  { value: "agenda",      label: "Agenda",        icon: "mdi-account-box-outline" },
  { value: "documentos",  label: "Documentos",    icon: "mdi-file-document-outline" },
  { value: "registros_datos",  label: "Registro de Actualizaciones",    icon: "mdi-update" },
  { value: "carritos",    label: "Carritos",      icon: "mdi-cart-outline" },
  { value: "inventario",  label: "Inventario",    icon: "mdi-warehouse" },
  { value: "sdc",         label: "SDC",           icon: "mdi-file-sign" },
  { value: "ventas",      label: "Ventas",        icon: "mdi-receipt-text-outline" },
];

const model = computed({
  get: () => props.active ?? "info",
  set: (v: TabKey) => emit("update:active", v),
});

const fullName = computed(() => {
  const n = props.cliente?.nombres ?? "";
  const a = props.cliente?.apellidos ?? "";
  const s = `${n} ${a}`.trim();
  return s || "Cliente";
});
</script>

<style scoped>
.profile-card {
  overflow: hidden;
}

.profile-top {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 18px;
  padding: 18px;
  align-items: center;
}

.avatar-wrap {
  position: relative;
  width: 92px;
  height: 92px;
}

.avatar {
  border: 2px solid rgba(0,0,0,.06);
}

.status-dot {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 2px solid #fff;
  background: rgba(160,160,160,1);
}
.status-dot.on { background: #22c55e; }  /* green */
.status-dot.off { background: #9ca3af; } /* gray */

.info-wrap {
  min-width: 0;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.name {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: .2px;
}

.chip-verified {
  height: 26px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  opacity: .85;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.truncate {
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.profile-tabs {
  padding: 10px 12px;
}

.tabs-toggle {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tab-btn {
  text-transform: none;
  font-weight: 700;
  letter-spacing: .2px;
  padding-inline: 12px;
  height: 38px;
}

.tab-label {
  font-size: 13px;
}

/* Responsive */
@media (max-width: 900px) {
  .profile-top {
    grid-template-columns: auto 1fr;
    grid-template-areas:
      "avatar info"
      "actions actions";
  }
  .actions {
    grid-column: 1 / -1;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  .truncate { max-width: 180px; }
}
</style>
