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

        <span
            class="status-dot"
            :class="cliente?.activo ? 'on' : 'off'"
        />
      </div>

      <!-- INFORMACIÓN -->
      <div class="info-wrap">
        <div class="title-row">
          <h2>{{ fullName }}</h2>
        </div>

        <div class="meta-grid">

          <!-- IDENTIDAD -->
          <div class="meta-item">
            <v-icon
                icon="mdi-card-account-details-outline"
                size="16"
            />
            <span>
              {{ cliente?.identidad ?? "—" }}
            </span>
          </div>

          <!-- RTN -->
          <div class="meta-item">
            <v-icon
                icon="mdi-badge-account-outline"
                size="16"
            />
            <span>
              RTN: {{ cliente?.rtn ?? "Sin RTN" }}
            </span>
          </div>

          <!-- EMAIL -->
          <div class="meta-item">
            <v-icon
                icon="mdi-email-outline"
                size="16"
            />
            <span>
              {{ cliente?.email ?? "Sin correo" }}
            </span>
          </div>

          <!-- NACIONALIDAD -->
          <div class="meta-item">
            <v-icon
                icon="mdi-earth"
                size="16"
            />
            <span>
              {{ cliente?.nacionalidad ?? "—" }}
            </span>
          </div>

          <!-- SEXO -->
          <div class="meta-item">
            <v-icon
                icon="mdi-gender-male-female"
                size="16"
            />
            <span>
              {{ sexoTexto }}
            </span>
          </div>

          <!-- FECHA NACIMIENTO -->
          <div class="meta-item">
            <v-icon
                icon="mdi-calendar"
                size="16"
            />
            <span>
              {{ cliente?.fecha_nacimiento ?? "Sin fecha nacimiento" }}
            </span>
          </div>

        </div>
      </div>

      <!-- ACCIONES -->
      <div class="actions">
        <v-btn
            color="primary"
            variant="tonal"
            class="refresh-btn"
            :loading="actualizando"
            :disabled="actualizando"
            aria-label="Actualizar información del cliente"
            @click="actualizarPerfil"
        >
          <v-icon
              icon="mdi-refresh"
              size="19"
              class="refresh-icon"
          />

          <span class="refresh-text">
            Actualizar
          </span>
        </v-btn>
      </div>

    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { ClienteType } from "@/types/api/cliente/ClienteType";
import { useTabsStore } from "~/store/tabs.store";
import { useTilkPestanasStore } from "~/store/tilk.store";
import { useUiStore } from "~/store/ui";

const props = defineProps<{
  cliente: ClienteType | null;
}>();

defineEmits<{
  (e: "volver"): void;
  (e: "editar"): void;
}>();

const route = useRoute();

const tabs = useTabsStore();
const tilk = useTilkPestanasStore();
const ui = useUiStore();

/*
|--------------------------------------------------------------------------
| ESTADO
|--------------------------------------------------------------------------
*/

const actualizando = ref(false);

/*
|--------------------------------------------------------------------------
| TAB ACTUAL
|--------------------------------------------------------------------------
*/

const tabId = computed(() => tabs.activeTabId);

/*
|--------------------------------------------------------------------------
| PAYLOAD DEL PERFIL
|--------------------------------------------------------------------------
*/

const payload = computed(() => ({
  id: route.params.id,
}));

/*
|--------------------------------------------------------------------------
| NOMBRE COMPLETO
|--------------------------------------------------------------------------
*/

const fullName = computed(() => {
  const nombres = props.cliente?.nombres ?? "";
  const apellidos = props.cliente?.apellidos ?? "";

  return `${nombres} ${apellidos}`.trim() || "Cliente";
});

/*
|--------------------------------------------------------------------------
| INICIALES
|--------------------------------------------------------------------------
*/

const iniciales = computed(() => {
  const nombre = props.cliente?.nombres?.charAt(0) ?? "";
  const apellido = props.cliente?.apellidos?.charAt(0) ?? "";

  return `${nombre}${apellido}`.toUpperCase() || "CL";
});

/*
|--------------------------------------------------------------------------
| SEXO
|--------------------------------------------------------------------------
*/

const sexoTexto = computed(() => {
  if (props.cliente?.sexo === 1) {
    return "Masculino";
  }

  if (props.cliente?.sexo === 2) {
    return "Femenino";
  }

  if (props.cliente?.sexo === 3) {
    return "Empresa";
  }

  return "—";
});

/*
|--------------------------------------------------------------------------
| ACTUALIZAR PERFIL
|--------------------------------------------------------------------------
*/

async function actualizarPerfil() {
  if (actualizando.value) {
    return;
  }

  try {
    actualizando.value = true;

    await tilk.fetchData(
        tabId.value,
        "perfiles_id",
        payload.value,
        {
          force: true,
        }
    );

    ui.notify(
        "Información del cliente actualizada.",
        "success"
    );

  } catch (error) {

    console.error(
        "Error actualizando perfil:",
        error
    );

    ui.notify(
        "No se pudo actualizar la información del cliente.",
        "error"
    );

  } finally {

    actualizando.value = false;

  }
}
</script>

<style scoped>
/*
|--------------------------------------------------------------------------
| HEADER
|--------------------------------------------------------------------------
*/

.profile-header {
  position: relative;
  overflow: hidden;

  border: 1px solid rgba(15, 23, 42, 0.08);

  background:
      radial-gradient(
          circle at top left,
          rgba(0, 188, 230, 0.22),
          transparent 34%
      ),
      linear-gradient(
          135deg,
          #ffffff 0%,
          #f8fbfd 48%,
          #eefaff 100%
      );

  box-shadow:
      0 14px 34px rgba(15, 23, 42, 0.08);
}

/*
|--------------------------------------------------------------------------
| DECORACIÓN DERECHA
|--------------------------------------------------------------------------
*/

.profile-header::before {
  content: "";

  position: absolute;

  right: -80px;
  top: -90px;

  width: 230px;
  height: 230px;

  border-radius: 50%;

  background:
      rgba(0, 169, 214, 0.12);

  pointer-events: none;
}

/*
|--------------------------------------------------------------------------
| CONTENIDO
|--------------------------------------------------------------------------
*/

.header-content {
  position: relative;

  display: grid;

  grid-template-columns:
    auto
    auto
    minmax(0, 1fr)
    auto;

  gap: 16px;

  align-items: center;

  padding: 22px;
}

/*
|--------------------------------------------------------------------------
| BOTÓN VOLVER
|--------------------------------------------------------------------------
*/

.back-btn {
  box-shadow: none;
  flex-shrink: 0;
}

/*
|--------------------------------------------------------------------------
| AVATAR
|--------------------------------------------------------------------------
*/

.avatar-wrap {
  position: relative;

  width: 76px;
  height: 76px;

  flex-shrink: 0;
}

.avatar {
  font-size: 22px;
  font-weight: 900;

  color: #00a9d6;

  background: #e0f8ff;

  border:
      2px solid rgba(0, 169, 214, 0.22);
}

/*
|--------------------------------------------------------------------------
| ESTADO CLIENTE
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| INFORMACIÓN
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| METADATOS
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| ACCIONES
|--------------------------------------------------------------------------
*/

.actions {
  display: flex;

  align-items: center;

  justify-content: flex-end;

  min-width: 118px;

  padding-right: 5px;
}

/*
|--------------------------------------------------------------------------
| BOTÓN ACTUALIZAR
|--------------------------------------------------------------------------
*/

.refresh-btn {
  min-width: 118px;

  height: 42px;

  padding-inline: 16px;

  border-radius: 12px !important;

  border:
      1px solid rgba(0, 169, 214, 0.14);

  font-weight: 800;

  letter-spacing: 0;

  text-transform: none;

  /*
   * IMPORTANTE:
   * No mover el botón en hover.
   */
  transform: none !important;

  transition:
      background-color 0.15s ease,
      border-color 0.15s ease !important;
}

.refresh-btn:hover {
  transform: none !important;

  border-color:
      rgba(0, 169, 214, 0.25);
}

.refresh-icon {
  margin-right: 7px;
}

.refresh-text {
  font-size: 13px;
}

/*
|--------------------------------------------------------------------------
| TABLET
|--------------------------------------------------------------------------
*/

@media (max-width: 960px) {

  .header-content {
    grid-template-columns:
      auto
      auto
      minmax(0, 1fr)
      auto;
  }

  /*
   * En tablet dejamos solamente icono
   */

  .actions {
    min-width: 44px;

    padding-right: 0;
  }

  .refresh-btn {
    min-width: 44px !important;

    width: 44px;
    height: 44px;

    padding: 0 !important;

    border-radius: 50% !important;
  }

  .refresh-icon {
    margin-right: 0;
  }

  .refresh-text {
    display: none;
  }
}

/*
|--------------------------------------------------------------------------
| MÓVIL
|--------------------------------------------------------------------------
*/

@media (max-width: 600px) {

  .header-content {
    grid-template-columns:
      auto
      auto
      minmax(0, 1fr)
      auto;

    gap: 10px;

    padding: 14px;
  }

  /*
   * VOLVER
   */

  .back-btn {
    width: 42px;
    height: 42px;
  }

  /*
   * AVATAR
   */

  .avatar-wrap {
    width: 58px;
    height: 58px;
  }

  .avatar {
    width: 58px !important;
    height: 58px !important;

    font-size: 17px;
  }

  /*
   * La información baja a la segunda fila.
   */

  .info-wrap {
    grid-column: 1 / -1;

    padding-top: 3px;
  }

  /*
   * ACTUALIZAR
   */

  .actions {
    min-width: 42px;

    padding-right: 0;
  }

  .refresh-btn {
    min-width: 42px !important;

    width: 42px;
    height: 42px;

    padding: 0 !important;

    border-radius: 50% !important;
  }

  .refresh-icon {
    margin: 0;
  }

  .refresh-text {
    display: none;
  }

  /*
   * NOMBRE
   */

  .title-row {
    margin-top: 4px;
  }

  .title-row h2 {
    font-size: 18px;

    white-space: normal;
  }

  /*
   * METADATOS
   */

  .meta-grid {
    display: grid;

    grid-template-columns: 1fr;

    gap: 7px;
  }

  .meta-item {
    font-size: 12.5px;
  }
}

/*
|--------------------------------------------------------------------------
| TELÉFONOS PEQUEÑOS
|--------------------------------------------------------------------------
*/

@media (max-width: 400px) {

  .header-content {
    gap: 8px;

    padding: 12px;
  }

  .avatar-wrap {
    width: 52px;
    height: 52px;
  }

  .avatar {
    width: 52px !important;
    height: 52px !important;

    font-size: 16px;
  }

  .back-btn,
  .refresh-btn {
    min-width: 40px !important;

    width: 40px;
    height: 40px;
  }
}
</style>
